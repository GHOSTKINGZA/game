/* ui7.js — "keycap" look: the interface is a keyboard and a till display lying on the picture (colours and places: ui7.css).
   html[data-ui] = key | cozy; everything here and in ui7.css works only for "key", so switching back is one attribute (Settings › General). */
window.UI7=(()=>{
const KEY='pcsim2_ui',H=document.documentElement,app=document.querySelector('.app'),mk=id=>app.appendChild(Object.assign(document.createElement('div'),{id})),lcd=mk('lcd7'),nav=mk('nav7'),mini=mk('mini7');
H.dataset.ui=(()=>{try{return localStorage[KEY]=='cozy'?'cozy':'key'}catch(e){return 'key'}})();
const on=()=>H.dataset.ui=='key',set=(e,h)=>{if(e._h!==h){e._h=h;e.innerHTML=h}},walking=()=>!!(s.view=='bench'?Deco.walking:Shop.pov);
function pick(v){H.dataset.ui=v;try{localStorage[KEY]=v}catch(e){}book(0);ui();Menu.refresh()}
const html=()=>`<label>${L(['หน้าตาเกม','Look'])}<span class="seg th3">${[['key',['คีย์แคป','Keycaps']],['cozy',['แบบเดิม','Classic']]].map(([k,n])=>`<button class="${H.dataset.ui==k?'on':''}" onclick="UI7.pick('${k}')">${L(n)}</button>`).join('')}</span></label>`;
/* the shop book: side panel + camera buttons, open only when asked for */
function book(v){v?H.dataset.book='1':delete H.dataset.book;if(on())$('side').classList.toggle('fold',!v)}
const GO={shop(){if(Shop.pov)Shop.togglePOV();setView('shop')},bench(){setView('bench')},walk(){if(s.view=='bench')Deco.walking?Deco.walkStop():Deco.walkStart();else Shop.togglePOV()},book(){return !H.dataset.book},pc(){PC.open()}};
function go(k){const v=GO[k]();book(v===true);ui();draw()}
[nav,mini].forEach(e=>e.addEventListener('click',ev=>{const b=ev.target.closest('button');if(b)go(b.dataset.k)}));
const keyb=(k,ic,n,cls,no,em)=>`<button data-k="${k}" class="${cls}"${cls=='on'?' aria-pressed="true"':''}>${no?`<kbd>${no}</kbd>`:''}${UI4.svg(ic)}<span>${L(n)}</span><u>${L(n.slice(2).length?n.slice(2):n)}</u>${em?`<em>${em}</em>`:''}</button>`;
const plain=n=>L(n).replace(/^[^\p{L}]+/u,'');
const mmss=t=>{t=Math.max(0,Math.ceil(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
function draw(){want=room();if(!on()||!s.started)return;const b=s.view=='bench',j=s.job,w=walking(),bk=!!H.dataset.book,n=Shop.queue().filter(p=>p.ready).length,left=(20-s.clock)*30,day=`${L(['วันที่','Day'])} ${s.day}`;
 if(w)H.dataset.walk='1';else delete H.dataset.walk;
 set(lcd,b&&j?`<span>${j.mode=='shop'?L(['งาน','Job: '])+plain(j.cust.name):j.mode=='budget'?L(['จัดตามงบ','To budget']):L(['ประกอบฟรี','Free build'])}</span><b>${j.left!=null&&!s.booted?`${L(['เหลือ','Left'])} ${mmss(j.left)}`:j.mode=='budget'?baht(j.wallet):baht(s.money)}</b>${j.left!=null&&!s.booted?`<span>${baht(s.money)}</span>`:''}`
  :`<b>${baht(s.money)}</b><span><i>${day}</i><i>${Shop.hhmm}</i><i>${s.open?left>0?L(['ปิดใน ','closes in '])+mmss(left):L(['หมดเวลา','time is up']):L(['ร้านปิดแล้ว','shop closed'])}</i></span>`);
 set(nav,b&&j&&!w?'':keyb('shop','shop',['หน้าร้าน','Shop','ร้าน','Shop'],!b&&!w?'on':'',1,b?n:0)+keyb('bench','wrench',['โต๊ะประกอบ','Bench','ประกอบ','Bench'],b&&!w?'on':'',2)+keyb('walk','walk',b?['เดินในห้อง','Walk around','เดิน','Walk']:['เดินในเมือง','Walk','เดิน','Walk'],w?'on':'',3)+keyb('book','clip',['สมุดร้าน','Shop book','สมุดร้าน','Book'],bk?'on':'',4));
 set(mini,b&&j&&!w?keyb('book','clip',['ใบงาน','Job sheet'],bk?'on':'')+keyb('shop','shop',['หน้าร้าน','Shop'],'',0,n)+(s.pw?keyb('pc','screen',['หน้าจอ','Screen'],''):''):'');
 H.style.setProperty('--mini',(mini.offsetWidth?mini.offsetWidth+8:0)+'px')}
/* on the bench the picture fills the screen but its middle is the free part between the displays and the trays: the case is framed there, with more of the room around it */
let want=null,cur=null,sig='';
const upright=matchMedia('(max-width:899px) and (orientation:portrait)');
function room(){const t=document.querySelector('#tray .tabs');if(!on()||s.view!='bench'||!s.job||Deco.walking||!t)return null;const w=cvW,h=cvH,st=$('step'),sb=st.offsetTop+st.offsetHeight;if(upright.matches)return[0,sb,w,Math.max(200,h-150-sb)];
 const l=lcd.getBoundingClientRect(),b=t.getBoundingClientRect(),y=Math.max(l.bottom,sb-16);return[l.right,y,w-l.right-10,Math.max(160,b.top-y)]}
function frame(w,h){const t=want||[0,0,w,h];cur=want&&cur?cur.map((v,i)=>Math.abs(t[i]-v)<.5?t[i]:v+(t[i]-v)*.16):t;const k=cur.join()+','+w+','+h;if(k==sig)return;sig=k;
 cam.aspect=cur[2]/cur[3];want?cam.setViewOffset(cur[2],cur[3],-cur[0],-cur[1],w,h):cam.clearViewOffset()}
/* what the amber key does in the shop (helper.js draws it, the same key as on the bench) */
function next(){const q=Shop.queue(),r=q.find(p=>p.ready),j=s.job;
 if(j)return{e:'🔧',t:s.booted?L(['ไปส่งงาน','Hand it over']):L(['ไปประกอบเครื่อง','Go build it']),sub:j.mode=='shop'?L(['งานของ','Job for '])+plain(j.cust.name):'',f:()=>go('bench')};
 if(r)return{e:'🙋',t:L(['คุยกับลูกค้า','Talk to the customer']),sub:`<b>${plain(r.cu.name)} ${L(['มาถึงร้านแล้ว','is here'])}</b>${L(K.uses[r.cu.use].n)} ${L(['งบ','budget'])} ${baht(r.cu.budget)}`,f:()=>talk(r)};
 if(!s.open)return{e:'🔓',t:L(['เปิดร้าน','Open the shop']),f:()=>Shop.toggleOpen()};
 return{e:'🔔',t:L(['เรียกลูกค้า','Call a customer']),sub:q.length?L(['มีลูกค้ากำลังเดินมา','Someone is on the way']):'',f:()=>callCustomer()}}
/* number keys: 1–4 change place, or pick a tool on the bench; with the bag open they still use what is in it (hotbar.js) */
const top_=e=>{const r=e&&e.getBoundingClientRect();return !!r&&r.width>0&&e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))};
addEventListener('keydown',e=>{if(!on()||!s.started||e.repeat||e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||document.querySelector('#hotbar .pop'))return;
 const m=/^(?:Digit|Numpad)(\d)$/.exec(e.code),z=e.code=='KeyZ';if(!m&&!z)return;const n=m?+m[1]:0,navK=nav.querySelectorAll('button')[n-1],tools=document.querySelectorAll('#tray .tools .tl');
 if(top_(nav.firstChild)){if(!m)return;if(navK)navK.click()}else if(top_(tools[0])){if(z)Guide.undo();else if(tools[n-1])trayPick(tools[n-1].dataset.id)}else return;
 e.preventDefault();e.stopImmediatePropagation()},true);
const _u=window.ui;window.ui=function(){const r=_u.apply(this,arguments);draw();return r};
const _v=window.setView;window.setView=function(){book(0);return _v.apply(this,arguments)};
setInterval(draw,250);book(0);
return{pick,html,next,book,frame,get on(){return on()}}})();
