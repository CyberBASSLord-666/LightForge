/* A stage forecast based only on freshly computed passages of the live job.
 * Never mix cached reads, elapsed time before reconnection or different models. */
(function(root){
 'use strict';
 function create(){
  let prior=null,rates=[],lastFresh=0;
  function update(job,p,now){
   const total=p.passageCount,done=p.passagesCompleted,reused=p.restoredPassages??0;
   const stage=p.analysisStage||p.stage;
   if(!['separation','voice'].includes(stage)||![total,done,reused].every(Number.isSafeInteger)||
      done<0||done>total||reused<0||reused>done||!Number.isFinite(now))return null;
   if(!prior||prior.job!==job||prior.stage!==stage||prior.total!==total||
      done<prior.done||reused<prior.reused||now<prior.now){
    rates=[];lastFresh=0;prior={job,stage,total,done,reused,now};return null;
   }
   if(done>prior.done){
    const elapsed=now-prior.now,count=done-prior.done;
    // Android may coalesce several updates or deliver a batch of results at once.
    if(reused===prior.reused&&elapsed>=count*150&&elapsed<1200000){
     rates.push(elapsed/count);if(rates.length>9)rates.shift();lastFresh=now;
    }
    prior={job,stage,total,done,reused,now};
   }
   if(done===total||rates.length<2)return null;
   const sorted=[...rates].sort((a,b)=>a-b),middle=sorted[Math.floor(sorted.length/2)];
   if(now-lastFresh>Math.max(90000,3*middle))return null;
   const remaining=total-done,elapsed=now-prior.now;
   const low=Math.max(1000,.8*sorted[Math.floor(sorted.length*.25)]*remaining-elapsed);
   const high=1.25*sorted[Math.floor(sorted.length*.75)]*remaining-elapsed;
   if(high<=low)return null;
   return {low,high,stage};
  }
  return {update};
 }
 const api={create};if(typeof module!=='undefined')module.exports=api;else root.PassageEstimate=api;
})(globalThis);
