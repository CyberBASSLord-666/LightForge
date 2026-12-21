import {BufferAttribute} from 'three';
import {layout,packed} from './occlusion-data.js';

// Bind the bake before any roof or trunk splits. Geometry batching and the
// deck's edge interpolation then carry these samples alongside the normals.
export function applyBakedOcclusion(source){
 const bytes=atob(packed),meshes=[];
 let tag=0,count=0;
 source.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const n=mesh.geometry.attributes.position.count;
  const {sourceMesh,sourceComponent}=mesh.userData;
  for(const field of [sourceMesh,sourceComponent,n])tag=(tag*33+field)>>>0;
  count+=n;
  meshes.push(mesh);
 });
 // Prevent stale vertex assignments when the model or loader order changes.
 if(tag!==layout||count!==bytes.length*2)throw Error('Highland visibility data and geometry do not match.');
 const samples=new Uint8Array(count);
 for(let i=0;i<bytes.length;i++){
  const pair=bytes.charCodeAt(i);
  samples[2*i]=(pair&15)*17;
  samples[2*i+1]=(pair>>4)*17;
 }
 let start=0;
 for(const {geometry} of meshes){
  const end=start+geometry.attributes.position.count;
  geometry.setAttribute('cavity',new BufferAttribute(samples.subarray(start,end),1,true));
  start=end;
 }
}

// No new texture, depth pass, or per-frame JS. Only indirect light is
// attenuated. The show controls actual emitter intensity independently.
export function bindBakedOcclusion(material){
 if(material.transparent||!material.isMeshStandardMaterial)return;
 const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
 material.customProgramCacheKey=()=>key+'|highland-visibility-v1';
 material.onBeforeCompile=function(shader,renderer){
  compile.call(this,shader,renderer);
  shader.vertexShader='attribute float cavity; varying float vCavity;\n'+
   shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    vCavity=cavity;`);
  shader.fragmentShader='varying float vCavity;\n'+
   shader.fragmentShader.replace('#include <aomap_fragment>',`#include <aomap_fragment>
    // Retain a little indirect bounce even in deep crevices. Polished
    // surfaces still catch grazing highlights from the studio cards.
    reflectedLight.indirectDiffuse *= 1.0 - .83 * vCavity;
    reflectedLight.indirectSpecular *= 1.0 - mix(.43,.83,material.roughness) * vCavity;
    #ifdef USE_CLEARCOAT
     clearcoatSpecularIndirect *= 1.0 - .43 * vCavity;
    #endif`);
 };
}
