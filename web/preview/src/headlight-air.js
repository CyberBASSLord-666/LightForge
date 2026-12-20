import * as THREE from 'three';

// Integrate single scattering along the sight line through a headlight.
// The two apertures point along -Z. A flattened beam and its downward aim
// keep the camera outside its volume, so the first face depth-tests the air
// against the car. The ground is the only obstacle ahead of the nose.
const shape=`
 uniform vec2 aim;
 const float aperture=.115;
 const float reach=4.6;
 const float spread=.39;
 const float flatten=.34;
 float widthAt(float z){return aperture+spread*z;}
`;
const vertexShader=shape+`
 varying vec3 local,world;
 void main(){
  // Map a unit box to the four sides and end caps of a truncated pyramid.
  float z=(.5-position.z)*reach;
  local=vec3(2.*position.xy*widthAt(z),z);
  vec2 offset=local.xy*vec2(1.,flatten)+aim*z;
  world=(modelMatrix*vec4(offset,-z,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }
`;
const fragmentShader=shape+`
 varying vec3 local,world;
 uniform vec3 energy;
 void main(){
  vec3 ray=normalize(world-cameraPosition);
  float w=widthAt(local.z);
  vec2 q=local.xy/w;
  // Along the ray, u = distance / width. In these coordinates the beam
  // is a unit cylinder and inverse-square falloff reduces to du / w.
  vec2 v=(ray.xy+aim*ray.z)/vec2(1.,flatten)+q*(ray.z*spread);
  float cap=ray.z>0.?0.:reach;
  float endU=abs(cap-local.z)/(max(abs(ray.z),1.e-6)*widthAt(cap));
  if(ray.y<0.){
   float t=max(world.y,0.)/(-ray.y);
   endU=min(endU,t/max(aperture,w-t*spread*ray.z));
  }
  float a=max(dot(v,v),1.e-9),b=dot(q,v);
  float root=sqrt(max(0.,b*b+a*(1.-dot(q,q))));
  vec2 u=clamp((vec2(-root,root)-b)/a,0.,endU);
  float mid=(u.x+u.y)*.5;
  vec2 center=q+v*mid,halfSpan=v*((u.y-u.x)*.5);
  // Closed integral of the smooth radial profile (1 - radius^2)^2.
  float x=1.-dot(center,center),y=-2.*dot(center,halfSpan),z=-dot(halfSpan,halfSpan);
  float scatter=(u.y-u.x)/w*(x*x+(y*y+2.*x*z)/3.+z*z*.2);
  float depth=local.z-ray.z*mid*w/max(.001,1.+mid*spread*ray.z);
  float fade=1.-smoothstep(.48*reach,reach,depth);
  float incident=dot(normalize(vec3(aim,-1.)),-ray);
  float phase=1./(1.14-.675*incident);
  gl_FragColor=vec4(energy*(scatter*fade*phase*phase),1.);
 }
`;

export function headlightAir(){
 const mesh=new THREE.Group(),geometry=new THREE.BoxGeometry();
 mesh.name='Headlight scattering';
 for(let i=0;i<2;i++){
  const material=new THREE.ShaderMaterial({
   uniforms:{aim:{value:new THREE.Vector2()},energy:{value:new THREE.Color()}},
   vertexShader,fragmentShader,transparent:true,depthTest:true,depthWrite:false,
   blending:THREE.AdditiveBlending
  });
  const volume=new THREE.Mesh(geometry,material);
  // The shader stretches the box beyond its unit bounds.
  volume.frustumCulled=false;
  volume.visible=false;
  mesh.add(volume);
 }
 return {mesh,update(headlights,night){
  mesh.visible=night;
  for(let i=0;i<2;i++){
   const lamp=headlights[i],volume=mesh.children[i];
   volume.visible=night&&lamp.intensity>0;
   if(!volume.visible)continue;
   const p=lamp.position,t=lamp.target.position,u=volume.material.uniforms;
   volume.position.copy(p);
   u.aim.value.set(t.x-p.x,t.y-p.y).divideScalar(p.z-t.z);
   u.energy.value.copy(lamp.color).multiplyScalar(.012*lamp.intensity/8);
  }
 }};
}
