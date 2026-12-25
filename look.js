/* look.js — how everything looks, in one place. Loads right after three.js, before any model is built.
   1) soft corners: every small box (furniture, parts, props) gets a rounded, light-catching edge; walls and buildings keep straight edges
   2) smoother cylinders and spheres on small props
   3) colour grade: highlights roll off instead of burning white, gentle contrast, warm light / cool shade (runs inside the normal shaders, no extra pass) */
(()=>{const LOW=(()=>{try{const q=JSON.parse(localStorage.getItem('pcsim2_settings'));return q?q.q=='low':matchMedia('(pointer:coarse)').matches}catch(e){return false}})(),small=LOW&&matchMedia('(pointer:coarse)').matches;   /* small: a phone or tablet on Low gets smaller pictures (memory, download) */
const T=THREE,Box=T.BoxGeometry,Cyl=T.CylinderGeometry,Sph=T.SphereGeometry;T.HardBox=Box;
/* 0) thousands of objects stand still, and three.js works out the place of every one of them again for every picture.
   Here the numbers are only compared with last time; the sums are done for what really moved (or whose parent did) */
{const P=T.Object3D.prototype,make=P.updateMatrix;let tick=0;
 /* _was: what the present matrix was made from. Kept here and not below, because others call updateMatrix too (projecting a point, asking for a world position) */
 P.updateMatrix=function(){make.call(this);const p=this.position,q=this.quaternion,s=this.scale,c=this._was||(this._was=new Float64Array(10));c[0]=p.x;c[1]=p.y;c[2]=p.z;c[3]=q._x;c[4]=q._y;c[5]=q._z;c[6]=q._w;c[7]=s.x;c[8]=s.y;c[9]=s.z};
 P.updateMatrixWorld=function(force){if(!force&&!this.visible&&this.isGroup&&this.parent&&this.parent.isScene)return;   /* somebody who is not there today: worked out when they come back */
 if(this.matrixAutoUpdate){const p=this.position,q=this.quaternion,s=this.scale,c=this._was;
  if(!c||this._of!==this.parent||c[0]!==p.x||c[1]!==p.y||c[2]!==p.z||c[3]!==q._x||c[4]!==q._y||c[5]!==q._z||c[6]!==q._w||c[7]!==s.x||c[8]!==s.y||c[9]!==s.z){this._of=this.parent;this.updateMatrix()}}
 if(this.matrixWorldNeedsUpdate||force){if(this.parent===null)this.matrixWorld.copy(this.matrix);else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix);this.matrixWorldNeedsUpdate=false;this._moved=++tick;force=true}
 const k=this.children;for(let i=0,l=k.length;i<l;i++)k[i].updateMatrixWorld(force)};
 /* and things further than 10 m away that have not moved for a while are looked at every 4th picture only (scene.userData.eye = where the player looks from) */
 let turn=0;T.Scene.prototype.updateMatrixWorld=function(force){const e=this.userData.eye;if(force||!e||!this._moved)return P.updateMatrixWorld.call(this,force);turn++;const k=this.children;
  for(let i=0,l=k.length;i<l;i++){const o=k[i],p=o.position;if(o._still>60&&!o.isLight&&(turn+i&3)&&(p.x-e.x)**2+(p.z-e.z)**2>100)continue;const t=tick;o.updateMatrixWorld(false);o._still=t===tick?(o._still|0)+1:0}};
 /* a skeleton is worked out and sent to the graphics card only when its body is really drawn, and only if a bone moved since the last time */
 const K=T.Skeleton.prototype,up=K.update;Object.defineProperty(K,'boneTexture',{configurable:true,get(){const t=this._tex;if(t&&this._due){this._due=false;let m=0;for(const b of this.bones)if(b._moved>m)m=b._moved;if(m!==this._done){this._done=m;up.call(this)}}return t},set(t){this._tex=t;this._done=-1;this._due=true}});
 K.update=function(){if(this._tex)this._due=true;else up.call(this)}}
/* BoxGeometry lists 4 corners for each side (+x -x +y -y +z -z). The corners move in by r and the gaps are bridged;
   sides keep their straight normals, so light slides round the edge as if it were curved */
const plan=(()=>{const g=new Box(2,2,2),p=g.attributes.position.array,n=g.attributes.normal.array,own=[4,5,0,1,2,3],rank=f=>own.indexOf(f),V=i=>[p[i*3],p[i*3+1],p[i*3+2]],key=i=>V(i).map(v=>v>0?1:0).join('');
 const at={};for(let i=0;i<24;i++)(at[key(i)]=at[key(i)]||{})[i>>2]=i;
 const parts=[[],[],[],[],[],[]],extra=[];   /* extra: [vertex to copy, vertex whose uv it takes] */
 const dup=(v,uv)=>{extra.push([v,uv]);return 23+extra.length};
 const wind=(a,b,c,src)=>{const [A,B,C]=[a,b,c].map(i=>i<24?i:extra[i-24][0]),P=i=>{const q=V(i),f=i>>2;return q.map((v,k)=>(f>>1)==k?v:v*.8)},u=P(A),v=P(B),w=P(C),e=v.map((x,k)=>x-u[k]),d=w.map((x,k)=>x-u[k]),cr=[e[1]*d[2]-e[2]*d[1],e[2]*d[0]-e[0]*d[2],e[0]*d[1]-e[1]*d[0]],o=cr[0]*(u[0]+v[0]+w[0])+cr[1]*(u[1]+v[1]+w[1])+cr[2]*(u[2]+v[2]+w[2]);return o>0?[a,b,c]:[a,c,b]};
 for(let f=0;f<6;f++)for(let h=f+1;h<6;h++){if(f>>1==h>>1)continue;const ks=Object.keys(at).filter(k=>at[k][f]!=null&&at[k][h]!=null),[A,B]=rank(f)<rank(h)?[f,h]:[h,f],[k0,k1]=ks,a0=at[k0][A],a1=at[k1][A],b0=dup(at[k0][B],a0),b1=dup(at[k1][B],a1);
  parts[A].push(...wind(a0,a1,b1),...wind(a0,b1,b0))}
 for(const k in at){const fs=Object.keys(at[k]).map(Number).sort((a,b)=>rank(a)-rank(b)),a=at[k][fs[0]];parts[fs[0]].push(...wind(a,dup(at[k][fs[1]],a),dup(at[k][fs[2]],a)))}
 const ix=[],gr=[];parts.forEach((q,f)=>{const s=ix.length,o=f*4;ix.push(o,o+2,o+1,o+2,o+3,o+1,...q);gr.push([s,ix.length-s])});return{extra,ix,gr}})();
function SoftBox(w=1,h=1,d=1,a,b,c){const g=new Box(w,h,d,a,b,c),lo=Math.min(w,h,d);if((a||1)*(b||1)*(c||1)>1||lo<.035||Math.max(w,h,d)>3.2||Math.max(w,h,d)<(LOW?.4:.14))return g;
 const r=Math.min(lo*.24,.045),N=24+plan.extra.length,P=new Float32Array(N*3),M=new Float32Array(N*3),U=new Float32Array(N*2),p=g.attributes.position.array,n=g.attributes.normal.array,u=g.attributes.uv.array;
 for(let i=0;i<24;i++)for(let k=0;k<3;k++){M[i*3+k]=n[i*3+k];P[i*3+k]=n[i*3+k]?p[i*3+k]:p[i*3+k]-Math.sign(p[i*3+k])*r}
 for(let i=0;i<48;i++)U[i]=u[i];
 plan.extra.forEach(([v,q],j)=>{const i=24+j;for(let k=0;k<3;k++){P[i*3+k]=P[v*3+k];M[i*3+k]=M[v*3+k]}U[i*2]=u[q*2];U[i*2+1]=u[q*2+1]});
 g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(M,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setIndex(plan.ix);g.clearGroups();plan.gr.forEach(([s,n],i)=>g.addGroup(s,n,i));return g}
SoftBox.prototype=Box.prototype;T.BoxGeometry=SoftBox;
function RoundCyl(a,b,h,n,...o){if(n>6&&n<14&&Math.max(a,b)>(LOW?.12:.06))n=14;return new Cyl(a,b,h,n,...o)}RoundCyl.prototype=Cyl.prototype;T.CylinderGeometry=RoundCyl;
function RoundSph(r,n,m,...o){if(r>(LOW?.2:.09)&&n<12&&!o.length){n=12;m=Math.max(m||6,8)}return new Sph(r,n,m,...o)}RoundSph.prototype=Sph.prototype;T.SphereGeometry=RoundSph;
T.ShaderChunk.tonemapping_pars_fragment=T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',`vec3 CustomToneMapping( vec3 color ) {
 vec3 x = max( color * toneMappingExposure, 0. );
 x = mix( x, .78 + .22 * ( 1. - exp( ( .78 - x ) / .22 ) ), step( .78, x ) );
 x = mix( x, x * x * ( 3. - 2. * x ), .22 );
 float l = dot( x, vec3( .3, .59, .11 ) );
 x += mix( vec3( -.006, .0, .018 ), vec3( .014, .005, -.012 ), l );
 return clamp( mix( vec3( l ), x, .96 ), 0., 1. );
}`);
/* 4) festival: 'auto' = December and the first days of January, or always on / off (menu: Backgrounds). Read once per page load */
let mode='auto';try{mode=localStorage.getItem('pcsim_fest')||'auto'}catch(e){}
const d=new Date(),inSeason=d.getMonth()==11||(d.getMonth()==0&&d.getDate()<7),fest=mode=='on'||(mode=='auto'&&inSeason);
window.Look={fest,mode,small,setFest(m){try{localStorage.setItem('pcsim_fest',m)}catch(e){}if(typeof save=='function')save();location.reload()}};
/* snow lies on whatever faces up outdoors: roofs, ledges, awnings, tree crowns, cars; thinner on the pavement, worn into wheel tracks on the road.
   Done inside the material shader, so it costs no extra objects. Only the street scene has fog, so the workshop stays clear */
if(fest&&LOW)T.ShaderChunk.normal_fragment_maps+=`
#if defined( STANDARD ) && defined( USE_FOG ) && ! defined( NOSNOW )
{ float up = smoothstep( .4, .8, dot( normal, vec3( viewMatrix[1][0], viewMatrix[1][1], viewMatrix[1][2] ) ) );
  if ( up > .01 ) { vec3 wp = cameraPosition - ( vec4( vViewPosition, 0. ) * viewMatrix ).xyz;
    float a = up * max( step( wp.z, -5.0 ) * step( -18.0, wp.z ), step( 3.35, wp.y ) ) * mix( .85, smoothstep( .1, .6, min( abs( abs( wp.z + 11.5 ) - 1.95 ), abs( abs( wp.z + 11.5 ) - .75 ) ) ) * .7, step( wp.y, -.015 ) );
    diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .90, .94, 1. ), a ); } }
