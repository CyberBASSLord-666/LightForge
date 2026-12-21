import {locations,selectLocation} from './locations.js';

// A secondary environment lobe follows the actual city, garage fixtures
// or studio cards as the lens circles the car. Keep the prefiltered atlas
// for rough base-coat illumination. Only the polished interface samples
// the local environment; the stock preview stages keep their small shader.
function reflectLocation(m,venue){
 const before=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.customProgramCacheKey=()=>key+'|environment';
 m.onBeforeCompile=function(shader,renderer){
  before.call(this,shader,renderer);
  if(!m.defines.LOCATION)return;
  shader.uniforms.venue=venue;
  shader.fragmentShader=locations+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 sight=inverseTransformDirection(-geometryViewDir,viewMatrix);
   vec3 ray=inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix);
   vec3 hit=cameraPosition+sight*length(vViewPosition);
   float fresnel=pow(1.-saturate(dot(geometryViewDir,normal)),5.);
   vec3 landmark=location(hit,ray,.078+.36*geometryRoughness);
   outgoingLight+=landmark*(.047+fresnel*.31);
   #include <opaque_fragment>
  `);
 };
}

// The body, doors and glass share the imported model's metre scale. Keep
// detail in local coordinates so it travels with the trunk and mirrors.
function layer(material,tag,chunk,body,finish=''){
 const previous=material.onBeforeCompile,key=material.customProgramCacheKey();
 material.customProgramCacheKey=()=>key+'|highland-'+tag;
 material.onBeforeCompile=function(shader,renderer){
  previous.call(this,shader,renderer);
  const varying='varying vec3 finishPosition;\n';
  shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n finishPosition=position;');
  shader.fragmentShader=varying+shader.fragmentShader.replace(chunk,body+'\n'+chunk);
  if(finish)shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',finish+'\n#include <opaque_fragment>');
 };
}

function enamel(material){
 // Broad, coloured base lobe under a thin, polished, dielectric top coat.
 // Three's GGX lobes retain the original light, environment and shadow paths.
 material.clearcoat=1;
 material.clearcoatRoughness=.086;
 material.roughness=.285;
 material.metalness=.57;
 material.envMapIntensity=1.14;
 layer(material,'enamel','#include <lights_physical_fragment>',`
  // Pearlescent white carries predominantly dielectric pigment. Darker
  // metallic finishes retain more of the coloured base reflection.
  float pearl=smoothstep(.20,.77,min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)));
  metalnessFactor*=1.-.67*pearl;
  // Interference pigment takes on a subtle cool cast at grazing incidence,
  // warm at the face. The change in hue does not modify the saved swatch.
  float face=saturate(dot(normal,normalize(vViewPosition)));
  diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.89,.96,1.1),vec3(1.035,1.015,.97),face),pearl);
  roughnessFactor+=.015*pearl;
  // A cell represents a patch of metallic grains. Suppress micro-contrast
  // smoothly as the projected footprint exceeds the patch on small screens.
  vec3 cell=finishPosition*718.;
  vec3 span=fwidth(cell);
  float detail=1.-smoothstep(.43,1.60,max3(span));
  vec3 h=fract(floor(cell)*vec3(.1031,.11369,.13787));
  h+=dot(h,h.yzx+33.33);
  float grain=(fract((h.x+h.y)*h.z)-.5)*detail;
  roughnessFactor-=grain*.063;
  diffuseColor.rgb*=1.+grain*.064;
  float glint=smoothstep(.39,.50,grain)*smoothstep(.11,.68,face);
  roughnessFactor=max(.17,roughnessFactor-.041*glint);
  diffuseColor.rgb*=1.+glint*.086;
 `,`
  // Modelled door gaps are just a few millimetres wide. Integrate their
  // darkness across each pixel so bright finishes keep their panel lines.
  // Fitted to the three outer seams of pieces 3, 6, 10 and 14 of mesh 9.
  float y=finishPosition.y,z=finishPosition.z;
  float front=-.960+.139*pow2(y-.68)+.45*pow2(max(0.,y-.69));
  float middle=.186+.136*pow2(y-.45)+.58*pow2(max(0.,y-.73));
  float rear=1.051+.8*(y-.598)-.63*pow2(max(0.,y-.80))-2.73*pow2(max(0.,.425-y));
  float gap=z-(z<-.4?front:z<.56?middle:rear);
  float panel=smoothstep(.76,.813,abs(finishPosition.x))
             *smoothstep(.230+.020*z,.255+.020*z,y)
             *(1.-smoothstep(.86+.049*z,.89+.049*z,y));
  float pixel=clamp(fwidth(gap),.001,.065);
  float coverage=clamp(.5+(.0029-abs(gap))/pixel,0.,min(1.,.0058/pixel));
  outgoingLight*=1.-.79*panel*coverage;
 `);
}

function glazing(material,fixed){
 material.color.set(0x0b1619);
 material.roughness=.087;
 material.metalness=0;
 material.envMapIntensity=.80;
 // Keep the front and back surfaces in a single pass. Schlick reflection is
 // already in the Three BRDF. Vary transmission only, compensating for
 // alpha blending so the reflected light survives even on the clearest glass.
 layer(material,fixed?'canopy':'side','#include <opaque_fragment>',`
  float cosine=saturate(dot(normal,geometryViewDir));
  float reflected=.04+.96*pow(1.-cosine,5.);
  float transmission=.34;
  ${fixed?`
   // Fitted to the three curved panes of the Highland. The laminated roof
   // and rear glass have more tint than the windscreen. Leave a clear
   // central aperture over the high-mounted brake lamp.
   float x=abs(finishPosition.x),z=finishPosition.z;
   float seam=z+.237-.165*x*x;
   float width=.606-.05*z+.059*max(-seam,0.);
   float edge=min(width-x,min(abs(seam),abs(z-.585)));
   float fritAA=max(.001,fwidth(edge));
   transmission=mix(.39,.10,smoothstep(-.01,.01,seam));
   transmission+=.16*smoothstep(.78,1.51,z);
   transmission*=smoothstep(.017-fritAA,.022+fritAA,edge);
   transmission=mix(transmission,.72,smoothstep(1.78,1.89,z)*(1.-smoothstep(.16,.23,x)));
  `:''}
  diffuseColor.a=1.-transmission*(1.-reflected);
  outgoingLight/=diffuseColor.a;
 `);
}

// Called once after static geometry has been merged. A panel material may
// occur on several moving parts as well as the static body. Never patch the
// transparent optical covers, which share a source name with the right windows.
export function finishSurfaces(root){
 const seen=new Set(),reflective=[],venue={value:0};
 root.traverse(mesh=>{
  const m=mesh.material;
  if(!mesh.isMesh||mesh.userData.lamp||seen.has(m))return;
  seen.add(m);
  if(m.isMeshPhysicalMaterial&&m.clearcoat>0){enamel(m);reflective.push(m);}
  else if(m.transparent&&m.name==='Geoextwindow0021Mtl'){glazing(m,true);reflective.push(m);}
  else if(m.transparent&&mesh.userData.rigPart?.startsWith('window')){glazing(m,false);reflective.push(m);}
  else if(m.name==='Georimblurlfsub021Mtl'){
   m.roughness=.235;m.metalness=.88;m.color.set(0xa8b1bb);
  }else if(m.name==='Tire1Mtl'){
   // Retain the supplied tyre tread, relief and sidewall markings.
   m.normalScale.setScalar(.91);m.roughness=.86;
  }
 });
 for(const m of reflective)reflectLocation(m,venue);
 return index=>{for(const m of reflective)selectLocation(m,venue,index);};
}
