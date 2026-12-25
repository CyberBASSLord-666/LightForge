// Staged only in the isolated SCNet QA application. Keep the editor on its
// current show until the native result and a new, valid compilation agree.
(function(root){
  'use strict';
  const MODEL='98228931494151762a1c4ab1ec7899a894b1f81fd4a509921a9d2f9bacc50845';
  const LEGACY='scnet-982289314941-ort1251-w485100-s363825-v1';
  const TREBLE=LEGACY+'-treble-v2',PROVIDER=TREBLE+'-melody-v1';
  const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const elapsed=start=>Math.round(performance.now()-start);
  function check(ok){if(!ok)throw Error('Advanced analysis did not pass verification.');}

  function enrich(music,result,expectedSHA,planner){
    const c=result?.cues;
    check(result?.status==='complete'&&result.modelSHA256===MODEL&&
      /^[a-f0-9]{64}$/.test(result.sourceSHA256)&&(!expectedSHA||result.sourceSHA256===expectedSHA)&&
      c?.provider===PROVIDER&&c.lanes===226&&planner.nativeEvents(c,music.duration)?.length&&
      result.windows===1+Math.ceil(Math.max(0,c.frames-485100)/363825));
    const mix=music.nativeCues;
    const stereo=mix?.lanes===1&&planner.nativeEvents(mix,music.duration)?.length?mix:null;
    // Never truncate a source list in time to make room for less specific hits.
    const join=stereo&&stereo.events.length+c.events.length<=8192;
    const nativeCues=join?{...c,lanes:227,events:c.events.concat(stereo.events)
      .sort((a,b)=>a[0]-b[0]||a[1]-b[1])}:c;
    check(planner.nativeEvents(nativeCues,music.duration));
    return {...music,nativeCues,scnet:{provider:PROVIDER,motifRouting:'paired-v4',modelSHA256:MODEL,
      sourceSHA256:result.sourceSHA256,windows:result.windows,stereoProvider:stereo?.provider||null,
      separateMix:join?null:stereo,elapsedMs:result.elapsedMs,cached:result.cached===true}};
  }

  function quick(music){
    const {scnet,nativeCues,...base}=music;
    const {melody,...record}=nativeCues;
    const mix=scnet.separateMix||(nativeCues.lanes===227&&scnet.stereoProvider?
      {...record,provider:scnet.stereoProvider,lanes:1,events:nativeCues.events.filter(e=>e[1]===0)}:null);
    return mix?{...base,nativeCues:mix}:base;
  }

  function differences(before,after){
    check(before.frameCount===after.frameCount&&before.stepMs===after.stepMs&&
      before.frames.length===after.frames.length&&after.frames.length===after.frameCount*200);
    let changedFrames=0,changedBytes=0,outsideExterior=0;
    for(let i=0;i<before.frames.length;i+=200){
      let changed=false;
      for(let ch=0;ch<200;ch++)if(before.frames[i+ch]!==after.frames[i+ch]){
        changed=true;changedBytes++;if(ch>=30)outsideExterior++;
      }
      if(changed)changedFrames++;
    }
    const accents=after.choreography?.lighting?.sourceAccents;
    const outputs=root.VehicleProfile?.outputs||(typeof require==='function'?
      require('../web/engine/vehicle-profile.js').outputs:[]);
    let maxErrorMs=0,edgeErrors=0,minHoldMs=Infinity;
    const starts=new Set(),routes=new Map();
    for(const cue of after.lightEvents||[]){
      if(!cue.sourceAccent)continue;
      const channels=outputs.find(o=>o.id===cue.id)?.channels;
      const target=cue.sourceEventTime*1000+after.settings.offsetMs;
      maxErrorMs=Math.max(maxErrorMs,Math.abs(cue.a*after.stepMs-target));
      minHoldMs=Math.min(minHoldMs,(cue.b-cue.a)*after.stepMs);
      starts.add(cue.a);
      const motif=cue.sourceAccent==='melody'&&cue.melodicMotif!=null&&Number.isInteger(cue.motifSlot);
      if(!channels?.length||channels.some(ch=>{
        const v=f=>after.frames[f*200+ch-1];
        if(cue.a<1||v(cue.a-1)!==0||v(cue.a)!==255)return true;
        if(motif){
          if((cue.b-cue.a)*after.stepMs<100)return true;
          for(let f=cue.a;f<cue.b;f++)if(v(f)!==255)return true;
        }
        return false;
      })){edgeErrors++;continue;}
      if(motif){
        // Count a route once, only after two distinct attacks on the
        // actual channel(s). Duplicate metadata is not a second flash.
        const key=JSON.stringify([cue.melodicMotif,cue.motifSlot,cue.id]);
        if(!routes.has(key))routes.set(key,new Set());
        routes.get(key).add(cue.a);
      }
    }
    return {changedFrames,changedBytes,outsideExterior,frameCount:after.frameCount,stepMs:after.stepMs,
      beforeTransitions:before.stats.lightTransitions,afterTransitions:after.stats.lightTransitions,
      groups:accents?.groups||0,retimed:accents?.retimed||0,roles:accents?.roles||{},
      connected:accents?.connected||0,drumReplies:accents?.drumReplies||0,shapedHolds:accents?.shapedHolds||0,
      pitchCandidates:accents?.pitchCandidates||0,melodyGestures:accents?.roles.melody||0,
      vocalGestures:accents?.vocalGestures||0,thinnedBursts:accents?.thinnedBursts||0,
      motifs:accents?.motifs||0,returningSlots:accents?.returningSlots||0,motifGestures:accents?.motifGestures||0,contrastHolds:accents?.contrastHolds||0,
      pairedSlots:accents?.pairedSlots||0,pairedMotifs:accents?.pairedMotifs||0,
      repeatSequences:accents?.repeatSequences||0,repeatTriples:accents?.repeatTriples||0,
      extendedMotifs:accents?.extendedMotifs||0,motifBlockers:accents?.motifBlockers||{},
      verifiedReturningSlots:[...routes.values()].filter(frames=>frames.size>1).length,
      sourceEdges:starts.size,edgeErrors,maxErrorMs:Math.round(maxErrorMs*1000)/1000,
      minHoldMs:Number.isFinite(minHoldMs)?minHoldMs:null,
      darkEnd:after.frames.subarray(-200).every(v=>v===0)};
  }

  // The Android QA bridge accepts numeric measurements and digests only.
  // Leave internal profile names in the editor, never in the report.
  function arcStats(show){
    const value=show.choreography.lighting.arrangement;
    if(!value)return null;
    const {profile,...counts}=value;
    check(profile==='arc-v5'&&Object.values(counts).every(Number.isFinite));
    return {version:5,...counts};
  }

  function verifyGestures(metrics){
    check(!metrics.outsideExterior&&metrics.afterTransitions<=metrics.beforeTransitions&&
      !metrics.edgeErrors&&metrics.sourceEdges===metrics.groups&&
      metrics.verifiedReturningSlots===metrics.returningSlots&&
      (!metrics.groups||metrics.minHoldMs>=100&&metrics.maxErrorMs<=metrics.stepMs/2));
  }

  if(typeof module!=='undefined'&&module.exports){
    module.exports={enrich,quick,differences,MODEL,PROVIDER,TREBLE};
    return;
  }
  const app=root.LightForgeApp,android=root.Android;
  if(!app||!android?.startScnet)return;
  const {state}=app,button=document.createElement('button'),note=document.createElement('p');
  const card=document.createElement('section'),dialog=document.createElement('dialog');
  card.className='guide-card';card.id='scnetCard';
  button.className='button primary';button.type='button';button.id='scnetEnhance';
  note.className='fine-print';note.setAttribute('role','status');
  const compare=document.createElement('button');
  compare.className='text-button';compare.type='button';compare.id='scnetCompare';
  const dynamics=root.ScnetDynamics;
  const option=document.createElement('label');
  option.className='toggle';
  option.innerHTML='<span><b>Phrase dynamics</b><small></small></span>'+
    '<input type="checkbox" id="scnetPhraseDynamics"><i></i>';
  const shape=option.querySelector('input'),hint=option.querySelector('small');
  // The preference is for new enhancements only. A saved project's
  // backing profile always wins, including an older project with none.
  const preference='lightforge-scnet-phrase-default';
  let preferPhrase=true;
  try{preferPhrase=root.localStorage.getItem(preference)!=='off';}catch{}
  function rememberPhrase(enabled){
    preferPhrase=enabled;
    try{root.localStorage.setItem(preference,enabled?'on':'off');}catch{}
  }
  card.append(option,button,compare,note);
  const eligible=()=>state.show?.stepMs===20&&!state.settings.offsetMs&&
    !state.settings.vehicleTimingCalibration?.enabled&&!state.settings.musicCues?.length&&
    !state.settings.manualCues?.length&&!state.settings.vocalRegions?.length;
  document.querySelector('#workingStudio .quick-actions').after(card);
  dialog.innerHTML='<h2>SCNet · on device</h2><p role="status"></p><button class="button" type="button">Cancel</button>';
  dialog.setAttribute('aria-label','Advanced analysis');
  document.body.append(dialog);
  const status=dialog.querySelector('p'),cancel=dialog.querySelector('button');
  let running=false,controller=null;
  const ready=()=>!!state.project&&!state.busy&&!state.loadingProject&&!state.composing&&
    app.currentShowMatches()&&state.music?.engine?.quality==='quick';
  function update(){
    const advanced=[LEGACY,TREBLE,PROVIDER].includes(state.music?.scnet?.provider);
    card.hidden=!ready();
    button.disabled=running;
    compare.hidden=!advanced;
    compare.disabled=running;
    const active=advanced&&state.settings.sourceAccents&&state.settings.nativeAccents;
    const current=advanced&&state.music.scnet.provider===PROVIDER;
    const shaped=current&&[dynamics.PROFILE,dynamics.LEGACY_PROFILE].includes(state.music.scnet.backingProfile);
    shape.checked=advanced?!!shaped:eligible()&&preferPhrase;
    option.hidden=advanced&&!current;
    shape.disabled=running||(!eligible()&&!shaped)||(advanced&&!active);
    const stats=state.show?.choreography?.lighting?.backingDynamics;
    const detail=!eligible()?'Use 20 ms timing, zero global offset and no manual cues, vocal edits or calibration.':
      current&&!active?'Preview source accents to compare phrase dynamics.':
      shaped&&stats?(state.show.choreography.lighting.arrangement?.removedStarts??0)+' supporting flashes removed · '+
        (stats.shorter+stats.longer)+' backing holds adjusted · '+(stats.returns?.exchanges||0)+' changes for repeated phrases.':
      'Give quiet passages space and echo returning phrases without adding flashes.';
    if(hint.textContent!==detail)hint.textContent=detail;
    const compareTitle=active?'Preview without source accents':'Preview source accents';
    if(compare.textContent!==compareTitle)compare.textContent=compareTitle;
    const title=advanced?'Return to Quick Mix':'Enhance with SCNet';
    if(button.textContent!==title)button.textContent=title;
    const accents=state.show?.choreography?.lighting?.sourceAccents;
    const returns=accents?.returningSlots||0,sequences=accents?.repeatSequences||0;
    const text=advanced&&!active?'Quick Mix preview · SCNet details saved on this device.':advanced?'SCNet · '+(accents?.groups||0)+' refined accents · '+(accents?.roles.melody||0)+' melodic gestures · '+(accents?.motifs||0)+(accents?.motifs===1?' possible recurring phrase · ':' possible recurring phrases · ')+
      sequences+(sequences===1?' repeated sequence · ':' repeated sequences · ')+
      returns+(returns===1?' repeated lamp position · ':' repeated lamp positions · ')+
      (state.music.scnet.cached?'reused verified events':(state.music.scnet.elapsedMs/1000).toFixed(1)+' s on device')+'. Original audio retained.':
      'Experimental · Separate drums, bass, vocals and other sounds. Follow pitched phrases on the exterior lights. Runs offline.';
    if(note.textContent!==text)note.textContent=text;
  }
  const stop=()=>controller?.abort();
  cancel.onclick=stop;
  dialog.oncancel=e=>{e.preventDefault();stop();};
  const assertActive=signal=>{if(signal.aborted)throw new DOMException('Canceled','AbortError');};
  // Quick Mix can finish after onPause. Only wait for a resumed Activity,
  // never retry a rejected service start or a failed native job.
  async function benchmarkReady(report,signal){
    const start=performance.now();
    // Earlier lab bridges enforce foreground ownership at start but lack
    // the separate status method. Web visibility is only a wait hint.
    const gateStatus=()=>typeof android.scnetBenchmarkGate==='function'?
      android.scnetBenchmarkGate():document.hidden?1:0;
    let gate=gateStatus();
    if(gate===1){
      const previous=status.textContent;
      status.textContent='Return to LightForge to continue the benchmark.';
      do{
        await delay(250);
        assertActive(signal);
        report.foregroundWaitMs=elapsed(start);
        if(report.foregroundWaitMs>=90000)break;
        gate=gateStatus();
      }while(gate===1);
      status.textContent=previous;
    }
    if(gate!==0){report.blocked=gate;check(false);}
  }
  async function analyze(project,signal,report,fresh=false,owns=null){
    if(owns){
      await benchmarkReady(report,signal);
      assertActive(signal);
      check(owns());
    }
    const total=1+Math.ceil(Math.max(0,Math.round(project.duration*44100)-485100)/363825);
    const start=performance.now(),token=fresh?android.startScnetFresh(project.id):android.startScnet(project.id);
    if(!token)report.startRejected=true;
    check(token);
    const cancelNative=()=>android.cancelScnet(token);
    signal.addEventListener('abort',cancelNative,{once:true});
    try{
      while(elapsed(start)<3610000){
        assertActive(signal);
        const raw=android.pollScnet(token);
        if(raw){
          let result;
          try{result=JSON.parse(raw);}
          catch(error){report.invalidResult=true;throw error;}
          if(result?.status==='error'){report.nativeFailed=true;check(false);}
          if(result?.status!=='complete'||
            (fresh&&(result.cached||!Number.isInteger(result.windows)||result.windows<1||result.computedWindows!==result.windows))||
            (result.cached&&(result.computedWindows!==0||result.inferenceMs!==0))){
            report.invalidResult=true;check(false);
          }
          Object.assign(report,{pollMs:elapsed(start),nativeMs:result.elapsedMs,
            inferenceMs:result.inferenceMs,cached:result.cached===true,computedWindows:result.computedWindows,
            windows:result.windows,sourceSHA256:result.sourceSHA256,modelSHA256:result.modelSHA256});
          return result;
        }
        const done=android.scnetCompletedWindows?.(token)??0;
        status.textContent='Separating four sources · '+Math.max(0,done)+' of '+total+
          ' windows complete · '+Math.floor(elapsed(start)/1000)+' s';
        await delay(250);
      }
      report.analysisTimedOut=true;
      throw Error('Analysis timed out.');
    }catch(e){report.pollMs=elapsed(start);cancelNative();throw e;}
    finally{signal.removeEventListener('abort',cancelNative);}
  }
  // SCNet replaces detail in the unshaped arrangement. The editor may be
  // displaying a thinner Quick Mix, which is not its transition allowance.
  // Never mutate the saved analysis or install this control in the editor.
  const profiledQuick=snap=>['phrases-v1','phrases-v2'].includes(snap.music.arrangementProfile)&&
    snap.show?.choreography?.lighting?.arrangement?.profile===snap.music.arrangementProfile;
  async function originalQuick(snap,signal,owns){
    if(!profiledQuick(snap))return snap.show;
    const {arrangementProfile,...music}=snap.music;
    const result=await root.ShowCompiler.generate(music,snap.settings,()=>{},signal);
    assertActive(signal);check(owns()&&result.show.validation.valid);
    return result.show;
  }
  async function compareQuick(report){
    if(!profiledQuick(state)||!eligible())return;
    const snap=app.captureSnapshot(),project=state.project,key=JSON.stringify(snap.settings);
    const owns=()=>ready()&&state.project===project&&state.music===snap.music&&state.show===snap.show&&
      JSON.stringify(state.settings)===key;
    const signal=new AbortController().signal;
    const before=await originalQuick(snap,signal,owns);
    const replay=await root.ShowCompiler.generate(snap.music,snap.settings,()=>{},signal);
    check(owns());
    const after=snap.show,delta=differences(before,after);
    const frameBytes=root.ShowEngine.fseq(after),copy=root.ShowEngine.fseq(replay.show);
    const {beforeTransitions,afterTransitions,changedFrames,outsideExterior,darkEnd}=delta;
    const metrics=report.quickArrangement={
      before:root.arrangementMetrics(before,snap.music),after:root.arrangementMetrics(after,snap.music),
      beforeTransitions,afterTransitions,changedFrames,outsideExterior,darkEnd,
      valid:!!(before.validation.valid&&after.validation.valid&&replay.show.validation.valid),
      deterministic:frameBytes.length===copy.length&&frameBytes.every((v,i)=>v===copy[i])};
    check(metrics.valid&&metrics.deterministic&&darkEnd);
    verifyGestures(delta);
    return {before,owns};
  }
  async function change(report={},benchmark=false,phrase=false,reference=null){
    check(ready()&&!running);
    if(reference)check(benchmark&&reference.owns());
    const snap=app.captureSnapshot(),project=state.project,previous=!!snap.music.scnet;
    const optIn=!previous&&(benchmark?phrase:shape.checked)&&eligible();
    if(phrase)check(optIn);
    running=true;
    const original=JSON.stringify(snap.settings);
    const owns=()=>ready()&&state.project===project&&state.music===snap.music&&state.show===snap.show&&
      JSON.stringify(state.settings)===original;
    controller=new AbortController();
    const signal=controller.signal;
    try{
      cancel.disabled=false;status.textContent='Preparing the soundtrack…';dialog.showModal();
      document.getElementById('audio').pause();
      report.phase=4;
      const result=previous?null:await analyze(project,signal,report,benchmark,benchmark?owns:null);
      assertActive(signal);check(owns());
      report.phase=5;
      const enriched=previous?quick(snap.music):enrich(snap.music,result,project.sourceSHA256,root.LightPlanner);
      const music=optIn?dynamics.configure(enriched,true):enriched;
      if(optIn)music.scnet.arrangement='arc-v5';
      const settings={...snap.settings};
      if(previous){
        delete settings.sourceAccents;
        if(snap.music.scnet.wasStereo===null)delete settings.nativeAccents;
        else settings.nativeAccents=snap.music.scnet.wasStereo;
      }
      else{
        music.scnet.wasStereo=settings.nativeAccents??null;
        settings.nativeAccents=true;settings.sourceAccents=true;
        const laneCounts=Array(8).fill(0);
        music.nativeCues.events.forEach(e=>laneCounts[e[1]]++);
        report.laneCounts=laneCounts;
      }
      status.textContent='Composing and checking the show…';
      const start=performance.now();
      const next=await root.ShowCompiler.generate(music,settings,()=>{},signal);
      report.composeMs=elapsed(start);report.phase=6;
      assertActive(signal);check(owns()&&next.show.validation.valid);
      const before=previous?null:reference?.before??await originalQuick(snap,signal,owns);
      if(!previous){
        Object.assign(report,differences(before,next.show));
        verifyGestures(report);
      }
      if(benchmark){
        if(phrase){
          // Reuse the exact same separation and settings for all controls.
          // Never install a control into the editor or the saved project.
          const comparisonStart=performance.now();
          const baseline=dynamics.configure(music,false);
          const legacy={...baseline,scnet:{...baseline.scnet}};
          delete legacy.scnet.arrangement;
          delete legacy.scnet.motifRouting;
          const prior={...legacy,scnet:{...legacy.scnet,motifRouting:'paired-v1'}};
          const v2=dynamics.configure({...legacy,scnet:{...legacy.scnet,motifRouting:'paired-v2'}},true);
          const comparison=await root.ShowCompiler.generate(v2,settings,()=>{},signal);
          assertActive(signal);check(owns()&&comparison.show.validation.valid);
          const measure=show=>root.arrangementMetrics(show,music);
          const compareSources=show=>show.lightEvents.filter(c=>c.sourceAccent)
            .map(c=>JSON.stringify([c.a,c.b,c.sourceAccent,c.sourceEventTime])).sort();
          report.arrangement={before:measure(comparison.show),after:measure(next.show),changes:arcStats(next.show),
            previous:differences(before,comparison.show),
            sourceTimesPreserved:JSON.stringify(compareSources(comparison.show))===JSON.stringify(compareSources(next.show))};
          const oldTake=await root.ShowCompiler.select(v2,settings,comparison.compiled.sha256,()=>{},signal);
          assertActive(signal);check(owns()&&oldTake.show.validation.valid);
          report.arrangement.previousSelected=measure(oldTake.show);
          verifyGestures(report.arrangement.previous);
          check(report.arrangement.sourceTimesPreserved&&report.arrangement.previous.outsideExterior===0);
          const priorArc={...music,scnet:{...music.scnet,motifRouting:'paired-v3',arrangement:'arc-v3'}};
          const priorRouting={...music,scnet:{...music.scnet,motifRouting:'paired-v3'}};
          for(const [name,input] of [['legacy',legacy],['prior',prior],['priorArc',priorArc],['priorRouting',priorRouting],['baseline',baseline]]){
            const control=await root.ShowCompiler.generate(input,settings,()=>{},signal);
            assertActive(signal);check(owns()&&control.show.validation.valid);
            const review=differences(before,control.show);
            verifyGestures(review);
            if(name==='priorRouting'){
              // Same selected attacks and same spacing rules. Only the lamp
              // choices on previously unassigned melody notes may change.
              const placed=show=>show.lightEvents.filter(c=>c.sourceAccent&&c.melodicMotif!=null)
                .map(c=>JSON.stringify([c.a,c.b,c.id,c.melodicMotif,c.motifSlot]));
              const current=new Set(placed(next.show));
              check(placed(control.show).every(key=>current.has(key))&&
                JSON.stringify(compareSources(control.show))===JSON.stringify(compareSources(next.show)));
              const {verifiedReturningSlots,repeatSequences,repeatTriples,groups}=review;
              report.priorRouting={verifiedReturningSlots,repeatSequences,repeatTriples,groups};
              continue;
            }
            if(name==='priorArc'){
              check(JSON.stringify(compareSources(control.show))===JSON.stringify(compareSources(next.show)));
              report.arrangement.priorArc=measure(control.show);
              continue;
            }
            report[name]=review;
            if(name==='baseline'){
              const stats=next.show.choreography?.lighting?.backingDynamics;
              check(stats?.profile===dynamics.PROFILE&&music.scnet.motifRouting==='paired-v4');
              const delta=differences(control.show,next.show);
              check(!delta.outsideExterior&&delta.beforeTransitions===delta.afterTransitions&&
                dynamics.verify(control.show.frames,next.show.frames,control.show.lightEvents,
                  dynamics.allowance(control.show))===stats.saved);
              report.phrase={enabled:true,diagnostics:stats.diagnostics||{},shorter:stats.shorter,longer:stats.longer,saved:stats.saved,
                matchedSeconds:stats.returns?.matchedSeconds||0,exchanges:stats.returns?.exchanges||0,
                transferred:stats.returns?.transferred||0,changedFrames:delta.changedFrames,
                changedBytes:delta.changedBytes,recurrence:music.recurrenceAnalysis?.enabled===true,
                motifEvolution:settings.motifEvolution===true,comparisonMs:elapsed(comparisonStart)};
            }
          }
        }
        const t=performance.now(),bytes=root.ShowEngine.fseq(next.show);
        report.serializeMs=elapsed(t);
        report.fseqSHA256=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),
          n=>n.toString(16).padStart(2,'0')).join('');
        const again=performance.now();
        const replay=await root.ShowCompiler.generate(music,settings,()=>{},signal);
        const copy=root.ShowEngine.fseq(replay.show);
        report.repeatMs=elapsed(again);
        report.deterministic=bytes.length===copy.length&&bytes.every((v,i)=>v===copy[i]);
        check(report.deterministic&&report.darkEnd);
        // Reopen the verified, per-project feature record via a separate job.
        // This is never counted toward the fresh-job timing or repeat pass.
        const reuse={};
        try{
          const saved=await analyze(project,signal,reuse,false,owns);
          check(saved.cached&&saved.sourceSHA256===result.sourceSHA256&&saved.modelSHA256===MODEL&&
            saved.windows===result.windows&&JSON.stringify(saved.cues)===JSON.stringify(result.cues));
        }catch(error){report.cacheFailure=reuse;throw error;}
        report.cacheMs=reuse.nativeMs;
        report.cachePollMs=reuse.pollMs;
        if(reuse.foregroundWaitMs)report.cacheForegroundWaitMs=reuse.foregroundWaitMs;
        report.cacheWindows=reuse.computedWindows;
        report.cacheMatches=true;
        // Exercise the same worker and saved settings as Find best take.
        // Do not replace the user's arrangement with the test selection.
        const selectionStart=performance.now();
        const selected=await root.ShowCompiler.select(music,settings,next.compiled.sha256,()=>{},signal);
        report.selectionMs=elapsed(selectionStart);
        const resultCard=selected.show.choreography.takeSelection;
        report.takes=resultCard.attempted;
        report.winningTake=resultCard.winner;
        const sources=show=>show.lightEvents.filter(c=>c.sourceAccent)
          .map(c=>JSON.stringify([c.id,c.a,c.b,c.sourceAccent,c.sourceEventTime])).sort();
        const identity=sources(next.show),kept=sources(selected.show);
        const review=differences(next.show,selected.show);
        report.selectedGroups=review.sourceEdges;
        if(phrase){
          report.arrangement.selected=root.arrangementMetrics(selected.show,music);
          report.arrangement.selectedChanges=arcStats(selected.show);
          report.selectedReturningSlots=review.verifiedReturningSlots;
          check(report.takes===4&&report.selectedReturningSlots===report.verifiedReturningSlots);
        }
        report.selectionMatches=identity.length===kept.length&&identity.every((s,i)=>s===kept[i]);
        check(report.selectionMatches&&report.selectedGroups===report.groups&&!review.edgeErrors);
        const regenerated=await root.ShowCompiler.generate(music,selected.settings,()=>{},signal);
        report.takeReplays=regenerated.compiled.sha256===selected.compiled.sha256;
        check(report.takeReplays);
      }
      assertActive(signal);check(owns());
      report.phase=7;cancel.disabled=true;
      try{
        await app.restoreSnapshot({...snap,settings,music,showMusic:music,show:next.show,
          compiled:next.compiled,exportHeader:next.header,renderedSettingsKey:JSON.stringify(settings)});
        check(state.project===project&&state.music===music&&app.currentShowMatches()&&await app.saveProject());
      }catch(error){
        if(state.project===project&&state.music===music){
          await app.restoreSnapshot(snap,{recordHistory:false});await app.saveProject();
        }
        throw error;
      }
      report.phase=8;
    }finally{
      controller=null;running=false;dialog.close();update();
    }
  }
  async function switchPreview(profile){
    if(!ready()||running||!state.music.scnet)return;
    const snap=app.captureSnapshot(),project=state.project,settings={...snap.settings};
    const active=settings.nativeAccents&&settings.sourceAccents;
    const changeProfile=typeof profile==='boolean';
    if(changeProfile&&(!active||snap.music.scnet.provider!==PROVIDER||profile&&!eligible())){
      update();return;
    }
    const music=changeProfile?dynamics.configure(snap.music,profile):snap.music;
    if(changeProfile&&['paired-v3','paired-v4'].includes(music.scnet.motifRouting)){
      if(profile){
        music.scnet.arrangement=music.scnet.pausedArrangement??'arc-v5';
        delete music.scnet.pausedArrangement;
      }else{
        if(music.scnet.arrangement)music.scnet.pausedArrangement=music.scnet.arrangement;
        delete music.scnet.arrangement;
      }
    }
    if(!changeProfile){
      settings.sourceAccents=!active;
      settings.nativeAccents=active?snap.music.scnet.wasStereo===true:true;
    }
    running=true;
    try{
      cancel.disabled=false;controller=new AbortController();
      status.textContent='Preparing the comparison…';dialog.showModal();
      const next=await root.ShowCompiler.generate(music,settings,()=>{},controller.signal);
      assertActive(controller.signal);
      check(ready()&&project===state.project&&snap.music===state.music&&snap.show===state.show&&
        JSON.stringify(snap.settings)===JSON.stringify(state.settings)&&next.show.validation.valid);
      cancel.disabled=true;
      await app.restoreSnapshot({...snap,settings,music,showMusic:music,show:next.show,compiled:next.compiled,
        exportHeader:next.header,renderedSettingsKey:JSON.stringify(settings)});
      check(state.music===music&&app.currentShowMatches()&&await app.saveProject());
      if(changeProfile)rememberPhrase(profile);
    }catch(e){
      if(state.project===project&&music===state.music&&state.show!==snap.show&&
        JSON.stringify(settings)===JSON.stringify(state.settings)){
        await app.restoreSnapshot(snap,{recordHistory:false});await app.saveProject();
      }
      if(e.name!=='AbortError')app.toast('Could not switch the preview.',true);
    }finally{controller=null;dialog.close();running=false;update();}
  }
  compare.onclick=()=>switchPreview();
  shape.onchange=()=>{
    if(state.music?.scnet)return switchPreview(shape.checked);
    if(eligible())rememberPhrase(shape.checked);
  };
  button.onclick=()=>change().catch(e=>app.toast(e.name==='AbortError'?'Canceled. Your show is unchanged.':
    'Could not apply the changes. Check storage and try again.',true));
  update();
  document.addEventListener('lightforge:saved',update);
  setInterval(()=>{if(!document.hidden&&!running)update();},1000);

  // One-shot fixture import is enabled by a marker in this QA package's own
  // external files directory. Only numeric metrics and digests leave the editor.
  async function benchmark(){
    if(!android.scnetBenchmarkRequested?.())return;
    const start=performance.now(),report={phase:1,passed:false};
    let importFailed=false;
    const original=root.onNativeEvent;
    const listener=(type,payload)=>{
      if(type==='cancelled'||type==='error')importFailed=true;
      return original(type,payload);
    };
    try{
      const phrase=android.scnetBenchmarkPhrase?.()===true;
      const old=state.project;
      root.onNativeEvent=listener;
      check(android.importScnetFixture());
      while((!state.project||state.project===old||!state.project.sourceSHA256||state.loadingProject||state.busy)
        &&!importFailed&&elapsed(start)<90000)await delay(100);
      if(root.onNativeEvent===listener)root.onNativeEvent=original;
      check(!importFailed);
      check(state.project!==old&&state.project?.sourceSHA256&&!state.loadingProject&&!state.busy);
      report.importMs=elapsed(start);report.phase=2;
      // Fresh imports already request recurrence by default. Leave the
      // analyzer untouched so the old and new routes use identical evidence.
      if(phrase&&!state.settings.motifEvolution)state.settings={...state.settings,motifEvolution:true};
      const t=performance.now();
      await app.generate({freshQuick:true});
      report.quickGenerationMs=elapsed(t);report.phase=3;
      check(ready()&&!state.music.scnet);
      report.durationMs=Math.round(state.music.duration*1000);
      report.analysisMs=state.music.engine?.resourceDiagnostics?.totalWallClockMs??null;
      const repeat=android.scnetBenchmarkRepeat?.();
      const baseline=repeat?app.captureSnapshot():null;
      const quickControl=await compareQuick(report);
      await change(report,true,phrase,quickControl);
      if(repeat){
        // Re-enter the service on the same canonical WAV in the same process.
        // Bypass any mixed-analysis work and explicitly require fresh inference.
        report.phase=9;
        const project=state.project,first=state.music,reference=state.compiled;
        await delay(2000);
        check(ready()&&project===state.project&&first===state.music&&reference===state.compiled);
        await app.restoreSnapshot(baseline,{recordHistory:false});
        const warm=report.warm={};
        await change(warm,true,phrase,quickControl);
        report.sameOutput=warm.fseqSHA256===report.fseqSHA256&&warm.sourceSHA256===report.sourceSHA256;
        check(report.sameOutput);
        report.phase=10;
      }
      report.passed=true;
    }catch(e){report.cancelled=e.name==='AbortError';}
    if(root.onNativeEvent===listener)root.onNativeEvent=original;
    report.totalMs=elapsed(start);
    if(!android.scnetBenchmarkReport(JSON.stringify(report)))app.toast('Could not write the test result.',true);
  }
  setTimeout(benchmark,1300);
})(globalThis);
