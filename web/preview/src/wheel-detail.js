import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// The imported wheels include the tyre tread, sidewall lettering, five pairs
// of spokes, barrels, dark hub plates and T emblems. Their interiors are empty.
// Dimensions below are visual fits in metres, not service specifications.
export function finishWheels(root){
 const pieces=[];
 function place(shape,x,y,z,albedo,roughness,metalness,rotor=0){
  shape.deleteAttribute('uv');
  const g=shape.index?shape.toNonIndexed():shape;
  g.translate(x,y,z);
  g.clearGroups();
  // Pack all four corners into one draw with independent metal finishes.
  const surface=new Uint8Array(g.attributes.position.count*4);
  const finish=[albedo,roughness,metalness,rotor/.2].map(v=>Math.round(255*v));
  for(let i=0;i<surface.length;i+=4)surface.set(finish,i);
  g.setAttribute('finish',new THREE.BufferAttribute(surface,4,true));
  pieces.push(g);
 }
 for(const front of [true,false])for(const side of [-1,1]){
  const y=.3451,z=front?-1.48194:1.39125;
  const axle=front?(side<0?.79797:.79889):(side<0?.80657:.80601);
  const x=depth=>side*(axle+depth);
  // Discard each hidden inboard cap before batching.
  function drum(radius,thickness,n,top=radius,open=false){
   const g=new THREE.CylinderGeometry(top,radius,thickness,n,1,open);
   if(!open)g.setIndex(new THREE.BufferAttribute(g.index.array.subarray(0,g.groups[2].start),1));
   return g.rotateZ(-side*Math.PI/2);
  }
  const radius=front?.163:.154;
  place(drum(radius,.023,40),x(.013),y,z,.211,.43,.73,radius);
  place(drum(.085,.042,24,.077),x(.043),y,z,.068,.51,.47);
  // A dark fixed caliper sits behind the spokes, wrapping over the rotor.
  const outward=front?1:-1;
  const edge=z+outward*(radius-.014);
  place(new RoundedBoxGeometry(.078,front?.141:.12,.063,1,.014),x(.018),y,edge,.047,.54,.36);
  place(new THREE.BoxGeometry(.014,.082,.046),x(.057),y,edge,.104,.38,.50);
  const screw=drum(.005,.004,6);
  for(const offset of [-.029,.029]){
   place(screw,x(.065),y+offset,edge,.24,.29,.79);
  }
  // The supplied emblem sits 18 mm in front of its recessed backing plate.
  // Close this gap with a ferrule just under the original artwork.
  place(drum(.028,.017,24,.026),x(.098),y,z,.041,.32,.45);
  const seat=drum(.015,.009,8),nut=drum(.0118,.013,6,.0118,true),cap=drum(.0118,.002,6,.0098);
  for(let i=0;i<5;i++){
   const angle=(54+72*i)*Math.PI/180;
   const cy=y+.057*Math.sin(angle),cz=z+.057*Math.cos(angle);
   place(seat,x(.0905),cy,cz,.027,.57,.28);
   place(nut,x(.101),cy,cz,.142,.32,.78);
   place(cap,x(.1085),cy,cz,.255,.31,.78);
  }
  // Valve stem on the exposed inner rim.
  const angle=-Math.PI*.29,vy=y+.235*Math.sin(angle),vz=z+.235*Math.cos(angle);
  place(drum(.006,.034,6,.006,true),x(.121),vy,vz,.018,.62,.12);
  place(drum(.0068,.009,7),x(.141),vy,vz,.069,.42,.58);
 }
 const geometry=mergeGeometries(pieces);
 for(const piece of pieces)piece.dispose();
 const material=new THREE.MeshStandardMaterial({name:'Highland wheel hardware',envMapIntensity:.68});
 material.onBeforeCompile=shader=>{
  const varyings='varying vec4 wheelFinish; varying vec2 brakePosition;\n';
  shader.vertexShader='attribute vec4 finish;\n'+varyings+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   wheelFinish=finish;
   brakePosition=position.yz-vec2(.3451,position.z<0.?-1.48194:1.39125);
  `);
  shader.fragmentShader=varyings+shader.fragmentShader.replace('#include <lights_physical_fragment>',`
   diffuseColor.rgb=wheelFinish.x*vec3(.89,.943,1.);
   roughnessFactor=wheelFinish.y;
   metalnessFactor=wheelFinish.z;
   // Concentric tool marks attenuate as their projected size goes below a pixel.
   float radius=length(brakePosition);
   float detail=1.-smoothstep(.001,.004,fwidth(radius));
   if(wheelFinish.w>.5){
    float grooves=detail*(.67*sin(radius*1530.)+.33*sin(radius*2640.));
    float outer=wheelFinish.w*.20;
    float edge=smoothstep(.081,.096,radius)*(1.-smoothstep(outer-.006,outer-.002,radius));
    // The two broad brushed-metal highlights follow the half-vector
    // between the eye and the studio key, tangent to the lathe marks.
    vec2 radial=brakePosition/max(.001,radius);
    vec2 eye=inverseTransformDirection(normalize(vViewPosition),viewMatrix).yz;
    vec2 halfAxis=eye+vec2(.83,-.30);
    float sheen=pow2(pow2(dot(radial,halfAxis)))/max(.0001,pow2(dot(halfAxis,halfAxis)));
    float pocket=1.-.29*smoothstep(.04,.16,brakePosition.x);
    diffuseColor.rgb*=mix(.25,.57+.57*sheen+.077*grooves,edge)*pocket;
    roughnessFactor+=.034*grooves-.08*sheen;
   }
   #include <lights_physical_fragment>
  `);
 };
 const mesh=new THREE.Mesh(geometry,material);
 mesh.name='Highland_wheel_hardware';
 mesh.receiveShadow=true;
 root.add(mesh);
}
