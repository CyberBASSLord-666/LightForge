// Melody Lab and the local QA comparison tool share these release rules.
// Loaded only by the isolated app and Node tools, never by the release app.
(function(root){
'use strict';
const arc=root.PhraseArrangement||(typeof require==='function'&&require('../web/engine/phrase-arrangement.js'));
const P=root.LightPlanner||(typeof require==='function'&&require('../web/engine/light-planner.js'));
const R=root.LightForgeRecurrence||(typeof require==='function'&&require('../web/analysis/recurrence.js'));
const vehicle=root.VehicleProfile||(typeof require==='function'&&require('../web/engine/vehicle-profile.js'));
const PROVIDER='scnet-982289314941-ort1251-w485100-s363825-v1-treble-v2-melody-v1';
const LEGACY_PROFILE='returns-v1',PROFILE='returns-v2';
function check(value,message='Supporting light verification failed.'){
  if(!value)throw Error(message);
}
const byId=new Map(vehicle.outputs.filter(o=>o.available&&o.kind==='light').map(o=>[o.id,o.channels]));
const exterior=[...byId.values()].flat();
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));

// Search the music only. Match a phrase's changing chord shape first,
// then line up the local rhythm on the 20 ms command clock.
function phraseReturns(music,frameCount,diagnostics={}){
  const matches=new Map(),evidence=music.recurrenceEvidence;
  const chroma=evidence?.chroma;
  const consensus=music.scnet?.backingProfile===PROFILE;
  if(!Number.isInteger(frameCount)||frameCount<400||frameCount>30000||
      evidence?.chromaStep!==.2||!Array.isArray(chroma)||chroma.length%12||
      !chroma.every(Number.isFinite)||Math.abs(chroma.length/12-frameCount/10)>2||
      !Array.isArray(music.onsets))return matches;
  const n=chroma.length/12,tones=new Float32Array(chroma.length),tonal=new Uint8Array(n);
  for(let j=0;j<chroma.length;j+=12){
    let mean=0,size=0;
    for(let k=j;k<j+12;k++)mean+=chroma[k]/12;
    for(let k=j;k<j+12;k++){tones[k]=chroma[k]-mean;size+=tones[k]**2;}
    // Unit normalization alone magnifies arbitrary fluctuations around
    // a flat spectrum. Require at least 5% RMS variation across bins.
    if(mean>0&&size>=12*(.05*mean)**2)tonal[j/12]=1;
    for(let k=j;k<j+12;k++)tones[k]/=Math.sqrt(size)||1;
  }
  const rhythm=new Float32Array(frameCount*3);
  for(const o of music.onsets){
    if(!o)continue;
    const lane=['bass','mid','high'].indexOf(o.band),t=Math.round(o.time*50);
    if(lane<0||!Number.isFinite(o.strength)||!Number.isInteger(t)||t<0||t>=frameCount)continue;
    for(let j=Math.max(0,t-2);j<=Math.min(frameCount-1,t+2);j++){
      rhythm[3*j+lane]=Math.max(rhythm[3*j+lane],o.strength*(3-Math.abs(j-t)));
    }
  }
  function dot(v,x,y,length){
    let sum=0;
    for(let k=0;k<length;k++)sum+=v[x+k]*v[y+k];
    return sum;
  }
  // A 3.2 s clip contains 16 chroma frames and 160 lamp frames.
  // Keep at most eight tonal neighbours, search rhythm within 120 ms.
  const span=16,columns=span*12,frames=span*10,windowSize=frames*3;
  const norm=new Float32Array(frameCount-frames+1),neighbours=new Map();
  // A single held chord (even with a pumping volume envelope) over a
  // repeated beat is insufficient. Require a changing pitch-class shape
  // in both passages, ignoring gaps rather than counting them as changes.
  const moving=new Uint8Array(n);
  if(consensus)for(let j=0;j+span<=n;j++){
    let changes=0,shortChanges=0,coverage=0;
    for(let k=j;k<j+span;k++){
      if(!tonal[k])continue;
      coverage++;
      if(k>=j+3&&tonal[k-3]&&dot(tones,(k-3)*12,k*12,12)<.92)changes++;
      // A 600 ms arpeggio returns to the same note every three frames.
      // Require repeated movement at 400 ms to corroborate this faster cycle.
      if(k>=j+2&&tonal[k-2]&&dot(tones,(k-2)*12,k*12,12)<.92)shortChanges++;
    }
    if(coverage>=12&&(changes>=2||shortChanges>=4))moving[j]=1;
  }
  for(let i=0;i<norm.length;i++)norm[i]=Math.sqrt(dot(rhythm,3*i,3*i,windowSize));
  for(let start=50;start+frames<=frameCount;start+=50){
    const index=start/10,candidates=[];
    if(norm[start]<4)continue;
    for(let j=0;j+span<=n;j++){
      if(Math.abs(j-index)<span+2)continue;
      const tone=dot(tones,index*12,j*12,columns)/span;
      if(tone>=.6)candidates.push({j,tone});
    }
    let best=.82;
    const viable=[];
    for(const {j,tone} of candidates.sort((a,b)=>b.tone-a.tone).slice(0,8)){
      let candidate=null;
      for(let i=Math.max(0,j*10-6);i<=Math.min(norm.length-1,j*10+6);i++){
        if(norm[i]<4)continue;
        const attack=dot(rhythm,3*start,3*i,windowSize)/(norm[start]*norm[i]);
        const score=.45*tone+.55*attack;
        if(consensus&&moving[index]&&moving[j]&&attack>=.65&&score>(candidate?.score??.82)){
          candidate={score,offset:i-start};
        }
        if(attack>=.65&&score>best){
          best=score;
          matches.set(start+50,i-start);
        }
      }
      if(candidate)viable.push(candidate);
    }
    if(viable.length)neighbours.set(start+50,viable);
  }
  // Require consistent phase along the phrase, avoiding a chance
  // correspondence between two isolated figures.
  const confirmed=new Map();
  for(const [start,offset] of matches){
    if([-50,50].some(d=>Math.abs(matches.get(start+d)-offset)<=2))confirmed.set(start,offset);
  }
  if(!consensus)return confirmed;
  // An A/B/A/B/A chorus can have several equally convincing references.
  // Confirm a *pair* of adjacent windows before selecting the offset. A
  // near tie that switches between references no longer breaks the phrase.
  const agreed=new Map();
  for(const [start,options] of neighbours){
    let best=0;
    for(const a of options)for(const d of [-50,50]){
      for(const b of neighbours.get(start+d)||[]){
        if(Math.abs(a.offset-b.offset)>2)continue;
        const joint=a.score+b.score;
        if(joint>best){best=joint;agreed.set(start,a.offset);}
      }
    }
  }
  diagnostics.legacySeconds=confirmed.size;
  diagnostics.candidateSeconds=neighbours.size;
  diagnostics.recoveredSeconds=Array.from(agreed.keys()).filter(t=>!confirmed.has(t)).length;
  diagnostics.rejectedSeconds=Array.from(confirmed.keys()).filter(t=>!agreed.has(t)).length;
  return agreed;
}

