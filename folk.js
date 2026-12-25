/* folk.js — ตัวคน (NPC) ผิวผืนเดียวผูกกับโครงกระดูกจริง 21 ชิ้น (โหลดหลัง three.js ก่อน shop.js)
   Folk.build(look, hi) → {g,hips,legs,knees,feet,toes,body,chest,neck,head,arms,hands,hair,back,face mesh…}
   Clothes are small ready-made pieces (cached per shape); a person is those pieces copied into one skinned mesh and coloured. */
const Folk=(()=>{
const T3=THREE,PI=Math.PI,st=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)},ga=(x,s)=>Math.exp(-(x/s)*(x/s)),lp=(a,b,t)=>a+(b-a)*t;
/* bones: name, parent, x, y, z in the standing pose. L = the person's -x side */
const BN=[['hips',-1,0,.88,0],['spine',0,0,1.0,0],['chest',1,0,1.17,0],['neck',2,0,1.49,-.005],['head',3,0,1.728,0],
 ['armL',2,-1,1.41,0],['foreL',5,-1,1.13,0],['handL',6,-1,.875,0],['armR',2,1,1.41,0],['foreR',8,1,1.13,0],['handR',9,1,.875,0],
 ['legL',0,-.098,.86,0],['shinL',11,-.098,.47,0],['footL',12,-.098,.085,0],['toeL',13,-.098,.03,.095],['legR',0,.098,.86,0],['shinR',15,.098,.47,0],['footR',16,.098,.085,0],['toeR',17,.098,.03,.095],
 ['hair1',4,0,1.616,-.15],['hair2',19,0,1.4,-.17],
 /* fingers (two joints, all four move together) and thumb */['f1L',7,-1,.79,.002],['f2L',21,-1,.752,.002],['thL',7,-1,.848,.026],['f1R',10,1,.79,.002],['f2R',24,1,.752,.002],['thR',10,1,.848,.026]],B={};BN.forEach((b,i)=>B[b[0]]=i);
const SX=f=>f?.17:.194;   /* shoulder joint */
const SLOT=['skin','shirt','trim','pants','belt','shoe','sole','hair','coat','lapel','apron','white','tie','bow','sock','legs','bag','dark'],SI={};SLOT.forEach((n,i)=>SI[n]=i);
/* ---- piece builder: rings swept along y (body, limbs) or z (shoes). ring=[along, x, other, rx, front/up, back/down] ---- */
function loft(R,o){const seg=o.seg||12,sub=o.sub||2,ax=o.axis||'y',Q=[],n=R.length,at=(i,k)=>R[Math.max(0,Math.min(n-1,i))][k];
 for(let i=0;i<n-1;i++)for(let s=0;s<sub+(i==n-2);s++){const t=s/sub;Q.push([0,1,2,3,4,5].map(k=>{const a=at(i-1,k),b=at(i,k),c=at(i+1,k),d=at(i+2,k),v=.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);return k>2?Math.max(v,.0008):v}))}
 const dome=(e,f)=>{const d=Math.sign(e[0]-f[0])||1,r=Math.min(e[3],e[4],e[5]);return[[.5,.86],[.86,.5],[1,.01]].map(([a,k])=>[e[0]+d*r*a*(o.round||1),e[1],e[2],e[3]*k,e[4]*k,e[5]*k])};
 const A=[...(o.c0==='open'?[]:dome(Q[0],Q[1]).reverse()),...Q,...(o.c1==='open'?[]:dome(Q[Q.length-1],Q[Q.length-2]))],m=A.length,pos=[],uv=[],ix=[],ph=[];
 A.forEach((r,i)=>{const h=o.phi?o.phi(r[0]):PI,mid=o.mid||0;for(let j=0;j<=seg;j++){const a=mid-h+2*h*j/seg,sn=Math.sin(a),cs=Math.cos(a),e=o.sq?1-o.sq:1,S=Math.sign(sn)*Math.pow(Math.abs(sn),e),C=Math.sign(cs)*Math.pow(Math.abs(cs),e),k=o.mod?o.mod(a,r[0],i/(m-1)):1;
   let x=r[1]+S*r[3]*k,y=r[0],z=r[2]+C*(cs>0?r[4]:r[5])*k;if(ax=='z'){const t=y;y=z;z=t}if(o.d){const q=o.d(x,y,z,a);x+=q[0];y+=q[1];z+=q[2]}pos.push(x,y,z);uv.push(a/(2*PI),(y-(o.v0==null?.86:o.v0))/((o.v1||1.5)-(o.v0==null?.86:o.v0)));ph.push(a)}});
 const w=seg+1;for(let i=0;i<m-1;i++)for(let j=0;j<seg;j++){const a=i*w+j,b=a+1,c=a+w,d=c+1;ix.push(a,b,c,b,d,c)}
 const full=!o.phi,g=normals(pos,ix,full?w:0);
 /* face outwards */
 let q=0;for(let i=0;i<m;i++){const r=A[i];for(let j=0;j<=seg;j+=2){const k=(i*w+j)*3,dx=pos[k]-r[1];q+=ax=='z'?g[k]*dx+g[k+1]*(pos[k+1]-r[2]):g[k]*dx+g[k+2]*(pos[k+2]-r[2])}}
 if(q<0)flip(ix,g);const P=[pack(pos,g,uv,ix,o,ph)];
 if(o.shell){const p2=pos.map((v,i)=>v-g[i]*o.shell),i2=ix.slice(),g2=g.map(v=>v);flip(i2,g2);P.push(pack(p2,g2,uv,i2,Object.assign({},o,{dim:.7}),ph))}
 return P}
function flip(ix,g){for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}for(let i=0;i<g.length;i++)g[i]=-g[i]}
function normals(p,ix,w){const n=new Array(p.length).fill(0);for(let i=0;i<ix.length;i+=3){const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3,ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;[a,b,c].forEach(k=>{n[k]+=x;n[k+1]+=y;n[k+2]+=z})}
 if(w)for(let i=0;i<p.length/3;i+=w)for(let k=0;k<3;k++){const a=i*3+k,b=(i+w-1)*3+k,s=n[a]+n[b];n[a]=n[b]=s}
 for(let i=0;i<n.length;i+=3){const l=Math.hypot(n[i],n[i+1],n[i+2])||1;n[i]/=l;n[i+1]/=l;n[i+2]/=l}return n}
/* finish a piece: slot + shade per point, up to four bone weights */
function pack(pos,nor,uv,ix,o,ph){const c=pos.length/3,sl=new Uint8Array(c),sh=new Float32Array(c),si=new Uint16Array(c*4),sw=new Float32Array(c*4);
 for(let i=0;i<c;i++){const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2],ny=nor[i*3+1];let q=typeof o.s=='function'?o.s(x,y,z,ph?ph[i]:0,nor[i*3+2]):o.s,k=1;if(Array.isArray(q)){k=q[1];q=q[0]}sl[i]=SI[q];sh[i]=k*(o.dim||1)*(.84+.18*(ny*.5+.5));
  const w=(typeof o.w=='function'?o.w(x,y,z):[[o.w,1]]).filter(e=>e[1]>.004).sort((a,b)=>b[1]-a[1]).slice(0,4),t=w.reduce((a,e)=>a+e[1],0)||1;w.forEach((e,j)=>{si[i*4+j]=e[0];sw[i*4+j]=e[1]/t})}
 return{p:new Float32Array(pos),n:new Float32Array(nor),uv:new Float32Array(uv),ix:Uint16Array.from(ix),sl,sh,si,sw}}
/* an ordinary three.js shape as a piece */
const geo=(g,o)=>{if(!g.index){const n=g.attributes.position.count;g.setIndex([...Array(n).keys()])}return[pack(Array.from(g.attributes.position.array),Array.from(g.attributes.normal.array),Array.from(g.attributes.uv.array),Array.from(g.index.array),o)]};
const ball=(x,y,z,a,b,c,o)=>geo(new T3.SphereGeometry(1,o.n||10,o.m||7).scale(a,b,c).applyMatrix4(new T3.Matrix4().makeRotationFromEuler(new T3.Euler(o.rx||0,o.ry||0,o.rz||0))).translate(x,y,z),o);
/* ---- weights ---- */
const wTrunk=(x,y)=>{const a=st(.9,1.04,y),b=st(1.04,1.22,y),c=st(1.45,1.53,y);return[[B.hips,1-a],[B.spine,a*(1-b)],[B.chest,a*b*(1-c)],[B.neck,c]]};
const wLeg=s=>{const T=B[s<0?'legL':'legR'];return(x,y,z)=>{const h=st(.8,.96,y)*.75,k=st(.535,.405,y),f=st(.125,.07,y);return[[B.hips,h],[T,(1-h)*(1-k)],[T+1,(1-h)*k*(1-f)],[T+2,k*f]]}};
const wFoot=s=>{const T=B[s<0?'footL':'footR'];return(x,y,z)=>{const t=st(.06,.12,z);return[[T,1-t],[T+1,t]]}};
const wPelvis=(x,y)=>{const t=st(.9,.74,y)*.5*st(.02,.09,Math.abs(x));return[[B.hips,1-t],[x<0?B.legL:B.legR,t]]};
/* loose hems follow both thighs a little */
const wHem=(k,top)=>(x,y,z)=>{const t=st(top,top-.4,y)*k,r=st(-.09,.09,x);if(y>.9)return wTrunk(x,y);return[[B.hips,1-t],[B.legL,t*(1-r)],[B.legR,t*r]]};
const wArm=s=>{const A=B[s<0?'armL':'armR'];return(x,y)=>{const c=st(1.37,1.47,y)*.62,e=st(1.185,1.075,y),h=st(.905,.86,y);return[[B.chest,c],[A,(1-c)*(1-e)],[A+1,(1-c)*e*(1-h)],[A+2,e*h]]}};
/* ---- body shapes ---- */
const TR={m:[[.89,0,0,.176,.124,.126],[.97,0,0,.168,.12,.118],[1.07,0,0,.166,.117,.114],[1.19,0,0,.184,.13,.122],[1.3,0,0,.2,.134,.126],[1.38,0,-.004,.206,.114,.116],[1.432,0,-.008,.172,.086,.094],[1.465,0,-.008,.11,.07,.076],[1.49,0,-.008,.072,.06,.064]],
 f:[[.89,0,0,.18,.122,.132],[.97,0,0,.156,.108,.114],[1.06,0,0,.138,.098,.1],[1.17,0,0,.152,.112,.106],[1.27,0,0,.17,.116,.112],[1.37,0,-.004,.178,.1,.104],[1.424,0,-.008,.15,.076,.084],[1.458,0,-.008,.096,.062,.067],[1.485,0,-.008,.062,.054,.057]]};
