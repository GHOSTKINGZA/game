/* ui5.js — จอสะอาดขึ้น + กดปุ่มแล้วมีเอฟเฟกต์ (คลื่นแสง เด้ง เสียงคลิก ประกายบนปุ่มหลัก สั่นเบาๆ บนมือถือ)
   Less clutter on screen and juicy button presses. Pure CSS + one delegated listener, nothing per frame. */
(()=>{
const css=document.createElement('style');css.textContent=`
/* ---------- กดปุ่ม ---------- */
html body button,html body .it,html body .cust,html body .ioc,html body .cabl li{transition:transform .14s cubic-bezier(.3,1.7,.5,1),filter .15s,box-shadow .15s}
html body button:hover:not(:disabled),html body .cabl li:hover{filter:brightness(1.07)}
html body .prs5{transform:scale(.92)!important;filter:brightness(.94)!important}
.rp5{position:absolute;inset:0;border-radius:inherit;overflow:hidden;pointer-events:none}
.rp5 i{position:absolute;border-radius:50%;background:radial-gradient(circle,#fff 0,#ffffffa0 35%,#ffffff00 70%);transform:translate(-50%,-50%) scale(0);opacity:.7;animation:rp5 .55s ease-out forwards}
@keyframes rp5{to{transform:translate(-50%,-50%) scale(1);opacity:0}}
.sp5{position:fixed;z-index:999;width:7px;height:7px;border-radius:50%;pointer-events:none;animation:sp5 .55s cubic-bezier(.2,.8,.3,1) forwards}
@keyframes sp5{to{transform:translate(var(--dx),var(--dy)) scale(.2);opacity:0}}
/* ปุ่มหลักมีแสงวิ่งผ่านเป็นระยะ ชวนกด */
html body button.go:not(:disabled){overflow:hidden}
html body button.go:not(:disabled)::after{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 35%,#ffffff55 50%,transparent 65%);transform:translateX(-130%);animation:sh5 4.5s ease-in-out infinite;pointer-events:none}
@keyframes sh5{55%,100%{transform:translateX(130%)}}
html body button.go{position:relative}
/* ---------- แจ้งเตือน: เล็กลง เด้งเข้า ---------- */
html body #toast{font-size:13px;padding:6px 16px;max-width:min(560px,92vw);line-height:1.35}
html body #toast.on{animation:tp5 .35s cubic-bezier(.3,1.6,.5,1)}
@keyframes tp5{from{transform:translate(-50%,-14px) scale(.9);opacity:0}}
/* ---------- แผงข้าง: โปร่งขึ้น ชิดขึ้น ---------- */
html body #side{gap:7px;padding:8px;background:color-mix(in srgb,var(--p) 86%,transparent);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
html body #side .sec{padding:6px 8px}html body #side .sec summary h3{margin:0}
html body .qa5{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
html body .qa5 button{display:flex;flex-direction:column;align-items:center;gap:2px;padding:7px 4px;font-size:12px;line-height:1.15;min-height:0}
html body .qa5 button b{font-size:20px;line-height:1}
html body .up4{padding:6px 8px;font-size:13px}
/* ---------- หลอดเลือด/อาหาร: เล็กลง ---------- */
html body #surv{gap:3px}html body #surv .b{padding:2px 7px 2px 5px;font-size:11px;gap:5px}html body #surv .t{width:72px;height:7px}
html body #surv .order{padding:3px 9px;font-size:11px}
/* ---------- มือถือ ---------- */
@media(max-width:560px){
 html body #hd .nav .nl{display:none}html body #hd .nav button{padding:6px 12px;font-size:18px}
 html body #toast{top:calc(env(safe-area-inset-top,0px) + 6px);font-size:12px}
 html body #surv{right:auto;left:8px;top:8px;bottom:auto;align-items:flex-start}
 html body .qa5 button{font-size:11px}
}`;document.head.appendChild(css);

/* ---------- เอฟเฟกต์ตอนกด (delegated: ใช้ได้กับปุ่มที่สร้างใหม่ทุกครั้งที่ ui() วาดใหม่) ---------- */
const SEL='button,.it,.cust,.ioc,.cabl li',COLS=['#fde047','#4ade80','#38bdf8','#f472b6','#fb923c'];
let last=0;
addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest(SEL);if(!b||b.disabled||b.closest('#pad'))return;
 b.classList.add('prs5');const up=()=>{b.classList.remove('prs5');removeEventListener('pointerup',up,true);removeEventListener('pointercancel',up,true)};addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true);
 if(getComputedStyle(b).position=='static')b.style.position='relative';
 const r=b.getBoundingClientRect(),w=document.createElement('span'),i=document.createElement('i'),d=Math.max(r.width,r.height)*2.2;w.className='rp5';
 i.style.cssText=`left:${e.clientX-r.left}px;top:${e.clientY-r.top}px;width:${d}px;height:${d}px`;w.appendChild(i);b.appendChild(w);setTimeout(()=>w.remove(),600);
 const now=performance.now();if(now-last>45){last=now;try{if(typeof tone=='function'){tone(b.classList.contains('go')?990:760,.035,'triangle',.028);tone(1320,.03,'sine',.012,.025)}}catch(_){}}
 if(navigator.vibrate&&e.pointerType=='touch')try{navigator.vibrate(8)}catch(_){}
 if(b.classList.contains('go')){for(let k=0;k<7;k++){const s=document.createElement('i'),a=Math.random()*Math.PI*2,v=26+Math.random()*30;s.className='sp5';
  s.style.cssText=`left:${e.clientX-3}px;top:${e.clientY-3}px;background:${COLS[k%COLS.length]};--dx:${Math.cos(a)*v}px;--dy:${Math.sin(a)*v-10}px`;document.body.appendChild(s);setTimeout(()=>s.remove(),600)}}},true);
})();
