#!/usr/bin/env node
'use strict';
// Only the planner differs between arms. Use a trusted local Git ref.
const {execFileSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createRequire}=require('node:module');
const assert=require('node:assert/strict');
const timeline=require('../../web/analysis/semantic-timeline.js');
const salience=require('../../web/analysis/salience.js');
const root=path.resolve(__dirname,'../..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',env:{...process.env,GIT_NO_LAZY_FETCH:'1'}});
const hash=code=>createHash('sha256').update(code).digest('hex');
const baseline='69fc71d123b1e0515d91fad101852005fa5ed4b2';
if(process.argv[2]==='--help'||process.argv.length>3){
 console.log('Usage: node play/tests/compare-light-planner.cjs [trusted-local-git-ref]\nDefault: '+baseline);
 process.exit(process.argv.length>3?2:0);
}
const ref=git('rev-parse','--verify','--end-of-options',(process.argv[2]||baseline)+'^{commit}').trim();
const planner='web/engine/light-planner.js',engine='web/engine/show-engine.js';
const source=git('show',ref+':'+planner),current=read(planner);
const fixtures=[
 'qa/release-1.6.0/actual-music-user-glass-prefix64-analysis.json',
 'qa/release-1.6.0/actual-music-falcon-mix-analysis.json',
 'qa/release-1.6.0/actual-music-nightowl-mix-analysis.json',
 'qa/music-1.3.0/current-demo-music.json',
 'qa/music-1.3.0/current-sample-music.json',
 'qa/release-1.5.0/current-glass-castle-precision-music.json'
];
// The normal CommonJS loader would cache the first planner for both arms.
function load(code){
 const scope={},localRequire=createRequire(path.join(root,engine));
 for(const script of [code,read(engine)])
  vm.compileFunction(script,['globalThis','require','module'])(scope,localRequire,undefined);
 assert.equal(typeof scope.LightPlanner?.compose,'function');
 return scope.ShowEngine;
}
const before=load(source),after=load(current);
const totals=()=>({shows:0,validated:0,targets:0,paired:0,sharedBeats:0,splitBeats:0,leftAttacks:0,shortestLeftMs:null,frontBusy:0,frontShortRest:0,frontClear:0});
const report={ref,referenceSHA256:hash(source),candidateSHA256:hash(current),fixtures:fixtures.length,
 before:totals(),after:totals(),retainedLeftAttacks:0,changedLeftDurations:0};
function measure(api,music,options,stats){
 const show=api.generate(music,options),beams=show.choreography.lighting.mainBeams;
 stats.shows++;assert.equal(show.validation.valid,true);
 const bytes=api.fseq(show),offset=new DataView(bytes.buffer,bytes.byteOffset).getUint16(4,true);
 assert.deepEqual(bytes.subarray(offset),show.frames);
 stats.validated++;stats.targets+=beams.selected;stats.paired+=beams.paired;
 const beats=new Map(),holds=new Map();
 for(const cue of show.lightEvents){
  if(cue.mainAccent&&cue.id==='left-outer'){
   assert.equal(show.frames[cue.a*200],255);
   if(cue.a>0)assert.equal(show.frames[(cue.a-1)*200],0);
   const ms=(cue.b-cue.a)*show.stepMs;
   holds.set(cue.a,ms);
   // Count only the preceding 100 ms. A high command is a proxy, not
   // measured light output. Ramps may persist after a release command.
   let gap=0;
   for(let f=cue.a-1;f>=0&&gap<100;f--){
     const p=f*show.channels;
     if(show.frames.subarray(p,p+12).some(value=>value>127))break;
     gap+=show.stepMs;
   }
   if(gap===0)stats.frontBusy++;
   else if(gap<100)stats.frontShortRest++;
   else stats.frontClear++;
   stats.shortestLeftMs=Math.min(stats.shortestLeftMs??Infinity,ms);
  }
  if(!Number.isFinite(cue.rhythmAnchorTime))continue;
  const list=beats.get(cue.rhythmAnchorTime)||[];
  list.push(cue);beats.set(cue.rhythmAnchorTime,list);
 }
 for(const list of beats.values()){
  if(!list.some(c=>c.mainAccent)||!list.some(c=>!c.mainAccent))continue;
  stats.sharedBeats++;
  if(list.some(c=>c.a!==list[0].a))stats.splitBeats++;
 }
 stats.leftAttacks+=holds.size;
 return holds;
}
for(const name of fixtures){
 const music=JSON.parse(read(name));
 music.semanticTimeline=timeline.build(music);
 music.musicSalience=salience.build(music.semanticTimeline);
 for(const style of ['festival','pulse','cinematic'])for(const stepMs of [15,20]){
  const options={mainBeamAccents:true,style,dance:'off',palette:'heat',seed:2025,stepMs,semanticChoreography:true};
  const a=measure(before,music,options,report.before),b=measure(after,music,options,report.after);
  for(const [frame,width] of b)if(a.has(frame)){
   report.retainedLeftAttacks++;
   if(a.get(frame)!==width)report.changedLeftDurations++;
  }
 }
}
console.log(JSON.stringify(report,null,2));