const surf=(f,y)=>{const R=TR[f?'f':'m'];let i=0;while(i<R.length-2&&R[i+1][0]<y)i++;const t=Math.max(0,Math.min(1,(y-R[i][0])/(R[i+1][0]-R[i][0])));return R[i].map((v,k)=>lp(v,R[i+1][k],t))};
const bust=(x,y,z,k=1)=>z>0?.034*k*ga(Math.abs(x)-.062,.05)*ga(y-1.262,.058):0;
const grow=(R,d,z=0)=>R.map(r=>[r[0],r[1],r[2]+z,r[3]+d,r[4]+d,r[5]+d]);
/* cloth folds: darker creases where the cloth bends */
const fold=(y,c,w,f,a)=>1-ga(y-c,w)*a*(.5+.5*Math.sin(y*f));
const CACHE={};const piece=(key,fn)=>CACHE[key]||(CACHE[key]=fn());
const both=f=>[-1,1].map(f);
function torso(f,hi,tuck){return piece('torso'+f+hi+tuck,()=>{const R=TR[f?'f':'m'].slice();if(tuck)R[0]=[.95,...surf(f,.95).slice(1)];else R[0]=R[0].map((v,i)=>i>2?v+.006:v);
 return loft(R,{seg:hi?28:14,sub:hi?4:2,c0:'open',s:(x,y,z,a)=>['shirt',fold(y,1.03,.07,115,.16)*(1-.16*st(.15,.2,Math.abs(x))*st(1.0,1.2,y))*(1-.12*ga(y-1.2,.03)*(f&&z>0?1:0))],w:wTrunk,d:(x,y,z,a)=>[0,0,(f?bust(x,y,z):z>0?.008*ga(Math.abs(x)-.07,.05)*ga(y-1.3,.05):0)+(hi?.0028*Math.sin(y*130+x*20)*ga(y-1.0,.06):0)],v0:.86,v1:1.51})})}
/* sleeves share the shirt picture: their pattern comes from the plain back of it */
const armR=(f)=>f?[.049,.045,.036,.034,.024]:[.057,.051,.041,.038,.027];
function sleeve(f,hi,long,slot,d){return piece('sl'+f+hi+long+slot+d,()=>both(s=>{const x=s*SX(f),q=armR(f),e=long?.885:1.2,R=[[e,x,0,(long?q[4]+.013:q[1]+.013)+d,(long?q[4]+.013:q[1]+.013)+d,(long?q[4]+.013:q[1]+.013)+d],...(long?[[1.0,x,0,q[3]+.009+d,q[3]+.01+d,q[3]+.009+d],[1.13,x,-.002,q[2]+.009+d,q[2]+.009+d,q[2]+.012+d]]:[]),[1.27,x,0,q[1]+.009+d,q[1]+.012+d,q[1]+.012+d],[1.35,x-s*.002,0,q[0]+.006+d,q[0]+.012+d,q[0]+.012+d],[1.405,x-s*.016,-.002,q[0]-.002+d,q[0]+.006+d,q[0]+.006+d],[1.432,x-s*.034,-.003,q[0]-.016+d,q[0]-.012+d,q[0]-.01+d]];
  const P=loft(R,{seg:hi?14:8,sub:hi?3:1,c0:'open',c1:'dome',round:.4,s:(X,y,z)=>[slot,fold(y,1.13,.06,150,long?.2:0)*fold(y,1.36,.04,120,.12)],w:wArm(s),d:(X,y,z)=>hi?[0,0,.003*Math.sin(y*150)*ga(y-1.12,.05)*(long?1:0)]:[0,0,0]});P.forEach(p=>{for(let i=0;i<p.uv.length;i+=2)p.uv[i]=.5+p.uv[i]*.4});
  if(long){P.push(...loft([[.872,x,0,q[4]+.012+d,q[4]+.014+d,q[4]+.014+d],[.9,x,0,q[4]+.016+d,q[4]+.017+d,q[4]+.017+d]],{seg:hi?14:8,sub:1,c0:'open',s:'trim',w:wArm(s)}));}return P}).flat())}
function arms(f,hi,long){return piece('arm'+f+hi+long,()=>both(s=>{const x=s*SX(f),q=armR(f),P=long?loft([[.862,x,0,q[4]-.003,q[4]+.002,q[4]+.002],[.91,x,0,q[4],q[4]+.003,q[4]+.003]],{seg:hi?12:7,sub:1,s:'skin',w:wArm(s)}):loft([[.862,x,0,q[4]-.003,q[4]+.002,q[4]+.002],[.95,x,0,q[4]+.004,q[4]+.007,q[4]+.006],[1.06,x,0,q[3],q[3]+.003,q[3]+.002],[1.13,x,-.002,q[2]-.003,q[2]-.003,q[2]],[1.25,x,0,q[1]-.002,q[1]+.002,q[1]+.002],[1.34,x,0,q[0]-.006,q[0]-.004,q[0]-.004]],{seg:hi?12:7,sub:hi?2:1,s:(X,y,z)=>['skin',1-.12*ga(y-1.13,.02)*(z>0?1:0)],w:wArm(s)});
  const H=B[s<0?'handL':'handR'],o={s:'skin',w:H},K=B[s<0?'f1L':'f1R'],wf=(X,y)=>{const a=st(.802,.778,y),b=st(.764,.74,y);return[[H,1-a],[K,a*(1-b)],[K+1,a*b]]},wt=(X,y)=>{const a=st(.86,.835,y);return[[H,1-a],[K+2,a]]};   /* palm toward the thigh, thumb forward */
  P.push(...loft([[.79,x-s*.004,.002,.0125,.036,.034],[.825,x-s*.002,.002,.0165,.038,.034],[.872,x,0,.0165,.024,.024]],{seg:hi?12:7,sub:hi?2:1,...o}));
  if(hi){[[.026,.071,.0088],[.009,.08,.0092],[-.008,.074,.009],[-.0245,.06,.0078]].forEach(([z,l,r])=>P.push(...loft([[.79-l,x-s*.021,z*1.05,r*.8,r*.8,r*.8],[.79-l*.5,x-s*.011,z*1.03,r,r,r],[.795,x-s*.003,z,r*1.05,r*1.05,r*1.05]],{seg:7,sub:3,...o,w:wf})));
   P.push(...loft([[.785,x-s*.018,.056,.0085,.0085,.0085],[.812,x-s*.009,.049,.0105,.0105,.0105],[.85,x,.024,.012,.012,.012]],{seg:7,sub:2,...o,w:wt}))}
  else P.push(...loft([[.722,x-s*.018,0,.009,.026,.026],[.79,x-s*.004,0,.0125,.036,.032]],{seg:6,sub:2,...o,w:wf}));return P}).flat())}
