/* pets.js — tap/click any animal (cats, dogs, mynas, pigeons, geckos, rats, monitor lizards) or press F next to one:
   it gets a pat, little hearts float up, it makes its own sound and does a happy hop. */
(()=>{if(typeof Shop=='undefined'||!Shop.scene)return;
const KIND={cat:['🐱','แมว','cat',()=>{FX.meow();setTimeout(()=>FX.purr&&FX.purr(),450)}],dog:['🐶','หมา','dog',()=>FX.woof()],bird:['🐦','นกเอี้ยง','myna',()=>FX.chirp()],
 pigeon:['🕊️','นกพิราบ','pigeon',()=>coo()],gecko:['🦎','จิ้งจก','gecko',()=>FX.chirp()],rat:['🐭','หนู','mouse',()=>squeak()],mon:['🦎','ตัวเงินตัวทอง','monitor lizard',()=>FX.hiss()]};
function blip(f0,f1,d,type,vol,delay=0){if(s.mute)return;try{const c=Sfx.ctx||(Sfx.ctx=new (window.AudioContext||window.webkitAudioContext)()),o=c.createOscillator(),g=c.createGain(),t=c.currentTime+delay;o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(Sfx.out||c.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
const coo=()=>[0,.32].forEach(d=>{blip(420,300,.22,'sine',.05,d);blip(300,360,.18,'sine',.03,d+.18)}),squeak=()=>[0,.12].forEach(d=>blip(2600,3400,.07,'square',.02,d));
const say=(m)=>typeof toast=='function'&&toast(m);

/* every animal in the street, whichever file made it: critters.js, life.js pigeons, and shop.js dogs / cats / pigeons */
const list=()=>{const out=[];if(typeof Critters!='undefined'&&Critters.all)Critters.all.forEach(o=>{if(KIND[o.kind])out.push(o)});
 if(typeof Life!='undefined'&&Life.flock)Life.flock.forEach(b=>{b.kind='pigeon';out.push(b)});
 (Shop.animals||[]).forEach(a=>out.push(a.pet||(a.pet={g:a.o.g,kind:a.kind,a})));(Shop.pigeons||[]).forEach(b=>out.push(b.pet||(b.pet={g:b.o.g,kind:'pigeon'})));
 return out.filter(o=>o.g&&o.g.visible!==false)};

/* hearts: one shared texture, sprites float up and fade */
let heartTex=null;const live=[];
function hearts(pos){if(!heartTex){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#ff5c8a';x.beginPath();x.moveTo(32,56);x.bezierCurveTo(4,36,6,10,22,10);x.bezierCurveTo(28,10,32,15,32,20);x.bezierCurveTo(32,15,36,10,42,10);x.bezierCurveTo(58,10,60,36,32,56);x.fill();heartTex=new THREE.CanvasTexture(c)}
 for(let i=0;i<5;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:heartTex,transparent:true,depthWrite:false}));s.position.set(pos.x+(Math.random()-.5)*.35,pos.y+.35+Math.random()*.15,pos.z+(Math.random()-.5)*.35);s.scale.setScalar(.16+Math.random()*.08);Shop.scene.add(s);live.push({s,t:-i*.12,vx:(Math.random()-.5)*.25})}}
let last=performance.now();const hops=[];
(function tick(){const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;
 for(let i=live.length-1;i>=0;i--){const h=live[i];h.t+=dt;if(h.t<0){h.s.visible=false;continue}h.s.visible=true;h.s.position.y+=dt*.6;h.s.position.x+=h.vx*dt;h.s.material.opacity=Math.max(0,1-h.t/1.3);if(h.t>1.3){Shop.scene.remove(h.s);h.s.material.dispose();live.splice(i,1)}}
 hops.forEach((h,i)=>{h.t+=dt;const u=Math.min(1,h.t/.45);h.o.g.position.y=h.y0+Math.sin(u*Math.PI)*.12;if(u>=1){h.o.g.position.y=h.y0;hops.splice(i,1)}});
 requestAnimationFrame(tick)})();
/* monitor lizards are wild: touching one gets you bitten, and the bite has to be treated */
let biteT=0;
function bite(o){const now=performance.now();if(now-biteT<2500)return;biteT=now;try{FX.hiss()}catch(e){}if(typeof tone=='function')tone(120,.18,'sawtooth',.08);
 o.pause=0;if(o.a){const me=Shop.pov&&Shop.pov.p.f.g.position;if(me)o.dir=(o.g.position.z-me.z)*o.a.dir>0?1:-1}   /* then it runs off */
 if(typeof Surv!='undefined'&&Surv.wound)Surv.wound(20,'🦎 โอ๊ย! โดนตัวเงินตัวทองกัด','🦎 Ouch! The monitor lizard bit you')}
function pet(o){const k=KIND[o.kind];if(!k)return;if(o.kind=='mon'){bite(o);return}const p=o.g.getWorldPosition(new THREE.Vector3());hearts(p);if(o.a&&o.a.o){o.a.state='sit';o.a.timer=3}   /* street dogs and cats stop to be petted */try{typeof FX!='undefined'&&k[3]()}catch(e){}
 if(!hops.some(h=>h.o===o))hops.push({o,t:0,y0:o.g.position.y});o.st&&o.kind=='bird'&&(o.t=Math.max(o.t||0,3));   /* a myna you pat stays put a moment */
 say(k[0]+' '+L(['ลูบ'+k[1]+' — ชอบมากเลย!','You patted the '+k[2]+' — it loves it!']));
 if(typeof Meta!='undefined'&&Meta.state){Meta.state.pets=(Meta.state.pets||0)+1}}

/* click / tap: the animal nearest the pointer on screen (small ones are hard to hit exactly), unless a wall or a person is in front of it */
const cv=document.getElementById('cv'),ray=new THREE.Raycaster(),v=new THREE.Vector3();let down=null;
const shown=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true};
/* how far on screen from a point to an animal, and how far away it is; null when the point is not on it */
function on(o,cx,cy,cam,r){o.g.getWorldPosition(v);v.y+=o.kind=='dog'?.3:.12;const d=v.distanceTo(cam.position);if(d>(Shop.pov?10:45))return null;v.project(cam);if(v.z>1)return null;
 const px=Math.hypot((v.x+1)/2*r.width-cx,(1-v.y)/2*r.height-cy),lim=Math.max(26,(o.kind=='dog'||o.kind=='mon'?.5:.28)*r.height/(d*2*Math.tan(cam.fov*Math.PI/360)));return px<lim?{px,d}:null}
function pick(cx,cy){const cam=Shop.cam,r=cv.getBoundingClientRect();let best=null,bd=1e9;
 for(const o of list()){const q=on(o,cx,cy,cam,r);if(q&&q.px<bd){bd=q.px;best={o,d:q.d}}}
 if(!best)return null;ray.setFromCamera({x:cx/r.width*2-1,y:1-cy/r.height*2},cam);
 const wall=ray.intersectObjects(Shop.scene.children,true).find(h=>h.object.isMesh&&shown(h.object)&&![].concat(h.object.material).some(m=>m.transparent));
 return wall&&wall.distance<best.d-1?null:best.o}
cv.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});
cv.addEventListener('pointerup',e=>{if(!down||s.view!='shop')return;const mv=Math.hypot(e.clientX-down[0],e.clientY-down[1]);down=null;if(mv>8||!Shop.cam)return;const r=cv.getBoundingClientRect(),o=pick(e.clientX-r.left,e.clientY-r.top);if(o)pet(o)});

