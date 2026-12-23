'use strict';
// Offline trial. Freeze take selection and vary only releases of backing figures.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const E=require('../../web/engine/show-engine.js');
const {shape,verify,phraseReturns,matchReleases,lampTimes}=require('../../play/scnet-dynamics.js');

function render(music,settings,expected,options){
  const show=E.generate(music,settings);
  assert(show.validation.valid);
  assert(Buffer.from(E.fseq(show)).equals(expected),'Frozen take did not reproduce');
  const before=Uint8Array.from(show.frames);
  const changes=shape(show,music,options);
  assert.equal(verify(before,show.frames,show.lightEvents),changes.saved);
  assert(E.validate(show,music).valid);
  return {changes,bytes:Buffer.from(E.fseq(show))};
}
if(require.main===module){
  const [input,reference,output,mode]=process.argv.slice(2);
  if(process.argv.length>6||mode!==undefined&&mode!=='--match-returns')throw Error('Unknown argument');
  if(!input||!reference||!output)throw Error('Expected local analysis JSON, frozen FSEQ, new FSEQ');
  const {music,settings}=JSON.parse(fs.readFileSync(input,'utf8'));
  const {changes,bytes}=render(music,settings,fs.readFileSync(reference),{matchReturns:mode==='--match-returns'});
  fs.writeFileSync(output,bytes,{flag:'wx'});
  console.log(JSON.stringify(changes));
}
module.exports={shape,verify,render,phraseReturns,matchReleases,lampTimes};
