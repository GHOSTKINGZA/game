/* ui4.js — v4 UI: SVG icons replace emoji, light/dark theme toggle, 8-bit UI sounds, ☰ more menu, money count-up */
const UI4=(()=>{
/* ---- icons: one 2px stroke set on a 24px grid ---- */
const P={
 bike:'<circle cx="6" cy="16" r="4"/><circle cx="18" cy="16" r="4"/><path d="M6 16l3.500-7.500H15L18 16M9.500 8.500L13 16H6M13 16l2-7.500-.8-2.500H17M8 6.500h3"/>',
 pc:'<rect x="3" y="4" width="18" height="12"/><path d="M8 20h8M12 16v4"/>',
 coin:'<circle cx="12" cy="12" r="8"/><path d="M12 7v10M9 9.5h5M9 14.5h5"/>',
 star:'<path class="f" d="M12 3l2.6 6 6.4.5-4.9 4.3 1.5 6.7L12 17l-5.6 3.5 1.5-6.7L3 9.5 9.4 9z"/>',
 target:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="M12 12h.01"/>',
 unlock:'<rect x="5" y="11" width="14" height="9"/><path d="M8 11V7a4 4 0 017.5-2"/>',
 lock:'<rect x="5" y="11" width="14" height="9"/><path d="M8 11V7a4 4 0 018 0v4"/>',
 shop:'<path d="M3 9l2-5h14l2 5zM4 9v11h16V9M9 20v-6h6v6"/>',
 wrench:'<path d="M14.5 5.5a4 4 0 00-5 5L4 16l4 4 5.5-5.5a4 4 0 005-5l-2.5 2.5-2.5-.5-.5-2.5z"/>',
 music:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
 rgb:'<path d="M3 18a9 9 0 0118 0M7 18a5 5 0 0110 0"/>',
 image:'<rect x="3" y="5" width="18" height="14"/><path d="M3 16l5-5 4 4 3-3 6 6"/><circle cx="15.5" cy="9.5" r="1.5"/>',
 mute:'<path d="M4 9h4l5-4v14l-5-4H4zM16 9l5 6M21 9l-5 6"/>',
 vol:'<path d="M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 clip:'<rect x="5" y="4" width="14" height="17"/><path d="M9 3h6v3H9zM8 11h8M8 15h5"/>',
 timer:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
 cash:'<rect x="2" y="6" width="20" height="12"/><circle cx="12" cy="12" r="3"/><path d="M6 9v6M18 9v6"/>',
 gift:'<rect x="4" y="10" width="16" height="10"/><path d="M3 7h18v3H3zM12 7v13M12 7C10 3 6 4 7 7M12 7c2-4 6-3 5 0"/>',
 check:'<path d="M5 12l4 4 10-10"/>',
 plug:'<path d="M9 3v5M15 3v5M6 8h12v4a6 6 0 01-12 0zM12 18v3"/>',
 power:'<path d="M12 3v8M6.3 6.5a8 8 0 1011.4 0"/>',
 box:'<path d="M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10"/>',
 redo:'<path d="M20 12a8 8 0 11-3-6.2M20 4v5h-5"/>',
 undo:'<path d="M4 12a8 8 0 103-6.2M4 4v5h5"/>',
 x:'<path d="M6 6l12 12M18 6L6 18"/>',
 search:'<circle cx="11" cy="11" r="6"/><path d="M16 16l5 5"/>',
 cam:'<rect x="3" y="7" width="13" height="10"/><path d="M16 11l5-3v8l-5-3"/>',
 toy:'<circle cx="12" cy="13" r="7"/><circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M9 15c1.5 1.5 4.5 1.5 6 0"/>',
 walk:'<circle cx="13" cy="4" r="2"/><path d="M10 21l2-6 3 3v3M8 11l4-4 3 3 3 1M12 7l-1 6"/>',
 door:'<path d="M5 21V3h12v18M3 21h18M14 12h.01"/>',
 moon:'<path d="M20 14A8 8 0 019 3a8 8 0 1011 11z"/>',
 sofa:'<path d="M4 11V8a2 2 0 012-2h12a2 2 0 012 2v3M2 11h20v6H2zM4 17v3M20 17v3"/>',
 store:'<rect x="4" y="3" width="16" height="18"/><path d="M8 7h2M14 7h2M8 11h2M14 11h2M10 21v-5h4v5"/>',
 bell:'<path d="M6 16v-5a6 6 0 0112 0v5l2 2H4zM10 21h4"/>',
 pad:'<rect x="2" y="8" width="20" height="10" rx="4"/><path d="M7 11v4M5 13h4M16 12h.01M18 14h.01"/>',
 key:'<rect x="2" y="6" width="20" height="12"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
 parts:'<path d="M4 8h4a2 2 0 114 0h4v4a2 2 0 110 4v4H4z"/>',
 driver:'<path d="M14 4l6 6-3 3-6-6zM11 9l-7 7v4h4l7-7"/>',
 nut:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><circle cx="12" cy="12" r="3"/>',
 hand:'<path d="M8 13V5a1.5 1.5 0 013 0v6M11 10V4a1.5 1.5 0 013 0v7M14 10V5a1.5 1.5 0 013 0v8a7 7 0 01-7 7c-3 0-5-2-6-4l-2-4a1.5 1.5 0 012.6-1.5L8 14"/>',
 card:'<rect x="2" y="5" width="20" height="14"/><path d="M2 10h20M6 15h4"/>',
 bag:'<rect x="5" y="8" width="14" height="13"/><path d="M9 8V6a3 3 0 016 0v2"/>',
 link:'<path d="M10 14a4 4 0 005.6 0l3-3a4 4 0 00-5.6-5.6l-1 1M14 10a4 4 0 00-5.6 0l-3 3a4 4 0 005.6 5.6l1-1"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>',
 bank:'<path d="M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 21h18"/>',
 party:'<path d="M3 21l5-14 9 9zM14 3v2M19 5l-2 2M21 10h-2"/>',
 trophy:'<path d="M7 4h10v5a5 5 0 01-10 0zM7 6H4v2a3 3 0 003 3M17 6h3v2a3 3 0 01-3 3M12 14v4M8 21h8"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 015 .5c0 1.5-2.5 2-2.5 3.5M12 17h.01"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 010 18 14 14 0 010-18"/>',
 play:'<path class="f" d="M7 4l13 8-13 8z"/>',
 back:'<path d="M15 5l-7 7 7 7"/>',
 grad:'<path d="M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5"/>',
 bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
 pen:'<path d="M4 20h4L20 8l-4-4L4 16z"/>',
 save:'<path d="M5 3h11l3 3v15H5zM8 3v6h8V3M8 21v-7h8v7"/>',
 hour:'<path d="M6 3h12M6 21h12M7 3c0 6 10 6 10 9s-10 3-10 9M17 3c0 6-10 6-10 9s10 3 10 9"/>',
 chart:'<path d="M4 4v16h16M8 16l4-5 3 3 5-7"/>',
 spark:'<path d="M12 3v6M12 15v6M3 12h6M15 12h6"/>',
 shade:'<circle cx="12" cy="12" r="9"/><path class="f" d="M12 3a9 9 0 000 18z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',
 screen:'<rect x="3" y="4" width="18" height="12"/><path d="M8 20h8M12 16v4M7 8h6"/>',
 heart:'<path d="M12 20l-7.500-7.300a4.700 4.700 0 016.700-6.600l.8.8.8-.8a4.700 4.700 0 016.700 6.600z"/>',
 clock:'<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>',
 chip:'<rect x="6" y="6" width="12" height="12"/><path d="M10 10h4v4h-4zM9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>',
 board:'<rect x="4" y="3" width="16" height="18"/><path d="M7 6h6v6H7zM16 6v6M7 15h10M7 18h6"/>',
 ram:'<path d="M2 8h20v8H2zM5 16v2M9 16v2M15 16v2M19 16v2M6 11h2M11 11h2M16 11h2"/>',
 fan:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="1.500"/><path d="M12 10.500C12 7 13 5.500 15.500 5.500M13.500 12c3.500 0 5 1 5 3.500M12 13.500c0 3.500-1 5-3.500 5M10.500 12c-3.500 0-5-1-5-3.500"/>',
 tower:'<rect x="6" y="3" width="12" height="18"/><path d="M9 7h6M9 10h6M12 16h.01"/>',
 cloud:'<path d="M7 18a4 4 0 010-8 5.500 5.500 0 0110.600-1A4.500 4.500 0 0117 18z"/>',
 tools:'<rect x="3" y="9" width="18" height="11"/><path d="M8 9V5h8v4M3 14h18M10 13v3M14 13v3"/>',
 bulb:'<path d="M9 18h6M10 21h4M8.500 15a6 6 0 117 0c-.6.5-.5 1.500-.5 3h-6c0-1.500.1-2.500-.5-3z"/>',
 eye:'<path d="M2 12c3-5 6.500-7 10-7s7 2 10 7c-3 5-6.500 7-10 7s-7-2-10-7z"/><circle cx="12" cy="12" r="3"/>',
 phone:'<rect x="7" y="2.500" width="10" height="19"/><path d="M11 18.500h2"/>',
 crown:'<path d="M3 8l4.500 4L12 5l4.500 7L21 8l-2 11H5z"/>',
 cup:'<path d="M5 8h12v7a4 4 0 01-4 4H9a4 4 0 01-4-4zM17 10h2a2 2 0 010 5h-2M9 3v2M13 3v2"/>',
 tree:'<path d="M12 3l6 8h-3l4 6H5l4-6H6zM12 17v4"/>',
 mouse:'<rect x="7" y="3" width="10" height="18" rx="5"/><path d="M12 7v3"/>',
 warn:'<path d="M12 3.500L22 20H2zM12 10v4M12 17h.01"/>',
 compass:'<circle cx="12" cy="12" r="9"/><path class="f" d="M15.500 8.500l-2 5-5 2 2-5z"/>',
 kid:'<circle cx="12" cy="13" r="7"/><path d="M12 6c0-2 1.500-3 3-3M9.500 12h.01M14.500 12h.01M9.500 15.500c1.500 1.300 3.500 1.300 5 0"/>',
 up:'<path d="M12 20V5M6 11l6-6 6 6"/>',down:'<path d="M12 4v15M6 13l6 6 6-6"/>',plus:'<path d="M12 5v14M5 12h14"/>',
 bowl:'<path d="M3 11h18a9 9 0 01-6 8H9a9 9 0 01-6-8zM8 7c0-1.500 1.500-1.500 1.500-3M13 7c0-1.500 1.500-1.500 1.500-3"/>',
 fire:'<path d="M12 3c1 4 6 6 6 11a6 6 0 01-12 0c0-2 1-3.500 2-4.500 0 2 1 3 2 3 1-2 0-6 2-9.500z"/>'};
const svg=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
/* emoji → icon; anything unmapped stays as text */
const E={'💛':'heart','❤':'heart','💔':'heart','🕒':'clock','⏱':'timer','🌇':'sun','🧠':'chip','🟩':'board','📟':'ram','🌀':'fan','🌬':'fan','💨':'fan','🏗':'tower','🗄':'tower','☁':'cloud','📴':'cloud','🧰':'tools','💡':'bulb','👀':'eye','📱':'phone','👑':'crown','☕':'cup','🎄':'tree','🖱':'mouse','📸':'cam','🔄':'redo','🪄':'spark','⚠':'warn','🧭':'compass','👶':'kid','👍':'check','✔':'check','🎁':'gift','⬆':'up','⬇':'down','➕':'plus','🍱':'bowl','🍗':'bowl','🍽':'bowl','🔥':'fire','🔈':'vol','🦆':'help','🚲':'bike','↶':'undo','🖥️':'pc','🖥':'screen','💰':'coin','⭐':'star','🎯':'target','🔓':'unlock','🔒':'lock','🏪':'shop','🔧':'wrench','🛠':'wrench','🎵':'music','🌈':'rgb','🖼':'image','🔇':'mute','🔊':'vol','☰':'menu','📋':'clip','⏳':'timer','⌛':'hour','💵':'cash','🆓':'gift','✅':'check','🔌':'plug','⏻':'power','📦':'box','↺':'redo','✖':'x','✕':'x','🔍':'search','🎥':'cam','🧸':'toy','🚶':'walk','🚪':'door','🌙':'moon','🛋':'sofa','🏬':'store','🔔':'bell','🎮':'pad','🕹':'pad','⌨':'key','🧩':'parts','🪛':'driver','🔩':'nut','✋':'hand','💳':'card','🎒':'bag','🔗':'link','🙋':'user','🏦':'bank','🎉':'party','🏆':'trophy','⚙':'gear','❓':'help','🌐':'globe','▶':'play','⬅':'back','🎓':'grad','⚡':'bolt','📝':'pen','💾':'save','📈':'chart','✨':'spark','🪚':'spark','🎉':'party','🌑':'shade','💸':'cash','🚦':'bell','☀':'sun','☀️':'sun','🌇':'sun','🌃':'moon','👤':'user','⏱':'timer','🥇':'trophy','🥈':'trophy','🥉':'trophy','🔨':'wrench','👉':'play'};
const RX=new RegExp('('+Object.keys(E).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')\\uFE0F?','g');
const RX1=new RegExp(RX.source);
const ROOTS=['hd','side','cams','tray','menu','cz','dock','idle','step','more','toast','hud2','act','surv'];
function swap(root){const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentNode;return !p||p.closest('select,option,textarea,svg,.noic')||!RX1.test(n.nodeValue)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}}),list=[];
 while(w.nextNode())list.push(w.currentNode);
 /* touch: long-press an icon button to see its name; first bench visit shows a one-time tip */
 if(!window.__tip4){window.__tip4=1;let tm,tip;const show=b=>{const t=b.getAttribute('aria-label')||b.title;if(!t)return;tip=tip||document.body.appendChild(Object.assign(document.createElement('div'),{id:'tip4'}));tip.textContent=t;tip.classList.add('on');const r=b.getBoundingClientRect();tip.style.left=Math.max(8,Math.min(innerWidth-8-tip.offsetWidth,r.left+r.width/2-tip.offsetWidth/2))+'px';tip.style.top=Math.max(8,r.top-40)+'px'};
  document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('#cams button');if(!b||e.pointerType=='mouse')return;tm=setTimeout(()=>{b.dataset.lp=1;show(b)},420)});
  const end=()=>{clearTimeout(tm);setTimeout(()=>tip&&tip.classList.remove('on'),900)};['pointerup','pointercancel'].forEach(t=>document.addEventListener(t,end));
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#cams button');if(b&&b.dataset.lp){delete b.dataset.lp;e.stopPropagation();e.preventDefault()}},true);}
 /* bench toolbar buttons show only their icon: keep the words as the accessible name + tooltip */
 root.querySelectorAll&&root.querySelectorAll('#cams button:not(.big):not([aria-label])').forEach(b=>{const t=b.textContent.trim();if(t){b.setAttribute('aria-label',t);if(!b.title)b.title=t}});
 list.forEach(n=>{RX.lastIndex=0;const f=document.createElement('span');f.innerHTML=n.nodeValue.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]).replace(RX,(m,k)=>svg(E[k]));n.replaceWith(...f.childNodes)})}
