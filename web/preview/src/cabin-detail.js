// All dimensions follow the Highland's metre-scaled upholstery. Shade the
// existing batched surfaces before lighting, including the six RGB bounces.
const shared=`
 varying vec3 cabinPoint;

 // Integrate the thin lines over a pixel, even when the whole cabin is visible.
 float cabinLine(float d,float radius){
  float w=clamp(fwidth(d),.00015,.08);
  return clamp(.5+(radius-abs(d))/w,0.,min(1.,2.*radius/w));
 }
 float topstitch(float d,float along){
  float phase=along/.005;
  float resolved=1.-smoothstep(.22,.53,fwidth(phase));
  float thread=mix(.72,smoothstep(.07,.22,abs(fract(phase)-.5)),resolved);
  return cabinLine(d,.00072)*thread;
 }
 float grain(vec3 p){
  vec3 cell=p*740.;
  vec3 footprint=fwidth(cell);
  float visibility=1.-smoothstep(.52,1.27,max(max(footprint.x,footprint.y),footprint.z));
  vec3 h=fract(floor(cell)*vec3(.1031,.11369,.13787));
  h+=dot(h,h.yzx+33.33);
  return (fract((h.x+h.y)*h.z)-.5)*visibility;
 }
`;
const leather=`
 vec3 p=cabinPoint;
 float x=abs(p.x);
 bool rear=p.z>.46;
 bool cushion=p.z<(rear?.975:.116)&&p.y<.56;
 float side=abs(x-(rear?.335:.375));
 float s=cushion?p.z-(rear?.503:-.355):p.y-(rear?.454:.405);
 float rise=cushion?1.-smoothstep(.01,.32,s):smoothstep(.26,.40,s);
 float halfWidth=(rear?.128:.150)+rise*(cushion?.038:.014);
 float yEnd=cushion?.44:.489;
 float zone=smoothstep(-.003,.036,s)*(1.-smoothstep(yEnd-.018,yEnd+.01,s));
 float edge=side-halfWidth;
 float center=(1.-smoothstep(-.012,.009,edge))*zone;

 // Follow the cushion and shoulder segments, leaving the headrests smooth.
 float fold=zone*cabinLine(edge,.0033);
 float welt=zone*topstitch(edge-.008,s);
 float crossSeam=s-(cushion?(rear?.128:.161):(rear?.282:.295));
 fold+=center*cabinLine(crossSeam,.0023);
 welt+=center*topstitch(crossSeam-.006,x);
 float shade=1.-.26*zone*smoothstep(-.008,.012,edge);
 shade*=1.-zone*.37*exp2(-4100.*edge*edge);
 shade*=1.-center*.22*exp2(-3100.*crossSeam*crossSeam);
 shade*=1.-.70*fold;

 // Micro-perforations in the inset panels. Blend towards their average
 // coverage at a distance to keep them from crawling during camera moves.
 vec2 holeUV=vec2(x,s)/.004;
 float footprint=max(fwidth(holeUV.x),fwidth(holeUV.y));
 float hole=1.-smoothstep(.105,.205,length(fract(holeUV)-.5));
 float perforation=center*mix(hole,.075,smoothstep(.18,.62,footprint));
 float g=grain(p);
 diffuseColor.rgb*=shade*(1.0-.72*perforation+.12*g);
 diffuseColor.rgb+=vec3(.11,.118,.124)*welt;
 roughnessFactor=clamp(.57+.13*center+.12*g+.085*perforation,.42,.88);
`;
const trim=`
 vec3 p=cabinPoint;
 float x=abs(p.x);
 // Brushed sliding console between the phone tray and padded armrest.
 float panel=step(x,.116)*step(.53,p.y)*(1.-step(.602,p.y))
            *step(-.548,p.z)*(1.-step(-.179,p.z));
 float rail=cabinLine(x-.100,.0023)*panel;
 float lip=cabinLine(p.z+.337,.002)*panel*(1.-smoothstep(.092,.099,x));
 float g=grain(p);
 float pad=step(x,.109)*step(.634,p.y)*step(-.215,p.z)*(1.-step(.19,p.z));
 vec2 corner=abs(p.xz-vec2(0.,-.012))-vec2(.071,.159);
 float distanceToEdge=length(max(corner,vec2(0.)))+min(max(corner.x,corner.y),0.)-.014;
 float seam=pad*topstitch(distanceToEdge,p.x+p.z);
 float fabric=smoothstep(.823,.836,p.y)*(1.-smoothstep(.87,.883,p.y))
             *smoothstep(-.82,-.77,p.z)*(1.-smoothstep(-.692,-.663,p.z));
 float weave=(p.x+p.z*.6)*430.;
 float ribs=cos(6.2831853*weave)*(1.-smoothstep(.22,.5,fwidth(weave)));
 diffuseColor.rgb*=.71+.24*pad+.64*panel+.11*g;
 diffuseColor.rgb+=fabric*vec3(.042,.036,.032)*(1.+.23*ribs);
 diffuseColor.rgb+=vec3(.13)*seam+vec3(.125,.131,.149)*(rail+lip);
 roughnessFactor=mix(.66+.12*g,.34,panel);
 metalnessFactor=panel*.52;
`;

function finish(material,isSeat){
 const before=material.onBeforeCompile,key=material.customProgramCacheKey();
 material.customProgramCacheKey=()=>key+(isSeat?'|seat':'|trim');
 material.onBeforeCompile=function(shader,renderer){
  before.call(this,shader,renderer);
  shader.vertexShader='varying vec3 cabinPoint;\n'+shader.vertexShader.replace(
   '#include <begin_vertex>','#include <begin_vertex>\n cabinPoint=position;');
  shader.fragmentShader=shared+shader.fragmentShader.replace(
   '#include <lights_physical_fragment>',(isSeat?leather:trim)+'\n#include <lights_physical_fragment>');
 };
}

// The model already contains the individual metal letters and knurled
// scroll controls. Pick their vertices in the shared black trim batch,
// preserving the surrounding airbag and wheel rim.
function wheelInlays(material){
 const before=material.onBeforeCompile,key=material.customProgramCacheKey();
 material.customProgramCacheKey=()=>key+'|wheel-inlays';
 material.onBeforeCompile=function(shader,renderer){
  before.call(this,shader,renderer);
  const varying='varying float cabinMetal;\n';
  shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec3 hub=position-vec3(-.375,.868,-.393);
   bool lettering=all(lessThan(abs(hub),vec3(.034,.004,.004)));
   vec3 roller=vec3(abs(hub.x)-.097,hub.y+.002,hub.z+.016);
   bool button=dot(roller,roller)<.00815*.00815;
   cabinMetal=lettering?1.:(button?.24:0.);`);
  shader.fragmentShader=varying+shader.fragmentShader.replace('#include <lights_physical_fragment>',`
   diffuseColor.rgb+=cabinMetal*vec3(.38,.40,.42);
   roughnessFactor-=cabinMetal*.18;
   metalnessFactor+=cabinMetal*.51;
   #include <lights_physical_fragment>`);
 };
}

export function finishCabin(root){
 const seen=new Set();
 root.traverse(o=>{
  // The cabin bounce attributes identify the seats, door panels and dash.
  // The steering inlays are moulded into the shared black trim instead.
  if(!o.isMesh||o.userData.lamp||seen.has(o.material))return;
  if(o.geometry.attributes.cabinA)finish(o.material,o.material.name==='Ln7Mtl');
  else if(o.name==='Static_Georimblurlfsub01Mtl'&&o.castShadow&&!o.material.vertexColors)wheelInlays(o.material);
  else return;
  seen.add(o.material);
 });
}
