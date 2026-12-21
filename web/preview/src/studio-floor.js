import * as THREE from 'three';
import {floorReflection} from './floor-reflection.js';
import {locations,selectLocation} from './locations.js';
import {ripples} from './rain.js';
import {galleryShader} from './gallery.js';
import {makeContactTexture} from './ground-contact.js';

// One opaque receiver for the directional shadow, soft tire contacts and
// lamp spill. Distances are in the rig's metre coordinates. The ground uses
// estimated optical footprints and never changes the emitted show channels.
const vertex=THREE.ShaderLib.shadow.vertexShader
 .replace('void main()', 'varying vec3 vWorld;\nvoid main()')
 .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vWorld=(modelMatrix*vec4(transformed,1.)).xyz;');
const fragment=`
 #include <common>
 #define ENVMAP_TYPE_CUBE_UV
 #define CUBEUV_MAX_MIP 8.0
 #define CUBEUV_TEXEL_WIDTH (1.0/768.0)
 #define CUBEUV_TEXEL_HEIGHT (1.0/1024.0)
 #include <cube_uv_reflection_fragment>
 #include <packing>
 #include <bsdfs>
 #include <lights_pars_begin>
 #include <shadowmap_pars_fragment>
 #include <shadowmask_pars_fragment>
 varying vec3 vWorld;
 ${galleryShader}
 ${locations}
 ${ripples}
 uniform float inGallery;
 uniform vec3 horizon;
 uniform float night;
 uniform vec4 front;
 uniform vec2 back;
 uniform vec4 turn;
 uniform vec2 rearPosition;
 uniform vec2 nosePosition;
 uniform vec2 reversePosition;
 uniform float rearSignalX;
 uniform vec4 raisedBrake;
 uniform float reverseLight;

 float radial(vec2 d){return exp2(-dot(d,d));}
 uniform sampler2D contactMap,reflectionMap,studioAtlas;
 uniform mat4 reflectionTransform;
 uniform float reflectionLod,reflectionWeight;
 float contact(vec2 p){
  return texture2D(contactMap,vec2(abs(p.x)/4.5+.5/192.,p.y/6.75+.5)).r;
 }
 // Stationary, metre-scaled aggregate. Attenuate the fine layer as it
 // approaches the screen sampling limit to avoid shimmering during orbit.
 float stone(vec2 p){
  vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z)-.5;
 }
 float grain(vec2 p){
  vec2 i=floor(p),w=fract(p);
  w=w*w*(3.-2.*w);
  return mix(mix(stone(i),stone(i+vec2(1.,0.)),w.x),
             mix(stone(i+vec2(0.,1.)),stone(i+vec2(1.)),w.x),w.y);
 }
 // Blurred specular reflection of the actual exterior. The virtual view
 // supplies coverage as well as radiance, including the dark tire silhouettes.
 vec4 carImage(vec3 world,float rough,vec2 distortion){
  if(reflectionWeight==0.)return vec4(0.);
  vec4 q=reflectionTransform*vec4(world,1.);
  vec2 uv=.5+.5*q.xy/q.w+distortion;
  float border=smoothstep(.0,.025,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
  float lod=max(.0,reflectionLod+rough);
  vec2 spread=vec2(0.,.005+.004*rough);
  vec4 image=.42*textureLod(reflectionMap,uv,lod);
  image+=.29*(textureLod(reflectionMap,uv+spread,lod)+textureLod(reflectionMap,uv-spread,lod));
  return image*border*reflectionWeight;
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
  vec2 spot=vec2(dot(delta,vec2(-view.y,view.x)),dot(delta,view));
  float grazing=length(cameraPosition.xz-lamp)/(cameraPosition.y+height);
  spot.y*=1./max(.85,grazing);
  float core=radial(spot*vec2(12.,4.5));
  float fringe=radial(spot*vec2(4.85,2.05));
  return (core+.42*fringe)*smoothstep(.03,.68,direction*view.y);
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
   float beam=pairSpill(vec2(p.x,ahead-2.7),nosePosition.x+.05*ahead,1.24,.40,front.xy);
   beam+=.38*pairSpill(vec2(p.x,ahead-3.8),nosePosition.x,.68,.68,front.xy);
   float signature=pairSpill(vec2(p.x,ahead-.24),nosePosition.x,2.55,1.33,front.zw);
   float signal=pairSpill(vec2(p.x,ahead-.24),.80,2.62,1.35,turn.xy);
   vec2 beams=max(front.xy,front.zw*.22);
   float streak=reflection(p,nosePosition,.66,-1.,beams);
   float blink=reflection(p,vec2(.8,nosePosition.y),.64,-1.,turn.xy);
   light=(white*(.17*beam+.044*signature+.89*streak)+amber*(.135*signal+.46*blink))*smoothstep(-.52,.22,ahead);
  }else if(p.y>1.45){
   float tail=pairSpill(vec2(p.x,behind-.57),rearPosition.x,1.71,.98,back.xy);
   if(raisedBrake.w>0.){
    vec2 xy=raisedBrake.xy;
    vec2 power=vec2(raisedBrake.w);
    tail+=pairSpill(vec2(p.x,p.y-xy.y-.57),xy.x,1.71,.98,power);
    light+=red*.63*reflection(p,xy,raisedBrake.z,1.,power);
   }
   float signal=pairSpill(vec2(p.x,behind-.34),rearSignalX,2.74,1.42,turn.zw);
   float reverse=pairSpill(vec2(p.x,p.y-reversePosition.y-.78),reversePosition.x,2.24,.88,vec2(reverseLight));
   float streak=reflection(p,rearPosition,rearSignalX<.5?.37:.87,1.,back);
   float blink=reflection(p,vec2(rearSignalX,rearPosition.y),rearSignalX<.5?.37:.85,1.,turn.zw);
   float clear=reflection(p,reversePosition,.36,1.,vec2(reverseLight));
   light+=(red*(.115*tail+.63*streak)+amber*(.14*signal+.24*blink)
        +white*(.10*reverse+.24*clear))*smoothstep(1.45,2.5,p.y);
  }
  return light;
 }
 void main(){
  vec2 p=vWorld.xz;
  float radius=length(p);
  vec3 c=horizon;
  float footprint=length(fwidth(p));
  if(radius<21.){
   vec3 eye=normalize(cameraPosition-vWorld);
   vec3 ray=vec3(-eye.x,eye.y,-eye.z);
   float edge=1.-clamp(eye.y,0.,1.);
   float fresnel=.045+.43*edge*edge*edge*edge*edge;
   vec3 stoneColor=mix(vec3(.031,.037,.049),vec3(.005,.008,.015),night);
   vec3 wash=mix(vec3(.112,.147,.182),vec3(.011,.023,.049),night);
   float cone=smoothstep(1.4,9.,radius);
   c=stoneColor+wash*cone;
   // Read the very same prefiltered studio as the clearcoat.
   vec3 sky=textureCubeUV(studioAtlas,ray,.49).rgb*mix(.36,.055,night);
   c+=fresnel*sky;
   vec2 distortion=vec2(0.);
   float water=0.;
   #ifdef LOCATION
    if(venue<1.5){
     float pool=.56+.70*grain(p*.83)+.31*grain(p*7.);
     water=smoothstep(.13,.71,pool);
     float stone=grain(p*44.)*(1.-smoothstep(.018,.048,footprint));
     vec2 slope=waterSlope(p,footprint)*.034+vec2(stone,grain(p*19.))*(.084-.039*water);
     distortion=slope*.24;
     vec3 ripple=normalize(ray+vec3(slope.x,abs(slope.y),slope.y));
     vec3 city=location(vWorld,ripple,.37-.21*water);
     float line=siteLine(abs(p.x)-3.64,.052,.014+footprint);
     line*=siteLine(mod(p.y+1.68,3.36)-1.68,.95,.03+footprint);
     float asphalt=.50+.26*grain(p*15.)+.30*stone;
     c=asphalt*(vec3(.007,.013,.024)+.14*line*vec3(1.,.67,.32));
     c+=city*(.15+fresnel*1.3)*(.27+.73*water);
    }else if(venue<2.5){
     vec3 bunker=location(vWorld,ray,.31);
     float stripe=siteLine(abs(p.x)-1.85,.039,.01+footprint)*siteLine(p.y,3.7,.01+footprint);
     float stop=siteLine(p.y-3.7,.045,.01+footprint)*siteLine(p.x,1.85,.01+footprint);
     float joint=siteLine(abs(mod(p.x,3.85)-1.925),.009,.01+footprint);
     c=vec3(.054,.065,.078)*(.86+.19*grain(p*2.)-.45*joint);
     c+=bunker*fresnel*.78+vec3(.27,.21,.11)*max(stripe,stop);
    }else{
     float weight=.48+.52*smoothstep(1.5,10.5,radius);
     vec3 cyc=location(vWorld,ray,.62);
     c=weight*vec3(.36,.34,.32)+cyc*fresnel*.25;
     c=mix(c,vec3(.36,.34,.32),smoothstep(4.,10.5,radius));
    }
   #else
   if(inGallery>.5){
    vec3 room=bay(vWorld,ray,.26);
    float edgeLight=exp2(-max(0.,min(11.-abs(p.x),13.-abs(p.y)))*1.46);
    c=vec3(.018,.022,.032)+fresnel*(room*.86+sky*.42)+wash*(.16*cone+edgeLight);
   }
   #endif
   if(radius<9.){
    float fleck=footprint>=.034?0.:grain(p*73.)*(1.-smoothstep(.009,.034,footprint));
    float mottling=grain(p*1.1)*.53+grain(p*13.)*.46;
    float rough=mottling+.56*fleck;
    float visibility=contact(p)*mix(.76,1.,getShadowMask());
    float near=1.-smoothstep(6.,9.,radius);
    vec4 car=carImage(vWorld,rough-.05-.42*water,distortion);
    vec3 reflected=car.rgb*(.11+1.25*fresnel+.18*water);
    vec3 lit=pool(p+rough*.019+distortion*4.)*near*(1.+.68*water);
    c=mix(c,c*visibility*(1.-.71*car.a)+reflected,near)+lit*mix(visibility,1.,.25);
    c*=1.+near*(.19*rough+.12*fleck);
   }
   if(inGallery==0.)c=mix(c,horizon,smoothstep(6.,21.,radius));
  }
  gl_FragColor=vec4(c,1.);
 }
`;