// Exchange equal amounts of hold time within the same second. This keeps
// both the dynamic lift and the music-driven contrast of the selected take.
function matchReleases(show,ctx,cues,pairs,reserved){
  const reference=Uint8Array.from(show.frames),bins=new Map();
  const mirror=new Map();
  for(const [id,[channel]] of byId){
    const opposite=id.replace(/^(left|right)-/,(_,s)=>s==='left'?'right-':'left-');
    mirror.set(channel,byId.get(opposite)?.[0]??channel);
  }
  for(const {group,channels} of cues){
    const first=group[0],t=first.a/50,b=first.b,start=Math.floor(b/50)*50;
    if(b===start||!pairs.has(start))continue;
    if(!bins.has(start))bins.set(start,[]);
    const scene=show.sections[first.sectionIndex];
    // At most five additional frames of movement at each release, with
    // the original 100 ms minimum, section boundary and recovery checks.
    const low=Math.max(first.a+5,start,b-5);
    let high=Math.min(first.a+16,start+50,b+5,Math.floor(scene.end*50),show.frameCount-1);
    while(high>b&&(!ctx.samePassage(t,high/50)||ctx.phraseAt(t)!==ctx.phraseAt(high/50)))high--;
    for(let f=b;f<Math.min(show.frameCount,high+4);f++){
      if(channels.some(ch=>reference[200*f+ch-1])){high=Math.min(high,f-4);break;}
      if(reserved?.[f]||!exterior.some(ch=>reference[200*f+ch-1]>=128))high=Math.min(high,f);
    }
    if(low<b||high>b)bins.get(start).push({b,low,high,group,channels});
  }
  let exchanges=0,transferred=0;
  for(const [start,items] of bins){
    const offset=pairs.get(start);
    let direct=0,reflected=0;
    for(let f=start-50;f<start+110;f++){
      for(const ch of mirror.keys())if(reference[200*f+ch-1]>=128){
        direct+=+(reference[200*(f+offset)+ch-1]>=128);
        reflected+=+(reference[200*(f+offset)+mirror.get(ch)-1]>=128);
      }
    }
    function score(item,end){
      let value=0;
      for(let f=Math.min(item.b,end);f<Math.max(item.b,end);f++){
        for(const ch of item.channels){
          const target=reflected>direct?mirror.get(ch):ch;
          value+=+(reference[200*(f+offset)+target-1]>=128);
        }
      }
      return value;
    }
    // Require a net gain on the matching lamp or on its mirrored partner.
    // A move may involve a whole pair, never a fraction of a pair.
    const moves=[];
    for(const from of items)for(const to of items)if(from!==to){
      const a=from.channels.length,b=to.channels.length;
      for(let cost=1;cost<=Math.min((from.b-from.low)*a,(to.high-to.b)*b);cost++){
        if(cost%a||cost%b)continue;
        const gain=score(to,to.b+cost/b)-score(from,from.b-cost/a);
        if(gain>0)moves.push({from,to,cost,gain});
      }
    }
    const used=new Set();
    for(const {from,to,cost} of moves.sort((a,b)=>b.gain-a.gain||a.cost-b.cost)){
      if(used.has(from)||used.has(to))continue;
      for(const item of [from,to]){
        const end=item.b+(item===from?-1:1)*cost/item.channels.length;
        for(let f=Math.min(item.b,end);f<Math.max(item.b,end);f++)
          for(const ch of item.channels)show.frames[200*f+ch-1]=item===from?0:255;
        for(const c of item.group){
          c.b=end;
          c.actualEnd=c.end=c.releaseStart=end/50;
        }
        used.add(item);
      }
      exchanges++;
      transferred+=cost;
    }
  }
  return {matchedSeconds:pairs.size,exchanges,transferred};
}

