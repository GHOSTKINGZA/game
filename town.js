/* town.js — ร้านค้าข้างทางเข้าไปใช้บริการได้จริง (เดิน POV เข้าร้านแล้วกด F หรือแตะปุ่ม)
   ของที่ซื้อมีผลกับเกม: บัฟประจำวัน (XP / ทิป / ความอดทนลูกค้า), ซิลิโคน, ใบปลิวเรียกลูกค้า, ฝากเงินได้ดอกเบี้ย, ซื้อขายทอง, ควิซช่าง, อ่านหนังสือความรู้ฮาร์ดแวร์ */
const Town=(()=>{
if(typeof Shop=='undefined'||typeof Meta=='undefined')return{};
const M=Meta.state,R=(a,b)=>a+Math.random()*(b-a);
M.bank=M.bank||0;M.perm=M.perm||{};M.deco=M.deco||{};M.gold=M.gold||0;M.goldP=M.goldP||40000;M.used=M.used||{};M.buff=M.buff||{};
const today=()=>s.day,buff=()=>{if(M.buff.day!==today())M.buff={day:today()};return M.buff};
const up=(k,v)=>{const b=buff();b[k]=Math.max(b[k]||0,v)},perm=(k,v)=>{M.perm[k]=Math.round(((M.perm[k]||0)+v)*1000)/1000};
const I=(th,en,p,dth,den,go,o={})=>Object.assign({n:[th,en],p,d:[dth,den],go},o);
const one=id=>({ok:()=>!M.perm['own_'+id],no:['มีแล้ว','Owned']}),mark=id=>{M.perm['own_'+id]=1};
const decoIt=(id,th,en,p,dth,den,fx)=>I(th,en,p,dth+' (ของตกแต่งในร้าน)',den+' (shop decoration)',()=>{M.deco[id]=1;deco(id);if(fx)fx()},{ok:()=>!M.deco[id],no:['วางในร้านแล้ว','Already in your shop']});
const once=k=>{const key=today()+':'+k;if(M.used[key])return false;M.used=Object.fromEntries(Object.entries(M.used).filter(([x])=>x.startsWith(today()+':')));M.used[key]=1;return true};
const save=()=>{try{localStorage.setItem('pcsim_meta',JSON.stringify(M))}catch(e){}};
const pay=c=>{if(s.money<c){toast('💸 '+L(['เงินไม่พอ','Not enough money']));if(typeof bad=='function')bad();return false}s.money-=c;return true};
const done=(msg)=>{save();if(typeof window.save=='function')window.save();if(UI4.coin)UI4.coin();toast(msg);ui();open(cur)};

/* ข้อมูลความรู้และควิซ (เนื้อหาเดียวกับเป้าหมายของโครงงาน) */
const FACTS=[['CPU คือสมองของคอม ตัวเลขยิ่งเยอะ (เช่น i5 → i7) มักยิ่งแรง แต่ต้องเลือกเมนบอร์ดที่ซ็อกเก็ตตรงกัน','The CPU is the brain; it must match the motherboard socket'],
 ['แรม DDR4 กับ DDR5 รอยบากคนละตำแหน่ง เสียบสลับกันไม่ได้','DDR4 and DDR5 have different notches and are not interchangeable'],
 ['ใส่แรม 2 แท่งให้ลงช่อง A2 + B2 จะได้ Dual Channel เร็วกว่า','Two sticks go in A2 + B2 for dual channel'],
 ['ซิลิโคนใช้แค่เม็ดเท่าเมล็ดถั่ว ฐานซิงก์จะกดให้กระจายเอง','A pea-sized dot of paste is enough'],
 ['PSU ควรมีกำลังไฟเหลือ 20–30% จากที่เครื่องใช้จริง','Leave 20–30% headroom on the PSU'],
 ['NVMe SSD เสียบตรงบนเมนบอร์ด เร็วกว่า SSD แบบสาย SATA หลายเท่า','NVMe plugs into the board and is many times faster than SATA'],
 ['มีการ์ดจอแล้ว ต้องเสียบสายจอที่การ์ดจอ ไม่ใช่ที่เมนบอร์ด','With a GPU, plug the monitor into the GPU'],
 ['เปิด XMP/EXPO ในไบออส แรมถึงจะวิ่งเต็มความเร็วที่เขียนบนกล่อง','Enable XMP/EXPO so RAM runs at its rated speed']];
const QUIZ=[[['ชิ้นไหนเก็บข้อมูลถาวร แม้ปิดเครื่อง?','Which part keeps data when powered off?'],[['แรม','RAM'],['SSD','SSD'],['ซีพียู','CPU']],1],
 [['สาย EPS 8 พิน จ่ายไฟให้อะไร?','What does the 8-pin EPS cable power?'],[['การ์ดจอ','GPU'],['ซีพียู','CPU'],['พัดลม','Fans']],1],
 [['ใส่แรม 2 แท่งในบอร์ด 4 ช่อง ควรใส่ช่องไหน?','Two RAM sticks on a 4-slot board go in…'],[['A1 + A2','A1 + A2'],['A2 + B2','A2 + B2'],['B1 + B2','B1 + B2']],1],
 [['ทาซิลิโคนเท่าไรดี?','How much thermal paste?'],[['เม็ดเท่าถั่วตรงกลาง','Pea-sized dot in the centre'],['ทาให้เต็มจนล้น','Spread it to overflowing'],['ไม่ต้องทา','None']],0],
 [['จอไม่มีสัญญาณ ทั้งที่มีการ์ดจอ ควรตรวจอะไรก่อน?','No signal with a GPU fitted — check first:'],[['เสียบสายจอที่การ์ดจอหรือยัง','Is the cable in the GPU port?'],['เปลี่ยนเมาส์','Swap the mouse'],['ลบวินโดวส์','Reinstall Windows']],0],
 [['ซีพียูวางลงซ็อกเก็ตอย่างไร?','How do you seat a CPU?'],[['กดแรงๆ ให้ลง','Press hard'],['จัดสามเหลี่ยมทองให้ตรงมุม','Match the gold triangle'],['มุมไหนก็ได้','Any corner']],1]];

/* ---------- เมนูของแต่ละร้าน ---------- */
const MENU={
 'ร้านกาแฟ':{ic:'☕',items:[I('อเมริกาโน่เย็น','Iced Americano',65,'ตาสว่าง! XP +20% ทั้งวัน','Wide awake! +20% XP today',()=>up('xp',1.2)),
  I('ลาเต้ร้อน','Hot latte',75,'ใจเย็นลง ลูกค้ารอได้นานขึ้น 10% ทั้งวัน','Calmer service: customers wait 10% longer today',()=>up('pat',1.1)),
  I('ชาไทยเย็น','Thai iced tea',55,'ยิ้มแย้ม ทิป +5% ทั้งวัน','All smiles: +5% tips today',()=>up('tip',.05)),
  I('เค้กช็อกโกแลต','Chocolate cake',95,'น้ำตาลพุ่ง XP +12% ทั้งวัน','Sugar rush: +12% XP today',()=>up('xp',1.12)),
  decoIt('coffee','เครื่องชงกาแฟสำหรับร้าน','Espresso machine for the shop',4500,'ลูกค้ารอได้นานขึ้น 5% ถาวร','Customers wait 5% longer, forever',()=>perm('pat',.05))]},
 'ก๋วยเตี๋ยว':{ic:'🍜',items:[I('ก๋วยเตี๋ยวต้มยำ','Tom yum noodles',60,'อิ่มท้อง ลูกค้ารอได้นานขึ้น 15% ทั้งวัน','Full and calm: customers wait 15% longer today',()=>up('pat',1.15)),
  I('เส้นเล็กน้ำใส','Clear noodle soup',50,'ลูกค้ารอได้นานขึ้น 10% ทั้งวัน','Customers wait 10% longer today',()=>up('pat',1.1)),
  I('ข้าวมันไก่','Chicken rice',55,'มีแรง XP +10% ทั้งวัน','Energised: +10% XP today',()=>up('xp',1.1)),
  I('เกาเหลาลูกชิ้น','Meatball soup',70,'ลูกค้ารอได้นานขึ้น 12% ทั้งวัน','Customers wait 12% longer today',()=>up('pat',1.12)),
  I('ชุดใหญ่พิเศษ','The big special',120,'ลูกค้ารอนานขึ้น 20% + XP +10% ทั้งวัน','Customers wait 20% longer + 10% XP today',()=>{up('pat',1.2);up('xp',1.1)})]},
 'ร้านเบเกอรี่':{ic:'🥐',items:[I('ครัวซองต์แจกลูกค้า','Croissants for customers',180,'ลูกค้าประทับใจ ทิป +10% ทั้งวัน','Happy customers: +10% tips today',()=>up('tip',.1)),
  I('โดนัทเคลือบช็อก','Choc donut',35,'XP +5% ทั้งวัน','+5% XP today',()=>up('xp',1.05)),
  I('ขนมปังกระเทียม','Garlic bread',40,'ลูกค้ารอได้นานขึ้น 5% ทั้งวัน','Customers wait 5% longer today',()=>up('pat',1.05)),
  I('เค้กฉลองร้าน','Shop party cake',450,'ทิป +15% ทั้งวัน','+15% tips today',()=>up('tip',.15)),
  decoIt('cookies','โหลคุกกี้บนเคาน์เตอร์','Cookie jar on the counter',600,'ทิป +2% ถาวร','+2% tips forever',()=>perm('tip',.02))]},
 'มินิมาร์ท':{ic:'🛒',items:[I('ซิลิโคนหลอดเล็ก','Thermal paste',90,'ใช้ได้กับงานบนโต๊ะตอนนี้','For the job on your bench',()=>{s.own.paste=(s.own.paste||0)+1},{ok:()=>!!s.job,no:['ต้องมีงานบนโต๊ะก่อน','Take a job first']}),
  I('เครื่องดื่มชูกำลัง','Energy drink',25,'XP +10% ทั้งวัน','+10% XP today',()=>up('xp',1.1)),
  I('น้ำดื่มแพ็คแจกลูกค้า','Water for customers',60,'ลูกค้ารอได้นานขึ้น 8% ทั้งวัน','Customers wait 8% longer today',()=>up('pat',1.08)),
  I('ขนมขบเคี้ยว','Snacks',20,'XP +3% ทั้งวัน','+3% XP today',()=>up('xp',1.03)),
  decoIt('plant','กระถางต้นไม้ใบใหญ่','Big potted plant',350,'ร้านน่านั่ง ลูกค้ารอนานขึ้น 3% ถาวร','Cosier shop: customers wait 3% longer, forever',()=>perm('pat',.03))]},
 'ร้านถ่ายเอกสาร':{ic:'🖨',items:[I('พิมพ์ใบปลิวโปรโมตร้าน','Print shop flyers',200,'ลูกค้าใหม่มาที่ร้านทันที (วันละครั้ง)','A new customer comes right away (once a day)',()=>{once('flyer');Shop.arrive()},{ok:()=>!M.used[today()+':flyer'],no:['วันนี้แจกไปแล้ว','Already handed out today']}),
  I('นามบัตรร้าน','Shop business cards',300,'ลูกค้าพิเศษมาบ่อยขึ้นทั้งวัน','More special customers today',()=>up('special',2)),
  I('สติกเกอร์ร้านแจกฟรี','Free shop stickers',150,'ทิป +3% ทั้งวัน','+3% tips today',()=>up('tip',.03)),
  decoIt('poster','โปสเตอร์ร้านติดผนัง','Shop wall poster',500,'ทิป +2% ถาวร','+2% tips forever',()=>perm('tip',.02)),
  decoIt('banner','ป้ายไวนิลโปรโมชัน','Promo vinyl banner',1200,'ลูกค้าพิเศษมาบ่อยขึ้น ถาวร','More special customers, forever',()=>perm('special',.3))]},
 'ร้านเสื้อผ้า':{ic:'👕',items:[I('เสื้อยูนิฟอร์มร้าน .COM','.COM shop uniform',1500,'ดูมืออาชีพ ทิป +5% ถาวร','Looks pro: +5% tips forever',()=>{M.up.uniform=1},{ok:()=>!M.up.uniform,no:['มีแล้ว','Owned']}),
  I('เสื้อยืดแจกลูกค้า','T-shirts for customers',800,'ทิป +8% ทั้งวัน','+8% tips today',()=>up('tip',.08)),
  I('ผ้ากันเปื้อนช่าง','Tech apron',450,'XP +8% ทั้งวัน','+8% XP today',()=>up('xp',1.08)),
  Object.assign(I('สายรัดข้อมือกันไฟฟ้าสถิต','Anti-static wrist strap',250,'ทำงานมั่นใจ XP +3% ถาวร','Confident work: +3% XP forever',()=>{mark('esd');perm('xp',.03)}),one('esd')),
  I('หมวกแก๊ป .COM','.COM cap',350,'ลูกค้าจำร้านได้ ทิป +4% ทั้งวัน','Customers remember you: +4% tips today',()=>up('tip',.04))]},
 'ร้านหนังสือ':{ic:'📖',items:[I('อ่านหนังสือฮาร์ดแวร์','Read a hardware book',0,'ได้ความรู้ + XP 15 (วันละครั้ง)','Learn something + 15 XP (once a day)',()=>{once('book');Meta.addXP(15);const f=FACTS[Math.floor(Math.random()*FACTS.length)];setTimeout(()=>modal(`<h2>📖 ${L(['รู้หรือไม่?','Did you know?'])}</h2><div class="speech">${L(f)}</div><div class="center"><button class="go" onclick="unmodal()">${L(['เข้าใจแล้ว (+15 XP)','Got it (+15 XP)'])}</button></div>`),50);return 'stay'},{ok:()=>!M.used[today()+':book'],no:['วันนี้อ่านแล้ว พรุ่งนี้มาใหม่','Come back tomorrow']}),
  Object.assign(I('คู่มือประกอบคอมฉบับช่าง','Pro PC building manual',390,'XP +5% ถาวร','+5% XP forever',()=>{mark('manual');perm('xp',.05)}),one('manual')),
  I('นิตยสารเกม','Gaming magazine',120,'รู้เทรนด์ XP +8% ทั้งวัน','Up on trends: +8% XP today',()=>up('xp',1.08)),
  I('การ์ตูนอ่านเล่น','Comic book',80,'ผ่อนคลาย ลูกค้ารอได้นานขึ้น 5% ทั้งวัน','Relaxed: customers wait 5% longer today',()=>up('pat',1.05)),
  decoIt('shelf','ชั้นหนังสือมุมรอคิว','Waiting-corner bookshelf',2500,'ลูกค้ารอได้นานขึ้น 6% ถาวร','Customers wait 6% longer, forever',()=>perm('pat',.06))]},
 'ซ่อมมือถือ':{ic:'📱',items:[I('ควิซช่างประจำวัน','Daily tech quiz',0,'ตอบถูกได้ ฿300 + 25 XP (วันละ 3 ข้อ)','Right answer: ฿300 + 25 XP (3 a day)',()=>{quiz();return 'stay'},{ok:()=>(M.used[today()+':quiz']||0)<3,no:['วันนี้ครบ 3 ข้อแล้ว','3 done today']}),
  I('พาวเวอร์แบงก์','Power bank',690,'ไม่ต้องห่วงแบต XP +5% ทั้งวัน','No battery worries: +5% XP today',()=>up('xp',1.05)),
  I('เคสมือถือลายร้าน','Shop-branded phone case',250,'ทิป +3% ทั้งวัน','+3% tips today',()=>up('tip',.03)),
  decoIt('stand','ขาตั้งแท็บเล็ตโชว์สเปค','Spec-sheet tablet stand',1900,'ทิป +3% ถาวร','+3% tips forever',()=>perm('tip',.03)),
  decoIt('arcadeTV','จอโชว์เกมหน้าร้าน','Demo game screen',5900,'ลูกค้าพิเศษมาบ่อยขึ้น ถาวร','More special customers, forever',()=>perm('special',.3))]},
 'ร้านอุปกรณ์ไอที':{ic:'🖱',items:[Object.assign(I('ชุดไขควงแม่เหล็กอย่างดี','Pro magnetic screwdriver set',890,'ขันน็อตไวขึ้น XP +4% ถาวร','Faster screws: +4% XP forever',()=>{mark('driver');perm('xp',.04)}),one('driver')),
  I('ลมกระป๋องเป่าฝุ่น','Compressed air can',150,'เครื่องสะอาด XP +6% ทั้งวัน','Clean builds: +6% XP today',()=>up('xp',1.06)),
  I('เคเบิลไทร์แพ็คใหญ่','Big pack of cable ties',120,'เดินสายเนี้ยบ ทิป +4% ทั้งวัน','Neat cables: +4% tips today',()=>up('tip',.04)),
  I('แผ่นรองเมาส์ RGB แจกลูกค้า','RGB mousepads to give away',650,'ลูกค้าชอบ ทิป +10% ทั้งวัน','Customers love it: +10% tips today',()=>up('tip',.1)),
  Object.assign(I('ไฟฉายคาดหัวช่าง','Tech headlamp',420,'มองเห็นชัด ลูกค้ารอได้นานขึ้น 3% ถาวร','See clearly: customers wait 3% longer forever',()=>{mark('lamp');perm('pat',.03)}),one('lamp'))]},
 'ร้านไอศกรีม':{ic:'🍦',items:[I('ไอติมวานิลลา','Vanilla cone',35,'สดชื่น XP +4% ทั้งวัน','Refreshed: +4% XP today',()=>up('xp',1.04)),
  I('ไอติมช็อกมิ้นต์','Choc-mint cone',45,'ใจเย็นลง ลูกค้ารอได้นานขึ้น 6% ทั้งวัน','Cool head: customers wait 6% longer today',()=>up('pat',1.06)),
  I('บิงซูสตรอว์เบอร์รี','Strawberry bingsu',120,'อารมณ์ดี ทิป +6% ทั้งวัน','Good mood: +6% tips today',()=>up('tip',.06)),
  I('ไอติมถังแจกลูกค้าที่รอคิว','Ice cream tub for the queue',380,'ลูกค้ารอได้นานขึ้น 15% ทั้งวัน','Customers wait 15% longer today',()=>up('pat',1.15)),
  I('ปาร์ตี้ไอติมทั้งร้าน','Ice cream party',900,'XP +15% และทิป +8% ทั้งวัน','+15% XP and +8% tips today',()=>{up('xp',1.15);up('tip',.08)})]},
 'ร้านดอกไม้':{ic:'💐',items:[I('ดอกกุหลาบหนึ่งดอก','A single rose',40,'ยิ้มทั้งวัน ทิป +3% ทั้งวัน','All smiles: +3% tips today',()=>up('tip',.03)),
  I('ช่อดอกไม้ตั้งเคาน์เตอร์','Counter bouquet',350,'ร้านดูสดใส ลูกค้ารอได้นานขึ้น 10% ทั้งวัน','A brighter shop: customers wait 10% longer today',()=>up('pat',1.1)),
  I('พวงมาลัยไหว้ศาลพระภูมิ','Garland for the spirit house',60,'ขอให้ขายดี! ลูกค้าพิเศษมาบ่อยขึ้นทั้งวัน','Good luck! More special customers today',()=>up('special',2)),
  I('ต้นกระบองเพชรจิ๋ว','Mini cactus',90,'มีเพื่อนบนโต๊ะ XP +5% ทั้งวัน','A desk buddy: +5% XP today',()=>up('xp',1.05)),
  Object.assign(I('สวนแนวตั้งหน้าร้าน','Vertical garden for the shop front',3200,'ร้านน่าเข้า ทิป +3% ถาวร','Inviting shop: +3% tips forever',()=>{mark('garden');perm('tip',.03)}),one('garden'))]},
 'ร้านเกม':{ic:'🎮',items:[I('เล่นตู้เกม 1 ตา','Play one arcade game',20,'สนุก! (เปิดตู้เกม)','Fun! (opens the arcade)',()=>{unmodal();if(typeof Arcade!='undefined')Arcade.open();return 'stay'}),
  I('บัตรเติมเกมแจกลูกค้า','Game top-up cards for customers',500,'เกมเมอร์ชอบ ทิป +8% ทั้งวัน','Gamers love it: +8% tips today',()=>up('tip',.08)),
  I('ทัวร์นาเมนต์หน้าร้าน','Shop-front tournament',1500,'คนดูเยอะ ลูกค้าพิเศษมาบ่อยขึ้น + XP +10% ทั้งวัน','Big crowd: more special customers + 10% XP today',()=>{up('special',2);up('xp',1.1)}),
  I('จอยเกมมือสอง','Used gamepad',300,'ฝึกมือ XP +6% ทั้งวัน','Practice: +6% XP today',()=>up('xp',1.06)),
  Object.assign(I('สปอนเซอร์ทีมอีสปอร์ต','Sponsor an esports team',8000,'ชื่อร้านดัง ลูกค้าพิเศษมาบ่อยขึ้น ถาวร','Famous shop: more special customers forever',()=>{mark('esport');perm('special',.3)}),one('esport'))]},
 'ร้านตู้เกม':{ic:'🕹️',items:[I('เลือกเกมเล่นเลย','Pick a game and play',0,'เล่นตู้ไหนก็ได้ในร้าน (เดินไปที่ตู้แล้วกด F ก็ได้)','Any machine in the shop (or walk up to one and press F)',()=>{unmodal();if(typeof Arcade!='undefined')Arcade.open();return 'stay'}),
  I('ตุ๊กตาจากเคาน์เตอร์ของรางวัล','A soft toy from the prize counter',120,'วางที่ร้านเรา ลูกค้ารอได้นานขึ้น 8% ทั้งวัน','On our counter: customers wait 8% longer today',()=>up('pat',1.08)),
  I('กาชาปองสุ่มพวงกุญแจ','Capsule key ring',20,'ยิ้มทั้งวัน ทิป +3% ทั้งวัน','All smiles: +3% tips today',()=>up('tip',.03))]},
 'ธนาคาร':{ic:'🏦',bank:true},'ร้านทอง':{ic:'🪙',gold:true},
 'คลินิก':{ic:'🏥',heal:true},'ร้านยา':{ic:'💊',heal:true}};
/* the shop signs are Thai; English players get the name in the window and on the button */
const EN={'ร้านตู้เกม':'Arcade','ร้านกาแฟ':'Café','ร้านเบเกอรี่':'Bakery','มินิมาร์ท':'Minimart','ก๋วยเตี๋ยว':'Noodle shop','ซ่อมมือถือ':'Phone repair','ร้านหนังสือ':'Bookshop','ร้านถ่ายเอกสาร':'Copy shop','ร้านเสื้อผ้า':'Clothes shop','ร้านอุปกรณ์ไอที':'IT gear shop','ร้านไอศกรีม':'Ice cream shop','ร้านดอกไม้':'Flower shop','ร้านเกม':'Game shop','ธนาคาร':'Bank','ร้านทอง':'Gold shop','คลินิก':'Clinic','ร้านยา':'Pharmacy'},tn=t=>s.lang=='en'&&EN[t]||t;
function quiz(){const q=QUIZ[Math.floor(Math.random()*QUIZ.length)];
 modal(`<h2>📱 ${L(['ควิซช่าง','Tech quiz'])}</h2><div class="speech">${L(q[0])}</div><div class="menu">${q[1].map((a,i)=>`<button onclick="Town.answer(${i},${q[2]})">${L(a)}</button>`).join('')}</div>`)}
function answer(i,ok){M.used[today()+':quiz']=(M.used[today()+':quiz']||0)+1;if(i===ok){s.money+=300;Meta.addXP(25);toast('✅ '+L(['ถูกต้อง! +฿300 +25 XP','Correct! +฿300 +25 XP']));if(typeof FX!='undefined')FX.sparks(16)}else{toast('❌ '+L(M.used[today()+':quiz']<3?['ยังไม่ถูก ลองข้อต่อไปได้เลย','Not quite — try the next one']:['ยังไม่ถูก พรุ่งนี้มาลองใหม่','Not quite — try again tomorrow']));if(typeof bad=='function')bad()}save();ui();unmodal()}

/* ---------- ธนาคาร / ร้านทอง ---------- */
let lastDay=null;
function daily(){if(lastDay===today())return;const first=lastDay==null;lastDay=today();if(first&&M.goldDay===today())return;if(M.goldDay===today())return;
 M.goldDay=today();M.goldP=Math.round(Math.max(28000,Math.min(56000,M.goldP*(1+R(-.06,.06))))/50)*50;if(M.bank>0){const i=Math.round(Math.min(M.bank,200000)*.01);M.bank+=i;if(!first)setTimeout(()=>toast('🏦 '+L(['ดอกเบี้ยเงินฝาก +','Bank interest +'])+baht(i)),9000)}save()}
function bankHTML(){return `<p>${L(['เงินฝาก','Savings'])}: <b>${baht(M.bank)}</b> · ${L(['ดอกเบี้ย 1% ต่อวัน (คิดสูงสุด ฿200,000)','1% interest per day (on up to ฿200,000)'])}</p><div class="row2"><button onclick="Town.bank(10000)" ${s.money<10000?'disabled':''}>${L(['ฝาก','Deposit'])} ${baht(10000)}</button><button onclick="Town.bank(-10000)" ${M.bank<10000?'disabled':''}>${L(['ถอน','Withdraw'])} ${baht(10000)}</button><button onclick="Town.bank(-M_ALL)" ${M.bank<=0?'disabled':''}>${L(['ถอนทั้งหมด','Withdraw all'])}</button></div>`.replace('-M_ALL','-1e12')}
function bankOp(v){if(v>0){if(!pay(v))return;M.bank+=v}else{const w=Math.min(M.bank,-v);M.bank-=w;s.money+=w}done('🏦 '+L(['ทำรายการแล้ว','Done']))}
function goldHTML(){return `<p>${L(['ราคาทองวันนี้ (สมมติ)','Gold price today (made up)'])}: <b>${baht(M.goldP)}</b> / ${L(['บาท','baht-weight'])}<br>${L(['ทองที่มี','You hold'])}: <b>${M.gold}</b> ${L(['บาท','baht-weight'])} ≈ ${baht(M.gold*M.goldP)}</p><div class="row2"><button onclick="Town.gold(1)" ${s.money<M.goldP?'disabled':''}>${L(['ซื้อ 1 บาท','Buy 1'])}</button><button onclick="Town.gold(-1)" ${M.gold<1?'disabled':''}>${L(['ขาย 1 บาท','Sell 1'])} ${baht(Math.round(M.goldP*SELL/50)*50)}</button></div><small class="mu">${L(['ราคาขึ้นลงทุกวัน ร้านรับซื้อคืน 97% ของราคาขาย ต้องรอราคาขึ้นจริงถึงจะได้กำไร','The price moves daily; the shop buys back at 97%, so only a real rise makes a profit'])}</small>`}
const SELL=.97;   /* ร้านทองรับซื้อคืนต่ำกว่าราคาขาย เหมือนจริง */
function goldOp(n){if(n>0){if(!pay(M.goldP))return;M.gold++}else{if(M.gold<1)return;M.gold--;s.money+=Math.round(M.goldP*SELL/50)*50}done('🪙 '+L(['ทำรายการแล้ว','Done']))}

/* ---------- หน้าต่างร้าน ---------- */
let cur=null;
function open(z){if(!z)return;cur=z;daily();const m=MENU[z.type]||{ic:'🏪',items:[]};let body='';
 if(m.bank)body=bankHTML();else if(m.gold)body=goldHTML();
 else if(m.heal)body=(s.hurt||(typeof Surv!='undefined'&&Surv.hp<100))?`<p>${s.hurt?L(['คุณบาดเจ็บอยู่ รักษาเลยไหม?','You are hurt. Get treated?']):L(['เลือดไม่เต็ม ('+Math.round(Surv.hp)+'/100) ให้เติมเลือดไหม?','HP is low ('+Math.round(Surv.hp)+'/100). Top up?'])}</p><div class="center"><button class="go" onclick="Shop.heal();unmodal()">💊 ${L(['รักษา','Treat'])} ${baht(s.hurt?500:200)}</button></div>`:`<p>${L(['สุขภาพแข็งแรงดี ไม่ต้องรักษา','You are healthy — nothing to treat'])}</p>`;
 else body=m.items.map((it,i)=>{const can=!it.ok||it.ok();return `<div class="up4l"><img class="pp" alt="" src="${window.ProdPic?ProdPic(it.n[1]):''}"><span><strong>${L(it.n)}</strong><br><small>${L(it.d)}</small></span>${can?`<button class="go" onclick="Town.buy(${i})">${it.p?baht(it.p):L(['ฟรี','Free'])}</button>`:`<small class="mu">${L(it.no||['-','-'])}</small>`}</div>`}).join('');
 const b=buff(),pc=v=>Math.round(v*100),act=[b.xp&&`XP ×${b.xp}`,b.tip&&`${L(['ทิป','tips'])} +${pc(b.tip)}%`,b.pat&&`${L(['ลูกค้าใจเย็น','patience'])} ×${b.pat}`,b.special&&L(['ลูกค้าพิเศษ ×2','special ×2'])].filter(Boolean),pm=M.perm,per=[pm.xp&&`XP +${pc(pm.xp)}%`,pm.tip&&`${L(['ทิป','tips'])} +${pc(pm.tip)}%`,pm.pat&&`${L(['ลูกค้าใจเย็น','patience'])} +${pc(pm.pat)}%`].filter(Boolean);
 modal(`<h2>${m.ic} ${tn(z.type)}</h2><p class="mu">${L(m.hi||['พนักงาน: สวัสดีค่ะ รับอะไรดีคะ?','Staff: Hello! What can I get you?'])} · ${baht(s.money)}</p>${body}${act.length?`<p class="okc">✨ ${L(['บัฟวันนี้','Today\'s buffs'])}: ${act.join(' · ')}</p>`:''}${per.length?`<p class="mu">♾ ${L(['ถาวร','Permanent'])}: ${per.join(' · ')}</p>`:''}<div class="center"><button onclick="unmodal()">${L(['ออกจากร้าน','Leave'])}</button></div>`)}
function buyItem(i){const m=MENU[cur&&cur.type];const it=m&&m.items[i];if(!it||(it.ok&&!it.ok()))return;if(it.p&&!pay(it.p))return;const r=it.go();if(r=='stay'){save();ui();return}done('✅ '+L(it.n)+' — '+L(it.d))}

/* ---------- ของตกแต่งในร้านเรา (ซื้อจากร้านข้างทาง) ---------- */
const D={};
function deco(id){if(D[id])return;Shop.renav();const S=Shop.scene,g=new THREE.Group(),m=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.7},o)),
 bx=(w,h,d,c,x,y,z)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),typeof c=='number'?m(c):c);b.position.set(x,y,z);b.castShadow=true;b.receiveShadow=true;g.add(b);return b},
 cy=(r1,r2,h,c,x,y,z,n=12)=>{const b=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,n),typeof c=='number'?m(c):c);b.position.set(x,y,z);b.castShadow=true;g.add(b);return b},
 sp=(r,c,x,y,z)=>{const b=new THREE.Mesh(new THREE.SphereGeometry(r,10,8),m(c));b.position.set(x,y,z);b.castShadow=true;g.add(b);return b},
 cv=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)})};
 if(id=='coffee'){bx(.34,.4,.3,0x2b2f36,0,.2,0);bx(.26,.06,.2,0xc0c6cf,0,.03,.02);cy(.04,.04,.08,0xffffff,0,.1,.1);g.position.set(3.2,.95,1.05)}
 else if(id=='cookies'){cy(.11,.12,.24,m(0xdff3ff,{transparent:true,opacity:.55,roughness:.1}),0,.12,0,16);[0,1,2,3,4].forEach(i=>cy(.06,.06,.015,0xb7773f,R(-.04,.04),.03+i*.04,R(-.04,.04),10));cy(.115,.115,.03,0xb3121f,0,.25,0,16);g.position.set(1.7,.95,1.1)}
 else if(id=='plant'){cy(.24,.18,.42,0xc56a3a,0,.21,0);[[0,.75,0,.34],[.18,.62,.1,.24],[-.16,.6,-.08,.24],[.05,.95,-.1,.22]].forEach(([x,y,z,r])=>sp(r,0x3f9b4a,x,y,z));g.position.set(5.3,0,-4.2)}
 else if(id=='poster'){const p=new THREE.Mesh(new THREE.PlaneGeometry(1,1.4),cv(256,360,(x,w,h)=>{const gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#1e1b4b');gr.addColorStop(1,'#b3121f');x.fillStyle=gr;x.fillRect(0,0,w,h);x.fillStyle='#fff';x.textAlign='center';x.font='bold 54px "Sign Mitr",sans-serif';x.fillText('.COM',w/2,120);x.font='bold 30px "Sign Mitr",sans-serif';x.fillText('BUILD',w/2,200);x.fillText('UPGRADE',w/2,244);x.fillText('REPAIR',w/2,288);x.strokeStyle='#facc15';x.lineWidth=10;x.strokeRect(8,8,w-16,h-16)}));p.rotation.y=Math.PI/2;g.add(p);g.position.set(-5.9,1.9,1.6)}
 else if(id=='banner'){const p=new THREE.Mesh(new THREE.PlaneGeometry(2.2,.5),cv(512,116,(x,w,h)=>{x.fillStyle='#facc15';x.fillRect(0,0,w,h);x.fillStyle='#b3121f';x.font='bold 54px "Sign Mitr",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('PROMO -10%',w/2,h/2+3)}));g.add(Shop.twoFaced(p));g.position.set(-3.3,3.25,-4.78)}
 else if(id=='shelf'){const w=m(0x8a5a3b);bx(1.1,1.6,.32,w,0,.8,0);[.35,.8,1.25].forEach(y=>[...Array(7)].forEach((_,i)=>bx(.09,.32,.22,[0xe74c3c,0x3498db,0xf1c40f,0x2ecc71,0x9b59b6][i%5],-.4+i*.13,y+.17,0)));g.rotation.y=Math.PI/2;g.position.set(-5.55,0,3.2)}
 else if(id=='stand'){cy(.12,.14,.03,0x2b2f36,0,.015,0);cy(.015,.015,.3,0x9aa4b5,0,.16,0);const t=bx(.32,.22,.02,0x111827,0,.36,.02);t.rotation.x=-.4;const sc=new THREE.Mesh(new THREE.PlaneGeometry(.29,.19),cv(256,168,(x,w,h)=>{x.fillStyle='#0f172a';x.fillRect(0,0,w,h);x.fillStyle='#4fd1c5';x.font='bold 22px "Sign Mitr",sans-serif';x.fillText('SPEC',14,32);x.fillStyle='#e2e8f0';x.font='16px "Sign Mitr",sans-serif';['CPU  ✓','GPU  ✓','RAM  ✓','SSD  ✓'].forEach((t,i)=>x.fillText(t,14,62+i*24))}));sc.position.set(0,.36,.033);sc.rotation.x=-.4;g.add(sc);g.position.set(2.4,.95,1.1)}
 else if(id=='arcadeTV'){bx(1.3,.78,.06,0x0b0c10,0,1.55,0);const p=new THREE.Mesh(new THREE.PlaneGeometry(1.2,.68),cv(384,216,(x,w,h)=>{const gr=x.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#7c3aed');gr.addColorStop(1,'#06b6d4');x.fillStyle=gr;x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font='bold 40px "Sign Mitr",sans-serif';x.textAlign='center';x.fillText('GAME DEMO',w/2,h/2);x.font='22px "Sign Mitr",sans-serif';x.fillText('144 FPS ▶',w/2,h/2+40)}));p.position.set(0,1.55,.035);g.add(p);bx(.08,1.2,.08,0x2b2f36,0,.6,-.05);bx(.5,.04,.35,0x2b2f36,0,.02,-.05);g.position.set(-1.2,0,-4.55)}
 else return;D[id]=g;S.add(g)}
Object.keys(M.deco).forEach(deco);

/* ---------- อยู่ใกล้ร้านไหน ---------- */
function nearZone(){const pv=Shop.pov;if(!pv||!pv.p||pv.dead)return null;const q=pv.p.f.g.position;
 return (Shop.zones||[]).find(z=>{const sg=z.face<0?1:-1,d=(q.z-z.fz)*sg;return Math.abs(q.x-z.x)<z.w/2-.2&&d>-1.3&&d<(z.id||4)})||null}
const btn=document.createElement('button');btn.className='go';btn.style.cssText='display:none';
btn.onclick=()=>Shop.nearCab?Arcade.open(Shop.nearCab):open(nearZone());
let shown=null;
setInterval(()=>{for(const k in D)if(!M.deco||!M.deco[k]){D[k].parent&&D[k].parent.remove(D[k]);delete D[k]}const st=$('acts');if(st&&btn.parentNode!==st)st.appendChild(btn);
 const z=s.view=='shop'&&!Shop.nearCab&&!Shop.nearBtn&&!(s.hurt&&Shop.nearPharm)?nearZone():null;const lb=z?`${(MENU[z.type]||{ic:'🏪'}).ic} ${L(['เข้า','Enter: '])}${tn(z.type)} (F)`:s.view=='shop'&&Shop.nearCab&&typeof Arcade!='undefined'?'🕹️ '+L(['เล่น ','Play '])+(Arcade.games.find(g=>g.id==Shop.nearCab)||{name:''}).name+' (F)':'';if(lb!==shown){shown=lb;btn.style.display=lb?'block':'none';if(lb)btn.textContent=lb}},150);
addEventListener('keydown',e=>{if(e.code!='KeyF'||e.repeat||s.view!='shop'||$('cz').className=='on'||/INPUT|TEXTAREA|SELECT/.test(document.activeElement&&document.activeElement.tagName))return;
 if(Shop.nearCab||Shop.nearBtn||(s.hurt&&Shop.nearPharm))return;const z=nearZone();if(z){e.preventDefault();open(z)}});
daily();
return{open,deco,buy:buyItem,answer,bank:bankOp,gold:goldOp,near:nearZone,get state(){return M},get cur(){return cur},menu:MENU}})();
