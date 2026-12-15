/* catalog.js — รายการอุปกรณ์หลายค่าย, ตรวจความเข้ากันได้, จัดสเปคตามงบ และสุ่มลูกค้า
   ราคาและตัวเลขความแรงเป็นค่าสมมติสำหรับเล่นเกม */
const K=(()=>{
const lists={},byId={};
const pick=a=>a[Math.random()*a.length|0],fmt=n=>'฿'+Math.round(n).toLocaleString('en-US');
/* แถวข้อมูล: ชื่อเป็นข้อความ หรือ [ไทย, อังกฤษ] */
const schema={},orig={},hidden={};
function mk(cat,o){o.cat=cat;Object.defineProperty(o,'name',{enumerable:true,configurable:true,get:()=>{const nm=o.nm||o.n,t=Array.isArray(nm)?L(nm):nm;return o.br?o.br+' '+t:t}});byId[o.id]=o;return o}
function add(cat,keys,rows){schema[cat]=keys;lists[cat]=rows.map(r=>{const o={};keys.forEach((k,i)=>o[k]=r[i]);orig[o.id]=JSON.stringify(o);mk(cat,o);return o})}
/* ข้อมูลจากฐานข้อมูลออนไลน์ (ตาราง parts): แก้ราคา/ชื่อ เพิ่มชิ้นใหม่ หรือซ่อน — ใช้กับงานที่เริ่มหลังจากนี้ */
const clean=v=>typeof v=='string'?v.replace(/[<>&"'`]/g,'').slice(0,80):Array.isArray(v)?v.map(clean):typeof v=='number'&&isFinite(v)?v:typeof v=='boolean'?+v:null;
function apply(docs){let n=0;docs.forEach(d=>{if(!d||typeof d.id!='string'||!/^[\w-]{1,40}$/.test(d.id))return;
  let o=byId[d.id];const cat=o?o.cat:d.cat;if(!schema[cat])return;
  if(!o){if(d.off)return;o={id:d.id};schema[cat].forEach(k=>{if(k!='id')o[k]=clean(d[k])});if(!(o.p>0))return;mk(cat,o);lists[cat].push(o);n++;return}
  schema[cat].forEach(k=>{if(k!='id'&&d[k]!==undefined){const v=clean(d[k]);if(v!==null)o[k]=v}});
  const i=lists[cat].indexOf(o);if(d.off&&i>=0&&lists[cat].length>1){lists[cat].splice(i,1);hidden[o.id]=1}else if(!d.off&&i<0&&hidden[o.id]){lists[cat].push(o);delete hidden[o.id]}n++});return n}
const isNew=id=>!orig[id];

/* perf = ความแรง, tdp = ความร้อน (วัตต์), igpu = มีกราฟิกออนบอร์ด */
add('cpu',['id','br','nm','p','sk','perf','tdp','igpu'],[
 ['i3f','Intel','Core i3-12100F',2900,'LGA1700',40,60,0],
 ['i3','Intel','Core i3-12100',3800,'LGA1700',40,60,1],
 ['i5a','Intel','Core i5-12400F',4500,'LGA1700',55,65,0],
 ['i5b','Intel','Core i5-14400F',6200,'LGA1700',63,65,0],
 ['i5k','Intel','Core i5-14600K',9900,'LGA1700',76,125,1],
 ['i7k','Intel','Core i7-14700K',14500,'LGA1700',90,125,1],
 ['i9k','Intel','Core i9-14900K',21500,'LGA1700',98,170,1],
 ['r5500','AMD','Ryzen 5 5500',2900,'AM4',42,65,0],
 ['r5600','AMD','Ryzen 5 5600',4200,'AM4',50,65,0],
 ['r5600g','AMD','Ryzen 5 5600G',4500,'AM4',46,65,1],
 ['r5700x','AMD','Ryzen 7 5700X',6200,'AM4',63,65,0],
 ['r7600','AMD','Ryzen 5 7600',6500,'AM5',65,65,1],
 ['r9600x','AMD','Ryzen 5 9600X',8400,'AM5',73,65,1],
 ['r7800x3d','AMD','Ryzen 7 7800X3D',13900,'AM5',90,120,1],
 ['r9800x3d','AMD','Ryzen 7 9800X3D',18500,'AM5',100,120,1],
 ['r9950x','AMD','Ryzen 9 9950X',23900,'AM5',105,170,1]]);
add('mb',['id','br','nm','p','sk','type','slots'],[
 ['h610','ASRock','H610M',2400,'LGA1700','D4',2],
 ['b660m4','MSI','B660M DDR4',3200,'LGA1700','D4',2],
 ['b760d4','ASUS','B760 DDR4',4400,'LGA1700','D4',4],
 ['b760m5','Gigabyte','B760M DDR5',3900,'LGA1700','D5',2],
 ['z790','ASUS','Z790 DDR5',7900,'LGA1700','D5',4],
 ['a520','ASRock','A520M',2000,'AM4','D4',2],
 ['b550m','MSI','B550M',2900,'AM4','D4',2],
 ['b550','ASUS','B550',4600,'AM4','D4',4],
 ['b650m','Gigabyte','B650M',3700,'AM5','D5',2],
 ['b850','MSI','B850 Tomahawk',5900,'AM5','D5',4],
 ['x870','ASUS','X870 TUF',8900,'AM5','D5',4]]);
/* ราคาแรมเป็นราคาต่อแท่ง */
add('ram',['id','br','nm','p','type','gb','rgb'],[
 ['k4_8','Kingston','Fury DDR4 8GB',750,'D4',8,0],
 ['c4_16','Corsair','Vengeance DDR4 16GB',1400,'D4',16,0],
 ['g4_8r','G.Skill','Trident Z RGB DDR4 8GB',1100,'D4',8,1],
 ['k5_8','Kingston','Fury DDR5 8GB',1200,'D5',8,0],
 ['c5_16','Corsair','Vengeance DDR5 16GB',2200,'D5',16,0],
 ['g5_16r','G.Skill','Trident Z5 RGB DDR5 16GB',2700,'D5',16,1]]);
/* pcie = ต้องต่อสายไฟเลี้ยง */
add('gpu',['id','br','nm','p','perf','w','pcie'],[
 ['gtx1650','NVIDIA','GeForce GTX 1650 4GB',4900,22,75,0],
 ['rtx3050','NVIDIA','GeForce RTX 3050 6GB',6500,31,70,0],
 ['rtx4060','NVIDIA','GeForce RTX 4060 8GB',11500,55,115,1],
 ['rtx5060ti','NVIDIA','GeForce RTX 5060 Ti 16GB',17500,68,180,1],
 ['rtx5070','NVIDIA','GeForce RTX 5070 12GB',22900,80,250,1],
 ['rtx5070ti','NVIDIA','GeForce RTX 5070 Ti 16GB',31900,95,300,1],
 ['rtx5080','NVIDIA','GeForce RTX 5080 16GB',44900,110,360,1],
 ['rx6500xt','AMD','Radeon RX 6500 XT 4GB',4500,24,107,1],
 ['rx6600','AMD','Radeon RX 6600 8GB',7200,42,132,1],
 ['rx7600','AMD','Radeon RX 7600 8GB',9200,51,165,1],
 ['rx9060xt','AMD','Radeon RX 9060 XT 16GB',13900,67,160,1],
 ['rx7800xt','AMD','Radeon RX 7800 XT 16GB',18900,77,263,1],
 ['rx9070xt','AMD','Radeon RX 9070 XT 16GB',25900,96,304,1],
 ['a380','Intel','Arc A380 6GB',3900,20,75,0],
 ['a580','Intel','Arc A580 8GB',6200,37,185,1],
 ['b580','Intel','Arc B580 12GB',9400,52,190,1]]);
add('ssd',['id','br','nm','p','gb'],[
 ['nv3','Kingston','NV3 500GB NVMe',1200,500],
 ['sn770','WD','Black SN770 1TB NVMe',2400,1000],
 ['990pro','Samsung','990 PRO 2TB NVMe',5900,2000]]);
add('psu',['id','br','nm','p','w'],[
 ['p450','Thermaltake','450W',1200,450],
 ['p550','Corsair','550W Bronze',1700,550],
 ['p650','Cooler Master','650W Bronze',2100,650],
 ['p750','Corsair','750W Gold',3300,750],
 ['p850','MSI','850W Gold',4200,850],
 ['p1000','Seasonic','1000W Gold',5800,1000]]);
/* cap = ระบายความร้อนได้ (วัตต์), kind = รูปทรงในฉาก 3D */
add('cooler',['id','br','nm','p','cap','kind','rgb'],[
 ['stock','',['ฮีตซิงก์พื้นฐาน','Basic heatsink'],400,95,'stock',0],
 ['ak400','DeepCool','AK400',900,150,'air',0],
 ['hyper','Cooler Master','Hyper 212 ARGB',1300,160,'air',1],
 ['nhd15','Noctua','NH-D15',3400,220,'air',0],
 ['aio240','Corsair',['ชุดน้ำ 240mm ARGB','AIO 240mm ARGB'],4200,250,'aio',1],
 ['aio360','NZXT',['ชุดน้ำ 360mm ARGB','AIO 360mm ARGB'],5900,300,'aio',1]]);
add('case',['id','br','n','p','slots','tray','wall','tint','op'],[
 ['black','',['Mid-Tower ดำ','Mid-Tower Black'],900,2,0x171b24,0x0f1217,0x8cc8ff,.16],
 ['blue','',['Compact ฟ้า','Compact Blue'],1100,3,0x12263d,0x1d3a5c,0x7fc4ff,.13],
 ['white','',['Mid-Tower ขาว','Mid-Tower White'],1300,3,0xdfe3ea,0xc9cfd9,0xffffff,.12],
 ['mesh','',['Mesh Airflow','Mesh Airflow'],1700,4,0x1a2030,0x2b3446,0x99ffcc,.07],
 ['red','',['Gaming สีแดง','Red Gaming'],1900,4,0x2a1015,0x4a0f18,0xff8a8a,.11],
 ['glass','',['กระจกพาโนรามา','Panoramic Glass'],2900,4,0x0b0c10,0x1a1c22,0xcfe8ff,.08]]);
add('fan',['id','br','nm','p','rgb'],[
 ['fstd','',['พัดลมเคส 120mm','120mm case fan'],150,0],
 ['frgb','Cooler Master',['พัดลม 120mm ARGB','120mm ARGB fan'],380,1]]);
add('mon',['id','br','nm','p','hz'],[
 ['m24','Acer',['จอ 24" FHD 100Hz','24" FHD 100Hz'],2900,100],
 ['m27','AOC',['จอ 27" QHD 180Hz','27" QHD 180Hz'],6500,180],
 ['m34','LG',['จอกว้าง 34" 160Hz','34" Ultrawide 160Hz'],11900,160],
 ['moled','ASUS',['จอ 27" OLED 360Hz','27" OLED 360Hz'],24900,360]]);
add('kb',['id','br','nm','p','rgb'],[
 ['kbo','Logitech',['คีย์บอร์ดสำนักงาน','Office keyboard'],450,0],
 ['kbr','Razer',['คีย์บอร์ดแมคคานิคอล RGB','Mechanical RGB keyboard'],2400,1]]);
add('mouse',['id','br','nm','p','rgb'],[
 ['mso','Logitech',['เมาส์สำนักงาน','Office mouse'],250,0],
 ['msr','Razer',['เมาส์เกมมิ่ง RGB','Gaming RGB mouse'],1300,1]]);
add('spk',['id','br','nm','p'],[
 ['sp1','Logitech',['ลำโพง 2.0','2.0 speakers'],590],
 ['sp2','Creative',['ลำโพง 2.1','2.1 speakers'],1900]]);
add('hs',['id','br','nm','p'],[
 ['hs1','HyperX',['หูฟังเกมมิ่ง','Gaming headset'],1500],
 ['hs2','SteelSeries',['หูฟังไร้สาย','Wireless headset'],4500]]);
add('misc',['id','br','nm','p'],[
 ['strip','',['ไฟ LED เส้น ARGB','ARGB LED strip'],450],
 ['paste','',['ซิลิโคนระบายความร้อน','Thermal paste'],120]]);

const get=id=>byId[id]||null;
const DESK=['mon','kb','mouse','spk','hs'];
const brandName=b=>b=='NVIDIA'?'NVIDIA GeForce':b=='AMD'?'AMD Radeon':b=='Intel'?'Intel Arc':b;

/* ความต้องการขั้นต่ำตามการใช้งาน, w = น้ำหนัก [ซีพียู, การ์ดจอ, แรม] ตอนจัดอัตโนมัติ */
const uses={
 office:{n:['งานออฟฟิศ / เรียนออนไลน์','Office / study'],cpu:38,gpu:0,ram:8,w:[1,.12,.4]},
 casual:{n:['เล่นเกมเบาๆ','Casual games'],cpu:40,gpu:20,ram:8,w:[.8,1,.4]},
 esport:{n:['เกมออนไลน์ / อีสปอร์ต','Esports'],cpu:50,gpu:40,ram:16,w:[.9,1.2,.4]},
 aaa:{n:['เกมฟอร์มยักษ์','AAA gaming'],cpu:55,gpu:65,ram:16,w:[.7,1.5,.4]},
 edit:{n:['ตัดต่อวิดีโอ / 3D','Video editing / 3D'],cpu:63,gpu:50,ram:32,w:[1.4,.9,.8]},
 stream:{n:['สตรีมเกมตัวท็อป','High-end streaming'],cpu:73,gpu:75,ram:32,w:[1,1.3,.6]}};

const defaultSpec=()=>({cpu:'i5a',mb:'b760d4',ram:'g4_8r',qty:2,gpu:'rtx5060ti',ssd:'sn770',psu:'p650',cooler:'hyper',case:'mesh',fan:'frgb',fans:3,strip:true,mon:'m27',kb:'kbr',mouse:'msr',spk:'',hs:''});

function cost(q){let t=get('paste').p;
 for(const k of ['cpu','mb','gpu','ssd','psu','cooler','case',...DESK])if(q[k])t+=get(q[k]).p;
 t+=get(q.ram).p*q.qty+get(q.fan).p*q.fans;if(q.strip)t+=get('strip').p;return t}
/* กำลังไฟที่ควรมี */
const watts=q=>{const c=get(q.cpu),g=q.gpu?get(q.gpu):null;return Math.ceil((c.tdp*1.5+(g?g.w:0)+110+q.fans*4)/10)*10};
const hasRGB=q=>!!(q.strip||get(q.fan).rgb||get(q.ram).rgb||get(q.cooler).rgb||(q.gpu&&get(q.gpu).perf>=60)||(q.kb&&get(q.kb).rgb)||(q.mouse&&get(q.mouse).rgb));
/* ราคาเสนอลูกค้า = ค่าอะไหล่ + กำไร% + ค่าประกอบ 500 */
const quote=(q,fee)=>Math.round((cost(q)*(1+fee/100)+500)/50)*50;

/* ปัญหาที่ทำให้ประกอบไม่ได้  คืนรายการข้อความ [ไทย, อังกฤษ] */
function problems(q){const out=[],c=get(q.cpu),m=get(q.mb),r=get(q.ram),p=get(q.psu),k=get(q.cooler),cs=get(q.case);
 if(c.sk!=m.sk)out.push([`ซ็อกเก็ตไม่ตรง: ซีพียู ${c.sk} แต่เมนบอร์ด ${m.sk}`,`Socket mismatch: CPU ${c.sk}, board ${m.sk}`]);
 if(r.type!=m.type)out.push([`บอร์ดนี้รองรับ DDR${m.type[1]} เท่านั้น`,`This board only takes DDR${m.type[1]}`]);
 if(q.qty>m.slots)out.push([`บอร์ดนี้มีช่องแรมแค่ ${m.slots} ช่อง`,`This board has only ${m.slots} RAM slots`]);
 if(!c.igpu&&!q.gpu)out.push(['ซีพียูนี้ไม่มีกราฟิกออนบอร์ด ต้องใส่การ์ดจอ','This CPU has no integrated graphics — add a GPU']);
 if(p.w<watts(q))out.push([`PSU จ่ายไฟไม่พอ (ต้องการ ${watts(q)}W+)`,`PSU too weak (needs ${watts(q)}W+)`]);
 if(k.cap<c.tdp)out.push(['ชุดระบายความร้อนเล็กเกินไปสำหรับซีพียูนี้','Cooler is too small for this CPU']);
 if(q.fans<1||q.fans>cs.slots)out.push([`เคสนี้ใส่พัดลมได้ 1–${cs.slots} ตัว`,`This case takes 1–${cs.slots} fans`]);
 return out}

/* เงื่อนไขของลูกค้า  คืนรายการ {ok, t:[ไทย, อังกฤษ]} */
function requirements(cu,q,fee){const u=uses[cu.use],c=get(q.cpu),g=q.gpu?get(q.gpu):null,gb=get(q.ram).gb*q.qty,out=[];
 const need=(ok,th,en)=>out.push({ok:!!ok,t:[th,en]});
 need(c.perf>=u.cpu,`ความแรงซีพียู ${c.perf} (ต้องการ ${u.cpu}+)`,`CPU power ${c.perf} (needs ${u.cpu}+)`);
 if(u.gpu)need(g&&g.perf>=u.gpu,`ความแรงการ์ดจอ ${g?g.perf:0} (ต้องการ ${u.gpu}+)`,`GPU power ${g?g.perf:0} (needs ${u.gpu}+)`);
 need(gb>=u.ram,`แรมรวม ${gb}GB (ต้องการ ${u.ram}GB+)`,`RAM ${gb}GB (needs ${u.ram}GB+)`);
 if(cu.cpuBr)need(c.br==cu.cpuBr,`ซีพียูค่าย ${cu.cpuBr}`,`${cu.cpuBr} CPU`);
 if(cu.gpuBr)need(g&&g.br==cu.gpuBr,`การ์ดจอค่าย ${brandName(cu.gpuBr)}`,`${brandName(cu.gpuBr)} graphics`);
 if(cu.rgb)need(hasRGB(q),'มีไฟ RGB','Has RGB lighting');
 if(cu.mon)need(q.mon,'มีจอมอนิเตอร์','Includes a monitor');
 const v=quote(q,fee);need(v<=cu.budget,v<=cu.budget?`ราคาเสนอ ${fmt(v)} อยู่ในงบ`:`ราคาเสนอเกินงบ ${fmt(v-cu.budget)}`,v<=cu.budget?`Quote ${fmt(v)} is within budget`:`Quote is ${fmt(v-cu.budget)} over budget`);
 return out}

/* จัดสเปคอัตโนมัติ: แรงที่สุดในงบ (budget 0 = ไม่จำกัด) หรือถูกที่สุดเมื่อ cheap=true
   คืน null ถ้าจัดไม่ได้ */
function auto({use='esport',cpuBr=null,gpuBr=null,rgb=false,mon=false,budget=0,cheap=false}){
 const u=uses[use],lim=budget||Infinity;
 const low=(cat,ok)=>lists[cat].filter(ok).sort((a,b)=>a.p-b.p)[0];
 const gpus=[null,...lists.gpu.filter(g=>!gpuBr||g.br==gpuBr)];
 const rich=!cheap&&lim>=30000,top=!cheap&&lim>=60000;
 let best=null,bs=-Infinity;
 for(const c of lists.cpu){if(c.perf<u.cpu||(cpuBr&&c.br!=cpuBr))continue;
  const coolOk=x=>x.cap>=c.tdp,k=(rgb||top)&&low('cooler',x=>coolOk(x)&&x.rgb)||low('cooler',coolOk);if(!k)continue;
  for(const r of lists.ram)for(const qty of [1,2,4]){const gb=r.gb*qty;if(gb<u.ram||gb>64)continue;
   const m=low('mb',x=>x.sk==c.sk&&x.type==r.type&&x.slots>=qty);if(!m)continue;
   for(const g of gpus){if(!g&&(!c.igpu||u.gpu||gpuBr))continue;if(g&&g.perf<u.gpu)continue;
    const base={cpu:c.id,mb:m.id,ram:r.id,qty,gpu:g?g.id:'',ssd:rich?'sn770':'nv3',psu:'p450',cooler:k.id,case:top?'glass':rich?'mesh':'black',
     fan:rgb?'frgb':'fstd',fans:top?3:rich?2:1,strip:false,mon:mon?(top?'moled':rich?'m27':'m24'):'',kb:'',mouse:'',spk:'',hs:''};
    /* ถ้าของแต่งทำให้เกินงบ ลองแบบประหยัดอีกรอบ */
    for(const q of [base,Object.assign({},base,{ssd:'nv3',case:'black',fans:1,cooler:low('cooler',coolOk).id,mon:mon?'m24':''})]){
     if(rgb&&!hasRGB(q))q.strip=true;
     const psu=low('psu',x=>x.w>=watts(q));if(!psu)continue;q.psu=psu.id;
     const total=cost(q);if(total>lim)continue;
     const score=cheap?-total:c.perf*u.w[0]+(g?g.perf:12)*u.w[1]+Math.min(gb,32)*u.w[2]+(qty>1?14:0)+(q===base?2:0)-total/5000;
     if(score>bs){bs=score;best=q}
     break}}}}
 return best}

/* ---------- ลูกค้า ---------- */
const NAMES=[['คุณสมชาย','Mr. Somchai',0],['คุณนิดา','Ms. Nida',1],['คุณต้น','Mr. Ton',0],['คุณฝน','Ms. Fon',1],['คุณเจ','Mr. Jay',0],['คุณแพร','Ms. Prae',1],['คุณบอส','Mr. Boss',0],['คุณมายด์','Ms. Mind',1],['คุณอาร์ม','Mr. Arm',0],['คุณพลอย','Ms. Ploy',1],['คุณก้อง','Mr. Kong',0],['คุณอิง','Ms. Ing',1]];
const minCost={};
const cheapest=use=>minCost[use]??(minCost[use]=cost(auto({use,cheap:true})));
/* สุ่มลูกค้าที่งบพอเหมาะกับเงินทุนของร้าน และจัดสเปคได้จริงเสมอ */
function customer(money,used=[]){
 const free=NAMES.filter(n=>!used.includes(n[0])),n=pick(free.length?free:NAMES),cap=Math.max(15000,money*1.4);
 const okUses=Object.keys(uses).filter(k=>cheapest(k)<=cap);
 for(let i=0;;i++){
  const use=i<8&&okUses.length?pick(okUses):'office',u=uses[use],plain=i>=8;
  const cpuBr=!plain&&Math.random()<.45?pick(['Intel','AMD']):null;
  const gpuBr=!plain&&u.gpu&&Math.random()<.6?pick(['NVIDIA','NVIDIA','AMD','AMD','Intel']):null;
  const rgb=!plain&&use!='office'&&Math.random()<.3,mon=!plain&&money>=20000&&Math.random()<.2;
  const q=auto({use,cpuBr,gpuBr,rgb,mon,cheap:true});if(!q)continue;
  const budget=Math.ceil((cost(q)*(1.16+Math.random()*.34)+700)/500)*500;
  return{name:[n[0],n[1]],female:!!n[2],use,cpuBr,gpuBr,rgb,mon,budget}}}

return{lists,schema,apply,isNew,hidden,orig:id=>orig[id]&&JSON.parse(orig[id]),byId,get,DESK,uses,brandName,defaultSpec,cost,watts,hasRGB,quote,problems,requirements,auto,customer}})();