function lampTimes(frames){
  const totals=new Uint16Array(Math.ceil(frames.length/10000));
  for(let i=0;i<frames.length;i+=200){
    for(const ch of exterior)if(frames[i+ch-1]>=128)totals[Math.floor(i/10000)]++;
  }
  return totals;
}

// The earlier planner saved channel-frames on the same work buffer.
// Only this measured saving may augment the hold adjustment's own credit.
function allowance(show){
  const stats=show.choreography?.lighting?.arrangement;
  return [arc.previous,arc.pickup,arc.firstSpacing,arc.profile].includes(stats?.profile)?stats.saved:0;
}

function shape(show,music,{matchReturns=false}={}){
  const s=show.settings,provider=show.choreography.lighting.sourceAccents?.provider;
  const ctx=P.context(music);
  const step=show.stepMs/1000,recoveryFrames=4;
  if(provider===PROVIDER&&music.nativeCues?.provider===provider&&music.energy?.length&&
      Number.isFinite(music.duration)&&music.duration<=600&&music.energyStep>0&&
      s.sourceAccents&&s.nativeAccents&&!s.vehicleTimingCalibration?.enabled&&
      !s.musicCues?.length&&!s.vocalRegions?.length&&!s.manualCues?.length&&!s.offsetMs&&step===.02){
    const loudness=t=>{
      let value=0;
      for(let i=-8;i<=8;i++)value+=ctx.energyAt(t+.05*i);
      return value/17;
    };
    const reference=[];
    for(let t=.4;t<music.duration-.4;t+=.25)if(ctx.active(t))reference.push(loudness(t));
    reference.sort((a,b)=>a-b);
    const lo=reference[Math.floor(reference.length*.2)],hi=reference[Math.floor(reference.length*.8)];
    if(reference.length>=24&&hi-lo>=.055){
      const backing=new Set(['detected high attack','detected mid attack','detected bass attack','offbeat detail','phrase motif','bar marker']);
      const groups=new Map();
      for(const c of show.lightEvents){
        const key=c.bilateralGroup||c;
        if(!groups.has(key))groups.set(key,[]);
        groups.get(key).push(c);
      }
      // An earlier release can leave a few other lamps on. Those frames
      // must not act as permission for a later pass to refill the pickup.
      // Protect up to one maximum backing hold (16 frames) before a hit.
      // Keep all existing attacks and allow the usual earlier releases.
      let reserved;
      if([arc.pickup,arc.firstSpacing,arc.profile].includes(show.choreography.lighting.arrangement?.profile)){
        reserved=new Uint8Array(show.frameCount);
        for(const c of show.lightEvents)if(c.kind==='musical impact')
          reserved.fill(1,Math.max(0,c.a-16),c.a);
      }
      const plans=[],cues=[];
      for(const group of groups.values()){
        const first=group[0],scene=show.sections[first.sectionIndex];
        if(!scene||scene.locked||scene.intensity<.12||
            (first.bilateralGroup&&group.length!==2))continue;
        const take=s.sectionOverrides?.[scene.index]?.take;
        if(s.sectionOverrides?.[scene.index]&&(!take||Object.keys(s.sectionOverrides[scene.index]).length!==1||
            take.sourceProvider!==provider||take.start!==scene.start||take.end!==scene.end))continue;
        if(!group.every(c=>c.a===first.a&&c.b===first.b&&c.sectionIndex===first.sectionIndex&&
          backing.has(c.kind)&&!c.role&&!c.manual&&!c.sourceAccent&&!c.mainAccent&&
          !c.fade&&!c.release&&!c.boundaryClip&&!c.semanticTargetAttack&&!c.semanticTargetId&&
          byId.has(c.id)&&/^(left|right)-(signature|front-turn|repeater|rear-turn|tail)$/.test(c.id)))continue;
        const {a,b}=first,t=a*step;
        if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||b>=show.frameCount||b-a<5||b-a>16||t<scene.start||b*step>scene.end)continue;
        const channels=group.flatMap(c=>byId.get(c.id));
        if(new Set(channels).size!==group.length)continue;
        const matches=(lo,hi,value)=>{
          for(let f=lo;f<hi;f++)for(const ch of channels)if(show.frames[200*f+ch-1]!==value)return false;
          return true;
        };
        if(!matches(Math.max(0,a-1),a,0)||!matches(a,b,255)||!matches(b,Math.min(show.frameCount,b+recoveryFrames),0))continue;
        if(matchReturns)cues.push({group,channels});
        const power=clamp((loudness(t)-lo)/(hi-lo));
        if(power>.46&&power<.63)continue;
        const level=power<.5?(power-.46)/.46:(power-.63)/.37;
        const frames=Math.round((b-a)*(1+level*(level<0 ? .5 : .8)));
        let stop=a+clamp(frames,5,16);
        if(stop>b){
          stop=Math.min(stop,Math.floor(scene.end/step),show.frameCount-1);
          while(stop>b&&!matches(b,Math.min(show.frameCount,stop+recoveryFrames),0))stop--;
          if(stop<=b||!ctx.samePassage(t,stop*step)||ctx.phraseAt(t)!==ctx.phraseAt(stop*step))continue;
        }
        if(stop===b)continue;
        plans.push({b,stop,group,channels,power});
      }
      // Spend only lamp-frames saved from quieter passages.
      // Keep full dark frames dark, including before a drop.
      let shorter=0,longer=0,credit=allowance(show);
      for(const plan of plans.sort((x,y)=>(x.stop>x.b)-(y.stop>y.b)||y.power-x.power)){
        const {b,group,channels}=plan;
        let stop=plan.stop;
        if(stop>b){
          stop=Math.min(stop,b+Math.floor(credit/channels.length));
          for(let f=b;f<stop;f++){
            let active=false;
            for(const ch of exterior)if(show.frames[f*200+ch-1]>=128){active=true;break;}
            if(reserved?.[f]||!active){stop=f;break;}
          }
        }
        if(stop===b)continue;
        credit+=(b-stop)*channels.length;
        for(let f=Math.min(b,stop);f<Math.max(b,stop);f++)
          for(const ch of channels)show.frames[200*f+ch-1]=stop>b?255:0;
        for(const c of group){
          c.b=stop;
          c.actualEnd=c.end=c.releaseStart=stop*step;
          if(stop>b)longer++;else shorter++;
        }
      }
      const changes={shorter,longer,saved:credit};
      const current=music.scnet?.backingProfile===PROFILE;
      const evidence=music.recurrenceEvidence;
      // Android's 22.05 kHz analysis WAV rounds up an odd playback sample.
      // Admit that exact pair of canonical sample counts only. The evidence
      // remains bound to its own timeline and unmodified fingerprints.
      const exact=evidence?.duration===music.duration;
      const rounded=current&&music.nativeCues.frames%2===1&&
        music.duration===music.nativeCues.frames/44100&&
        evidence?.duration===Math.ceil(music.nativeCues.frames/2)/22050;
      const ready=matchReturns&&music.recurrenceAnalysis?.enabled&&s.motifEvolution&&cues.length>0;
      const valid=ready&&(exact||rounded)&&R.validate(music.recurrenceSidecar,music.semanticTimeline,evidence).valid;
      if(current&&matchReturns)changes.diagnostics={
        chromaFrames:Array.isArray(evidence?.chroma)?Math.floor(evidence.chroma.length/12):0,
        eligibleCues:cues.length,exactClock:Number(exact),roundedClock:Number(rounded),
        enabled:Number(!!ready),linked:Number(!!valid)
      };
      if(valid){
        const pairs=phraseReturns(music,show.frameCount,changes.diagnostics);
        if(pairs.size){
          const counts=lampTimes(show.frames);
          changes.returns=matchReleases(show,ctx,cues,pairs,reserved);
          check(lampTimes(show.frames).every((n,i)=>n===counts[i]),'Lamp time changed within a second');
        }
      }
      return changes;
    }
  }
  return {shorter:0,longer:0,saved:allowance(show)};
}

