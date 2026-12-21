import {BufferAttribute} from 'three';

// Guide centre lines and half widths measured on the original Highland mesh,
// in millimetres from the model origin. Mirror the optical coordinates rather
// than the geometry so the two assemblies share the same moulding detail.
const tail=guide([[415,901,2],[493,907,4],[617,910,6],[678,909,8],[699,906,10],
 [714,897,12],[726,880,13],[738,847,14],[745,819,15],[744,808,12],
 [717,804,9],[666,806,7],[582,807,6],[547,814,2]]);
const indicator=guide([[400,894,2],[488,899,4],[605,899,5],[643,898,5],[675,896,5],
 [687,892,5],[695,886,6],[707,868,6],[716,849,6],[724,815,6]]);
// Project the J-shaped diffuser onto its own diagonal plane as it wraps
// the fender. A front projection alone would bunch the ribs at the corner.
const signature=guide([[345,607,2],[421,616,4],[501,621,4],[560,624,5],
 [582,623,6],[605,618,7],[673,624,7],[736,630,7],[760,636,8],
 [785,646,9],[813,663,11],[851,686,11],[891,705,2]]);

// Cache the arc lengths and unit tangents once per guide. Projecting the
// vertices at load time avoids adding curve searches to the pixel shader.
function guide(points){
 let offset=0;
 return points.slice(1).map(([x,y,w],i)=>{
  const [x0,y0,w0]=points[i];
  const length=Math.hypot(x-x0,y-y0);
  const segment={x0,y0,w0,length,offset,dx:(x-x0)/length,dy:(y-y0)/length,dw:(w-w0)/length};
  offset+=length;
  return segment;
 });
}
function followGuide(path,x,y){
 let best=Infinity,along=0,depth=0;
 for(const {x0,y0,w0,length,offset,dx,dy,dw} of path){
  const t=Math.min(length,Math.max(0,(x-x0)*dx+(y-y0)*dy));
  const u=x-x0-t*dx,v=y-y0-t*dy,d=u*u+v*v;
  if(d<best){
   best=d;
   along=offset+t;
   depth=(v*dx-u*dy)/(w0+t*dw);
  }
 }
 return [along/7.5,depth];
}

function coordinates(id,x,y,z){
 switch(id){
  // Outer projector and the four reflector bays sharing one inner command.
  case 1:case 2:return [(x-763)/51,(y-666-(x-763)*.25)/36];
  case 3:case 4:return [(x-486)/54,(y-617-(x-487)*.204)/Math.max(6,(x-455)*.112)];
  case 5:case 6:return followGuide(signature,.72*x+.68*(2200+z),y);
  case 13:case 14:return [x/7.5,(y-597-(x-468)*.063)/8];
  case 23:case 24:return followGuide(indicator,x,y);
  case 25:return [x/8,(y-1109.5)/4.5];
  case 26:case 27:return followGuide(tail,x,y);
  default:return [x/8,(y-345)/11]; // Lower rear fascia, including reverse
 }
}

