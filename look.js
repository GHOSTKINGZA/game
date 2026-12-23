/* look.js — how everything looks, in one place. Loads right after three.js, before any model is built.
   1) soft corners: every small box (furniture, parts, props) gets a rounded, light-catching edge; walls and buildings keep straight edges
   2) smoother cylinders and spheres on small props
   3) colour grade: highlights roll off instead of burning white, gentle contrast, warm light / cool shade (runs inside the normal shaders, no extra pass) */
(()=>{const LOW=(()=>{try{const q=JSON.parse(localStorage.getItem('pcsim2_settings'));return q?q.q=='low':matchMedia('(pointer:coarse)').matches}catch(e){return false}})();
const T=THREE,Box=T.BoxGeometry,Cyl=T.CylinderGeometry,Sph=T.SphereGeometry;T.HardBox=Box;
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
window.Look={fest,mode,setFest(m){try{localStorage.setItem('pcsim_fest',m)}catch(e){}if(typeof save=='function')save();location.reload()}};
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
    a = mix( a, smoothstep( .3, .75, ns * .8 + smoothstep( 1.15, 1.75, abs( abs( wp.z + 11.5 ) - 4.9 ) + .55 ) * .4 ) * .85, pave );
    a *= up * open;
    diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .90, .94, 1. ) * ( .93 + .07 * ns ), a );
    roughnessFactor = mix( roughnessFactor, .78, a ); metalnessFactor *= 1. - a;
    normal = normalize( mix( normal, ( viewMatrix * vec4( 0., 1., 0., 0. ) ).xyz, a * .35 ) );
  } }
#endif
`}
})();
