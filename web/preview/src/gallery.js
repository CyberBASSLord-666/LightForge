import * as THREE from 'three';
import {locations} from './locations.js';

// A 22 x 26 metre photo bay. The visible walls and their rough reflection in
// the floor use the same ray/plane intersections. Keep all dimensions in world
// space so the light strips, bays and their parallax agree during a camera move.
export const galleryShader=`
 float bayStrip(float x,float width,float blur){
  return 1.-smoothstep(max(0.,width-blur),width+blur,abs(x));
 }
 vec3 bay(vec3 origin,vec3 ray,float blur){
  vec2 walls=vec2(11.,13.);
  vec2 t=(walls-sign(ray.xz)*origin.xz)/max(abs(ray.xz),vec2(.0001));
  float distanceToWall=min(t.x,t.y);
  vec3 hit=origin+ray*distanceToWall;
  float y=hit.y;
  float x=t.x<t.y?hit.z:hit.x;
  float along=abs(x);
  float width=t.x<t.y?13.:11.;
  float pitch=width/4.;
  float col=mod(x+.5*pitch,pitch)-.5*pitch;
  float rib=mod(x,.165)-.0825;
  vec3 cold=vec3(.55,.76,1.),warm=vec3(1.,.67,.41);
  vec3 c=vec3(.012,.017,.026);
  // Dark, satin wall panels with a narrow shadow gap and fluted upper band.
  float panel=1.-bayStrip(col,.050,blur);
  float flutes=cos(rib*38.08)*(1.-smoothstep(.012,.075,blur));
  float vertical=smoothstep(-.15,.86,y)*(1.-smoothstep(3.5,6.4,y));
  float gradient=exp2(-.15*(x-2.)*(x-2.));
  c+=cold*(.011+.036*gradient)*vertical*panel*(.90+.10*flutes);
  c+=cold*.010*bayStrip(col-.07,.013,blur)*vertical;
  // Diffused, recessed windows at the ends of the room. Narrow mullions
  // block the luminous glass. Keep the area behind the subject quiet.
  float u=along/width;
  float glazing=smoothstep(.52,.55,u)*(1.-smoothstep(.92,.95,u));
  float gate=bayStrip(y-2.45,1.78,blur+.04);
  float blind=bayStrip(mod(x,.48)-.24,.020,blur+.006);
  vec3 tint=x<0.?cold:mix(cold,warm,.60);
  float sky=.47*exp2(-1.35*abs(y-3.6))+.065;
  c+=tint*glazing*gate*sky*(1.-.89*blind)*(.15+.85*panel);
  float line=bayStrip(y-.24,.018,blur)*.68;
  float glow=.067*exp2(-6.*abs(y-.24));
  float rail=smoothstep(.06,.54,u)*(1.-smoothstep(.87,.98,u));
  c+=tint*(line+glow)*rail;
  float sconce=bayStrip(along-.5*width,.024,blur);
  c+=tint*bayStrip(y-2.45,1.8,blur+.09)*(sconce*1.7+.055*exp2(-3.*abs(along-.5*width)));
  c*=.72+.28*smoothstep(0.,.48,y);
  c*=1.-.7*smoothstep(.92,1.,u);
  // Long ceiling boxes provide directional cues in low, zoomed views.
  if(y>5.4&&ray.y>0.){
   vec2 ceiling=origin.xz+ray.xz*((5.4-origin.y)/ray.y);
   float lum=bayStrip(abs(ceiling.x)-3.9,.18,blur)*bayStrip(ceiling.y,10.,blur+.05);
   c=vec3(.010,.015,.023)+cold*lum*.83;
  }
  return c;
 }
`;

export function gallery(){
 // Only the interior face is visible. Even an exterior zoom can look through
 // the near wall, without ever covering the foreground car or the transport.
 const material=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{venue:{value:0}},
  vertexShader:`
   varying vec3 positionInBay;
   void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    positionInBay=p.xyz;
    gl_Position=projectionMatrix*viewMatrix*p;
   }`,
  fragmentShader:`
   varying vec3 positionInBay;
   ${galleryShader}
   ${locations}
   void main(){
    vec3 ray=normalize(positionInBay-cameraPosition);
    float blur=clamp(.62*length(fwidth(positionInBay)),.018,.18);
    #ifdef LOCATION
     gl_FragColor=vec4(location(cameraPosition,ray,blur),1.);
    #else
     gl_FragColor=vec4(bay(cameraPosition,ray,blur),1.);
    #endif
   }`
 });
 const wall=new THREE.Mesh(new THREE.BoxGeometry(22,10,26),material);
 // Let opaque car and floor pixels mask the room before shading the walls.
 wall.renderOrder=2;
 wall.position.y=4.98;wall.visible=false;
 return wall;
}
