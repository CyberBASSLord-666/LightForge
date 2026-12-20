'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const token='12345678-1234-1234-1234-123456789abc';
function load(timer=callback=>setTimeout(callback,0),clear=clearTimeout){const window={};vm.runInNewContext(fs.readFileSync(require.resolve('../web/background/native-deux.js'),'utf8'),{window,DOMException,setTimeout:timer,clearTimeout:clear});return window.LightForgeNativeDeux;}
function bridge(states){const calls=[];return{calls,nativeDeuxStart(id,start){calls.push(['start',id,start]);return JSON.stringify({token,state:'running',progress:0});},nativeDeuxStatus(id,t){calls.push(['status',id,t]);return JSON.stringify({token,...states.shift()});},nativeDeuxCancel(id,t){calls.push(['cancel',id,t]);}};}
test('native bridge exposes only complete audio from the matching private passage',async()=>{
 const url='https://appassets.androidplatform.net/background/native/'+token+'.bin',b=bridge([{state:'running',progress:.5,message:'Following voice'},{state:'completed',progress:1,url}]),progress=[];
 const result=await load().create(b,'job')(-66150,new AbortController().signal,p=>progress.push(p.progress));
 assert.equal(result.url,url);assert.deepEqual(progress,[0,.5,1]);assert.equal(b.calls.filter(x=>x[0]==='cancel').length,0);
});
test('abort cancels the native operation and never reports a result',async()=>{
 const b=bridge([]),controller=new AbortController();await assert.rejects(load().create(b,'job')(0,controller.signal,()=>controller.abort()),{name:'AbortError'});
 assert.ok(b.calls.some(x=>x[0]==='cancel'));assert.equal(b.calls.some(x=>x[0]==='status'),false);
});
test('a stale token or external result URL cannot become source audio',async()=>{
 for(const response of [{token:'stale',state:'completed',url:'https://appassets.androidplatform.net/background/native/'+token+'.bin'},{state:'completed',url:'https://example.com/audio.bin'}]){
  const b=bridge([response]);await assert.rejects(load().create(b,'job')(0),/identity changed|Invalid native audio/);assert.ok(b.calls.some(x=>x[0]==='cancel'));
 }
});
test('native failures remain actionable and do not silently switch the model',async()=>{
 const b=bridge([{state:'failed',message:'Insufficient memory for Studio'}]);await assert.rejects(load().create(b,'job')(0),/Insufficient memory/);assert.equal(b.calls.filter(x=>x[0]==='start').length,1);
 assert.equal(load().create({},'job'),undefined);
});
test('invalid source position is rejected before starting native work',async()=>{
 const b=bridge([]);for(const position of [NaN,Infinity,1.2,-66151,44100*14400+1])await assert.rejects(load().create(b,'job')(position),/Invalid native passage position/);
 assert.equal(b.calls.length,0);
});
test('useful passage budget reaches new Android bridge and older bridges remain compatible',async()=>{
 const url='https://appassets.androidplatform.net/background/native/'+token+'.bin';
 for(const budget of [undefined,-1,1,2880]){
  const b=bridge([]);b.nativeDeuxStartWithBudget=(id,start,count)=>{b.calls.push(['budget',id,start,count]);return JSON.stringify({token,state:'completed',url});};
  await load().create(b,'job')(-66150,undefined,()=>{},budget);
  assert.deepEqual(b.calls,[['budget','job',-66150,budget===undefined?-1:budget]]);
 }
 const legacy=bridge([{state:'completed',url}]);await load().create(legacy,'job')(-66150,undefined,()=>{},3);assert.deepEqual(legacy.calls[0],['start','job',-66150]);
});
test('invalid native budget is rejected before old or new Android execution',async()=>{
 const b=bridge([]);b.nativeDeuxStartWithBudget=()=>assert.fail('Invalid budget reached Android');
 for(const budget of [null,0,-2,2881,.5,NaN,Infinity,'2'])await assert.rejects(load().create(b,'job')(0,undefined,()=>{},budget),/Invalid native passage budget/);
 assert.equal(b.calls.length,0);
});
test('Deux checks the last reconstruction sooner, then backs off until the private file is complete',async()=>{
 const delays=[],url='https://appassets.androidplatform.net/background/native/'+token+'.bin';
 const predictStates=[(14+1152/1301)/15,(14+1280/1301)/15,1,1,1,1,1,1];
 const b=bridge([...predictStates.map(progress=>({state:'running',progress})),{state:'completed',url}]);
 const result=await load((resolve,ms)=>{delays.push(ms);resolve();}).create(b,'job')(0);
 assert.equal(result.url,url);
 assert.deepEqual(delays,[500,500,100,100,100,100,100,500,500]);
 assert.equal(b.calls.filter(([action])=>action==='status').length,delays.length);
});
test('Deux abort during the final wait prevents the next status read',async()=>{
 const controller=new AbortController(),b=bridge([{state:'running',progress:1}]);
 const predict=load((resolve,ms)=>{if(ms===100)controller.abort();resolve();}).create(b,'job');
 await assert.rejects(predict(0,controller.signal),{name:'AbortError'});
 assert.equal(b.calls.filter(([action])=>action==='status').length,1);
 assert.ok(b.calls.some(([action])=>action==='cancel'));
});
test('Only a matching Deux wake polls early and it cannot supply the result',async()=>{
 const url='https://appassets.androidplatform.net/background/native/'+token+'.bin';
 const b=bridge([{state:'running',progress:1},{state:'completed',url}]);
 const timers=[],cleared=[],api=load((fn,ms)=>timers.push({fn,ms}),id=>cleared.push(id));
 const waiting=api.create(b,'job')(0);
 api.wake('stale');await new Promise(setImmediate);
 assert.equal(b.calls.length,1);
 api.wake(token);api.wake(token);await new Promise(setImmediate);
 assert.equal(b.calls.length,2);
 assert.deepEqual(cleared,[1]);
 assert.deepEqual(timers.map(t=>t.ms),[500,100]);
 // A lost notification still uses the original bounded timer.
 timers[1].fn();assert.equal((await waiting).url,url);
 api.wake(token);assert.deepEqual(cleared,[1,2]);
 assert.deepEqual(b.calls.map(call=>call[0]),['start','status','status']);
});
test('A cancelled Deux wake never polls its retired token',async()=>{
 const controller=new AbortController(),b=bridge([]),api=load(()=>1,()=>{});
 const waiting=api.create(b,'job')(0,controller.signal);
 controller.abort();api.wake(token);
 await assert.rejects(waiting,{name:'AbortError'});
 assert.equal(b.calls.some(([name])=>name==='status'),false);
});
test('Studio looks ahead only when the next passage requires inference and the bridge supports it',async()=>{
 const url='https://appassets.androidplatform.net/background/native/'+token+'.bin',b=bridge([]);
 const done=()=>JSON.stringify({token,state:'completed',url});
 b.nativeDeuxStartWithBudget=(id,start,count)=>{b.calls.push(['single',start,count]);return done();};
 b.nativeDeuxStartAdjacent=(id,start,count)=>{b.calls.push(['pair',start,count]);return done();};
 const predict=load().create(b,'job');
 for(const [n,adjacent] of [[-1,true],[1,true],[2,false],[2,1],[2,true],[40,true]])
  await predict(-66150,undefined,()=>{},n,adjacent);
 delete b.nativeDeuxStartAdjacent;
 await predict(-66150,undefined,()=>{},2,true);
 assert.deepEqual(b.calls.map(x=>x[0]),['single','single','single','single','pair','pair','single']);
 assert.deepEqual(b.calls.map(x=>x[2]),[-1,1,2,2,2,40,2]);
});
