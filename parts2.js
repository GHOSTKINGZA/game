/* parts2.js — สินค้าเพิ่มเติม (~180 ชิ้น) ใส่ผ่าน K.apply() ที่ catalog.js มีอยู่แล้ว ไม่แก้รายการเดิม
   - ราคาเป็นราคาโดยประมาณสำหรับเล่นเกม (ใกล้เคียงตลาดไทย) ไม่ใช่ราคาขายจริง
   - lv = เลเวลร้านที่ปลดล็อก (ของเดิมเปิดหมดตั้งแต่แรก)
   - ทุกวัน: ราคาชิ้นส่วนหลักขยับ ±4% และมี Flash Sale ลด 20% 4 ชิ้น (สุ่มจากเลขวัน จึงเหมือนกันทุกครั้งที่โหลด) */
const Parts2=(()=>{
const rows=[],LV={};
const T=(cat,keys,list)=>list.forEach(r=>{const o={cat};keys.forEach((k,i)=>o[k]=r[i]);LV[o.id]=o.lv||1;delete o.lv;rows.push(o)});

T('cpu',['id','br','nm','p','sk','perf','tdp','igpu','lv'],[
 ['g7400','Intel','Pentium Gold G7400',2100,'LGA1700',30,46,1,1],['i3_13f','Intel','Core i3-13100F',3100,'LGA1700',42,58,0,1],['i3_14f','Intel','Core i3-14100F',3400,'LGA1700',44,58,0,1],
 ['i5_13f','Intel','Core i5-13400F',5400,'LGA1700',60,65,0,2],['i5_12k','Intel','Core i5-12600K',6900,'LGA1700',68,125,1,2],['i5_13k','Intel','Core i5-13600K',8900,'LGA1700',74,125,1,3],
 ['i7_12f','Intel','Core i7-12700F',8900,'LGA1700',75,65,0,3],['i7_14f','Intel','Core i7-14700F',12900,'LGA1700',86,65,0,4],['i7_13k','Intel','Core i7-13700K',12500,'LGA1700',86,125,1,4],
 ['i9_13k','Intel','Core i9-13900K',18500,'LGA1700',95,125,1,6],['i9_14ks','Intel','Core i9-14900KS',25900,'LGA1700',100,150,1,8],
 ['u5_225','Intel','Core Ultra 5 225',7900,'LGA1851',66,65,1,3],['u5_245k','Intel','Core Ultra 5 245K',10900,'LGA1851',78,125,1,4],['u7_265k','Intel','Core Ultra 7 265K',14900,'LGA1851',92,125,1,5],['u9_285k','Intel','Core Ultra 9 285K',21900,'LGA1851',100,125,1,7],
 ['r5_5600x','AMD','Ryzen 5 5600X',4900,'AM4',53,65,0,1],['r5_5600gt','AMD','Ryzen 5 5600GT',4300,'AM4',47,65,1,1],['r7_5700x3d','AMD','Ryzen 7 5700X3D',8400,'AM4',75,105,0,3],['r7_5800x3d','AMD','Ryzen 7 5800X3D',10900,'AM4',79,105,0,4],
 ['r9_5900x','AMD','Ryzen 9 5900X',9900,'AM4',78,105,0,4],['r9_5950x','AMD','Ryzen 9 5950X',13500,'AM4',84,105,0,5],
 ['r5_8500g','AMD','Ryzen 5 8500G',5400,'AM5',58,65,1,2],['r5_8600g','AMD','Ryzen 5 8600G',7200,'AM5',64,65,1,2],['r7_8700g','AMD','Ryzen 7 8700G',10500,'AM5',74,65,1,3],
 ['r7_7700','AMD','Ryzen 7 7700',9500,'AM5',78,65,1,3],['r7_9700x','AMD','Ryzen 7 9700X',11900,'AM5',85,65,1,4],['r9_7900x','AMD','Ryzen 9 7900X',13900,'AM5',92,170,1,5],
 ['r9_9900x','AMD','Ryzen 9 9900X',17500,'AM5',99,120,1,6],['r9_9950x3d','AMD','Ryzen 9 9950X3D',27900,'AM5',110,170,1,8]]);
T('mb',['id','br','nm','p','sk','type','slots','lv'],[
 ['h610m5','Gigabyte','H610M DDR5',2900,'LGA1700','D5',2,1],['b760ma','ASUS','Prime B760M-A WiFi DDR5',4600,'LGA1700','D5',4,2],['b760g5','MSI','B760 Gaming Plus DDR5',5200,'LGA1700','D5',4,2],
 ['z790d4','MSI','Z790-P DDR4',6400,'LGA1700','D4',4,3],['z790h','ASUS','ROG Maximus Z790 Hero',19900,'LGA1700','D5',4,6],
 ['b860m','ASRock','B860M Pro',4400,'LGA1851','D5',2,3],['b860','MSI','B860 Tomahawk WiFi',6900,'LGA1851','D5',4,3],['z890','ASUS','ROG Strix Z890-E',15900,'LGA1851','D5',4,6],
 ['a520mk','ASUS','Prime A520M-K',1900,'AM4','D4',2,1],['b450m','MSI','B450M Pro-VDH',2300,'AM4','D4',4,1],['b550gp','MSI','B550 Gaming Plus',3900,'AM4','D4',4,2],['x570','ASUS','TUF X570-Plus',6500,'AM4','D4',4,4],
 ['a620m','ASRock','A620M-HDV',2900,'AM5','D5',2,1],['b650','MSI','B650 Gaming Plus WiFi',5900,'AM5','D5',4,2],['b650e','ASUS','ROG Strix B650E-F',9500,'AM5','D5',4,4],
 ['b850m','Gigabyte','B850M Aorus Elite',6200,'AM5','D5',4,3],['x670e','MSI','MPG X670E Carbon',15900,'AM5','D5',4,6],['x870e','ASUS','ROG Crosshair X870E Hero',24900,'AM5','D5',4,8]]);
T('ram',['id','br','nm','p','type','gb','rgb','lv'],[
 ['t4_8','TeamGroup','Elite DDR4 8GB 3200',650,'D4',8,0,1],['k4_16','Kingston','Fury Beast DDR4 16GB 3200',1300,'D4',16,0,1],['c4_16r','Corsair','Vengeance RGB DDR4 16GB 3600',1700,'D4',16,1,2],
 ['g4_32','G.Skill','Ripjaws V DDR4 32GB 3600',2900,'D4',32,0,3],['k4_32r','Kingston','Fury Beast RGB DDR4 32GB',3300,'D4',32,1,3],
 ['t5_16','TeamGroup','T-Create DDR5 16GB 6000',2000,'D5',16,0,1],['k5_16r','Kingston','Fury Beast RGB DDR5 16GB 6000',2500,'D5',16,1,2],['c5_24','Corsair','Vengeance DDR5 24GB 6000',3200,'D5',24,0,3],
 ['g5_32','G.Skill','Flare X5 DDR5 32GB 6000',4200,'D5',32,0,3],['c5_32r','Corsair','Dominator Titanium RGB DDR5 32GB',6500,'D5',32,1,5],['g5_48r','G.Skill','Trident Z5 RGB DDR5 48GB 6400',7900,'D5',48,1,6]]);
T('gpu',['id','br','nm','p','perf','w','pcie','lv'],[
 ['rtx3060','NVIDIA','GeForce RTX 3060 12GB',9200,45,170,1,1],['rtx5050','NVIDIA','GeForce RTX 5050 8GB',8900,47,130,1,1],['rtx5060','NVIDIA','GeForce RTX 5060 8GB',11200,58,145,1,2],
 ['rtx4060ti','NVIDIA','GeForce RTX 4060 Ti 8GB',14500,63,160,1,2],['rtx5060ti8','NVIDIA','GeForce RTX 5060 Ti 8GB',14900,66,180,1,2],
 ['rtx4070s','NVIDIA','GeForce RTX 4070 Super 12GB',21900,82,220,1,3],['rtx4070tis','NVIDIA','GeForce RTX 4070 Ti Super 16GB',29900,92,285,1,4],
 ['rtx4080s','NVIDIA','GeForce RTX 4080 Super 16GB',39900,106,320,1,5],['rtx4090','NVIDIA','GeForce RTX 4090 24GB',69900,125,450,1,7],['rtx5090','NVIDIA','GeForce RTX 5090 32GB',89900,140,575,1,9],
 ['rx6650xt','AMD','Radeon RX 6650 XT 8GB',8500,48,180,1,1],['rx7600xt','AMD','Radeon RX 7600 XT 16GB',11900,55,190,1,2],['rx9060xt8','AMD','Radeon RX 9060 XT 8GB',11500,63,150,1,2],
 ['rx7700xt','AMD','Radeon RX 7700 XT 12GB',15900,70,245,1,3],['rx9070','AMD','Radeon RX 9070 16GB',21900,88,220,1,4],['rx7900gre','AMD','Radeon RX 7900 GRE 16GB',19900,84,260,1,4],
 ['rx7900xt','AMD','Radeon RX 7900 XT 20GB',27900,98,315,1,5],['rx7900xtx','AMD','Radeon RX 7900 XTX 24GB',35900,108,355,1,6],
 ['b570','Intel','Arc B570 10GB',7900,46,150,1,1],['a750','Intel','Arc A750 8GB',7200,44,225,1,1],['a770','Intel','Arc A770 16GB',10500,50,225,1,2]]);
T('ssd',['id','br','nm','p','gb','lv'],[
 ['kx500','Kioxia','Exceria G2 500GB NVMe',1100,500,1],['nv3_1t','Kingston','NV3 1TB NVMe',1700,1000,1],['p3p1','Crucial','P3 Plus 1TB NVMe',1900,1000,1],['nm790','Lexar','NM790 1TB NVMe',2200,1000,2],
 ['nv3_2t','Kingston','NV3 2TB NVMe',3100,2000,2],['evo1','Samsung','990 EVO Plus 1TB NVMe',2900,1000,2],['evo2','Samsung','990 EVO Plus 2TB NVMe',4900,2000,3],
 ['sn850x1','WD','Black SN850X 1TB NVMe',3300,1000,3],['sn850x2','WD','Black SN850X 2TB NVMe',5600,2000,4],['t500','Crucial','T500 2TB NVMe',4700,2000,3],
 ['fc530','Seagate','FireCuda 530 2TB NVMe',6500,2000,5],['sn850x4','WD','Black SN850X 4TB NVMe',10900,4000,6],['s9100','Samsung','9100 PRO 2TB Gen5 NVMe',9900,2000,7]]);
T('psu',['id','br','nm','p','w','lv'],[
 ['p500','Aerocool','500W 80+ White',1100,500,1],['p600','Thermaltake','Smart 600W',1500,600,1],['p650g','Cooler Master','MWE 650W Gold',2600,650,2],['p700','Corsair','CX700 Bronze',2300,700,2],
 ['p750m','MSI','MAG A750GL Gold Modular',3500,750,2],['p850p','Seasonic','Focus 850W Platinum',5500,850,4],['p1000p','Corsair','RM1000x Gold',6500,1000,5],
 ['p1200','be quiet!','Dark Power 1200W Platinum',9900,1200,7],['p1600','Seasonic','Prime 1600W Titanium',17900,1600,9]]);
T('cooler',['id','br','nm','p','cap','kind','rgb','lv'],[
 ['se214','ID-Cooling','SE-214-XT ARGB',650,130,'air',1,1],['ak400w','DeepCool','AK400 White',990,150,'air',0,1],['pa120','Thermalright','Peerless Assassin 120 SE',1290,220,'air',0,2],
 ['ps120','Thermalright','Phantom Spirit 120 EVO',1690,240,'air',0,2],['fz36','Arctic','Freezer 36 ARGB',1190,180,'air',1,2],['ag620','DeepCool','AG620 ARGB',1890,220,'air',1,3],
 ['drp5','be quiet!','Dark Rock Pro 5',3900,260,'air',0,5],['lf3_240','Arctic','Liquid Freezer III 240',3300,260,'aio',0,3],['lf3_360','Arctic','Liquid Freezer III 360',4300,320,'aio',0,4],
 ['kr280','NZXT','Kraken 280 RGB',5900,290,'aio',1,5],['gal360','Lian Li','Galahad II Trinity 360',6900,330,'aio',1,6],['h150i','Corsair','iCUE H150i Elite 360',8500,340,'aio',1,7]]);
T('case',['id','br','n','p','slots','tray','wall','tint','op','lv'],[
 ['pink','',['Mid-Tower ชมพูพาสเทล','Pastel Pink Mid-Tower'],1500,3,0xf4c6d7,0xe9a8bf,0xffe0ec,.12,1],['green','',['Compact เขียวมินต์','Mint Compact'],1400,3,0xbfe8d4,0x8fd0b3,0xe0fff0,.12,1],
 ['navy','',['Airflow กรมท่า','Navy Airflow'],1800,4,0x14213d,0x1d2f55,0x9ec5ff,.1,2],['silver','',['อะลูมิเนียมเงิน','Silver Aluminium'],2600,3,0xb8bec8,0x9aa2ad,0xeef4ff,.1,3],
 ['wood','',['หน้ากากลายไม้','Wood Front'],2900,4,0x3b2a1e,0x5a3f2b,0xffe3c4,.1,3],['purple','',['นีออนม่วง','Neon Purple'],2400,4,0x1d0f33,0x3a1b66,0xd5b3ff,.1,3],
 ['yellow','',['Gaming เหลืองสด','Yellow Gaming'],2200,4,0x2a240a,0x6b5a12,0xfff2a6,.11,2],['orange','',['Mesh ส้ม','Orange Mesh'],2000,4,0x2b1608,0x8a3b0c,0xffd0a6,.08,2],
 ['fullblk','',['Full Tower ดำด้าน','Full Tower Matte Black'],4900,4,0x0d0e12,0x16181e,0xbcd6ff,.07,5],['aquar','',['ตู้ปลากระจก 2 ด้าน','Dual-Glass Aquarium'],3900,4,0xf2f3f6,0xdfe3ea,0xffffff,.06,4]]);
T('fan',['id','br','nm','p','rgb','lv'],[
 ['f140','Arctic',['พัดลม P14 140mm','P14 140mm fan'],290,0,1],['fp12','Arctic',['พัดลม P12 120mm','P12 120mm fan'],220,0,1],['fnoct','Noctua','NF-A12x25',1190,0,4],
 ['fbq','be quiet!',['Silent Wings 4','Silent Wings 4'],890,0,3],['funi','Lian Li',['UNI FAN SL ARGB','UNI FAN SL ARGB'],990,1,3],['fcorsair','Corsair',['iCUE LX ARGB','iCUE LX ARGB'],890,1,2]]);
T('mon',['id','br','nm','p','hz','lv'],[
 ['m22','Samsung',['จอ 22" FHD 75Hz','22" FHD 75Hz'],2300,75,1],['m24_165','MSI',['จอ 24" FHD 165Hz','24" FHD 165Hz'],3900,165,1],['m24_240','ASUS',['จอ 24" FHD 240Hz','24" FHD 240Hz'],6900,240,3],
 ['m27_165','Gigabyte',['จอ 27" FHD 165Hz','27" FHD 165Hz'],4500,165,2],['m27_4k','Dell',['จอ 27" 4K 60Hz','27" 4K 60Hz'],8900,60,3],['m27_4k160','LG',['จอ 27" 4K 160Hz','27" 4K 160Hz'],14900,160,5],
 ['m32c','Samsung',['จอโค้ง 32" QHD 165Hz','32" Curved QHD 165Hz'],8500,165,3],['m32oled','Samsung',['จอ 32" 4K OLED 240Hz','32" 4K OLED 240Hz'],32900,240,8],
 ['m49','Samsung',['จอ 49" Super Ultrawide','49" Super Ultrawide'],29900,144,7],['mport','ASUS',['จอพกพา 15.6"','15.6" portable monitor'],4900,60,2]]);
T('kb',['id','br','nm','p','rgb','lv'],[
 ['kb1','Nubwo',['คีย์บอร์ดยาง RGB','Membrane RGB keyboard'],390,1,1],['kb2','Logitech',['คีย์บอร์ดไร้สาย K380','K380 wireless keyboard'],1090,0,1],['kb3','Keychron',['Keychron K2 ไร้สาย','Keychron K2 wireless'],2900,1,2],
 ['kb4','Royal Kludge',['RK84 Hot-swap','RK84 hot-swap'],1690,1,1],['kb5','Corsair',['K70 RGB Pro','K70 RGB Pro'],4900,1,4],['kb6','Wooting',['Wooting 60HE','Wooting 60HE'],6500,1,6],
 ['kb7','Logitech',['G915 TKL ไร้สาย','G915 TKL wireless'],7500,1,6],['kb8','SteelSeries',['Apex Pro TKL','Apex Pro TKL'],7900,1,7]]);
T('mouse',['id','br','nm','p','rgb','lv'],[
 ['ms1','Nubwo',['เมาส์ RGB ราคาประหยัด','Budget RGB mouse'],250,1,1],['ms2','Logitech',['G102 Lightsync','G102 Lightsync'],590,1,1],['ms3','Razer',['DeathAdder Essential','DeathAdder Essential'],890,0,1],
 ['ms4','Logitech',['G304 ไร้สาย','G304 wireless'],1190,0,2],['ms5','Zowie',['EC2-CW ไร้สาย','EC2-CW wireless'],4590,0,5],['ms6','Logitech',['G Pro X Superlight 2','G Pro X Superlight 2'],4990,0,5],
 ['ms7','Razer',['Viper V3 Pro','Viper V3 Pro'],5490,0,6],['ms8','Logitech',['MX Master 3S','MX Master 3S'],3290,0,3]]);
T('spk',['id','br','nm','p','lv'],[
 ['sp3','Edifier',['R1080BT บลูทูธ','R1080BT Bluetooth'],2290,2],['sp4','Logitech',['Z407 ซับวูฟเฟอร์','Z407 with subwoofer'],2990,2],['sp5','Creative',['Pebble V3','Pebble V3'],1190,1],
 ['sp6','Razer',['Leviathan V2 ซาวด์บาร์','Leviathan V2 soundbar'],7490,5],['sp7','Edifier',['MR4 มอนิเตอร์สตูดิโอ','MR4 studio monitors'],3990,3]]);
T('hs',['id','br','nm','p','lv'],[
 ['hs3','Nubwo',['หูฟังเกมมิ่งราคาประหยัด','Budget gaming headset'],490,1],['hs4','HyperX',['Cloud III','Cloud III'],2990,2],['hs5','Logitech',['G435 ไร้สาย','G435 wireless'],1990,2],
 ['hs6','Razer',['BlackShark V2 Pro','BlackShark V2 Pro'],6490,5],['hs7','Sony',['INZONE H9','INZONE H9'],8990,6],['hs8','SteelSeries',['Arctis Nova Pro','Arctis Nova Pro'],12900,8]]);

K.apply(rows);
const NEW=rows.map(r=>r.id),BASE={};NEW.concat(...Object.values(K.lists).map(l=>l.map(o=>o.id))).forEach(id=>{const o=K.get(id);if(o)BASE[id]=o.p});

/* ---------- ปลดล็อกตามเลเวลร้าน ---------- */
const lv=()=>typeof Meta!='undefined'&&Meta.state?Meta.state.lv:1;let shownLv=0;
function gate(){const L_=lv();if(L_===shownLv)return;const first=!shownLv;shownLv=L_;K.apply(NEW.map(id=>({id,off:LV[id]>L_?1:0})));
 const fresh=NEW.filter(id=>LV[id]===L_);if(!first&&fresh.length&&typeof toast=='function')setTimeout(()=>toast('🔓 '+L(['สินค้าใหม่ปลดล็อก ','New parts unlocked: '])+fresh.length+L([' ชิ้น',''])),1500)}

/* ---------- ราคาประจำวัน + Flash Sale ---------- */
const rng=seed=>()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
let priceDay=null,sale=[];
function prices(){if(typeof s=='undefined'||s.day===priceDay)return;priceDay=s.day;const r=rng(s.day*7919+17),drift=['cpu','gpu','ram','ssd'];
 const pool=Object.keys(BASE).filter(id=>{const o=K.get(id);return o&&['cpu','gpu','ram','ssd','mon','cooler'].includes(o.cat)&&(LV[id]||1)<=lv()});
 sale=[];for(let i=0;i<4&&pool.length;i++)sale.push(pool.splice(Math.floor(r()*pool.length),1)[0]);
 K.apply(Object.keys(BASE).map(id=>{const o=K.get(id);if(!o)return null;let p=BASE[id];if(drift.includes(o.cat))p*=1+(r()-.5)*.08;if(sale.includes(id))p*=.8;return{id,p:Math.max(50,Math.round(p/10)*10),off:(LV[id]||1)>lv()?1:0}}).filter(Boolean));
 if(s.day>1&&typeof toast=='function')setTimeout(()=>toast('🔥 Flash Sale -20%: '+sale.map(id=>K.get(id).name).join(', ')),12000)}

gate();prices();setInterval(()=>{gate();prices()},2000);
return{get sale(){return sale},level:id=>LV[id]||1,count:()=>Object.values(K.lists).reduce((a,l)=>a+l.length,0)}})();
