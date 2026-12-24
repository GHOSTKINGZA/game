/* pad.js — จอยสติ๊กบนจอ (มือถือ) สำหรับเดินในห้องช่าง */
window.Pad=(()=>{const el=document.createElement('div');el.id='pad';el.innerHTML='<div class="pj"><i></i></div><button class="pjump">⤒</button><button class="prun">🏃</button><button class="pexit" aria-label="Stop walking">✕</button>';
 const css=document.createElement('style');css.textContent=`#pad{position:fixed;left:0;right:0;bottom:84px;height:0;z-index:5;pointer-events:none;display:none}#pad.on{display:block}
#pad .pj{position:absolute;left:22px;bottom:0;width:118px;height:118px;border-radius:50%;background:#0006;border:2px solid #fff6;pointer-events:auto;touch-action:none}#pad .pj i{position:absolute;left:39px;top:39px;width:40px;height:40px;border-radius:50%;background:#fffd;box-shadow:0 2px 8px #0008}
#pad button{position:absolute;bottom:14px;width:62px;height:62px;border-radius:50%;font-size:24px;pointer-events:auto;touch-action:none;background:#0007;color:#fff;border:2px solid #fff6}#pad .pjump{right:22px}#pad .prun{right:96px}#pad .prun.on{background:#16a34acc}#pad .pexit{display:none;right:30px;bottom:88px;width:46px;height:46px;font-size:18px}`;
 document.head.appendChild(css);document.body.appendChild(el);
 const st={x:0,y:0,run:false,jump:null,id:null},knob=el.querySelector('i'),pj=el.querySelector('.pj');
 const mv=e=>{const r=pj.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/(r.width/2),y=(e.clientY-r.top-r.height/2)/(r.height/2);const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}st.x=x;st.y=y;knob.style.transform=`translate(${x*36}px,${y*36}px)`};
 pj.addEventListener('pointerdown',e=>{st.id=e.pointerId;pj.setPointerCapture(e.pointerId);mv(e);e.preventDefault();e.stopPropagation()});
 pj.addEventListener('pointermove',e=>{if(e.pointerId===st.id)mv(e)});
 const end=e=>{if(e.pointerId!==st.id)return;st.id=null;st.x=st.y=0;knob.style.transform=''};pj.addEventListener('pointerup',end);pj.addEventListener('pointercancel',end);
 el.querySelector('.pjump').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();st.jump&&st.jump()});
 const rb=el.querySelector('.prun');rb.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();st.run=!st.run;rb.classList.toggle('on',st.run)});
 el.querySelector('.pexit').addEventListener('click',()=>{if(s.view=='bench')Deco.walkStop();else if(Shop.pov)Shop.togglePOV()});   /* shown when the picture fills the phone and the bar with the normal button is covered (ui6.css) */
 /* ใส่ค่าลงชุดปุ่ม WASD ที่โค้ดเดินใช้อยู่แล้ว */
 function keys(k){if(st.id==null&&!st.x&&!st.y){if(k.__pad){['w','a','s','d','shift'].forEach(q=>delete k[q]);k.__pad=0}return}
  k.__pad=1;k.w=st.y<-.3?1:0;k.s=st.y>.3?1:0;k.a=st.x<-.3?1:0;k.d=st.x>.3?1:0;k.shift=st.run?1:0;['w','a','s','d','shift'].forEach(q=>{if(!k[q])delete k[q]})}
 const touch=matchMedia('(pointer:coarse)').matches||'ontouchstart' in window;
 let was=null,turn=0;function show(on,jump){on=!!on&&touch&&document.getElementById('cz').className!='on';st.jump=jump||null;if(on===was&&(!on||++turn%20))return;was=on;el.classList.toggle('on',on);document.querySelector('.stage').classList.toggle('pad',on);if(on){const r=cv.getBoundingClientRect();el.style.bottom=Math.max(8,innerHeight-r.bottom+14)+'px'}}
 return{keys,show,st,get touch(){return touch}}})();