#endif
`;
else if(fest){const c=T.ShaderChunk;c.normal_fragment_maps+=`
#if defined( STANDARD ) && defined( USE_FOG ) && ! defined( NOSNOW )
{ vec3 wn = ( vec4( normal, 0. ) * viewMatrix ).xyz, wp = cameraPosition - ( vec4( vViewPosition, 0. ) * viewMatrix ).xyz;
  float up = smoothstep( .35, .8, wn.y );
  if ( up > .01 ) {
    float street = step( wp.z, -5.0 ) * step( -18.0, wp.z ), open = max( street, step( 3.35, wp.y ) );
    vec2 q = wp.xz * 1.7; vec2 iq = floor( q ), fq = fract( q ); fq = fq * fq * ( 3. - 2. * fq );
    #define SH( p ) fract( sin( dot( p, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 )
    float ns = mix( mix( SH( iq ), SH( iq + vec2( 1., 0. ) ), fq.x ), mix( SH( iq + vec2( 0., 1. ) ), SH( iq + vec2( 1., 1. ) ), fq.x ), fq.y );
    float road = step( wp.y, -.015 ), pave = step( wp.y, .05 ) * ( 1. - road );
    float lane = min( min( abs( wp.z + 9.55 ), abs( wp.z + 10.75 ) ), min( abs( wp.z + 12.25 ), abs( wp.z + 13.45 ) ) );
    vec2 r = wp.xz * vec2( 5.1, 9.3 ), ir = floor( r ), fr = fract( r ); fr = fr * fr * ( 3. - 2. * fr );
    float nf = mix( mix( SH( ir ), SH( ir + vec2( 1., 0. ) ), fr.x ), mix( SH( ir + vec2( 0., 1. ) ), SH( ir + vec2( 1., 1. ) ), fr.x ), fr.y );
    float a = 1.;
    a = mix( a, smoothstep( .42, .95, ns * .26 + nf * .30 + smoothstep( .10, .62, lane ) * .62 ) * .8, road );
    a = mix( a, smoothstep( .3, .75, ns * .8 + smoothstep( 1.15, 1.75, abs( abs( wp.z + 11.5 ) - 4.75 ) + .55 ) * .4 ) * .85, pave );
    a *= up * open;
    diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .90, .94, 1. ) * ( .93 + .07 * ns ), a );
    roughnessFactor = mix( roughnessFactor, .78, a ); metalnessFactor *= 1. - a;
    normal = normalize( mix( normal, ( viewMatrix * vec4( 0., 1., 0., 0. ) ).xyz, a * .35 ) );
  } }