/* left panel can be folded to a single button; the choice is remembered */
const fold={vs:false,vb:true},FK={vs:'pcsim2_fold',vb:'pcsim2_foldb'},fv=()=>s.view=='bench'?'vb':'vs';for(const v in FK)try{const x=localStorage[FK[v]];if(x)fold[v]=x=='1'}catch(e){}   /* the bench starts folded: the case needs the room */
function foldBtn(){const e=document.getElementById('side');if(!e||!e.childElementCount)return;e.classList.toggle('fold',fold[fv()]);
 if(e.querySelector(':scope>.sfold'))return;const b=document.createElement('button');b.type='button';b.className='sfold';
 const paint=()=>{const th=s.lang!='en',folded=fold[fv()];b.textContent=folded?(s.view=='bench'?(th?'📋 ข้อมูลงาน':'📋 Job info'):th?'▸ แสดงแผง':'▸ Show panel'):'▾';b.setAttribute('aria-label',folded?b.textContent:th?'ซ่อนแผง':'Hide panel');b.setAttribute('aria-expanded',!folded);swap(b)};
 b.onclick=()=>{foldPanel();paint()};paint();e.prepend(b)}
function foldPanel(){const v=fv(),f=fold[v]=!fold[v];try{localStorage[FK[v]]=f?'1':'0'}catch(x){}const e=document.getElementById('side');e.classList.toggle('fold',f);if(v=='vs'&&typeof ui=='function')ui();if(!f&&innerWidth<900)e.scrollIntoView({block:'nearest'})}   /* there it lies under the picture */
let busy=false;const mo=new MutationObserver(ms=>{if(busy)return;busy=true;const seen=new Set();ms.forEach(m=>{const r=m.target.nodeType==1?m.target:m.target.parentNode;if(r&&!seen.has(r)){seen.add(r);swap(r)}});foldBtn();mo.takeRecords();busy=false});
function watch(){ROOTS.forEach(id=>{const e=document.getElementById(id);if(e){swap(e);mo.observe(e,{childList:true,subtree:true,characterData:true})}});foldBtn()}
/* ---- theme: auto | dark | light, saved; html[data-theme] holds the resolved value ---- */
const TK='pcsim2_theme',mq=matchMedia('(prefers-color-scheme: light)');
let pref=(()=>{try{return localStorage.getItem(TK)||'auto'}catch(e){return 'auto'}})();
const resolve=()=>pref=='auto'?(mq.matches?'light':'dark'):pref;
function applyTheme(){document.documentElement.dataset.theme=resolve()}
function setTheme(v){pref=v;try{localStorage.setItem(TK,v)}catch(e){}applyTheme();if(typeof Menu!='undefined')Menu.refresh()}
mq.addEventListener?mq.addEventListener('change',applyTheme):mq.addListener(applyTheme);
applyTheme();
const themeHTML=()=>`<label>${L(['ธีมหน้าจอ','Theme'])}<span class="seg th3">${[['auto',['ตามเครื่อง','Auto']],['dark',['มืด','Dark']],['light',['สว่าง','Light']]].map(([k,n])=>`<button class="${pref==k?'on':''}" onclick="UI4.setTheme('${k}')">${L(n)}</button>`).join('')}</span></label>`;
/* ---- 8-bit UI sounds ---- */
const blip=()=>{if(typeof tone=='function')tone(1046,.035,'square',.025)};
const coin=()=>{if(typeof tone=='function'){tone(988,.07,'square',.04);tone(1319,.18,'square',.04,.07)}};
const fanfare=()=>{if(typeof tone=='function')[523,659,784,1046].forEach((f,i)=>tone(f,i==3?.3:.09,'square',.04,i*.09))};
addEventListener('pointerdown',e=>{if(e.target.closest('button:not(:disabled),.it,.cust,.pills label'))blip()},true);
/* ---- ☰ more menu in the top bar ---- */
let more=false;
function toggleMore(v){more=v==null?!more:v;if(typeof ui=='function')ui()}
addEventListener('pointerdown',e=>{if(more&&!e.target.closest('#more,.morebtn'))toggleMore(false)});
addEventListener('keydown',e=>{if(e.key=='Escape'&&more)toggleMore(false)});
/* ---- end-of-job card: stars pop one at a time, money counts up ---- */
const starsHTML=n=>`<div class="stars4" aria-label="+${n} stars">${Array.from({length:Math.max(3,n)},(_,i)=>`<span class="${i<n?'on':''}" style="animation-delay:${.25+i*.28}s">${svg('star')}</span>`).join('')}</div>`;
function countUp(el,to,ms=900){if(!el)return;const t0=performance.now(),fmt=v=>typeof baht=='function'?baht(v):Math.round(v);const step=t=>{const k=Math.min(1,(t-t0)/ms),e=1-Math.pow(1-k,3);el.textContent=fmt(Math.round(to*e/10)*10||0);if(k<1)requestAnimationFrame(step);else{el.textContent=fmt(to);coin()}};requestAnimationFrame(step)}
document.readyState=='loading'?addEventListener('DOMContentLoaded',watch):watch();
return{svg,setTheme,themeHTML,toggleMore,foldPanel,get folded(){return fold[fv()]},get more(){return more},starsHTML,countUp,coin,fanfare,swap}})();
