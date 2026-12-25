/* glitch.js — ทางไป "ห้องหลังฉาก" (backroom.js โหลดเมื่อเข้าครั้งแรก)
   1) a hidden panel in Soi 1: warm light leaks round its edge; knock three times
   2) the safety net: whoever gets stuck in a wall, falls off the map, leans on the edge of the world, keeps jumping at a wall, or walks into a bug drops in there too */
(()=>{
const T3=THREE,A=Shop.alleys[0],X=A.x0,Z=-.35,HAND=1.05,KEY='pcsim_back',st={found:0,wins:0,day:-1};try{Object.assign(st,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}},pt=()=>Shop.pov&&!Shop.pov.dead&&s.view=='shop'?Shop.pov.p.f.g.position:null,shut=()=>document.getElementById('cz').className!='on'&&!Menu.isOpen;

/* ---------- the panel: almost the same plaster as the wall round it ---------- */
const g=new T3.Group();g.position.set(X+.11,0,Z);g.userData.live=1;Shop.scene.add(g);
const hinge=new T3.Group();hinge.position.set(.014,0,.46);g.add(hinge);
const pic=(()=>{const c=document.createElement('canvas');c.width=184;c.height=412;const x=c.getContext('2d');x.fillStyle='#a69a80';x.fillRect(0,0,184,412);x.fillStyle='#5f7d76';x.fillRect(0,172,184,240);x.fillStyle='#4d6862';x.fillRect(0,170,184,4);let q=7;const r=()=>(q=q*16807%2147483647)/2147483647;for(let i=0;i<900;i++){x.fillStyle=`rgba(${r()<.5?'40,34,24':'255,250,235'},${r()*.10})`;x.fillRect(r()*184,r()*412,1+r()*3,1+r()*3)}
 /* three faint strokes: how many times to knock */x.strokeStyle='rgba(245,240,222,.55)';x.lineWidth=4;x.lineCap='round';[74,92,110].forEach((a,i)=>{x.beginPath();x.moveTo(a+r()*3,98);x.lineTo(a-3+r()*4,132);x.stroke()});return new T3.CanvasTexture(c)})();
const slab=new T3.Mesh(new T3.BoxGeometry(.018,2.06,.92),[0,1,2,3,4,5].map(i=>i==0?new T3.MeshStandardMaterial({map:pic,roughness:.95}):new T3.MeshStandardMaterial({color:0x8f866e,roughness:1})));slab.position.set(0,1.03,-.46);slab.userData.live=1;slab.receiveShadow=true;hinge.add(slab);
/* light from behind: a thin line under it and down one side; brighter at night on its own, because nothing shades it */
const glowM=new T3.MeshBasicMaterial({color:0xffd368});[[.012,.02,.94,.006,.012,0],[.012,2.02,.014,.006,1.03,-.468]].forEach(([w,h,d,x,y,z])=>{const m=new T3.Mesh(new T3.BoxGeometry(w,h,d),glowM);m.position.set(x,y,z);m.userData.live=1;g.add(m)});
/* what shows when it opens: the start of a yellow corridor */
const hall=(()=>{const c=document.createElement('canvas');c.width=230;c.height=512;const x=c.getContext('2d'),q=(a,b,k)=>{x.fillStyle=k;x.beginPath();a.forEach((p,i)=>x[i?'lineTo':'moveTo'](...p));x.fill()};q([[0,0],[230,0],[230,512],[0,512]],0,'#b9a04c');q([[0,0],[230,0],[150,170],[80,170]],0,'#e3d9a8');q([[0,512],[230,512],[150,300],[80,300]],0,'#7d6733');q([[80,170],[150,170],[150,300],[80,300]],0,'#8f7a35');q([[0,0],[80,170],[80,300],[0,512]],0,'#cdb55c');q([[96,24],[134,24],[126,70],[104,70]],0,'#fffbe0');q([[106,112],[124,112],[122,136],[108,136]],0,'#fff6cf');return new T3.CanvasTexture(c)})();
const back=new T3.Mesh(new T3.PlaneGeometry(.9,2.04),new T3.MeshBasicMaterial({map:hall}));back.rotation.y=Math.PI/2;back.position.set(.004,1.02,0);back.visible=false;back.userData.live=1;g.add(back);

/* ---------- going in ---------- */
const fadeE=()=>document.getElementById('bkfade')||document.body.appendChild(Object.assign(document.createElement('div'),{id:'bkfade'}));fadeE().style.cssText='position:fixed;inset:0;z-index:70;background:#0d0b05;opacity:0;pointer-events:none;transition:opacity .45s';
let busy=0,q=null;
function load(then){if(window.Backroom)return then();if(q)return;q=document.createElement('script');q.src='backroom.js';q.onload=then;q.onerror=()=>{q.remove();q=null;busy=0;fadeE().style.opacity=0;toast('⚠ '+L(['โหลดห้องหลังฉากไม่ได้ ลองใหม่อีกครั้ง','Could not load the back room, please try again']))};document.head.appendChild(q)}
const home=(x,z,yaw)=>()=>{const p=Shop.pov;busy=0;if(!p)return;p.y=p.on=p.vy=0;p.push=0;p.p.f.g.position.set(x,0,z);p.p.f.g.rotation.y=p.yaw=yaw;hinge.rotation.y=0;back.visible=false};
const reward=()=>{st.wins++;const ok=st.day!==s.day;st.day=s.day;keep();return ok};
function go(why){if(busy||!Shop.pov)return;busy=1;st.found=1;keep();const door=why=='door',calm=matchMedia('(prefers-reduced-motion:reduce)').matches,sg=document.querySelector('.stage');
 /* the picture drops away, as if the floor were only painted on */
 if(!door){for(let i=0;i<4;i++)tone(300-i*60,.16,'sawtooth',.03,i*.1);if(!calm&&sg.animate)sg.animate([{transform:'none'},{transform:'translateY(-38%) scale(1.12)'}],{duration:620,easing:'cubic-bezier(.6,0,1,.6)'})}
 fadeE().style.opacity=1;setTimeout(()=>load(()=>{try{Backroom.open({why,reward,back:door?home(X+1.0,Z,Math.PI/2):home(.5,-6.3,Math.PI)})}catch(e){busy=0;fadeE().style.opacity=0;throw e}}),door?420:600)}

/* a friend's back room (party.js): the same way in, without the wall */
function guest(o,bad){if(busy)return bad();if(!Shop.pov)Shop.togglePOV();if(!Shop.pov)return bad();busy=1;fadeE().style.opacity=1;const p=Shop.pov.p.f.g.position,b=home(p.x,p.z,Shop.pov.yaw);setTimeout(()=>load(()=>{try{Backroom.open({why:'door',reward,back:b,guest:o})}catch(e){busy=0;fadeE().style.opacity=0;bad();throw e}}),420)}

/* knocking */
let n=0,nt=0;const btn=document.createElement('button');btn.className='go';btn.style.display='none';(document.getElementById('acts')||document.body).appendChild(btn);
const close=()=>{const p=pt();return p&&!busy&&!back.visible&&!(window.Ride&&Ride.on)&&p.x<X+1.45&&Math.abs(p.z-Z)<.8&&Math.sin(Shop.pov.yaw)<-.6&&shut()};   /* only for somebody who turns to look at the wall */
function knock(){if(!close())return;n++;nt=4;[0,.05].forEach(d=>tone(150,.09,'triangle',.12,d));if(typeof Sfx!='undefined')Sfx.noise(.05,.25,500,1.2,'lowpass');if(n<3){label();return}n=0;let a=0;back.visible=true;tone(70,.7,'sine',.06);const t=setInterval(()=>{a=Math.min(1,a+.07);hinge.rotation.y=a*a*(3-2*a)*1.5;if(a>=1){clearInterval(t);go('door')}},30)}
const label=()=>{const t='✊ '+L(['เคาะผนัง','Knock on the wall'])+(n?` ${n}/3`:'')+' (F)';if(btn.textContent!=t)btn.textContent=t};
btn.onclick=knock;addEventListener('keydown',e=>{if(e.code=='KeyF'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&close()&&!/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName)){e.preventDefault();e.stopImmediatePropagation();knock()}},true);

/* ---------- the safety net ---------- */
let jumps=0,warned=0,un=[],bugs=0;
addEventListener('unstuck',e=>{if(!pt()||busy)return;const now=performance.now();un=un.filter(t=>now-t<12000);un.push(now);if(!e.detail||un.length>=3){un=[];go('stuck')}});
addEventListener('error',e=>{if(!pt()||busy||bugs||!e.filename||/glitch|backroom|extension/.test(e.filename)||!e.filename.startsWith(location.origin))return;bugs=1;setTimeout(()=>pt()&&go('bug'),700)});
addEventListener('keydown',e=>{if(e.code=='Space'&&!e.repeat&&pt()&&Shop.pov.push>.15)jumps++});
const warn=()=>{if(warned)return;warned=1;toast('… '+L(['ตรงนี้เหมือนจะบางผิดปกติ','It feels strangely thin just here']));tone(180,.4,'sawtooth',.02)};
setInterval(()=>{const c=close();btn.style.display=c?'block':'none';if(c)label();if(n&&(nt-=.2)<0)n=0;
 const p=pt();if(!p||busy||!shut())return;const v=Shop.pov,rd=window.Ride&&Ride.on;
 if(!isFinite(p.x+p.y+p.z)||p.y<-1.2||Math.abs(p.x)>66||p.z>14||p.z<-112){if(rd)Ride.off();if(!isFinite(p.x+p.y+p.z))p.set(.5,0,-6.3);go('out');return}
 if(rd)return;
 if(!(v.push>0)){if(jumps&&(jumps-=.1)<0)jumps=0;if(!jumps)warned=0;return}
 /* leaning on the end of the street, or jumping at one wall again and again */
 const edge=Math.abs(p.x)>48.2;if(edge&&v.push>2.6||jumps>=5)warn();if(edge&&v.push>6){v.push=0;go('edge')}else if(jumps>=9){jumps=0;go('wall')}},200);
addEventListener('newshop',()=>{st.day=-1;keep()});
window.Glitch={go,guest,st,at:[X+1.0,Z],get busy(){return busy}};
})();