// Inspect the actual command table. Counting starts alone misses an onset
// traded for another one later or a change to an unrelated exterior lamp.
function verify(before,after,events,credit=0){
  check(before.length===after.length);
  check(Number.isSafeInteger(credit)&&credit>=0);
  let saved=credit;
  for(let i=0;i<before.length;i++){
    const old=before[i]>=128&&(i<200||before[i-200]<128);
    const next=after[i]>=128&&(i<200||after[i-200]<128);
    if(old!==next)throw Error('Changed rising edge at byte '+i);
    if(before[i]===after[i])continue;
    check(i%200<30&&[0,255].includes(before[i])&&[0,255].includes(after[i]));
    saved+=before[i]?1:-1;
  }
  for(let i=0;i<before.length;i+=200){
    if(!exterior.some(ch=>before[i+ch-1]>=128))check(!exterior.some(ch=>after[i+ch-1]>=128));
  }
  for(const cue of events.filter(e=>e.sourceAccent)){
    for(const ch of byId.get(cue.id)){
      for(let i=Math.max(0,cue.a-1);i<=cue.b;i++){
        const index=i*200+ch-1;
        check(before[index]===after[index],'Protected gesture changed');
      }
    }
  }
  check(saved>=0);
  return saved;
}


// Store the optional profile on a new copy of this song's SCNet metadata.
// Old snapshots retain their original music object and input digest.
function configure(music,enabled){
  check(music.scnet?.provider===PROVIDER&&music.nativeCues?.provider===PROVIDER);
  const scnet={...music.scnet};
  if(enabled)scnet.backingProfile=PROFILE;
  else delete scnet.backingProfile;
  return {...music,scnet};
}

