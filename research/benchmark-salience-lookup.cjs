'use strict';
// Run with node research/benchmark-salience-lookup.cjs in a checkout with 2.4.4 history.
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const {performance}=require('node:perf_hooks');
const loadEngine=require('../tests/salience-lookup.cjs');
const Timeline=require('../web/analysis/semantic-timeline.js');
const Salience=require('../web/analysis/salience.js');
const baselineCommit='c94a402f9368df2e80bac298c85cf30cdb064a50';
const baseline=loadEngine(execFileSync('git',['show',baselineCommit+':web/engine/show-engine.js'],{cwd:__dirname,encoding:'utf8'}));
const candidate=loadEngine();

// Whole shows use the recorded analysis fixture and the same dependencies
// for both engines. Only the synthetic lookup loop below is timed.
const music=require('../qa/release-1.6.0/actual-music-user-glass-prefix64-analysis.json');
music.semanticTimeline=Timeline.build(music);
music.musicSalience=Salience.build(music.semanticTimeline);
const recorded=[];
for(const semanticChoreography of [false,true]){
  const settings={semanticChoreography,dance:'expressive',seed:88,stepMs:semanticChoreography?15:20,offsetMs:135};
  const render=({ShowEngine})=>{
    const show=ShowEngine.generate(structuredClone(music),settings);
    return {show,bytes:ShowEngine.fseq(show,'fixture.wav')};
  };
  const expected=render(baseline),actual=render(candidate);
  assert.deepEqual(actual,expected);
  const {light,movement}=actual.show.choreography.salienceTargets;
  assert.ok(light.length+movement.length>0);
  recorded.push({settings,lights:light.length,movements:movement.length,
    fseqSha256:createHash('sha256').update(actual.bytes).digest('hex')});
}

// Mix simultaneous and separate events with unordered queries across roles.
const roles=['mix','vocals','bass','rhythm'];
const events=Array.from({length:10000},(_,i)=>({
  id:'event-'+i,time:Math.floor(i/4)*.24+[0,.01,.01,.09][i%4],
  source:roles[i%4],score:(i*79%101)/100,tier:'primary'
}));
const queries=Array.from({length:5000},(_,i)=>({time:(i*37273%60001)/100,role:roles[i%4]}));
const run=lookup=>queries.map(q=>lookup(events,q.time,q.role,.08));
const reference=run(baseline.lookup);
const samples={baseline:[],candidate:[]};
for(let round=0;round<9;round++){
  for(const name of round%2?['candidate','baseline']:['baseline','candidate']){
    const {lookup}=name==='baseline'?baseline:candidate;
    const start=performance.now(),results=run(lookup),elapsed=performance.now()-start;
    assert.deepEqual(results,reference);
    if(round>=2)samples[name].push(elapsed);
  }
}
const median=values=>values.toSorted((a,b)=>a-b)[Math.floor(values.length/2)];
console.log(JSON.stringify({scope:'Node host salience lookup only',runtime:process.version,baselineCommit,
  recorded,events:events.length,queries:queries.length,matched:reference.filter(Boolean).length,
  baselineMs:median(samples.baseline),candidateMs:median(samples.candidate),samples},null,2));
