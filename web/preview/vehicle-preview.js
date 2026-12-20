(()=>{var En={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},vn={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},Vh=0,dc=1,Nh=2;var Ac=1,to=2,Bi=3,ni=0,Dt=1,_t=2,ai=0,Cn=1,kr=2,fc=3,pc=4,Ph=5,An=100,Dh=101,Uh=102,Lh=103,Bh=104,Fh=200,Oh=201,Zh=202,qh=203,Ca=204,Va=205,Hh=206,kh=207,Gh=208,Qh=209,Wh=210,Xh=211,jh=212,Jh=213,Yh=214,io=0,no=1,so=2,Vn=3,ro=4,ao=5,oo=6,lo=7,mc=0,Kh=1,$h=2,nn=0,co=1,Ps=2,uo=3,ho=4,Ao=5,fo=6,po=7,Kl="attached",ed="detached",gc=300,Gn=301,Qn=302,mo=303,go=304,Wn=306,Vi=1e3,wi=1001,vs=1002,Pt=1003,Eo=1004;var Xn=1005;var xt=1006,Ds=1007;var Qt=1008;var _i=1009,Ec=1010,vc=1011,Us=1012,vo=1013,Mn=1014,di=1015,Ot=1016,Mo=1017,yo=1018,Ls=1020,Mc=35902,yc=35899,Rc=1021,xc=1022,Wt=1023,Ms=1026,Bs=1027,Fs=1028,Ro=1029,_c=1030,xo=1031;var _o=1033,Gr=33776,Qr=33777,Wr=33778,Xr=33779,Io=35840,So=35841,bo=35842,To=35843,wo=36196,zo=37492,Co=37496,Vo=37808,No=37809,Po=37810,Do=37811,Uo=37812,Lo=37813,Bo=37814,Fo=37815,Oo=37816,Zo=37817,qo=37818,Ho=37819,ko=37820,Go=37821,Qo=36492,Wo=36494,Xo=36495,jo=36283,Jo=36284,Yo=36285,Ko=36286;var Nn=2300,Pn=2301,za=2302,$l=2400,ec=2401,tc=2402,td=2500;var Ic=0,jr=1,Os=2,id=3200,nd=3201;var Sc=0,sd=1,sn="",ft="srgb",St="srgb-linear",cr="linear",nt="srgb";var zn=7680;var ic=519,rd=512,ad=513,od=514,bc=515,ld=516,cd=517,ud=518,hd=519,Na=35044;var Tc="300 es",Mi=2e3,ur=2001;var Ni=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let n=i[e];if(n!==void 0){let r=n.indexOf(t);r!==-1&&n.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let n=i.slice(0);for(let r=0,a=n.length;r<a;r++)n[r].call(this,e);e.target=null}}},Ut=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Qu=1234567,rr=Math.PI/180,Dn=180/Math.PI;function hi(){let s=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Ut[s&255]+Ut[s>>8&255]+Ut[s>>16&255]+Ut[s>>24&255]+"-"+Ut[e&255]+Ut[e>>8&255]+"-"+Ut[e>>16&15|64]+Ut[e>>24&255]+"-"+Ut[t&63|128]+Ut[t>>8&255]+"-"+Ut[t>>16&255]+Ut[t>>24&255]+Ut[i&255]+Ut[i>>8&255]+Ut[i>>16&255]+Ut[i>>24&255]).toLowerCase()}function Qe(s,e,t){return Math.max(e,Math.min(t,s))}function wc(s,e){return(s%e+e)%e}function ZA(s,e,t,i,n){return i+(s-e)*(n-i)/(t-e)}function qA(s,e,t){return s!==e?(t-s)/(e-s):0}function ar(s,e,t){return(1-t)*s+t*e}function HA(s,e,t,i){return ar(s,e,1-Math.exp(-t*i))}function kA(s,e=1){return e-Math.abs(wc(s,e*2)-e)}function GA(s,e,t){return s<=e?0:s>=t?1:(s=(s-e)/(t-e),s*s*(3-2*s))}function QA(s,e,t){return s<=e?0:s>=t?1:(s=(s-e)/(t-e),s*s*s*(s*(s*6-15)+10))}function WA(s,e){return s+Math.floor(Math.random()*(e-s+1))}function XA(s,e){return s+Math.random()*(e-s)}function jA(s){return s*(.5-Math.random())}function JA(s){s!==void 0&&(Qu=s);let e=Qu+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function YA(s){return s*rr}function KA(s){return s*Dn}function $A(s){return(s&s-1)===0&&s!==0}function ef(s){return Math.pow(2,Math.ceil(Math.log(s)/Math.LN2))}function tf(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function nf(s,e,t,i,n){let r=Math.cos,a=Math.sin,o=r(t/2),l=a(t/2),c=r((e+i)/2),u=a((e+i)/2),h=r((e-i)/2),d=a((e-i)/2),A=r((i-e)/2),m=a((i-e)/2);switch(n){case"XYX":s.set(o*u,l*h,l*d,o*c);break;case"YZY":s.set(l*d,o*u,l*h,o*c);break;case"ZXZ":s.set(l*h,l*d,o*u,o*c);break;case"XZX":s.set(o*u,l*m,l*A,o*c);break;case"YXY":s.set(l*A,o*u,l*m,o*c);break;case"ZYZ":s.set(l*m,l*A,o*u,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+n)}}function vi(s,e){switch(e.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("Invalid component type.")}}function rt(s,e){switch(e.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("Invalid component type.")}}var jn={DEG2RAD:rr,RAD2DEG:Dn,generateUUID:hi,clamp:Qe,euclideanModulo:wc,mapLinear:ZA,inverseLerp:qA,lerp:ar,damp:HA,pingpong:kA,smoothstep:GA,smootherstep:QA,randInt:WA,randFloat:XA,randFloatSpread:jA,seededRandom:JA,degToRad:YA,radToDeg:KA,isPowerOfTwo:$A,ceilPowerOfTwo:ef,floorPowerOfTwo:tf,setQuaternionFromProperEuler:nf,normalize:rt,denormalize:vi},te=class s{constructor(e=0,t=0){s.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,n=e.elements;return this.x=n[0]*t+n[3]*i+n[6],this.y=n[1]*t+n[4]*i+n[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Qe(this.x,e.x,t.x),this.y=Qe(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Qe(this.x,e,t),this.y=Qe(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Qe(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(Qe(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),n=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*i-a*n+e.x,this.y=r*n+a*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},kt=class{constructor(e=0,t=0,i=0,n=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=n}static slerpFlat(e,t,i,n,r,a,o){let l=i[n+0],c=i[n+1],u=i[n+2],h=i[n+3],d=r[a+0],A=r[a+1],m=r[a+2],g=r[a+3];if(o===0){e[t+0]=l,e[t+1]=c,e[t+2]=u,e[t+3]=h;return}if(o===1){e[t+0]=d,e[t+1]=A,e[t+2]=m,e[t+3]=g;return}if(h!==g||l!==d||c!==A||u!==m){let p=1-o,f=l*d+c*A+u*m+h*g,S=f>=0?1:-1,y=1-f*f;if(y>Number.EPSILON){let w=Math.sqrt(y),b=Math.atan2(w,f*S);p=Math.sin(p*b)/w,o=Math.sin(o*b)/w}let E=o*S;if(l=l*p+d*E,c=c*p+A*E,u=u*p+m*E,h=h*p+g*E,p===1-o){let w=1/Math.sqrt(l*l+c*c+u*u+h*h);l*=w,c*=w,u*=w,h*=w}}e[t]=l,e[t+1]=c,e[t+2]=u,e[t+3]=h}static multiplyQuaternionsFlat(e,t,i,n,r,a){let o=i[n],l=i[n+1],c=i[n+2],u=i[n+3],h=r[a],d=r[a+1],A=r[a+2],m=r[a+3];return e[t]=o*m+u*h+l*A-c*d,e[t+1]=l*m+u*d+c*h-o*A,e[t+2]=c*m+u*A+o*d-l*h,e[t+3]=u*m-o*h-l*d-c*A,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,n){return this._x=e,this._y=t,this._z=i,this._w=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,n=e._y,r=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(i/2),u=o(n/2),h=o(r/2),d=l(i/2),A=l(n/2),m=l(r/2);switch(a){case"XYZ":this._x=d*u*h+c*A*m,this._y=c*A*h-d*u*m,this._z=c*u*m+d*A*h,this._w=c*u*h-d*A*m;break;case"YXZ":this._x=d*u*h+c*A*m,this._y=c*A*h-d*u*m,this._z=c*u*m-d*A*h,this._w=c*u*h+d*A*m;break;case"ZXY":this._x=d*u*h-c*A*m,this._y=c*A*h+d*u*m,this._z=c*u*m+d*A*h,this._w=c*u*h-d*A*m;break;case"ZYX":this._x=d*u*h-c*A*m,this._y=c*A*h+d*u*m,this._z=c*u*m-d*A*h,this._w=c*u*h+d*A*m;break;case"YZX":this._x=d*u*h+c*A*m,this._y=c*A*h+d*u*m,this._z=c*u*m-d*A*h,this._w=c*u*h-d*A*m;break;case"XZY":this._x=d*u*h-c*A*m,this._y=c*A*h-d*u*m,this._z=c*u*m+d*A*h,this._w=c*u*h+d*A*m;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,n=Math.sin(i);return this._x=e.x*n,this._y=e.y*n,this._z=e.z*n,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],n=t[4],r=t[8],a=t[1],o=t[5],l=t[9],c=t[2],u=t[6],h=t[10],d=i+o+h;if(d>0){let A=.5/Math.sqrt(d+1);this._w=.25/A,this._x=(u-l)*A,this._y=(r-c)*A,this._z=(a-n)*A}else if(i>o&&i>h){let A=2*Math.sqrt(1+i-o-h);this._w=(u-l)/A,this._x=.25*A,this._y=(n+a)/A,this._z=(r+c)/A}else if(o>h){let A=2*Math.sqrt(1+o-i-h);this._w=(r-c)/A,this._x=(n+a)/A,this._y=.25*A,this._z=(l+u)/A}else{let A=2*Math.sqrt(1+h-i-o);this._w=(a-n)/A,this._x=(r+c)/A,this._y=(l+u)/A,this._z=.25*A}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Qe(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let n=Math.min(1,t/i);return this.slerp(e,n),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,n=e._y,r=e._z,a=e._w,o=t._x,l=t._y,c=t._z,u=t._w;return this._x=i*u+a*o+n*c-r*l,this._y=n*u+a*l+r*o-i*c,this._z=r*u+a*c+i*l-n*o,this._w=a*u-i*o-n*l-r*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let i=this._x,n=this._y,r=this._z,a=this._w,o=a*e._w+i*e._x+n*e._y+r*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=i,this._y=n,this._z=r,this;let l=1-o*o;if(l<=Number.EPSILON){let A=1-t;return this._w=A*a+t*this._w,this._x=A*i+t*this._x,this._y=A*n+t*this._y,this._z=A*r+t*this._z,this.normalize(),this}let c=Math.sqrt(l),u=Math.atan2(c,o),h=Math.sin((1-t)*u)/c,d=Math.sin(t*u)/c;return this._w=a*h+this._w*d,this._x=i*h+this._x*d,this._y=n*h+this._y*d,this._z=r*h+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),n=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(n*Math.sin(e),n*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},z=class s{constructor(e=0,t=0,i=0){s.prototype.isVector3=!0,this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Wu.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Wu.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,n=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*n,this.y=r[1]*t+r[4]*i+r[7]*n,this.z=r[2]*t+r[5]*i+r[8]*n,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,n=this.z,r=e.elements,a=1/(r[3]*t+r[7]*i+r[11]*n+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*n+r[12])*a,this.y=(r[1]*t+r[5]*i+r[9]*n+r[13])*a,this.z=(r[2]*t+r[6]*i+r[10]*n+r[14])*a,this}applyQuaternion(e){let t=this.x,i=this.y,n=this.z,r=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*n-o*i),u=2*(o*t-r*n),h=2*(r*i-a*t);return this.x=t+l*c+a*h-o*u,this.y=i+l*u+o*c-r*h,this.z=n+l*h+r*u-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,n=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*n,this.y=r[1]*t+r[5]*i+r[9]*n,this.z=r[2]*t+r[6]*i+r[10]*n,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Qe(this.x,e.x,t.x),this.y=Qe(this.y,e.y,t.y),this.z=Qe(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Qe(this.x,e,t),this.y=Qe(this.y,e,t),this.z=Qe(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Qe(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,n=e.y,r=e.z,a=t.x,o=t.y,l=t.z;return this.x=n*l-r*o,this.y=r*a-i*l,this.z=i*o-n*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Rl.copy(this).projectOnVector(e),this.sub(Rl)}reflect(e){return this.sub(Rl.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(Qe(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,n=this.z-e.z;return t*t+i*i+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let n=Math.sin(t)*e;return this.x=n*Math.sin(i),this.y=Math.cos(t)*e,this.z=n*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),n=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=n,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Rl=new z,Wu=new kt,ke=class s{constructor(e,t,i,n,r,a,o,l,c){s.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,n,r,a,o,l,c)}set(e,t,i,n,r,a,o,l,c){let u=this.elements;return u[0]=e,u[1]=n,u[2]=o,u[3]=t,u[4]=r,u[5]=l,u[6]=i,u[7]=a,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,n=t.elements,r=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],u=i[4],h=i[7],d=i[2],A=i[5],m=i[8],g=n[0],p=n[3],f=n[6],S=n[1],y=n[4],E=n[7],w=n[2],b=n[5],T=n[8];return r[0]=a*g+o*S+l*w,r[3]=a*p+o*y+l*b,r[6]=a*f+o*E+l*T,r[1]=c*g+u*S+h*w,r[4]=c*p+u*y+h*b,r[7]=c*f+u*E+h*T,r[2]=d*g+A*S+m*w,r[5]=d*p+A*y+m*b,r[8]=d*f+A*E+m*T,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],n=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],u=e[8];return t*a*u-t*o*c-i*r*u+i*o*l+n*r*c-n*a*l}invert(){let e=this.elements,t=e[0],i=e[1],n=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],u=e[8],h=u*a-o*c,d=o*l-u*r,A=c*r-a*l,m=t*h+i*d+n*A;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let g=1/m;return e[0]=h*g,e[1]=(n*c-u*i)*g,e[2]=(o*i-n*a)*g,e[3]=d*g,e[4]=(u*t-n*l)*g,e[5]=(n*r-o*t)*g,e[6]=A*g,e[7]=(i*l-c*t)*g,e[8]=(a*t-i*r)*g,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,n,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*a+c*o)+a+e,-n*c,n*l,-n*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(xl.makeScale(e,t)),this}rotate(e){return this.premultiply(xl.makeRotation(-e)),this}translate(e,t){return this.premultiply(xl.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let n=0;n<9;n++)if(t[n]!==i[n])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}},xl=new ke;function zc(s){for(let e=s.length-1;e>=0;--e)if(s[e]>=65535)return!0;return!1}function ys(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function dd(){let s=ys("canvas");return s.style.display="block",s}var Xu={};function Rs(s){s in Xu||(Xu[s]=!0,console.warn(s))}function Ad(s,e,t){return new Promise(function(i,n){function r(){switch(s.clientWaitSync(e,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:n();break;case s.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}var ju=new ke().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Ju=new ke().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function sf(){let s={enabled:!0,workingColorSpace:St,spaces:{},convert:function(n,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===nt&&(n.r=Wi(n.r),n.g=Wi(n.g),n.b=Wi(n.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(n.applyMatrix3(this.spaces[r].toXYZ),n.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===nt&&(n.r=Es(n.r),n.g=Es(n.g),n.b=Es(n.b))),n},workingToColorSpace:function(n,r){return this.convert(n,this.workingColorSpace,r)},colorSpaceToWorking:function(n,r){return this.convert(n,r,this.workingColorSpace)},getPrimaries:function(n){return this.spaces[n].primaries},getTransfer:function(n){return n===sn?cr:this.spaces[n].transfer},getToneMappingMode:function(n){return this.spaces[n].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(n,r=this.workingColorSpace){return n.fromArray(this.spaces[r].luminanceCoefficients)},define:function(n){Object.assign(this.spaces,n)},_getMatrix:function(n,r,a){return n.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(n){return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(n=this.workingColorSpace){return this.spaces[n].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(n,r){return Rs("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),s.workingToColorSpace(n,r)},toWorkingColorSpace:function(n,r){return Rs("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),s.colorSpaceToWorking(n,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return s.define({[St]:{primaries:e,whitePoint:i,transfer:cr,toXYZ:ju,fromXYZ:Ju,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:ft},outputColorSpaceConfig:{drawingBufferColorSpace:ft}},[ft]:{primaries:e,whitePoint:i,transfer:nt,toXYZ:ju,fromXYZ:Ju,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:ft}}}),s}var Je=sf();function Wi(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Es(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var ss,Pa=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{ss===void 0&&(ss=ys("canvas")),ss.width=e.width,ss.height=e.height;let n=ss.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),i=ss}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=ys("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let n=i.getImageData(0,0,e.width,e.height),r=n.data;for(let a=0;a<r.length;a++)r[a]=Wi(r[a]/255)*255;return i.putImageData(n,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(Wi(t[i]/255)*255):t[i]=Wi(t[i]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},rf=0,xs=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:rf++}),this.uuid=hi(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},n=this.data;if(n!==null){let r;if(Array.isArray(n)){r=[];for(let a=0,o=n.length;a<o;a++)n[a].isDataTexture?r.push(_l(n[a].image)):r.push(_l(n[a]))}else r=_l(n);i.url=r}return t||(e.images[this.uuid]=i),i}};function _l(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?Pa.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var af=0,Il=new z,Ct=class s extends Ni{constructor(e=s.DEFAULT_IMAGE,t=s.DEFAULT_MAPPING,i=wi,n=wi,r=xt,a=Qt,o=Wt,l=_i,c=s.DEFAULT_ANISOTROPY,u=sn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:af++}),this.uuid=hi(),this.name="",this.source=new xs(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=n,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new te(0,0),this.repeat=new te(1,1),this.center=new te(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ke,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Il).x}get height(){return this.source.getSize(Il).y}get depth(){return this.source.getSize(Il).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){console.warn(`THREE.Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let n=this[t];if(n===void 0){console.warn(`THREE.Texture.setValues(): property '${t}' does not exist.`);continue}n&&i&&n.isVector2&&i.isVector2||n&&i&&n.isVector3&&i.isVector3||n&&i&&n.isMatrix3&&i.isMatrix3?n.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==gc)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Vi:e.x=e.x-Math.floor(e.x);break;case wi:e.x=e.x<0?0:1;break;case vs:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Vi:e.y=e.y-Math.floor(e.y);break;case wi:e.y=e.y<0?0:1;break;case vs:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Ct.DEFAULT_IMAGE=null;Ct.DEFAULT_MAPPING=gc;Ct.DEFAULT_ANISOTROPY=1;var et=class s{constructor(e=0,t=0,i=0,n=1){s.prototype.isVector4=!0,this.x=e,this.y=t,this.z=i,this.w=n}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,n){return this.x=e,this.y=t,this.z=i,this.w=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,n=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*i+a[8]*n+a[12]*r,this.y=a[1]*t+a[5]*i+a[9]*n+a[13]*r,this.z=a[2]*t+a[6]*i+a[10]*n+a[14]*r,this.w=a[3]*t+a[7]*i+a[11]*n+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,n,r,l=e.elements,c=l[0],u=l[4],h=l[8],d=l[1],A=l[5],m=l[9],g=l[2],p=l[6],f=l[10];if(Math.abs(u-d)<.01&&Math.abs(h-g)<.01&&Math.abs(m-p)<.01){if(Math.abs(u+d)<.1&&Math.abs(h+g)<.1&&Math.abs(m+p)<.1&&Math.abs(c+A+f-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let y=(c+1)/2,E=(A+1)/2,w=(f+1)/2,b=(u+d)/4,T=(h+g)/4,N=(m+p)/4;return y>E&&y>w?y<.01?(i=0,n=.707106781,r=.707106781):(i=Math.sqrt(y),n=b/i,r=T/i):E>w?E<.01?(i=.707106781,n=0,r=.707106781):(n=Math.sqrt(E),i=b/n,r=N/n):w<.01?(i=.707106781,n=.707106781,r=0):(r=Math.sqrt(w),i=T/r,n=N/r),this.set(i,n,r,t),this}let S=Math.sqrt((p-m)*(p-m)+(h-g)*(h-g)+(d-u)*(d-u));return Math.abs(S)<.001&&(S=1),this.x=(p-m)/S,this.y=(h-g)/S,this.z=(d-u)/S,this.w=Math.acos((c+A+f-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Qe(this.x,e.x,t.x),this.y=Qe(this.y,e.y,t.y),this.z=Qe(this.z,e.z,t.z),this.w=Qe(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Qe(this.x,e,t),this.y=Qe(this.y,e,t),this.z=Qe(this.z,e,t),this.w=Qe(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Qe(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Da=class extends Ni{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:xt,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new et(0,0,e,t),this.scissorTest=!1,this.viewport=new et(0,0,e,t);let n={width:e,height:t,depth:i.depth},r=new Ct(n);this.textures=[];let a=i.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview}_setTextureOptions(e={}){let t={minFilter:xt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let n=0,r=this.textures.length;n<r;n++)this.textures[n].image.width=e,this.textures[n].image.height=t,this.textures[n].image.depth=i,this.textures[n].isArrayTexture=this.textures[n].image.depth>1;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new xs(n)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Vt=class extends Da{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},hr=class extends Ct{constructor(e=null,t=1,i=1,n=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:n},this.magFilter=Pt,this.minFilter=Pt,this.wrapR=wi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Ua=class extends Ct{constructor(e=null,t=1,i=1,n=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:n},this.magFilter=Pt,this.minFilter=Pt,this.wrapR=wi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Gt=class{constructor(e=new z(1/0,1/0,1/0),t=new z(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(mi.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(mi.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=mi.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,mi):mi.fromBufferAttribute(r,a),mi.applyMatrix4(e.matrixWorld),this.expandByPoint(mi);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),na.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),na.copy(i.boundingBox)),na.applyMatrix4(e.matrixWorld),this.union(na)}let n=e.children;for(let r=0,a=n.length;r<a;r++)this.expandByObject(n[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,mi),mi.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Js),sa.subVectors(this.max,Js),rs.subVectors(e.a,Js),as.subVectors(e.b,Js),os.subVectors(e.c,Js),an.subVectors(as,rs),on.subVectors(os,as),Sn.subVectors(rs,os);let t=[0,-an.z,an.y,0,-on.z,on.y,0,-Sn.z,Sn.y,an.z,0,-an.x,on.z,0,-on.x,Sn.z,0,-Sn.x,-an.y,an.x,0,-on.y,on.x,0,-Sn.y,Sn.x,0];return!Sl(t,rs,as,os,sa)||(t=[1,0,0,0,1,0,0,0,1],!Sl(t,rs,as,os,sa))?!1:(ra.crossVectors(an,on),t=[ra.x,ra.y,ra.z],Sl(t,rs,as,os,sa))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,mi).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(mi).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Zi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Zi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Zi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Zi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Zi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Zi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Zi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Zi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Zi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Zi=[new z,new z,new z,new z,new z,new z,new z,new z],mi=new z,na=new Gt,rs=new z,as=new z,os=new z,an=new z,on=new z,Sn=new z,Js=new z,sa=new z,ra=new z,bn=new z;function Sl(s,e,t,i,n){for(let r=0,a=s.length-3;r<=a;r+=3){bn.fromArray(s,r);let o=n.x*Math.abs(bn.x)+n.y*Math.abs(bn.y)+n.z*Math.abs(bn.z),l=e.dot(bn),c=t.dot(bn),u=i.dot(bn);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>o)return!1}return!0}var of=new Gt,Ys=new z,bl=new z,jt=class{constructor(e=new z,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):of.setFromPoints(e).getCenter(i);let n=0;for(let r=0,a=e.length;r<a;r++)n=Math.max(n,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(n),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Ys.subVectors(e,this.center);let t=Ys.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),n=(i-this.radius)*.5;this.center.addScaledVector(Ys,n/i),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(bl.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Ys.copy(e.center).add(bl)),this.expandByPoint(Ys.copy(e.center).sub(bl))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},qi=new z,Tl=new z,aa=new z,ln=new z,wl=new z,oa=new z,zl=new z,Xi=class{constructor(e=new z,t=new z(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,qi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=qi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(qi.copy(this.origin).addScaledVector(this.direction,t),qi.distanceToSquared(e))}distanceSqToSegment(e,t,i,n){Tl.copy(e).add(t).multiplyScalar(.5),aa.copy(t).sub(e).normalize(),ln.copy(this.origin).sub(Tl);let r=e.distanceTo(t)*.5,a=-this.direction.dot(aa),o=ln.dot(this.direction),l=-ln.dot(aa),c=ln.lengthSq(),u=Math.abs(1-a*a),h,d,A,m;if(u>0)if(h=a*l-o,d=a*o-l,m=r*u,h>=0)if(d>=-m)if(d<=m){let g=1/u;h*=g,d*=g,A=h*(h+a*d+2*o)+d*(a*h+d+2*l)+c}else d=r,h=Math.max(0,-(a*d+o)),A=-h*h+d*(d+2*l)+c;else d=-r,h=Math.max(0,-(a*d+o)),A=-h*h+d*(d+2*l)+c;else d<=-m?(h=Math.max(0,-(-a*r+o)),d=h>0?-r:Math.min(Math.max(-r,-l),r),A=-h*h+d*(d+2*l)+c):d<=m?(h=0,d=Math.min(Math.max(-r,-l),r),A=d*(d+2*l)+c):(h=Math.max(0,-(a*r+o)),d=h>0?r:Math.min(Math.max(-r,-l),r),A=-h*h+d*(d+2*l)+c);else d=a>0?-r:r,h=Math.max(0,-(a*d+o)),A=-h*h+d*(d+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,h),n&&n.copy(Tl).addScaledVector(aa,d),A}intersectSphere(e,t){qi.subVectors(e.center,this.origin);let i=qi.dot(this.direction),n=qi.dot(qi)-i*i,r=e.radius*e.radius;if(n>r)return null;let a=Math.sqrt(r-n),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,n,r,a,o,l,c=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,d=this.origin;return c>=0?(i=(e.min.x-d.x)*c,n=(e.max.x-d.x)*c):(i=(e.max.x-d.x)*c,n=(e.min.x-d.x)*c),u>=0?(r=(e.min.y-d.y)*u,a=(e.max.y-d.y)*u):(r=(e.max.y-d.y)*u,a=(e.min.y-d.y)*u),i>a||r>n||((r>i||isNaN(i))&&(i=r),(a<n||isNaN(n))&&(n=a),h>=0?(o=(e.min.z-d.z)*h,l=(e.max.z-d.z)*h):(o=(e.max.z-d.z)*h,l=(e.min.z-d.z)*h),i>l||o>n)||((o>i||i!==i)&&(i=o),(l<n||n!==n)&&(n=l),n<0)?null:this.at(i>=0?i:n,t)}intersectsBox(e){return this.intersectBox(e,qi)!==null}intersectTriangle(e,t,i,n,r){wl.subVectors(t,e),oa.subVectors(i,e),zl.crossVectors(wl,oa);let a=this.direction.dot(zl),o;if(a>0){if(n)return null;o=1}else if(a<0)o=-1,a=-a;else return null;ln.subVectors(this.origin,e);let l=o*this.direction.dot(oa.crossVectors(ln,oa));if(l<0)return null;let c=o*this.direction.dot(wl.cross(ln));if(c<0||l+c>a)return null;let u=-o*ln.dot(zl);return u<0?null:this.at(u/a,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Ze=class s{constructor(e,t,i,n,r,a,o,l,c,u,h,d,A,m,g,p){s.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,n,r,a,o,l,c,u,h,d,A,m,g,p)}set(e,t,i,n,r,a,o,l,c,u,h,d,A,m,g,p){let f=this.elements;return f[0]=e,f[4]=t,f[8]=i,f[12]=n,f[1]=r,f[5]=a,f[9]=o,f[13]=l,f[2]=c,f[6]=u,f[10]=h,f[14]=d,f[3]=A,f[7]=m,f[11]=g,f[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new s().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,i=e.elements,n=1/ls.setFromMatrixColumn(e,0).length(),r=1/ls.setFromMatrixColumn(e,1).length(),a=1/ls.setFromMatrixColumn(e,2).length();return t[0]=i[0]*n,t[1]=i[1]*n,t[2]=i[2]*n,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*a,t[9]=i[9]*a,t[10]=i[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,n=e.y,r=e.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(n),c=Math.sin(n),u=Math.cos(r),h=Math.sin(r);if(e.order==="XYZ"){let d=a*u,A=a*h,m=o*u,g=o*h;t[0]=l*u,t[4]=-l*h,t[8]=c,t[1]=A+m*c,t[5]=d-g*c,t[9]=-o*l,t[2]=g-d*c,t[6]=m+A*c,t[10]=a*l}else if(e.order==="YXZ"){let d=l*u,A=l*h,m=c*u,g=c*h;t[0]=d+g*o,t[4]=m*o-A,t[8]=a*c,t[1]=a*h,t[5]=a*u,t[9]=-o,t[2]=A*o-m,t[6]=g+d*o,t[10]=a*l}else if(e.order==="ZXY"){let d=l*u,A=l*h,m=c*u,g=c*h;t[0]=d-g*o,t[4]=-a*h,t[8]=m+A*o,t[1]=A+m*o,t[5]=a*u,t[9]=g-d*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let d=a*u,A=a*h,m=o*u,g=o*h;t[0]=l*u,t[4]=m*c-A,t[8]=d*c+g,t[1]=l*h,t[5]=g*c+d,t[9]=A*c-m,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let d=a*l,A=a*c,m=o*l,g=o*c;t[0]=l*u,t[4]=g-d*h,t[8]=m*h+A,t[1]=h,t[5]=a*u,t[9]=-o*u,t[2]=-c*u,t[6]=A*h+m,t[10]=d-g*h}else if(e.order==="XZY"){let d=a*l,A=a*c,m=o*l,g=o*c;t[0]=l*u,t[4]=-h,t[8]=c*u,t[1]=d*h+g,t[5]=a*u,t[9]=A*h-m,t[2]=m*h-A,t[6]=o*u,t[10]=g*h+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(lf,e,cf)}lookAt(e,t,i){let n=this.elements;return ti.subVectors(e,t),ti.lengthSq()===0&&(ti.z=1),ti.normalize(),cn.crossVectors(i,ti),cn.lengthSq()===0&&(Math.abs(i.z)===1?ti.x+=1e-4:ti.z+=1e-4,ti.normalize(),cn.crossVectors(i,ti)),cn.normalize(),la.crossVectors(ti,cn),n[0]=cn.x,n[4]=la.x,n[8]=ti.x,n[1]=cn.y,n[5]=la.y,n[9]=ti.y,n[2]=cn.z,n[6]=la.z,n[10]=ti.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,n=t.elements,r=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],u=i[1],h=i[5],d=i[9],A=i[13],m=i[2],g=i[6],p=i[10],f=i[14],S=i[3],y=i[7],E=i[11],w=i[15],b=n[0],T=n[4],N=n[8],x=n[12],R=n[1],C=n[5],O=n[9],W=n[13],J=n[2],Y=n[6],j=n[10],re=n[14],X=n[3],oe=n[7],Ae=n[11],ge=n[15];return r[0]=a*b+o*R+l*J+c*X,r[4]=a*T+o*C+l*Y+c*oe,r[8]=a*N+o*O+l*j+c*Ae,r[12]=a*x+o*W+l*re+c*ge,r[1]=u*b+h*R+d*J+A*X,r[5]=u*T+h*C+d*Y+A*oe,r[9]=u*N+h*O+d*j+A*Ae,r[13]=u*x+h*W+d*re+A*ge,r[2]=m*b+g*R+p*J+f*X,r[6]=m*T+g*C+p*Y+f*oe,r[10]=m*N+g*O+p*j+f*Ae,r[14]=m*x+g*W+p*re+f*ge,r[3]=S*b+y*R+E*J+w*X,r[7]=S*T+y*C+E*Y+w*oe,r[11]=S*N+y*O+E*j+w*Ae,r[15]=S*x+y*W+E*re+w*ge,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],n=e[8],r=e[12],a=e[1],o=e[5],l=e[9],c=e[13],u=e[2],h=e[6],d=e[10],A=e[14],m=e[3],g=e[7],p=e[11],f=e[15];return m*(+r*l*h-n*c*h-r*o*d+i*c*d+n*o*A-i*l*A)+g*(+t*l*A-t*c*d+r*a*d-n*a*A+n*c*u-r*l*u)+p*(+t*c*h-t*o*A-r*a*h+i*a*A+r*o*u-i*c*u)+f*(-n*o*u-t*l*h+t*o*d+n*a*h-i*a*d+i*l*u)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let n=this.elements;return e.isVector3?(n[12]=e.x,n[13]=e.y,n[14]=e.z):(n[12]=e,n[13]=t,n[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],n=e[2],r=e[3],a=e[4],o=e[5],l=e[6],c=e[7],u=e[8],h=e[9],d=e[10],A=e[11],m=e[12],g=e[13],p=e[14],f=e[15],S=h*p*c-g*d*c+g*l*A-o*p*A-h*l*f+o*d*f,y=m*d*c-u*p*c-m*l*A+a*p*A+u*l*f-a*d*f,E=u*g*c-m*h*c+m*o*A-a*g*A-u*o*f+a*h*f,w=m*h*l-u*g*l-m*o*d+a*g*d+u*o*p-a*h*p,b=t*S+i*y+n*E+r*w;if(b===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let T=1/b;return e[0]=S*T,e[1]=(g*d*r-h*p*r-g*n*A+i*p*A+h*n*f-i*d*f)*T,e[2]=(o*p*r-g*l*r+g*n*c-i*p*c-o*n*f+i*l*f)*T,e[3]=(h*l*r-o*d*r-h*n*c+i*d*c+o*n*A-i*l*A)*T,e[4]=y*T,e[5]=(u*p*r-m*d*r+m*n*A-t*p*A-u*n*f+t*d*f)*T,e[6]=(m*l*r-a*p*r-m*n*c+t*p*c+a*n*f-t*l*f)*T,e[7]=(a*d*r-u*l*r+u*n*c-t*d*c-a*n*A+t*l*A)*T,e[8]=E*T,e[9]=(m*h*r-u*g*r-m*i*A+t*g*A+u*i*f-t*h*f)*T,e[10]=(a*g*r-m*o*r+m*i*c-t*g*c-a*i*f+t*o*f)*T,e[11]=(u*o*r-a*h*r-u*i*c+t*h*c+a*i*A-t*o*A)*T,e[12]=w*T,e[13]=(u*g*n-m*h*n+m*i*d-t*g*d-u*i*p+t*h*p)*T,e[14]=(m*o*n-a*g*n-m*i*l+t*g*l+a*i*p-t*o*p)*T,e[15]=(a*h*n-u*o*n+u*i*l-t*h*l-a*i*d+t*o*d)*T,this}scale(e){let t=this.elements,i=e.x,n=e.y,r=e.z;return t[0]*=i,t[4]*=n,t[8]*=r,t[1]*=i,t[5]*=n,t[9]*=r,t[2]*=i,t[6]*=n,t[10]*=r,t[3]*=i,t[7]*=n,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],n=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,n))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),n=Math.sin(t),r=1-i,a=e.x,o=e.y,l=e.z,c=r*a,u=r*o;return this.set(c*a+i,c*o-n*l,c*l+n*o,0,c*o+n*l,u*o+i,u*l-n*a,0,c*l-n*o,u*l+n*a,r*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,n,r,a){return this.set(1,i,r,0,e,1,a,0,t,n,1,0,0,0,0,1),this}compose(e,t,i){let n=this.elements,r=t._x,a=t._y,o=t._z,l=t._w,c=r+r,u=a+a,h=o+o,d=r*c,A=r*u,m=r*h,g=a*u,p=a*h,f=o*h,S=l*c,y=l*u,E=l*h,w=i.x,b=i.y,T=i.z;return n[0]=(1-(g+f))*w,n[1]=(A+E)*w,n[2]=(m-y)*w,n[3]=0,n[4]=(A-E)*b,n[5]=(1-(d+f))*b,n[6]=(p+S)*b,n[7]=0,n[8]=(m+y)*T,n[9]=(p-S)*T,n[10]=(1-(d+g))*T,n[11]=0,n[12]=e.x,n[13]=e.y,n[14]=e.z,n[15]=1,this}decompose(e,t,i){let n=this.elements,r=ls.set(n[0],n[1],n[2]).length(),a=ls.set(n[4],n[5],n[6]).length(),o=ls.set(n[8],n[9],n[10]).length();this.determinant()<0&&(r=-r),e.x=n[12],e.y=n[13],e.z=n[14],gi.copy(this);let c=1/r,u=1/a,h=1/o;return gi.elements[0]*=c,gi.elements[1]*=c,gi.elements[2]*=c,gi.elements[4]*=u,gi.elements[5]*=u,gi.elements[6]*=u,gi.elements[8]*=h,gi.elements[9]*=h,gi.elements[10]*=h,t.setFromRotationMatrix(gi),i.x=r,i.y=a,i.z=o,this}makePerspective(e,t,i,n,r,a,o=Mi,l=!1){let c=this.elements,u=2*r/(t-e),h=2*r/(i-n),d=(t+e)/(t-e),A=(i+n)/(i-n),m,g;if(l)m=r/(a-r),g=a*r/(a-r);else if(o===Mi)m=-(a+r)/(a-r),g=-2*a*r/(a-r);else if(o===ur)m=-a/(a-r),g=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=u,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=h,c[9]=A,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=g,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,n,r,a,o=Mi,l=!1){let c=this.elements,u=2/(t-e),h=2/(i-n),d=-(t+e)/(t-e),A=-(i+n)/(i-n),m,g;if(l)m=1/(a-r),g=a/(a-r);else if(o===Mi)m=-2/(a-r),g=-(a+r)/(a-r);else if(o===ur)m=-1/(a-r),g=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=u,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=h,c[9]=0,c[13]=A,c[2]=0,c[6]=0,c[10]=m,c[14]=g,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let n=0;n<16;n++)if(t[n]!==i[n])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}},ls=new z,gi=new Ze,lf=new z(0,0,0),cf=new z(1,1,1),cn=new z,la=new z,ti=new z,Yu=new Ze,Ku=new kt,yi=class s{constructor(e=0,t=0,i=0,n=s.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=n}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,n=this._order){return this._x=e,this._y=t,this._z=i,this._order=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let n=e.elements,r=n[0],a=n[4],o=n[8],l=n[1],c=n[5],u=n[9],h=n[2],d=n[6],A=n[10];switch(t){case"XYZ":this._y=Math.asin(Qe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,A),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Qe(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,A),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(Qe(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-h,A),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Qe(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(d,A),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Qe(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(o,A));break;case"XZY":this._z=Math.asin(-Qe(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-u,A),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return Yu.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Yu,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Ku.setFromEuler(this),this.setFromQuaternion(Ku,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};yi.DEFAULT_ORDER="XYZ";var dr=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},uf=0,$u=new z,cs=new kt,Hi=new Ze,ca=new z,Ks=new z,hf=new z,df=new kt,eh=new z(1,0,0),th=new z(0,1,0),ih=new z(0,0,1),nh={type:"added"},Af={type:"removed"},us={type:"childadded",child:null},Cl={type:"childremoved",child:null},pt=class s extends Ni{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:uf++}),this.uuid=hi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let e=new z,t=new yi,i=new kt,n=new z(1,1,1);function r(){i.setFromEuler(t,!1)}function a(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:n},modelViewMatrix:{value:new Ze},normalMatrix:{value:new ke}}),this.matrix=new Ze,this.matrixWorld=new Ze,this.matrixAutoUpdate=s.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=s.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new dr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return cs.setFromAxisAngle(e,t),this.quaternion.multiply(cs),this}rotateOnWorldAxis(e,t){return cs.setFromAxisAngle(e,t),this.quaternion.premultiply(cs),this}rotateX(e){return this.rotateOnAxis(eh,e)}rotateY(e){return this.rotateOnAxis(th,e)}rotateZ(e){return this.rotateOnAxis(ih,e)}translateOnAxis(e,t){return $u.copy(e).applyQuaternion(this.quaternion),this.position.add($u.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(eh,e)}translateY(e){return this.translateOnAxis(th,e)}translateZ(e){return this.translateOnAxis(ih,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Hi.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?ca.copy(e):ca.set(e,t,i);let n=this.parent;this.updateWorldMatrix(!0,!1),Ks.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Hi.lookAt(Ks,ca,this.up):Hi.lookAt(ca,Ks,this.up),this.quaternion.setFromRotationMatrix(Hi),n&&(Hi.extractRotation(n.matrixWorld),cs.setFromRotationMatrix(Hi),this.quaternion.premultiply(cs.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(nh),us.child=e,this.dispatchEvent(us),us.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Af),Cl.child=e,this.dispatchEvent(Cl),Cl.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Hi.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Hi.multiply(e.parent.matrixWorld)),e.applyMatrix4(Hi),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(nh),us.child=e,this.dispatchEvent(us),us.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,n=this.children.length;i<n;i++){let a=this.children[i].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let n=this.children;for(let r=0,a=n.length;r<a;r++)n[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ks,e,hf),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ks,df,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let i=0,n=t.length;i<n;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,n=t.length;i<n;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,n=t.length;i<n;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t){let i=this.parent;if(e===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let n=this.children;for(let r=0,a=n.length;r<a;r++)n[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let n={};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.castShadow===!0&&(n.castShadow=!0),this.receiveShadow===!0&&(n.receiveShadow=!0),this.visible===!1&&(n.visible=!1),this.frustumCulled===!1&&(n.frustumCulled=!1),this.renderOrder!==0&&(n.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(n.userData=this.userData),n.layers=this.layers.mask,n.matrix=this.matrix.toArray(),n.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(n.matrixAutoUpdate=!1),this.isInstancedMesh&&(n.type="InstancedMesh",n.count=this.count,n.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(n.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(n.type="BatchedMesh",n.perObjectFrustumCulled=this.perObjectFrustumCulled,n.sortObjects=this.sortObjects,n.drawRanges=this._drawRanges,n.reservedRanges=this._reservedRanges,n.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),n.instanceInfo=this._instanceInfo.map(o=>({...o})),n.availableInstanceIds=this._availableInstanceIds.slice(),n.availableGeometryIds=this._availableGeometryIds.slice(),n.nextIndexStart=this._nextIndexStart,n.nextVertexStart=this._nextVertexStart,n.geometryCount=this._geometryCount,n.maxInstanceCount=this._maxInstanceCount,n.maxVertexCount=this._maxVertexCount,n.maxIndexCount=this._maxIndexCount,n.geometryInitialized=this._geometryInitialized,n.matricesTexture=this._matricesTexture.toJSON(e),n.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(n.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(n.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(n.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?n.background=this.background.toJSON():this.background.isTexture&&(n.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(n.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){n.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){let h=l[c];r(e.shapes,h)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(n.bindMode=this.bindMode,n.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),n.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(e.materials,this.material[l]));n.material=o}else n.material=r(e.materials,this.material);if(this.children.length>0){n.children=[];for(let o=0;o<this.children.length;o++)n.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){n.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];n.animations.push(r(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),u=a(e.images),h=a(e.shapes),d=a(e.skeletons),A=a(e.animations),m=a(e.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),u.length>0&&(i.images=u),h.length>0&&(i.shapes=h),d.length>0&&(i.skeletons=d),A.length>0&&(i.animations=A),m.length>0&&(i.nodes=m)}return i.object=n,i;function a(o){let l=[];for(let c in o){let u=o[c];delete u.metadata,l.push(u)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let n=e.children[i];this.add(n.clone())}return this}};pt.DEFAULT_UP=new z(0,1,0);pt.DEFAULT_MATRIX_AUTO_UPDATE=!0;pt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Ei=new z,ki=new z,Vl=new z,Gi=new z,hs=new z,ds=new z,sh=new z,Nl=new z,Pl=new z,Dl=new z,Ul=new et,Ll=new et,Bl=new et,dn=class s{constructor(e=new z,t=new z,i=new z){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,n){n.subVectors(i,t),Ei.subVectors(e,t),n.cross(Ei);let r=n.lengthSq();return r>0?n.multiplyScalar(1/Math.sqrt(r)):n.set(0,0,0)}static getBarycoord(e,t,i,n,r){Ei.subVectors(n,t),ki.subVectors(i,t),Vl.subVectors(e,t);let a=Ei.dot(Ei),o=Ei.dot(ki),l=Ei.dot(Vl),c=ki.dot(ki),u=ki.dot(Vl),h=a*c-o*o;if(h===0)return r.set(0,0,0),null;let d=1/h,A=(c*l-o*u)*d,m=(a*u-o*l)*d;return r.set(1-A-m,m,A)}static containsPoint(e,t,i,n){return this.getBarycoord(e,t,i,n,Gi)===null?!1:Gi.x>=0&&Gi.y>=0&&Gi.x+Gi.y<=1}static getInterpolation(e,t,i,n,r,a,o,l){return this.getBarycoord(e,t,i,n,Gi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Gi.x),l.addScaledVector(a,Gi.y),l.addScaledVector(o,Gi.z),l)}static getInterpolatedAttribute(e,t,i,n,r,a){return Ul.setScalar(0),Ll.setScalar(0),Bl.setScalar(0),Ul.fromBufferAttribute(e,t),Ll.fromBufferAttribute(e,i),Bl.fromBufferAttribute(e,n),a.setScalar(0),a.addScaledVector(Ul,r.x),a.addScaledVector(Ll,r.y),a.addScaledVector(Bl,r.z),a}static isFrontFacing(e,t,i,n){return Ei.subVectors(i,t),ki.subVectors(e,t),Ei.cross(ki).dot(n)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,n){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[n]),this}setFromAttributeAndIndices(e,t,i,n){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,n),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Ei.subVectors(this.c,this.b),ki.subVectors(this.a,this.b),Ei.cross(ki).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return s.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return s.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,n,r){return s.getInterpolation(e,this.a,this.b,this.c,t,i,n,r)}containsPoint(e){return s.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return s.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,n=this.b,r=this.c,a,o;hs.subVectors(n,i),ds.subVectors(r,i),Nl.subVectors(e,i);let l=hs.dot(Nl),c=ds.dot(Nl);if(l<=0&&c<=0)return t.copy(i);Pl.subVectors(e,n);let u=hs.dot(Pl),h=ds.dot(Pl);if(u>=0&&h<=u)return t.copy(n);let d=l*h-u*c;if(d<=0&&l>=0&&u<=0)return a=l/(l-u),t.copy(i).addScaledVector(hs,a);Dl.subVectors(e,r);let A=hs.dot(Dl),m=ds.dot(Dl);if(m>=0&&A<=m)return t.copy(r);let g=A*c-l*m;if(g<=0&&c>=0&&m<=0)return o=c/(c-m),t.copy(i).addScaledVector(ds,o);let p=u*m-A*h;if(p<=0&&h-u>=0&&A-m>=0)return sh.subVectors(r,n),o=(h-u)/(h-u+(A-m)),t.copy(n).addScaledVector(sh,o);let f=1/(p+g+d);return a=g*f,o=d*f,t.copy(i).addScaledVector(hs,a).addScaledVector(ds,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},fd={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},un={h:0,s:0,l:0},ua={h:0,s:0,l:0};function Fl(s,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?s+(e-s)*6*t:t<1/2?e:t<2/3?s+(e-s)*6*(2/3-t):s}var Se=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let n=e;n&&n.isColor?this.copy(n):typeof n=="number"?this.setHex(n):typeof n=="string"&&this.setStyle(n)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=ft){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Je.colorSpaceToWorking(this,t),this}setRGB(e,t,i,n=Je.workingColorSpace){return this.r=e,this.g=t,this.b=i,Je.colorSpaceToWorking(this,n),this}setHSL(e,t,i,n=Je.workingColorSpace){if(e=wc(e,1),t=Qe(t,0,1),i=Qe(i,0,1),t===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+t):i+t-i*t,a=2*i-r;this.r=Fl(a,r,e+1/3),this.g=Fl(a,r,e),this.b=Fl(a,r,e-1/3)}return Je.colorSpaceToWorking(this,n),this}setStyle(e,t=ft){function i(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let n;if(n=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=n[1],o=n[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(n=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=n[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=ft){let i=fd[e.toLowerCase()];return i!==void 0?this.setHex(i,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Wi(e.r),this.g=Wi(e.g),this.b=Wi(e.b),this}copyLinearToSRGB(e){return this.r=Es(e.r),this.g=Es(e.g),this.b=Es(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=ft){return Je.workingToColorSpace(Lt.copy(this),e),Math.round(Qe(Lt.r*255,0,255))*65536+Math.round(Qe(Lt.g*255,0,255))*256+Math.round(Qe(Lt.b*255,0,255))}getHexString(e=ft){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Je.workingColorSpace){Je.workingToColorSpace(Lt.copy(this),t);let i=Lt.r,n=Lt.g,r=Lt.b,a=Math.max(i,n,r),o=Math.min(i,n,r),l,c,u=(o+a)/2;if(o===a)l=0,c=0;else{let h=a-o;switch(c=u<=.5?h/(a+o):h/(2-a-o),a){case i:l=(n-r)/h+(n<r?6:0);break;case n:l=(r-i)/h+2;break;case r:l=(i-n)/h+4;break}l/=6}return e.h=l,e.s=c,e.l=u,e}getRGB(e,t=Je.workingColorSpace){return Je.workingToColorSpace(Lt.copy(this),t),e.r=Lt.r,e.g=Lt.g,e.b=Lt.b,e}getStyle(e=ft){Je.workingToColorSpace(Lt.copy(this),e);let t=Lt.r,i=Lt.g,n=Lt.b;return e!==ft?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${n.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(n*255)})`}offsetHSL(e,t,i){return this.getHSL(un),this.setHSL(un.h+e,un.s+t,un.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(un),e.getHSL(ua);let i=ar(un.h,ua.h,t),n=ar(un.s,ua.s,t),r=ar(un.l,ua.l,t);return this.setHSL(i,n,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,n=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*n,this.g=r[1]*t+r[4]*i+r[7]*n,this.b=r[2]*t+r[5]*i+r[8]*n,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Lt=new Se;Se.NAMES=fd;var ff=0,Jt=class extends Ni{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:ff++}),this.uuid=hi(),this.name="",this.type="Material",this.blending=Cn,this.side=ni,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Ca,this.blendDst=Va,this.blendEquation=An,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Se(0,0,0),this.blendAlpha=0,this.depthFunc=Vn,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=ic,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=zn,this.stencilZFail=zn,this.stencilZPass=zn,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let n=this[t];if(n===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}n&&n.isColor?n.set(i):n&&n.isVector3&&i&&i.isVector3?n.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==Cn&&(i.blending=this.blending),this.side!==ni&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==Ca&&(i.blendSrc=this.blendSrc),this.blendDst!==Va&&(i.blendDst=this.blendDst),this.blendEquation!==An&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==Vn&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==ic&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==zn&&(i.stencilFail=this.stencilFail),this.stencilZFail!==zn&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==zn&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function n(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(t){let r=n(e.textures),a=n(e.images);r.length>0&&(i.textures=r),a.length>0&&(i.images=a)}return i}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let n=t.length;i=new Array(n);for(let r=0;r!==n;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},si=class extends Jt{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Se(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new yi,this.combine=mc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var It=new z,ha=new te,pf=0,Ye=class{constructor(e,t,i=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:pf++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=Na,this.updateRanges=[],this.gpuType=di,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let n=0,r=this.itemSize;n<r;n++)this.array[e+n]=t.array[i+n];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)ha.fromBufferAttribute(this,t),ha.applyMatrix3(e),this.setXY(t,ha.x,ha.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)It.fromBufferAttribute(this,t),It.applyMatrix3(e),this.setXYZ(t,It.x,It.y,It.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)It.fromBufferAttribute(this,t),It.applyMatrix4(e),this.setXYZ(t,It.x,It.y,It.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)It.fromBufferAttribute(this,t),It.applyNormalMatrix(e),this.setXYZ(t,It.x,It.y,It.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)It.fromBufferAttribute(this,t),It.transformDirection(e),this.setXYZ(t,It.x,It.y,It.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=vi(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=rt(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=vi(t,this.array)),t}setX(e,t){return this.normalized&&(t=rt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=vi(t,this.array)),t}setY(e,t){return this.normalized&&(t=rt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=vi(t,this.array)),t}setZ(e,t){return this.normalized&&(t=rt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=vi(t,this.array)),t}setW(e,t){return this.normalized&&(t=rt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=rt(t,this.array),i=rt(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,n){return e*=this.itemSize,this.normalized&&(t=rt(t,this.array),i=rt(i,this.array),n=rt(n,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=n,this}setXYZW(e,t,i,n,r){return e*=this.itemSize,this.normalized&&(t=rt(t,this.array),i=rt(i,this.array),n=rt(n,this.array),r=rt(r,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=n,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==Na&&(e.usage=this.usage),e}};var Ar=class extends Ye{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var fr=class extends Ye{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var it=class extends Ye{constructor(e,t,i){super(new Float32Array(e),t,i)}},mf=0,ci=new Ze,Ol=new pt,As=new z,ii=new Gt,$s=new Gt,zt=new z,at=class s extends Ni{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:mf++}),this.uuid=hi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(zc(e)?fr:Ar)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new ke().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let n=this.attributes.tangent;return n!==void 0&&(n.transformDirection(e),n.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return ci.makeRotationFromQuaternion(e),this.applyMatrix4(ci),this}rotateX(e){return ci.makeRotationX(e),this.applyMatrix4(ci),this}rotateY(e){return ci.makeRotationY(e),this.applyMatrix4(ci),this}rotateZ(e){return ci.makeRotationZ(e),this.applyMatrix4(ci),this}translate(e,t,i){return ci.makeTranslation(e,t,i),this.applyMatrix4(ci),this}scale(e,t,i){return ci.makeScale(e,t,i),this.applyMatrix4(ci),this}lookAt(e){return Ol.lookAt(e),Ol.updateMatrix(),this.applyMatrix4(Ol.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(As).negate(),this.translate(As.x,As.y,As.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let n=0,r=e.length;n<r;n++){let a=e[n];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new it(i,3))}else{let i=Math.min(e.length,t.count);for(let n=0;n<i;n++){let r=e[n];t.setXYZ(n,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Gt);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new z(-1/0,-1/0,-1/0),new z(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,n=t.length;i<n;i++){let r=t[i];ii.setFromBufferAttribute(r),this.morphTargetsRelative?(zt.addVectors(this.boundingBox.min,ii.min),this.boundingBox.expandByPoint(zt),zt.addVectors(this.boundingBox.max,ii.max),this.boundingBox.expandByPoint(zt)):(this.boundingBox.expandByPoint(ii.min),this.boundingBox.expandByPoint(ii.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new jt);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new z,1/0);return}if(e){let i=this.boundingSphere.center;if(ii.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];$s.setFromBufferAttribute(o),this.morphTargetsRelative?(zt.addVectors(ii.min,$s.min),ii.expandByPoint(zt),zt.addVectors(ii.max,$s.max),ii.expandByPoint(zt)):(ii.expandByPoint($s.min),ii.expandByPoint($s.max))}ii.getCenter(i);let n=0;for(let r=0,a=e.count;r<a;r++)zt.fromBufferAttribute(e,r),n=Math.max(n,i.distanceToSquared(zt));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],l=this.morphTargetsRelative;for(let c=0,u=o.count;c<u;c++)zt.fromBufferAttribute(o,c),l&&(As.fromBufferAttribute(e,c),zt.add(As)),n=Math.max(n,i.distanceToSquared(zt))}this.boundingSphere.radius=Math.sqrt(n),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,n=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Ye(new Float32Array(4*i.count),4));let a=this.getAttribute("tangent"),o=[],l=[];for(let N=0;N<i.count;N++)o[N]=new z,l[N]=new z;let c=new z,u=new z,h=new z,d=new te,A=new te,m=new te,g=new z,p=new z;function f(N,x,R){c.fromBufferAttribute(i,N),u.fromBufferAttribute(i,x),h.fromBufferAttribute(i,R),d.fromBufferAttribute(r,N),A.fromBufferAttribute(r,x),m.fromBufferAttribute(r,R),u.sub(c),h.sub(c),A.sub(d),m.sub(d);let C=1/(A.x*m.y-m.x*A.y);isFinite(C)&&(g.copy(u).multiplyScalar(m.y).addScaledVector(h,-A.y).multiplyScalar(C),p.copy(h).multiplyScalar(A.x).addScaledVector(u,-m.x).multiplyScalar(C),o[N].add(g),o[x].add(g),o[R].add(g),l[N].add(p),l[x].add(p),l[R].add(p))}let S=this.groups;S.length===0&&(S=[{start:0,count:e.count}]);for(let N=0,x=S.length;N<x;++N){let R=S[N],C=R.start,O=R.count;for(let W=C,J=C+O;W<J;W+=3)f(e.getX(W+0),e.getX(W+1),e.getX(W+2))}let y=new z,E=new z,w=new z,b=new z;function T(N){w.fromBufferAttribute(n,N),b.copy(w);let x=o[N];y.copy(x),y.sub(w.multiplyScalar(w.dot(x))).normalize(),E.crossVectors(b,x);let C=E.dot(l[N])<0?-1:1;a.setXYZW(N,y.x,y.y,y.z,C)}for(let N=0,x=S.length;N<x;++N){let R=S[N],C=R.start,O=R.count;for(let W=C,J=C+O;W<J;W+=3)T(e.getX(W+0)),T(e.getX(W+1)),T(e.getX(W+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new Ye(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let d=0,A=i.count;d<A;d++)i.setXYZ(d,0,0,0);let n=new z,r=new z,a=new z,o=new z,l=new z,c=new z,u=new z,h=new z;if(e)for(let d=0,A=e.count;d<A;d+=3){let m=e.getX(d+0),g=e.getX(d+1),p=e.getX(d+2);n.fromBufferAttribute(t,m),r.fromBufferAttribute(t,g),a.fromBufferAttribute(t,p),u.subVectors(a,r),h.subVectors(n,r),u.cross(h),o.fromBufferAttribute(i,m),l.fromBufferAttribute(i,g),c.fromBufferAttribute(i,p),o.add(u),l.add(u),c.add(u),i.setXYZ(m,o.x,o.y,o.z),i.setXYZ(g,l.x,l.y,l.z),i.setXYZ(p,c.x,c.y,c.z)}else for(let d=0,A=t.count;d<A;d+=3)n.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),a.fromBufferAttribute(t,d+2),u.subVectors(a,r),h.subVectors(n,r),u.cross(h),i.setXYZ(d+0,u.x,u.y,u.z),i.setXYZ(d+1,u.x,u.y,u.z),i.setXYZ(d+2,u.x,u.y,u.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)zt.fromBufferAttribute(e,t),zt.normalize(),e.setXYZ(t,zt.x,zt.y,zt.z)}toNonIndexed(){function e(o,l){let c=o.array,u=o.itemSize,h=o.normalized,d=new c.constructor(l.length*u),A=0,m=0;for(let g=0,p=l.length;g<p;g++){o.isInterleavedBufferAttribute?A=l[g]*o.data.stride+o.offset:A=l[g]*u;for(let f=0;f<u;f++)d[m++]=c[A++]}return new Ye(d,u,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new s,i=this.index.array,n=this.attributes;for(let o in n){let l=n[o],c=e(l,i);t.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let u=0,h=c.length;u<h;u++){let d=c[u],A=e(d,i);l.push(A)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let n={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],u=[];for(let h=0,d=c.length;h<d;h++){let A=c[h];u.push(A.toJSON(e.data))}u.length>0&&(n[l]=u,r=!0)}r&&(e.data.morphAttributes=n,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let n=e.attributes;for(let c in n){let u=n[c];this.setAttribute(c,u.clone(t))}let r=e.morphAttributes;for(let c in r){let u=[],h=r[c];for(let d=0,A=h.length;d<A;d++)u.push(h[d].clone(t));this.morphAttributes[c]=u}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,u=a.length;c<u;c++){let h=a[c];this.addGroup(h.start,h.count,h.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},rh=new Ze,Tn=new Xi,da=new jt,ah=new z,Aa=new z,fa=new z,pa=new z,Zl=new z,ma=new z,oh=new z,ga=new z,Oe=class extends pt{constructor(e=new at,t=new si){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let n=t[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=n.length;r<a;r++){let o=n[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let i=this.geometry,n=i.attributes.position,r=i.morphAttributes.position,a=i.morphTargetsRelative;t.fromBufferAttribute(n,e);let o=this.morphTargetInfluences;if(r&&o){ma.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let u=o[l],h=r[l];u!==0&&(Zl.fromBufferAttribute(h,e),a?ma.addScaledVector(Zl,u):ma.addScaledVector(Zl.sub(t),u))}t.add(ma)}return t}raycast(e,t){let i=this.geometry,n=this.material,r=this.matrixWorld;n!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),da.copy(i.boundingSphere),da.applyMatrix4(r),Tn.copy(e.ray).recast(e.near),!(da.containsPoint(Tn.origin)===!1&&(Tn.intersectSphere(da,ah)===null||Tn.origin.distanceToSquared(ah)>(e.far-e.near)**2))&&(rh.copy(r).invert(),Tn.copy(e.ray).applyMatrix4(rh),!(i.boundingBox!==null&&Tn.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,Tn)))}_computeIntersections(e,t,i){let n,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,u=r.attributes.uv1,h=r.attributes.normal,d=r.groups,A=r.drawRange;if(o!==null)if(Array.isArray(a))for(let m=0,g=d.length;m<g;m++){let p=d[m],f=a[p.materialIndex],S=Math.max(p.start,A.start),y=Math.min(o.count,Math.min(p.start+p.count,A.start+A.count));for(let E=S,w=y;E<w;E+=3){let b=o.getX(E),T=o.getX(E+1),N=o.getX(E+2);n=Ea(this,f,e,i,c,u,h,b,T,N),n&&(n.faceIndex=Math.floor(E/3),n.face.materialIndex=p.materialIndex,t.push(n))}}else{let m=Math.max(0,A.start),g=Math.min(o.count,A.start+A.count);for(let p=m,f=g;p<f;p+=3){let S=o.getX(p),y=o.getX(p+1),E=o.getX(p+2);n=Ea(this,a,e,i,c,u,h,S,y,E),n&&(n.faceIndex=Math.floor(p/3),t.push(n))}}else if(l!==void 0)if(Array.isArray(a))for(let m=0,g=d.length;m<g;m++){let p=d[m],f=a[p.materialIndex],S=Math.max(p.start,A.start),y=Math.min(l.count,Math.min(p.start+p.count,A.start+A.count));for(let E=S,w=y;E<w;E+=3){let b=E,T=E+1,N=E+2;n=Ea(this,f,e,i,c,u,h,b,T,N),n&&(n.faceIndex=Math.floor(E/3),n.face.materialIndex=p.materialIndex,t.push(n))}}else{let m=Math.max(0,A.start),g=Math.min(l.count,A.start+A.count);for(let p=m,f=g;p<f;p+=3){let S=p,y=p+1,E=p+2;n=Ea(this,a,e,i,c,u,h,S,y,E),n&&(n.faceIndex=Math.floor(p/3),t.push(n))}}}};function gf(s,e,t,i,n,r,a,o){let l;if(e.side===Dt?l=i.intersectTriangle(a,r,n,!0,o):l=i.intersectTriangle(n,r,a,e.side===ni,o),l===null)return null;ga.copy(o),ga.applyMatrix4(s.matrixWorld);let c=t.ray.origin.distanceTo(ga);return c<t.near||c>t.far?null:{distance:c,point:ga.clone(),object:s}}function Ea(s,e,t,i,n,r,a,o,l,c){s.getVertexPosition(o,Aa),s.getVertexPosition(l,fa),s.getVertexPosition(c,pa);let u=gf(s,e,t,i,Aa,fa,pa,oh);if(u){let h=new z;dn.getBarycoord(oh,Aa,fa,pa,h),n&&(u.uv=dn.getInterpolatedAttribute(n,o,l,c,h,new te)),r&&(u.uv1=dn.getInterpolatedAttribute(r,o,l,c,h,new te)),a&&(u.normal=dn.getInterpolatedAttribute(a,o,l,c,h,new z),u.normal.dot(i.direction)>0&&u.normal.multiplyScalar(-1));let d={a:o,b:l,c,normal:new z,materialIndex:0};dn.getNormal(Aa,fa,pa,d.normal),u.face=d,u.barycoord=h}return u}var Nt=class s extends at{constructor(e=1,t=1,i=1,n=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:n,heightSegments:r,depthSegments:a};let o=this;n=Math.floor(n),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],u=[],h=[],d=0,A=0;m("z","y","x",-1,-1,i,t,e,a,r,0),m("z","y","x",1,-1,i,t,-e,a,r,1),m("x","z","y",1,1,e,i,t,n,a,2),m("x","z","y",1,-1,e,i,-t,n,a,3),m("x","y","z",1,-1,e,t,i,n,r,4),m("x","y","z",-1,-1,e,t,-i,n,r,5),this.setIndex(l),this.setAttribute("position",new it(c,3)),this.setAttribute("normal",new it(u,3)),this.setAttribute("uv",new it(h,2));function m(g,p,f,S,y,E,w,b,T,N,x){let R=E/T,C=w/N,O=E/2,W=w/2,J=b/2,Y=T+1,j=N+1,re=0,X=0,oe=new z;for(let Ae=0;Ae<j;Ae++){let ge=Ae*C-W;for(let Be=0;Be<Y;Be++){let Ue=Be*R-O;oe[g]=Ue*S,oe[p]=ge*y,oe[f]=J,c.push(oe.x,oe.y,oe.z),oe[g]=0,oe[p]=0,oe[f]=b>0?1:-1,u.push(oe.x,oe.y,oe.z),h.push(Be/T),h.push(1-Ae/N),re+=1}}for(let Ae=0;Ae<N;Ae++)for(let ge=0;ge<T;ge++){let Be=d+ge+Y*Ae,Ue=d+ge+Y*(Ae+1),je=d+(ge+1)+Y*(Ae+1),Xe=d+(ge+1)+Y*Ae;l.push(Be,Ue,Xe),l.push(Ue,je,Xe),X+=6}o.addGroup(A,X,x),A+=X,d+=re}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function Jn(s){let e={};for(let t in s){e[t]={};for(let i in s[t]){let n=s[t][i];n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)?n.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=n.clone():Array.isArray(n)?e[t][i]=n.slice():e[t][i]=n}}return e}function Zt(s){let e={};for(let t=0;t<s.length;t++){let i=Jn(s[t]);for(let n in i)e[n]=i[n]}return e}function Ef(s){let e=[];for(let t=0;t<s.length;t++)e.push(s[t].clone());return e}function Cc(s){let e=s.getRenderTarget();return e===null?s.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Je.workingColorSpace}var yn={clone:Jn,merge:Zt},vf=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Mf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,vt=class extends Jt{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=vf,this.fragmentShader=Mf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Jn(e.uniforms),this.uniformsGroups=Ef(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let a=this.uniforms[n].value;a&&a.isTexture?t.uniforms[n]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[n]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[n]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[n]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[n]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[n]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[n]={type:"m4",value:a.toArray()}:t.uniforms[n]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let n in this.extensions)this.extensions[n]===!0&&(i[n]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}},pr=class extends pt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ze,this.projectionMatrix=new Ze,this.projectionMatrixInverse=new Ze,this.coordinateSystem=Mi,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},hn=new z,lh=new te,ch=new te,Rt=class extends pr{constructor(e=50,t=1,i=.1,n=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=n,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Dn*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(rr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Dn*2*Math.atan(Math.tan(rr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){hn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(hn.x,hn.y).multiplyScalar(-e/hn.z),hn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(hn.x,hn.y).multiplyScalar(-e/hn.z)}getViewSize(e,t){return this.getViewBounds(e,lh,ch),t.subVectors(ch,lh)}setViewOffset(e,t,i,n,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=n,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(rr*.5*this.fov)/this.zoom,i=2*t,n=this.aspect*i,r=-.5*n,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*n/l,t-=a.offsetY*i/c,n*=a.width/l,i*=a.height/c}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+n,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},fs=-90,ps=1,La=class extends pt{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let n=new Rt(fs,ps,e,t);n.layers=this.layers,this.add(n);let r=new Rt(fs,ps,e,t);r.layers=this.layers,this.add(r);let a=new Rt(fs,ps,e,t);a.layers=this.layers,this.add(a);let o=new Rt(fs,ps,e,t);o.layers=this.layers,this.add(o);let l=new Rt(fs,ps,e,t);l.layers=this.layers,this.add(l);let c=new Rt(fs,ps,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,n,r,a,o,l]=t;for(let c of t)this.remove(c);if(e===Mi)i.up.set(0,1,0),i.lookAt(1,0,0),n.up.set(0,1,0),n.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===ur)i.up.set(0,-1,0),i.lookAt(-1,0,0),n.up.set(0,-1,0),n.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:n}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,u]=this.children,h=e.getRenderTarget(),d=e.getActiveCubeFace(),A=e.getActiveMipmapLevel(),m=e.xr.enabled;e.xr.enabled=!1;let g=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,e.setRenderTarget(i,0,n),e.render(t,r),e.setRenderTarget(i,1,n),e.render(t,a),e.setRenderTarget(i,2,n),e.render(t,o),e.setRenderTarget(i,3,n),e.render(t,l),e.setRenderTarget(i,4,n),e.render(t,c),i.texture.generateMipmaps=g,e.setRenderTarget(i,5,n),e.render(t,u),e.setRenderTarget(h,d,A),e.xr.enabled=m,i.texture.needsPMREMUpdate=!0}},mr=class extends Ct{constructor(e=[],t=Gn,i,n,r,a,o,l,c,u){super(e,t,i,n,r,a,o,l,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Ba=class extends Vt{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},n=[i,i,i,i,i,i];this.texture=new mr(n),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},n=new Nt(5,5,5),r=new vt({name:"CubemapFromEquirect",uniforms:Jn(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Dt,blending:ai});r.uniforms.tEquirect.value=t;let a=new Oe(n,r),o=t.minFilter;return t.minFilter===Qt&&(t.minFilter=xt),new La(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,i=!0,n=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,i,n);e.setRenderTarget(r)}},Bt=class extends pt{constructor(){super(),this.isGroup=!0,this.type="Group"}},yf={type:"move"},_s=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Bt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Bt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new z,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new z),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Bt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new z,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new z),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let n=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let g of e.hand.values()){let p=t.getJointPose(g,i),f=this._getHandJoint(c,g);p!==null&&(f.matrix.fromArray(p.transform.matrix),f.matrix.decompose(f.position,f.rotation,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=p.radius),f.visible=p!==null}let u=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],d=u.position.distanceTo(h.position),A=.02,m=.005;c.inputState.pinching&&d>A+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&d<=A-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(n=t.getPose(e.targetRaySpace,i),n===null&&r!==null&&(n=r),n!==null&&(o.matrix.fromArray(n.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,n.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(n.linearVelocity)):o.hasLinearVelocity=!1,n.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(n.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(yf)))}return o!==null&&(o.visible=n!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new Bt;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}};var gr=class s{constructor(e,t=1,i=1e3){this.isFog=!0,this.name="",this.color=new Se(e),this.near=t,this.far=i}clone(){return new s(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},Un=class extends pt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new yi,this.environmentIntensity=1,this.environmentRotation=new yi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},Is=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Na,this.updateRanges=[],this.version=0,this.uuid=hi()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,i){e*=this.stride,i*=t.stride;for(let n=0,r=this.stride;n<r;n++)this.array[e+n]=t.array[i+n];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=hi()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),i=new this.constructor(t,this.stride);return i.setUsage(this.usage),i}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=hi()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},Ht=new z,Ss=class s{constructor(e,t,i,n=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=i,this.normalized=n}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,i=this.data.count;t<i;t++)Ht.fromBufferAttribute(this,t),Ht.applyMatrix4(e),this.setXYZ(t,Ht.x,Ht.y,Ht.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)Ht.fromBufferAttribute(this,t),Ht.applyNormalMatrix(e),this.setXYZ(t,Ht.x,Ht.y,Ht.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)Ht.fromBufferAttribute(this,t),Ht.transformDirection(e),this.setXYZ(t,Ht.x,Ht.y,Ht.z);return this}getComponent(e,t){let i=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(i=vi(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=rt(i,this.array)),this.data.array[e*this.data.stride+this.offset+t]=i,this}setX(e,t){return this.normalized&&(t=rt(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=rt(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=rt(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=rt(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=vi(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=vi(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=vi(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=vi(t,this.array)),t}setXY(e,t,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=rt(t,this.array),i=rt(i,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=i,this}setXYZ(e,t,i,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=rt(t,this.array),i=rt(i,this.array),n=rt(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=n,this}setXYZW(e,t,i,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=rt(t,this.array),i=rt(i,this.array),n=rt(n,this.array),r=rt(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=n,this.data.array[e+3]=r,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let n=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[n+r])}return new Ye(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new s(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let n=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[n+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}};var uh=new z,hh=new et,dh=new et,Rf=new z,Ah=new Ze,va=new z,ql=new jt,fh=new Ze,Hl=new Xi,Er=class extends Oe{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Kl,this.bindMatrix=new Ze,this.bindMatrixInverse=new Ze,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new Gt),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let i=0;i<t.count;i++)this.getVertexPosition(i,va),this.boundingBox.expandByPoint(va)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new jt),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let i=0;i<t.count;i++)this.getVertexPosition(i,va),this.boundingSphere.expandByPoint(va)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}raycast(e,t){let i=this.material,n=this.matrixWorld;i!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ql.copy(this.boundingSphere),ql.applyMatrix4(n),e.ray.intersectsSphere(ql)!==!1&&(fh.copy(n).invert(),Hl.copy(e.ray).applyMatrix4(fh),!(this.boundingBox!==null&&Hl.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,Hl)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new et,t=this.geometry.attributes.skinWeight;for(let i=0,n=t.count;i<n;i++){e.fromBufferAttribute(t,i);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(i,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===Kl?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===ed?this.bindMatrixInverse.copy(this.bindMatrix).invert():console.warn("THREE.SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let i=this.skeleton,n=this.geometry;hh.fromBufferAttribute(n.attributes.skinIndex,e),dh.fromBufferAttribute(n.attributes.skinWeight,e),uh.copy(t).applyMatrix4(this.bindMatrix),t.set(0,0,0);for(let r=0;r<4;r++){let a=dh.getComponent(r);if(a!==0){let o=hh.getComponent(r);Ah.multiplyMatrices(i.bones[o].matrixWorld,i.boneInverses[o]),t.addScaledVector(Rf.copy(uh).applyMatrix4(Ah),a)}}return t.applyMatrix4(this.bindMatrixInverse)}},bs=class extends pt{constructor(){super(),this.isBone=!0,this.type="Bone"}},Ri=class extends Ct{constructor(e=null,t=1,i=1,n,r,a,o,l,c=Pt,u=Pt,h,d){super(null,a,o,l,c,u,n,r,h,d),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},ph=new Ze,xf=new Ze,vr=class s{constructor(e=[],t=[]){this.uuid=hi(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.boneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){console.warn("THREE.Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let i=0,n=this.bones.length;i<n;i++)this.boneInverses.push(new Ze)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let i=new Ze;this.bones[e]&&i.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(i)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let i=this.bones[e];i&&i.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let i=this.bones[e];i&&(i.parent&&i.parent.isBone?(i.matrix.copy(i.parent.matrixWorld).invert(),i.matrix.multiply(i.matrixWorld)):i.matrix.copy(i.matrixWorld),i.matrix.decompose(i.position,i.quaternion,i.scale))}}update(){let e=this.bones,t=this.boneInverses,i=this.boneMatrices,n=this.boneTexture;for(let r=0,a=e.length;r<a;r++){let o=e[r]?e[r].matrixWorld:xf;ph.multiplyMatrices(o,t[r]),ph.toArray(i,r*16)}n!==null&&(n.needsUpdate=!0)}clone(){return new s(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let i=new Ri(t,e,e,Wt,di);return i.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=i,this}getBoneByName(e){for(let t=0,i=this.bones.length;t<i;t++){let n=this.bones[t];if(n.name===e)return n}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let i=0,n=e.bones.length;i<n;i++){let r=e.bones[i],a=t[r];a===void 0&&(console.warn("THREE.Skeleton: No bone found with UUID:",r),a=new bs),this.bones.push(a),this.boneInverses.push(new Ze().fromArray(e.boneInverses[i]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,i=this.boneInverses;for(let n=0,r=t.length;n<r;n++){let a=t[n];e.bones.push(a.uuid);let o=i[n];e.boneInverses.push(o.toArray())}return e}},fn=class extends Ye{constructor(e,t,i,n=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=n}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},ms=new Ze,mh=new Ze,Ma=[],gh=new Gt,_f=new Ze,er=new Oe,tr=new jt,Mr=class extends Oe{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new fn(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let n=0;n<i;n++)this.setMatrixAt(n,_f)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Gt),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,ms),gh.copy(e.boundingBox).applyMatrix4(ms),this.boundingBox.union(gh)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new jt),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,ms),tr.copy(e.boundingSphere).applyMatrix4(ms),this.boundingSphere.union(tr)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let i=t.morphTargetInfluences,n=this.morphTexture.source.data.data,r=i.length+1,a=e*r+1;for(let o=0;o<i.length;o++)i[o]=n[a+o]}raycast(e,t){let i=this.matrixWorld,n=this.count;if(er.geometry=this.geometry,er.material=this.material,er.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),tr.copy(this.boundingSphere),tr.applyMatrix4(i),e.ray.intersectsSphere(tr)!==!1))for(let r=0;r<n;r++){this.getMatrixAt(r,ms),mh.multiplyMatrices(i,ms),er.matrixWorld=mh,er.raycast(e,Ma);for(let a=0,o=Ma.length;a<o;a++){let l=Ma[a];l.instanceId=r,l.object=this,t.push(l)}Ma.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new fn(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let i=t.morphTargetInfluences,n=i.length+1;this.morphTexture===null&&(this.morphTexture=new Ri(new Float32Array(n*this.count),n,this.count,Fs,di));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<i.length;c++)a+=i[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=n*e;r[l]=o,r.set(i,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},kl=new z,If=new z,Sf=new ke,ui=class{constructor(e=new z(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,n){return this.normal.set(e,t,i),this.constant=n,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let n=kl.subVectors(i,t).cross(If.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(n,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let i=e.delta(kl),n=this.normal.dot(i);if(n===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/n;return r<0||r>1?null:t.copy(e.start).addScaledVector(i,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||Sf.getNormalMatrix(e),n=this.coplanarPoint(kl).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-n.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},wn=new jt,bf=new te(.5,.5),ya=new z,Ts=class{constructor(e=new ui,t=new ui,i=new ui,n=new ui,r=new ui,a=new ui){this.planes=[e,t,i,n,r,a]}set(e,t,i,n,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(i),o[3].copy(n),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=Mi,i=!1){let n=this.planes,r=e.elements,a=r[0],o=r[1],l=r[2],c=r[3],u=r[4],h=r[5],d=r[6],A=r[7],m=r[8],g=r[9],p=r[10],f=r[11],S=r[12],y=r[13],E=r[14],w=r[15];if(n[0].setComponents(c-a,A-u,f-m,w-S).normalize(),n[1].setComponents(c+a,A+u,f+m,w+S).normalize(),n[2].setComponents(c+o,A+h,f+g,w+y).normalize(),n[3].setComponents(c-o,A-h,f-g,w-y).normalize(),i)n[4].setComponents(l,d,p,E).normalize(),n[5].setComponents(c-l,A-d,f-p,w-E).normalize();else if(n[4].setComponents(c-l,A-d,f-p,w-E).normalize(),t===Mi)n[5].setComponents(c+l,A+d,f+p,w+E).normalize();else if(t===ur)n[5].setComponents(l,d,p,E).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),wn.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),wn.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(wn)}intersectsSprite(e){wn.center.set(0,0,0);let t=bf.distanceTo(e.center);return wn.radius=.7071067811865476+t,wn.applyMatrix4(e.matrixWorld),this.intersectsSphere(wn)}intersectsSphere(e){let t=this.planes,i=e.center,n=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<n)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let n=t[i];if(ya.x=n.normal.x>0?e.max.x:e.min.x,ya.y=n.normal.y>0?e.max.y:e.min.y,ya.z=n.normal.z>0?e.max.z:e.min.z,n.distanceToPoint(ya)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var ws=class extends Jt{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Se(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Fa=new z,Oa=new z,Eh=new Ze,ir=new Xi,Ra=new jt,Gl=new z,vh=new z,Ln=class extends pt{constructor(e=new at,t=new ws){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[0];for(let n=1,r=t.count;n<r;n++)Fa.fromBufferAttribute(t,n-1),Oa.fromBufferAttribute(t,n),i[n]=i[n-1],i[n]+=Fa.distanceTo(Oa);e.setAttribute("lineDistance",new it(i,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){let i=this.geometry,n=this.matrixWorld,r=e.params.Line.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Ra.copy(i.boundingSphere),Ra.applyMatrix4(n),Ra.radius+=r,e.ray.intersectsSphere(Ra)===!1)return;Eh.copy(n).invert(),ir.copy(e.ray).applyMatrix4(Eh);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,u=i.index,d=i.attributes.position;if(u!==null){let A=Math.max(0,a.start),m=Math.min(u.count,a.start+a.count);for(let g=A,p=m-1;g<p;g+=c){let f=u.getX(g),S=u.getX(g+1),y=xa(this,e,ir,l,f,S,g);y&&t.push(y)}if(this.isLineLoop){let g=u.getX(m-1),p=u.getX(A),f=xa(this,e,ir,l,g,p,m-1);f&&t.push(f)}}else{let A=Math.max(0,a.start),m=Math.min(d.count,a.start+a.count);for(let g=A,p=m-1;g<p;g+=c){let f=xa(this,e,ir,l,g,g+1,g);f&&t.push(f)}if(this.isLineLoop){let g=xa(this,e,ir,l,m-1,A,m-1);g&&t.push(g)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let n=t[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=n.length;r<a;r++){let o=n[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function xa(s,e,t,i,n,r,a){let o=s.geometry.attributes.position;if(Fa.fromBufferAttribute(o,n),Oa.fromBufferAttribute(o,r),t.distanceSqToSegment(Fa,Oa,Gl,vh)>i)return;Gl.applyMatrix4(s.matrixWorld);let c=e.ray.origin.distanceTo(Gl);if(!(c<e.near||c>e.far))return{distance:c,point:vh.clone().applyMatrix4(s.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:s}}var Mh=new z,yh=new z,yr=class extends Ln{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,i=[];for(let n=0,r=t.count;n<r;n+=2)Mh.fromBufferAttribute(t,n),yh.fromBufferAttribute(t,n+1),i[n]=n===0?0:i[n-1],i[n+1]=i[n]+Mh.distanceTo(yh);e.setAttribute("lineDistance",new it(i,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},Rr=class extends Ln{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},zs=class extends Jt{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Se(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Rh=new Ze,nc=new Xi,_a=new jt,Ia=new z,xr=class extends pt{constructor(e=new at,t=new zs){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let i=this.geometry,n=this.matrixWorld,r=e.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),_a.copy(i.boundingSphere),_a.applyMatrix4(n),_a.radius+=r,e.ray.intersectsSphere(_a)===!1)return;Rh.copy(n).invert(),nc.copy(e.ray).applyMatrix4(Rh);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=i.index,h=i.attributes.position;if(c!==null){let d=Math.max(0,a.start),A=Math.min(c.count,a.start+a.count);for(let m=d,g=A;m<g;m++){let p=c.getX(m);Ia.fromBufferAttribute(h,p),xh(Ia,p,l,n,e,t,this)}}else{let d=Math.max(0,a.start),A=Math.min(h.count,a.start+a.count);for(let m=d,g=A;m<g;m++)Ia.fromBufferAttribute(h,m),xh(Ia,m,l,n,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let n=t[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=n.length;r<a;r++){let o=n[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function xh(s,e,t,i,n,r,a){let o=nc.distanceSqToPoint(s);if(o<t){let l=new z;nc.closestPointToPoint(s,l),l.applyMatrix4(i);let c=n.ray.origin.distanceTo(l);if(c<n.near||c>n.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var _r=class extends Ct{constructor(e,t,i=Mn,n,r,a,o=Pt,l=Pt,c,u=Ms,h=1){if(u!==Ms&&u!==Bs)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:e,height:t,depth:h};super(d,n,r,a,o,l,u,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new xs(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},Ir=class extends Ct{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}};var Sr=class s extends at{constructor(e=1,t=1,i=1,n=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:n,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;n=Math.floor(n),r=Math.floor(r);let u=[],h=[],d=[],A=[],m=0,g=[],p=i/2,f=0;S(),a===!1&&(e>0&&y(!0),t>0&&y(!1)),this.setIndex(u),this.setAttribute("position",new it(h,3)),this.setAttribute("normal",new it(d,3)),this.setAttribute("uv",new it(A,2));function S(){let E=new z,w=new z,b=0,T=(t-e)/i;for(let N=0;N<=r;N++){let x=[],R=N/r,C=R*(t-e)+e;for(let O=0;O<=n;O++){let W=O/n,J=W*l+o,Y=Math.sin(J),j=Math.cos(J);w.x=C*Y,w.y=-R*i+p,w.z=C*j,h.push(w.x,w.y,w.z),E.set(Y,T,j).normalize(),d.push(E.x,E.y,E.z),A.push(W,1-R),x.push(m++)}g.push(x)}for(let N=0;N<n;N++)for(let x=0;x<r;x++){let R=g[x][N],C=g[x+1][N],O=g[x+1][N+1],W=g[x][N+1];(e>0||x!==0)&&(u.push(R,C,W),b+=3),(t>0||x!==r-1)&&(u.push(C,O,W),b+=3)}c.addGroup(f,b,0),f+=b}function y(E){let w=m,b=new te,T=new z,N=0,x=E===!0?e:t,R=E===!0?1:-1;for(let O=1;O<=n;O++)h.push(0,p*R,0),d.push(0,R,0),A.push(.5,.5),m++;let C=m;for(let O=0;O<=n;O++){let J=O/n*l+o,Y=Math.cos(J),j=Math.sin(J);T.x=x*j,T.y=p*R,T.z=x*Y,h.push(T.x,T.y,T.z),d.push(0,R,0),b.x=Y*.5+.5,b.y=j*.5*R+.5,A.push(b.x,b.y),m++}for(let O=0;O<n;O++){let W=w+O,J=C+O;E===!0?u.push(J,J+1,W):u.push(J+1,J,W),N+=3}c.addGroup(f,N,E===!0?1:2),f+=N}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var ri=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(e,t){let i=this.getUtoTmapping(e);return this.getPoint(i,t)}getPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return t}getSpacedPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPointAt(i/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],i,n=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)i=this.getPoint(a/e),r+=i.distanceTo(n),t.push(r),n=i;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let i=this.getLengths(),n=0,r=i.length,a;t?a=t:a=e*i[r-1];let o=0,l=r-1,c;for(;o<=l;)if(n=Math.floor(o+(l-o)/2),c=i[n]-a,c<0)o=n+1;else if(c>0)l=n-1;else{l=n;break}if(n=l,i[n]===a)return n/(r-1);let u=i[n],d=i[n+1]-u,A=(a-u)/d;return(n+A)/(r-1)}getTangent(e,t){let n=e-1e-4,r=e+1e-4;n<0&&(n=0),r>1&&(r=1);let a=this.getPoint(n),o=this.getPoint(r),l=t||(a.isVector2?new te:new z);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){let i=this.getUtoTmapping(e);return this.getTangent(i,t)}computeFrenetFrames(e,t=!1){let i=new z,n=[],r=[],a=[],o=new z,l=new Ze;for(let A=0;A<=e;A++){let m=A/e;n[A]=this.getTangentAt(m,new z)}r[0]=new z,a[0]=new z;let c=Number.MAX_VALUE,u=Math.abs(n[0].x),h=Math.abs(n[0].y),d=Math.abs(n[0].z);u<=c&&(c=u,i.set(1,0,0)),h<=c&&(c=h,i.set(0,1,0)),d<=c&&i.set(0,0,1),o.crossVectors(n[0],i).normalize(),r[0].crossVectors(n[0],o),a[0].crossVectors(n[0],r[0]);for(let A=1;A<=e;A++){if(r[A]=r[A-1].clone(),a[A]=a[A-1].clone(),o.crossVectors(n[A-1],n[A]),o.length()>Number.EPSILON){o.normalize();let m=Math.acos(Qe(n[A-1].dot(n[A]),-1,1));r[A].applyMatrix4(l.makeRotationAxis(o,m))}a[A].crossVectors(n[A],r[A])}if(t===!0){let A=Math.acos(Qe(r[0].dot(r[e]),-1,1));A/=e,n[0].dot(o.crossVectors(r[0],r[e]))>0&&(A=-A);for(let m=1;m<=e;m++)r[m].applyMatrix4(l.makeRotationAxis(n[m],A*m)),a[m].crossVectors(n[m],r[m])}return{tangents:n,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},Cs=class extends ri{constructor(e=0,t=0,i=1,n=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=i,this.yRadius=n,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(e,t=new te){let i=t,n=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=n;for(;r>n;)r-=n;r<Number.EPSILON&&(a?r=0:r=n),this.aClockwise===!0&&!a&&(r===n?r=-n:r=r-n);let o=this.aStartAngle+e*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let u=Math.cos(this.aRotation),h=Math.sin(this.aRotation),d=l-this.aX,A=c-this.aY;l=d*u-A*h+this.aX,c=d*h+A*u+this.aY}return i.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Za=class extends Cs{constructor(e,t,i,n,r,a){super(e,t,i,i,n,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function Vc(){let s=0,e=0,t=0,i=0;function n(r,a,o,l){s=r,e=o,t=-3*r+3*a-2*o-l,i=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){n(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,u,h){let d=(a-r)/c-(o-r)/(c+u)+(o-a)/u,A=(o-a)/u-(l-a)/(u+h)+(l-o)/h;d*=u,A*=u,n(a,o,d,A)},calc:function(r){let a=r*r,o=a*r;return s+e*r+t*a+i*o}}}var Sa=new z,Ql=new Vc,Wl=new Vc,Xl=new Vc,pn=class extends ri{constructor(e=[],t=!1,i="centripetal",n=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=i,this.tension=n}getPoint(e,t=new z){let i=t,n=this.points,r=n.length,a=(r-(this.closed?0:1))*e,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,u;this.closed||o>0?c=n[(o-1)%r]:(Sa.subVectors(n[0],n[1]).add(n[0]),c=Sa);let h=n[o%r],d=n[(o+1)%r];if(this.closed||o+2<r?u=n[(o+2)%r]:(Sa.subVectors(n[r-1],n[r-2]).add(n[r-1]),u=Sa),this.curveType==="centripetal"||this.curveType==="chordal"){let A=this.curveType==="chordal"?.5:.25,m=Math.pow(c.distanceToSquared(h),A),g=Math.pow(h.distanceToSquared(d),A),p=Math.pow(d.distanceToSquared(u),A);g<1e-4&&(g=1),m<1e-4&&(m=g),p<1e-4&&(p=g),Ql.initNonuniformCatmullRom(c.x,h.x,d.x,u.x,m,g,p),Wl.initNonuniformCatmullRom(c.y,h.y,d.y,u.y,m,g,p),Xl.initNonuniformCatmullRom(c.z,h.z,d.z,u.z,m,g,p)}else this.curveType==="catmullrom"&&(Ql.initCatmullRom(c.x,h.x,d.x,u.x,this.tension),Wl.initCatmullRom(c.y,h.y,d.y,u.y,this.tension),Xl.initCatmullRom(c.z,h.z,d.z,u.z,this.tension));return i.set(Ql.calc(l),Wl.calc(l),Xl.calc(l)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let n=e.points[t];this.points.push(new z().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function _h(s,e,t,i,n){let r=(i-e)*.5,a=(n-t)*.5,o=s*s,l=s*o;return(2*t-2*i+r+a)*l+(-3*t+3*i-2*r-a)*o+r*s+t}function Tf(s,e){let t=1-s;return t*t*e}function wf(s,e){return 2*(1-s)*s*e}function zf(s,e){return s*s*e}function or(s,e,t,i){return Tf(s,e)+wf(s,t)+zf(s,i)}function Cf(s,e){let t=1-s;return t*t*t*e}function Vf(s,e){let t=1-s;return 3*t*t*s*e}function Nf(s,e){return 3*(1-s)*s*s*e}function Pf(s,e){return s*s*s*e}function lr(s,e,t,i,n){return Cf(s,e)+Vf(s,t)+Nf(s,i)+Pf(s,n)}var br=class extends ri{constructor(e=new te,t=new te,i=new te,n=new te){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=i,this.v3=n}getPoint(e,t=new te){let i=t,n=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(lr(e,n.x,r.x,a.x,o.x),lr(e,n.y,r.y,a.y,o.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},qa=class extends ri{constructor(e=new z,t=new z,i=new z,n=new z){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=i,this.v3=n}getPoint(e,t=new z){let i=t,n=this.v0,r=this.v1,a=this.v2,o=this.v3;return i.set(lr(e,n.x,r.x,a.x,o.x),lr(e,n.y,r.y,a.y,o.y),lr(e,n.z,r.z,a.z,o.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Tr=class extends ri{constructor(e=new te,t=new te){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new te){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new te){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ha=class extends ri{constructor(e=new z,t=new z){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new z){let i=t;return e===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(e).add(this.v1)),i}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new z){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},wr=class extends ri{constructor(e=new te,t=new te,i=new te){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new te){let i=t,n=this.v0,r=this.v1,a=this.v2;return i.set(or(e,n.x,r.x,a.x),or(e,n.y,r.y,a.y)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},zr=class extends ri{constructor(e=new z,t=new z,i=new z){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new z){let i=t,n=this.v0,r=this.v1,a=this.v2;return i.set(or(e,n.x,r.x,a.x),or(e,n.y,r.y,a.y),or(e,n.z,r.z,a.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Cr=class extends ri{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new te){let i=t,n=this.points,r=(n.length-1)*e,a=Math.floor(r),o=r-a,l=n[a===0?a:a-1],c=n[a],u=n[a>n.length-2?n.length-1:a+1],h=n[a>n.length-3?n.length-1:a+2];return i.set(_h(o,l.x,c.x,u.x,h.x),_h(o,l.y,c.y,u.y,h.y)),i}copy(e){super.copy(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,i=this.points.length;t<i;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,i=e.points.length;t<i;t++){let n=e.points[t];this.points.push(new te().fromArray(n))}return this}},ka=Object.freeze({__proto__:null,ArcCurve:Za,CatmullRomCurve3:pn,CubicBezierCurve:br,CubicBezierCurve3:qa,EllipseCurve:Cs,LineCurve:Tr,LineCurve3:Ha,QuadraticBezierCurve:wr,QuadraticBezierCurve3:zr,SplineCurve:Cr}),Ga=class extends ri{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let i=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new ka[i](t,e))}return this}getPoint(e,t){let i=e*this.getLength(),n=this.getCurveLengths(),r=0;for(;r<n.length;){if(n[r]>=i){let a=n[r]-i,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let i=0,n=this.curves.length;i<n;i++)t+=this.curves[i].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],i;for(let n=0,r=this.curves;n<r.length;n++){let a=r[n],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,l=a.getPoints(o);for(let c=0;c<l.length;c++){let u=l[c];i&&i.equals(u)||(t.push(u),i=u)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let n=e.curves[t];this.curves.push(n.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,i=this.curves.length;t<i;t++){let n=this.curves[t];e.curves.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,i=e.curves.length;t<i;t++){let n=e.curves[t];this.curves.push(new ka[n.type]().fromJSON(n))}return this}},Bn=class extends Ga{constructor(e){super(),this.type="Path",this.currentPoint=new te,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,i=e.length;t<i;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let i=new Tr(this.currentPoint.clone(),new te(e,t));return this.curves.push(i),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,i,n){let r=new wr(this.currentPoint.clone(),new te(e,t),new te(i,n));return this.curves.push(r),this.currentPoint.set(i,n),this}bezierCurveTo(e,t,i,n,r,a){let o=new br(this.currentPoint.clone(),new te(e,t),new te(i,n),new te(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),i=new Cr(t);return this.curves.push(i),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,i,n,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+o,t+l,i,n,r,a),this}absarc(e,t,i,n,r,a){return this.absellipse(e,t,i,i,n,r,a),this}ellipse(e,t,i,n,r,a,o,l){let c=this.currentPoint.x,u=this.currentPoint.y;return this.absellipse(e+c,t+u,i,n,r,a,o,l),this}absellipse(e,t,i,n,r,a,o,l){let c=new Cs(e,t,i,n,r,a,o,l);if(this.curves.length>0){let h=c.getPoint(0);h.equals(this.currentPoint)||this.lineTo(h.x,h.y)}this.curves.push(c);let u=c.getPoint(1);return this.currentPoint.copy(u),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},xi=class extends Bn{constructor(e){super(e),this.uuid=hi(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let i=0,n=this.holes.length;i<n;i++)t[i]=this.holes[i].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let n=e.holes[t];this.holes.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,i=this.holes.length;t<i;t++){let n=this.holes[t];e.holes.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,i=e.holes.length;t<i;t++){let n=e.holes[t];this.holes.push(new Bn().fromJSON(n))}return this}};function Df(s,e,t=2){let i=e&&e.length,n=i?e[0]*t:s.length,r=pd(s,0,n,t,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(i&&(r=Of(s,e,r,t)),s.length>80*t){o=1/0,l=1/0;let u=-1/0,h=-1/0;for(let d=t;d<n;d+=t){let A=s[d],m=s[d+1];A<o&&(o=A),m<l&&(l=m),A>u&&(u=A),m>h&&(h=m)}c=Math.max(u-o,h-l),c=c!==0?32767/c:0}return Vr(r,a,t,o,l,c,0),a}function pd(s,e,t,i,n){let r;if(n===Yf(s,e,t,i)>0)for(let a=e;a<t;a+=i)r=Ih(a/i|0,s[a],s[a+1],r);else for(let a=t-i;a>=e;a-=i)r=Ih(a/i|0,s[a],s[a+1],r);return r&&Vs(r,r.next)&&(Pr(r),r=r.next),r}function Fn(s,e){if(!s)return s;e||(e=s);let t=s,i;do if(i=!1,!t.steiner&&(Vs(t,t.next)||Et(t.prev,t,t.next)===0)){if(Pr(t),t=e=t.prev,t===t.next)break;i=!0}else t=t.next;while(i||t!==e);return e}function Vr(s,e,t,i,n,r,a){if(!s)return;!a&&r&&Gf(s,i,n,r);let o=s;for(;s.prev!==s.next;){let l=s.prev,c=s.next;if(r?Lf(s,i,n,r):Uf(s)){e.push(l.i,s.i,c.i),Pr(s),s=c.next,o=c.next;continue}if(s=c,s===o){a?a===1?(s=Bf(Fn(s),e),Vr(s,e,t,i,n,r,2)):a===2&&Ff(s,e,t,i,n,r):Vr(Fn(s),e,t,i,n,r,1);break}}}function Uf(s){let e=s.prev,t=s,i=s.next;if(Et(e,t,i)>=0)return!1;let n=e.x,r=t.x,a=i.x,o=e.y,l=t.y,c=i.y,u=Math.min(n,r,a),h=Math.min(o,l,c),d=Math.max(n,r,a),A=Math.max(o,l,c),m=i.next;for(;m!==e;){if(m.x>=u&&m.x<=d&&m.y>=h&&m.y<=A&&sr(n,o,r,l,a,c,m.x,m.y)&&Et(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function Lf(s,e,t,i){let n=s.prev,r=s,a=s.next;if(Et(n,r,a)>=0)return!1;let o=n.x,l=r.x,c=a.x,u=n.y,h=r.y,d=a.y,A=Math.min(o,l,c),m=Math.min(u,h,d),g=Math.max(o,l,c),p=Math.max(u,h,d),f=sc(A,m,e,t,i),S=sc(g,p,e,t,i),y=s.prevZ,E=s.nextZ;for(;y&&y.z>=f&&E&&E.z<=S;){if(y.x>=A&&y.x<=g&&y.y>=m&&y.y<=p&&y!==n&&y!==a&&sr(o,u,l,h,c,d,y.x,y.y)&&Et(y.prev,y,y.next)>=0||(y=y.prevZ,E.x>=A&&E.x<=g&&E.y>=m&&E.y<=p&&E!==n&&E!==a&&sr(o,u,l,h,c,d,E.x,E.y)&&Et(E.prev,E,E.next)>=0))return!1;E=E.nextZ}for(;y&&y.z>=f;){if(y.x>=A&&y.x<=g&&y.y>=m&&y.y<=p&&y!==n&&y!==a&&sr(o,u,l,h,c,d,y.x,y.y)&&Et(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;E&&E.z<=S;){if(E.x>=A&&E.x<=g&&E.y>=m&&E.y<=p&&E!==n&&E!==a&&sr(o,u,l,h,c,d,E.x,E.y)&&Et(E.prev,E,E.next)>=0)return!1;E=E.nextZ}return!0}function Bf(s,e){let t=s;do{let i=t.prev,n=t.next.next;!Vs(i,n)&&gd(i,t,t.next,n)&&Nr(i,n)&&Nr(n,i)&&(e.push(i.i,t.i,n.i),Pr(t),Pr(t.next),t=s=n),t=t.next}while(t!==s);return Fn(t)}function Ff(s,e,t,i,n,r){let a=s;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&Xf(a,o)){let l=Ed(a,o);a=Fn(a,a.next),l=Fn(l,l.next),Vr(a,e,t,i,n,r,0),Vr(l,e,t,i,n,r,0);return}o=o.next}a=a.next}while(a!==s)}function Of(s,e,t,i){let n=[];for(let r=0,a=e.length;r<a;r++){let o=e[r]*i,l=r<a-1?e[r+1]*i:s.length,c=pd(s,o,l,i,!1);c===c.next&&(c.steiner=!0),n.push(Wf(c))}n.sort(Zf);for(let r=0;r<n.length;r++)t=qf(n[r],t);return t}function Zf(s,e){let t=s.x-e.x;if(t===0&&(t=s.y-e.y,t===0)){let i=(s.next.y-s.y)/(s.next.x-s.x),n=(e.next.y-e.y)/(e.next.x-e.x);t=i-n}return t}function qf(s,e){let t=Hf(s,e);if(!t)return e;let i=Ed(t,s);return Fn(i,i.next),Fn(t,t.next)}function Hf(s,e){let t=e,i=s.x,n=s.y,r=-1/0,a;if(Vs(s,t))return t;do{if(Vs(s,t.next))return t.next;if(n<=t.y&&n>=t.next.y&&t.next.y!==t.y){let h=t.x+(n-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(h<=i&&h>r&&(r=h,a=t.x<t.next.x?t:t.next,h===i))return a}t=t.next}while(t!==e);if(!a)return null;let o=a,l=a.x,c=a.y,u=1/0;t=a;do{if(i>=t.x&&t.x>=l&&i!==t.x&&md(n<c?i:r,n,l,c,n<c?r:i,n,t.x,t.y)){let h=Math.abs(n-t.y)/(i-t.x);Nr(t,s)&&(h<u||h===u&&(t.x>a.x||t.x===a.x&&kf(a,t)))&&(a=t,u=h)}t=t.next}while(t!==o);return a}function kf(s,e){return Et(s.prev,s,e.prev)<0&&Et(e.next,s,s.next)<0}function Gf(s,e,t,i){let n=s;do n.z===0&&(n.z=sc(n.x,n.y,e,t,i)),n.prevZ=n.prev,n.nextZ=n.next,n=n.next;while(n!==s);n.prevZ.nextZ=null,n.prevZ=null,Qf(n)}function Qf(s){let e,t=1;do{let i=s,n;s=null;let r=null;for(e=0;i;){e++;let a=i,o=0;for(let c=0;c<t&&(o++,a=a.nextZ,!!a);c++);let l=t;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||i.z<=a.z)?(n=i,i=i.nextZ,o--):(n=a,a=a.nextZ,l--),r?r.nextZ=n:s=n,n.prevZ=r,r=n;i=a}r.nextZ=null,t*=2}while(e>1);return s}function sc(s,e,t,i,n){return s=(s-t)*n|0,e=(e-i)*n|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,s|e<<1}function Wf(s){let e=s,t=s;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==s);return t}function md(s,e,t,i,n,r,a,o){return(n-a)*(e-o)>=(s-a)*(r-o)&&(s-a)*(i-o)>=(t-a)*(e-o)&&(t-a)*(r-o)>=(n-a)*(i-o)}function sr(s,e,t,i,n,r,a,o){return!(s===a&&e===o)&&md(s,e,t,i,n,r,a,o)}function Xf(s,e){return s.next.i!==e.i&&s.prev.i!==e.i&&!jf(s,e)&&(Nr(s,e)&&Nr(e,s)&&Jf(s,e)&&(Et(s.prev,s,e.prev)||Et(s,e.prev,e))||Vs(s,e)&&Et(s.prev,s,s.next)>0&&Et(e.prev,e,e.next)>0)}function Et(s,e,t){return(e.y-s.y)*(t.x-e.x)-(e.x-s.x)*(t.y-e.y)}function Vs(s,e){return s.x===e.x&&s.y===e.y}function gd(s,e,t,i){let n=Ta(Et(s,e,t)),r=Ta(Et(s,e,i)),a=Ta(Et(t,i,s)),o=Ta(Et(t,i,e));return!!(n!==r&&a!==o||n===0&&ba(s,t,e)||r===0&&ba(s,i,e)||a===0&&ba(t,s,i)||o===0&&ba(t,e,i))}function ba(s,e,t){return e.x<=Math.max(s.x,t.x)&&e.x>=Math.min(s.x,t.x)&&e.y<=Math.max(s.y,t.y)&&e.y>=Math.min(s.y,t.y)}function Ta(s){return s>0?1:s<0?-1:0}function jf(s,e){let t=s;do{if(t.i!==s.i&&t.next.i!==s.i&&t.i!==e.i&&t.next.i!==e.i&&gd(t,t.next,s,e))return!0;t=t.next}while(t!==s);return!1}function Nr(s,e){return Et(s.prev,s,s.next)<0?Et(s,e,s.next)>=0&&Et(s,s.prev,e)>=0:Et(s,e,s.prev)<0||Et(s,s.next,e)<0}function Jf(s,e){let t=s,i=!1,n=(s.x+e.x)/2,r=(s.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&n<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(i=!i),t=t.next;while(t!==s);return i}function Ed(s,e){let t=rc(s.i,s.x,s.y),i=rc(e.i,e.x,e.y),n=s.next,r=e.prev;return s.next=e,e.prev=s,t.next=n,n.prev=t,i.next=t,t.prev=i,r.next=i,i.prev=r,i}function Ih(s,e,t,i){let n=rc(s,e,t);return i?(n.next=i.next,n.prev=i,i.next.prev=n,i.next=n):(n.prev=n,n.next=n),n}function Pr(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function rc(s,e,t){return{i:s,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Yf(s,e,t,i){let n=0;for(let r=e,a=t-i;r<t;r+=i)n+=(s[a]-s[r])*(s[r+1]+s[a+1]),a=r;return n}var ac=class{static triangulate(e,t,i=2){return Df(e,t,i)}},zi=class s{static area(e){let t=e.length,i=0;for(let n=t-1,r=0;r<t;n=r++)i+=e[n].x*e[r].y-e[r].x*e[n].y;return i*.5}static isClockWise(e){return s.area(e)<0}static triangulateShape(e,t){let i=[],n=[],r=[];Sh(e),bh(i,e);let a=e.length;t.forEach(Sh);for(let l=0;l<t.length;l++)n.push(a),a+=t[l].length,bh(i,t[l]);let o=ac.triangulate(i,n);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function Sh(s){let e=s.length;e>2&&s[e-1].equals(s[0])&&s.pop()}function bh(s,e){for(let t=0;t<e.length;t++)s.push(e[t].x),s.push(e[t].y)}var Dr=class s extends at{constructor(e=new xi([new te(.5,.5),new te(-.5,.5),new te(-.5,-.5),new te(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let i=this,n=[],r=[];for(let o=0,l=e.length;o<l;o++){let c=e[o];a(c)}this.setAttribute("position",new it(n,3)),this.setAttribute("uv",new it(r,2)),this.computeVertexNormals();function a(o){let l=[],c=t.curveSegments!==void 0?t.curveSegments:12,u=t.steps!==void 0?t.steps:1,h=t.depth!==void 0?t.depth:1,d=t.bevelEnabled!==void 0?t.bevelEnabled:!0,A=t.bevelThickness!==void 0?t.bevelThickness:.2,m=t.bevelSize!==void 0?t.bevelSize:A-.1,g=t.bevelOffset!==void 0?t.bevelOffset:0,p=t.bevelSegments!==void 0?t.bevelSegments:3,f=t.extrudePath,S=t.UVGenerator!==void 0?t.UVGenerator:Kf,y,E=!1,w,b,T,N;f&&(y=f.getSpacedPoints(u),E=!0,d=!1,w=f.computeFrenetFrames(u,!1),b=new z,T=new z,N=new z),d||(p=0,A=0,m=0,g=0);let x=o.extractPoints(c),R=x.shape,C=x.holes;if(!zi.isClockWise(R)){R=R.reverse();for(let V=0,D=C.length;V<D;V++){let L=C[V];zi.isClockWise(L)&&(C[V]=L.reverse())}}function W(V){let L=10000000000000001e-36,Z=V[0];for(let ee=1;ee<=V.length;ee++){let ne=ee%V.length,q=V[ne],Me=q.x-Z.x,xe=q.y-Z.y,I=Me*Me+xe*xe,v=Math.max(Math.abs(q.x),Math.abs(q.y),Math.abs(Z.x),Math.abs(Z.y)),U=L*v*v;if(I<=U){V.splice(ne,1),ee--;continue}Z=q}}W(R),C.forEach(W);let J=C.length,Y=R;for(let V=0;V<J;V++){let D=C[V];R=R.concat(D)}function j(V,D,L){return D||console.error("THREE.ExtrudeGeometry: vec does not exist"),V.clone().addScaledVector(D,L)}let re=R.length;function X(V,D,L){let Z,ee,ne,q=V.x-D.x,Me=V.y-D.y,xe=L.x-V.x,I=L.y-V.y,v=q*q+Me*Me,U=q*I-Me*xe;if(Math.abs(U)>Number.EPSILON){let H=Math.sqrt(v),$=Math.sqrt(xe*xe+I*I),k=D.x-Me/H,ae=D.y+q/H,ue=L.x-I/$,_e=L.y+xe/$,we=((ue-k)*I-(_e-ae)*xe)/(q*I-Me*xe);Z=k+q*we-V.x,ee=ae+Me*we-V.y;let le=Z*Z+ee*ee;if(le<=2)return new te(Z,ee);ne=Math.sqrt(le/2)}else{let H=!1;q>Number.EPSILON?xe>Number.EPSILON&&(H=!0):q<-Number.EPSILON?xe<-Number.EPSILON&&(H=!0):Math.sign(Me)===Math.sign(I)&&(H=!0),H?(Z=-Me,ee=q,ne=Math.sqrt(v)):(Z=q,ee=Me,ne=Math.sqrt(v/2))}return new te(Z/ne,ee/ne)}let oe=[];for(let V=0,D=Y.length,L=D-1,Z=V+1;V<D;V++,L++,Z++)L===D&&(L=0),Z===D&&(Z=0),oe[V]=X(Y[V],Y[L],Y[Z]);let Ae=[],ge,Be=oe.concat();for(let V=0,D=J;V<D;V++){let L=C[V];ge=[];for(let Z=0,ee=L.length,ne=ee-1,q=Z+1;Z<ee;Z++,ne++,q++)ne===ee&&(ne=0),q===ee&&(q=0),ge[Z]=X(L[Z],L[ne],L[q]);Ae.push(ge),Be=Be.concat(ge)}let Ue;if(p===0)Ue=zi.triangulateShape(Y,C);else{let V=[],D=[];for(let L=0;L<p;L++){let Z=L/p,ee=A*Math.cos(Z*Math.PI/2),ne=m*Math.sin(Z*Math.PI/2)+g;for(let q=0,Me=Y.length;q<Me;q++){let xe=j(Y[q],oe[q],ne);Ce(xe.x,xe.y,-ee),Z===0&&V.push(xe)}for(let q=0,Me=J;q<Me;q++){let xe=C[q];ge=Ae[q];let I=[];for(let v=0,U=xe.length;v<U;v++){let H=j(xe[v],ge[v],ne);Ce(H.x,H.y,-ee),Z===0&&I.push(H)}Z===0&&D.push(I)}}Ue=zi.triangulateShape(V,D)}let je=Ue.length,Xe=m+g;for(let V=0;V<re;V++){let D=d?j(R[V],Be[V],Xe):R[V];E?(T.copy(w.normals[0]).multiplyScalar(D.x),b.copy(w.binormals[0]).multiplyScalar(D.y),N.copy(y[0]).add(T).add(b),Ce(N.x,N.y,N.z)):Ce(D.x,D.y,0)}for(let V=1;V<=u;V++)for(let D=0;D<re;D++){let L=d?j(R[D],Be[D],Xe):R[D];E?(T.copy(w.normals[V]).multiplyScalar(L.x),b.copy(w.binormals[V]).multiplyScalar(L.y),N.copy(y[V]).add(T).add(b),Ce(N.x,N.y,N.z)):Ce(L.x,L.y,h/u*V)}for(let V=p-1;V>=0;V--){let D=V/p,L=A*Math.cos(D*Math.PI/2),Z=m*Math.sin(D*Math.PI/2)+g;for(let ee=0,ne=Y.length;ee<ne;ee++){let q=j(Y[ee],oe[ee],Z);Ce(q.x,q.y,h+L)}for(let ee=0,ne=C.length;ee<ne;ee++){let q=C[ee];ge=Ae[ee];for(let Me=0,xe=q.length;Me<xe;Me++){let I=j(q[Me],ge[Me],Z);E?Ce(I.x,I.y+y[u-1].y,y[u-1].x+L):Ce(I.x,I.y,h+L)}}}K(),se();function K(){let V=n.length/3;if(d){let D=0,L=re*D;for(let Z=0;Z<je;Z++){let ee=Ue[Z];fe(ee[2]+L,ee[1]+L,ee[0]+L)}D=u+p*2,L=re*D;for(let Z=0;Z<je;Z++){let ee=Ue[Z];fe(ee[0]+L,ee[1]+L,ee[2]+L)}}else{for(let D=0;D<je;D++){let L=Ue[D];fe(L[2],L[1],L[0])}for(let D=0;D<je;D++){let L=Ue[D];fe(L[0]+re*u,L[1]+re*u,L[2]+re*u)}}i.addGroup(V,n.length/3-V,0)}function se(){let V=n.length/3,D=0;Ee(Y,D),D+=Y.length;for(let L=0,Z=C.length;L<Z;L++){let ee=C[L];Ee(ee,D),D+=ee.length}i.addGroup(V,n.length/3-V,1)}function Ee(V,D){let L=V.length;for(;--L>=0;){let Z=L,ee=L-1;ee<0&&(ee=V.length-1);for(let ne=0,q=u+p*2;ne<q;ne++){let Me=re*ne,xe=re*(ne+1),I=D+Z+Me,v=D+ee+Me,U=D+ee+xe,H=D+Z+xe;He(I,v,U,H)}}}function Ce(V,D,L){l.push(V),l.push(D),l.push(L)}function fe(V,D,L){ot(V),ot(D),ot(L);let Z=n.length/3,ee=S.generateTopUV(i,n,Z-3,Z-2,Z-1);M(ee[0]),M(ee[1]),M(ee[2])}function He(V,D,L,Z){ot(V),ot(D),ot(Z),ot(D),ot(L),ot(Z);let ee=n.length/3,ne=S.generateSideWallUV(i,n,ee-6,ee-3,ee-2,ee-1);M(ne[0]),M(ne[1]),M(ne[3]),M(ne[1]),M(ne[2]),M(ne[3])}function ot(V){n.push(l[V*3+0]),n.push(l[V*3+1]),n.push(l[V*3+2])}function M(V){r.push(V.x),r.push(V.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes,i=this.parameters.options;return $f(t,i,e)}static fromJSON(e,t){let i=[];for(let r=0,a=e.shapes.length;r<a;r++){let o=t[e.shapes[r]];i.push(o)}let n=e.options.extrudePath;return n!==void 0&&(e.options.extrudePath=new ka[n.type]().fromJSON(n)),new s(i,e.options)}},Kf={generateTopUV:function(s,e,t,i,n){let r=e[t*3],a=e[t*3+1],o=e[i*3],l=e[i*3+1],c=e[n*3],u=e[n*3+1];return[new te(r,a),new te(o,l),new te(c,u)]},generateSideWallUV:function(s,e,t,i,n,r){let a=e[t*3],o=e[t*3+1],l=e[t*3+2],c=e[i*3],u=e[i*3+1],h=e[i*3+2],d=e[n*3],A=e[n*3+1],m=e[n*3+2],g=e[r*3],p=e[r*3+1],f=e[r*3+2];return Math.abs(o-u)<Math.abs(a-c)?[new te(a,1-l),new te(c,1-h),new te(d,1-m),new te(g,1-f)]:[new te(o,1-l),new te(u,1-h),new te(A,1-m),new te(p,1-f)]}};function $f(s,e,t){if(t.shapes=[],Array.isArray(s))for(let i=0,n=s.length;i<n;i++){let r=s[i];t.shapes.push(r.uuid)}else t.shapes.push(s.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}var ji=class s extends at{constructor(e=1,t=1,i=1,n=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:n};let r=e/2,a=t/2,o=Math.floor(i),l=Math.floor(n),c=o+1,u=l+1,h=e/o,d=t/l,A=[],m=[],g=[],p=[];for(let f=0;f<u;f++){let S=f*d-a;for(let y=0;y<c;y++){let E=y*h-r;m.push(E,-S,0),g.push(0,0,1),p.push(y/o),p.push(1-f/l)}}for(let f=0;f<l;f++)for(let S=0;S<o;S++){let y=S+c*f,E=S+c*(f+1),w=S+1+c*(f+1),b=S+1+c*f;A.push(y,E,b),A.push(E,w,b)}this.setIndex(A),this.setAttribute("position",new it(m,3)),this.setAttribute("normal",new it(g,3)),this.setAttribute("uv",new it(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.width,e.height,e.widthSegments,e.heightSegments)}};var On=class s extends at{constructor(e=new xi([new te(0,.5),new te(-.5,-.5),new te(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};let i=[],n=[],r=[],a=[],o=0,l=0;if(Array.isArray(e)===!1)c(e);else for(let u=0;u<e.length;u++)c(e[u]),this.addGroup(o,l,u),o+=l,l=0;this.setIndex(i),this.setAttribute("position",new it(n,3)),this.setAttribute("normal",new it(r,3)),this.setAttribute("uv",new it(a,2));function c(u){let h=n.length/3,d=u.extractPoints(t),A=d.shape,m=d.holes;zi.isClockWise(A)===!1&&(A=A.reverse());for(let p=0,f=m.length;p<f;p++){let S=m[p];zi.isClockWise(S)===!0&&(m[p]=S.reverse())}let g=zi.triangulateShape(A,m);for(let p=0,f=m.length;p<f;p++){let S=m[p];A=A.concat(S)}for(let p=0,f=A.length;p<f;p++){let S=A[p];n.push(S.x,S.y,0),r.push(0,0,1),a.push(S.x,S.y)}for(let p=0,f=g.length;p<f;p++){let S=g[p],y=S[0]+h,E=S[1]+h,w=S[2]+h;i.push(y,E,w),l+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes;return ep(t,e)}static fromJSON(e,t){let i=[];for(let n=0,r=e.shapes.length;n<r;n++){let a=t[e.shapes[n]];i.push(a)}return new s(i,e.curveSegments)}};function ep(s,e){if(e.shapes=[],Array.isArray(s))for(let t=0,i=s.length;t<i;t++){let n=s[t];e.shapes.push(n.uuid)}else e.shapes.push(s.uuid);return e}var Zn=class s extends at{constructor(e=new zr(new z(-1,-1,0),new z(-1,1,0),new z(1,1,0)),t=64,i=1,n=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:i,radialSegments:n,closed:r};let a=e.computeFrenetFrames(t,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new z,l=new z,c=new te,u=new z,h=[],d=[],A=[],m=[];g(),this.setIndex(m),this.setAttribute("position",new it(h,3)),this.setAttribute("normal",new it(d,3)),this.setAttribute("uv",new it(A,2));function g(){for(let y=0;y<t;y++)p(y);p(r===!1?t:0),S(),f()}function p(y){u=e.getPointAt(y/t,u);let E=a.normals[y],w=a.binormals[y];for(let b=0;b<=n;b++){let T=b/n*Math.PI*2,N=Math.sin(T),x=-Math.cos(T);l.x=x*E.x+N*w.x,l.y=x*E.y+N*w.y,l.z=x*E.z+N*w.z,l.normalize(),d.push(l.x,l.y,l.z),o.x=u.x+i*l.x,o.y=u.y+i*l.y,o.z=u.z+i*l.z,h.push(o.x,o.y,o.z)}}function f(){for(let y=1;y<=t;y++)for(let E=1;E<=n;E++){let w=(n+1)*(y-1)+(E-1),b=(n+1)*y+(E-1),T=(n+1)*y+E,N=(n+1)*(y-1)+E;m.push(w,b,N),m.push(b,T,N)}}function S(){for(let y=0;y<=t;y++)for(let E=0;E<=n;E++)c.x=y/t,c.y=E/n,A.push(c.x,c.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new s(new ka[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}};var Ur=class extends vt{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Mt=class extends Jt{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Se(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Se(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Sc,this.normalScale=new te(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new yi,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Ft=class extends Mt{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new te(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return Qe(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Se(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Se(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Se(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var Qa=class extends Jt{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=id,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Wa=class extends Jt{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function wa(s,e){return!s||s.constructor===e?s:typeof e.BYTES_PER_ELEMENT=="number"?new e(s):Array.prototype.slice.call(s)}function tp(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function ip(s){function e(n,r){return s[n]-s[r]}let t=s.length,i=new Array(t);for(let n=0;n!==t;++n)i[n]=n;return i.sort(e),i}function Th(s,e,t){let i=s.length,n=new s.constructor(i);for(let r=0,a=0;a!==i;++r){let o=t[r]*e;for(let l=0;l!==e;++l)n[a++]=s[o+l]}return n}function vd(s,e,t,i){let n=1,r=s[0];for(;r!==void 0&&r[i]===void 0;)r=s[n++];if(r===void 0)return;let a=r[i];if(a!==void 0)if(Array.isArray(a))do a=r[i],a!==void 0&&(e.push(r.time),t.push(...a)),r=s[n++];while(r!==void 0);else if(a.toArray!==void 0)do a=r[i],a!==void 0&&(e.push(r.time),a.toArray(t,t.length)),r=s[n++];while(r!==void 0);else do a=r[i],a!==void 0&&(e.push(r.time),t.push(a)),r=s[n++];while(r!==void 0)}var Ji=class{constructor(e,t,i,n){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=n!==void 0?n:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,n=t[i],r=t[i-1];i:{e:{let a;t:{n:if(!(e<n)){for(let o=i+2;;){if(n===void 0){if(e<r)break n;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(r=n,n=t[++i],e<n)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(i=2,r=o);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(n=r,r=t[--i-1],e>=r)break e}a=i,i=0;break t}break i}for(;i<a;){let o=i+a>>>1;e<t[o]?a=o:i=o+1}if(n=t[i],r=t[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,n)}return this.interpolate_(i,r,e,n)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,n=this.valueSize,r=e*n;for(let a=0;a!==n;++a)t[a]=i[r+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Xa=class extends Ji{constructor(e,t,i,n){super(e,t,i,n),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:$l,endingEnd:$l}}intervalChanged_(e,t,i){let n=this.parameterPositions,r=e-2,a=e+1,o=n[r],l=n[a];if(o===void 0)switch(this.getSettings_().endingStart){case ec:r=e,o=2*t-i;break;case tc:r=n.length-2,o=t+n[r]-n[r+1];break;default:r=e,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case ec:a=e,l=2*i-t;break;case tc:a=1,l=i+n[1]-n[0];break;default:a=e-1,l=t}let c=(i-t)*.5,u=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-i),this._offsetPrev=r*u,this._offsetNext=a*u}interpolate_(e,t,i,n){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,u=this._offsetPrev,h=this._offsetNext,d=this._weightPrev,A=this._weightNext,m=(i-t)/(n-t),g=m*m,p=g*m,f=-d*p+2*d*g-d*m,S=(1+d)*p+(-1.5-2*d)*g+(-.5+d)*m+1,y=(-1-A)*p+(1.5+A)*g+.5*m,E=A*p-A*g;for(let w=0;w!==o;++w)r[w]=f*a[u+w]+S*a[c+w]+y*a[l+w]+E*a[h+w];return r}},ja=class extends Ji{constructor(e,t,i,n){super(e,t,i,n)}interpolate_(e,t,i,n){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,u=(i-t)/(n-t),h=1-u;for(let d=0;d!==o;++d)r[d]=a[c+d]*h+a[l+d]*u;return r}},Ja=class extends Ji{constructor(e,t,i,n){super(e,t,i,n)}interpolate_(e){return this.copySampleValue_(e-1)}},Yt=class{constructor(e,t,i,n){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=wa(t,this.TimeBufferType),this.values=wa(i,this.ValueBufferType),this.setInterpolation(n||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:wa(e.times,Array),values:wa(e.values,Array)};let n=e.getInterpolation();n!==e.DefaultInterpolation&&(i.interpolation=n)}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new Ja(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new ja(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Xa(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Nn:t=this.InterpolantFactoryMethodDiscrete;break;case Pn:t=this.InterpolantFactoryMethodLinear;break;case za:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return console.warn("THREE.KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Nn;case this.InterpolantFactoryMethodLinear:return Pn;case this.InterpolantFactoryMethodSmooth:return za}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,n=t.length;i!==n;++i)t[i]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,n=t.length;i!==n;++i)t[i]*=e}return this}trim(e,t){let i=this.times,n=i.length,r=0,a=n-1;for(;r!==n&&i[r]<e;)++r;for(;a!==-1&&i[a]>t;)--a;if(++a,r!==0||a!==n){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=i.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,n=this.values,r=i.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(n!==void 0&&tp(n))for(let o=0,l=n.length;o!==l;++o){let c=n[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),n=this.getInterpolation()===za,r=e.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=e[o],u=e[o+1];if(c!==u&&(o!==1||c!==e[0]))if(n)l=!0;else{let h=o*i,d=h-i,A=h+i;for(let m=0;m!==i;++m){let g=t[h+m];if(g!==t[d+m]||g!==t[A+m]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let h=o*i,d=a*i;for(let A=0;A!==i;++A)t[d+A]=t[h+A]}++a}}if(r>0){e[a]=e[r];for(let o=r*i,l=a*i,c=0;c!==i;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,n=new i(this.name,e,t);return n.createInterpolant=this.createInterpolant,n}};Yt.prototype.ValueTypeName="";Yt.prototype.TimeBufferType=Float32Array;Yt.prototype.ValueBufferType=Float32Array;Yt.prototype.DefaultInterpolation=Pn;var Yi=class extends Yt{constructor(e,t,i){super(e,t,i)}};Yi.prototype.ValueTypeName="bool";Yi.prototype.ValueBufferType=Array;Yi.prototype.DefaultInterpolation=Nn;Yi.prototype.InterpolantFactoryMethodLinear=void 0;Yi.prototype.InterpolantFactoryMethodSmooth=void 0;var Lr=class extends Yt{constructor(e,t,i,n){super(e,t,i,n)}};Lr.prototype.ValueTypeName="color";var Pi=class extends Yt{constructor(e,t,i,n){super(e,t,i,n)}};Pi.prototype.ValueTypeName="number";var Ya=class extends Ji{constructor(e,t,i,n){super(e,t,i,n)}interpolate_(e,t,i,n){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(i-t)/(n-t),c=e*o;for(let u=c+o;c!==u;c+=4)kt.slerpFlat(r,0,a,c-o,a,c,l);return r}},Di=class extends Yt{constructor(e,t,i,n){super(e,t,i,n)}InterpolantFactoryMethodLinear(e){return new Ya(this.times,this.values,this.getValueSize(),e)}};Di.prototype.ValueTypeName="quaternion";Di.prototype.InterpolantFactoryMethodSmooth=void 0;var Ki=class extends Yt{constructor(e,t,i){super(e,t,i)}};Ki.prototype.ValueTypeName="string";Ki.prototype.ValueBufferType=Array;Ki.prototype.DefaultInterpolation=Nn;Ki.prototype.InterpolantFactoryMethodLinear=void 0;Ki.prototype.InterpolantFactoryMethodSmooth=void 0;var Ui=class extends Yt{constructor(e,t,i,n){super(e,t,i,n)}};Ui.prototype.ValueTypeName="vector";var Br=class{constructor(e="",t=-1,i=[],n=td){this.name=e,this.tracks=i,this.duration=t,this.blendMode=n,this.uuid=hi(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],i=e.tracks,n=1/(e.fps||1);for(let a=0,o=i.length;a!==o;++a)t.push(sp(i[a]).scale(n));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r.userData=JSON.parse(e.userData||"{}"),r}static toJSON(e){let t=[],i=e.tracks,n={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let r=0,a=i.length;r!==a;++r)t.push(Yt.toJSON(i[r]));return n}static CreateFromMorphTargetSequence(e,t,i,n){let r=t.length,a=[];for(let o=0;o<r;o++){let l=[],c=[];l.push((o+r-1)%r,o,(o+1)%r),c.push(0,1,0);let u=ip(l);l=Th(l,1,u),c=Th(c,1,u),!n&&l[0]===0&&(l.push(r),c.push(c[0])),a.push(new Pi(".morphTargetInfluences["+t[o].name+"]",l,c).scale(1/i))}return new this(e,-1,a)}static findByName(e,t){let i=e;if(!Array.isArray(e)){let n=e;i=n.geometry&&n.geometry.animations||n.animations}for(let n=0;n<i.length;n++)if(i[n].name===t)return i[n];return null}static CreateClipsFromMorphTargetSequences(e,t,i){let n={},r=/^([\w-]*?)([\d]+)$/;for(let o=0,l=e.length;o<l;o++){let c=e[o],u=c.name.match(r);if(u&&u.length>1){let h=u[1],d=n[h];d||(n[h]=d=[]),d.push(c)}}let a=[];for(let o in n)a.push(this.CreateFromMorphTargetSequence(o,n[o],t,i));return a}static parseAnimation(e,t){if(console.warn("THREE.AnimationClip: parseAnimation() is deprecated and will be removed with r185"),!e)return console.error("THREE.AnimationClip: No animation in JSONLoader data."),null;let i=function(h,d,A,m,g){if(A.length!==0){let p=[],f=[];vd(A,p,f,m),p.length!==0&&g.push(new h(d,p,f))}},n=[],r=e.name||"default",a=e.fps||30,o=e.blendMode,l=e.length||-1,c=e.hierarchy||[];for(let h=0;h<c.length;h++){let d=c[h].keys;if(!(!d||d.length===0))if(d[0].morphTargets){let A={},m;for(m=0;m<d.length;m++)if(d[m].morphTargets)for(let g=0;g<d[m].morphTargets.length;g++)A[d[m].morphTargets[g]]=-1;for(let g in A){let p=[],f=[];for(let S=0;S!==d[m].morphTargets.length;++S){let y=d[m];p.push(y.time),f.push(y.morphTarget===g?1:0)}n.push(new Pi(".morphTargetInfluence["+g+"]",p,f))}l=A.length*a}else{let A=".bones["+t[h].name+"]";i(Ui,A+".position",d,"pos",n),i(Di,A+".quaternion",d,"rot",n),i(Ui,A+".scale",d,"scl",n)}}return n.length===0?null:new this(r,l,n,o)}resetDuration(){let e=this.tracks,t=0;for(let i=0,n=e.length;i!==n;++i){let r=this.tracks[i];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let i=0;i<this.tracks.length;i++)e.push(this.tracks[i].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function np(s){switch(s.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return Pi;case"vector":case"vector2":case"vector3":case"vector4":return Ui;case"color":return Lr;case"quaternion":return Di;case"bool":case"boolean":return Yi;case"string":return Ki}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+s)}function sp(s){if(s.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=np(s.type);if(s.times===void 0){let t=[],i=[];vd(s.keys,t,i,"value"),s.times=t,s.values=i}return e.parse!==void 0?e.parse(s):new e(s.name,s.times,s.values,s.interpolation)}var Ci={enabled:!1,files:{},add:function(s,e){this.enabled!==!1&&(this.files[s]=e)},get:function(s){if(this.enabled!==!1)return this.files[s]},remove:function(s){delete this.files[s]},clear:function(){this.files={}}},Ka=class{constructor(e,t,i){let n=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this.abortController=new AbortController,this.itemStart=function(u){o++,r===!1&&n.onStart!==void 0&&n.onStart(u,a,o),r=!0},this.itemEnd=function(u){a++,n.onProgress!==void 0&&n.onProgress(u,a,o),a===o&&(r=!1,n.onLoad!==void 0&&n.onLoad())},this.itemError=function(u){n.onError!==void 0&&n.onError(u)},this.resolveURL=function(u){return l?l(u):u},this.setURLModifier=function(u){return l=u,this},this.addHandler=function(u,h){return c.push(u,h),this},this.removeHandler=function(u){let h=c.indexOf(u);return h!==-1&&c.splice(h,2),this},this.getHandler=function(u){for(let h=0,d=c.length;h<d;h+=2){let A=c[h],m=c[h+1];if(A.global&&(A.lastIndex=0),A.test(u))return m}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},Md=new Ka,Li=class{constructor(e){this.manager=e!==void 0?e:Md,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let i=this;return new Promise(function(n,r){i.load(e,n,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};Li.DEFAULT_MATERIAL_NAME="__DEFAULT";var Qi={},oc=class extends Error{constructor(e,t){super(e),this.response=t}},Ns=class extends Li{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,i,n){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=Ci.get(`file:${e}`);if(r!==void 0)return this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0),r;if(Qi[e]!==void 0){Qi[e].push({onLoad:t,onProgress:i,onError:n});return}Qi[e]=[],Qi[e].push({onLoad:t,onProgress:i,onError:n});let a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,l=this.responseType;fetch(a).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;let u=Qi[e],h=c.body.getReader(),d=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),A=d?parseInt(d):0,m=A!==0,g=0,p=new ReadableStream({start(f){S();function S(){h.read().then(({done:y,value:E})=>{if(y)f.close();else{g+=E.byteLength;let w=new ProgressEvent("progress",{lengthComputable:m,loaded:g,total:A});for(let b=0,T=u.length;b<T;b++){let N=u[b];N.onProgress&&N.onProgress(w)}f.enqueue(E),S()}},y=>{f.error(y)})}}});return new Response(p)}else throw new oc(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(u=>new DOMParser().parseFromString(u,o));case"json":return c.json();default:if(o==="")return c.text();{let h=/charset="?([^;"\s]*)"?/i.exec(o),d=h&&h[1]?h[1].toLowerCase():void 0,A=new TextDecoder(d);return c.arrayBuffer().then(m=>A.decode(m))}}}).then(c=>{Ci.add(`file:${e}`,c);let u=Qi[e];delete Qi[e];for(let h=0,d=u.length;h<d;h++){let A=u[h];A.onLoad&&A.onLoad(c)}}).catch(c=>{let u=Qi[e];if(u===void 0)throw this.manager.itemError(e),c;delete Qi[e];for(let h=0,d=u.length;h<d;h++){let A=u[h];A.onError&&A.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var gs=new WeakMap,$a=class extends Li{constructor(e){super(e)}load(e,t,i,n){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=Ci.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0);else{let h=gs.get(a);h===void 0&&(h=[],gs.set(a,h)),h.push({onLoad:t,onError:n})}return a}let o=ys("img");function l(){u(),t&&t(this);let h=gs.get(this)||[];for(let d=0;d<h.length;d++){let A=h[d];A.onLoad&&A.onLoad(this)}gs.delete(this),r.manager.itemEnd(e)}function c(h){u(),n&&n(h),Ci.remove(`image:${e}`);let d=gs.get(this)||[];for(let A=0;A<d.length;A++){let m=d[A];m.onError&&m.onError(h)}gs.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function u(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),Ci.add(`image:${e}`,o),r.manager.itemStart(e),o.src=e,o}};var Fr=class extends Li{constructor(e){super(e)}load(e,t,i,n){let r=new Ct,a=new $a(this.manager);return a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(o){r.image=o,r.needsUpdate=!0,t!==void 0&&t(r)},i,n),r}},qn=class extends pt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Se(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},Hn=class extends qn{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(pt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Se(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},jl=new Ze,wh=new z,zh=new z,Or=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new te(512,512),this.mapType=_i,this.map=null,this.mapPass=null,this.matrix=new Ze,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ts,this._frameExtents=new te(1,1),this._viewportCount=1,this._viewports=[new et(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,i=this.matrix;wh.setFromMatrixPosition(e.matrixWorld),t.position.copy(wh),zh.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(zh),t.updateMatrixWorld(),jl.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(jl,t.coordinateSystem,t.reversedDepth),t.reversedDepth?i.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(jl)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},lc=class extends Or{constructor(){super(new Rt(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,i=Dn*2*e.angle*this.focus,n=this.mapSize.width/this.mapSize.height*this.aspect,r=e.distance||t.far;(i!==t.fov||n!==t.aspect||r!==t.far)&&(t.fov=i,t.aspect=n,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this}},$i=class extends qn{constructor(e,t,i=0,n=Math.PI/3,r=0,a=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(pt.DEFAULT_UP),this.updateMatrix(),this.target=new pt,this.distance=i,this.angle=n,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new lc}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}},Ch=new Ze,nr=new z,Jl=new z,cc=class extends Or{constructor(){super(new Rt(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new te(4,2),this._viewportCount=6,this._viewports=[new et(2,1,1,1),new et(0,1,1,1),new et(3,1,1,1),new et(1,1,1,1),new et(3,0,1,1),new et(1,0,1,1)],this._cubeDirections=[new z(1,0,0),new z(-1,0,0),new z(0,0,1),new z(0,0,-1),new z(0,1,0),new z(0,-1,0)],this._cubeUps=[new z(0,1,0),new z(0,1,0),new z(0,1,0),new z(0,1,0),new z(0,0,1),new z(0,0,-1)]}updateMatrices(e,t=0){let i=this.camera,n=this.matrix,r=e.distance||i.far;r!==i.far&&(i.far=r,i.updateProjectionMatrix()),nr.setFromMatrixPosition(e.matrixWorld),i.position.copy(nr),Jl.copy(i.position),Jl.add(this._cubeDirections[t]),i.up.copy(this._cubeUps[t]),i.lookAt(Jl),i.updateMatrixWorld(),n.makeTranslation(-nr.x,-nr.y,-nr.z),Ch.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Ch,i.coordinateSystem,i.reversedDepth)}},kn=class extends qn{constructor(e,t,i=0,n=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=n,this.shadow=new cc}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}},en=class extends pr{constructor(e=-1,t=1,i=1,n=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=n,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,n,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=n,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,n=(this.top+this.bottom)/2,r=i-e,a=i+e,o=n+t,l=n-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=u*this.view.offsetY,l=o-u*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},uc=class extends Or{constructor(){super(new en(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},mn=class extends qn{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(pt.DEFAULT_UP),this.updateMatrix(),this.target=new pt,this.shadow=new uc}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var tn=class{static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var Yl=new WeakMap,Zr=class extends Li{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&console.warn("THREE.ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&console.warn("THREE.ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,i,n){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,a=Ci.get(`image-bitmap:${e}`);if(a!==void 0){if(r.manager.itemStart(e),a.then){a.then(c=>{if(Yl.has(a)===!0)n&&n(Yl.get(a)),r.manager.itemError(e),r.manager.itemEnd(e);else return t&&t(c),r.manager.itemEnd(e),c});return}return setTimeout(function(){t&&t(a),r.manager.itemEnd(e)},0),a}let o={};o.credentials=this.crossOrigin==="anonymous"?"same-origin":"include",o.headers=this.requestHeader,o.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let l=fetch(e,o).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign(r.options,{colorSpaceConversion:"none"}))}).then(function(c){return Ci.add(`image-bitmap:${e}`,c),t&&t(c),r.manager.itemEnd(e),c}).catch(function(c){n&&n(c),Yl.set(l,c),Ci.remove(`image-bitmap:${e}`),r.manager.itemError(e),r.manager.itemEnd(e)});Ci.add(`image-bitmap:${e}`,l),r.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var eo=class extends Rt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}},qr=class{constructor(e=!0){this.autoStart=e,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=performance.now(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let e=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){let t=performance.now();e=(t-this.oldTime)/1e3,this.oldTime=t,this.elapsedTime+=e}return e}};var Nc="\\[\\]\\.:\\/",rp=new RegExp("["+Nc+"]","g"),Pc="[^"+Nc+"]",ap="[^"+Nc.replace("\\.","")+"]",op=/((?:WC+[\/:])*)/.source.replace("WC",Pc),lp=/(WCOD+)?/.source.replace("WCOD",ap),cp=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Pc),up=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Pc),hp=new RegExp("^"+op+lp+cp+up+"$"),dp=["material","materials","bones","map"],hc=class{constructor(e,t,i){let n=i||ht.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,n)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,n=this._bindings[i];n!==void 0&&n.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let n=this._targetGroup.nCachedObjects_,r=i.length;n!==r;++n)i[n].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},ht=class s{constructor(e,t,i){this.path=t,this.parsedPath=i||s.parseTrackName(t),this.node=s.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new s.Composite(e,t,i):new s(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(rp,"")}static parseTrackName(e){let t=hp.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},n=i.nodeName&&i.nodeName.lastIndexOf(".");if(n!==void 0&&n!==-1){let r=i.nodeName.substring(n+1);dp.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,n),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let l=i(o.children);if(l)return l}return null},n=i(e.children);if(n)return n}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)e[t++]=i[n]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)i[n]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)i[n]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)i[n]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,n=t.propertyName,r=t.propertyIndex;if(e||(e=s.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=t.objectIndex;switch(i){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let u=0;u<e.length;u++)if(e[u].name===c){c=u;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let a=e[n];if(a===void 0){let c=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+n+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(n==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=n;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ht.Composite=hc;ht.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ht.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ht.prototype.GetterByBindingType=[ht.prototype._getValue_direct,ht.prototype._getValue_array,ht.prototype._getValue_arrayElement,ht.prototype._getValue_toArray];ht.prototype.SetterByBindingTypeAndVersioning=[[ht.prototype._setValue_direct,ht.prototype._setValue_direct_setNeedsUpdate,ht.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ht.prototype._setValue_array,ht.prototype._setValue_array_setNeedsUpdate,ht.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ht.prototype._setValue_arrayElement,ht.prototype._setValue_arrayElement_setNeedsUpdate,ht.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ht.prototype._setValue_fromArray,ht.prototype._setValue_fromArray_setNeedsUpdate,ht.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var YM=new Float32Array(1);var gn=class{constructor(e=1,t=0,i=0){this.radius=e,this.phi=t,this.theta=i}set(e,t,i){return this.radius=e,this.phi=t,this.theta=i,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=Qe(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,i){return this.radius=Math.sqrt(e*e+t*t+i*i),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,i),this.phi=Math.acos(Qe(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var Hr=class extends Ni{constructor(e,t=null){super(),this.object=e,this.domElement=t,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(e){if(e===void 0){console.warn("THREE.Controls: connect() now requires an element.");return}this.domElement!==null&&this.disconnect(),this.domElement=e}disconnect(){}dispose(){}update(){}};function Dc(s,e,t,i){let n=Ap(i);switch(t){case Rc:return s*e;case Fs:return s*e/n.components*n.byteLength;case Ro:return s*e/n.components*n.byteLength;case _c:return s*e*2/n.components*n.byteLength;case xo:return s*e*2/n.components*n.byteLength;case xc:return s*e*3/n.components*n.byteLength;case Wt:return s*e*4/n.components*n.byteLength;case _o:return s*e*4/n.components*n.byteLength;case Gr:case Qr:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*8;case Wr:case Xr:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case So:case To:return Math.max(s,16)*Math.max(e,8)/4;case Io:case bo:return Math.max(s,8)*Math.max(e,8)/2;case wo:case zo:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*8;case Co:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case Vo:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case No:return Math.floor((s+4)/5)*Math.floor((e+3)/4)*16;case Po:return Math.floor((s+4)/5)*Math.floor((e+4)/5)*16;case Do:return Math.floor((s+5)/6)*Math.floor((e+4)/5)*16;case Uo:return Math.floor((s+5)/6)*Math.floor((e+5)/6)*16;case Lo:return Math.floor((s+7)/8)*Math.floor((e+4)/5)*16;case Bo:return Math.floor((s+7)/8)*Math.floor((e+5)/6)*16;case Fo:return Math.floor((s+7)/8)*Math.floor((e+7)/8)*16;case Oo:return Math.floor((s+9)/10)*Math.floor((e+4)/5)*16;case Zo:return Math.floor((s+9)/10)*Math.floor((e+5)/6)*16;case qo:return Math.floor((s+9)/10)*Math.floor((e+7)/8)*16;case Ho:return Math.floor((s+9)/10)*Math.floor((e+9)/10)*16;case ko:return Math.floor((s+11)/12)*Math.floor((e+9)/10)*16;case Go:return Math.floor((s+11)/12)*Math.floor((e+11)/12)*16;case Qo:case Wo:case Xo:return Math.ceil(s/4)*Math.ceil(e/4)*16;case jo:case Jo:return Math.ceil(s/4)*Math.ceil(e/4)*8;case Yo:case Ko:return Math.ceil(s/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Ap(s){switch(s){case _i:case Ec:return{byteLength:1,components:1};case Us:case vc:case Ot:return{byteLength:2,components:1};case Mo:case yo:return{byteLength:2,components:4};case Mn:case vo:case di:return{byteLength:4,components:1};case Mc:case yc:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");function kd(){let s=null,e=!1,t=null,i=null;function n(r,a){t(r,a),i=s.requestAnimationFrame(n)}return{start:function(){e!==!0&&t!==null&&(i=s.requestAnimationFrame(n),e=!0)},stop:function(){s.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){s=r}}}function pp(s){let e=new WeakMap;function t(o,l){let c=o.array,u=o.usage,h=c.byteLength,d=s.createBuffer();s.bindBuffer(l,d),s.bufferData(l,c,u),o.onUploadCallback();let A;if(c instanceof Float32Array)A=s.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)A=s.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?A=s.HALF_FLOAT:A=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)A=s.SHORT;else if(c instanceof Uint32Array)A=s.UNSIGNED_INT;else if(c instanceof Int32Array)A=s.INT;else if(c instanceof Int8Array)A=s.BYTE;else if(c instanceof Uint8Array)A=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)A=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:A,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:h}}function i(o,l,c){let u=l.array,h=l.updateRanges;if(s.bindBuffer(c,o),h.length===0)s.bufferSubData(c,0,u);else{h.sort((A,m)=>A.start-m.start);let d=0;for(let A=1;A<h.length;A++){let m=h[d],g=h[A];g.start<=m.start+m.count+1?m.count=Math.max(m.count,g.start+g.count-m.start):(++d,h[d]=g)}h.length=d+1;for(let A=0,m=h.length;A<m;A++){let g=h[A];s.bufferSubData(c,g.start*u.BYTES_PER_ELEMENT,u,g.start,g.count)}l.clearUpdateRanges()}l.onUploadCallback()}function n(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=e.get(o);l&&(s.deleteBuffer(l.buffer),e.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let u=e.get(o);(!u||u.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=e.get(o);if(c===void 0)e.set(o,t(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,o,l),c.version=o.version}}return{get:n,remove:r,update:a}}var mp=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,gp=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Ep=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,vp=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Mp=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,yp=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Rp=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,xp=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,_p=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Ip=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Sp=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,bp=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Tp=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,wp=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,zp=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Cp=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Vp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Np=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Pp=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Dp=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Up=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Lp=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Bp=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Fp=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Op=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Zp=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,qp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Hp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,kp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Gp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Qp="gl_FragColor = linearToOutputTexel( gl_FragColor );",Wp=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Xp=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,jp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Jp=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Yp=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Kp=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,$p=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,em=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,tm=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,im=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,nm=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,sm=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,rm=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,am=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,om=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,lm=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,cm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,um=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,hm=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,dm=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Am=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,fm=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,pm=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,mm=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,gm=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Em=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,vm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Mm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,ym=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Rm=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,xm=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,_m=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Im=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Sm=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,bm=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Tm=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,wm=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,zm=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Cm=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Vm=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Nm=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Pm=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Dm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Um=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Lm=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Bm=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Fm=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Om=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Zm=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,qm=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Hm=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,km=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Gm=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Qm=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Wm=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Xm=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,jm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Jm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Ym=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,Km=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,$m=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,eg=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,tg=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,ig=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,ng=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,sg=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,rg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,ag=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,og=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,lg=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,cg=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,ug=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,hg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,dg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Ag=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,fg=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,pg=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,mg=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,gg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Eg=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,vg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Mg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,yg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Rg=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,xg=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,_g=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Ig=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Sg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,bg=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Tg=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,wg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,zg=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Cg=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Vg=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ng=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Pg=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Dg=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Ug=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Lg=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Bg=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Fg=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Og=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Zg=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,qg=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Hg=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,kg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Gg=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Qg=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Wg=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Xg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,We={alphahash_fragment:mp,alphahash_pars_fragment:gp,alphamap_fragment:Ep,alphamap_pars_fragment:vp,alphatest_fragment:Mp,alphatest_pars_fragment:yp,aomap_fragment:Rp,aomap_pars_fragment:xp,batching_pars_vertex:_p,batching_vertex:Ip,begin_vertex:Sp,beginnormal_vertex:bp,bsdfs:Tp,iridescence_fragment:wp,bumpmap_pars_fragment:zp,clipping_planes_fragment:Cp,clipping_planes_pars_fragment:Vp,clipping_planes_pars_vertex:Np,clipping_planes_vertex:Pp,color_fragment:Dp,color_pars_fragment:Up,color_pars_vertex:Lp,color_vertex:Bp,common:Fp,cube_uv_reflection_fragment:Op,defaultnormal_vertex:Zp,displacementmap_pars_vertex:qp,displacementmap_vertex:Hp,emissivemap_fragment:kp,emissivemap_pars_fragment:Gp,colorspace_fragment:Qp,colorspace_pars_fragment:Wp,envmap_fragment:Xp,envmap_common_pars_fragment:jp,envmap_pars_fragment:Jp,envmap_pars_vertex:Yp,envmap_physical_pars_fragment:lm,envmap_vertex:Kp,fog_vertex:$p,fog_pars_vertex:em,fog_fragment:tm,fog_pars_fragment:im,gradientmap_pars_fragment:nm,lightmap_pars_fragment:sm,lights_lambert_fragment:rm,lights_lambert_pars_fragment:am,lights_pars_begin:om,lights_toon_fragment:cm,lights_toon_pars_fragment:um,lights_phong_fragment:hm,lights_phong_pars_fragment:dm,lights_physical_fragment:Am,lights_physical_pars_fragment:fm,lights_fragment_begin:pm,lights_fragment_maps:mm,lights_fragment_end:gm,logdepthbuf_fragment:Em,logdepthbuf_pars_fragment:vm,logdepthbuf_pars_vertex:Mm,logdepthbuf_vertex:ym,map_fragment:Rm,map_pars_fragment:xm,map_particle_fragment:_m,map_particle_pars_fragment:Im,metalnessmap_fragment:Sm,metalnessmap_pars_fragment:bm,morphinstance_vertex:Tm,morphcolor_vertex:wm,morphnormal_vertex:zm,morphtarget_pars_vertex:Cm,morphtarget_vertex:Vm,normal_fragment_begin:Nm,normal_fragment_maps:Pm,normal_pars_fragment:Dm,normal_pars_vertex:Um,normal_vertex:Lm,normalmap_pars_fragment:Bm,clearcoat_normal_fragment_begin:Fm,clearcoat_normal_fragment_maps:Om,clearcoat_pars_fragment:Zm,iridescence_pars_fragment:qm,opaque_fragment:Hm,packing:km,premultiplied_alpha_fragment:Gm,project_vertex:Qm,dithering_fragment:Wm,dithering_pars_fragment:Xm,roughnessmap_fragment:jm,roughnessmap_pars_fragment:Jm,shadowmap_pars_fragment:Ym,shadowmap_pars_vertex:Km,shadowmap_vertex:$m,shadowmask_pars_fragment:eg,skinbase_vertex:tg,skinning_pars_vertex:ig,skinning_vertex:ng,skinnormal_vertex:sg,specularmap_fragment:rg,specularmap_pars_fragment:ag,tonemapping_fragment:og,tonemapping_pars_fragment:lg,transmission_fragment:cg,transmission_pars_fragment:ug,uv_pars_fragment:hg,uv_pars_vertex:dg,uv_vertex:Ag,worldpos_vertex:fg,background_vert:pg,background_frag:mg,backgroundCube_vert:gg,backgroundCube_frag:Eg,cube_vert:vg,cube_frag:Mg,depth_vert:yg,depth_frag:Rg,distanceRGBA_vert:xg,distanceRGBA_frag:_g,equirect_vert:Ig,equirect_frag:Sg,linedashed_vert:bg,linedashed_frag:Tg,meshbasic_vert:wg,meshbasic_frag:zg,meshlambert_vert:Cg,meshlambert_frag:Vg,meshmatcap_vert:Ng,meshmatcap_frag:Pg,meshnormal_vert:Dg,meshnormal_frag:Ug,meshphong_vert:Lg,meshphong_frag:Bg,meshphysical_vert:Fg,meshphysical_frag:Og,meshtoon_vert:Zg,meshtoon_frag:qg,points_vert:Hg,points_frag:kg,shadow_vert:Gg,shadow_frag:Qg,sprite_vert:Wg,sprite_frag:Xg},me={common:{diffuse:{value:new Se(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ke},alphaMap:{value:null},alphaMapTransform:{value:new ke},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ke}},envmap:{envMap:{value:null},envMapRotation:{value:new ke},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ke}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ke}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ke},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ke},normalScale:{value:new te(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ke},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ke}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ke}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ke}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Se(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Se(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ke},alphaTest:{value:0},uvTransform:{value:new ke}},sprite:{diffuse:{value:new Se(16777215)},opacity:{value:1},center:{value:new te(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ke},alphaMap:{value:null},alphaMapTransform:{value:new ke},alphaTest:{value:0}}},Ai={basic:{uniforms:Zt([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.fog]),vertexShader:We.meshbasic_vert,fragmentShader:We.meshbasic_frag},lambert:{uniforms:Zt([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.fog,me.lights,{emissive:{value:new Se(0)}}]),vertexShader:We.meshlambert_vert,fragmentShader:We.meshlambert_frag},phong:{uniforms:Zt([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.fog,me.lights,{emissive:{value:new Se(0)},specular:{value:new Se(1118481)},shininess:{value:30}}]),vertexShader:We.meshphong_vert,fragmentShader:We.meshphong_frag},standard:{uniforms:Zt([me.common,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.roughnessmap,me.metalnessmap,me.fog,me.lights,{emissive:{value:new Se(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:We.meshphysical_vert,fragmentShader:We.meshphysical_frag},toon:{uniforms:Zt([me.common,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.gradientmap,me.fog,me.lights,{emissive:{value:new Se(0)}}]),vertexShader:We.meshtoon_vert,fragmentShader:We.meshtoon_frag},matcap:{uniforms:Zt([me.common,me.bumpmap,me.normalmap,me.displacementmap,me.fog,{matcap:{value:null}}]),vertexShader:We.meshmatcap_vert,fragmentShader:We.meshmatcap_frag},points:{uniforms:Zt([me.points,me.fog]),vertexShader:We.points_vert,fragmentShader:We.points_frag},dashed:{uniforms:Zt([me.common,me.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:We.linedashed_vert,fragmentShader:We.linedashed_frag},depth:{uniforms:Zt([me.common,me.displacementmap]),vertexShader:We.depth_vert,fragmentShader:We.depth_frag},normal:{uniforms:Zt([me.common,me.bumpmap,me.normalmap,me.displacementmap,{opacity:{value:1}}]),vertexShader:We.meshnormal_vert,fragmentShader:We.meshnormal_frag},sprite:{uniforms:Zt([me.sprite,me.fog]),vertexShader:We.sprite_vert,fragmentShader:We.sprite_frag},background:{uniforms:{uvTransform:{value:new ke},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:We.background_vert,fragmentShader:We.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ke}},vertexShader:We.backgroundCube_vert,fragmentShader:We.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:We.cube_vert,fragmentShader:We.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:We.equirect_vert,fragmentShader:We.equirect_frag},distanceRGBA:{uniforms:Zt([me.common,me.displacementmap,{referencePosition:{value:new z},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:We.distanceRGBA_vert,fragmentShader:We.distanceRGBA_frag},shadow:{uniforms:Zt([me.lights,me.fog,{color:{value:new Se(0)},opacity:{value:1}}]),vertexShader:We.shadow_vert,fragmentShader:We.shadow_frag}};Ai.physical={uniforms:Zt([Ai.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ke},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ke},clearcoatNormalScale:{value:new te(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ke},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ke},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ke},sheen:{value:0},sheenColor:{value:new Se(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ke},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ke},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ke},transmissionSamplerSize:{value:new te},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ke},attenuationDistance:{value:0},attenuationColor:{value:new Se(0)},specularColor:{value:new Se(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ke},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ke},anisotropyVector:{value:new te},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ke}}]),vertexShader:We.meshphysical_vert,fragmentShader:We.meshphysical_frag};var $o={r:0,b:0,g:0},Yn=new yi,jg=new Ze;function Jg(s,e,t,i,n,r,a){let o=new Se(0),l=r===!0?0:1,c,u,h=null,d=0,A=null;function m(y){let E=y.isScene===!0?y.background:null;return E&&E.isTexture&&(E=(y.backgroundBlurriness>0?t:e).get(E)),E}function g(y){let E=!1,w=m(y);w===null?f(o,l):w&&w.isColor&&(f(w,1),E=!0);let b=s.xr.getEnvironmentBlendMode();b==="additive"?i.buffers.color.setClear(0,0,0,1,a):b==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,a),(s.autoClear||E)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function p(y,E){let w=m(E);w&&(w.isCubeTexture||w.mapping===Wn)?(u===void 0&&(u=new Oe(new Nt(1,1,1),new vt({name:"BackgroundCubeMaterial",uniforms:Jn(Ai.backgroundCube.uniforms),vertexShader:Ai.backgroundCube.vertexShader,fragmentShader:Ai.backgroundCube.fragmentShader,side:Dt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),u.geometry.deleteAttribute("normal"),u.geometry.deleteAttribute("uv"),u.onBeforeRender=function(b,T,N){this.matrixWorld.copyPosition(N.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(u)),Yn.copy(E.backgroundRotation),Yn.x*=-1,Yn.y*=-1,Yn.z*=-1,w.isCubeTexture&&w.isRenderTargetTexture===!1&&(Yn.y*=-1,Yn.z*=-1),u.material.uniforms.envMap.value=w,u.material.uniforms.flipEnvMap.value=w.isCubeTexture&&w.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=E.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(jg.makeRotationFromEuler(Yn)),u.material.toneMapped=Je.getTransfer(w.colorSpace)!==nt,(h!==w||d!==w.version||A!==s.toneMapping)&&(u.material.needsUpdate=!0,h=w,d=w.version,A=s.toneMapping),u.layers.enableAll(),y.unshift(u,u.geometry,u.material,0,0,null)):w&&w.isTexture&&(c===void 0&&(c=new Oe(new ji(2,2),new vt({name:"BackgroundMaterial",uniforms:Jn(Ai.background.uniforms),vertexShader:Ai.background.vertexShader,fragmentShader:Ai.background.fragmentShader,side:ni,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=w,c.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,c.material.toneMapped=Je.getTransfer(w.colorSpace)!==nt,w.matrixAutoUpdate===!0&&w.updateMatrix(),c.material.uniforms.uvTransform.value.copy(w.matrix),(h!==w||d!==w.version||A!==s.toneMapping)&&(c.material.needsUpdate=!0,h=w,d=w.version,A=s.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null))}function f(y,E){y.getRGB($o,Cc(s)),i.buffers.color.setClear($o.r,$o.g,$o.b,E,a)}function S(){u!==void 0&&(u.geometry.dispose(),u.material.dispose(),u=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(y,E=1){o.set(y),l=E,f(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(y){l=y,f(o,l)},render:g,addToRenderList:p,dispose:S}}function Yg(s,e){let t=s.getParameter(s.MAX_VERTEX_ATTRIBS),i={},n=d(null),r=n,a=!1;function o(R,C,O,W,J){let Y=!1,j=h(W,O,C);r!==j&&(r=j,c(r.object)),Y=A(R,W,O,J),Y&&m(R,W,O,J),J!==null&&e.update(J,s.ELEMENT_ARRAY_BUFFER),(Y||a)&&(a=!1,E(R,C,O,W),J!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,e.get(J).buffer))}function l(){return s.createVertexArray()}function c(R){return s.bindVertexArray(R)}function u(R){return s.deleteVertexArray(R)}function h(R,C,O){let W=O.wireframe===!0,J=i[R.id];J===void 0&&(J={},i[R.id]=J);let Y=J[C.id];Y===void 0&&(Y={},J[C.id]=Y);let j=Y[W];return j===void 0&&(j=d(l()),Y[W]=j),j}function d(R){let C=[],O=[],W=[];for(let J=0;J<t;J++)C[J]=0,O[J]=0,W[J]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:C,enabledAttributes:O,attributeDivisors:W,object:R,attributes:{},index:null}}function A(R,C,O,W){let J=r.attributes,Y=C.attributes,j=0,re=O.getAttributes();for(let X in re)if(re[X].location>=0){let Ae=J[X],ge=Y[X];if(ge===void 0&&(X==="instanceMatrix"&&R.instanceMatrix&&(ge=R.instanceMatrix),X==="instanceColor"&&R.instanceColor&&(ge=R.instanceColor)),Ae===void 0||Ae.attribute!==ge||ge&&Ae.data!==ge.data)return!0;j++}return r.attributesNum!==j||r.index!==W}function m(R,C,O,W){let J={},Y=C.attributes,j=0,re=O.getAttributes();for(let X in re)if(re[X].location>=0){let Ae=Y[X];Ae===void 0&&(X==="instanceMatrix"&&R.instanceMatrix&&(Ae=R.instanceMatrix),X==="instanceColor"&&R.instanceColor&&(Ae=R.instanceColor));let ge={};ge.attribute=Ae,Ae&&Ae.data&&(ge.data=Ae.data),J[X]=ge,j++}r.attributes=J,r.attributesNum=j,r.index=W}function g(){let R=r.newAttributes;for(let C=0,O=R.length;C<O;C++)R[C]=0}function p(R){f(R,0)}function f(R,C){let O=r.newAttributes,W=r.enabledAttributes,J=r.attributeDivisors;O[R]=1,W[R]===0&&(s.enableVertexAttribArray(R),W[R]=1),J[R]!==C&&(s.vertexAttribDivisor(R,C),J[R]=C)}function S(){let R=r.newAttributes,C=r.enabledAttributes;for(let O=0,W=C.length;O<W;O++)C[O]!==R[O]&&(s.disableVertexAttribArray(O),C[O]=0)}function y(R,C,O,W,J,Y,j){j===!0?s.vertexAttribIPointer(R,C,O,J,Y):s.vertexAttribPointer(R,C,O,W,J,Y)}function E(R,C,O,W){g();let J=W.attributes,Y=O.getAttributes(),j=C.defaultAttributeValues;for(let re in Y){let X=Y[re];if(X.location>=0){let oe=J[re];if(oe===void 0&&(re==="instanceMatrix"&&R.instanceMatrix&&(oe=R.instanceMatrix),re==="instanceColor"&&R.instanceColor&&(oe=R.instanceColor)),oe!==void 0){let Ae=oe.normalized,ge=oe.itemSize,Be=e.get(oe);if(Be===void 0)continue;let Ue=Be.buffer,je=Be.type,Xe=Be.bytesPerElement,K=je===s.INT||je===s.UNSIGNED_INT||oe.gpuType===vo;if(oe.isInterleavedBufferAttribute){let se=oe.data,Ee=se.stride,Ce=oe.offset;if(se.isInstancedInterleavedBuffer){for(let fe=0;fe<X.locationSize;fe++)f(X.location+fe,se.meshPerAttribute);R.isInstancedMesh!==!0&&W._maxInstanceCount===void 0&&(W._maxInstanceCount=se.meshPerAttribute*se.count)}else for(let fe=0;fe<X.locationSize;fe++)p(X.location+fe);s.bindBuffer(s.ARRAY_BUFFER,Ue);for(let fe=0;fe<X.locationSize;fe++)y(X.location+fe,ge/X.locationSize,je,Ae,Ee*Xe,(Ce+ge/X.locationSize*fe)*Xe,K)}else{if(oe.isInstancedBufferAttribute){for(let se=0;se<X.locationSize;se++)f(X.location+se,oe.meshPerAttribute);R.isInstancedMesh!==!0&&W._maxInstanceCount===void 0&&(W._maxInstanceCount=oe.meshPerAttribute*oe.count)}else for(let se=0;se<X.locationSize;se++)p(X.location+se);s.bindBuffer(s.ARRAY_BUFFER,Ue);for(let se=0;se<X.locationSize;se++)y(X.location+se,ge/X.locationSize,je,Ae,ge*Xe,ge/X.locationSize*se*Xe,K)}}else if(j!==void 0){let Ae=j[re];if(Ae!==void 0)switch(Ae.length){case 2:s.vertexAttrib2fv(X.location,Ae);break;case 3:s.vertexAttrib3fv(X.location,Ae);break;case 4:s.vertexAttrib4fv(X.location,Ae);break;default:s.vertexAttrib1fv(X.location,Ae)}}}}S()}function w(){N();for(let R in i){let C=i[R];for(let O in C){let W=C[O];for(let J in W)u(W[J].object),delete W[J];delete C[O]}delete i[R]}}function b(R){if(i[R.id]===void 0)return;let C=i[R.id];for(let O in C){let W=C[O];for(let J in W)u(W[J].object),delete W[J];delete C[O]}delete i[R.id]}function T(R){for(let C in i){let O=i[C];if(O[R.id]===void 0)continue;let W=O[R.id];for(let J in W)u(W[J].object),delete W[J];delete O[R.id]}}function N(){x(),a=!0,r!==n&&(r=n,c(r.object))}function x(){n.geometry=null,n.program=null,n.wireframe=!1}return{setup:o,reset:N,resetDefaultState:x,dispose:w,releaseStatesOfGeometry:b,releaseStatesOfProgram:T,initAttributes:g,enableAttribute:p,disableUnusedAttributes:S}}function Kg(s,e,t){let i;function n(c){i=c}function r(c,u){s.drawArrays(i,c,u),t.update(u,i,1)}function a(c,u,h){h!==0&&(s.drawArraysInstanced(i,c,u,h),t.update(u,i,h))}function o(c,u,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,c,0,u,0,h);let A=0;for(let m=0;m<h;m++)A+=u[m];t.update(A,i,1)}function l(c,u,h,d){if(h===0)return;let A=e.get("WEBGL_multi_draw");if(A===null)for(let m=0;m<c.length;m++)a(c[m],u[m],d[m]);else{A.multiDrawArraysInstancedWEBGL(i,c,0,u,0,d,0,h);let m=0;for(let g=0;g<h;g++)m+=u[g]*d[g];t.update(m,i,1)}}this.setMode=n,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=l}function $g(s,e,t,i){let n;function r(){if(n!==void 0)return n;if(e.has("EXT_texture_filter_anisotropic")===!0){let T=e.get("EXT_texture_filter_anisotropic");n=s.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function a(T){return!(T!==Wt&&i.convert(T)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(T){let N=T===Ot&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(T!==_i&&i.convert(T)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE)&&T!==di&&!N)}function l(T){if(T==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",u=l(c);u!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);let h=t.logarithmicDepthBuffer===!0,d=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),A=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),m=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),g=s.getParameter(s.MAX_TEXTURE_SIZE),p=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),f=s.getParameter(s.MAX_VERTEX_ATTRIBS),S=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),y=s.getParameter(s.MAX_VARYING_VECTORS),E=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),w=m>0,b=s.getParameter(s.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:h,reversedDepthBuffer:d,maxTextures:A,maxVertexTextures:m,maxTextureSize:g,maxCubemapSize:p,maxAttributes:f,maxVertexUniforms:S,maxVaryings:y,maxFragmentUniforms:E,vertexTextures:w,maxSamples:b}}function eE(s){let e=this,t=null,i=0,n=!1,r=!1,a=new ui,o=new ke,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,d){let A=h.length!==0||d||i!==0||n;return n=d,i=h.length,A},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,d){t=u(h,d,0)},this.setState=function(h,d,A){let m=h.clippingPlanes,g=h.clipIntersection,p=h.clipShadows,f=s.get(h);if(!n||m===null||m.length===0||r&&!p)r?u(null):c();else{let S=r?0:i,y=S*4,E=f.clippingState||null;l.value=E,E=u(m,d,y,A);for(let w=0;w!==y;++w)E[w]=t[w];f.clippingState=E,this.numIntersection=g?this.numPlanes:0,this.numPlanes+=S}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function u(h,d,A,m){let g=h!==null?h.length:0,p=null;if(g!==0){if(p=l.value,m!==!0||p===null){let f=A+g*4,S=d.matrixWorldInverse;o.getNormalMatrix(S),(p===null||p.length<f)&&(p=new Float32Array(f));for(let y=0,E=A;y!==g;++y,E+=4)a.copy(h[y]).applyMatrix4(S,o),a.normal.toArray(p,E),p[E+3]=a.constant}l.value=p,l.needsUpdate=!0}return e.numPlanes=g,e.numIntersection=0,p}}function tE(s){let e=new WeakMap;function t(a,o){return o===mo?a.mapping=Gn:o===go&&(a.mapping=Qn),a}function i(a){if(a&&a.isTexture){let o=a.mapping;if(o===mo||o===go)if(e.has(a)){let l=e.get(a).texture;return t(l,a.mapping)}else{let l=a.image;if(l&&l.height>0){let c=new Ba(l.height);return c.fromEquirectangularTexture(s,a),e.set(a,c),a.addEventListener("dispose",n),t(c.texture,a.mapping)}else return null}}return a}function n(a){let o=a.target;o.removeEventListener("dispose",n);let l=e.get(o);l!==void 0&&(e.delete(o),l.dispose())}function r(){e=new WeakMap}return{get:i,dispose:r}}var qs=4,yd=[.125,.215,.35,.446,.526,.582],es=20,Uc=new en,Rd=new Se,Lc=null,Bc=0,Fc=0,Oc=!1,$n=(1+Math.sqrt(5))/2,Zs=1/$n,xd=[new z(-$n,Zs,0),new z($n,Zs,0),new z(-Zs,0,$n),new z(Zs,0,$n),new z(0,$n,-Zs),new z(0,$n,Zs),new z(-1,1,-1),new z(1,1,-1),new z(-1,1,1),new z(1,1,1)],iE=new z,il=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,i=.1,n=100,r={}){let{size:a=256,position:o=iE}=r;Lc=this._renderer.getRenderTarget(),Bc=this._renderer.getActiveCubeFace(),Fc=this._renderer.getActiveMipmapLevel(),Oc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,i,n,l,o),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Sd(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Id(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(Lc,Bc,Fc),this._renderer.xr.enabled=Oc,e.scissorTest=!1,el(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Gn||e.mapping===Qn?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Lc=this._renderer.getRenderTarget(),Bc=this._renderer.getActiveCubeFace(),Fc=this._renderer.getActiveMipmapLevel(),Oc=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=t||this._allocateTargets();return this._textureToCubeUV(e,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:xt,minFilter:xt,generateMipmaps:!1,type:Ot,format:Wt,colorSpace:St,depthBuffer:!1},n=_d(e,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=_d(e,t,i);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=nE(r)),this._blurMaterial=sE(r,e,t)}return n}_compileMaterial(e){let t=new Oe(this._lodPlanes[0],e);this._renderer.compile(t,Uc)}_sceneToCubeUV(e,t,i,n,r){let l=new Rt(90,1,t,i),c=[1,-1,1,1,1,1],u=[1,1,1,-1,-1,-1],h=this._renderer,d=h.autoClear,A=h.toneMapping;h.getClearColor(Rd),h.toneMapping=nn,h.autoClear=!1,h.state.buffers.depth.getReversed()&&(h.setRenderTarget(n),h.clearDepth(),h.setRenderTarget(null));let g=new si({name:"PMREM.Background",side:Dt,depthWrite:!1,depthTest:!1}),p=new Oe(new Nt,g),f=!1,S=e.background;S?S.isColor&&(g.color.copy(S),e.background=null,f=!0):(g.color.copy(Rd),f=!0);for(let y=0;y<6;y++){let E=y%3;E===0?(l.up.set(0,c[y],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+u[y],r.y,r.z)):E===1?(l.up.set(0,0,c[y]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+u[y],r.z)):(l.up.set(0,c[y],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+u[y]));let w=this._cubeSize;el(n,E*w,y>2?w:0,w,w),h.setRenderTarget(n),f&&h.render(p,l),h.render(e,l)}p.geometry.dispose(),p.material.dispose(),h.toneMapping=A,h.autoClear=d,e.background=S}_textureToCubeUV(e,t){let i=this._renderer,n=e.mapping===Gn||e.mapping===Qn;n?(this._cubemapMaterial===null&&(this._cubemapMaterial=Sd()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Id());let r=n?this._cubemapMaterial:this._equirectMaterial,a=new Oe(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=e;let l=this._cubeSize;el(t,0,0,3*l,2*l),i.setRenderTarget(t),i.render(a,Uc)}_applyPMREM(e){let t=this._renderer,i=t.autoClear;t.autoClear=!1;let n=this._lodPlanes.length;for(let r=1;r<n;r++){let a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=xd[(n-r-1)%xd.length];this._blur(e,r-1,r,a,o)}t.autoClear=i}_blur(e,t,i,n,r){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,i,n,"latitudinal",r),this._halfBlur(a,e,i,i,n,"longitudinal",r)}_halfBlur(e,t,i,n,r,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let u=3,h=new Oe(this._lodPlanes[n],c),d=c.uniforms,A=this._sizeLods[i]-1,m=isFinite(r)?Math.PI/(2*A):2*Math.PI/(2*es-1),g=r/m,p=isFinite(r)?1+Math.floor(u*g):es;p>es&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${p} samples when the maximum is set to ${es}`);let f=[],S=0;for(let T=0;T<es;++T){let N=T/g,x=Math.exp(-N*N/2);f.push(x),T===0?S+=x:T<p&&(S+=2*x)}for(let T=0;T<f.length;T++)f[T]=f[T]/S;d.envMap.value=e.texture,d.samples.value=p,d.weights.value=f,d.latitudinal.value=a==="latitudinal",o&&(d.poleAxis.value=o);let{_lodMax:y}=this;d.dTheta.value=m,d.mipInt.value=y-i;let E=this._sizeLods[n],w=3*E*(n>y-qs?n-y+qs:0),b=4*(this._cubeSize-E);el(t,w,b,3*E,2*E),l.setRenderTarget(t),l.render(h,Uc)}};function nE(s){let e=[],t=[],i=[],n=s,r=s-qs+1+yd.length;for(let a=0;a<r;a++){let o=Math.pow(2,n);t.push(o);let l=1/o;a>s-qs?l=yd[a-s+qs-1]:a===0&&(l=0),i.push(l);let c=1/(o-2),u=-c,h=1+c,d=[u,u,h,u,h,h,u,u,h,h,u,h],A=6,m=6,g=3,p=2,f=1,S=new Float32Array(g*m*A),y=new Float32Array(p*m*A),E=new Float32Array(f*m*A);for(let b=0;b<A;b++){let T=b%3*2/3-1,N=b>2?0:-1,x=[T,N,0,T+2/3,N,0,T+2/3,N+1,0,T,N,0,T+2/3,N+1,0,T,N+1,0];S.set(x,g*m*b),y.set(d,p*m*b);let R=[b,b,b,b,b,b];E.set(R,f*m*b)}let w=new at;w.setAttribute("position",new Ye(S,g)),w.setAttribute("uv",new Ye(y,p)),w.setAttribute("faceIndex",new Ye(E,f)),e.push(w),n>qs&&n--}return{lodPlanes:e,sizeLods:t,sigmas:i}}function _d(s,e,t){let i=new Vt(s,e,t);return i.texture.mapping=Wn,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function el(s,e,t,i,n){s.viewport.set(e,t,i,n),s.scissor.set(e,t,i,n)}function sE(s,e,t){let i=new Float32Array(es),n=new z(0,1,0);return new vt({name:"SphericalGaussianBlur",defines:{n:es,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:n}},vertexShader:Jc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:ai,depthTest:!1,depthWrite:!1})}function Id(){return new vt({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Jc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:ai,depthTest:!1,depthWrite:!1})}function Sd(){return new vt({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Jc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:ai,depthTest:!1,depthWrite:!1})}function Jc(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function rE(s){let e=new WeakMap,t=null;function i(o){if(o&&o.isTexture){let l=o.mapping,c=l===mo||l===go,u=l===Gn||l===Qn;if(c||u){let h=e.get(o),d=h!==void 0?h.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==d)return t===null&&(t=new il(s)),h=c?t.fromEquirectangular(o,h):t.fromCubemap(o,h),h.texture.pmremVersion=o.pmremVersion,e.set(o,h),h.texture;if(h!==void 0)return h.texture;{let A=o.image;return c&&A&&A.height>0||u&&A&&n(A)?(t===null&&(t=new il(s)),h=c?t.fromEquirectangular(o):t.fromCubemap(o),h.texture.pmremVersion=o.pmremVersion,e.set(o,h),o.addEventListener("dispose",r),h.texture):null}}}return o}function n(o){let l=0,c=6;for(let u=0;u<c;u++)o[u]!==void 0&&l++;return l===c}function r(o){let l=o.target;l.removeEventListener("dispose",r);let c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function a(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:i,dispose:a}}function aE(s){let e={};function t(i){if(e[i]!==void 0)return e[i];let n;switch(i){case"WEBGL_depth_texture":n=s.getExtension("WEBGL_depth_texture")||s.getExtension("MOZ_WEBGL_depth_texture")||s.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":n=s.getExtension("EXT_texture_filter_anisotropic")||s.getExtension("MOZ_EXT_texture_filter_anisotropic")||s.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":n=s.getExtension("WEBGL_compressed_texture_s3tc")||s.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":n=s.getExtension("WEBGL_compressed_texture_pvrtc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:n=s.getExtension(i)}return e[i]=n,n}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let n=t(i);return n===null&&Rs("THREE.WebGLRenderer: "+i+" extension not supported."),n}}}function oE(s,e,t,i){let n={},r=new WeakMap;function a(h){let d=h.target;d.index!==null&&e.remove(d.index);for(let m in d.attributes)e.remove(d.attributes[m]);d.removeEventListener("dispose",a),delete n[d.id];let A=r.get(d);A&&(e.remove(A),r.delete(d)),i.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,t.memory.geometries--}function o(h,d){return n[d.id]===!0||(d.addEventListener("dispose",a),n[d.id]=!0,t.memory.geometries++),d}function l(h){let d=h.attributes;for(let A in d)e.update(d[A],s.ARRAY_BUFFER)}function c(h){let d=[],A=h.index,m=h.attributes.position,g=0;if(A!==null){let S=A.array;g=A.version;for(let y=0,E=S.length;y<E;y+=3){let w=S[y+0],b=S[y+1],T=S[y+2];d.push(w,b,b,T,T,w)}}else if(m!==void 0){let S=m.array;g=m.version;for(let y=0,E=S.length/3-1;y<E;y+=3){let w=y+0,b=y+1,T=y+2;d.push(w,b,b,T,T,w)}}else return;let p=new(zc(d)?fr:Ar)(d,1);p.version=g;let f=r.get(h);f&&e.remove(f),r.set(h,p)}function u(h){let d=r.get(h);if(d){let A=h.index;A!==null&&d.version<A.version&&c(h)}else c(h);return r.get(h)}return{get:o,update:l,getWireframeAttribute:u}}function lE(s,e,t){let i;function n(d){i=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function l(d,A){s.drawElements(i,A,r,d*a),t.update(A,i,1)}function c(d,A,m){m!==0&&(s.drawElementsInstanced(i,A,r,d*a,m),t.update(A,i,m))}function u(d,A,m){if(m===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,A,0,r,d,0,m);let p=0;for(let f=0;f<m;f++)p+=A[f];t.update(p,i,1)}function h(d,A,m,g){if(m===0)return;let p=e.get("WEBGL_multi_draw");if(p===null)for(let f=0;f<d.length;f++)c(d[f]/a,A[f],g[f]);else{p.multiDrawElementsInstancedWEBGL(i,A,0,r,d,0,g,0,m);let f=0;for(let S=0;S<m;S++)f+=A[S]*g[S];t.update(f,i,1)}}this.setMode=n,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=u,this.renderMultiDrawInstances=h}function cE(s){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,a,o){switch(t.calls++,a){case s.TRIANGLES:t.triangles+=o*(r/3);break;case s.LINES:t.lines+=o*(r/2);break;case s.LINE_STRIP:t.lines+=o*(r-1);break;case s.LINE_LOOP:t.lines+=o*r;break;case s.POINTS:t.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function n(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:n,update:i}}function uE(s,e,t){let i=new WeakMap,n=new et;function r(a,o,l){let c=a.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,h=u!==void 0?u.length:0,d=i.get(o);if(d===void 0||d.count!==h){let x=function(){T.dispose(),i.delete(o),o.removeEventListener("dispose",x)};d!==void 0&&d.texture.dispose();let A=o.morphAttributes.position!==void 0,m=o.morphAttributes.normal!==void 0,g=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],f=o.morphAttributes.normal||[],S=o.morphAttributes.color||[],y=0;A===!0&&(y=1),m===!0&&(y=2),g===!0&&(y=3);let E=o.attributes.position.count*y,w=1;E>e.maxTextureSize&&(w=Math.ceil(E/e.maxTextureSize),E=e.maxTextureSize);let b=new Float32Array(E*w*4*h),T=new hr(b,E,w,h);T.type=di,T.needsUpdate=!0;let N=y*4;for(let R=0;R<h;R++){let C=p[R],O=f[R],W=S[R],J=E*w*4*R;for(let Y=0;Y<C.count;Y++){let j=Y*N;A===!0&&(n.fromBufferAttribute(C,Y),b[J+j+0]=n.x,b[J+j+1]=n.y,b[J+j+2]=n.z,b[J+j+3]=0),m===!0&&(n.fromBufferAttribute(O,Y),b[J+j+4]=n.x,b[J+j+5]=n.y,b[J+j+6]=n.z,b[J+j+7]=0),g===!0&&(n.fromBufferAttribute(W,Y),b[J+j+8]=n.x,b[J+j+9]=n.y,b[J+j+10]=n.z,b[J+j+11]=W.itemSize===4?n.w:1)}}d={count:h,texture:T,size:new te(E,w)},i.set(o,d),o.addEventListener("dispose",x)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",a.morphTexture,t);else{let A=0;for(let g=0;g<c.length;g++)A+=c[g];let m=o.morphTargetsRelative?1:1-A;l.getUniforms().setValue(s,"morphTargetBaseInfluence",m),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",d.texture,t),l.getUniforms().setValue(s,"morphTargetsTextureSize",d.size)}return{update:r}}function hE(s,e,t,i){let n=new WeakMap;function r(l){let c=i.render.frame,u=l.geometry,h=e.get(l,u);if(n.get(h)!==c&&(e.update(h),n.set(h,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),n.get(l)!==c&&(t.update(l.instanceMatrix,s.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,s.ARRAY_BUFFER),n.set(l,c))),l.isSkinnedMesh){let d=l.skeleton;n.get(d)!==c&&(d.update(),n.set(d,c))}return h}function a(){n=new WeakMap}function o(l){let c=l.target;c.removeEventListener("dispose",o),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:a}}var Gd=new Ct,bd=new _r(1,1),Qd=new hr,Wd=new Ua,Xd=new mr,Td=[],wd=[],zd=new Float32Array(16),Cd=new Float32Array(9),Vd=new Float32Array(4);function ks(s,e,t){let i=s[0];if(i<=0||i>0)return s;let n=e*t,r=Td[n];if(r===void 0&&(r=new Float32Array(n),Td[n]=r),e!==0){i.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,s[a].toArray(r,o)}return r}function bt(s,e){if(s.length!==e.length)return!1;for(let t=0,i=s.length;t<i;t++)if(s[t]!==e[t])return!1;return!0}function Tt(s,e){for(let t=0,i=e.length;t<i;t++)s[t]=e[t]}function sl(s,e){let t=wd[e];t===void 0&&(t=new Int32Array(e),wd[e]=t);for(let i=0;i!==e;++i)t[i]=s.allocateTextureUnit();return t}function dE(s,e){let t=this.cache;t[0]!==e&&(s.uniform1f(this.addr,e),t[0]=e)}function AE(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(bt(t,e))return;s.uniform2fv(this.addr,e),Tt(t,e)}}function fE(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(s.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(bt(t,e))return;s.uniform3fv(this.addr,e),Tt(t,e)}}function pE(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(bt(t,e))return;s.uniform4fv(this.addr,e),Tt(t,e)}}function mE(s,e){let t=this.cache,i=e.elements;if(i===void 0){if(bt(t,e))return;s.uniformMatrix2fv(this.addr,!1,e),Tt(t,e)}else{if(bt(t,i))return;Vd.set(i),s.uniformMatrix2fv(this.addr,!1,Vd),Tt(t,i)}}function gE(s,e){let t=this.cache,i=e.elements;if(i===void 0){if(bt(t,e))return;s.uniformMatrix3fv(this.addr,!1,e),Tt(t,e)}else{if(bt(t,i))return;Cd.set(i),s.uniformMatrix3fv(this.addr,!1,Cd),Tt(t,i)}}function EE(s,e){let t=this.cache,i=e.elements;if(i===void 0){if(bt(t,e))return;s.uniformMatrix4fv(this.addr,!1,e),Tt(t,e)}else{if(bt(t,i))return;zd.set(i),s.uniformMatrix4fv(this.addr,!1,zd),Tt(t,i)}}function vE(s,e){let t=this.cache;t[0]!==e&&(s.uniform1i(this.addr,e),t[0]=e)}function ME(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(bt(t,e))return;s.uniform2iv(this.addr,e),Tt(t,e)}}function yE(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(bt(t,e))return;s.uniform3iv(this.addr,e),Tt(t,e)}}function RE(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(bt(t,e))return;s.uniform4iv(this.addr,e),Tt(t,e)}}function xE(s,e){let t=this.cache;t[0]!==e&&(s.uniform1ui(this.addr,e),t[0]=e)}function _E(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(bt(t,e))return;s.uniform2uiv(this.addr,e),Tt(t,e)}}function IE(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(bt(t,e))return;s.uniform3uiv(this.addr,e),Tt(t,e)}}function SE(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(bt(t,e))return;s.uniform4uiv(this.addr,e),Tt(t,e)}}function bE(s,e,t){let i=this.cache,n=t.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n);let r;this.type===s.SAMPLER_2D_SHADOW?(bd.compareFunction=bc,r=bd):r=Gd,t.setTexture2D(e||r,n)}function TE(s,e,t){let i=this.cache,n=t.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),t.setTexture3D(e||Wd,n)}function wE(s,e,t){let i=this.cache,n=t.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),t.setTextureCube(e||Xd,n)}function zE(s,e,t){let i=this.cache,n=t.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),t.setTexture2DArray(e||Qd,n)}function CE(s){switch(s){case 5126:return dE;case 35664:return AE;case 35665:return fE;case 35666:return pE;case 35674:return mE;case 35675:return gE;case 35676:return EE;case 5124:case 35670:return vE;case 35667:case 35671:return ME;case 35668:case 35672:return yE;case 35669:case 35673:return RE;case 5125:return xE;case 36294:return _E;case 36295:return IE;case 36296:return SE;case 35678:case 36198:case 36298:case 36306:case 35682:return bE;case 35679:case 36299:case 36307:return TE;case 35680:case 36300:case 36308:case 36293:return wE;case 36289:case 36303:case 36311:case 36292:return zE}}function VE(s,e){s.uniform1fv(this.addr,e)}function NE(s,e){let t=ks(e,this.size,2);s.uniform2fv(this.addr,t)}function PE(s,e){let t=ks(e,this.size,3);s.uniform3fv(this.addr,t)}function DE(s,e){let t=ks(e,this.size,4);s.uniform4fv(this.addr,t)}function UE(s,e){let t=ks(e,this.size,4);s.uniformMatrix2fv(this.addr,!1,t)}function LE(s,e){let t=ks(e,this.size,9);s.uniformMatrix3fv(this.addr,!1,t)}function BE(s,e){let t=ks(e,this.size,16);s.uniformMatrix4fv(this.addr,!1,t)}function FE(s,e){s.uniform1iv(this.addr,e)}function OE(s,e){s.uniform2iv(this.addr,e)}function ZE(s,e){s.uniform3iv(this.addr,e)}function qE(s,e){s.uniform4iv(this.addr,e)}function HE(s,e){s.uniform1uiv(this.addr,e)}function kE(s,e){s.uniform2uiv(this.addr,e)}function GE(s,e){s.uniform3uiv(this.addr,e)}function QE(s,e){s.uniform4uiv(this.addr,e)}function WE(s,e,t){let i=this.cache,n=e.length,r=sl(t,n);bt(i,r)||(s.uniform1iv(this.addr,r),Tt(i,r));for(let a=0;a!==n;++a)t.setTexture2D(e[a]||Gd,r[a])}function XE(s,e,t){let i=this.cache,n=e.length,r=sl(t,n);bt(i,r)||(s.uniform1iv(this.addr,r),Tt(i,r));for(let a=0;a!==n;++a)t.setTexture3D(e[a]||Wd,r[a])}function jE(s,e,t){let i=this.cache,n=e.length,r=sl(t,n);bt(i,r)||(s.uniform1iv(this.addr,r),Tt(i,r));for(let a=0;a!==n;++a)t.setTextureCube(e[a]||Xd,r[a])}function JE(s,e,t){let i=this.cache,n=e.length,r=sl(t,n);bt(i,r)||(s.uniform1iv(this.addr,r),Tt(i,r));for(let a=0;a!==n;++a)t.setTexture2DArray(e[a]||Qd,r[a])}function YE(s){switch(s){case 5126:return VE;case 35664:return NE;case 35665:return PE;case 35666:return DE;case 35674:return UE;case 35675:return LE;case 35676:return BE;case 5124:case 35670:return FE;case 35667:case 35671:return OE;case 35668:case 35672:return ZE;case 35669:case 35673:return qE;case 5125:return HE;case 36294:return kE;case 36295:return GE;case 36296:return QE;case 35678:case 36198:case 36298:case 36306:case 35682:return WE;case 35679:case 36299:case 36307:return XE;case 35680:case 36300:case 36308:case 36293:return jE;case 36289:case 36303:case 36311:case 36292:return JE}}var qc=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=CE(t.type)}},Hc=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=YE(t.type)}},kc=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let n=this.seq;for(let r=0,a=n.length;r!==a;++r){let o=n[r];o.setValue(e,t[o.id],i)}}},Zc=/(\w+)(\])?(\[|\.)?/g;function Nd(s,e){s.seq.push(e),s.map[e.id]=e}function KE(s,e,t){let i=s.name,n=i.length;for(Zc.lastIndex=0;;){let r=Zc.exec(i),a=Zc.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===n){Nd(t,c===void 0?new qc(o,s,e):new Hc(o,s,e));break}else{let h=t.map[o];h===void 0&&(h=new kc(o),Nd(t,h)),t=h}}}var Hs=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let n=0;n<i;++n){let r=e.getActiveUniform(t,n),a=e.getUniformLocation(t,r.name);KE(r,a,this)}}setValue(e,t,i,n){let r=this.map[t];r!==void 0&&r.setValue(e,i,n)}setOptional(e,t,i){let n=t[i];n!==void 0&&this.setValue(e,i,n)}static upload(e,t,i,n){for(let r=0,a=t.length;r!==a;++r){let o=t[r],l=i[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,n)}}static seqWithValue(e,t){let i=[];for(let n=0,r=e.length;n!==r;++n){let a=e[n];a.id in t&&i.push(a)}return i}};function Pd(s,e,t){let i=s.createShader(e);return s.shaderSource(i,t),s.compileShader(i),i}var $E=37297,ev=0;function tv(s,e){let t=s.split(`
`),i=[],n=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=n;a<r;a++){let o=a+1;i.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return i.join(`
`)}var Dd=new ke;function iv(s){Je._getMatrix(Dd,Je.workingColorSpace,s);let e=`mat3( ${Dd.elements.map(t=>t.toFixed(4))} )`;switch(Je.getTransfer(s)){case cr:return[e,"LinearTransferOETF"];case nt:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",s),[e,"LinearTransferOETF"]}}function Ud(s,e,t){let i=s.getShaderParameter(e,s.COMPILE_STATUS),r=(s.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+tv(s.getShaderSource(e),o)}else return r}function nv(s,e){let t=iv(e);return[`vec4 ${s}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function sv(s,e){let t;switch(e){case co:t="Linear";break;case Ps:t="Reinhard";break;case uo:t="Cineon";break;case ho:t="ACESFilmic";break;case fo:t="AgX";break;case po:t="Neutral";break;case Ao:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+s+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var tl=new z;function rv(){Je.getLuminanceCoefficients(tl);let s=tl.x.toFixed(4),e=tl.y.toFixed(4),t=tl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function av(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Jr).join(`
`)}function ov(s){let e=[];for(let t in s){let i=s[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function lv(s,e){let t={},i=s.getProgramParameter(e,s.ACTIVE_ATTRIBUTES);for(let n=0;n<i;n++){let r=s.getActiveAttrib(e,n),a=r.name,o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:s.getAttribLocation(e,a),locationSize:o}}return t}function Jr(s){return s!==""}function Ld(s,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return s.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Bd(s,e){return s.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var cv=/^[ \t]*#include +<([\w\d./]+)>/gm;function Gc(s){return s.replace(cv,hv)}var uv=new Map;function hv(s,e){let t=We[e];if(t===void 0){let i=uv.get(e);if(i!==void 0)t=We[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,i);else throw new Error("Can not resolve #include <"+e+">")}return Gc(t)}var dv=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Fd(s){return s.replace(dv,Av)}function Av(s,e,t,i){let n="";for(let r=parseInt(e);r<parseInt(t);r++)n+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return n}function Od(s){let e=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?e+=`
#define HIGH_PRECISION`:s.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function fv(s){let e="SHADOWMAP_TYPE_BASIC";return s.shadowMapType===Ac?e="SHADOWMAP_TYPE_PCF":s.shadowMapType===to?e="SHADOWMAP_TYPE_PCF_SOFT":s.shadowMapType===Bi&&(e="SHADOWMAP_TYPE_VSM"),e}function pv(s){let e="ENVMAP_TYPE_CUBE";if(s.envMap)switch(s.envMapMode){case Gn:case Qn:e="ENVMAP_TYPE_CUBE";break;case Wn:e="ENVMAP_TYPE_CUBE_UV";break}return e}function mv(s){let e="ENVMAP_MODE_REFLECTION";if(s.envMap)switch(s.envMapMode){case Qn:e="ENVMAP_MODE_REFRACTION";break}return e}function gv(s){let e="ENVMAP_BLENDING_NONE";if(s.envMap)switch(s.combine){case mc:e="ENVMAP_BLENDING_MULTIPLY";break;case Kh:e="ENVMAP_BLENDING_MIX";break;case $h:e="ENVMAP_BLENDING_ADD";break}return e}function Ev(s){let e=s.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,i=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:i,maxMip:t}}function vv(s,e,t,i){let n=s.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,l=fv(t),c=pv(t),u=mv(t),h=gv(t),d=Ev(t),A=av(t),m=ov(r),g=n.createProgram(),p,f,S=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(Jr).join(`
`),p.length>0&&(p+=`
`),f=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(Jr).join(`
`),f.length>0&&(f+=`
`)):(p=[Od(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Jr).join(`
`),f=[Od(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+u:"",t.envMap?"#define "+h:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==nn?"#define TONE_MAPPING":"",t.toneMapping!==nn?We.tonemapping_pars_fragment:"",t.toneMapping!==nn?sv("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",We.colorspace_pars_fragment,nv("linearToOutputTexel",t.outputColorSpace),rv(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Jr).join(`
`)),a=Gc(a),a=Ld(a,t),a=Bd(a,t),o=Gc(o),o=Ld(o,t),o=Bd(o,t),a=Fd(a),o=Fd(o),t.isRawShaderMaterial!==!0&&(S=`#version 300 es
`,p=[A,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,f=["#define varying in",t.glslVersion===Tc?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Tc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);let y=S+p+a,E=S+f+o,w=Pd(n,n.VERTEX_SHADER,y),b=Pd(n,n.FRAGMENT_SHADER,E);n.attachShader(g,w),n.attachShader(g,b),t.index0AttributeName!==void 0?n.bindAttribLocation(g,0,t.index0AttributeName):t.morphTargets===!0&&n.bindAttribLocation(g,0,"position"),n.linkProgram(g);function T(C){if(s.debug.checkShaderErrors){let O=n.getProgramInfoLog(g)||"",W=n.getShaderInfoLog(w)||"",J=n.getShaderInfoLog(b)||"",Y=O.trim(),j=W.trim(),re=J.trim(),X=!0,oe=!0;if(n.getProgramParameter(g,n.LINK_STATUS)===!1)if(X=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(n,g,w,b);else{let Ae=Ud(n,w,"vertex"),ge=Ud(n,b,"fragment");console.error("THREE.WebGLProgram: Shader Error "+n.getError()+" - VALIDATE_STATUS "+n.getProgramParameter(g,n.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+Y+`
`+Ae+`
`+ge)}else Y!==""?console.warn("THREE.WebGLProgram: Program Info Log:",Y):(j===""||re==="")&&(oe=!1);oe&&(C.diagnostics={runnable:X,programLog:Y,vertexShader:{log:j,prefix:p},fragmentShader:{log:re,prefix:f}})}n.deleteShader(w),n.deleteShader(b),N=new Hs(n,g),x=lv(n,g)}let N;this.getUniforms=function(){return N===void 0&&T(this),N};let x;this.getAttributes=function(){return x===void 0&&T(this),x};let R=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return R===!1&&(R=n.getProgramParameter(g,$E)),R},this.destroy=function(){i.releaseStatesOfProgram(this),n.deleteProgram(g),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=ev++,this.cacheKey=e,this.usedTimes=1,this.program=g,this.vertexShader=w,this.fragmentShader=b,this}var Mv=0,Qc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,i=e.fragmentShader,n=this._getShaderStage(t),r=this._getShaderStage(i),a=this._getShaderCacheForMaterial(e);return a.has(n)===!1&&(a.add(n),n.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new Wc(e),t.set(e,i)),i}},Wc=class{constructor(e){this.id=Mv++,this.code=e,this.usedTimes=0}};function yv(s,e,t,i,n,r,a){let o=new dr,l=new Qc,c=new Set,u=[],h=n.logarithmicDepthBuffer,d=n.vertexTextures,A=n.precision,m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(x){return c.add(x),x===0?"uv":`uv${x}`}function p(x,R,C,O,W){let J=O.fog,Y=W.geometry,j=x.isMeshStandardMaterial?O.environment:null,re=(x.isMeshStandardMaterial?t:e).get(x.envMap||j),X=re&&re.mapping===Wn?re.image.height:null,oe=m[x.type];x.precision!==null&&(A=n.getMaxPrecision(x.precision),A!==x.precision&&console.warn("THREE.WebGLProgram.getParameters:",x.precision,"not supported, using",A,"instead."));let Ae=Y.morphAttributes.position||Y.morphAttributes.normal||Y.morphAttributes.color,ge=Ae!==void 0?Ae.length:0,Be=0;Y.morphAttributes.position!==void 0&&(Be=1),Y.morphAttributes.normal!==void 0&&(Be=2),Y.morphAttributes.color!==void 0&&(Be=3);let Ue,je,Xe,K;if(oe){let st=Ai[oe];Ue=st.vertexShader,je=st.fragmentShader}else Ue=x.vertexShader,je=x.fragmentShader,l.update(x),Xe=l.getVertexShaderID(x),K=l.getFragmentShaderID(x);let se=s.getRenderTarget(),Ee=s.state.buffers.depth.getReversed(),Ce=W.isInstancedMesh===!0,fe=W.isBatchedMesh===!0,He=!!x.map,ot=!!x.matcap,M=!!re,V=!!x.aoMap,D=!!x.lightMap,L=!!x.bumpMap,Z=!!x.normalMap,ee=!!x.displacementMap,ne=!!x.emissiveMap,q=!!x.metalnessMap,Me=!!x.roughnessMap,xe=x.anisotropy>0,I=x.clearcoat>0,v=x.dispersion>0,U=x.iridescence>0,H=x.sheen>0,$=x.transmission>0,k=xe&&!!x.anisotropyMap,ae=I&&!!x.clearcoatMap,ue=I&&!!x.clearcoatNormalMap,_e=I&&!!x.clearcoatRoughnessMap,we=U&&!!x.iridescenceMap,le=U&&!!x.iridescenceThicknessMap,Re=H&&!!x.sheenColorMap,Le=H&&!!x.sheenRoughnessMap,Ve=!!x.specularMap,ve=!!x.specularColorMap,Ge=!!x.specularIntensityMap,P=$&&!!x.transmissionMap,de=$&&!!x.thicknessMap,pe=!!x.gradientMap,be=!!x.alphaMap,ce=x.alphaTest>0,ie=!!x.alphaHash,ze=!!x.extensions,qe=nn;x.toneMapped&&(se===null||se.isXRRenderTarget===!0)&&(qe=s.toneMapping);let dt={shaderID:oe,shaderType:x.type,shaderName:x.name,vertexShader:Ue,fragmentShader:je,defines:x.defines,customVertexShaderID:Xe,customFragmentShaderID:K,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:A,batching:fe,batchingColor:fe&&W._colorsTexture!==null,instancing:Ce,instancingColor:Ce&&W.instanceColor!==null,instancingMorph:Ce&&W.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:se===null?s.outputColorSpace:se.isXRRenderTarget===!0?se.texture.colorSpace:St,alphaToCoverage:!!x.alphaToCoverage,map:He,matcap:ot,envMap:M,envMapMode:M&&re.mapping,envMapCubeUVHeight:X,aoMap:V,lightMap:D,bumpMap:L,normalMap:Z,displacementMap:d&&ee,emissiveMap:ne,normalMapObjectSpace:Z&&x.normalMapType===sd,normalMapTangentSpace:Z&&x.normalMapType===Sc,metalnessMap:q,roughnessMap:Me,anisotropy:xe,anisotropyMap:k,clearcoat:I,clearcoatMap:ae,clearcoatNormalMap:ue,clearcoatRoughnessMap:_e,dispersion:v,iridescence:U,iridescenceMap:we,iridescenceThicknessMap:le,sheen:H,sheenColorMap:Re,sheenRoughnessMap:Le,specularMap:Ve,specularColorMap:ve,specularIntensityMap:Ge,transmission:$,transmissionMap:P,thicknessMap:de,gradientMap:pe,opaque:x.transparent===!1&&x.blending===Cn&&x.alphaToCoverage===!1,alphaMap:be,alphaTest:ce,alphaHash:ie,combine:x.combine,mapUv:He&&g(x.map.channel),aoMapUv:V&&g(x.aoMap.channel),lightMapUv:D&&g(x.lightMap.channel),bumpMapUv:L&&g(x.bumpMap.channel),normalMapUv:Z&&g(x.normalMap.channel),displacementMapUv:ee&&g(x.displacementMap.channel),emissiveMapUv:ne&&g(x.emissiveMap.channel),metalnessMapUv:q&&g(x.metalnessMap.channel),roughnessMapUv:Me&&g(x.roughnessMap.channel),anisotropyMapUv:k&&g(x.anisotropyMap.channel),clearcoatMapUv:ae&&g(x.clearcoatMap.channel),clearcoatNormalMapUv:ue&&g(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:_e&&g(x.clearcoatRoughnessMap.channel),iridescenceMapUv:we&&g(x.iridescenceMap.channel),iridescenceThicknessMapUv:le&&g(x.iridescenceThicknessMap.channel),sheenColorMapUv:Re&&g(x.sheenColorMap.channel),sheenRoughnessMapUv:Le&&g(x.sheenRoughnessMap.channel),specularMapUv:Ve&&g(x.specularMap.channel),specularColorMapUv:ve&&g(x.specularColorMap.channel),specularIntensityMapUv:Ge&&g(x.specularIntensityMap.channel),transmissionMapUv:P&&g(x.transmissionMap.channel),thicknessMapUv:de&&g(x.thicknessMap.channel),alphaMapUv:be&&g(x.alphaMap.channel),vertexTangents:!!Y.attributes.tangent&&(Z||xe),vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!Y.attributes.color&&Y.attributes.color.itemSize===4,pointsUvs:W.isPoints===!0&&!!Y.attributes.uv&&(He||be),fog:!!J,useFog:x.fog===!0,fogExp2:!!J&&J.isFogExp2,flatShading:x.flatShading===!0&&x.wireframe===!1,sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:Ee,skinning:W.isSkinnedMesh===!0,morphTargets:Y.morphAttributes.position!==void 0,morphNormals:Y.morphAttributes.normal!==void 0,morphColors:Y.morphAttributes.color!==void 0,morphTargetsCount:ge,morphTextureStride:Be,numDirLights:R.directional.length,numPointLights:R.point.length,numSpotLights:R.spot.length,numSpotLightMaps:R.spotLightMap.length,numRectAreaLights:R.rectArea.length,numHemiLights:R.hemi.length,numDirLightShadows:R.directionalShadowMap.length,numPointLightShadows:R.pointShadowMap.length,numSpotLightShadows:R.spotShadowMap.length,numSpotLightShadowsWithMaps:R.numSpotLightShadowsWithMaps,numLightProbes:R.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:x.dithering,shadowMapEnabled:s.shadowMap.enabled&&C.length>0,shadowMapType:s.shadowMap.type,toneMapping:qe,decodeVideoTexture:He&&x.map.isVideoTexture===!0&&Je.getTransfer(x.map.colorSpace)===nt,decodeVideoTextureEmissive:ne&&x.emissiveMap.isVideoTexture===!0&&Je.getTransfer(x.emissiveMap.colorSpace)===nt,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===_t,flipSided:x.side===Dt,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:ze&&x.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ze&&x.extensions.multiDraw===!0||fe)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return dt.vertexUv1s=c.has(1),dt.vertexUv2s=c.has(2),dt.vertexUv3s=c.has(3),c.clear(),dt}function f(x){let R=[];if(x.shaderID?R.push(x.shaderID):(R.push(x.customVertexShaderID),R.push(x.customFragmentShaderID)),x.defines!==void 0)for(let C in x.defines)R.push(C),R.push(x.defines[C]);return x.isRawShaderMaterial===!1&&(S(R,x),y(R,x),R.push(s.outputColorSpace)),R.push(x.customProgramCacheKey),R.join()}function S(x,R){x.push(R.precision),x.push(R.outputColorSpace),x.push(R.envMapMode),x.push(R.envMapCubeUVHeight),x.push(R.mapUv),x.push(R.alphaMapUv),x.push(R.lightMapUv),x.push(R.aoMapUv),x.push(R.bumpMapUv),x.push(R.normalMapUv),x.push(R.displacementMapUv),x.push(R.emissiveMapUv),x.push(R.metalnessMapUv),x.push(R.roughnessMapUv),x.push(R.anisotropyMapUv),x.push(R.clearcoatMapUv),x.push(R.clearcoatNormalMapUv),x.push(R.clearcoatRoughnessMapUv),x.push(R.iridescenceMapUv),x.push(R.iridescenceThicknessMapUv),x.push(R.sheenColorMapUv),x.push(R.sheenRoughnessMapUv),x.push(R.specularMapUv),x.push(R.specularColorMapUv),x.push(R.specularIntensityMapUv),x.push(R.transmissionMapUv),x.push(R.thicknessMapUv),x.push(R.combine),x.push(R.fogExp2),x.push(R.sizeAttenuation),x.push(R.morphTargetsCount),x.push(R.morphAttributeCount),x.push(R.numDirLights),x.push(R.numPointLights),x.push(R.numSpotLights),x.push(R.numSpotLightMaps),x.push(R.numHemiLights),x.push(R.numRectAreaLights),x.push(R.numDirLightShadows),x.push(R.numPointLightShadows),x.push(R.numSpotLightShadows),x.push(R.numSpotLightShadowsWithMaps),x.push(R.numLightProbes),x.push(R.shadowMapType),x.push(R.toneMapping),x.push(R.numClippingPlanes),x.push(R.numClipIntersection),x.push(R.depthPacking)}function y(x,R){o.disableAll(),R.supportsVertexTextures&&o.enable(0),R.instancing&&o.enable(1),R.instancingColor&&o.enable(2),R.instancingMorph&&o.enable(3),R.matcap&&o.enable(4),R.envMap&&o.enable(5),R.normalMapObjectSpace&&o.enable(6),R.normalMapTangentSpace&&o.enable(7),R.clearcoat&&o.enable(8),R.iridescence&&o.enable(9),R.alphaTest&&o.enable(10),R.vertexColors&&o.enable(11),R.vertexAlphas&&o.enable(12),R.vertexUv1s&&o.enable(13),R.vertexUv2s&&o.enable(14),R.vertexUv3s&&o.enable(15),R.vertexTangents&&o.enable(16),R.anisotropy&&o.enable(17),R.alphaHash&&o.enable(18),R.batching&&o.enable(19),R.dispersion&&o.enable(20),R.batchingColor&&o.enable(21),R.gradientMap&&o.enable(22),x.push(o.mask),o.disableAll(),R.fog&&o.enable(0),R.useFog&&o.enable(1),R.flatShading&&o.enable(2),R.logarithmicDepthBuffer&&o.enable(3),R.reversedDepthBuffer&&o.enable(4),R.skinning&&o.enable(5),R.morphTargets&&o.enable(6),R.morphNormals&&o.enable(7),R.morphColors&&o.enable(8),R.premultipliedAlpha&&o.enable(9),R.shadowMapEnabled&&o.enable(10),R.doubleSided&&o.enable(11),R.flipSided&&o.enable(12),R.useDepthPacking&&o.enable(13),R.dithering&&o.enable(14),R.transmission&&o.enable(15),R.sheen&&o.enable(16),R.opaque&&o.enable(17),R.pointsUvs&&o.enable(18),R.decodeVideoTexture&&o.enable(19),R.decodeVideoTextureEmissive&&o.enable(20),R.alphaToCoverage&&o.enable(21),x.push(o.mask)}function E(x){let R=m[x.type],C;if(R){let O=Ai[R];C=yn.clone(O.uniforms)}else C=x.uniforms;return C}function w(x,R){let C;for(let O=0,W=u.length;O<W;O++){let J=u[O];if(J.cacheKey===R){C=J,++C.usedTimes;break}}return C===void 0&&(C=new vv(s,R,x,r),u.push(C)),C}function b(x){if(--x.usedTimes===0){let R=u.indexOf(x);u[R]=u[u.length-1],u.pop(),x.destroy()}}function T(x){l.remove(x)}function N(){l.dispose()}return{getParameters:p,getProgramCacheKey:f,getUniforms:E,acquireProgram:w,releaseProgram:b,releaseShaderCache:T,programs:u,dispose:N}}function Rv(){let s=new WeakMap;function e(a){return s.has(a)}function t(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function i(a){s.delete(a)}function n(a,o,l){s.get(a)[o]=l}function r(){s=new WeakMap}return{has:e,get:t,remove:i,update:n,dispose:r}}function xv(s,e){return s.groupOrder!==e.groupOrder?s.groupOrder-e.groupOrder:s.renderOrder!==e.renderOrder?s.renderOrder-e.renderOrder:s.material.id!==e.material.id?s.material.id-e.material.id:s.z!==e.z?s.z-e.z:s.id-e.id}function Zd(s,e){return s.groupOrder!==e.groupOrder?s.groupOrder-e.groupOrder:s.renderOrder!==e.renderOrder?s.renderOrder-e.renderOrder:s.z!==e.z?e.z-s.z:s.id-e.id}function qd(){let s=[],e=0,t=[],i=[],n=[];function r(){e=0,t.length=0,i.length=0,n.length=0}function a(h,d,A,m,g,p){let f=s[e];return f===void 0?(f={id:h.id,object:h,geometry:d,material:A,groupOrder:m,renderOrder:h.renderOrder,z:g,group:p},s[e]=f):(f.id=h.id,f.object=h,f.geometry=d,f.material=A,f.groupOrder=m,f.renderOrder=h.renderOrder,f.z=g,f.group=p),e++,f}function o(h,d,A,m,g,p){let f=a(h,d,A,m,g,p);A.transmission>0?i.push(f):A.transparent===!0?n.push(f):t.push(f)}function l(h,d,A,m,g,p){let f=a(h,d,A,m,g,p);A.transmission>0?i.unshift(f):A.transparent===!0?n.unshift(f):t.unshift(f)}function c(h,d){t.length>1&&t.sort(h||xv),i.length>1&&i.sort(d||Zd),n.length>1&&n.sort(d||Zd)}function u(){for(let h=e,d=s.length;h<d;h++){let A=s[h];if(A.id===null)break;A.id=null,A.object=null,A.geometry=null,A.material=null,A.group=null}}return{opaque:t,transmissive:i,transparent:n,init:r,push:o,unshift:l,finish:u,sort:c}}function _v(){let s=new WeakMap;function e(i,n){let r=s.get(i),a;return r===void 0?(a=new qd,s.set(i,[a])):n>=r.length?(a=new qd,r.push(a)):a=r[n],a}function t(){s=new WeakMap}return{get:e,dispose:t}}function Iv(){let s={};return{get:function(e){if(s[e.id]!==void 0)return s[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new z,color:new Se};break;case"SpotLight":t={position:new z,direction:new z,color:new Se,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new z,color:new Se,distance:0,decay:0};break;case"HemisphereLight":t={direction:new z,skyColor:new Se,groundColor:new Se};break;case"RectAreaLight":t={color:new Se,position:new z,halfWidth:new z,halfHeight:new z};break}return s[e.id]=t,t}}}function Sv(){let s={};return{get:function(e){if(s[e.id]!==void 0)return s[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new te};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new te};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new te,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[e.id]=t,t}}}var bv=0;function Tv(s,e){return(e.castShadow?2:0)-(s.castShadow?2:0)+(e.map?1:0)-(s.map?1:0)}function wv(s){let e=new Iv,t=Sv(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new z);let n=new z,r=new Ze,a=new Ze;function o(c){let u=0,h=0,d=0;for(let x=0;x<9;x++)i.probe[x].set(0,0,0);let A=0,m=0,g=0,p=0,f=0,S=0,y=0,E=0,w=0,b=0,T=0;c.sort(Tv);for(let x=0,R=c.length;x<R;x++){let C=c[x],O=C.color,W=C.intensity,J=C.distance,Y=C.shadow&&C.shadow.map?C.shadow.map.texture:null;if(C.isAmbientLight)u+=O.r*W,h+=O.g*W,d+=O.b*W;else if(C.isLightProbe){for(let j=0;j<9;j++)i.probe[j].addScaledVector(C.sh.coefficients[j],W);T++}else if(C.isDirectionalLight){let j=e.get(C);if(j.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let re=C.shadow,X=t.get(C);X.shadowIntensity=re.intensity,X.shadowBias=re.bias,X.shadowNormalBias=re.normalBias,X.shadowRadius=re.radius,X.shadowMapSize=re.mapSize,i.directionalShadow[A]=X,i.directionalShadowMap[A]=Y,i.directionalShadowMatrix[A]=C.shadow.matrix,S++}i.directional[A]=j,A++}else if(C.isSpotLight){let j=e.get(C);j.position.setFromMatrixPosition(C.matrixWorld),j.color.copy(O).multiplyScalar(W),j.distance=J,j.coneCos=Math.cos(C.angle),j.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),j.decay=C.decay,i.spot[g]=j;let re=C.shadow;if(C.map&&(i.spotLightMap[w]=C.map,w++,re.updateMatrices(C),C.castShadow&&b++),i.spotLightMatrix[g]=re.matrix,C.castShadow){let X=t.get(C);X.shadowIntensity=re.intensity,X.shadowBias=re.bias,X.shadowNormalBias=re.normalBias,X.shadowRadius=re.radius,X.shadowMapSize=re.mapSize,i.spotShadow[g]=X,i.spotShadowMap[g]=Y,E++}g++}else if(C.isRectAreaLight){let j=e.get(C);j.color.copy(O).multiplyScalar(W),j.halfWidth.set(C.width*.5,0,0),j.halfHeight.set(0,C.height*.5,0),i.rectArea[p]=j,p++}else if(C.isPointLight){let j=e.get(C);if(j.color.copy(C.color).multiplyScalar(C.intensity),j.distance=C.distance,j.decay=C.decay,C.castShadow){let re=C.shadow,X=t.get(C);X.shadowIntensity=re.intensity,X.shadowBias=re.bias,X.shadowNormalBias=re.normalBias,X.shadowRadius=re.radius,X.shadowMapSize=re.mapSize,X.shadowCameraNear=re.camera.near,X.shadowCameraFar=re.camera.far,i.pointShadow[m]=X,i.pointShadowMap[m]=Y,i.pointShadowMatrix[m]=C.shadow.matrix,y++}i.point[m]=j,m++}else if(C.isHemisphereLight){let j=e.get(C);j.skyColor.copy(C.color).multiplyScalar(W),j.groundColor.copy(C.groundColor).multiplyScalar(W),i.hemi[f]=j,f++}}p>0&&(s.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=me.LTC_FLOAT_1,i.rectAreaLTC2=me.LTC_FLOAT_2):(i.rectAreaLTC1=me.LTC_HALF_1,i.rectAreaLTC2=me.LTC_HALF_2)),i.ambient[0]=u,i.ambient[1]=h,i.ambient[2]=d;let N=i.hash;(N.directionalLength!==A||N.pointLength!==m||N.spotLength!==g||N.rectAreaLength!==p||N.hemiLength!==f||N.numDirectionalShadows!==S||N.numPointShadows!==y||N.numSpotShadows!==E||N.numSpotMaps!==w||N.numLightProbes!==T)&&(i.directional.length=A,i.spot.length=g,i.rectArea.length=p,i.point.length=m,i.hemi.length=f,i.directionalShadow.length=S,i.directionalShadowMap.length=S,i.pointShadow.length=y,i.pointShadowMap.length=y,i.spotShadow.length=E,i.spotShadowMap.length=E,i.directionalShadowMatrix.length=S,i.pointShadowMatrix.length=y,i.spotLightMatrix.length=E+w-b,i.spotLightMap.length=w,i.numSpotLightShadowsWithMaps=b,i.numLightProbes=T,N.directionalLength=A,N.pointLength=m,N.spotLength=g,N.rectAreaLength=p,N.hemiLength=f,N.numDirectionalShadows=S,N.numPointShadows=y,N.numSpotShadows=E,N.numSpotMaps=w,N.numLightProbes=T,i.version=bv++)}function l(c,u){let h=0,d=0,A=0,m=0,g=0,p=u.matrixWorldInverse;for(let f=0,S=c.length;f<S;f++){let y=c[f];if(y.isDirectionalLight){let E=i.directional[h];E.direction.setFromMatrixPosition(y.matrixWorld),n.setFromMatrixPosition(y.target.matrixWorld),E.direction.sub(n),E.direction.transformDirection(p),h++}else if(y.isSpotLight){let E=i.spot[A];E.position.setFromMatrixPosition(y.matrixWorld),E.position.applyMatrix4(p),E.direction.setFromMatrixPosition(y.matrixWorld),n.setFromMatrixPosition(y.target.matrixWorld),E.direction.sub(n),E.direction.transformDirection(p),A++}else if(y.isRectAreaLight){let E=i.rectArea[m];E.position.setFromMatrixPosition(y.matrixWorld),E.position.applyMatrix4(p),a.identity(),r.copy(y.matrixWorld),r.premultiply(p),a.extractRotation(r),E.halfWidth.set(y.width*.5,0,0),E.halfHeight.set(0,y.height*.5,0),E.halfWidth.applyMatrix4(a),E.halfHeight.applyMatrix4(a),m++}else if(y.isPointLight){let E=i.point[d];E.position.setFromMatrixPosition(y.matrixWorld),E.position.applyMatrix4(p),d++}else if(y.isHemisphereLight){let E=i.hemi[g];E.direction.setFromMatrixPosition(y.matrixWorld),E.direction.transformDirection(p),g++}}}return{setup:o,setupView:l,state:i}}function Hd(s){let e=new wv(s),t=[],i=[];function n(u){c.camera=u,t.length=0,i.length=0}function r(u){t.push(u)}function a(u){i.push(u)}function o(){e.setup(t)}function l(u){e.setupView(t,u)}let c={lightsArray:t,shadowsArray:i,camera:null,lights:e,transmissionRenderTarget:{}};return{init:n,state:c,setupLights:o,setupLightsView:l,pushLight:r,pushShadow:a}}function zv(s){let e=new WeakMap;function t(n,r=0){let a=e.get(n),o;return a===void 0?(o=new Hd(s),e.set(n,[o])):r>=a.length?(o=new Hd(s),a.push(o)):o=a[r],o}function i(){e=new WeakMap}return{get:t,dispose:i}}var Cv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Vv=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function Nv(s,e,t){let i=new Ts,n=new te,r=new te,a=new et,o=new Qa({depthPacking:nd}),l=new Wa,c={},u=t.maxTextureSize,h={[ni]:Dt,[Dt]:ni,[_t]:_t},d=new vt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new te},radius:{value:4}},vertexShader:Cv,fragmentShader:Vv}),A=d.clone();A.defines.HORIZONTAL_PASS=1;let m=new at;m.setAttribute("position",new Ye(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let g=new Oe(m,d),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Ac;let f=this.type;this.render=function(b,T,N){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||b.length===0)return;let x=s.getRenderTarget(),R=s.getActiveCubeFace(),C=s.getActiveMipmapLevel(),O=s.state;O.setBlending(ai),O.buffers.depth.getReversed()===!0?O.buffers.color.setClear(0,0,0,0):O.buffers.color.setClear(1,1,1,1),O.buffers.depth.setTest(!0),O.setScissorTest(!1);let W=f!==Bi&&this.type===Bi,J=f===Bi&&this.type!==Bi;for(let Y=0,j=b.length;Y<j;Y++){let re=b[Y],X=re.shadow;if(X===void 0){console.warn("THREE.WebGLShadowMap:",re,"has no shadow.");continue}if(X.autoUpdate===!1&&X.needsUpdate===!1)continue;n.copy(X.mapSize);let oe=X.getFrameExtents();if(n.multiply(oe),r.copy(X.mapSize),(n.x>u||n.y>u)&&(n.x>u&&(r.x=Math.floor(u/oe.x),n.x=r.x*oe.x,X.mapSize.x=r.x),n.y>u&&(r.y=Math.floor(u/oe.y),n.y=r.y*oe.y,X.mapSize.y=r.y)),X.map===null||W===!0||J===!0){let ge=this.type!==Bi?{minFilter:Pt,magFilter:Pt}:{};X.map!==null&&X.map.dispose(),X.map=new Vt(n.x,n.y,ge),X.map.texture.name=re.name+".shadowMap",X.camera.updateProjectionMatrix()}s.setRenderTarget(X.map),s.clear();let Ae=X.getViewportCount();for(let ge=0;ge<Ae;ge++){let Be=X.getViewport(ge);a.set(r.x*Be.x,r.y*Be.y,r.x*Be.z,r.y*Be.w),O.viewport(a),X.updateMatrices(re,ge),i=X.getFrustum(),E(T,N,X.camera,re,this.type)}X.isPointLightShadow!==!0&&this.type===Bi&&S(X,N),X.needsUpdate=!1}f=this.type,p.needsUpdate=!1,s.setRenderTarget(x,R,C)};function S(b,T){let N=e.update(g);d.defines.VSM_SAMPLES!==b.blurSamples&&(d.defines.VSM_SAMPLES=b.blurSamples,A.defines.VSM_SAMPLES=b.blurSamples,d.needsUpdate=!0,A.needsUpdate=!0),b.mapPass===null&&(b.mapPass=new Vt(n.x,n.y)),d.uniforms.shadow_pass.value=b.map.texture,d.uniforms.resolution.value=b.mapSize,d.uniforms.radius.value=b.radius,s.setRenderTarget(b.mapPass),s.clear(),s.renderBufferDirect(T,null,N,d,g,null),A.uniforms.shadow_pass.value=b.mapPass.texture,A.uniforms.resolution.value=b.mapSize,A.uniforms.radius.value=b.radius,s.setRenderTarget(b.map),s.clear(),s.renderBufferDirect(T,null,N,A,g,null)}function y(b,T,N,x){let R=null,C=N.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(C!==void 0)R=C;else if(R=N.isPointLight===!0?l:o,s.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0||T.alphaToCoverage===!0){let O=R.uuid,W=T.uuid,J=c[O];J===void 0&&(J={},c[O]=J);let Y=J[W];Y===void 0&&(Y=R.clone(),J[W]=Y,T.addEventListener("dispose",w)),R=Y}if(R.visible=T.visible,R.wireframe=T.wireframe,x===Bi?R.side=T.shadowSide!==null?T.shadowSide:T.side:R.side=T.shadowSide!==null?T.shadowSide:h[T.side],R.alphaMap=T.alphaMap,R.alphaTest=T.alphaToCoverage===!0?.5:T.alphaTest,R.map=T.map,R.clipShadows=T.clipShadows,R.clippingPlanes=T.clippingPlanes,R.clipIntersection=T.clipIntersection,R.displacementMap=T.displacementMap,R.displacementScale=T.displacementScale,R.displacementBias=T.displacementBias,R.wireframeLinewidth=T.wireframeLinewidth,R.linewidth=T.linewidth,N.isPointLight===!0&&R.isMeshDistanceMaterial===!0){let O=s.properties.get(R);O.light=N}return R}function E(b,T,N,x,R){if(b.visible===!1)return;if(b.layers.test(T.layers)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&R===Bi)&&(!b.frustumCulled||i.intersectsObject(b))){b.modelViewMatrix.multiplyMatrices(N.matrixWorldInverse,b.matrixWorld);let W=e.update(b),J=b.material;if(Array.isArray(J)){let Y=W.groups;for(let j=0,re=Y.length;j<re;j++){let X=Y[j],oe=J[X.materialIndex];if(oe&&oe.visible){let Ae=y(b,oe,x,R);b.onBeforeShadow(s,b,T,N,W,Ae,X),s.renderBufferDirect(N,null,W,Ae,b,X),b.onAfterShadow(s,b,T,N,W,Ae,X)}}}else if(J.visible){let Y=y(b,J,x,R);b.onBeforeShadow(s,b,T,N,W,Y,null),s.renderBufferDirect(N,null,W,Y,b,null),b.onAfterShadow(s,b,T,N,W,Y,null)}}let O=b.children;for(let W=0,J=O.length;W<J;W++)E(O[W],T,N,x,R)}function w(b){b.target.removeEventListener("dispose",w);for(let N in c){let x=c[N],R=b.target.uuid;R in x&&(x[R].dispose(),delete x[R])}}}var Pv={[io]:no,[so]:oo,[ro]:lo,[Vn]:ao,[no]:io,[oo]:so,[lo]:ro,[ao]:Vn};function Dv(s,e){function t(){let P=!1,de=new et,pe=null,be=new et(0,0,0,0);return{setMask:function(ce){pe!==ce&&!P&&(s.colorMask(ce,ce,ce,ce),pe=ce)},setLocked:function(ce){P=ce},setClear:function(ce,ie,ze,qe,dt){dt===!0&&(ce*=qe,ie*=qe,ze*=qe),de.set(ce,ie,ze,qe),be.equals(de)===!1&&(s.clearColor(ce,ie,ze,qe),be.copy(de))},reset:function(){P=!1,pe=null,be.set(-1,0,0,0)}}}function i(){let P=!1,de=!1,pe=null,be=null,ce=null;return{setReversed:function(ie){if(de!==ie){let ze=e.get("EXT_clip_control");ie?ze.clipControlEXT(ze.LOWER_LEFT_EXT,ze.ZERO_TO_ONE_EXT):ze.clipControlEXT(ze.LOWER_LEFT_EXT,ze.NEGATIVE_ONE_TO_ONE_EXT),de=ie;let qe=ce;ce=null,this.setClear(qe)}},getReversed:function(){return de},setTest:function(ie){ie?se(s.DEPTH_TEST):Ee(s.DEPTH_TEST)},setMask:function(ie){pe!==ie&&!P&&(s.depthMask(ie),pe=ie)},setFunc:function(ie){if(de&&(ie=Pv[ie]),be!==ie){switch(ie){case io:s.depthFunc(s.NEVER);break;case no:s.depthFunc(s.ALWAYS);break;case so:s.depthFunc(s.LESS);break;case Vn:s.depthFunc(s.LEQUAL);break;case ro:s.depthFunc(s.EQUAL);break;case ao:s.depthFunc(s.GEQUAL);break;case oo:s.depthFunc(s.GREATER);break;case lo:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}be=ie}},setLocked:function(ie){P=ie},setClear:function(ie){ce!==ie&&(de&&(ie=1-ie),s.clearDepth(ie),ce=ie)},reset:function(){P=!1,pe=null,be=null,ce=null,de=!1}}}function n(){let P=!1,de=null,pe=null,be=null,ce=null,ie=null,ze=null,qe=null,dt=null;return{setTest:function(st){P||(st?se(s.STENCIL_TEST):Ee(s.STENCIL_TEST))},setMask:function(st){de!==st&&!P&&(s.stencilMask(st),de=st)},setFunc:function(st,Oi,Ti){(pe!==st||be!==Oi||ce!==Ti)&&(s.stencilFunc(st,Oi,Ti),pe=st,be=Oi,ce=Ti)},setOp:function(st,Oi,Ti){(ie!==st||ze!==Oi||qe!==Ti)&&(s.stencilOp(st,Oi,Ti),ie=st,ze=Oi,qe=Ti)},setLocked:function(st){P=st},setClear:function(st){dt!==st&&(s.clearStencil(st),dt=st)},reset:function(){P=!1,de=null,pe=null,be=null,ce=null,ie=null,ze=null,qe=null,dt=null}}}let r=new t,a=new i,o=new n,l=new WeakMap,c=new WeakMap,u={},h={},d=new WeakMap,A=[],m=null,g=!1,p=null,f=null,S=null,y=null,E=null,w=null,b=null,T=new Se(0,0,0),N=0,x=!1,R=null,C=null,O=null,W=null,J=null,Y=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS),j=!1,re=0,X=s.getParameter(s.VERSION);X.indexOf("WebGL")!==-1?(re=parseFloat(/^WebGL (\d)/.exec(X)[1]),j=re>=1):X.indexOf("OpenGL ES")!==-1&&(re=parseFloat(/^OpenGL ES (\d)/.exec(X)[1]),j=re>=2);let oe=null,Ae={},ge=s.getParameter(s.SCISSOR_BOX),Be=s.getParameter(s.VIEWPORT),Ue=new et().fromArray(ge),je=new et().fromArray(Be);function Xe(P,de,pe,be){let ce=new Uint8Array(4),ie=s.createTexture();s.bindTexture(P,ie),s.texParameteri(P,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(P,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let ze=0;ze<pe;ze++)P===s.TEXTURE_3D||P===s.TEXTURE_2D_ARRAY?s.texImage3D(de,0,s.RGBA,1,1,be,0,s.RGBA,s.UNSIGNED_BYTE,ce):s.texImage2D(de+ze,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,ce);return ie}let K={};K[s.TEXTURE_2D]=Xe(s.TEXTURE_2D,s.TEXTURE_2D,1),K[s.TEXTURE_CUBE_MAP]=Xe(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),K[s.TEXTURE_2D_ARRAY]=Xe(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),K[s.TEXTURE_3D]=Xe(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),se(s.DEPTH_TEST),a.setFunc(Vn),L(!1),Z(dc),se(s.CULL_FACE),V(ai);function se(P){u[P]!==!0&&(s.enable(P),u[P]=!0)}function Ee(P){u[P]!==!1&&(s.disable(P),u[P]=!1)}function Ce(P,de){return h[P]!==de?(s.bindFramebuffer(P,de),h[P]=de,P===s.DRAW_FRAMEBUFFER&&(h[s.FRAMEBUFFER]=de),P===s.FRAMEBUFFER&&(h[s.DRAW_FRAMEBUFFER]=de),!0):!1}function fe(P,de){let pe=A,be=!1;if(P){pe=d.get(de),pe===void 0&&(pe=[],d.set(de,pe));let ce=P.textures;if(pe.length!==ce.length||pe[0]!==s.COLOR_ATTACHMENT0){for(let ie=0,ze=ce.length;ie<ze;ie++)pe[ie]=s.COLOR_ATTACHMENT0+ie;pe.length=ce.length,be=!0}}else pe[0]!==s.BACK&&(pe[0]=s.BACK,be=!0);be&&s.drawBuffers(pe)}function He(P){return m!==P?(s.useProgram(P),m=P,!0):!1}let ot={[An]:s.FUNC_ADD,[Dh]:s.FUNC_SUBTRACT,[Uh]:s.FUNC_REVERSE_SUBTRACT};ot[Lh]=s.MIN,ot[Bh]=s.MAX;let M={[Fh]:s.ZERO,[Oh]:s.ONE,[Zh]:s.SRC_COLOR,[Ca]:s.SRC_ALPHA,[Wh]:s.SRC_ALPHA_SATURATE,[Gh]:s.DST_COLOR,[Hh]:s.DST_ALPHA,[qh]:s.ONE_MINUS_SRC_COLOR,[Va]:s.ONE_MINUS_SRC_ALPHA,[Qh]:s.ONE_MINUS_DST_COLOR,[kh]:s.ONE_MINUS_DST_ALPHA,[Xh]:s.CONSTANT_COLOR,[jh]:s.ONE_MINUS_CONSTANT_COLOR,[Jh]:s.CONSTANT_ALPHA,[Yh]:s.ONE_MINUS_CONSTANT_ALPHA};function V(P,de,pe,be,ce,ie,ze,qe,dt,st){if(P===ai){g===!0&&(Ee(s.BLEND),g=!1);return}if(g===!1&&(se(s.BLEND),g=!0),P!==Ph){if(P!==p||st!==x){if((f!==An||E!==An)&&(s.blendEquation(s.FUNC_ADD),f=An,E=An),st)switch(P){case Cn:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case kr:s.blendFunc(s.ONE,s.ONE);break;case fc:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case pc:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",P);break}else switch(P){case Cn:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case kr:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case fc:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case pc:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",P);break}S=null,y=null,w=null,b=null,T.set(0,0,0),N=0,p=P,x=st}return}ce=ce||de,ie=ie||pe,ze=ze||be,(de!==f||ce!==E)&&(s.blendEquationSeparate(ot[de],ot[ce]),f=de,E=ce),(pe!==S||be!==y||ie!==w||ze!==b)&&(s.blendFuncSeparate(M[pe],M[be],M[ie],M[ze]),S=pe,y=be,w=ie,b=ze),(qe.equals(T)===!1||dt!==N)&&(s.blendColor(qe.r,qe.g,qe.b,dt),T.copy(qe),N=dt),p=P,x=!1}function D(P,de){P.side===_t?Ee(s.CULL_FACE):se(s.CULL_FACE);let pe=P.side===Dt;de&&(pe=!pe),L(pe),P.blending===Cn&&P.transparent===!1?V(ai):V(P.blending,P.blendEquation,P.blendSrc,P.blendDst,P.blendEquationAlpha,P.blendSrcAlpha,P.blendDstAlpha,P.blendColor,P.blendAlpha,P.premultipliedAlpha),a.setFunc(P.depthFunc),a.setTest(P.depthTest),a.setMask(P.depthWrite),r.setMask(P.colorWrite);let be=P.stencilWrite;o.setTest(be),be&&(o.setMask(P.stencilWriteMask),o.setFunc(P.stencilFunc,P.stencilRef,P.stencilFuncMask),o.setOp(P.stencilFail,P.stencilZFail,P.stencilZPass)),ne(P.polygonOffset,P.polygonOffsetFactor,P.polygonOffsetUnits),P.alphaToCoverage===!0?se(s.SAMPLE_ALPHA_TO_COVERAGE):Ee(s.SAMPLE_ALPHA_TO_COVERAGE)}function L(P){R!==P&&(P?s.frontFace(s.CW):s.frontFace(s.CCW),R=P)}function Z(P){P!==Vh?(se(s.CULL_FACE),P!==C&&(P===dc?s.cullFace(s.BACK):P===Nh?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):Ee(s.CULL_FACE),C=P}function ee(P){P!==O&&(j&&s.lineWidth(P),O=P)}function ne(P,de,pe){P?(se(s.POLYGON_OFFSET_FILL),(W!==de||J!==pe)&&(s.polygonOffset(de,pe),W=de,J=pe)):Ee(s.POLYGON_OFFSET_FILL)}function q(P){P?se(s.SCISSOR_TEST):Ee(s.SCISSOR_TEST)}function Me(P){P===void 0&&(P=s.TEXTURE0+Y-1),oe!==P&&(s.activeTexture(P),oe=P)}function xe(P,de,pe){pe===void 0&&(oe===null?pe=s.TEXTURE0+Y-1:pe=oe);let be=Ae[pe];be===void 0&&(be={type:void 0,texture:void 0},Ae[pe]=be),(be.type!==P||be.texture!==de)&&(oe!==pe&&(s.activeTexture(pe),oe=pe),s.bindTexture(P,de||K[P]),be.type=P,be.texture=de)}function I(){let P=Ae[oe];P!==void 0&&P.type!==void 0&&(s.bindTexture(P.type,null),P.type=void 0,P.texture=void 0)}function v(){try{s.compressedTexImage2D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function U(){try{s.compressedTexImage3D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function H(){try{s.texSubImage2D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function $(){try{s.texSubImage3D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function k(){try{s.compressedTexSubImage2D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function ae(){try{s.compressedTexSubImage3D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function ue(){try{s.texStorage2D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function _e(){try{s.texStorage3D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function we(){try{s.texImage2D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function le(){try{s.texImage3D(...arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function Re(P){Ue.equals(P)===!1&&(s.scissor(P.x,P.y,P.z,P.w),Ue.copy(P))}function Le(P){je.equals(P)===!1&&(s.viewport(P.x,P.y,P.z,P.w),je.copy(P))}function Ve(P,de){let pe=c.get(de);pe===void 0&&(pe=new WeakMap,c.set(de,pe));let be=pe.get(P);be===void 0&&(be=s.getUniformBlockIndex(de,P.name),pe.set(P,be))}function ve(P,de){let be=c.get(de).get(P);l.get(de)!==be&&(s.uniformBlockBinding(de,be,P.__bindingPointIndex),l.set(de,be))}function Ge(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),u={},oe=null,Ae={},h={},d=new WeakMap,A=[],m=null,g=!1,p=null,f=null,S=null,y=null,E=null,w=null,b=null,T=new Se(0,0,0),N=0,x=!1,R=null,C=null,O=null,W=null,J=null,Ue.set(0,0,s.canvas.width,s.canvas.height),je.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:se,disable:Ee,bindFramebuffer:Ce,drawBuffers:fe,useProgram:He,setBlending:V,setMaterial:D,setFlipSided:L,setCullFace:Z,setLineWidth:ee,setPolygonOffset:ne,setScissorTest:q,activeTexture:Me,bindTexture:xe,unbindTexture:I,compressedTexImage2D:v,compressedTexImage3D:U,texImage2D:we,texImage3D:le,updateUBOMapping:Ve,uniformBlockBinding:ve,texStorage2D:ue,texStorage3D:_e,texSubImage2D:H,texSubImage3D:$,compressedTexSubImage2D:k,compressedTexSubImage3D:ae,scissor:Re,viewport:Le,reset:Ge}}function Uv(s,e,t,i,n,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new te,u=new WeakMap,h,d=new WeakMap,A=!1;try{A=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(I,v){return A?new OffscreenCanvas(I,v):ys("canvas")}function g(I,v,U){let H=1,$=xe(I);if(($.width>U||$.height>U)&&(H=U/Math.max($.width,$.height)),H<1)if(typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&I instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&I instanceof ImageBitmap||typeof VideoFrame<"u"&&I instanceof VideoFrame){let k=Math.floor(H*$.width),ae=Math.floor(H*$.height);h===void 0&&(h=m(k,ae));let ue=v?m(k,ae):h;return ue.width=k,ue.height=ae,ue.getContext("2d").drawImage(I,0,0,k,ae),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+$.width+"x"+$.height+") to ("+k+"x"+ae+")."),ue}else return"data"in I&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+$.width+"x"+$.height+")."),I;return I}function p(I){return I.generateMipmaps}function f(I){s.generateMipmap(I)}function S(I){return I.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:I.isWebGL3DRenderTarget?s.TEXTURE_3D:I.isWebGLArrayRenderTarget||I.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function y(I,v,U,H,$=!1){if(I!==null){if(s[I]!==void 0)return s[I];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+I+"'")}let k=v;if(v===s.RED&&(U===s.FLOAT&&(k=s.R32F),U===s.HALF_FLOAT&&(k=s.R16F),U===s.UNSIGNED_BYTE&&(k=s.R8)),v===s.RED_INTEGER&&(U===s.UNSIGNED_BYTE&&(k=s.R8UI),U===s.UNSIGNED_SHORT&&(k=s.R16UI),U===s.UNSIGNED_INT&&(k=s.R32UI),U===s.BYTE&&(k=s.R8I),U===s.SHORT&&(k=s.R16I),U===s.INT&&(k=s.R32I)),v===s.RG&&(U===s.FLOAT&&(k=s.RG32F),U===s.HALF_FLOAT&&(k=s.RG16F),U===s.UNSIGNED_BYTE&&(k=s.RG8)),v===s.RG_INTEGER&&(U===s.UNSIGNED_BYTE&&(k=s.RG8UI),U===s.UNSIGNED_SHORT&&(k=s.RG16UI),U===s.UNSIGNED_INT&&(k=s.RG32UI),U===s.BYTE&&(k=s.RG8I),U===s.SHORT&&(k=s.RG16I),U===s.INT&&(k=s.RG32I)),v===s.RGB_INTEGER&&(U===s.UNSIGNED_BYTE&&(k=s.RGB8UI),U===s.UNSIGNED_SHORT&&(k=s.RGB16UI),U===s.UNSIGNED_INT&&(k=s.RGB32UI),U===s.BYTE&&(k=s.RGB8I),U===s.SHORT&&(k=s.RGB16I),U===s.INT&&(k=s.RGB32I)),v===s.RGBA_INTEGER&&(U===s.UNSIGNED_BYTE&&(k=s.RGBA8UI),U===s.UNSIGNED_SHORT&&(k=s.RGBA16UI),U===s.UNSIGNED_INT&&(k=s.RGBA32UI),U===s.BYTE&&(k=s.RGBA8I),U===s.SHORT&&(k=s.RGBA16I),U===s.INT&&(k=s.RGBA32I)),v===s.RGB&&(U===s.UNSIGNED_INT_5_9_9_9_REV&&(k=s.RGB9_E5),U===s.UNSIGNED_INT_10F_11F_11F_REV&&(k=s.R11F_G11F_B10F)),v===s.RGBA){let ae=$?cr:Je.getTransfer(H);U===s.FLOAT&&(k=s.RGBA32F),U===s.HALF_FLOAT&&(k=s.RGBA16F),U===s.UNSIGNED_BYTE&&(k=ae===nt?s.SRGB8_ALPHA8:s.RGBA8),U===s.UNSIGNED_SHORT_4_4_4_4&&(k=s.RGBA4),U===s.UNSIGNED_SHORT_5_5_5_1&&(k=s.RGB5_A1)}return(k===s.R16F||k===s.R32F||k===s.RG16F||k===s.RG32F||k===s.RGBA16F||k===s.RGBA32F)&&e.get("EXT_color_buffer_float"),k}function E(I,v){let U;return I?v===null||v===Mn||v===Ls?U=s.DEPTH24_STENCIL8:v===di?U=s.DEPTH32F_STENCIL8:v===Us&&(U=s.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):v===null||v===Mn||v===Ls?U=s.DEPTH_COMPONENT24:v===di?U=s.DEPTH_COMPONENT32F:v===Us&&(U=s.DEPTH_COMPONENT16),U}function w(I,v){return p(I)===!0||I.isFramebufferTexture&&I.minFilter!==Pt&&I.minFilter!==xt?Math.log2(Math.max(v.width,v.height))+1:I.mipmaps!==void 0&&I.mipmaps.length>0?I.mipmaps.length:I.isCompressedTexture&&Array.isArray(I.image)?v.mipmaps.length:1}function b(I){let v=I.target;v.removeEventListener("dispose",b),N(v),v.isVideoTexture&&u.delete(v)}function T(I){let v=I.target;v.removeEventListener("dispose",T),R(v)}function N(I){let v=i.get(I);if(v.__webglInit===void 0)return;let U=I.source,H=d.get(U);if(H){let $=H[v.__cacheKey];$.usedTimes--,$.usedTimes===0&&x(I),Object.keys(H).length===0&&d.delete(U)}i.remove(I)}function x(I){let v=i.get(I);s.deleteTexture(v.__webglTexture);let U=I.source,H=d.get(U);delete H[v.__cacheKey],a.memory.textures--}function R(I){let v=i.get(I);if(I.depthTexture&&(I.depthTexture.dispose(),i.remove(I.depthTexture)),I.isWebGLCubeRenderTarget)for(let H=0;H<6;H++){if(Array.isArray(v.__webglFramebuffer[H]))for(let $=0;$<v.__webglFramebuffer[H].length;$++)s.deleteFramebuffer(v.__webglFramebuffer[H][$]);else s.deleteFramebuffer(v.__webglFramebuffer[H]);v.__webglDepthbuffer&&s.deleteRenderbuffer(v.__webglDepthbuffer[H])}else{if(Array.isArray(v.__webglFramebuffer))for(let H=0;H<v.__webglFramebuffer.length;H++)s.deleteFramebuffer(v.__webglFramebuffer[H]);else s.deleteFramebuffer(v.__webglFramebuffer);if(v.__webglDepthbuffer&&s.deleteRenderbuffer(v.__webglDepthbuffer),v.__webglMultisampledFramebuffer&&s.deleteFramebuffer(v.__webglMultisampledFramebuffer),v.__webglColorRenderbuffer)for(let H=0;H<v.__webglColorRenderbuffer.length;H++)v.__webglColorRenderbuffer[H]&&s.deleteRenderbuffer(v.__webglColorRenderbuffer[H]);v.__webglDepthRenderbuffer&&s.deleteRenderbuffer(v.__webglDepthRenderbuffer)}let U=I.textures;for(let H=0,$=U.length;H<$;H++){let k=i.get(U[H]);k.__webglTexture&&(s.deleteTexture(k.__webglTexture),a.memory.textures--),i.remove(U[H])}i.remove(I)}let C=0;function O(){C=0}function W(){let I=C;return I>=n.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+I+" texture units while this GPU supports only "+n.maxTextures),C+=1,I}function J(I){let v=[];return v.push(I.wrapS),v.push(I.wrapT),v.push(I.wrapR||0),v.push(I.magFilter),v.push(I.minFilter),v.push(I.anisotropy),v.push(I.internalFormat),v.push(I.format),v.push(I.type),v.push(I.generateMipmaps),v.push(I.premultiplyAlpha),v.push(I.flipY),v.push(I.unpackAlignment),v.push(I.colorSpace),v.join()}function Y(I,v){let U=i.get(I);if(I.isVideoTexture&&q(I),I.isRenderTargetTexture===!1&&I.isExternalTexture!==!0&&I.version>0&&U.__version!==I.version){let H=I.image;if(H===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(H.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{K(U,I,v);return}}else I.isExternalTexture&&(U.__webglTexture=I.sourceTexture?I.sourceTexture:null);t.bindTexture(s.TEXTURE_2D,U.__webglTexture,s.TEXTURE0+v)}function j(I,v){let U=i.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&U.__version!==I.version){K(U,I,v);return}t.bindTexture(s.TEXTURE_2D_ARRAY,U.__webglTexture,s.TEXTURE0+v)}function re(I,v){let U=i.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&U.__version!==I.version){K(U,I,v);return}t.bindTexture(s.TEXTURE_3D,U.__webglTexture,s.TEXTURE0+v)}function X(I,v){let U=i.get(I);if(I.version>0&&U.__version!==I.version){se(U,I,v);return}t.bindTexture(s.TEXTURE_CUBE_MAP,U.__webglTexture,s.TEXTURE0+v)}let oe={[Vi]:s.REPEAT,[wi]:s.CLAMP_TO_EDGE,[vs]:s.MIRRORED_REPEAT},Ae={[Pt]:s.NEAREST,[Eo]:s.NEAREST_MIPMAP_NEAREST,[Xn]:s.NEAREST_MIPMAP_LINEAR,[xt]:s.LINEAR,[Ds]:s.LINEAR_MIPMAP_NEAREST,[Qt]:s.LINEAR_MIPMAP_LINEAR},ge={[rd]:s.NEVER,[hd]:s.ALWAYS,[ad]:s.LESS,[bc]:s.LEQUAL,[od]:s.EQUAL,[ud]:s.GEQUAL,[ld]:s.GREATER,[cd]:s.NOTEQUAL};function Be(I,v){if(v.type===di&&e.has("OES_texture_float_linear")===!1&&(v.magFilter===xt||v.magFilter===Ds||v.magFilter===Xn||v.magFilter===Qt||v.minFilter===xt||v.minFilter===Ds||v.minFilter===Xn||v.minFilter===Qt)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(I,s.TEXTURE_WRAP_S,oe[v.wrapS]),s.texParameteri(I,s.TEXTURE_WRAP_T,oe[v.wrapT]),(I===s.TEXTURE_3D||I===s.TEXTURE_2D_ARRAY)&&s.texParameteri(I,s.TEXTURE_WRAP_R,oe[v.wrapR]),s.texParameteri(I,s.TEXTURE_MAG_FILTER,Ae[v.magFilter]),s.texParameteri(I,s.TEXTURE_MIN_FILTER,Ae[v.minFilter]),v.compareFunction&&(s.texParameteri(I,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(I,s.TEXTURE_COMPARE_FUNC,ge[v.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(v.magFilter===Pt||v.minFilter!==Xn&&v.minFilter!==Qt||v.type===di&&e.has("OES_texture_float_linear")===!1)return;if(v.anisotropy>1||i.get(v).__currentAnisotropy){let U=e.get("EXT_texture_filter_anisotropic");s.texParameterf(I,U.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(v.anisotropy,n.getMaxAnisotropy())),i.get(v).__currentAnisotropy=v.anisotropy}}}function Ue(I,v){let U=!1;I.__webglInit===void 0&&(I.__webglInit=!0,v.addEventListener("dispose",b));let H=v.source,$=d.get(H);$===void 0&&($={},d.set(H,$));let k=J(v);if(k!==I.__cacheKey){$[k]===void 0&&($[k]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,U=!0),$[k].usedTimes++;let ae=$[I.__cacheKey];ae!==void 0&&($[I.__cacheKey].usedTimes--,ae.usedTimes===0&&x(v)),I.__cacheKey=k,I.__webglTexture=$[k].texture}return U}function je(I,v,U){return Math.floor(Math.floor(I/U)/v)}function Xe(I,v,U,H){let k=I.updateRanges;if(k.length===0)t.texSubImage2D(s.TEXTURE_2D,0,0,0,v.width,v.height,U,H,v.data);else{k.sort((le,Re)=>le.start-Re.start);let ae=0;for(let le=1;le<k.length;le++){let Re=k[ae],Le=k[le],Ve=Re.start+Re.count,ve=je(Le.start,v.width,4),Ge=je(Re.start,v.width,4);Le.start<=Ve+1&&ve===Ge&&je(Le.start+Le.count-1,v.width,4)===ve?Re.count=Math.max(Re.count,Le.start+Le.count-Re.start):(++ae,k[ae]=Le)}k.length=ae+1;let ue=s.getParameter(s.UNPACK_ROW_LENGTH),_e=s.getParameter(s.UNPACK_SKIP_PIXELS),we=s.getParameter(s.UNPACK_SKIP_ROWS);s.pixelStorei(s.UNPACK_ROW_LENGTH,v.width);for(let le=0,Re=k.length;le<Re;le++){let Le=k[le],Ve=Math.floor(Le.start/4),ve=Math.ceil(Le.count/4),Ge=Ve%v.width,P=Math.floor(Ve/v.width),de=ve,pe=1;s.pixelStorei(s.UNPACK_SKIP_PIXELS,Ge),s.pixelStorei(s.UNPACK_SKIP_ROWS,P),t.texSubImage2D(s.TEXTURE_2D,0,Ge,P,de,pe,U,H,v.data)}I.clearUpdateRanges(),s.pixelStorei(s.UNPACK_ROW_LENGTH,ue),s.pixelStorei(s.UNPACK_SKIP_PIXELS,_e),s.pixelStorei(s.UNPACK_SKIP_ROWS,we)}}function K(I,v,U){let H=s.TEXTURE_2D;(v.isDataArrayTexture||v.isCompressedArrayTexture)&&(H=s.TEXTURE_2D_ARRAY),v.isData3DTexture&&(H=s.TEXTURE_3D);let $=Ue(I,v),k=v.source;t.bindTexture(H,I.__webglTexture,s.TEXTURE0+U);let ae=i.get(k);if(k.version!==ae.__version||$===!0){t.activeTexture(s.TEXTURE0+U);let ue=Je.getPrimaries(Je.workingColorSpace),_e=v.colorSpace===sn?null:Je.getPrimaries(v.colorSpace),we=v.colorSpace===sn||ue===_e?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,v.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,v.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,we);let le=g(v.image,!1,n.maxTextureSize);le=Me(v,le);let Re=r.convert(v.format,v.colorSpace),Le=r.convert(v.type),Ve=y(v.internalFormat,Re,Le,v.colorSpace,v.isVideoTexture);Be(H,v);let ve,Ge=v.mipmaps,P=v.isVideoTexture!==!0,de=ae.__version===void 0||$===!0,pe=k.dataReady,be=w(v,le);if(v.isDepthTexture)Ve=E(v.format===Bs,v.type),de&&(P?t.texStorage2D(s.TEXTURE_2D,1,Ve,le.width,le.height):t.texImage2D(s.TEXTURE_2D,0,Ve,le.width,le.height,0,Re,Le,null));else if(v.isDataTexture)if(Ge.length>0){P&&de&&t.texStorage2D(s.TEXTURE_2D,be,Ve,Ge[0].width,Ge[0].height);for(let ce=0,ie=Ge.length;ce<ie;ce++)ve=Ge[ce],P?pe&&t.texSubImage2D(s.TEXTURE_2D,ce,0,0,ve.width,ve.height,Re,Le,ve.data):t.texImage2D(s.TEXTURE_2D,ce,Ve,ve.width,ve.height,0,Re,Le,ve.data);v.generateMipmaps=!1}else P?(de&&t.texStorage2D(s.TEXTURE_2D,be,Ve,le.width,le.height),pe&&Xe(v,le,Re,Le)):t.texImage2D(s.TEXTURE_2D,0,Ve,le.width,le.height,0,Re,Le,le.data);else if(v.isCompressedTexture)if(v.isCompressedArrayTexture){P&&de&&t.texStorage3D(s.TEXTURE_2D_ARRAY,be,Ve,Ge[0].width,Ge[0].height,le.depth);for(let ce=0,ie=Ge.length;ce<ie;ce++)if(ve=Ge[ce],v.format!==Wt)if(Re!==null)if(P){if(pe)if(v.layerUpdates.size>0){let ze=Dc(ve.width,ve.height,v.format,v.type);for(let qe of v.layerUpdates){let dt=ve.data.subarray(qe*ze/ve.data.BYTES_PER_ELEMENT,(qe+1)*ze/ve.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,ce,0,0,qe,ve.width,ve.height,1,Re,dt)}v.clearLayerUpdates()}else t.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,ce,0,0,0,ve.width,ve.height,le.depth,Re,ve.data)}else t.compressedTexImage3D(s.TEXTURE_2D_ARRAY,ce,Ve,ve.width,ve.height,le.depth,0,ve.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else P?pe&&t.texSubImage3D(s.TEXTURE_2D_ARRAY,ce,0,0,0,ve.width,ve.height,le.depth,Re,Le,ve.data):t.texImage3D(s.TEXTURE_2D_ARRAY,ce,Ve,ve.width,ve.height,le.depth,0,Re,Le,ve.data)}else{P&&de&&t.texStorage2D(s.TEXTURE_2D,be,Ve,Ge[0].width,Ge[0].height);for(let ce=0,ie=Ge.length;ce<ie;ce++)ve=Ge[ce],v.format!==Wt?Re!==null?P?pe&&t.compressedTexSubImage2D(s.TEXTURE_2D,ce,0,0,ve.width,ve.height,Re,ve.data):t.compressedTexImage2D(s.TEXTURE_2D,ce,Ve,ve.width,ve.height,0,ve.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):P?pe&&t.texSubImage2D(s.TEXTURE_2D,ce,0,0,ve.width,ve.height,Re,Le,ve.data):t.texImage2D(s.TEXTURE_2D,ce,Ve,ve.width,ve.height,0,Re,Le,ve.data)}else if(v.isDataArrayTexture)if(P){if(de&&t.texStorage3D(s.TEXTURE_2D_ARRAY,be,Ve,le.width,le.height,le.depth),pe)if(v.layerUpdates.size>0){let ce=Dc(le.width,le.height,v.format,v.type);for(let ie of v.layerUpdates){let ze=le.data.subarray(ie*ce/le.data.BYTES_PER_ELEMENT,(ie+1)*ce/le.data.BYTES_PER_ELEMENT);t.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,ie,le.width,le.height,1,Re,Le,ze)}v.clearLayerUpdates()}else t.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,le.width,le.height,le.depth,Re,Le,le.data)}else t.texImage3D(s.TEXTURE_2D_ARRAY,0,Ve,le.width,le.height,le.depth,0,Re,Le,le.data);else if(v.isData3DTexture)P?(de&&t.texStorage3D(s.TEXTURE_3D,be,Ve,le.width,le.height,le.depth),pe&&t.texSubImage3D(s.TEXTURE_3D,0,0,0,0,le.width,le.height,le.depth,Re,Le,le.data)):t.texImage3D(s.TEXTURE_3D,0,Ve,le.width,le.height,le.depth,0,Re,Le,le.data);else if(v.isFramebufferTexture){if(de)if(P)t.texStorage2D(s.TEXTURE_2D,be,Ve,le.width,le.height);else{let ce=le.width,ie=le.height;for(let ze=0;ze<be;ze++)t.texImage2D(s.TEXTURE_2D,ze,Ve,ce,ie,0,Re,Le,null),ce>>=1,ie>>=1}}else if(Ge.length>0){if(P&&de){let ce=xe(Ge[0]);t.texStorage2D(s.TEXTURE_2D,be,Ve,ce.width,ce.height)}for(let ce=0,ie=Ge.length;ce<ie;ce++)ve=Ge[ce],P?pe&&t.texSubImage2D(s.TEXTURE_2D,ce,0,0,Re,Le,ve):t.texImage2D(s.TEXTURE_2D,ce,Ve,Re,Le,ve);v.generateMipmaps=!1}else if(P){if(de){let ce=xe(le);t.texStorage2D(s.TEXTURE_2D,be,Ve,ce.width,ce.height)}pe&&t.texSubImage2D(s.TEXTURE_2D,0,0,0,Re,Le,le)}else t.texImage2D(s.TEXTURE_2D,0,Ve,Re,Le,le);p(v)&&f(H),ae.__version=k.version,v.onUpdate&&v.onUpdate(v)}I.__version=v.version}function se(I,v,U){if(v.image.length!==6)return;let H=Ue(I,v),$=v.source;t.bindTexture(s.TEXTURE_CUBE_MAP,I.__webglTexture,s.TEXTURE0+U);let k=i.get($);if($.version!==k.__version||H===!0){t.activeTexture(s.TEXTURE0+U);let ae=Je.getPrimaries(Je.workingColorSpace),ue=v.colorSpace===sn?null:Je.getPrimaries(v.colorSpace),_e=v.colorSpace===sn||ae===ue?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,v.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,v.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,_e);let we=v.isCompressedTexture||v.image[0].isCompressedTexture,le=v.image[0]&&v.image[0].isDataTexture,Re=[];for(let ie=0;ie<6;ie++)!we&&!le?Re[ie]=g(v.image[ie],!0,n.maxCubemapSize):Re[ie]=le?v.image[ie].image:v.image[ie],Re[ie]=Me(v,Re[ie]);let Le=Re[0],Ve=r.convert(v.format,v.colorSpace),ve=r.convert(v.type),Ge=y(v.internalFormat,Ve,ve,v.colorSpace),P=v.isVideoTexture!==!0,de=k.__version===void 0||H===!0,pe=$.dataReady,be=w(v,Le);Be(s.TEXTURE_CUBE_MAP,v);let ce;if(we){P&&de&&t.texStorage2D(s.TEXTURE_CUBE_MAP,be,Ge,Le.width,Le.height);for(let ie=0;ie<6;ie++){ce=Re[ie].mipmaps;for(let ze=0;ze<ce.length;ze++){let qe=ce[ze];v.format!==Wt?Ve!==null?P?pe&&t.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ie,ze,0,0,qe.width,qe.height,Ve,qe.data):t.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ie,ze,Ge,qe.width,qe.height,0,qe.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):P?pe&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ie,ze,0,0,qe.width,qe.height,Ve,ve,qe.data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ie,ze,Ge,qe.width,qe.height,0,Ve,ve,qe.data)}}}else{if(ce=v.mipmaps,P&&de){ce.length>0&&be++;let ie=xe(Re[0]);t.texStorage2D(s.TEXTURE_CUBE_MAP,be,Ge,ie.width,ie.height)}for(let ie=0;ie<6;ie++)if(le){P?pe&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ie,0,0,0,Re[ie].width,Re[ie].height,Ve,ve,Re[ie].data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ie,0,Ge,Re[ie].width,Re[ie].height,0,Ve,ve,Re[ie].data);for(let ze=0;ze<ce.length;ze++){let dt=ce[ze].image[ie].image;P?pe&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ie,ze+1,0,0,dt.width,dt.height,Ve,ve,dt.data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ie,ze+1,Ge,dt.width,dt.height,0,Ve,ve,dt.data)}}else{P?pe&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ie,0,0,0,Ve,ve,Re[ie]):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ie,0,Ge,Ve,ve,Re[ie]);for(let ze=0;ze<ce.length;ze++){let qe=ce[ze];P?pe&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ie,ze+1,0,0,Ve,ve,qe.image[ie]):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ie,ze+1,Ge,Ve,ve,qe.image[ie])}}}p(v)&&f(s.TEXTURE_CUBE_MAP),k.__version=$.version,v.onUpdate&&v.onUpdate(v)}I.__version=v.version}function Ee(I,v,U,H,$,k){let ae=r.convert(U.format,U.colorSpace),ue=r.convert(U.type),_e=y(U.internalFormat,ae,ue,U.colorSpace),we=i.get(v),le=i.get(U);if(le.__renderTarget=v,!we.__hasExternalTextures){let Re=Math.max(1,v.width>>k),Le=Math.max(1,v.height>>k);$===s.TEXTURE_3D||$===s.TEXTURE_2D_ARRAY?t.texImage3D($,k,_e,Re,Le,v.depth,0,ae,ue,null):t.texImage2D($,k,_e,Re,Le,0,ae,ue,null)}t.bindFramebuffer(s.FRAMEBUFFER,I),ne(v)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,H,$,le.__webglTexture,0,ee(v)):($===s.TEXTURE_2D||$>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&$<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,H,$,le.__webglTexture,k),t.bindFramebuffer(s.FRAMEBUFFER,null)}function Ce(I,v,U){if(s.bindRenderbuffer(s.RENDERBUFFER,I),v.depthBuffer){let H=v.depthTexture,$=H&&H.isDepthTexture?H.type:null,k=E(v.stencilBuffer,$),ae=v.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,ue=ee(v);ne(v)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,ue,k,v.width,v.height):U?s.renderbufferStorageMultisample(s.RENDERBUFFER,ue,k,v.width,v.height):s.renderbufferStorage(s.RENDERBUFFER,k,v.width,v.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,ae,s.RENDERBUFFER,I)}else{let H=v.textures;for(let $=0;$<H.length;$++){let k=H[$],ae=r.convert(k.format,k.colorSpace),ue=r.convert(k.type),_e=y(k.internalFormat,ae,ue,k.colorSpace),we=ee(v);U&&ne(v)===!1?s.renderbufferStorageMultisample(s.RENDERBUFFER,we,_e,v.width,v.height):ne(v)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,we,_e,v.width,v.height):s.renderbufferStorage(s.RENDERBUFFER,_e,v.width,v.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function fe(I,v){if(v&&v.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(s.FRAMEBUFFER,I),!(v.depthTexture&&v.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let H=i.get(v.depthTexture);H.__renderTarget=v,(!H.__webglTexture||v.depthTexture.image.width!==v.width||v.depthTexture.image.height!==v.height)&&(v.depthTexture.image.width=v.width,v.depthTexture.image.height=v.height,v.depthTexture.needsUpdate=!0),Y(v.depthTexture,0);let $=H.__webglTexture,k=ee(v);if(v.depthTexture.format===Ms)ne(v)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,$,0,k):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,$,0);else if(v.depthTexture.format===Bs)ne(v)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,$,0,k):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,$,0);else throw new Error("Unknown depthTexture format")}function He(I){let v=i.get(I),U=I.isWebGLCubeRenderTarget===!0;if(v.__boundDepthTexture!==I.depthTexture){let H=I.depthTexture;if(v.__depthDisposeCallback&&v.__depthDisposeCallback(),H){let $=()=>{delete v.__boundDepthTexture,delete v.__depthDisposeCallback,H.removeEventListener("dispose",$)};H.addEventListener("dispose",$),v.__depthDisposeCallback=$}v.__boundDepthTexture=H}if(I.depthTexture&&!v.__autoAllocateDepthBuffer){if(U)throw new Error("target.depthTexture not supported in Cube render targets");let H=I.texture.mipmaps;H&&H.length>0?fe(v.__webglFramebuffer[0],I):fe(v.__webglFramebuffer,I)}else if(U){v.__webglDepthbuffer=[];for(let H=0;H<6;H++)if(t.bindFramebuffer(s.FRAMEBUFFER,v.__webglFramebuffer[H]),v.__webglDepthbuffer[H]===void 0)v.__webglDepthbuffer[H]=s.createRenderbuffer(),Ce(v.__webglDepthbuffer[H],I,!1);else{let $=I.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,k=v.__webglDepthbuffer[H];s.bindRenderbuffer(s.RENDERBUFFER,k),s.framebufferRenderbuffer(s.FRAMEBUFFER,$,s.RENDERBUFFER,k)}}else{let H=I.texture.mipmaps;if(H&&H.length>0?t.bindFramebuffer(s.FRAMEBUFFER,v.__webglFramebuffer[0]):t.bindFramebuffer(s.FRAMEBUFFER,v.__webglFramebuffer),v.__webglDepthbuffer===void 0)v.__webglDepthbuffer=s.createRenderbuffer(),Ce(v.__webglDepthbuffer,I,!1);else{let $=I.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,k=v.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,k),s.framebufferRenderbuffer(s.FRAMEBUFFER,$,s.RENDERBUFFER,k)}}t.bindFramebuffer(s.FRAMEBUFFER,null)}function ot(I,v,U){let H=i.get(I);v!==void 0&&Ee(H.__webglFramebuffer,I,I.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),U!==void 0&&He(I)}function M(I){let v=I.texture,U=i.get(I),H=i.get(v);I.addEventListener("dispose",T);let $=I.textures,k=I.isWebGLCubeRenderTarget===!0,ae=$.length>1;if(ae||(H.__webglTexture===void 0&&(H.__webglTexture=s.createTexture()),H.__version=v.version,a.memory.textures++),k){U.__webglFramebuffer=[];for(let ue=0;ue<6;ue++)if(v.mipmaps&&v.mipmaps.length>0){U.__webglFramebuffer[ue]=[];for(let _e=0;_e<v.mipmaps.length;_e++)U.__webglFramebuffer[ue][_e]=s.createFramebuffer()}else U.__webglFramebuffer[ue]=s.createFramebuffer()}else{if(v.mipmaps&&v.mipmaps.length>0){U.__webglFramebuffer=[];for(let ue=0;ue<v.mipmaps.length;ue++)U.__webglFramebuffer[ue]=s.createFramebuffer()}else U.__webglFramebuffer=s.createFramebuffer();if(ae)for(let ue=0,_e=$.length;ue<_e;ue++){let we=i.get($[ue]);we.__webglTexture===void 0&&(we.__webglTexture=s.createTexture(),a.memory.textures++)}if(I.samples>0&&ne(I)===!1){U.__webglMultisampledFramebuffer=s.createFramebuffer(),U.__webglColorRenderbuffer=[],t.bindFramebuffer(s.FRAMEBUFFER,U.__webglMultisampledFramebuffer);for(let ue=0;ue<$.length;ue++){let _e=$[ue];U.__webglColorRenderbuffer[ue]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,U.__webglColorRenderbuffer[ue]);let we=r.convert(_e.format,_e.colorSpace),le=r.convert(_e.type),Re=y(_e.internalFormat,we,le,_e.colorSpace,I.isXRRenderTarget===!0),Le=ee(I);s.renderbufferStorageMultisample(s.RENDERBUFFER,Le,Re,I.width,I.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ue,s.RENDERBUFFER,U.__webglColorRenderbuffer[ue])}s.bindRenderbuffer(s.RENDERBUFFER,null),I.depthBuffer&&(U.__webglDepthRenderbuffer=s.createRenderbuffer(),Ce(U.__webglDepthRenderbuffer,I,!0)),t.bindFramebuffer(s.FRAMEBUFFER,null)}}if(k){t.bindTexture(s.TEXTURE_CUBE_MAP,H.__webglTexture),Be(s.TEXTURE_CUBE_MAP,v);for(let ue=0;ue<6;ue++)if(v.mipmaps&&v.mipmaps.length>0)for(let _e=0;_e<v.mipmaps.length;_e++)Ee(U.__webglFramebuffer[ue][_e],I,v,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+ue,_e);else Ee(U.__webglFramebuffer[ue],I,v,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+ue,0);p(v)&&f(s.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(ae){for(let ue=0,_e=$.length;ue<_e;ue++){let we=$[ue],le=i.get(we),Re=s.TEXTURE_2D;(I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(Re=I.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),t.bindTexture(Re,le.__webglTexture),Be(Re,we),Ee(U.__webglFramebuffer,I,we,s.COLOR_ATTACHMENT0+ue,Re,0),p(we)&&f(Re)}t.unbindTexture()}else{let ue=s.TEXTURE_2D;if((I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(ue=I.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),t.bindTexture(ue,H.__webglTexture),Be(ue,v),v.mipmaps&&v.mipmaps.length>0)for(let _e=0;_e<v.mipmaps.length;_e++)Ee(U.__webglFramebuffer[_e],I,v,s.COLOR_ATTACHMENT0,ue,_e);else Ee(U.__webglFramebuffer,I,v,s.COLOR_ATTACHMENT0,ue,0);p(v)&&f(ue),t.unbindTexture()}I.depthBuffer&&He(I)}function V(I){let v=I.textures;for(let U=0,H=v.length;U<H;U++){let $=v[U];if(p($)){let k=S(I),ae=i.get($).__webglTexture;t.bindTexture(k,ae),f(k),t.unbindTexture()}}}let D=[],L=[];function Z(I){if(I.samples>0){if(ne(I)===!1){let v=I.textures,U=I.width,H=I.height,$=s.COLOR_BUFFER_BIT,k=I.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,ae=i.get(I),ue=v.length>1;if(ue)for(let we=0;we<v.length;we++)t.bindFramebuffer(s.FRAMEBUFFER,ae.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+we,s.RENDERBUFFER,null),t.bindFramebuffer(s.FRAMEBUFFER,ae.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+we,s.TEXTURE_2D,null,0);t.bindFramebuffer(s.READ_FRAMEBUFFER,ae.__webglMultisampledFramebuffer);let _e=I.texture.mipmaps;_e&&_e.length>0?t.bindFramebuffer(s.DRAW_FRAMEBUFFER,ae.__webglFramebuffer[0]):t.bindFramebuffer(s.DRAW_FRAMEBUFFER,ae.__webglFramebuffer);for(let we=0;we<v.length;we++){if(I.resolveDepthBuffer&&(I.depthBuffer&&($|=s.DEPTH_BUFFER_BIT),I.stencilBuffer&&I.resolveStencilBuffer&&($|=s.STENCIL_BUFFER_BIT)),ue){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,ae.__webglColorRenderbuffer[we]);let le=i.get(v[we]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,le,0)}s.blitFramebuffer(0,0,U,H,0,0,U,H,$,s.NEAREST),l===!0&&(D.length=0,L.length=0,D.push(s.COLOR_ATTACHMENT0+we),I.depthBuffer&&I.resolveDepthBuffer===!1&&(D.push(k),L.push(k),s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,L)),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,D))}if(t.bindFramebuffer(s.READ_FRAMEBUFFER,null),t.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),ue)for(let we=0;we<v.length;we++){t.bindFramebuffer(s.FRAMEBUFFER,ae.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+we,s.RENDERBUFFER,ae.__webglColorRenderbuffer[we]);let le=i.get(v[we]).__webglTexture;t.bindFramebuffer(s.FRAMEBUFFER,ae.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+we,s.TEXTURE_2D,le,0)}t.bindFramebuffer(s.DRAW_FRAMEBUFFER,ae.__webglMultisampledFramebuffer)}else if(I.depthBuffer&&I.resolveDepthBuffer===!1&&l){let v=I.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[v])}}}function ee(I){return Math.min(n.maxSamples,I.samples)}function ne(I){let v=i.get(I);return I.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&v.__useRenderToTexture!==!1}function q(I){let v=a.render.frame;u.get(I)!==v&&(u.set(I,v),I.update())}function Me(I,v){let U=I.colorSpace,H=I.format,$=I.type;return I.isCompressedTexture===!0||I.isVideoTexture===!0||U!==St&&U!==sn&&(Je.getTransfer(U)===nt?(H!==Wt||$!==_i)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",U)),v}function xe(I){return typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement?(c.width=I.naturalWidth||I.width,c.height=I.naturalHeight||I.height):typeof VideoFrame<"u"&&I instanceof VideoFrame?(c.width=I.displayWidth,c.height=I.displayHeight):(c.width=I.width,c.height=I.height),c}this.allocateTextureUnit=W,this.resetTextureUnits=O,this.setTexture2D=Y,this.setTexture2DArray=j,this.setTexture3D=re,this.setTextureCube=X,this.rebindTextures=ot,this.setupRenderTarget=M,this.updateRenderTargetMipmap=V,this.updateMultisampleRenderTarget=Z,this.setupDepthRenderbuffer=He,this.setupFrameBufferTexture=Ee,this.useMultisampledRTT=ne}function Lv(s,e){function t(i,n=sn){let r,a=Je.getTransfer(n);if(i===_i)return s.UNSIGNED_BYTE;if(i===Mo)return s.UNSIGNED_SHORT_4_4_4_4;if(i===yo)return s.UNSIGNED_SHORT_5_5_5_1;if(i===Mc)return s.UNSIGNED_INT_5_9_9_9_REV;if(i===yc)return s.UNSIGNED_INT_10F_11F_11F_REV;if(i===Ec)return s.BYTE;if(i===vc)return s.SHORT;if(i===Us)return s.UNSIGNED_SHORT;if(i===vo)return s.INT;if(i===Mn)return s.UNSIGNED_INT;if(i===di)return s.FLOAT;if(i===Ot)return s.HALF_FLOAT;if(i===Rc)return s.ALPHA;if(i===xc)return s.RGB;if(i===Wt)return s.RGBA;if(i===Ms)return s.DEPTH_COMPONENT;if(i===Bs)return s.DEPTH_STENCIL;if(i===Fs)return s.RED;if(i===Ro)return s.RED_INTEGER;if(i===_c)return s.RG;if(i===xo)return s.RG_INTEGER;if(i===_o)return s.RGBA_INTEGER;if(i===Gr||i===Qr||i===Wr||i===Xr)if(a===nt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===Gr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Qr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Wr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Xr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===Gr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Qr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Wr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Xr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Io||i===So||i===bo||i===To)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Io)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===So)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===bo)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===To)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===wo||i===zo||i===Co)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===wo||i===zo)return a===nt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Co)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===Vo||i===No||i===Po||i===Do||i===Uo||i===Lo||i===Bo||i===Fo||i===Oo||i===Zo||i===qo||i===Ho||i===ko||i===Go)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Vo)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===No)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Po)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Do)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Uo)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Lo)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Bo)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Fo)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Oo)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Zo)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===qo)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Ho)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===ko)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Go)return a===nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Qo||i===Wo||i===Xo)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===Qo)return a===nt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Wo)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Xo)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===jo||i===Jo||i===Yo||i===Ko)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===jo)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Jo)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Yo)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Ko)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Ls?s.UNSIGNED_INT_24_8:s[i]!==void 0?s[i]:null}return{convert:t}}var Bv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Fv=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Xc=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let i=new Ir(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new vt({vertexShader:Bv,fragmentShader:Fv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Oe(new ji(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},jc=class extends Ni{constructor(e,t){super();let i=this,n=null,r=1,a=null,o="local-floor",l=1,c=null,u=null,h=null,d=null,A=null,m=null,g=typeof XRWebGLBinding<"u",p=new Xc,f={},S=t.getContextAttributes(),y=null,E=null,w=[],b=[],T=new te,N=null,x=new Rt;x.viewport=new et;let R=new Rt;R.viewport=new et;let C=[x,R],O=new eo,W=null,J=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(K){let se=w[K];return se===void 0&&(se=new _s,w[K]=se),se.getTargetRaySpace()},this.getControllerGrip=function(K){let se=w[K];return se===void 0&&(se=new _s,w[K]=se),se.getGripSpace()},this.getHand=function(K){let se=w[K];return se===void 0&&(se=new _s,w[K]=se),se.getHandSpace()};function Y(K){let se=b.indexOf(K.inputSource);if(se===-1)return;let Ee=w[se];Ee!==void 0&&(Ee.update(K.inputSource,K.frame,c||a),Ee.dispatchEvent({type:K.type,data:K.inputSource}))}function j(){n.removeEventListener("select",Y),n.removeEventListener("selectstart",Y),n.removeEventListener("selectend",Y),n.removeEventListener("squeeze",Y),n.removeEventListener("squeezestart",Y),n.removeEventListener("squeezeend",Y),n.removeEventListener("end",j),n.removeEventListener("inputsourceschange",re);for(let K=0;K<w.length;K++){let se=b[K];se!==null&&(b[K]=null,w[K].disconnect(se))}W=null,J=null,p.reset();for(let K in f)delete f[K];e.setRenderTarget(y),A=null,d=null,h=null,n=null,E=null,Xe.stop(),i.isPresenting=!1,e.setPixelRatio(N),e.setSize(T.width,T.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(K){r=K,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(K){o=K,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(K){c=K},this.getBaseLayer=function(){return d!==null?d:A},this.getBinding=function(){return h===null&&g&&(h=new XRWebGLBinding(n,t)),h},this.getFrame=function(){return m},this.getSession=function(){return n},this.setSession=async function(K){if(n=K,n!==null){if(y=e.getRenderTarget(),n.addEventListener("select",Y),n.addEventListener("selectstart",Y),n.addEventListener("selectend",Y),n.addEventListener("squeeze",Y),n.addEventListener("squeezestart",Y),n.addEventListener("squeezeend",Y),n.addEventListener("end",j),n.addEventListener("inputsourceschange",re),S.xrCompatible!==!0&&await t.makeXRCompatible(),N=e.getPixelRatio(),e.getSize(T),g&&"createProjectionLayer"in XRWebGLBinding.prototype){let Ee=null,Ce=null,fe=null;S.depth&&(fe=S.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Ee=S.stencil?Bs:Ms,Ce=S.stencil?Ls:Mn);let He={colorFormat:t.RGBA8,depthFormat:fe,scaleFactor:r};h=this.getBinding(),d=h.createProjectionLayer(He),n.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),E=new Vt(d.textureWidth,d.textureHeight,{format:Wt,type:_i,depthTexture:new _r(d.textureWidth,d.textureHeight,Ce,void 0,void 0,void 0,void 0,void 0,void 0,Ee),stencilBuffer:S.stencil,colorSpace:e.outputColorSpace,samples:S.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{let Ee={antialias:S.antialias,alpha:!0,depth:S.depth,stencil:S.stencil,framebufferScaleFactor:r};A=new XRWebGLLayer(n,t,Ee),n.updateRenderState({baseLayer:A}),e.setPixelRatio(1),e.setSize(A.framebufferWidth,A.framebufferHeight,!1),E=new Vt(A.framebufferWidth,A.framebufferHeight,{format:Wt,type:_i,colorSpace:e.outputColorSpace,stencilBuffer:S.stencil,resolveDepthBuffer:A.ignoreDepthValues===!1,resolveStencilBuffer:A.ignoreDepthValues===!1})}E.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await n.requestReferenceSpace(o),Xe.setContext(n),Xe.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(n!==null)return n.environmentBlendMode},this.getDepthTexture=function(){return p.getDepthTexture()};function re(K){for(let se=0;se<K.removed.length;se++){let Ee=K.removed[se],Ce=b.indexOf(Ee);Ce>=0&&(b[Ce]=null,w[Ce].disconnect(Ee))}for(let se=0;se<K.added.length;se++){let Ee=K.added[se],Ce=b.indexOf(Ee);if(Ce===-1){for(let He=0;He<w.length;He++)if(He>=b.length){b.push(Ee),Ce=He;break}else if(b[He]===null){b[He]=Ee,Ce=He;break}if(Ce===-1)break}let fe=w[Ce];fe&&fe.connect(Ee)}}let X=new z,oe=new z;function Ae(K,se,Ee){X.setFromMatrixPosition(se.matrixWorld),oe.setFromMatrixPosition(Ee.matrixWorld);let Ce=X.distanceTo(oe),fe=se.projectionMatrix.elements,He=Ee.projectionMatrix.elements,ot=fe[14]/(fe[10]-1),M=fe[14]/(fe[10]+1),V=(fe[9]+1)/fe[5],D=(fe[9]-1)/fe[5],L=(fe[8]-1)/fe[0],Z=(He[8]+1)/He[0],ee=ot*L,ne=ot*Z,q=Ce/(-L+Z),Me=q*-L;if(se.matrixWorld.decompose(K.position,K.quaternion,K.scale),K.translateX(Me),K.translateZ(q),K.matrixWorld.compose(K.position,K.quaternion,K.scale),K.matrixWorldInverse.copy(K.matrixWorld).invert(),fe[10]===-1)K.projectionMatrix.copy(se.projectionMatrix),K.projectionMatrixInverse.copy(se.projectionMatrixInverse);else{let xe=ot+q,I=M+q,v=ee-Me,U=ne+(Ce-Me),H=V*M/I*xe,$=D*M/I*xe;K.projectionMatrix.makePerspective(v,U,H,$,xe,I),K.projectionMatrixInverse.copy(K.projectionMatrix).invert()}}function ge(K,se){se===null?K.matrixWorld.copy(K.matrix):K.matrixWorld.multiplyMatrices(se.matrixWorld,K.matrix),K.matrixWorldInverse.copy(K.matrixWorld).invert()}this.updateCamera=function(K){if(n===null)return;let se=K.near,Ee=K.far;p.texture!==null&&(p.depthNear>0&&(se=p.depthNear),p.depthFar>0&&(Ee=p.depthFar)),O.near=R.near=x.near=se,O.far=R.far=x.far=Ee,(W!==O.near||J!==O.far)&&(n.updateRenderState({depthNear:O.near,depthFar:O.far}),W=O.near,J=O.far),O.layers.mask=K.layers.mask|6,x.layers.mask=O.layers.mask&3,R.layers.mask=O.layers.mask&5;let Ce=K.parent,fe=O.cameras;ge(O,Ce);for(let He=0;He<fe.length;He++)ge(fe[He],Ce);fe.length===2?Ae(O,x,R):O.projectionMatrix.copy(x.projectionMatrix),Be(K,O,Ce)};function Be(K,se,Ee){Ee===null?K.matrix.copy(se.matrixWorld):(K.matrix.copy(Ee.matrixWorld),K.matrix.invert(),K.matrix.multiply(se.matrixWorld)),K.matrix.decompose(K.position,K.quaternion,K.scale),K.updateMatrixWorld(!0),K.projectionMatrix.copy(se.projectionMatrix),K.projectionMatrixInverse.copy(se.projectionMatrixInverse),K.isPerspectiveCamera&&(K.fov=Dn*2*Math.atan(1/K.projectionMatrix.elements[5]),K.zoom=1)}this.getCamera=function(){return O},this.getFoveation=function(){if(!(d===null&&A===null))return l},this.setFoveation=function(K){l=K,d!==null&&(d.fixedFoveation=K),A!==null&&A.fixedFoveation!==void 0&&(A.fixedFoveation=K)},this.hasDepthSensing=function(){return p.texture!==null},this.getDepthSensingMesh=function(){return p.getMesh(O)},this.getCameraTexture=function(K){return f[K]};let Ue=null;function je(K,se){if(u=se.getViewerPose(c||a),m=se,u!==null){let Ee=u.views;A!==null&&(e.setRenderTargetFramebuffer(E,A.framebuffer),e.setRenderTarget(E));let Ce=!1;Ee.length!==O.cameras.length&&(O.cameras.length=0,Ce=!0);for(let M=0;M<Ee.length;M++){let V=Ee[M],D=null;if(A!==null)D=A.getViewport(V);else{let Z=h.getViewSubImage(d,V);D=Z.viewport,M===0&&(e.setRenderTargetTextures(E,Z.colorTexture,Z.depthStencilTexture),e.setRenderTarget(E))}let L=C[M];L===void 0&&(L=new Rt,L.layers.enable(M),L.viewport=new et,C[M]=L),L.matrix.fromArray(V.transform.matrix),L.matrix.decompose(L.position,L.quaternion,L.scale),L.projectionMatrix.fromArray(V.projectionMatrix),L.projectionMatrixInverse.copy(L.projectionMatrix).invert(),L.viewport.set(D.x,D.y,D.width,D.height),M===0&&(O.matrix.copy(L.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),Ce===!0&&O.cameras.push(L)}let fe=n.enabledFeatures;if(fe&&fe.includes("depth-sensing")&&n.depthUsage=="gpu-optimized"&&g){h=i.getBinding();let M=h.getDepthInformation(Ee[0]);M&&M.isValid&&M.texture&&p.init(M,n.renderState)}if(fe&&fe.includes("camera-access")&&g){e.state.unbindTexture(),h=i.getBinding();for(let M=0;M<Ee.length;M++){let V=Ee[M].camera;if(V){let D=f[V];D||(D=new Ir,f[V]=D);let L=h.getCameraImage(V);D.sourceTexture=L}}}}for(let Ee=0;Ee<w.length;Ee++){let Ce=b[Ee],fe=w[Ee];Ce!==null&&fe!==void 0&&fe.update(Ce,se,c||a)}Ue&&Ue(K,se),se.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:se}),m=null}let Xe=new kd;Xe.setAnimationLoop(je),this.setAnimationLoop=function(K){Ue=K},this.dispose=function(){}}},Kn=new yi,Ov=new Ze;function Zv(s,e){function t(p,f){p.matrixAutoUpdate===!0&&p.updateMatrix(),f.value.copy(p.matrix)}function i(p,f){f.color.getRGB(p.fogColor.value,Cc(s)),f.isFog?(p.fogNear.value=f.near,p.fogFar.value=f.far):f.isFogExp2&&(p.fogDensity.value=f.density)}function n(p,f,S,y,E){f.isMeshBasicMaterial||f.isMeshLambertMaterial?r(p,f):f.isMeshToonMaterial?(r(p,f),h(p,f)):f.isMeshPhongMaterial?(r(p,f),u(p,f)):f.isMeshStandardMaterial?(r(p,f),d(p,f),f.isMeshPhysicalMaterial&&A(p,f,E)):f.isMeshMatcapMaterial?(r(p,f),m(p,f)):f.isMeshDepthMaterial?r(p,f):f.isMeshDistanceMaterial?(r(p,f),g(p,f)):f.isMeshNormalMaterial?r(p,f):f.isLineBasicMaterial?(a(p,f),f.isLineDashedMaterial&&o(p,f)):f.isPointsMaterial?l(p,f,S,y):f.isSpriteMaterial?c(p,f):f.isShadowMaterial?(p.color.value.copy(f.color),p.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function r(p,f){p.opacity.value=f.opacity,f.color&&p.diffuse.value.copy(f.color),f.emissive&&p.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(p.map.value=f.map,t(f.map,p.mapTransform)),f.alphaMap&&(p.alphaMap.value=f.alphaMap,t(f.alphaMap,p.alphaMapTransform)),f.bumpMap&&(p.bumpMap.value=f.bumpMap,t(f.bumpMap,p.bumpMapTransform),p.bumpScale.value=f.bumpScale,f.side===Dt&&(p.bumpScale.value*=-1)),f.normalMap&&(p.normalMap.value=f.normalMap,t(f.normalMap,p.normalMapTransform),p.normalScale.value.copy(f.normalScale),f.side===Dt&&p.normalScale.value.negate()),f.displacementMap&&(p.displacementMap.value=f.displacementMap,t(f.displacementMap,p.displacementMapTransform),p.displacementScale.value=f.displacementScale,p.displacementBias.value=f.displacementBias),f.emissiveMap&&(p.emissiveMap.value=f.emissiveMap,t(f.emissiveMap,p.emissiveMapTransform)),f.specularMap&&(p.specularMap.value=f.specularMap,t(f.specularMap,p.specularMapTransform)),f.alphaTest>0&&(p.alphaTest.value=f.alphaTest);let S=e.get(f),y=S.envMap,E=S.envMapRotation;y&&(p.envMap.value=y,Kn.copy(E),Kn.x*=-1,Kn.y*=-1,Kn.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(Kn.y*=-1,Kn.z*=-1),p.envMapRotation.value.setFromMatrix4(Ov.makeRotationFromEuler(Kn)),p.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,p.reflectivity.value=f.reflectivity,p.ior.value=f.ior,p.refractionRatio.value=f.refractionRatio),f.lightMap&&(p.lightMap.value=f.lightMap,p.lightMapIntensity.value=f.lightMapIntensity,t(f.lightMap,p.lightMapTransform)),f.aoMap&&(p.aoMap.value=f.aoMap,p.aoMapIntensity.value=f.aoMapIntensity,t(f.aoMap,p.aoMapTransform))}function a(p,f){p.diffuse.value.copy(f.color),p.opacity.value=f.opacity,f.map&&(p.map.value=f.map,t(f.map,p.mapTransform))}function o(p,f){p.dashSize.value=f.dashSize,p.totalSize.value=f.dashSize+f.gapSize,p.scale.value=f.scale}function l(p,f,S,y){p.diffuse.value.copy(f.color),p.opacity.value=f.opacity,p.size.value=f.size*S,p.scale.value=y*.5,f.map&&(p.map.value=f.map,t(f.map,p.uvTransform)),f.alphaMap&&(p.alphaMap.value=f.alphaMap,t(f.alphaMap,p.alphaMapTransform)),f.alphaTest>0&&(p.alphaTest.value=f.alphaTest)}function c(p,f){p.diffuse.value.copy(f.color),p.opacity.value=f.opacity,p.rotation.value=f.rotation,f.map&&(p.map.value=f.map,t(f.map,p.mapTransform)),f.alphaMap&&(p.alphaMap.value=f.alphaMap,t(f.alphaMap,p.alphaMapTransform)),f.alphaTest>0&&(p.alphaTest.value=f.alphaTest)}function u(p,f){p.specular.value.copy(f.specular),p.shininess.value=Math.max(f.shininess,1e-4)}function h(p,f){f.gradientMap&&(p.gradientMap.value=f.gradientMap)}function d(p,f){p.metalness.value=f.metalness,f.metalnessMap&&(p.metalnessMap.value=f.metalnessMap,t(f.metalnessMap,p.metalnessMapTransform)),p.roughness.value=f.roughness,f.roughnessMap&&(p.roughnessMap.value=f.roughnessMap,t(f.roughnessMap,p.roughnessMapTransform)),f.envMap&&(p.envMapIntensity.value=f.envMapIntensity)}function A(p,f,S){p.ior.value=f.ior,f.sheen>0&&(p.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),p.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(p.sheenColorMap.value=f.sheenColorMap,t(f.sheenColorMap,p.sheenColorMapTransform)),f.sheenRoughnessMap&&(p.sheenRoughnessMap.value=f.sheenRoughnessMap,t(f.sheenRoughnessMap,p.sheenRoughnessMapTransform))),f.clearcoat>0&&(p.clearcoat.value=f.clearcoat,p.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(p.clearcoatMap.value=f.clearcoatMap,t(f.clearcoatMap,p.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,t(f.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(p.clearcoatNormalMap.value=f.clearcoatNormalMap,t(f.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===Dt&&p.clearcoatNormalScale.value.negate())),f.dispersion>0&&(p.dispersion.value=f.dispersion),f.iridescence>0&&(p.iridescence.value=f.iridescence,p.iridescenceIOR.value=f.iridescenceIOR,p.iridescenceThicknessMinimum.value=f.iridescenceThicknessRange[0],p.iridescenceThicknessMaximum.value=f.iridescenceThicknessRange[1],f.iridescenceMap&&(p.iridescenceMap.value=f.iridescenceMap,t(f.iridescenceMap,p.iridescenceMapTransform)),f.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=f.iridescenceThicknessMap,t(f.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),f.transmission>0&&(p.transmission.value=f.transmission,p.transmissionSamplerMap.value=S.texture,p.transmissionSamplerSize.value.set(S.width,S.height),f.transmissionMap&&(p.transmissionMap.value=f.transmissionMap,t(f.transmissionMap,p.transmissionMapTransform)),p.thickness.value=f.thickness,f.thicknessMap&&(p.thicknessMap.value=f.thicknessMap,t(f.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=f.attenuationDistance,p.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(p.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(p.anisotropyMap.value=f.anisotropyMap,t(f.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=f.specularIntensity,p.specularColor.value.copy(f.specularColor),f.specularColorMap&&(p.specularColorMap.value=f.specularColorMap,t(f.specularColorMap,p.specularColorMapTransform)),f.specularIntensityMap&&(p.specularIntensityMap.value=f.specularIntensityMap,t(f.specularIntensityMap,p.specularIntensityMapTransform))}function m(p,f){f.matcap&&(p.matcap.value=f.matcap)}function g(p,f){let S=e.get(f).light;p.referencePosition.value.setFromMatrixPosition(S.matrixWorld),p.nearDistance.value=S.shadow.camera.near,p.farDistance.value=S.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:n}}function qv(s,e,t,i){let n={},r={},a=[],o=s.getParameter(s.MAX_UNIFORM_BUFFER_BINDINGS);function l(S,y){let E=y.program;i.uniformBlockBinding(S,E)}function c(S,y){let E=n[S.id];E===void 0&&(m(S),E=u(S),n[S.id]=E,S.addEventListener("dispose",p));let w=y.program;i.updateUBOMapping(S,w);let b=e.render.frame;r[S.id]!==b&&(d(S),r[S.id]=b)}function u(S){let y=h();S.__bindingPointIndex=y;let E=s.createBuffer(),w=S.__size,b=S.usage;return s.bindBuffer(s.UNIFORM_BUFFER,E),s.bufferData(s.UNIFORM_BUFFER,w,b),s.bindBuffer(s.UNIFORM_BUFFER,null),s.bindBufferBase(s.UNIFORM_BUFFER,y,E),E}function h(){for(let S=0;S<o;S++)if(a.indexOf(S)===-1)return a.push(S),S;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(S){let y=n[S.id],E=S.uniforms,w=S.__cache;s.bindBuffer(s.UNIFORM_BUFFER,y);for(let b=0,T=E.length;b<T;b++){let N=Array.isArray(E[b])?E[b]:[E[b]];for(let x=0,R=N.length;x<R;x++){let C=N[x];if(A(C,b,x,w)===!0){let O=C.__offset,W=Array.isArray(C.value)?C.value:[C.value],J=0;for(let Y=0;Y<W.length;Y++){let j=W[Y],re=g(j);typeof j=="number"||typeof j=="boolean"?(C.__data[0]=j,s.bufferSubData(s.UNIFORM_BUFFER,O+J,C.__data)):j.isMatrix3?(C.__data[0]=j.elements[0],C.__data[1]=j.elements[1],C.__data[2]=j.elements[2],C.__data[3]=0,C.__data[4]=j.elements[3],C.__data[5]=j.elements[4],C.__data[6]=j.elements[5],C.__data[7]=0,C.__data[8]=j.elements[6],C.__data[9]=j.elements[7],C.__data[10]=j.elements[8],C.__data[11]=0):(j.toArray(C.__data,J),J+=re.storage/Float32Array.BYTES_PER_ELEMENT)}s.bufferSubData(s.UNIFORM_BUFFER,O,C.__data)}}}s.bindBuffer(s.UNIFORM_BUFFER,null)}function A(S,y,E,w){let b=S.value,T=y+"_"+E;if(w[T]===void 0)return typeof b=="number"||typeof b=="boolean"?w[T]=b:w[T]=b.clone(),!0;{let N=w[T];if(typeof b=="number"||typeof b=="boolean"){if(N!==b)return w[T]=b,!0}else if(N.equals(b)===!1)return N.copy(b),!0}return!1}function m(S){let y=S.uniforms,E=0,w=16;for(let T=0,N=y.length;T<N;T++){let x=Array.isArray(y[T])?y[T]:[y[T]];for(let R=0,C=x.length;R<C;R++){let O=x[R],W=Array.isArray(O.value)?O.value:[O.value];for(let J=0,Y=W.length;J<Y;J++){let j=W[J],re=g(j),X=E%w,oe=X%re.boundary,Ae=X+oe;E+=oe,Ae!==0&&w-Ae<re.storage&&(E+=w-Ae),O.__data=new Float32Array(re.storage/Float32Array.BYTES_PER_ELEMENT),O.__offset=E,E+=re.storage}}}let b=E%w;return b>0&&(E+=w-b),S.__size=E,S.__cache={},this}function g(S){let y={boundary:0,storage:0};return typeof S=="number"||typeof S=="boolean"?(y.boundary=4,y.storage=4):S.isVector2?(y.boundary=8,y.storage=8):S.isVector3||S.isColor?(y.boundary=16,y.storage=12):S.isVector4?(y.boundary=16,y.storage=16):S.isMatrix3?(y.boundary=48,y.storage=48):S.isMatrix4?(y.boundary=64,y.storage=64):S.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",S),y}function p(S){let y=S.target;y.removeEventListener("dispose",p);let E=a.indexOf(y.__bindingPointIndex);a.splice(E,1),s.deleteBuffer(n[y.id]),delete n[y.id],delete r[y.id]}function f(){for(let S in n)s.deleteBuffer(n[S]);a=[],n={},r={}}return{bind:l,update:c,dispose:f}}var nl=class{constructor(e={}){let{canvas:t=dd(),context:i=null,depth:n=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:d=!1}=e;this.isWebGLRenderer=!0;let A;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");A=i.getContextAttributes().alpha}else A=a;let m=new Uint32Array(4),g=new Int32Array(4),p=null,f=null,S=[],y=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=nn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let E=this,w=!1;this._outputColorSpace=ft;let b=0,T=0,N=null,x=-1,R=null,C=new et,O=new et,W=null,J=new Se(0),Y=0,j=t.width,re=t.height,X=1,oe=null,Ae=null,ge=new et(0,0,j,re),Be=new et(0,0,j,re),Ue=!1,je=new Ts,Xe=!1,K=!1,se=new Ze,Ee=new z,Ce=new et,fe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},He=!1;function ot(){return N===null?X:1}let M=i;function V(_,B){return t.getContext(_,B)}try{let _={alpha:!0,depth:n,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"180"}`),t.addEventListener("webglcontextlost",pe,!1),t.addEventListener("webglcontextrestored",be,!1),t.addEventListener("webglcontextcreationerror",ce,!1),M===null){let B="webgl2";if(M=V(B,_),M===null)throw V(B)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(_){throw console.error("THREE.WebGLRenderer: "+_.message),_}let D,L,Z,ee,ne,q,Me,xe,I,v,U,H,$,k,ae,ue,_e,we,le,Re,Le,Ve,ve,Ge;function P(){D=new aE(M),D.init(),Ve=new Lv(M,D),L=new $g(M,D,e,Ve),Z=new Dv(M,D),L.reversedDepthBuffer&&d&&Z.buffers.depth.setReversed(!0),ee=new cE(M),ne=new Rv,q=new Uv(M,D,Z,ne,L,Ve,ee),Me=new tE(E),xe=new rE(E),I=new pp(M),ve=new Yg(M,I),v=new oE(M,I,ee,ve),U=new hE(M,v,I,ee),le=new uE(M,L,q),ue=new eE(ne),H=new yv(E,Me,xe,D,L,ve,ue),$=new Zv(E,ne),k=new _v,ae=new zv(D),we=new Jg(E,Me,xe,Z,U,A,l),_e=new Nv(E,U,L),Ge=new qv(M,ee,L,Z),Re=new Kg(M,D,ee),Le=new lE(M,D,ee),ee.programs=H.programs,E.capabilities=L,E.extensions=D,E.properties=ne,E.renderLists=k,E.shadowMap=_e,E.state=Z,E.info=ee}P();let de=new jc(E,M);this.xr=de,this.getContext=function(){return M},this.getContextAttributes=function(){return M.getContextAttributes()},this.forceContextLoss=function(){let _=D.get("WEBGL_lose_context");_&&_.loseContext()},this.forceContextRestore=function(){let _=D.get("WEBGL_lose_context");_&&_.restoreContext()},this.getPixelRatio=function(){return X},this.setPixelRatio=function(_){_!==void 0&&(X=_,this.setSize(j,re,!1))},this.getSize=function(_){return _.set(j,re)},this.setSize=function(_,B,G=!0){if(de.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}j=_,re=B,t.width=Math.floor(_*X),t.height=Math.floor(B*X),G===!0&&(t.style.width=_+"px",t.style.height=B+"px"),this.setViewport(0,0,_,B)},this.getDrawingBufferSize=function(_){return _.set(j*X,re*X).floor()},this.setDrawingBufferSize=function(_,B,G){j=_,re=B,X=G,t.width=Math.floor(_*G),t.height=Math.floor(B*G),this.setViewport(0,0,_,B)},this.getCurrentViewport=function(_){return _.copy(C)},this.getViewport=function(_){return _.copy(ge)},this.setViewport=function(_,B,G,Q){_.isVector4?ge.set(_.x,_.y,_.z,_.w):ge.set(_,B,G,Q),Z.viewport(C.copy(ge).multiplyScalar(X).round())},this.getScissor=function(_){return _.copy(Be)},this.setScissor=function(_,B,G,Q){_.isVector4?Be.set(_.x,_.y,_.z,_.w):Be.set(_,B,G,Q),Z.scissor(O.copy(Be).multiplyScalar(X).round())},this.getScissorTest=function(){return Ue},this.setScissorTest=function(_){Z.setScissorTest(Ue=_)},this.setOpaqueSort=function(_){oe=_},this.setTransparentSort=function(_){Ae=_},this.getClearColor=function(_){return _.copy(we.getClearColor())},this.setClearColor=function(){we.setClearColor(...arguments)},this.getClearAlpha=function(){return we.getClearAlpha()},this.setClearAlpha=function(){we.setClearAlpha(...arguments)},this.clear=function(_=!0,B=!0,G=!0){let Q=0;if(_){let F=!1;if(N!==null){let he=N.texture.format;F=he===_o||he===xo||he===Ro}if(F){let he=N.texture.type,ye=he===_i||he===Mn||he===Us||he===Ls||he===Mo||he===yo,Te=we.getClearColor(),Ie=we.getClearAlpha(),De=Te.r,Fe=Te.g,Ne=Te.b;ye?(m[0]=De,m[1]=Fe,m[2]=Ne,m[3]=Ie,M.clearBufferuiv(M.COLOR,0,m)):(g[0]=De,g[1]=Fe,g[2]=Ne,g[3]=Ie,M.clearBufferiv(M.COLOR,0,g))}else Q|=M.COLOR_BUFFER_BIT}B&&(Q|=M.DEPTH_BUFFER_BIT),G&&(Q|=M.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),M.clear(Q)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",pe,!1),t.removeEventListener("webglcontextrestored",be,!1),t.removeEventListener("webglcontextcreationerror",ce,!1),we.dispose(),k.dispose(),ae.dispose(),ne.dispose(),Me.dispose(),xe.dispose(),U.dispose(),ve.dispose(),Ge.dispose(),H.dispose(),de.dispose(),de.removeEventListener("sessionstart",Ti),de.removeEventListener("sessionend",Ou),_n.stop()};function pe(_){_.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),w=!0}function be(){console.log("THREE.WebGLRenderer: Context Restored."),w=!1;let _=ee.autoReset,B=_e.enabled,G=_e.autoUpdate,Q=_e.needsUpdate,F=_e.type;P(),ee.autoReset=_,_e.enabled=B,_e.autoUpdate=G,_e.needsUpdate=Q,_e.type=F}function ce(_){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",_.statusMessage)}function ie(_){let B=_.target;B.removeEventListener("dispose",ie),ze(B)}function ze(_){qe(_),ne.remove(_)}function qe(_){let B=ne.get(_).programs;B!==void 0&&(B.forEach(function(G){H.releaseProgram(G)}),_.isShaderMaterial&&H.releaseShaderCache(_))}this.renderBufferDirect=function(_,B,G,Q,F,he){B===null&&(B=fe);let ye=F.isMesh&&F.matrixWorld.determinant()<0,Te=DA(_,B,G,Q,F);Z.setMaterial(Q,ye);let Ie=G.index,De=1;if(Q.wireframe===!0){if(Ie=v.getWireframeAttribute(G),Ie===void 0)return;De=2}let Fe=G.drawRange,Ne=G.attributes.position,$e=Fe.start*De,lt=(Fe.start+Fe.count)*De;he!==null&&($e=Math.max($e,he.start*De),lt=Math.min(lt,(he.start+he.count)*De)),Ie!==null?($e=Math.max($e,0),lt=Math.min(lt,Ie.count)):Ne!=null&&($e=Math.max($e,0),lt=Math.min(lt,Ne.count));let yt=lt-$e;if(yt<0||yt===1/0)return;ve.setup(F,Q,Te,G,Ie);let At,ut=Re;if(Ie!==null&&(At=I.get(Ie),ut=Le,ut.setIndex(At)),F.isMesh)Q.wireframe===!0?(Z.setLineWidth(Q.wireframeLinewidth*ot()),ut.setMode(M.LINES)):ut.setMode(M.TRIANGLES);else if(F.isLine){let Pe=Q.linewidth;Pe===void 0&&(Pe=1),Z.setLineWidth(Pe*ot()),F.isLineSegments?ut.setMode(M.LINES):F.isLineLoop?ut.setMode(M.LINE_LOOP):ut.setMode(M.LINE_STRIP)}else F.isPoints?ut.setMode(M.POINTS):F.isSprite&&ut.setMode(M.TRIANGLES);if(F.isBatchedMesh)if(F._multiDrawInstances!==null)Rs("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),ut.renderMultiDrawInstances(F._multiDrawStarts,F._multiDrawCounts,F._multiDrawCount,F._multiDrawInstances);else if(D.get("WEBGL_multi_draw"))ut.renderMultiDraw(F._multiDrawStarts,F._multiDrawCounts,F._multiDrawCount);else{let Pe=F._multiDrawStarts,mt=F._multiDrawCounts,tt=F._multiDrawCount,$t=Ie?I.get(Ie).bytesPerElement:1,ns=ne.get(Q).currentProgram.getUniforms();for(let ei=0;ei<tt;ei++)ns.setValue(M,"_gl_DrawID",ei),ut.render(Pe[ei]/$t,mt[ei])}else if(F.isInstancedMesh)ut.renderInstances($e,yt,F.count);else if(G.isInstancedBufferGeometry){let Pe=G._maxInstanceCount!==void 0?G._maxInstanceCount:1/0,mt=Math.min(G.instanceCount,Pe);ut.renderInstances($e,yt,mt)}else ut.render($e,yt)};function dt(_,B,G){_.transparent===!0&&_.side===_t&&_.forceSinglePass===!1?(_.side=Dt,_.needsUpdate=!0,ia(_,B,G),_.side=ni,_.needsUpdate=!0,ia(_,B,G),_.side=_t):ia(_,B,G)}this.compile=function(_,B,G=null){G===null&&(G=_),f=ae.get(G),f.init(B),y.push(f),G.traverseVisible(function(F){F.isLight&&F.layers.test(B.layers)&&(f.pushLight(F),F.castShadow&&f.pushShadow(F))}),_!==G&&_.traverseVisible(function(F){F.isLight&&F.layers.test(B.layers)&&(f.pushLight(F),F.castShadow&&f.pushShadow(F))}),f.setupLights();let Q=new Set;return _.traverse(function(F){if(!(F.isMesh||F.isPoints||F.isLine||F.isSprite))return;let he=F.material;if(he)if(Array.isArray(he))for(let ye=0;ye<he.length;ye++){let Te=he[ye];dt(Te,G,F),Q.add(Te)}else dt(he,G,F),Q.add(he)}),f=y.pop(),Q},this.compileAsync=function(_,B,G=null){let Q=this.compile(_,B,G);return new Promise(F=>{function he(){if(Q.forEach(function(ye){ne.get(ye).currentProgram.isReady()&&Q.delete(ye)}),Q.size===0){F(_);return}setTimeout(he,10)}D.get("KHR_parallel_shader_compile")!==null?he():setTimeout(he,10)})};let st=null;function Oi(_){st&&st(_)}function Ti(){_n.stop()}function Ou(){_n.start()}let _n=new kd;_n.setAnimationLoop(Oi),typeof self<"u"&&_n.setContext(self),this.setAnimationLoop=function(_){st=_,de.setAnimationLoop(_),_===null?_n.stop():_n.start()},de.addEventListener("sessionstart",Ti),de.addEventListener("sessionend",Ou),this.render=function(_,B){if(B!==void 0&&B.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(w===!0)return;if(_.matrixWorldAutoUpdate===!0&&_.updateMatrixWorld(),B.parent===null&&B.matrixWorldAutoUpdate===!0&&B.updateMatrixWorld(),de.enabled===!0&&de.isPresenting===!0&&(de.cameraAutoUpdate===!0&&de.updateCamera(B),B=de.getCamera()),_.isScene===!0&&_.onBeforeRender(E,_,B,N),f=ae.get(_,y.length),f.init(B),y.push(f),se.multiplyMatrices(B.projectionMatrix,B.matrixWorldInverse),je.setFromProjectionMatrix(se,Mi,B.reversedDepth),K=this.localClippingEnabled,Xe=ue.init(this.clippingPlanes,K),p=k.get(_,S.length),p.init(),S.push(p),de.enabled===!0&&de.isPresenting===!0){let he=E.xr.getDepthSensingMesh();he!==null&&Ml(he,B,-1/0,E.sortObjects)}Ml(_,B,0,E.sortObjects),p.finish(),E.sortObjects===!0&&p.sort(oe,Ae),He=de.enabled===!1||de.isPresenting===!1||de.hasDepthSensing()===!1,He&&we.addToRenderList(p,_),this.info.render.frame++,Xe===!0&&ue.beginShadows();let G=f.state.shadowsArray;_e.render(G,_,B),Xe===!0&&ue.endShadows(),this.info.autoReset===!0&&this.info.reset();let Q=p.opaque,F=p.transmissive;if(f.setupLights(),B.isArrayCamera){let he=B.cameras;if(F.length>0)for(let ye=0,Te=he.length;ye<Te;ye++){let Ie=he[ye];qu(Q,F,_,Ie)}He&&we.render(_);for(let ye=0,Te=he.length;ye<Te;ye++){let Ie=he[ye];Zu(p,_,Ie,Ie.viewport)}}else F.length>0&&qu(Q,F,_,B),He&&we.render(_),Zu(p,_,B);N!==null&&T===0&&(q.updateMultisampleRenderTarget(N),q.updateRenderTargetMipmap(N)),_.isScene===!0&&_.onAfterRender(E,_,B),ve.resetDefaultState(),x=-1,R=null,y.pop(),y.length>0?(f=y[y.length-1],Xe===!0&&ue.setGlobalState(E.clippingPlanes,f.state.camera)):f=null,S.pop(),S.length>0?p=S[S.length-1]:p=null};function Ml(_,B,G,Q){if(_.visible===!1)return;if(_.layers.test(B.layers)){if(_.isGroup)G=_.renderOrder;else if(_.isLOD)_.autoUpdate===!0&&_.update(B);else if(_.isLight)f.pushLight(_),_.castShadow&&f.pushShadow(_);else if(_.isSprite){if(!_.frustumCulled||je.intersectsSprite(_)){Q&&Ce.setFromMatrixPosition(_.matrixWorld).applyMatrix4(se);let ye=U.update(_),Te=_.material;Te.visible&&p.push(_,ye,Te,G,Ce.z,null)}}else if((_.isMesh||_.isLine||_.isPoints)&&(!_.frustumCulled||je.intersectsObject(_))){let ye=U.update(_),Te=_.material;if(Q&&(_.boundingSphere!==void 0?(_.boundingSphere===null&&_.computeBoundingSphere(),Ce.copy(_.boundingSphere.center)):(ye.boundingSphere===null&&ye.computeBoundingSphere(),Ce.copy(ye.boundingSphere.center)),Ce.applyMatrix4(_.matrixWorld).applyMatrix4(se)),Array.isArray(Te)){let Ie=ye.groups;for(let De=0,Fe=Ie.length;De<Fe;De++){let Ne=Ie[De],$e=Te[Ne.materialIndex];$e&&$e.visible&&p.push(_,ye,$e,G,Ce.z,Ne)}}else Te.visible&&p.push(_,ye,Te,G,Ce.z,null)}}let he=_.children;for(let ye=0,Te=he.length;ye<Te;ye++)Ml(he[ye],B,G,Q)}function Zu(_,B,G,Q){let F=_.opaque,he=_.transmissive,ye=_.transparent;f.setupLightsView(G),Xe===!0&&ue.setGlobalState(E.clippingPlanes,G),Q&&Z.viewport(C.copy(Q)),F.length>0&&ta(F,B,G),he.length>0&&ta(he,B,G),ye.length>0&&ta(ye,B,G),Z.buffers.depth.setTest(!0),Z.buffers.depth.setMask(!0),Z.buffers.color.setMask(!0),Z.setPolygonOffset(!1)}function qu(_,B,G,Q){if((G.isScene===!0?G.overrideMaterial:null)!==null)return;f.state.transmissionRenderTarget[Q.id]===void 0&&(f.state.transmissionRenderTarget[Q.id]=new Vt(1,1,{generateMipmaps:!0,type:D.has("EXT_color_buffer_half_float")||D.has("EXT_color_buffer_float")?Ot:_i,minFilter:Qt,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Je.workingColorSpace}));let he=f.state.transmissionRenderTarget[Q.id],ye=Q.viewport||C;he.setSize(ye.z*E.transmissionResolutionScale,ye.w*E.transmissionResolutionScale);let Te=E.getRenderTarget(),Ie=E.getActiveCubeFace(),De=E.getActiveMipmapLevel();E.setRenderTarget(he),E.getClearColor(J),Y=E.getClearAlpha(),Y<1&&E.setClearColor(16777215,.5),E.clear(),He&&we.render(G);let Fe=E.toneMapping;E.toneMapping=nn;let Ne=Q.viewport;if(Q.viewport!==void 0&&(Q.viewport=void 0),f.setupLightsView(Q),Xe===!0&&ue.setGlobalState(E.clippingPlanes,Q),ta(_,G,Q),q.updateMultisampleRenderTarget(he),q.updateRenderTargetMipmap(he),D.has("WEBGL_multisampled_render_to_texture")===!1){let $e=!1;for(let lt=0,yt=B.length;lt<yt;lt++){let At=B[lt],ut=At.object,Pe=At.geometry,mt=At.material,tt=At.group;if(mt.side===_t&&ut.layers.test(Q.layers)){let $t=mt.side;mt.side=Dt,mt.needsUpdate=!0,Hu(ut,G,Q,Pe,mt,tt),mt.side=$t,mt.needsUpdate=!0,$e=!0}}$e===!0&&(q.updateMultisampleRenderTarget(he),q.updateRenderTargetMipmap(he))}E.setRenderTarget(Te,Ie,De),E.setClearColor(J,Y),Ne!==void 0&&(Q.viewport=Ne),E.toneMapping=Fe}function ta(_,B,G){let Q=B.isScene===!0?B.overrideMaterial:null;for(let F=0,he=_.length;F<he;F++){let ye=_[F],Te=ye.object,Ie=ye.geometry,De=ye.group,Fe=ye.material;Fe.allowOverride===!0&&Q!==null&&(Fe=Q),Te.layers.test(G.layers)&&Hu(Te,B,G,Ie,Fe,De)}}function Hu(_,B,G,Q,F,he){_.onBeforeRender(E,B,G,Q,F,he),_.modelViewMatrix.multiplyMatrices(G.matrixWorldInverse,_.matrixWorld),_.normalMatrix.getNormalMatrix(_.modelViewMatrix),F.onBeforeRender(E,B,G,Q,_,he),F.transparent===!0&&F.side===_t&&F.forceSinglePass===!1?(F.side=Dt,F.needsUpdate=!0,E.renderBufferDirect(G,B,Q,F,_,he),F.side=ni,F.needsUpdate=!0,E.renderBufferDirect(G,B,Q,F,_,he),F.side=_t):E.renderBufferDirect(G,B,Q,F,_,he),_.onAfterRender(E,B,G,Q,F,he)}function ia(_,B,G){B.isScene!==!0&&(B=fe);let Q=ne.get(_),F=f.state.lights,he=f.state.shadowsArray,ye=F.state.version,Te=H.getParameters(_,F.state,he,B,G),Ie=H.getProgramCacheKey(Te),De=Q.programs;Q.environment=_.isMeshStandardMaterial?B.environment:null,Q.fog=B.fog,Q.envMap=(_.isMeshStandardMaterial?xe:Me).get(_.envMap||Q.environment),Q.envMapRotation=Q.environment!==null&&_.envMap===null?B.environmentRotation:_.envMapRotation,De===void 0&&(_.addEventListener("dispose",ie),De=new Map,Q.programs=De);let Fe=De.get(Ie);if(Fe!==void 0){if(Q.currentProgram===Fe&&Q.lightsStateVersion===ye)return Gu(_,Te),Fe}else Te.uniforms=H.getUniforms(_),_.onBeforeCompile(Te,E),Fe=H.acquireProgram(Te,Ie),De.set(Ie,Fe),Q.uniforms=Te.uniforms;let Ne=Q.uniforms;return(!_.isShaderMaterial&&!_.isRawShaderMaterial||_.clipping===!0)&&(Ne.clippingPlanes=ue.uniform),Gu(_,Te),Q.needsLights=LA(_),Q.lightsStateVersion=ye,Q.needsLights&&(Ne.ambientLightColor.value=F.state.ambient,Ne.lightProbe.value=F.state.probe,Ne.directionalLights.value=F.state.directional,Ne.directionalLightShadows.value=F.state.directionalShadow,Ne.spotLights.value=F.state.spot,Ne.spotLightShadows.value=F.state.spotShadow,Ne.rectAreaLights.value=F.state.rectArea,Ne.ltc_1.value=F.state.rectAreaLTC1,Ne.ltc_2.value=F.state.rectAreaLTC2,Ne.pointLights.value=F.state.point,Ne.pointLightShadows.value=F.state.pointShadow,Ne.hemisphereLights.value=F.state.hemi,Ne.directionalShadowMap.value=F.state.directionalShadowMap,Ne.directionalShadowMatrix.value=F.state.directionalShadowMatrix,Ne.spotShadowMap.value=F.state.spotShadowMap,Ne.spotLightMatrix.value=F.state.spotLightMatrix,Ne.spotLightMap.value=F.state.spotLightMap,Ne.pointShadowMap.value=F.state.pointShadowMap,Ne.pointShadowMatrix.value=F.state.pointShadowMatrix),Q.currentProgram=Fe,Q.uniformsList=null,Fe}function ku(_){if(_.uniformsList===null){let B=_.currentProgram.getUniforms();_.uniformsList=Hs.seqWithValue(B.seq,_.uniforms)}return _.uniformsList}function Gu(_,B){let G=ne.get(_);G.outputColorSpace=B.outputColorSpace,G.batching=B.batching,G.batchingColor=B.batchingColor,G.instancing=B.instancing,G.instancingColor=B.instancingColor,G.instancingMorph=B.instancingMorph,G.skinning=B.skinning,G.morphTargets=B.morphTargets,G.morphNormals=B.morphNormals,G.morphColors=B.morphColors,G.morphTargetsCount=B.morphTargetsCount,G.numClippingPlanes=B.numClippingPlanes,G.numIntersection=B.numClipIntersection,G.vertexAlphas=B.vertexAlphas,G.vertexTangents=B.vertexTangents,G.toneMapping=B.toneMapping}function DA(_,B,G,Q,F){B.isScene!==!0&&(B=fe),q.resetTextureUnits();let he=B.fog,ye=Q.isMeshStandardMaterial?B.environment:null,Te=N===null?E.outputColorSpace:N.isXRRenderTarget===!0?N.texture.colorSpace:St,Ie=(Q.isMeshStandardMaterial?xe:Me).get(Q.envMap||ye),De=Q.vertexColors===!0&&!!G.attributes.color&&G.attributes.color.itemSize===4,Fe=!!G.attributes.tangent&&(!!Q.normalMap||Q.anisotropy>0),Ne=!!G.morphAttributes.position,$e=!!G.morphAttributes.normal,lt=!!G.morphAttributes.color,yt=nn;Q.toneMapped&&(N===null||N.isXRRenderTarget===!0)&&(yt=E.toneMapping);let At=G.morphAttributes.position||G.morphAttributes.normal||G.morphAttributes.color,ut=At!==void 0?At.length:0,Pe=ne.get(Q),mt=f.state.lights;if(Xe===!0&&(K===!0||_!==R)){let qt=_===R&&Q.id===x;ue.setState(Q,_,qt)}let tt=!1;Q.version===Pe.__version?(Pe.needsLights&&Pe.lightsStateVersion!==mt.state.version||Pe.outputColorSpace!==Te||F.isBatchedMesh&&Pe.batching===!1||!F.isBatchedMesh&&Pe.batching===!0||F.isBatchedMesh&&Pe.batchingColor===!0&&F.colorTexture===null||F.isBatchedMesh&&Pe.batchingColor===!1&&F.colorTexture!==null||F.isInstancedMesh&&Pe.instancing===!1||!F.isInstancedMesh&&Pe.instancing===!0||F.isSkinnedMesh&&Pe.skinning===!1||!F.isSkinnedMesh&&Pe.skinning===!0||F.isInstancedMesh&&Pe.instancingColor===!0&&F.instanceColor===null||F.isInstancedMesh&&Pe.instancingColor===!1&&F.instanceColor!==null||F.isInstancedMesh&&Pe.instancingMorph===!0&&F.morphTexture===null||F.isInstancedMesh&&Pe.instancingMorph===!1&&F.morphTexture!==null||Pe.envMap!==Ie||Q.fog===!0&&Pe.fog!==he||Pe.numClippingPlanes!==void 0&&(Pe.numClippingPlanes!==ue.numPlanes||Pe.numIntersection!==ue.numIntersection)||Pe.vertexAlphas!==De||Pe.vertexTangents!==Fe||Pe.morphTargets!==Ne||Pe.morphNormals!==$e||Pe.morphColors!==lt||Pe.toneMapping!==yt||Pe.morphTargetsCount!==ut)&&(tt=!0):(tt=!0,Pe.__version=Q.version);let $t=Pe.currentProgram;tt===!0&&($t=ia(Q,B,F));let ns=!1,ei=!1,js=!1,gt=$t.getUniforms(),oi=Pe.uniforms;if(Z.useProgram($t.program)&&(ns=!0,ei=!0,js=!0),Q.id!==x&&(x=Q.id,ei=!0),ns||R!==_){Z.buffers.depth.getReversed()&&_.reversedDepth!==!0&&(_._reversedDepth=!0,_.updateProjectionMatrix()),gt.setValue(M,"projectionMatrix",_.projectionMatrix),gt.setValue(M,"viewMatrix",_.matrixWorldInverse);let Xt=gt.map.cameraPosition;Xt!==void 0&&Xt.setValue(M,Ee.setFromMatrixPosition(_.matrixWorld)),L.logarithmicDepthBuffer&&gt.setValue(M,"logDepthBufFC",2/(Math.log(_.far+1)/Math.LN2)),(Q.isMeshPhongMaterial||Q.isMeshToonMaterial||Q.isMeshLambertMaterial||Q.isMeshBasicMaterial||Q.isMeshStandardMaterial||Q.isShaderMaterial)&&gt.setValue(M,"isOrthographic",_.isOrthographicCamera===!0),R!==_&&(R=_,ei=!0,js=!0)}if(F.isSkinnedMesh){gt.setOptional(M,F,"bindMatrix"),gt.setOptional(M,F,"bindMatrixInverse");let qt=F.skeleton;qt&&(qt.boneTexture===null&&qt.computeBoneTexture(),gt.setValue(M,"boneTexture",qt.boneTexture,q))}F.isBatchedMesh&&(gt.setOptional(M,F,"batchingTexture"),gt.setValue(M,"batchingTexture",F._matricesTexture,q),gt.setOptional(M,F,"batchingIdTexture"),gt.setValue(M,"batchingIdTexture",F._indirectTexture,q),gt.setOptional(M,F,"batchingColorTexture"),F._colorsTexture!==null&&gt.setValue(M,"batchingColorTexture",F._colorsTexture,q));let li=G.morphAttributes;if((li.position!==void 0||li.normal!==void 0||li.color!==void 0)&&le.update(F,G,$t),(ei||Pe.receiveShadow!==F.receiveShadow)&&(Pe.receiveShadow=F.receiveShadow,gt.setValue(M,"receiveShadow",F.receiveShadow)),Q.isMeshGouraudMaterial&&Q.envMap!==null&&(oi.envMap.value=Ie,oi.flipEnvMap.value=Ie.isCubeTexture&&Ie.isRenderTargetTexture===!1?-1:1),Q.isMeshStandardMaterial&&Q.envMap===null&&B.environment!==null&&(oi.envMapIntensity.value=B.environmentIntensity),ei&&(gt.setValue(M,"toneMappingExposure",E.toneMappingExposure),Pe.needsLights&&UA(oi,js),he&&Q.fog===!0&&$.refreshFogUniforms(oi,he),$.refreshMaterialUniforms(oi,Q,X,re,f.state.transmissionRenderTarget[_.id]),Hs.upload(M,ku(Pe),oi,q)),Q.isShaderMaterial&&Q.uniformsNeedUpdate===!0&&(Hs.upload(M,ku(Pe),oi,q),Q.uniformsNeedUpdate=!1),Q.isSpriteMaterial&&gt.setValue(M,"center",F.center),gt.setValue(M,"modelViewMatrix",F.modelViewMatrix),gt.setValue(M,"normalMatrix",F.normalMatrix),gt.setValue(M,"modelMatrix",F.matrixWorld),Q.isShaderMaterial||Q.isRawShaderMaterial){let qt=Q.uniformsGroups;for(let Xt=0,yl=qt.length;Xt<yl;Xt++){let In=qt[Xt];Ge.update(In,$t),Ge.bind(In,$t)}}return $t}function UA(_,B){_.ambientLightColor.needsUpdate=B,_.lightProbe.needsUpdate=B,_.directionalLights.needsUpdate=B,_.directionalLightShadows.needsUpdate=B,_.pointLights.needsUpdate=B,_.pointLightShadows.needsUpdate=B,_.spotLights.needsUpdate=B,_.spotLightShadows.needsUpdate=B,_.rectAreaLights.needsUpdate=B,_.hemisphereLights.needsUpdate=B}function LA(_){return _.isMeshLambertMaterial||_.isMeshToonMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isShadowMaterial||_.isShaderMaterial&&_.lights===!0}this.getActiveCubeFace=function(){return b},this.getActiveMipmapLevel=function(){return T},this.getRenderTarget=function(){return N},this.setRenderTargetTextures=function(_,B,G){let Q=ne.get(_);Q.__autoAllocateDepthBuffer=_.resolveDepthBuffer===!1,Q.__autoAllocateDepthBuffer===!1&&(Q.__useRenderToTexture=!1),ne.get(_.texture).__webglTexture=B,ne.get(_.depthTexture).__webglTexture=Q.__autoAllocateDepthBuffer?void 0:G,Q.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(_,B){let G=ne.get(_);G.__webglFramebuffer=B,G.__useDefaultFramebuffer=B===void 0};let BA=M.createFramebuffer();this.setRenderTarget=function(_,B=0,G=0){N=_,b=B,T=G;let Q=!0,F=null,he=!1,ye=!1;if(_){let Ie=ne.get(_);if(Ie.__useDefaultFramebuffer!==void 0)Z.bindFramebuffer(M.FRAMEBUFFER,null),Q=!1;else if(Ie.__webglFramebuffer===void 0)q.setupRenderTarget(_);else if(Ie.__hasExternalTextures)q.rebindTextures(_,ne.get(_.texture).__webglTexture,ne.get(_.depthTexture).__webglTexture);else if(_.depthBuffer){let Ne=_.depthTexture;if(Ie.__boundDepthTexture!==Ne){if(Ne!==null&&ne.has(Ne)&&(_.width!==Ne.image.width||_.height!==Ne.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");q.setupDepthRenderbuffer(_)}}let De=_.texture;(De.isData3DTexture||De.isDataArrayTexture||De.isCompressedArrayTexture)&&(ye=!0);let Fe=ne.get(_).__webglFramebuffer;_.isWebGLCubeRenderTarget?(Array.isArray(Fe[B])?F=Fe[B][G]:F=Fe[B],he=!0):_.samples>0&&q.useMultisampledRTT(_)===!1?F=ne.get(_).__webglMultisampledFramebuffer:Array.isArray(Fe)?F=Fe[G]:F=Fe,C.copy(_.viewport),O.copy(_.scissor),W=_.scissorTest}else C.copy(ge).multiplyScalar(X).floor(),O.copy(Be).multiplyScalar(X).floor(),W=Ue;if(G!==0&&(F=BA),Z.bindFramebuffer(M.FRAMEBUFFER,F)&&Q&&Z.drawBuffers(_,F),Z.viewport(C),Z.scissor(O),Z.setScissorTest(W),he){let Ie=ne.get(_.texture);M.framebufferTexture2D(M.FRAMEBUFFER,M.COLOR_ATTACHMENT0,M.TEXTURE_CUBE_MAP_POSITIVE_X+B,Ie.__webglTexture,G)}else if(ye){let Ie=B;for(let De=0;De<_.textures.length;De++){let Fe=ne.get(_.textures[De]);M.framebufferTextureLayer(M.FRAMEBUFFER,M.COLOR_ATTACHMENT0+De,Fe.__webglTexture,G,Ie)}}else if(_!==null&&G!==0){let Ie=ne.get(_.texture);M.framebufferTexture2D(M.FRAMEBUFFER,M.COLOR_ATTACHMENT0,M.TEXTURE_2D,Ie.__webglTexture,G)}x=-1},this.readRenderTargetPixels=function(_,B,G,Q,F,he,ye,Te=0){if(!(_&&_.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ie=ne.get(_).__webglFramebuffer;if(_.isWebGLCubeRenderTarget&&ye!==void 0&&(Ie=Ie[ye]),Ie){Z.bindFramebuffer(M.FRAMEBUFFER,Ie);try{let De=_.textures[Te],Fe=De.format,Ne=De.type;if(!L.textureFormatReadable(Fe)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!L.textureTypeReadable(Ne)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}B>=0&&B<=_.width-Q&&G>=0&&G<=_.height-F&&(_.textures.length>1&&M.readBuffer(M.COLOR_ATTACHMENT0+Te),M.readPixels(B,G,Q,F,Ve.convert(Fe),Ve.convert(Ne),he))}finally{let De=N!==null?ne.get(N).__webglFramebuffer:null;Z.bindFramebuffer(M.FRAMEBUFFER,De)}}},this.readRenderTargetPixelsAsync=async function(_,B,G,Q,F,he,ye,Te=0){if(!(_&&_.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ie=ne.get(_).__webglFramebuffer;if(_.isWebGLCubeRenderTarget&&ye!==void 0&&(Ie=Ie[ye]),Ie)if(B>=0&&B<=_.width-Q&&G>=0&&G<=_.height-F){Z.bindFramebuffer(M.FRAMEBUFFER,Ie);let De=_.textures[Te],Fe=De.format,Ne=De.type;if(!L.textureFormatReadable(Fe))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!L.textureTypeReadable(Ne))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let $e=M.createBuffer();M.bindBuffer(M.PIXEL_PACK_BUFFER,$e),M.bufferData(M.PIXEL_PACK_BUFFER,he.byteLength,M.STREAM_READ),_.textures.length>1&&M.readBuffer(M.COLOR_ATTACHMENT0+Te),M.readPixels(B,G,Q,F,Ve.convert(Fe),Ve.convert(Ne),0);let lt=N!==null?ne.get(N).__webglFramebuffer:null;Z.bindFramebuffer(M.FRAMEBUFFER,lt);let yt=M.fenceSync(M.SYNC_GPU_COMMANDS_COMPLETE,0);return M.flush(),await Ad(M,yt,4),M.bindBuffer(M.PIXEL_PACK_BUFFER,$e),M.getBufferSubData(M.PIXEL_PACK_BUFFER,0,he),M.deleteBuffer($e),M.deleteSync(yt),he}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(_,B=null,G=0){let Q=Math.pow(2,-G),F=Math.floor(_.image.width*Q),he=Math.floor(_.image.height*Q),ye=B!==null?B.x:0,Te=B!==null?B.y:0;q.setTexture2D(_,0),M.copyTexSubImage2D(M.TEXTURE_2D,G,0,0,ye,Te,F,he),Z.unbindTexture()};let FA=M.createFramebuffer(),OA=M.createFramebuffer();this.copyTextureToTexture=function(_,B,G=null,Q=null,F=0,he=null){he===null&&(F!==0?(Rs("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),he=F,F=0):he=0);let ye,Te,Ie,De,Fe,Ne,$e,lt,yt,At=_.isCompressedTexture?_.mipmaps[he]:_.image;if(G!==null)ye=G.max.x-G.min.x,Te=G.max.y-G.min.y,Ie=G.isBox3?G.max.z-G.min.z:1,De=G.min.x,Fe=G.min.y,Ne=G.isBox3?G.min.z:0;else{let li=Math.pow(2,-F);ye=Math.floor(At.width*li),Te=Math.floor(At.height*li),_.isDataArrayTexture?Ie=At.depth:_.isData3DTexture?Ie=Math.floor(At.depth*li):Ie=1,De=0,Fe=0,Ne=0}Q!==null?($e=Q.x,lt=Q.y,yt=Q.z):($e=0,lt=0,yt=0);let ut=Ve.convert(B.format),Pe=Ve.convert(B.type),mt;B.isData3DTexture?(q.setTexture3D(B,0),mt=M.TEXTURE_3D):B.isDataArrayTexture||B.isCompressedArrayTexture?(q.setTexture2DArray(B,0),mt=M.TEXTURE_2D_ARRAY):(q.setTexture2D(B,0),mt=M.TEXTURE_2D),M.pixelStorei(M.UNPACK_FLIP_Y_WEBGL,B.flipY),M.pixelStorei(M.UNPACK_PREMULTIPLY_ALPHA_WEBGL,B.premultiplyAlpha),M.pixelStorei(M.UNPACK_ALIGNMENT,B.unpackAlignment);let tt=M.getParameter(M.UNPACK_ROW_LENGTH),$t=M.getParameter(M.UNPACK_IMAGE_HEIGHT),ns=M.getParameter(M.UNPACK_SKIP_PIXELS),ei=M.getParameter(M.UNPACK_SKIP_ROWS),js=M.getParameter(M.UNPACK_SKIP_IMAGES);M.pixelStorei(M.UNPACK_ROW_LENGTH,At.width),M.pixelStorei(M.UNPACK_IMAGE_HEIGHT,At.height),M.pixelStorei(M.UNPACK_SKIP_PIXELS,De),M.pixelStorei(M.UNPACK_SKIP_ROWS,Fe),M.pixelStorei(M.UNPACK_SKIP_IMAGES,Ne);let gt=_.isDataArrayTexture||_.isData3DTexture,oi=B.isDataArrayTexture||B.isData3DTexture;if(_.isDepthTexture){let li=ne.get(_),qt=ne.get(B),Xt=ne.get(li.__renderTarget),yl=ne.get(qt.__renderTarget);Z.bindFramebuffer(M.READ_FRAMEBUFFER,Xt.__webglFramebuffer),Z.bindFramebuffer(M.DRAW_FRAMEBUFFER,yl.__webglFramebuffer);for(let In=0;In<Ie;In++)gt&&(M.framebufferTextureLayer(M.READ_FRAMEBUFFER,M.COLOR_ATTACHMENT0,ne.get(_).__webglTexture,F,Ne+In),M.framebufferTextureLayer(M.DRAW_FRAMEBUFFER,M.COLOR_ATTACHMENT0,ne.get(B).__webglTexture,he,yt+In)),M.blitFramebuffer(De,Fe,ye,Te,$e,lt,ye,Te,M.DEPTH_BUFFER_BIT,M.NEAREST);Z.bindFramebuffer(M.READ_FRAMEBUFFER,null),Z.bindFramebuffer(M.DRAW_FRAMEBUFFER,null)}else if(F!==0||_.isRenderTargetTexture||ne.has(_)){let li=ne.get(_),qt=ne.get(B);Z.bindFramebuffer(M.READ_FRAMEBUFFER,FA),Z.bindFramebuffer(M.DRAW_FRAMEBUFFER,OA);for(let Xt=0;Xt<Ie;Xt++)gt?M.framebufferTextureLayer(M.READ_FRAMEBUFFER,M.COLOR_ATTACHMENT0,li.__webglTexture,F,Ne+Xt):M.framebufferTexture2D(M.READ_FRAMEBUFFER,M.COLOR_ATTACHMENT0,M.TEXTURE_2D,li.__webglTexture,F),oi?M.framebufferTextureLayer(M.DRAW_FRAMEBUFFER,M.COLOR_ATTACHMENT0,qt.__webglTexture,he,yt+Xt):M.framebufferTexture2D(M.DRAW_FRAMEBUFFER,M.COLOR_ATTACHMENT0,M.TEXTURE_2D,qt.__webglTexture,he),F!==0?M.blitFramebuffer(De,Fe,ye,Te,$e,lt,ye,Te,M.COLOR_BUFFER_BIT,M.NEAREST):oi?M.copyTexSubImage3D(mt,he,$e,lt,yt+Xt,De,Fe,ye,Te):M.copyTexSubImage2D(mt,he,$e,lt,De,Fe,ye,Te);Z.bindFramebuffer(M.READ_FRAMEBUFFER,null),Z.bindFramebuffer(M.DRAW_FRAMEBUFFER,null)}else oi?_.isDataTexture||_.isData3DTexture?M.texSubImage3D(mt,he,$e,lt,yt,ye,Te,Ie,ut,Pe,At.data):B.isCompressedArrayTexture?M.compressedTexSubImage3D(mt,he,$e,lt,yt,ye,Te,Ie,ut,At.data):M.texSubImage3D(mt,he,$e,lt,yt,ye,Te,Ie,ut,Pe,At):_.isDataTexture?M.texSubImage2D(M.TEXTURE_2D,he,$e,lt,ye,Te,ut,Pe,At.data):_.isCompressedTexture?M.compressedTexSubImage2D(M.TEXTURE_2D,he,$e,lt,At.width,At.height,ut,At.data):M.texSubImage2D(M.TEXTURE_2D,he,$e,lt,ye,Te,ut,Pe,At);M.pixelStorei(M.UNPACK_ROW_LENGTH,tt),M.pixelStorei(M.UNPACK_IMAGE_HEIGHT,$t),M.pixelStorei(M.UNPACK_SKIP_PIXELS,ns),M.pixelStorei(M.UNPACK_SKIP_ROWS,ei),M.pixelStorei(M.UNPACK_SKIP_IMAGES,js),he===0&&B.generateMipmaps&&M.generateMipmap(mt),Z.unbindTexture()},this.initRenderTarget=function(_){ne.get(_).__webglFramebuffer===void 0&&q.setupRenderTarget(_)},this.initTexture=function(_){_.isCubeTexture?q.setTextureCube(_,0):_.isData3DTexture?q.setTexture3D(_,0):_.isDataArrayTexture||_.isCompressedArrayTexture?q.setTexture2DArray(_,0):q.setTexture2D(_,0),Z.unbindTexture()},this.resetState=function(){b=0,T=0,N=null,Z.reset(),ve.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Mi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Je._getDrawingBufferColorSpace(e),t.unpackColorSpace=Je._getUnpackColorSpace()}};function rl(s,e=!1){let t=s[0].index!==null,i=new Set(Object.keys(s[0].attributes)),n=new Set(Object.keys(s[0].morphAttributes)),r={},a={},o=s[0].morphTargetsRelative,l=new at,c=0;for(let u=0;u<s.length;++u){let h=s[u],d=0;if(t!==(h.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let A in h.attributes){if(!i.has(A))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+'. All geometries must have compatible attributes; make sure "'+A+'" attribute exists among all geometries, or in none of them.'),null;r[A]===void 0&&(r[A]=[]),r[A].push(h.attributes[A]),d++}if(d!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". Make sure all geometries have the same number of attributes."),null;if(o!==h.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let A in h.morphAttributes){if(!n.has(A))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+".  .morphAttributes must be consistent throughout all geometries."),null;a[A]===void 0&&(a[A]=[]),a[A].push(h.morphAttributes[A])}if(e){let A;if(t)A=h.index.count;else if(h.attributes.position!==void 0)A=h.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,A,u),c+=A}}if(t){let u=0,h=[];for(let d=0;d<s.length;++d){let A=s[d].index;for(let m=0;m<A.count;++m)h.push(A.getX(m)+u);u+=s[d].attributes.position.count}l.setIndex(h)}for(let u in r){let h=jd(r[u]);if(!h)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" attribute."),null;l.setAttribute(u,h)}for(let u in a){let h=a[u][0].length;if(h===0)break;l.morphAttributes=l.morphAttributes||{},l.morphAttributes[u]=[];for(let d=0;d<h;++d){let A=[];for(let g=0;g<a[u].length;++g)A.push(a[u][g][d]);let m=jd(A);if(!m)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" morphAttribute."),null;l.morphAttributes[u].push(m)}}return l}function jd(s){let e,t,i,n=-1,r=0;for(let c=0;c<s.length;++c){let u=s[c];if(e===void 0&&(e=u.array.constructor),e!==u.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=u.itemSize),t!==u.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(i===void 0&&(i=u.normalized),i!==u.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(n===-1&&(n=u.gpuType),n!==u.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=u.count*t}let a=new e(r),o=new Ye(a,t,i),l=0;for(let c=0;c<s.length;++c){let u=s[c];if(u.isInterleavedBufferAttribute){let h=l/t;for(let d=0,A=u.count;d<A;d++)for(let m=0;m<t;m++){let g=u.getComponent(d,m);o.setComponent(d+h,m,g)}}else a.set(u.array,l);l+=u.count*t}return n!==void 0&&(o.gpuType=n),o}function Yc(s,e){if(e===Ic)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),s;if(e===Os||e===jr){let t=s.getIndex();if(t===null){let a=[],o=s.getAttribute("position");if(o!==void 0){for(let l=0;l<o.count;l++)a.push(l);s.setIndex(a),t=s.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),s}let i=t.count-2,n=[];if(e===Os)for(let a=1;a<=i;a++)n.push(t.getX(0)),n.push(t.getX(a)),n.push(t.getX(a+1));else for(let a=0;a<i;a++)a%2===0?(n.push(t.getX(a)),n.push(t.getX(a+1)),n.push(t.getX(a+2))):(n.push(t.getX(a+2)),n.push(t.getX(a+1)),n.push(t.getX(a)));n.length/3!==i&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");let r=s.clone();return r.setIndex(n),r.clearGroups(),r}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),s}var al=class extends Li{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new su(t)}),this.register(function(t){return new ru(t)}),this.register(function(t){return new fu(t)}),this.register(function(t){return new pu(t)}),this.register(function(t){return new mu(t)}),this.register(function(t){return new ou(t)}),this.register(function(t){return new lu(t)}),this.register(function(t){return new cu(t)}),this.register(function(t){return new uu(t)}),this.register(function(t){return new nu(t)}),this.register(function(t){return new hu(t)}),this.register(function(t){return new au(t)}),this.register(function(t){return new Au(t)}),this.register(function(t){return new du(t)}),this.register(function(t){return new tu(t)}),this.register(function(t){return new gu(t)}),this.register(function(t){return new Eu(t)})}load(e,t,i,n){let r=this,a;if(this.resourcePath!=="")a=this.resourcePath;else if(this.path!==""){let c=tn.extractUrlBase(e);a=tn.resolveURL(c,this.path)}else a=tn.extractUrlBase(e);this.manager.itemStart(e);let o=function(c){n?n(c):console.error(c),r.manager.itemError(e),r.manager.itemEnd(e)},l=new Ns(this.manager);l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(c){try{r.parse(c,a,function(u){t(u),r.manager.itemEnd(e)},o)}catch(u){o(u)}},i,o)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,i,n){let r,a={},o={},l=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===eA){try{a[Ke.KHR_BINARY_GLTF]=new vu(e)}catch(h){n&&n(h);return}r=JSON.parse(a[Ke.KHR_BINARY_GLTF].content)}else r=JSON.parse(l.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){n&&n(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let c=new Su(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let u=0;u<this.pluginCallbacks.length;u++){let h=this.pluginCallbacks[u](c);h.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),o[h.name]=h,a[h.name]=!0}if(r.extensionsUsed)for(let u=0;u<r.extensionsUsed.length;++u){let h=r.extensionsUsed[u],d=r.extensionsRequired||[];switch(h){case Ke.KHR_MATERIALS_UNLIT:a[h]=new iu;break;case Ke.KHR_DRACO_MESH_COMPRESSION:a[h]=new Mu(r,this.dracoLoader);break;case Ke.KHR_TEXTURE_TRANSFORM:a[h]=new yu;break;case Ke.KHR_MESH_QUANTIZATION:a[h]=new Ru;break;default:d.indexOf(h)>=0&&o[h]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+h+'".')}}c.setExtensions(a),c.setPlugins(o),c.parse(i,n)}parseAsync(e,t){let i=this;return new Promise(function(n,r){i.parse(e,t,n,r)})}};function Hv(){let s={};return{get:function(e){return s[e]},add:function(e,t){s[e]=t},remove:function(e){delete s[e]},removeAll:function(){s={}}}}var Ke={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},tu=class{constructor(e){this.parser=e,this.name=Ke.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let i=0,n=t.length;i<n;i++){let r=t[i];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,i="light:"+e,n=t.cache.get(i);if(n)return n;let r=t.json,l=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e],c,u=new Se(16777215);l.color!==void 0&&u.setRGB(l.color[0],l.color[1],l.color[2],St);let h=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new mn(u),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new kn(u),c.distance=h;break;case"spot":c=new $i(u),c.distance=h,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),Fi(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=t.createUniqueName(l.name||"light_"+e),n=Promise.resolve(c),t.cache.add(i,n),n}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,i=this.parser,r=i.json.nodes[e],o=(r.extensions&&r.extensions[this.name]||{}).light;return o===void 0?null:this._loadLight(o).then(function(l){return i._getNodeRef(t.cache,o,l)})}},iu=class{constructor(){this.name=Ke.KHR_MATERIALS_UNLIT}getMaterialType(){return si}extendParams(e,t,i){let n=[];e.color=new Se(1,1,1),e.opacity=1;let r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let a=r.baseColorFactor;e.color.setRGB(a[0],a[1],a[2],St),e.opacity=a[3]}r.baseColorTexture!==void 0&&n.push(i.assignTexture(e,"map",r.baseColorTexture,ft))}return Promise.all(n)}},nu=class{constructor(e){this.parser=e,this.name=Ke.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let n=this.parser.json.materials[e];if(!n.extensions||!n.extensions[this.name])return Promise.resolve();let r=n.extensions[this.name].emissiveStrength;return r!==void 0&&(t.emissiveIntensity=r),Promise.resolve()}},su=class{constructor(e){this.parser=e,this.name=Ke.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){let i=this.parser.json.materials[e];return!i.extensions||!i.extensions[this.name]?null:Ft}extendMaterialParams(e,t){let i=this.parser,n=i.json.materials[e];if(!n.extensions||!n.extensions[this.name])return Promise.resolve();let r=[],a=n.extensions[this.name];if(a.clearcoatFactor!==void 0&&(t.clearcoat=a.clearcoatFactor),a.clearcoatTexture!==void 0&&r.push(i.assignTexture(t,"clearcoatMap",a.clearcoatTexture)),a.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=a.clearcoatRoughnessFactor),a.clearcoatRoughnessTexture!==void 0&&r.push(i.assignTexture(t,"clearcoatRoughnessMap",a.clearcoatRoughnessTexture)),a.clearcoatNormalTexture!==void 0&&(r.push(i.assignTexture(t,"clearcoatNormalMap",a.clearcoatNormalTexture)),a.clearcoatNormalTexture.scale!==void 0)){let o=a.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new te(o,o)}return Promise.all(r)}},ru=class{constructor(e){this.parser=e,this.name=Ke.KHR_MATERIALS_DISPERSION}getMaterialType(e){let i=this.parser.json.materials[e];return!i.extensions||!i.extensions[this.name]?null:Ft}extendMaterialParams(e,t){let n=this.parser.json.materials[e];if(!n.extensions||!n.extensions[this.name])return Promise.resolve();let r=n.extensions[this.name];return t.dispersion=r.dispersion!==void 0?r.dispersion:0,Promise.resolve()}},au=class{constructor(e){this.parser=e,this.name=Ke.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){let i=this.parser.json.materials[e];return!i.extensions||!i.extensions[this.name]?null:Ft}extendMaterialParams(e,t){let i=this.parser,n=i.json.materials[e];if(!n.extensions||!n.extensions[this.name])return Promise.resolve();let r=[],a=n.extensions[this.name];return a.iridescenceFactor!==void 0&&(t.iridescence=a.iridescenceFactor),a.iridescenceTexture!==void 0&&r.push(i.assignTexture(t,"iridescenceMap",a.iridescenceTexture)),a.iridescenceIor!==void 0&&(t.iridescenceIOR=a.iridescenceIor),t.iridescenceThicknessRange===void 0&&(t.iridescenceThicknessRange=[100,400]),a.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessRange[0]=a.iridescenceThicknessMinimum),a.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessRange[1]=a.iridescenceThicknessMaximum),a.iridescenceThicknessTexture!==void 0&&r.push(i.assignTexture(t,"iridescenceThicknessMap",a.iridescenceThicknessTexture)),Promise.all(r)}},ou=class{constructor(e){this.parser=e,this.name=Ke.KHR_MATERIALS_SHEEN}getMaterialType(e){let i=this.parser.json.materials[e];return!i.extensions||!i.extensions[this.name]?null:Ft}extendMaterialParams(e,t){let i=this.parser,n=i.json.materials[e];if(!n.extensions||!n.extensions[this.name])return Promise.resolve();let r=[];t.sheenColor=new Se(0,0,0),t.sheenRoughness=0,t.sheen=1;let a=n.extensions[this.name];if(a.sheenColorFactor!==void 0){let o=a.sheenColorFactor;t.sheenColor.setRGB(o[0],o[1],o[2],St)}return a.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=a.sheenRoughnessFactor),a.sheenColorTexture!==void 0&&r.push(i.assignTexture(t,"sheenColorMap",a.sheenColorTexture,ft)),a.sheenRoughnessTexture!==void 0&&r.push(i.assignTexture(t,"sheenRoughnessMap",a.sheenRoughnessTexture)),Promise.all(r)}},lu=class{constructor(e){this.parser=e,this.name=Ke.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){let i=this.parser.json.materials[e];return!i.extensions||!i.extensions[this.name]?null:Ft}extendMaterialParams(e,t){let i=this.parser,n=i.json.materials[e];if(!n.extensions||!n.extensions[this.name])return Promise.resolve();let r=[],a=n.extensions[this.name];return a.transmissionFactor!==void 0&&(t.transmission=a.transmissionFactor),a.transmissionTexture!==void 0&&r.push(i.assignTexture(t,"transmissionMap",a.transmissionTexture)),Promise.all(r)}},cu=class{constructor(e){this.parser=e,this.name=Ke.KHR_MATERIALS_VOLUME}getMaterialType(e){let i=this.parser.json.materials[e];return!i.extensions||!i.extensions[this.name]?null:Ft}extendMaterialParams(e,t){let i=this.parser,n=i.json.materials[e];if(!n.extensions||!n.extensions[this.name])return Promise.resolve();let r=[],a=n.extensions[this.name];t.thickness=a.thicknessFactor!==void 0?a.thicknessFactor:0,a.thicknessTexture!==void 0&&r.push(i.assignTexture(t,"thicknessMap",a.thicknessTexture)),t.attenuationDistance=a.attenuationDistance||1/0;let o=a.attenuationColor||[1,1,1];return t.attenuationColor=new Se().setRGB(o[0],o[1],o[2],St),Promise.all(r)}},uu=class{constructor(e){this.parser=e,this.name=Ke.KHR_MATERIALS_IOR}getMaterialType(e){let i=this.parser.json.materials[e];return!i.extensions||!i.extensions[this.name]?null:Ft}extendMaterialParams(e,t){let n=this.parser.json.materials[e];if(!n.extensions||!n.extensions[this.name])return Promise.resolve();let r=n.extensions[this.name];return t.ior=r.ior!==void 0?r.ior:1.5,Promise.resolve()}},hu=class{constructor(e){this.parser=e,this.name=Ke.KHR_MATERIALS_SPECULAR}getMaterialType(e){let i=this.parser.json.materials[e];return!i.extensions||!i.extensions[this.name]?null:Ft}extendMaterialParams(e,t){let i=this.parser,n=i.json.materials[e];if(!n.extensions||!n.extensions[this.name])return Promise.resolve();let r=[],a=n.extensions[this.name];t.specularIntensity=a.specularFactor!==void 0?a.specularFactor:1,a.specularTexture!==void 0&&r.push(i.assignTexture(t,"specularIntensityMap",a.specularTexture));let o=a.specularColorFactor||[1,1,1];return t.specularColor=new Se().setRGB(o[0],o[1],o[2],St),a.specularColorTexture!==void 0&&r.push(i.assignTexture(t,"specularColorMap",a.specularColorTexture,ft)),Promise.all(r)}},du=class{constructor(e){this.parser=e,this.name=Ke.EXT_MATERIALS_BUMP}getMaterialType(e){let i=this.parser.json.materials[e];return!i.extensions||!i.extensions[this.name]?null:Ft}extendMaterialParams(e,t){let i=this.parser,n=i.json.materials[e];if(!n.extensions||!n.extensions[this.name])return Promise.resolve();let r=[],a=n.extensions[this.name];return t.bumpScale=a.bumpFactor!==void 0?a.bumpFactor:1,a.bumpTexture!==void 0&&r.push(i.assignTexture(t,"bumpMap",a.bumpTexture)),Promise.all(r)}},Au=class{constructor(e){this.parser=e,this.name=Ke.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){let i=this.parser.json.materials[e];return!i.extensions||!i.extensions[this.name]?null:Ft}extendMaterialParams(e,t){let i=this.parser,n=i.json.materials[e];if(!n.extensions||!n.extensions[this.name])return Promise.resolve();let r=[],a=n.extensions[this.name];return a.anisotropyStrength!==void 0&&(t.anisotropy=a.anisotropyStrength),a.anisotropyRotation!==void 0&&(t.anisotropyRotation=a.anisotropyRotation),a.anisotropyTexture!==void 0&&r.push(i.assignTexture(t,"anisotropyMap",a.anisotropyTexture)),Promise.all(r)}},fu=class{constructor(e){this.parser=e,this.name=Ke.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,i=t.json,n=i.textures[e];if(!n.extensions||!n.extensions[this.name])return null;let r=n.extensions[this.name],a=t.options.ktx2Loader;if(!a){if(i.extensionsRequired&&i.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,a)}},pu=class{constructor(e){this.parser=e,this.name=Ke.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,i=this.parser,n=i.json,r=n.textures[e];if(!r.extensions||!r.extensions[t])return null;let a=r.extensions[t],o=n.images[a.source],l=i.textureLoader;if(o.uri){let c=i.options.manager.getHandler(o.uri);c!==null&&(l=c)}return i.loadTextureImage(e,a.source,l)}},mu=class{constructor(e){this.parser=e,this.name=Ke.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,i=this.parser,n=i.json,r=n.textures[e];if(!r.extensions||!r.extensions[t])return null;let a=r.extensions[t],o=n.images[a.source],l=i.textureLoader;if(o.uri){let c=i.options.manager.getHandler(o.uri);c!==null&&(l=c)}return i.loadTextureImage(e,a.source,l)}},gu=class{constructor(e){this.name=Ke.EXT_MESHOPT_COMPRESSION,this.parser=e}loadBufferView(e){let t=this.parser.json,i=t.bufferViews[e];if(i.extensions&&i.extensions[this.name]){let n=i.extensions[this.name],r=this.parser.getDependency("buffer",n.buffer),a=this.parser.options.meshoptDecoder;if(!a||!a.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(o){let l=n.byteOffset||0,c=n.byteLength||0,u=n.count,h=n.byteStride,d=new Uint8Array(o,l,c);return a.decodeGltfBufferAsync?a.decodeGltfBufferAsync(u,h,d,n.mode,n.filter).then(function(A){return A.buffer}):a.ready.then(function(){let A=new ArrayBuffer(u*h);return a.decodeGltfBuffer(new Uint8Array(A),u,h,d,n.mode,n.filter),A})})}else return null}},Eu=class{constructor(e){this.name=Ke.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,i=t.nodes[e];if(!i.extensions||!i.extensions[this.name]||i.mesh===void 0)return null;let n=t.meshes[i.mesh];for(let c of n.primitives)if(c.mode!==fi.TRIANGLES&&c.mode!==fi.TRIANGLE_STRIP&&c.mode!==fi.TRIANGLE_FAN&&c.mode!==void 0)return null;let a=i.extensions[this.name].attributes,o=[],l={};for(let c in a)o.push(this.parser.getDependency("accessor",a[c]).then(u=>(l[c]=u,l[c])));return o.length<1?null:(o.push(this.parser.createNodeMesh(e)),Promise.all(o).then(c=>{let u=c.pop(),h=u.isGroup?u.children:[u],d=c[0].count,A=[];for(let m of h){let g=new Ze,p=new z,f=new kt,S=new z(1,1,1),y=new Mr(m.geometry,m.material,d);for(let E=0;E<d;E++)l.TRANSLATION&&p.fromBufferAttribute(l.TRANSLATION,E),l.ROTATION&&f.fromBufferAttribute(l.ROTATION,E),l.SCALE&&S.fromBufferAttribute(l.SCALE,E),y.setMatrixAt(E,g.compose(p,f,S));for(let E in l)if(E==="_COLOR_0"){let w=l[E];y.instanceColor=new fn(w.array,w.itemSize,w.normalized)}else E!=="TRANSLATION"&&E!=="ROTATION"&&E!=="SCALE"&&m.geometry.setAttribute(E,l[E]);pt.prototype.copy.call(y,m),this.parser.assignFinalMaterial(y),A.push(y)}return u.isGroup?(u.clear(),u.add(...A),u):A[0]}))}},eA="glTF",Yr=12,Jd={JSON:1313821514,BIN:5130562},vu=class{constructor(e){this.name=Ke.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,Yr),i=new TextDecoder;if(this.header={magic:i.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==eA)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let n=this.header.length-Yr,r=new DataView(e,Yr),a=0;for(;a<n;){let o=r.getUint32(a,!0);a+=4;let l=r.getUint32(a,!0);if(a+=4,l===Jd.JSON){let c=new Uint8Array(e,Yr+a,o);this.content=i.decode(c)}else if(l===Jd.BIN){let c=Yr+a;this.body=e.slice(c,c+o)}a+=o}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},Mu=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=Ke.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let i=this.json,n=this.dracoLoader,r=e.extensions[this.name].bufferView,a=e.extensions[this.name].attributes,o={},l={},c={};for(let u in a){let h=_u[u]||u.toLowerCase();o[h]=a[u]}for(let u in e.attributes){let h=_u[u]||u.toLowerCase();if(a[u]!==void 0){let d=i.accessors[e.attributes[u]],A=Gs[d.componentType];c[h]=A.name,l[h]=d.normalized===!0}}return t.getDependency("bufferView",r).then(function(u){return new Promise(function(h,d){n.decodeDracoFile(u,function(A){for(let m in A.attributes){let g=A.attributes[m],p=l[m];p!==void 0&&(g.normalized=p)}h(A)},o,c,St,d)})})}},yu=class{constructor(){this.name=Ke.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){return(t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0||(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),e.needsUpdate=!0),e}},Ru=class{constructor(){this.name=Ke.KHR_MESH_QUANTIZATION}},ol=class extends Ji{constructor(e,t,i,n){super(e,t,i,n)}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,n=this.valueSize,r=e*n*3+n;for(let a=0;a!==n;a++)t[a]=i[r+a];return t}interpolate_(e,t,i,n){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=o*2,c=o*3,u=n-t,h=(i-t)/u,d=h*h,A=d*h,m=e*c,g=m-c,p=-2*A+3*d,f=A-d,S=1-p,y=f-d+h;for(let E=0;E!==o;E++){let w=a[g+E+o],b=a[g+E+l]*u,T=a[m+E+o],N=a[m+E]*u;r[E]=S*w+y*b+p*T+f*N}return r}},kv=new kt,xu=class extends ol{interpolate_(e,t,i,n){let r=super.interpolate_(e,t,i,n);return kv.fromArray(r).normalize().toArray(r),r}},fi={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},Gs={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},Yd={9728:Pt,9729:xt,9984:Eo,9985:Ds,9986:Xn,9987:Qt},Kd={33071:wi,33648:vs,10497:Vi},Kc={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},_u={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},Rn={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},Gv={CUBICSPLINE:void 0,LINEAR:Pn,STEP:Nn},$c={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function Qv(s){return s.DefaultMaterial===void 0&&(s.DefaultMaterial=new Mt({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:ni})),s.DefaultMaterial}function ts(s,e,t){for(let i in t.extensions)s[i]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[i]=t.extensions[i])}function Fi(s,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(s.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function Wv(s,e,t){let i=!1,n=!1,r=!1;for(let c=0,u=e.length;c<u;c++){let h=e[c];if(h.POSITION!==void 0&&(i=!0),h.NORMAL!==void 0&&(n=!0),h.COLOR_0!==void 0&&(r=!0),i&&n&&r)break}if(!i&&!n&&!r)return Promise.resolve(s);let a=[],o=[],l=[];for(let c=0,u=e.length;c<u;c++){let h=e[c];if(i){let d=h.POSITION!==void 0?t.getDependency("accessor",h.POSITION):s.attributes.position;a.push(d)}if(n){let d=h.NORMAL!==void 0?t.getDependency("accessor",h.NORMAL):s.attributes.normal;o.push(d)}if(r){let d=h.COLOR_0!==void 0?t.getDependency("accessor",h.COLOR_0):s.attributes.color;l.push(d)}}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l)]).then(function(c){let u=c[0],h=c[1],d=c[2];return i&&(s.morphAttributes.position=u),n&&(s.morphAttributes.normal=h),r&&(s.morphAttributes.color=d),s.morphTargetsRelative=!0,s})}function Xv(s,e){if(s.updateMorphTargets(),e.weights!==void 0)for(let t=0,i=e.weights.length;t<i;t++)s.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(s.morphTargetInfluences.length===t.length){s.morphTargetDictionary={};for(let i=0,n=t.length;i<n;i++)s.morphTargetDictionary[t[i]]=i}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function jv(s){let e,t=s.extensions&&s.extensions[Ke.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+eu(t.attributes):e=s.indices+":"+eu(s.attributes)+":"+s.mode,s.targets!==void 0)for(let i=0,n=s.targets.length;i<n;i++)e+=":"+eu(s.targets[i]);return e}function eu(s){let e="",t=Object.keys(s).sort();for(let i=0,n=t.length;i<n;i++)e+=t[i]+":"+s[t[i]]+";";return e}function Iu(s){switch(s){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function Jv(s){return s.search(/\.jpe?g($|\?)/i)>0||s.search(/^data\:image\/jpeg/)===0?"image/jpeg":s.search(/\.webp($|\?)/i)>0||s.search(/^data\:image\/webp/)===0?"image/webp":s.search(/\.ktx2($|\?)/i)>0||s.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var Yv=new Ze,Su=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new Hv,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let i=!1,n=-1,r=!1,a=-1;if(typeof navigator<"u"){let o=navigator.userAgent;i=/^((?!chrome|android).)*safari/i.test(o)===!0;let l=o.match(/Version\/(\d+)/);n=i&&l?parseInt(l[1],10):-1,r=o.indexOf("Firefox")>-1,a=r?o.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||i&&n<17||r&&a<98?this.textureLoader=new Fr(this.options.manager):this.textureLoader=new Zr(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Ns(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let i=this,n=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(a){return a._markDefs&&a._markDefs()}),Promise.all(this._invokeAll(function(a){return a.beforeRoot&&a.beforeRoot()})).then(function(){return Promise.all([i.getDependencies("scene"),i.getDependencies("animation"),i.getDependencies("camera")])}).then(function(a){let o={scene:a[0][n.scene||0],scenes:a[0],animations:a[1],cameras:a[2],asset:n.asset,parser:i,userData:{}};return ts(r,o,n),Fi(o,n),Promise.all(i._invokeAll(function(l){return l.afterRoot&&l.afterRoot(o)})).then(function(){for(let l of o.scenes)l.updateMatrixWorld();e(o)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],i=this.json.meshes||[];for(let n=0,r=t.length;n<r;n++){let a=t[n].joints;for(let o=0,l=a.length;o<l;o++)e[a[o]].isBone=!0}for(let n=0,r=e.length;n<r;n++){let a=e[n];a.mesh!==void 0&&(this._addNodeRef(this.meshCache,a.mesh),a.skin!==void 0&&(i[a.mesh].isSkinnedMesh=!0)),a.camera!==void 0&&this._addNodeRef(this.cameraCache,a.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,i){if(e.refs[t]<=1)return i;let n=i.clone(),r=(a,o)=>{let l=this.associations.get(a);l!=null&&this.associations.set(o,l);for(let[c,u]of a.children.entries())r(u,o.children[c])};return r(i,n),n.name+="_instance_"+e.uses[t]++,n}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let i=0;i<t.length;i++){let n=e(t[i]);if(n)return n}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let i=[];for(let n=0;n<t.length;n++){let r=e(t[n]);r&&i.push(r)}return i}getDependency(e,t){let i=e+":"+t,n=this.cache.get(i);if(!n){switch(e){case"scene":n=this.loadScene(t);break;case"node":n=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":n=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":n=this.loadAccessor(t);break;case"bufferView":n=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":n=this.loadBuffer(t);break;case"material":n=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":n=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":n=this.loadSkin(t);break;case"animation":n=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":n=this.loadCamera(t);break;default:if(n=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!n)throw new Error("Unknown type: "+e);break}this.cache.add(i,n)}return n}getDependencies(e){let t=this.cache.get(e);if(!t){let i=this,n=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(n.map(function(r,a){return i.getDependency(e,a)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],i=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[Ke.KHR_BINARY_GLTF].body);let n=this.options;return new Promise(function(r,a){i.load(tn.resolveURL(t.uri,n.path),r,void 0,function(){a(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(i){let n=t.byteLength||0,r=t.byteOffset||0;return i.slice(r,r+n)})}loadAccessor(e){let t=this,i=this.json,n=this.json.accessors[e];if(n.bufferView===void 0&&n.sparse===void 0){let a=Kc[n.type],o=Gs[n.componentType],l=n.normalized===!0,c=new o(n.count*a);return Promise.resolve(new Ye(c,a,l))}let r=[];return n.bufferView!==void 0?r.push(this.getDependency("bufferView",n.bufferView)):r.push(null),n.sparse!==void 0&&(r.push(this.getDependency("bufferView",n.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",n.sparse.values.bufferView))),Promise.all(r).then(function(a){let o=a[0],l=Kc[n.type],c=Gs[n.componentType],u=c.BYTES_PER_ELEMENT,h=u*l,d=n.byteOffset||0,A=n.bufferView!==void 0?i.bufferViews[n.bufferView].byteStride:void 0,m=n.normalized===!0,g,p;if(A&&A!==h){let f=Math.floor(d/A),S="InterleavedBuffer:"+n.bufferView+":"+n.componentType+":"+f+":"+n.count,y=t.cache.get(S);y||(g=new c(o,f*A,n.count*A/u),y=new Is(g,A/u),t.cache.add(S,y)),p=new Ss(y,l,d%A/u,m)}else o===null?g=new c(n.count*l):g=new c(o,d,n.count*l),p=new Ye(g,l,m);if(n.sparse!==void 0){let f=Kc.SCALAR,S=Gs[n.sparse.indices.componentType],y=n.sparse.indices.byteOffset||0,E=n.sparse.values.byteOffset||0,w=new S(a[1],y,n.sparse.count*f),b=new c(a[2],E,n.sparse.count*l);o!==null&&(p=new Ye(p.array.slice(),p.itemSize,p.normalized)),p.normalized=!1;for(let T=0,N=w.length;T<N;T++){let x=w[T];if(p.setX(x,b[T*l]),l>=2&&p.setY(x,b[T*l+1]),l>=3&&p.setZ(x,b[T*l+2]),l>=4&&p.setW(x,b[T*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}p.normalized=m}return p})}loadTexture(e){let t=this.json,i=this.options,r=t.textures[e].source,a=t.images[r],o=this.textureLoader;if(a.uri){let l=i.manager.getHandler(a.uri);l!==null&&(o=l)}return this.loadTextureImage(e,r,o)}loadTextureImage(e,t,i){let n=this,r=this.json,a=r.textures[e],o=r.images[t],l=(o.uri||o.bufferView)+":"+a.sampler;if(this.textureCache[l])return this.textureCache[l];let c=this.loadImageSource(t,i).then(function(u){u.flipY=!1,u.name=a.name||o.name||"",u.name===""&&typeof o.uri=="string"&&o.uri.startsWith("data:image/")===!1&&(u.name=o.uri);let d=(r.samplers||{})[a.sampler]||{};return u.magFilter=Yd[d.magFilter]||xt,u.minFilter=Yd[d.minFilter]||Qt,u.wrapS=Kd[d.wrapS]||Vi,u.wrapT=Kd[d.wrapT]||Vi,u.generateMipmaps=!u.isCompressedTexture&&u.minFilter!==Pt&&u.minFilter!==xt,n.associations.set(u,{textures:e}),u}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(e,t){let i=this,n=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(h=>h.clone());let a=n.images[e],o=self.URL||self.webkitURL,l=a.uri||"",c=!1;if(a.bufferView!==void 0)l=i.getDependency("bufferView",a.bufferView).then(function(h){c=!0;let d=new Blob([h],{type:a.mimeType});return l=o.createObjectURL(d),l});else if(a.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");let u=Promise.resolve(l).then(function(h){return new Promise(function(d,A){let m=d;t.isImageBitmapLoader===!0&&(m=function(g){let p=new Ct(g);p.needsUpdate=!0,d(p)}),t.load(tn.resolveURL(h,r.path),m,void 0,A)})}).then(function(h){return c===!0&&o.revokeObjectURL(l),Fi(h,a),h.userData.mimeType=a.mimeType||Jv(a.uri),h}).catch(function(h){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),h});return this.sourceCache[e]=u,u}assignTexture(e,t,i,n){let r=this;return this.getDependency("texture",i.index).then(function(a){if(!a)return null;if(i.texCoord!==void 0&&i.texCoord>0&&(a=a.clone(),a.channel=i.texCoord),r.extensions[Ke.KHR_TEXTURE_TRANSFORM]){let o=i.extensions!==void 0?i.extensions[Ke.KHR_TEXTURE_TRANSFORM]:void 0;if(o){let l=r.associations.get(a);a=r.extensions[Ke.KHR_TEXTURE_TRANSFORM].extendTexture(a,o),r.associations.set(a,l)}}return n!==void 0&&(a.colorSpace=n),e[t]=a,a})}assignFinalMaterial(e){let t=e.geometry,i=e.material,n=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,a=t.attributes.normal===void 0;if(e.isPoints){let o="PointsMaterial:"+i.uuid,l=this.cache.get(o);l||(l=new zs,Jt.prototype.copy.call(l,i),l.color.copy(i.color),l.map=i.map,l.sizeAttenuation=!1,this.cache.add(o,l)),i=l}else if(e.isLine){let o="LineBasicMaterial:"+i.uuid,l=this.cache.get(o);l||(l=new ws,Jt.prototype.copy.call(l,i),l.color.copy(i.color),l.map=i.map,this.cache.add(o,l)),i=l}if(n||r||a){let o="ClonedMaterial:"+i.uuid+":";n&&(o+="derivative-tangents:"),r&&(o+="vertex-colors:"),a&&(o+="flat-shading:");let l=this.cache.get(o);l||(l=i.clone(),r&&(l.vertexColors=!0),a&&(l.flatShading=!0),n&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(o,l),this.associations.set(l,this.associations.get(i))),i=l}e.material=i}getMaterialType(){return Mt}loadMaterial(e){let t=this,i=this.json,n=this.extensions,r=i.materials[e],a,o={},l=r.extensions||{},c=[];if(l[Ke.KHR_MATERIALS_UNLIT]){let h=n[Ke.KHR_MATERIALS_UNLIT];a=h.getMaterialType(),c.push(h.extendParams(o,r,t))}else{let h=r.pbrMetallicRoughness||{};if(o.color=new Se(1,1,1),o.opacity=1,Array.isArray(h.baseColorFactor)){let d=h.baseColorFactor;o.color.setRGB(d[0],d[1],d[2],St),o.opacity=d[3]}h.baseColorTexture!==void 0&&c.push(t.assignTexture(o,"map",h.baseColorTexture,ft)),o.metalness=h.metallicFactor!==void 0?h.metallicFactor:1,o.roughness=h.roughnessFactor!==void 0?h.roughnessFactor:1,h.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(o,"metalnessMap",h.metallicRoughnessTexture)),c.push(t.assignTexture(o,"roughnessMap",h.metallicRoughnessTexture))),a=this._invokeOne(function(d){return d.getMaterialType&&d.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(d){return d.extendMaterialParams&&d.extendMaterialParams(e,o)})))}r.doubleSided===!0&&(o.side=_t);let u=r.alphaMode||$c.OPAQUE;if(u===$c.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,u===$c.MASK&&(o.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&a!==si&&(c.push(t.assignTexture(o,"normalMap",r.normalTexture)),o.normalScale=new te(1,1),r.normalTexture.scale!==void 0)){let h=r.normalTexture.scale;o.normalScale.set(h,h)}if(r.occlusionTexture!==void 0&&a!==si&&(c.push(t.assignTexture(o,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&a!==si){let h=r.emissiveFactor;o.emissive=new Se().setRGB(h[0],h[1],h[2],St)}return r.emissiveTexture!==void 0&&a!==si&&c.push(t.assignTexture(o,"emissiveMap",r.emissiveTexture,ft)),Promise.all(c).then(function(){let h=new a(o);return r.name&&(h.name=r.name),Fi(h,r),t.associations.set(h,{materials:e}),r.extensions&&ts(n,h,r),h})}createUniqueName(e){let t=ht.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,i=this.extensions,n=this.primitiveCache;function r(o){return i[Ke.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(o,t).then(function(l){return $d(l,o,t)})}let a=[];for(let o=0,l=e.length;o<l;o++){let c=e[o],u=jv(c),h=n[u];if(h)a.push(h.promise);else{let d;c.extensions&&c.extensions[Ke.KHR_DRACO_MESH_COMPRESSION]?d=r(c):d=$d(new at,c,t),n[u]={primitive:c,promise:d},a.push(d)}}return Promise.all(a)}loadMesh(e){let t=this,i=this.json,n=this.extensions,r=i.meshes[e],a=r.primitives,o=[];for(let l=0,c=a.length;l<c;l++){let u=a[l].material===void 0?Qv(this.cache):this.getDependency("material",a[l].material);o.push(u)}return o.push(t.loadGeometries(a)),Promise.all(o).then(function(l){let c=l.slice(0,l.length-1),u=l[l.length-1],h=[];for(let A=0,m=u.length;A<m;A++){let g=u[A],p=a[A],f,S=c[A];if(p.mode===fi.TRIANGLES||p.mode===fi.TRIANGLE_STRIP||p.mode===fi.TRIANGLE_FAN||p.mode===void 0)f=r.isSkinnedMesh===!0?new Er(g,S):new Oe(g,S),f.isSkinnedMesh===!0&&f.normalizeSkinWeights(),p.mode===fi.TRIANGLE_STRIP?f.geometry=Yc(f.geometry,jr):p.mode===fi.TRIANGLE_FAN&&(f.geometry=Yc(f.geometry,Os));else if(p.mode===fi.LINES)f=new yr(g,S);else if(p.mode===fi.LINE_STRIP)f=new Ln(g,S);else if(p.mode===fi.LINE_LOOP)f=new Rr(g,S);else if(p.mode===fi.POINTS)f=new xr(g,S);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+p.mode);Object.keys(f.geometry.morphAttributes).length>0&&Xv(f,r),f.name=t.createUniqueName(r.name||"mesh_"+e),Fi(f,r),p.extensions&&ts(n,f,p),t.assignFinalMaterial(f),h.push(f)}for(let A=0,m=h.length;A<m;A++)t.associations.set(h[A],{meshes:e,primitives:A});if(h.length===1)return r.extensions&&ts(n,h[0],r),h[0];let d=new Bt;r.extensions&&ts(n,d,r),t.associations.set(d,{meshes:e});for(let A=0,m=h.length;A<m;A++)d.add(h[A]);return d})}loadCamera(e){let t,i=this.json.cameras[e],n=i[i.type];if(!n){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return i.type==="perspective"?t=new Rt(jn.radToDeg(n.yfov),n.aspectRatio||1,n.znear||1,n.zfar||2e6):i.type==="orthographic"&&(t=new en(-n.xmag,n.xmag,n.ymag,-n.ymag,n.znear,n.zfar)),i.name&&(t.name=this.createUniqueName(i.name)),Fi(t,i),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],i=[];for(let n=0,r=t.joints.length;n<r;n++)i.push(this._loadNodeShallow(t.joints[n]));return t.inverseBindMatrices!==void 0?i.push(this.getDependency("accessor",t.inverseBindMatrices)):i.push(null),Promise.all(i).then(function(n){let r=n.pop(),a=n,o=[],l=[];for(let c=0,u=a.length;c<u;c++){let h=a[c];if(h){o.push(h);let d=new Ze;r!==null&&d.fromArray(r.array,c*16),l.push(d)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[c])}return new vr(o,l)})}loadAnimation(e){let t=this.json,i=this,n=t.animations[e],r=n.name?n.name:"animation_"+e,a=[],o=[],l=[],c=[],u=[];for(let h=0,d=n.channels.length;h<d;h++){let A=n.channels[h],m=n.samplers[A.sampler],g=A.target,p=g.node,f=n.parameters!==void 0?n.parameters[m.input]:m.input,S=n.parameters!==void 0?n.parameters[m.output]:m.output;g.node!==void 0&&(a.push(this.getDependency("node",p)),o.push(this.getDependency("accessor",f)),l.push(this.getDependency("accessor",S)),c.push(m),u.push(g))}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(l),Promise.all(c),Promise.all(u)]).then(function(h){let d=h[0],A=h[1],m=h[2],g=h[3],p=h[4],f=[];for(let y=0,E=d.length;y<E;y++){let w=d[y],b=A[y],T=m[y],N=g[y],x=p[y];if(w===void 0)continue;w.updateMatrix&&w.updateMatrix();let R=i._createAnimationTracks(w,b,T,N,x);if(R)for(let C=0;C<R.length;C++)f.push(R[C])}let S=new Br(r,void 0,f);return Fi(S,n),S})}createNodeMesh(e){let t=this.json,i=this,n=t.nodes[e];return n.mesh===void 0?null:i.getDependency("mesh",n.mesh).then(function(r){let a=i._getNodeRef(i.meshCache,n.mesh,r);return n.weights!==void 0&&a.traverse(function(o){if(o.isMesh)for(let l=0,c=n.weights.length;l<c;l++)o.morphTargetInfluences[l]=n.weights[l]}),a})}loadNode(e){let t=this.json,i=this,n=t.nodes[e],r=i._loadNodeShallow(e),a=[],o=n.children||[];for(let c=0,u=o.length;c<u;c++)a.push(i.getDependency("node",o[c]));let l=n.skin===void 0?Promise.resolve(null):i.getDependency("skin",n.skin);return Promise.all([r,Promise.all(a),l]).then(function(c){let u=c[0],h=c[1],d=c[2];d!==null&&u.traverse(function(A){A.isSkinnedMesh&&A.bind(d,Yv)});for(let A=0,m=h.length;A<m;A++)u.add(h[A]);return u})}_loadNodeShallow(e){let t=this.json,i=this.extensions,n=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let r=t.nodes[e],a=r.name?n.createUniqueName(r.name):"",o=[],l=n._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(e)});return l&&o.push(l),r.camera!==void 0&&o.push(n.getDependency("camera",r.camera).then(function(c){return n._getNodeRef(n.cameraCache,r.camera,c)})),n._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(e)}).forEach(function(c){o.push(c)}),this.nodeCache[e]=Promise.all(o).then(function(c){let u;if(r.isBone===!0?u=new bs:c.length>1?u=new Bt:c.length===1?u=c[0]:u=new pt,u!==c[0])for(let h=0,d=c.length;h<d;h++)u.add(c[h]);if(r.name&&(u.userData.name=r.name,u.name=a),Fi(u,r),r.extensions&&ts(i,u,r),r.matrix!==void 0){let h=new Ze;h.fromArray(r.matrix),u.applyMatrix4(h)}else r.translation!==void 0&&u.position.fromArray(r.translation),r.rotation!==void 0&&u.quaternion.fromArray(r.rotation),r.scale!==void 0&&u.scale.fromArray(r.scale);if(!n.associations.has(u))n.associations.set(u,{});else if(r.mesh!==void 0&&n.meshCache.refs[r.mesh]>1){let h=n.associations.get(u);n.associations.set(u,{...h})}return n.associations.get(u).nodes=e,u}),this.nodeCache[e]}loadScene(e){let t=this.extensions,i=this.json.scenes[e],n=this,r=new Bt;i.name&&(r.name=n.createUniqueName(i.name)),Fi(r,i),i.extensions&&ts(t,r,i);let a=i.nodes||[],o=[];for(let l=0,c=a.length;l<c;l++)o.push(n.getDependency("node",a[l]));return Promise.all(o).then(function(l){for(let u=0,h=l.length;u<h;u++)r.add(l[u]);let c=u=>{let h=new Map;for(let[d,A]of n.associations)(d instanceof Jt||d instanceof Ct)&&h.set(d,A);return u.traverse(d=>{let A=n.associations.get(d);A!=null&&h.set(d,A)}),h};return n.associations=c(r),r})}_createAnimationTracks(e,t,i,n,r){let a=[],o=e.name?e.name:e.uuid,l=[];Rn[r.path]===Rn.weights?e.traverse(function(d){d.morphTargetInfluences&&l.push(d.name?d.name:d.uuid)}):l.push(o);let c;switch(Rn[r.path]){case Rn.weights:c=Pi;break;case Rn.rotation:c=Di;break;case Rn.translation:case Rn.scale:c=Ui;break;default:switch(i.itemSize){case 1:c=Pi;break;case 2:case 3:default:c=Ui;break}break}let u=n.interpolation!==void 0?Gv[n.interpolation]:Pn,h=this._getArrayFromAccessor(i);for(let d=0,A=l.length;d<A;d++){let m=new c(l[d]+"."+Rn[r.path],t.array,h,u);n.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(m),a.push(m)}return a}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let i=Iu(t.constructor),n=new Float32Array(t.length);for(let r=0,a=t.length;r<a;r++)n[r]=t[r]*i;t=n}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(i){let n=this instanceof Di?xu:ol;return new n(this.times,this.values,this.getValueSize()/3,i)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function Kv(s,e,t){let i=e.attributes,n=new Gt;if(i.POSITION!==void 0){let o=t.json.accessors[i.POSITION],l=o.min,c=o.max;if(l!==void 0&&c!==void 0){if(n.set(new z(l[0],l[1],l[2]),new z(c[0],c[1],c[2])),o.normalized){let u=Iu(Gs[o.componentType]);n.min.multiplyScalar(u),n.max.multiplyScalar(u)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=e.targets;if(r!==void 0){let o=new z,l=new z;for(let c=0,u=r.length;c<u;c++){let h=r[c];if(h.POSITION!==void 0){let d=t.json.accessors[h.POSITION],A=d.min,m=d.max;if(A!==void 0&&m!==void 0){if(l.setX(Math.max(Math.abs(A[0]),Math.abs(m[0]))),l.setY(Math.max(Math.abs(A[1]),Math.abs(m[1]))),l.setZ(Math.max(Math.abs(A[2]),Math.abs(m[2]))),d.normalized){let g=Iu(Gs[d.componentType]);l.multiplyScalar(g)}o.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}n.expandByVector(o)}s.boundingBox=n;let a=new jt;n.getCenter(a.center),a.radius=n.min.distanceTo(n.max)/2,s.boundingSphere=a}function $d(s,e,t){let i=e.attributes,n=[];function r(a,o){return t.getDependency("accessor",a).then(function(l){s.setAttribute(o,l)})}for(let a in i){let o=_u[a]||a.toLowerCase();o in s.attributes||n.push(r(i[a],o))}if(e.indices!==void 0&&!s.index){let a=t.getDependency("accessor",e.indices).then(function(o){s.setIndex(o)});n.push(a)}return Je.workingColorSpace!==St&&"COLOR_0"in i&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${Je.workingColorSpace}" not supported.`),Fi(s,e),Kv(s,e,t),Promise.all(n).then(function(){return e.targets!==void 0?Wv(s,e.targets,t):s})}var tA={type:"change"},Tu={type:"start"},nA={type:"end"},ll=new Xi,iA=new ui,$v=Math.cos(70*jn.DEG2RAD),wt=new z,Kt=2*Math.PI,ct={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},bu=1e-6,cl=class extends Hr{constructor(e,t=null){super(e,t),this.state=ct.NONE,this.target=new z,this.cursor=new z,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:En.ROTATE,MIDDLE:En.DOLLY,RIGHT:En.PAN},this.touches={ONE:vn.ROTATE,TWO:vn.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this._lastPosition=new z,this._lastQuaternion=new kt,this._lastTargetPosition=new z,this._quat=new kt().setFromUnitVectors(e.up,new z(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new gn,this._sphericalDelta=new gn,this._scale=1,this._panOffset=new z,this._rotateStart=new te,this._rotateEnd=new te,this._rotateDelta=new te,this._panStart=new te,this._panEnd=new te,this._panDelta=new te,this._dollyStart=new te,this._dollyEnd=new te,this._dollyDelta=new te,this._dollyDirection=new z,this._mouse=new te,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=tM.bind(this),this._onPointerDown=eM.bind(this),this._onPointerUp=iM.bind(this),this._onContextMenu=cM.bind(this),this._onMouseWheel=rM.bind(this),this._onKeyDown=aM.bind(this),this._onTouchStart=oM.bind(this),this._onTouchMove=lM.bind(this),this._onMouseDown=nM.bind(this),this._onMouseMove=sM.bind(this),this._interceptControlDown=uM.bind(this),this._interceptControlUp=hM.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}connect(e){super.connect(e),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(tA),this.update(),this.state=ct.NONE}update(e=null){let t=this.object.position;wt.copy(t).sub(this.target),wt.applyQuaternion(this._quat),this._spherical.setFromVector3(wt),this.autoRotate&&this.state===ct.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let i=this.minAzimuthAngle,n=this.maxAzimuthAngle;isFinite(i)&&isFinite(n)&&(i<-Math.PI?i+=Kt:i>Math.PI&&(i-=Kt),n<-Math.PI?n+=Kt:n>Math.PI&&(n-=Kt),i<=n?this._spherical.theta=Math.max(i,Math.min(n,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(i+n)/2?Math.max(i,this._spherical.theta):Math.min(n,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let a=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=a!=this._spherical.radius}if(wt.setFromSpherical(this._spherical),wt.applyQuaternion(this._quatInverse),t.copy(this.target).add(wt),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let a=null;if(this.object.isPerspectiveCamera){let o=wt.length();a=this._clampDistance(o*this._scale);let l=o-a;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),r=!!l}else if(this.object.isOrthographicCamera){let o=new z(this._mouse.x,this._mouse.y,0);o.unproject(this.object);let l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=l!==this.object.zoom;let c=new z(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(o),this.object.updateMatrixWorld(),a=wt.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;a!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(a).add(this.object.position):(ll.origin.copy(this.object.position),ll.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(ll.direction))<$v?this.object.lookAt(this.target):(iA.setFromNormalAndCoplanarPoint(this.object.up,this.target),ll.intersectPlane(iA,this.target))))}else if(this.object.isOrthographicCamera){let a=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),a!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>bu||8*(1-this._lastQuaternion.dot(this.object.quaternion))>bu||this._lastTargetPosition.distanceToSquared(this.target)>bu?(this.dispatchEvent(tA),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e!==null?Kt/60*this.autoRotateSpeed*e:Kt/60/60*this.autoRotateSpeed}_getZoomScale(e){let t=Math.abs(e*.01);return Math.pow(.95,this.zoomSpeed*t)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,t){wt.setFromMatrixColumn(t,0),wt.multiplyScalar(-e),this._panOffset.add(wt)}_panUp(e,t){this.screenSpacePanning===!0?wt.setFromMatrixColumn(t,1):(wt.setFromMatrixColumn(t,0),wt.crossVectors(this.object.up,wt)),wt.multiplyScalar(e),this._panOffset.add(wt)}_pan(e,t){let i=this.domElement;if(this.object.isPerspectiveCamera){let n=this.object.position;wt.copy(n).sub(this.target);let r=wt.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*r/i.clientHeight,this.object.matrix),this._panUp(2*t*r/i.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/i.clientWidth,this.object.matrix),this._panUp(t*(this.object.top-this.object.bottom)/this.object.zoom/i.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(e,t){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let i=this.domElement.getBoundingClientRect(),n=e-i.left,r=t-i.top,a=i.width,o=i.height;this._mouse.x=n/a*2-1,this._mouse.y=-(r/o)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientX),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(Kt*this._rotateDelta.x/t.clientHeight),this._rotateUp(Kt*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let t=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(Kt*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),t=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(-Kt*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),t=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(Kt*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),t=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(-Kt*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),t=!0;break}t&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),i=.5*(e.pageX+t.x),n=.5*(e.pageY+t.y);this._rotateStart.set(i,n)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),i=.5*(e.pageX+t.x),n=.5*(e.pageY+t.y);this._panStart.set(i,n)}}_handleTouchStartDolly(e){let t=this._getSecondPointerPosition(e),i=e.pageX-t.x,n=e.pageY-t.y,r=Math.sqrt(i*i+n*n);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{let i=this._getSecondPointerPosition(e),n=.5*(e.pageX+i.x),r=.5*(e.pageY+i.y);this._rotateEnd.set(n,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(Kt*this._rotateDelta.x/t.clientHeight),this._rotateUp(Kt*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),i=.5*(e.pageX+t.x),n=.5*(e.pageY+t.y);this._panEnd.set(i,n)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){let t=this._getSecondPointerPosition(e),i=e.pageX-t.x,n=e.pageY-t.y,r=Math.sqrt(i*i+n*n);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let a=(e.pageX+t.x)*.5,o=(e.pageY+t.y)*.5;this._updateZoomParameters(a,o)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId){this._pointers.splice(t,1);return}}_isTrackingPointer(e){for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId)return!0;return!1}_trackPointer(e){let t=this._pointerPositions[e.pointerId];t===void 0&&(t=new te,this._pointerPositions[e.pointerId]=t),t.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){let t=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[t]}_customWheelEvent(e){let t=e.deltaMode,i={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(t){case 1:i.deltaY*=16;break;case 2:i.deltaY*=100;break}return e.ctrlKey&&!this._controlActive&&(i.deltaY*=10),i}};function eM(s){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(s.pointerId),this.domElement.addEventListener("pointermove",this._onPointerMove),this.domElement.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(s)&&(this._addPointer(s),s.pointerType==="touch"?this._onTouchStart(s):this._onMouseDown(s)))}function tM(s){this.enabled!==!1&&(s.pointerType==="touch"?this._onTouchMove(s):this._onMouseMove(s))}function iM(s){switch(this._removePointer(s),this._pointers.length){case 0:this.domElement.releasePointerCapture(s.pointerId),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(nA),this.state=ct.NONE;break;case 1:let e=this._pointers[0],t=this._pointerPositions[e];this._onTouchStart({pointerId:e,pageX:t.x,pageY:t.y});break}}function nM(s){let e;switch(s.button){case 0:e=this.mouseButtons.LEFT;break;case 1:e=this.mouseButtons.MIDDLE;break;case 2:e=this.mouseButtons.RIGHT;break;default:e=-1}switch(e){case En.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(s),this.state=ct.DOLLY;break;case En.ROTATE:if(s.ctrlKey||s.metaKey||s.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(s),this.state=ct.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(s),this.state=ct.ROTATE}break;case En.PAN:if(s.ctrlKey||s.metaKey||s.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(s),this.state=ct.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(s),this.state=ct.PAN}break;default:this.state=ct.NONE}this.state!==ct.NONE&&this.dispatchEvent(Tu)}function sM(s){switch(this.state){case ct.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(s);break;case ct.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(s);break;case ct.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(s);break}}function rM(s){this.enabled===!1||this.enableZoom===!1||this.state!==ct.NONE||(s.preventDefault(),this.dispatchEvent(Tu),this._handleMouseWheel(this._customWheelEvent(s)),this.dispatchEvent(nA))}function aM(s){this.enabled!==!1&&this._handleKeyDown(s)}function oM(s){switch(this._trackPointer(s),this._pointers.length){case 1:switch(this.touches.ONE){case vn.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(s),this.state=ct.TOUCH_ROTATE;break;case vn.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(s),this.state=ct.TOUCH_PAN;break;default:this.state=ct.NONE}break;case 2:switch(this.touches.TWO){case vn.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(s),this.state=ct.TOUCH_DOLLY_PAN;break;case vn.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(s),this.state=ct.TOUCH_DOLLY_ROTATE;break;default:this.state=ct.NONE}break;default:this.state=ct.NONE}this.state!==ct.NONE&&this.dispatchEvent(Tu)}function lM(s){switch(this._trackPointer(s),this.state){case ct.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(s),this.update();break;case ct.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(s),this.update();break;case ct.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(s),this.update();break;case ct.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(s),this.update();break;default:this.state=ct.NONE}}function cM(s){this.enabled!==!1&&s.preventDefault()}function uM(s){s.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function hM(s){s.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}var sA={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};var Si=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},dM=new en(-1,1,1,-1,0,1),wu=class extends at{constructor(){super(),this.setAttribute("position",new it([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new it([0,2,0,0,2,0],2))}},AM=new wu,xn=class{constructor(e){this._mesh=new Oe(AM,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,dM)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var Qs=class extends Si{constructor(e,t="tDiffuse"){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof vt?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=yn.clone(e.uniforms),this.material=new vt({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new xn(this.material)}render(e,t,i){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=i.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var Kr=class extends Si{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,i){let n=e.getContext(),r=e.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(n.REPLACE,n.REPLACE,n.REPLACE),r.buffers.stencil.setFunc(n.ALWAYS,a,4294967295),r.buffers.stencil.setClear(o),r.buffers.stencil.setLocked(!0),e.setRenderTarget(i),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(n.EQUAL,1,4294967295),r.buffers.stencil.setOp(n.KEEP,n.KEEP,n.KEEP),r.buffers.stencil.setLocked(!0)}},ul=class extends Si{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}};var hl=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let i=e.getSize(new te);this._width=i.width,this._height=i.height,t=new Vt(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:Ot}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new Qs(sA),this.copyPass.material.blending=ai,this.clock=new qr}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){e===void 0&&(e=this.clock.getDelta());let t=this.renderer.getRenderTarget(),i=!1;for(let n=0,r=this.passes.length;n<r;n++){let a=this.passes[n];if(a.enabled!==!1){if(a.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(n),a.render(this.renderer,this.writeBuffer,this.readBuffer,e,i),a.needsSwap){if(i){let o=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(o.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),l.setFunc(o.EQUAL,1,4294967295)}this.swapBuffers()}Kr!==void 0&&(a instanceof Kr?i=!0:a instanceof ul&&(i=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new te);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let i=this._width*this._pixelRatio,n=this._height*this._pixelRatio;this.renderTarget1.setSize(i,n),this.renderTarget2.setSize(i,n);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(i,n)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var dl=class extends Si{constructor(e,t,i=null,n=null,r=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=i,this.clearColor=n,this.clearAlpha=r,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new Se}render(e,t,i){let n=e.autoClear;e.autoClear=!1;let r,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(r=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:i),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(r),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=n}};var rA={name:"FXAAShader",uniforms:{tDiffuse:{value:null},resolution:{value:new te(1/1024,1/512)}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec2 resolution;
		varying vec2 vUv;

		#define EDGE_STEP_COUNT 6
		#define EDGE_GUESS 8.0
		#define EDGE_STEPS 1.0, 1.5, 2.0, 2.0, 2.0, 4.0
		const float edgeSteps[EDGE_STEP_COUNT] = float[EDGE_STEP_COUNT]( EDGE_STEPS );

		float _ContrastThreshold = 0.0312;
		float _RelativeThreshold = 0.063;
		float _SubpixelBlending = 1.0;

		vec4 Sample( sampler2D  tex2D, vec2 uv ) {

			return texture( tex2D, uv );

		}

		float SampleLuminance( sampler2D tex2D, vec2 uv ) {

			return dot( Sample( tex2D, uv ).rgb, vec3( 0.3, 0.59, 0.11 ) );

		}

		float SampleLuminance( sampler2D tex2D, vec2 texSize, vec2 uv, float uOffset, float vOffset ) {

			uv += texSize * vec2(uOffset, vOffset);
			return SampleLuminance(tex2D, uv);

		}

		struct LuminanceData {

			float m, n, e, s, w;
			float ne, nw, se, sw;
			float highest, lowest, contrast;

		};

		LuminanceData SampleLuminanceNeighborhood( sampler2D tex2D, vec2 texSize, vec2 uv ) {

			LuminanceData l;
			l.m = SampleLuminance( tex2D, uv );
			l.n = SampleLuminance( tex2D, texSize, uv,  0.0,  1.0 );
			l.e = SampleLuminance( tex2D, texSize, uv,  1.0,  0.0 );
			l.s = SampleLuminance( tex2D, texSize, uv,  0.0, -1.0 );
			l.w = SampleLuminance( tex2D, texSize, uv, -1.0,  0.0 );

			l.ne = SampleLuminance( tex2D, texSize, uv,  1.0,  1.0 );
			l.nw = SampleLuminance( tex2D, texSize, uv, -1.0,  1.0 );
			l.se = SampleLuminance( tex2D, texSize, uv,  1.0, -1.0 );
			l.sw = SampleLuminance( tex2D, texSize, uv, -1.0, -1.0 );

			l.highest = max( max( max( max( l.n, l.e ), l.s ), l.w ), l.m );
			l.lowest = min( min( min( min( l.n, l.e ), l.s ), l.w ), l.m );
			l.contrast = l.highest - l.lowest;
			return l;

		}

		bool ShouldSkipPixel( LuminanceData l ) {

			float threshold = max( _ContrastThreshold, _RelativeThreshold * l.highest );
			return l.contrast < threshold;

		}

		float DeterminePixelBlendFactor( LuminanceData l ) {

			float f = 2.0 * ( l.n + l.e + l.s + l.w );
			f += l.ne + l.nw + l.se + l.sw;
			f *= 1.0 / 12.0;
			f = abs( f - l.m );
			f = clamp( f / l.contrast, 0.0, 1.0 );

			float blendFactor = smoothstep( 0.0, 1.0, f );
			return blendFactor * blendFactor * _SubpixelBlending;

		}

		struct EdgeData {

			bool isHorizontal;
			float pixelStep;
			float oppositeLuminance, gradient;

		};

		EdgeData DetermineEdge( vec2 texSize, LuminanceData l ) {

			EdgeData e;
			float horizontal =
				abs( l.n + l.s - 2.0 * l.m ) * 2.0 +
				abs( l.ne + l.se - 2.0 * l.e ) +
				abs( l.nw + l.sw - 2.0 * l.w );
			float vertical =
				abs( l.e + l.w - 2.0 * l.m ) * 2.0 +
				abs( l.ne + l.nw - 2.0 * l.n ) +
				abs( l.se + l.sw - 2.0 * l.s );
			e.isHorizontal = horizontal >= vertical;

			float pLuminance = e.isHorizontal ? l.n : l.e;
			float nLuminance = e.isHorizontal ? l.s : l.w;
			float pGradient = abs( pLuminance - l.m );
			float nGradient = abs( nLuminance - l.m );

			e.pixelStep = e.isHorizontal ? texSize.y : texSize.x;

			if (pGradient < nGradient) {

				e.pixelStep = -e.pixelStep;
				e.oppositeLuminance = nLuminance;
				e.gradient = nGradient;

			} else {

				e.oppositeLuminance = pLuminance;
				e.gradient = pGradient;

			}

			return e;

		}

		float DetermineEdgeBlendFactor( sampler2D  tex2D, vec2 texSize, LuminanceData l, EdgeData e, vec2 uv ) {

			vec2 uvEdge = uv;
			vec2 edgeStep;
			if (e.isHorizontal) {

				uvEdge.y += e.pixelStep * 0.5;
				edgeStep = vec2( texSize.x, 0.0 );

			} else {

				uvEdge.x += e.pixelStep * 0.5;
				edgeStep = vec2( 0.0, texSize.y );

			}

			float edgeLuminance = ( l.m + e.oppositeLuminance ) * 0.5;
			float gradientThreshold = e.gradient * 0.25;

			vec2 puv = uvEdge + edgeStep * edgeSteps[0];
			float pLuminanceDelta = SampleLuminance( tex2D, puv ) - edgeLuminance;
			bool pAtEnd = abs( pLuminanceDelta ) >= gradientThreshold;

			for ( int i = 1; i < EDGE_STEP_COUNT && !pAtEnd; i++ ) {

				puv += edgeStep * edgeSteps[i];
				pLuminanceDelta = SampleLuminance( tex2D, puv ) - edgeLuminance;
				pAtEnd = abs( pLuminanceDelta ) >= gradientThreshold;

			}

			if ( !pAtEnd ) {

				puv += edgeStep * EDGE_GUESS;

			}

			vec2 nuv = uvEdge - edgeStep * edgeSteps[0];
			float nLuminanceDelta = SampleLuminance( tex2D, nuv ) - edgeLuminance;
			bool nAtEnd = abs( nLuminanceDelta ) >= gradientThreshold;

			for ( int i = 1; i < EDGE_STEP_COUNT && !nAtEnd; i++ ) {

				nuv -= edgeStep * edgeSteps[i];
				nLuminanceDelta = SampleLuminance( tex2D, nuv ) - edgeLuminance;
				nAtEnd = abs( nLuminanceDelta ) >= gradientThreshold;

			}

			if ( !nAtEnd ) {

				nuv -= edgeStep * EDGE_GUESS;

			}

			float pDistance, nDistance;
			if ( e.isHorizontal ) {

				pDistance = puv.x - uv.x;
				nDistance = uv.x - nuv.x;

			} else {

				pDistance = puv.y - uv.y;
				nDistance = uv.y - nuv.y;

			}

			float shortestDistance;
			bool deltaSign;
			if ( pDistance <= nDistance ) {

				shortestDistance = pDistance;
				deltaSign = pLuminanceDelta >= 0.0;

			} else {

				shortestDistance = nDistance;
				deltaSign = nLuminanceDelta >= 0.0;

			}

			if ( deltaSign == ( l.m - edgeLuminance >= 0.0 ) ) {

				return 0.0;

			}

			return 0.5 - shortestDistance / ( pDistance + nDistance );

		}

		vec4 ApplyFXAA( sampler2D  tex2D, vec2 texSize, vec2 uv ) {

			LuminanceData luminance = SampleLuminanceNeighborhood( tex2D, texSize, uv );
			if ( ShouldSkipPixel( luminance ) ) {

				return Sample( tex2D, uv );

			}

			float pixelBlend = DeterminePixelBlendFactor( luminance );
			EdgeData edge = DetermineEdge( texSize, luminance );
			float edgeBlend = DetermineEdgeBlendFactor( tex2D, texSize, luminance, edge, uv );
			float finalBlend = max( pixelBlend, edgeBlend );

			if (edge.isHorizontal) {

				uv.y += edge.pixelStep * finalBlend;

			} else {

				uv.x += edge.pixelStep * finalBlend;

			}

			return Sample( tex2D, uv );

		}

		void main() {

			gl_FragColor = ApplyFXAA( tDiffuse, resolution.xy, vUv );

		}`};var Al=class extends Qs{constructor(){super(rA)}setSize(e,t){this.material.uniforms.resolution.value.set(1/e,1/t)}};var $r={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};var fl=class extends Si{constructor(){super(),this.uniforms=yn.clone($r.uniforms),this.material=new Ur({name:$r.name,uniforms:this.uniforms,vertexShader:$r.vertexShader,fragmentShader:$r.fragmentShader}),this._fsQuad=new xn(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,i){this.uniforms.tDiffuse.value=i.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},Je.getTransfer(this._outputColorSpace)===nt&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===co?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===Ps?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===uo?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===ho?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===fo?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===po?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===Ao&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var fM=`
 varying vec2 vUv;
 void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}
`,pM=`
 varying vec2 vUv;
 uniform sampler2D source;
 uniform vec2 stepUV;
 uniform bool extract;
 vec3 sampleSource(vec2 uv){
  vec3 c=texture2D(source,uv).rgb;
  if(!extract)return c;
  // A saturated red emitter has a much lower luminance than white. Select
  // highlights by their peak before downsampling so thin red lenses survive.
  float peak=max(c.r,max(c.g,c.b));
  return c*smoothstep(1.05,2.75,peak);
 }
 void main(){
  vec2 a=stepUV,b=vec2(a.x,-a.y);
  vec3 taps=sampleSource(vUv+a)+sampleSource(vUv-a)+sampleSource(vUv+b)+sampleSource(vUv-b);
  if(extract){
   gl_FragColor=vec4(taps*.25,1.);
  }else{
   // Staggered ring avoids the square corners of a repeated box filter.
   vec2 x=vec2(a.x*1.72,0.),y=vec2(0.,a.y*1.72);
   vec3 ring=sampleSource(vUv+x)+sampleSource(vUv-x)+sampleSource(vUv+y)+sampleSource(vUv-y);
   gl_FragColor=vec4(.16*taps+.09*ring,1.);
  }
 }
`,mM=`
 uniform sampler2D haloNear;
 uniform sampler2D haloMid;
 uniform sampler2D haloWide;
 uniform sampler2D haloFar;
 uniform float glowStrength;
 // A gentle black toe and lens falloff ahead of the display transform.
 // Scale all primaries together so signal colours stay distinct.
 vec3 expose(vec3 rgb,vec2 uv){
  vec2 offset=uv-.5;
  float peak=max(rgb.r,max(rgb.g,rgb.b));
  float exposure=.79+.50*smoothstep(.018,.39,peak);
  return rgb*exposure*(1.-.37*dot(offset,offset));
 }
 // Independent channel compression can turn a hot amber LED yellow or
 // white. Blend toward a common highlight scale for saturated emitters.
 vec3 lampTone(vec3 rgb){
  float hi=max(rgb.r,max(rgb.g,rgb.b));
  float lo=min(rgb.r,min(rgb.g,rgb.b));
  float chroma=1.-lo/max(hi,.001);
  float preserve=.79*smoothstep(.62,3.2,hi)*smoothstep(.32,.9,chroma);
  vec3 lit=rgb*toneMappingExposure;
  return mix(ReinhardToneMapping(rgb),lit/(1.+hi*toneMappingExposure),preserve);
 }
 vec3 halo(vec2 uv){
  return .21*texture2D(haloNear,uv).rgb+.29*texture2D(haloMid,uv).rgb
        +.32*texture2D(haloWide,uv).rgb+.19*texture2D(haloFar,uv).rgb;
 }
`,pl=class extends fl{constructor(){super(),this.strength=.22,this.needsSwap=!0,this.levels=["haloNear","haloMid","haloWide","haloFar"].map(e=>{let t=new Vt(1,1,{type:Ot,depthBuffer:!1});return t.texture.name=e,this.uniforms[e]={value:t.texture},t}),this.uniforms.glowStrength={value:this.strength},this.material.fragmentShader=gM(this.material.fragmentShader),this.material.depthTest=!1,this.material.depthWrite=!1,this.filter=new vt({name:"HighlandLampFilter",depthTest:!1,depthWrite:!1,blending:ai,uniforms:{source:{value:null},stepUV:{value:new te},extract:{value:!0}},vertexShader:fM,fragmentShader:pM}),this.quad=new xn(this.filter)}setSize(e,t){for(let i of this.levels)e=Math.max(1,Math.ceil(e/2)),t=Math.max(1,Math.ceil(t/2)),i.setSize(e,t)}render(e,t,i){let n=this.filter.uniforms,r=i;for(let a of this.levels){n.source.value=r.texture,n.extract.value=r===i;let o=n.extract.value?.5:.83;n.stepUV.value.set(o/r.width,o/r.height),e.setRenderTarget(a),this.quad.render(e),r=a}this.uniforms.glowStrength.value=this.strength,super.render(e,t,i)}dispose(){for(let e of this.levels)e.dispose();this.filter.dispose(),this.quad.dispose(),super.dispose()}};function gM(s){let e="gl_FragColor = texture2D( tDiffuse, vUv );",t="ReinhardToneMapping( gl_FragColor.rgb )";if(!s.includes(e)||!s.includes(t))throw Error("The preview output shader has changed.");return s.replace("void main()",mM+`
void main()`).replace(t,"lampTone(gl_FragColor.rgb)").replace(e,e+`
 gl_FragColor.rgb=expose(gl_FragColor.rgb+glowStrength*halo(vUv),vUv);`)}var aA=`
 uniform vec2 aim;
 const float aperture=.115;
 const float reach=4.6;
 const float spread=.39;
 const float flatten=.34;
 float widthAt(float z){return aperture+spread*z;}
`,EM=aA+`
 varying vec3 local,world;
 void main(){
  // Map a unit box to the four sides and end caps of a truncated pyramid.
  float z=(.5-position.z)*reach;
  local=vec3(2.*position.xy*widthAt(z),z);
  vec2 offset=local.xy*vec2(1.,flatten)+aim*z;
  world=(modelMatrix*vec4(offset,-z,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }
`,vM=aA+`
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
`;function oA(){let s=new Bt,e=new Nt;s.name="Headlight scattering";for(let t=0;t<2;t++){let i=new vt({uniforms:{aim:{value:new te},energy:{value:new Se}},vertexShader:EM,fragmentShader:vM,transparent:!0,depthTest:!0,depthWrite:!1,blending:kr}),n=new Oe(e,i);n.frustumCulled=!1,n.visible=!1,s.add(n)}return{mesh:s,update(t,i){s.visible=i;for(let n=0;n<2;n++){let r=t[n],a=s.children[n];if(a.visible=i&&r.intensity>0,!a.visible)continue;let o=r.position,l=r.target.position,c=a.material.uniforms;a.position.copy(o),c.aim.value.set(l.x-o.x,l.y-o.y).divideScalar(o.z-l.z),c.energy.value.copy(r.color).multiplyScalar(.012*r.intensity/8)}}}}var zu=`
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
`;function lA(){let s=new vt({side:Dt,vertexShader:`
   varying vec3 positionInBay;
   void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    positionInBay=p.xyz;
    gl_Position=projectionMatrix*viewMatrix*p;
   }`,fragmentShader:`
   varying vec3 positionInBay;
   ${zu}
   void main(){
    vec3 ray=normalize(positionInBay-cameraPosition);
    float blur=clamp(.62*length(fwidth(positionInBay)),.018,.18);
    gl_FragColor=vec4(bay(cameraPosition,ray,blur),1.);
   }`}),e=new Oe(new Nt(22,10,26),s);return e.renderOrder=2,e.position.y=4.98,e.visible=!1,e}function cA(s,e){let t=new Vt(1,1,{type:Ot,generateMipmaps:!0,minFilter:Qt}),i=new Rt,n=new Un,r=new Ze,a=new Ze,o=new Ze,l=new z,c=new Se,u=[],h=new Hn(13952767,4606297);n.add(h),s.reflectionMap={value:t.texture},s.reflectionTransform={value:r},s.reflectionLod={value:0},s.reflectionWeight={value:0};let d=!1,A=!0,m,g,p,f,S=0;function y(T){let N=new Oe(new Nt(1.58,.26,4.16),new si({color:658446}));N.position.y=.27,n.add(N),T.root.traverse(x=>{if(!x.isMesh||x.userData.lamp)return;let R=x.material;if(!T.paintMaterials.includes(R)&&x.name!=="Highland_wheel_hardware"&&R.name!=="Tire1Mtl"&&R.name!=="Georimblurlfsub021Mtl"&&R.name!=="Geoextwindow0021Mtl")return;let C=new Oe(x.geometry,R);C.matrixAutoUpdate=!1,n.add(C),u.push({source:x,proxy:C})}),d=!0}function E(){for(let T=0;T<16;T++)if(Math.abs(a.elements[T]-o.elements[T])>1e-8)return!1;return!0}function w(T){let{rig:N,camera:x,renderer:R,controls:C,effectiveQuality:O}=T;if(!N||!T.environment)return;let W=(x.position.y-C.target.y)/x.position.distanceTo(C.target);if(s.reflectionWeight.value=1-jn.smoothstep(W,.55,.82),!s.reflectionWeight.value)return;d||y(N);let J=T.stage,Y=N.paintMaterials[0].color,j=N.parts.trunk.rotation.x,re=N.parts.mirrorL.rotation.y,X=N.parts.mirrorR.rotation.y,oe=T.canvas,ge=Math.min(.6,(O==="high"?480:O==="balanced"?320:192)/Math.max(oe.width,oe.height)),Be=Math.max(1,Math.round(oe.width*ge)),Ue=Math.max(1,Math.round(oe.height*ge));if(x.updateMatrixWorld(),a.multiplyMatrices(x.projectionMatrix,x.matrixWorldInverse),!A&&t.width===Be&&t.height===Ue&&E()&&J===m&&Y.equals(b)&&j===g&&re===p&&X===f)return;t.setSize(Be,Ue),s.reflectionLod.value=Math.max(0,Math.log2(Ue/128)),i.position.copy(x.position),i.position.y=2*e-x.position.y,l.copy(C.target),l.y=2*e-l.y,i.lookAt(l),i.updateMatrixWorld(),i.projectionMatrix.copy(x.projectionMatrix),i.projectionMatrixInverse.copy(x.projectionMatrixInverse),r.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse),n.environment=T.environment,n.environmentIntensity=T.scene.environmentIntensity,h.intensity=T.ambient.intensity,N.root.updateMatrixWorld();for(let{source:se,proxy:Ee}of u)Ee.visible=se.visible,Ee.matrix.copy(se.matrixWorld),Ee.matrixWorldNeedsUpdate=!0;let je=R.getRenderTarget(),Xe=R.getClearAlpha(),K=R.shadowMap.needsUpdate;R.getClearColor(c);try{R.shadowMap.needsUpdate=!1,R.setClearColor(0,0),R.setRenderTarget(t),R.render(n,i)}finally{R.setRenderTarget(je),R.setClearColor(c,Xe),R.shadowMap.needsUpdate=K}o.copy(a),m=J,b.copy(Y),g=j,p=re,f=X,A=!1,S++}let b=new Se;return{update:w,invalidate(){A=!0},dispose(){t.dispose();for(let{proxy:T}of u)n.remove(T);n.traverse(T=>{T.isMesh&&(T.geometry.dispose(),T.material.dispose())})},get updates(){return S}}}var MM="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";function uA(){let s=atob(MM),e=new Uint8Array(192*288),t=0;for(let n=0;n<s.length;n++){let r=s.charCodeAt(n);if(r)e[t++]=r;else{let a=s.charCodeAt(++n);e.fill(e[t-1],t,t+a),t+=a}}if(t!==e.length)throw Error("Invalid ground visibility map");let i=new Ri(e,192,288,Fs);return i.name="Highland ground visibility",i.magFilter=i.minFilter=xt,i.needsUpdate=!0,i}var yM=Ai.shadow.vertexShader.replace("void main()",`varying vec3 vWorld;
void main()`).replace("#include <worldpos_vertex>",`#include <worldpos_vertex>
 vWorld=(modelMatrix*vec4(transformed,1.)).xyz;`),RM=`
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
 ${zu}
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
 vec4 carImage(vec3 world,float rough){
  if(reflectionWeight==0.)return vec4(0.);
  vec4 q=reflectionTransform*vec4(world,1.);
  vec2 uv=.5+.5*q.xy/q.w;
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
   if(inGallery>.5){
    vec3 room=bay(vWorld,ray,.26);
    float edgeLight=exp2(-max(0.,min(11.-abs(p.x),13.-abs(p.y)))*1.46);
    c=vec3(.018,.022,.032)+fresnel*(room*.86+sky*.42)+wash*(.16*cone+edgeLight);
   }
   if(radius<9.){
    float fleck=footprint>=.034?0.:grain(p*73.)*(1.-smoothstep(.009,.034,footprint));
    float mottling=grain(p*1.1)*.53+grain(p*13.)*.46;
    float rough=mottling+.56*fleck;
    float visibility=contact(p)*mix(.76,1.,getShadowMask());
    float near=1.-smoothstep(6.,9.,radius);
    vec4 car=carImage(vWorld,rough-.05);
    vec3 reflected=car.rgb*(.11+1.25*fresnel);
    vec3 lit=pool(p+rough*.019)*near;
    c=mix(c,c*visibility*(1.-.71*car.a)+reflected,near)+lit*mix(visibility,1.,.25);
    c*=1.+near*(.19*rough+.12*fleck);
   }
   if(inGallery==0.)c=mix(c,horizon,smoothstep(6.,21.,radius));
  }
  gl_FragColor=vec4(c,1.);
 }
`;function hA(){let s=yn.merge([me.lights,{inGallery:{value:0},horizon:{value:new Se},night:{value:0},front:{value:new et(0,0,0,0)},back:{value:new te},turn:{value:new et(0,0,0,0)},reverseLight:{value:0},nosePosition:{value:new te(.65,-2.1)},reversePosition:{value:new te(.42,2.1)},rearPosition:{value:new te(.6,2.13)},rearSignalX:{value:.75},raisedBrake:{value:new et(0,0,0,0)}}]),e=-.006,t=cA(s,e);s.contactMap={value:uA()},s.studioAtlas={value:null};let i=new vt({name:"Highland studio floor",lights:!0,uniforms:s,vertexShader:yM,fragmentShader:RM}),n=new Oe(new ji(130,130),i);return n.renderOrder=1,n.rotation.x=-Math.PI/2,n.position.y=e,n.receiveShadow=!0,{mesh:n,reflection:t,setEnvironment(r){s.studioAtlas.value=r,t.invalidate()},dispose(){t.dispose(),s.contactMap.value.dispose()},stage(r,a,o){s.inGallery.value=o?1:0,s.night.value=r?1:o?.48:0,s.horizon.value.copy(a)},update(r,a,o){let l=a.lightingAnchors,c=a.usesFasciaTails(),u=c?l.fasciaTail[0]:l.tail[0];s.rearPosition.value.set(Math.abs(u.x),u.z),s.rearSignalX.value=c?.48:.76,s.nosePosition.value.set(Math.abs(l.headlights[0].x),l.headlights[0].z),s.reversePosition.value.set(Math.abs(l.reverse[0].x),l.reverse[0].z),s.front.value.set(o[0].intensity/8,o[1].intensity/8,r[4]||0,r[5]||0);let h=r[24]||0,d=s.raisedBrake.value;if(d.w=0,c&&h){let p=a.parts.trunk,f=l.tail[0],S=f.y-p.position.y,y=f.z-p.position.z,E=Math.cos(p.rotation.x),w=Math.sin(p.rotation.x);d.set(Math.abs(f.x),p.position.z+w*S+E*y,p.position.y+E*S-w*y,h*Math.max(0,E+.55*w))}let A=r[25]||0,m=r[26]||0,g=c?Math.max(A,m):0;c?s.back.value.set(g,g):s.back.value.set(Math.max(h,A),Math.max(h,m)),s.turn.value.set(r[12]||0,r[13]||0,r[22]||0,r[23]||0),s.reverseLight.value=r[27]||0}}}var fA=(s,e,t,i,n)=>{let r=[];for(let a of[-s,s])for(let o of[e,t])for(let l of[i,n])r.push({x:a,y:o,z:l});return r},xM=fA(1.1,0,2.03,-2.39,2.45),_M=fA(.86,.4,1.46,-1.13,1.35),dA=new WeakMap,pA=s=>Math.atan2(Math.sin(s),Math.cos(s)),AA={x:0,y:.72,z:0},bi={headlamp:{angles:[-.57,.19],x:-.65,y:.65,z:-2.025,width:.67,height:.31},taillamp:{angles:[Math.PI+.48,.14],x:-.59,y:.85,z:2.14,width:.5,height:.25},fascia:{angles:[Math.PI+.28,.11],x:-.45,y:.36,z:2.28,width:.37,height:.17},wheel:{angles:[-1.39,.075],x:-.805,y:.37,z:-1.482,width:.82,height:.8},port:{angles:[-1.86,.11],x:-.79,y:.94,z:1.928,width:.47,height:.39}};function Cu({angles:[s,e],x:t,...i}){return{...i,x:-t,angles:[-s,e]}}bi.rightHeadlamp=Cu(bi.headlamp);bi.rightTaillamp=Cu(bi.taillamp);bi.rightFascia=Cu(bi.fascia);var mA=8.5;function gA(s){return Object.prototype.hasOwnProperty.call(bi,s)?bi[s].angles:null}function EA(s,e,t,i){let{camera:n,controls:r,tween:a}=s,o=bi[s.view]||AA,l=1;if(o!==AA){let A=s.width>0&&s.height>0?s.width/s.height:1,m=Math.max(o.width/(.83*A),o.height/.73);l=Math.max(1,2*mA*Math.tan(n.fov*Math.PI/360)/m)}if(a?.detail){let{focus:A,t:m,lens:g}=a;r.target.set(A.x+(o.x-A.x)*m,A.y+(o.y-A.y)*m,A.z+(o.z-A.z)*m);let p=Math.min(1,Math.hypot(o.x-A.x,o.y-A.y,o.z-A.z)),f=1+(g-1)*(1-m)**4+(l-1)*m**4,S=g+(l-g)*m;l=S+(f-S)*p}else r.target.set(o.x,o.y,o.z);n.zoom!==l&&(n.zoom=l,n.updateProjectionMatrix());let{x:c,y:u,z:h}=r.target;r.minDistance=3.7+Math.hypot(c,u-.72,h),i=Math.max(r.minDistance,i);let d=i*Math.cos(t);n.position.set(c+d*Math.sin(e),u+i*Math.sin(t),h-d*Math.cos(e)),n.lookAt(r.target)}function gl(s,e){return-.7+(e||!Number.isFinite(s)?0:s*.12)}function Vu(s,e,t,i){let n=i==="cabin"?_M:s.rig?.fitPoints?.length?s.rig.fitPoints:xM,r=s.width>0&&s.height>0?s.width/s.height:1,a=s.camera.fov,o=i==="orbit";if(i){let p=dA.get(n);if(p&&p.preset===i&&p.aspect===r&&p.fov===a&&p.pitch===t&&(o||p.yaw===e))return p.radius}let l=1/Math.tan(a*Math.PI/360),c=l/(r*.89),u=l/.81,h=Math.sin(e),d=Math.cos(e),A=Math.sin(t),m=Math.cos(t),g=3.7;if(o){let p=Math.hypot(m,c),f=Math.abs(m-A*u),S=Math.abs(m+A*u);for(let y=0;y<n.length;y++){let E=n[y],w=E.y-.72,b=Math.sqrt(E.x*E.x+E.z*E.z);g=Math.max(g,w*A+b*p,w*(A+u*m)+b*f,w*(A-u*m)+b*S)}}else for(let p=0;p<n.length;p++){let f=n[p],S=f.y-.72,y=f.x*h-f.z*d,E=y*m+S*A;g=Math.max(g,E+Math.max(Math.abs(f.x*d+f.z*h)*c,Math.abs(S*m-y*A)*u))}return i&&dA.set(n,{preset:i,aspect:r,fov:a,pitch:t,yaw:e,radius:g}),g}function ml(s){let{view:e,yaw:t,pitch:i,zoom:n}=s;return bi[e]?mA/n:Math.max(3.7,Vu(s,t,i,e)/n)}function vA(s,e){let t={...s.controls.target},i=s.camera.position,n=s.camera.zoom,r=i.x-t.x,a=i.y-t.y,o=i.z-t.z,l=Math.hypot(r,o),c=Math.atan2(r,-o),u=Math.atan2(a,l),h=Math.hypot(l,a),d=!!bi[s.view]||n!==1||t.x!==0||t.y!==.72||t.z!==0;s.view==="orbit"&&(s.yaw=gl(s.last[1],s.reducedMotion.matches));let A=pA(s.yaw-c),m=s.reducedMotion.matches?0:Math.min(760,(d?490:280)+110*Math.hypot(A,s.pitch-u)),g=m&&!d?Math.min(1,h/Vu(s,c,u)):1;return{yaw:c,pitch:u,radius:h,turn:A,startScale:g,start:e,duration:m,detail:d,focus:t,lens:n,t:0}}function Nu(s,e){let t=s.tween;if(!t)return!1;let i=s.reducedMotion.matches;s.view==="orbit"&&(s.yaw=gl(s.last[1],i),t.turn+=pA(s.yaw-t.yaw-t.turn));let n=e-t.start;if(i||!t.duration||n>=t.duration)return s.tween=null,s.positionCamera(s.yaw,s.pitch,ml(s)),!1;let r=Math.max(0,n/t.duration),a=r*r*(3-2*r),o=t.yaw+t.turn*a,l=t.pitch+(s.pitch-t.pitch)*a,c=t.radius+(ml(s)-t.radius)*a;if(t.t=a,!t.detail&&s.view!=="cabin"){let u=t.startScale+(Math.min(1,1/s.zoom)-t.startScale)*a;c=Math.max(c,Vu(s,o,l)*u)}return s.positionCamera(o,l,c),!0}var MA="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JhMSEQAAAACMfTR9R0Q3R0QkQzNERENFRkNVVkRWVlQ2dZd3hol4iIeIuc//APAA8PkAEPAAAAAQAAAeDxEAAAAAAAEBACAAAgAAACAgAhABICEhMRAxEgAQMW05ISEwQSIiEiMiIiJSEQQRERBVUREmWVElVlEBAAAAABIjESEBAiIhAiQSEiMREyIhEiQiXj0yMjIiMjMkM0QzNDQzM0QzNERDRFVkXYWYiIj/mI+YmJmZqXaImruHe4eHiGf4nw8P8ADgaS4lJSQlRDMAAAAAAAAAAAAiEDIgEhUiFiIWMyQkIzNDQ0NDVNWGV1VFRENDQ3PXjJi46/iIiYmJiXi7eIiJOEQzNDQ0Q0REM0Q0I/8i/yI/P04+3p+rusvb/f5WT/S+X299j83dibuJ6v4PH/AA8GkuJSUlNUQ1EAEAAAAAAAAAIhEyIRIZIhgiFzMmIyNDQ0NDVGTVh2hVVUREQ0Nz1/yYv+/PiI//j/l/+3+Ijz9EMzQ0NENERDNENAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYFRTRUVFNMRGRjg4U0NlRUxFU1RURDQ0MzNDNDNDM0RERERERERETEpKTExERVRFTEzVTMvFpKRETMRNzMVFVNTETERERERFRERERERERURERESUW5TExERGxUZVQ0VFRGNIg1NFxVRkVERFRTREQzNDRDQzNERERERERERExERKTMrMVURVRExM1UysRErMRFRFTExcTLzFRERFVEREREREREREREREREm1ScyV/9iJmIeWuYbqmqrt7v/vj6w6NDMzI0Rk7zU0VEIkRFb/Vf/19feGZoi/v4r6j3f/+I95X3/vr5uu6eqvru79///cz/+/vNrf/8z97Nzfy8/+7//v+/q/+/r+/v7f3d2//7//qbzP+6/8qa+6//+r/6rc3q/8uKv8qvr//v+uifif//+P/4//////////////////v6qa+Ku5qbr6qmVv9mZneI//////r//f+/u5jvuq+PyM/Yz9/M+v3+//9v/+/t+Pf////5/d2I2P/////////4/6v///+7/6zf//////////////////////////////r4uvh6h3d3iHd3f4eIifafX2aPdf/29/f/7vj6nrqa7q+uqu6cvq7unq7jtjMzMzM0MzM3NzMzNDRPTlM0RCNDREQiJFRSQ1VET/Vf/2Vf/1X0/1b//1ZWb3Z171VWaG/vuPjmZI/+mfnv2JiIeIh/mdmYiYmZiZ6amZuqvK2eja6r3u6+7u7u7u7e6uqIruruquzuu+n7y6qLu6u7upuaurrvqvm2qmpauo6qXqRmZEu42IaOm7iPiqWZT62u2v2vqZmf/uNfVk6Kr+3t7tzm6Kp7zc9v//+un/6P///+//+P9f//////////////+umoiL6PqJ6m/P+pr/qf+qn6msrqmvrPupqq/s7O/8v8/u7u777+///v/7u//6v7/6+v+/+vr/////////////79vM3N3u7d3e7d3e7d7u7d7u7X9/f/h3n5jdybmdy5eorMt3+arJmqq5q+aLupb/qbm6+635qayfjdeGjc9t6H25zLvZjojfuMzMy/zM3d/P/fZmblVmVWZlZmZ3ZniId2holpZ5l3d//ab3Zn9/j/z6q+m+7/57vPi++87+yZu+6+vInc7r7NjP/O/P/8yv38/97///7f//7+7+7u/u////3v7/zZ56//////3//////7///////+/v//7///////7/////////////////////////////r6///5/////////5//n4////j////////v7///////////////////////////////////7////7r/////////+q////////uv///////6r///+vv//67///////P+7i/vLyIi8v3iL/8+8j4/MiLz/98jPOurq6q5rby9ysvP28zf/u32/V9r//S0//RNy9mrn5+J9bT3/4+21N/2329V2JmJl4+XeJh6iaqYepiIiZeYeenuq8zOndzc3c3dvbrtrp6cvM2s3d3czcnO2e7Ly8u8zbzO3bvNzcEREiIRERIiERERESERERjI00jUdUR0dEJENDRERDRUZDVVZEVldUNvX3d4b/f/iHj7///xDwAPH/ARDwAQAQEAABHg8RAAAQAAABAQEgEQIAAAAhIRIQASEyUzIQMSIAIEFvOjImMUEkJVIjVFIiVREEEREQVVERJllRJVdhAQAAAAASIhExAQIiIQIjEhIiERIiIRIjIm4/MjMyIkIzJDRFMzREMzREMzRUREVlZG32+IiIvPmL//if+fmPn/q//3v3iP9nj23dxudopn6G3dbnaF51fX3uh01GtLQzU0m7VVRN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3YuLi4yLi4zI7t7djXuImp2sqbvczNupm6uovbua2czNzMuKuqq8y9iei8ye28u7u7u7y7u7u7u7y/2/qHl5af9/h4mYm4iYuv+Pf7qpmIiYdoeYuLlvj4rLzM3N3LzLzMzMi8yIqsvM3MzMzNzczLvIzOvMu7z87uu+zLzLy+++bpmWaZZvb//////v/v6fZnnoZp9maZlm+f/2//+W/2mWh/7/7+vdzs7MzKqY7t7e7MzMrOruiazLd83N7O7rv6zbzszM3HzNzMzM3N3KXMbKxqfax8zFbHzMl6rK3N3MzNvN3Zu8ubnJmsnM3c3NjIjczYjcjYiMjIyMjYzM3d3dnLu5ucmay6uaiomJmrzLq5qKiYmau87Nzs7OzbrM3OzNzuzszLzc2qvMd+7r3Mut66zrzczM3GaalpaWlpaWlmlpaZaWlmlpaWlZaWlql3d3l3h4m3tnmbtolpaWlszMnJxmaZbMnpacnJycnJycjYubm3tnZmVmZmbWeaz93/3e3t7e3t7e35mZmZmZme2d2Z2dnZ2dnZ3q/+/u7p58iJiId3d3eHd3d3d3d3d3d3d3d3eHd3d3iHmIiYiMyd3cfMfH7c3Od3x8fMfd3c7Hzc7Nzc7Nzc7Ozr2Jd4d3d3eJqIiL676+vKysrKy8rL13d3d3d3fKeqfMenp6e3p7e6juzsx8ind3y7msz4eHebiqe3nprMuo/XiZnHmqe9l8Zma3jKqYynt3m5uHl6u5u5fNmWfoeZnrabp72Hxnx6+cynu3qoh6lod5mpy6l82qvOl5xqf9Z3a6qJ+/h5d5uat7acmru5j9eZnraLp6yIt3ZriJiZiriMjKionKqryK2JuKl66Yup6mrIjbZnf8+aird7uauXd5mYa+qXrIu7qbm3Z82Y93qIup+YuIm6i8u5iXvLuL2a+Yup2nq4i8d3j7qYiqiMu6uod5mpe9qorIurqbm4eL2a+IiNqtmaypzc26yr3bvJrMq6yozqrLrri9qs1reW6/rPv7jbeWabiq++ms2/1oqZ7rq3vanHnnt437r8t7u5qod3mYvsmqe9qsypue3a+I2ZyaurvcvJrcy7yqvLusqJy63IrbmtnMl2eWuqivz3h7moasupm7utyPhrn+pqqHvJl2Zsuo/5irt6yJapeGaO+bqoe8qru5yf2oZ5epiJ/PeIurl727qby73J+Xuf6mm4erqod2y5n/iKq4vJt7qJdo75uqiKu7u8rK/buol82pq8nL7Lyay8y8usu7mcr+t6yZzayLetnJmrq83NzLqZub9866mtnNzMzLuru8uZjLe/f/j4+p773crP6XTFRUZHZmZmZnZlZVZmZWVkVUZWZVVVVVRHNUd3ZlZlVmZkRFZmZERERFRGRmRkRkZkZkZlVlZmZmVmVmZ3Z3V1RWRVREU2VmZlVVVVZmVlVlVYVoR0REVHZnVmZDVEQzNENVVWd3ZmVVVVVVVWZVVoeXmGhmdndWRVVnaGY0NDRDQ+Xu3tfYl5na7vpfVWVldneXqbqbqrq7u7u7u/v/DwEA4A7+7uLu7g4Q7uHu7u59jX2ame6t/1VVZmZ3//8AHR4OHu7uDwAA4O7u7p53ubqbqaq7u7u7u+v//3+H5/+ZbGZXVVWlmvv//////63Mipm8vMzLysqazMzMzMvKzJm726qZz+//qZiIiJi7zO7/3tvY7/7ce4WVu9zd3cy77vzvzOz/y7q93ruq6O7N3O28jembiJ/537+uZpefuG9ld4ZJZGZWRUS0y6zJmY19Z2ZVVnaHmKm73r2r7bu6u8zd7t7dzMxYpGRp6d3NqbrdRSIiIl9lVWRENENDg5qamqq6u7qqqqq7d0gzZGZmQ0NmZmZVVURERFVVV4Vvd1dFdGVFRERVhYh4h3h3d3e4mblpVnd4h3eImam6y7vMzLyZub6Zy9vdzd3d3M3Mu/7s39/f//39/s6tiIrYjtiNRESI3dmeVeTpx8WfnZ1YptVY9Wg0JCMiMkQ0IhIhIhIRREEjEiFCM1YlUzVTRHVZVKSNjbwoIqjN2DTOhk782kSdiaTUOF/2b3hmbm53mVZm/4l4vIzuzJmpp7e1lbanqLrrhld1qL1lV3WOi9p7NIZHlrl5l7ur3efl5v7bO3NEVebjPtq+7u6eSFNVU1R06e6e7q4cMhEyMiNSJBMREREAAAAAAAAAAAAAAAAQEREBAAAQsbHunlRnZmZmRefunCERISFDRiIjYyMzM0NURfZrRXRH5+4yEhEBAAABAAAQERERERERERERADc0NWU0zo4V4T7uk3NDVHXea+hD3OXKm4RsMzExEBGzRP/n7uvvu55pd/jP2IeX5q6pq8vKa3ybeXeqy7yqqrvLvMycuYyamaiq3p2urplnXlZVRDRERFRlVlZX5u7u7u7u3t3d7u7ezay6vO3qmcm7qaqqqpqZqYl4l2dmqZq5u7u7u7u7u6uqu7u7u8vc3c27zMu7y7y6u7vbu9vMu7qZm3iru7u83e3t3v7//b3p3u7u3s3MvLvL3c/Nu7y7u7vL3cy7u6uqqqqpqaq7y9vNzs74/e2aeIbMu7yJeGdUX2ysq5qXeb7dy8y7vLu7qsyJjIyLa3p4eHiHmYlqnKqai6yIeJh35pmZZciYqbq5ua23mXtqp7a5imrdzbu8p3pmiqiL+eprZsfVRdX5fpaHmNuq2amqe7jYeMbYz9+tfjNETV1Eve+9ypndq6rZqatmeH1mzO3ph5novuu+vuvO7M7srq7qrure7c7Mqu7djMn7r7vuquvO/E9FmZm6zMtbRUVlhomZmanuaOZeZmZtbV1FM2ZmVkZENGNnZ6eq2urqeGZmd0QzIiIzY3Z2h3h4u8zMzLu7u6urq7urzMy6u/h42fiZvGa7tWxrZlVlRVvFVWd1RXVFNEMyREUzdHTMzMzMy7y7y8vdybqrnKdYRMe9zLu8usu7zcy8zIqJvby7u7u73Ny7u6vKvMvc7cvMzc3czJu7uru7mru7zMy8qevd3c3MzMzLz9/NVENERFVGZFZlmai7u4xWhqpnZZh5VmV2mczdnHja3b3L3czNzN3d3GzHzMzLm5pau8nMrKrKvKqsqaq6y6rKzMurqamqqeqIiIiIiIiIeHhVVUXEPNM93MPDVjMzMzMzY0RVX1V1d3ZGRERERDRDQ0RERDMzM3d3mYl5eHhbvLZVWelZVXNTdUQiIiIiM0s7y8M8OztDd4eIiJiIiHh4d1VZVVVVREREM2VPVERENTMzM0NDMzM0IjIzMzMzM0QzM1VEVDVlVPZnNZSZk3OUdFVVMzMzM/NVVVV3RDczMzNDRjV3h8w03dM9PUxEVVWJmJmZmIiJeHgzNDNDM0NERERERERERJmUb3VWM6pJOWZmZXQ2MzMzM1VERkU7PDzMs0tLMyIiIjIzQzQzQ0MjMzMzMzNERENTQ/ZERFRUMzQzM1VVREREVZVVeIeIiJiHiHh3d1lF6VlVd2iZmLmmdne2tTdTdUSIiIiIh4iIeHdVRUTFPNM83MOzRjUzMzNDRHRmdl9VVXVHRERENEMzM0RENEMzM2VERUV09lZnlaRkVVY1ozkzMzMzlEgpIiIiIsLDw8M8vLM0g3iZmZmJiIiId5ZVVVVVRUREVDP3VEVUVDMzNDRDNDNDQyMzMzMzM0NERHRnhmiGo7OkpHeXVZWeVTUiMzPz3P///9393/zMz8zMzM/87t3tzbt6+6bsrPpmdYa5/trt7u7d3c27qu/u3Yz6RFWWuL9WyM7M7Oznzu7/7u5lzu//7u/uVjQzM1Oth/RPfuXrvt3czLxZWEW+3s25iFfVVWb2+cjM3cy93t7eXVjX733n/uzeff/dbcacmKiqysiXhWSbuHfMdjw9XdVdTY05g9hNdairdYW6i1ela7jXZryZiaqqjHxZWLeJe8d8x9TUVd3V1ZkziN1Vh3WFuqqreFW5h3ttxoyZqKqahnWbuIjMhjw9XV1d1J04g9hdV6iqZYe6ileVe7jHyJeobcacubtZSLeJe0Xdx2zH4+LdRHWnq3dEmbu7lpe7m3lWTcuHfI19/d79/d3d3c3d7O7d3f3t7u7+7+/u393MzM7u/szMzMzd3czMzP/M3M3d7/7b29u7vb293dvbvczMzMzMzOzu7szMzMzczM3Nzc3Nzc3d3Nzc3Nzc3IyYmqqaiYirm6urm7m6urnM7uzs7Oyau7usm4p3dnZ2zN3d3YyLi4x83M133M2I3I2MzMzM7uzszMzuzMzMzszu7GZ3duV1dXV1V1dXXmdnZ7uIe3t7t7e3uMvMvN3Nvb29y8zMvN3M3M3MzN3szn58zMfOx8d3zHd87Hx8zMfc3bu9vMzMzMzczN3czN3c3NzMzc3d3Nzc3NzMzc3Nzc3d3NzMzc3N3czLzLu7u8x3fGdmh8yqq929vcu6ye7MzMzszszszszMvOzu7Iu4yMjHx8fIyMjI3d3diaqqq6qN2JyMWUi2iXvIfMjS0jXd3UNUh2dEmd26Wmi4u4hWuoaLiaq6q7p915yMWUi3iXtF3ch8x9LS3VNUd3dEmd26ami4u4hmyoeLiaqqqqvd2IhpWLaKi8iMydLS1dQ03XSFR0eZ3bpahri7eEW5hnuMjImqqqurfHzdd2lYtop7yHzI09LV1DXdNzeI3XSFulp2uKt4RbmHe4mqqquqjddZSLeJe8d8x9LTRd3dVGYziN1Uh7paaKi7eFa6hnucjKq6uox8u7tt1317esaLfdd919XU4+I07nSFqnpHdLe7y7x3qXhFuYd7ibq7u8zd1mZZSLeJi8h8yEXd4+LuRHWoq3dEeLu7y3x5qXpXTsuHfX19iMnLy8zm5V5eWEi3iYvIfMhF3eLi7kRUh6p6V4XHvLzLzKioq4jchk2ar6j5z7uru/qfmquHf2Z37t3edlhVR0VEU1RElPh4+a93dpWoelZFRVV3q37anK19Z3ap6u96eOm3q7ra3b2aqsu8y7yqy8us/4hnp2mXXruIVkRFhbhb+ap4Znbp3andqqq5zKbappdmrMiH3XYtLV1NXdNNV6irR0eZ3XaYy4tXlGu4x8j37f3P7O7u7u7u7u7e7d3d3d3d3e3e3e3u3t3e3t3dzqzJysms2trKrMrKyqzKysqsysrKrMrKyqzK2sqsysqqyqzKzMrKysq8y8t7VsyqrKyqzKysZbbLzMvLvMvLu8vMy8vMzMy8y8zLq9mtndnqva2trq3q2urb2p2d2trZ2OqNre7u6O7u7u7d7e7d3fPzIiIyNCLzhUR0Y1nu7p6ppqSjQ4l0ZTMiIiIiQ+Tu7u7u7u7e7Z6kMzIjMjIzM1RVRaRJSrSkm0pLSpSkRDIjIyMjIyMyI0pWR0ipM1tqpb/Lq+nu7r7Leqe7u7t5mIvu7unu7u7d3d3/LyIiMyVzWERUaSJD3e7u7p4SIj8yQ///7+/u7+7u7u//7v//T0MjEiEzIiIiIiIiIiIiIiIhEzHuJFLuJuXu5OQeIeFPREREQ0RERENERERDREREVFRUVFVVZUVFRVVlVVZlZXeIl4iam5ubupubm5u5qZuJmWapqqqqq0eFRkRVRURERDRDRERERESUiZu5m7maq7qZm5usu6mbm4qJh4dnVmWYaFZFREREM0NERERERJS6qqqqeVhGRUSJODMzM2eYNzMzMzMzQ0OjuLd7irp7ebebh+juj+d+SUWUZzVDNEQzMzMzMzMzQ2eYR0RGNTJEb2r0957+9+4qIyIiIiIyIzNDMyNTIiIiIiIiISIiIyIiIiIiIyXi+uc3IjMzbu9EIzMyIiIiIjIjIkMz023U1dfUPW29y23U1H1dXW1t1vX09URfX19fT19f/5WGVVhWZlZVVVVVV1dnaGhoeHiIiJmaqru8zNzc3N3d3d3MzVx1dXV2hra7y7ttVk9PT/T19fX19fX1X2l4WPV2Zv/2Zm95io+rq79lh+n/7m7u7uQzRDMzREQ0QzNENENEMzNE9EeHX/ZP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iKqqnZ2cnKurq5qZd3h4iIeIiIjY2dnYiIfHycnKysrKydnJ2tnamqjJypqpmZjY2NnJ2+k+REPDy9rbu7rKu6qqqrrKy9vaqqra2vrzzb28vLy8zc29vLy8vLxE/1VIZVRURERERGZmd2ZmVkVFRbT52nq3eKeXlpaWp8vrzurc3d3cze7u7u7u7u7u7u7u7u7u7s7NzMzczczMzMzM3dzNzMzczczc3d3dzM3MzMzMzMzMzNxcdJmIibqJu5qqioqKioiIqKioqIp+5ubm5m5u7taHaFWFVquZioqampqbyqzIjL6a7ufnfn7ojo7o6J6aSkVUVVVEREREVUREVFVUVWV2VXdVV1VWVWVXV1VEVFRVREREZUZEVGVVRVVlZVZVVFRERURlZ0REREV1Z3Z4mFdVVVVVVVZWWFhlZmZmZmZmZmZpaUlVVVVURVVVVERVVGWFmKaJqJiYiIqKioqKu+ns7OzszM7Ozt7b2729a2dlVoiKupy5qaq5qcvHepfMfHZ1m6iYu5hrxexO5E5UZqiqh2Z3zMzcrau8q9o+5UNNzezklZmbi8zMy8rMPOQ+3uVD7k5E5O5jXExOXleXqnhmd8zM3ay7fFaVeqiYqaq6usrI132XllbTbay4iMyH3U3i4nSFR0eZu7pqhrm7eEW5h3vVlKq7vLvrVu61uVjkbs3YRO5E3k3i4nV1qnpXdbe8zMyYqnhVuYeL1cTI59j+3en+/f///c3d3N3MzMzc7Ozd7d3u7Oze7d3u7+7u7u7u7u/u3czN3dzdzMzM///ff5aWdVln6e7u7u7u787M7M7M/P/u/u7u/v7MzOzOzPzM/M/PzGVnZYZIZnR2dIVmdnWWmZmJmJmZufvP//v7u7/P//vb3t3t3d3d3d1ex+ne3f7+7uzuzM/N///MzNzcZlVWVWb2f/f4u7+//7tVZWdlVmVlV2V2h1d3dcf8zs6eZ9mO7u5e5FvMzMzcvNvb7O7u7+/v/v7v//7N3d3NRO7u3u7u5J7Hu7y7zMzMy8vd3e7/3t7cvOv/vr3uzcvMy8ucu77v7u7d3d3d3d3dfYuNjY6envnMzMzd7d7u7f34aIZWV3Z2ZXdV/3X3b4aGVlZVZmV3d1d/7//P7v7O7v7uman+7v7v7/7u7v/u7u7v7v/PzMzt3d/v7O7unDvM7e7r297e7uvb3v7P3dz/3d7N/e67s0vlPMzDXl5MzDM7u7MrLLOzO8zDzOW+vMyp3O6abulqaKamhmZlaJvumm6qlmZqamlWhqbZ6+3r65re/u543N7Ovq7p3v6O17u9va3d3crNzLu7/Pz////PzMzMzMzPz//M/+/MzMzMzPzM3//PzLy8zMzLzMzMzMzMzMzPz//M/+/MzLy7u7vLy/z/////u7y7y+7d7t3u3u7v/u7u7u7u746Z5/7//+Xkh5+ZqZmZmX6Y+ZmZmpnMzMzMzMzMzMzM/f3NzczMzMzMzM//z8zMzMzMzMzMzMzMzMzMzMzdzc3MzMzMzMzczMzMzMzMzPz8zMzMzMzMzMzMzPz8/8zMzMzc/NzfdnmW397Nzdzd3c3d3e7M3uzc7Ozs7+7u/u7u7rvrvu/+zMzMzMzMzMzMzMzM3czMvMzMvb287szd3NzczMz8z8zP/+/v7u7+z8zM3d3u3s3d7t3t7OzO3uzO7N7NzN3M3c28zMzd3Nzd3d3d3d3dzMzMzMzMzPz8/+7u///f3P7fzMzMzN3t7u3tzd7u3d3d3dzN3N3u7N3d3czM7M7NzMzu3NzNzc3MzMzMzM3MzPvv7/7v/szMzMzM/My/vPzMu8zPzMvM7O/+z83Mz8zMzMzMz8y8vO//vLv8zMzM+/6/u8vM3M3MzMzdzMzMzMz/7u7u7u7/zPzu/+//7+7uzNzN7//vf7aZmZmZmZmZmWdr3MzNzb3Nzdzd3czd3dvc3NzMtrvLzMzMzMzMzMzMvL3d3d272t3MzLy7u8vc3NzNzczMzMzMzMzczczMzMzMzMz8/MzMzMy7zb3a3P///////+/v7+/v7+/v/v7////+/+//////7+/+/v7+/v7+///////dzMzc3d3Nzd3d3czM/u7u7u7u7v/u7e3e7e3e3MvL7Ovu7u7u7u7u7u7e3d3d7d3d3e3u/u//zM7t7u7u7+zu7u/svLzs7u7u3d3d3d3d7r7u3e7u7u7uvszM3M67u87u7v7+7//Mzuzu7u7v7e7uzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMz8/MzMzMzMzMzMzMzMzMzMzPvs/+7NvPvs/+79/83Pz8zMzMy8+8/MvMzMzMzMzubG1N3d3Xne3u7v787O3NzdfFd1VWdlVVVld1dmVWVmdlVm9o+/+/v7v39mt4fM7+zsl+ad6O7u/+7u7v79/+/v///v3s3MzOzc3Nz8/7+oXl7u7O7u7svLzMzNzMvNzbx5vFLObM3M3Mzb28vcu+3/3t7c7N7MzMzMzP7s7t3d3d3d3d3dvYeNjZ6e/pqt/7qv+uvr6+u+vr6vr/v7b2b/Zv/29mZvb/9m/2a7+////+/v7+/+/v7///+//8q/++vr6+u+vr6/v/z6Zv72bvZvb2/29vZu5m9u/v///u/v7+/+/v7v7//v/8u/+/vr6+u+vr+/v/zrb2buZu7m5mZubu5m/mbu/v/+/v7u7u7u7u/v7//vzNu/+/v7++u/v7+/v83Lr2buZu7m5mZubu5m/mr/z8/+/v7+/u7v7+/v7/z8zP/My8v7+/u/v7y8zM/Pb2btZu7m5mZubu5m/Wbuzs/Nzs7+/v7v7+zs3PzszO7sy7u7u8y7u8y87M7O/2/cZe3l5WVeXt1l/P/uzs/Mzb2+vs7r69zczPzsfv3MzPye7J/MzN73eNzMzNyIjI3MzMjYiNzMzNyIjH3MzMjYzOzOfe7t/u/u5sX9/u/+7l5UMzM4Nu537d/O/f3n3b5eTqx4ZURYVUTvd8zM3s3NzdzrNHf9V0n/5OXr3uvF3MyKR+T//3945v+ZbGZXVVWlqfz//////+3t2sbfZ//5iZiejbzu6d78ibu9q6np//+cqYqYiLnrzP6+7Y393s+9V4W529zdzb3r7P/OzO7Pq+vrvayKyqy8vMzLypqbqczMzMzMzMyKmVVvd4Z5NGZmRUTEy6zJmY19d2ZVZnaHmKm73b7Luuu7u8zc7t3dzMzLy8zMiZvrm8m77d3tzLvdzc2tmaqaqrq7qquqqrt3NzRkZmYzRGZmZlZVREREVWVVh29Ed2Z1VkVERESEiHiHaHaHeIe4uVhld3h3d4iZqbqLS0SaZs3unKpLXS0iIlL1VkU3RDMzNNqemoybmJna7bnumXnmZVVFRENDRFVmZXVl7u7u7t7d3e3u7t3Mqu66d5m6eWdqp2pqm5m//ou33c3LvKd6Zoqne7y8vIl4Z1RfbLyqmpeJyHx7i5zJq7u8vLy8vbx+t3iIeIeJmcqWmpp7bGZ+mZmKiId6mKm6ubm9y9zrqZy7qaqqqqqZqYp4Z3aWqpq5u7u7u7u7u6uqqrqqu8vc3c27y8u7u7u6qrvbutvMu7qZmoiru7y83e3u/u/d35vf3+7v7u7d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5GRVdWfuzn53eGbm5eVVVVXezu5VVURERERERERVVlZURFRERFSZl5h5iZmqu6q7qrv7vr+//P/M/Pz8/8z8/Py7u7u7u7u7RJlmZrpUmoh4h1WIVUTNhYVmRLullodnd2Y2Y3eIh4iImYiZiJmIme6Z+cmZnunumZ/p6Z+pmfme2ZnpnuiIiGd3d2ZmZmRENCMiMiJDZDQjIzIiMzNDREQzIyIiIjJDREQzQjMiRDMzMzNEIiIzREQzIiJDNCMiQzQiIoaJhoiImaqZqpmqmqqZqpmq7pnp7pm5qe6ZqanJmp7pqZ6e6ume6YiIZmZnZmZmdoeIh3d0RHd1iKeHRXdFVVVEVVVmVUV2hmVWZWSHmXhWhIdaeIasiKiGzMiomHhZeYaamYimqMqcypjseKzsyMvsyu7Mzu6Ht3i6hXaKhorMuMqKusxEZbtGVVVEVWS6VlVVVFVVVYy4XFyYm7xUVEVV28vN3d3d3Nyq25Vbq1Wrurq8WlXFulpVVaiFmpV1hru6uuzK6qmp7odm7qqZZ8arrLu8zb283NvczMupq9nu7M7LWodVpoaVVaZnVbZXZba3yv7u3d3+3p+9iIZ2uY7dzd3d3d3dzMzLvczdvZq8y8us3NzN/aZ6v7x7ZrfdzLyrrKmpq83My93dnKqavMvc3d3c3cvb/v1ulXa1ZWiFu7vLm9rZ2u7e/e/d3t3u7tru7u7/3u3d393qjatodma4+6r6uqa2mt3d3fnuqJu4m7mbZ/be3m5mdmbd7t3d7e2Nuru5u7y8vMvLy7u7u7u7e2Znx+7uzd7Nzbxnd3fbvezu7o6Xqpjb+trPzcu8rKzMy6yququsysu7u7vM3e///v/d27vNu8vL3Xd3u7vL3Yd3hoZqlrmWd6hWV3btbnZm1+67u7u7y7vMzKu8vLvLy9z8/u+9u93d7MzL3ezu7v7uzu2em6uIaIh3vburqpqZmZmqmZmqmamqqqqqqsrLzKq7uqqqqqqqmZqZqpmqq7zMvKqsmZmZmZmZmZmZmZmZmZmpqv///////qqq+qr5/v/NzLzc3u/fmZmZmZqZmZmpzczLy9yrq6q6zLu7y83LvsvL6+7t7q26ustr5rmJaKi7iHdmze7NrKqaqcvt7e7+7u6rq6qZmZmZqaqqqpqqmqqpu7u7vNu8uqqqmpqZqZmamZmpmqqqq5mZ+fn//5/6r7vZ/6+a37u7qquZmpm5qruqqpmpmbq7q7qruru73sy83cu8vMvK3ay0W3Z2ZlZ2dmVm3L3crdvMzaqrusvcy87Lq8vMvMzLupqZmampqqmqq6qqmrm8rbu7vZ75b/dn38xsV73Mzs3NzqqqmZmZVnWqqpqZqdqqqaqpraqamValvdvbzLzMu9zM25mZmZmZmZmZmZmZmZmZqqmpmZmZmZmZmZmZmZmZmZmZmZmZmar7/7+87P9vb3e62tyqqv//ulVViKrZzdrKmWa4hfjf7ty9qsvsWFhVVWaYucvNq6io2KyIeNzNrbqad2b/7u///7rd3M7f7f///5+ZmJiYmJiZmJmZmamqmqmame7Pu6ve3P+f7/1VloiYmJiYmImYmamZiYmYiZi429u7vcy+W1bd7Ozu/46ZmOj//u7d/v//n/+ZiYmJiYmZiZmJmZmZqpqZmZnehaiKiFVVupuYmururru728ysaNfMjKmsmaiI6u7JvLnbzdzNzIvp7u6u6ru7zt6nl7VVu7rM28zt676HybmbvdvMzbvXvM63aqfb7t7evdy6vs2m1syWmu/uz//O32yW281cZszMzI2GZmfN7c3MzLyceJd3eWVm3czMzN3u3nbmjmiGhWVmqIhmVd7d32ZmuMzL3M18d3aYl6eImc3s/J2ZmZiZiYnMvLyt2pmJiMe73Mvb3M3M3c3M3b6ru6qsu6rezNy93c3Nzd3c3c3czYyGZmhoaIaGhoaHh2h4zc3ciGZpzN3c3N3c3M3t3N3rvXh4eGh4iIeHaGhohmeIlubt3c3e7c3c7t3t3d3e3c3M/d+p3/3a+mZmZmZmZnd3h2eGeJiYeOh/d/d+h3dnZ2ZmZmZmZvfaapmJaIaGZmZmZmZmZmZmZmZmZmZmZrqr7prpib6ru6uGZ83MnJrN3KiJqK7ovre8uc3Mu97u7r56et68VeW8u7vM3Mysys3N3N3q27dre8d4m8ibm8zNu+yt6+7t3cvb7Ktmq+3crGn5/vvu7sz9lmvN3GXWzMzM7F1nZ2iGdYVVZWan2NzMzNzt7s7c3m12yMvMu4xnmHdYdmWFZmeYl/fe3ayqiM3s/K2YzMzNy7ysrdqrmYmJmZmIeESr3d6rTEfEfLneRHSMuN5ERLTdrETe7ctESjwzMzMzQzQzMzMzNEQzM0MzMzNDNDMzMzMzMzMzMzMzMzMzM0RERDMzMzNHNES7lLlJtElDNDMzQ7NLq6m1NENEM1M1QzQzMzMzQ6lLu0SbmrQ0MzNERLqpNVMzNDQzRMM1VTM1Mzy5qkg0M8O7iJqYRIt7RLtKZ1Oamkdzc5RZNVNTqXqXSESUmLeYdmd2dnZndpebuaqamaqquam4NESTiaiISlSIu4iamVS7q3g1palHdESINFnMSMgzhEi72u2N6u7e7t7NrNro76/p2Nbt3d7M7e1+Z4iqV3XKvMrNi8p6t7y9zYh3d3dERESEWERERFSI7M7Nzd3trt3JmYmIVVWHmplMRISIvMzM3Nzt7d3d3dzd3bvdzMzdrqu6rKq8zLy7rLvbqZm8253Kzd3t3t6rvdnKzOrb7t54ROtt51223N3bvtq73c2+zN3d26pf/16VufxV76+Iqpqqqqurq/l2h4iIePf/n5mZVpmtq5uZVl+vzby9qVrMlYX6nun53Mn9//93f19ER0fnfn5OdO5113/37d903a3f/d2ezFn3eIZ05HeEys2rh3ZEirjrq4hpaYZmZ2Y0ZER2N2N2d1SpmnlFmGtpi7u3uHtVt7u4qFNjVVZWZlVkVkQ0M2RmVWZFRDNENWZ2Y6RIZKpLt3SkVndXR1hIdXR3pERO6nSIR5enRPf0REend6d0+nr0NEQzc0czRGRoiIZ0Z0NGRERkRkUzNDNEQ2RUREM0NPRFMzQ+NTMzMzMzQzRET0RVTkRlRERERUVEQ0REREVVVERERFRFVFQ0NDMzRUVEREQzRFRElEOUOUZpNENUMzRUVEQz9ENFM+VDREQ0M0RERETkRfVERERkRJRJRVRkiIaGaGhmiIg2VEM0VEVVRDM0nO53REZkVlVoNURWRTRjmGaGlobMvN12d7u6fri7iYiMd6eYVp1diHf/939/iYn5+dxVzWRpSZyImJ/PXl1+XXd93Mm6REZWZWVVSDRWRESGhahmeKZpq5tdZqaKmMh4p4d6rZyZXeXmu8zd7v+7u7u7u+3u7u67u7u7+3bm7t79v7u7u7u7u7u7u7vt3t7MzLu7+2/d3czsZ+be7ahoeIZHMzQzNDRDQ0NDNDRERKTYuJeadoupNENV7W1YVUQzQ0RERERFREREc4p2eakzMzQzMzQzM0Njd4ZXlkdEY2U1Q8qMaKmXmUo0Q5Soqqu4eIZol4Z4hrl7u7vJQ5SYSENEyGuZQ0M0MzNDNEQzMzMziZiYmrmsm4lDo5p6qMmpq6s5QzOzjUM0NFRFRFRDRFVDi7yXvJmripqpQzRE5VZlNDM0mTlDNESjujpEtLqpq7mod6mZmbpaVGWFibvM3cqbmpmrrKvc28yLhZhJRESkmUNERER0h2iHx00zM8TENDN3iMjXREQ0iGiGV0RERERERERERERERERERERERFTERIl2SEQ0RERJRGRGZVdFRUREREREM0Te5OQ0M2eGeHZoh+dERTd4VURFVVVFRESppcu7nI28iZmIiHiIp6o7g5lEQ5mZqbq6qZi7VkREREREQ5OqSTNEREREVKSaudl7iXmpSUR0WERUVc2pzKutqKibmIiIiIiHiIh4eMlN1WZ4iIh4iGhERERERERzm7mZu5mqqZrbnJqpm6mpub2ZmauZmJmpu62qq8ubqbmaiauaqLmqm4qYmbmbu4uoq2febdZsVndVhaiYqpu7u5qrqYmYuqyZqZmaiYiJ+JqJ9////5mIiIj6f5iIiIiIiJmZmbuZh42IiImJmbmbqqq73LybiJiNzbyrqpqaiZuJiIiIiImIiIiIiZmZu5ububmZmaqKmaqZqKm5uenuy7qruZu6mJuZuLmJu4m5m5qJmamJqZmamompiYiZqbmrubqaq6mZqZmamqmpqpq6q6urq7uZqqqpusrL3O1oaMe7zd2Pdnb+5vfu/+9+hsxsRJp7qLq83Ny83e2+mqmZWUXKq8trmMvNXUTMzInJzMuJmMzb3bqZycw8RMmdiYk5hLuamXd5mdyul5qHmbibRERkVMTcy8y6eZjKzau6q72qmuytu8rNzczMzMzMrKmJmZmqmrmpu7qaq6mIiJiYmJmLiamqmJd5eJd3iZeHmpmamJiZiXiJmaqYqat6h4i6mouaq6qaiZqampmqmrqbmXdnuKl3eHd3iHeIurq6uqmZmlZ2ZmhXZ0a0RMtkZIhmV7qlVqa1S2REZsTEh6esZlRbpbprvFjm5nduW1g1NbVERmRFVrRFs0ZUQ2Zmd5hYUzUzVTNTVXdoZkZGi0WFRVVbVERmd2ZmVXVmZlZWRFR0ZlZVu13GZkNERDMzNGVmh0RDQ8rLzEVTurxFMzNDNDSEZlVHRURFM0RDZGZmZWZlVVXMVVxVVWZmZ2ZVVWd3ZmVWVVXMxWZ2vdyGzERVZIbIbFXHbIZmZUNmVlVkVGdEVmTFbIh2xszZispGxMyMqaqMqpraqaqZmamZWkTKrMlpVkWkmZmJmcjMiThEmJiJic2cqpiZmYk5dJhodqaZZohrh2hohpiJhsuMiUREhMtGRIh5h3ZniMuMvKu6umiJmau5eb3HyMzMzL2oiampmpmJmJmZiYmIqKm5u6mIqYi4ipd5d5eZl3mYmKqYiIiqqqqZqomZqZiZqZqIh4iZiIiZm5u5u7mrq7qYeHmaeXd3iIiIiLi7u7u77Z3u2tiq793t7u7e7mj93u3e3e3dRER0d7fb29vsjIhYVVREdIiIV4XZ7c6ZmuzuzZnt7aVZhupMRJebd4a6vM3MelXcTUfF3WhXzJX8epne6Z3e/f5/5+fn5+fnREdEVVdn/e937e1H/9vd/N5lmc3de3REl4Z+xd3th0R77Xx+xd7Lvcrd3c3ava/93F3/vVqaWfXvmvzlj4iId///ZZmqqpqqu7y8doeI9vX12q3b3auqypqpmbrLqaq7ubrLzMzM3N2t6+zuztzd3d266urK683dzO7u7t6uytrNzO7t7dve2u2t29qtvN7uifd4aV9vb4iPWIdXiIc0Q1MzPz9F9DVTdTVERH94VDQzQ1RDdttpRLWMtzRjd7q9xXVYfMnMzb/VyrnGnMvc/NvLmbx1R1THp6mq+7ru/Ziox7vdnN27jKy43Py8q6mMxbW6pbVcREVcV1Z0mlWly0VUVHxlZIpVW7XFdUpUVatEtVV0XLW1x7XHVVVVpKqpv/6r+r3M/K2927uK3MyduqybXGyHyqmYiHR0NDRnZ0QzeGZUM0dTNGc2Nmc1dDburO3u7+7v7+6arurqymlFlZnOrMx+6Onq3v6uqvf5d6lXVXVUVVVWVmb/iY/2/69raGiIZphINEREVFRURDb0/////5dmaWf55d3+7u/v7+7u7u7u7u7u7u7+/v7+/v9fh3Wqq1xVVVWFVZOMnN3u3e7d7+3t7d/e7e3t3t7e3u7u3t7t7//v/u/v/+9F7u7u7v7//77v7+7u7u7u7u7+7//u3f3fyf/u7+3d3u2e7+muif+Ivu+Inv7+/v7+qprumI2Pj5raqr7OnonLzMzLmZmZmamImJmJutqt3by6m4qq3drdu729vb2Yybu8qau8qpqqqaqKmKi6q6vb3d6J2M7dqq2tra26uru7u7u8yrqZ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3VPuNe7jM0NURDREQ1NURVRUZXaHh4eHh4d3Z2ZVVVRERDQzMjIzNDPj40NeTu7j40PuRe7T01NeTt6KM0OJNIR5NEN5RHSJRVWaZoabRVSZRHNKSTOVOBOiXCLDfBGjXCK0fSKjXCK0nBKCbBGzrBKCbCKzzVxEykszy1tEyElDymtEt0szx2tExkwzyWxEx0yzR3W4a0RDQ1fIuGVURWZUZYtcZMh3RVRmjIxZNDREbMhmu6yZd5dmdnl4m2fIupd4Zod4eIe6Zsq8qneWeZdmq7xme1ZXq2yXqsy7iXdolmh2h2aHZqrMu7hkeMzMe2WKzLqIZqjMelaKzLpphpu8hkZ0WUSHNWRoV5W7rEdDI0NFIyIzM0QjJyIiMzMzIiIjZFi2SkIzMzI0NDQ2lmqYMpmbajU4gjiTMzk5g4MzOTOIIiiCIoMzOJM4Y1q5vFqGtsysWHbKzLy6iGaoWLbHzJxHpsi7bFeVu3o0dEZTeESWV2NoRCIjIiIzMiIiMzNzIzIzMlVEREMzNDRGMzOSuatphomWpjkzara7mHeHh2aaycpmZodmZ5dXV6ubl3dptspqxmqmi3Z4eIfKymt5h5l6d2lml4e3ebbLushP////////L0Q1M3PV0+PjXuQ+4+PkTk4+4zIzQzMjMjNERERFVWVld3d4h4d4h3dmVVREVEU0QzREVEQz4+PjXuU91NTkXq69zIkzg1kzlKQ3Q5lFVKloZalVRJhHRJc0Q5dIQ5g0osYoIco7EcYoIclLIsU6ItdLIsU7EcZMIsUqIcNDzEdkzDhDzEZkyzdDukdUy0pDyUhUvDSzvHfIfEVFVGaMjFg0NERsyGZbhoxXNDREarh3RVRWi1RFZjtDxIaMXEVVpIe8RjQ0VJREhoxXRFW1yLhGM0SkhowriSIogiKCIiiCIigpgiIoKZKCIiiCIqhkyLhDQ5SGjFdEVbXIuEbDQ4aMXEZVpHe8RjQ0REOUw4Iz003lXuQ+PjRERUQzMzNFVURFVVZ3eHd3d3d3d2ZmVURERDQzIyMzMzIvLz7j5eQ+Pj7lXuQ9PT3k5uWtODOUSDOoR0OFN0SYWFSVaWWpWUWVSUSnhERDiTQhyhVByxYiyiVC2ygyyiUyyyghyCYxyiohyCYx28xGpLw0s7xFhJw0o7xFZKs0hLxGdLs0g8xGdMw0W4aMWEQ0RGq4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7ezc3MvN3Mu97dzbqrr/6//vybndvKnNAAAAAAAAAAAAAAAAAO7q7cu8aXWrvMxsdmV3qajMnIwAAAAAAAAAAEREREREMzNCc4iEhUWFNISIhYVEREREREVFRDNkZkRUZGZ1Vs7u7u4eESEydeHqWKTuOrM0OzdDdO5EJxIh9I5GIxERIRERdhHu92m5yqiZme7Ym5mId+/cundof3e/7c3KhXWGunmHl6vu7u3//u9dIlRZWontvq3t7u7u7v7u7r6beHZ0dKru7nuMSzNIdEdj2t7e2u692/59/FVmImZrpiIiIhLBvNztmXjWXU7ey25dXV5ONGnLye7u7ux+OIR13kciU93GriQRMRYRITIiMpKIiHd3d4jfOjRU9a7rr7n+yszbq9vsi8mafHh3iKj9AABA9Eb/Eh8fHx8f/wEAAAAAAAAAEQAAAAAAABARERERERERESIREhISEhERERERERAREREBEBEREREAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACD/AgBEEb/m7QAAEBEAMDMiIRISEREiIiIiEhERERERERIRERERERERESIhMxIRMmaamYhmVnamqluVlTUjMjLU21dUV0VFREU0IzMzIiIiIiIiIiIiERERERIRIiIiIiISIhERIhEhIiISESIzIiMzM0MzMzM0M0N27txEMyIiMiPdNSMAEREiIiIhEREhEhAREREf8fEf8vPz5u7v7h4B7g4AAAAAAAAAAAAQEAEAAAAAAAAAEAAQERERESIzV1dnid99hs17ZldWVDMiESNDVVZUZSQhIUMTEUVlNlR3dpiImoY0QzNUIwkAAAAQISMREhAAAAAAAAAAAAAwNBMRMhISMlNkd1UjIjNUeCMTmpiHh4ecAADQMi093dIXmcy87MyJyIyXucm87MyJyIqXERERERIREhERzS4iIxERIREREi8vIyIREREhIzMjERERIRERIRIRESFDIiEjQ2RX7+7+/+6pVElDTc7Ew4IRERERERERAEf17jYyExIylDQiERERIRERIhEREREhERIRERERIhEhLyLyI/L+vkrl7l/txMOCEREREREREQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAARAAAAAAAAAAAAAAAAAAAQEQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEBAQABAAAAAAAAAAAAAAAAAAAAAAAAAAAA4O/u/u7u7v//7vx5667H7i4yIjIyMjPk7u7u/u/v7u7O/vyJq+f+DgCMWWV3ZXVmZ2d3qFllZ2R1Zldndz0zLS4uPt1U7j3T0tLj4tM95d4AAEBE9Eb/Eh8fHx8f/x8AABAAAAAAAAAAAAAAAAAAARERERERERERERERERERIhEREQEQEQARAAEAERERESIRIhEBEBEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAiIjIzMiMhMxIyMSEREAAAAAAAAAAAAAAAEBAhMkNjVFWFdwcAgal5eHgIb+M/Lh7xHx//7u4OAABVoqt7V1TdNCIhIRERIREhIiIiIRERIRIRIRIRERERERERISIiIiIhIiIiMjMiI0MzM1PdNDMi1O1tR0REQzMzQzMzIiIiEREREREREREhMmOVmXlnVkVURDQjM0RUVXeZRiEhERERERERETF2mTUiMyISERERISESESIiIiIhIjIiIiISESEvDxExMgAAAAAAEREQEjMiQ0NFVmaH14fdy6qYh3d2hmVDRFRmRVJ1+ZyGdWUjVFYTEQEAAAAAAAAAAAAAACEREwAAAAAAABDR7h/hpu0AACDSLX3R09MAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABABAAAAEBERERERARERERARABAQEREBAAEBAAAAEBEAEBERAAAAAAAAEAAAAAAAAAAAEBEREREREQEAABEBERAQEQAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAABEAAAAAAAAQAAAAAAAAAAAAPuI+Pi7j8+7S4j4+LuLz7gAAAAAAEBABABAREREREREREQAQAQAAABAREQEBAAAAAAAAAAAAAAAAAREREREBAREREQEBARAREREREQAAEBARAAAAAQAAAABE9E9BEhE0NCNTJSQjIyIiIiIiIiIjMyIhEQAAEREBACESEPH/ITIiMiIi/yMDECABAAAAAAAAAAAQERAQARARAQAAAAAAAAERESISMhEAADMzRERERRMzU1NCMiIiIiIiIiIiMiISERIhIjIzIiIiM/8i8RESEP8AAAAAABARRP8UEhESEBAQEBARAAAAAAAAAAAAAAAAEAAAEBEhIRIREQAQEAAAAAAAAAAAABEQEQAAAAAAAAAAAAAAAAAAAAAAAAAAAABFRPW/d7iciq2X27zMzYnsq5q6q4h3iX3tVlZEQ2WOdTQzQzUmEhEREAAAAQAAAAAAABARESEhMkMlARD/b7fqulrz9u4uNVIyJjISEREREREQERIREQAAEREiERARIiJT5e//70WTp+fu7i0CAAAAAAAAAAAAAAAwMxMhIiIiERERAAAAIiIiISEzMyICAAAAEBEBEAEAERERISIiMzJl/v7/XtTu7pp2QyISEhERABEOAAAAEBEyIwEBAAAAAAARERDxESFiHv4+MjJUhkYzNEVvbVVneIlXZ3l626jIqderu32X3ryaupuo3d3qusr/QkRDiHd4d3dnd3aGdlaGeIeHd4eGZ2dnZ2UAAAAAAAAAAAAQEQAAAAAAAAAAAAAAAAAAPTM9zXTRPeMz3T3S08RMF1ROMzQiIyIjMjM0M0MjITJERDQz9EVDIRIRERERERER/yHz7x8R8S8hISP/TxIREREBERERERERERAREREREREREUH5zzRjfv5fNDMiEhEREREREREREREREREREREREREiIREREfEfITIjQ0Q0MzMzMkIjISIiEREREUEzRETlRCTv5P//L0P/SRIxNEZ1zv/v7QAAAAAAAAAAAAAAAAARAQAAAAAAAADAzQAQEREREQAAAAAQEREREQEAAAAAAAAAABABAAAQERERERERERERERERAQAAEREREcHdAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAERGLiIeHd3t8fHmMmoy4e3x8eYqai3eHdxERECEREREhERER3BwAERERMldsfGzdDBEQEREhVmx8bNwA/uv/7u7u3u5PIz/u+///T/ru/+7u7t7uPyQ/7vr//0+/mxGp6nrKmngYARChiBGHd93W5dVOfsx7bHzG1ufl1tfH135ubublXuVeXdVdTuXk5eXl5ebmXV1ebtZtbb6/IZmqv4t6lokqARCBN6gY0e7u7VXu3lyMvPX87u7u+0N1RVZnicxYNONCVcnci4nc3Ift7u6tmujN3b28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ISIiREQjMlVGJCIRITNERERFNCMiIiMiIiICAAAAQBQhInMRIjExMUFCQzRUxjPlu+teft2evW7nj57dvs0OASIhVCURASABAwAAAAAAAAAAEBAAAAERARAhIiIiEhEREREAEiIyEgAAAAAAAAARITMzQzVFMyISISFEIiRUREIiEkNCvGZcESMgEhIyRGNlVkVldmdlVmVlRDUkckRERURkY81mVl7t1mZW7IXJOEfiu/hfm/yq+v/u+++u6u/v/v/5+fmO/u945u9mbv7v///u////7q59jNyWt+6ry8rMzc3umO5+3O79u6eOu9zNntgtwsNkfuju/+9uqOlNlu4CEGYBYiYgZgJiAnInIAIiICIhMjIzVETFu1pEVKWqVViqlUOZJEIkJDIiIjOqIyEiYmdFpaq6Oqqqm8e8qpu6VVQhExEAcRgho6q6o6qqSiQyQyMkNJWFVUXu4+MjLu7h4AAO7uAAEe7j7u/uHiFlYu7u7u5+ZmZWzf//7/7v/u//////3//9zL+uXjUiM0RVqqqamYhFj79qxWVr+ufujLl7S64zeOvt7q57dnurxs7t7tdNR1ci3eITEhERERIhVSRFQ95OZGVWRlQy5E1CU6Vrxmtq7hxxAAAAETMUeDYREImbka05kzeYMyJEZyR0J1IjhqmJJzZCd4nt7o6NYiQBABEiZiYBIDIiQncl0obtZUdldUdGZIhWYvnv3ty6vaucyd3MuprJ3f/f3qqIfZk1FBEREdHSHiLuZu5+w4410Vh//u/+7nbnd46f///u/v7//v7u/+7////qqKqv+p/6r+7v7+531+lbptl3ds7+7r+8WDlHgpuL7n5+2dzt7fuY7a237qzZnMWrSD7d0qlmis3I7l7F5Hev5NItPlXsdVVENUh3RyQ0OHaWImIiUnJFQzVSRXU0xWY8SnN6e7aIh3mIvbrdx6WZiX17bGxsXKrLbDZjJBEyNDJ2V+ju5302JBIiY2clEXPubomaSmWX2Mvu/v//797ur43uutvdzb3M2bzNqYyuiv2rvXqOrJs0ZZYxUkghMYPn9u+eVzYSEjJi1RINHS1H7+Y/Lu1F7u3//////////////////////////////odbREVEVfyoqr1td3iIucpiIiJ2eCcRIhEhqOY6EhEiYyMRElFlExEBIWM0EjJTozkSACEjgpnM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m+msj5jZn+ju7v7uXlR2+FpUZSInKx0RISEhUlb0eFtVhd/o7u7u76+qqeyfiGlm97waEhEREfHt7////+7/7t/f/9/93dzdzbvL3f/9/f7v/d7//v/f39/NzbvM3f3v79//3d//3/397f7fv8zM3d3Nz+/v7+7//v7+/v7v7s/s6+7+7pzpnp6enu7u7pnumZ7uqe673d3+voh3t+vuy87MzLy9y+zs7Ova3u3d3s29vfzezr2d6u6pvrqdiHh2h7edic7vvt6vp97t7t3t7s7+662n/7/f39/f3f/9/v/+/e/+38zM3d3d7O/v7//v/v7P/v7u/s++zuzu7u6vr4iZhvln+8vM7r+c+ZiXl6ir/7u7q//s77vLvb28293MzLzv7cyrzf+7+5r6r6nLioaoqcyq//vP/2ZnhoeLmKu4v97s3P6q/8rP+3ZniKp5lpmruv/6rPn/ya3a7rzKzbqf+Pl5Z3e/yuvu+8qP+ft5l6jM3s6aqu+6zX52ZpbInHjq7u7u78/+upm5/E1FRDREdHfIr5qZWUfTik9URUVENET0zpqb+bzd7u7u736HqN+ZmUlXg9pPRNXu3d7d7d3t3t3d3d3d7d7u3tzb3d29jujd7dzt3t3d7t7d3d3d3e7e3t29293e293e7o7Y3d693d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d3d7d3u3d3d3Nzf3d3d3d7dvbvd3P3d3e39zb7Ovc7u7t6+u+6r3d3t3u3dqtvc3bq7yrururu8u7v73dzd3d38vd/d7d7tzd/7nfmXZ3j/f8u666/unLl5aWZ3mPmvivq8+q/67d26rKzbrNzd7K/qy/+v/LyPn5fLeajM3suqmu/q3f9plpjMemZ3v97czb66v/uvqY+p/+ybd7mruPq/++u73dvdzNzMvLv/qq+IhmeZ+8y87rz/mq+/r4mGisrMmqr/y/92ZoaHi4i5uu/+/u/+7vzP/f7+/+7v7Nru7u7b/e/v7+/e7/7v//7+/u7uzbru7o/IhlVlAP/M//7/7rr9ZYZVZla/uwAAAAAAllo0NhETJDSYZqeJqpKpqBERIREBIZoSkqqHqLlZZhYTc5ZqI5NZlperRyE0mKWqubq6mZqKeWZmqLl7M4cxKCAR677Ozr3r6+u+2u7u273bzd393u7d3t3d3d7t3v3d3d3dzc3u3e7d3t3u3d2q3a3b3LvLu7u7u7u7y7vd393N3/vc3d3d7d3dzd/bvuu+7MzMzMzOzr6u27u9397u7d3e7pnqvr3f7u+Ie3fuqq6e6e6e6e7pnund2/7trqnunrurnYiId3fnifjv7d3u6+3u7t37p83v7e7uqqcvIiMiIiIiIiIyIiIiIjIzMyMiIiMiMkMjIiIREiIiM0RVZkRERFRlZXZ3d3dnJiIiIiIiIiIiIiIiIiIzMzMzIiIiIkIzREREVGVmdjcjIhISISIyQ1Rldnd3ZxYREREREREREiIiIjMzMzMzMzIiIiIREREBERERERERERERERERERERERERAQAQEXH3f3/H7su+usvLvLuqqqWqpVY1tYs6EqIqAAAAAAAAABEyAqo2UmW7hhRAIwUAEQAAAAAAAAAAAAAhRAE0QgEAAAAAAAAAIbC6zKrqzru6y8scJPnr6err672ujp77WoikRKNWmWmWRpnNqjnNpWlWdFW5fnuId2ZUu8zb3dy8q6q6zLurSqbK3N3NrKrK3N3NrCqXk4ZUJKIpVLWqWWh4ZmbkmapmqXpkNUUzu+ubMyJF67lbtbu1vLa7i7u1moOSlIiZmYeYmYmpy8WJeGl4eHeEdIh4qJuYl4aHd5eHd2VGRERTs5qLioqYm4tINERDk7qKi4iJmLpKUzUyMyIjIzIzM1Q1MzMzIzIzM3aIhYVkV2dXVmZlZkfGqplmqampSZfZnDrNZUZXlpZ6i7jL3N3NrHhnRmS7pcu93Mzczau6qqurutzdzaxpMomiMkVomYd4d1RUJKpbmeteVkUzw6pmmrq7ZWVVRKSYmLuIZ1VFNVNIVKSYu4mIRjNVVYZGVFRFMzM0M1RWU1NTMjISERMyEmxk6Um3q5wic3RHEZfdJGRkNCZ0NBIytLWNdHS4lnWnepxVlZiJuciI/eiDopKSFBERIkJEEjJ2p6SjIqqGKjavqvvszSchEhIRERERERESISIRERARIiEhIiIyMkRFIRIREVUTQbkTIzQ9O9wjIhIRAZG8eIbWi2aKaTQzMzNDRFR3VzWaeZWaWIV4ZWi3iIuqAREBMZW7vM3NzdzN3d3e3t7t7d3e3NzN3OzczHxHN0aSdTIiIhMhIiIiIhERESEhMjVWFiERFCIhESIzMjIhMTM0VVU0UxIRERERERERERERERIREREhESISEiEyIxIhERIhEhIRERERESIxEyIiEREiESIiEREREREBERERERERERESERERISEhEiFBQ2NlEhEhUkQ1EiEyIyNURTIzkalqZ5d4VmZniYZ55hBWcbeY3I6ZvpEG+7u7u7u7u46om7qqehcRMzsidJnZzMvOumaXenk0Q3YjI3RGM1VVVZiJmLnI3+ybERIRERERyLkbAhEiAQEAUXWGeGdXdDEhIhEiMhERIiISESEiEiEiEiIiIyMiEREhITIhEREyMkJTESFnZnckekQ0hHZzdaqZhXi4e7hJxCNnNoiURTQTMyEgICAgIAICAgICEyMiIhEiEUKmrJqMZllVeCESd6lVJRIRIiIiEZGJmJmZl3uouZu8iKtnEREhESMiJBMjlTs9zTzj62RGY1QiVa3/7s7/IREhIamYmREhEpGCIxERIRIiM93dq8zeEQEAAQARIQAAAAAAAAAiAAAAEO0Rzczd0zwSARAREBEREREhIRFRY0aGSTJDKENDMzMjEhEiQhE0ExERERERAQAAAAABrC4gAgAQIzwzdP5e8xciESIyEnZ3MzUzhisiUVWWd6aIZ3mYqbqrq8y8u7uqiHnJ67vO7q68y7ze7u3eTBI0NGUnEhERcicnEhExh2g2N0eINCMyIjNjNmZ1VVZmpHpmd4iYh5eKh6tVNCIiIhJDM1RVhVU1MzMkNCY2Z3ZidnYSFBEhIXcSITcRI7Scd0ozlXhXb/nPOSPzIjI5loxpWGcyIUMQVbbc3lGW7Eu8VREVFBVVUVIyNVV2dmhRUVERFRUVFRUVFVVSUjJFVYZ2eIl4IlUlJiYmNzYlQlIkQVFBFBUkUiYmJkY2JVJSFFFRQiQlJVKFaCYiJiY2NkcnJjZGR1coURUVFRUlJVVSUVFSUlJi7+z3X3VXd3fsb+7u7vI78jJ3d3ZmFRMiIiIhIREREhKZiZmHd5l2d4aHmararqrp7r2Zu+rqqtrKyq2amYjq6oiIiHd3ZlVUQzMyIyNWdncHAAAAAAAAAAAAAQEAEAAiAhAAAIiI6O7fLigvOwERIiIzQzMBAAEAAAAAAAAAAAAAAAAAAAAAAAAAEBERAAAAAAAAAAAAAAAAAAEAAAAAUEkj4uaciPjPp2dnZmj4/v/vzsgiuy0sEBERAQGWiXh4h4i5iDgyMyOSiXhGNENkd3l3d4epqpqJqJlpYgIgoqpq1t3N/O+OiGlGNENkd2l2d4epqpqJqJnJ3N0tJmZmtnvHjIiI3v7tIviyAxAhIjJDNKTq7727qaqq3qqq7trKmqqtrs6ZqYmJqYmJaXdnaIiIiIiId3dnVkU0NCMyMmJld3cAAAAAAAAAAAAQEAEQACICAAAA8ObO/1d3VXh3bO/u7v4y+/Iyd3d2ZkURISIiIRERERISEQAAAAAAAAAAEREBAAAAAAAAAAAAAAAAAAAAAAAAAAABEQAAAAAAAAAAAFBD6c6JiDbyz3enZ2Zo+P/+7s7IK9KyLQEREQEBiHhomGmJuIgySDMjEhEREREREQEAAAARAAAAAAAAAAAAAAAAAAAAABEBABAREREBAAAAAAAAABABERERERERARAAEBERAQAAAAAAAAAAAAAAAAAAABEAEBEREQAAAPD/7+7v3s3c3Nyru5zJzNzMvLu7qqqqmomIiHp3x393d3d3Z2ZVZEZUZXaHyMjMjHhHRFRVRURFVFVmdoeYI6IHEBAQARAQEAABEBAQAAEBaJV2VHQ0REUlMYVWE4eElpZEl1VIhTVDQmRDFFI0NmVzViN2Z0lTJDVSd1NCNFNCQ0QjY3ZkEAEQAAEBARAQAAEQASEhUSJTZzVySGhqWYVFdEhERTM0RDZEEmiVdmWERFN4hJaWQ2Y2ZzVid5Y1VjMAMiVEExRDNHQ0ZEY1Q0IiQkEhESIRUhQyIRMRIhESEwEhERIQAQEBEAAQEAAwAAAAEREjFFNBMUFiJSEiQ1IjQlIxISUkJUIiUjIAAAARAAABAAABAQACAAAAARAAAAABAQEBAQABAAAAEBAAIAAAABAAAAEAABAAAAEBAgAAARAQEAAAARIAAQERERAQEBEjIBEiESEhRQgRMRMxQhMyUoUIETABAzAwAjJRdAQRMAEDMDACMlEDERMQMRACEzEkNVWIEDABQRMxEAATNBETEAETRBEEEAETRBEUATUxABMgAxMgEgIhMjABIhARIgMTIAEBEDIwABIQADESEzIxAgMyMAMDMTACAzEQAAAAAAAQAAABEQAAAAEBMzABEQICExAEQRADAyEDMiAyEAEBEEZUIjVUQ1ZHdVR3U1dWZplVhXhpV1ZnVUYzNEQ2RCJolHZVdDREVGY2Q4ZWl2WFVTRWNEZlhHVIN2WDVRNDNFI0NnVnWDJGIyERERABEBAQAJFVSIU1Q0NlRDVTIlNodYOElpaFhVZpV0VHRFRVNkVjZEZoZYc1YiQ1UneGNUYyJFNEUzM1BBAQEAAREAEQIhAiERERIRISERIREhERISESIREiERERIRIyIRETEwIQEBABEBAQAAEQEBAAAQFolHZlhEVERSQxhVYTh4SmlkWYREiENEJDZEIUUTQ2ZnNVI3ZnWVM0NWJ3U0I0UzJDRDNjdmQQARAAAQEBEBAAARABISFRIlNnJXFHaFlZhESEOERFMjREJkMSaJR2VYREY3iElpZDZjZnNWJ3ljVWMwAyNUQTFEM0dDRkRjVDMyJBQSERIhFSFDIhExEiERITASERERABAREQABAQADEAAAARESMUU0ExQWIlISJDUhNCUTERJSQlMiJSMgAAABEAAAEAEAEBAAIAAAAREAAAAAEBAAEBAAAAAAAQEAAgAAAAEAEBARAAEAAAAQEBAAABEBAQAAABEgAAABEREBAQESMwESIRISFECBExEzFCEzJRhQgRMAEDMDACMlGEBBEwAQIwIAIyURMCEhAxEAMSQSQ2VIgQMAFBAzEQARM0EAMAARNEEAQQARM0EAQBNTEAEiADAzACAiEyMAESEBEiAxMgAQEQMjAAEhAAMQIDMjECAzEwAgMxMAMDMRABAAAAEBAAAAERAAAAAQEzMAAQAwITEARBEAMDMgNDIDIQAQEARVQiNWRDVkd1VHdTV1ZliVWEeGlXVmdlRjM0RDZEImiUdlR0RERUZkZDhmaXZYVlNGY0R3aEhkg3ZZNVEkI0UzNGdWdYMkYjIREREAEQEBAAgVRIhDVTU2VUNVMSU2h1c4SWlYSERmlGRUdERGU2RmNjRmhlhzViJDVid4Y1RjIkU0NjMyUEEBAQABEBARAiECIREREhEhIhEhESERExIRMhETIRERExEjIhERMTAhAQEAEQEBAAARAQEAABAWiVdlR0NERFJDKFVhOHhJaWRJdVSIU1Q0JkQxRSNDZlc1YjdmdJUyQ1UndTQjRTQkNEI2N2ZBABEAABAQEQEAABEAEhIVEiU2c1ckhoalmFRXRIREUzNEQ2RBJolXZlhERTeISWlkNmNmc1YneWNVYzADIlRBMUQzR0NGRGNUNCIkJBIREiEVIUMiETESIREhMBIRESEBEBARAAEBAAMAAAABERIxRTQTFBYiUhIkNSI0JSMSElJCVCIlIyAAAAEQAAAQAAAQEAAgAAAAEQAAAAAQEBAgEAAQAAABAQACAAAAAQAAABAAAQAAABAQIAAAEQECAAAAESAAEBEREQEBARIyARIhEhIUUIETETMUITMlKFCBEwAQMwMAIyUXQEETABAzAwAjJRAxETEDEQAhMxJDVViBAwAUETMRAAEzQRExABE0QRBBABE0QRFAE1MQAjIAMTIBICITIwASIQESIDEyABARAyMAASEAAxEhMyMQIDMjADAzEwAgMxEAABAAAAEAAAARIAAAABATMwARECAhMQBEEQAwMhAzIgMhABARBGVCI1VENWR3VUd1NXVmaZVYV4aVdWZ1VGMzRENkQiaJR2VXQ0RFRmNkOGVpdlhVU0VjRGZYR1SDdlg1UjQzRSNDZ1Z1gyRiMhERIRARAQEACRVUiFNVNDZUQ1UyJTaHWDhJaWhYVWaVdFR0RUVTZFY2RGaGWHNWIkNVJ3hjVGMiRTRFMzNQQQEBAAERABECIQIhERESESEhESERIRESEhEiERIhERESESMiERExMCEBAQARAQEAABEBAQAAEBaJR2ZYRFREUkMYVWE4eEppZFmERIhDRCQ2RCFFE0NmZzVSN2Z1lTNDVid1NCNFMyQ0QzY3ZkEAEQAAEBARAQAAEQASEhUSJTZyVxR2hZWYREhEhFRTI0RDZDEmiUdlWERGN4hJaWQ2Y2ZzVid5Y1VjMAMjVEExRCNHQ0ZEY1QzMiQUEhESIRUhQyIRMRIhESEwEhEREQAQEREAAQEAAxAAAAEREjFFNBMUFiJSEiQ1ITQlExESUkJTIiUjIAAAARAAABABABAQACAAAAERAAAAABAQABAQAAAAAAEBAAIAAAABABAQEQABAAAAEBAQAAARAQEAAAARIAAAARERAQEBEjMBEiESEhRAgRMRMxQhMyUYUIETABAzAwAjJRhAQRMAECMDACMlETAhIQMRADEkEkNlSIEDABQQMxEAETNBADAAETRBAEEAETNBAEATUxABIgAwMwAgIhMjABEhARIgMTIAEBEDIwABIQADECAzIxAgMxMAIDMTADAzEQAQAAABAQAAABEQAAAAEBMjAAEAMCExAEQRADAzIDQyAyEAEBAEVUIjVkQ1ZHdVR3U1dWZYlVhHhpV1ZnZUYzNEQ2RCJolHZUdEREVGZGQ4Zml2WFZTRmNEd2hIZIN2WTVRJCNFMzRnVnWDJGIyERERABEBAQAIFUSIQ1U1NlVDVTElNodXOUlpWEhEZpRkVHRERlNkZjY0ZoZYc1YiQ1YneGNUYyJFNDYzMlBBAQEAARAQEQIhAiERERIRISIRIREhERMSETIREyERERMRIyIRETE/J3j3eId5mm1bu+vg0HoeQjHf3P7777//XzIA8BDuEAC5lQekBHkEAJlEAM5JAe6lILAACZiQmQEaEiQ+QOAAB3BwcAAAgACIAAAFaZUAXVUA3WUNBQHNbmYl1dvXq7AACQgAAHYGAAVmvQmd3ZyNnp2vf3981WXFy9tA0AAAgIcGAABmC0BgeQFf//+/IgDwEfDbAACFBKcH+jwS/940zuOwADmTzkAOihvhUAABAAAAAAAACAAAAAVlCl1ZCIgHeHiAkJGhIjSuR+uwAGUN3VUBzW1rWtbW5R+naJeIj4+Le+va7dxsXF1X9/f4+Pj5+fr6+9vQQAAAcGYFAABVCkBQVwBP//+fIQDwEODZAAB1A5YGpzwB/94izuPAADdjnTANaArhQAAAAAAAAAAABwAAAAVVCV1ZCIcHd3iAgICQESKuNuqwAFUO3kQA3m5qSObl5Rqe2J3XjMx7fOrb7e1dXV1Xx7e3yMjIyNna29rcN2jN2I3Zit5avNvgwFcOMSHfvP7876//TyEA4BDtAACZdQajA2cDAHYzAJ02AN2EEKAACIeQmQEJARMuMOAAB2BgcAAAgACIAAAFWYUAXlUA7lQOBADeXmYV5Ormi7AABwYAAFUEAARVrAiMzZx9nZ2ba3xt1VXV2+swwAAAAAAQABAQAAAAAQAAARERERERERERERERERERERAREREREREREREREREQEQEREREREREQEQEREREBAAAAAAAAAAAAAAAAAAAAAAAAAAAAARERERERERABERERERERERAQAAEREBERERERERAAAAEBERERERARERERARAAAAAAAAARERABAREREBAREQAQEAABARAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAARARERERERERERERERERERERERARARARAAERER8fz3Zl9f/5Z2d3hpabp2e4vPh/729lVvX2//95ifr7+/v/+PAACQgAAHB2AARmtwAFrx/88vD/IQ8NEAC5AApQT3Nxr80j/O5L4EMJDKQw6QHupbAgAAAQAAAAAAAAgAAGAFVVoNiQh4d4iZoKAhMaJE7rcLYADVXQ3FYW1d29rmJqVvl4iHeId/69vr2m1cXFz99/f3+Pj5+fr6+ttLpudvX1/1l3ZmZWVlVWV1lpaXp4q4uOlV//Z/n/n5+vr7++/4d4d3iHeptdW7vr4NB6HkNB39z++++//18yAPAQ7hAAupUHtAR6BACpRADOSQHupSCwAAmYkJkBGhMkTkDgAAdwcHAAAIAAiAAABWqVAF1mAN1lDQUBzW1mJdXb16uwAAkIAAB2BgAFZr0Jnd2cjZ6dr39/fNVlxcvbTtvuvevbrdu927revsuu6+azVnJjYhEQEAAQERERERQ2ZTVBZUVGXGu829y67brMzqrut6fb69rr69vby87Oq+rq7qvqu129ur6lrb29vLITEhZmN1FhEREBAREREhZFZVZVZRVGXLy+zq63odHh0evs293MvKrJIooiiisvLi4r2pmau7zd7+dUR4/4X2h/nvnricmAAAAAAAAAAAAAAAAAAAAACW529fX/WGdmVVVVVVVWWGlpaneri46VX/tWyP+fn6+vv77y/v8p+SgiIpKd4imLL9IvKCIigrvaIizrq5upuJy8rcm6zdvL3u3d7+1e//d09Hd0T/zou5iJmZXkh4mf5/T3dfh4VfiZiYaAkAAAAAAAAAAAAAAAAAAADw+vdWX1//9XZXWFlZulVbe66H/vb1VV9fb/v3mJ+vv7+///6pi6qHqGd2aId3dqhoiJtplaZYh1mYanh4juiJqYuZnur66q7pyuru6eruO1MzMzMzMzMzY3MzM0NE9PUzREI0JERCIkRFJDRURP9V//VF//VPT/V/7/VkZvdXT/VUZob+/I+OZkj76Y+e7YmIh3iH6Z2YiIiZmJnpqZmqqrrZ6drqvO7r7u7u7u7s7q65iu6u666euqh6iHpmh3Z4Z4eKhriZVmmKdZiFqYaH54iemLqY6amur+6arqzunq7uvjM1MzMzMzMzMzY3MzNERF8/QyREQ0IkJEJUREJDRfRf9V9f9F//9FT/915PZnZ/9VRPZWboz//oaIa0n/7o2Z6IeIh3mN6JiYiYiZmZnpqpqqqbna6tzuu+7u7u7u7O7u6aq+juuu7qvP77yauLuZuru4p5u6r7qv+6iWVIqYmZTpleUzWk24h4hb+LiK+KRaqf3f6qnZ+J+etOUkSGr/rq6/3u7KV3yrtdIzOiif6P7u7u/46HrM6lu/yrz6rP//q8v/yqiLiIr5yoz8b8nMmM2qzZmMnqivnJuoupmtvO/s7/++zu7r7//v7v/7+/+6//+7uv//+rr///////////////v8zM3e3e3u3d3u3d7u3e7u3e/v///3/3+v+eisq//P+puvyfrZqqqZqqb77/a9+dmpqr+pqa+v/v/23f/9z/3v/Ku5vt///9zMu8u8/M/P3Mb2/2VmVWZVZmZnZnhod4h4ZmaZl3ef/f////////v/+//77rvq7/+9y77u/8u++7vv7M77vO/v3M//7bvdza7dz97tzc/tnn7u7v7u7Orcvr7avc7Km3uqvb26ysy6qbuaurqquuuq6u6qr6j4fq6od5M6qNqJuqq3tzqKmfnuczk6mZOjOamoqEpImHhJiIiIiYiXip+veH+Jj3eanu7//6//v//Nv/+v2qz/rP+/q//Lu//Kq/+v//+///3b+syr/P+8//r7/6+r/6//+vy/+7//y/uqv6v6uru7/6/v//v//9vP77yauLuZuru4p5u6r7qv+6iWVIqYmZTpleUzWk24h4hb+LiK+KRaqf3f6qnZ+J+etOUkSGr/rq6/3u7KV3yrtdIzOiif6P7u7u/46HrM6lu/yrz6rP//q8v/yqiLiIr5yoz8b8nMmM2qzZmMnqivnJuoupmtvO/s7/++zu7r7//v7v/7+/+6//+7uv//+rr///////////////v8zM3e3e3u3d3u3d7u3e7u3e/v///3/3+v+eisq//P+puvyfrZqqqZqqb77/a9+dmpqr+pqa+v/v/23f/9z/3v/Ku5vt///9zMu8u8/M/P3Mb2/2VmVWZVZmZnZnhod4h4ZmaZl3ef/f////////v/+//77rvq7/+9y77u/8u++7vv7M77vO/v3M//7bvdza7dz97tzc/tnn7u7v7u7Orcvr7avc7Km3uqvb26ysy6qbuaurqquuuq6u6qr6j4fq6od5M6qNqJuqq3tzqKmfnuczk6mZOjOamoqEpImHhJiIiIiYiXip+veH+Jj3eanu7//6//v//Nv/+v2qz/rP+/q//Lu//Kq/+v//+///3b+syr/P+8//r7/6+r/6//+vy/+7//y/uqv6v6uru7/6/v//v//9+Y6diHlomWqovpnK7u7u/siqIzIzMzJExk9DQiRDMmT0T/VPT39vSIbojKyoenhmiKmYloWHrrqZma7u6uqe79iJmIeWqYbqm6ns7u7uj6w6IjMzI0Nk/DQkRDIkQ0b/VP/09PeGZIjOyIqqh2eGmIppWXjoqpuZ6equru76///az7+/rNrf/8uM7NzPy7/+7///+/u/+/r+/o7czcyoz3v8mKqvu6z8qZu6urqqqprczqZbprv8qkhoriO+iWiZ7a6JMorMqZjIuKqb+qq6u7q8rKqJmKt4iLm6qmVu9mZneIm/qd/7icus+7u4i7upmNuL3Hz9jMys3O+79vz+7tyPepmpqonMyI2MaDiSqZusmnozjHm4inmIqqjPy7/9qqy/q726yrz8qr+7rfv/zf/7+v//2s+/v6za3//LjOzcz8u//u////v7v/v6/v6O3M3MqM97/Jiqr7us/Kmburq6qqqa3M6mW6a7/KpIaK4jvolome2uiTKKzKmYyLiqm/qquru6vKyqiZireIi5uqplbvZmZ3iJv6nf+4nLrPu7uIu7qZjbi9x8/YzMrNzvu/b8/u7cj3qZqaqJzMiNjGg4kqmbrJp6M4x5uIp5iKqoz8u//aqsv6u9usq8/Kq/u637/83/+7v7uuuqu8ztu04jY4VIp5qq3dlEVVZXWUlHNVNTehlBEXMcJbchG7NBO1RslqxmSkMzM4OkpQYQABBhoqWmJiJSAABkY0GDAjAwAAAAASHShz1NIzQ1ERVRAAAAEQAAAAAAAAAAAAAAAAAAERExEiNFAAAAAAAAEDMSIRICAAAiIhEQASISEgAAAAAAAAAAAAAAIhIRiImZmk2planJeAgRECEyUnR2hwAAEBAxMjJSVd1U28y729zL3AAAAAAQERER2QwAAAAAMDAAAACQp1ERgTdRchuiIRu0Q7Vmmty9QzIyNXg1NVJBMRcSZSZ1ERFyERAgAHYAAAAAAAMAMxN1ABByZJYjU0i3ptneXZeaITGWeprtu5qq3XdVRDMiVdK7iGZEEQBAdGZHgzECMgIDADBVFBQRETEyISEREhIhERERERERIhESARAQAAAAAAAAAAAAABAgch0OAACbWkczEhEREeEeHRGCExIzMXlFMxIBVREREUQREBUVERERMkRnq2lRBREBETNEZmqpK049MiIRIjNDQ0Q9IiMREyIjMxFCFDQ23U08MyMiQd0VMRIjQUERQxIRAQAgEREQECAhISABAAAAASERERAhIhEREREQAAEAAQABAAAAAAAAAAAA7uDgAOIiEQEAAAAAAAAA4OAAAAAA4R0AAAAQ0Q0QAAAQ0RIAAAAsNd0R0REAAAAAAAAAAAAkMQEDQiQkEzIRExQEECEhIiEiIRERAzQjAwAAAAAAABACEAIiIERCQlJCADRSEAIRICAAIAABAAAAABARERAyIhAhERAhAeB+7ereqqqamajraN7Nvevq3bq7W2ZnhjSHiJfamS3cYcIsERsiY0S8tmp3RcOnfCQktxO2orvKq8GqEWElMmVGmFo3QoSZqru8ZnZnhUcjMjMyUSUWFhFjEiRxJIKHiNl1raojRZNndXrcmIgdERESEtIRISF4VkeFd3VEd3VUWHeHdoiIqVa7ucm5y8zd3O3d3dzM7rzNu7qru7u6vLucemmoucrbHGHCKxEbImNEvLZqZ97d3s6ol5eGaXl5ipq8vMvKyuutmrqqvb2tzJuaurp1TuPuJO8jJIEjcXMiMWZzdCNFg5ZFt2eZaWc0MjRLtXuJSbS1l5hJM0dV2HZ3a2xchszKRVUyISERExEBEBEBEBERIRESMjNUUmJ1MxEREgIREgIAECIxAFMRIXcldVwlYmITEhIRERNBMme3Qxd2disXEBEhEhISEiESMiJWdVwlUiU1M1bHSDq2vJuGhWg5trushHZcNGY2ZmNkyYuMzMi5WmV9V4hVbMV2e8qMbDVGJDMhEREREREiMTEkM0ETEzExNCIzIiMjIjMisrYRInQRRBMREREREREhM0RHXGscxnI9hdqIhYWFUzrdOMdibCEjIiIiEREQIBIRAyEEBxEBAQEAAAABAAAAAAAhMjdBB1UBIDQxEREREyFUQ1dF3cXNvLvbzcwLAAAAAREREdHJAAAAAAADAwAAAHoZQRFzGCW3IRuzQStUbJasVko0MzNzpKamBgEAIHGipQUAQCIiNFZCgwIwMAAwQzPUCAAAEdLXUxEVUQAQEAEAAAAAAAAAAAAAAAAAABERIRIjRAAAAAAAADASEhEiAgAQIiIREQEhESIAAAAAAAAAAAAAIhIRAIiJmZpNlampyTUFABAQEDEyMlIRESEyUnR2h7i/q7uuusvcvtsiNEZJeKqpytldRGV1lZV0eVo1UzRBEYE3UXIboiEbtEO1ZprcrSM0MjV3NTVTQjEXUlFREhY3FxACAXAGAAAAADAQQ0AQBRdyVIY2KUO3ptnelSkRc2q5p9neu5q63Yh3RBEARNCqd1VEMyJCZFc3hCMiMDIAABAzESPY4REREeEBHtERESIREgEQEQAAAAEAAAABAAAAABBysKl1NCMREBERIREhEREiJFExUxERUxOTVzQjERBEERBEERARVRERESFCZKaWuhUVEAERM0Rnq2kAAAAQ4Q0AAAAQ0QAAAAAAAAAAABEQMdLdwQAAAADRDQBAFAIDAwIBEREAABESAQEBEgICAhIBEAABABAAAAABAAAAAAAAEBAAERERIRIAIgEAAOAODg7gIB4CERAAAAAAAAAQ7kI9MSIRMjIzQ0TdIjIzM0QdIRI8Vd1D1EMzEyExIzIiEhETQSEUQxIxFEQkQjIhMQAAAQIAAgACATBAIxAAEAAAEBAAABIQICAAQkIkJCQkBTQREzMhISEiEiEBARARIAAAAAAQETEiAhESm7uZu8zd3Nzt3d3czO68zLu7q7qGeZurvLu7q8yqwi0mzBKxITJGxGurdme3KzJhK1EaVySSaDRnmEOkq7u8q6vLrGpmd1Z4NCJDQyJVElYRMSZBIkcjeIiZXdiqnThSNHl8VqchHRIS0hERISFod0V1d3WIdEeFVFh3h3aIiMpqRVdDg8okqq6pmajqut7szdu8rbu73d5ofu1uVWeGRIeImK3Z2RxhwisRGyJjRLy2amfKvZu9mrq6zd3ezs6ol5eGaXl5ipu8vMvKy+usm7qqZ1Q+5C7+Iy4USBI3J2M2J0EjRzVoRXlnm5lkN0JDu3WJSUu0tZeYfWeIVaVldczGd8yKbBERERERERIhEkIzVFIhdjUTERERESIhERICISEyMRVxNzYVVTVFEiIiExERESIRERIhFCIhJjJVx3d3bBEzNGe3cmHHVSImEyIhERIhVVIlNTJjdYyktrybhoVoOba7rIR2XGNjZmRjZJyLjMzIuZQ0V1TYdrdnbFyMxsoRERERIhEzJEJURiQzIhJDExMxMSQjIyIiMjMiMsJbESJ0EUQTERERETR0FBu2EWEcMsYydY3aWIWIhVM63TjHYmwhIyIiISERECAhIQMhBAcRATFBB1ElNDEQEQMQAAEAAAAAAAAAACEyF0MHURUyETFiRxghMkN0BxARIUI0MyMSEQEQMRJDIREREQAAAAAAABEQABEAEQEAEQEAAAAAAAABARABAAAAAAAAAAAAAAAAAAAAEAAQABEwMRYmIWcSYzERMUKHJhEyQ5QREREihUgkIREREVQyMyMSEQEAIEIzMzMzMzMREREiRCEhEAAAAAAAAAAAAAAAAAAAAAAAAAAAAABMIiIzJDIjABARVDzCXBcREFDF3CEMtBEAAAAAu0QRAAAiIiIjIxEBETMRAQEyIhEQAAAAAAAiMyMTESERAQAAAAAAAAAAYlUiEREAAAASISEBAAAAEBIiAgAAAAAAMDIiIhERABIREiEAmJZWREMyEhAQAAARIjRTdVjojvrpAAAAUFVTc8fMyHdVRDPMFzERNCRFRGfX1oRJNCPXzBERERERERERAQEREQABABEAEQAAAAAAAAABEBEiEiEiEhERIQAAEBARAAAi7SERERERERITHSIRgkeUJCIiIjNVMzPd707of1l4WFV1/t10N2P/3UYz8vbtc5Z6qJ5ZmoXe3d2N7qjX2t3dmNjd3c7eu62tnI2ailmlmWZpWohVhyL01p5JRDQj/u3Nfc0iEdMREhJKIqKGiZh4mDMRIjOH7oh6rd3d3ZjYTcdnWzvdw+bd3b2a1E0SMTMiMkQ1NMNeTExMW0xcxVzVtHZ7tbu0u6KiKqKi3dONhhIhEeLO29utrZyMmYrZ/e6E/od1WVV159/d2ETb531Dfl7/EXYVMf92dzFvEWRVEiJ2UTERBhMWY3F3Zjbz3232vMZNy41E2FUvOzMrcRETETgzHiIRZiYcUWP/EXYXEV9hNWEWEnJ2IRFmMSESIRLu498/NSZkqofqmaVZ6Hvu525Bce9vbs7sZvH25xPpMRFvZq/tdHa7tdM9bI7bWc12N5mId1RUVENszsXExMXFVcxVTXdEh2O3e7W7tDsqKqKi3dONqiIRgkRzoyIiIjNVM0NrVqVrlml4VXVYzF7OjIZ3r4aFqKqJZ1ipVoiFZ4aJV4XUPZdElDQjMnQzIkKzTDSHEREREiEhIjJzaOVeBQAAHSHBMjsy4i4SIoh2gisSEiPVMwABANAiEy4RdREABCJQIpUId0QnITaDiPg5oxgDAlEHAUAAAyACASERIAEQIoMoKCKHARARAQFRIS4dACAmESJ2iCEhEhECBRGpKhESASEhIQERAAAAAAAgEQERECEBAREhFbkpASIRIRIREREBAiESQTM0IVFRkZFxgYGCaGX17t3fxULi19IsEcMREhJJIqJoiVi3e0UzMjOHZlhWhOnO7I56lyMREnOEMSLWXCOEhIUFIiGIOCIxIxEiIiEQEBEBESARIhIzMzQiESJWmd3e3Ol31s2paIeH7/udJXa0l1eI3ZmcPKZzRHQiIpGMqYqoqoXIQyNGp0VrlkoWUxESEiIzu7sRIzNiJpuqSRdkISExErG7GzE1MSLZZaoUEUMDABAAIkF2ZBbVE1LlEAAQAREhEs7r7u7evdtWQ0h72Z1ZaVs0ZJWZiNtdWZtERGRUiHZomXRleJhFTWiZGgAQACAAEyFFRENZIkAzU2R04RhWBzMAEACxhbxzlIhMJRQUQsu2k4lMNSRDISQyESESITQjRCMzIhNCISKRRETp/8vr/p3c7YqpaJdmx+/OSXhth0VzdObrnHxYN3SUlnRkdDUzdlQzMzMzMjMiIiIyIyIiIiIiIu/MIiLKSzUyMzQlIxMSISIinMm+vkU0NXfMzHdVRDMjZFfIRc2Y1EIsx0VEMRMRIiIiMyMREQAyIgEBAQAAAAAjMgAAAAAAAAAAEBEyIhERZVIhEREAAAARIiABMRMRAAAAACAhIgIAAAAAADEjIiIRAQEREhIhABARMgBCAAEhYolpRfmO+oheVzU0UgAAAAARAH01xBUCIRS9GxEQQMTMBQAAABBLFAEAsFsQEdESAREREREh4dICAAAAAAAAARARIhIhIhIRESEAABAhAQAAERERERERERERERERAAABABE1JQEiARQTEhAAMCIRITFDNBUjUxQhMTIAM0JjVSckRHIUEiEzRGaNu2h1YdksMxUTQCEjIxIyISIyMxQQEiEUM1QTNQQxNBIgEiEyARMiQUYgFBQkUjFlNyQzI0RmuRaFI8Q1MkESIFI1IRISM0MhUW1dIoJIhRUyIhQSUocHI0CFiCMSFBEQITURJUMkEiFipdrt3S0iu7ubq6u73e6aiWVVmKlnVlVlIzPd3d2Z3a2rfai6W1RFQzQzMiIjQ1UzZpipqqqqu7uqqpqqqZqpqsruzuzu7qqqqqq7u7qru6q7qzpjZIeFqdvezdzt3e3dzd3efXd2d4iZmYmIIyMzI0NEMjMiIzSjqqqqurqqy8vN3LxVzL3Mq9q8q2uGqLeHapakqZfLu729oqqqqtzbfXZmd1aVd1VFoqq6q7q7u7u7Z2ZFZWZnd4eYqYmYqaqquru7u8rN3K3Kd3dUREQzRDQy3d3dzcyd2pmpqrtVVVVV3cy83VVlZlVlZlZVVaqqqbuamqmqioqHy0VVRGWlmGemOzNVhnd3zOt+iKq4LBEiIpK5qam5m8jc3d7u3d3di7nMvHxVZ1ZUmqqZqqlVljLMvKrM3M7u3tyqq7u7u7yrqrq7u8u7ZWZ2d4d4h3eGd7vLzMvLzOzMy7urm5nJu6dpNUU0zLzbzL1aRMy8u7u7zNy72+7u7v7u7m5mV0Q0M1QVEWJFiae7urq8zNzd7apVZVVkpczKvMtlZWZnRjQjEbHLvMu7u7uqmZnK293d3ambmaq6u7u7y7zcnJmpuau7u6rMzMwREjNmJZK8zdzLVmWHh5iYiJiZqaqqqsu8ve3ezNvuzsyINySq7J2Zmam6uru7u5ubZrq7O1QyExERsLtXmZmZqpqqqruqqnmGmopENCIRERGqmZmZaOPu7r273d3NzrzLqrm73c7t7v7u7u7u7u7u3c27q5re7n27upqZu1aJuaqqRUVURJO6youJVWV2hneHeGdWJSFzh6q6uru7q7uamcubVkSZqqubRIjI7t7dzMu7rbqambns7sycZpp5dyISEaqZqYmYqjQ2piYhEhMzNXh3mYeYNFU2kqqKIiKZmYGIuKoaqbqZmRoRkYmbk0Z2knklU5aZqYmYiYiZmIgZETEjNUJ0iJgpIhEBkZmZWUVVlWklIkQ0I5mYiJmZmVZVRXh3ZkRUREVUVZmZVSIyM2YnEZmZd3eZSWQzExERgYiYOEM0k4iIiCKZmZmDiIhXmaiZJDEXmZmZiYiIiKqZmZqZiJgTkSIyBBERERGRiJmImJl3h4iZiZiYiZiZmVZmERERITIyRJmamgkAEAARIhESM0M0M5mZiJhmZ2ZnESFCmAkAESFhVWUREhFRVSISmZmZmYhJRBJydhIRcRERERJ3eAGRiJhJFSMSERERdhYRQjMkIhEiIkIlkolZRRSCkJlZVlZVhohmVneXiYmIeHgoMRQRARAQMCSCmZl3iIiJmXiYGYhSZVQhEYcoIRISISIREhICEREiYnaYiJmJiFdFAAERERIRIiESEREBEAEAEBFhhZhZZhURAAAAAAAAERFERESImIgCkSEIESJ3EYiISIQYEjIUIYhpFxFhZxCJVRIRARBHNBGBiJiIiCEWiIiIiHgRQhKIiIiIiJmZmXh3doaJaVV2hpiIiIiIiIhYRUSImImYZmaJiZgoEZiJiYiIiIiJiYh4GREXUQIhmUhUiIiJRWiIiGZ3GACJIRSIRFWFWJgRAIBUSEQAMmeWiIhViGgGAAAAM2YmAgAAAHBmEAVEFAGAAlCIVESIEFUAAABAFAEAAEiEAAAARDMAAIiIiHAHEYgAFQGIVVZFiAiBhYiId0d2RHaIiIhSAAKFCIGGEASISERYd4gAEHeIhQB4h1ZFdnaIaIV4WHZ3hxgBAHdmhohEiIiIiHdmRlWIWHVXQxgBQHd3h4iHeIhliGVGOICIiIZIdIeIRERFhIhIiGhlCAAigkhEhGhmd4eIiHhnZoeHiGgHABABMEV0VzZDABARAHBYBQAAAAAAAIBARQB3eFVlVQcAACAhIgAAACJ2AXBnZYd3CCCBiIgIQBUBcHd3REQAADMAAHR3iFVkdVV3d3d3AQEAAAAAABBmdyMDAAAAEBERR3d3d0V0hoh3RkQIAAAiMzMCcFdldkdHhUdUVXd3V1VVRFVFZEQ0RDMAIDJ3RESIAAAAMwMRIQAQEAAAAAAQEREAEBEBEQFARAQAEBEAACMAAAAAAQAAABEAAAAABCBVAAAAACJVAFV3IjNEAAAgMgMARAUQUFQGAFAREREhAAAAAAEQABARAREAAAARQ1VENTM0Q0QEAAAQEVFUdXdHRERDd3d3d2YzM0NEdHd3d3dEVHd3hjgHEQEBAHB3RER3dndHNFRVd3d3VURkdnd3R0R3d1dfVERkdgAi/0REZWWH9QECAAAiQlRDM0MzJCIRcXcnEhFwd3d3QQIAEBEREQEiAhJ2ZhEAESMCARARMQN2RBNmVVZVZmZ3ZnZmdneHZ2ZVdnd3Fy8SYSIRERAzQxQRISIhJSMvLyViUV8zc3dmZmZmZmZmRURENENEREQ0MzMzQ0RVdnd3d3d3d3d3dxcUEhBDMyAvIyJPQwERMTMjESIRETI1MyMSIiE/MRETExYR8/LyM3QnH/I/ExIjFvT1VSf//zUTM2T/QyP/9RNz///0f/dH/3RPQ/P///9mJjP0//9PdfX//382YzZjVWVmNmdmZmYzM2ZmZmZmdmc0MzMzMzMzMzNTVWZmZmZmZnZHNDMzQ0RUZWZmdnd3NzNDZnZWRDZjZlU2Y2ZmNlZlZjMzMzNmZmZmZmZmREQzMzMzM0NEZmZmZmZmZlZFMzMzMzMzVWVmZmZmZmU2u7ucvKq6zd2aiWVFmKlnZmVmNDTu7u6rzZ2JfKi6XFRGVEQ0MzNEMkQyZYe5qqu6u7uqq6qqqaq5u8vuzuzt7qqpmaqqurqru6q7q0pkZHeEqdru3dzt3e7dzd3ejXeGqquqqruLERIiEjIzU0QjNFWkqpqZqZmqu8vN3LxWzL28q9q8q3uVmJZ2aYWkqZfLzM7NoaqqqrvafHZ2eFZ1dlVFoqq6q7q7u7u7Z2ZFZWdnh4eYqYmYqaqquru7u8vd3b3Lh4k0MzMyQzQi3t7t3t2t25mpqrtVVVVmzcyrzFVld1VVVFZVVZqaqbuZmamqioqHy1VVVWZ1dlaGODNVdldmutp9iKq4LCIiM5O5qam5mrjc3e7u7t3ei7m7rFw0RTQymqqZqqlmtyLMvKrM3M3d3dyqq7u7u7ybqam6u8q7ZVZ2d4d4h3eGeLvLzMvLzNzMy7urm5mJiYh4VmdWzLzbzM1cRcy8u7u7zNy72+7u7v/u7m5mRzQzMlQUEXNmmairqqq7y9zd7aplZVZlpczKvMtVZWZXV1Y0IrLLvMu7u7uqmanK283d3ambmaq7u7u7y7zdnZmpuru7u6vMzMwREiJEJIKqzNzLZmWHh5iYiJiZmZqqqsu8ve3ezNvuzsyISCSq7J6Zmamqqrq6u5urd7q7S1UzEyERsLpomZiZqqq6q6u6uVh0mmozIyIREQG7upq4TOLu7r273t7dzrzLqrm73c7t7v7u7u7u7u7t3c27m5re7Y2qqpqZmXeJiYmYVmZlVJS6yqyqZnaZqIa4Z1VEFBFSdpm6u7u7u7uamcurRjOZqqt6RIjI7t7dzMu7rbqambnc3buMVZqJiCISEaqZqZqZqjQ3xxgREiMzNXh3mYeYRFU2k5mJIhKZmWJ3uKoZqbqIeBoRkZmak1VmknklU5aZmYiIiYiZdncXESEzNjJjiJgpIhERkZmZWVVElGkkIkM0I5iYiJmZmXhnZnh3ZlVVVURUVZmZRhIhMmYnEpmIeFaJWWYzExEQgXiYOEM0k4iIiCOZmZmCiIlZmaiZJDEXmYmIiYiIiKqZmYqIiJgTkCIyAxERABCQiJmImJmIiIiZiYiZeYiZmVZlAAERITJCM5mamhkQEBEREhISM0M0M5mZiJh2d1VWESEymBkRESFSVWUREhFRVSIiiImImYlZVRJydhIRcQERERJ3eBGRiIdZJSMSERERdiYRQzMkMhERIkIlgohIRBSCgYlYVkZEhYiId3eXiYmIeHgoIRQRERAQMCSCmIhoZoeJmYiGGIhSZUQhEYcoIRISISIREhICABAiYnaYiJmJh1dFAAERERIRIiESEREBAAAAABFhhZhYZhURAREAEQAQERFEVFSYmIgSkCEIESJ3EYiISIUYEjIUIYh5FxFhZxGIRhERERFHNBGBiJiIiCEWiIiIiHgRQhKIiIiIiIiIiIiIdoaJWVVlhZiIiIiIiIhoVlWImImYZlaJiZgpAYiIiIiHh4iIiYiHKREXURIhiUhUiIiIRGiHiGh3GABoIRSIRFWEaJgQAIFEWFUAIlWEiIh2iGgGAAAAM2YmAgAAAHBmEAREFAGAAlCIRESIEFUAAABAFAEAAEiFAAAARDMAAIiIiHAHAHgAFQGIVVZliAiBhYiIZ0ZmRHeIiIhSAAKFCIGEEASISER4d4gAAHeIhAB4h0REdXZ4aIWIWHZ3dwgAAHdmhohEh3d3eHdmNlV3WHVXRBcBQHh3iHh3d4dlh2VGN4CIiHZHdHeIRERUdndHh2h2BwAigkhEdWdVZnZ3d3hnZnd3eGcHAAAAQEV0RzUzABARAIBoBhAAAAAAAHBARQB3d1VVVQcAACAiIgAAACJ2AXBnVXd3CCBxd3cHQBUBcHeHVFUQAEQAAHR3h1RkdVV3d2d3AAEAAAAAAABVdyICAAEAEBERR3d3dkV0dHd3RUMHAAAiMzMCgEdldkc2dUdUVWZ3V1ZVRVVEZEU0NDMAIDJ3VEN3AAAAMwMREQAQEAAAAAAQEQAAEBEBEQFARAUAEBEAACMAAAAAAAAAAAEAAAAABCBVAAAAACJUAFZ4IjNEAAAQIgIAQwQAUFQGAFAREBERAAAAAAEQACARARAAAAARM1VENTM0Q0QEAAAAEUFDdHdHRENDdnd3d2ZENEQ0c3d3d3dFRHd3dkcHEQERAHB3RDRmZndHNFRVd2dmVURTd3dnVkR3d1dfVERUdgAi/0REVWaH9QECAAAiQlQzM0MzIyIRYWcmAhFgZmZ2QREBECEREQESAQJ3ZQEBESMCARABQQN3VRNnZmZmZmd3VWVVZWZ2Z2ZVZWZmFy8SYSIRESEjQhQSESIhJSMvLyVhUV8zc3d3d3d3d3d3RUQzM0NEREQ0MzNDRFRVZWZmZmZmZmZmdxcTEgEzMyEvIxFFVBERMTIjEiISEDM1MyMiIiEvMRETExYR8/PzM3QnH/I/ExMjJfT1VCf//yUSM2T/QxP/9RNz///0f/dH/3RPQ/P///92NjPz//9PdfX//383YzZTVWRmNmZWZlYzM2ZmZmZmZlZEMzMzMzMzMzNTVWZmZmZmZmZGNDMzM0RkZmZmZmZmNjMzZmZmRDZjZmY2U1VlNlZlZjMzM0NlZmZmZmZmRUQzMzMzM0NEVWZmZmZmZmY1MzMzMzMzVFVlZmZmZlU1zMyLqt7u3e2aiWVVmKlnVlVmNDTt3d2Zzb2rfai6W1RGU0Q0MzNEQ1UzVYioqqu6u8vMzN3d3d3t7szdzdzt7u7t3d3u7u3e3c3t3l2Flqmnu9vezdzt3e3dzd3ejXeGmJmZmZmIIiMzI1NEY1UzRGa1vKuqqpqqy8vN3LxVzL3Mq9q8vGyFt7iZi7imqZe7u6ys0t3d3czcfXZmd1Z1ZlVF4u7u7u7u7+7uZ2ZFZWdnd4eYqYmY2dzN3d3e3c3N3K26dndVVEQzRDQy3e3dzbydyczc3d1EVFVV3dzM3WZ2d2Z2dmdmVbu7u7zNzdzdioqHy1ZVVWaGdlaFOSJVdYaIzNt9iKq4LCIiM5S5qam5m8jc3e7u7u7drMvczX1VZ2ZUvMy7zcx3ljK8vKnM7O7u7u67u8zMzMzc3e3u7u7uZVZ2d4d4h3eGeMvL3evu7u7My7urm5mJiXh4VmZF3t3d3axKRO7u7u7t7d672+7u7v7u7m5mV0Q0M1QlIoN3qrnMu7q8zNzd7aplZVZlpczKvMtmZmZnZ1ZEMuPu7d7d3e3d3d3c3t3d7am7u8zc3d3d3d3dzMzc3d7u7u7u7u4iJER3NqPM7d7uZmWHh5iIu8vM3d7t3u7u7u7u7u7dzcyIWDXe7q2qu7vM3MzMzLy9mMvdbHZDJCIR0d15mZmZqqqqqquqqWmGmopEJCIREQGqmpmZaeTu7r273d3NzrzLqrm73c7t7v7u7u7u7u7u3c27q5re7p3LuruqmniZmomZVVVVVLTc3YuIVYeImIeIiHdmFhFid6m6ururu7uqqsybRjTc7u6sVonJ7u7u7u7u7u7ezOzu3sysd92NeDMTEarJzJyZqjQ2phchEiRUR3h3mYeYM1U2o6qKIhLMzIOJuaoaqbqZiRoSwpzL02hmsnw1Vaaaqru7jIiZh4gXECEzRVOFiJgpIhERobu7XFVEpGskIkQ0I7u7u8zMzIh3Z3h3ZlRVVUVUVbrLRRFRVWYnEqq7d1a7bGZEJCIRgYi7OUM0k7u7uyK6u7uUmZlYmaiZJFEXmZmZubu7u6qZmZqamaoUkTNCFRERABGRiJm7u8uIiIiZuruYmZnMzFZlAQERMVNTVZmamhkREREiMxESM0M0M6qqu7t2Z1VWADFTmBkRIjJjVWUjExFRVSISq6uqu7tsVRJydhIRcREiIiN3eBGRi7hcJSMSIhERdhYRQjMkMhEzIkIloqpKRASDoapaVkZEtauIeHe3u6ure3goMiQSARAAMCSimZl3eLiaqXunGrtTZUQhEYc4MiMjMjMiEhICEBAiYnaYiJmJiFdFABESIiMiMyESEQEBEAAAABFhhZhZZhURAREBERERERJVVFS7u7sTkCIIETN3Ebu6SqUaMjIUMbiLJwFhZxG6RhMRAQBHNBGhq5iYqjEWupqZiXgSQhK6q6urqqqZmYiIdoaJWVVllbq6u7qqq6p6Z2aIiImIZla7u7srEZiZmZiZmJmqq4uIKxEXUwIxqUpUu6qJRWqoq2h3GwF5ISSqVVW0WpsRAKFVW1YRMmaVmbp3mmkWEQEAM2YmAgAAEXFmEQVEFAGgAlGqVFWpEVUQEQBAFAEAEUqVEQEARDMAAJmJiHAHEYkBFRGqVVZ1qgqhpaqqiEd2RIiZmapSEAKlCqGVEQSqSkSKd6oBEXiolBF6qFVEdXaaaqWZWoaImBoREXdmpqpEmYmZmZlmRlWZWpVZVBkBUImJmYqIiJhlqWVGOZCZmZZJlJmqRERll5lJqWqHGREiokpUlnl3h4eIiIloZpeZmmgJABABQFWUWTZDABARAJB6BwAAAAAAAIFARQCZmVVlVQcAACAhIgAAACJ2AZBpZpeZGiGBiIgIQBUBkJmZZXYAAEQAAISJqVVldVWZmYmIAQEAAAAAAABmmSMDAAAQEBERWZmIiEWUhYiZRkQIAAAiMzMCkFl1mEhHhUlUVYiYWFVVRFVFZEQ0RDMAIDKIVUSYAAAAMwMRIQAQAAAAAAAQEREAEBEBEQFARAQAEBEAACMAAAAAAQABABEAAQEQBCBVAAAAACJUAHeZIjNDAAAgMgMARAQQUFQGAFAREREhAAAAAAEAABARASEAAAARQ1VENTM0Q0QEAAAQEWFkhohIRERDiIiIiHdFRERElJmIiIhGVJmIl0kIEQEBAICIRESIh4hIRFRViIh4VUR0iJiIaFaImVlfVERkdhAi/0REZWWH9QECAAAiQlREREREJCIRcXgnEhGAiIiIQQEAEREREQEiAhKIdxEAESMCARARMQOYdxN4d3h3d4iYd3d3d4eIeHdnd4d3GCQSYSIRERAzQxQRICIhJSMvLyViUV9EhIiIiIiIiIiIZlVERERERERERERUZWZ3d3d3h4iIiIiIiBgTEhEzMyEfIyJEQwERMTMjESIRETI1MyMSIiE/MRETExYR8/LyM3QnH/I/ExIjJvT1VCf//zUDM2T/QyP/9RNz///0f/dH/3RPQ/P///9mJjP0//8/dfX//382c0d0d4eIR3d3d3czNHd3d3d3d3dWRTQzQzQzMzNkdoeIeHd3d3dnRjQ0VFV2h3d3d3d3R0NEd3d3Zjdzd3c3c3d3N3d3dzMzM1N3d3d3d3d3ZlZERDMzVGVmd3d3d3d3d3dWRDMzM0NEdnd3d3d3d3c37u68zN3dzd2aiWVVmKmJiGZmNETt3e67vZ2JfKi6XFRGVEQ0MzNEZHZVh6rLzMzc3d3u7t3d3d3t7s7dzdzt7u3d3d3uzsu7u7vM3D1kZHd0mdnu3dzt3e7dzd3ejXd2iJmpqZmIMyQzI1NEU0QjNFalq6qqqqqqu8vN3Lx4zL28q9q83p6ompZ2aIWkqZfLzM3N0tzM3bvKfHZ2eFalmWdGwszMzMvd3d3MZ2ZFZWdnh4eYqYmY2d3d3d3e7t7d3c3LmZpEVDQzRDQy3e3u3s293LvLzN1mZXZnzcuqu1VVZlVlZVZVVd3d3d7NzczdioqHy1VVRGWlmYioWkV3qGl2utl9iKq4LBIiM5O5qam5mrjc3e7u7u7ui7i7rIxWZ1ZUzd3M3dxVuDLdzcvt7e7e3d7d3e7u7u3e3e3u7u3dZWZ2d4d4h3iGeN3d7uzu7u7My7urm5mpqpmJaHhX3t3e7s18Z93c3d3d3d272+7u7v/u7m5mV0Q0M1QVEXNmmbm7uqq7y9zd7apmZmZmpczKvMtVZWZnaWc1IsLMzMzMvMu7q6vq3s3c7anb3e3+7u7u7u7dzczc7e7u7u7u7u4REjJEJIKq3N3dZmWHh5iYu8vM3d7u7u7u7u7u7u7dzcyZWTXe7p2Zqqq6uru7u5urd7q7W1UzExERsMtnmqqqu6vLu7y7uoqXqopVNTMiERGrqpqZaeTu7r273t7dzrzLqrm73c7t7v7u7u7u7u7t3c27m5re7Y27qqqaqniZqqqqVnZ2VcXu7byrd3aHh3eHiGdWJSKDmbrMy8zNzN27u928aFa7zc15NJnJ7u7u7u7u7u7ezOzu3ruLZbybmSISIarJrIqZqjRYyCkhIhIzJXh3mYeYVlU2wsycMyPMzHKIuKopqbqZmRoRwZrKtVZ20nwnU8a7y7u7jIiZmZkpIUJVSEN0iJgpIhERwcy7W0VWxWtHNEM0I7u7u6qqqmdWVXh3Z0RVRFVVVbyrZiMyQ2YnEsy7d4m7SmVVFRERgXibOUM0k7u7uzSZmaqTiYlYmaiZJDIXqququru7u6qZmZqZmZkVkTNTBRARERGRiJm7m6l4h4iru7uZmZmqqlZ2ERERMVNTVZmamhkQEBERIiMzM0M0M7zLqrtmd4iIETJTmAkRESFSVWUSIiFSVSISu7u7q6pKRCRzdhMRcQERISN3eBGxi7lKNTUTERERdjYiRDM0UyIiIkIlsrtbVRWDsbxbVmZ3uKt3Z3eXmamre3g4IRQREhERMSSiu6uImbiZuXu5K6pSZWUxEYcoIiMjMjMiIyMTESEiYnaYiJmJh1dFAAERERIiMzIjIRIRERERERFhhZhYZhURABEAAAAAEBFERFSqqqoDkTIIETJ3EaqqSqUqIjIUMbh5JxJhZwGrdiIiEhFHNBGhq5iYmSIWupqZiXgRQhKqqqu7q7u7qoiIdoaJaVWImJmZu7qqu7paVUWImImYZmaamqk6EaiqmpmZmZiZqYuIOREnUhIxuVtWuqqLVWqpqmd3GQCLIxS6RFWWapsRAKBUSkUAIoi3uplmq2oWAQAAM2YmAgAREXFmERRVFQGgElGZVUSqEVUQAABAFAEAEWmlEQEARDMAEIiYmXAHEYgAFRGZZVZVqgmRpZmZiFh2RHeqqqpSERKlCpGnERSZWUR5d6oBEXipphF4qHdnd3aaaoWIWHaImBoBAHdmlplUqZqqmplmZlWZaZVpRBkBUIiIiImIiZllqWVGOpCZmZZJlZmJVVRVlZlJimh3CQAikklEpImIiJipmYp4dpeZqmkJAAAAQFWUeDgzABARAIBoBhAAAAAAAJBARQCZmVVVVQcAACAiIgAQACJ2AYBoZpeZCiCBmZkJQBUBgIiIVFUQAEQAAISJqVVldVWZiHiIAAEAAAAAABBmmSICAAEAEBERSIiIiEWUl5mJZ0YJAAAiMzMCgFh1l0hYlUlUVYiYWFZVRVVEZEU0NDMAIDKIVUWZAAAAMwMREQAQEAAAAAAQEQAAEBEBEQFARAUAEBEAACMAAAAAAAAAAAEAAAEABCBVAAAAACJUAGaIIjNEAAAQIgIAZgcAUFQGAEAREBERAAAAAAEQACARASEAAAARM1VENTI0Q0QEAAAAEXF2h4hIRERDiIiIiHdERERUdYiIiJhGdIiJl0kIEQEBAICIREWIh4hIRFRViIiIVUR0d4eIV0V3iFhfVERUdgAi/0REVWaH9QECAAAiQlREREREJCIRgYgoAhGAiIiIQREBECEREQESAQJ3dwEBESMCARABMQOHZhN3dndmd3eId3d3d4eIeHd3h4iIGC8SYSIRESEjQhQSESIhJSMvLyVhUV9EdHd3d3d3d3d3d2ZWVUREREREREREVFVmd4eIiIiIiIh4dxcTEgEzMyEvIxFFVAERMSIjEiISEDM1MyMiIiEvMRETExYR8/PzM3QnH/I/ExMjJfT1VCf//yUSM2T/QxP/9RNz///0f/dH/3RPQ/P///92NjPz//9PdfX//383c0d0ZnZ3R3d3d3dERHd3d3d3d3dFRDRDRERERER0d3d3d3d3d3dnRjREZWZ2d3d3d3d3R1Rld3d3Vkd0Z2Y3Y2Z2R2d2d0RENFN3d3d3d3d3ZmZWVTQzRFRVd3d3d3d3d2dmRTNDMzREZmZ3d3d3d3Y3";function yA(s){let e=atob(MA),t=[],i=0,n=0;if(s.traverse(o=>{if(!o.isMesh)return;let l=o.geometry.attributes.position.count,{sourceMesh:c,sourceComponent:u}=o.userData;for(let h of[c,u,l])i=i*33+h>>>0;n+=l,t.push(o)}),i!==1821129018||n!==e.length*2)throw Error("Highland visibility data and geometry do not match.");let r=new Uint8Array(n);for(let o=0;o<e.length;o++){let l=e.charCodeAt(o);r[2*o]=(l&15)*17,r[2*o+1]=(l>>4)*17}let a=0;for(let{geometry:o}of t){let l=a+o.attributes.position.count;o.setAttribute("cavity",new Ye(r.subarray(a,l),1,!0)),a=l}}function RA(s){if(s.transparent||!s.isMeshStandardMaterial)return;let e=s.onBeforeCompile,t=s.customProgramCacheKey();s.customProgramCacheKey=()=>t+"|highland-visibility-v1",s.onBeforeCompile=function(i,n){e.call(this,i,n),i.vertexShader=`attribute float cavity; varying float vCavity;
`+i.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
    vCavity=cavity;`),i.fragmentShader=`varying float vCavity;
`+i.fragmentShader.replace("#include <aomap_fragment>",`#include <aomap_fragment>
    // Retain a little indirect bounce even in deep crevices. Polished
    // surfaces still catch grazing highlights from the studio cards.
    reflectedLight.indirectDiffuse *= 1.0 - .83 * vCavity;
    reflectedLight.indirectSpecular *= 1.0 - mix(.43,.83,material.roughness) * vCavity;
    #ifdef USE_CLEARCOAT
     clearcoatSpecularIndirect *= 1.0 - .43 * vCavity;
    #endif`)}}function _A(s,e,t,i,n=""){let r=s.onBeforeCompile,a=s.customProgramCacheKey();s.customProgramCacheKey=()=>a+"|highland-"+e,s.onBeforeCompile=function(o,l){r.call(this,o,l);let c=`varying vec3 finishPosition;
`;o.vertexShader=c+o.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 finishPosition=position;`),o.fragmentShader=c+o.fragmentShader.replace(t,i+`
`+t),n&&(o.fragmentShader=o.fragmentShader.replace("#include <opaque_fragment>",n+`
#include <opaque_fragment>`))}}function SM(s){s.clearcoat=1,s.clearcoatRoughness=.086,s.roughness=.285,s.metalness=.57,s.envMapIntensity=1.14,_A(s,"enamel","#include <lights_physical_fragment>",`
  // Pearlescent white carries predominantly dielectric pigment. Darker
  // metallic finishes retain more of the coloured base reflection.
  float pearl=smoothstep(.20,.77,min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b)));
  metalnessFactor*=1.-.67*pearl;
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
 `)}function xA(s,e){s.color.set(726553),s.roughness=.087,s.metalness=0,s.envMapIntensity=.8,_A(s,e?"canopy":"side","#include <opaque_fragment>",`
  float cosine=saturate(dot(normal,geometryViewDir));
  float reflected=.04+.96*pow(1.-cosine,5.);
  float transmission=.34;
  ${e?`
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
  `:""}
  diffuseColor.a=1.-transmission*(1.-reflected);
  outgoingLight/=diffuseColor.a;
 `)}function IA(s){let e=new Set;s.traverse(t=>{let i=t.material;!t.isMesh||t.userData.lamp||e.has(i)||(e.add(i),i.isMeshPhysicalMaterial&&i.clearcoat>0?SM(i):i.transparent&&i.name==="Geoextwindow0021Mtl"?xA(i,!0):i.transparent&&t.userData.rigPart?.startsWith("window")?xA(i,!1):i.name==="Georimblurlfsub021Mtl"?(i.roughness=.235,i.metalness=.88,i.color.set(11055547)):i.name==="Tire1Mtl"&&(i.normalScale.setScalar(.91),i.roughness=.86))})}var ea=new z;function pi(s,e,t,i,n,r){let a=2*Math.PI*n/4,o=Math.max(r-2*n,0),l=Math.PI/4;ea.copy(e),ea[i]=0,ea.normalize();let c=.5*a/(a+o),u=1-ea.angleTo(s)/l;return Math.sign(ea[t])===1?u*c:o/(a+o)+c+c*(1-u)}var El=class s extends Nt{constructor(e=1,t=1,i=1,n=2,r=.1){let a=n*2+1;if(r=Math.min(e/2,t/2,i/2,r),super(1,1,1,a,a,a),this.type="RoundedBoxGeometry",this.parameters={width:e,height:t,depth:i,segments:n,radius:r},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let l=new z,c=new z,u=new z(e,t,i).divideScalar(2).subScalar(r),h=this.attributes.position.array,d=this.attributes.normal.array,A=this.attributes.uv.array,m=h.length/6,g=new z,p=.5/a;for(let f=0,S=0;f<h.length;f+=3,S+=2)switch(l.fromArray(h,f),c.copy(l),c.x-=Math.sign(c.x)*p,c.y-=Math.sign(c.y)*p,c.z-=Math.sign(c.z)*p,c.normalize(),h[f+0]=u.x*Math.sign(l.x)+c.x*r,h[f+1]=u.y*Math.sign(l.y)+c.y*r,h[f+2]=u.z*Math.sign(l.z)+c.z*r,d[f+0]=c.x,d[f+1]=c.y,d[f+2]=c.z,Math.floor(f/m)){case 0:g.set(1,0,0),A[S+0]=pi(g,c,"z","y",r,i),A[S+1]=1-pi(g,c,"y","z",r,t);break;case 1:g.set(-1,0,0),A[S+0]=1-pi(g,c,"z","y",r,i),A[S+1]=1-pi(g,c,"y","z",r,t);break;case 2:g.set(0,1,0),A[S+0]=1-pi(g,c,"x","z",r,e),A[S+1]=pi(g,c,"z","x",r,i);break;case 3:g.set(0,-1,0),A[S+0]=1-pi(g,c,"x","z",r,e),A[S+1]=1-pi(g,c,"z","x",r,i);break;case 4:g.set(0,0,1),A[S+0]=1-pi(g,c,"x","y",r,e),A[S+1]=1-pi(g,c,"y","x",r,t);break;case 5:g.set(0,0,-1),A[S+0]=pi(g,c,"x","y",r,e),A[S+1]=1-pi(g,c,"y","x",r,t);break}}static fromJSON(e){return new s(e.width,e.height,e.depth,e.segments,e.radius)}};function SA(s){let e=[];function t(a,o,l,c,u,h,d,A=0){a.deleteAttribute("uv");let m=a.index?a.toNonIndexed():a;m.translate(o,l,c),m.clearGroups();let g=new Uint8Array(m.attributes.position.count*4),p=[u,h,d,A/.2].map(f=>Math.round(255*f));for(let f=0;f<g.length;f+=4)g.set(p,f);m.setAttribute("finish",new Ye(g,4,!0)),e.push(m)}for(let a of[!0,!1])for(let o of[-1,1]){let d=function(T,N,x,R=T,C=!1){let O=new Sr(R,T,N,x,1,C);return C||O.setIndex(new Ye(O.index.array.subarray(0,O.groups[2].start),1)),O.rotateZ(-o*Math.PI/2)},c=a?-1.48194:1.39125,u=a?o<0?.79797:.79889:o<0?.80657:.80601,h=T=>o*(u+T),A=a?.163:.154;t(d(A,.023,40),h(.013),.3451,c,.211,.43,.73,A),t(d(.085,.042,24,.077),h(.043),.3451,c,.068,.51,.47);let g=c+(a?1:-1)*(A-.014);t(new El(.078,a?.141:.12,.063,1,.014),h(.018),.3451,g,.047,.54,.36),t(new Nt(.014,.082,.046),h(.057),.3451,g,.104,.38,.5);let p=d(.005,.004,6);for(let T of[-.029,.029])t(p,h(.065),.3451+T,g,.24,.29,.79);t(d(.028,.017,24,.026),h(.098),.3451,c,.041,.32,.45);let f=d(.015,.009,8),S=d(.0118,.013,6,.0118,!0),y=d(.0118,.002,6,.0098);for(let T=0;T<5;T++){let N=(54+72*T)*Math.PI/180,x=.3451+.057*Math.sin(N),R=c+.057*Math.cos(N);t(f,h(.0905),x,R,.027,.57,.28),t(S,h(.101),x,R,.142,.32,.78),t(y,h(.1085),x,R,.255,.31,.78)}let E=-Math.PI*.29,w=.3451+.235*Math.sin(E),b=c+.235*Math.cos(E);t(d(.006,.034,6,.006,!0),h(.121),w,b,.018,.62,.12),t(d(.0068,.009,7),h(.141),w,b,.069,.42,.58)}let i=rl(e);for(let a of e)a.dispose();let n=new Mt({name:"Highland wheel hardware",envMapIntensity:.68});n.onBeforeCompile=a=>{let o=`varying vec4 wheelFinish; varying vec2 brakePosition;
`;a.vertexShader=`attribute vec4 finish;
`+o+a.vertexShader.replace("#include <begin_vertex>",`
   #include <begin_vertex>
   wheelFinish=finish;
   brakePosition=position.yz-vec2(.3451,position.z<0.?-1.48194:1.39125);
  `),a.fragmentShader=o+a.fragmentShader.replace("#include <lights_physical_fragment>",`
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
  `)};let r=new Oe(i,n);r.name="Highland_wheel_hardware",r.receiveShadow=!0,s.add(r)}var bM=`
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
`,TM=`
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
`,wM=`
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
`;function zM(s,e){let t=s.onBeforeCompile,i=s.customProgramCacheKey();s.customProgramCacheKey=()=>i+(e?"|seat":"|trim"),s.onBeforeCompile=function(n,r){t.call(this,n,r),n.vertexShader=`varying vec3 cabinPoint;
`+n.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 cabinPoint=position;`),n.fragmentShader=bM+n.fragmentShader.replace("#include <lights_physical_fragment>",(e?TM:wM)+`
#include <lights_physical_fragment>`)}}function CM(s){let e=s.onBeforeCompile,t=s.customProgramCacheKey();s.customProgramCacheKey=()=>t+"|wheel-inlays",s.onBeforeCompile=function(i,n){e.call(this,i,n);let r=`varying float cabinMetal;
`;i.vertexShader=r+i.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
   vec3 hub=position-vec3(-.375,.868,-.393);
   bool lettering=all(lessThan(abs(hub),vec3(.034,.004,.004)));
   vec3 roller=vec3(abs(hub.x)-.097,hub.y+.002,hub.z+.016);
   bool button=dot(roller,roller)<.00815*.00815;
   cabinMetal=lettering?1.:(button?.24:0.);`),i.fragmentShader=r+i.fragmentShader.replace("#include <lights_physical_fragment>",`
   diffuseColor.rgb+=cabinMetal*vec3(.38,.40,.42);
   roughnessFactor-=cabinMetal*.18;
   metalnessFactor+=cabinMetal*.51;
   #include <lights_physical_fragment>`)}}function bA(s){let e=new Set;s.traverse(t=>{if(!(!t.isMesh||t.userData.lamp||e.has(t.material))){if(t.geometry.attributes.cabinA)zM(t.material,t.material.name==="Ln7Mtl");else if(t.name==="Static_Georimblurlfsub01Mtl"&&t.castShadow&&!t.material.vertexColors)CM(t.material);else return;e.add(t.material)}})}var VM=Du([[415,901,2],[493,907,4],[617,910,6],[678,909,8],[699,906,10],[714,897,12],[726,880,13],[738,847,14],[745,819,15],[744,808,12],[717,804,9],[666,806,7],[582,807,6],[547,814,2]]),NM=Du([[400,894,2],[488,899,4],[605,899,5],[643,898,5],[675,896,5],[687,892,5],[695,886,6],[707,868,6],[716,849,6],[724,815,6]]),PM=Du([[345,607,2],[421,616,4],[501,621,4],[560,624,5],[582,623,6],[605,618,7],[673,624,7],[736,630,7],[760,636,8],[785,646,9],[813,663,11],[851,686,11],[891,705,2]]);function Du(s){let e=0;return s.slice(1).map(([t,i,n],r)=>{let[a,o,l]=s[r],c=Math.hypot(t-a,i-o),u={x0:a,y0:o,w0:l,length:c,offset:e,dx:(t-a)/c,dy:(i-o)/c,dw:(n-l)/c};return e+=c,u})}function Pu(s,e,t){let i=1/0,n=0,r=0;for(let{x0:a,y0:o,w0:l,length:c,offset:u,dx:h,dy:d,dw:A}of s){let m=Math.min(c,Math.max(0,(e-a)*h+(t-o)*d)),g=e-a-m*h,p=t-o-m*d,f=g*g+p*p;f<i&&(i=f,n=u+m,r=(p*h-g*d)/(l+m*A))}return[n/7.5,r]}function DM(s,e,t,i){switch(s){case 1:case 2:return[(e-763)/51,(t-666-(e-763)*.25)/36];case 3:case 4:return[(e-486)/54,(t-617-(e-487)*.204)/Math.max(6,(e-455)*.112)];case 5:case 6:return Pu(PM,.72*e+.68*(2200+i),t);case 13:case 14:return[e/7.5,(t-597-(e-468)*.063)/8];case 23:case 24:return Pu(NM,e,t);case 25:return[e/8,(t-1109.5)/4.5];case 26:case 27:return Pu(VM,e,t);default:return[e/8,(t-345)/11]}}var UM=`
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
  surface*=.44+.36*core+.077*rib;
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
  surface+=vec3(.007,.022,.04)*iris+vec3(.008,.022,.045)*bezel;
 }
`;function LM(s,e){let t=s.onBeforeCompile,i=s.customProgramCacheKey();s.customProgramCacheKey=()=>i+"|lightforge-optics",s.onBeforeCompile=function(n,r){t.call(this,n,r),n.uniforms.lensKind={value:e},n.vertexShader=`attribute vec2 lens; varying vec2 vLens;
`+n.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 vLens=lens;`),n.fragmentShader=UM+n.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
   float facing=clamp(dot(normal,normalize(vViewPosition)),0.,1.);
   if(lensKind<.5)lightGuide(diffuseColor.rgb,totalEmissiveRadiance,facing);
   else projector(diffuseColor.rgb,totalEmissiveRadiance,facing);`)}}function TA(s){let e=new Set;for(let{id:t,objects:i}of s){if(!(typeof t=="string"&&t.startsWith("fascia-"))&&![1,2,3,4,5,6,13,14,23,24,25,26,27,28].includes(t))continue;let r=t===1||t===2?2:t===3||t===4?1:0;for(let a of i){if(e.has(a))continue;e.add(a);let o=a.geometry,l=o.attributes.position,c=new Float32Array(2*l.count);for(let u=0;u<l.count;u++){let[h,d]=DM(t,1e3*Math.abs(l.getX(u)),1e3*l.getY(u),1e3*l.getZ(u));c[u*2]=h,c[u*2+1]=d}o.setAttribute("lens",new Ye(c,2)),LM(a.material,r)}}}function BM(s,e){let t=s.geometry,i=t.attributes.position,n=c=>i.getZ(c)-(1.965-.055*(i.getX(c)/.7)**2),r=[[],[]],a=[];for(let c=0;c<t.index.count;c+=3){a.length=0;for(let u=0;u<3;u++){let h=t.index.getX(c+u);a.push({index:h,d:n(h)})}for(let u=0;u<2;u++){let h=[];for(let d=0;d<3;d++){let A=a[d],m=a[(d+1)%3];A.d>=0==!!u&&h.push(A),A.d>=0!=m.d>=0&&h.push({index:A.index,next:m.index,t:A.d/(A.d-m.d)})}for(let d=1;d+1<h.length;d++)r[u].push(h[0],h[d],h[d+1])}}let o=c=>{let u=new at;for(let[h,d]of Object.entries(t.attributes)){let A=new Float32Array(c.length*d.itemSize),m=0;for(let g of c)for(let p=0;p<d.itemSize;p++){let f=d.getComponent(g.index,p);A[m++]=g.next===void 0?f:f+(d.getComponent(g.next,p)-f)*g.t}u.setAttribute(h,new Ye(A,d.itemSize))}return u.normalizeNormals(),u},l=new Oe(o(r[0]),s.material);l.name="Rear_quarter_returns",l.castShadow=l.receiveShadow=!0,e.add(l),s.geometry=o(r[1]),t.dispose()}function FM(s,e,t,i,n){let r=s.geometry,a=r.index;if(!a||a.count!==10313*3||a.getX(2457*3)!==1645||a.getX(3560*3)!==2779)return;let o=[[2599,2600],[2635,2638],[2680,2760],[3017,3021]],l=[],c=[],u=0;for(let A=0;A<a.count;A+=3){let m=A/3;u<o.length&&m===o[u][1]&&u++,(u<o.length&&m>=o[u][0]?l:c).push(a.getX(A),a.getX(A+1),a.getX(A+2))}let h=new at;for(let[A,m]of Object.entries(r.attributes))h.setAttribute(A,m);h.setIndex(l),r.setIndex(c);let d=new Oe(h.toNonIndexed(),e.material);d.name="Trunk_painted_edge_returns",d.castShadow=d.receiveShadow=!0,t.add(d),n(d,i)}function OM(s){let e=[[.515,.75,2.146],[.625,.749,2.136],[.734,.754,2.079],[.771,.787,2.035],[.765,.863,2.023],[.733,.927,2.007],[.673,.955,2.017],[.592,.965,2.036],[.51,.932,2.08]],t=[],i=[];for(let a of[-1,1]){let o=t.length/3;for(let[l,c,u]of e)t.push(a*l,c,u);for(let[l,c,u]of e)t.push(a*(.64+(l-.64)*.65),.847+(c-.847)*.64,u-.012);t.push(a*.64,.847,2.082);for(let l=0;l<e.length;l++){let c=(l+1)%e.length,u=o+e.length,h=u+e.length;i.push(o+l,o+c,u+c,o+l,u+c,u+l,u+l,u+c,h)}}let n=new at;n.setAttribute("position",new it(t,3)),n.setIndex(i),n.computeVertexNormals();let r=new Oe(n,new Mt({color:2369580,roughness:.85,side:_t}));r.name="Rear_body_lamp_recesses",r.receiveShadow=!0,s.add(r)}function ZM(s){let e=[[[0,1.083,1.968],[0,1.06,1.992],[0,1.043,2.024]],[[.25,1.068,1.941],[.25,1.05,1.969],[.25,1.036,2.012]],[[.43,1.046,1.907],[.43,1.023,1.941],[.43,1.006,1.975]],[[.51,1.021,1.891],[.51,.996,1.935],[.51,.958,2.034]],[[.6,1.004,1.89],[.6,.978,1.943],[.6,.936,2.045]],[[.67,.976,1.907],[.67,.953,1.953],[.67,.917,2.035]],[[.71,.946,1.927],[.71,.932,1.962],[.71,.906,2.018]]],i=[...e.slice(1).reverse().map(o=>o.map(([l,c,u])=>[-l,c,u])),...e].flat(2),n=[];for(let o=0;o<i.length/3-3;o++)o%3!==2&&n.push(o,o+1,o+3,o+1,o+4,o+3);let r=new at;r.setAttribute("position",new it(i,3)),r.setIndex(n),r.computeVertexNormals();let a=new Oe(r,new Mt({color:1513756,roughness:.65,side:_t}));a.name="Rear_trunk_gutter",a.receiveShadow=!0,s.add(a)}function wA(){let e=new Uint8Array(16384),t=17;for(let n=0;n<e.length;n+=4){t=Math.imul(t,1664525)+1013904223>>>0;let r=166+(t>>>25)*.7;e[n]=e[n+1]=e[n+2]=r,e[n+3]=255}let i=new Ri(e,64,64);return i.wrapS=i.wrapT=Vi,i.repeat.set(5,5),i.magFilter=xt,i.minFilter=Qt,i.generateMipmaps=!0,i.needsUpdate=!0,i}function qM(s,e,t,i){let n=[[.56,1.044,1.95,1.008,1.942],[.644,1.029,2.045,.962,1.956],[.693,.993,2.146,.919,1.987],[.716,.962,2.19,.89,2.007],[.712,.924,2.204,.859,2.02],[.686,.871,2.192,.818,2.037],[.61,.812,2.175,.788,2.075],[.55,.725,2.194,.727,2.123],[.497,.66,2.226,.665,2.163],[.46,.638,2.251,.649,2.192]],r=[],a=[],o=[],l=31;for(let[A,m,g,p,f]of n)for(let S=0;S<l;S++){let y=2*S/(l-1)-1,E=y*y,w=Math.max(0,(Math.abs(y)-.88)/.12),b=m+(p-m)*E+.008*w,T=g+(f-g)*E+.008*w;r.push(A*y,b,T),o.push(A*y,T-b)}for(let A=0;A<n.length-1;A++)for(let m=0;m<l-1;m++){let g=A*l+m;a.push(g,g+1,g+l,g+1,g+l+1,g+l)}let c=new at;c.setAttribute("position",new it(r,3)),c.setAttribute("uv",new it(o,2)),c.setIndex(a),c.computeVertexNormals();let u=new Oe(c,new Mt({name:"Trunk_lid_trim",color:4736583,roughness:.96,map:i}));u.material.addEventListener("dispose",()=>i.dispose()),u.name="Trunk_lid_trim",u.receiveShadow=!0,s.add(u),t(u,e);let h=new Mt({color:1513754,roughness:.76});for(let[A,m,g,p]of[["Trunk_latch_cover",0,.086,.049],["Trunk_close_switch",.27,.046,.025]]){let f=new xi,S=.006,y=g/2,E=p/2;f.moveTo(-y+S,-E),f.lineTo(y-S,-E),f.quadraticCurveTo(y,-E,y,-E+S),f.lineTo(y,E-S),f.quadraticCurveTo(y,E,y-S,E),f.lineTo(-y+S,E),f.quadraticCurveTo(-y,E,-y,E-S),f.lineTo(-y,-E+S),f.quadraticCurveTo(-y,-E,-y+S,-E);let w=new Oe(new Dr(f,{depth:.005,bevelEnabled:!1,curveSegments:4}),h);w.name=A,w.rotation.y=Math.PI,w.position.set(m,.688,2.202-.06*(m/.5)**2),s.add(w),t(w,e)}let d=new Mt({color:3159355,metalness:.4,roughness:.44});for(let A of[-1,1]){let m=new pn([[A*.555,e.position.y,e.position.z],[A*.55,.984,1.596],[A*.54,.909,1.714],[A*.51,.93,1.859],[A*.505,.989,2.041]].map(p=>new z(...p))),g=new Oe(new Zn(m,18,.015,8,!1),d);g.name=A<0?"Trunk_hinge_L":"Trunk_hinge_R",g.castShadow=!0,s.add(g),t(g,e)}}function zA(s,e,t,i,n,r){i&&(BM(i,s),n&&FM(n,i,s,e,t)),OM(s),ZM(s),qM(s,e,t,r)}var CA=[0,0,0],HM=[["windowFL",37],["windowRL",38],["windowFR",39],["windowRR",40]],rn=s=>Math.max(0,Math.min(1,Number(s)||0)),Uu=s=>new z(...s),kM=new Set([228,230,231,232,234,235,236,238,256,258,259,260,261,264,271,272,273,274,277,279]),GM=new Set([75,76,77,78,94,95,96,97]);function QM(s,e){let t=s.attributes.position,i=[new Uint8Array(t.count*3),new Uint8Array(t.count*3)];for(let n=0;n<e.length;n++){let r=e[n]?.userData.normalizedBounds;if(!r)continue;let{min:a,max:o}=r,l=n===0?.32:n===3?.23:.34;for(let c=0;c<t.count;c++){let u=t.getX(c),h=t.getY(c),d=t.getZ(c),A=Math.max(a[0]-u,0,u-o[0]),m=Math.max(a[1]-h,0,h-o[1]),g=Math.max(a[2]-d,0,d-o[2]),p=1/(1+(A*A+m*m+g*g)/(l*l));i[n<3?0:1][c*3+n%3]=Math.round(255*p*p*(n===0?rn((d-a[2])/.15):1))}}s.setAttribute("cabinA",new Ye(i[0],3,!0)),s.setAttribute("cabinB",new Ye(i[1],3,!0))}function WM(s,e){s.onBeforeCompile=t=>{t.uniforms.cabinColors={value:e},t.vertexShader=`attribute vec3 cabinA,cabinB;
   uniform vec3 cabinColors[6];
   varying vec3 cabinSpill;
  `+t.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
   cabinSpill = cabinA.x*cabinColors[0] + cabinA.y*cabinColors[1] + cabinA.z*cabinColors[2]
              + cabinB.x*cabinColors[3] + cabinB.y*cabinColors[4] + cabinB.z*cabinColors[5];`),t.fragmentShader=`varying vec3 cabinSpill;
`+t.fragmentShader.replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
    reflectedLight.indirectDiffuse += diffuseColor.rgb * cabinSpill;`)}}function XM(s,e){let{material:t,geometry:i}=s;t.side=_t,t.color.set(1448994);let n=i.attributes.position,r=new Float32Array(n.count);for(let a=0;a<n.count;a++){let o=n.getY(a),l=o;for(let c=0;c<n.count;c++)Math.abs(n.getX(c)-n.getX(a))>.004||Math.abs(n.getZ(c)-n.getZ(a))>.004||(o=Math.min(o,n.getY(c)),l=Math.max(l,n.getY(c)));r[a]=(n.getY(a)-o)/Math.max(1e-4,l-o)}i.setAttribute("spread",new Ye(r,1)),t.onBeforeCompile=a=>{a.uniforms.cutawayAmount=e,a.vertexShader=`attribute float spread; uniform float cutawayAmount;
`+a.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
   vec3 inset = position.z < -0.77 ? vec3(0.0,0.018,0.025) : vec3(sign(position.x)*(spread*0.014 - 0.018),0.008,0.0);
   transformed += cutawayAmount * (inset + vec3(0.0,spread*0.032,0.0));`).replace("#include <project_vertex>",`#include <project_vertex>
   gl_Position.z -= cutawayAmount * 0.018 * gl_Position.w;`)}}function jM(s){let e=s.geometry,t=e.index,i=e.attributes.position,n=[],r=[];for(let o=0;o<t.count;o+=3){let l=t.getX(o),c=t.getX(o+1),u=t.getX(o+2),h=(i.getX(l)+i.getX(c)+i.getX(u))/3,d=(i.getY(l)+i.getY(c)+i.getY(u))/3,A=(i.getZ(l)+i.getZ(c)+i.getZ(u))/3;(Math.abs(h)<.575&&d>1.15&&A>-.6&&A<1.12?r:n).push(l,c,u)}let a=s.clone(!1);a.geometry=new at().setIndex(r);for(let[o,l]of Object.entries(e.attributes))a.geometry.setAttribute(o,l);return e.setIndex(n),a.userData.headliner=!0,s.parent.add(a),a}function VA(s){let e=wA(),t=new Bt;t.name="Highland_Model_3",t.add(s),t.updateMatrixWorld(!0);let i=[],n={},r=[],a=[],o=new Map,l=[],c=new Set,u=[];s.traverse(M=>{M.isMesh&&i.push(M)});let h=(M,V)=>i.find(D=>D.userData.sourceMesh===M&&D.userData.sourceComponent===V&&!D.name.includes("_trunk_"));yA(s);let d=h(12,17);d&&i.push(jM(d));let A=[h(1,0),h(3,1),h(6,1),h(6,2),h(6,0),h(3,0)],m=A.map(()=>new Se(0)),g={value:0},p=(M,V)=>{let D=new Bt;return D.name=M,D.position.copy(Uu(V)),t.add(D),n[M]=D,D},f=p("trunk",[0,1.135,1.55]),S=p("charge",[-.788,.86,1.814]),y=new z(-.94,-.34,0).normalize();for(let[M,V]of Object.entries({mirrorL:[-.86,.947,-.73],mirrorR:[.86,.947,-.73],windowFL:[0,0,0],windowRL:[0,0,0],windowFR:[0,0,0],windowRR:[0,0,0]}))p(M,V);t.updateMatrixWorld(!0);let E=(M,V)=>{M&&(V.attach(M),M.userData.rigPart=V.name)};for(let M of i){let V=M.userData.sourceMesh,D=M.userData.sourceComponent,L="base";V===16&&D>=4&&(L="seat"),(V===11&&kM.has(D)||V===12&&GM.has(D))&&(L="lining"),V===7&&D>=2&&(L="lens");let Z=M.userData.normalizedBounds;(M.userData.headliner||V===8||V===4&&[31,32,33].includes(D)||V>=10&&V<=12&&Z&&Z.min[1]>1.1&&Z.min[0]>-.59&&Z.max[0]<.59&&Z.min[2]>-.55&&Z.max[2]<1.1)&&(L="roof"),M.name.includes("_trunk_")&&(L="lid"),V===12&&[5,29,39,43,137,140].includes(D)&&(L="cargo"),V===12&&[4,73,74].includes(D)&&(L="lampPocket");let ee=M.material,ne=ee.name+L,q=o.get(ne);if(!q){if(q=ee.clone(),q.emissive?.set(0),q.emissiveIntensity=0,q.envMapIntensity=.7,q.side=ni,V===9&&(q=new Ft({name:ee.name,color:3296357,metalness:.64,roughness:.24,clearcoat:.78,clearcoatRoughness:.19,envMapIntensity:1.02}),l.push(q)),(V===11||V===12)&&(q.color.set(1119e3),q.roughness=.5,q.metalness=.16),V===4&&(q.roughness=.42,q.metalness=.12,q.envMapIntensity=.52),V===13&&(q.color.set(9082017),q.roughness=.29,q.metalness=.76,q.vertexColors=!0),(V===14||V===15)&&(q.color.set(V===14?5441814:5318932),q.roughness=.32,q.metalness=.14,q.envMapIntensity=.4),V===10&&(q.color.set(11780813),q.roughness=.31,q.metalness=.78),V===17&&(q.color.set(9934743),q.roughness=.91,q.metalness=0,q.normalScale.setScalar(.62)),L==="lid"&&(q.side=_t),L==="lampPocket"&&(q.color.set(2631978),q.roughness=.88,q.metalness=0,q.side=_t),L==="cargo"&&(q.map=e,q.name="Cargo_carpet",q.color.set(3684153),q.roughness=.98,q.metalness=0,q.vertexColors=!0,q.envMapIntensity=.25),(L==="seat"||L==="lining")&&(q.color.set(L==="seat"?5133920:3358025),q.roughness=.78,q.metalness=0,WM(q,m)),ee.transparent){let Me=L==="lens";q.color.set(Me?1976114:661800),q.opacity=Me?.16:V===8?.66:.61,q.roughness=Me?.2:.18,q.metalness=.05,q.envMapIntensity=Me?.38:.66,q.depthWrite=!1,q.side=_t,q.forceSinglePass=!0}V===16&&D<4&&(q.color.set(4278608),q.roughness=.22),(V===0||V===1)&&(q.emissiveMap=null,q.color.set(724240)),o.set(ne,q)}if((L==="seat"||L==="lining")&&QM(M.geometry,A),L==="roof"&&c.add(M),V===11&&D===117&&(M.position.y-=.025),V===13){let Me=M.geometry.attributes.normal,xe=new Uint8Array(Me.count*3);for(let I=0;I<Me.count;I++){let v=Math.round(52+203*Math.pow(Math.abs(Me.getX(I)),5));xe.fill(v,I*3,I*3+3)}M.geometry.setAttribute("color",new Ye(xe,3,!0))}if(L==="cargo"){let Me=M.geometry.attributes.position,xe=new Float32Array(Me.count*3);for(let I=0;I<Me.count;I++){let v=Math.abs(Me.getX(I)),U=Me.getY(I),H=Me.getZ(I),$=rn((v-.3)/.2),k=rn((1.55-H)/.32),ae=rn((H-2.07)/.16),ue=rn((U-.54)/.27),_e=.99-.24*$-.19*k-.11*ae-.12*ue;xe[I*3]=xe[I*3+1]=xe[I*3+2]=_e}M.geometry.setAttribute("color",new Ye(xe,3))}M.material=q,M.castShadow=!ee.transparent,M.receiveShadow=!0,V===5&&(D===0||D===1)&&E(M,n[D===1?"windowFL":"windowRL"]),V===7&&(D===0||D===1)&&E(M,n[D===1?"windowFR":"windowRR"]),(V===9&&D===11||V===11&&D===269||V===10&&D===2)&&E(M,n.mirrorL),(V===9&&D===15||V===11&&D===226||V===10&&D===3)&&E(M,n.mirrorR),M.name.includes("_trunk_")&&E(M,f),Z&&Z.min[2]>1.9&&Z.min[1]>.6&&Z.max[1]<1.09&&V!==9&&V!==8&&V!==12&&E(M,f),(V===4&&[17,19,22].includes(D)||V===14&&D===5)&&E(M,S)}for(let M of o.values())RA(M);let w=M=>M?(M.userData.lamp||(M.material=M.material.clone(),M.material.emissiveMap=null,M.userData.lamp=!0,M.castShadow=!1),M):null,b=(M,V,D,L=15201791,Z=[0,0,-1],ee=!1,ne=7)=>{if(V=V.filter(Boolean).map(w),!V.length)return;M=Array.isArray(M)?M:[M];let q=M.map(H=>({id:H,channels:M.filter(Number.isInteger),object:V[0],objects:V,value:0,physicalValue:0,normal:Uu(Z),estimatedMapping:ee}));r.push(...q);let Me=NaN,xe=NaN,I=NaN,v=NaN,U=new Se;return a.push(H=>{let $=rn(D(H));U.set(typeof L=="function"?L(H):L);for(let k of q)k.physicalValue=$,k.value=typeof k.id=="number"?rn(H?.lights?.[k.id-1]):$;if($!==Me||U.r!==xe||U.g!==I||U.b!==v){for(let k of V)k.material.emissive.copy(U),k.material.emissiveIntensity=$*ne;Me=$,xe=U.r,I=U.g,v=U.b}}),q[0]},T=(M,V,D=(L,Z)=>Z.z<-.7&&Math.abs(Z.y)<.4)=>{if(!M)return null;let L=M.geometry.index?M.geometry.toNonIndexed():M.geometry.clone(),Z=L.attributes.position,ee=[],ne=new z,q=new z,Me=new z,xe=new z,I=new z;for(let H=0;H<Z.count;H+=3)ne.fromBufferAttribute(Z,H),q.fromBufferAttribute(Z,H+1),Me.fromBufferAttribute(Z,H+2),I.copy(ne).add(q).add(Me).multiplyScalar(1/3),xe.crossVectors(q.sub(ne),Me.sub(ne)).normalize(),D(I,xe)&&ee.push(H,H+1,H+2);if(!ee.length)return L.dispose(),null;let v=new at;for(let[H,$]of Object.entries(L.attributes)){let k=new $.array.constructor(ee.length*$.itemSize);ee.forEach((ae,ue)=>{for(let _e=0;_e<$.itemSize;_e++)k[ue*$.itemSize+_e]=$.array[ae*$.itemSize+_e]}),v.setAttribute(H,new Ye(k,$.itemSize,$.normalized))}L.dispose();let U=new Oe(v,new Mt({name:V,color:3028542,metalness:.35,roughness:.3,emissive:0,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));return U.name=V,M.parent.add(U),U.position.copy(M.position),U.quaternion.copy(M.quaternion),U.scale.copy(M.scale),U},N=[],x=[],R=(M,V,D,L,Z)=>M.map(ee=>{let ne="Rear_fascia_"+D+"_"+V+"_"+ee.userData.sourceComponent,q=T(ee,ne,(Me,xe)=>{let I=Math.abs(Me.x);return xe.z>.7&&I>=L&&I<Z});return q&&(q.userData.sourceMesh=ee.userData.sourceMesh,q.userData.sourceComponent=ee.userData.sourceComponent),q}).filter(Boolean),C=(M,V)=>rn(M?.lights?.[V-1]),O=()=>fe[41]>0,W=M=>O()?Math.max(C(M,26),C(M,27)):0,J=(M,V,D=.008,L=t)=>{let Z=new pn(V.map(Uu)),ee=new Oe(new Zn(Z,Math.max(8,V.length*8),D,6,!1),new Mt({name:M,color:1119772,metalness:.08,roughness:.3,emissive:0}));return ee.name=M,L.add(ee),ee};for(let M of[-1,1]){let V=M<0;b(V?1:2,[h(16,V?3:1),h(10,V?20:22)],ae=>C(ae,V?1:2),15201791,[0,0,-1],!0);let D=T(h(11,V?222:194),"Inner_optics_"+(V?"L":"R")),L=V?[3,7,9,11]:[4,8,10,12];b(L,[D],ae=>Math.max(C(ae,L[0]),C(ae,L[1]),C(ae,L[2]),C(ae,L[3])),15201791,[0,0,-1],!0),b(V?5:6,V?[h(10,8),h(10,11)]:[h(10,7),h(10,29)],ae=>C(ae,V?5:6),15201791,[0,0,-1],!0),b(V?13:14,[h(15,V?0:3),h(10,V?10:23)],ae=>C(ae,V?13:14),16749076,[0,0,-1],!0);let Z=T(h(7,V?4:3),"Headlamp_side_marker_"+M,(ae,ue)=>Math.abs(ae.x)>.81&&ae.z>-1.9&&ue.x*M>.1);b(V?[17,19]:[18,20],[Z],ae=>Math.max(C(ae,17),C(ae,18),C(ae,19),C(ae,20)),16753448,[M,0,0],!0);let ee=h(15,V?1:4);b(V?21:22,[ee,h(10,V?13:14)],ae=>C(ae,V?21:22),16749336,[M,0,0]);let ne=i.filter(ae=>ae.userData.sourceMesh===14&&[0,1,2,3,6,7,8].includes(ae.userData.sourceComponent)&&ae.userData.normalizedBounds.center[0]<0===V);u.push(...ne);let q=V?26:27,Me=V?23:24;b(q,ne,ae=>Math.max(O()?0:C(ae,q),C(ae,25)),16712197,[0,0,1],!0),b(Me,[h(15,V?2:5)],ae=>O()?0:C(ae,Me),16748822,[0,0,1],!0);let xe=V?"left":"right",I=V?[h(10,5),h(10,6)]:[h(10,4)],v=R(I,"tail",xe,.514,1/0),U=R(I,"turn",xe,.45,.514),H=R(I,"reverse",xe,.389,.45),$=b("fascia-tail-"+xe,v,W,16712197,[0,0,1],!0);$.channels=[26,27];let k=b("fascia-turn-"+xe,U,ae=>O()?C(ae,Me):0,16748822,[0,0,1],!0);k.channels=[Me],N.push(H),x.push(v)}b(28,N.flat(),M=>C(M,28),15267071,[0,0,1],!0);let Y=b(25,[h(10,9),h(10,12)],M=>C(M,25),16711939,[0,0,1],!0);Y&&(Y.objects=Y.objects.concat(u));let j=new Oe(new ji(.38,.115),new Mt({color:7897738,metalness:0,roughness:.55}));j.name="Rear_plate",j.position.set(0,.715,2.302),t.add(j),E(j,f);let re=[-1,1].map(M=>{let V=new Oe(new Nt(.043,.008,.021),new Mt({color:6910071,emissive:0,roughness:.3}));return V.name="License_plate_lamp_"+(M<0?"L":"R"),V.position.set(M*.115,.788,2.302),t.add(V),E(V,f),V});b(30,re,M=>C(M,30),15856869,[0,-.8,.2]);let X=new kn(16774106,0,.65,2);X.position.set(0,.79,2.4),t.add(X),E(X,f),a.push(M=>X.intensity=C(M,30)*.11);for(let M=0;M<A.length;M++){let V=new Se,D=b("rgb-"+M,[A[M]],L=>{let Z=L?.interior?.[M]||CA;return Math.max(Z[0],Z[1],Z[2])/255},L=>{let Z=L?.interior?.[M]||CA,ee=Math.max(Z[0],Z[1],Z[2],1);return V.setRGB(Z[0]/ee,Z[1]/ee,Z[2]/ee,ft)},[0,1,0],!1,M===0?7:3);D&&(M!==0&&XM(D.object,g),a.push(()=>m[M].copy(D.object.material.emissive).multiplyScalar(D.physicalValue*(M===0?2.5:3.4))))}let oe=new xi;oe.moveTo(-.037,.026),oe.quadraticCurveTo(0,.043,.037,.026),oe.lineTo(.035,.02),oe.quadraticCurveTo(0,.034,-.035,.02),oe.closePath();let Ae=new xi;Ae.moveTo(-.029,.017),Ae.quadraticCurveTo(0,.029,.029,.017),Ae.lineTo(.008,.009),Ae.lineTo(.003,-.032),Ae.lineTo(-.003,-.032),Ae.lineTo(-.008,.009),Ae.closePath();let ge=new Oe(new On([oe,Ae],16),new Mt({color:1581098,emissive:0,roughness:.3,side:_t}));ge.name="Charge_status_T",ge.rotation.y=-Math.PI/2,ge.position.set(-.797,.889,1.895),ge.scale.setScalar(.48),t.add(ge);let Be=new Se;b("charge-led",[ge],()=>fe[46]>.04?1:0,M=>{let V=M?.closures?.find(L=>L.channel===46);if(!V?.rainbow)return 15135743;let D=V.rainbowColor;return Be.setRGB(D[0]/255,D[1]/255,D[2]/255,ft)},[-1,0,0]);let Ue=new xi;Ue.moveTo(-.03,.007),Ue.quadraticCurveTo(-.03,.022,-.012,.022),Ue.lineTo(.012,.022),Ue.quadraticCurveTo(.03,.022,.03,.007),Ue.quadraticCurveTo(.03,-.02,0,-.031),Ue.quadraticCurveTo(-.03,-.02,-.03,.007);let je=new Oe(new On(Ue),new Mt({color:461067,roughness:.82}));je.name="Charge_inlet",je.rotation.y=-Math.PI/2,je.position.set(-.793,.878,1.976),t.add(je);for(let[M,V,D]of[[-.013,.008,.008],[.013,.008,.008],[-.013,-.009,.003],[.013,-.009,.003],[0,-.018,.005]]){let L=new Bn;L.absarc(M,V,D,0,2*Math.PI,!0),Ue.holes.push(L)}let Xe=new Oe(new On(Ue),new Mt({color:3422270,roughness:.59,metalness:.12}));Xe.name="NACS_inlet_face",Xe.position.z=.001,je.add(Xe),zA(t,f,E,i.find(M=>M.name.endsWith("_trunk_deck")),h(9,21),e),t.updateMatrixWorld(!0);let K=new Map;for(let M of i){if(M.userData.lamp||M.userData.rigPart)continue;let V=M.material.uuid;K.has(V)||K.set(V,[]),K.get(V).push(M)}for(let M of K.values()){if(M.length<2)continue;let V=M.map(Z=>Z.geometry.clone().applyMatrix4(Z.matrixWorld)),D=rl(V,!1);if(V.forEach(Z=>Z.dispose()),!D)continue;let L=new Oe(D,M[0].material);if(L.name="Static_"+M[0].material.name,L.castShadow=M[0].castShadow,L.receiveShadow=!0,t.add(L),c.has(M[0])){for(let Z of M)c.delete(Z);c.add(L)}M.forEach(Z=>Z.removeFromParent())}IA(t),SA(t),bA(t),TA(r),t.updateMatrixWorld(!0);let se=[];t.traverse(M=>{if(!M.isMesh)return;let V=M.geometry.attributes.position,D=Math.max(1,Math.ceil(V.count/240));for(let L=0;L<V.count;L+=D){let Z=new z().fromBufferAttribute(V,L).applyMatrix4(M.matrixWorld);if(se.push(Z),M.userData.rigPart==="trunk")for(let ee of[.75,1.55])se.push(Z.clone().sub(f.position).applyAxisAngle(new z(1,0,0),-ee).add(f.position))}});let Ee=M=>{let V=new Gt;for(let D of M)V.expandByObject(D);return V.getCenter(new z)},Ce={tail:[26,27].map(M=>Ee(r.find(V=>V.id===M)?.objects||[])),headlights:[1,2].map(M=>Ee(r.find(V=>V.id===M)?.objects||[])),reverse:N.map(Ee),fasciaTail:x.map(Ee)},fe=new Float64Array(47),He=new Float64Array(47);He.fill(NaN);let ot=[35,36,41,46];return{root:t,lamps:r,parts:n,paintMaterials:l,chargeLED:ge,fitPoints:se,lightingAnchors:Ce,usesFasciaTails:O,update(M){fe.fill(0),fe[35]=fe[36]=1;for(let D of M?.closures||[])D.channel>=0&&D.channel<fe.length&&(fe[D.channel]=rn(D.openFraction??D.estimatedPosition??fe[D.channel]));for(let[D,L]of HM)fe[L]!==He[L]&&(n[D].position.y=-fe[L]*.53,He[L]=fe[L]);let V=!1;for(let D of ot)fe[D]!==He[D]&&(V=!0,He[D]=fe[D]);V&&(n.mirrorL.rotation.y=(1-fe[35])*1.32,n.mirrorR.rotation.y=-(1-fe[36])*1.32,f.rotation.x=-fe[41]*1.55,S.quaternion.setFromAxisAngle(y,fe[46]*1.65),je.visible=ge.visible=fe[46]>.04);for(let D of a)D(M);return V},setCutaway(M){g.value=M?1:0;for(let V of c)V.visible=!M}}}var Ws=Object.freeze({width:768,height:1024,bytes:6291456,url:"preview/models/studio-environment.rgba16f.gz"});async function NA(){let s=await fetch(Ws.url);if(!s.ok)throw Error("The offline studio lighting could not be read.");let e=await s.arrayBuffer();if(!e.byteLength||e.byteLength>Ws.bytes)throw Error("The offline studio lighting archive is invalid.");let i=new Blob([e]).stream().pipeThrough(new DecompressionStream("gzip")).getReader(),n=new Uint8Array(Ws.bytes),r=0;try{for(;;){let{done:l,value:c}=await i.read();if(l)break;if(r+c.length>n.length)throw Error("The offline studio lighting size is invalid.");n.set(c,r),r+=c.length}}finally{await i.cancel(),i.releaseLock()}if(r!==n.length)throw Error("The offline studio lighting is incomplete.");let a=new Uint16Array(n.length/2),o=new DataView(n.buffer);for(let l=0;l<a.length;l++)a[l]=o.getUint16(l*2,!0);return a}function PA(s){if(!(s instanceof Uint16Array)||s.byteLength!==Ws.bytes)throw Error("The offline studio lighting is unavailable.");let e=new Ri(s,Ws.width,Ws.height,Wt,Ot);return e.mapping=Wn,e.colorSpace=St,e.minFilter=xt,e.magFilter=xt,e.generateMipmaps=!1,e.flipY=!1,e.needsUpdate=!0,e}var Lu=(s,e=0,t=1)=>Math.max(e,Math.min(t,Number(s)||0)),vl={front:[-.6,.15],rear:[Math.PI+.64,.27],driver:[-Math.PI/2,.19],cabin:[-Math.PI+.18,1.15]},is={high:{pixelRatio:1.75,maxPixels:16e5,shadowSize:1024,samples:4},balanced:{pixelRatio:1.25,maxPixels:96e4,shadowSize:512,samples:0},battery:{pixelRatio:1,maxPixels:56e4,shadowSize:256,samples:0}},Xs=["high","balanced","battery"],Bu={headlamp:"Left headlight",taillamp:"Left taillight",fascia:"Left lower rear lamps",rightHeadlamp:"Right headlight",rightTaillamp:"Right taillight",rightFascia:"Right lower rear lamps",wheel:"Front wheel",port:"Charge port",front:"Front \xB7 driver side",rear:"Rear \xB7 driver side",driver:"Driver side",cabin:"Cabin \xB7 roof cutaway",orbit:"Orbit \xB7 drag to explore",custom:"Custom view \xB7 drag to orbit"},JM=new Set(["graphics-initialized","gltf-loaded","atlas-loaded","rig-built","first-composer-start","first-composer-end"]),Fu=class{constructor(e,t,{deferLoad:i=!1}={}){this._startupBegan=performance.now(),this._startupMarks=new Set,this.canvas=e,this.onViewChange=t,this.view="front",this._cutaway=!1,this.stage="studio",this.yaw=vl.front[0],this.pitch=vl.front[1],this.zoom=1,this.last=[null,0],this.snapshot=null,this._stateSource=null,this._stateDirty=!1,this._clockSource="explicit-show-time",this._presented=null,this.loaded=!1,this.lost=!1,this.animating=!1,this._raf=0,this.tween=null,this.renderCount=0,this._snapshotDirty=!0,this._intersecting=!0,this._hasSize=!1,this._disposed=!1,this._paused=!1,this._restorePending=!1,this._loadDeferred=!!i,this._loadStarted=!1,this._readyResolve=null,this._lastRenderAt=0,this._sampleCount=0,this._slowSamples=0,this._fastSamples=0,this._warmupFrames=5,this._renderCpuMs=0,this._frameIntervalMs=0,this._lastQualityChange=0,this.quality="auto",this.effectiveQuality="high",this.adaptationReason="Automatic quality starts at high detail.";try{let n=localStorage.getItem("lightforge-preview-quality");(n==="auto"||Xs.includes(n))&&(this.quality=n)}catch{}this.effectiveQuality=this.quality==="auto"?(navigator.deviceMemory||8)<=4?"balanced":"high":this.quality,this.adaptationReason=this.quality==="auto"?"Automatic quality starts at "+this.effectiveQuality+" detail.":"Quality selected by you.",this._snapshotPosition=new z,this._snapshotNormal=new z,this._snapshotDirection=new z,this.reducedMotion=matchMedia("(prefers-reduced-motion: reduce)"),this.status=document.getElementById("previewStatus"),this.setStatus("Loading Highland 3D model\u2026","loading");try{let n=localStorage.getItem("lightforge-stage");(n==="night"||n==="gallery")&&(this.stage=n)}catch{}this.ready=new Promise(n=>{this._readyResolve=n}),this._loadDeferred||this.startLoad()}setStatus(e,t){this.status&&(this.status.hidden=!1,this.status.textContent=e,this.status.dataset.state=t),this.canvas.dataset.rendererState=t}fail(e){this.error=String(e?.message||e),this.setStatus("3D unavailable \u2014 update Android System WebView. Your show can still be edited and exported.","error"),console.warn("LightForge preview:",this.error)}markStartup(e,t){try{if(!JM.has(e)||!this._startupMarks||this._startupMarks.has(e))return;this._startupMarks.add(e);let i=performance.now(),n="preview-startup phase="+e+" elapsedMs="+Math.max(0,i-this._startupBegan).toFixed(2);Number.isFinite(t)&&(n+=" durationMs="+Math.max(0,i-t).toFixed(2)),window.LightForgeDiagnostics?.log("info","app",n)}catch{}}startLoad(){if(this._loadStarted||this._disposed)return this.ready;this._loadStarted=!0;let e=t=>{this._readyResolve?.(t),this._readyResolve=null};try{let t=performance.now();this.init(),this.markStartup("graphics-initialized",t),Promise.resolve(this.load()).then(e,i=>{this.fail(i),e(!1)})}catch(t){this.fail(t),e(!1)}return this.ready}setLoadDeferred(e){this._loadDeferred=!!e,this._loadDeferred||this.startLoad()}init(){this.renderer=new nl({canvas:this.canvas,antialias:!1,alpha:!1,powerPreference:"high-performance",stencil:!1}),this.renderer.setPixelRatio(Math.min(devicePixelRatio||1,is[this.effectiveQuality].pixelRatio)),this.renderer.info.autoReset=!1,this.renderer.outputColorSpace=ft,this.renderer.toneMapping=Ps,this.renderer.toneMappingExposure=1.08,this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.autoUpdate=!1,this.renderer.shadowMap.needsUpdate=!0,this.renderer.shadowMap.type=to,this.scene=new Un,this.scene.background=new Se("#10171e"),this.scene.fog=new gr("#10171e",14,36),this.camera=new Rt(32,1,.08,60),this.camera.position.set(-5,2.7,-6),this.controls=new cl(this.camera,this.canvas),this.controls.target.set(0,.72,0),this.controls.enabled=!this._paused,this.controls.enablePan=!1,this.controls.enableDamping=!0,this.controls.dampingFactor=.11,this.controls.rotateSpeed=.6,this.controls.zoomSpeed=.7,this.controls.minDistance=3.7,this.controls.maxDistance=44,this.controls.minPolarAngle=.14,this.controls.maxPolarAngle=Math.PI/2-.035,this.controls.addEventListener("start",()=>{this.tween=null,this.view="custom",this.onViewChange?.(this.view,Bu.custom),this.requestDraw()}),this.controls.addEventListener("change",()=>{this._drawing||this.requestDraw()}),this.controls.addEventListener("end",()=>this.requestDraw()),this.canvas.addEventListener("keydown",t=>{let i=0,n=0;if(t.key==="ArrowLeft"&&(i=-.12),t.key==="ArrowRight"&&(i=.12),t.key==="ArrowUp"&&(n=.08),t.key==="ArrowDown"&&(n=-.08),!i&&!n)return;t.preventDefault(),this.view="custom",this.tween=null;let r=new gn().setFromVector3(this.camera.position.clone().sub(this.controls.target));r.theta-=i,r.phi=Lu(r.phi-n,.14,Math.PI/2-.035),this.camera.position.copy(new z().setFromSpherical(r).add(this.controls.target)),this.onViewChange?.(this.view,Bu.custom),this.requestDraw()}),this.ambient=new Hn(13952767,4606297,.65),this.scene.add(this.ambient),this.key=new mn(15069951,1.25),this.key.position.set(-4,7,-2.5),this.key.castShadow=!0,this.key.shadow.mapSize.set(is[this.effectiveQuality].shadowSize,is[this.effectiveQuality].shadowSize),Object.assign(this.key.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.1,far:15}),this.key.shadow.normalBias=.035,this.key.shadow.bias=-4e-4,this.key.shadow.radius=3,this.scene.add(this.key),this.rim=new mn(11651295,.85),this.rim.position.set(5.4,4.95,1.5),this.scene.add(this.rim),this.floor=hA(),this.ground=this.floor.mesh,this.scene.add(this.ground),this.gallery=lA(),this.scene.add(this.gallery),this.air=oA(),this.scene.add(this.air.mesh),this.headlights=[];for(let t of[-1,1]){let i=new $i(14019327,0,12,.37,.78,1.8);i.position.set(t*.65,.68,-2.1),i.target.position.set(t*.7,.03,-6.7),this.scene.add(i,i.target),this.headlights.push(i)}this.reverseSpill=[];for(let t of[-1,1]){let i=new $i(15267071,0,5,.68,.85,2);i.position.set(t*.55,.55,2.12),i.target.position.set(t*.6,.02,4.1),this.scene.add(i,i.target),this.reverseSpill.push(i)}this.tailSpill=[];for(let t of[-1,1]){let i=new $i(16712197,0,3.4,.9,.85,2);i.position.set(t*.6,.86,2.13),i.target.position.set(t*.6,.02,3.9),this.scene.add(i,i.target),this.tailSpill.push(i)}let e=new Vt(1,1,{type:Ot});this.composer=new hl(this.renderer,e),this.composer.addPass(new dl(this.scene,this.camera)),this.bloom=new pl,this.composer.addPass(this.bloom),this.fxaa=new Al,this.fxaa.material.depthTest=!1,this.fxaa.material.depthWrite=!1,this.composer.addPass(this.fxaa),this.configureSampling(),this._resizeObserver=new ResizeObserver(()=>{this.resize(),this.requestDraw()}),this._resizeObserver.observe(this.canvas),typeof IntersectionObserver<"u"&&(this._intersectionObserver=new IntersectionObserver(t=>{for(let i of t)i.target===this.canvas&&(this._intersecting=i.isIntersecting&&i.intersectionRect.width>0&&i.intersectionRect.height>0,this._intersecting?(this._lastRenderAt=0,this.requestDraw()):(cancelAnimationFrame(this._raf),this._raf=0),this.reportPerformance())},{threshold:0}),this._intersectionObserver.observe(this.canvas)),document.querySelectorAll("[data-stage]").forEach(t=>t.addEventListener("click",()=>this.setStage(t.dataset.stage))),this._onContextLost=t=>{t.preventDefault(),this.lost=!0,cancelAnimationFrame(this._raf),this._raf=0,this._lastRenderAt=0,this.setStatus("3D paused \u2014 waiting for graphics to recover\u2026","loading"),this.reportPerformance()},this.canvas.addEventListener("webglcontextlost",this._onContextLost),this._onContextRestored=()=>{this.lost=!1,this._restorePending=!0,this.requestDraw(),this.reportPerformance()},this.canvas.addEventListener("webglcontextrestored",this._onContextRestored),this._onVisibility=()=>{this._lastRenderAt=0,document.hidden?(cancelAnimationFrame(this._raf),this._raf=0):(this.resize(),this.requestDraw()),this.reportPerformance()},document.addEventListener("visibilitychange",this._onVisibility),this.resize(),this.reportPerformance(),this.positionCamera(this.yaw,this.pitch),this.setStage(this.stage)}createEnvironment(){this.environment?.dispose(),this.environment=PA(this._environmentData),this.scene.environment=this.environment,this.floor.setEnvironment(this.environment),this.scene.environmentIntensity=this.environmentIntensity()}async load(){try{let e=performance.now(),[t,i]=await Promise.all([new al().loadAsync("preview/models/highland.glb").then(a=>(this.markStartup("gltf-loaded",e),a)),NA().then(a=>(this.markStartup("atlas-loaded",e),a))]);if(this._disposed)return!1;this._environmentData=i;let n=performance.now();this.rig=VA(t.scene),this.markStartup("rig-built",n),this.scene.add(this.rig.root),this.paint!=null&&this.setPaint(this.paint);let r=this.rig.lightingAnchors;for(let a=0;a<2;a++)this.headlights[a].position.copy(r.headlights[a]),this.headlights[a].position.z-=.015,this.reverseSpill[a].position.copy(r.reverse[a]),this.reverseSpill[a].position.z+=.015,this.reverseSpill[a].target.position.set(r.reverse[a].x,.02,r.reverse[a].z+2),this.placeTailSpill(a,!1);return this.rig.setCutaway(this.view==="cabin"),this.tween=null,this.renderer.shadowMap.needsUpdate=!0,this.view!=="custom"&&this.positionCamera(this.yaw,this.pitch),this.loaded=!0,this.setStatus("3D \xB7 Highland","ready"),this.render(...this.last),this.canvas.dispatchEvent(new CustomEvent("previewready")),!0}catch(e){return this.fail(e),!1}}setPaint(e){if(!Number.isInteger(e)||e<0||e>16777215)throw new RangeError("Invalid paint color");if(this.paint=e,!!this.rig){for(let t of this.rig.paintMaterials)t.color.setHex(e);this.requestDraw()}}environmentIntensity(){return this.stage==="night"?.34:this.stage==="gallery"?.66:.88}setStage(e){this.stage=e==="night"||e==="gallery"?e:"studio",this._snapshotDirty=!0;let t=this.stage==="night",i=this.stage==="gallery";this.scene&&(this.gallery.visible=i,this.scene.background.set(t?"#040916":"#101b2a"),this.scene.fog.color.copy(this.scene.background),this.scene.environmentIntensity=this.environmentIntensity(),this.ambient.intensity=t?.22:i?.51:.77,this.key.intensity=t?.31:i?.93:1.22,this.rim.intensity=t?.54:1.04,this.air.update(this.headlights,t||i),this.floor.stage(t,this.scene.background,i),this.bloom.strength=t?.37:i?.27:.17),document.querySelectorAll("[data-stage]").forEach(n=>{n.classList.toggle("selected",n.dataset.stage===this.stage),n.setAttribute("aria-pressed",String(n.dataset.stage===this.stage))});try{localStorage.setItem("lightforge-stage",this.stage)}catch{}this.requestDraw()}pixelRatio(e=this.width,t=this.height){let i=is[this.effectiveQuality],n=Math.sqrt(i.maxPixels/Math.max(1,(e||1)*(t||1)));return Math.min(devicePixelRatio||1,i.pixelRatio,n)}configureSampling(){let e=this.renderer.getContext(),t=is[this.effectiveQuality],i=t.samples&&e.getInternalformatParameter(e.RENDERBUFFER,e.RGBA16F,e.SAMPLES)||[],n=Array.from(i).find(r=>r>0&&r<=t.samples)||0;this.fxaa.enabled=n===0,this.bloom.needsSwap=this.fxaa.enabled;for(let r of[this.composer.renderTarget1,this.composer.renderTarget2])r.samples!==n&&(r.dispose(),r.samples=n)}resize(){if(!this.renderer||this._disposed||this._paused||document.hidden)return;let e=this.canvas.getBoundingClientRect();if(this._hasSize=e.width>=1&&e.height>=1,!this._hasSize){cancelAnimationFrame(this._raf),this._raf=0;return}let t=Math.round(e.width),i=Math.round(e.height),n=this.renderer.getPixelRatio?this.pixelRatio(t,i):1,r=this.renderer.getPixelRatio&&this.renderer.getPixelRatio()!==n;t===this.width&&i===this.height&&!r||(this.width=t,this.height=i,r&&(this.renderer.setPixelRatio(n),this.composer.setPixelRatio(n)),this.renderer.setSize(t,i,!1),this.composer.setSize(t,i),this.camera.aspect=t/i,this.camera.updateProjectionMatrix(),this._snapshotDirty=!0,this.view!=="custom"&&(this.tween?Nu(this,performance.now()):this.positionCamera(this.yaw,this.pitch)))}distance(){return ml(this)}positionCamera(e,t,i=this.distance()){EA(this,e,t,i)}setView(e){let t=Object.prototype.hasOwnProperty.call(vl,e)?vl[e]:e==="orbit"?[-.7,.28]:gA(e);if(!t)return;let i=e==="cabin",n=i!==this._cutaway;if(this.view==="custom"&&this.controls?.enableDamping){let o=this.camera.position.clone();this.controls.enableDamping=!1,this.controls.update(),this.controls.enableDamping=!0,this.camera.position.copy(o),this.camera.lookAt(this.controls.target)}this._cutaway=i,this.view=e;let[r,a]=t;this.yaw=r,this.pitch=a,this.zoom=i?1.12:1,this.onViewChange?.(e,Bu[e]),this.camera&&(this.tween=vA(this,performance.now()),n&&(this.rig?.setCutaway(i),this.renderer.shadowMap.needsUpdate=!0),this._snapshotDirty=!0,this.requestDraw())}setZoom(e){this.tween=null,this._snapshotDirty=!0,this.zoom=Lu(e,.8,1.7),this.camera&&(this.positionCamera(this.yaw,this.pitch),this.requestDraw())}setStateSource(e){if(e!==null&&typeof e!="function")throw new TypeError("Preview state source must be a function or null.");this._stateSource=e,e===null&&(this._clockSource="explicit-show-time")}render(e,t=0){this.last[0]=e,this.last[1]=t,this._stateDirty=!0,this._snapshotDirty=!0,this.requestDraw()}placeTailSpill(e,t){let i=this.tailSpill[e];if(i.userData.onFascia===t)return;let n=this.rig.parts.trunk,r=t?this.scene:n,a=this.rig.lightingAnchors[t?"fasciaTail":"tail"][e];r.add(i,i.target),i.position.copy(a),i.position.z+=.015,i.target.position.set(a.x,.02,a.z+1.8),t||(i.position.sub(n.position),i.target.position.sub(n.position)),i.userData.onFascia=t}applyState(e,t=0){if(this.last[0]=e,this.last[1]=t,this._stateDirty=!1,this._snapshotDirty=!0,!!this.renderer){if(this.rig?.update(e)&&(this.renderer.shadowMap.needsUpdate=!0),this.headlights){let i=e?.lights||[];for(let r=0;r<2;r++)this.headlights[r].intensity=8*Math.max(i[r]||0,i[r+2]||0,i[r+6]||0,i[r+8]||0,i[r+10]||0);let n=this.rig?.usesFasciaTails?.()&&Math.max(i[25]||0,i[26]||0)>0;for(let r=0;r<(this.tailSpill?.length||0);r++)this.rig?.lightingAnchors&&this.placeTailSpill(r,!!n&&!i[24]),this.tailSpill[r].intensity=.35*Math.max(i[24]||0,n?Math.max(i[25]||0,i[26]||0):i[25+r]||0);for(let r of this.reverseSpill||[])r.intensity=1.5*(i[27]||0);this.air?.update(this.headlights,this.stage!=="studio"),this.rig&&this.floor?.update(i,this.rig,this.headlights)}this.view==="orbit"&&!this.tween&&(this.yaw=gl(t,this.reducedMotion.matches),this.positionCamera(this.yaw,.28)),this.canvas.dataset.frame=String(e?.frame??""),this.canvas.dataset.time=Number(e?.time??t).toFixed(4),this.canvas.dataset.view=this.view}}updateSnapshot(){if(!this.scene)return;this._stateDirty&&this.applyState(...this.last);let[e,t]=this.last;this.scene.updateMatrixWorld(!0),this.camera.updateMatrixWorld();let i=(this.rig?.lamps||[]).map(n=>{n.object.geometry.boundingSphere||n.object.geometry.computeBoundingSphere();let r=this._snapshotPosition.copy(n.object.geometry.boundingSphere.center).applyMatrix4(n.object.matrixWorld),o=this._snapshotNormal.copy(n.normal).transformDirection(n.object.matrixWorld).dot(this._snapshotDirection.copy(this.camera.position).sub(r))>0;return r.project(this.camera),n.snapshotSurfaces||(n.snapshotSurfaces=(n.objects||[n.object]).map(l=>Object.freeze({name:l.name,sourceMesh:l.userData.sourceMesh??null,sourceComponent:l.userData.sourceComponent??null,rigPart:l.userData.rigPart||"body"}))),{id:n.id,channels:n.channels||[],value:n.value||0,physicalValue:n.physicalValue||0,estimatedMapping:!!n.estimatedMapping,surfaces:n.snapshotSurfaces,visible:o&&r.z<1,x:(r.x+1)*(this.width||0)/2,y:(1-r.y)*(this.height||0)/2}});this.snapshot={time:Number(e?.time??t),frame:e?.frame??null,view:this.view,lamps:i,closures:(e?.closures||[]).map(n=>({channel:n.channel,position:Lu(n.openFraction??n.estimatedPosition),motion:n.motion,command:n.command,rainbow:n.rainbow})),interior:(e?.interior||[]).map(n=>Array.from(n)),renderer:"WebGL2",modelReady:this.loaded,stage:this.stage},this._snapshotDirty=!1}isVisible(){return!this._disposed&&!this._paused&&!document.hidden&&!this.lost&&this._intersecting&&this._hasSize}setPaused(e){e=!!e,!(this._disposed||e===this._paused)&&(this._paused=e,this.controls&&(this.controls.enabled=!e),this._lastRenderAt=0,e?(cancelAnimationFrame(this._raf),this._raf=0):(this.resize(),this.requestDraw()),this.reportPerformance())}setQuality(e){if(e!=="auto"&&!Xs.includes(e))throw new RangeError("Preview quality must be auto, high, balanced or battery.");this.quality=e;try{localStorage.setItem("lightforge-preview-quality",e)}catch{}let t=e==="auto"?(navigator.deviceMemory||8)<=4?"balanced":"high":e;return this.applyQuality(t,e==="auto"?"Automatic quality measures sustained render performance.":"Quality selected by you.",!0),this.getPerformance()}applyQuality(e,t,i=!1){if(!(!Xs.includes(e)||!i&&e===this.effectiveQuality)){if(this.effectiveQuality=e,this.adaptationReason=t,this._lastQualityChange=performance.now(),this._slowSamples=0,this._fastSamples=0,this._warmupFrames=5,this._lastRenderAt=0,this.renderer&&this.composer&&!this.lost){let n=is[e];this.configureSampling(),this.resize(),this.key.shadow.mapSize.x!==n.shadowSize&&(this.key.shadow.map?.dispose(),this.key.shadow.map=null,this.key.shadow.mapSize.set(n.shadowSize,n.shadowSize),this.renderer.shadowMap.needsUpdate=!0)}this.reportPerformance(),this.requestDraw()}}getPerformance(){return{quality:this.quality,effectiveQuality:this.effectiveQuality,pixelRatio:this.renderer?.getPixelRatio()||0,shadowSize:is[this.effectiveQuality].shadowSize,bloomEnabled:!!this.bloom?.enabled,antiAliasing:this.fxaa?.enabled?"FXAA":this.composer?.renderTarget1?.samples?"MSAA":null,renderCpuMs:Number(this._renderCpuMs.toFixed(2)),frameIntervalMs:Number(this._frameIntervalMs.toFixed(2)),measurement:"CPU submission and continuous visible render intervals; not GPU or vehicle latency",presentation:this._presented?{...this._presented}:null,framesRendered:this.renderCount,samples:this._sampleCount,visible:this.isVisible(),contextLost:this.lost,adaptationReason:this.adaptationReason}}reportPerformance(){this.canvas.dataset.quality=this.quality,this.canvas.dataset.effectiveQuality=this.effectiveQuality,this.canvas.dispatchEvent(new CustomEvent("previewperformance",{detail:this.getPerformance()}))}recordPerformance(e,t){let i=this._lastRenderAt?e-this._lastRenderAt:0;if(this._lastRenderAt=e,this._warmupFrames>0){this._warmupFrames--;return}if(i<=0||i>750||(this._sampleCount++,this._renderCpuMs=this._sampleCount===1?t:this._renderCpuMs*.9+t*.1,this._frameIntervalMs=this._sampleCount===1?i:this._frameIntervalMs*.9+i*.1,this.quality!=="auto"))return;let n=Xs.indexOf(this.effectiveQuality),r=this._renderCpuMs>(n===0?26:45)||this._frameIntervalMs>(n===0?55:85),a=this._renderCpuMs<12&&this._frameIntervalMs<24;this._slowSamples=r?this._slowSamples+1:0,this._fastSamples=a?this._fastSamples+1:0,n<2&&this._slowSamples>=24&&e-this._lastQualityChange>1500?this.applyQuality(Xs[n+1],"Automatic quality reduced raster detail after sustained slow frames. Lamp brightness, fades and movement timing are unchanged."):n>0&&this._fastSamples>=180&&e-this._lastQualityChange>8e3&&this.applyQuality(Xs[n-1],"Automatic quality increased raster detail after sustained headroom.")}requestDraw(){!this._raf&&this.loaded&&this.isVisible()&&(this._raf=requestAnimationFrame(e=>this.draw(e)))}draw(e){if(this._raf=0,!this.renderer||!this.loaded||!this.isVisible()||!this.width||!this.height)return;this._drawing=!0;let t=!1,i=performance.now();try{this._restorePending?(this._restorePending=!1,this.createEnvironment(),this.composer.reset(),this.applyQuality(this.effectiveQuality,"Graphics recovered; keeping your selected quality.",!0),this.renderer.shadowMap.needsUpdate=!0,this.resize(),this.setStatus("3D \xB7 Highland","ready")):this.environment||this.createEnvironment();let n=this._stateSource?.();if(n){if(!Number.isFinite(n.time))throw new TypeError("Preview clock must be finite.");this._clockSource=n.clock||"external-show-time",this.applyState(n.data,n.time)}else this._stateDirty&&this.applyState(...this.last);this.tween&&(t=Nu(this,e),this._snapshotDirty=!0),this.view==="custom"&&this.controls.update()&&(t=!0,this._snapshotDirty=!0),this.renderer.info.reset(),this.floor?.reflection.update(this);let r=this.renderCount===0,a=r?performance.now():0;r&&this.markStartup("first-composer-start"),this.composer.render(),this._presented={time:Number(this.last[0]?.time??this.last[1]),frame:this.last[0]?.frame??null,clock:this._clockSource||"explicit-show-time"},this.renderCount++,r&&this.markStartup("first-composer-end",a)}finally{this._drawing=!1}this.recordPerformance(e,performance.now()-i),t&&this.requestDraw()}redraw(){this.render(...this.last)}getSnapshot(){return this._snapshotDirty&&this.updateSnapshot(),this.snapshot}dispose(){if(this._disposed)return;this._disposed=!0,this._stateSource=null,this._readyResolve?.(!1),this._readyResolve=null,cancelAnimationFrame(this._raf),this._raf=0,this._resizeObserver?.disconnect(),this._intersectionObserver?.disconnect(),document.removeEventListener("visibilitychange",this._onVisibility),this.canvas.removeEventListener("webglcontextlost",this._onContextLost),this.canvas.removeEventListener("webglcontextrestored",this._onContextRestored),this.controls?.dispose(),this.composer?.dispose(),this.bloom?.dispose(),this.fxaa?.dispose(),this.floor?.dispose(),this.environment?.dispose();let e=new Set,t=new Set;this.scene?.traverse(i=>{if(i.geometry&&e.add(i.geometry),i.material)for(let n of Array.isArray(i.material)?i.material:[i.material])t.add(n)});for(let i of e)i.dispose();for(let i of t)i.dispose();this.renderer?.dispose()}};window.VehiclePreview=Fu;})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2025 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
