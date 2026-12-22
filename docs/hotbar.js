/* hotbar.js — snacks, drinks and one-day boosts bought in town go into a 10-slot item bar at the bottom of the screen
   instead of working at once. Use one with the number keys 1 2 3 … 9 0, or tap its slot. Saved with the town state. */
(()=>{if(typeof Town=='undefined'||!Town.menu||typeof Meta=='undefined')return;
const M=Meta.state;M.inv=Array.isArray(M.inv)?M.inv:[];
const save=()=>{try{localStorage.setItem('pcsim_meta',JSON.stringify(M))}catch(e){}};
const item=x=>Town.menu[x.t]&&Town.menu[x.t].items[x.i];
/* usable = costs money, isn't a decoration/permanent upgrade/tool with a condition, and is a one-day boost or food */
const usable=it=>it&&it.p>0&&!it.ok&&!/ถาวร|ตกแต่ง/.test(it.d[0])&&/ทั้งวัน|🍗/.test(it.d[0]+it.n[0]);
const nm=it=>L([it.n[0].replace(/\s*🍗\+\d+/,''),it.n[1].replace(/\s*🍗\+\d+/,'')]);

const bar=document.createElement('div');bar.id='hotbar';bar.setAttribute('role','toolbar');bar.setAttribute('aria-label','Items');const stage=document.querySelector('.stage')||document.body;stage.appendChild(bar);const acts=document.createElement('div');acts.id='acts';stage.appendChild(acts);   /* inside the 3D view, never over the side panel */
function draw(){const v=s.view,on=s.started&&(v=='shop'||v=='bench')&&M.inv.length>0;bar.style.display=on?'':'none';stage.classList.toggle('hasbar',on);   /* shown only once you own something */
 const sig=JSON.stringify([M.inv,s.lang]);if(sig===draw.sig)return;draw.sig=sig;
 bar.innerHTML=Array.from({length:10},(_,k)=>{const x=M.inv[k],it=x&&item(x),key=(k+1)%10;
  return `<button class="hs${it?'':' empty'}" data-k="${k}" ${it?`title="${nm(it)} — ${L(it.d).replace(/ · 🎒.*/,'')}"`:'disabled'} aria-label="${it?nm(it):'empty'} (${key})"><i>${key}</i>${it?`<img alt="" src="${window.ProdPic?ProdPic(it.n[1]):''}"><b>${x.n>1?'×'+x.n:''}</b>`:''}</button>`}).join('')}
bar.addEventListener('click',e=>{const b=e.target.closest('button.hs');if(b&&!b.disabled)use(+b.dataset.k)});

function use(k){const x=M.inv[k],it=x&&item(x);if(!it)return;
 it.go();const f=/🍗\+(\d+)/.exec(it.n[0]);if(f&&typeof Surv!='undefined'){Surv.food=Surv.food+(+f[1]);if(x.t=='ร้านกาแฟ')Surv.hp=Surv.hp+3}
 if(--x.n<=0)M.inv.splice(k,1);save();if(typeof window.save=='function')window.save();
 toast('✨ '+L(['ใช้ ','Used '])+nm(it)+' — '+L(it.d).replace(/ · 🎒.*/,''));if(typeof tone=='function')tone(880,.08,'triangle');draw();if(typeof ui=='function')ui()}

/* buying a usable item stocks it (stacks with the same item) instead of using it */
const ob=Town.buy;
Town.buy=function(i){const t=Town.cur&&Town.cur.type,it=t&&Town.menu[t]&&Town.menu[t].items[i];if(!usable(it))return ob.apply(this,arguments);
 let k=M.inv.findIndex(x=>x.t==t&&x.i==i);if(k<0&&M.inv.length>=10){toast('🎒 '+L(['ช่องของเต็มแล้ว — ใช้ของก่อนนะ','Item bar is full — use something first']));return}
 if(s.money<it.p){toast('💸 '+L(['เงินไม่พอ','Not enough money']));return}
 s.money-=it.p;if(k<0){M.inv.push({t,i,n:1});k=M.inv.length-1}else M.inv[k].n++;save();if(typeof window.save=='function')window.save();
 toast('🎒 '+nm(it)+L([' เข้าช่อง ',' → slot '])+((k+1)%10)+L([' · กดเลขเพื่อใช้',' · press the number to use']));draw();if(typeof ui=='function')ui();if(Town.cur)Town.open(Town.cur)};

/* the menu says the item goes to the bar */
for(const t in Town.menu)(Town.menu[t].items||[]).forEach(it=>{if(usable(it)&&!it.bag){it.bag=1;it.d=[it.d[0]+' · 🎒 เก็บไว้ใช้ทีหลัง',it.d[1]+' · 🎒 kept for later']}});

addEventListener('keydown',e=>{if(!/^[0-9]$/.test(e.key)||e.ctrlKey||e.metaKey||e.altKey||!s.started)return;
 if(/INPUT|TEXTAREA|SELECT/.test(document.activeElement&&document.activeElement.tagName))return;if(document.getElementById('cz')&&document.getElementById('cz').className=='on')return;
 use((+e.key+9)%10)});
setInterval(draw,1000);draw();
window.Hotbar={use,draw,get inv(){return M.inv}}})();
