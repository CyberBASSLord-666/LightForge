// A cut list belongs to the compiled show. No camera timing depends on the
// playback rate, previous angle, delivery time of frames or wall clock.
const plans=new WeakMap();
const bounded=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
const finite=n=>Number.isFinite(n);
const at=(rows,t)=>{
 let lo=0,hi=rows.length;
 while(lo<hi){const i=(lo+hi)>>>1;if(rows[i].start<=t)lo=i+1;else hi=i;}
 return rows[Math.max(0,lo-1)];
};

// Look at what will actually light up rather than at the planned cues.
// The car may be front-only or rear-only after a hand edit. A moving lid
// is visible from either rear quarter even when the rear LEDs are dark.
function subject(show,start,end,previous){
 const channels=show.channelCount||200,step=show.stepMs/1000;
 const frames=show.frames;
 let nose=0,tail=0;
 if(frames&&step>0&&Number.isFinite(step)){
  const count=Math.min(96,Math.ceil((end-start)/step));
  for(let i=0;i<count;i++){
   const f=Math.floor((start+(i+.5)*(end-start)/count)/step)*channels;
   let a=0,b=0;
   for(let j=0;j<14;j++)if(frames[f+j])a++;
   for(let j=22;j<30;j++)if(frames[f+j])b++;
   nose+=Math.min(2,a);tail+=Math.min(2,b);
  }
 }
 if(tail>nose*1.35)return 'tail';
 if(nose>tail*1.35)return 'nose';
 return previous==='nose'?'tail':'nose';
}

export function cutList(show){
 const cached=plans.get(show);
 if(cached)return cached;
 const end=Number.isFinite(show.duration)&&show.duration>0?show.duration:show.frameCount*show.stepMs/1000;
 if(!(end>0)||!Number.isFinite(end))return [];
 const sections=Array.isArray(show.sections)?show.sections:[];
 const events=[];
 const add=(time,score)=>{
  if(finite(time)&&time>0&&time<end)events.push({time,score});
 };
 for(const s of sections)add(s.start,6);
 for(const p of show.choreography?.phrases||[])add(p.start,4);
 for(const p of show.choreography?.impacts||[])add(p.time,2+bounded(p.strength||0,0,1));
 for(const p of show.lightEvents||[]){
  if(['bar entrance','phrase motif','musical impact'].includes(p.kind))add(p.actualStart,1);
 }
 events.sort((a,b)=>a.time-b.time||b.score-a.score);
 const bpm=bounded(show.stats?.bpm||110,50,210);
 const shots=[];
 let start=0,first=0,previous='';
 while(start<end){
  const section=at(sections,start+1e-6);
  const energy=bounded(section?.energy??.55,0,1);
  const length=bounded((energy>.64?8:12)*60/bpm,3.2,8.0);
  const min=energy>.64?2.55:3.3;
  // Let significant section entrances take precedence over regular bars.
  let stop=Math.min(end,start+length),best=-Infinity;
  while(first<events.length&&events[first].time<start+min)first++;
  for(let j=first;j<events.length&&events[j].time<=start+length*1.52;j++){
   const event=events[j];
   const score=event.score-2.2*Math.abs(event.time-(start+length))/length;
   if(score>best){best=score;stop=event.time;}
  }
  if(end-stop<2.3)stop=end;
  let angle=subject(show,start,stop,previous);
  // For an extended passage use the occasional high three-quarter sweep.
  const n=shots.length;
  if(n%4===2&&stop-start>3.6)angle='wide';
  // A lift can span three shots. Feature its entrance, then let the lamps
  // and wide shots take turns. Snap an onset within a frame of a cut to
  // the following shot so the viewer actually sees the movement.
  const frame=(show.stepMs||20)/1000;
  const lidStarts=(show.movements||[]).some(m=>m.outputId==='trunk'&&m.start>=start-frame&&m.start<stop-frame&&m.end>start);
  if(lidStarts&&previous!=='tail'&&angle!=='wide')angle='tail';
  const side=(n%4<2?-1:1),push=n%2===0;
  const rear=angle==='tail',wide=angle==='wide';
  const closeAngle=angle===previous?.59:.29;
  const farAngle=angle===previous?1.16:.92;
  const from=wide?1.13:push?closeAngle:farAngle;
  const to=wide?2.03:push?farAngle:closeAngle;
  const yaw=a=>side*(rear?Math.PI-a:a);
  shots.push({start,end:stop,angle,energy,yaw:yaw(from),turn:yaw(to)-yaw(from),
   pitch:wide?.49:rear?.25:.135,lift:wide?-.19:push?.081:-.063,
   scale:push?.92:.99,dolly:push?.07:-.07});
  previous=angle;start=stop;
 }
 plans.set(show,shots);
 return shots;
}


export function directorPose(show,time,reduced=false){
 const shot=!reduced&&show?at(cutList(show),finite(time)?time:0):null;
 if(!shot)return {yaw:-.60,pitch:.15,zoom:1};
 const u=bounded(((finite(time)?time:0)-shot.start)/(shot.end-shot.start),0,1);
 const t=u*(.43+.57*u*(3-2*u));
 return {yaw:shot.yaw+shot.turn*t,pitch:shot.pitch+shot.lift*t,zoom:shot.scale+shot.dolly*t};
}
