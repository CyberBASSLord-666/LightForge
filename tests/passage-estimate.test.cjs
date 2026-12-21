const test=require('node:test'),assert=require('node:assert/strict');
const {create}=require('../web/passage-estimate.js');
const info=(done,reused=0,stage='separation')=>({analysisStage:stage,passageCount:10,passagesCompleted:done,restoredPassages:reused});
test('forecast uses the live stage and excludes cache hits and reconnect gaps',()=>{
 const p=create();
 assert.equal(p.update(1,info(0),0),null);
 assert.equal(p.update(1,info(1),2000),null);
 assert.equal(p.update(1,info(4,3),2300),null);
 assert.deepEqual(p.update(1,info(5,3),4300),{low:8000,high:12500,stage:'separation'});
 assert.equal(p.update(1,info(5,3),100000),null);
 assert.equal(p.update(1,info(8,3,'voice'),101000),null);
 assert.equal(p.update(2,info(8),103000),null);
 assert.equal(p.update(2,info(10),105000),null);
});
test('forecast rejects stale jobs, invalid counters and mixed cache batches',()=>{
 const p=create();
 for(let i=0;i<=4;i++)assert.equal(p.update(42,info(i*2,i),i*1100),null);
 for(const invalid of [info(-1),info(12),info(1,3),info(1,0,'generate'),info(NaN)])assert.equal(p.update(42,invalid,50000),null);
});
