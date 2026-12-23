/* soi.js — ซอยตอนกลางคืน: แต่ละซอยมีโอกาส 50% ต่อคืนที่จะมีคนเมา (หวงที่) หรือคนไร้บ้าน (กลัวจนต้องสู้) อยู่ข้างใน
   เข้าใกล้ → เตือนก่อน → ถ้าไม่ถอยจะเข้ามาผลัก/ทำร้าย เสียเลือดและมีแผลต้องไปรักษา · ออกจากซอยแล้วเลิกตาม
   At night every alley has a 50% chance of a drunk guarding his spot or a frightened homeless person. They warn first; back off and nothing happens. */
const Soi=(()=>{
if(typeof Shop=='undefined'||!Shop.alleys||!Shop.spawn)return{};
const AL=Shop.alleys,S=Shop.scene,PICK=a=>a[(Math.random()*a.length)|0];
const SAY={drunk:{idle:['🍺 เอิ๊ก…','🍺 *hic*…'],warn:[['เฮ้ย! ที่นี่ที่ของข้า ออกไป!','Hey! This is MY spot. Get out!'],['อย่ามายุ่งกับที่ข้านะเว้ย!','Keep off my place!']],hit:['🍺 โดนคนเมาผลักล้ม','🍺 The drunk shoved you over']},
 homeless:{idle:['💤 …','💤 …'],warn:[['ยะ…อย่าเข้ามานะ! ฉันกลัว','S-stay back! You\'re scaring me'],['อย่าทำอะไรฉันเลย ถอยไป!','Please don\'t hurt me, go away!']],hit:['😨 คนไร้บ้านตกใจกลัวเลยสู้กลับ','😨 The frightened man fought back']}};
const isNight=()=>{const h=s.clock%24;return h>=19||h<5.5};
let on=false,slots=[];   /* one entry per occupied alley tonight */
function roll(){slots=AL.map(a=>({a,kind:Math.random()<.5?(Math.random()<.5?'drunk':'homeless'):null})).filter((x,i)=>i&&i<7&&x.kind)}   /* never in Soi 1 (the MFC stall) or Soi 8 (the way into the park) */
function make(o){const a=o.a,L_=Math.abs(a.zB-a.zA),x=a.x0+(a.x1-a.x0)*.42,z=a.zA+a.dir*L_*.58,k=Object.assign(Shop.randomLook(false),{apron:0,tie:0,cane:0,shades:0,crown:0,camo:0,ears:0,bow:0,num:0,skirt:false,tails:false,band:0,stache:0,hs:0,noPack:1},o.kind=='drunk'?{shirt:0xd8d2c4,style:6,pants:0x2f3542,coat:null,hat:null,beard:1,hair:0x2a1d16,acc:.6,acc2:.3,animal:null,wings:null,horns:0,halo:0,h:1}:{shirt:0x6b5d4a,style:3,long:true,coat:0x4a4034,jacket:1,pants:0x3a3a34,hat:'flat',hatC:0x4b4a3f,beard:1,hair:0x8a857c,acc:.6,acc2:.3,animal:null,wings:null,horns:0,halo:0,h:.97});
 const p=Shop.spawn('soi',x,z,k);p.face=a.dir>0?Math.PI:0;p.speed=o.kind=='drunk'?1.9:2.5;o.p=p;o.home=[x,z];o.st='idle';o.t=0;o.cd=0;
 const g=o.props=new THREE.Group();g.position.set(x,0,z+a.dir*.5);const m=c=>new THREE.MeshStandardMaterial({color:c,roughness:.9}),B=(w,h,d,c,px,py,pz,r=0)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m(c));q.position.set(px,py,pz);q.rotation.y=r;g.add(q)};
 if(o.kind=='homeless'){B(.8,.03,1.7,0xb98d5a,0,.03,.5);B(.7,.07,1.0,0x5b6b7a,.03,.08,.75,.06);B(.4,.1,.26,0xd8d0bd,0,.1,-.2)}   /* cardboard, blanket, pillow */
 else [[-.3,.1],[.25,.35],[.4,-.05]].forEach(([bx,bz],i)=>{const q=new THREE.Mesh(new THREE.CylinderGeometry(.035,.04,.22,8),m(0x2f6b3a));q.position.set(bx,i==1?.04:.11,bz);if(i==1)q.rotation.z=Math.PI/2;g.add(q)});
 S.add(g)}
