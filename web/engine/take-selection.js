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
  const strength={clarity:26,impact:22,contrast:18,rest:12,variety:12,restraint:10,mainBeams:30};
  const labels={clarity:'clearer vocal and bass cues',impact:'stronger musical accents',
    contrast:'more contrast between sections',rest:'more room before accents',
    variety:'less repetition',restraint:'less overlap between lights',mainBeams:'more main beams on strong hits'};
  const caveats={clarity:'busier backing under the lead',impact:'softer accents',
    contrast:'less contrast between sections',rest:'less space before accents',
    variety:'more repeated gestures',restraint:'more overlapping lights',mainBeams:'fewer main beams on strong hits'};
  const rhythm=new Set(['beat pulse','bar entrance','bar response','phrase motif',
    'phrase turnaround','quiet downbeat','bar marker','musical impact','movement arrival']);
  const quant=(time,step)=>Math.floor(time/step+.5+1e-8);

  function proposals(show,settings){
    const scenes=show.sections,seed=show.settings.seed;
    const overrides={...settings.sectionOverrides},peaks={...overrides},responses={...overrides};
    const hasManualTracks=show.settings.manualCues.length>0;
    let low=1,high=0,shaped=false,featured=false;
    for(const scene of scenes){low=Math.min(low,scene.energy);high=Math.max(high,scene.energy);}
    const byScene=scenes.map(()=>({vocals:0,bass:0}));
    // Use realized roles, not mixture onsets. Multiple lamps on one
    // musical event earn a single vote when choosing the lead.
    const votes=new Set();
    for(const event of show.lightEvents){
      const role=event.role,index=event.sectionIndex;
      if((role!=='vocals'&&role!=='bass')||!byScene[index])continue;
      const key=role+':'+(event.lampTiming?.originalFrame??event.a);
      if(votes.has(key))continue;
      votes.add(key);
      byScene[index][role]+=(.5+.5*(event.strength??.5))*(role==='vocals'?show.settings.vocalFocus:show.settings.bassFocus);
    }
    // Ease intensity in quieter passages and before large rises. Preserve the
    // user's maximum and the planner's .42/.45/.5 rhythm and impact gates.
    // Never make scene seeds into new locks or flatten an existing edit.
    for(let i=0;i<scenes.length;i++){
      const scene=scenes[i];
      if(overrides[scene.index]||scene.locked)continue;
      const relative=high-low>=.12?(scene.energy-low)/(high-low):.5;
      if(sections){
        // Reuse the section editor's complete-gesture rules. Generate one
        // row at a time so copying existing edits stays linear in song size.
        const direction=(intent,v)=>sections.settingsFor({},scene,intent,v).sectionOverrides[scene.index];
        const variation=(scene.repetitionIndex||i)%3;
        peaks[i]=relative<.4?direction('calm',0):direction('dramatic',1);
        const {vocals,bass}=byScene[i];
        const role=vocals||bass?(vocals>=bass?'vocals':'bass'):'variation';
        responses[i]=direction(role,variation);
        if(role!=='variation')featured=true;
      }
      if(high-low<.12||scene.intensity<=.5||hasManualTracks)continue;
      const rise=unit(((scenes[i+1]?.energy??scene.energy)-scene.energy)/(high-low));
      const depth=.27*(1-relative)+.12*rise;
      if(depth<.07)continue;
      const intensity=Math.max(.51,Math.round(scene.intensity*(1-depth)*100)/100);
      if(intensity>=scene.intensity)continue;
      overrides[scene.index]={intensity};shaped=true;
    }
    const alternative=(i)=>({...settings,seed:(seed+Math.imul(0x9e3779b9,i))>>>0});
    return [
      ['Accent contrast',sections?{...settings,sectionOverrides:peaks}:alternative(1)],
      [shaped?'Build and release':'Alternate phrasing',shaped?{...settings,sectionOverrides:overrides}:alternative(2)],
      [featured?'Voice and bass':'Call and response',sections?{...settings,sectionOverrides:responses}:alternative(3)]
    ];
  }

  // One bit per physical output, even for a grouped three-channel lamp.
  // Count command attacks at native FSEQ resolution, including very short
  // flashes between the standard 100 ms diagnostic samples.
  function readLights(show,outputs){
    const {frames,frameCount,channels}=show;
    const lamps=outputs.filter(o=>o.kind==='light'&&o.available!==false&&show.settings.outputEnabled[o.id]!==false);
    const levels=new Uint8Array(frameCount),attacks=new Uint32Array(frameCount);
    const bits=new Map(),lanes=[];
    lamps.forEach((output,i)=>{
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
        if(!f||frames[i-channels]!==value)attacks[f]|=lane[1];
      }
      levels[f]=count;
      if(count){
        occupied++;
        // A deliberately broad climax is allowed. Penalize persistent
        // crowding above half of the available exterior outputs.
        overlap+=unit((count/lamps.length-.5)*2);
      }
    }
    return {levels,attacks,bits,occupied,scale:Math.max(1,lamps.length),overlap};
  }

  function assess(show,outputs,reference){
    const {synchronization:sync,settings,frameCount:n,stepMs}=show;
    const quality=show.choreography.quality,step=stepMs/1000,offset=settings.offsetMs/1000;
    const {levels,attacks,bits,occupied,scale,overlap}=readLights(show,outputs);
    const anchors=new Set(),sources=new Map(),focusMasks={vocals:new Map(),bass:new Map()};
    let gestures=0,repeats=0,previous=0,repeatLength=0;
    for(const event of show.lightEvents){
      const f=event.a;
      if(!(attacks[f]&bits.get(event.id)))continue;
      // Preserve a timed gesture rather than forcing the same lamp choices.
      // Include both source turns and rhythm even beyond the bounded sync log.
      const role=event.role;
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
    return {metrics,anchors,sources,beamMatches,occupied,score:weights?Math.round(value/weights*100)/100:0};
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
    const base=assess(original,outputs,reference),candidates=[];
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
        const assessment=assess(show,outputs,reference),reason=regression(original,base,show,assessment,outputs);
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
