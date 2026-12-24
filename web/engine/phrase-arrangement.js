// Shared final composition pass for Quick Mix and the source-aware lab. The allocator has already resolved the main hits,
// musical roles, movement, manual controls and section takes. No new attacks.
(function(root){
'use strict';
const vehicle=root.VehicleProfile||(typeof require==='function'&&require('./vehicle-profile.js'));
const outputs=new Map(vehicle.outputs.filter(o=>o.available&&o.kind==='light').map(o=>[o.id,o.channels]));
const channels=[...outputs.values()].flat();
const quickProfile='phrases-v2',firstQuick='phrases-v1',profile='arc-v5',firstSpacing='arc-v4',pickup='arc-v3',previous='arc-v2',legacy='arc-v1';
const accents=new Set(['offbeat detail','detected high attack','detected mid attack','detected bass attack']);
const backing=new Set([...accents,'phrase motif','beat pulse','bar marker','bar response','bar entrance','phrase turnaround','quiet downbeat']);
const clamp=x=>Math.min(1,Math.max(0,x));

// Classify starts, never individual lamps. The caller still owns edit,
// section, recovery, spacing and whole-pair checks on the actual commands.
function protectOnsets(music,n,events,stepMs,protectPickups=true){
  const keep=new Uint8Array(n),starts=new Uint8Array(n);
  const detail=accents;
  for(const c of events){
    const f=c.a;
    if(!Number.isInteger(f)||f<0||f>=n)continue;
    starts[f]=1;
    if(!detail.has(c.kind)||c.id?.endsWith('-outer')||c.manual||c.role||c.instrument||
       c.sourceAccent||c.mainAccent||c.fade||c.release||c.boundaryClip||c.collisionRescue||
       c.sectionTake!==undefined||c.semanticTargetId||c.semanticTargetAttack||c.semanticRhythmAttack||
       Number.isFinite(c.rhythmAnchorTime)||c.semanticTier&&!['micro','secondary','primary'].includes(c.semanticTier))keep[f]=1;
  }
  // A protected response anywhere in the tolerance window is sufficient.
  // Otherwise retain just the nearest start, preferring the earlier on ties.
  function reserve(ms){
    const from=Math.max(0,Math.ceil((ms-50-1e-7)/stepMs));
    const to=Math.min(n-1,Math.floor((ms+50+1e-7)/stepMs));
    let best=-1,distance=Infinity;
    for(let f=from;f<=to;f++){
      if(keep[f])return;
      const delta=Math.abs(f*stepMs-ms);
      if(starts[f]&&delta<distance){best=f;distance=delta;}
    }
    if(best>=0)keep[best]=1;
  }
  // Preserve every existing match to a ranked, spaced onset. The 120 ms
  // spacing makes the 50 ms windows disjoint. Each 100 ms bin holds at most
  // one target, so selection scans five bins per candidate, never all pairs.
  const duration=music.duration,limit=Math.floor(1.5*duration);
  const peaks=(music.onsets||[]).filter(o=>o&&Number.isFinite(o.time)&&o.time>=0&&o.time<duration&&
    Number.isFinite(o.strength)&&o.strength>0).sort((a,b)=>b.strength-a.strength||a.time-b.time);
  const bins=new Float64Array(Math.ceil(n*stepMs/100)+1).fill(-Infinity);
  let count=0;
  for(const o of peaks){
    if(count>=limit)break;
    const ms=o.time*1000,bin=Math.floor(ms/100);
    let near=false;
    for(let j=Math.max(0,bin-2);j<=Math.min(bins.length-1,bin+2);j++)
      if(Math.abs(ms-bins[j])<120-1e-7){near=true;break;}
    if(near)continue;
    bins[bin]=ms;
    count++;
    reserve(ms);
  }
  // The analyzer clips each band at 1. Ties can fill the global quota
  // early. Also protect locally prominent attacks corroborated by at least
  // two distinct bands throughout the song. Same-band copies count once.
  if(protectPickups){
    // A hard simultaneous strike can have a clear attack in one band
    // and a softer partner in a second. Preserve that pickup even before
    // the main beat. Require the same 20 ms frame.
    const attacks=new Uint8Array(n);
    for(const o of peaks){
      if(o.strength<.65)break;
      const f=Math.round(o.time*1000/stepMs);
      if(f>=n)continue;
      const band=o.band==='bass'?1:o.band==='mid'?2:o.band==='high'?4:0;
      if(band&&o.strength>=.9)attacks[f]|=8;
      attacks[f]|=band;
    }
    for(let f=0;f<n;f++)if((attacks[f]&8)&&[3,5,6,7].includes(attacks[f]&7))reserve(f*stepMs);
  }
  const bass=new Float32Array(n),mid=new Float32Array(n),high=new Float32Array(n);
  for(const o of peaks){
    if(o.strength<.82)break;
    const band=o.band==='bass'?bass:o.band==='mid'?mid:o.band==='high'?high:null;
    if(!band)continue;
    const f=Math.round(o.time*1000/stepMs);
    for(let j=Math.max(0,f-1);j<=Math.min(n-1,f+1);j++){
      const value=o.strength*(j===f?1:.9);
      if(value>band[j])band[j]=value;
    }
  }
  const score=new Float32Array(n),radius=Math.ceil(120/stepMs)-1;
  for(let f=0;f<n;f++)if((bass[f]&&mid[f])||(bass[f]&&high[f])||(mid[f]&&high[f]))
    score[f]=bass[f]+mid[f]+high[f];
  for(let f=0;f<n;f++)if(score[f]){
    let top=true;
    for(let j=f+1;j<=Math.min(n-1,f+radius);j++)
      if(score[j]>score[f]){top=false;break;}
    if(top){reserve(f*stepMs);f+=radius;}
  }
  return keep;
}

function arrange(show,music,ctx){
  const s=show.settings,L=show.choreography.lighting,frames=show.frames,n=show.frameCount;
  const quick=!music.scnet&&[firstQuick,quickProfile].includes(music.arrangementProfile);
  const version=quick?music.arrangementProfile:music.scnet?.arrangement;
  const provider=music.scnet?.provider,refined=version!==legacy,spaced=quick||version===profile||version===firstSpacing;
  const pickups=version===quickProfile||version===profile;
  if(!quick&&(!provider||L.sourceAccents?.provider!==provider))return;
  if(s.offsetMs||s.manualCues?.length||s.musicCues?.length||s.vocalRegions?.length||
     s.vehicleTimingCalibration?.enabled||show.stepMs!==20||n<400||n>30000||
     !music.energy?.length||!(music.energyStep>0))return;
  // Use a local power envelope relative to the song. A high average level
  // does not make every bar an arrival. Flat sections keep a neutral range.
  const level=new Float32Array(n),reference=[];
  for(let i=0;i<n;i++){
    if(!ctx.active(i/50))continue;
    let sum=0;
    for(let j=-4;j<=4;j++)sum+=ctx.energyAt((i+3*j)/50);
    level[i]=sum/9;
    if(i%10===0)reference.push(level[i]);
  }
  if(reference.length<24)return;
  reference.sort((a,b)=>a-b);
  const low=reference[Math.floor(reference.length*.2)],high=reference[Math.floor(reference.length*.8)];
  const power=f=>high-low<.055?.55:clamp((level[f]-low)/(high-low));
  // A loud transient in a soft verse should not summon the whole car.
  // Combine the attack level with the surrounding phrase's energy.
  const envelope=new Float32Array(n+1);
  for(let f=0;f<n;f++)envelope[f+1]=envelope[f]+level[f];
  function passage(f){
    if(high-low<.055)return .55;
    const a=Math.max(0,f-25),b=Math.min(n,f+25);
    return clamp(((envelope[b]-envelope[a])/(b-a)-low)/(high-low));
  }
  const arrivals=[],groups=new Map(),starts=new Map(),melody=new Set();
  const stats={profile:version,arrivals:0,builds:0,removedStarts:0,removedCues:0,narrowed:0,
    pickupsCleared:0,released:0,extended:0,saved:0};
  for(const cue of show.lightEvents){
    const key=cue.bilateralGroup??cue;
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(cue);
    starts.set(cue.a,(starts.get(cue.a)||0)+1);
    if(cue.kind==='musical impact'&&arrivals.at(-1)!==cue.a)arrivals.push(cue.a);
    if(cue.sourceAccent==='melody'&&cue.melodicMotif!=null)melody.add(cue.a);
  }
  const peaks=[...new Set(arrivals)].sort((a,b)=>a-b);
  stats.arrivals=peaks.length;
  const times=[...starts.keys()].sort((a,b)=>a-b);
  // A rise spends the first bar with very few supporting lights, opens up
  // over the next beats, then leaves a short breath just before the hit.
  const ramp=new Float32Array(n).fill(-1),breath=new Uint8Array(n),landing=new Uint8Array(n);
  for(const f of peaks){
    const next=music.beats?.findIndex(t=>t>=f/50)??-1;
    const index=next<0?(music.beats?.length||0)-1:next-1;
    const period=index>=0?ctx.periodAt(index):60/(music.bpm||120);
    const beat=Math.max(12,Math.min(50,Math.round(period*50)));
    const span=Math.min(beat*ctx.meter*2,220,f);
    const gap=Math.round(Math.max(9,Math.min(16,.54*beat)));
    if(span>=beat*2&&ctx.active((f-span)/50)&&ctx.active((f-gap)/50)&&
        ctx.activeEnd((f-span)/50,f/50)>=f/50){
      for(let i=f-span;i<f-gap;i++)ramp[i]=(i-f+span)/(span-gap);
      stats.builds++;
    }
    breath.fill(1,Math.max(0,f-gap),f);
    landing.fill(1,f,Math.min(n,f+beat));
  }
  // Retain the strongest measured attacks even if they have no lead role.
  // Weaker detail competes for space with nearby, already realized accents.
  const strong=spaced?protectOnsets(music,n,show.lightEvents,show.stepMs,pickups):new Uint8Array(n);
  if(!spaced)for(const o of music.onsets||[])if(o.strength>=.82){
    const f=Math.round(o.time*50);
    if(f>=0&&f<n)strong.fill(1,Math.max(0,f-2),f+3);
  }
  // Treat copies of the same measured beat as a single rhythm anchor.
  // At least one complete group must keep every exact grid identity.
  const rhythm=new Map();
  if(refined)for(const c of show.lightEvents)if(c.semanticRhythmAttack){
    const key=c.a+'/'+c.rhythmAnchorTime;
    rhythm.set(key,(rhythm.get(key)||0)+1);
  }
  const plain=(a,b,ids)=>{
    for(const ch of ids){
      if((a&&frames[(a-1)*200+ch-1])||frames[b*200+ch-1])return false;
      for(let i=a;i<b;i++)if(frames[i*200+ch-1]!==255)return false;
    }
    return true;
  };
  const details=new Map(),impacts=[],removed=new Set();
  for(const group of groups.values()){
    const first=group[0],{a,b,sectionIndex,kind}=first,scene=show.sections[sectionIndex];
    // The selector stores automatic variations as a provider-bound take.
    // A user variation, an edited section or a stale binding still wins.
    const override=s.sectionOverrides?.[scene?.index],take=override?.take;
    if(override&&(!take||Object.keys(override).length!==1||
        (quick?take.arrangementProfile!==version:take.sourceProvider!==provider)||
        take.start!==scene?.start||take.end!==scene?.end))continue;
    if(spaced&&kind==='offbeat detail'&&s.beatDivision==='eighth')continue;
    if(!scene||scene.locked||scene.intensity<.12||
       (first.bilateralGroup&&group.length!==2)||a<0||b>=n||b-a<5||
       a<scene.start*50-1e-6||b>scene.end*50+1e-6||!group.every(c=>c.kind===kind&&c.a===a&&c.b===b&&
       c.sectionIndex===sectionIndex&&outputs.has(c.id)&&!c.fade&&!c.release&&!c.boundaryClip&&
       c.sectionTake===undefined&&!c.sourceAccent&&!c.mainAccent&&!c.manual&&!c.role&&!c.instrument&&!c.collisionRescue&&
       !c.semanticTargetId&&!c.semanticTargetAttack&&(!c.semanticRhythmAttack||
         refined&&Number.isFinite(c.rhythmAnchorTime)&&c.rhythmAnchorTime===first.rhythmAnchorTime)&&
       !c.id.endsWith('-outer')))continue;
    const ids=group.flatMap(c=>outputs.get(c.id));
    if(!plain(a,b,ids))continue;
    const item={a,b,group,ids,scene};
    if(kind==='musical impact'){
      if(first.strength>=.78&&power(a)>.5)impacts.push(item);
    }else if(backing.has(kind)&&group.every(c=>!c.semanticTier||['micro','secondary'].includes(c.semanticTier)||refined&&c.semanticTier==='primary')){
      if(!details.has(a))details.set(a,[]);
      details.get(a).push(item);
    }
  }
  // Keep pairs whole. Prefer a visible silhouette to a marker/plate, then
  // retain the original ordering within each priority. No random thinning.
  const rank=item=>{
    const cue=item.group[0];
    return cue.priority+(cue.id.includes('tail')||cue.id.includes('signature')?5:0)
      -(cue.kind==='bar marker'?12:0);
  };
  function resize(item,end){
    const {a,b,group,ids}=item;
    for(let i=Math.min(end,b);i<Math.max(end,b);i++)
      for(const ch of ids)frames[i*200+ch-1]=end<b?0:255;
    stats.saved+=(b-end)*ids.length;
    for(const c of group){
      if(end===a)removed.add(c);
      else {c.b=end;c.actualEnd=c.end=c.releaseStart=end/50;}
    }
  }
  const downbeats=new Set((music.downbeats||[]).map(t=>Math.round(t*50)));
  let last=-Infinity,beatIndex=0;
  for(let j=0;j<times.length;j++){
    const f=times[j],items=details.get(f);
    if(!items||landing[f]){last=f;continue;}
    const relative=power(f),building=ramp[f]>=0;
    const local=refined ? .75*passage(f)+.25*relative : relative;
    const crescendo=building?.15+.8*ramp[f]:local;
    const density=refined?Math.min(local,crescendo):crescendo;
    const rest=!!breath[f],lead=melody.has(f);
    const fixed=starts.get(f)-items.reduce((n,item)=>n+item.group.length,0);
    const nearby=Math.min(f-last,(times[j+1]??Infinity)-f);
    const soft=items.every(item=>accents.has(item.group[0].kind));
    // Don't erase a lone pickup or create a chain of missing beats.
    // In a sustained loud passage keep the original arrangement. Spend
    // restraint on quieter stretches, the start of a build, and pickups.
    const full=refined&&local>(spaced?.68:.75)&&!rest&&!lead;
    // A quiet verse can carry the pulse on fewer lamps. Space nearby
    // decorative replies by a fraction of the current beat. Preserve
    // isolated answers, the lead, explicitly requested subdivisions and
    // at least one response at each protected attack.
    let skip;
    if(spaced){
      while(beatIndex+1<music.beats.length&&music.beats[beatIndex+1]<=f/50)beatIndex++;
      const period=music.beats.length?ctx.periodAt(beatIndex):60/(music.bpm||120);
      const beat=Math.max(13,Math.min(44,period*50));
      const space=Math.round(beat*(.27+.43*(1-density)));
      const crowded=nearby<space&&f-last<Math.min(36,beat*1.2);
      const offbeat=pickups&&!rest&&f-last>=.35*beat&&items.some(({group})=>
        group[0].kind==='offbeat detail'&&group[0].strength>=.9);
      skip=!fixed&&soft&&!strong[f]&&!offbeat&&(rest||crowded&&(!full||building));
      if(full&&!building&&!skip){last=f;continue;}
    }else{
      if(full&&!building){last=f;continue;}
      skip=!full&&!fixed&&soft&&!strong[f]&&
        (rest||nearby<Math.round(8+13*(1-density))&&f-last<34);
    }
    const widthLimit=refined?Math.round(2+9*density*density):Math.round(2+8*density);
    let budget=rest||lead?0:Math.max(0,widthLimit-fixed);
    // Mark the first beat of a bar with room for one secondary pair.
    // A quiet bar still needs a recognizable pulse between phrases.
    if(refined&&!rest&&!lead&&items.some(item=>
      downbeats.has(Math.round(item.group[0].rhythmAnchorTime*50))))budget=Math.max(2,budget);
    let kept=fixed;
    for(const item of items.sort((a,b)=>rank(b)-rank(a))){
      const width=item.group.length;
      const anchored=item.group.filter(c=>c.semanticRhythmAttack);
      const key=f+'/'+item.group[0].rhythmAnchorTime;
      if((skip||kept&&budget<width)&&(!anchored.length||rhythm.get(key)>anchored.length)){
        if(anchored.length)rhythm.set(key,rhythm.get(key)-anchored.length);
        resize(item,f);
        if(item.group[0].bilateralGroup){
          L.symmetry.acceptedPairs--;
          L.symmetry.filteredPairs++;
        }
        continue;
      }
      kept+=width;budget-=width;
      // An earlier release cannot extend into a rest or reduce recovery.
      // Leave a small amount of release time for the separate backing
      // pass to trade between quiet notes and louder answers.
      const end=Math.min(item.b,f+Math.round((refined?7:5)+9*density));
      let stop=end;
      for(let i=f+5;i<end;i++)if(breath[i]){stop=i;break;}
      if(stop<item.b){resize(item,stop);stats.released+=width;}
    }
    if(!kept)stats.removedStarts++;
    else {last=f;if(kept<starts.get(f))stats.narrowed++;}
    if(rest&&kept<starts.get(f))stats.pickupsCleared++;
  }
  // A major accent can sustain into an already lit tail. Never fill a
  // blackout, open another lamp, cross a section or spend unsaved time.
  for(const item of impacts){
    const {a,b,ids,scene}=item;
    let end=b;
    const limit=Math.min(b+4,Math.floor(scene.end*50),n-1,b+Math.floor(stats.saved/ids.length));
    while(end<limit&&ctx.samePassage(a/50,end/50)&&!breath[end]&&
          channels.some(ch=>frames[end*200+ch-1]>=128)){
      let clear=true;
      for(let i=end;i<=end+4&&i<n;i++)if(ids.some(ch=>frames[i*200+ch-1]))clear=false;
      if(!clear)break;
      end++;
    }
    if(end>b){resize(item,end);stats.extended+=item.group.length;}
  }
  const events=show.lightEvents=show.lightEvents.filter(c=>!removed.has(c));
  stats.removedCues=removed.size;
  L.arrangement=stats;
  show.stats.lightCues=L.acceptedCues=events.length;
  L.attackCues=events.filter(c=>c.kind.startsWith('detected')).length;
  const percussion=c=>['offbeat detail','detected high attack','detected bass attack'].includes(c.kind);
  L.roles.percussion.acceptedCues=events.filter(percussion).length;
  L.roles.arrangement.acceptedCues=events.filter(c=>!c.role&&!percussion(c)).length;
  const errors=events.filter(c=>!c.boundaryClip?.start).map(c=>Math.abs(c.actualStart-c.start)*1000).sort((a,b)=>a-b);
  show.stats.lightQuantizationMaxMs=L.quantizationMaxMs=errors.at(-1)||0;
  L.quantizationMedianMs=errors[errors.length>>1]||0;
}
const api={arrange,protectOnsets,quickProfile,firstQuick,profile,firstSpacing,pickup,previous,legacy};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else root.PhraseArrangement=api;
})(globalThis);