function drop(o){if(o.p&&!o.p.gone)Shop.remove(o.p);if(o.props){S.remove(o.props);o.props.traverse(q=>{if(q.geometry){q.geometry.dispose();q.material.dispose()}})}o.p=o.props=null}
const inside=(a,P)=>P.x>a.x0-.2&&P.x<a.x1+.2&&(P.z-a.zA)*a.dir>-.4;
function hit(o,P){const a=o.a;o.cd=1.8;o.p.cheer=.45;for(const d of [1.1,.8,.5,.3]){const z=P.z-a.dir*d;if(Shop.canStand(P.x,z)){P.z=z;break}}   /* knocked back towards the street */
 if(typeof tone=='function'){tone(110,.16,'sawtooth',.09);tone(70,.2,'square',.05,.04)}if(typeof Surv!='undefined'&&Surv.wound)Surv.wound(o.kind=='drunk'?15:12,...SAY[o.kind].hit)}
function step(o,dt){const p=o.p,g=p.f.g,P=Shop.pov&&!Shop.pov.dead&&Shop.pov.p.f.g.position,q=SAY[o.kind],busy=document.getElementById('cz').className=='on';o.cd-=dt;o.t-=dt;
 const d=P?Math.hypot(P.x-g.position.x,P.z-g.position.z):99,see=P&&inside(o.a,P)&&d<5.5;
 g.rotation.z=o.kind=='drunk'?Math.sin(p.t*1.7)*.09:0;
 if(o.st=='idle'){p.text=L(q.idle);if(see&&!busy){o.st='warn';o.t=2.6;p.text=L(PICK(q.warn));p.mood='annoyed';Shop.setMood(p.f,'annoyed');if(typeof tone=='function')tone(180,.25,'sawtooth',.05);toast('⚠️ '+(o.kind=='drunk'?L(['คนเมาหวงที่! ถอยออกจากซอยเร็ว','A drunk is guarding his spot! Back out of the alley']):L(['เขากลัวคุณ! ถอยออกมาช้าๆ','He is scared of you! Back away slowly'])))}return}
 if(!see){p.path=[];o.lost=(o.lost||0)+dt;if(o.lost>1){o.lost=0;o.st='idle';p.path=Nav.trip([g.position.x,g.position.z],[o.home]);p.mood='smile';Shop.setMood(p.f,'neutral')}return}
 o.lost=0;p.face=Math.atan2(P.x-g.position.x,P.z-g.position.z);if(busy)return;
 if(o.st=='warn'){if(o.t<=0||d<1.1)o.st='chase';return}
 if(d<.85){p.path=[];if(o.cd<=0)hit(o,P)}else if(o.cd<=0||d>1.6)p.path=Nav.trip([g.position.x,g.position.z],[[P.x,P.z]])}
let prev=performance.now();
setInterval(()=>{const now=performance.now(),dt=Math.min(.3,(now-prev)/1000);prev=now;if(!s.started||s.view!='shop')return;
 const n=isNight();if(n!==on){on=n;slots.forEach(drop);slots=[];if(on)roll()}
 const c=Shop.camera.position;for(const o of slots){const near=Math.hypot(c.x-(o.a.x0+o.a.x1)/2,c.z-o.a.zA)<24;if(near&&!o.p)make(o);else if(!near&&o.p&&o.st=='idle')drop(o);if(o.p)step(o,dt)}},100);
return{get slots(){return slots},roll}})();
