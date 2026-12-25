/* Small, replayable local directions over the baseline arrangement. No copied
 * timelines or PCM in the project. All work is on the exported frame clock. */
(function(root){
  'use strict';
  const profile=root.VehicleProfile||(typeof require==='function'?require('./vehicle-profile.js'):null);
  const motion=root.MovementPlanner||(typeof require==='function'?require('./movement-planner.js'):null);
  const intents=Object.freeze([
    ['variation','Redo this section'],['dramatic','Make it more dramatic'],
    ['vocals','Follow the vocals'],['bass','Hit the bass harder'],
    ['movement','Add more movement'],['calm','Make it less chaotic']
  ].map(([id,label])=>Object.freeze({id,label})));
  const outputs=new Map(profile.outputs.map(output=>[output.id,output]));
  const framesPerSecond=show=>1000/show.stepMs;
  const indexAt=(seconds,rate)=>Math.ceil(seconds*rate-1e-8);
  const finite=Number.isFinite;
  const validSection=section=>Number.isInteger(section?.index)&&section.index>=0&&
    finite(section.start)&&finite(section.end)&&section.start>=0&&section.end>section.start;
  const validIntent=(intent,variation)=>intents.some(row=>row.id===intent)&&
    Number.isInteger(variation)&&variation>=0&&variation<3;
  function settingsFor(settings,section,intent,variation=0){
    if(!validSection(section)||!validIntent(intent,variation))throw Error('Choose a section and a valid direction.');
    const overrides={...settings.sectionOverrides},prior=overrides[section.index];
    if(finite(prior?.seed))throw Error('Unlock this section’s motif before making a new take.');
    const take={version:1,intent,variation,start:section.start,end:section.end};
    overrides[section.index]={...prior,take};
    return {...settings,sectionOverrides:overrides};
  }
  function clear(settings,section){
    if(!validSection(section))throw Error('Choose a section to reset.');
    const overrides={...settings.sectionOverrides},row={...overrides[section.index]};
    if(!row.take)return settings;
    delete row.take;
    if(Object.keys(row).length)overrides[section.index]=row;
    else delete overrides[section.index];
    return {...settings,sectionOverrides:overrides};
  }

  // This also protects projects restored from an older engine. A locally
  // regenerated arrangement may never replace a different verified baseline.
  function assertIsolated(before,after,section){
    const from=before?.sections?.[section?.index],to=after?.sections?.[section?.index];
    if(!validSection(section)||![from,to].every(s=>s&&s.start===section.start&&s.end===section.end)||
       before.stepMs!==after.stepMs||before.frameCount!==after.frameCount||
       ![before,after].every(s=>s.validation?.valid&&s.frames instanceof Uint8Array&&s.frames.length===s.frameCount*200)){
      throw Error('This section or its saved timing has changed. Reopen the current show before editing.');
    }
    const rate=framesPerSecond(before),a=indexAt(section.start,rate),b=indexAt(section.end,rate);
    const protectedChannels=new Uint8Array(200);
    const edited=new Set((before.settings?.manualCues||[]).map(cue=>cue.outputId));
    for(const output of profile.outputs){
      if(edited.has(output.id)||before.settings?.outputEnabled?.[output.id]===false)
        for(const channel of output.channels)protectedChannels[channel-1]=1;
    }
    let changed=0;
    for(let f=0;f<before.frameCount;f++){
      let different=false;
      for(let c=0;c<200;c++){
        const p=f*200+c;
        if(before.frames[p]===after.frames[p])continue;
        if(f<a||f>=b||protectedChannels[c])throw Error('This version would change another passage or a protected output. Your original show is intact.');
        different=true;
      }
      if(different)changed++;
    }
    if(!changed)throw Error(to.take?.reason||'That take matches your current show. Try a different direction.');
    return changed;
  }

  const decoration=cue=>!cue.sourceAccent&&!cue.manual&&!cue.role&&!cue.instrument&&!cue.collisionRescue&&!cue.fade&&!cue.release&&
    !cue.boundaryClip&&!cue.semanticTargetAttack&&!cue.semanticRhythmAttack&&
    (!cue.semanticTier||['micro','secondary'].includes(cue.semanticTier))&&
    (cue.kind==='offbeat detail'||cue.kind.startsWith('detected '));
  const beatCue=cue=>finite(cue.rhythmAnchorTime)||cue.kind==='musical impact'||cue.kind==='movement arrival';
  // A voice or bass take can start one frame after the main lamps. Preserve
  // the dashboard and display peak through its first release frame, easing
  // the variation back in between hits. The doors keep the full arrangement.
  function centerVariation(events,step){
    const peaks=events.filter(c=>c.mainAccent||finite(c.rhythmAnchorTime)||c.kind==='musical impact');
    let next=0;
    return frame=>{
      while(next<peaks.length&&peaks[next].a<frame)next++;
      const distance=Math.min((peaks[next]?.a??Infinity)-frame,frame-(peaks[next-1]?.a??-Infinity));
      const mix=Math.min(1,Math.max(0,(distance-1)*step/.12));
      return mix*mix*(3-2*mix);
    };
  }
  const bilateral=id=>['left-'+id,'right-'+id];
  const pairs=['combined','front-turn','tail','repeater','rear-turn','inner'].map(bilateral);
  const zones=profile.outputs.filter(out=>out.kind==='rgb');
  function routes(intent,variation,index){
    const side=(index+variation)%2;
    if(intent==='bass')return [pairs[[2,4,0][variation]],['brakes'],pairs[3],pairs[1]];
    if(intent==='vocals')return [pairs[[5,0,3][variation]],pairs[0],pairs[2],pairs[1]];
    if(intent==='dramatic')return [pairs[[0,1,2][variation]],pairs[3],pairs[4],['park-markers']];
    // Front → flank → tail → opposite flank, inverted on the second take.
    // The third take trades the travelling point for an alternating pair.
    const ring=['left-combined','left-repeater','left-rear-turn','left-tail',
      'right-tail','right-rear-turn','right-repeater','right-combined'];
    return variation===2?[pairs[index%2?0:2],pairs[index%2?1:4],pairs[3]]:
      [[ring[variation?7-index%8:index%8]],[pairs[index%pairs.length][side]],[pairs[3][side]]];
  }
  const sortEvent=(a,b)=>a.start-b.start||a.serial-b.serial;
  // Follow the corrected, variable-tempo grid. Start a local phase at the
  // nearest preceding beat and interpolate without running a separate clock.
  function beatClock(beats,start){
    let left=0,right=beats.length;
    while(left<right){
      const mid=(left+right)>>1;
      if(beats[mid]<=start)left=mid+1;
      else right=mid;
    }
    const first=Math.max(0,left-1);
    let index=first;
    return time=>{
      while(index+1<beats.length&&beats[index+1]<=time)index++;
      if(index+1>=beats.length||time<beats[index])return index-first;
      const period=beats[index+1]-beats[index];
      return index-first+Math.min(1,(time-beats[index])/period);
    };
  }
  function stageMovement(show,music,section,variation,baseMovements){
    const s=show.settings,rate=framesPerSecond(show),shift=s.offsetMs/1000;
    if(!motion||music.silent||s.dance==='off'||!s.movementDensity)return null;
    const earliest=section.start,latest=Math.min(section.end,show.duration-1/rate);
    // Ask the existing calibrated planner for complete, self-contained
    // episodes. Never cut through a fold, a trunk raise or a window Dance.
    const ranges=(music.activityRanges||[{start:0,end:music.duration}])
      .map(r=>({start:Math.max(r.start,earliest-shift),end:Math.min(r.end,latest-shift)}))
      .filter(r=>r.end>r.start);
    if(!ranges.length||latest-earliest<4.8)return null;
    // The fallback waveform is binned over the original song. Cropping its
    // duration without an explicit bin size would move every energy sample.
    const focus={...music,activityRanges:ranges,duration:latest};
    if(!music.energy.length&&music.waveform.length){
      focus.energy=music.waveform;
      focus.energyStep=music.duration/music.waveform.length;
    }
    const options={...s,movementDensity:1};
    const plan=motion.plan(focus,options,profile),choices=[];
    for(const [id,spec] of Object.entries(profile.closureSpecifications)){
      const track=plan.events.filter(e=>e.outputId===id);
      const original=baseMovements.filter(e=>e.outputId===id);
      const room=spec.limit-original.length;
      if(track.length<2||room<2)continue;
      const windows=spec.group==='windows',mirror=spec.group==='mirrors';
      if(windows&&original.length)continue; // An existing window can stay open between episodes.
      const count=windows?track.length:mirror?2:3;
      for(let i=0;i+count<=track.length;i+=count){
        const episode=track.slice(i,i+count),first=episode[0],last=episode[count-1];
        if(count>room||first.start+1e-8<earliest||last.end>latest+1e-8||
           first.command!==(mirror?'Close':'Open')||last.command!==(mirror?'Open':'Close'))continue;
        if(!mirror&&!episode.some(e=>e.command==='Dance'))continue;
        const gap=plan.diagnostics.recoverySeconds;
        // Check whole episodes including an idle interval with the mirrors
        // folded. A gap in the commands alone is not proof of neutral pose.
        let overlaps=false;
        for(let j=0;j<original.length;j+=count){
          const begin=original[j].start,finish=original[j+count-1]?.end??show.duration;
          if(first.start<finish+gap&&last.end>begin-gap){overlaps=true;break;}
        }
        if(overlaps)continue;
        const used=original.concat(episode).reduce((sum,e)=>sum+(e.command==='Dance'?e.end-e.start:0),0);
        if(used>spec.danceSeconds+1e-7)continue;
        const targets=plan.targets.filter(t=>t.outputId===id&&t.time>=first.start&&t.time<=last.end);
        if(!targets.length)continue;
        choices.push({episode,targets,id,gap,score:Math.max(...targets.map(t=>t.score))});
      }
    }
    choices.sort((a,b)=>b.score-a.score||a.episode[0].start-b.episode[0].start);
    return choices.length?choices[variation%choices.length]:null;
  }

  // A strong entrance can occupy every lamp at once. Release the tail, flank
  // and nose in succession, preserving the exact attack of the original hit.
  function releaseImpact(cues,variation,editable,show,limit,active,write){
    const rate=framesPerSecond(show),gap=Math.ceil(.08*rate-1e-8);
    const order=[['tail','repeater','combined'],['combined','front-turn','tail'],['rear-turn','tail','inner']][variation];
    const byTime=new Map();
    for(const cue of cues){
      if(cue.kind!=='musical impact'||cue.role||cue.release||cue.collisionRescue||!cue.bilateralGroup)continue;
      if(!byTime.has(cue.bilateralGroup))byTime.set(cue.bilateralGroup,[]);
      byTime.get(cue.bilateralGroup).push(cue);
    }
    let count=0;
    for(const pair of byTime.values()){
      if(pair.length!==2||pair[0].b!==pair[1].b)continue;
      const family=pair[0].id.replace(/^(left|right)-/,'');
      const i=order.indexOf(family);
      if(i<0)continue;
      const start=pair[0].b,end=start+Math.ceil((.08+i*.075)*rate);
      if(end+gap>limit)continue;
      const channels=pair.flatMap(cue=>outputs.get(cue.id).channels);
      if(!pair.every(cue=>editable(cue.id))||!channels.every(ch=>show.frames[(start-1)*200+ch-1]===255))continue;
      let ok=true;
      for(let f=start;f<end+gap;f++){
        if(f<end&&!active(f)||channels.some(ch=>show.frames[f*200+ch-1])){ok=false;break;}
      }
      if(!ok)continue;
      for(let f=start;f<end;f++)for(const ch of channels)write(f,ch,255);
      for(const cue of pair){
        cue.b=end;
        cue.end=cue.actualEnd=cue.releaseStart=end/rate;
      }
      count+=pair.length;
    }
    return count;
  }

  function apply(show,music,lighting,movement,baseline){
    const s=show.settings,rate=framesPerSecond(show),step=1/rate,shift=s.offsetMs/1000;
    const requests=show.sections.filter(sec=>s.sectionOverrides[sec.index]?.take!==undefined);
    if(!requests.length)return;
    const manual=new Set(s.manualCues.map(c=>c.outputId));
    // Corrected lamp attacks can move onto frames already changed by the
    // interior or movement. Count the union on the final export clock.
    const pending=[];
    const compareTiming=baseline?()=>{
      for(const {a,b,changed,report} of pending){
        for(const [channel,original] of baseline.tracks){
          for(let f=a;f<b;f++)if(!changed[f-a]&&show.frames[f*200+channel-1]!==original[f]){
            changed[f-a]=1;
            report.changedFrames++;
          }
        }
        if(!report.changedFrames)report.reason='No free output fits this direction without changing a protected cue.';
      }
    }:undefined;
    const editable=id=>outputs.get(id)?.available===true&&!manual.has(id)&&s.outputEnabled[id]!==false;
    const safeZones=s.enabled.interior?zones.filter(o=>editable(o.id)):[];
    const center=s.palette==='heat'&&safeZones.length?centerVariation(lighting.events,step):null;
    const recovery=Math.ceil(.08*rate-1e-8);
    const excluded=new Set(),added=[],baseMoves=show.movements.slice(),episodes=[];
    const limits=s.vehicleTimingCalibration?.enabled?s.vehicleTimingCalibration.outputs:{};
    const local=new Map(requests.map(sec=>[sec.index,[]]));
    let serial=0;
    for(const cue of lighting.events){
      local.get(cue.sectionIndex)?.push(cue);
      serial=Math.max(serial,cue.serial+1);
    }
    const origin=lighting.diagnostics;
    let pairsAdded=0,pairsRemoved=0,extended=0;
    for(const section of requests){
      const {index,start,end}=section,take=s.sectionOverrides[index].take;
      if(take?.version!==1||!validIntent(take.intent,take.variation))throw Error('This section take is unsupported. Reset it before creating the show.');
      const {intent,variation}=take;
      const report=section.take={intent,variation,changedFrames:0,addedLights:0,removedLights:0,addedMoves:0};
      if(take.start!==start||take.end!==end){
        report.reason='The section boundaries changed after analysis. Choose a new take for this passage.';
        show.warnings.push(report.reason);
        continue;
      }
      const a=indexAt(start,rate),b=Math.min(show.frameCount-1,indexAt(end,rate));
      if(b<=a||music.silent){report.reason='No active music in this passage.';continue;}
      const changed=new Uint8Array(b-a);
      function write(f,channel,value){
        const p=f*200+channel-1;
        if(show.frames[p]===value)return;
        show.frames[p]=value;
        if(baseline?.channels.has(channel))return;
        if(!changed[f-a]){report.changedFrames++;changed[f-a]=1;}
      }
      const active=f=>lighting.context.active((f+.5)*step-shift);
      const cues=local.get(index).filter(c=>c.a>=a&&c.a<b&&editable(c.id)&&!c.manual&&
        !c.boundaryClip&&!c.fade&&show.frames[c.a*200+outputs.get(c.id).channels[0]-1]===255);
      const role=intent==='vocals'||intent==='bass';
      const candidates=cues.filter(c=>role?c.role===intent||c.sourceAccent===intent:beatCue(c));
      if(role&&!candidates.length){
        report.reason=intent==='vocals'?'No editable vocal attacks here. Try another section or add a voice cue.':'No editable bass notes here. Try another section or add a bass cue.';
        continue;
      }
      if(intent==='dramatic'){
        report.extendedLights=releaseImpact(cues,variation,editable,show,b,active,write);
        extended+=report.extendedLights;
      }
      if(intent==='movement'){
        const choice=stageMovement(show,music,section,variation,baseMoves);
        if(!choice){
          report.reason='No extra complete movement and return fits here. Check movement settings or choose a longer passage.';
          continue;
        }
        const {episode,targets,id,gap}=choice;
        if(episodes.some(other=>other.id===id&&other.episode.at(-1).end+gap>episode[0].start))
          throw Error('The two gestures need more recovery time. Try another movement take.');
        episodes.push(choice);
        for(const event of episode){
          const lo=Math.round(event.start*rate),hi=Math.round(event.end*rate);
          if(lo<a||hi>b||lo>=hi||!editable(id))throw Error('Could not fit a complete movement in this section.');
          for(let f=lo;f<hi;f++)write(f,event.channels[0],event.value);
          show.movements.push({...event,sectionTake:index});
        }
        movement.targets.push(...targets);
        movement.diagnostics.selectedTargets=movement.targets.length;
        const counts=movement.diagnostics.commandCounts,seconds=movement.diagnostics.danceSeconds;
        counts[id]=(counts[id]||0)+episode.length;
        seconds[id]=Math.round(1000*((seconds[id]||0)+episode.reduce((sum,e)=>sum+(e.command==='Dance'?e.end-e.start:0),0)))/1000;
        report.addedMoves=1;
        for(const target of targets)candidates.push({a:Math.round(target.time*rate),start:target.time,strength:target.score,kind:'movement arrival'});
      }
      // All accents land on a previously selected attack or a real arrival.
      // Protect every automatic source/beat/impact, manual lane and fade.
      const anchors=new Map();
      for(const cue of candidates)if(!anchors.has(cue.a)||cue.strength>anchors.get(cue.a).strength)anchors.set(cue.a,cue);
      const ordered=[...anchors.values()].sort((x,y)=>x.a-y.a);
      const peaks=ordered.filter(c=>c.kind==='musical impact'||c.kind==='movement arrival');
      if(!peaks.length)for(const cue of ordered)if(cue.kind==='bar entrance'||cue.kind==='bar marker'||cue.kind==='quiet downbeat')peaks.push(cue);
      const envelope=new Float32Array(b-a);
      const accents=intent==='dramatic'&&peaks.length?peaks:ordered;
      let last=-Infinity,order=0;
      for(const cue of accents){
        const f=cue.a;
        if(f<a||f>=b||!active(f)||f-last<Math.ceil((role?.24:intent==='dramatic'?.72:.36)*rate))continue;
        last=f;
        const width=Math.ceil((intent==='dramatic'?.42:role?.26:.22)*rate);
        for(let i=f;i<Math.min(b,f+width);i++)envelope[i-a]=Math.max(envelope[i-a],1-(i-f)/width);
        if(intent==='calm')continue;
        const hold=Math.ceil((intent==='dramatic'?.18+variation*.035:.10+variation*.02)*rate);
        // Keep an idle buffer at both edges. Adjacent take requests cannot
        // consume each other's 80 ms separation or shift a boundary attack.
        if(f<a+recovery||f+hold+recovery>b)continue;
        const routesForBeat=routes(intent,variation,order++);
        const free=id=>{
          if(!editable(id)||hold*show.stepMs<(limits[id]?.minimumUsefulDurationMs||0))return false;
          const repeat=Math.ceil((limits[id]?.minimumRepeatIntervalMs||0)/show.stepMs);
          const before=Math.max(recovery,repeat-1),after=Math.max(recovery,repeat-hold);
          if(f-before<a||f+hold+after>b)return false;
          for(let i=f-before;i<f+hold+after;i++)for(const ch of outputs.get(id).channels)
            if(show.frames[i*200+ch-1])return false;
          return true;
        };
        const ids=routesForBeat.find(group=>group.every(free));
        if(!ids)continue;
        let inMusic=true;
        for(let i=f;i<f+hold;i++)if(!active(i)){inMusic=false;break;}
        if(!inMusic)continue;
        const pair=ids.length===2?'section-'+index+'-'+serial:null;
        if(pair)pairsAdded++;
        for(const id of ids){
          for(let i=f;i<f+hold;i++)for(const ch of outputs.get(id).channels)write(i,ch,255);
          const actualStart=f*step,actualEnd=(f+hold)*step;
          added.push({id,start:cue.start,end:actualEnd,actualStart,actualEnd,a:f,b:f+hold,sectionIndex:index,
            serial:serial++,kind:'section '+intent+' response',semanticRole:'arrangement',priority:20,strength:cue.strength,
            fade:0,release:0,target:cue.start,musicTime:cue.start-shift,sectionTake:index,...(pair?{bilateralGroup:pair}:{})});
          report.addedLights++;
        }
      }
      // Thin only low-authority ornamentation, as complete spatial gestures.
      // A manual output on either side protects both halves of a mirrored pair.
      if(intent==='calm'||intent==='dramatic'||role){
        const clusters=new Map();
        for(const cue of local.get(index)){
          if(!decoration(cue))continue;
          const key=cue.bilateralGroup??cue.serial;
          if(!clusters.has(key))clusters.set(key,[]);
          clusters.get(key).push(cue);
        }
        let i=0,peak=0;
        for(const group of clusters.values()){
          const lead=group[0];
          if(lead.bilateralGroup&&group.length!==2||group.some(c=>c.a<a||c.b>b||!editable(c.id)))continue;
          while(peak<peaks.length&&peaks[peak].a<lead.a)peak++;
          const trim=intent==='calm'?++i%(variation+2)!==0:intent==='dramatic'?
            peak<peaks.length&&peaks[peak].a-lead.a<=rate*(.3+.2*variation):
            envelope[lead.a-a]>0;
          if(!trim)continue;
          if(lead.bilateralGroup)pairsRemoved++;
          for(const cue of group){
            excluded.add(cue);
            for(let f=cue.a;f<cue.b;f++)for(const ch of outputs.get(cue.id).channels)write(f,ch,0);
            report.removedLights++;
          }
        }
      }
      // Scale in-place to preserve the selected palette, authored color and
      // existing black intervals. Spatial motion travels on the beat clock.
      const beatAt=beatClock(music.beats,start-shift);
      for(let f=a;f<b&&safeZones.length;f++){
        const edge=Math.min(1,(f-a)/(.16*rate),(b-1-f)/(.16*rate));
        if(edge<=0)continue;
        const response=envelope[f-a],phase=2*Math.PI*beatAt(f*step-shift)/(variation===2?4:2);
        const centerEdge=center?edge*center(f):edge;
        for(const zone of safeZones){
          const z=zones.indexOf(zone);
          let gain;
          if(intent==='calm')gain=[.76,.62,.5][variation]+.11*response;
          else if(intent==='dramatic')gain=.62-.06*variation+response*(1.12+.16*variation);
          else if(role){
            const featured=intent==='vocals'?z>=2&&z<=4:z===1||z===5;
            gain=featured?.86+response*(.6+.14*variation):.9-.2*response;
          }else gain=.78+.33*Math.cos(phase+(variation===1?1:-1)*z*Math.PI/3)+.17*response;
          const offset=f*200+zone.channels[0]-1;
          const peak=Math.max(show.frames[offset],show.frames[offset+1],show.frames[offset+2]);
          const weight=z===0||z===3?centerEdge:edge;
          const scale=Math.min(1+weight*(gain-1),255/Math.max(peak,1));
          for(const ch of zone.channels)write(f,ch,Math.min(255,Math.round(show.frames[f*200+ch-1]*scale)));
        }
      }
      if(baseline)pending.push({a,b,changed,report});
      else if(!report.changedFrames)report.reason='No free output fits this direction without changing a protected cue.';
    }
    if(episodes.length)movement.targets.sort((a,b)=>a.time-b.time);
    if(!excluded.size&&!added.length&&!extended)return compareTiming;
    const events=lighting.events=lighting.events.filter(e=>!excluded.has(e)).concat(added).sort(sortEvent);
    origin.candidateCues+=added.length;
    origin.generatedCandidateCues+=added.length;
    origin.acceptedCues=events.length;
    origin.sectionTakes={addedCues:added.length,removedCues:excluded.size,extendedCues:extended,addedPairs:pairsAdded,removedPairs:pairsRemoved};
    origin.symmetry.acceptedPairs+=pairsAdded-pairsRemoved;
    origin.symmetry.requestedPairs+=pairsAdded;
    origin.attackCues=events.filter(e=>e.kind.startsWith('detected')).length;
    const ornament=e=>['offbeat detail','detected high attack','detected bass attack'].includes(e.kind);
    origin.roles.percussion.acceptedCues=events.filter(ornament).length;
    origin.roles.arrangement.acceptedCues=events.filter(e=>!e.role&&!ornament(e)).length;
    const errors=events.filter(e=>!e.boundaryClip?.start).map(e=>Math.abs(e.actualStart-e.start)*1000).sort((a,b)=>a-b);
    origin.quantizationMedianMs=errors[errors.length>>1]||0;
    origin.quantizationMaxMs=errors.at(-1)||0;
    return compareTiming;
  }
  const api=Object.freeze({intents,settingsFor,clear,assertIsolated,apply});
  root.SectionTakes=api;
  if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
