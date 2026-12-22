/* shelf.js — parts shelf inside the 3D bench scene (desktop). A wooden plank rides at the bottom of the
   camera view; each part is a small labelled box you click or drag onto the case, same as the tray.
   Phones keep the DOM tray (small screens can't fit readable 3D labels). */
const Shelf=(()=>{
const g=new THREE.Group();g.visible=false;let added=false;
const ray=new THREE.Raycaster(),v2=new THREE.Vector2();
const plankM=new THREE.MeshLambertMaterial({color:0x8a5a34}),edgeM=new THREE.MeshLambertMaterial({color:0x5e3a20});
const plank=new THREE.Mesh(new THREE.BoxGeometry(1,.06,.5),plankM),lip=new THREE.Mesh(new THREE.BoxGeometry(1,.1,.04),edgeM);g.add(plank,lip);
let items=[],sig='',hover=null;const FONT='"Unifont","Sarabun",monospace';
const css=k=>getComputedStyle(document.documentElement).getPropertyValue(k).trim()||'#888';
function label(it){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
 const st=it.next?css('--coin'):it.sel?css('--ac'):'#3b3466';
 x.fillStyle=it.dn||it.lock?'#2a2540':'#f6f1dc';x.fillRect(0,0,256,256);x.lineWidth=12;x.strokeStyle=st;x.strokeRect(6,6,244,244);
 x.textAlign='center';x.textBaseline='middle';x.font='96px "Sign Mitr",sans-serif';x.globalAlpha=it.lock?.4:1;x.fillText(it.icon,128,92);
 x.fillStyle=it.dn||it.lock?'#cfc8ec':'#1d1a33';x.font='26px '+FONT;const name=it.name.length>16?it.name.slice(0,15)+'…':it.name;x.fillText(name,128,170);
 x.fillStyle=it.dn?'#7cff6b':'#9a6a00';x.font='28px '+FONT;x.fillText(it.dn?'✓':it.price,128,214);
 const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t}
/* the real part model (same meshes the case uses), cloned and scaled to fit a 1×1 slot */
const SRC=k=>{try{return {psu:grp.psu,mbI:grp.mobo,mbA:grp.mobo,cpuI:grp.cpu,cpuA:grp.cpu,cooler:grp.cooler,fan:fsG[0],rD4:grp.ram1,rD5:grp.ram1,nvme:grp.nvme,gpu:grp.gpu}[k]}catch(e){return null}};
/* a coiled lead with a plug at each end, in the cable's own colour */
function lead(col){const p=new THREE.Group(),add=(geo,c,x=0,y=0)=>{const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:c,emissive:c,emissiveIntensity:.06}));m.position.set(x,y,0);m.userData.own=1;p.add(m)};
 const pts=[new THREE.Vector3(-.32,.24,0)];for(let i=0;i<=40;i++){const a=Math.PI+i/40*Math.PI*3;pts.push(new THREE.Vector3(Math.cos(a)*.24+(i/40-.5)*.16,Math.sin(a)*.2-.02,(i/40-.5)*.16))}pts.push(new THREE.Vector3(.32,.24,0));
 add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),90,.035,8),col);
 [-.32,.32].forEach(x=>{add(new THREE.BoxGeometry(.18,.14,.12),0x1b1d24,x,.29);add(new THREE.BoxGeometry(.14,.04,.09),col,x,.38)});return p}
function model(k){if(C[k])return lead(new THREE.Color(C[k].c).getHex());const src=SRC(k);if(!src)return null;const m=src.clone(true);m.position.set(0,0,0);m.rotation.set(0,0,0);m.scale.set(1,1,1);
 m.traverse(o=>{if(o.isMesh){o.visible=o.visible!==false;o.castShadow=false}});m.visible=true;
 const b=new THREE.Box3().setFromObject(m),c=b.getCenter(new THREE.Vector3()),sz=b.getSize(new THREE.Vector3()),k2=.9/Math.max(sz.x,sz.y,sz.z*1.6,.01);
 m.position.sub(c);const p=new THREE.Group();p.add(m);p.scale.setScalar(k2);return p}
function tag(it){const c=document.createElement('canvas');c.width=256;c.height=72;const x=c.getContext('2d');
 x.fillStyle=it.next?css('--coin'):it.sel?css('--ac'):'#1d1a33';x.fillRect(0,0,256,72);x.fillStyle=it.next||it.sel?'#0b0a14':'#f1eefc';x.textAlign='center';x.textBaseline='middle';
 x.font='24px '+FONT;const n=it.name.length>17?it.name.slice(0,16)+'…':it.name;x.fillText(n,128,22);x.font='24px '+FONT;x.fillStyle=it.next||it.sel?'#0b0a14':it.dn?'#7cff6b':'#ffd23f';x.fillText(it.dn?'✓ '+L(['ติดตั้งแล้ว','installed']):it.price,128,52);
 return new THREE.Mesh(new THREE.PlaneGeometry(1,.28),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}))}
