import * as THREE from 'three';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';

// A small HDR pyramid for the light sources. Three.js still owns the final
// display transform. Combine the glow there instead of blending back into
// the multisampled vehicle buffer and resolving it a second time.
const vertexShader=`
 varying vec2 vUv;
 void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}
`;
const filterShader=`
 varying vec2 vUv;
 uniform sampler2D source;
 uniform vec2 stepUV;
 uniform bool extract;
 vec3 sampleSource(vec2 uv){
  vec3 c=texture2D(source,uv).rgb;
  if(!extract)return c;
  // A saturated red emitter has a much lower luminance than white. Select
  // highlights by their peak before downsampling so thin red lenses survive.
  float peak=max(c.r,max(c.g,c.b));
  return c*smoothstep(1.05,2.75,peak);
 }
 void main(){
  vec2 a=stepUV,b=vec2(a.x,-a.y);
  vec3 taps=sampleSource(vUv+a)+sampleSource(vUv-a)+sampleSource(vUv+b)+sampleSource(vUv-b);
  if(extract){
   gl_FragColor=vec4(taps*.25,1.);
  }else{
   // Staggered ring avoids the square corners of a repeated box filter.
   vec2 x=vec2(a.x*1.72,0.),y=vec2(0.,a.y*1.72);
   vec3 ring=sampleSource(vUv+x)+sampleSource(vUv-x)+sampleSource(vUv+y)+sampleSource(vUv-y);
   gl_FragColor=vec4(.16*taps+.09*ring,1.);
  }
 }
`;
const combine=`
 uniform sampler2D haloNear;
 uniform sampler2D haloMid;
 uniform sampler2D haloWide;
 uniform sampler2D haloFar;
 uniform float glowStrength;
 // A gentle black toe and lens falloff ahead of the display transform.
 // Scale all primaries together so signal colours stay distinct.
 vec3 expose(vec3 rgb,vec2 uv){
  vec2 offset=uv-.5;
  float peak=max(rgb.r,max(rgb.g,rgb.b));
  float exposure=.79+.50*smoothstep(.018,.39,peak);
  return rgb*exposure*(1.-.37*dot(offset,offset));
 }
 // Independent channel compression can turn a hot amber LED yellow or
 // white. Blend toward a common highlight scale for saturated emitters.
 vec3 lampTone(vec3 rgb){
  float hi=max(rgb.r,max(rgb.g,rgb.b));
  float lo=min(rgb.r,min(rgb.g,rgb.b));
  float chroma=1.-lo/max(hi,.001);
  float preserve=.79*smoothstep(.62,3.2,hi)*smoothstep(.32,.9,chroma);
  vec3 lit=rgb*toneMappingExposure;
  return mix(ReinhardToneMapping(rgb),lit/(1.+hi*toneMappingExposure),preserve);
 }
 vec3 halo(vec2 uv){
  return .21*texture2D(haloNear,uv).rgb+.29*texture2D(haloMid,uv).rgb
        +.32*texture2D(haloWide,uv).rgb+.19*texture2D(haloFar,uv).rgb;
 }
`;

export class StudioBloomPass extends OutputPass {
 constructor(){
  super();
  this.strength=.22;
  this.needsSwap=true;
  this.levels=['haloNear','haloMid','haloWide','haloFar'].map(name=>{
   const target=new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,depthBuffer:false});
   target.texture.name=name;
   this.uniforms[name]={value:target.texture};
   return target;
  });
  this.uniforms.glowStrength={value:this.strength};
  this.material.fragmentShader=combineHeader(this.material.fragmentShader);
  this.material.depthTest=false;
  this.material.depthWrite=false;
  this.filter=new THREE.ShaderMaterial({
   name:'HighlandLampFilter',depthTest:false,depthWrite:false,blending:THREE.NoBlending,
   uniforms:{source:{value:null},stepUV:{value:new THREE.Vector2()},extract:{value:true}},
   vertexShader,fragmentShader:filterShader
  });
  this.quad=new FullScreenQuad(this.filter);
 }
 setSize(width,height){
  for(const target of this.levels){
   width=Math.max(1,Math.ceil(width/2));height=Math.max(1,Math.ceil(height/2));
   target.setSize(width,height);
  }
 }
 render(renderer,write,read){
  const u=this.filter.uniforms;
  let input=read;
  for(const level of this.levels){
   u.source.value=input.texture;
   u.extract.value=input===read;
   const r=u.extract.value?.5:.83;
   u.stepUV.value.set(r/input.width,r/input.height);
   renderer.setRenderTarget(level);
   this.quad.render(renderer);
   input=level;
  }
  this.uniforms.glowStrength.value=this.strength;
  super.render(renderer,write,read);
 }
 dispose(){
  for(const target of this.levels)target.dispose();
  this.filter.dispose();this.quad.dispose();super.dispose();
 }
}

function combineHeader(source){
 const sample='gl_FragColor = texture2D( tDiffuse, vUv );';
 const mapping='ReinhardToneMapping( gl_FragColor.rgb )';
 if(!source.includes(sample)||!source.includes(mapping))throw Error('The preview output shader has changed.');
 return source.replace('void main()',combine+'\nvoid main()')
  .replace(mapping,'lampTone(gl_FragColor.rgb)')
  .replace(sample,sample+'\n gl_FragColor.rgb=expose(gl_FragColor.rgb+glowStrength*halo(vUv),vUv);');
}
