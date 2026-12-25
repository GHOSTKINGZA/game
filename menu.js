/* menu.js — เมนูหลักแบบเกม: เล่น / ตั้งค่า / วิธีเล่น  (กด Esc เพื่อเปิดระหว่างเล่น) */
/* a button drawn as a keyboard key: k = extra classes, name and an optional second line of print */
const key=(k,run,ic,name,sub)=>`<button class="key ${k}" onclick="${run}"><span class="cap">${ic?`<span class="e">${ic}</span>`:''}<span class="n">${L(name)}${sub?`<small>${L(sub)}</small>`:''}</span></span></button>`;
const Menu=(()=>{
let page='main',tab='gfx';
const el=()=>$('menu'),isOpen=()=>el().classList.contains('on');
function show(p='main'){page=p;render();el().className='on'}
function hide(){el().className='';el().innerHTML='';ui()}
function play(){hide();startScreen()}
function back(){page='main';render()}
function render(){let body;
 if(page=='settings'){const t=(k,n)=>`<button class="${tab==k?'on':''}" onclick="Menu.tab('${k}')">${n}</button>`;
  body=`<h2>⚙ ${L(['ตั้งค่า','Settings'])}</h2><div class="tabs3">${t('gfx','🖥 '+L(['ภาพ','Graphics']))}${t('audio','🔊 '+L(['เสียง','Audio']))}${t('general','🧩 '+L(['ทั่วไป','General']))}</div>
  <div class="spane">${Settings.html(tab=='gfx'?'':tab)}</div><button class="mback" onclick="Menu.back()">⬅ ${L(['กลับ','Back'])}</button>`}
 else if(page=='help'){const li=a=>`<li>${L(a)}</li>`;
  body=`<h2>❓ ${L(['วิธีเล่น','How to play'])}</h2><ol class="help">
  ${li(['รอลูกค้าเดินเข้าร้าน แล้วคลิกที่ตัวลูกค้าเพื่อคุยและรับงาน','Wait for customers to walk in, click one to take the job'])}
  ${li(['กด ☰ เพื่อเดินเอง ขี่จักรยาน ดูหน้าร้าน เรียกลูกค้า หรือเปิดแผงร้าน','Press ☰ to walk, ride the bike, see the storefront, call a customer or open the shop panel'])}
  ${li(['จัดสเปคให้อยู่ในงบ และตรงค่ายที่ลูกค้าอยากได้ (Intel / AMD / NVIDIA / Radeon)','Pick parts within budget and the brands they want'])}
  ${li(['ที่โต๊ะประกอบ: ถอดแผงข้าง → คลิกชิ้นส่วนในถาด → คลิกกรอบที่เรืองแสงในเคส','At the bench: remove the panel → pick a part → click its glowing outline'])}
  ${li(['เลือกไขควง 🪛 แล้วกดค้างที่รูสกรู · เสียบสายไฟจากพอร์ตที่กะพริบ','Use the 🪛 and hold on screws · drag cables from the pulsing ports'])}
  ${li(['กดเปิดเครื่อง ถ้าผ่าน POST จะเข้าเดสก์ท็อปได้ แล้วส่งมอบรับเงิน','Power on, pass POST, then deliver and get paid'])}
  ${li(['ลูกเล่นบนโต๊ะ: เป็ดยางให้คำใบ้ · แก้วกาแฟทำให้ขันสกรูเร็วขึ้น · โคมไฟ · ถ่ายรูป · หมุนโชว์ · ดูลมในเคส','Desk toys: the duck gives hints · coffee speeds up screws · lamp · photo · turntable · airflow view'])}
  </ol><button class="mback" onclick="Menu.back()">⬅ ${L(['กลับ','Back'])}</button>`}
 else if(page=='online')body=Online.page();
 else if(page=='room')body=Room.page();
 else body=`<div class="board"><h1 class="sgn" aria-label="PC BUILD SIMULATOR 3D"><b data-t="PC BUILD" aria-hidden="true">PC BUILD</b><i data-t="SIMULATOR 3D" aria-hidden="true">SIMULATOR 3D</i></h1><span class="tag">${L(['ร้าน .COM','.COM PC Shop'])}</span></div>
  <div class="desk"><div class="keybd">${s.started?key('go','Menu.hide()','▶',['เล่นต่อ','Resume'])+key('wide','Menu.play()','🏪',['เลือกโหมด หรือเริ่มใหม่','Modes, or a new game']):key('go','Menu.play()','▶',['เล่น','Play'])}
  ${key('wide',"Menu.show('online')",'🌐',['ออนไลน์','Online'],['อันดับ แบบประเมิน และเซฟ','Ranks, survey and saves'])}
  ${key('wide',"Menu.show('room')",'👥',['เล่นกับเพื่อน','Play with friends'],['สร้างห้อง หรือใส่รหัส 4 หลัก','Open a room, or type a 4-digit code'])}
  ${key('',"Menu.show('settings')",'⚙',['ตั้งค่า','Settings'])}${key('',"Menu.show('help')",'❓',['วิธีเล่น','How to play'])}${key('',"s.lang=s.lang=='th'?'en':'th';save();Menu.refresh();ui();renderDock()",'🌐',['English','ภาษาไทย'])}</div>
  ${Online.menuNote()}<small class="ver">v3.3 · ${L(['คุณภาพภาพ','Graphics'])}: ${L({low:['ต่ำ','Low'],medium:['ปานกลาง','Medium'],high:['สูง','High'],custom:['กำหนดเอง','Custom']}[Settings.st.q])}</small></div>`;
 const keep=el().querySelector('.spane'),top=keep?keep.scrollTop:0;
 el().innerHTML=`<div class="mm ${page}">${body}</div>`;const sp=el().querySelector('.spane');if(sp)sp.scrollTop=top}
const refresh=()=>{if(isOpen())render()};
addEventListener('keydown',e=>{if(e.code=='KeyF'&&isOpen())e.stopImmediatePropagation()},true);   /* F talks, enters and pets in the street: not from behind the menu */
addEventListener('keydown',e=>{const typing=/INPUT|SELECT|TEXTAREA/.test(document.activeElement&&document.activeElement.tagName);
 if(e.key=='Escape'){if(isOpen()){if(page!='main')back();else if(s.started)hide()}else if($('cz').className!='on'&&!PC.isOpen&&s.started)show()}
 else if(!typing&&(e.key=='-'||e.key=='_'))Settings.nudge(-.1);
 else if(!typing&&(e.key=='+'||e.key=='='))Settings.nudge(.1);
 else if(!typing&&(e.key=='p'||e.key=='P')&&s.view=='bench'&&!isOpen()&&!PC.isOpen)Bench.photo()});
return{show,hide,play,back,refresh,tab(t){tab=t;render()},get isOpen(){return isOpen()}}})();
