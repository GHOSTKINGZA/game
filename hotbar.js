/* hotbar.js — snacks, drinks and one-day boosts bought in town go into the bag (one button in the corner)
   instead of working at once. Use one with the number keys 1 2 3 … 9 0, or open the bag and tap it. Saved with the town state. */
(()=>{if(typeof Town=='undefined'||!Town.menu||typeof Meta=='undefined')return;
const M=Meta.state;M.inv=Array.isArray(M.inv)?M.inv:[];
const save=()=>{try{localStorage.setItem('pcsim_meta',JSON.stringify(M))}catch(e){}};
const item=x=>Town.menu[x.t]&&Town.menu[x.t].items[x.i];
/* usable = costs money, isn't a decoration/permanent upgrade/tool with a condition, and is a one-day boost or food */
const usable=it=>it&&it.p>0&&!it.ok&&!/ถาวร|ตกแต่ง/.test(it.d[0])&&/ทั้งวัน|🍗/.test(it.d[0]+it.n[0]);
const nm=it=>L([it.n[0].replace(/\s*🍗\+\d+/,''),it.n[1].replace(/\s*🍗\+\d+/,'')]);

const bar=document.createElement('div');bar.id='hotbar';const stage=document.querySelector('.stage')||document.body;stage.appendChild(bar);const acts=document.createElement('div');acts.id='acts';stage.appendChild(acts);   /* inside the 3D view, never over the side panel */
let open=false;
/* one small button; the things inside show only while it is open */
function draw(){const v=s.view,on=s.started&&(v=='shop'||v=='bench')&&M.inv.length>0;bar.style.display=on?'':'none';if(!on)open=false;   /* shown only once you own something */
 const sig=JSON.stringify([M.inv,s.lang,open]);if(sig===draw.sig)return;draw.sig=sig;const fx=it=>L(it.d).replace(/ · 🎒.*/,'');
 bar.innerHTML=(open?`<div class="pop" role="menu">${M.inv.map((x,k)=>{const it=item(x);return it?`<button class="hs" role="menuitem" data-k="${k}"><img alt="" src="${window.ProdPic?ProdPic(it.n[1]):''}"><span>${nm(it)}${x.n>1?' ×'+x.n:''}<small>${fx(it)}</small></span><i>${(k+1)%10}</i></button>`:''}).join('')}</div>`:'')
  +`<button class="bag" aria-expanded="${open}" aria-label="${L(['กระเป๋า','Bag'])}"><em>🎒</em>${L(['กระเป๋า','Bag'])}<b>${M.inv.reduce((n,x)=>n+x.n,0)}</b></button>`}
const toggle=v=>{open=v;draw()};
bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.className=='hs'){open=false;use(+b.dataset.k);draw()}else toggle(!open)});
addEventListener('pointerdown',e=>{if(open&&!bar.contains(e.target))toggle(false)},true);

function use(k){const x=M.inv[k],it=x&&item(x);if(!it)return;
 it.go();const f=/🍗\+(\d+)/.exec(it.n[0]);if(f&&typeof Surv!='undefined'){Surv.food=Surv.food+(+f[1]);if(x.t=='ร้านกาแฟ')Surv.hp=Surv.hp+3}
 if(--x.n<=0)M.inv.splice(k,1);save();if(typeof window.save=='function')window.save();
 toast('✨ '+L(['ใช้ ','Used '])+nm(it)+' — '+L(it.d).replace(/ · 🎒.*/,''));if(typeof tone=='function')tone(880,.08,'triangle');draw();if(typeof ui=='function')ui()}

/* buying a usable item stocks it (stacks with the same item) instead of using it */
const ob=Town.buy;
Town.buy=function(i){const t=Town.cur&&Town.cur.type,it=t&&Town.menu[t]&&Town.menu[t].items[i];if(!usable(it))return ob.apply(this,arguments);
 let k=M.inv.findIndex(x=>x.t==t&&x.i==i);if(k<0&&M.inv.length>=10){toast('🎒 '+L(['กระเป๋าเต็มแล้ว — ใช้ของก่อนนะ','Your bag is full — use something first']));return}
 if(s.money<it.p){toast('💸 '+L(['เงินไม่พอ','Not enough money']));return}
 s.money-=it.p;if(k<0){M.inv.push({t,i,n:1});k=M.inv.length-1}else M.inv[k].n++;save();if(typeof window.save=='function')window.save();
 toast('🎒 '+nm(it)+L([' อยู่ในกระเป๋าแล้ว · แตะกระเป๋า หรือกดเลข ',' is in your bag · tap the bag or press '])+((k+1)%10)+L([' เพื่อใช้',' to use it']));draw();if(typeof ui=='function')ui();if(Town.cur)Town.open(Town.cur)};

/* the menu says the item goes to the bar */
for(const t in Town.menu)(Town.menu[t].items||[]).forEach(it=>{if(usable(it)&&!it.bag){it.bag=1;it.d=[it.d[0]+' · 🎒 เก็บไว้ใช้ทีหลัง',it.d[1]+' · 🎒 kept for later']}});

addEventListener('keydown',e=>{if(!/^[0-9]$/.test(e.key)||e.ctrlKey||e.metaKey||e.altKey||!s.started)return;
 if(/INPUT|TEXTAREA|SELECT/.test(document.activeElement&&document.activeElement.tagName))return;if(document.getElementById('cz')&&document.getElementById('cz').className=='on'||Menu.isOpen||PC.isOpen)return;
 use((+e.key+9)%10)});
setInterval(draw,1000);draw();
window.Hotbar={use,draw,get inv(){return M.inv}}})();