// Only the projected surface radiance varies. The original driver still
// controls every emissive colour and level, including combined channels.
// Attenuate each optical pattern below its sampling limit to avoid shimmer
// on slow camera moves and preserve the source brightness at phone scale.
const optics=`
 varying vec2 vLens;
 uniform float lensKind;
 float resolveLens(float width) { return 1.0-smoothstep(.24,.65,width); }
 void lightGuide(inout vec3 surface,inout vec3 emission,float facing){
  vec2 footprint=fwidth(vLens);
  float rib=cos(6.2831853*vLens.x)*resolveLens(footprint.x);
  float t=vLens.y;
  float core=exp2(-7.5*t*t);
  float profile=mix(1.,.083+2.35*core,resolveLens(footprint.y*.42));
  emission*=profile*(1.+.19*rib)*(.81+.19*facing);
  // Individually collimated LED cells mounted behind the frosted guide.
  // Smooth out the gaps at distance so brightness is stable during a pan.
  float die=abs(fract(vLens.x*.5+.5)-.5);
  float emitter=(1.-smoothstep(.19,.41,die))*exp2(-21.*t*t);
  float ledGap=smoothstep(.435,.49,die)*.33;
  float cell=resolveLens(footprint.x*.5)*resolveLens(footprint.y*.65);
  emission*=1.+cell*(.36*emitter-.097*core-ledGap);
  surface*=.44+.36*core+.077*rib+cell*(.18*emitter-.29*ledGap);
 }
 void projector(inout vec3 surface,inout vec3 emission,float facing){
  vec2 q=vLens;
  if(lensKind<1.5)q.x=2.*fract(q.x)-1.;
  float d2=dot(q,q),r=sqrt(d2);
  float resolved=resolveLens(length(fwidth(vLens))*.46);
  float concentric=cos(26.*r)*resolveLens(fwidth(r)*4.1);
  float iris=exp2(-2.5*d2);
  float core=exp2(-23.*d2);
  float bezel=exp2(-260.*(r-.80)*(r-.80));
  float beam=.026+.30*iris+10.5*core+.165*bezel+.08*iris*concentric;
  float incidence=.49+.51*facing*facing;
  emission*=mix(1.,beam*incidence,resolved);
  surface*=.18+.28*iris+.66*bezel+.10*concentric;
  // Off-axis cyan anti-reflection coating and a segmented outer bezel.
  float angle=atan(q.y,q.x+.0001);
  float knurl=cos(24.*angle)*resolveLens(fwidth(angle)*3.82);
  float glint=exp2(-86.*dot(q-vec2(.23,.29),q-vec2(.23,.29)));
  surface+=vec3(.007,.022,.04)*iris+vec3(.008,.022,.045)*bezel;
  surface+=vec3(.054,.113,.19)*glint*resolved+.057*knurl*bezel;
  emission*=1.+.19*knurl*bezel;
 }
`;
function shapeLens(material,kind){
 const before=material.onBeforeCompile,cache=material.customProgramCacheKey();
 material.customProgramCacheKey=()=>cache+'|lightforge-optics';
 material.onBeforeCompile=function(shader,renderer){
  before.call(this,shader,renderer);
  shader.uniforms.lensKind={value:kind};
  shader.vertexShader='attribute vec2 lens; varying vec2 vLens;\n'+shader.vertexShader
   .replace('#include <begin_vertex>','#include <begin_vertex>\n vLens=lens;');
  shader.fragmentShader=optics+shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   float facing=clamp(dot(normal,normalize(vViewPosition)),0.,1.);
   if(lensKind<.5)lightGuide(diffuseColor.rgb,totalEmissiveRadiance,facing);
   else projector(diffuseColor.rgb,totalEmissiveRadiance,facing);`);
 };
}

export function finishLamps(lamps){
 const seen=new Set();
 for(const {id,objects} of lamps){
  const lower=typeof id==='string'&&id.startsWith('fascia-');
  if(!lower&&![1,2,3,4,5,6,13,14,23,24,25,26,27,28].includes(id))continue;
  const kind=id===1||id===2?2:id===3||id===4?1:0;
  for(const object of objects){
   // Brake reports both C lenses too. Keep their curved coordinates when
   // that record adds the separate straight high-mounted brake strip.
   if(seen.has(object))continue;
   seen.add(object);
   const geometry=object.geometry,p=geometry.attributes.position;
   const uv=new Float32Array(2*p.count);
   for(let i=0;i<p.count;i++){
    const [u,v]=coordinates(id,1000*Math.abs(p.getX(i)),1000*p.getY(i),1000*p.getZ(i));
    uv[i*2]=u;uv[i*2+1]=v;
   }
   geometry.setAttribute('lens',new BufferAttribute(uv,2));
   shapeLens(object.material,kind);
  }
 }
}
