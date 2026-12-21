import {Texture,SRGBColorSpace} from 'three';

// Read a bounded prefix up front so a small compressed file with a huge
// canvas cannot force an unbounded RGBA decode. Only local raster data.
export function rasterSize(data){
 const v=new DataView(data),n=data.byteLength;
 const word=(p)=>v.getUint16(p,false);
 const tag=(p)=>v.getUint32(p,false);
 if(n>=24&&tag(0)===0x89504e47&&tag(4)===0x0d0a1a0a&&tag(12)===0x49484452)
  return [tag(16),tag(20)];
 if(n>=30&&tag(0)===0x52494646&&tag(8)===0x57454250){
  const type=tag(12);
  if(type===0x56503820)return [v.getUint16(26,true)&16383,v.getUint16(28,true)&16383];
  if(type===0x5650384c){
   const packed=v.getUint32(21,true);
   return [1+(packed&16383),1+(packed>>>14&16383)];
  }
  if(type===0x56503858)return [1+(v.getUint32(24,true)&16777215),1+(v.getUint32(26,true)>>>8)];
 }
 if(n>10&&word(0)===0xffd8){
  for(let p=2;p+9<n;){
   if(v.getUint8(p++)!==255)break;
   while(p<n&&v.getUint8(p)===255)p++;
   if(p+8>=n)break;
   const marker=v.getUint8(p++),length=word(p);
   if(length<2||marker===0xda||marker===0xd9)break;
   if(marker>=0xc0&&marker<=0xcf&&![0xc4,0xc8,0xcc].includes(marker))return [word(p+5),word(p+3)];
   p+=length;
  }
 }
 throw Error('Choose a local PNG, JPEG or WebP image.');
}

export function releaseWrap(texture){
 texture?.dispose();
 texture?.image?.close?.();
}

export async function loadWrap(blob,renderer){
 if(!(blob instanceof Blob)||!blob.size||blob.size>16*1024*1024)
  throw RangeError('Choose a PNG, JPEG or WebP up to 16 MB.');
 const [w,h]=rasterSize(await blob.slice(0,256*1024).arrayBuffer());
 if(!w||!h||w>8192||h>8192||w*h>32*1024*1024)
  throw RangeError('Use a wrap up to 32 megapixels and 8192 pixels per side.');
 const edge=Math.min(4096,renderer.capabilities.maxTextureSize);
 const scale=Math.min(1,edge/w,edge/h,Math.sqrt(8388608/(w*h)));
 const options={imageOrientation:'flipY',premultiplyAlpha:'none'};
 if(scale<1)Object.assign(options,{resizeWidth:Math.max(1,Math.floor(w*scale)),resizeHeight:Math.max(1,Math.floor(h*scale)),resizeQuality:'high'});
 let image;
 try{image=await createImageBitmap(blob,options);}
 catch{throw Error('Could not read the wrap image. Choose a PNG, JPEG or WebP.');}
 if(image.width>edge||image.height>edge||image.width*image.height>8388608){
  image.close();throw RangeError('This device needs a smaller wrap image.');
 }
 const texture=new Texture(image);
 texture.name='Local Highland wrap';
 texture.flipY=false;
 texture.colorSpace=SRGBColorSpace;
 texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 texture.needsUpdate=true;
 return texture;
}

// All vertices in the model, including the moving lid and mirrors, carry
// their closed-pose metre coordinates. Project a horizontal print into
// those coordinates. Side and end projections face their own viewer so
// lettering reads correctly on both flanks. Alpha reveals the base paint.
const projection=`
 uniform sampler2D wrapImage;
 uniform float printAspect;
 varying vec3 localNormal;
 vec4 printAt(vec2 xy,vec2 panel){
  vec2 size=max(panel,panel.yx*vec2(printAspect,1./printAspect));
  vec2 uv=.5+xy/size;
  return texture2D(wrapImage,uv);
 }
 vec3 film(vec3 paint,vec3 p){
  vec3 n=normalize(localNormal);
  vec3 weights=pow(abs(n),vec3(6.));
  weights/=max(.001,dot(weights,vec3(1.)));
  float rear=step(0.,p.z),signZ=mix(-1.,1.,rear);
  vec4 door=printAt(vec2(-sign(p.x)*p.z,p.y-.616),vec2(4.72,1.10));
  vec4 deck=printAt(vec2(signZ*p.x,-signZ*(p.z-mix(-1.584,1.925,rear))),
                  vec2(1.87,mix(1.36,.907,rear)));
  vec4 end=printAt(vec2(signZ*p.x,p.y-.564),vec2(1.87,.90));
  return mix(paint,door.rgb,door.a)*weights.x
        +mix(paint,deck.rgb,deck.a)*weights.y
        +mix(paint,end.rgb,end.a)*weights.z;
 }
`;
export function attachPrint(m,sampler,aspect){
 const previous=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.customProgramCacheKey=()=>key+'|wrap-projector';
 m.onBeforeCompile=function(shader,renderer){
  previous.call(this,shader,renderer);
  if(!m.defines.HIGHLAND_WRAP)return;
  shader.uniforms.wrapImage=sampler;
  shader.uniforms.printAspect=aspect;
  shader.vertexShader='varying vec3 localNormal;\n'+shader.vertexShader
   .replace('#include <begin_vertex>','#include <begin_vertex>\n localNormal=normal;');
  shader.fragmentShader=projection+shader.fragmentShader
   .replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb=film(diffuseColor.rgb,finishPosition);');
 };
}
export function installWrap(materials,texture){
 const image={value:texture},aspect={value:texture?texture.image.width/texture.image.height:1};
 for(const m of materials){
  if(!m.userData.printUniforms){
   m.userData.printUniforms={image,aspect};
   attachPrint(m,image,aspect);
  }
  const uniforms=m.userData.printUniforms;
  uniforms.image.value=texture;uniforms.aspect.value=aspect.value;
  if(!!texture!==!!m.defines.HIGHLAND_WRAP){
   if(texture)m.defines.HIGHLAND_WRAP=1;
   else delete m.defines.HIGHLAND_WRAP;
   m.needsUpdate=true;
  }
 }
}
