/* nav.js — แผนที่ทางเดินของหน้าร้านและถนน สร้างจากรูปทรงจริงของทุกชิ้นในฉาก (ไม่ต้องใส่ตัวชนทีละชิ้น)
   Walk map built from the real geometry between shin and chest height. The player tests it, NPCs path-find on it (A*). */
/* C cell size · X0,Z0 corner · W×H cells · LOW..TOP height band · R body half width in cells */
const makeNav=({C,X0,Z0,W,H,LOW,TOP,R})=>{const N=W*H;
const raw=new Uint8Array(N),fat=new Uint8Array(N),top=new Uint8Array(N),tall=new Uint8Array(N),UP=66;   /* fat = raw grown by a body's half width · top = how high the thing in a cell reaches, cm · tall = fat again, only for what is too high to jump onto (over UP cm) */
let hi=255;
let ready=false;
const ix=x=>Math.floor((x-X0)/C),iz=z=>Math.floor((z-Z0)/C),cx=i=>X0+(i+.5)*C,cz=j=>Z0+(j+.5)*C;
const mark=(x,z)=>{const i=ix(x),j=iz(z);if(i>=0&&j>=0&&i<W&&j<H){const k=j*W+i;raw[k]=1;if(top[k]<hi)top[k]=hi}};
const clip=(P,y,s)=>{const o=[];P.forEach((a,k)=>{const b=P[(k+1)%P.length],da=(a[1]-y)*s,db=(b[1]-y)*s;if(da>=0)o.push(a);if(da*db<0){const t=da/(da-db);o.push([a[0]+(b[0]-a[0])*t,y,a[2]+(b[2]-a[2])*t])}});return o};
function poly(P){let z0=1e9,z1=-1e9;P.forEach((a,k)=>{const b=P[(k+1)%P.length],n=Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/(C*.5));for(let t=0;t<=n;t++)mark(a[0]+(b[0]-a[0])*t/(n||1),a[2]+(b[2]-a[2])*t/(n||1));z0=Math.min(z0,a[2]);z1=Math.max(z1,a[2])});
 for(let j=Math.max(0,iz(z0));j<=Math.min(H-1,iz(z1));j++){const z=cz(j),xs=[];P.forEach((a,k)=>{const b=P[(k+1)%P.length];if((a[2]>z)!==(b[2]>z))xs.push(a[0]+(b[0]-a[0])*(z-a[2])/(b[2]-a[2]))});if(xs.length>1){const a=Math.min(...xs),b=Math.max(...xs);for(let i=Math.max(0,ix(a));i<=Math.min(W-1,ix(b));i++){const k=j*W+i;raw[k]=1;if(top[k]<hi)top[k]=hi}}}}
/* skip: objects that move; gaps: doorways {x,z,hx,hz} that stay open even though a wall picture covers them */
function build(scene,skip,gaps){raw.fill(0);top.fill(0);scene.updateMatrixWorld(true);const v=new THREE.Vector3(),M=new THREE.Matrix4(),box=new THREE.Box3();
 const scan=(g,from,n)=>{let lo,h_;const p=g.attributes.position,I=g.index,m=M.elements,y=i=>m[1]*p.getX(i)+m[5]*p.getY(i)+m[9]*p.getZ(i)+m[13];for(let t=from;t+2<from+n;t+=3){const a=I?I.getX(t):t,b=I?I.getX(t+1):t+1,c=I?I.getX(t+2):t+2,ya=y(a),yb=y(b),yc=y(c),_=0;lo=Math.min(ya,yb,yc);h_=Math.max(ya,yb,yc);if(h_<LOW||lo>TOP)continue;hi=h_>TOP?255:Math.min(255,Math.round(h_*100));
  let P=[a,b,c].map(i=>{v.fromBufferAttribute(p,i).applyMatrix4(M);return[v.x,v.y,v.z]});if(lo<LOW)P=clip(P,LOW,1);if(h_>TOP)P=clip(P,TOP,-1);if(P.length>1)poly(P)}};
 (function walk(o){if(skip.has(o)||o.userData.joined)return;const g=o.geometry,m=[].concat(o.material||[])[0];
  if(o.isMesh&&!o.isSkinnedMesh&&g.attributes.position&&m&&m.blending!==THREE.AdditiveBlending){if(!g.boundingBox)g.computeBoundingBox();
   for(let n=0,k=o.isInstancedMesh?o.count:1;n<k;n++){if(o.isInstancedMesh){o.getMatrixAt(n,M);M.premultiply(o.matrixWorld)}else M.copy(o.matrixWorld);
    box.copy(g.boundingBox).applyMatrix4(M);if(box.max.y<LOW||box.min.y>TOP||box.max.x<X0||box.min.x>X0+W*C||box.max.z<Z0||box.min.z>Z0+H*C)continue;
    scan(g,0,(g.index||g.attributes.position).count)}}
  o.children.forEach(walk)})(scene);
 if(typeof Perf!='undefined'&&Perf.joins&&scene===Shop.scene){M.identity();Perf.joins.forEach(b=>b.list.forEach(p=>{const q=p.box;if(q.max.y<LOW||q.min.y>TOP||q.max.x<X0||q.min.x>X0+W*C||q.max.z<Z0||q.min.z>Z0+H*C)return;scan(b.G,p.start,p.n)}))}   /* the joined street (perf.js), part by part */
 gaps.forEach(d=>{for(let j=iz(d.z-d.hz);j<=iz(d.z+d.hz);j++)for(let i=ix(d.x-d.hx);i<=ix(d.x+d.hx);i++)if(i>=0&&j>=0&&i<W&&j<H)raw[j*W+i]=0});
 grow()}
