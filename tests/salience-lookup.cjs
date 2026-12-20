'use strict';
const {readFileSync}=require('node:fs');
const {createRequire}=require('node:module');
const {compileFunction}=require('node:vm');
const filename=require.resolve('../web/engine/show-engine.js');

// Exercise the private lookup in the actual engine without adding a public API.
module.exports=function loadEngine(source=readFileSync(filename,'utf8')){
  const marker='root.ShowEngine=api;';
  if(!source.includes(marker))throw new Error('Cannot locate ShowEngine export');
  const instrumented=source.replace(marker,'root.lookup=nearestSalienceEvent;'+marker);
  const window={};
  compileFunction(instrumented,['window','require','module'],{filename})(window,createRequire(filename),undefined);
  return window;
};