// Run after take planning and before sync, quality, preview and frame storage.
// A failed guard rejects this compilation and leaves the saved show intact.
function apply(show,music){
  if(music.scnet?.arrangement!==undefined){
    check([arc.firstSpacing,arc.profile,arc.pickup,arc.previous,arc.legacy].includes(music.scnet.arrangement)&&['paired-v3','paired-v4'].includes(music.scnet.motifRouting)&&
      music.scnet.provider===PROVIDER&&music.nativeCues?.provider===PROVIDER,'Unsupported arrangement profile.');
    if(show.settings.sourceAccents&&show.settings.nativeAccents)arc.arrange(show,music,P.context(music));
  }
  if(music.scnet?.backingProfile===undefined)return;
  check([PROFILE,LEGACY_PROFILE].includes(music.scnet.backingProfile)&&music.scnet.provider===PROVIDER&&
    music.nativeCues?.provider===PROVIDER,'Unsupported phrase dynamics profile.');
  if(!show.settings.sourceAccents||!show.settings.nativeAccents)return;
  const before=Uint8Array.from(show.frames);
  const changes=shape(show,music,{matchReturns:true});
  check(verify(before,show.frames,show.lightEvents,allowance(show))===changes.saved);
  show.choreography.lighting.backingDynamics={profile:music.scnet.backingProfile,...changes};
}

// The worker first verifies the current profiled frame digest. Rank the
// original arrangements as before, then regenerate the winner with shaping.
// Do not re-score the modified frames or change the selected settings.
function select(music,settings,options){
  if(music.scnet?.backingProfile===undefined||!settings.sourceAccents||!settings.nativeAccents)
    return root.TakeSelection.select(music,settings,options);
  check([PROFILE,LEGACY_PROFILE].includes(music.scnet.backingProfile));
  const baseline=configure(music,false);
  const chosen=root.TakeSelection.select(baseline,settings,{...options,original:undefined});
  const show=root.ShowEngine.generate(music,chosen.settings,options.timing);
  check(show.validation.valid);
  verify(chosen.show.frames,show.frames,chosen.show.lightEvents,allowance(chosen.show));
  const report={...chosen.report,scoreScope:'before-phrase-dynamics',
    reason:chosen.report.reason+' Scored before phrase dynamics.'};
  show.choreography.takeSelection=report;
  return {show,settings:chosen.settings,report};
}

const api={PROVIDER,PROFILE,LEGACY_PROFILE,configure,apply,select,shape,verify,allowance,phraseReturns,matchReleases,lampTimes};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else root.ScnetDynamics=api;
})(globalThis);
