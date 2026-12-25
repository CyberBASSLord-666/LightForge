/* Musical light composition. Every accepted cue becomes a documented Tesla command.
 * Overlapping candidates compete by musical salience; accepted attacks never move
 * later to make room. The original audio clock is retained throughout. */
(function(root){
  'use strict';
  const PROFILE=root.VehicleProfile||(typeof require==='function'?require('./vehicle-profile.js'):null);
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,Number(x)||0));
  const lower=(a,t,key)=>{let l=0,r=a.length;while(l<r){const i=(l+r)>>>1;if((key?a[i][key]:a[i])<t)l=i+1;else r=i;}return l;};
  const hash=(x,seed)=>{let v=(x+1)^seed;v=Math.imul(v^(v>>>16),0x45d9f3b);v=Math.imul(v^(v>>>16),0x45d9f3b);return (v^(v>>>16))>>>0;};
  const median=a=>a.length?a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)]:0;
  const LEFT=['left-outer','left-inner','left-combined','left-tail'];
  const RIGHT=['right-outer','right-inner','right-combined','right-tail'];
  const FRONT=LEFT.slice(0,3).concat(RIGHT.slice(0,3));
  const REAR=['brakes','left-tail','right-tail','reverse','license-plate'];
  const WHITE=FRONT.concat(REAR,['left-signature','right-signature']);
  const AMBER_L=['left-front-turn','left-repeater','left-rear-turn'];
  const AMBER_R=['right-front-turn','right-repeater','right-rear-turn'];
  const mirror=id=>id.startsWith('left-')?'right-'+id.slice(5):id.startsWith('right-')?'left-'+id.slice(6):null;
  const sourceLed=(voice,phrase)=>voice?.sourceSeparated===true&&voice.source==='separated-vocals'&&phrase.evidenceMode==='separation-led'&&phrase.kind==='vocal'&&phrase.stemEnergyRatio>=.025;
  const TREBLE='scnet-982289314941-ort1251-w485100-s363825-v1-treble-v2';
  const MELODY=TREBLE+'-melody-v1';
  // Pitch estimates are separately bounded. They must never displace the
  // existing attack rows or become an extra source of beat timestamps.
  function nativeMelody(record){
    if(record?.provider!==MELODY||!Array.isArray(record.melody)||record.melody.length>4096)return null;
    let previous=-1,last=-1;
    const out=[];
    for(const row of record.melody){
      if(!Array.isArray(row)||row.length!==5||!row.every(Number.isSafeInteger))return null;
      const [frame,lane,power,midi,pan]=row;
      if(frame<0||frame<previous||frame>=record.frames||(frame===previous&&lane<=last)||
         (lane!==6&&lane!==7)||power<1||power>1000||midi<30||midi>96||Math.abs(pan)>1000)return null;
      previous=frame;last=lane;
      out.push({time:frame/44100,lane,strength:power/1000,midi,pan:pan/1000});
    }
    return out;
  }
  // Sample-indexed, lane-specific timing evidence. Reject the whole record
  // on an invalid clock, impossible lane or duplicate, including on restore.
  function nativeEvents(record,duration){
    if(!record||record.version!==1||record.rate!==44100||typeof record.provider!=='string'||
       !/^[a-zA-Z0-9_.-]{1,80}$/.test(record.provider)||!Number.isFinite(duration)||
       !Number.isSafeInteger(record.frames)||record.frames<1||record.frames>44100*14400||
       Math.abs(record.frames-duration*44100)>.51||!Number.isInteger(record.lanes)||
       record.lanes<1||record.lanes>255||!Array.isArray(record.events)||record.events.length>8192)return null;
    if(record.provider===MELODY&&!nativeMelody(record))return null;
    // SCNet v1 has four sources (1,5,6,7) and an optional mixed clock (0).
    if(record.provider.startsWith('scnet-')&&![226,227].includes(record.lanes))return null;
    let previous=-1,last=-1;
    const out=[];
    for(const row of record.events){
      if(!Array.isArray(row)||row.length!==4||!row.every(Number.isSafeInteger))return null;
      const [frame,lane,power,pan]=row;
      if(frame<0||frame<previous||frame>=record.frames||(frame===previous&&lane<=last)||
         lane<0||lane>7||!(record.lanes&(1<<lane))||power<0||power>1000||Math.abs(pan)>1000)return null;
      previous=frame;last=lane;
      out.push({time:frame/44100,lane,strength:power/1000,pan:pan/1000});
    }
    return out;
  }
  // Four successive entrances with a similar interval contour and relative
  // rhythm can return in another key. Store a route, never the old times.
  function melodicMotifs(anchors){
    const shapes=new Map();
    let count=0;
    const interval=d=>Math.sign(d)*(Math.abs(d)<=2?1:Math.abs(d)<=5?2:3);
    for(const a of anchors){
      const b=a.next,c=b?.next,d=c?.next;
      if(!d||a.motif||d.time-a.time<.34)continue;
      const run=[a,b,c,d],keys=run.map(p=>p.note.midi);
      const steps=keys.slice(1).map((k,i)=>k-keys[i]);
      if(steps.filter(Boolean).length<2||steps.some(x=>Math.abs(x)>12))continue;
      const key=[a.note.lane,...steps.map(interval)].join('/');
      const span=d.time-a.time,rhythm=[(b.time-a.time)/span,(c.time-a.time)/span];
      const history=shapes.get(key)||[];
      const match=history.find(old=>a.time-old.end>=.45&&span>=.75*old.span&&span<=1.33*old.span&&
        rhythm.every((x,i)=>Math.abs(old.rhythm[i]-x)<=.08)&&steps.every((x,i)=>Math.abs(old.steps[i]-x)<=2)&&
        old.run.every(p=>!p.motif||p.motif.id===old.id));
      if(!match){
        if(history.length<8)history.push({run,steps,rhythm,span,end:d.time});
        shapes.set(key,history);
        continue;
      }
      if(!match.id){
        match.id=++count;
        const pitches=match.run.map(p=>p.note.midi);
        const center=(Math.min(...pitches)+Math.max(...pitches))/2;
        match.run.forEach((p,i)=>{p.motifStart=match.run[0].time;p.motif={id:match.id,slot:i,delta:p.note.midi-center};});
      }
      run.forEach((p,i)=>{p.motifStart=a.time;p.motif=match.run[i].motif;});
    }
    return count;
  }
  // The four-note pass needs uninterrupted notes. For ornamented phrases,
  // start with pairs of already-rendered notes and look for the same interval
  // over a similar span. Verify a single transposition against the intervening
  // and adjacent attacks. Octave errors can change register but not pitch class.
  function returningLines(anchors,canJoin,claimed=null,stretch=false){
    const candidates=[];
    // A second search can follow a sparser melodic line across a longer
    // phrase. Keep every placed short route, including its lamp choices.
    // The final pass may extend an existing lamp path. Fixed anchors
    // supply evidence only. Their times, slots and lamps cannot change.
    const wide=claimed!==null,free=x=>x.gesture&&(!wide||!claimed.has(x));
    const available=x=>free(x)||stretch&&x.route;
    function compatible(x,y){
      if(free(x)&&free(y))return true;
      const p=x.route,q=y.route;
      return p&&q&&p.motif===q.motif&&p.occurrence!==q.occurrence&&p.cue.id===q.cue.id;
    }
    const length=line=>line.lit.length+(line.prior?.length||0);
    const order=(a,b)=>length(b)-length(a)||b.score-a.score;
    for(const lane of [6,7]){
      const notes=anchors.filter(x=>x.note.lane===lane).sort((a,b)=>a.time-b.time||b.weight-a.weight);
      const played=notes.filter(available),index=new Map();
      const pitch=x=>x.note.midi;
      // Each line needs two disjoint occurrences and two distinct lit
      // pitch classes. Avoid repeated searches through a one-tone ostinato.
      if(played.length<4||!played.some(x=>(pitch(x)-pitch(played[0]))%12!==0))continue;
      function match(a,b,c,d,choices){
        const span=b.time-a.time,drift=d.time-c.time-span,gap=c.time-b.time;
        if(gap<.45)return;
        if(stretch){
          if(span<.6||Math.abs(drift)>.11*span||!compatible(a,c)||!compatible(b,d)||
             !free(a)&&!free(b))return;
        }else if(Math.abs(drift)>.045+.04*span||wide&&Math.abs(drift)>.20)return;
        const margin=Math.min(wide?2.5:1.25,(gap-.1)/2),transpose=pitch(c)-pitch(a);
        const first=lower(notes,a.time-margin,'time'),last=lower(notes,b.time+margin,'time');
        let j=lower(notes,c.time-margin,'time'),error=0;
        const stop=lower(notes,d.time+margin,'time'),size=Math.max(last-first,stop-j);
        if(size<4)return;
        const pairs=[],classes=new Set();
        const tolerance=stretch ? .075 : .055;
        let head,coverage;
        for(let i=first;i<last&&j<stop;i++){
          const x=notes[i],phase=(x.time-a.time)/span;
          const expected=c.time+x.time-a.time+drift*(stretch?phase:clamp(phase));
          if(x.scene!==a.scene||!canJoin(a,x))continue;
          while(j<stop&&notes[j].time<expected-tolerance)j++;
          let closest=-1,dist=tolerance;
          for(let k=j;k<stop&&notes[k].time<=expected+tolerance;k++){
            const y=notes[k],dt=Math.abs(y.time-expected);
            if(y.scene!==c.scene||dt>=dist||(pitch(y)-pitch(x)-transpose)%12!==0||!canJoin(c,y))continue;
            closest=k;dist=dt;
          }
          if(closest<0)continue;
          const y=notes[closest];
          if(pairs.length&&(x.time-pairs.at(-1)[0].time<.075||y.time-pairs.at(-1)[1].time<.075))continue;
          if(!head)head=[i,closest];
          coverage=1+Math.max(i-head[0],closest-head[1]);
          pairs.push([x,y]);classes.add(pitch(x)%12);j=closest+1;error+=dist;
        }
        // Reject repeated single tones, sparse coincidences and isolated
        // pairs. Two-pitch figures need two extra supporting attacks.
        if(pairs.length<4||classes.size<2||classes.size===2&&pairs.length<6||
           pairs.length/coverage<.35||pairs.at(-1)[0].time-pairs[0][0].time<.5)return;
        // A flexible clock must still explain most of the phrase, on a
        // single transposition. Never join two isolated clusters across
        // an unsupported middle or use a two-pitch ostinato as evidence.
        if(stretch){
          if(classes.size<3||pairs.length/coverage<.70||error>.040*(pairs.length-2))return;
          // Two notes determined the tempo and key. Require independent
          // confirmation before treating a chance fit as a repeated line.
          const offsets=new Map();
          let consistent=0;
          for(let i=0;i<pairs.length;i++){
            const [x,y]=pairs[i],delta=pitch(y)-pitch(x);
            if(i&&(x.time-pairs[i-1][0].time>3.2||y.time-pairs[i-1][1].time>3.2))return;
            const n=(offsets.get(delta)||0)+1;
            offsets.set(delta,n);
            consistent=Math.max(consistent,n);
          }
          if(consistent<.70*pairs.length)return;
        }
        let lit=pairs.filter(([x,y])=>available(x)&&available(y)&&(!stretch||compatible(x,y)));
        if(!lit.some(([x,y])=>x===a&&y===c)||!lit.some(([x,y])=>x===b&&y===d))return;
        // For a long answer require supporting evidence inside the line,
        // so two nearby flurries cannot bridge an unrelated middle.
        if(wide&&span>3.2&&!pairs.some(([x])=>x.time>a.time+.2*span&&x.time<b.time-.2*span))return;
        let prior;
        if(stretch){
          // Support only one pair of real occurrences, even when the
          // detector finds a chain of similar neighbouring phrases.
          const anchor=lit.find(([x])=>x.route);
          if(anchor){
            const fixed=anchor.map(x=>x.route.occurrence);
            prior=lit.filter(([x,y])=>x.route?.occurrence===fixed[0]&&y.route?.occurrence===fixed[1]);
            lit=lit.filter(([x,y])=>!x.route&&!y.route);
          }
          if(lit.length<(prior?1:2)||pairs.length<5&&(!prior||prior.length<2))return;
        }
        // Retain four distinct alternatives per start on dense ostinatos.
        const line={lit,score:pairs.length+pairs.length/coverage-error,prior};
        const duplicate=choices.findIndex(row=>row.lit[0][0]===lit[0][0]&&row.lit[0][1]===lit[0][1]);
        if(duplicate>=0){
          if(order(line,choices[duplicate])>=0)return;
          choices[duplicate]=line;
        }else choices.push(line);
        choices.sort(order);
        if(choices.length>4)choices.pop();
      }
      for(let i=0;i<played.length;i++){
        const c=played[i],choices=[];
        for(let j=i+1;j<played.length;j++){
          const d=played[j],span=d.time-c.time;
          if(span>(stretch?10:wide?6.4:3.2))break;
          if(stretch&&(span<.6||!free(c)&&!free(d)))continue;
          if(c.scene!==d.scene||!canJoin(c,d))continue;
          // Bound work for a long ostinato even on a dense 10-minute song.
          // Logarithmic bins cover a relative tempo change on long lines.
          const interval=(pitch(d)-pitch(c)+72)%12;
          const bin=stretch?Math.floor(Math.log(span)/Math.log(1.13)):Math.floor(span/.2);
          // Eight already playable positions make a complete moving line.
          if(!choices.length||length(choices[0])<8)for(let q=bin-1;q<=bin+1;q++){
            for(const [a,b] of index.get(q*12+interval)||[])match(a,b,c,d,choices);
          }
          const key=bin*12+interval;
          if(!index.has(key))index.set(key,[]);
          const recent=index.get(key);
          if(recent.length>=16)recent.shift();
          recent.push([c,d]);
        }
        candidates.push(...choices);
      }
    }
    return candidates.sort(order);
  }
  function corroboration(m,ctx,t,window,lanes){
    const cues=m.nativeHits;
    if(!cues?.length)return null;
    let best=null,score=-1;
    for(let i=lower(cues,t-window,'time');i<cues.length&&cues[i].time<=t+window;i++){
      const cue=cues[i];
      if(cue.strength<.48||!lanes.includes(cue.lane)||!ctx.samePassage(t,cue.time))continue;
      const weight=cue.strength-.34*Math.abs(cue.time-t)/window;
      if(weight>score){score=weight;best=cue;}
    }
    return best;
  }
  function context(m){
    const sections=m.sections,beats=m.beats,down=m.downbeats,meter=m.meter===3?3:4;
    // Activity regions can overlap after edits or source fusion. The previous
    // predecessor-only lookup mistook the end of a nested span for silence.
    const ranges=Array.isArray(m.activityRanges)?[]:null;
    if(ranges)for(const span of m.activityRanges.slice().sort((a,b)=>a.start-b.start)){
      const previous=ranges[ranges.length-1];
      if(previous&&span.start<=previous.end)previous.end=Math.max(previous.end,span.end);
      else ranges.push({start:span.start,end:span.end});
    }
    const sectionAt=t=>sections[Math.max(0,lower(sections,t+1e-8,'start')-1)];
    const active=t=>{
      if(t<0||t>=m.duration||m.silent)return false;
      if(ranges){const i=lower(ranges,t+1e-8,'start')-1;return i>=0&&t<ranges[i].end;}
      if(m.waveform.length)return (m.waveform[Math.min(m.waveform.length-1,Math.floor(t/m.duration*m.waveform.length))]||0)>.002;
      return sectionAt(t).energy>.005;
    };
    // Stop an automatic gesture at the first rest. Skipping just the silent
    // frames used to relight the tail of an old pulse on the next pickup.
    // Older analyses carry only the waveform. Inspect the cue's span alone.
    const activeEnd=(t,until)=>{
      if(ranges)return Math.min(until,ranges[lower(ranges,t+1e-8,'start')-1]?.end??t);
      if(m.waveform.length){
        const n=m.waveform.length;
        for(let i=Math.floor(t/m.duration*n)+1;i<n&&i*m.duration/n<until;i++)
          if(!(m.waveform[i]>.002))return i*m.duration/n;
      }
      return until;
    };
    const samePassage=(t,other)=>active(other)&&sectionAt(t)===sectionAt(other)&&
      activeEnd(Math.min(t,other),Math.max(t,other))>=Math.max(t,other);
    const energyAt=t=>{
      if(!active(t))return 0;
      if(m.energy?.length&&m.energyStep>0){const x=clamp(t/m.energyStep,0,m.energy.length-1),i=Math.floor(x),f=x-i;return clamp(m.energy[i]*(1-f)+(m.energy[Math.min(i+1,m.energy.length-1)]||0)*f);}
      const sec=sectionAt(t),wave=m.waveform.length?(m.waveform[Math.min(m.waveform.length-1,Math.floor(t/m.duration*m.waveform.length))]||0):sec.energy;
      return clamp(sec.energy*.65+wave*.35);
    };
    const periodAt=i=>clamp(i+1<beats.length?beats[i+1]-beats[i]:i?beats[i]-beats[i-1]:60/m.bpm,.15,3);
    const beatInfo=i=>{
      const t=beats[i],detail=m.beatDetails?.[i];
      if(detail&&Math.abs(detail.time-t)<.06&&detail.barPosition>=1&&detail.barPosition<=meter)return {slot:detail.barPosition-1,bar:Math.max(0,lower(down,t+1e-6)-1)};
      const di=Math.max(0,lower(down,t+1e-6)-1),base=down[di]??beats[0],first=lower(beats,base-.06);
      return {slot:((i-first)%meter+meter)%meter,bar:di};
    };
    const phraseAt=t=>m.phrases?.length?Math.max(0,lower(m.phrases,t+1e-8,'start')-1):Math.floor(Math.max(0,lower(down,t+1e-8)-1)/4);
    const vocalPhrases=m.vocals?.available&&m.vocals.presence!=='not_detected'?(m.vocals.phrases||[]).filter(p=>p.confidence>=(sourceLed(m.vocals,p)?.38:m.vocals.sourceSeparated?.45:.55)):[],vocalNotes=(m.vocals?.notes||[]).filter(p=>p.confidence>=.45),bassNotes=(m.bassNotes||[]).filter(p=>p.confidence>=.5);
    const roleIndex=events=>{let end=-Infinity;return {events,ends:events.map(event=>end=Math.max(end,event.end))};};
    const voiceIndex=roleIndex(vocalPhrases),noteIndex=roleIndex(vocalNotes),bassIndex=roleIndex(bassNotes);
    // The most recent note may end before an overlapping sustained note. A
    // prefix end index lets the held source resume without scanning its history.
    const roleAt=({events,ends},t)=>{let i=lower(events,t+1e-8,'start')-1;while(i>=0&&ends[i]>t){if(events[i].end>t)return events[i];i--;}return null;};
    const roleEnvelope=(role,t,fallback)=>{if(!role.envelope?.length||!(role.envelopeStep>0))return clamp(fallback);const x=clamp((t-(role.envelopeOffset||0))/role.envelopeStep,0,role.envelope.length-1),i=Math.floor(x),f=x-i;return clamp(role.envelope[i]*(1-f)+(role.envelope[Math.min(i+1,role.envelope.length-1)]||0)*f);};
    return {active,activeEnd,samePassage,energyAt,sectionAt,periodAt,beatInfo,phraseAt,meter,vocalAt:t=>roleAt(voiceIndex,t),vocalNoteAt:t=>roleAt(noteIndex,t),bassAt:t=>roleAt(bassIndex,t),roleEnvelope};
  }
  // Additional instruments only use idle lanes. All existing source events,
  // downbeats, semantic rescues, physical recovery gaps and user edits have
  // already claimed their space. No hit can move to a less accurate time.
  function allocateInstruments(m,s,ctx,sceneAt,anchors,place){
    const counts=()=>({kick:0,snare:0,hat:0,crash:0,fill:0,lead:0});
    const detected=counts(),accepted=counts();
    const report={version:1,active:false,estimated:true,inputStem:'accompaniment',
      detected,accepted,suppressed:{weak:0,rest:0,dense:0,occupied:0}};
    const pool=[];
    for(const hit of m.hits||[])pool.push(hit);
    let lastPitch=null;
    for(const note of m.melodyNotes||[]){
      const rising=lastPitch===null?note.midi>=65:note.midi>lastPitch;
      pool.push({...note,kind:'lead',time:note.start,duration:note.end-note.start,rising});
      lastPitch=note.midi;
    }
    function reservedByStructure(time,duration){
      // Inspect the complete anchor list, including windows omitted from the
      // bounded display report. A new cue cannot run into a protected pause.
      for(let i=lower(anchors,time-.36,'semanticEventTime');i<anchors.length;i++){
        const anchor=anchors[i],at=anchor.semanticEventTime;
        if(at>time+duration+.08)break;
        const [before,after]=anchor.tier==='climax'?[.08,.36]:anchor.tier==='structural'?[.06,.30]:[.04,.22];
        if(time+duration>=at-before&&time<=at+after)return true;
      }
      return false;
    }
    const weight={kick:1,snare:.95,hat:.48,crash:1.12,fill:1.22,lead:1.04};
    const importance=hit=>weight[hit.kind]*hit.confidence*(.45+.55*hit.strength);
    const occupied=new Map(),gestures=[];
    for(const hit of pool.sort((a,b)=>importance(b)-importance(a)||a.time-b.time)){
      const {kind,time:t,strength,confidence}=hit;
      detected[kind]++;
      const scene=sceneAt(t),power=scene.intensity,cinematic=scene.style==='cinematic';
      const threshold=(cinematic?.80:.72)-.09*s.sensitivity;
      if(confidence<threshold||strength<.19||power<.12||cinematic&&kind==='hat'&&strength<.85){
        report.suppressed.weak++;continue;
      }
      const period=ctx.periodAt(Math.max(0,lower(m.beats,t)-1));
      const width=kind==='lead'?Math.min(hit.duration,period*.85,.62):
        kind==='crash'?.30:kind==='kick'?.16:kind==='snare'?.14:.12;
      if(width<.10||ctx.energyAt(t)<.12||reservedByStructure(t,width)){
        report.suppressed.rest++;continue;
      }
      // Thin weak decorations before stronger ones on the local beat clock.
      const spacing=clamp(period*(cinematic?.85:.57-.22*power),.105,.58);
      const bin=Math.floor(t/.6);
      let dense=false;
      for(let i=bin-1;i<=bin+1;i++)if((occupied.get(i)||[]).some(x=>Math.abs(t-x.time)<Math.max(spacing,x.spacing))){dense=true;break;}
      if(dense){report.suppressed.dense++;continue;}
      const group=occupied.get(bin)||[];
      group.push({time:t,spacing});occupied.set(bin,group);
      gestures.push({hit,width});
    }
    // Reserve symmetrical pairs atomically. Tiny hats travel left to right,
    // a rising melodic interval moves the contour to the passenger side.
    let hats=0,rollEnd=-1,stroke=0;
    for(const {hit,width} of gestures.sort((a,b)=>a.hit.time-b.hit.time)){
      const {kind,time:t}=hit;
      let groups;
      if(kind==='kick')groups=[['brakes'],['left-tail','right-tail']];
      if(kind==='snare')groups=t<=rollEnd?
        [[++stroke%2?'right-front-turn':'left-front-turn'],[stroke%2?'right-rear-turn':'left-rear-turn']]:
        [['left-inner','right-inner'],['left-combined','right-combined'],['reverse']];
      if(kind==='hat'){
        const side=hats++%2?'right':'left';
        groups=[[side+'-repeater'],[side+'-front-turn']];
      }
      if(kind==='crash')groups=[['left-signature','right-signature'],['left-outer','right-outer']];
      if(kind==='fill'){
        groups=[['left-front-turn'],['left-rear-turn'],['right-front-turn'],['right-rear-turn']];
      }
      if(kind==='lead'){
        const side=hit.rising?'right':'left';
        groups=[[side+'-signature'],[side+'-inner']];
      }
      const routed=groups?.find(ids=>place(ids,hit,width));
      if(routed){
        accepted[kind]++;
        if(kind==='fill'){rollEnd=t+hit.duration+.005;stroke=routed[0].startsWith('right-')?1:0;}
      }
      else report.suppressed.occupied++;
    }
    report.active=Object.values(accepted).some(n=>n>0);
    return report;
  }
  // A pitched bass note may last for several beats. Keep its sustain on the
  // rear lamps so the primary beams can articulate the next measured attack.
  // Require corroboration before promoting individual high-frequency peaks.
  function mainAccents(m,s,ctx,sceneAt){
    const accents=[],onsets=m.onsets,beats=m.beats,hits=s.instrumentDetail?m.hits||[]:[];
    const radius=.026,step=s.stepMs/1000;
    // Collect the best evidence in each band without comparing every pair
    // of onsets. A hit can be syncopated, so never round it onto the grid.
    const pool=[];
    for(const o of onsets)if(o.strength>=.48)pool.push(o);
    // Only actual drum, kick and snare buses can propose new beam targets.
    // A mixed stereo transient only refines an existing musical target.
    for(const cue of m.nativeHits||[])if([1,2,3].includes(cue.lane)&&cue.strength>=.68)
      pool.push({time:cue.time,band:'drum',strength:cue.strength});
    for(const h of hits)if(['kick','snare','crash'].includes(h.kind)&&h.confidence>=.68)
      pool.push({time:h.time,band:'drum',strength:h.strength*h.confidence});
    pool.sort((a,b)=>a.time-b.time);
    for(let i=0;i<pool.length;){
      const start=pool[i].time,bands={};
      while(i<pool.length&&pool[i].time<=start+radius){
        const point=pool[i++];
        if(!bands[point.band]||point.strength>bands[point.band].strength)bands[point.band]=point;
      }
      const bass=bands.bass?.strength||0,mid=bands.mid?.strength||0,high=bands.high?.strength||0,drum=bands.drum?.strength||0;
      const snap=high>=.85&&mid>=.65?bands.high:drum>.46?bands.drum:bass>=.85?bands.bass:mid>=high?bands.mid:bands.high;
      if(!snap)continue;
      const aligned=!s.vehicleTimingCalibration?.enabled&&!sceneAt(snap.time).locked&&
        corroboration(m,ctx,snap.time,.012,[0,1,2,3]);
      const t=aligned?aligned.time:snap.time,index=lower(beats,t),prior=beats[index-1],next=beats[index];
      const bi=prior!=null&&(next==null||t-prior<next-t)?index-1:index;
      const period=beats.length?ctx.periodAt(bi):clamp(60/m.bpm,.22,1.5);
      const onBeat=beats.length>0&&Math.abs(beats[bi]-t)<=Math.min(.045,.115*period)&&ctx.samePassage(t,beats[bi]);
      const down=onBeat&&ctx.beatInfo(bi).slot===0;
      const scene=sceneAt(t),power=scene.intensity,energy=ctx.energyAt(t);
      if(!ctx.active(t)||energy<.11||power<.12||scene.locked)continue;
      const broad=high>=.85&&Math.max(mid,bass)>=.58,low=bass>=.84&&(onBeat||drum>=.50);
      if(!broad&&!low&&!(drum>=.6&&(onBeat||Math.max(bass,high,mid)>=.74)))continue;
      const cinema=scene.style==='cinematic',quiet=energy<.31;
      const score=.34*Math.max(Math.sqrt(mid*high),bass*.84,drum)+.14*Math.max(mid,bass)+.105*high+
        .12*drum+.11*energy+(onBeat?.065:0)+(down?.06:0)+(broad?.095:0);
      const threshold=.69-.13*power-.075*s.sensitivity+(cinema?.17:0)+(quiet?.11:0);
      if(score<threshold)continue;
      // Limit repeats by the local tempo and leave enough actual dark
      // frames for the next hit even across a tempo or section change.
      const spacing=clamp(period*(cinema?1.7:quiet?1.2:.60),.24,cinema?1.5:.72);
      // Binary beams express dynamics through time. A softer attack leaves
      // more negative space while the strongest hit keeps its full beat width.
      // Retain calibrated durations and never extend into the recovery gap.
      const full=clamp(period*(down?.42:.33),.115,Math.min(spacing-.10,.24));
      const width=s.vehicleTimingCalibration?.enabled?full:.115+(full-.115)*energy*snap.strength;
      if(ctx.activeEnd(t,Math.min(ctx.sectionAt(t).end,m.duration-step,t+width))-t<.1-1e-8)continue;
      accents.push({time:t,score,width,spacing,down,broad,low,beat:onBeat?beats[bi]:null});
    }
    const bins=new Map(),chosen=[];
    for(const a of accents.sort((x,y)=>y.score-x.score||x.time-y.time)){
      const key=Math.floor(a.time/1.5);let skip=false;
      for(let k=key-1;k<=key+1&&!skip;k++)skip=(bins.get(k)||[]).some(b=>Math.abs(a.time-b.time)<Math.max(a.spacing,b.spacing));
      if(skip)continue;
      if(!bins.has(key))bins.set(key,[]);
      bins.get(key).push(a);chosen.push(a);
    }
    return chosen.sort((a,b)=>a.time-b.time);
  }
  function compose(show,m,s,movement={accents:[]},semanticStrategy=null,options={},vocalStrategy=null){
    const timing=options?.timing;
    let token=timing?.begin('performance.choreography_planning'),scope='light-candidate-planning';
    try{
    // An SCNet drum transient is not a named kit piece or a new beam target.
    // Keep the original stereo clock for beat, beam and cabin choreography.
    const separated=m.nativeProvider?.startsWith('scnet-');
    const sourceHits=s.sourceAccents===true&&s.nativeAccents===true&&!s.vehicleTimingCalibration?.enabled&&
      (separated||m.nativeProvider?.startsWith('stereo-attack-'))?m.nativeHits:null;
    if(separated)m={...m,nativeHits:m.nativeHits.filter(hit=>hit.lane===0)};
    const ctx=context(m),step=s.stepMs/1000,shift=s.offsetMs/1000,end=show.frameCount*step-step;
    const recoveryFrames=Math.ceil(.08/step-1e-9);
    const outputs=PROFILE.outputs.filter(o=>o.available&&o.kind==='light'),byId=new Map(outputs.map(o=>[o.id,o]));
    const candidates=[],accepted=[],lanes=new Map(outputs.map(o=>[o.id,[]]));let serial=0,gestureSerial=0;
    const symmetry={requestedPairs:0,reservationSuppressedPairs:0,acceptedPairs:0,collisionSuppressedPairs:0,filteredPairs:0};
    const enabled=id=>byId.has(id)&&s.outputEnabled[id]!==false;
    const route=(ids)=>ids.find(enabled);
    const voicePair=[route(['left-signature','left-inner','left-combined']),route(['right-signature','right-inner','right-combined'])].filter(Boolean);
    const voiceSide=side=>voicePair[side?voicePair.length-1:0];
    const bassSide=left=>route(left?['left-outer','right-outer','left-tail','brakes']:['right-outer','left-outer','right-tail','brakes']);
    const sceneAt=t=>{const section=ctx.sectionAt(t);return show.sections[section.index]||{style:s.style,intensity:s.intensity};};
    const primary=['outer','inner','combined'].find(lens=>enabled('left-'+lens)||enabled('right-'+lens));
    const onPrimary=id=>id==='left-'+primary||id==='right-'+primary;
    const accents=s.mainBeamAccents&&!m.silent&&primary?mainAccents(m,s,ctx,sceneAt):[];
    // A mid-band pickup normally has two copies. Offer the rear pair first
    // so we can prove the pickup survives before yielding the front copy.
    // Manual edits and lamp corrections run later and can invalidate that proof.
    const midRoute=['left-inner','right-inner','left-tail','right-tail'];
    const rearFirst=['left-tail','right-tail','left-inner','right-inner'];
    const contrastLamps=midRoute.concat('left-outer','right-outer');
    const frontContrast=accents.length>0&&primary==='outer'&&!s.vehicleTimingCalibration?.enabled&&
      contrastLamps.every(enabled)&&!s.manualCues?.some(c=>contrastLamps.includes(c.outputId));
    const measuredBeats=new Map();
    for(const accent of accents)if(accent.beat!==null)measuredBeats.set(accent.beat,accent.time);
    const accentedSections=new Set(accents.map(a=>ctx.sectionAt(a.time).index));
    const leadBeams=t=>accentedSections.size>0&&accentedSections.has(ctx.sectionAt(t).index);
    const nearAccent=(time,radius)=>{
      const index=lower(accents,time-radius,'time');
      return accents[index]?.time<=time+radius;
    };
    const targets=[];
    const vocalFocus=clamp(s.vocalFocus??.85),bassFocus=clamp(s.bassFocus??.9);
    const vocalPhrases=vocalFocus>0&&m.vocals?.available&&m.vocals.presence!=='not_detected'?(m.vocals.phrases||[]).filter(p=>!p.musicalCue&&p.confidence>=(sourceLed(m.vocals,p)?.38+(1-vocalFocus)*.10:(m.vocals.sourceSeparated?.42:.55)+(1-vocalFocus)*.15)&&p.end-p.start>=.12):[];
    const bassNotes=bassFocus>0?(m.bassNotes||[]).filter(p=>!p.musicalCue&&p.confidence>=.5+(1-bassFocus)*.15&&p.end-p.start>=.10):[];
    const reservations=new Map(),reserve=(id,start,end)=>{const spans=reservations.get(id)||[];spans.push({start:start+shift-.08,end:end+shift+.08});reservations.set(id,spans);};
    // Dedicated physical lanes preserve role timing even where a whole-car
    // structural flash would otherwise suppress an entire held vocal phrase.
    // Combined beams, tails and amber remain available to the arrangement.
    const separatedVoice=m.vocals?.sourceSeparated===true&&m.vocals?.source==='separated-vocals';
    const voiceRoutes=separatedVoice?[]:vocalPhrases.filter(p=>!p.continuation).map((p,i)=>({p,ids:vocalFocus>=.55?voicePair:[voiceSide(i%2)].filter(Boolean),length:vocalFocus>=.55?p.end-p.start:Math.min(p.end-p.start,.18+vocalFocus*.3)}));
    const bassLamp=(left,t)=>leadBeams(t)&&enabled('left-tail')&&enabled('right-tail')
      ?(left?'left-tail':'right-tail'):bassSide(left);
    const bassRoutes=bassNotes.map((p,i)=>{const left=i%2===0,ids=[bassLamp(left,p.start)].filter(Boolean);if(bassFocus>=.55&&p.strength>=.65)enabled('brakes')&&ids.push('brakes');if(bassFocus>=.8&&p.strength>=.88&&p.end-p.start>=.5)bassLamp(!left,p.start)&&ids.push(bassLamp(!left,p.start));return {p,ids:[...new Set(ids)],length:bassFocus>=.55?Math.min(p.end-p.start,2.2):Math.min(p.end-p.start,.12+bassFocus*.2)};});
    // An 80 ms rest takes six complete frames on the 15 ms clock. Work
    // backwards from the actual next attack, including the whole-show offset.
    // Trim only an automatic tail, never move the next entrance or lengthen
    // the source. Keep the musical 100 ms eligibility test before rounding.
    const recoveryDeadline=next=>(Math.round((next+shift)/step)-recoveryFrames)*step-shift;
    function spaceEntrances(routes,bass){
      const nextOnLamp=new Map();
      for(let i=routes.length-1;i>=0;i--){
        const cue=routes[i],{p}=cue;
        if(!ctx.active(p.start))continue;
        // Adjacent notes can alternate beams while sharing a brake accent.
        // Drop only the optional brake if it alone needs recovery. Never
        // split a bilateral gesture or relax the 100 ms hold + 80 ms rest.
        if(bass&&cue.ids.length>1&&cue.ids.includes('brakes')){
          const tooClose=id=>(nextOnLamp.get(id)??Infinity)-p.start<.10+.08-1e-9;
          if(tooClose('brakes')&&!cue.ids.some(id=>id!=='brakes'&&tooClose(id))){
            cue.ids=cue.ids.filter(id=>id!=='brakes');
          }
        }
        let next=Infinity;
        for(const id of cue.ids){
          next=Math.min(next,nextOnLamp.get(id)??Infinity);
          nextOnLamp.set(id,p.start);
        }
        // Preserve guided vocal passages and overlapping phrase estimates.
        if(!Number.isFinite(next)||(!bass&&(p.manual||p.end>next+1e-9)))continue;
        const span=Math.min(cue.length,next-p.start-.08);
        if(span<.1-1e-9){
          if(bass)cue.length=0;
          continue;
        }
        cue.length=Math.min(span,recoveryDeadline(next)-p.start);
      }
    }
    spaceEntrances(voiceRoutes,false);
    spaceEntrances(bassRoutes,true);
    for(const {p,ids,length}of voiceRoutes.concat(bassRoutes))if(length>0)for(const id of ids)reserve(id,p.start,p.start+length);
    for(const [id,spans]of reservations){const merged=[];for(const span of spans.sort((a,b)=>a.start-b.start)){const last=merged[merged.length-1];if(last&&span.start<=last.end)last.end=Math.max(last.end,span.end);else merged.push({...span});}reservations.set(id,merged);}
    const reserved=(id,start,finish)=>{const spans=reservations.get(id);if(!spans)return false;const i=lower(spans,finish,'start')-1;return i>=0&&spans[i].end>start;};
    const detailedVoice=[];
    let lastSolo=null,run=0;
    if(separatedVoice)for(let pi=0;pi<vocalPhrases.length;pi++){
      const p=vocalPhrases[pi],scene=sceneAt(p.start),section=ctx.sectionAt(p.start),localPhrase=pi-lower(vocalPhrases,section.start,'start'),uncertainSource=sourceLed(m.vocals,p);
      const notes=m.vocals.notes||[],noteStart=lower(notes,p.start-.10,'start'),localNotes=[];
      for(let ni=noteStart;ni<notes.length&&notes[ni].start<p.end;ni++)if(!uncertainSource&&notes[ni].confidence>=.45&&notes[ni].end>p.start)localNotes.push(notes[ni]);
      const basePitch=median(localNotes.map(n=>n.midi)),pool=p.continuation?[]:[{time:p.start,strength:p.strength,confidence:p.confidence,kind:'entrance',priority:2}];
      const first=lower(m.vocals.accents||[],p.start+.16,'time'),localAccents=[];
      for(let ai=first;ai<(m.vocals.accents||[]).length&&m.vocals.accents[ai].time<p.end-.10;ai++){
        const a=m.vocals.accents[ai];if(a.source==='separated-vocals'&&a.confidence>=(uncertainSource?.26:.32)+(1-vocalFocus)*.12)localAccents.push(a);
      }
      // The extractor's confidence combines source and periodicity evidence; it
      // is not a classifier probability. Rank local articulation strength so a
      // quiet sung line retains detail without promoting mixture transients.
      const accentFloor=Math.max(.12,median(localAccents.map(a=>a.strength))*(.70+(1-vocalFocus)*.5));
      for(const a of localAccents)if(a.strength>=accentFloor)pool.push({...a,kind:'articulation',priority:a.strength*a.confidence});
      // Stable pitch changes offer sustained melodic contours, not an invented
      // syllable clock. Fast vibrato never creates additional light attacks.
      for(let ni=0;ni<localNotes.length;ni++){
        const n=localNotes[ni],previous=localNotes[ni-1];
        if(n.start<p.start+.18||n.end-n.start<.24||previous&&Math.abs(n.midi-previous.midi)<1.8&&n.start-previous.end<.16)continue;
        pool.push({time:n.start,strength:n.strength,confidence:n.confidence,kind:'note',priority:n.strength*n.confidence*.78,note:n});
      }
      const selected=[],occupied=new Map(),spacing=p.kind==='speech'?.30:scene.style==='cinematic'?.28:uncertainSource?.25:.19;
      for(const point of pool.sort((a,b)=>b.priority-a.priority||a.time-b.time)){const bin=Math.floor(point.time/spacing);let collision=false;for(let b=bin-1;b<=bin+1;b++)if((occupied.get(b)||[]).some(t=>Math.abs(t-point.time)<spacing-1e-8)){collision=true;break;}if(!collision){selected.push(point);const bucket=occupied.get(bin)||[];bucket.push(point.time);occupied.set(bin,bucket);}}
      selected.sort((a,b)=>a.time-b.time);
      for(let i=0;i<selected.length;i++){
        const point=selected[i],ni=lower(localNotes,point.time+.050001,'start')-1,match=localNotes[ni],note=point.note||(match?.end>point.time?match:null);
        // Leave recovery space for another attack, including a nearby next
        // phrase. An isolated phrase ending is already a release boundary.
        const following=vocalPhrases[pi+1];
        const nextAttack=selected[i+1]?.time??(following&&!following.continuation?Math.max(following.start,p.end):Infinity);
        const musicalSpan=Math.min(nextAttack-.08,p.end)-point.time;
        if(musicalSpan<.10-1e-9)continue;
        const available=Math.min(musicalSpan,recoveryDeadline(nextAttack)-point.time);
        const held=note&&note.end-point.time>=.7,phrasePeak=point.strength>=.82&&point.confidence>=.65;
        const direction=vocalStrategy&&typeof vocalStrategy.directionFor==='function'
          ?vocalStrategy.directionFor({sourceStart:p.start,sourceEventTime:point.time,kind:point.kind,note})
          :null;
        let side=direction&&typeof direction.side==='boolean'?direction.side:(note&&basePitch&&Math.abs(note.midi-basePitch)>=1.5?note.midi>basePitch:((scene.variant+localPhrase+i)%2===0));
        // Articulation moves between signature lamps; only deliberate phrase
        // entrances and rare peaks use both. The cabin carries continuous tone.
        const both=!uncertainSource&&point.confidence>=.62&&(point.kind==='entrance'||phrasePeak&&i%3===0);
        // A single pitch trend can cover a whole verse. Let its first
        // syllable point the way, then answer on the opposite signature.
        if(s.mainBeamAccents&&!scene.locked&&!both&&voicePair.length===2){
          if(direction&&i>0)side=i%2? !direction.side:direction.side;
          if(run>=2&&side===lastSolo)side=!side;
          run=lastSolo===side?run+1:1;lastSolo=side;
        }
        const ids=both?voicePair:[voiceSide(side)].filter(Boolean);
        const length=Math.min(available,uncertainSource?.18+point.strength*.12:vocalFocus<.55?.18+vocalFocus*.3:held?Math.min(note.end-point.time,1.8):.14+point.strength*.19);
        const release=held&&length>=.75?.5:0;
        detailedVoice.push({p,ids,time:point.time,length,release,strength:point.strength,kind:point.kind,note,phraseIndex:pi,confidence:point.confidence,uncertainSource,vocalDirection:direction});
      }
    }
    // A singer can return to a hook in another key or at a different pace.
    // Use a measured note just once. A held vowel with many articulations
    // must never supply an entire sequence. Reuse existing solo gestures
    // before reserving their lamps so targets and exported commands agree.
    let vocalReturns=0;
    if(m.sungReturns&&separatedVoice&&voicePair[0]==='left-signature'&&voicePair[1]==='right-signature'&&
       !options?.semanticProbe&&detailedVoice.length>=8&&detailedVoice.length<=4096){
      const notes=[],seen=new Set(),fixed=new Set();
      const byTime=detailedVoice.slice().sort((a,b)=>a.time-b.time);
      const longest=byTime.reduce((max,c)=>Math.max(max,c.length),0);
      for(const cue of detailedVoice){
        const n=cue.note,scene=sceneAt(cue.time);
        if(!n||n.confidence<.55||!Number.isFinite(n.midi)||n.midi<30||n.midi>96||seen.has(n)||
           cue.p.kind==='speech'||cue.uncertainSource||!ctx.active(cue.time)||cue.length<.10||
           scene.locked||s.sectionOverrides?.[scene.index]||cue.time+cue.length>scene.end||
           Math.abs(cue.time-n.start)>.085)continue;
        seen.add(n);
        notes.push({time:cue.time,weight:n.confidence,note:{lane:6,midi:Math.round(n.midi)},
          scene,gesture:cue.ids.length===1?cue:null});
      }
      const join=(a,b)=>a===b||ctx.samePassage(Math.min(a.time,b.time),Math.max(a.time,b.time));
      for(const {lit} of returningLines(notes,join,new Set(),true)){
        // Keep a moving pattern and the original statement. Never revise
        // a previous return to make a later one fit.
        if(lit.length<3||lit.some(([,b])=>fixed.has(b))||
           new Set(lit.map(([a])=>a.gesture.ids[0])).size<2)continue;
        let safe=true;
        for(const [a,b] of lit){
          const id=a.gesture.ids[0],start=Math.round(b.time/step),
            stop=Math.round((b.time+b.gesture.length)/step);
          if(id===b.gesture.ids[0])continue;
          const first=lower(byTime,(start-recoveryFrames-1)*step-longest,'time');
          for(let i=first;i<byTime.length;i++){
            const c=byTime[i];
            if(Math.round(c.time/step)>=stop+recoveryFrames)break;
            if(c!==b.gesture&&c.ids.includes(id)&&Math.round((c.time+c.length)/step)>start-recoveryFrames){
              safe=false;break;
            }
          }
          if(!safe)break;
        }
        if(!safe)continue;
        for(const [a,b] of lit){
          fixed.add(a);fixed.add(b);
          b.gesture.ids=[a.gesture.ids[0]];
        }
        vocalReturns++;
      }
    }
    const userCues=(m.musicCues||[]).filter(c=>c.action!=='mute').map(c=>({...c,ids:c.role==='vocals'?voicePair:[bassSide(true),...(c.strength>=.8?[bassSide(false)]:[])].filter(Boolean)}));
    for(const cue of detailedVoice){const salience=clamp((Number(cue.confidence)||0)*(Number(cue.strength)||0));targets.push({role:'vocals',time:cue.time,end:cue.time+cue.length,kind:cue.kind,confidence:cue.confidence,strength:cue.strength,salience,candidateOutputIds:Array.from(new Set(cue.ids||[]))});}
    for(const {p,ids,length} of voiceRoutes){const salience=clamp((Number(p.confidence)||0)*(Number(p.strength)||0));targets.push({role:'vocals',time:p.start,end:p.start+length,kind:'phrase',confidence:p.confidence,strength:p.strength,salience,candidateOutputIds:Array.from(new Set(ids||[]))});}
    for(const {p,ids,length} of bassRoutes)if(!p.continuation){const salience=clamp((Number(p.confidence)||0)*(Number(p.strength)||0));targets.push({role:'bass',time:p.start,end:length>0?p.start+length:p.end,kind:'note',confidence:p.confidence,strength:p.strength,salience,candidateOutputIds:Array.from(new Set(ids||[]))});}
    for(const cue of userCues){const salience=clamp(Number(cue.strength)||0);targets.push({role:cue.role,time:cue.start,end:cue.end,kind:cue.action,cueId:cue.id,confidence:1,strength:cue.strength,salience,candidateOutputIds:Array.from(new Set(cue.ids||[]))});for(const id of cue.ids)reserve(id,cue.start,cue.end);}
    // Select structural arrivals before semantic planning, so instrumental
    // passages have real hierarchy anchors too. These are planning links only:
    // the public vocal/bass target ledger keeps its source-specific contract.
    const impactPool=(m.impacts||[]).filter(x=>x.strength>=.58).map(x=>({...x,semanticRole:'mix'}));
    for(let i=1;i<m.sections.length;i++){
      const sec=m.sections[i],previous=m.sections[i-1];
      if(sec.energy>previous.energy+.13)impactPool.push({time:sec.start,strength:clamp(sec.energy-previous.energy+.48),kind:'section entrance',semanticRole:'structure'});
    }
    const chosen=[];
    for(const impact of impactPool.sort((a,b)=>b.strength-a.strength||a.time-b.time)){
      if(!ctx.active(impact.time)||chosen.some(x=>Math.abs(x.time-impact.time)<3.2))continue;
      chosen.push(impact);if(chosen.length>=Math.max(1,Math.ceil(m.duration/7)))break;
    }
    const strategyTargets=targets.concat(chosen.map(impact=>({role:impact.semanticRole,time:impact.time})),
      m.beats.filter(ctx.active).map(time=>({role:'rhythm',time})),
      m.onsets.filter(onset=>ctx.active(onset.time)).map(onset=>({role:'mix',time:onset.time})));
    const semanticState=semanticStrategy&&typeof semanticStrategy.prepareTargets==='function'?semanticStrategy.prepareTargets(strategyTargets):null;
    // Motif evolution must not change a scene merely because semantic mode was
    // requested. This bounded probe proves that the current strategy has at
    // least one real target link without allocating, painting, or scheduling
    // a sequence. Normal composition never takes this branch.
    if(options?.semanticProbe===true){
      const probeDecision=semanticState&&typeof semanticStrategy.filterCandidates==='function'?semanticStrategy.filterCandidates([],semanticState):null;
      return {context:ctx,targets,events:[],diagnostics:{
        ...(probeDecision&&probeDecision.diagnostics?{semanticStrategy:probeDecision.diagnostics}:{})
      }};
    }
    for(const cue of detailedVoice)for(const id of cue.ids)reserve(id,cue.time,cue.time+cue.length);
    // Merge the detailed reservations after constructing motifs as well. They
    // cover accepted musical gestures, never the full surrounding vocal region.
    for(const [id,spans]of reservations){const merged=[];for(const span of spans.sort((a,b)=>a.start-b.start)){const last=merged[merged.length-1];if(last&&span.start<=last.end)last.end=Math.max(last.end,span.end);else merged.push({...span});}reservations.set(id,merged);}
    function snap(t,band,radius=.035){
      let best=t,score=.12;const start=lower(m.onsets,t-radius,'time');
      for(let i=start;i<m.onsets.length&&m.onsets[i].time<=t+radius;i++){
        const o=m.onsets[i];if(o.band!==band||o.strength<.35||!ctx.samePassage(t,o.time))continue;
        const value=o.strength*(1-Math.abs(t-o.time)/radius*.55);if(value>score){best=o.time;score=value;}
      }return best;
    }
    function add(ids,t,duration,priority,kind,strength=1,fade=0,absolute=false,details={}){
      const musicTime=absolute?t-shift:t;if(!ctx.active(musicTime))return;
      const section=ctx.sectionAt(musicTime),requestedStart=absolute?t:t+shift,requestedEnd=requestedStart+duration;
      const start=details.preserveSpan?Math.max(0,requestedStart):requestedStart;
      let stop=Math.min(end,requestedEnd,details.preserveSpan?end:section.end+shift);
      if(!details.preserveSpan){
        const rest=ctx.activeEnd(musicTime,stop-shift);
        if(rest<stop-shift)stop=rest+shift;
      }
      if(start<0||stop-start<step)return;
      const boundaryClip=details.preserveSpan&&(requestedStart<0||requestedEnd>end)?{start:requestedStart<0,end:requestedEnd>end,requestedStart,requestedEnd,realizedStart:start,realizedEnd:stop}:null;
      // This is a redistribution, not an extra layer over every beat.
      // Preserve manual gestures, source roles and whole-car arrivals.
      if(!details.role&&!details.mainAccent&&!absolute&&priority<55&&leadBeams(musicTime)){
        const near=nearAccent(musicTime,.095);
        ids=ids.filter(id=>!onPrimary(id)&&(!near||!FRONT.includes(id)));
      }
      // Closure arrivals and broad energy crests sometimes lag the sharp
      // attack by 50–150 ms. Keep the arrival on the other fixtures and
      // reserve the main pair for the measured attack, whenever possible.
      if((kind==='movement arrival'||kind==='musical impact'&&strength<=.78)&&leadBeams(musicTime)
        &&nearAccent(musicTime,.18)&&!nearAccent(musicTime,.02)&&ids.some(id=>!onPrimary(id)&&enabled(id))){
        ids=ids.filter(id=>!onPrimary(id));
      }
      const requested=new Set(ids.filter(enabled)),suppressed=new Set(),pairs=new Map(),gestureId=gestureSerial++;
      // A requested bilateral gesture is a single spatial decision. Reserve
      // and allocate both lamps together, while deliberate one-sided motifs
      // and a user's disabled fixture remain valid independent choices.
      for(const id of requested){
        const other=mirror(id);if(!other||!requested.has(other)||pairs.has(id))continue;
        const key=gestureId+':'+[id,other].sort()[0];pairs.set(id,key);pairs.set(other,key);symmetry.requestedPairs++;
        if(!details.role&&(reserved(id,start,stop)||reserved(other,start,stop))){suppressed.add(id);suppressed.add(other);symmetry.reservationSuppressedPairs++;}
      }
      for(const id of requested){
        const o=byId.get(id);if(suppressed.has(id)||!details.role&&reserved(id,start,stop))continue;
        const supports=o.mode==='ramp'||s.outerBeamRamping&&o.optionalMode==='ramp';
        // Export clipping must not pull a source's release earlier. If its
        // release already began before the first frame, use a legal hold/off
        // for the surviving tail: a ramp-down command cannot initialize a
        // partially lit fixture at time zero.
        const releaseStart=(details.preserveSpan?requestedEnd:stop)-(details.release||0),release=supports&&details.release&&releaseStart>=start+step-1e-8?details.release:0;
        const semanticRole=details.semanticRole||(details.role?details.role:kind==='detected bass attack'||kind==='detected mid attack'||kind==='detected high attack'||kind==='offbeat detail'?'mix':'rhythm');
        let candidate={...details,semanticRole,id,start,end:stop,sectionIndex:section.index,priority,kind,strength,fade:supports?fade:0,release,releaseStart,serial:serial++,target:requestedStart+(supports?fade:0),...(boundaryClip?{boundaryClip:{...boundaryClip},releaseOmittedForBoundary:!!(supports&&details.release&&!release)}:{}),...(pairs.has(id)?{bilateralGroup:pairs.get(id)}:{})};
        if(vocalStrategy&&typeof vocalStrategy.classifyCandidate==='function'){
          candidate=vocalStrategy.classifyCandidate(Object.assign({},candidate,{musicTime}))||candidate;
        }
        if(semanticState&&semanticState.links&&semanticState.links.length&&typeof semanticStrategy.classifyCandidate==='function'){
          candidate=semanticStrategy.classifyCandidate(Object.assign({},candidate,{musicTime}),semanticState)||candidate;
        }
        candidates.push(candidate);
      }
    }
    const flash=(ids,t,width,priority,kind,strength=1,absolute=false,details={})=>add(ids,t,Math.max(.10,width),priority,kind,strength,0,absolute,details);
    function breathe(ids,t,period,priority=12){
      const length=period>=4.2?2:period>=2.2?1:.5;
      add(ids,t,length*2+.12,priority,'phrase fade',.6,length);
    }
    if(!m.silent){
      for(const cue of userCues){const length=cue.action==='accent'?Math.min(cue.end-cue.start,.14+cue.strength*.18):cue.end-cue.start;
        add(cue.ids,cue.start,length,100,'user '+cue.role+' '+cue.action,cue.strength,0,false,{role:cue.role,cueId:cue.id,manual:true,preserveSpan:true,sourceStart:cue.start,sourceEnd:cue.end,sourceEventTime:cue.start,sourceConfidence:1,release:cue.action==='hold'&&length>=.75?.5:0,midi:cue.midi});
      }
      for(const cue of detailedVoice){
        // Arrangement boundaries do not retrigger measured notes or syllables.
        // Their original attack and release own this entire source span.
        add(cue.ids,cue.time,cue.length,69+cue.confidence*3,'vocal '+cue.kind,cue.strength,0,false,{role:'vocals',preserveSpan:true,release:cue.length>=.75?cue.release:0,sourceStart:cue.p.start,sourceEnd:cue.p.end,sourceConfidence:cue.confidence,sourceEventTime:cue.time,articulation:cue.kind==='articulation',vocalNote:cue.kind==='note',sourceSeparated:true,evidenceMode:cue.uncertainSource?'separation-led':'classifier-supported',midi:cue.note?.midi,manual:cue.p.manual===true,vocalDirection:cue.vocalDirection?.direction});
      }
      for(const {p,ids,length}of voiceRoutes){
        // A singing estimate controls phrase-scale holds. Its entrance is not
        // snapped to a drum transient. Supported 500 ms release ramps finish at
        // the estimated phrase ending; short phrases receive an honest on/off.
        const finish=p.start+length,selected=[];
        if(vocalFocus>=.55)for(const accent of (m.vocals.accents||[]).filter(a=>a.time>=p.start+1.1&&a.time<=finish-.75&&a.confidence>=.55&&a.strength>=.76-vocalFocus*.14).sort((a,b)=>b.strength-a.strength||a.time-b.time)){
          if(selected.every(a=>Math.abs(a.time-accent.time)>=1.3))selected.push(accent);
        }
        // Sparse contours are supporting mixture estimates inside classified
        // singing, not isolated voice attacks. Legal releases provide contrast
        // before those points; there is no invented word or syllable timeline.
        const points=[{time:p.start},...selected.sort((a,b)=>a.time-b.time)];
        for(let i=0;i<points.length;i++){
          const start=points[i].time,next=points[i+1]?.time;
          const stop=next===undefined?finish:Math.min(next-.08,recoveryDeadline(next));
          const release=vocalFocus>=.55&&stop-start>=.75?.5:0,accent=i>0&&start===points[i].time;
          add(ids,start,stop-start,64+vocalFocus*5,accent?'estimated vocal-region accent':'estimated vocal '+(release?'sustain':'entrance'),p.strength,0,false,{role:'vocals',preserveSpan:true,release,sourceStart:p.start,sourceEnd:p.end,sourceConfidence:p.confidence,sourceEventTime:points[i].time,estimatedAccent:accent});
        }
      }
      for(const {p,ids,length}of bassRoutes){
        if(length>0)add(ids,p.start,length,62+bassFocus*5+p.strength*2,'pitched bass note',p.strength,0,false,{role:'bass',preserveSpan:true,sourceStart:p.originalStart??p.start,sourceEnd:p.end,sourceEventTime:p.start,sourceConfidence:p.confidence,midi:p.midi,frequency:p.frequency});
      }
      // Reserve the dominant pair for the transient itself. The bright
      // inner pair reinforces downbeats and full-band drops. Between those
      // arrivals, side-to-side detail can move on the smaller optics.
      for(const a of accents){
        const ids=['left-'+primary,'right-'+primary];
        if(primary==='outer'&&(a.down||a.broad&&a.low))ids.push('left-inner','right-inner');
        flash(ids,a.time,a.width,57+a.score,'main beam accent',clamp(a.score),false,
          {mainAccent:true,sourceEventTime:a.time,semanticRole:a.beat==null?'mix':'rhythm',
           ...(a.beat==null?{}:{rhythmAnchorTime:a.beat})});
      }
      // Motifs repeat over phrases. Meter, phase and beat spacing come from the
      // analysis, rather than a hard-coded four-beat clock or average BPM.
      for(let i=0;i<m.beats.length;i++){
        const beat=m.beats[i];if(!ctx.active(beat))continue;
        const {slot,bar}=ctx.beatInfo(i),period=ctx.periodAt(i),energy=ctx.energyAt(beat),scene=sceneAt(beat),power=scene.intensity;
        const section=ctx.sectionAt(beat),phrase=Math.max(0,ctx.phraseAt(beat)-ctx.phraseAt(section.start)),baseBeat=Math.min(m.beats.length-1,lower(m.beats,section.start)),localBar=Math.max(0,bar-ctx.beatInfo(baseBeat).bar);
        const variant=(scene.variant+Math.floor(phrase/2))%6,quiet=energy<.29||(scene.style==='cinematic'&&energy<.59);
        // The same beat used to split across two clocks when its measured
        // headlight hit fell outside the narrower band-specific snap window.
        // Only linked beats share this anchor. Syncopation stays independent.
        const t=measuredBeats.get(beat)??snap(beat,slot===0?'bass':'mid',Math.min(.035,period*.06));
        const beatAnchor={semanticRole:'rhythm',rhythmAnchorTime:beat};
        const stereo=!scene.locked&&corroboration(m,ctx,t,.024,[0,1,2,3,4]);
        const width=clamp(period*(.19+.17*power+.014*variant),.10,quiet?.30:.34);
        const side=stereo&&Math.abs(stereo.pan)>=.38?stereo.pan<0:(slot+localBar+variant)%2===0;
        if(quiet){
          if(slot===0){
            breathe(variant%3===0?['left-signature','right-signature']:side?['left-signature','right-inner']:['right-signature','left-inner'],t,period*ctx.meter,14);
            if(localBar%2===1)breathe(side?['left-inner','left-combined']:['right-inner','right-combined'],t,period*ctx.meter,11);
            if(energy>.12)flash(variant%2?['left-tail','right-tail','license-plate']:side?['left-tail','license-plate']:['right-tail','license-plate'],t,.18+.018*variant,22,'quiet downbeat',1,false,beatAnchor);
          }
          continue;
        }
        const priority=slot===0?44:30,lead=separatedVoice&&vocalFocus>=.55&&ctx.vocalAt(beat),leadSupport=ids=>lead?ids.filter(id=>!['left-signature','right-signature'].includes(id)&&(lead.confidence<.55||!['left-inner','right-inner'].includes(id))):ids;
        if(scene.style==='cinematic'){
          if(slot===0){flash(leadSupport(WHITE),t,.25+power*.12+variant*.012,45,'bar entrance',1,false,beatAnchor);if(!lead)breathe(variant%2?['left-signature','right-inner']:['right-signature','left-inner'],t,period*ctx.meter,10);}
          else if(slot===ctx.meter-1)flash((variant<3?REAR:side?LEFT:RIGHT).concat(side?AMBER_L:AMBER_R),t,width,30,'bar response',1,false,beatAnchor);
          else if(energy>.8&&localBar%4===3&&slot===1)flash(variant%2?['left-combined','right-tail']:['right-combined','left-tail'],t,width*.8,23,'phrase turnaround',1,false,beatAnchor);
        }else if(scene.style==='pulse'){
          const core=slot===0?WHITE:slot%2?['left-inner','right-inner','brakes']:['left-outer','right-outer','left-tail','right-tail'];
          const ornament=variant===0?[]:variant===1?(side?AMBER_L:AMBER_R):variant===2?(side?['left-combined']:['right-combined']):variant===3?(slot%2?REAR:FRONT):variant===4?(side?LEFT:RIGHT):(side?['left-signature','right-tail']:['right-signature','left-tail']);
          flash(leadSupport(core.concat(ornament)),t,lead?Math.min(width,.18):width,priority,'beat pulse',1,false,beatAnchor);
        }else{
          let route;
          if(variant===0)route=slot%2?REAR:FRONT;
          else if(variant===1)route=side?LEFT.concat(AMBER_L):RIGHT.concat(AMBER_R);
          else if(variant===2)route=side?LEFT.slice(0,3).concat('right-tail'):RIGHT.slice(0,3).concat('left-tail');
          else if(variant===3)route=slot===0?WHITE:slot%2?['left-inner','right-inner','brakes']:['left-outer','right-outer','left-tail','right-tail'];
          else if(variant===4)route=[LEFT.slice(0,3),RIGHT.slice(0,3),['right-tail','right-rear-turn'],['left-tail','left-rear-turn']][slot%4];
          else route=slot===0?WHITE:slot%2?LEFT.concat(AMBER_R):RIGHT.concat(AMBER_L);
          if(power>=.42||slot===0||slot===ctx.meter-1)flash(leadSupport(route),t,lead?Math.min(width,.18):width,priority,'phrase motif',1,false,beatAnchor);
        }
        if(slot===0){
          flash(['park-markers','license-plate'],t,Math.max(.16,width),32,'bar marker',1,false,beatAnchor);
          if(localBar%2===0&&!lead)breathe(['left-signature','right-signature'],t,period*ctx.meter,9);
          if(s.outerBeamRamping&&localBar%2===1&&t>=.5)add([localBar%4===1?'left-outer':'right-outer'],t-.5,1.12,48,'outer beam phrase fade',.7,.5);
        }
        // Subdivision accents require confidence and an actual high-band attack.
        // Explicit eighth-note selection allows a grid pulse even without one.
        if(i+1<m.beats.length&&energy>.45&&power>.45&&(s.beatDivision==='eighth'||s.beatDivision==='auto'&&m.beatConfidence>.58&&energy>.65)){
          const ratio=m.groove?.feel==='swing'&&m.groove.confidence>=.45?m.groove.subdivisionRatio:.5,half=beat+period*ratio,near=lower(m.onsets,half-.07,'time');let attack=null;
          for(let j=near;j<m.onsets.length&&m.onsets[j].time<=half+.07;j++){const o=m.onsets[j];if(o.band==='high'&&o.strength>.45&&(!attack||o.strength>attack.strength))attack=o;}
          if(attack||s.beatDivision==='eighth')flash(side?AMBER_R:AMBER_L,attack?.time??half,Math.min(.16,period*.22),18,'offbeat detail',attack?.strength||.4);
        }
      }
      // Actual attacks remain useful with a weak or unusual beat grid. Keep
      // each frequency band's role and prevent dense spectral peaks becoming noise.
      const onsetPool=[];
      for(const o of m.onsets){
        if(!ctx.active(o.time)||ctx.energyAt(o.time)<.15)continue;
        const scene=sceneAt(o.time),threshold=(scene.style==='cinematic'?.79:.91)-s.sensitivity*.35;
        const spacing=scene.style==='cinematic'?.5:.22;
        if(o.strength<threshold)continue;
        const bi=lower(m.beats,o.time),near=Math.min(Math.abs((m.beats[bi]??Infinity)-o.time),Math.abs((m.beats[bi-1]??-Infinity)-o.time));
        if(near<.065&&m.beatConfidence>=.4)continue;
        onsetPool.push({o,scene,spacing});
      }
      // Select local maxima before scheduling. Chronological thinning let a
      // weaker precursor erase a stronger measured attack a few ms later.
      const onsetBins={bass:new Map(),mid:new Map(),high:new Map()},selectedOnsets=[];
      for(const item of onsetPool.sort((a,b)=>b.o.strength-a.o.strength||a.o.time-b.o.time)){
        const {o,spacing}=item,bins=onsetBins[o.band],bin=Math.floor(o.time/.5);let collision=false;
        for(let i=bin-1;i<=bin+1&&!collision;i++)collision=(bins.get(i)||[]).some(other=>Math.abs(o.time-other.o.time)<Math.max(spacing,other.spacing)-1e-8);
        if(collision)continue;
        const bucket=bins.get(bin)||[];bucket.push(item);bins.set(bin,bucket);selectedOnsets.push(item);
      }
      for(const {o,scene}of selectedOnsets.sort((a,b)=>a.o.time-b.o.time)){
        const stereo=!scene.locked&&o.band==='high'&&corroboration(m,ctx,o.time,.024,[0,1,4]);
        const left=stereo&&Math.abs(stereo.pan)>=.38?stereo.pan<0:
          hash(Math.floor((o.time-ctx.sectionAt(o.time).start)*2),scene.seed)%2===0;
        const mid=frontContrast&&!scene.locked&&leadBeams(o.time)?rearFirst:midRoute;
        const route=o.band==='bass'?['left-outer','right-outer','brakes']:o.band==='mid'?mid:(left?AMBER_L:AMBER_R);
        flash(route,o.time,.1+scene.intensity*.05,24+o.strength*10,'detected '+o.band+' attack',o.strength);
      }
      // Reserve whole-car accents for selected structural moments. Rank first,
      // then suppress neighboring candidates, rather than accepting first-in-time.
      for(let impactIndex=0;impactIndex<chosen.length;impactIndex++){
        const impact=chosen[impactIndex],t=impact.time,scene=sceneAt(t),full=impact.strength>.78&&scene.intensity>.5;
        flash(full?WHITE.concat(AMBER_L,AMBER_R,['park-markers']):FRONT.concat(['brakes','left-tail','right-tail']),t,full?.25:.2,80+impact.strength,'musical impact',impact.strength,false,{collisionEventId:'impact-'+Math.round(t*1000)+'-'+impactIndex,semanticRole:impact.semanticRole,sourceEventTime:t});
        // Start a legal fade before the arrival. Its full brightness lands on
        // the accent, instead of beginning a slow ramp after the music hits.
        const rise=impact.strength>.85?1:.5;
        if(t>=rise&&ctx.active(t-rise))add(['left-signature','right-signature'],t-rise,rise*2+.12,60,'impact anticipation',impact.strength,rise,false,{semanticRole:impact.semanticRole,sourceEventTime:t});
      }
      for(let movementIndex=0;movementIndex<(movement.accents||[]).length;movementIndex++){
        const a=movement.accents[movementIndex],cs=a.channels||[];
        const ids=cs.includes(41)?WHITE:cs.includes(46)?AMBER_L.concat(AMBER_R):cs.length?Array.from(new Set(cs.flatMap(ch=>ch===37?LEFT.slice(0,3):ch===39?RIGHT.slice(0,3):ch===38?['left-tail','left-rear-turn']:ch===40?['right-tail','right-rear-turn']:ch===35?AMBER_L:ch===36?AMBER_R:outputs.filter(o=>o.channels.includes(ch)).map(o=>o.id)))):WHITE;
        flash(ids,a.time,.22,72,'movement arrival',a.strength||.75,true,{collisionEventId:'movement-'+Math.round(a.time*1000)+'-'+cs.join('-')+'-'+movementIndex});
      }
    }
    // Greedy salience scheduling on physical output groups: no OR-alias fights,
    // no late pulse shifts, and no low-priority cue overwrites a strong attack.
    // Resolve all normal candidates first. A later rescue may only occupy an
    // otherwise idle, semantically related output; it never moves or replaces
    // an accepted command.
    const semanticDecision=semanticState&&typeof semanticStrategy.filterCandidates==='function'?semanticStrategy.filterCandidates(candidates,semanticState):null;
    const scheduledCandidates=semanticDecision&&Array.isArray(semanticDecision.candidates)?semanticDecision.candidates:candidates;
    timing?.end(token,{scope});scope='light-allocation-and-collision-rescue';token=timing?.begin('performance.collision_resolution');
    // Source-led gestures and actual structural arrivals outrank the measured
    // beat backbone; decorations (including anticipatory fades) use what is left.
    // A mix onset must not erase a selected beat merely through a salience boost.
    // Keep the disabled/unlinked strategy's historical ordering byte-for-byte.
    function allocationBand(cue){
      if(!semanticDecision?.diagnostics?.active)return 0;
      if(cue.manual||cue.role==='vocals'||cue.role==='bass'||cue.kind==='musical impact'||cue.kind==='movement arrival')return 3;
      if(cue.mainAccent)return 2;
      return cue.semanticRhythmAttack?1:0;
    }
    scheduledCandidates.sort((a,b)=>allocationBand(b)-allocationBand(a)||b.priority-a.priority||b.strength-a.strength||a.start-b.start||a.serial-b.serial);
    const collisionGroups=new Map(),groupBySerial=new Map();
    const normalizeKind=value=>String(value||'event').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')||'event';
    const highSalience=cue=>{
      if(cue.kind==='musical impact'&&cue.priority>=80&&cue.strength>=.78)return {tier:cue.strength>=.88?'climax':'structural',salience:clamp(.55+cue.strength*.45)};
      if(cue.kind==='movement arrival'&&cue.priority>=72&&cue.strength>=.85)return {tier:cue.strength>=.93?'climax':'structural',salience:clamp(.45+cue.strength*.55)};
      return null;
    };
    const groupIdFor=cue=>{
      const sourceTime=Number.isFinite(cue.sourceEventTime)?cue.sourceEventTime:Number.isFinite(cue.sourceStart)?cue.sourceStart:cue.start;
      const sourceId=cue.collisionEventId?normalizeKind(cue.collisionEventId):String(Math.round(sourceTime*1000));
      const role=cue.role||(cue.kind==='musical impact'?'structure':'arrangement');
      return role+'-'+normalizeKind(cue.kind)+'-'+sourceId+'-'+cue.sectionIndex;
    };
    for(const cue of scheduledCandidates){
      const salience=highSalience(cue);if(!salience)continue;
      const groupId=groupIdFor(cue);let group=collisionGroups.get(groupId);
      if(!group){group={groupId,eventType:cue.kind,time:cue.start,tier:salience.tier,salience:salience.salience,preferred:cue,candidates:[],collided:0,accepted:0};collisionGroups.set(groupId,group);}
      group.candidates.push(cue);if(cue.serial<group.preferred.serial)group.preferred=cue;groupBySerial.set(cue.serial,group);
    }
    function placement(cue){
      const a=Math.max(0,Math.round(cue.start/step)),b=Math.min(show.frameCount-1,Math.round(cue.end/step));
      if(b<=a)return {ok:false,reason:'duration'};
      if(cue.fade&&b-a<2*Math.ceil((cue.fade+.05)/step-1e-9))return {ok:false,reason:'ramp-duration'};
      const lane=lanes.get(cue.id);if(!lane)return {ok:false,reason:'unavailable'};
      const index=lower(lane,a,'a');
      // A section boundary changes the arrangement, not the lamp's recovery
      // time. Independent attacks need the same dark gap on either side of it.
      if(index>0&&lane[index-1].b+recoveryFrames>a||index<lane.length&&b+recoveryFrames>lane[index].a)return {ok:false,reason:'collision'};
      return {ok:true,a,b,lane,index};
    }
    function accept(cue,slot){
      const item={...cue,a:slot.a,b:slot.b,actualStart:slot.a*step,actualEnd:slot.b*step,...(cue.boundaryClip?{boundaryClip:{...cue.boundaryClip,realizedStart:slot.a*step,realizedEnd:slot.b*step}}:{})};
      slot.lane.splice(slot.index,0,item);accepted.push(item);
      const group=groupBySerial.get(cue.serial);if(group)group.accepted++;
      return item;
    }
    // An automatic pair can sometimes keep its exact attack by releasing
    // both sides a frame or two earlier. Never move an accepted command or
    // fill in a missing side. Check the hold and dark gap on the export clock.
    function trimMainPair(pair){
      if(pair.length!==2||mirror(pair[0].id)!==pair[1].id||!pair.every(c=>c.mainAccent&&onPrimary(c.id)&&
        !c.manual&&!c.role&&!c.fade&&!c.release&&c.start===pair[0].start&&c.end===pair[0].end))return;
      const a=Math.round(pair[0].start/step),originalEnd=Math.round(pair[0].end/step);
      let b=originalEnd,minimumMs=100,guard=recoveryFrames;
      for(const {id} of pair){
        const lane=lanes.get(id),index=lower(lane,a,'a'),previous=lane[index-1],next=lane[index];
        const cal=s.vehicleTimingCalibration?.enabled?s.vehicleTimingCalibration.outputs?.[id]:null;
        // Adding a new neighbour must not block a calibrated lamp advance.
        if(s.applyLampTiming&&cal?.activationLatencyMs)return;
        const repeat=Math.ceil((cal?.minimumRepeatIntervalMs||0)/s.stepMs);
        if(previous&&a-previous.a<repeat||next&&next.a-a<repeat)return;
        guard=Math.max(guard,repeat);
        minimumMs=Math.max(minimumMs,cal?.minimumUsefulDurationMs||0);
        if(next)b=Math.min(b,next.a-recoveryFrames);
      }
      if(b>=originalEnd||(b-a)*s.stepMs<minimumMs)return;
      if(s.manualCues?.some(c=>onPrimary(c.outputId)&&Math.round(c.start/step)<b+guard&&Math.round(c.end/step)>a-guard))return;
      for(let f=a;f<b;f++)if(!ctx.active((f+.5)*step-shift))return;
      return pair.map(c=>{const cue={...c,end:b*step,releaseStart:b*step};return {cue,slot:placement(cue)};});
    }
    // Use the actual export clock. Only a confirmed, higher-priority main
    // pair can claim the final 100 ms, and only from a redundant decoration.
    // Never carve a hole in an accepted span, fade, vocal or structural cue.
    function redundantPickup(staged){
      if(!frontContrast||staged.length!==2)return false;
      const {cue,slot:{a,b}}=staged[0];
      if(cue.kind!=='detected mid attack'||cue.id!=='left-inner'||staged[1].cue.id!=='right-inner'||
         show.sections[cue.sectionIndex]?.locked)return false;
      for(const entry of staged){
        const c=entry.cue;
        if(c.manual||c.role||c.fade||c.release||c.semanticTargetAttack||c.semanticRhythmAttack||
           c.semanticTier&&!['micro','secondary','primary'].includes(c.semanticTier))return false;
      }
      let attack;
      for(const side of ['left','right']){
        const rear=lanes.get(side+'-tail'),copy=rear[lower(rear,a,'a')];
        if(copy?.kind!==cue.kind||copy.start!==cue.start||copy.a!==a||copy.b!==b)return false;
        const front=lanes.get(side+'-outer'),hit=front[lower(front,a+1,'a')];
        if(!hit?.mainAccent||hit.sectionIndex!==cue.sectionIndex||hit.priority<=cue.priority||
           (hit.a-b)*s.stepMs>=100||attack!==undefined&&hit.a!==attack)return false;
        attack=hit.a;
      }
      return true;
    }
    const bilateralGroups=new Map();
    for(const cue of scheduledCandidates)if(cue.bilateralGroup){const pair=bilateralGroups.get(cue.bilateralGroup)||[];pair.push(cue);bilateralGroups.set(cue.bilateralGroup,pair);}
    const scheduledPairs=new Set();let rejected=0;
    for(const cue of scheduledCandidates){
      if(cue.bilateralGroup&&scheduledPairs.has(cue.bilateralGroup))continue;
      const pair=cue.bilateralGroup?bilateralGroups.get(cue.bilateralGroup):[cue];
      if(cue.bilateralGroup)scheduledPairs.add(cue.bilateralGroup);
      let staged=pair.map(candidate=>({cue:candidate,slot:placement(candidate)}));
      if(cue.mainAccent&&staged.some(entry=>entry.slot.reason==='collision'))staged=trimMainPair(pair)||staged;
      const incomplete=cue.bilateralGroup&&pair.length!==2,failed=staged.find(entry=>!entry.slot.ok);
      if(incomplete||failed){
        rejected+=pair.length;
        if(cue.bilateralGroup){if(incomplete)symmetry.filteredPairs++;else symmetry.collisionSuppressedPairs++;}
        if(failed?.slot.reason==='collision')for(const entry of staged){const group=groupBySerial.get(entry.cue.serial);if(group)group.collided++;}
        continue;
      }
      if(redundantPickup(staged)){
        symmetry.filteredPairs++;
        symmetry.contrastSuppressedPairs=(symmetry.contrastSuppressedPairs||0)+1;
        continue;
      }
      for(const entry of staged)accept(entry.cue,entry.slot);
      if(cue.bilateralGroup)symmetry.acceptedPairs++;
    }
    // Full event loss is evaluated at the logical-cue level, not by counting
    // rejected per-output candidates. Only structural impacts and strong
    // movement arrivals qualify; phrase/detail material remains intentionally
    // sparse rather than being mechanically forced into every free lamp.
    const collisionResolutions=[],RESOLUTION_LIMIT=128;
    let rescuedCollisions=0,unresolvedHighSalienceCollisions=0;
    const fallbackGroups=group=>group.eventType==='movement arrival'
      ?[['left-repeater','right-repeater'],['left-rear-turn','right-rear-turn']]
      :group.eventType==='musical impact'
        ?[['left-repeater','right-repeater'],['left-rear-turn','right-rear-turn']]
        :[];
    const resolution=(group,outcome,chosenOutput,chosenOutputs,reason)=>({
      groupId:group.groupId,eventType:group.eventType,preferredOutput:group.preferred.id,
      chosenOutput:chosenOutput||null,chosenOutputs:chosenOutputs||[],time:Number(group.time.toFixed(6)),
      salience:Number(group.salience.toFixed(6)),tier:group.tier,outcome,reason
    });
    const orderedGroups=Array.from(collisionGroups.values()).sort((a,b)=>a.time-b.time||a.groupId.localeCompare(b.groupId));
    for(const group of orderedGroups){
      if(group.accepted||group.collided!==group.candidates.length)continue;
      const preferredIds=new Set(group.candidates.map(c=>c.id));let resolved=false,reason='no-safe-secondary-output';
      for(const routeIds of fallbackGroups(group)){
        const unique=Array.from(new Set(routeIds));
        if(unique.some(id=>preferredIds.has(id)||!enabled(id))){reason='secondary-output-unavailable';continue;}
        const staged=[];
        for(const id of unique){
          const cue={...group.preferred,id,serial:serial++,collisionRescue:true,collisionGroupId:group.groupId};
          const slot=placement(cue);if(!slot.ok){reason=slot.reason==='collision'?'secondary-output-collided':'secondary-output-unavailable';staged.length=0;break;}
          staged.push({cue,slot});
        }
        if(!staged.length)continue;
        for(const entry of staged){groupBySerial.set(entry.cue.serial,group);accept(entry.cue,entry.slot);}
        collisionResolutions.push(resolution(group,'rescued',unique[0],unique,'safe-symmetric-secondary-group'));
        rescuedCollisions++;resolved=true;break;
      }
      if(!resolved){collisionResolutions.push(resolution(group,'suppressed',null,[],'all-preferred-outputs-collided:'+reason));unresolvedHighSalienceCollisions++;}
    }
    collisionResolutions.sort((a,b)=>a.time-b.time||a.groupId.localeCompare(b.groupId)||a.outcome.localeCompare(b.outcome));
    const reportedCollisionResolutions=collisionResolutions.slice(0,RESOLUTION_LIMIT);
    // Explicit semantic target allocation is deliberately opt-in. It consumes
    // caller-supplied high-salience semantic targets and configured fallback
    // groups; it never invents a target, moves an accepted cue, or shifts time.
    let semanticTargetAllocation=null;
    const allocation=s.collisionAllocation;
    if(allocation&&allocation.enabled===true){
      const maxTargets=Math.max(1,Math.min(128,Math.floor(Number(allocation.maxAllocations)||128)));
      const rawTargets=Array.isArray(allocation.targets)?allocation.targets:[];
      const allowedTiers=new Set(Array.isArray(allocation.tiers)?allocation.tiers.filter(t=>typeof t==='string'):['structural','climax']);
      const minimumSalience=Number.isFinite(allocation.minimumSalience)?clamp(allocation.minimumSalience):.78;
      const rows=[],summary={requested:rawTargets.length,eligible:0,allocated:0,suppressed:0,skipped:0};
      // Locale-sensitive collation differs across runtimes. Allocation order is
      // part of the serialized show, so use stable code-point ordering here.
      const compareText=(left,right)=>left<right?-1:left>right?1:0;
      const canonicalIds=value=>Array.isArray(value)?Array.from(new Set(value.filter(id=>typeof id==='string'&&id.length>0&&id.length<=128))):[];
      const validOutputGroup=ids=>{
        const channels=new Set();
        for(const id of ids){
          const output=byId.get(id);
          if(!output||output.channels.some(channel=>channels.has(channel)))return false;
          for(const channel of output.channels)channels.add(channel);
        }
        return true;
      };
      const safeRole=value=>typeof value==='string'&&/^[A-Za-z0-9._:-]{1,64}$/.test(value)?value:null;
      const routeGroups=target=>{
        const direct=Array.isArray(target?.fallbackOutputGroups)&&target.fallbackOutputGroups.length?target.fallbackOutputGroups:null;
        const shared=allocation.fallbacks&&typeof allocation.fallbacks==='object'?(allocation.fallbacks[target?.tier]||allocation.fallbacks.default):null;
        return direct || (Array.isArray(shared)?shared:[]);
      };
      const ordered=rawTargets.slice(0,maxTargets).map((target,index)=>({target,index})).sort((left,right)=>{
        const lt=Number.isFinite(left.target?.time)?left.target.time:Infinity,rt=Number.isFinite(right.target?.time)?right.target.time:Infinity;
        const li=typeof left.target?.semanticEventId==='string'?left.target.semanticEventId:'',ri=typeof right.target?.semanticEventId==='string'?right.target.semanticEventId:'';
        return lt-rt||compareText(li,ri)||left.index-right.index;
      });
      const rowFor=(target,index,outcome,reason,chosenOutputs=[])=>{
        const semanticEventId=typeof target?.semanticEventId==='string'&&/^[A-Za-z0-9._:-]{1,128}$/.test(target.semanticEventId)?target.semanticEventId:null;
        const time=Number.isFinite(target?.time)?Number(target.time.toFixed(6)):null,endTime=Number.isFinite(target?.end)?Number(target.end.toFixed(6)):null;
        const tier=typeof target?.tier==='string'?target.tier:null,salience=Number.isFinite(target?.salience)?Number(clamp(target.salience).toFixed(6)):null;
        return {targetId:semanticEventId?'semantic-'+semanticEventId+'-'+index:'semantic-invalid-'+index,semanticEventId,time,end:endTime,tier,salience,
          preferredOutputIds:canonicalIds(target?.candidateOutputIds||target?.preferredOutputIds),chosenOutput:chosenOutputs[0]||null,chosenOutputs,outcome,reason};
      };
      for(const {target,index} of ordered){
        const semanticEventId=typeof target?.semanticEventId==='string'&&/^[A-Za-z0-9._:-]{1,128}$/.test(target.semanticEventId)?target.semanticEventId:null;
        const time=Number(target?.time),requestedEnd=Number(target?.end),tier=typeof target?.tier==='string'?target.tier:null,salience=Number.isFinite(target?.salience)?clamp(target.salience):NaN;
        if(!semanticEventId||!Number.isFinite(time)||!Number.isFinite(requestedEnd)||!Number.isFinite(salience)||time<0||requestedEnd<=time||time>=m.duration){rows.push(rowFor(target,index,'skipped','invalid-semantic-target'));summary.skipped++;continue;}
        if(!allowedTiers.has(tier)||salience<minimumSalience){rows.push(rowFor(target,index,'skipped','below-high-salience-threshold'));summary.skipped++;continue;}
        const targetEnd=Math.min(m.duration,requestedEnd),start=time+shift,stop=Math.min(end,targetEnd+shift);
        if(!ctx.active(time)||start<0||stop-start<step){rows.push(rowFor(target,index,'skipped','inactive-or-unusable-target-span'));summary.skipped++;continue;}
        summary.eligible++;
        const preferredIds=new Set(canonicalIds(target.candidateOutputIds||target.preferredOutputIds)),section=ctx.sectionAt(time);
        if(!preferredIds.size){rows.push(rowFor(target,index,'skipped','missing-preferred-output'));summary.skipped++;continue;}
        if(!validOutputGroup(Array.from(preferredIds))){rows.push(rowFor(target,index,'skipped','invalid-preferred-output'));summary.skipped++;continue;}
        const preferredProbe={start,end:stop,sectionIndex:section.index};
        const blockedPreferred=Array.from(preferredIds).filter(id=>!placement({...preferredProbe,id}).ok);
        if(blockedPreferred.length!==preferredIds.size){rows.push(rowFor(target,index,'skipped','preferred-output-still-available'));summary.skipped++;continue;}
        let allocated=false,reason='no-configured-fallback';
        for(const rawGroup of routeGroups(target)){
          const sourceIds=Array.isArray(rawGroup)?rawGroup:[rawGroup],ids=Array.from(new Set(sourceIds.filter(id=>typeof id==='string')));
          if(!ids.length||ids.length!==sourceIds.length){reason='malformed-configured-fallback';continue;}
          if(!validOutputGroup(ids)){reason='malformed-configured-fallback';continue;}
          if(ids.some(id=>preferredIds.has(id)||!enabled(id))){reason='configured-fallback-unavailable';continue;}
          const staged=[];
          for(let routeIndex=0;routeIndex<ids.length;routeIndex++){
            const cue={id:ids[routeIndex],start,end:stop,sectionIndex:section.index,priority:96,kind:'semantic fallback allocation',strength:salience,fade:0,release:0,serial:serial+routeIndex,target:start,
              semanticTargetId:'semantic-'+semanticEventId+'-'+index,semanticEventId,semanticTier:tier,semanticSalience:salience,semanticRole:safeRole(target.role),semanticFallbackAllocation:true,
              sourceEventTime:time,sourceStart:time,sourceEnd:targetEnd,sourceConfidence:salience};
            const slot=placement(cue);
            if(!slot.ok){reason=slot.reason==='collision'?'configured-fallback-collided':'configured-fallback-unavailable';staged.length=0;break;}
            staged.push({cue,slot});
          }
          if(!staged.length)continue;
          for(const entry of staged)accept(entry.cue,entry.slot);
          serial+=staged.length;rows.push(rowFor(target,index,'allocated','configured-fallback-after-preferred-loss',ids));summary.allocated++;allocated=true;break;
        }
        if(!allocated){rows.push(rowFor(target,index,'suppressed',reason));summary.suppressed++;}
      }
      semanticTargetAllocation={enabled:true,maxAllocations:maxTargets,minimumSalience,tiers:Array.from(allowedTiers).sort(),...summary,rows,omittedTargets:Math.max(0,rawTargets.length-maxTargets)};
    }
    let instruments;
    if(s.instrumentDetail===true){
      const edits=new Map();
      for(const cue of s.manualCues||[]){
        const list=edits.get(cue.outputId)||[];
        list.push({start:cue.start,end:cue.end});edits.set(cue.outputId,list);
      }
      for(const rows of edits.values()){
        rows.sort((a,b)=>a.start-b.start);
        // A short nested edit must not hide an earlier, longer reservation.
        for(let i=1;i<rows.length;i++)rows[i].end=Math.max(rows[i].end,rows[i-1].end);
      }
      instruments=allocateInstruments(m,s,ctx,sceneAt,semanticState?.anchors||[],(ids,hit,width)=>{
        const t=hit.time,start=t+shift,section=ctx.sectionAt(t),stop=Math.min(start+width,end,section.end+shift);
        if(start<0||stop-start<.10-1e-8)return false;
        const group=[];
        for(const id of ids){
          if(!enabled(id)||reserved(id,start,stop))return false;
          const cue={id,start,end:stop,sectionIndex:section.index,kind:'instrument '+hit.kind,instrument:hit.kind,
            semanticRole:hit.kind==='lead'?'melody':'percussion',estimated:true,priority:12,
            strength:hit.strength,fade:0,release:0,serial:serial+group.length,target:start,
            sourceEventTime:t,sourceConfidence:hit.confidence,...(hit.kind==='lead'?{midi:hit.midi,frequency:hit.frequency}:{})};
          const slot=placement(cue);
          if(!slot.ok||!ctx.active((slot.a+.5)*step-shift))return false;
          const {a,b,lane,index}=slot,cal=s.vehicleTimingCalibration?.enabled?s.vehicleTimingCalibration.outputs?.[id]:null;
          const repeat=(cal?.minimumRepeatIntervalMs||0)/1000;
          if((b-a)*s.stepMs<(cal?.minimumUsefulDurationMs||0)||
             (index&&(a-lane[index-1].a)*step<repeat)||
             (index<lane.length&&(lane[index].a-a)*step<repeat))return false;
          const spans=edits.get(id);
          if(spans){
            const gap=Math.max(repeat,(recoveryFrames+1)*step);
            const i=lower(spans,b*step+gap,'start')-1;
            if(i>=0&&spans[i].end>a*step-gap)return false;
          }
          for(let f=a;f<b;f++)if(!ctx.active((f+.5)*step-shift))return false;
          group.push({cue,slot});
        }
        for(const {cue,slot} of group)accept(cue,slot);
        serial+=group.length;
        return true;
      });
    }
    // A source can shape a burst the arranger already earned. Work on the
    // whole attack frame after allocation, so reducing a busy gesture cannot
    // make room for previously rejected flashes. Never split a pair or move
    // a beat, a main beam, a role target or a structural arrival.
    let sourceAccents;
    if(sourceHits?.length&&!m.silent){
      const roles=['mix','drums',null,null,null,'bass','vocals','other'];
      sourceAccents={provider:m.nativeProvider,groups:0,retimed:0,removedCues:0,
        roles:{mix:0,drums:0,bass:0,vocals:0,other:0}};
      const edits=new Set((s.manualCues||[]).map(c=>c.outputId));
      const guides=(s.musicCues||[]).concat(s.vocalRegions||[]);
      // A detector version is part of a saved arrangement. Preserve earlier
      // arrangements and the unseparated stereo clock exactly.
      const expressive=m.nativeProvider===TREBLE||m.nativeProvider===MELODY;
      const following=new Map(),preceding=new Map(),lastHit=[];
      if(expressive){
        Object.assign(sourceAccents,{connected:0,drumReplies:0,shapedHolds:0});
        // Link nearby attacks only within the same uninterrupted line.
        // Tempo limits the distance, never the onset time.
        for(const hit of sourceHits){
          if(!hit.lane||hit.strength<.48||!ctx.active(hit.time))continue;
          const previous=lastHit[hit.lane];
          lastHit[hit.lane]=hit;
          if(!previous)continue;
          const gap=hit.time-previous.time;
          const period=ctx.periodAt(Math.max(0,lower(m.beats,previous.time)-1));
          if(gap<.075||gap>Math.min(.72,1.45*period)||!ctx.samePassage(previous.time,hit.time)||
             ctx.phraseAt(previous.time)!==ctx.phraseAt(hit.time)||
             guides.some(g=>g.start<hit.time&&g.end>previous.time))continue;
          following.set(previous,gap);
          preceding.set(hit,gap);
        }
      }
      const details=new Set(['detected high attack','detected bass attack','detected mid attack','offbeat detail']);
      const eligible=c=>details.has(c.kind)&&!edits.has(c.id)&&!c.role&&!c.manual&&!c.fade&&!c.release&&
        !c.semanticTargetAttack&&!c.semanticRhythmAttack&&(!c.semanticTier||['micro','secondary','primary'].includes(c.semanticTier));
      const ordered=accepted.slice().sort((a,b)=>a.a-b.a||a.serial-b.serial);
      const retired=new Set(),credits=new Map();
      // Count the proposed attack and the four neighbours that could
      // surround it in any rolling second.
      function dense({lane,index,a}){
        for(let k=Math.max(0,index-4);k<=index&&k+3<lane.length;k++){
          const lo=k===index?a:lane[k].a,hi=k+4===index?a:lane[k+3].a;
          if((hi-lo)*s.stepMs<1000)return true;
        }
        return false;
      }
      let nextTime=-Infinity;
      for(let first=0,last;first<ordered.length;first=last){
        const cue=ordered[first],frame=cue.a,scene=show.sections[cue.sectionIndex],time=cue.start-shift;
        last=first+1;
        while(last<ordered.length&&ordered[last].a===frame)last++;
        const take=s.sectionOverrides?.[scene.index]?.take;
        if(frame===0||scene.locked||scene.intensity<.12||
           take!==undefined&&(!separated||take?.sourceProvider!==m.nativeProvider||
             take.start!==scene.start||take.end!==scene.end)||
           time<nextTime||!ctx.active((frame+.5)*step-shift))continue;
        const group=ordered.slice(first,last);
        if(!group.every(c=>eligible(c)&&c.sectionIndex===cue.sectionIndex))continue;
        const high=group.some(c=>c.kind==='detected high attack'&&c.strength>=.65);
        const mid=group.some(c=>c.kind==='detected mid attack');
        const bass=group.some(c=>c.kind==='detected bass attack');
        // An explicit eighth-note grid pulse is not acoustic evidence.
        if(!high&&!mid&&!bass)continue;
        // A matching spectral peak can survive in the analysis even if that
        // band's original fixture was busy. Require the same export frame.
        const bands={};
        for(let j=lower(m.onsets,time-step,'time');j<m.onsets.length&&m.onsets[j].time<=time+step;j++){
          const o=m.onsets[j];
          if(Math.round((o.time+shift)/step)===frame&&ctx.samePassage(time,o.time))
            bands[o.band]=Math.max(bands[o.band]||0,o.strength);
        }
        let best=null,score=-Infinity;
        for(let j=lower(sourceHits,time-.03,'time');j<sourceHits.length&&sourceHits[j].time<=time+.03;j++){
          const hit=sourceHits[j],lane=hit.lane,delta=Math.abs(hit.time-time);
          if(!ctx.samePassage(time,hit.time))continue;
          if(!lane){
            // A quiet treble cue can refine a confirmed high attack by a
            // single export frame. It cannot propose or redirect a lamp.
            if(!high||mid||bass||hit.strength<.33||delta>.020||
               Math.abs(Math.round((hit.time+shift)/step)-frame)!==1)continue;
          }else{
            if(!separated||group.length<2&&!(lane===5&&cue.id==='brakes'))continue;
            // A strong matching peak can corroborate a quieter side answer,
            // never a primary beam or a claim of instrument identity.
            const sideEvidence=lane===7&&Math.max(bands.high||0,bands.mid||0)>=.85;
            if(hit.strength<(sideEvidence?.45:.48)||
               lane===5&&(!bass&&!(bands.bass>=.75)||!bassFocus||s.bassOffsetMs)||
               lane===6&&(!mid&&!(bands.mid>=.75)||!vocalFocus||s.vocalOffsetMs)||
               lane===7&&!mid&&!high)continue;
          }
          // Close calls favor a supported vocal or bass line over an
          // isolated competing attack. A loud foreground hit still wins.
          const line=(lane===6&&mid||lane===5&&bass)&&(following.has(hit)||preceding.has(hit));
          const rank=(lane?2:0)+hit.strength-.30*delta/.03+(line?.08:0);
          if(rank>score){score=rank;best=hit;}
        }
        if(!best)continue;
        const role=roles[best.lane],t=best.time,start=t+shift,a=Math.round(start/step);
        if(a<=0||t<nextTime)continue;
        // Crisp paired turns, sustained tail weight, longer signature
        // phrasing and a side answer. "Other" need not be a guitar or synth.
        const phase=ctx.phraseAt(t)-(expressive?ctx.phraseAt(scene.start):0);
        const left=Math.abs(best.pan)>=.38?best.pan<0:(phase+scene.variant)%2===0;
        const gap=following.get(best),prior=preceding.get(best);
        const connected=!!(gap||prior);
        const reply=role==='drums'&&high&&!bass&&best.strength<=.65&&
          Math.min(prior||Infinity,gap||Infinity)<=.28;
        const ids=reply?['left-repeater','right-repeater']:role==='drums'?['left-front-turn','right-front-turn']:
          role==='bass'?(group.length===1?['brakes']:['left-tail','right-tail']):role==='vocals'?['left-signature','right-signature']:
          role==='other'?(left?AMBER_L:AMBER_R).slice(1):group.map(c=>c.id);
        const originalHold=role==='vocals'?.22+.10*best.strength:role==='bass'?.16+.05*best.strength:
          role==='drums'?.11:.14;
        // Leave air between syllables. Give the final note of a line a
        // little more weight. Placement still owns the 80 ms recovery.
        const hold=!connected?originalHold:
          role==='vocals'?(gap?clamp(gap-.09,.14,.42):.36):
          role==='bass'?(gap?clamp(gap*.38,.12,.24):.21):originalHold;
        let span=role==='mix'?Math.max(...group.map(c=>c.b-c.a)):Math.round(hold/step);
        // An expressive release is expendable. Before losing the attack
        // shorten the entire pair together to fit the next occupied slot.
        if(connected&&(role==='bass'||role==='vocals')){
          let room=Math.floor((Math.min(scene.end,end,scene.end+shift)+1e-8)/step)-a;
          for(const id of ids){
            const lane=lanes.get(id);
            if(!lane)continue;
            let i=lower(lane,a,'a');
            while(i<lane.length&&group.includes(lane[i]))i++;
            if(i<lane.length)room=Math.min(room,lane[i].a-a-recoveryFrames);
          }
          if(room*s.stepMs<100)continue;
          span=Math.min(room,span);
          const stop=(a+span)*step;
          if(span>Math.round(originalHold/step)&&(ctx.activeEnd(t,stop-shift)<stop-shift||
             ids.some(id=>reserved(id,a*step,stop))||
             guides.some(g=>g.start<stop-shift&&g.end>t)))span=Math.round(originalHold/step);
        }
        const stop=(a+span)*step,until=stop-shift;
        const from=Math.min(frame,a)*step,to=Math.max(stop,...group.map(c=>c.b*step));
        const available=id=>enabled(id)&&!edits.has(id)&&!reserved(id,a*step,stop);
        // Respect both the soundtrack section and the actual output interval
        // after offset. A neighboring locked take owns its frame boundaries.
        if(from<scene.start||to>scene.end||stop>end+1e-8||until>scene.end||
           ctx.activeEnd(t,until)<until||!ctx.active((a+.5)*step-shift)||!ids.every(available))continue;
        if(guides.some(g=>g.start<to-shift&&g.end>from-shift))continue;
        // Release only the original bundle for the usual placement checks.
        // If either destination is unavailable, restore it unchanged.
        for(const c of group){
          const lane=lanes.get(c.id);
          lane.splice(lower(lane,c.a,'a'),1);
        }
        const stage=(id,i)=>{
          const original=group[i],finish=role==='mix'?(a+original.b-original.a)*step:stop;
          const changed={...original,id,start,end:finish,releaseStart:finish,target:start,musicTime:t,
            sourceAccent:role,sourceEventTime:t,sourceStrength:best.strength,originalStart:original.start};
          if(role!=='mix'){
            changed.kind='source '+role+' accent';
            changed.bilateralGroup=role==='other'||ids.length===1?null:'source-'+frame;
          }
          const slot=placement(changed);
          if(expressive&&slot.ok&&dense(slot))return {cue:changed,slot:{ok:false,reason:'density'}};
          return {cue:changed,slot};
        };
        let staged=ids.map(stage);
        // A centered response can change sides when the preferred lamps are
        // busy. Never reverse a measured pan to force a placement.
        if(role==='other'&&Math.abs(best.pan)<.38&&staged.some(x=>x.slot.reason==='collision')){
          const other=ids.map(mirror);
          if(other.every(available))staged=other.map(stage);
        }
        if(staged.some(x=>!x.slot.ok||(x.slot.b-x.slot.a)*s.stepMs<100)){
          for(const c of group){
            const lane=lanes.get(c.id);
            lane.splice(lower(lane,c.a,'a'),0,c);
          }
          continue;
        }
        for(const c of group)retired.add(c);
        if(role!=='mix'){
          const replaced=group.filter(c=>c.bilateralGroup).length/2;
          const added=staged[0].cue.bilateralGroup?1:0;
          symmetry.filteredPairs+=replaced;
          symmetry.requestedPairs+=added;
          symmetry.acceptedPairs+=added-replaced;
        }
        for(const entry of staged)accept(entry.cue,entry.slot);
        sourceAccents.roles[role]++;sourceAccents.groups++;
        if(connected)sourceAccents.connected++;
        if(reply)sourceAccents.drumReplies++;
        if(connected&&Math.round(originalHold/step)!==span)sourceAccents.shapedHolds++;
        sourceAccents.removedCues+=group.length-staged.length;
        if(m.nativeProvider===MELODY){
          const saved=group.reduce((n,c)=>n+byId.get(c.id).channels.length,0)-
            staged.reduce((n,e)=>n+byId.get(e.cue.id).channels.length,0);
          credits.set(scene.index,(credits.get(scene.index)||0)+saved);
        }
        if(frame!==a)sourceAccents.retimed++;
        nextTime=t+(scene.style==='cinematic'?.5:role==='vocals'?.4:.26);
      }
      // Follow a pitched phrase with one lamp at a time. A separated pitch
      // describes the route. A mid-band attack on the original soundtrack
      // supplies the actual clock. Neither alone can create an extra flash.
      if(m.nativeProvider===MELODY&&m.nativeMelody?.length){
        const notes=m.nativeMelody;
        Object.assign(sourceAccents,{pitchCandidates:notes.length,vocalGestures:0,thinnedBursts:0});
        sourceAccents.roles.melody=0;
        const anchors=[],lastByLane=[];
        for(const note of notes){
          const vocal=note.lane===6;
          if(note.strength<(vocal?.57:.35)||vocal&&(!vocalFocus||s.vocalOffsetMs)||!ctx.active(note.time))continue;
          let best=null,score=-Infinity;
          for(let j=lower(m.onsets,note.time-.055,'time');j<m.onsets.length&&m.onsets[j].time<=note.time+.055;j++){
            const onset=m.onsets[j];
            if(onset.band!=='mid'||onset.strength<.35||!ctx.samePassage(note.time,onset.time))continue;
            const value=onset.strength-7*Math.abs(onset.time-note.time);
            if(value>score){score=value;best=onset;}
          }
          if(!best||guides.some(g=>g.start<=Math.max(best.time,note.time)&&g.end>Math.min(best.time,note.time)))continue;
          const t=best.time,scene=sceneAt(t),take=s.sectionOverrides?.[scene.index]?.take;
          if(scene.locked||scene.intensity<.12||take!==undefined&&
             (take?.sourceProvider!==m.nativeProvider||take.start!==scene.start||take.end!==scene.end))continue;
          const item={time:t,note,scene,weight:.55*best.strength+.45*note.strength};
          const prev=lastByLane[note.lane];
          if(prev&&t-prev.time>=.075&&t-prev.time<=.52&&ctx.samePassage(prev.time,t)&&
             !guides.some(g=>g.start<t&&g.end>prev.time)){
            item.previous=prev;
            prev.next=item;
          }
          anchors.push(item);
          lastByLane[note.lane]=item;
        }
        sourceAccents.motifs=melodicMotifs(anchors);
        sourceAccents.motifGestures=0;
        sourceAccents.contrastHolds=0;
        // A mid-band pair or an amber detail may become a single moving
        // light on its original attack. Retire a whole bundle only after
        // its replacement has passed every placement check.
        const times=accepted.filter(c=>!retired.has(c)).sort((a,b)=>a.a-b.a);
        const bundles=new Map(),starts=[];
        for(let i=0,j;i<times.length;i=j){
          const first=times[i];
          starts.push(first.a);
          for(j=i+1;j<times.length&&times[j].a===first.a;j++){}
          if(j-i<2)continue;
          const group=times.slice(i,j);
          if(group.every(c=>eligible(c)&&!c.sourceAccent&&!c.collisionRescue&&!onPrimary(c.id)&&
              c.sectionIndex===first.sectionIndex&&byId.get(c.id).channels.length===1&&
              (c.kind==='detected mid attack'||c.kind==='detected high attack'))){
            bundles.set(first.a,group);
          }
        }
        const placed=[],occupied=new Set(starts);
        const protectedStarts=new Set(times.filter(c=>c.sourceAccent||c.manual||c.role||
          c.kind==='movement arrival'||c.semanticTargetAttack||c.semanticRhythmAttack).map(c=>c.a));
        const realized=new Map();
        const elastic=m.motifRouting==='paired-v4';
        const longLines=elastic||m.motifRouting==='paired-v3';
        const extended=longLines||m.motifRouting==='paired-v2',paired=extended||m.motifRouting==='paired-v1';
        const routes=new Map(),blocked=new Map(),echoes=new Set(),rendered=new Set();
        const reject=(anchor,reason)=>{
          if(paired&&anchor.motif)blocked.set(anchor,reason);
        };
        // Only align notes which survived placement. A single, unpaired
        // gesture keeps its original lamp. A centered note can follow a
        // strongly panned repeat, never the other way around.
        function destination(entry,id){
          const {cue,options}=entry;
          if(cue.id===id)return true;
          if(!options.includes(id)||!enabled(id)||edits.has(id)||reserved(id,cue.actualStart,cue.actualEnd))return false;
          const slot=placement({...cue,id});
          return slot.ok&&!dense(slot);
        }
        function move(entry,id){
          const cue=entry.cue;
          if(cue.id===id)return;
          const old=lanes.get(cue.id),lane=lanes.get(id);
          old.splice(lower(old,cue.a,'a'),1);
          cue.id=id;
          lane.splice(lower(lane,cue.a,'a'),0,cue);
        }
        // Lock already shared routes. Among the remaining legal choices
        // maximize the number of returns, then minimize changed lamps.
        function alignRoutes(){
          for(const group of routes.values()){
            if(group.length<2)continue;
            const counts=new Map();
            for(const {cue} of group)counts.set(cue.id,(counts.get(cue.id)||0)+1);
            let best=null;
            const ids=new Set(group.flatMap(e=>e.options));
            for(const id of ids){
              const compatible=group.filter(e=>(e.cue.id===id||counts.get(e.cue.id)===1)&&destination(e,id));
              const kept=counts.get(id)||0;
              if(compatible.length<2||compatible.length===kept)continue;
              if(!best||compatible.length>best.compatible.length||
                 compatible.length===best.compatible.length&&kept>best.kept)best={id,compatible,kept};
            }
            // Occurrences of one slot are separated by at least an
            // entire phrase. Recheck rolling density after each move.
            if(best)for(const entry of best.compatible)if(destination(entry,best.id))move(entry,best.id);
          }
        }
        const contour=[];
        for(const lane of [6,7]){
          // Keep the reference register independent of the user's edits.
          contour[lane]=median(notes.filter(n=>n.lane===lane).map(n=>n.midi));
        }
        // Revoice existing gestures first. In a sparse passage, use the
        // saved channels to answer a phrase on a previously unlit attack.
        // In dense sections an echo must fit beneath a lit midrange hit.
        anchors.sort((a,b)=>Number(!!b.motif)-Number(!!a.motif)||b.weight-a.weight||
          a.time-b.time||a.note.lane-b.note.lane);
        for(const pass of (paired?['replace','add','echo']:['replace','add'])){
          const echo=pass==='echo',revoice=pass==='replace';
          if(echo)alignRoutes();
          for(const anchor of anchors){
            if(rendered.has(anchor))continue;
            const {time:t,note,scene,previous,next,weight,motif}=anchor;
            const occurrence=motif&&motif.id+'/'+anchor.motifStart;
            if(echo&&(!motif||!routes.has(motif)||echoes.has(occurrence)||
               !['density','busy'].includes(blocked.get(anchor))))continue;
            const vocal=note.lane===6,start=t+shift,a=Math.round(start/step);
            if(a<1||a*step<scene.start||!previous&&!next&&note.strength<.7){reject(anchor,'boundary');continue;}
            const donor=bundles.get(a);
            if(revoice!==!!donor)continue;
            // Leave the arranger's impact intact. Avoid extending a quiet
            // pickup or adding a new stroke into the breath before the hit.
            const impact=lower(m.impacts,t-.09,'time');
            let arrival=Infinity;
            for(let i=impact;i<m.impacts.length&&m.impacts[i].time<=t+.35;i++){
              const hit=m.impacts[i];
              if(hit.strength<.8||!ctx.samePassage(t,hit.time))continue;
              arrival=hit.time-t;break;
            }
            if(arrival<.09||!donor&&arrival<.24){reject(anchor,'arrival');continue;}
            const near=lower(placed,t);
            const gap=scene.style==='cinematic'?.32:.12;
            if(near>0&&t-placed[near-1]<gap||near<placed.length&&placed[near]-t<gap){reject(anchor,'spacing');continue;}
            const balance=credits.get(scene.index)||0;
            if(donor){
              if(donor[0].sectionIndex!==scene.index||donor.some(c=>c.b*step>scene.end||
                 guides.some(g=>g.start<c.b*step-shift&&g.end>c.a*step-shift))){reject(anchor,'edited');continue;}
            }else{
              if(balance<1||weight<.48||protectedStarts.has(a)){
                reject(anchor,balance<1?'budget':weight<.48?'weak':'protectedStart');continue;
              }
              // An independently matched returning line can share an existing
              // beat. Only sparse passages earn a freestanding attack.
              if(echo){
                // One answering note per phrase can ride an already lit
                // midrange attack. Spend one saved channel only if the
                // full hold fits under that attack, with no new lit frame.
                if(occupied.has(a)||weight<.6||Math.abs(note.pan)<.38)continue;
                const radius=Math.floor(.060/step),stop=a+Math.ceil(.1/step-1e-9);
                let bed=false,protectedNear=false;
                for(let i=lower(times,a-radius,'a');i<times.length&&times[i].a<=a+radius;i++){
                  const c=times[i];
                  if(protectedStarts.has(c.a))protectedNear=true;
                  if(c.a<a&&c.b>=stop&&c.sectionIndex===scene.index&&c.kind==='detected mid attack'&&
                     eligible(c)&&!c.sourceAccent&&!retired.has(c))bed=true;
                }
                if(!bed||protectedNear)continue;
              }else if(occupied.has(a)){
                if(!motif)continue;
              }else{
                const width=1/step;
                if(lower(starts,a+width)-lower(starts,a-width)>6){reject(anchor,'density');continue;}
                const radius=Math.floor(.065/step);
                let busy=false;
                for(let f=a-radius;f<=a+radius;f++)if(occupied.has(f)){busy=true;break;}
                if(busy){reject(anchor,'busy');continue;}
              }
            }
            const strongPan=Math.abs(note.pan)>=.38,delta=motif?.delta??note.midi-contour[note.lane];
            const left=strongPan?note.pan<0:delta?delta<0:motif?motif.slot%2===0:(scene.variant+note.midi)%2===0;
            const side=left?'left-':'right-';
            const lamp=motif?(delta>0?'signature':delta<0?'tail':'repeater'):
              vocal||delta>=4?'signature':delta<=-4?'tail':'repeater';
            const id=side+lamp;
            const alternate=side+(lamp==='signature'?'repeater':'signature');
            const options=strongPan?[id,alternate]:[id,mirror(id),alternate,mirror(alternate)];
            const phrase=m.phrases?.[ctx.phraseAt(t)];
            const quiet=phrase?.kind==='quiet'||phrase?.kind==='release'||ctx.energyAt(t)<.35;
            const natural=next?clamp(next.time-t-.08,.1,.20):.24;
            const hold=Math.min(natural,echo?.1:quiet?.12:Infinity,arrival-.08);
            if(hold<.1){reject(anchor,'duration');continue;}
            if(donor)for(const c of donor){
              const line=lanes.get(c.id);
              line.splice(lower(line,a,'a'),1);
            }
            reject(anchor,'fixture');
            for(const output of options){
              if(!enabled(output)||edits.has(output))continue;
              const lane=lanes.get(output),index=lower(lane,a,'a');
              const b=Math.min(a+Math.max(Math.ceil(.1/step-1e-9),Math.round(hold/step)),
                index<lane.length?lane[index].a-recoveryFrames:Infinity);
              const stop=b*step,until=stop-shift;
              if((b-a)*s.stepMs<100||stop>end||stop>scene.end||until>scene.end||
                 !ctx.samePassage(t,(a+.5)*step-shift)||ctx.activeEnd(t,until)<until||reserved(output,a*step,stop)||
                 guides.some(g=>g.start<until&&g.end>Math.min(t,a*step-shift)))continue;
              const cue={id:output,start,end:stop,releaseStart:stop,target:start,musicTime:t,
                sourceEventTime:t,sourceAccent:'melody',sourceStrength:note.strength,melodyLane:note.lane,
                ...(motif?{melodicMotif:motif.id,motifSlot:motif.slot}:{}),
                semanticRole:'melody',midi:note.midi,estimated:true,kind:'source melody accent',
                strength:weight,fade:0,release:0,sectionIndex:scene.index,priority:12,serial};
              let slot=placement(cue);
              if(!slot.ok||dense(slot))continue;
              if(echo){
                const group=routes.get(motif);
                // A new attack must complete a real lamp match. Do not
                // displace an existing return to accommodate a later one.
                if(!group.some(e=>e.cue.id===output)){
                  const partner=group.find(e=>!group.some(o=>o!==e&&o.cue.id===e.cue.id)&&destination(e,output));
                  if(!partner)continue;
                  const original=partner.cue.id;
                  move(partner,output);
                  // The move changed the destination lane's indices and
                  // possibly its rolling rate. Commit both or neither.
                  slot=placement(cue);
                  if(!slot.ok||dense(slot)){move(partner,original);continue;}
                }
                echoes.add(occurrence);
              }
              if(donor){
                for(const c of donor)retired.add(c);
                const pairs=donor.filter(c=>c.bilateralGroup).length/2;
                symmetry.filteredPairs+=pairs;symmetry.acceptedPairs-=pairs;
                sourceAccents.removedCues+=donor.length;
                bundles.delete(a);
                sourceAccents.thinnedBursts++;
              }
              credits.set(scene.index,balance+(donor?.length||0)-1);
              const item=accept(cue,slot);serial++;
              if(extended&&!motif){
                const spare=side+(lamp==='tail'?'repeater':'tail');
                anchor.gesture={cue:item,options:options.concat(strongPan?[spare]:[spare,mirror(spare)])};
              }
              if(paired&&motif){
                if(!routes.has(motif))routes.set(motif,[]);
                routes.get(motif).push({cue:item,options,occurrence});
                if(elastic)anchor.route={cue:item,motif,occurrence};
                rendered.add(anchor);
                blocked.delete(anchor);
              }
              placed.splice(near,0,t);occupied.add(a);
              sourceAccents.removedCues--;
              sourceAccents.groups++;sourceAccents.roles.melody++;
              if(motif){
                sourceAccents.motifGestures++;
                const key=motif.id+'/'+motif.slot+'/'+output;
                realized.set(key,(realized.get(key)||0)+1);
              }
              if(hold<natural)sourceAccents.contrastHolds++;
              if(vocal)sourceAccents.vocalGestures++;
              break;
            }
            if(donor&&bundles.has(a))for(const c of donor){
              const line=lanes.get(c.id);
              line.splice(lower(line,a,'a'),0,c);
            }
          }
        }
        if(extended){
          const canJoin=(a,b)=>a===b||ctx.samePassage(Math.min(a.time,b.time),Math.max(a.time,b.time))&&
            !guides.some(g=>g.start<Math.max(a.time,b.time)&&g.end>Math.min(a.time,b.time));
          const shared=new Set();
          sourceAccents.extendedMotifs=0;
          // Run the original pass to completion before looking at the
          // remaining lamps. Never trade a placed return for a longer guess.
          function* lines(){
            yield* returningLines(anchors,canJoin);
            if(longLines)yield* returningLines(anchors,canJoin,shared);
            if(elastic)yield* returningLines(anchors,canJoin,shared,true);
          }
          const nextSlot=new Map();
          for(const {lit,prior=[]} of lines()){
            const matched=[],originals=[],used=new Set();
            const fixed=prior[0]?.map(x=>x.route.occurrence);
            // Never renumber an old slot. The original contour detector
            // reserves four positions, including notes it could not light.
            const family=prior[0]?.[0].route.motif.id;
            let slot=fixed?(nextSlot.get(family)??4):0;
            for(const [x] of prior)used.add(x.route.cue.id);
            for(const [x,y] of lit){
              // Bound the growth of one family across many overlapping
              // windows. Existing v3 paths, even longer ones, stay intact.
              if(fixed&&slot+matched.length>=8)break;
              if(x.route||y.route||shared.has(x)||shared.has(y))continue;
              const p=x.gesture,q=y.gesture;
              const score=id=>Number(p.cue.id===id)+Number(q.cue.id===id)-3*Number(used.has(id));
              const choices=p.options.filter(id=>q.options.includes(id)).sort((a,b)=>score(b)-score(a));
              for(const id of choices){
                if(!destination(p,id))continue;
                const old=p.cue.id;
                move(p,id);
                if(!destination(q,id)){move(p,old);continue;}
                originals.push([p,old],[q,q.cue.id]);
                move(q,id);matched.push([x,y]);used.add(id);break;
              }
            }
            // Commit a spatial line atomically. A single surviving position
            // or the same bulb pulsing throughout is not a moving phrase.
            if(!matched.length||used.size<2||new Set(prior.concat(matched).map(([x])=>x.note.midi%12)).size<2){
              for(const [entry,id] of originals.reverse())move(entry,id);
              continue;
            }
            const id=family??++sourceAccents.motifs;
            if(!fixed)sourceAccents.extendedMotifs++;
            matched.forEach(pair=>{
              const motif={id,slot};
              routes.set(motif,pair.map((x,i)=>{
                shared.add(x);
                const {cue,options}=x.gesture;
                cue.melodicMotif=id;cue.motifSlot=slot;
                sourceAccents.motifGestures++;
                const occurrence=fixed?fixed[i]:id+'/'+matched[0][i].time;
                if(elastic)x.route={cue,motif,occurrence};
                return {cue,options,occurrence};
              }));
              slot++;
            });
            nextSlot.set(id,slot);
          }
        }
        if(paired){
          realized.clear();
          const repeated=new Set(),patterns=new Set(),paths=new Map(),blockers={};
          let pairedSlots=0;
          for(const reason of blocked.values())blockers[reason]=(blockers[reason]||0)+1;
          for(const [motif,group] of routes){
            if(group.length>1)pairedSlots++;
            for(const {cue,occurrence} of group){
              const key=motif.id+'/'+motif.slot+'/'+cue.id;
              realized.set(key,(realized.get(key)||0)+1);
              if(realized.get(key)>1)repeated.add(motif.id);
              if(!paths.has(occurrence))paths.set(occurrence,[]);
              paths.get(occurrence).push(key);
            }
          }
          // Two shared positions must belong to the same two occurrences.
          // Two unrelated single-slot matches are not a repeated sequence.
          const seen=new Set();
          for(const keys of paths.values())for(let i=0;i<keys.length;i++)for(let j=0;j<i;j++){
            const pair=[keys[i],keys[j]].sort().join('|');
            if(seen.has(pair))patterns.add(keys[i].split('/')[0]);
            seen.add(pair);
          }
          if(extended){
            const triples=new Set(),prior=new Set();
            for(const keys of paths.values())for(let i=2;i<keys.length;i++)for(let j=1;j<i;j++)for(let k=0;k<j;k++){
              const key=[keys[i],keys[j],keys[k]].sort().join('|');
              if(prior.has(key))triples.add(keys[i].split('/')[0]);
              prior.add(key);
            }
            sourceAccents.repeatTriples=triples.size;
          }
          Object.assign(sourceAccents,{pairedSlots,pairedMotifs:repeated.size,repeatSequences:patterns.size,
            motifBlockers:blockers,pairedEchoes:echoes.size});
        }
        sourceAccents.returningSlots=[...realized.values()].filter(n=>n>1).length;
      }
      if(retired.size){
        let n=0;
        for(const c of accepted)if(!retired.has(c))accepted[n++]=c;
        accepted.length=n;
      }
    }
    timing?.end(token,{scope});scope='accepted-light-frame-commands';token=timing?.begin('performance.vehicle_realization');
    const frames=show.frames;
    for(const cue of accepted){
      const o=byId.get(cue.id),up=cue.fade===2?230:cue.fade===1?204:178,down=cue.fade===2?77:cue.fade===1?51:26;
      // Tesla requires at least 50 ms beyond the ramp duration to reach
      // its full setpoint. Count from the realized command frame, not the
      // unquantized intent, so 15 ms rounding cannot shorten that allowance.
      const pivot=cue.a+Math.ceil((cue.fade+.05)/step-1e-9);
      for(let f=cue.a;f<cue.b;f++){
        if(!ctx.active((f+.5)*step-shift))continue;
        const releaseAt=Math.round((cue.releaseStart??cue.end-cue.release)/step),value=cue.release&&f>=releaseAt?26:cue.fade?(f<pivot?up:down):255;
        for(const ch of o.channels)frames[f*200+ch-1]=value;
      }
    }
    timing?.end(token,{scope});scope='light-planning-diagnostics';token=timing?.begin('performance.choreography_planning');
    const errors=accepted.filter(c=>!c.boundaryClip?.start).map(c=>Math.abs(c.actualStart-c.start)*1000);
    // Keep the original target clock through collisions, section edits and
    // calibration. A time shifted outside the export is not a missed hit.
    const targetFrames=accents.filter(hit=>hit.time+shift>=0&&hit.time+shift<=end-step)
      .map(hit=>Math.round((hit.time+shift)/step));
    return {context:ctx,targets,events:accepted.sort((a,b)=>a.start-b.start||a.serial-b.serial),diagnostics:{
      candidateCues:scheduledCandidates.length,generatedCandidateCues:candidates.length,acceptedCues:accepted.length,suppressedCollisions:rejected,rescuedCollisions,unresolvedHighSalienceCollisions,collisionResolutions:reportedCollisionResolutions,collisionResolutionTruncated:Math.max(0,collisionResolutions.length-reportedCollisionResolutions.length),
      ...(s.mainBeamAccents?{mainBeams:{selected:targetFrames.length,realized:new Set(accepted.filter(c=>c.mainAccent).map(c=>c.a)).size,
        ...(targetFrames.length?{primary,targetFrames}:{})}}:{}),
      ...(semanticDecision&&semanticDecision.diagnostics?{semanticStrategy:semanticDecision.diagnostics}:{}),
      ...(vocalStrategy&&typeof vocalStrategy.diagnostics==='function'?{vocalChoreography:vocalStrategy.diagnostics()}:{}),
      attackCues:accepted.filter(c=>c.kind.startsWith('detected')).length,fadeCues:accepted.filter(c=>c.fade>0||c.release>0).length,
      impactCues:accepted.filter(c=>c.kind==='musical impact').length,
      quantizationMaxMs:errors.reduce((a,b)=>Math.max(a,b),0),quantizationMedianMs:median(errors),
      roles:{vocals:{available:m.vocals?.available===true,presence:m.vocals?.presence||'uncertain',sourceSeparated:separatedVoice,eligibleEvents:vocalPhrases.length,acceptedEvents:new Set(accepted.filter(c=>c.role==='vocals').map(c=>c.sourceStart)).size,accentCues:new Set(accepted.filter(c=>c.estimatedAccent||c.articulation).map(c=>c.sourceEventTime)).size,noteCues:new Set(accepted.filter(c=>c.vocalNote).map(c=>c.sourceEventTime)).size,confidence:m.vocals?.confidence||0,focus:vocalFocus},bass:{eligibleEvents:bassNotes.length,acceptedEvents:new Set(accepted.filter(c=>c.role==='bass').map(c=>c.sourceStart)).size,confidence:m.bassAnalysis?.confidence||0,focus:bassFocus},percussion:{acceptedCues:accepted.filter(c=>c.kind==='offbeat detail'||c.kind==='detected high attack'||c.kind==='detected bass attack').length},arrangement:{acceptedCues:accepted.filter(c=>!c.role&&!['offbeat detail','detected high attack','detected bass attack'].includes(c.kind)).length}},
      meter:ctx.meter,recurringMotifGroups:Array.from(new Set(show.sections.filter(x=>x.recurrenceGroup).map(x=>x.recurrenceGroup))).length,lockedSections:show.sections.filter(x=>x.locked).length,timingScope:'Command placement within half a frame of an in-range selected musical target. Boundary continuations are excluded; audio detection and vehicle response are separate estimates.',
      symmetry:{...symmetry,policy:'Requested left/right pairs are allocated atomically; intentional alternating detail and disabled outputs stay independent.'},
      boundaryClipping:{startClippedOutputCues:accepted.filter(c=>c.boundaryClip?.start).length,endClippedOutputCues:accepted.filter(c=>c.boundaryClip?.end).length,releaseOmittedOutputCues:accepted.filter(c=>c.releaseOmittedForBoundary).length,scope:'Source spans intersect the export interval; pre-show attacks are not retimed or credited as synchronized attacks.'},
      ...(m.sungReturns?{vocalReturns}:{}),
      ...(instruments?{instruments}:{}),
      ...(sourceAccents?{sourceAccents}:{}),
      ...(semanticTargetAllocation?{semanticTargetAllocation}:{})
    }};
    }finally{timing?.end(token,{scope});}
  }
  // Translate complete, already allocated physical commands. Re-running the
  // allocator against earlier times could lose a high-priority attack. A
  // constant advance per output keeps the hold, ramp and inter-attack spacing
  // exact wherever consecutive commands can both move.
  function applyLampTiming(show,lighting,{project=false}={}){
    const s=show.settings,cal=s.vehicleTimingCalibration;
    if(s.applyLampTiming!==true||!cal?.enabled||lighting.diagnostics.lampTiming)return;
    const step=show.stepMs/1000,offset=s.offsetMs/1000,gap=Math.ceil(.08/step-1e-9);
    const tracks=new Set(s.manualCues.map(c=>c.outputId)),lanes=new Map();
    const counts=()=>({advancedCues:0,protectedCues:0,blockedCues:0});
    const report={schemaVersion:1,calibrationId:cal.calibrationId,...counts(),outputs:{}};
    for(const output of PROFILE.outputs){
      if(output.kind!=='light'||!output.available||s.outputEnabled[output.id]===false)continue;
      const entry=cal.outputs[output.id],latency=entry?.activationLatencyMs;
      if(!Number.isFinite(latency)||latency<=0||latency>350)continue;
      const advance=Math.min(Math.floor(350/show.stepMs),Math.round(latency/show.stepMs));
      const row=report.outputs[output.id]={activationLatencyMs:latency,advanceFrames:advance,leadAdjusted:false,...counts()};
      const repeat=Math.ceil((entry.minimumRepeatIntervalMs||0)/show.stepMs);
      lanes.set(output.id,{output,row,repeat,prior:null});
    }
    if(!lanes.size)return;
    // A section audition compares against the unedited, calibrated baseline.
    // Project only one byte per physical lamp per frame, never a second FSEQ.
    const baseline=project?{channels:new Set(),tracks:new Map()}:null;
    if(project)for(const lane of lanes.values()){
      for(const channel of lane.output.channels)baseline.channels.add(channel);
      lane.track=new Uint8Array(show.frameCount);
      baseline.tracks.set(lane.output.channels[0],lane.track);
    }
    // Include muted regions and unused tails of authored accents. Neither has
    // to contain any nonzero bytes in order to express an editorial decision.
    const edits=[];
    for(const cue of s.musicCues.concat(s.vocalRegions).sort((a,b)=>a.start-b.start)){
      const start=cue.start+offset,end=cue.end+offset,last=edits.at(-1);
      if(last&&start<=last.end)last.end=Math.max(last.end,end);
      else edits.push({start,end});
    }
    const {frames}=show;
    function canMove(cue,lane,first){
      const section=show.sections[cue.sectionIndex],{prior,repeat,output}=lane;
      if(!section||first<0||cue.start-lane.row.advanceFrames*step< -1e-8||cue.b>show.frameCount-1||cue.b<=cue.a)return false;
      const from=Math.ceil(section.start/step-1e-8),until=Math.ceil(section.end/step-1e-8);
      // Neither a new take in the previous section nor a later edit in this
      // one may change the other side of a seam.
      if(first<from+(from?Math.max(gap,repeat-1):0)||cue.b>until)return false;
      if(prior&&(first<prior.b+gap||first-prior.a<repeat))return false;
      for(let f=first;f<cue.b;f++){
        if(!lighting.context.active((f+.5)*step-offset))return false;
        if(project&&f<cue.a){
          if(lane.track[f])return false;
          continue;
        }
        const value=frames[f*200+output.channels[0]-1];
        if(f<cue.a?value!==0:value===0)return false;
        for(const ch of output.channels)if(frames[f*200+ch-1]!==value)return false;
      }
      return true;
    }
    for(const cue of lighting.events){
      const lane=lanes.get(cue.id);
      if(!lane)continue;
      const {output,row}=lane,{a,b}=cue,first=a-row.advanceFrames;
      const edit=edits[lower(edits,b*step,'start')-1];
      let outcome,advance=0;
      if(tracks.has(cue.id)||cue.manual||cue.cueId||cue.boundaryClip||edit&&edit.end>first*step){
        outcome='protectedCues';
      }else{
        advance=row.advanceFrames&&canMove(cue,lane,first)?row.advanceFrames:0;
        if(!project)cue.lampTiming={calibrationId:cal.calibrationId,activationLatencyMs:row.activationLatencyMs,originalFrame:a,advanceFrames:advance};
        outcome=advance?'advancedCues':'blockedCues';
        if(!project&&advance){
          // Increasing frame order is safe for an overlapping left shift.
          // Clear only the old tail, including for pulses shorter than the lead.
          for(let f=a;f<b;f++)for(const ch of output.channels)frames[(f-advance)*200+ch-1]=frames[f*200+ch-1];
          for(let f=Math.max(a,b-advance);f<b;f++)for(const ch of output.channels)frames[f*200+ch-1]=0;
          cue.a=first;cue.b=b-advance;cue.actualStart=first*step;cue.actualEnd=cue.b*step;
          // Keep source times, offset and beat anchors on the soundtrack clock.
          for(const key of ['start','end','releaseStart','target'])if(Number.isFinite(cue[key]))cue[key]-=advance*step;
          row.leadAdjusted=true;
        }
      }
      if(project){
        for(let f=a;f<b;f++)lane.track[f-advance]=frames[f*200+output.channels[0]-1];
        lane.prior={a:a-advance,b:b-advance};
      }else{
        row[outcome]++;report[outcome]++;
        lane.prior=cue;
      }
    }
    if(project)return baseline;
    lighting.events.sort((a,b)=>a.start-b.start||a.serial-b.serial);
    lighting.diagnostics.lampTiming=report;
    lighting.diagnostics.timingScope='Frame error compares exported commands with their requested times after lamp correction. Predicted light response uses the configured activation delay. Boundary continuations are excluded.';
  }
  // Read final bytes, not the allocator's acceptance count. A whole-car
  // accent can own the same frame as a selected transient. An unrelated
  // flash, an already lit lamp or another alias of a combined lamp earns
  // no extra credit. Only a recorded calibration advance moves a target.
  function mainBeamTiming(show,reference,events=show.lightEvents){
    const lanes=new Map(),targets=new Set(reference.targetFrames),matches=new Map(),structural=new Set();
    const candidates=new Map();
    const calibration=show.settings.applyLampTiming&&show.settings.vehicleTimingCalibration;
    for(const output of PROFILE.outputs){
      const bit=output.id==='left-'+reference.primary?1:output.id==='right-'+reference.primary?2:0;
      if(bit&&output.available&&show.settings.outputEnabled[output.id]!==false)
        lanes.set(output.id,{bit,channels:output.channels});
    }
    for(const cue of events){
      const lane=lanes.get(cue.id);
      if(!lane||!cue.mainAccent&&cue.kind!=='musical impact'&&cue.kind!=='movement arrival')continue;
      const frame=cue.a,correction=cue.lampTiming;
      let target=frame;
      if(correction?.advanceFrames){
        const latency=calibration?.outputs?.[cue.id]?.activationLatencyMs;
        if(!calibration?.enabled||!(latency>0&&latency<=350)||correction.activationLatencyMs!==latency||
          correction.calibrationId!==calibration.calibrationId||correction.originalFrame!==frame+correction.advanceFrames||
          correction.advanceFrames!==Math.min(Math.floor(350/show.stepMs),Math.round(latency/show.stepMs)))continue;
        target=correction.originalFrame;
      }
      if(!targets.has(target)||frame<0||frame>=show.frameCount-1)continue;
      const start=frame*show.channels;
      if(!lane.channels.every(ch=>show.frames[start+ch-1]===255)||
         frame>0&&lane.channels.some(ch=>show.frames[start-show.channels+ch-1]!==0))continue;
      matches.set(target,(matches.get(target)||0)|lane.bit);
      if(!cue.mainAccent)structural.add(target);
      // Prefer a pronounced attack after a darker passage. Measure contrast
      // on the actual lamp, but audition on the unadvanced musical clock.
      const lookback=Math.ceil(300/show.stepMs);
      let dark=0;
      while(dark<lookback&&dark<frame&&show.frames[(frame-dark-1)*show.channels+lane.channels[0]-1]===0)dark++;
      const score=cue.strength+.2*dark/lookback+(cue.kind==='musical impact'?.1:0);
      if(!candidates.has(target)||score>candidates.get(target).score)
        candidates.set(target,{frame:target,section:cue.sectionIndex,score});
    }
    let paired=0;
    for(const mask of matches.values())if(mask===3)paired++;
    // Spread the three rehearsal loops across the song. Use both sides when
    // available and prefer different sections before repeating any of them.
    const picks=[];
    for(let i=0;i<3;i++){
      let best,top=-Infinity;
      for(const c of candidates.values()){
        if(paired&&matches.get(c.frame)!==3||picks.some(p=>Math.abs(p.frame-c.frame)*show.stepMs<10000))continue;
        const score=c.score-(picks.some(p=>p.section===c.section)?.35:0);
        if(score>top||score===top&&c.frame<best.frame){top=score;best=c;}
      }
      if(!best)break;
      picks.push(best);
    }
    const highlights=picks.map(p=>p.frame).sort((a,b)=>a-b);
    return {matches,summary:{matched:matches.size,paired,structural:structural.size,enabledSides:lanes.size,highlights}};
  }

  const api={compose,context,nativeEvents,nativeMelody,melodicMotifs,applyLampTiming,mainBeamTiming,version:'2.0.0'};root.LightPlanner=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