/* legs: trousers (loose) or bare / tights (slim) */
function legs(f,hi,slim,slot){return piece('leg'+f+hi+slim+slot,()=>{const g=slim?-.006:.006,o={seg:hi?16:9,sub:hi?3:1};const P=both(s=>{const x=s*.098,R=slim?[[.075,x,-.012,.032,.036,.036],[.16,x,-.012,.036,.036,.042],[.3,x,-.012,.05,.046,.062],[.4,x,-.004,.05,.048,.054],[.47,x,0,.052,.054,.05],[.6,x,.002,.066,.07,.066],[.76,x*.98,0,.083,.09,.09],[.88,x*.84,-.004,.076,.088,.098]]:
   [[.062,x,-.004,.056,.066,.062],[.15,x,-.008,.055,.056,.058],[.3,x,-.012,.06,.056,.068],[.4,x,-.004,.062,.06,.064],[.47,x,0,.063,.067,.062],[.6,x,.002,.074,.078,.074],[.76,x*.98,0,.09,.096,.096],[.88,x*.84,-.004,.082,.092,.104]];
   return loft(R,{...o,c0:'open',s:(X,y,z,a)=>[slot,(slim?1:fold(y,.45,.05,120,.09)*fold(y,.1,.04,190,.18)*(1+.14*ga(Math.abs(a)-1.57,.07))*(1-.1*ga(X,.03)))*(1-.2*st(.05,.0,Math.abs(X))*st(.6,.8,y))],w:wLeg(s),d:(X,y,z)=>hi&&!slim?[0,0,.0035*Math.sin(y*165)*(ga(y-.1,.04)+.45*ga(y-.45,.05))]:[0,0,0]})}).flat();return P})}
/* basketball shorts: loose to the knee, a white stripe down the outside */
const shorts=(f,hi)=>piece('shorts'+f+hi,()=>both(s=>{const x=s*.098;return loft([[.49,x*1.10,-.002,.106,.112,.114],[.60,x*1.07,0,.104,.110,.112],[.76,x*1.02,0,.100,.106,.110],[.88,x*.86,-.004,.088,.098,.110]],{seg:hi?18:10,sub:hi?3:1,c0:'open',shell:.006,s:(X,y,z,a)=>[Math.abs(a-s*PI/2)<.34||y<.505?'white':'pants',1-.1*ga(X,.03)],w:wLeg(s)})}).flat());
function pelvis(f,hi,slot,belt){return piece('pel'+f+hi+slot+belt,()=>{const w=f?.006:0;return[...loft([[.76,0,-.004,.1,.08,.095],[.795,0,-.006,.155,.102,.12],[.86,0,-.008,.172+w,.113,.132+w],[.92,0,-.005,.166+w,.114,.122+w],[.985,0,0,f?.15:.16,f?.103:.112,f?.108:.112]],{seg:hi?26:14,sub:hi?3:1,c1:'open',s:(x,y,z)=>[slot,1-.15*ga(x,.012)*(z>0?1:0)*st(.95,.85,y)],w:wPelvis}),
  ...(belt?loft([[.952,0,0,f?.17:.179,f?.12:.128,f?.128:.13],[.99,0,0,f?.163:.176,f?.116:.126,f?.122:.126]],{seg:hi?26:14,sub:1,c0:'open',c1:'open',s:'belt',w:wTrunk}):[]),...(belt&&hi?geo(new T3.BoxGeometry(.04,.032,.01).translate(0,.971,f?.12:.129),{s:'white',w:B.spine}):[])]})}
function skirt(kind,hi){return piece('sk'+kind+hi,()=>kind=='pencil'?loft([[.5,0,0,.176,.138,.142],[.62,0,0,.186,.142,.15],[.78,0,-.004,.198,.142,.158],[.88,0,-.006,.19,.134,.15],[1.0,0,0,.156,.11,.115]],{seg:hi?30:16,sub:hi?3:1,c0:'open',c1:'open',shell:.006,s:(x,y,z)=>['pants',1-.2*ga(x,.008)*(z<0?1:0)*st(.7,.5,y)],w:wHem(.97,.9)}):
 loft([[.55,0,0,.292,.232,.25],[.68,0,0,.25,.198,.212],[.82,0,-.004,.208,.162,.176],[.93,0,-.004,.174,.128,.138],[1.0,0,0,.156,.11,.115]],{seg:hi?56:28,sub:hi?3:1,c0:'open',c1:'open',shell:.007,mod:(a,y)=>1+.045*Math.sin(a*14)*st(.95,.6,y),s:(x,y,z,a)=>['pants',1+.16*Math.sin(a*14+.9)*st(1,.7,y)],w:wHem(.62,.86)}))}
/* feet: trainers, flats/loafers, heels, boots */
function feet(kind,hi){return piece('ft'+kind+hi,()=>both(s=>{const x=s*.098,o={axis:'z',seg:hi?14:8,sub:hi?3:1,w:wFoot(s)},boot=kind=='ankle'||kind=='tall',he=kind=='heels',P=[];
 const up=he?[[-.082,x,.075,.03,.03,.03],[-.05,x,.07,.036,.034,.03],[.02,x,.05,.037,.03,.024],[.09,x,.032,.038,.022,.014],[.15,x,.026,.022,.014,.01]]:[[-.088,x,.052,.036,.046,.034],[-.05,x,.054,.046,.056,.038],[.03,x,.047,.05,.052,.032],[.1,x*1.02,.038,.054,.034,.022],[.158,x*1.02,.035,.04,.021,.018]];
 P.push(...loft(up,{...o,s:(X,y,z,a)=>['shoe',1+.12*st(.1,.17,z)-.18*ga(z-.075,.012)*(y>.05?1:0)]}));
 P.push(...loft(he?[[.02,x,.012,.034,.008,.008],[.09,x,.01,.042,.008,.008],[.155,x,.01,.024,.008,.008]]:[[-.095,x,.014,.036,.013,.013],[-.04,x,.013,.05,.013,.013],[.05,x,.013,.054,.013,.013],[.12,x*1.02,.013,.058,.013,.013],[.172,x*1.02,.015,.036,.012,.012]],{...o,s:kind=='sneak'?'sole':'dark',sub:hi?2:1}));
 if(he)P.push(...loft([[.0,x,-.074,.008,.008,.008],[.06,x,-.066,.016,.016,.016]],{seg:7,sub:1,s:'shoe',w:wFoot(s)}));
 if(boot)P.push(...loft(kind=='tall'?[[.06,x,-.01,.045,.052,.052],[.16,x,-.012,.044,.046,.05],[.3,x,-.012,.057,.052,.068],[.41,x,-.004,.06,.058,.062]]:[[.06,x,-.01,.046,.054,.054],[.13,x,-.012,.046,.05,.052],[.2,x,-.012,.05,.05,.056]],{seg:hi?14:8,sub:hi?2:1,c0:'open',c1:'open',shell:.005,s:'shoe',w:wLeg(s)}));
 else if(!he){P.push(...loft([[.062,x,-.012,.043,.05,.05],[.1,x,-.014,.041,.045,.047]],{seg:hi?12:8,sub:1,c0:'open',c1:'open',shell:.004,s:'shoe',w:wFoot(s)}));
  if(kind=='sneak'&&hi)[.03,.05,.07].forEach(z=>P.push(...geo(new T3.CylinderGeometry(.004,.004,.055,5).rotateZ(PI/2).rotateY(.18*(z>.04&&z<.06?-1:1)).translate(x,.106-z*.62,z),{s:'sole',w:wFoot(s)})))}
 return P}).flat())}
const socks=hi=>piece('sock'+hi,()=>both(s=>loft([[.085,s*.098,-.012,.036,.04,.04],[.17,s*.098,-.012,.04,.04,.046]],{seg:hi?12:7,sub:1,c0:'open',c1:'open',shell:.003,s:'sock',w:wLeg(s)})).flat());
const neck=(f,hi)=>piece('neck'+f+hi,()=>loft([[1.4,0,-.01,f?.07:.08,.04,.05],[1.47,0,-.008,f?.047:.058,.046,.052],[1.54,0,-.008,f?.044:.055,.045,.05],[1.64,0,-.004,f?.05:.06,.05,.055]],{seg:hi?14:8,sub:hi?2:1,s:(x,y,z)=>['skin',1-.28*st(1.5,1.6,y)*(z>-.02?1:.4)],w:(x,y)=>{const n=st(1.43,1.5,y),h=st(1.55,1.64,y);return[[B.chest,1-n],[B.neck,n*(1-h)],[B.head,n*h]]}}));
/* ---- tops ---- */
function coat(f,hi,len){const e=len=='jacket'?.83:.56;return piece('coat'+f+hi+len,()=>{const T=grow(TR[f?'f':'m'],.018),R=[[e,0,0,len=='jacket'?.205:.225,len=='jacket'?.15:.175,len=='jacket'?.156:.18],...(len=='jacket'?[]:[[.74,0,0,.21,.156,.166]]),...T.slice(1)];R[R.length-1]=[1.47,0,-.01,.108,.088,.092];
  return loft(R,{seg:hi?34:18,sub:hi?3:1,c0:'open',c1:'open',shell:.007,mid:PI,phi:y=>PI-(.2+.34*st(1.12,1.42,y)*(1-st(1.42,1.5,y)*.4)),s:(x,y,z,a)=>{const edge=Math.abs(Math.abs(Math.atan2(x,z))-(.2+.34*st(1.12,1.42,y)));return y>1.08&&edge<.3&&z>0?['lapel',1.05-.2*st(.2,.3,edge)]:['coat',fold(y,1.02,.06,110,.12)*(1-.18*ga(y-.95,.008)*(z>0&&Math.abs(x)>.09?1:0))]},w:wHem(.45,.86),d:(x,y,z)=>[0,0,f?bust(x,y,z,.9):0]})})}