export function studioFloor(){
 const uniforms=THREE.UniformsUtils.merge([THREE.UniformsLib.lights,{
  venue:{value:0},rainTime:{value:0},inGallery:{value:0},horizon:{value:new THREE.Color()},night:{value:0},
  front:{value:new THREE.Vector4(0,0,0,0)},back:{value:new THREE.Vector2()},
  turn:{value:new THREE.Vector4(0,0,0,0)},reverseLight:{value:0},
  nosePosition:{value:new THREE.Vector2(.65,-2.1)},reversePosition:{value:new THREE.Vector2(.42,2.1)},
  rearPosition:{value:new THREE.Vector2(.6,2.13)},rearSignalX:{value:.75},raisedBrake:{value:new THREE.Vector4(0,0,0,0)}
 }]);
 const groundY=-.006;
 const reflection=floorReflection(uniforms,groundY);
 uniforms.contactMap={value:makeContactTexture()};
 uniforms.studioAtlas={value:null};
 const material=new THREE.ShaderMaterial({name:'Highland studio floor',lights:true,uniforms,
  vertexShader:vertex,fragmentShader:fragment});
 const mesh=new THREE.Mesh(new THREE.PlaneGeometry(130,130),material);
 // Draw after the opaque vehicle. Depth rejection can skip reflections and
 // lighting under the body, particularly in a close-up. Glass still follows.
 mesh.renderOrder=1;
 mesh.rotation.x=-Math.PI/2;mesh.position.y=groundY;mesh.receiveShadow=true;
 return {
  mesh,reflection,
  setEnvironment(texture){uniforms.studioAtlas.value=texture;reflection.invalidate();},
  dispose(){reflection.dispose();uniforms.contactMap.value.dispose();},
  setRainTime(time){uniforms.rainTime.value=time;},
  stage(night,background,inGallery,venue){selectLocation(material,uniforms.venue,venue);uniforms.inGallery.value=inGallery?1:0;uniforms.night.value=night?1:inGallery?.48:0;uniforms.horizon.value.copy(background);},
  update(lights,rig,beams){
   const a=rig.lightingAnchors,lower=rig.usesFasciaTails();
   const pos=lower?a.fasciaTail[0]:a.tail[0];
   uniforms.rearPosition.value.set(Math.abs(pos.x),pos.z);
   uniforms.rearSignalX.value=lower?.48:.76;
   uniforms.nosePosition.value.set(Math.abs(a.headlights[0].x),a.headlights[0].z);
   uniforms.reversePosition.value.set(Math.abs(a.reverse[0].x),a.reverse[0].z);
   uniforms.front.value.set(beams[0].intensity/8,beams[1].intensity/8,lights[4]||0,lights[5]||0);
   // A raised lid hands tail and turn to the lower strips. The stop
   // optics stay on the lid. Pivot their reflected image about the hinge
   // and roll off illumination as the lens turns away from the floor.
   const brake=lights[24]||0;
   const raised=uniforms.raisedBrake.value;
   raised.w=0;
   if(lower&&brake){
    const lid=rig.parts.trunk,source=a.tail[0];
    const y=source.y-lid.position.y,z=source.z-lid.position.z;
    const c=Math.cos(lid.rotation.x),s=Math.sin(lid.rotation.x);
    raised.set(Math.abs(source.x),lid.position.z+s*y+c*z,
     lid.position.y+c*y-s*z,brake*Math.max(0,c+.55*s));
   }
   const left=lights[25]||0,right=lights[26]||0;
   const shared=lower?Math.max(left,right):0;
   if(lower)uniforms.back.value.set(shared,shared);
   else uniforms.back.value.set(Math.max(brake,left),Math.max(brake,right));
   uniforms.turn.value.set(lights[12]||0,lights[13]||0,lights[22]||0,lights[23]||0);
   uniforms.reverseLight.value=lights[27]||0;
  }
 };
}