/* raw → fat; the park fills raw itself, because its ground is not level */
function grow(){fat.set(raw);for(let k=0;k<N;k++)tall[k]=raw[k]&&top[k]>UP?1:0;for(let j=R;j<H-R;j++)for(let i=R;i<W-R;i++)if(raw[j*W+i]){const t=top[j*W+i]>UP;for(let b=-R;b<=R;b++)for(let a=-R;a<=R;a++)if(a*a+b*b<=R*R){fat[(j+b)*W+i+a]=1;if(t)tall[(j+b)*W+i+a]=1}}
 ready=true}
const at=(x,z)=>{const i=ix(x),j=iz(z);return i<0||j<0||i>=W||j>=H?-1:j*W+i};
const solid=(x,z)=>{if(!ready)return false;const k=at(x,z);return k>=0&&fat[k]===1};
/* for the player, who can jump: the height (m) of the low thing under a body at x,z, and whether feet at height up get past here */
const B_=Math.round(.18/C),climb=(x,z)=>under(x,z)[0],under=(x,z)=>{const i=ix(x),j=iz(z);let m=0,wall=false;for(let b=-B_;b<=B_;b++)for(let a=-B_;a<=B_;a++){const p=i+a,q=j+b;if(a*a+b*b>B_*B_||p<0||q<0||p>=W||q>=H)continue;const k=q*W+p;if(raw[k]){if(top[k]>UP)wall=true;else if(top[k]>m)m=top[k]}}return[m/100,wall]};
const open=(x,z,up,close)=>{if(!ready)return true;const k=at(x,z);if(k<0)return true;const [h,wall]=under(x,z);return h<=up+.12&&!(close||up>.2?wall:tall[k])};   /* off the ground (or close) the shoulders may come nearer: a bench seat is only 40 cm deep in front of its back */
/* every cell the line from a to b touches is open. Exact: a missed corner used to make people plan the same blocked line again and again, twitching on the spot */
const clear=(a,b)=>{let i=ix(a[0]),j=iz(a[1]);const dx=b[0]-a[0],dz=b[1]-a[1],si=dx>0?1:-1,sj=dz>0?1:-1,ex=dx?C/Math.abs(dx):1/0,ez=dz?C/Math.abs(dz):1/0;let tx=dx?(X0+(i+(dx>0?1:0))*C-a[0])/dx:1/0,tz=dz?(Z0+(j+(dz>0?1:0))*C-a[1])/dz:1/0;
 for(let n=Math.abs(ix(b[0])-i)+Math.abs(iz(b[1])-j);;n--){if(solid(cx(i),cz(j)))return false;if(n<=0)return true;if(tx<tz){tx+=ex;i+=si}else{tz+=ez;j+=sj}}};