const apron=(f,hi)=>piece('apron'+f+hi,()=>{const R=[.58,.72,.86,.97,1.06,1.18,1.3].map(y=>{const q=surf(f,Math.max(.9,y));return[y,0,0,q[3]+(y<.9?.03:.017),q[4]+(y<.9?.04:.022)+(f?.034*ga(y-1.262,.075):0),q[5]+.024]});return[...loft(R,{seg:hi?18:10,sub:hi?2:1,c0:'open',c1:'open',shell:.006,phi:y=>lp(1.25,.62,st(.98,1.12,y)),s:(x,y,z,a)=>['apron',1-.14*ga(y-.86,.012)*(Math.abs(x)<.085?1:0)-.1*ga(Math.abs(x)-.085,.006)*(y<.86&&y>.72?1:0)],w:wHem(.55,.86)}),
  ...loft([[.99,0,0,surf(f,1)[3]+.022,surf(f,1)[4]+.022,surf(f,1)[5]+.02],[1.02,0,0,surf(f,1.02)[3]+.022,surf(f,1.02)[4]+.022,surf(f,1.02)[5]+.02]],{seg:hi?24:14,sub:1,c0:'open',c1:'open',s:['apron',.8],w:wTrunk}),
  ...both(s=>loft([1.28,1.36,1.43,1.47].map(y=>{const q=surf(f,y);return[y,s*lp(.085,.062,st(1.28,1.47,y)),q[2]+q[4]*Math.sqrt(Math.max(.2,1-Math.pow(.075/q[3],2)))+.014+(f?bust(.07,y,1):0),.011,.006,.006]}),{seg:6,sub:1,s:['apron',.9],w:wTrunk})).flat()]});
const front=(f,y,d=0)=>{const q=surf(f,y);return q[2]+q[4]+d+.007+(f?bust(.03,y,1)*.9:0)};
const tie=(f,hi)=>piece('tie'+f+hi,()=>[...loft([[1.06,0,front(f,1.06,.008),.006,.004,.004],[1.1,0,front(f,1.1,.008),.03,.005,.005],[1.25,0,front(f,1.25,.008)+0,.024,.006,.005],[1.42,0,front(f,1.42,.01),.013,.006,.005]],{seg:8,sub:hi?3:1,s:(x,y)=>['tie',1+.18*Math.sign(Math.sin((y+x)*150))],w:wTrunk}),...ball(0,1.44,front(f,1.44,.012),.02,.017,.012,{s:'tie',w:B.chest,n:8,m:5})]);
const bow=(f)=>piece('bow'+f,()=>[...both(s=>geo(new T3.ConeGeometry(.034,.062,7).scale(1,1,.5).rotateZ(s*PI/2).translate(s*.034,1.425,front(f,1.425,.02)),{s:['bow',1.05],w:B.chest})).flat(),...ball(0,1.425,front(f,1.425,.024),.014,.014,.011,{s:['bow',.85],w:B.chest,n:8,m:5}),...both(s=>loft([[1.345,s*.028,front(f,1.35,.012),.012,.004,.004],[1.415,s*.008,front(f,1.415,.016),.007,.004,.004]],{seg:6,sub:1,s:['bow',.92],w:B.chest})).flat()]);
const crew=(f,hi)=>piece('crew'+f+hi,()=>geo(new T3.TorusGeometry(f?.066:.076,.0105,6,hi?22:12).scale(1,.92,1.1).rotateX(PI/2+.12).translate(0,1.482,-.007),{s:'trim',w:B.chest}));
const collar=(f,hi)=>piece('col'+f+hi,()=>loft([[1.45,0,-.006,f?.122:.146,.09,.092],[1.482,0,-.008,f?.077:.088,.073,.076],[1.52,0,-.01,f?.06:.072,.063,.066]],{seg:hi?22:12,sub:2,c0:'open',c1:'open',shell:.005,mid:PI,phi:y=>PI-lp(.5,.16,st(1.45,1.52,y)),s:['trim',1.12],w:B.chest}));
const hood=(f,hi)=>piece('hood'+f+hi,()=>[...geo(new T3.TorusGeometry(.105,.04,9,hi?24:14).scale(1,1,1.05).rotateX(PI/2-.42).translate(0,1.475,-.035),{s:(x,y,z)=>['shirt',.92+.15*st(-.1,.1,z)],w:B.chest}),...ball(0,1.42,-.135,.1,.085,.055,{s:['shirt',.9],w:B.chest}),...both(s=>loft([[1.3,s*.032,front(f,1.3,.008)+0,.0045,.0045,.0045],[1.44,s*.036,front(f,1.42,.014),.0045,.0045,.0045]],{seg:5,sub:1,s:'white',w:B.chest})).flat()]);
const buttons=(f)=>piece('btn'+f,()=>[1.38,1.3,1.22,1.14,1.06].flatMap(y=>ball(0,y,front(f,y,.004),.0062,.0062,.0035,{s:'trim',w:wTrunk,n:7,m:4})));
/* backpack straps: over the shoulder and down the front of the chest */
const straps=(f,hi)=>piece('strap'+f+hi,()=>both(s=>{const q=y=>{const r=surf(f,y),X=.115*(f?.88:1);return[y,s*X,r[2]+r[4]*Math.sqrt(Math.max(.15,1-Math.pow(X/r[3],2)))+.008+(f?bust(X,y,1):0),.017,.007,.007]};return loft([[1.12,s*.13,surf(f,1.12)[4]*.55,.014,.007,.007],q(1.18),q(1.27),q(1.35),q(1.41),[1.447,s*.105,.02,.017,.012,.03],[1.4,s*.105,-.125,.017,.01,.01]],{seg:8,sub:hi?3:1,s:['bag',.8],w:wTrunk})}).flat());
const bag=()=>piece('hbag',()=>{const x=SX(1),w=B.handR,z=.0;return[...geo(new T3.BoxGeometry(.075,.17,.24,2,2,2).translate(x+.012,.545,z),{s:(X,y)=>['bag',y>.6?1.12:.95],w}),...geo(new T3.TorusGeometry(.075,.008,6,14,PI).rotateY(PI/2).translate(x+.004,.628,z),{s:['bag',.75],w}),...geo(new T3.BoxGeometry(.082,.035,.05).translate(x+.012,.6,z),{s:'white',w})]});
/* ---- head: one sculpted surface; the painted face wraps it like the old sphere did ---- */
const HY=1.728;
function headPt(a,th){const c=Math.cos(th),s=Math.sin(th);let y=c*(c>0?.2:.196),x=s*Math.sin(a)*.17,z=s*Math.cos(a)*(Math.cos(a)>0?.17:.182);const q=st(.0,-.19,y),F=z>0?1:0;
 x*=1-.2*q*q-.05*q;z*=F?1-.05*q:1-.42*q;x+=Math.sign(x)*.007*ga(Math.abs(x)-.105,.05)*ga(y+.05,.05);
 if(F){const ax=Math.abs(x);z+=.021*ga(x,.017)*ga(y+.03,.021)+.0075*ga(x,.013)*ga(y-.0,.034)+.0045*ga(ax-.016,.01)*ga(y+.036,.012)-.0085*ga(ax-.06,.034)*ga(y-.018,.027)+.0035*ga(ax-.055,.05)*ga(y-.055,.012)+.0052*ga(x,.026)*ga(y+.0665,.0075)+.0055*ga(x,.022)*ga(y+.081,.008)-.003*ga(x,.03)*ga(y+.074,.0045)+.009*ga(x,.04)*ga(y+.145,.03)+.005*ga(ax-.075,.035)*ga(y+.04,.032)}
 return[x,y,z]}
let HG={};function headGeo(hi){if(HG[hi])return HG[hi];const nu=hi?44:20,nv=hi?36:16,pos=[],uv=[],ix=[];for(let i=0;i<=nv;i++)for(let j=0;j<=nu;j++){const u=j/nu*2-1,a=PI*(.55*u+.45*u*Math.abs(u)),v=i/nv,th=PI*(v+.0),p=headPt(a,Math.min(PI-.0001,Math.max(.0001,th)));pos.push(...p);uv.push(.25+a/(2*PI),1-Math.acos(Math.max(-1,Math.min(1,p[1]/.2014)))/PI)}
 const w=nu+1;for(let i=0;i<nv;i++)for(let j=0;j<nu;j++){const a=i*w+j,b=a+1,c=a+w,d=c+1;ix.push(a,c,b,b,c,d)}const n=normals(pos,ix,w);const G=[pack(pos,n,uv,ix,{s:'skin',w:0})];
 both(s=>{const e=(o,k)=>{const g=new T3.SphereGeometry(1,hi?12:8,hi?9:6).scale(...o).rotateY(-s*.35).rotateZ(-s*.1).translate(...k);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,.8,.5);G.push(...geo(g,{s:'skin',w:0}))};e([.013,.04,.026],[s*.172,-.012,-.012]);if(hi)e([.012,.012,.012],[s*.172,-.048,-.004])});
 const g=raw(G);g.userData.shared=1;return HG[hi]=g}
