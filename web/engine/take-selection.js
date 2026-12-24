/* Pick a complete arrangement from existing analysis. All commands, including
 * the winning copy, come from ShowEngine. This module never patches frames.
 * Scores compare digital output on one song. They are listening suggestions,
 * not measures of detector accuracy, vehicle brightness or listener preference. */
(function(root){
  'use strict';
  const engine=root.ShowEngine||(typeof require==='function'?require('./show-engine.js'):null);
  const sections=root.SectionTakes||(typeof require==='function'?require('./section-takes.js'):null);
  const planner=root.LightPlanner||(typeof require==='function'?require('./light-planner.js'):null);
  const unit=x=>Math.max(0,Math.min(1,x));
  const percent=x=>Math.round(10000*unit(x))/100;
  const strength={alignment:24,spacing:16,phrasing:12,clarity:16,impact:12,contrast:14,rest:8,variety:6,restraint:6,mainBeams:24};
  const labels={alignment:'more attacks within one frame',spacing:'better spacing between flashes',phrasing:'more consistent returning motifs',
    clarity:'clearer vocal and bass cues',impact:'stronger musical accents',
    contrast:'more contrast between sections',rest:'more room before accents',
    variety:'less repetition',restraint:'less overlap between lights',mainBeams:'more main beams on strong hits'};
  const caveats={alignment:'fewer attacks within one frame',spacing:'tighter flash spacing',phrasing:'less consistent returning motifs',
    clarity:'busier backing under the lead',impact:'softer accents',
    contrast:'less contrast between sections',rest:'less space before accents',
    variety:'more repeated gestures',restraint:'more overlapping lights',mainBeams:'fewer main beams on strong hits'};
  const rhythm=new Set(['beat pulse','bar entrance','bar response','phrase motif',
    'phrase turnaround','quiet downbeat','bar marker','musical impact','movement arrival']);
  const quant=(time,step)=>Math.floor(time/step+.5+1e-8);

  function proposals(show,settings){
    // Choose only local, replayable edits. SectionTakes owns the timing,
    // collision, calibration and output checks for every added gesture.
    const scenes=show.sections,prior={...show.settings.sectionOverrides,...settings.sectionOverrides};
    const beats={...prior},build={...prior},answers={...prior};
    const edited=new Set(show.settings.manualCues.map(cue=>cue.outputId));
    const evidence=new Map();
    const sources=show.choreography.lighting.sourceAccents;
    const provider=sources?.groups&&sources.provider?.startsWith('scnet-')?sources.provider:null;
    let low=1,high=0;
    for(const scene of scenes){
      if(!sections||scene.locked||prior[scene.index]||scene.intensity<=0)continue;
      evidence.set(scene.index,{scene,beats:0,impacts:0,vocals:0,bass:0,seen:new Set()});
    }
    // Count a bilateral or calibrated attack once on the original frame.
    // A low-frequency transient alone is never evidence of a bass note.
    for(const cue of show.lightEvents){
      const row=evidence.get(cue.sectionIndex);
      if(!row||cue.manual||cue.fade||cue.boundaryClip||edited.has(cue.id)||show.settings.outputEnabled[cue.id]===false)continue;
      const frame=cue.lampTiming?.originalFrame??cue.a,time=frame*show.stepMs/1000;
      if(time<row.scene.start||time>=row.scene.end)continue;
      const role=cue.role||(provider&&cue.sourceAccent),impact=cue.kind==='musical impact';
      if(role==='vocals'||role==='bass'){
        const key=frame*4+(role==='vocals'?1:2);
        if(row.seen.has(key))continue;
        row.seen.add(key);
        const focus=role==='vocals'?show.settings.vocalFocus:show.settings.bassFocus;
        row[role]+=focus*(.5+.5*unit(cue.sourceStrength??cue.strength??.5));
      }else if(impact||Number.isFinite(cue.rhythmAnchorTime)){
        if(impact&&!row.seen.has(frame*4+3)){row.impacts++;row.seen.add(frame*4+3);}
        if(!row.seen.has(frame*4)){row.beats++;row.seen.add(frame*4);}
      }
    }
    for(const {scene,beats} of evidence.values())if(beats){
      low=Math.min(low,scene.energy);high=Math.max(high,scene.energy);
    }
    const dynamic=high-low>=.12,turns={vocals:0,bass:0};
    let previous=null;
    for(const scene of scenes){
      const i=scene.index,row=evidence.get(i);
      if(!row){previous=null;continue;}
      // Build one row at a time. No global changes to seed, intensity,
      // rhythm, enabled outputs, motion or the user's existing overrides.
      const direction=(intent,v)=>{
        const row=sections.settingsFor({},scene,intent,v).sectionOverrides[i];
        // A saved automatic variation replays over the same SCNet layer.
        // Hand-directed and older takes keep their original behavior.
        if(provider)row.take.sourceProvider=provider;
        else if(['phrases-v1','phrases-v2'].includes(show.choreography.lighting.arrangement?.profile))
          row.take.arrangementProfile=show.choreography.lighting.arrangement.profile;
        return row;
      };
      if(row.beats){
        // Short single-lamp responses at selected attacks. Use the shorter
        // 100 ms gesture in dense passages, 120 ms where there is room.
        const dense=row.beats>=2*(scene.end-scene.start);
        beats[i]=direction('variation',dense?0:1);

        // Thin ornamentation before a rise and in quiet passages. Let the
        // section planner sustain a release on existing peaks at the crest.
        const relative=dynamic?(scene.energy-low)/(high-low):.5;
        const next=evidence.get(i+1);
        const rise=dynamic&&next?.beats?(next.scene.energy-scene.energy)/(high-low):0;
        build[i]=relative<.4||rise>=.25?direction('calm',rise>=.5?2:1):
          direction('dramatic',relative>=.8&&row.impacts?2:0);
      }

      // Trade the lead across sections only when both parts have support.
      // Otherwise follow the clear lead or alternate front/rear beat pairs.
      const {vocals,bass}=row;
      if(!vocals&&!bass){
        previous=null;
        if(row.beats)answers[i]=direction('variation',2);
        continue;
      }
      let lead=vocals>=bass?'vocals':'bass';
      if(previous===lead&&Math.min(vocals,bass)>=.25*Math.max(vocals,bass))
        lead=lead==='vocals'?'bass':'vocals';
      answers[i]=direction(lead,turns[lead]++%3);
      previous=lead;
    }
    const response=turns.vocals&&turns.bass?'Voice and bass':turns.vocals?'Vocal response':turns.bass?'Bass response':'Call and response';
    return [
      ['Tight beat accents',{...settings,sectionOverrides:beats}],
      [dynamic?'Build and release':'Peak accents',{...settings,sectionOverrides:build}],
      [response,{...settings,sectionOverrides:answers}]
    ];
  }

  // Choose reference attacks once from the music, independently of which
  // cues each arrangement happened to retain. Group coincident bands and
  // take local maxima only for scoring. This never moves a musical cue.
  function referenceAttacks(music,show){
    const {settings,stepMs,frameCount}=show;
    const weights=new Float32Array(frameCount),targets=[];
    function add(time,strength,confidence=1){
      if(!Number.isFinite(time)||!Number.isFinite(strength)||strength<.65||
          !Number.isFinite(confidence)||confidence<.55)return;
      const frame=quant(time+settings.offsetMs/1000,stepMs/1000);
      if(frame>=0&&frame<frameCount-1)weights[frame]=Math.max(weights[frame],unit(strength)*unit(confidence));
    }
    for(const list of [music.onsets,music.hits,music.impacts])if(Array.isArray(list)){
      for(const event of list)if(event)add(event.time,event.strength,event.confidence);
    }
    for(const list of [music.vocals?.notes,music.bassNotes])if(Array.isArray(list)){
      for(const event of list)if(event)add(event.start??event.time,event.strength,event.confidence);
    }
    // A single visual start cannot satisfy two overlapping ±1 frame windows.
    const radius=Math.max(2,Math.ceil(100/stepMs)-1);
    for(let f=0;f<frameCount;f++)if(weights[f])targets.push(f);
    targets.sort((a,b)=>weights[b]-weights[a]||a-b);
    const taken=new Uint8Array(frameCount);
    return targets.filter(f=>{
      if(taken[f])return false;
      taken.fill(1,Math.max(0,f-radius),f+radius+1);
      return true;
    });
  }

  function alignedAttacks(show,{attacks,bits},targets){
    if(!targets.length)return null;
    const calibration=show.settings.applyLampTiming&&show.settings.vehicleTimingCalibration;
    let edges=attacks;
    if(calibration?.enabled){
      // Keep physical spacing on the command clock. Judge synchronization
      // on the musical clock only for a verified advance of a real edge.
      edges=attacks.slice();
      const shifted=[];
      for(const event of show.lightEvents){
        const c=event.lampTiming,mask=bits.get(event.id),at=event.a;
        if(!c?.advanceFrames||!(attacks[at]&mask))continue;
        const latency=calibration.outputs?.[event.id]?.activationLatencyMs;
        if(!(latency>0&&latency<=350)||c.activationLatencyMs!==latency||c.calibrationId!==calibration.calibrationId||
            c.advanceFrames!==Math.min(Math.floor(350/show.stepMs),Math.round(latency/show.stepMs))||
            c.originalFrame!==at+c.advanceFrames||c.originalFrame>=edges.length)continue;
        edges[at]&=~mask;
        shifted.push([c.originalFrame,mask]);
      }
      // Restore moved starts separately so two consecutive corrections on
      // one lamp cannot erase the first corrected edge.
      for(const [frame,mask] of shifted)edges[frame]|=mask;
    }
    let matched=0;
    for(const f of targets)if(edges[f]||edges[f-1]||edges[f+1])matched++;
    return percent(matched/targets.length);
  }

  // Compare eight equal parts of each recurring section. A left/right
  // answer counts as an intentional repeat. Normalize intensity so a
  // returning motif may grow. Never infer a match from two empty vectors.
  function phraseScore(show,{activeMasks,lamps}){
    const first=new Map(),width=lamps.length;
    if(!width)return null;
    const mirror=lamps.map(({id},i)=>{
      const opposite=id.replace(/^(left|right)-/,side=>side==='left-'?'right-':'left-');
      const j=lamps.findIndex(o=>o.id===opposite);
      return j<0?i:j;
    });
    const step=show.stepMs/1000,offset=show.settings.offsetMs/1000;
    let total=0,pairs=0;
    for(const section of show.sections){
      const group=section.recurrenceGroup;
      if(group==null||group==='')continue;
      const start=Math.max(0,quant(section.start+offset,step));
      const end=Math.min(show.frameCount,quant(section.end+offset,step));
      if(end-start<8)continue;
      const bins=new Float64Array(8*width);
      for(let f=start;f<end;f++){
        const base=Math.floor(8*(f-start)/(end-start))*width;
        for(let mask=activeMasks[f];mask;mask&=mask-1)bins[base+31-Math.clz32(mask&-mask)]++;
      }
      let norm=0;
      for(const x of bins)norm+=x*x;
      const prior=first.get(group);
      if(!prior){first.set(group,{bins,norm});continue;}
      if(!norm&&!prior.norm)continue;
      pairs++;
      if(!norm||!prior.norm)continue;
      let same=0,reflected=0;
      for(let i=0;i<bins.length;i++){
        same+=bins[i]*prior.bins[i];
        reflected+=bins[i]*prior.bins[i-i%width+mirror[i%width]];
      }
      total+=Math.max(same,reflected)/Math.sqrt(norm*prior.norm);
    }
    return pairs?percent(total/pairs):null;
  }

  // One bit per physical output, even for a grouped three-channel lamp.
  // Count command attacks at native FSEQ resolution, including very short
  // flashes between the standard 100 ms diagnostic samples.
  function readLights(show,outputs){
    const {frames,frameCount,channels}=show;
    const lamps=outputs.filter(o=>o.kind==='light'&&o.available!==false&&show.settings.outputEnabled[o.id]!==false);
    const levels=new Uint8Array(frameCount),attacks=new Uint32Array(frameCount);
    const bits=new Map(),lanes=[];
    const activeMasks=new Uint32Array(frameCount),changedAt=new Int32Array(lamps.length).fill(-1);
    let booleanMask=0,previous=0,intervals=0,credit=0,shortGaps=0;
    lamps.forEach((output,i)=>{
      if(output.mode==='boolean'&&!(show.settings.outerBeamRamping&&output.optionalMode==='ramp'))booleanMask|=1<<i;
      bits.set(output.id,1<<i);
      for(const ch of output.channels)lanes.push([ch-1,1<<i]);
    });
    let occupied=0,overlap=0;
    for(let f=0,p=0;f<frameCount;f++,p+=channels){
      let active=0,count=0;
      for(const lane of lanes){
        const i=p+lane[0],value=frames[i];
        if(value<=127)continue;
        if(!(active&lane[1])){active|=lane[1];count++;}
      }
      // A ramp command change or a handoff between OR-combined addresses
      // is not a new rising edge on the physical output.
      activeMasks[f]=active;
      attacks[f]=active&~previous;
      for(let mask=(active^previous)&booleanMask;mask;mask&=mask-1){
        const bit=mask&-mask,index=31-Math.clz32(bit);
        if(changedAt[index]!==-1){
          const ms=(f-changedAt[index])*show.stepMs;
          intervals++;
          credit+=unit(ms/100);
          if((active&bit)&&ms<40)shortGaps++;
        }
        changedAt[index]=f;
      }
      previous=active;
      levels[f]=count;
      if(count){
        occupied++;
        // A deliberately broad climax is allowed. Penalize persistent
        // crowding above half of the available exterior outputs.
        overlap+=unit((count/lamps.length-.5)*2);
      }
    }
    return {levels,attacks,bits,occupied,activeMasks,lamps,shortGaps,spacing:intervals?percent(credit/intervals):null,scale:Math.max(1,lamps.length),overlap};
  }

  function assess(show,outputs,reference,targets){
    const {synchronization:sync,settings,frameCount:n,stepMs}=show;
    const quality=show.choreography.quality,step=stepMs/1000,offset=settings.offsetMs/1000;
    const readout=readLights(show,outputs);
    const {levels,attacks,bits,occupied,scale,overlap,shortGaps}=readout;
    const anchors=new Set(),sources=new Map(),focusMasks={vocals:new Map(),bass:new Map()};
    let gestures=0,repeats=0,previous=0,repeatLength=0;
    for(const event of show.lightEvents){
      const f=event.a;
      if(!(attacks[f]&bits.get(event.id)))continue;
      // Preserve a timed gesture rather than forcing the same lamp choices.
      // Include both source turns and rhythm even beyond the bounded sync log.
      const role=event.role;
      // Match each actual output, including both halves of a source pair.
      // An unrelated attack on the same frame cannot satisfy this guard.
      if(event.sourceAccent&&show.choreography.lighting.sourceAccents?.provider?.startsWith('scnet-'))
        anchors.add(JSON.stringify(['source',event.sourceAccent,event.id,event.sourceEventTime,f,event.b]));
      const focus=role==='vocals'||role==='bass'?role:event.kind==='section vocals response'?'vocals':
        event.kind==='section bass response'?'bass':null;
      if(focus)focusMasks[focus].set(f,(focusMasks[focus].get(f)||0)|bits.get(event.id));
      if(role||event.instrument||rhythm.has(event.kind)||event.semanticRhythmAttack||event.semanticTargetAttack||
          event.semanticTier==='structural'||event.semanticTier==='climax'){
        anchors.add(JSON.stringify([role||event.kind,event.sourceEventTime??event.musicTime,f]));
      }
    }
    for(let f=0;f<n;f++)if(attacks[f]){
      const current=attacks[f];
      repeatLength=current===previous?repeatLength+1:1;
      if(repeatLength>2)repeats++;
      previous=current;gestures++;
    }
    let clarity=0,importance=0;
    for(const row of sync.eventEvidence){
      if(row.realizationStatus!=='matched'||!Number.isFinite(row.commandTime))continue;
      const key=JSON.stringify([row.eventClass,row.desiredPerceptualTime,row.commandTime]);
      sources.set(key,(sources.get(key)||0)+1);
      if(row.eventClass!=='vocals'&&row.eventClass!=='bass')continue;
      const f=quant(row.commandTime,step),mask=attacks[f];
      if(!mask)continue;
      const focus=row.eventClass==='vocals'?settings.vocalFocus:settings.bassFocus;
      const weight=focus*(.25+.75*(row.salience??.5));
      // Count the foreground as one musical gesture, even if paired lights
      // answer the voice together. Penalize unrelated, simultaneous cues.
      let foreground=0;
      for(let m=focusMasks[row.eventClass].get(f)||0;m;m&=m-1)foreground++;
      const other=Math.max(0,levels[f]-foreground);
      clarity+=weight*unit(foreground/Math.max(1,foreground+other));
      importance+=weight;
    }
    let contrast=0,variation=0,prior=null;
    for(const section of show.sections){
      const a=Math.max(0,quant(section.start+offset,step)),b=Math.min(n,quant(section.end+offset,step));
      if(b<=a)continue;
      let sum=0;
      for(let f=a;f<b;f++)sum+=levels[f];
      const light=sum/((b-a)*scale);
      if(prior){
        const delta=section.energy-prior.energy;
        if(Math.abs(delta)>=.07){
          contrast+=Math.abs(delta)*unit(.5+Math.sign(delta)*(light-prior.light)*2.5);
          variation+=Math.abs(delta);
        }
      }
      prior={light,energy:section.energy};
    }
    let impact=0,rest=0,total=0;
    const lead=Math.max(1,Math.round(120/stepMs)),tail=Math.max(1,Math.round(100/stepMs));
    for(const event of show.choreography.impacts){
      if(event.strength<.6)continue;
      const f=quant(event.time+offset,step);
      if(f<lead||f>=n-1)continue;
      let before=0,peak=0,hit=false;
      for(let i=f-lead;i<f;i++)before+=levels[i];
      for(let i=f;i<Math.min(n,f+tail);i++){
        peak=Math.max(peak,levels[i]);
        if(attacks[i])hit=true;
      }
      before/=lead;
      const weight=event.strength;
      total+=weight;
      if(hit){
        impact+=weight*unit(.35+1.5*(peak-before)/scale);
        rest+=weight*(1-unit(before/scale));
      }
    }
    const rep=quality?.repetition;
    const metrics={
      alignment:alignedAttacks(show,readout,targets),spacing:readout.spacing,phrasing:phraseScore(show,readout),
      clarity:importance?percent(clarity/importance):null,
      impact:total?percent(impact/total):null,
      contrast:variation?percent(contrast/variation):null,
      rest:total?percent(rest/total):null,
      variety:gestures?percent(1-.65*repeats/gestures-.35*(rep?.adjacentRepeatRate||0)):null,
      restraint:occupied?percent(1-overlap/occupied):null,
      matched:sync.matched,selected:sync.selected,maxErrorMs:sync.maxErrorMs==null?null:Math.round(sync.maxErrorMs*1000)/1000
    };
    // Use the same selected moments for every take. Lowering the number of
    // targets or adding flashes between them cannot improve this measure.
    let beamMatches;
    if(reference?.targetFrames?.length&&reference.enabledSides){
      const {matches,summary}=planner.mainBeamTiming(show,reference);
      beamMatches=matches;
      metrics.mainBeams=percent((summary.matched+summary.paired)/(reference.targetFrames.length*reference.enabledSides));
    }
    let value=0,weights=0;
    for(const [name,weight] of Object.entries(strength))if(metrics[name]!=null){
      value+=metrics[name]*weight;weights+=weight;
    }
    return {metrics,anchors,sources,beamMatches,occupied,shortGaps,score:weights?Math.round(value/weights*100)/100:0};
  }

  function protectedFrames(original,candidate,outputs){
    const {settings,stepMs,channels,frameCount,frames}=original,other=candidate.frames,step=stepMs/1000;
    if(candidate.frameCount!==frameCount||candidate.stepMs!==stepMs||candidate.channels!==channels)return false;
    // Motion is not being edited. Check full tracks, including closure
    // overrides and return commands. Muted outputs must stay completely off.
    for(const output of outputs){
      const muted=output.available===false||settings.outputEnabled[output.id]===false;
      if(!muted&&output.mode!=='closure')continue;
      for(const ch of output.channels)for(let i=ch-1;i<frames.length;i+=channels){
        if(muted?other[i]!==0:frames[i]!==other[i])return false;
      }
    }
    const byId=new Map(outputs.map(o=>[o.id,o]));
    for(const id of new Set(settings.manualCues.map(c=>c.outputId))){
      for(const ch of byId.get(id).channels)for(let f=0;f<frameCount;f++){
        const i=f*channels+ch-1;
        if(frames[i]!==other[i])return false;
      }
    }
    for(const section of original.sections){
      if(!section.locked&&!settings.sectionOverrides[section.index])continue;
      const offset=settings.offsetMs/1000;
      const a=Math.max(0,Math.floor((section.start+Math.min(0,offset))/step));
      const b=Math.min(frameCount,Math.ceil((section.end+Math.max(0,offset))/step));
      for(let i=a*channels;i<b*channels;i++)if(frames[i]!==other[i])return false;
    }
    return true;
  }

  function regression(original,base,show,assessment,outputs){
    if(!protectedFrames(original,show,outputs))return 'An edited section, manual cue or movement would change.';
    if(base.beamMatches)for(const [frame,mask] of base.beamMatches){
      if((assessment.beamMatches.get(frame)&mask)!==mask)return 'A main beam would miss a strong hit.';
    }
    const before=original.synchronization,now=show.synchronization;
    for(const group of ['targets','mechanical']){
      const a=before[group],b=now[group];
      if(b.selected<a.selected||b.matched<a.matched||b.highSalienceSelected<a.highSalienceSelected||
          b.highSalienceCollisionLoss>a.highSalienceCollisionLoss)return 'A selected musical or movement target would lose priority.';
    }
    for(const [key,count] of base.sources)if((assessment.sources.get(key)||0)<count)return 'A synchronized cue would move or disappear.';
    for(const key of base.anchors)if(!assessment.anchors.has(key))return 'A protected musical attack would move or disappear.';
    for(const role of ['vocals','bass']){
      const a=before.roles[role],b=now.roles[role];
      if(b.matched<a.matched||b.selected<a.selected)return 'A voice or bass cue would be lost.';
    }
    const manualKey=row=>JSON.stringify([row.cueId,row.role,row.time,row.status]);
    const manual=new Set(now.manual.map(manualKey));
    for(const row of before.manual){
      if(row.status==='matched'&&!manual.has(manualKey(row)))
        return 'A hand-placed musical cue would be lost.';
    }
    const tiers=original.choreography.quality?.hierarchy?.tiers;
    for(const [name,row] of Object.entries(tiers||{})){
      const next=show.choreography.quality?.hierarchy?.tiers?.[name];
      if(!next||next.attackMatched<row.attackMatched||next.activeMatched<row.activeMatched)return 'A musical priority would lose coverage.';
    }
    if(assessment.shortGaps>base.shortGaps)return 'More flashes would restart after less than 40 ms of darkness.';
    if(base.occupied&&!assessment.occupied)return 'The take would remove all exterior lighting.';
    return null;
  }

  function select(music,settings={},options={}){
    const {timing,onProgress}=options;
    const outputs=engine.getCapabilities().outputs;
    const original=options.original||engine.generate(music,settings,timing);
    if(!original.validation?.valid||options.original&&!engine.validate(original,music,timing).valid)
      throw Error('The original arrangement is invalid.');
    const reference=original.settings.mainBeamAccents?original.choreography.lighting.mainBeams:null;
    const targets=referenceAttacks(music,original);
    const base=assess(original,outputs,reference,targets),candidates=[];
    const report={version:1,attempted:1,eligible:1,winner:0,changed:false,reason:'',improved:[],tradeoffs:[],candidates};
    candidates.push({name:'Current arrangement',eligible:true,reason:'',score:base.score,metrics:base.metrics});
    let winner=original,chosen=settings;
    const editable=original.sections.some(s=>!s.locked&&!original.settings.sectionOverrides[s.index]);
    if(editable&&!original.stats.silent&&base.occupied){
      const variants=proposals(original,settings);
      for(const [name,input] of variants){
        onProgress?.(report.attempted/(variants.length+1),'Checking '+name.toLowerCase()+'…');
        report.attempted++;
        let show;
        // A rejected alternative cannot replace the valid original. Do not
        // retain every frame buffer or put candidate music into saved reports.
        try{show=engine.generate(music,input,timing);}
        catch(error){
          if(error?.name==='AbortError')throw error;
          candidates.push({name,eligible:false,reason:'This variation could not be compiled.',score:null,metrics:null});continue;
        }
        if(!show.validation?.valid){
          candidates.push({name,eligible:false,reason:'This variation failed final checks.',score:null,metrics:null});continue;
        }
        const assessment=assess(show,outputs,reference,targets),reason=regression(original,base,show,assessment,outputs);
        candidates.push({name,eligible:!reason,reason:reason||'',score:assessment.score,metrics:assessment.metrics});
        if(reason)continue;
        report.eligible++;
        if(assessment.score>candidates[report.winner].score){
          report.winner=candidates.length-1;winner=show;chosen=input;
        }
      }
    }
    report.changed=report.winner!==0;
    const best=candidates[report.winner];
    for(const key of Object.keys(strength)){
      if(base.metrics[key]===null||best.metrics[key]===null)continue;
      if(best.metrics[key]>base.metrics[key])report.improved.push(key);
      if(best.metrics[key]<base.metrics[key])report.tradeoffs.push(key);
    }
    const gain=report.improved.sort((a,b)=>strength[b]*(best.metrics[b]-base.metrics[b])-strength[a]*(best.metrics[a]-base.metrics[a]))[0];
    report.reason=report.changed?(gain?'Selected '+best.name+' for '+labels[gain]+'.':'Selected '+best.name+'.'):
      !editable?'Every section is edited or locked. Reset or unlock a section to compare new takes.':
      report.attempted===1?'Kept the current arrangement. There are no exterior cues to compare.':
      report.eligible===1?'Kept the current arrangement to protect its cues and edits.':'The current arrangement already ranked highest.';
    const cost=report.tradeoffs.filter(k=>base.metrics[k]-best.metrics[k]>=1)
      .sort((a,b)=>strength[b]*(base.metrics[b]-best.metrics[b])-strength[a]*(base.metrics[a]-best.metrics[a]))[0];
    if(cost)report.reason+=' Listen for '+caveats[cost]+'.';
    onProgress?.(1,report.reason);
    const show={...winner,choreography:{...winner.choreography,takeSelection:report}};
    return {show,settings:chosen,report};
  }

  const api={select};
  root.TakeSelection=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
