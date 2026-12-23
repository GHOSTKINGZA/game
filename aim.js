/* aim.js — looking around while walking (the shop street and the workshop), first and third person.
   Mouse: just move it. The view always follows the pointer, and keeps turning while it rests near the left or right edge;
   where the browser also hands the mouse over (pointer lock, asked for on a click) the turning has no edges at all.
   Alt gives the mouse back for the buttons and it stays free until Alt is pressed again: dragging the picture turns the view meanwhile.
   Esc frees it too, but then a click in the picture or a walking key takes it again. Fingers: drag.
   Speed: Settings > General, the bar under the picture, or the [ and ] keys. */
window.Aim=(()=>{const st=Settings.st;if(!(st.sens>0))st.sens=1;if(st.look==null)st.look=true;
const who=()=>s.view=='shop'?(Shop.pov&&!Shop.pov.dead?Shop.pov:null):s.view=='bench'&&typeof Deco!='undefined'&&Deco.walking?Deco._w:null;
const busy=()=>document.getElementById('cz').className=='on'||(typeof Menu!='undefined'&&Menu.isOpen)||(typeof PC!='undefined'&&PC.isOpen)||(typeof Arcade!='undefined'&&Arcade.isOpen);
const locked=()=>document.pointerLockElement===cv;
let can=!!cv.requestPointerLock,pt=null,pre={},was=false,rest=0,still=0;   /* pt: the pointer over the picture when there is no lock · rest: the player took the mouse back, 1 with Esc, 2 with Alt */
function turn(dx,dy){const p=who();if(!p)return;p.yaw-=dx*.0032*st.sens;p.pitch=Math.max(-1.2,Math.min(1.1,p.pitch-dy*.0026*st.sens));p.tl=performance.now()}
function lock(again){if(broken||!(can||again&&tries<4)||!st.look||locked()||!who()||busy())return;try{const r=cv.requestPointerLock();if(r&&r.catch)r.catch(e=>{if(e&&e.name!='InvalidStateError'&&!document.hidden)refused()})}catch(e){refused()}}
let no=0,ever=false,tries=0;function refused(){tries++;if(!ever||++no>1)can=false}   /* after it has worked once, a single refusal is only the browser's short pause after Esc */
document.addEventListener('pointerlockerror',refused);
document.addEventListener('pointerlockchange',()=>{const l=locked();dot.style.display=l?'block':'none';pt=null;if(l){no=still=0;ever=can=true;rest=0}else if(was&&who()&&!busy()&&!broken)rest=rest||1;was=l});
const dot=document.createElement('div');dot.style.cssText='position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%;background:#fff;box-shadow:0 0 0 1.5px #0008;z-index:3;pointer-events:none;display:none';document.querySelector('.stage').appendChild(dot);
/* true when the mouse already steers by itself, so dragging must not count twice */
const free=e=>e.pointerType=='mouse'&&st.look&&!rest;
let broken=false,touch=false;addEventListener('pointerdown',e=>{touch=e.pointerType!='mouse'},true);addEventListener('pointermove',e=>{if(e.pointerType=='mouse')touch=false},true);
/* mousemove, not pointermove: some browsers leave the movement out of pointermove while the mouse is locked */
addEventListener('mousemove',e=>{if(touch||!st.look||!who())return;
 if(locked()){const x=e.movementX||0,y=e.movementY||0;if(x||y){still=0;if(Math.abs(x)<400&&Math.abs(y)<400)turn(x,y)}else if(++still>12){broken=true;can=false;document.exitPointerLock()}return}   /* locked but no movement reported: this browser's lock is useless, follow the pointer instead */
 if(rest)return;if(e.target!==cv||busy()){pt=null;return}if(pt)turn((e.clientX-pt.x)*1.6,(e.clientY-pt.y)*1.3);pt={x:e.clientX,y:e.clientY}});
cv.addEventListener('pointerleave',()=>{pt=null});
/* take the mouse: on a click in the picture, on the click that starts walking, and on the one that closes a window */
addEventListener('pointerdown',e=>{pre={w:!!who(),b:busy()};if(e.pointerType=='mouse'&&e.button==0&&e.target===cv&&who()&&rest<2){rest=0;lock(true)}},true);
addEventListener('click',()=>{const p=pre;setTimeout(()=>{if(who()&&!busy()&&(!p.w||p.b)&&matchMedia('(pointer:fine)').matches&&rest<2){rest=0;lock()}},120)});
function sens(d){st.sens=Math.max(.2,Math.min(3,Math.round((st.sens+d)*10)/10));Settings.apply();if(typeof toast=='function')toast('🖱️ '+L(['ความไวเมาส์ ','Mouse speed '])+Math.round(st.sens*100)+'%');if(typeof ui=='function')ui()}
addEventListener('keydown',e=>{if(!who()||busy()||e.ctrlKey||e.metaKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
 if(e.key=='Alt'){e.preventDefault();if(e.repeat)return;if(!rest||locked()){rest=2;pt=null;if(locked())document.exitPointerLock()}else{rest=0;lock(true)}return}
 if(/^(Key[WASD]|Arrow)/.test(e.code)){if(rest<2)rest=0}else if(e.code=='BracketLeft')sens(-.1);else if(e.code=='BracketRight')sens(.1)});
/* on Windows letting go of Alt would move the keyboard to the browser's own menu */
addEventListener('keyup',e=>{if(e.key=='Alt'&&who())e.preventDefault()});
let last=performance.now();setInterval(()=>{if(!who())rest=0;if(locked()&&(!who()||busy()))document.exitPointerLock()},120);
/* resting near an edge keeps turning (only without the lock) */
function frame(){const n=performance.now(),dt=Math.min(.05,(n-last)/1000);last=n;if(pt&&!rest&&!locked()&&st.look&&who()&&!busy()){const r=cv.getBoundingClientRect(),x=(pt.x-r.left)/r.width,k=x<.16?(x-.16)/.16:x>.84?(x-.84)/.16:0;if(k)who().yaw-=k*Math.abs(k)*2.6*st.sens*dt}requestAnimationFrame(frame)}requestAnimationFrame(frame);
/* third person: walking sideways swings the camera round behind you, unless you are steering it yourself */
const follow=(p,a,dt)=>{if(performance.now()-(p.tl||0)<900)return;let d=a-p.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(d)<2.4)p.yaw+=d*Math.min(1,dt*1.3)};
const bar=()=>`<span class="sensb">🖱 ${L(['ความไว','Speed'])} <button aria-label="${L(['ลดความไว','Slower'])}" onclick="Aim.sens(-.1)">−</button><b>${Math.round(st.sens*100)}%</b><button aria-label="${L(['เพิ่มความไว','Faster'])}" onclick="Aim.sens(.1)">+</button></span>${matchMedia('(pointer:fine)').matches?`<span class="altk"><kbd>Alt</kbd> ${L(['ใช้เมาส์กดปุ่ม','use the mouse on buttons'])}</span>`:''}`;
/* one line for the hint bar: how to get at the buttons, or how to look again */
const note=()=>!who()||!st.look||!matchMedia('(pointer:fine)').matches?null:rest==2?['🖱️ เมาส์ว่างแล้ว กดปุ่มบนจอได้ · ลากภาพเพื่อหันมอง · กด Alt อีกครั้งเพื่อกลับไปหันแบบเดิม','🖱️ The mouse is free for the buttons · drag the picture to look · press Alt again to steer with the mouse']:rest?['🖱️ เมาส์ว่างแล้ว กดปุ่มบนจอได้เลย · คลิกที่ภาพหรือกดเดินเพื่อหันต่อ','🖱️ The mouse is free for the buttons · click the picture or walk to look again']:null;
return{turn,free,note,follow,lock,sens,bar,get locked(){return locked()},get can(){return can},get rest(){return rest}}})();