/* ---- hair: a shell grown out from the scalp to a hairline; clumps lift it and point its ends ---- */
const HS={0:{F:.092,S:.012,E:.035,B:-.105,v:.026,n:15,a:.012,p:.034,slant:.032},1:{F:.112,S:.02,E:.045,B:-.09,v:.024,n:13,a:.03,p:.045,top:.055},2:{F:.082,S:-.165,E:-.17,B:-.175,v:.036,n:16,a:.01,p:.02,puff:.018,ea:.86},3:{F:.086,S:-.24,E:-.4,B:-.48,v:.03,n:17,a:.011,p:.04,ea:.98},4:{F:.128,S:.03,E:.05,B:-.115,v:.018,n:22,a:.004,p:.004},5:{F:.125,S:.03,E:.05,B:-.1,v:.009,n:30,a:.002,p:.006}};
function hair(hs,hi,hat,pony){const key='hair'+hs+hi+hat+pony;return piece(key,()=>{let o=HS[hs]||HS[0];if(pony)o=Object.assign({},HS[4],{F:.1,p:.03,a:.008,n:17,v:.022,slant:.03});const nu=hi?72:34,nr=hi?15:8,pos=[],ix=[],shd=[];const w=nu+1,v0=hat?.007:o.v;
 for(let i=0;i<=nr;i++)for(let j=0;j<=nu;j++){const a=-PI+2*PI*j/nu,aa=Math.abs(a),jit=.35*Math.sin(a*3+1.3),cl=Math.pow(Math.abs(Math.sin(a*o.n/2+jit)),.7),ea=o.ea||1.12;   /* hairline: fringe → sideburn → over the ear → nape */
   let yb=aa<ea?lp(o.F+(hat?-.012:0),o.F-.02,st(.3,ea,aa)):o.S;if(aa>=ea-.12&&aa<ea+.14)yb=lp(o.F-.02,o.S,st(ea-.12,ea+.14,aa));if(aa>1.45)yb=lp(o.S,o.E,st(1.45,1.62,aa));if(aa>1.9)yb=lp(o.E,o.B,st(1.9,2.35,aa));
   yb+=(o.slant||0)*Math.sin(a*1.1+.4)*(aa<ea?1:0)-o.p*(cl-.5);
   const end=i>=nr-1,t=Math.min(1,i/(nr-2)),thE=Math.acos(Math.max(-.45,Math.min(1,yb/.2))),drop=Math.max(0,-.09-yb),tot=thE*.19+drop;let L=t*tot;let x,y,z,out=lp(v0*.75,v0,st(0,.4,t))+(hat?0:o.a*cl*st(.1,.8,t)+(o.puff||0)*st(.5,1,t))+(o.top&&!hat?o.top*Math.pow(cl,2)*ga(t-.45,.3)*(aa<1.9?1:.5):0);if(end)out=i==nr?-.012:out*.35;
   const th=Math.min(L/.19,thE),q=headPt(a,Math.max(.0001,th)),c=Math.cos(a),sn=Math.sin(a);const nx=sn*Math.sin(th),nz=c*Math.sin(th),nyy=Math.cos(th);x=q[0]+nx*out;y=q[1]+nyy*out;z=q[2]+nz*out;
   if(L>thE*.19&&drop>0){const e=L-thE*.19,k=e/Math.max(.001,drop);const rx=lp(1,.92,st(0,.12,e))*(1+.1*st(.2,.45,e));x=q[0]*rx+sn*out*1.05;z=q[2]*lp(1,.9,st(0,.2,e))+c*out-.012*st(0,.2,e)*(aa>1.6?1:0);y=q[1]-e+nyy*out;if(end&&i==nr){x*=.88;z*=.88}}
   pos.push(x,y+HY,z);shd.push((.78+.3*cl)*(1+.32*ga(y-.105,.022)*(hat?0:1))*(end?.6:1)*(1-.22*st(.0,-.35,y)))}
 for(let i=0;i<nr;i++)for(let j=0;j<nu;j++){const a=i*w+j,b=a+1,c=a+w,d=c+1;ix.push(a,c,b,b,c,d)}
 const n=normals(pos,ix,w);let q=0;for(let i=0;i<pos.length;i+=3)q+=n[i]*pos[i]+n[i+2]*pos[i+2];if(q<0)flip(ix,n);
 const wH=(x,y)=>{y-=HY;const a=st(-.14,-.26,y),b=st(-.28,-.42,y);return[[B.head,1-a],[B.hair1,a*(1-b)],[B.hair2,a*b]]};
 const P=[pack(pos,n,new Array(pos.length/3*2).fill(0),ix,{s:'hair',w:wH})];P[0].sh.forEach((v,i)=>P[0].sh[i]=v*shd[i]);
 if(hs==4&&!pony&&!hat)P.push(...geo(new T3.TorusKnotGeometry(.034,.027,hi?48:24,hi?9:6,1,2).scale(1,.9,1).translate(0,HY+.185,-.135),{s:['hair',1.02],w:B.head}),...geo(new T3.TorusGeometry(.036,.009,6,14).rotateX(PI/2-.7).translate(0,HY+.155,-.11),{s:'bow',w:B.head}));
 if(pony)P.push(...loft([[HY-.36,0,-.255,.012,.012,.012],[HY-.26,0,-.27,.036,.034,.034],[HY-.12,0,-.262,.05,.046,.046],[HY+.0,0,-.235,.044,.042,.042],[HY+.07,0,-.19,.024,.026,.026]],{seg:hi?14:8,sub:hi?4:2,mod:(a,y)=>1+.1*Math.sin(a*5),s:(x,y,z,a)=>['hair',.95+.2*Math.sin(a*5)],w:(x,y)=>{y-=HY;const a=st(.06,-.06,y),b=st(-.1,-.28,y);return[[B.head,1-a],[B.hair1,a*(1-b)],[B.hair2,a*b]]}}),...geo(new T3.TorusGeometry(.026,.009,6,12).rotateX(.55).translate(0,HY+.07,-.19),{s:'bow',w:B.head}));
 return P})}
const twin=hi=>piece('twin'+hi,()=>both(s=>[...loft([[HY-.34,s*.27,-.09,.01,.01,.01],[HY-.24,s*.275,-.085,.034,.034,.034],[HY-.1,s*.262,-.07,.047,.047,.047],[HY+.02,s*.225,-.055,.034,.034,.034],[HY+.06,s*.19,-.05,.018,.02,.02]],{seg:hi?12:8,sub:hi?4:2,mod:a=>1+.1*Math.sin(a*5),s:(x,y,z,a)=>['hair',.95+.2*Math.sin(a*5)],w:(x,y)=>{const b=st(.04,-.2,y-HY);return[[B.head,1-b],[B.hair1,b]]}}),...ball(s*.196,HY+.055,-.05,.022,.022,.022,{s:'bow',w:B.head,n:8,m:6})]).flat());
const beard=hi=>piece('beard'+hi,()=>{const pos=[],ix=[],nu=hi?22:12,nv=5;for(let i=0;i<=nv;i++)for(let j=0;j<=nu;j++){const a=(j/nu*2-1)*1.28,t=i/nv,y0=lp(-.1+.055*st(.35,1.2,Math.abs(a)),-.19,t),th=Math.acos(y0/.196),p=headPt(a,Math.min(PI-.02,th)),k=.004+.012*Math.sin(t*PI*.8+.25)*(1-.6*st(.9,1.28,Math.abs(a)));pos.push(p[0]*(1+k*4),p[1]+HY-k*.6,p[2]+k)}for(let i=0;i<nv;i++)for(let j=0;j<nu;j++){const a=i*(nu+1)+j,b=a+1,c=a+nu+1,d=c+1;ix.push(a,c,b,b,c,d)}const n=normals(pos,ix,0);return[pack(pos,n,new Array(pos.length/3*2).fill(0),ix,{s:['hair',.9],w:B.head})]});
const stache=()=>piece('stache',()=>both(s=>ball(s*.02,HY-.055,.176,.024,.008,.009,{s:['hair',.95],w:B.head,rz:-s*.25,n:9,m:6})).flat());
/* ---- put pieces together ---- */
const cnt=L=>L.reduce((a,p)=>[a[0]+p.sl.length,a[1]+p.ix.length],[0,0]);
function raw(L){const [n,m]=cnt(L),P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2),I=n>65535?new Uint32Array(m):new Uint16Array(m);let v=0,t=0;for(const p of L){P.set(p.p,v*3);N.set(p.n,v*3);U.set(p.uv,v*2);for(let i=0;i<p.ix.length;i++)I[t+i]=p.ix[i]+v;v+=p.sl.length;t+=p.ix.length}
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(P,3));g.setAttribute('normal',new T3.BufferAttribute(N,3));g.setAttribute('uv',new T3.BufferAttribute(U,2));g.setIndex(new T3.BufferAttribute(I,1));return g}
const SPH=()=>new T3.Sphere(new T3.Vector3(0,1,0),1.45);
function skinGeo(L,C){const g=raw(L),n=g.attributes.position.count,K=new Float32Array(n*3),I=new Uint16Array(n*4),W=new Float32Array(n*4);let v=0;for(const p of L){I.set(p.si,v*4);W.set(p.sw,v*4);for(let i=0;i<p.sl.length;i++){const c=C[p.sl[i]],k=p.sh[i],q=(v+i)*3;K[q]=c[0]*k;K[q+1]=c[1]*k;K[q+2]=c[2]*k}v+=p.sl.length}
 g.setAttribute('color',new T3.BufferAttribute(K,3));g.setAttribute('skinIndex',new T3.BufferAttribute(I,4));g.setAttribute('skinWeight',new T3.BufferAttribute(W,4));g.boundingSphere=SPH();return g}
