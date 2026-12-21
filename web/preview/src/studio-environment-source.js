// Offline automotive photo stage. All light values are linear HDR. The
// renderer ships just the prefiltered atlas, never these extra meshes.
export function createStudioEnvironmentScene(THREE) {
 const env=new THREE.Scene();
 env.background=new THREE.Color(.014,.021,.033);
 // Diffusion screens with a feathered edge and asymmetric falloff. The bright
 // edge draws a highlight along the shoulder, the dark end models curvature.
 function screen(position,target,width,height,rgb,falloff=0,divisions=1){
  const material=new THREE.ShaderMaterial({
   side:THREE.DoubleSide, toneMapped:false,
   uniforms:{radiance:{value:new THREE.Color(...rgb)},falloff:{value:falloff},divisions:{value:divisions}},
   vertexShader:`
    varying vec2 panel;
    void main(){panel=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
   `,
   fragmentShader:`
    varying vec2 panel;
    uniform vec3 radiance;
    uniform float falloff,divisions;
    void main(){
     vec2 edge=min(panel,1.-panel);
     float glow=smoothstep(0.,.035,edge.x)*smoothstep(0.,.055,edge.y);
     float seam=divisions>1.?smoothstep(0.,.047,abs(fract(panel.x*divisions+.5)-.5)):1.;
     float v=falloff>0.?panel.y:1.-panel.y;
     gl_FragColor=vec4(radiance*glow*seam*exp2(-abs(falloff)*v*v),1.);
    }
   `
  });
  const panel=new THREE.Mesh(new THREE.PlaneGeometry(width,height),material);
  panel.position.set(...position);panel.lookAt(...target);env.add(panel);
 }
 // The long dimension of the ceiling banks runs along the car (Z).
 const origin=[0,0,0];
 screen([-1.6,4.3,0],origin,8.7,2.4,[4.5,5.1,6.3],3.9);
 screen([1.28,4.2,.0],origin,9.2,.42,[8.5,9.4,11.2],.85);
 screen([2.22,4.2,.0],origin,9.2,.095,[6.7,7.8,9.6]);
 screen([4.2,1.95,.1],origin,9.8,1.62,[3.45,4.3,5.3],-4.);
 screen([-4.5,1.8,-.5],origin,10.,2.05,[3.2,3.85,4.8],4.6);
 screen([-4.5,.60,-.5],origin,9.8,.18,[1.15,1.34,1.55],.1,5);
 screen([4.5,.52,.2],origin,8.8,.16,[1.98,2.3,2.8]);
 // Warm kicker on the passenger side and a slim white strip on the nose.
 screen([3.35,1.37,4.85],origin,1.22,3.15,[4.5,3.55,2.8],1.8,2);
 screen([-.8,2.3,6.25],origin,4.3,1.55,[2.,2.9,4.5],-2.25);
 screen([-2.65,1.1,-5.45],origin,.39,3.,[5.4,5.3,5.1]);
 screen([1.36,1.96,-5.8],origin,3.7,.58,[2.4,2.8,3.25],2.);
 // Low screens sweep the front and rear doors in the three-quarter views.
 for(const x of [-1,1])for(const z of [-1,1]){
  screen([x*4.15,-.55,z*4.9],origin,4.95,.93,[1.32,1.66,2.03],-3.8);
  screen([x*4.18,-.025,z*4.95],origin,5.,.07,[1.8,2.35,2.9]);
 }
 screen([0,-2.7,0],origin,24,24,[.075,.084,.103],.35);
 return env;
}
