// The back wall, the part of the sky visible in the clearcoat and the floor
// all share world-space landmarks. Blur is a projected footprint in metres.
export const locations=`
#ifdef LOCATION
 float siteHash(vec2 v){
  vec3 f=fract(v.xyx*vec3(.1031,.0973,.1077));
  f+=dot(f,f.zxy+31.32);
  return fract((f.x+f.z)*f.y);
 }
 float siteLine(float x,float width,float aa){
  return 1.-smoothstep(max(0.,width-aa),width+aa,abs(x));
 }
 vec3 blueHour(vec3 origin,vec3 ray,float blur){
  // Intersect a distant circle of buildings beyond the bridge. A cylinder
  // avoids a cubemap seam while orbiting either end of the street.
  vec2 d=ray.xz;
  float a=max(.00001,dot(d,d)),b=dot(d,origin.xz);
  float t=(sqrt(max(0.,b*b+a*(4900.-dot(origin.xz,origin.xz))))-b)/a;
  vec3 p=origin+ray*t;
  float u=(atan(p.x,p.z)*.15915494+.5)*28.;
  float y=p.y+10.;
  vec3 sky=vec3(.056,.087,.175)*exp2(-.091*max(0.,y-8.))+vec3(.009,.015,.038);
  // Beyond the first row, stagger a second row of smaller, hazier towers.
  vec2 farGrid=vec2(u*1.62+1.3,y);
  float farId=floor(farGrid.x);
  float farTop=16.5+20.*siteHash(vec2(farId,4.));
  float farBank=siteLine(fract(farGrid.x)-.5,.42,.04)*(1.-smoothstep(farTop-.9,farTop+.9,y));
  vec2 farCell=floor(vec2(farGrid.x*12.,1.57*y));
  float speckle=smoothstep(.71,.97,siteHash(farCell));
  sky=mix(sky,vec3(.026,.038,.079)+vec3(.069,.064,.047)*speckle,farBank*.69);
  float aa=min(1.1,.11+blur*5.);
  float block=floor(u),local=fract(u);
  float h=siteHash(vec2(block,83.));
  float roof=12.+h*h*28.;
  float mast=siteLine(local-.38,.005,.009+blur*.06)*(1.-smoothstep(roof+1.6,roof+1.7,y));
  float box=siteLine(local-.61,.195,.011+blur*.05)*(1.-smoothstep(roof+.70-aa,roof+.70+aa,y));
  float face=siteLine(local-.5,.39+.065*h,min(.17,aa*.044))*(1.-smoothstep(roof-aa,roof+aa,y));
  face=max(face,max(box,mast));
  // Narrower receding side windows, intermittently lit occupied floors
  // and dark mullions keep this silhouette readable at preview sizes.
  float side=smoothstep(.716,.723,local);
  float count=mix(12.,17.,h);
  vec2 cell=vec2(block*19.+(local+max(0.,local-.72)*1.62)*count,y*(.79+.20*h));
  vec2 index=floor(cell);
  float on=siteHash(index),bank=siteHash(vec2(block,index.y));
  vec2 grid=abs(fract(cell)-.5);
  float glass=siteLine(grid.x,.35,.054+.16*aa)*siteLine(grid.y,.26,.045+.15*aa);
  float blind=siteLine(grid.x,.036,.048+.09*aa);
  float pane=siteLine(grid.y-.21,.031,.032+.092*aa);
  float lit=glass*smoothstep(.50,.92,on)*mix(.068,1.04,bank);
  lit*=(1.-.64*blind)*(1.-.49*pane)*(1.-smoothstep(roof-1.,roof-.5,y));
  vec3 glow=mix(vec3(.18,.54,.97),vec3(1.,.58,.23),smoothstep(.55,.88,h));
  glow=mix(glow,vec3(1.,.76,.41),smoothstep(.56,.98,bank)*.68);
  vec3 building=vec3(.008,.016,.038)+.53*glow*lit;
  building+=vec3(.004,.009,.017)*glass*(.34+bank);
  building*=1.-.39*side;
  building+=vec3(.018,.044,.095)*siteLine(local-.72,.014,.013+blur*.05);
  building+=vec3(.029,.038,.064)*exp2(-.23*max(0.,y-8.));
  building+=vec3(.82,.06,.023)*siteLine(local-.25,.018,.02)*siteLine(y-roof+.32,.12,aa);
  return mix(sky,building,face);
 }
 vec3 street(vec3 origin,vec3 ray,float x,float y,float blur){
  vec3 c=blueHour(origin,ray,blur);
  float aa=blur+.012;
  float column=mod(x+3.05,6.1)-3.05;
  vec3 led=mix(vec3(.42,.69,1.),vec3(1.,.48,.19),step(0.,x-column+.001));
  float span=siteLine(y-.74,.31,aa);
  float mullion=siteLine(mod(x+.93,1.86)-.93,.012,aa);
  c*=1.-span*mullion*.70;
  c=mix(c,vec3(.012,.023,.043),span*.9);
  c+=led*siteLine(y-.91,.024,aa)*.21;
  c*=1.-siteLine(column,.063,aa)*siteLine(y-1.27,1.3,aa)*.75;
  c*=1.-.82*siteLine(y-2.661,.068,aa)*siteLine(column,.47,aa);
  float strip=siteLine(y-2.57,.027,aa)*siteLine(column,.43,aa);
  vec2 distance=vec2(column,y-2.57);
  float halo=exp2(-3.4*length(distance*vec2(.64,1.)));
  float down=exp2(-1.66*abs(column))*siteLine(y-1.5,1.,.38);
  c+=led*(2.6*strip+.27*halo+.052*down);
  c+=vec3(.027,.068,.12)*exp2(-abs(y-.45)*1.58);
  if(y<.52+aa){
   float reflective=siteLine(mod(x+.91,1.82)-.91,.26,aa)*siteLine(y-.31,.055,aa);
   vec3 concrete=vec3(.019,.027,.04)*(.74+.3*siteHash(floor(vec2(x,y)*11.)));
   concrete+=led*(.029*exp2(-abs(column)*1.36)+.47*reflective);
   c=mix(concrete,c,smoothstep(.52-aa,.52+aa,y));
  }
  // Horizontal stratification of mist increases the optical path close to
  // the road. Scattered sodium light follows the physical lamp spacing.
  return c*mix(.70,1.,smoothstep(.12,2.1,y));
 }
 vec3 garage(vec3 origin,vec3 ray,float x,float y,float blur){
  float a=blur+.009;
  vec3 cold=vec3(.57,.79,1.),warm=vec3(1.,.62,.31);
  float column=mod(x+2.62,5.24)-2.62;
  float edge=abs(column);
  float glow=exp2(-.34*column*column);
  vec3 c=vec3(.015,.027,.046)+cold*(.024+.14*glow)*smoothstep(.21,3.3,y);
  // Deep openings onto the lower deck, handrail and vertical conduits.
  float slot=siteLine(y-1.68,.69,a)*siteLine(column,2.44,a);
  c=mix(c,vec3(.003,.009,.017)+cold*.016*glow,slot);
  c+=warm*slot*siteLine(y-2.,.026,a)*siteLine(mod(x+.9,1.8)-.9,.52,a)*.27;
  c*=1.-.87*siteLine(y-1.35,.025,a);
  c+=cold*siteLine(y-1.38,.01,a)*.096;
  float columnMask=siteLine(edge-2.62,.38,a);
  float stripe=siteLine(y-1.03,.16,a);
  vec3 pillar=vec3(.116,.123,.142)*(.33+.67*smoothstep(.1,3.1,y));
  pillar=mix(pillar,vec3(.53,.21,.032),stripe*.64);
  pillar*=mix(.42,1.,smoothstep(2.34-a,2.34+a,edge));
  c=mix(c,pillar,columnMask);
  float seam=siteLine(mod(x+.55,1.1)-.55,.006,a);
  c*=1.-.32*seam;
  c+=cold*glow*(.048+.57*exp2(-4.*abs(y-2.94)));
  c+=cold*4.5*siteLine(y-2.94,.048,a)*siteLine(column,1.02,a);
  c*=.58+.42*smoothstep(0.,.72,y);
  // Column kick guards, overhead conduit and brackets share the pier pitch.
  float guard=siteLine(y-.31,.34,a)*columnMask;
  c=mix(c,vec3(.016,.019,.023),guard);
  float bolt=siteLine(edge-2.43,.019,a)*siteLine(y-.46,.019,a);
  c+=bolt*.15;
  float bend=siteLine(y-2.65,.038,a);
  float bracket=siteLine(mod(x+.65,1.3)-.65,.029,a);
  c=mix(c,vec3(.142,.045,.020)*(.64+.36*glow),bend*.94);
  c*=1.-bracket*siteLine(y-2.65,.12,a)*.75;
  float pit=siteHash(floor(vec2(x,y)*39.));
  float stain=siteHash(floor(vec2(x,y)*6.));
  c*=1.+(.19*(pit-.5)+.051*(stain-.5))*(1.-smoothstep(.03,.15,a));
  if(y>3.28&&ray.y>0.){
   vec2 uv=origin.xz+ray.xz*((3.28-origin.y)/ray.y);
   vec2 grid=mod(uv+vec2(1.85,2.62),vec2(3.7,5.24))-vec2(1.85,2.62);
   float rail=siteLine(grid.x,.049,a)*siteLine(grid.y,1.64,a);
   float beam=siteLine(abs(grid.y)-2.62,.18,a);
   c=vec3(.034,.043,.063)*(1.-.68*beam)+cold*(3.4*rail+.11*exp2(-2.*length(grid)));
   float tube=siteLine(abs(grid.x)-1.38,.048,a)*(1.-beam);
   c=mix(c,vec3(.137,.052,.029),tube);
   c+=.11*siteLine(abs(grid.x)-1.35,.012,a)*(1.-beam);
  }
  return c;
 }
 vec3 softboxes(float x,float y,float width,float blur){
  // A continuous cyclorama flanked by diffusers with vertical black flags.
  float a=abs(x)/width;
  vec3 c=mix(vec3(.34,.32,.31),vec3(.11,.13,.17),smoothstep(.12,4.8,y));
  float panel=siteLine(a-.73,.14,.016+blur/width);
  float edge=siteLine(a-.93,.057,.006+blur/width);
  float feather=siteLine(y-2.4,2.25,.42+blur);
  vec3 tint=x>0.?vec3(.75,.88,1.):vec3(1.,.89,.74);
  c*=1.-.88*edge*feather;
  c+=tint*feather*(.98*panel+.19*exp2(-6.8*abs(a-.74)));
  c+=tint*1.67*siteLine(y-4.8,.22,blur+.07);
  return mix(vec3(.36,.34,.32),c,smoothstep(.0,1.33,y));
 }
 uniform float venue;
 vec3 location(vec3 origin,vec3 ray,float blur){
  const vec2 walls=vec2(11.,13.);
  vec2 t=(walls-sign(ray.xz)*origin.xz)/max(abs(ray.xz),vec2(.0001));
  vec3 hit=origin+ray*min(t.x,t.y);
  float x=t.x<t.y?hit.z:hit.x;
  if(venue<1.5)return street(origin,ray,x,hit.y,blur);
  if(venue<2.5)return garage(origin,ray,x,hit.y,blur);
  return softboxes(x,hit.y,t.x<t.y?13.:11.,blur);
 }
#endif
`;

export function locationIndex(stage){
 return stage==='rain'?1:stage==='garage'?2:stage==='softbox'?3:0;
}

// Existing stages keep their compact shader. Compile one additional program
// for all three photographic environments on their first use.
export function selectLocation(material,uniform,venue){
 uniform.value=venue;
 if(Boolean(material.defines.LOCATION)===Boolean(venue))return;
 if(venue)material.defines.LOCATION=1;
 else delete material.defines.LOCATION;
 material.needsUpdate=true;
}