/* cloth and skin: a soft lit edge gives the round shapes depth; night glow is tinted by the piece's own colour */
const softEdge=(m,rim,vc)=>{m.onBeforeCompile=s=>{let f=s.fragmentShader;if(vc)f=f.replace('vec3 totalEmissiveRadiance = emissive;','vec3 totalEmissiveRadiance = emissive * vColor;');s.fragmentShader=f.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 totalEmissiveRadiance+=diffuseColor.rgb*${rim.toFixed(2)}*pow(1.-abs(dot(normalize(vViewPosition),normal)),2.6);`)};m.customProgramCacheKey=()=>'folk'+rim+(vc?1:0);return m};
const INV=BN.map(b=>0);const inv={};
function bones(f){const sx=SX(f),X=b=>Math.abs(b[2])==1?b[2]*sx:b[2],b=BN.map(q=>{const o=new T3.Bone();o.name=q[0];return o});BN.forEach((q,i)=>{const p=BN[q[1]];if(p)b[q[1]].add(b[i]);b[i].position.set(X(q)-(p?X(p):0),q[3]-(p?p[3]:0),q[4]-(p?p[4]:0))});
 const iv=inv[f?1:0]||(inv[f?1:0]=BN.map(q=>new T3.Matrix4().makeTranslation(-X(q),-q[3],-q[4])));return[b,iv]}
/* clicks test one upright box instead of every skinned triangle */
const box=new T3.Box3(new T3.Vector3(-.32,0,-.25),new T3.Vector3(.32,2,.25)),im=new T3.Matrix4(),ry=new T3.Ray(),pt=new T3.Vector3();
function boxCast(rc,out){im.copy(this.matrixWorld).invert();ry.copy(rc.ray).applyMatrix4(im);if(!ry.intersectBox(box,pt))return;const p=pt.clone().applyMatrix4(this.matrixWorld),d=rc.ray.origin.distanceTo(p);if(d<rc.near||d>rc.far)return;out.push({distance:d,point:p,object:this})}
const col=h=>{const c=new T3.Color(h);return[c.r,c.g,c.b]},dk=(c,k)=>c.map(v=>v*k),lt=(c,k)=>c.map(v=>v+(1-v)*k);
/* maps: {shirt: texture, face: texture} */
function build(k,maps,HQ){const f=!!k.female,g=new T3.Group(),long=k.style==2||k.style==3||!!k.long||!!k.coat,hat=k.hat&&!/nurse/.test(k.hat)||k.acc<.22,skin=col(k.skin),shirt=col(k.shirt),pants=col(k.pants),hr=col(k.hair);
 const bare=!!k.skirt,ft=k.feet=='flat'?'flat':k.feet||(k.shoe==0x111111||k.shoe==0x15151a?'flat':'sneak'),tuck=!!k.skirt||k.style==6||!!k.apron,pony=k.hs==3&&k.acc2<.5&&!hat&&!k.tails&&f,cl=k.coat?col(k.coat):shirt;
 const C=[skin,shirt,dk(shirt,.78),pants,dk(pants,.45),col(k.shoe),[.93,.93,.92],hr,cl,dk(cl,.74),col(k.apron||0xffffff),[.96,.95,.92],col(k.tie||0x222222),col(k.bow||(f?0xe05a7a:0x333333)),[.95,.95,.95],k.tights?col(k.tights):skin,col(k.handbag||k.bag||0x222222),[.09,.09,.1]];
 const parts=hi=>{const A=[],S=[...torso(f,hi,tuck)],a=p=>A.push(...p);
  if(k.jersey)a(sleeve(f,hi,false,'skin',-.011));else if(!k.coat)S.push(...sleeve(f,hi,long,'shirt',0));else a(sleeve(f,hi,true,'coat',.007));
  a(arms(f,hi,long));a(neck(f,hi));a(pelvis(f,hi,'pants',tuck&&!k.skirt));
  if(k.jersey){a(legs(f,hi,1,'skin'));a(shorts(f,hi));a(socks(hi))}else if(bare)a(legs(f,hi,1,k.tights?'legs':'skin'));else a(legs(f,hi,0,'pants'));
  if(k.skirt)a(skirt(k.skirt=='pencil'?'pencil':'flare',hi));if(bare&&!k.tights&&!k.feet)a(socks(hi));a(feet(ft,hi));
  if(k.coat)a(coat(f,hi,k.jacket?'jacket':'coat'));if(k.apron)a(apron(f,hi));if(k.tie)a(tie(f,hi));if(k.bow)a(bow(f));
  if(k.style==3)a(hood(f,hi));else if(k.style==6||k.style==4||k.style==2)a(collar(f,hi));else a(crew(f,hi));if(k.style==6&&!k.tie&&hi)a(buttons(f));if(k.handbag)a(bag());if(k.acc2>.7)a(straps(f,hi));
  a(hair(k.hs,hi,!!hat,pony));if(k.tails)a(twin(hi));if(k.beard)a(beard(hi));if(k.stache)a(stache());return[A,S]};
 const lo=parts(0),hi=HQ?parts(1):null,[b,iv]=bones(f),sk=new T3.Skeleton(b,iv);g.add(b[0]);
 const CS=C.map(v=>[1,1,1]);CS[SI.trim]=[.78,.78,.78];   /* the shirt's colour already comes from its picture */
 const mk=(L,H,m,C)=>{const gl=skinGeo(L,C),gh=H?skinGeo(H,C):null,o=new T3.SkinnedMesh(gl,m);o.castShadow=true;o.bind(sk,new T3.Matrix4());o.userData.live=1;o.raycast=boxCast;g.add(o);return[o,gl,gh]};
 const M=softEdge(new T3.MeshStandardMaterial({vertexColors:true,roughness:.82,metalness:0,defines:{STANDARD:'',NOSNOW:'',NODETAIL:''},skinning:true}),.3,1),MS=softEdge(new T3.MeshStandardMaterial({map:maps.shirt,vertexColors:true,roughness:.86,defines:{STANDARD:'',NOSNOW:''},skinning:true}),.3,1),MF=softEdge(new T3.MeshStandardMaterial({map:maps.face,roughness:.62,defines:{STANDARD:'',NOSNOW:''}}),.26,0);
 const l1=mk(lo[0],hi&&hi[0],M,C),l2=mk(lo[1],hi&&hi[1],MS,CS),head=b[B.head],face=new T3.Mesh(headGeo(0),MF);face.castShadow=true;face.userData.live=1;face.raycast=()=>{};head.add(face);head.scale.setScalar(1.12);
 const back=new T3.Group();back.position.y=.86-1.17;b[B.chest].add(back);   /* backpack, wings…: measured from the old waist height */
 const arm=n=>{const a=b[B[n]];a.rotation.order='XZY';   /* y = twist of the upper arm */a.userData.fore=b[B[n]+1];return a};
 return{g,skinned:1,bones:b,hips:b[0],body:b[1],chest:b[2],neck:b[3],head,torso:b[2],legs:[b[B.legL],b[B.legR]],knees:[b[B.shinL],b[B.shinR]],feet:[b[B.footL],b[B.footR]],toes:[b[B.toeL],b[B.toeR]],arms:[arm('armL'),arm('armR')],hands:[b[B.handL],b[B.handR]],fingers:[[b[B.f1L],b[B.f2L],b[B.thL]],[b[B.f1R],b[B.f2R],b[B.thR]]],hair:[b[B.hair1],b[B.hair2]],back,fm:MF,
  lod:HQ?[l1,l2,[face,headGeo(0),headGeo(1)]]:null,
  /* both detail levels and the bone texture live on the graphics card until freed */
  free(){[l1,l2].forEach(a=>a.slice(1).forEach(q=>q&&q.dispose()));sk.dispose()}}}
/* ================= movement =================
   The feet are placed first (planted while they carry weight, so they never slide), then hip and knee are solved to reach them.
   st: {w walking 0–1, run, crouch, air, v speed, carry, cheer, wave, type, talk} · returns the chest's yaw for the head to undo */
const L1=.39,L2=.385,AN=.085,TAU=PI*2,fr=v=>v-Math.floor(v);
/* one foot over a step cycle u 0–1 → [forward, up, pitch (toes down +), toe bend] */
function step(u,duty,A,lift,run,o){let z,y=0,p,t=0;if(u<duty){const q=u/duty;z=A*(1-2*q);p=run?-.1*(1-st(0,.2,q))+.75*st(.55,1,q):-.34*(1-st(0,.17,q))+.62*st(.62,1,q);t=st(.62,1,q)*.55}
 else{const q=(u-duty)/(1-duty),e=q*q*(3-2*q);z=-A+2*A*e;y=lift*Math.sin(PI*Math.pow(q,run?.62:.72));p=lp(run?.95:.72,-.34,st(0,run?.95:.82,q));t=.4*(1-st(0,.3,q))}
 if(p>0){y+=.095*Math.sin(p)-AN*(1-Math.cos(p));z+=.095*(1-Math.cos(p))*.5}else{y+=.075*Math.sin(-p)*.6}o[0]=z-.018;o[1]=y;o[2]=p;o[3]=t;return o}
const fa=[0,0,0,0],ARM={rest:[[.03,.1,.12,-.2],[.03,.1,.12,-.2]],hips:[[.42,.66,1.2,-1.72],[.42,.66,1.2,-1.72]],cross:[[-.62,.06,1.02,-1.72],[-.5,.1,1.02,-1.82]],phone:[[.03,.1,.12,-.25],[-.42,.02,.5,-1.95]],chin:[[-.42,.08,1.15,-1.6],[-.72,.05,.62,-2.32]],watch:[[-.72,.06,1.05,-1.55],[.02,.1,.1,-.25]],back:[[.62,.2,1.5,-1.0],[.66,.2,1.5,-1.05]],cane:[[.03,.1,.12,-.2],[-.3,.12,.1,-.5]],hair:[[.03,.1,.12,-.2],[-1.75,.75,.3,-2.25]],pocket:[[.22,.24,.55,-.75],[.22,.24,.55,-.75]]};
const IDLE=['rest','hips','cross','phone','chin','watch','back','hair','pocket'];
function move(p,f,dt,T){const k=1-Math.exp(-dt*9),w=T.w,rn=T.run,cr=T.crouch,ai=T.air,look=f.k||{},old=look.role=='elder',kid=look.role=='kid';if(!p.sty)p.sty={st:.94+Math.random()*.14,arm:.8+Math.random()*.45,sw:(look.female?1.35:.75)*(.85+Math.random()*.3),b:kid?1.6:old?.6:1,off:Math.random()};const Y=p.sty,h=f.g.scale.y||1,v=Math.max(.25,T.v)/h;
 const g=f.g,yaw=g.rotation.y;let tr=0;if(p.ly!=null){let d=yaw-p.ly;d=Math.atan2(Math.sin(d),Math.cos(d));tr=Math.max(-3,Math.min(3,d/Math.max(dt,.001)))}p.ly=yaw;p.tr=lp(p.tr||0,tr,Math.min(1,dt*5));
 const skirt=f.skirt=='pencil'?.72:f.skirt?.86:1,duty=lp(.6,.36,rn),stride=lp(.98*Math.pow(v/1.35,.45),2.05*Math.pow(v/3.2,.5),rn)*Y.st*skirt*(old?.82:1);p.cyc=fr((p.cyc==null?Y.off:p.cyc)+dt*v/stride*(w>.03?T.back?-1:1:0)+1);
 const c=p.cyc*TAU,A=stride*duty/2,lift=lp(.055,.2,rn)*Y.b,s1=Math.cos(c),s2=Math.cos(2*c),br=Math.sin(p.t*1.7+(p.seed||0));
 /* standing: weight rests on one leg, then the other */
 p.ws=(p.ws==null?Math.random()*5:p.ws)-dt;if(p.ws<0){p.ws=3+Math.random()*6;p.wt=p.wt>0?-1:1}p.wx=lp(p.wx||0,(p.wt||1)*(1-w),Math.min(1,dt*1.8));const wx=p.wx*(old?.6:1);
 const sit=T.cheer?Math.abs(Math.sin(p.t*7))*.075:0,Hy=lp(.856-.004*Math.abs(wx),lp(.843+.013*Y.b*Math.cos(2*c-3.77),.80-.04*Math.cos(2*c-2.26),rn),w)-.3*cr*(1-ai)+sit;
 const hx=wx*.03+Math.sin(c-.5)*.018*Y.sw*w,roll=wx*.055+Math.sin(c-.35)*.05*Y.sw*w,hyw=s1*lp(.11,.16,rn)*w*Math.min(1.3,Y.sw);
 const H=f.hips;H.position.set(hx,.88+Hy-.86,0);H.rotation.set(0,hyw,roll);
 for(let i=0;i<2;i++){const s=i?1:-1;step(fr(p.cyc+(i?.5:0)),duty,A,lift,rn>.5,fa);let z=fa[0]*w+(1-w)*(s*wx>0?-.012:.045)*(1-cr),y=fa[1]*w+(sit>0?sit*.92:0),pt=fa[2]*w,te=fa[3]*w;if(cr>.01){z=lp(z,z+(i?-.16:.12),cr);if(i){pt=lp(pt,.5,cr);te=lp(te,.45,cr);y=lp(y,.05,cr)}}
  if(ai>.01){z=lp(z,i?-.2:.2,ai);y=lp(y,i?.14:.3,ai);pt=lp(pt,.5,ai);te=lp(te,0,ai)}
  const jy=Hy+s*.098*Math.sin(roll),dy=Math.max(.2,jy-AN-y),D=Math.min(L1+L2-.0015,Math.hypot(z,dy)),be=Math.acos(Math.max(-1,Math.min(1,(L1*L1+D*D-L2*L2)/(2*L1*D)))),kn=PI-Math.acos(Math.max(-1,Math.min(1,(L1*L1+L2*L2-D*D)/(2*L1*L2)))),a=-Math.atan2(z,dy)-be,wide=(1-w)*(.028+(s*wx<0?.022:0))-.03*w;
  const l=f.legs[i];l.rotation.set(a,-hyw+s*(.1*(1-w)+.03),Math.atan2(s*wide-hx,dy)-roll);f.knees[i].rotation.x=kn;f.feet[i].rotation.set(pt-a-kn,0,-l.rotation.z*.8-roll*.5);f.toes[i].rotation.x=-te}
 /* trunk: lean into speed and turns, shoulders counter the hips */
 const lean=(.035+.02*Y.b)*w+.17*rn+.42*cr+.1*ai+(old?.2:0),tw=-hyw*1.15,bank=-p.tr*.035*w;
 f.body.rotation.set(lp(f.body.rotation.x,lean*.6+(1-w)*.012*br*.4,k),tw*.5+(p.twist||0)*.4,-roll*.65-hx*.4+bank*.5);
 const cy=tw*.75-Math.cos(c+.25)*.05*w+(p.twist||0)*.6;f.chest.rotation.set(lp(f.chest.rotation.x,lean*.4-.014*br-(T.act=='cross'?-.03:0),k),cy,-roll*.45+bank*.5);
 /* arms */
 let act=f.cane?'cane':T.act||'rest',P=ARM[act]||ARM.rest;const fwd=[s1,-s1],lag=[Math.cos(c-.55),-Math.cos(c-.55)];
 for(let i=0;i<2;i++){const s=i?1:-1,a=f.arms[i],q=P[i],am=lp(.4,.72,rn)*Y.arm;let x=lp(q[0],f.cane&&i?-.32+fwd[i]*.16:fwd[i]*am+.04-.12*rn,w),z=lp(q[1],.085+.05*rn,w),t=lp(q[2],.18+.25*rn,w),e=lp(q[3],-.26-.2*Math.max(0,-lag[i])*1.4-1.25*rn+.12*lag[i],w),hd=0;
  if(cr>.01){x=lp(x,-.55,cr);e=lp(e,-.9,cr)}if(ai>.01){x=lp(x,-1.5,ai);z=lp(z,.6,ai);e=lp(e,-.5,ai)}
  if(T.carry){x=-.72+.03*Math.sin(2*c)*w;z=.02;t=.25;e=-.82}
  if(T.cheer){x=-2.75+Math.sin(p.t*14+i)*.2;z=.28;t=0;e=-.35-.25*Math.sin(p.t*14+i)}
  if(T.type){x=-.62;z=.06;t=.35;e=-.98+Math.sin(p.t*18+i*2)*.045;hd=Math.sin(p.t*22+i*1.7)*.12}
  if(T.talk&&!T.carry&&!T.wave){const u=p.t*2.1+i*1.9+(p.seed||0),q2=.5+.5*Math.sin(u);x=lp(x,-.42-.18*q2,.85);z=lp(z,.12+.14*q2,.85);t=lp(t,.35-.5*q2,.85);e=lp(e,-1.25+.35*Math.sin(u*1.3),.85);hd=.25*Math.sin(u*1.7)}
  if(T.wave&&i){const u=Math.max(0,Math.sin(p.t*.9+(p.seed||0))),q2=u*u*(3-2*u);x=lp(x,-2.55,q2);z=lp(z,.42,q2);t=lp(t,0,q2);e=lp(e,-.55,q2);a.userData.fore.rotation.z=lp(0,Math.sin(p.t*9)*.42,q2)}else a.userData.fore.rotation.z=0;
  const kk=w>.5&&!T.carry?Math.min(1,k*2.2):k*.75;a.rotation.x=lp(a.rotation.x,x,kk);a.rotation.z=lp(a.rotation.z,s*(z+(look.coat?.05:0)+(f.skirt=='flare'?.04:0)),kk);a.rotation.y=lp(a.rotation.y,-s*t,kk);a.userData.fore.rotation.x=lp(a.userData.fore.rotation.x,e,kk);{const h=f.hands[i].rotation;h.x=lp(h.x,hd-.08+(act=='hips'?.5:0),kk);h.y=lp(h.y,0,kk);h.z=lp(h.z,0,kk)}a.position.y=.24+.0035*br*(1-w)}
 if(f.cane){f.cane.visible=!T.carry;f.cane.rotation.set(-(f.arms[1].rotation.x+f.arms[1].userData.fore.rotation.x+f.hands[1].rotation.x+f.chest.rotation.x+f.body.rotation.x),0,-f.arms[1].rotation.z)}
 /* fingers: loosely curled, closed round whatever is held. p.grip = [left, right] overrides (acts.js) */
 for(let i=0;i<2;i++)grip(f,i,p.grip?p.grip[i]:T.carry?.3:f.cane&&i?1:act=='phone'&&i?.8:T.type?.42:T.wave&&i?.02:rn>.5?.75:act=='cross'||act=='chin'?.5:.2,Math.min(1,dt*9));
 /* a phone in the hand while the idle calls for it */
 const ph=act=='phone'&&w<.4&&!T.carry&&!T.wave&&!T.talk;if(ph&&!f.phone){f.phone=new T3.Mesh(PHG(),PHM());f.phone.position.set(-.024,-.085,.012);f.phone.userData.live=1;f.hands[1].add(f.phone)}if(f.phone)f.phone.visible=!!ph;
 /* hair trails the walk and swings in turns */
 if(f.hair){const hv=w*Math.min(3,v);p.hx=lp(p.hx||0,.055*hv+.05*Math.sin(2*c)*w+.012*br,Math.min(1,dt*6));p.hz=lp(p.hz||0,Math.sin(c)*.07*w-p.tr*.1+.012*Math.sin(p.t*.8),Math.min(1,dt*5));f.hair[0].rotation.set(p.hx,0,p.hz);f.hair[1].rotation.set(p.hx*1.1+.03*Math.sin(2*c-.8)*w,0,p.hz*1.2)}
 return hyw+f.body.rotation.y+cy}
let phg,phm;const PHG=()=>phg||(phg=(()=>{const g=new T3.BoxGeometry(.008,.13,.066);g.userData.shared=1;return g})()),PHM=()=>phm||(phm=new T3.MeshStandardMaterial({color:0x14161d,roughness:.3,emissive:0x3a5f9a,emissiveIntensity:.5}));
/* ================= still models sharing the same look ================= */
let vcm;const VCM=()=>vcm||(vcm=softEdge(new T3.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:.05}),.22,1));
/* list of [geometry, colour, shade?] → one mesh */
function solid(list,mat){const P=[],N=[],C=[];list.forEach(([g,c,k=1])=>{const q=g.index?g.toNonIndexed():g,p=q.attributes.position.array,n=q.attributes.normal.array,c2=col(c);for(let i=0;i<p.length;i+=3){const s=k*(.8+.22*(n[i+1]*.5+.5));P.push(p[i],p[i+1],p[i+2]);N.push(n[i],n[i+1],n[i+2]);C.push(c2[0]*s,c2[1]*s,c2[2]*s)}});const g=new T3.BufferGeometry();[['position',P],['normal',N],['color',C]].forEach(([n,a])=>g.setAttribute(n,new T3.Float32BufferAttribute(a,3)));const m=new T3.Mesh(g,mat||VCM());m.castShadow=m.receiveShadow=true;m.userData.live=1;return m}
const cyl=(a,b,h,n=10)=>new T3.CylinderGeometry(a,b,h,n),ext=(pts,d,bv=.03)=>{const q=new T3.Shape();pts.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.closePath();const g=new T3.ExtrudeGeometry(q,{depth:d-bv*2,bevelEnabled:true,bevelThickness:bv,bevelSize:bv*.8,bevelSegments:2,curveSegments:4});return g.translate(0,0,-(d-bv*2)/2)};
/* a scooter: front at -x, 1.3 long; wheels turn on their own */
let WG;function scooter(c){const g=new T3.Group(),D=0x22262e,S=0xaab2bd;if(!WG)WG=()=>solid([[new T3.TorusGeometry(.215,.062,9,22),0x17191d],[cyl(.15,.15,.05,18).rotateX(PI/2),0xb9c0ca],[cyl(.05,.05,.13,10).rotateX(PI/2),0x5b636f],...[0,1,2,3,4].map(i=>[new T3.BoxGeometry(.035,.3,.075).rotateZ(i*PI/5),0x8b93a0])]);
 g.wheels=[-.48,.48].map(x=>{const w=WG();w.position.set(x,.275,0);g.add(w);return w});
 const body=solid([[ext([[-.34,.24],[.18,.24],[.34,.34],[.2,.36],[-.3,.32]],.3),D],[ext([[.12,.3],[.3,.36],[.6,.56],[.74,.6],[.7,.72],[.2,.69],[.06,.5]],.27,.05),c],[ext([[-.36,.3],[-.26,.3],[-.32,.7],[-.4,.97],[-.47,.95],[-.42,.66]],.38,.03),c],[ext([[-.3,.36],[-.27,.36],[-.325,.7],[-.36,.86],[-.38,.86]],.3,.015),D],
  [ext([[.02,.7],[.62,.73],[.7,.8],[.4,.83],[.28,.8],[.06,.8]],.28,.035),0x2a2320],[new T3.TorusGeometry(.3,.05,7,14,PI*.95).scale(1,1,1.5).translate(-.48,.29,0),c],[new T3.TorusGeometry(.31,.04,7,12,PI*.6).scale(1,1,1.6).rotateZ(-.1).translate(.48,.28,0),D],
  ...[-1,1].map(s=>[cyl(.022,.022,.5,8).rotateZ(.2).translate(-.45,.5,s*.075),S]),[cyl(.05,.045,.2,10).rotateZ(.25).translate(-.42,1.0,0),D],[cyl(.016,.016,.6,8).rotateX(PI/2).translate(-.38,1.06,0),S],...[-1,1].map(s=>[cyl(.026,.026,.13,8).rotateX(PI/2).translate(-.38,1.06,s*.27),0x15171b]),
  [new T3.SphereGeometry(.085,12,9).scale(.8,1,1).translate(-.47,1.0,0),c],[new T3.SphereGeometry(.07,12,8).scale(.55,1,1).translate(-.515,1.0,0),0xfff6d8,1.2],...[-1,1].flatMap(s=>[[cyl(.008,.008,.17,6).rotateZ(-.2).translate(-.37,1.15,s*.2),S],[new T3.SphereGeometry(.05,10,7).scale(.35,.75,1.1).translate(-.355,1.25,s*.22),D]]),
  [new T3.BoxGeometry(.05,.07,.18).translate(.76,.66,0),0xe11d2e,1.15],[new T3.BoxGeometry(.012,.1,.17).rotateZ(-.25).translate(.77,.5,0),0xf2f2f2],[cyl(.045,.055,.36,10).rotateZ(PI/2+.12).translate(.42,.3,.17),S],[new T3.BoxGeometry(.2,.02,.2).translate(.74,.79,0),S,.9]]);g.add(body);return g}
/* clothes on a hanger: the people's own tops, pressed flat. returns geometry pieces for solid() */
function garment(c,f,x,y,z,ry=0){const L=[...torso(f,0,false),...sleeve(f,0,false,'shirt',0)],g=raw(L);g.translate(0,-1.49,0).scale(.86,.86,.26).rotateY(ry).translate(x,y,z);return[[g,c],[new T3.TorusGeometry(.02,.005,5,9,PI*1.4).rotateY(ry).translate(x,y+.045,z),0x9aa3ae],[cyl(.006,.006,.26,5).rotateZ(PI/2).rotateY(ry).translate(x,y-.02,z),0xb98a5a]]}
/* shop-window dummy wearing an outfit */
function dummy(top,bottom,sk){const f=true,P=[[raw(torso(f,0,true)),top],[raw(sleeve(f,0,false,'shirt',0)),top],[raw(arms(f,0,false)),0xe9e2da],[raw(neck(f,0)),0xe9e2da],[raw(legs(f,0,sk?1:0,'pants')),sk?0xe9e2da:bottom],[raw(pelvis(f,0,'pants',false)),bottom],[headGeo(0).clone().translate(0,HY,0),0xe9e2da],[cyl(.24,.26,.04,20).translate(0,.02,0),0xc9cfd8],[cyl(.012,.012,.9,6).translate(0,.45,-.06),0x9aa3ae]];if(sk)P.push([raw(skirt('flare',0)),bottom]);return solid(P)}
const grip=(f,i,k,a=1)=>{const q=f.fingers&&f.fingers[i];if(!q)return;const s=i?-1:1,o=q[0].rotation;o.z=lp(o.z,s*k*1.35,a);q[1].rotation.z=lp(q[1].rotation.z,s*k*1.6,a);const t=q[2].rotation;t.x=lp(t.x,k*.55,a);t.z=lp(t.z,s*k*.8,a)};
return{build,move,grip,IDLE,ARM,solid,scooter,garment,dummy}})();