function free(x,z,rmax=1.6){if(!solid(x,z))return[x,z];for(let r=C;r<=rmax;r+=C)for(let k=0;k<16;k++){const a=k*Math.PI/8,p=[x+Math.cos(a)*r,z+Math.sin(a)*r];if(!solid(p[0],p[1]))return p}return null}
const road=j=>{const z=cz(j);return z<-8.8&&z>-14.2};
/* A* from a to b; returns the corner points after a (b last), or null when there is no way */
const G=new Float32Array(N),from=new Int32Array(N),stamp=new Uint16Array(N),shut=new Uint16Array(N);let gen=0;
function route(a,b){if(!ready)return[b.slice()];const s=free(a[0],a[1]),e=free(b[0],b[1]);if(!s||!e)return null;const head=s[0]===a[0]&&s[1]===a[1]?[]:[s];if(clear(s,e))return[...head,e];
 const S=at(s[0],s[1]),E=at(e[0],e[1]);if(S<0||E<0)return[b.slice()];if(++gen>65000){gen=1;stamp.fill(0);shut.fill(0)}
 const ei=E%W,ej=(E/W)|0,h=k=>{const dx=Math.abs(k%W-ei),dz=Math.abs(((k/W)|0)-ej);return(Math.max(dx,dz)+.414*Math.min(dx,dz))*1.05},hk=[],hf=[];
 const push=(k,f)=>{let i=hk.length;hk.push(k);hf.push(f);while(i){const p=(i-1)>>1;if(hf[p]<=f)break;hk[i]=hk[p];hf[i]=hf[p];i=p}hk[i]=k;hf[i]=f};
 const pop=()=>{const r=hk[0],k=hk.pop(),f=hf.pop(),n=hk.length;if(n){let i=0;for(;;){let c=2*i+1;if(c>=n)break;if(c+1<n&&hf[c+1]<hf[c])c++;if(hf[c]>=f)break;hk[i]=hk[c];hf[i]=hf[c];i=c}hk[i]=k;hf[i]=f}return r};
 const onRoad=road(iz(a[1]))||road(iz(b[1]))||(a[1]>-11.6)!==(b[1]>-11.6);
 G[S]=0;stamp[S]=gen;from[S]=-1;push(S,h(S));let ok=false;
 while(hk.length){const k=pop();if(shut[k]===gen)continue;shut[k]=gen;if(k===E){ok=true;break}const i=k%W,j=(k/W)|0;
  for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const x=i+di,y=j+dj;if(x<0||y<0||x>=W||y>=H)continue;const q=y*W+x;if(fat[q]||shut[q]===gen||(di&&dj&&(fat[j*W+x]||fat[y*W+i])))continue;
   const g=G[k]+(di&&dj?1.414:1)*(!onRoad&&road(y)?6:1);if(stamp[q]!==gen||g<G[q]){G[q]=g;stamp[q]=gen;from[q]=k;push(q,g+h(q))}}}
 if(!ok)return null;const P=[];for(let k=E;k>=0;k=from[k])P.push([cx(k%W),cz((k/W)|0)]);P.reverse();P[0]=s;P[P.length-1]=e;
 const out=[...head];let i=0;while(i<P.length-1){let n=1,st=1;while(i+n+st<P.length&&clear(P[i],P[i+n+st])){n+=st;st=Math.min(st*2,32)}while(st>1){st>>=1;if(i+n+st<P.length&&clear(P[i],P[i+n+st]))n+=st}i+=n;out.push(P[i])}
 return out}
/* every cell that can be walked to from a (four directions are enough: a diagonal step also needs both of its neighbours open) */
function reach(a){const m=new Uint8Array(N),s=free(a[0],a[1]),k0=s?at(s[0],s[1]):-1;if(k0<0)return()=>false;const q=[k0];m[k0]=1;while(q.length){const k=q.pop(),i=k%W;for(const n of [i?k-1:-1,i<W-1?k+1:-1,k-W,k+W])if(n>=0&&n<N&&!m[n]&&!fat[n]){m[n]=1;q.push(n)}}return(x,z)=>{const k=at(x,z);return k>=0&&!!m[k]}}
/* whole trip through several waypoints */
function trip(a,pts){const out=[];for(const p of pts){const r=route(a,p);if(!r){continue}out.push(...r);a=out.length?out[out.length-1]:a}return out.length?out:pts.map(p=>p.slice())}
return{build,grow,climb,open,top,solid,route,reach,trip,free,clear,raw,fat,C,X0,Z0,W,H,get ready(){return ready}}};
const Nav=makeNav({C:.1,X0:-50,Z0:-24.6,W:1000,H:300,LOW:.27,TOP:1.5,R:3});
