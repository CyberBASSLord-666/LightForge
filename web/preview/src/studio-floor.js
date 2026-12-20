import * as THREE from 'three';

// One opaque receiver for the directional shadow, soft tire contacts and
// lamp spill. Distances are in the rig's metre coordinates. The ground uses
// estimated optical footprints and never changes the emitted show channels.
const vertex=THREE.ShaderLib.shadow.vertexShader
 .replace('void main()', 'varying vec3 vWorld;\nvoid main()')
 .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vWorld=(modelMatrix*vec4(transformed,1.)).xyz;');
const fragment=`
 #include <common>
 #include <packing>
 #include <bsdfs>
 #include <lights_pars_begin>
 #include <shadowmap_pars_fragment>
 #include <shadowmask_pars_fragment>
 varying vec3 vWorld;
 uniform vec3 horizon;
 uniform float night;
 uniform vec4 front;
 uniform vec2 back;
 uniform vec4 turn;
 uniform vec2 rearPosition;
 uniform vec2 nosePosition;
 uniform vec2 reversePosition;
 uniform float rearSignalX;
 uniform float reverseLight;

 float radial(vec2 d){return exp2(-dot(d,d));}
 float contact(vec2 p){
  vec2 foot=abs(p);
  float chassis=radial(max(foot-vec2(.54,1.54),vec2(0.))*vec2(2.6,1.48));
  vec2 wheel=foot-vec2(.79,1.44);
  float tires=radial(wheel*vec2(5.,3.0))+.6*radial(wheel*vec2(10.,7.));
  return clamp(1.-.89*chassis-.55*tires,.055,1.);
 }
 // Evaluate the pair in one operation. The centreline does not exchange
 // left and right when the viewer moves between the front and rear.
 float pairSpill(vec2 p,float separation,float width,float lengthScale,vec2 intensity){
  vec2 x=(vec2(p.x)+vec2(separation,-separation))*width;
  float z=p.y*lengthScale;
  return dot(exp2(-x*x-z*z),intensity);
 }
 // Project an optic's virtual image below the floor onto the ground.
 // A rough horizontal surface stretches this reflection towards the viewer.
 float glint(vec2 p,vec2 lamp,float height,float direction){
  vec2 view=cameraPosition.xz-lamp;
  view/=max(.001,length(view));
  vec2 ray=(cameraPosition.xz-lamp)*height/(cameraPosition.y+height);
  vec2 delta=p-lamp-ray;
  vec2 spot=vec2(dot(delta,vec2(-view.y,view.x))*5.,dot(delta,view)*1.24);
  return radial(spot)*smoothstep(.03,.68,direction*view.y);
 }
 float reflection(vec2 p,vec2 anchor,float height,float direction,vec2 levels){
  return glint(p,vec2(-anchor.x,anchor.y),height,direction)*levels.x
        +glint(p,anchor,height,direction)*levels.y;
 }
 vec3 pool(vec2 p){
  vec3 white=vec3(.66,.83,1.);
  vec3 amber=vec3(1.,.26,.018);
  vec3 red=vec3(1.,.006,.012);
  float ahead=-p.y+nosePosition.y;
  float behind=p.y-rearPosition.y;
  vec3 light=vec3(0.);
  if(ahead>-.52){
   float beam=pairSpill(vec2(p.x,ahead-2.1),nosePosition.x,.92,.37,front.xy);
   float signature=pairSpill(vec2(p.x,ahead-.24),nosePosition.x,2.55,1.33,front.zw);
   float signal=pairSpill(vec2(p.x,ahead-.24),.80,2.62,1.35,turn.xy);
   vec2 beams=max(front.xy,front.zw*.22);
   float streak=reflection(p,nosePosition,.66,-1.,beams);
   float blink=reflection(p,vec2(.8,nosePosition.y),.64,-1.,turn.xy);
   light=(white*(.15*beam+.044*signature+.31*streak)+amber*(.135*signal+.24*blink))*smoothstep(-.52,.22,ahead);
  }else if(p.y>1.45){
   float tail=pairSpill(vec2(p.x,behind-.57),rearPosition.x,1.71,.98,back.xy);
   float signal=pairSpill(vec2(p.x,behind-.34),rearSignalX,2.74,1.42,turn.zw);
   float reverse=pairSpill(vec2(p.x,p.y-reversePosition.y-.78),reversePosition.x,2.24,.88,vec2(reverseLight));
   float streak=reflection(p,rearPosition,rearSignalX<.5?.37:.87,1.,back);
   float blink=reflection(p,vec2(rearSignalX,rearPosition.y),rearSignalX<.5?.37:.85,1.,turn.zw);
   float clear=reflection(p,reversePosition,.36,1.,vec2(reverseLight));
   light=(red*(.108*tail+.31*streak)+amber*(.14*signal+.24*blink)
        +white*(.10*reverse+.24*clear))*smoothstep(1.45,2.5,p.y);
  }
  return light;
 }
 void main(){
  vec2 p=vWorld.xz;
  float radius=length(p);
  vec3 c=horizon;
  if(radius<18.){
   // Cool cyclorama with a soft band of reflected light beyond the car.
   vec3 slate=mix(vec3(.018,.028,.047),vec3(.004,.008,.017),night);
   vec3 bounce=mix(vec3(.081,.139,.211),vec3(.009,.020,.043),night);
   float backdrop=smoothstep(1.6,8.7,radius)*(1.-smoothstep(9.,18.,radius));
   c=mix(slate,bounce,backdrop);
   c+=mix(vec3(.024,.027,.032),vec3(.003,.004,.008),night)*radial(p*vec2(.32,.26));
   c=mix(c,horizon,smoothstep(9.,18.,radius));
   if(radius<9.){
    float shadow=mix(.72,1.,getShadowMask());
    c=(c*shadow+pool(p)*(1.-smoothstep(7.,9.,radius)))*contact(p);
   }
  }
  gl_FragColor=vec4(c,1.);
 }
`;

