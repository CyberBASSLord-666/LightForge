import * as THREE from 'three';

// Depth-tested shutter streaks. The particle positions can be evaluated in
// either direction from the soundtrack without maintaining a simulation.
export function rainfall(){
 const geometry=new THREE.InstancedBufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute([
  -1,0,0, 1,0,0, -1,1,0, 1,1,0
 ],3));
 geometry.setIndex([0,1,2,2,1,3]);
 const count=5400,seeds=new Float32Array(count*4);
 let state=34957;
 for(let i=0;i<seeds.length;i++){
  state=(Math.imul(1664525,state)+1013904223)>>>0;
  seeds[i]=state/4294967296;
 }
 geometry.setAttribute('seed',new THREE.InstancedBufferAttribute(seeds,4));
 geometry.instanceCount=count;
 const uniforms={filmTime:{value:0},source:{value:new THREE.Vector2()},pixelHeight:{value:1}};
 const material=new THREE.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,depthTest:true,blending:THREE.AdditiveBlending,
  side:THREE.DoubleSide,forceSinglePass:true,
  vertexShader:`
   attribute vec4 seed;
   uniform float filmTime,pixelHeight;
   uniform vec2 source;
   varying vec2 uvRain;
   varying vec3 energy;
   void main(){
    float speed=mix(5.7,8.6,seed.w);
    float y=6.4*fract(seed.z-filmTime*speed/6.4);
    vec3 p=vec3(16.*(seed.x-.5),y,18.*(seed.y-.5));
    p.x+=.21*(3.-y);
    p.z-=.06*(3.-y);
    float lengthM=min(y,speed/90.);
    float crop=smoothstep(.1,.53,p.y);
    // Remove drops under and inside the closed shell.
    float roof=1.48-.68*smoothstep(.4,2.18,abs(p.z));
    if(abs(p.x)<.93&&abs(p.z)<2.35&&p.y<roof)crop=0.;
    vec4 v=viewMatrix*vec4(p+vec3(.21,-1.,-.06)*lengthM*position.y,1.);
    float width=max(.0014,-v.z/(pixelHeight*projectionMatrix[1][1]));
    v.x+=position.x*min(width,.025);
    gl_Position=projectionMatrix*v;
    uvRain=position.xy;
    float inFocus=smoothstep(1.9,4.3,-v.z)*(1.-smoothstep(8.,19.,-v.z));
    float lobe=max(0.,-p.z-2.08);
    vec2 crossSection=(vec2(abs(p.x)-.65,p.y-.66+lobe*.13))/vec2(1.,.42);
    float pool=exp2(-dot(crossSection,crossSection)/(.045+lobe*lobe*.083));
    float head=mix(source.x,source.y,step(0.,p.x))*pool*smoothstep(0.,.4,lobe);
    energy=(vec3(.15,.22,.34)+head*vec3(.46,.71,1.))*crop*inFocus*(.22+.66*seed.w);
   }`,
  fragmentShader:`
   varying vec2 uvRain;
   varying vec3 energy;
   void main(){
    float d=2.*uvRain.y-1.;
    float a=max(0.,1.-uvRain.x*uvRain.x)*(1.-d*d);
    gl_FragColor=vec4(energy,a);
   }`
 });
 const mesh=new THREE.Mesh(geometry,material);
 mesh.name='Rain in headlight beams';
 mesh.frustumCulled=false;
 mesh.renderOrder=4;
 mesh.visible=false;
 return {mesh,update(t,spots,height,quality){
  geometry.instanceCount=quality==='high'?count:quality==='balanced'?3200:1900;
  uniforms.filmTime.value=t;uniforms.pixelHeight.value=height;
  uniforms.source.value.set(spots[0].intensity/8,spots[1].intensity/8);
 }};
}

// One randomly staggered, expanding capillary wave per patch. Suppress
// wavelengths below a projected pixel to avoid distant temporal shimmer.
export const ripples=`
#ifdef LOCATION
 uniform float rainTime;
 vec2 waterSlope(vec2 p,float footprint){
  vec2 cell=floor(p*2.6),local=fract(p*2.6)-.5;
  float phase=siteHash(cell);
  float life=fract(rainTime*(.85+.52*phase)+phase*9.);
  float distance=length(local);
  float x=(distance-life*.47);
  float envelope=exp2(-128.*x*x)*smoothstep(0.,.09,life)*(1.-smoothstep(.40,1.,life));
  float slope=sin(74.*x)*envelope;
  return slope*local/max(distance,.001)*(1.-smoothstep(.011,.036,footprint));
 }
#endif
`;
