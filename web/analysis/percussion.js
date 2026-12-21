/* Accompaniment instrument estimates. Uses the same 22.05 kHz reads as bass
 * tracking. This stage receives vocals-removed music, never an isolated drum
 * kit. Event confidence describes agreement among features, not probability. */
(function(root){
 'use strict';
 const SR=22050,HOP=441,N=1024,BIN=SR/N;
 const SOURCE='accompaniment-transients-v1',LEAD='accompaniment-melody-v1';
 const clamp=x=>Math.max(0,Math.min(1,x));
 const round=x=>Math.round(x*1000)/1000;
 const classes=['kick','snare','hat','crash','fill'];
 const order=k=>classes.indexOf(k);
 const score=x=>x.confidence*(.35+.65*x.strength);
 const frameTime=i=>i*HOP/SR;
 const maxHits=8192,maxNotes=4096;
 // Spread the budget across the full source even on a four-hour project.
 // At most sixteen rows compete within any bucket. Preserve early equal hits.
 function pool(duration,limit){
  const buckets=[],size=Math.max(1,duration/(limit/16));
  let detected=0;
  function add(x,t){
   detected++;
   const index=Math.min(limit/16-1,Math.floor(t/size));
   const rows=buckets[index]||(buckets[index]=[]);
   if(rows.length<16){rows.push(x);return;}
   let weakest=0;
   for(let i=1;i<rows.length;i++)if(score(rows[i])<=score(rows[weakest]))weakest=i;
   if(score(x)>score(rows[weakest]))rows[weakest]=x;
  }
  function finish(){
   const rows=buckets.flat().sort((a,b)=>(a.time??a.start)-(b.time??b.start)||order(a.kind)-order(b.kind));
   return {rows,omitted:detected-rows.length};
  }
  return {add,finish};
 }
 function create({duration,telemetry}={}){
  if(!(duration>0&&duration<=14400.05))throw Error('Expected the accompaniment duration.');
  const fft=new root.LightForgeDSP.FFT(N),re=new Float64Array(N),im=new Float64Array(N);
  const power=new Float64Array(N/2),hann=Float64Array.from({length:N},(_,k)=>.5-.5*Math.cos(2*Math.PI*k/N));
  const hits=pool(duration,maxHits),pitches=pool(duration,maxNotes),roll=[],history=[];
  const last={kick:-1,snare:-1,hat:-1,crash:-1,fill:-1};
  let received=0,run=null,finished=false;
  // A second, 5 ms PCM clock locates the start inside the slower FFT
  // window. Compare the local RMS growth in the same spectral region.
  // A short moving mean follows bass. First differences favour bright attacks.
  function refine(pcm,base,center,band){
   let best=0,at=0,prev=0;
   for(let i=-7;i<=4;i++){
    const a=center+Math.round(i*HOP/4),b=center+Math.round((i+1)*HOP/4);
    let energy=0;
    if(b>0&&a<duration*SR){
     const lo=Math.max(0,a)-base,hi=Math.min(Math.ceil(duration*SR),b)-base;
     let sum=0;
     if(band===0)for(let k=lo-31;k<=lo;k++)if(base+k>=0)sum+=pcm[k];
     for(let k=lo;k<hi;k++){
      const v=pcm[k];
      let value=v;
      if(band===0){
       if(k!==lo)sum+=v-(k+base>=32?pcm[k-32]:0);
       value=sum/32;
      }else if(band===2)value=v-(k+base===0?0:pcm[k-1]);
      energy+=value*value;
     }
     energy=Math.sqrt(energy/(b-a));
    }
    // Attacks near the instrument's own flux peak win close comparisons.
    const delta=(energy-prev)*(.99-.062*Math.abs(i+1));
    if(i>=-5&&delta>best){best=delta;at=Math.max(0,a)/SR;}
    prev=energy;
   }
   return best>0&&at<duration?at:null;
  }
  function noteEnd(){
   if(!run)return;
   const n=run.count;
   // Short impacts, chirps, and unstable partials do not form notes.
   if(n>=6&&run.m2/n<=.11){
    const start=frameTime(run.first),end=Math.min(duration,frameTime(run.last+1));
    const confidence=clamp(run.c/n-.22*Math.sqrt(run.m2/n));
    if(end-start>=.11&&confidence>=.63){
     const midi=round(run.mean);
     pitches.add({start:round(start),end:Math.min(duration,round(end)),midi,
      frequency:round(440*2**((midi-69)/12)),strength:round(clamp(Math.sqrt(run.peak*5))),
      confidence:round(confidence),estimated:true},start);
    }
   }
   run=null;
  }
  function trackLead(i){
   // A dominant melodic pitch is only reported when actual fundamental
   // energy explains the middle register. A chord with no clear leader is
   // intentionally left unresolved. Keep the existing bass tracker independent.
   let peak=0,k=0,total=0;
   for(let j=9;j<=102;j++){
    total+=power[j];
    if(j>=11&&j<=65&&power[j]>peak&&power[j]>=power[j-1]&&power[j]>power[j+1]){peak=power[j];k=j;}
   }
   if(peak<.7||peak<.20*total)return;
   const l=Math.log(power[k-1]+1e-12),m=Math.log(peak),r=Math.log(power[k+1]+1e-12);
   const f=k+Math.max(-.5,Math.min(.5,.5*(l-r)/(l-2*m+r||1)));
   const midi=69+12*Math.log2(f*BIN/440);
   // Reject a likely upper partial when a strong lower harmonic is present.
   for(let h=2;h<=4;h++)if(power[Math.round(f/h)]>.42*peak)return;
   const fundamental=power[k-1]+peak+power[k+1];
   let support=0;
   for(let h=2;h<=4&&h*f<101;h++){
    const j=Math.round(f*h);
    support+=power[j-1]+power[j]+power[j+1];
   }
   if(fundamental<.42*total||fundamental+support<.62*total)return;
   const confidence=clamp(.62*(fundamental+support)/total+.38*fundamental/total);
   if(run&&(i>run.last+2||Math.abs(midi-run.mean)>.7))noteEnd();
   if(!run)run={first:i,count:0,mean:0,m2:0,c:0,peak:0};
   const delta=midi-run.mean;
   run.mean+=delta/++run.count;
   run.m2+=delta*(midi-run.mean);
   run.c+=confidence;run.last=i;run.peak=Math.max(run.peak,Math.sqrt(fundamental)*2.31/N);
  }
  function emit(hit){
   const {time,kind}=hit;
   if(!Number.isFinite(time)||time>=duration||time-last[kind]<({kick:.084,snare:.075,hat:.058,crash:.30})[kind])return;
   last[kind]=time;
   hit.confidence=round(clamp(hit.confidence));
   hit.strength=round(clamp(Math.sqrt(hit.strength*7)));
   hit.estimated=true;
   hits.add(hit,time);
   if(kind!=='snare')return;
   // A fill needs a run of independent snare transients. Ignore a single
   // flam and long steady backbeats. Emit one sweep per roll, plus its hits.
   if(roll.length&&time-roll[roll.length-1].time>.215)roll.length=0;
   roll.push(hit);
   if(roll.length===3&&time-roll[0].time>=.16&&time-last.fill>=.64){
    const first=roll[0];
    hits.add({kind:'fill',time:first.time,duration:round(time-first.time),
     confidence:Math.min(...roll.map(h=>h.confidence)),
     strength:Math.max(...roll.map(h=>h.strength)),estimated:true},first.time);
    last.fill=time;
   }
   if(roll.length>3)roll.shift();
  }
  const empty={low:0,body:0,mid:0,high:0,roughMid:0,roughHigh:0,subBin:0};
  // Six frames of history and nine frames of lookahead. Decisions use the
  // initial rise, not the strongest sample in the subsequent decay.
  function classify(){
   const x=history[6],p=history[5],q=history[7],r=history[8];
   if(!x.real)return;
   const maximum=(key,a,b)=>{
    let v=0;for(let i=6+a;i<=6+b;i++)v=Math.max(v,history[i][key]);return v;
   };
   function rises(key,limit){
    const rise=x[key]-p[key];
    return x[key]>limit&&rise>Math.max(limit*.45,p[key]*.43)&&rise>=q[key]-x[key]&&
     rise>p[key]-history[4][key]&&x[key]>maximum(key,-5,-2)*.72;
   }
   // Zero padding is a read boundary, never evidence of a drum's decay.
   // Require an actual tail window beyond the attack, including at EOF.
   const hasTail=offset=>history[6+offset].real&&x.center+offset*HOP+N/2<=duration*SR;
   if(hasTail(6)&&rises('low',.006)){
    const peak=maximum('low',0,2),tail=maximum('low',6,8),drop=1-tail/peak;
    const body=maximum('body',0,2);
    // Require decay or a falling resonance. A held low note with a sharp
    // leading edge must never be sufficient evidence for a kick.
    const falling=history[8].low>.18*peak&&x.subBin>=history[8].subBin+1;
    if(peak>body*1.05&&peak>x.mid*.72&&q.low>.18*peak&&(drop>.52||falling&&drop>.15)){
     emit({kind:'kick',time:x.lowTime,confidence:.53+.20*clamp(drop)+.1*Number(falling)+.12*clamp(peak/(3*body+1e-8)),strength:peak});
    }
   }
   let snare=false;
   if(hasTail(4)&&rises('mid',.004)){
    const peak=maximum('mid',0,1),body=maximum('body',0,1),high=maximum('high',0,1);
    const rough=Math.max(x.roughMid,q.roughMid),drop=1-maximum('mid',4,5)/peak;
    // A broadband noisy strike with body in the low mids. A stable lead
    // oscillator, including its harmonics, has a low spectral spread.
    if(peak>.09*maximum('low',-1,2)&&peak>.14*body&&rough>.34&&peak>high*.34&&body>peak*.095&&q.mid>.08*peak&&drop>.32){
     emit({kind:'snare',time:x.midTime,confidence:.50+.25*clamp(rough)+.19*clamp(drop),strength:Math.max(body,peak)});
     snare=true;
    }
   }
   if(!snare&&hasTail(6)&&rises('high',.003)){
    const peak=maximum('high',0,1),mid=maximum('mid',0,1),rough=Math.max(x.roughHigh,q.roughHigh);
    // Reject the click of a low drum or the noisy edge of a snare.
    if(rough<=.28||peak<mid*2.05||peak<.16*maximum('low',-1,2)||
       peak<.60*maximum('body',-1,2)||q.high<.055*peak)return;
    const tail=maximum('high',6,8)/peak;
    const decay=1-tail;
    if(decay>.74&&r.high<.72*peak){
     emit({kind:'hat',time:x.highTime,confidence:.48+.28*rough+.17*decay,strength:peak});
    }else if(tail>=.26&&decay>.09&&minimumHigh()>.18*peak){
     emit({kind:'crash',time:x.highTime,confidence:.50+.30*rough+.18*tail,strength:peak});
    }
    function minimumHigh(){let v=Infinity;for(let i=7;i<=13;i++)v=Math.min(v,history[i].high);return v;}
   }
  }
  function push(feature){
   history.push(feature);
   if(history.length===16){classify();history.shift();}
  }
  for(let i=0;i<6;i++)push(empty);
  function consume(pcm,base,first,n){
   if(finished||first!==received||!Number.isSafeInteger(n)||n<=0||base>first*HOP-1024||
      base+pcm.length<(first+n-1)*HOP+1024)throw Error('Invalid instrument analysis frame span.');
   function extract(){
    for(let i=first;i<first+n;i++){
     const center=i*HOP,start=center-N/2;
     im.fill(0);
     for(let j=0;j<N;j++){
      const at=start+j;
      const sample=at>=0&&at<duration*SR?pcm[at-base]:0;
      if(!Number.isFinite(sample))throw Error('Corrupt accompaniment sample.');
      re[j]=sample*hann[j];
     }
     fft.run(re,im);
     let low=0,body=0,mid=0,high=0,midSum=0,highSum=0,subBin=0;
     for(let k=1;k<N/2;k++){
      const v=power[k]=re[k]*re[k]+im[k]*im[k];
      if(k<7){low+=v;if(v>power[subBin])subBin=k;}
      else if(k<21)body+=v;
      else if(k<150){mid+=v;midSum+=Math.sqrt(v);}
      else{high+=v;highSum+=Math.sqrt(v);}
     }
     const gain=2.31/N,p=history[history.length-1],x={real:true,center,subBin,
      low:gain*Math.sqrt(low),body:gain*Math.sqrt(body),mid:gain*Math.sqrt(mid),high:gain*Math.sqrt(high),
      roughMid:midSum**2/(129*mid+1e-12),roughHigh:highSum**2/(362*high+1e-12)};
     if(x.low>.006&&x.low>p.low*1.43)x.lowTime=refine(pcm,base,center,0);
     if(x.mid>.004&&x.mid>p.mid*1.43)x.midTime=refine(pcm,base,center,1);
     if(x.high>.003&&x.high>p.high*1.43)x.highTime=refine(pcm,base,center,2);
     push(x);trackLead(i);
    }
    received+=n;
   }
   if(telemetry?.measure)telemetry.measure('performance.drum_analysis',extract,{scope:'accompaniment-transients-and-pitch'});
   else extract();
  }
  function finish(bassNotes=[],sourceDuration=duration){
   if(finished||received!==Math.ceil(duration/.02))throw Error('Incomplete instrument analysis.');
   for(let i=0;i<9;i++)push(empty);
   noteEnd();finished=true;
   const drums=hits.finish(),pitch=pitches.finish();
   const limit=Number.isFinite(sourceDuration)?Math.min(sourceDuration,duration):duration;
   drums.rows=drums.rows.filter(x=>x.time<limit);
   for(const hit of drums.rows)if(hit.duration!==undefined)hit.duration=Math.min(hit.duration,limit-hit.time);
   const notes=[];
   let index=0;
   for(const n of pitch.rows){
    while(index<bassNotes.length&&bassNotes[index].end<=n.start)index++;
    let harmonic=false;
    for(let j=index;j<bassNotes.length&&bassNotes[j].start<n.end;j++){
     const b=bassNotes[j],ratio=n.frequency/b.frequency;
     if(ratio>1.9&&ratio<7.1&&Math.abs(ratio-Math.round(ratio))<.045&&
      Math.min(n.end,b.end)-Math.max(n.start,b.start)>(n.end-n.start)*.65){harmonic=true;break;}
    }
    if(!harmonic&&n.start<limit)notes.push({...n,end:Math.min(limit,n.end)});
   }
   const provenance={schemaVersion:1,estimated:true,inputStem:'accompaniment',inputStemSeparated:true,
    instrumentSeparated:false,sourceSeparated:false,clock:'original-decoded-audio'};
   return {
    percussionAnalysis:{...provenance,source:SOURCE,events:drums.rows,omitted:drums.omitted,
     method:'Band-specific attack, noise spread, resonance and decay on the backing track',
     limitations:['Estimates in a mixture. Distortion and overlapping hits can hide or imitate drums.']},
    leadAnalysis:{...provenance,source:LEAD,notes,omitted:pitch.omitted,
     method:'Sustained dominant pitch with harmonic checks against bass notes',
     limitations:['One melodic line at a time. This does not identify an instrument or separate simultaneous leads.']}
   };
  }
  return {consume,finish};
 }
 function valid(result){
  const {duration,percussionAnalysis:drums,leadAnalysis:lead}=result||{};
  function provenance(row,source){
   return row?.schemaVersion===1&&row.source===source&&row.inputStem==='accompaniment'&&
    row.inputStemSeparated===true&&row.estimated===true&&row.sourceSeparated===false&&row.instrumentSeparated===false;
  }
  const unit=x=>Number.isFinite(x)&&x>=0&&x<=1;
  const point=(x,t)=>Number.isFinite(t)&&t>=0&&t<duration&&unit(x.strength)&&unit(x.confidence)&&x.estimated===true;
  return Number.isFinite(duration)&&duration>0&&provenance(drums,SOURCE)&&provenance(lead,LEAD)&&
   Array.isArray(drums.events)&&drums.events.length<=maxHits&&drums.events.every((x,i,rows)=>
    point(x,x?.time)&&classes.includes(x.kind)&&(!i||rows[i-1].time<=x.time)&&
    (x.duration===undefined||Number.isFinite(x.duration)&&x.duration>0&&x.time+x.duration<=duration+1e-6))&&
   Array.isArray(lead.notes)&&lead.notes.length<=maxNotes&&lead.notes.every((x,i,rows)=>
    point(x,x?.start)&&Number.isFinite(x.end)&&x.end>x.start&&x.end<=duration&&
    (!i||rows[i-1].start<=x.start)&&Number.isFinite(x.midi)&&Number.isFinite(x.frequency)&&x.frequency>0);
 }
 const api={create,valid,classes:Object.freeze(classes),SOURCE,LEAD};
 root.LightForgeInstruments=api;
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof self!=='undefined'?self:globalThis);