/* walking up to one shows a button; F does the same */
const btn=document.createElement('button');btn.className='go petb';btn.style.cssText='display:none';let nearA=null;
/* one key, one button: next to a door or a cart as well, F is for the animal only while you look at it. A bicycle always comes first (ride.js) */
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:'#acts.petting button:not(.petb){display:none!important}'}));
btn.onclick=()=>nearA&&pet(nearA);
setInterval(()=>{const st=$('acts');if(st&&!btn.parentNode)st.appendChild(btn);nearA=null;const P=Shop.pov;
 if(P&&P.p&&!P.dead&&s.view=='shop'&&document.getElementById('cz').className!='on'){const me=P.p.f.g.position;let bd=1.7;for(const o of list()){o.g.getWorldPosition(v);if(v.y>2.2)continue;const d=Math.hypot(v.x-me.x,v.z-me.z);if(d<bd){bd=d;nearA=o}}}
 let other=false;if(nearA&&st){const l=[...st.children].filter(b=>b!==btn&&b.tagName=='BUTTON'&&b.style.display=='block');other=l.length>0;const r=cv.getBoundingClientRect();if(other&&(l.some(b=>b.classList.contains('rideb'))||!on(nearA,r.width/2,r.height/2,Shop.cam,r)))nearA=null}if(st)st.classList.toggle('petting',!!nearA&&other);
 btn.style.display=nearA?'block':'none';if(nearA){const k=KIND[nearA.kind],t=k[0]+' '+(nearA.kind=='mon'?L(['จับตัวเงินตัวทอง ⚠️','Touch the monitor lizard ⚠️']):L(['ลูบ'+k[1],'Pet the '+k[2]]))+' (F)';if(btn.textContent!=t)btn.textContent=t}},200);
addEventListener('keydown',e=>{if(!nearA||s.view!='shop'||(typeof keyName=='function'?keyName(e):e.key.toLowerCase())!='f'||/INPUT|TEXTAREA|SELECT/.test(document.activeElement&&document.activeElement.tagName)||document.getElementById('cz').className=='on')return;e.preventDefault();e.stopImmediatePropagation();pet(nearA)},true);
window.Pets={pet,list,pick}})();
