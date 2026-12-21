/* Optical estimates relative to the recorded soundtrack, never hardware telemetry. */
((root,factory)=>{
 if(typeof module==='object'&&module.exports)module.exports=factory(require('./engine/show-engine.js'));
 else root.VehicleCalibration=factory(root.ShowEngine);
})(globalThis,Engine=>{
 'use strict';
 const profile=Engine.getCapabilities();
 const outputs=profile.outputs.filter(o=>o.available&&['light','closure'].includes(o.kind));
 function plan(id){
  const output=outputs.find(o=>o.id===id);
  if(!output)throw Error('Choose a supported lamp or moving part.');
  const spec=profile.closureSpecifications[id],commands=[];
  let duration=12;
  if(spec){
   const first=spec.home?'close':'open',second=spec.home?'open':'close';
   const travel=spec.home?spec.closeTravel:spec.travel;
   commands.push({at:3,action:first},{at:5+travel,action:second});
   duration=7+spec.travel+spec.closeTravel;
  }else{
   for(const [at,length] of [[3,.7],[5,.9],[7,.6]])commands.push({at,length});
   if(output.mode==='ramp')commands.push({at:9,length:1,ramp:true});
  }
  // Identify the selected output by physical channel to reject mismatched recordings.
  const n=output.channels[0];
  const tones=[[.4,1000],[1.1,1700+100*(n%8)],[2.1,800+100*Math.floor(n/8)]];
  return {id,output,spec,commands,duration,tones};
 }
 function soundtrack({tones,duration}){
  const rate=44100,size=duration*rate*4,bytes=new Uint8Array(size+44),v=new DataView(bytes.buffer);
  const text=(p,s)=>bytes.set(new TextEncoder().encode(s),p);
  text(0,'RIFF');v.setUint32(4,size+36,true);text(8,'WAVEfmt ');v.setUint32(16,16,true);
  v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,rate,true);
  v.setUint32(28,rate*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);
  text(36,'data');v.setUint32(40,size,true);
  for(const [start,freq] of tones)for(let i=0;i<rate*.1;i++){
   const taper=Math.min(1,i/220,(rate*.1-i)/220);
   const sample=Math.round(7600*taper*Math.sin(2*Math.PI*freq*i/rate)),p=44+4*(Math.round(start*rate)+i);
   v.setInt16(p,sample,true);v.setInt16(p+2,sample,true);
  }
  return bytes;
 }
 function files(id){
  const test=plan(id),{duration,output,commands}=test,frameCount=duration*50;
  const frames=new Uint8Array(frameCount*200);
  function paint(at,length,value){
   for(let i=Math.round(at*50);i<Math.round((at+length)*50);i++)
    for(const ch of output.channels)frames[i*200+ch-1]=value;
  }
  for(const cmd of commands){
   if(cmd.action)paint(cmd.at,.2,cmd.action==='open'?63:191);
   else if(cmd.ramp){paint(cmd.at,cmd.length,178);paint(cmd.at+cmd.length,.8,26);}
   else paint(cmd.at,cmd.length,255);
  }
  const show={channels:200,frameCount,frames,stepMs:20,duration,audioDuration:duration,settings:{}};
  return [['LightShow/lightshow.fseq',Engine.fseq(show)],['LightShow/lightshow.wav',soundtrack(test)]];
 }
 // Narrow-band energy per 10 ms bin. Normalize each marker against its own
 // adjacent noise and require three distinct bursts at the expected spacing.
 function locate(samples,rate,test){
  if(!(samples instanceof Float32Array)||!Number.isFinite(rate)||rate<8000||samples.length>rate*61)throw Error('Use a short recording with normal-speed audio.');
  const bins=Math.floor(samples.length*100/rate);
  const tracks=test.tones.map(([,hz])=>{
   const gain=2*Math.cos(2*Math.PI*hz/rate),track=new Float64Array(bins);
   for(let i=0;i<bins;i++){
    let a=0,b=0,energy=0;
    const start=Math.round(i*rate/100),end=Math.round((i+1)*rate/100);
    for(let j=start;j<end;j++){
     const x=samples[j],s=x+gain*a-b;b=a;a=s;energy+=x*x;
    }
    const power=Math.max(0,a*a+b*b-gain*a*b)*2/(end-start);
    track[i]=power/(energy+1e-9)>.16?Math.sqrt(power/(end-start)):0;
   }
   return track;
  });
  const peaks=[];
  for(let start=10;start+190<bins;start++){
   let score=1;
   for(let k=0;k<3;k++){
    const values=tracks[k],p=start+[0,70,170][k];
    let center=0,noise=0,count=0;
    for(let j=0;j<10;j++){
     center+=values[p+j];if(values[p+j]>.0002)count++;
     noise+=values[p+j-10]+values[p+j+10];
    }
    if(count<7||center<.004||center<noise*2){score=0;break;}
    score*=center/(1+4*noise);
   }
   if(score>0)peaks.push({start,score});
  }
  peaks.sort((a,b)=>b.score-a.score);
  if(!peaks.length||peaks.some(p=>p.score>peaks[0].score*.4&&Math.abs(p.start-peaks[0].start)>8))
   throw Error('No unique three-tone match. Check the selected output and record the complete test once with clear audio.');
  return peaks[0].start/100-test.tones[0][0];
 }
 function median(list){
  const v=[...list].sort((a,b)=>a-b);
  if(!v.length||!v.every(Number.isFinite))throw Error('Part of the test is missing from this clip.');
  return (v[Math.floor(v.length/2)]+v[Math.floor((v.length-1)/2)])/2;
 }
 function edge(rows,level,up=true){
  for(let i=1;i<rows.length-1;i++){
   const a=rows[i-1],b=rows[i],c=rows[i+1];
   if(up?a.v<level&&b.v>=level&&c.v>=level:a.v>level&&b.v<=level&&c.v<=level)
    return a.t+(level-a.v)*(b.t-a.t)/(b.v-a.v);
  }
  throw Error('No stable transition. Choose a clearer area and keep the camera still.');
 }
 const ms=value=>Math.round(1000*value);
 function lamps(test,rows){
  const pulses=[];
  for(const {at,length,ramp} of test.commands){
   const off=at+length;
   const levels=(a,b)=>rows.filter(r=>r.t>=a&&r.t<b).map(r=>r.v);
   const dark=levels(at-.32,at-.04),bright=levels(at+(ramp?.78:.43),off-.02);
   const low=median(dark),high=median(bright),range=high-low;
   if(range<14||dark.some(v=>Math.abs(v-low)>range*.25)||bright.some(v=>Math.abs(v-high)>range*.25))
    throw Error('The lamp is too dim or unstable. Lock exposure and select the brightest part.');
   const section=(a,b)=>rows.filter(r=>r.t>=a&&r.t<=b).map(r=>({t:r.t,v:(r.v-low)/range}));
   const rise=section(at-.2,off),fall=section(off-.12,off+(ramp?1.05:.85));
   const on=ms(edge(rise,.5)-at),out=ms(edge(fall,.5,false)-off);
   if(ramp){
    const up=ms(edge(rise,.9)-edge(rise,.1)),down=ms(edge(fall,.1,false)-edge(fall,.9,false));
    pulses.push({up,down,ramp:true});
   }else pulses.push({on,out});
  }
  const estimate=key=>{
   const v=pulses.slice(0,3).map(p=>p[key]);
   if(Math.min(...v)<-40||Math.max(...v)>350||Math.max(...v)-Math.min(...v)>65)
    throw Error('The three flashes disagree or fall outside the timing range. Check the audio and try a steadier recording.');
   return Math.max(0,median(v));
  };
  const entry={activationLatencyMs:estimate('on'),deactivationLatencyMs:estimate('out')};
  const fade=pulses.find(p=>p.ramp);
  return {entry,pulses,summary:'Three flashes · on '+entry.activationLatencyMs+' ms · off '+entry.deactivationLatencyMs+' ms'+
   (fade?' · 10–90% fade in '+fade.up+' ms, out '+fade.down+' ms':'')};
 }
 function motion(test,rows){
  // Compare a small image patch with both resting poses. Intensity alone can
  // reverse partway through travel as a moving edge passes through the patch.
  const [a,b]=test.commands;
  const pose=t=>{
   const samples=rows.filter(r=>r.t>=t-.65&&r.t<t-.12);
   if(samples.length<6)throw Error('Show the complete movement including both resting positions.');
   return Array.from(samples[0].pixels,(_,i)=>median(samples.map(s=>s.pixels[i])));
  };
  const home=pose(a.at),away=pose(b.at);
  function dist(x,y){let sum=0;for(let i=0;i<x.length;i++)sum+=(x[i]-y[i])**2;return Math.sqrt(sum/x.length);}
  const span=dist(away,home);
  if(!(span>12)||dist(home,pose(test.duration))>span*.18)
   throw Error('Could not verify a full return. Include the whole moving edge and both stops in the selection.');
  const entry={},parts=[];
  for(const [index,cmd] of test.commands.entries()){
   const open=cmd.action==='open',from=index?away:home,to=index?home:away;
   const end=index?test.duration:b.at;
   const frames=rows.filter(r=>r.t>=cmd.at-.4&&r.t<end-.05);
   const before=frames.map(r=>({t:r.t,v:dist(r.pixels,from)/span}));
   const after=frames.map(r=>({t:r.t,v:dist(r.pixels,to)/span}));
   if(before.some(r=>r.t<cmd.at-.05&&r.v>.12)||after.some(r=>r.t>end-.5&&r.v>.15))
    throw Error('Camera movement or an incomplete stop was detected. Use a fixed camera and repeat the test.');
   const start=edge(before,.15),finish=edge(after,.15,false),latency=ms(start-cmd.at),travel=ms(finish-start);
   if(latency< -60||latency>1000||travel<200||after.some(r=>r.t>finish+.1&&r.v>.24))
    throw Error('Travel was unclear. Keep the moving part in view and lock focus and exposure.');
   const floor=1000*(open?test.spec.travel:test.spec.closeTravel);
   entry[open?'activationLatencyMs':'deactivationLatencyMs']=Math.max(0,latency);
   entry[open?'openTravelMs':'closeTravelMs']=Math.max(floor,travel);
   parts.push(cmd.action+' · response '+Math.max(0,latency)+' ms · visible travel '+travel+' ms');
  }
  return {entry,summary:parts.join(' / ')};
 }
 function measure(test,rows){
  if(!rows.length||rows[0].t>2.63||rows.at(-1).t<test.duration-.15||
   rows.some((r,i)=>!Number.isFinite(r.t)||i&&(r.t<=rows[i-1].t||r.t-rows[i-1].t>.08)))
   throw Error('Use the complete test at normal speed with no cuts.');
  return test.spec?motion(test,rows):lamps(test,rows);
 }
 return {outputs,plan,files,locate,measure};
});