function build(list){items.forEach(h=>{g.remove(h);h.traverse(o=>{if(o.userData.own){o.geometry.dispose();(Array.isArray(o.material)?o.material:[o.material]).forEach(x=>{x.map&&x.map.dispose();x.dispose()})}})});items=[];
 list.forEach(it=>{const h=new THREE.Group();h.userData=it;let body=model(it.id);
  if(!body){const side=new THREE.MeshLambertMaterial({color:0xe9e2c4}),front=new THREE.MeshBasicMaterial({map:label(it)});body=new THREE.Mesh(new THREE.BoxGeometry(.8,.8,.3),[side,side,side,side,front,side]);body.userData.own=1}
  body.position.y=.12;if(it.dn||it.lock)body.traverse(o=>{if(o.isMesh)o.visible=!it.dn||o===body});
  const t=tag(it);t.userData.own=1;t.position.set(0,-.42,.3);
  const pad=new THREE.Mesh(new THREE.BoxGeometry(.96,.05,.6),new THREE.MeshLambertMaterial({color:it.next?0xffd23f:it.sel?0x7cff6b:0x2d2750}));pad.userData.own=1;pad.position.y=-.3;
  const area=new THREE.Mesh(new THREE.BoxGeometry(.96,.95,.3),new THREE.MeshBasicMaterial({visible:false}));area.userData.own=1;area.position.y=.1;h.add(area);   /* grab anywhere in the slot, including the hole in a coiled lead */
  h.add(pad,body,t);h.userData.body=body;g.add(h);items.push(h)})}
function list(){const out=[];if(typeof TRAY!='function')return out;
 if(s.tab=='cables')return Object.keys(C).filter(k=>k!='pcie'||(O().gpu&&O().pcie)).map(k=>({id:k,icon:'🔗',name:L(C[k].n).replace(/ \(.*\)/,''),dn:!!s.cab[k],lock:false,sel:s.sel==k,next:Guide.nextKey()==k,price:L(['คลิกเพื่อเสียบ','click to plug'])}));
 Guide.sort(TRAY()).forEach(k=>{const info=DESKI[k]||P[k];if(!info)return;const x=partFor(k);
  out.push({id:k,icon:info.e,name:k=='case'?L(x.n):x.name,dn:!!got(k),lock:!!Guide.lock(k),sel:s.sel==k,next:Guide.nextKey()==k,
   price:s.own[k]>0?'×'+s.own[k]:got(k)&&k in DESKI?L(['บนโต๊ะ','on desk']):isFree()?L(['ฟรี','free']):baht(pr(k))})});return out}
const active=()=>s.view=='bench'&&!!s.job&&(s.tab=='parts'||s.tab=='cables')&&innerWidth>=900&&!s.rear&&!PC.isOpen;
function layout(){/* fit the plank to the bottom of the view at a fixed distance in front of the camera */
 const d=6,h=2*Math.tan(cam.fov*Math.PI/360)*d,w=h*cam.aspect,n=Math.max(items.length,1),gap=.12,sz=Math.min(.95,(w*.86-gap*(n-1))/n);
 const f=.12;g.scale.setScalar(f);g.position.set(0,-h/2+sz*.62+.08,-d).multiplyScalar(f);   /* pulled toward the camera (same size on screen) so zooming in can't push the case through the shelf */plank.scale.x=lip.scale.x=w*.9;plank.position.set(0,-sz/2-.03,0);lip.position.set(0,-sz/2-.02,.25);
 const t=performance.now()/1000;items.forEach((m,i)=>{m.scale.set(sz,sz,sz);m.position.set((i-(n-1)/2)*(sz+gap),(m===hover?.08:0),0);const b=m.userData.body;if(b)b.rotation.y=m===hover||m.userData.sel?Math.sin(t*1.5)*.6:.35})}
function frame(){const on=active();document.body.classList.toggle('shelf3d',on);g.visible=on;if(!on)return;
 if(!added){cam.add(g);if(cam.parent!==sc)sc.add(cam);added=true}
 const l=list(),k=l.map(i=>[i.id,i.dn,i.lock,i.sel,i.next,i.price,i.name].join()).join('|')+document.documentElement.dataset.theme;if(k!=sig){sig=k;hover=null;build(l)}layout()}
function hit(e){if(!g.visible)return null;const r=cv.getBoundingClientRect();v2.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(v2,cam);const h=ray.intersectObjects(items,true)[0];if(!h)return null;let o=h.object;while(o&&!items.includes(o))o=o.parent;return o||null}
addEventListener('pointerdown',e=>{if(e.target!==cv)return;const m=hit(e);if(!m)return;e.stopPropagation();if(m.userData.lock){if(typeof say=='function')say(['ยังหยิบชิ้นนี้ไม่ได้ ทำขั้นก่อนหน้าให้เสร็จก่อน','Not yet — finish the earlier step first']);return}trayPick(m.userData.id,e)},true);
addEventListener('pointermove',e=>{if(e.target!==cv||!g.visible)return;const m=hit(e);if(m!==hover){hover=m;cv.style.cursor=m?'grab':''}});
return{frame}})();