export function studioFloor(){
 const uniforms=THREE.UniformsUtils.merge([THREE.UniformsLib.lights,{
  horizon:{value:new THREE.Color()},night:{value:0},
  front:{value:new THREE.Vector4(0,0,0,0)},back:{value:new THREE.Vector2()},
  turn:{value:new THREE.Vector4(0,0,0,0)},reverseLight:{value:0},
  nosePosition:{value:new THREE.Vector2(.65,-2.1)},reversePosition:{value:new THREE.Vector2(.42,2.1)},
  rearPosition:{value:new THREE.Vector2(.6,2.13)},rearSignalX:{value:.75}
 }]);
 const material=new THREE.ShaderMaterial({name:'Highland studio floor',lights:true,uniforms,
  vertexShader:vertex,fragmentShader:fragment});
 const mesh=new THREE.Mesh(new THREE.PlaneGeometry(130,130),material);
 mesh.rotation.x=-Math.PI/2;mesh.position.y=-.006;mesh.receiveShadow=true;
 return {
  mesh,
  stage(night,background){uniforms.night.value=night?1:0;uniforms.horizon.value.copy(background);},
  update(lights,rig,beams){
   const a=rig.lightingAnchors,lower=rig.usesFasciaTails();
   const pos=lower?a.fasciaTail[0]:a.tail[0];
   uniforms.rearPosition.value.set(Math.abs(pos.x),pos.z);
   uniforms.rearSignalX.value=lower?.48:.76;
   uniforms.nosePosition.value.set(Math.abs(a.headlights[0].x),a.headlights[0].z);
   uniforms.reversePosition.value.set(Math.abs(a.reverse[0].x),a.reverse[0].z);
   uniforms.front.value.set(beams[0].intensity/8,beams[1].intensity/8,lights[4]||0,lights[5]||0);
   const brake=(lights[24]||0)*Math.max(0,Math.cos(rig.parts.trunk.rotation.x));
   const left=lights[25]||0,right=lights[26]||0;
   const shared=lower?Math.max(left,right):0;
   uniforms.back.value.set(Math.max(brake,left,shared),Math.max(brake,right,shared));
   uniforms.turn.value.set(lights[12]||0,lights[13]||0,lights[22]||0,lights[23]||0);
   uniforms.reverseLight.value=lights[27]||0;
  }
 };
}