#endif
`}
/* INDOOR: surfaces inside the neighbours' shops. No roof casts a shadow there, so the sun is turned down instead */
{const k='getDirectionalDirectLightIrradiance( directionalLight, geometry, directLight );',c=T.ShaderChunk;c.lights_fragment_begin=c.lights_fragment_begin.replace(k,k+'\n\t\t#ifdef INDOOR\n\t\tdirectLight.color *= .3;\n\t\t#endif')}
/* 4b) grounding: whatever stands on the floor of the town gets a little darker towards its foot, as it would in real light. Two dot products per pixel, no extra pass */
T.ShaderChunk.normal_fragment_maps+=`
#if defined( STANDARD ) && defined( USE_FOG )
{ float gy = cameraPosition.y - dot( vViewPosition, viewMatrix[1].xyz );
  if ( gy < 1. && gy > -.1 ) { float gz = cameraPosition.z - dot( vViewPosition, viewMatrix[2].xyz ), ny = dot( normal, viewMatrix[1].xyz );
    diffuseColor.rgb *= 1. - .36 * exp( -max( gy, 0. ) * 4.6 ) * ( 1. - smoothstep( .3, .8, ny ) ) * step( -24.3, gz ); } }
#endif
`;
/* 5) surface detail: everything in the street and the park that has no picture of its own gets fine plaster, wood grain or brushed metal.
   One small shared picture, read once per pixel and laid on from the side the surface faces, in the object's own space so it never swims.
   Its average is exactly neutral, so colours stay as chosen and it fades out by itself with distance. NODETAIL leaves a material plain (skin). */
if(!LOW){const N=256,hash=(x,y,s)=>{const v=Math.sin(x*127.1+y*311.7+s*74.7)*43758.5453;return v-Math.floor(v)},noise=(x,y,px,py,s)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),h=(a,b)=>hash(((a%px)+px)%px,((b%py)+py)%py,s);return(h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v};
 const F=[(u,v)=>.30*noise(u*8,v*8,8,8,1)+.30*noise(u*24,v*24,24,24,2)+.25*noise(u*64,v*64,64,64,3)+.30*Math.pow(hash(u*N|0,v*N|0,4),3)-.25*Math.pow(noise(u*40,v*40,40,40,5),7),
  (u,v)=>{const w=u*14+1.6*noise(u*3,v*2,3,2,6)+.35*noise(u*30,v*4,30,4,7),r=w-Math.floor(w);return .55*r*r+.30*noise(u*90,v*5,90,5,8)+.20*noise(u*5,v*2,5,2,9)-.25*Math.pow(noise(u*128,v*8,128,8,10),5)},
  (u,v)=>.5+.25*Math.sin(u*6.2832*48)*Math.cos(v*6.2832*48)+.25*noise(u*20,v*20,20,20,11),
  (u,v)=>.55*noise(u*3,v*120,3,120,12)+.30*noise(u*6,v*60,6,60,13)+.18*noise(u*5,v*5,5,5,14)];
 const px=new Uint8Array(N*N*4);F.forEach((f,c)=>{const a=new Float32Array(N*N);let m=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++)m+=a[y*N+x]=f(x/N,y/N);m/=N*N;let d=0;for(const v of a)d+=(v-m)*(v-m);d=Math.sqrt(d/(N*N))||1;for(let i=0;i<a.length;i++)px[i*4+c]=Math.max(0,Math.min(255,127.5+(a[i]-m)/d*46))});
 const D=new T.DataTexture(px,N,N,T.RGBAFormat);D.wrapS=D.wrapT=T.RepeatWrapping;D.magFilter=T.LinearFilter;D.minFilter=T.LinearMipmapLinearFilter;D.generateMipmaps=true;D.anisotropy=LOW?1:4;D.needsUpdate=true;D.clone=()=>D;   /* one picture for every material */
 const DT='#if defined( USE_FOG ) && ! defined( USE_MAP ) && ! defined( NODETAIL ) && __VERSION__ >= 300\n#define DETAIL\nvarying vec3 vDt;\n#endif\n';
 for(const k of ['standard','physical']){const L=T.ShaderLib[k];L.uniforms.tDt={value:D};
  L.vertexShader=L.vertexShader.replace('void main() {',DT+'void main() {').replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef DETAIL
{ mat4 dm = modelMatrix;
 #ifdef USE_INSTANCING
 dm = dm * instanceMatrix;
 #endif
 vDt = position * vec3( length( dm[0].xyz ), length( dm[1].xyz ), length( dm[2].xyz ) ); }
#endif`);
  L.fragmentShader=L.fragmentShader.replace('void main() {',DT+'uniform sampler2D tDt;\nvoid main() {').replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
#ifdef DETAIL
if ( opacity > .95 ) { vec3 dn = abs( cross( dFdx( vDt ), dFdy( vDt ) ) ), dc = diffuseColor.rgb;
 vec4 dt = texture2D( tDt, ( dn.y > dn.x && dn.y > dn.z ? vDt.zx : dn.x > dn.z ? vDt.zy : vDt.xy ) * 1.15 );
 bool wood = dc.r > dc.g && dc.g > dc.b && dc.r - dc.b > .15 && dc.r < .82 && dc.g > dc.r * .45;
 float dv = ( metalnessFactor > .3 ? dt.a : wood ? dt.g : roughnessFactor > .93 ? dt.b : dt.r ) - .5;
 dv *= 1. - .78 * smoothstep( .58, .88, min( dc.r, min( dc.g, dc.b ) ) );   /* white plastic and paint must not look like marble */
 diffuseColor.rgb *= 1. + dv * ( wood ? .42 : metalnessFactor > .3 ? .30 : .18 );
 roughnessFactor = clamp( roughnessFactor * ( 1. - dv * .5 ), .05, 1. ); }
#endif`)}}
})();
