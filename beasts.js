/* beasts.js — โมเดลสัตว์ทุกตัว (ปั้นด้วยโค้ด ผิวโค้งต่อเนื่อง ลายขนอยู่ในสีของจุด) โหลดหลัง three.js ก่อน shop.js
   Every limb is a tube swept through a path in the side view (y,z). One part = one mesh, one shared fur material.
   Models look along +z and stand on y 0. dog / cat: {g,body,head,tail,legs,pose(sit,phase,walking)}  bird: {g,h,flap(angle|null)} */
const Beasts=(()=>{
const T3=THREE,rgb=h=>{const c=new T3.Color(h);return[c.r,c.g,c.b]},mix=(a,b,k)=>{k=Math.max(0,Math.min(1,k));return[0,1,2].map(i=>a[i]+(b[i]-a[i])*k)},st=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)};
/* fine hair strokes; runs along each limb */
const furTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#ececec';x.fillRect(0,0,128,128);for(let i=0;i<1500;i++){const v=Math.random()<.5?255:178;x.strokeStyle=`rgba(${v},${v},${v},.34)`;x.lineWidth=.7+Math.random();const a=Math.random()*128,b=Math.random()*128;x.beginPath();x.moveTo(a,b);x.lineTo(a+(Math.random()-.5)*4,b+7+Math.random()*9);x.stroke()}const t=new T3.CanvasTexture(c);t.wrapS=t.wrapT=T3.RepeatWrapping;return t})();
/* soft fill light plus a lit rim, so the round shapes read even in shade and at night */
const lit=(m,fill,rim)=>{m.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 totalEmissiveRadiance+=diffuseColor.rgb*(${fill.toFixed(2)}+${rim.toFixed(2)}*pow(1.-abs(dot(normalize(vViewPosition),normal)),3.));`)};m.customProgramCacheKey=()=>'beast'+fill+rim;return m};
const FUR=lit(new T3.MeshStandardMaterial({color:0xcfcfcf,vertexColors:true,map:furTex,roughness:.88}),.12,.4),
 WING=lit(new T3.MeshStandardMaterial({color:0xcfcfcf,vertexColors:true,map:furTex,roughness:.7,side:T3.DoubleSide}),.14,.2),
 EYE=lit(new T3.MeshStandardMaterial({vertexColors:true,roughness:.12}),.18,.1);
const F=(c,...a)=>typeof c=='function'?c(...a):c;
/* swept tube. P = [[y,z,half-width,half-height,x?],…]; both ends are rounded off */
function tube(P,col,seg=12,sub=3){const Q=[],n=P.length,at=(i,k)=>{const p=P[Math.max(0,Math.min(n-1,i))];return p[k]||0};
 for(let i=0;i<n-1;i++)for(let s=0;s<sub+(i==n-2);s++){const t=s/sub;Q.push([0,1,2,3,4].map(k=>{const a=at(i-1,k),b=at(i,k),c=at(i+1,k),d=at(i+2,k),v=.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);return k==2||k==3?Math.max(v,.0015):v}))}
 const cap=(e,o)=>{const l=Math.hypot(e[0]-o[0],e[1]-o[1],e[4]-o[4])||1,r=Math.min(e[2],e[3]);return[[.5,.86],[.87,.48],[1,.004]].map(([a,k])=>[e[0]+(e[0]-o[0])/l*r*a,e[1]+(e[1]-o[1])/l*r*a,e[2]*k,e[3]*k,e[4]+(e[4]-o[4])/l*r*a])};
 const R=[...cap(Q[0],Q[1]).reverse(),...Q,...cap(Q[Q.length-1],Q[Q.length-2])],m=R.length,pos=[],uv=[],ix=[],out=[];let len=0;
 R.forEach((r,i)=>{const a=R[Math.max(0,i-1)],b=R[Math.min(m-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ny=(b[1]-a[1])/l,nz=-(b[0]-a[0])/l;if(i)len+=Math.hypot(r[0]-R[i-1][0],r[1]-R[i-1][1]);
  for(let j=0;j<seg;j++){const t=j/seg*Math.PI*2,c=Math.cos(t),s=Math.sin(t);pos.push(r[4]+c*r[2],r[0]+s*r[3]*ny,r[1]+s*r[3]*nz);out.push(c,s*ny,s*nz);uv.push(Math.abs(j/seg*2-1)*2,len*9)}});
 for(let i=0;i<m-1;i++)for(let j=0;j<seg;j++){const a=i*seg+j,b=i*seg+(j+1)%seg,c=a+seg,d=b+seg;ix.push(a,b,c,b,d,c)}
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T3.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
 let d=0;const N=g.attributes.normal.array;for(let i=0;i<N.length;i++)d+=N[i]*out[i];if(d<0){for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}g.setIndex(ix);g.computeVertexNormals()}
 return paint(g,col)}
function paint(g,col){g.computeBoundingBox();const p=g.attributes.position,n=g.attributes.normal,C=[];for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),ny=n.getY(i),c=F(col,x,y,z,ny,n.getZ(i),n.getX(i)),k=(.74+.26*(ny*.5+.5))*(.96+.08*Math.abs(Math.sin(x*917+y*431+z*677)));C.push(c[0]*k,c[1]*k,c[2]*k)}g.setAttribute('color',new T3.Float32BufferAttribute(C,3));return g}
const blob=(x,y,z,a,b,c,col,o={})=>{const g=new T3.SphereGeometry(1,o.s||10,o.t||7).scale(a,b,c);if(o.rx)g.rotateX(o.rx);if(o.ry)g.rotateY(o.ry);if(o.rz)g.rotateZ(o.rz);g.translate(x,y,z);return paint(g,col)};
/* pointed ear: a flattened cone with a pink hollow facing forward */
const ear=(x,y,z,w,h,rz,col,inn,rx=0)=>[[w,h,w*.42,0,col],[w*.66,h*.76,w*.3,w*.2,inn]].map(([a,b,c,dz,k])=>paint(new T3.ConeGeometry(1,1,10,3).translate(0,.5,0).scale(a,b,c).translate(0,0,dz).rotateX(rx).rotateZ(rz).translate(x,y,z),k));
function join(L){const o={position:[],normal:[],uv:[],color:[]};L.flat(3).forEach(g=>{const q=g.index?g.toNonIndexed():g;for(const k in o){const a=q.attributes[k].array;for(let i=0;i<a.length;i++)o[k].push(a[i])}});const g=new T3.BufferGeometry();for(const k in o)g.setAttribute(k,new T3.Float32BufferAttribute(o[k],k=='uv'?2:3));g.userData.shared=1;return g}
/* left-hand copy: triangles are turned round so they still face outwards */
const mirror=g=>{g=join([g.clone().scale(-1,1,1)]);for(const k in g.attributes){const q=g.attributes[k],n=q.itemSize,a=q.array;for(let i=0;i<q.count;i+=3)for(let j=0;j<n;j++){const t=a[i*n+j];a[i*n+j]=a[(i+1)*n+j];a[(i+1)*n+j]=t}}return g};
const mesh=(par,L,x=0,y=0,z=0,m=FUR,sh=false)=>{const o=new T3.Mesh(Array.isArray(L)?join(L):L,m);o.position.set(x,y,z);o.castShadow=sh;par.add(o);return o};
const grp=(par,x,y,z)=>{const g=new T3.Group();g.position.set(x,y,z);par.add(g);return g};
const both=f=>[-1,1].map(f);
const K=rgb(0x15110f),PINK=rgb(0xe59a96),WHITE=[1,1,1];
const eyeball=(x,y,z,r,iris)=>both(s=>[blob(s*x,y,z,r,r*1.08,r*.7,iris?rgb(iris):rgb(0x2a1608)),...(iris?[blob(s*x*1.02,y,z+r*.5,r*.3,r*.85,r*.32,K,{s:8,t:6})]:[blob(s*x*1.02,y,z+r*.32,r*.66,r*.7,r*.45,K,{s:8,t:6})]),blob(s*x+r*.32,y+r*.42,z+r*.72,r*.24,r*.24,r*.16,WHITE,{s:6,t:5})]);
const shut=(x,y,z,w,t)=>both(s=>[-1,0,1].map(i=>blob(s*x+i*w*.55,y-(i?0:w*.22),z-Math.abs(i)*w*.12,w*.42,t,t,K,{s:6,t:5,rz:-i*.35})));
/* -------- coats -------- */
const blotch=(x,y,z,f)=>Math.sin(x*f*1.3+1.7)*Math.sin(y*f+.6)+Math.sin(z*f*.8+x*f*.5+2.1)*.8;
const coat=(base,light,o={})=>{const b=rgb(base),l=rgb(light),d=mix(b,K,.45);return{b,l,d,at:(x,y,z,ny=0,k=0)=>{let c=o.patch?mix(l,b,st(-.1,.12,blotch(x,y,z,o.patch))):b;if(o.tabby){c=mix(c,d,st(.25,.7,Math.sin(z*o.tabby+Math.abs(x)*22))*.75*st(-.45,.3,ny))}else if(!o.patch)c=mix(c,d,.35*st(.55,1,ny));return mix(c,l,Math.max(k,st(-.35,-.85,ny)*.9))}}};
/* -------- dog -------- */
function dogHead(c,flop){const h=[];const face=(x,y,z,ny)=>c.at(x,y,z+.3,ny,st(.075,.12,z)+st(.03,.0,Math.abs(x))*st(.06,.1,z)*.7);
 h.push(blob(0,.02,.012,.086,.08,.092,face,{s:14,t:10}),both(s=>blob(s*.041,-.014,.043,.042,.048,.054,face)),
  tube([[-.004,.05,.06,.054],[-.012,.095,.048,.042],[-.012,.135,.041,.036],[-.01,.158,.034,.031]],(x,y,z,ny)=>c.at(x,y,z+.3,ny,.92),12,2),
  tube([[-.045,.06,.04,.019],[-.048,.105,.032,.016],[-.045,.138,.023,.012]],(x,y,z,ny)=>c.l,10,2),
  blob(0,.01,.183,.024,.018,.016,K),both(s=>blob(s*.023,-.037,.118,.019,.004,.042,K,{s:8,t:6})),blob(0,-.042,.142,.014,.006,.024,rgb(0xe8707a),{s:8,t:6}),both(s=>blob(s*.04,.075,.078,.017,.008,.01,c.l,{s:8,t:6})));
 return h}
const dogEars=(c,flop,s)=>flop?[tube([[0,0,.022,.03,0],[-.02,-.008,.018,.042,s*.035],[-.075,-.004,.013,.042,s*.05],[-.118,.004,.008,.024,s*.048]],(x,y,z)=>mix(c.b,c.d,.65),10,3)]:ear(0,0,0,.046,.084,-s*.26,(x,y,z)=>mix(c.b,c.d,st(.03,.085,y)*.7),mix(PINK,c.l,.35));
const FR=[.18,.2],HR=[.19,.23];   /* upper and lower leg lengths: front, hind */
function legsFor(body,c,k,X,Zf,Zh,Yf,Yh,H,paw){const col=(x,y,z,ny)=>mix(c.at(x,y,z,Math.max(ny,-.2)),c.l,paw?st(-.09*k,-.15*k,y)*.95:0),up=(x,y,z,ny)=>c.at(x,y+H,z,Math.max(ny,-.2));
 const UF=join([tube([[.02,-.004,.036,.058],[-.07,-.002,.036,.043],[-.18,0,.026,.029]].map(p=>p.map(v=>v*k)),up,10,3)]),LF=join([tube([[0,0,.026,.028],[-.09,.002,.021,.022],[-.172,.004,.023,.024]].map(p=>p.map(v=>v*k)),col,10,2),blob(0,-.182*k,.02*k,.031*k,.02*k,.044*k,col),[-1,0,1].map(i=>blob(i*.017*k,-.186*k,.05*k,.011*k,.013*k,.016*k,col,{s:7,t:6}))]),
  UH=join([tube([[.02,-.01,.05,.092],[-.06,.004,.052,.08],[-.13,.02,.04,.054],[-.19,.03,.029,.034]].map(p=>p.map(v=>v*k)),up,12,3)]),LH=join([tube([[0,0,.028,.034],[-.055,-.042,.022,.026],[-.09,-.066,.018,.021],[-.15,-.058,.018,.018],[-.2,-.05,.021,.022]].map(p=>p.map(v=>v*k)),col,10,3),blob(0,-.211*k,-.03*k,.03*k,.019*k,.044*k,col),[-1,0,1].map(i=>blob(i*.017*k,-.215*k,.0,.011*k,.012*k,.016*k,col,{s:7,t:6}))]);
 return[[-X,Zf],[X,Zf],[-X,Zh],[X,Zh]].map(([x,z],i)=>{const hind=i>1,p=grp(body,x,(hind?Yh:Yf)-H,z);mesh(p,hind?UH:UF,0,0,0,FUR,true);const q=p.knee=grp(p,0,(hind?-.19:-.18)*k,hind?.03*k:0);mesh(q,hind?LH:LF,0,0,0,FUR,true);return p})}
/* sit = 0 standing … 1 sitting: the whole trunk tips back, front legs stay upright, hind legs fold until the paws meet the ground */
const poser=(o,k,H,Yf,Yh,Zf,Zh,TH)=>(sit,ph,walk)=>{const th=TH*sit,b=o.body,L=o.legs;b.rotation.x=-th;const py=H*(1-sit)+sit*(Yf-((Yf-H)*Math.cos(th)+Zf*Math.sin(th)));b.position.y=py;b.position.z=-sit*.03*k;
 L.forEach((l,i)=>{const hind=i>1,p=ph+(i==0||i==3?0:Math.PI),sw=walk?Math.sin(p):0,lift=walk?Math.max(0,Math.cos(p)):0;
  if(!hind){l.rotation.x=th+sw*.5;l.knee.rotation.x=lift*.75}
  else{const hy=py+(Yh-H)*Math.cos(th)+Zh*Math.sin(th),a=-1.12*sit,ky=hy-.19*k*Math.cos(a)+.03*k*Math.sin(a)*-1,want=Math.acos(Math.max(-1,Math.min(1,ky/(.235*k))));l.rotation.x=th+a+sw*.45;l.knee.rotation.x=lift*.6+sit*(-a+want)}});return th};
function dog(base,light,o={}){const g=new T3.Group(),c=coat(base,light,o),H=.42,body=new T3.Group();body.position.y=H;g.add(body);
 const col=(x,y,z,ny)=>c.at(x,y,z,ny,st(.19,.29,z)*st(.52,.4,y)*st(.2,-.1,ny-.25)),dn=L=>L.map(p=>[p[0]-H,...p.slice(1)]),C=(x,y,z,ny)=>col(x,y+H,z,ny);
 mesh(body,[tube(dn([[.44,-.285,.05,.062],[.45,-.2,.09,.1],[.452,-.08,.09,.092],[.432,.05,.106,.124],[.426,.17,.108,.136],[.45,.255,.078,.1]]),C,14,3),tube(dn([[.455,.17,.08,.1],[.53,.265,.066,.078],[.6,.33,.06,.066]]),C,14,3)],0,0,0,FUR,true);
 const head=grp(body,0,.63-H,.345);mesh(head,[dogHead(c,o.flop),both(s=>dogEars(c,o.flop,s).map(q=>q.translate(s*(o.flop?.062:.05),o.flop?.075:.07,-.01)))],0,0,0,FUR,true);mesh(head,eyeball(.043,.036,.083,.0165),0,0,0,EYE);
 const tail=grp(body,0,.475-H,-.285);mesh(tail,[tube([[0,.02,.024,.026],[.05,-.045,.029,.034],[.13,-.075,.031,.036],[.195,-.045,.027,.03],[.21,.01,.015,.018]],(x,y,z,ny)=>c.at(x,y,z,ny,st(.13,.2,y)*.9),10,3)]);
 const out={g,head,tail,body};out.legs=legsFor(body,c,1,.068,.185,-.19,.38,.42,H,1);out.pose=poser(out,1,H,.38,.42,.185,-.19,.72);out.pose(0,0,0);return out}
/* asleep on the pavement, chin on the ground. ears: separate, they twitch */
function sleepyDog(base,light,o={}){const g=new T3.Group(),c=coat(base,light,o),C=(x,y,z,ny)=>c.at(x,y+.3,z,ny,st(.06,.03,y)*.8);
 const body=mesh(g,[tube([[.1,-.3,.07,.07],[.125,-.2,.115,.115],[.12,-.05,.11,.108],[.125,.1,.115,.12],[.11,.22,.085,.095],[.1,.31,.062,.068]],C,14,3),both(s=>[blob(s*.105,.085,-.17,.062,.085,.115,C,{s:14,t:10}),tube([[.03,-.1,.03,.028,s*.15],[.026,-.02,.024,.022,s*.165],[.026,.05,.027,.022,s*.16]],c.l,8,2),tube([[.06,.12,.035,.045,s*.09],[.03,.2,.028,.028,s*.1],[.026,.33,.022,.02,s*.095],[.026,.42,.026,.021,s*.09]],(x,y,z)=>mix(c.b,c.l,st(.28,.38,z)),9,3)])],0,0,0,FUR,true);
 const head=grp(g,0,.1,.38);mesh(head,dogHead(c,1),0,0,0,FUR,true);const ears=both(s=>mesh(head,dogEars(c,!o.up,s),s*(o.up?.05:.062),.072,-.01));const nap=mesh(head,shut(.045,.036,.096,.017,.0035),0,0,0,EYE),wake=mesh(head,eyeball(.043,.036,.083,.0165),0,0,0,EYE);wake.visible=false;
 const tail=grp(g,0,.05,-.33);mesh(tail,[tube([[.03,.03,.024,.026,0],[0,-.06,.027,.027,.01],[-.018,-.15,.026,.022,.05],[-.02,-.22,.013,.012,.11]],(x,y,z,ny)=>c.at(x,y,z,ny,st(-.14,-.2,z)),10,3)]);
 return{g,body,head,ears,tail,eyes(up){wake.visible=up;nap.visible=!up}}}
/* -------- cat -------- */
const catHead=(c,nap)=>{const f=(x,y,z,ny)=>{let q=c.at(x,y,z+.2,ny,st(-.012,-.03,y)*st(.02,.045,z));return q};return[blob(0,0,0,.066,.057,.058,f,{s:14,t:10}),both(s=>[blob(s*.033,-.017,.02,.033,.028,.034,f),blob(s*.013,-.021,.052,.0165,.0135,.014,c.l,{s:10,t:8}),ear(s*.037,.034,-.004,.029,.048,-s*.3,(x,y,z)=>mix(c.b,c.d,st(.06,.09,y)*.6),PINK),
  [-1,0,1].map(i=>paint(new T3.CylinderGeometry(.0006,.0011,.07,3).rotateZ(Math.PI/2+i*.16*s).rotateY(-s*.35).translate(s*.055,-.02+i*.006,.05),WHITE))]),blob(0,-.034,.045,.014,.008,.012,c.l,{s:8,t:6}),blob(0,-.009,.0655,.0075,.0055,.005,PINK,{s:8,t:6}),blob(0,-.028,.064,.0085,.0022,.003,K,{s:8,t:5})]};
const IRIS=0x9bd13c,catEyes=(par,m=EYE)=>{const e=mesh(par,both(s=>blob(s*.0265,.008,.0475,.0135,.0135,.009,rgb(IRIS))),0,0,0,m);mesh(par,both(s=>[blob(s*.0272,.008,.0538,.0042,.0112,.0042,K,{s:8,t:6}),blob(s*.0265+.0045,.0135,.0555,.003,.003,.002,WHITE,{s:6,t:5})]),0,0,0,EYE);return e};
function cat(base,light=0xfff4e2,o={tabby:85}){const g=new T3.Group(),c=coat(base,light,o),H=.24,k=.58,body=new T3.Group();body.position.y=H;g.add(body);const dn=L=>L.map(p=>[p[0]-H,...p.slice(1)]),C=(x,y,z,ny)=>c.at(x,y,z,ny,st(.12,.17,z)*st(.03,-.02,y));
 mesh(body,[tube(dn([[.25,-.185,.036,.042],[.258,-.12,.058,.062],[.25,-.02,.06,.062],[.244,.08,.058,.068],[.256,.15,.046,.056]]),C,13,3),tube(dn([[.262,.1,.045,.054],[.305,.165,.038,.043],[.335,.2,.036,.038]]),C,12,3)],0,0,0,FUR,true);
 const head=grp(body,0,.36-H,.222);mesh(head,catHead(c),0,0,0,FUR,true);catEyes(head);
 const tail=grp(body,0,.275-H,-.185);mesh(tail,[tube([[-.005,.02,.017,.018],[.04,-.04,.0165,.017],[.13,-.062,.016,.016],[.21,-.035,.0155,.0155],[.255,-.055,.012,.012]],(x,y,z,ny)=>mix(o.tabby?mix(c.b,c.d,st(.1,.5,Math.sin(y*110))*.8):c.b,c.d,st(.2,.25,y)*.7),9,4)]);
 const out={g,head,tail,body};out.legs=legsFor(body,c,k,.036,.11,-.115,.222,.244,H,1);out.pose=poser(out,k,H,.222,.244,.11,-.115,.85);out.pose(0,0,0);return out}
/* sitting upright on a bin or a motorbike seat. eyes glow at night, so they have their own material */
function sitCat(base,light=0xfff4e2,o={tabby:85}){const g=new T3.Group(),c=coat(base,light,o),C=(x,y,z,ny,nz)=>c.at(x,z,y,nz<0?1:.2,st(.35,.8,nz)*st(.035,.015,Math.abs(x))*st(.05,.12,y));
 mesh(g,[tube([[.045,-.045,.072,.075],[.09,-.03,.074,.078],[.15,-.002,.057,.062],[.205,.022,.043,.047],[.25,.036,.036,.038]],C,13,3),both(s=>[blob(s*.058,.05,-.01,.032,.052,.066,C),blob(s*.066,.014,.05,.019,.014,.034,c.l),tube([[.15,.05,.021,.024,s*.028],[.08,.07,.0165,.018,s*.028],[.02,.072,.0165,.017,s*.026]],(x,y,z)=>mix(c.b,c.l,st(.06,.03,y)),9,2),blob(s*.026,.013,.085,.019,.013,.024,c.l)])],0,0,0,FUR,true);
 const head=grp(g,0,.285,.055);mesh(head,catHead(c),0,0,0,FUR,true);const e=catEyes(head,lit(new T3.MeshStandardMaterial({vertexColors:true,roughness:.15,emissive:IRIS,emissiveIntensity:.2}),.1,.1));
 const tail=grp(g,0,.03,-.09);mesh(tail,[tube([[0,.02,.016,.016,0],[-.006,-.06,.016,.016,.01],[-.008,-.14,.0155,.0155,.045],[-.008,-.18,.015,.015,.1],[.004,-.17,.011,.011,.15]],(x,y,z)=>o.tabby?mix(c.b,c.d,st(.1,.5,Math.sin(z*110+x*40))*.8):c.b,9,3)]);return{g,head,tail,eyes:[e]}}
/* curled up asleep, about .3 long */
function loafCat(base,light=0xffffff,o={tabby:60}){const g=new T3.Group(),c=coat(base,light,o),C=(x,y,z,ny)=>c.at(x,y,z,ny,0);
 const b=mesh(g,[tube([[.06,-.14,.055,.05,-.01],[.08,-.07,.09,.078,0],[.082,.02,.095,.082,0],[.072,.1,.075,.068,.01],[.06,.15,.05,.05,.02]],C,14,3),both(s=>[blob(s*.075,.055,-.06,.042,.05,.07,C),tube([[.03,.1,.022,.022,s*.045],[.018,.17,.018,.017,s*.036],[.018,.215,.02,.016,s*.022]],c.l,8,2)])],0,0,0,FUR,true);
 const head=grp(g,0,.09,.185);head.rotation.x=.16;mesh(head,catHead(c),0,0,0,FUR,true);mesh(head,shut(.0265,.007,.055,.012,.0024),0,0,0,EYE);
 const tail=grp(g,-.02,.03,-.15);mesh(tail,[tube([[0,.02,.018,.018,0],[-.004,-.03,.0175,.0175,-.05],[-.006,-.02,.017,.017,-.115],[-.006,.05,.016,.016,-.15],[-.004,.11,.012,.012,-.145]],(x,y,z)=>mix(c.b,c.d,st(.1,.5,Math.sin(z*70+x*50))*.8),9,4)]);return{g,b,tail,head}}
/* -------- birds: length about .3 at size 1 -------- */
const wingShape=(()=>{const q=new T3.Shape();q.moveTo(0,.055);q.quadraticCurveTo(.08,.075,.15,.05);q.quadraticCurveTo(.21,.03,.255,-.03);[[.225,-.022,.225,-.062],[.195,-.04,.185,-.085],[.15,-.055,.14,-.094],[.1,-.062,.09,-.092],[.045,-.066,.035,-.084]].forEach(([a,b,c,d])=>{q.lineTo(a,b);q.lineTo(c,d)});q.lineTo(0,-.07);q.lineTo(0,.055);return q})();
const BIRD={pigeon:{b:0x8d97a8,l:0xb9c1cd,n:0x3f8f78,n2:0x8a5aa0,d:0x3a4150,k:0x5b4a46,leg:0xd9675f,bar:1,ring:0xf08a3c},myna:{b:0x3a2c26,l:0x6b4a38,n:0x17140f,n2:0x17140f,d:0x15110f,k:0xf4bf2a,leg:0xf0b429,patch:1,ring:0xf4bf2a},crow:{b:0x232832,l:0x39404d,n:0x1a1e27,n2:0x2b3350,d:0x12151b,k:0x15171c,leg:0x15171c,ring:0x15171c}};
const BG={};
function bird(kind='pigeon',size=1,tint){const p=BIRD[kind],key=kind+(tint||'');const G=BG[key]||(BG[key]=(()=>{const b=rgb(tint||p.b),l=rgb(p.l),n=rgb(p.n),n2=rgb(p.n2),d=rgb(p.d),leg=rgb(p.leg);
  const trunk=(x,y,z,ny)=>mix(mix(b,l,st(-.1,-.8,ny)),n,st(.045,.085,z)*.8),fold=(x,y,z,ny)=>{let c=mix(b,l,.15);if(p.bar)c=mix(c,d,Math.max(st(.5,.8,Math.sin((z+.03)*95))*st(.02,-.03,z),st(-.1,-.13,z)));else c=mix(c,d,st(-.02,-.1,z));if(p.patch)c=mix(c,WHITE,st(.012,.004,Math.abs(z+.075)));return c};
  const flat=(shape,col,bend)=>{const g=new T3.ShapeGeometry(shape,8).rotateX(-Math.PI/2),q=g.attributes.position;for(let i=0;i<q.count;i++)q.setY(i,-bend*q.getX(i)*q.getX(i));g.computeVertexNormals();return paint(g,col)};
  const tl=new T3.Shape();tl.moveTo(-.022,.03);tl.lineTo(-.046,-.105);[-.03,-.01,.01,.03].forEach((x,i)=>{tl.quadraticCurveTo(x-.008,-.128,x+.006,-.112)});tl.lineTo(.046,-.105);tl.lineTo(.022,.03);
  return{trunk:join([tube([[.012,-.125,.018,.012],[.008,-.085,.045,.035],[0,-.03,.064,.056],[-.002,.03,.064,.064],[.018,.075,.045,.05],[.036,.095,.034,.036]],trunk,12,2),both(s=>blob(s*.052,.012,-.03,.017,.036,.098,fold,{s:8,t:10,rx:.12,ry:s*.12}))]),
   tail:join([flat(tl,(x,y,z)=>mix(mix(b,d,.35),p.patch?WHITE:d,st(.085,.105,z)),1.5)]),
   head:join([tube([[-.052,-.028,.037,.04],[-.02,-.008,.031,.033],[.006,.004,.028,.03]],(x,y,z,ny)=>mix(n,n2,st(-.25,.35,Math.sin(y*150+x*60))*.6),10,2),blob(0,.018,.012,.031,.031,.037,(x,y,z)=>mix(kind=='pigeon'?b:n,n,st(.0,-.01,y))),
    tube([[.014,.04,.0115,.011],[.01,.058,.008,.008],[.004,.072,.004,.004]],rgb(p.k),8,2),...(p.bar?[blob(0,.022,.048,.009,.006,.008,WHITE,{s:8,t:6})]:[]),both(s=>blob(s*.0255,.022,.02,.0078,.0092,.0092,rgb(p.ring),{s:8,t:6}))]),
   eye:join(both(s=>[blob(s*.0295,.022,.021,.0052,.0062,.0062,K,{s:8,t:6}),blob(s*.0335,.0245,.0235,.0016,.0018,.0018,WHITE,{s:5,t:4})])),
   legs:join(both(s=>[tube([[-.045,-.004,.0065,.0065,s*.026],[-.082,.004,.0045,.0045,s*.028]],leg,5,1),[-.5,0,.5,Math.PI].map(a=>paint(new T3.CylinderGeometry(.0022,.0038,.032,3,1,true).rotateX(Math.PI/2).translate(0,0,.015).rotateY(a).translate(s*.028,-.084,.004),leg))])),
   wing:(w=>[mirror(w),w])(join([flat(wingShape,(x,y,z)=>{let c=mix(mix(b,l,.25),d,Math.max(st(.17,.24,x),st(.045,.09,z)*.8));if(p.bar)c=mix(c,d,st(.007,.003,Math.abs(z-.028))*st(.2,.15,x));if(p.patch)c=mix(c,WHITE,st(.022,.01,Math.abs(x-.16)));return c},2.2)]))}})());
 const g=new T3.Group(),q=grp(g,0,0,0);q.scale.setScalar(size);mesh(q,G.trunk);mesh(q,G.tail,0,.012,-.1,WING).rotation.x=-.1;const h=grp(q,0,.075,.085);mesh(h,G.head);mesh(h,G.eye,0,0,0,EYE);const legs=mesh(q,G.legs);
 const wings=both((s,i)=>{const w=grp(q,s*.04,.03,.01);mesh(w,G.wing[s<0?0:1],0,0,0,WING);w.visible=false;return w});
 /* angle null = perched: wings folded on the back, legs down */
 return{g,h,wings,legs,flap(a){const f=a!=null;wings.forEach((w,i)=>{w.visible=f;if(f)w.rotation.z=(i?1:-1)*a});legs.visible=!f},bob(k){h.rotation.x=k*1.15;h.position.set(0,.075-k*.055,.085+k*.02)}}}
/* -------- rat -------- */
let RT;function rat(){RT=RT||(()=>{const b=rgb(0x7a6a5c),l=rgb(0xc9b8a4),d=rgb(0x4a3f37),C=(x,y,z,ny)=>mix(mix(b,d,st(.3,.9,ny)*.6),l,st(-.2,-.8,ny));return{
  body:join([tube([[.036,-.085,.018,.018],[.05,-.05,.04,.04],[.05,.0,.042,.043],[.045,.05,.031,.033],[.045,.085,.022,.024]],C,12,3),both(s=>[blob(s*.03,.022,-.045,.014,.022,.028,C),blob(s*.03,.005,-.03,.008,.005,.018,PINK,{s:8,t:6}),blob(s*.02,.02,.06,.011,.017,.013,C,{s:8,t:6}),blob(s*.021,.005,.068,.0065,.005,.012,PINK,{s:8,t:6})])]),
  tail:join([tube([[.034,-.09,.007,.007,0],[.012,-.13,.0055,.0055,.012],[.01,-.2,.004,.004,-.018],[.012,-.28,.002,.002,.02]],PINK,6,4)]),
  head:join([tube([[0,-.03,.022,.024],[.002,.0,.0235,.024],[-.006,.032,.013,.0135],[-.01,.05,.006,.0065]],C,10,3),blob(0,-.009,.058,.004,.004,.004,PINK,{s:6,t:5}),both(s=>[blob(s*.021,.026,-.006,.014,.016,.004,b,{s:10,t:8,rz:-s*.4}),blob(s*.021,.026,-.0025,.0105,.0125,.003,PINK,{s:10,t:8,rz:-s*.4}),[-1,1].map(i=>paint(new T3.CylinderGeometry(.0004,.0007,.035,3).rotateZ(Math.PI/2+i*.2*s).translate(s*.022,-.009,.045),WHITE))])]),
  eye:join(both(s=>[blob(s*.0155,.01,.018,.0045,.005,.005,K,{s:8,t:6}),blob(s*.0185,.0125,.021,.0013,.0013,.0013,WHITE,{s:5,t:4})]))}})();
 const g=new T3.Group();mesh(g,RT.body);const h=grp(g,0,.052,.105);mesh(h,RT.head);mesh(h,RT.eye,0,0,0,EYE);mesh(g,RT.tail);return g}
/* -------- water monitor: six linked segments that snake along -------- */
let MN;function monitor(){MN=MN||(()=>{const b=rgb(0x35382a),y=rgb(0xd9c463),l=rgb(0xb9ad7c);
  const skin=z0=>(x,Y,z,ny)=>{const q=z+z0,band=st(.35,.75,Math.sin(q*52))*st(.1,.75,Math.abs(Math.sin(x*70+.8)))*st(-.3,.1,ny);return mix(mix(b,y,band*.85),l,st(-.25,-.75,ny))};
  const W=[[.052,.045],[.074,.058],[.066,.05],[.044,.04],[.026,.034],[.014,.024],[.004,.008]],seg=W.slice(0,6).map(([w,h],i)=>{const [w1,h1]=W[i+1],y=.075-i*.006,m=i==1?1.06:1;return join([tube([[y-.002,.012,w*.9,h*.9],[y,-.05,(w+w1)/2*m*1.02,(h+h1)/2*m*1.02],[y-.006,-.12,(w*.35+w1*.65)*m,(h*.35+h1*.65)*m],[y-.006,-.22,w1,h1]],skin(-i*.22),12,3),...(i>2?[tube([[y+h*.8,.0,.004,h*.5],[y+h1*.8,-.2,.002,h1*.5]],b,6,2)]:[])])});
  const leg=join([tube([[0,0,.024,.026,0],[.002,.01,.022,.022,.055],[-.03,.02,.016,.017,.09]],skin(0),9,3),tube([[-.03,.02,.016,.016,.09],[-.062,.03,.014,.013,.1]],skin(0),8,2),[-.7,-.25,.2,.6].map(a=>[paint(new T3.CylinderGeometry(.003,.006,.045,5).rotateX(Math.PI/2).translate(0,0,.022).rotateY(a+.25).translate(.1,-.066,.03),b),paint(new T3.ConeGeometry(.0032,.016,5).rotateX(Math.PI/2).translate(0,-.001,.05).rotateY(a+.25).translate(.1,-.066,.03),K)])]);
  return{seg,neck:join([tube([[-.004,-.08,.048,.041],[.003,-.03,.04,.036],[.008,.02,.034,.031]],skin(.1),12,3)]),head:join([tube([[.01,.0,.036,.031],[.014,.045,.041,.032],[.008,.09,.031,.024],[.003,.13,.022,.016],[.002,.15,.017,.012]],(x,Y,z,ny)=>mix(skin(.2)(x,Y,z,ny),l,st(-.0,-.012,Y)*.8),12,3),both(s=>[blob(s*.036,.004,.085,.0025,.0018,.045,K,{s:6,t:5}),blob(s*.012,.012,.158,.003,.0025,.003,K,{s:6,t:5}),blob(s*.03,.028,.058,.012,.008,.016,b,{s:8,t:6})])]),
   eye:join(both(s=>[blob(s*.0345,.0235,.062,.007,.0085,.0085,rgb(0xe8a628),{s:9,t:7}),blob(s*.0385,.0235,.063,.004,.005,.005,K,{s:7,t:6}),blob(s*.0415,.0265,.065,.0014,.0015,.0015,WHITE,{s:5,t:4})])),
   tongue:join([tube([[0,-.03,.004,.0015],[0,.04,.004,.0015]],rgb(0x8a2f55),6,1),both(s=>tube([[0,.04,.0022,.0012,0],[.004,.075,.0012,.001,s*.012]],rgb(0x8a2f55),5,1))]),leg:[mirror(leg),leg]}})();
 const g=new T3.Group(),segs=[];for(let i=0;i<6;i++){const q=grp(i?segs[i-1]:g,0,0,i?-.22:0);mesh(q,MN.seg[i],0,0,0,FUR,i<4);segs.push(q)}
 const head=grp(segs[0],0,.085,.13);mesh(head,MN.neck);mesh(head,MN.head,0,0,.02,FUR,true);mesh(head,MN.eye,0,0,.02,EYE);const tongue=mesh(head,MN.tongue,0,-.004,.19);tongue.visible=false;
 const legs=[[1,0,-.03],[-1,0,-.03],[1,2,.02],[-1,2,.02]].map(([s,i,z])=>mesh(segs[i],MN.leg[s<0?0:1],s*.035,.068,z));return{g,segs,head,tongue,legs}}
/* -------- house gecko: flat on the wall (back faces +z, head up +y) -------- */
let GK;function gecko(){GK=GK||(()=>{const b=rgb(0xd2bb92),d=rgb(0x8f7450),C=(x,y,z)=>mix(b,d,st(.2,.7,Math.sin(y*210+Math.sin(x*180)))*.6);
  return[join([tube([[-.17,.002,.0025,.0025,.02],[-.12,.003,.005,.005,.016],[-.075,.005,.0085,.007,.002],[-.045,.007,.011,.009],[-.01,.008,.0165,.011],[.025,.008,.015,.0105],[.045,.008,.0105,.009],[.062,.009,.0155,.0105],[.082,.007,.012,.0075],[.092,.006,.007,.005]],C,10,3),
   [[-1,.03,.5],[1,.03,.5],[-1,-.035,-.5],[1,-.035,-.5]].map(([s,y,a])=>{const ex=s*.043,ey=y+a*.035;return[blob(s*.022,y+a*.006,.005,.014,.0042,.004,C,{s:8,t:6,rz:s*a*.5}),blob(s*.037,y+a*.026,.004,.011,.0034,.0034,C,{s:8,t:6,rz:s*a*2}),[-.9,-.3,.3,.9].map(t=>blob(ex+Math.sin(t)*.009,ey+Math.cos(t)*.009*Math.sign(a),.003,.0032,.0032,.0018,b,{s:6,t:5}))]})]),
   join(both(s=>[blob(s*.0125,.07,.0125,.0045,.005,.004,K,{s:8,t:6}),blob(s*.0135,.0725,.0155,.0013,.0013,.0011,WHITE,{s:5,t:4})]))]})();const g=new T3.Group();mesh(g,GK[0]);mesh(g,GK[1],0,0,0,EYE);return g}
return{dog,sleepyDog,cat,sitCat,loafCat,bird,rat,monitor,gecko}})();
