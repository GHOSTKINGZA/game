/* ชื่อปุ่มตามตำแหน่งบนคีย์บอร์ด (e.code) — ใช้ได้ทุกภาษา เช่นแป้นไทย ไ ห ก ด = W A S D */
function keyName(e){const c=e.code||'';if(c.startsWith('Key'))return c.slice(3).toLowerCase();if(c=='Space')return ' ';if(c.startsWith('Shift'))return 'shift';if(c.startsWith('Control'))return 'control';if(c.startsWith('Digit'))return c.slice(5);return (e.key||'').toLowerCase()}
/* game.js — โต๊ะประกอบคอม: สถานะเกม, ฉาก 3D ของเคส, กติกาการประกอบ */
const $=i=>document.getElementById(i),cv=$('cv');
const P={psu:{n:['พาวเวอร์ซัพพลาย PSU','PSU'],e:'🔌',z:[150,440,260,110],sc:[[162,452],[398,452],[162,538],[398,538]],zs:.62},
mobo:{n:['เมนบอร์ด','Motherboard'],e:'🟩',z:[300,50,260,310],sc:[[312,62],[548,62],[312,240],[548,268],[312,348],[548,348]],zs:.17},
cpu:{n:['ซีพียู','CPU'],e:'🧠',z:[370,90,60,60],need:'mobo'},
paste:{n:['ซิลิโคนระบายความร้อน','Thermal paste'],e:'🧴',z:[370,90,60,60],need:'cpu'},
cooler:{n:['ชุดระบายความร้อน CPU','CPU Cooler'],e:'🌀',z:[344,64,112,112],need:'cpu'},
ram1:{n:['แรม แท่ง 1','RAM 1'],e:'📟',z:[484,75,20,95],need:'mobo'},
nvme:{n:['NVMe SSD','NVMe SSD'],e:'💾',z:[330,205,90,18],sc:[[428,214]],need:'mobo',zs:.15},
gpu:{n:['การ์ดจอ GPU','Graphics card'],e:'🎮',z:[272,256,278,50],sc:[[278,266],[278,296]],need:'mobo',zs:.6},
led:{n:['ไฟ LED เส้น RGB','RGB LED strip'],e:'🌈',z:[140,24,620,26]}};
const DESKI={mon:{n:['จอมอนิเตอร์','Monitor'],e:'🖥️'},kb:{n:['คีย์บอร์ด','Keyboard'],e:'⌨️'},mouse:{n:['เมาส์','Mouse'],e:'🖱️'},spk:{n:['ลำโพง','Speakers'],e:'🔈'},hs:{n:['หูฟัง','Headset'],e:'🎧'}};
const C={atx:{n:['สาย ATX 24 พิน','24-pin ATX'],s:'ATX24',c:'#f5c542',a:[422,470],b:[552,218],g:[598,218],need:'mobo',req:1,gx:590},
eps:{n:['สาย CPU EPS 8 พิน','8-pin CPU EPS'],s:'EPS8',c:'#4aa8ff',a:[422,492],b:[360,66],g:[332,31],need:'mobo',req:1,gx:335},
pcie:{n:['สาย PCIe การ์ดจอ','PCIe GPU power'],s:'PCIe',c:'#ff6b6b',a:[422,514],b:[515,258],g:[598,270],need:'gpu',req:1,gx:606},
sfan:{n:['สายพัดลมเคส (ทางเลือก)','Case fan (optional)'],s:'FAN',c:'#6ee7a0',a:[240,110],b:[312,117],need:'mobo',nr:[]},
fp:{n:['สายหน้าเคส F_PANEL (ทางเลือก)','Front panel (optional)'],s:'F_PNL',c:'#c792ea',a:[745,470],b:[510,343],need:'mobo',g:[510,398],gx:510},
usb3:{n:['สาย USB 3.0 หน้าเคส (ทางเลือก)','Front USB 3.0 (optional)'],s:'USB3',c:'#3b82f6',a:[748,420],b:[540,240],need:'mobo',g:[598,250],gx:612},
hda:{n:['สายเสียงหน้าเคส HD_AUDIO (ทางเลือก)','Front HD_AUDIO (optional)'],s:'AUDIO',c:'#f97316',a:[748,540],b:[372,352],need:'mobo',g:[372,398],gx:372},
sata:{n:['สาย SATA ข้อมูล (บอร์ด → SSD ลูกค้า)','SATA data (board → customer SSD)'],s:'SATA',c:'#e2412f',a:[455,350],b:[614,452],need:'mobo',hdd:1,nr:[[455,428],[614,428]]},
satap:{n:['สายไฟ SATA (PSU → SSD ลูกค้า)','SATA power (PSU → customer SSD)'],s:'SATA PWR',c:'#cbd5e1',a:[422,536],b:[652,452],need:'psu',req:1,hdd:1,nr:[[560,536],[560,428],[652,428]]}};
const hdd=()=>!!(s.job&&s.job.spec&&s.job.spec.hdd);   /* this job comes with the customer's 2.5" SATA SSD to wire up */

/* ---------- สถานะ ---------- */
const fresh=()=>({io:{},rl:{},esd:false,route:null,inst:{},scr:{},cab:{},own:{},var:{},desk:{},led:false,spent:0,fn:0,sel:null,hold:null,drag:null,hint:null,hintT:-9,pw:false,fail:false,booted:false,panelOn:true,xray:false,rear:false,cam:'all',tab:'parts',res:null});
let s=Object.assign({lang:'th',mute:false,t:0,pt:{x:-99,y:-99},money:50000,goal:0,won:false,rep:0,jobs:0,job:null,view:'shop',started:false,
 rgb:{mode:'rainbow',color:'#00e5ff',speed:1,bright:1,preview:false},theme:'garage',dim:false,wall:'aurora'},fresh());
const L=a=>a[s.lang=='th'?0:1],say=a=>{s.hint=a;s.hintT=s.t},baht=n=>'฿'+Math.round(n).toLocaleString();
const IDLE=K.defaultSpec(),spec=()=>s.job?s.job.spec:IDLE;
const O=()=>{const p=spec(),c=K.get(p.cpu),m=K.get(p.mb),r=K.get(p.ram),g=p.gpu?K.get(p.gpu):null;return{b:c.br=='Intel'?'i':'a',cpu:c.name,sk:c.sk,mb:m.name,m:r.type,ram:p.qty,gpu:g?g.name:0,pcie:g?g.pcie:0}};
const slots=()=>K.get(spec().mb).slots,CS=()=>K.get(spec()['case']);
const RL=()=>s.rl||(s.rl={});
const ramN=()=>[1,2,3,4].reduce((a,i)=>a+(s.inst['ram'+i]?1:0),0),RQ=()=>['atx','eps'].concat(O().gpu&&O().pcie?['pcie']:[],hdd()?['sata','satap']:[]);
const got=id=>{if(id in DESKI)return !!s.desk[id];if(id=='led')return s.led;if(id=='fan')return s.fn>=CS().slots;const a=P[id].al;return a=='ram'?ramN()>=slots():!!s.inst[a||id]};

/* ---------- ถาดอุปกรณ์ + ราคา ---------- */
/* ชิ้นที่ตรงออเดอร์ใช้ของในสเปค ส่วนอีกค่ายเป็นตัวหลอกให้เลือกผิดได้ */
function partFor(id){const p=spec(),o=O(),d5=o.m=='D5';
 if(id=='mbI')return K.get(o.b=='i'?p.mb:d5?'b760m5':'b660m4');if(id=='mbA')return K.get(o.b=='a'?p.mb:d5?'b650m':'b550m');
 if(id=='cpuI')return K.get(o.b=='i'?p.cpu:'i5b');if(id=='cpuA')return K.get(o.b=='a'?p.cpu:'r5600');
 if(id=='rD4')return K.get(d5?'k4_8':p.ram);if(id=='rD5')return K.get(d5?p.ram:'k5_8');
 if(id=='fan')return K.get(p.fan);if(id=='led')return K.get('strip');if(id=='paste')return K.get('paste');if(id=='nvme')return K.get(p.ssd);
 return K.get(p[id])}
const isFree=()=>!s.job||s.job.mode=='free';
const pr=id=>isFree()?0:partFor(id).p;
const wallet=()=>s.job&&s.job.mode=='budget'?s.job.wallet:s.money;
const pay=v=>{if(s.job&&s.job.mode=='budget')s.job.wallet+=v;else s.money+=v};
/* easy mode only lays out the parts that fit this job; real mode also shows the wrong brand and memory type */
const TRAY=()=>{const o=O(),no=typeof Guide!='undefined'&&Guide.easy?[o.b=='i'?'mbA':'mbI',o.b=='i'?'cpuA':'cpuI',o.m=='D4'?'rD5':'rD4']:[];return['psu','mbI','mbA','cpuI','cpuA','paste','cooler','fan','rD4','rD5','nvme'].concat(o.gpu?['gpu']:[],['led'],K.DESK.filter(k=>spec()[k])).filter(k=>!no.includes(k)||got(k))};
const addV=(id,al,e)=>{P[id]=Object.assign({},P[al=='ram'?'ram1':al],{al,e});delete P[id].sc;delete P[id].zs};
addV('mbI','mobo','🟦');addV('mbA','mobo','🟥');addV('cpuI','cpu','🧠');addV('cpuA','cpu','🧠');addV('rD4','ram','📟');addV('rD5','ram','📟');
const RX=()=>slots()==4?[462,488,514,540]:[514,540],rk=()=>{for(const i of (slots()==4&&O().ram==2?[2,4,1,3]:[1,2,3,4]))if(i<=slots()&&!s.inst['ram'+i])return 'ram'+i};
['rD4','rD5'].forEach(k=>Object.defineProperty(P[k],'z',{get:()=>{const k2=rk();return[RX()[(k2?+k2[3]:1)-1]||462,75,18,95]},enumerable:true}));
[2,3,4].forEach(i=>P['ram'+i]=Object.assign({},P.ram1,{n:['แรม แท่ง '+i,'RAM '+i]}));
[1,2,3,4].forEach(i=>Object.defineProperty(P['ram'+i],'z',{get:()=>[RX()[i-1]||462,75,18,95],enumerable:true,configurable:true}));
const FS=[[200,110],[730,100],[730,220],[730,340]];
P.fan={n:['พัดลมเคส','Case fan'],e:'🌬️',get z(){const f=FS[Math.min(s.fn,3)];return[f[0]-40,f[1]-40,80,80]}};

/* ถ้ามีการรื้อชิ้นส่วน ต้องเปิดเครื่องทดสอบใหม่ */
const changed=()=>{s.pw=false;s.booted=false;s.res=null;if(s.rl)delete s.rl.xmp};
const ORDK=['cooler','gpu','ram4','ram3','ram2','ram1','nvme','cpu','mobo','psu'];
function pull(p){if(s.fn){const f=FS[s.fn-1];if(inZ([f[0]-40,f[1]-40,80,80],p,0)){s.fn--;s.own.fan=(s.own.fan||0)+1;changed();tone(350,.12,'triangle');say(['ถอดพัดลมออกแล้ว','Fan removed']);ui();return}}for(const id in s.cab)if(pts(id).some(q=>Math.hypot(q[0]-p.x,q[1]-p.y)<(s.cab[id].neat?10:16))){delete s.cab[id];changed();tone(300,.1);say(['ถอดสายออกแล้ว','Cable unplugged']);ui();return}
 const k=ORDK.find(k=>s.inst[k]&&inZ(P[k].z,p,0));
 if(!k){if(s.led&&inZ(P.led.z,p,4)){s.led=false;s.own.led=(s.own.led||0)+1;changed();tone(350,.12,'triangle');say(['ถอดไฟ LED แล้ว','LED strip removed']);ui()}return}
 const w=a=>{say(a);bad()};
 if(P[k].sc&&P[k].sc.some((_,i)=>(s.scr[k+i]||0)>0))return w(['คลายสกรูออกให้หมดก่อน (เลือกเครื่องมือ 🔩 คลายสกรู)','Unscrew every screw first (🔩 tool)']);
 if(k=='mobo'&&['cpu','ram1','ram2','ram3','ram4','nvme','gpu'].some(x=>s.inst[x]))return w(['ถอดชิ้นส่วนที่อยู่บนเมนบอร์ดก่อน','Remove the parts on the motherboard first']);
 if(k=='cpu'&&s.inst.cooler)return w(['ถอดชุดระบายความร้อนก่อน','Remove the cooler first']);
 if(Object.keys(s.cab).some(c=>C[c].need==k||(k=='psu'&&C[c].req)))return w(['ถอดสายที่เสียบอยู่ก่อน (เครื่องมือ ✋ แล้วคลิกที่สาย)','Unplug the cables first (✋ tool, click the cable)']);
 const v=s.var[k];s.own[v]=(s.own[v]||0)+1;delete s.inst[k];delete s.var[k];if(k=='cpu'){delete s.inst.paste;delete RL().cpu;delete RL().paste}
 if(P[k].sc)P[k].sc.forEach((_,i)=>delete s.scr[k+i]);changed();tone(350,.12,'triangle');say(['ถอดออกแล้ว — ชิ้นส่วนกลับไปอยู่ในถาด','Removed — the part is back in your tray']);ui()}

const sd=id=>P[id].sc.every((_,i)=>(s.scr[id+i]||0)>=100);
/* ขั้นตอนประกอบ [ข้อความ, ตรวจว่าเสร็จ] */
function steps(){const q=O(),p=spec(),d=q.gpu&&q.pcie?' / PCIe':'',extra=K.DESK.filter(k=>p[k]),o=[
 [['ถอดแผงข้างเคส','Remove the side panel'],()=>!s.panelOn],
 [['ติดตั้ง PSU + ขันสกรู 4 ตัว','Mount PSU + 4 screws'],()=>s.inst.psu&&sd('psu')],
 [[`ติดตั้งเมนบอร์ด ${q.mb} + สกรู 6 ตัว`,`Mount ${q.mb} + 6 screws`],()=>s.inst.mobo&&sd('mobo')],
 [[`ใส่ซีพียู ${q.cpu}`,`Install ${q.cpu}`],()=>s.inst.cpu],
 [['ทาซิลิโคน + ติดตั้งชุดระบายความร้อน','Thermal paste + CPU cooler'],()=>s.inst.paste&&s.inst.cooler],
 [[`ใส่ RAM DDR${q.m[1]} จำนวน ${q.ram} แท่ง`,`Install ${q.ram} × DDR${q.m[1]} RAM`],()=>ramN()>=q.ram],
 [[q.gpu?`NVMe + ${q.gpu} (ขันสกรู)`:'NVMe SSD (ใช้กราฟิกออนบอร์ด)',q.gpu?`NVMe + ${q.gpu} (screws)`:'NVMe SSD (using iGPU)'],()=>s.inst.nvme&&sd('nvme')&&(!q.gpu||(s.inst.gpu&&sd('gpu')))],
 [[`ติดพัดลมเคส ${p.fans} ตัว`,`Install ${p.fans} case fan(s)`],()=>s.fn>=p.fans],
 [['เสียบสาย 24-pin / EPS'+d+(hdd()?' / SATA':''),'Plug 24-pin / EPS'+d+(hdd()?' / SATA':'')],()=>RQ().every(i=>s.cab[i])]];
 if(p.strip||extra.length)o.push([['ติดไฟ RGB / จัดอุปกรณ์บนโต๊ะ','RGB strip / desk gear'],()=>(!p.strip||s.led)&&extra.every(k=>s.desk[k])]);
 o.push([['ต่อสายหลังเครื่อง: ไฟ AC · จอ · USB · LAN/Wi-Fi','Rear I/O: AC · display · USB · LAN/Wi-Fi'],()=>!!window.IO&&IO.done()]);
 o.push([['กดปุ่มเปิดเครื่อง','Press the power button'],()=>s.booted]);return o}
const screws=()=>{const o=[];for(const id in P)if(P[id].sc&&s.inst[id])P[id].sc.forEach((q,i)=>o.push({k:id+i,x:q[0],y:q[1],z:P[id].zs}));return o};
const inZ=(z,p,d=8)=>p.x>z[0]-d&&p.x<z[0]+z[2]+d&&p.y>z[1]-d&&p.y<z[1]+z[3]+d,near=(p,q,r=16)=>Math.hypot(p.x-q[0],p.y-q[1])<r;
let AC;const audio=()=>{try{AC=AC||new(window.AudioContext||webkitAudioContext)();if(AC.state=='suspended')AC.resume()}catch(e){}return AC};
function tone(f,d,ty='sine',v=.06,dl=0){if(s.mute)return;v*=Settings.gain();if(v<=.0002)return;try{audio();const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+dl;o.type=ty;o.frequency.value=f;o.connect(g);g.connect(AC.destination);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.start(t);o.stop(t+d)}catch(e){}}
const okS=()=>[523,659,784].forEach((f,i)=>tone(f,.15,'triangle',.07,i*.09)),bad=()=>{tone(130,.25,'sawtooth',.05);if(typeof Guide!='undefined')Guide.shake()};
/* cable geometry (2D plane coords, shared with 3D) */
const mid=(a,b,k=55)=>[(a[0]+b[0])/2,(a[1]+b[1])/2+k];
/* เส้นทางสาย 3 แบบ: เพิ่งเสียบ (ห้อยโค้ง) · เรียบร้อย (ร้อยหลังถาดผ่านช่องยาง หรือเดินชิดขอบ) · จัดเอง (ผู้เล่นลากจุดดัด r.w) */
const crv=(P,n)=>new THREE.CatmullRomCurve3(P.map(q=>new THREE.Vector3(q[0],q[1],0)),false,'centripetal').getPoints(n).map(v=>[v.x,v.y]);
const poly=P=>{const o=[];for(let i=0;i<P.length-1;i++){const [x0,y0]=P[i],[x1,y1]=P[i+1],n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/8));for(let k=0;k<n;k++)o.push([x0+(x1-x0)*k/n,y0+(y1-y0)*k/n])}o.push(P[P.length-1]);return o};
function pts(id){const c=C[id],r=s.cab[id],o=[];
 if(r.w)return crv([c.a,...r.w,c.b],40);
 if(r.neat){if(c.nr)return poly([c.a,...c.nr,c.b]);const n=12;for(let i=0;i<=n;i++)o.push([c.g[0]+(c.b[0]-c.g[0])*i/n,c.g[1]+(c.b[1]-c.g[1])*i/n]);return o}
 const m=mid(c.a,c.b);for(let i=0;i<=24;i++){const t=i/24,u=1-t;o.push([u*u*c.a[0]+2*u*t*m[0]+t*t*c.b[0],u*u*c.a[1]+2*u*t*m[1]+t*t*c.b[1]])}return o}
function blk(id){if(s.cab[id].neat)return null;for(const p of pts(id).map(q=>({x:q[0],y:q[1]}))){
 if(s.inst.cooler&&Math.hypot(p.x-400,p.y-120)<58)return 'cooler';if(s.inst.gpu&&inZ(P.gpu.z,p,0))return 'gpu';if((s.inst.ram1||s.inst.ram2)&&inZ([484,75,46,95],p,0))return 'ram'}return null}
function cableScore(){let sum=0,w=[];const ids=RQ();ids.forEach(id=>{const c=C[id],r=s.cab[id];if(!r){w.push(L(['ยังไม่เสียบ ','Unplugged: '])+L(c.n));return}
 if(r.neat){sum+=100;return}const b=blk(id);
 if(r.w){sum+=b?35:95;if(b)w.push(L(c.n)+L([' (จัดเอง) พาดผ่าน ',' (hand-routed) crosses '])+b+' ⚠');return}
 sum+=b?20:55;w.push(L(c.n)+(b?L([' บังการไหลของอากาศ ('+b+')',' blocks airflow ('+b+')']):L([' ยังไม่ได้จัด',' not tidied']))+' ⚠')});
 Object.keys(s.cab).filter(id=>!ids.includes(id)&&!s.cab[id].neat&&!s.cab[id].w).forEach(id=>w.push('· '+L(C[id].n)+L([' ยังไม่ได้จัด (ไม่หักคะแนน)',' not tidied (no penalty)'])));
 return{pct:ids.length?Math.round(sum/ids.length):100,w}}
/* จัดสายเอง: เลือกสาย แล้วลากจุดดัดสีเหลือง 3 จุด */
let rdrag=null;
function routePick(id){const r=s.cab[id];if(!r)return;s.route=id;if(!r.w){const c=C[id],m=mid(c.a,c.b,30);r.w=[.25,.5,.75].map(t=>{const u=1-t;return[u*u*c.a[0]+2*u*t*m[0]+t*t*c.b[0],u*u*c.a[1]+2*u*t*m[1]+t*t*c.b[1]]})}r.neat=false;
 tone(700,.05,'triangle');say(['ลากจุดสีเหลืองเพื่อดัดสาย ให้เลี่ยงฮีตซิงก์ แรม และการ์ดจอ (เลี่ยงได้ = คะแนนจัดสายเกือบเต็ม)','Drag the yellow points to bend the cable around the cooler, RAM and GPU']);ui()}
const routeHandles=()=>{const r=s.route&&s.cab[s.route];return r&&r.w?r.w.map((q,i)=>({id:s.route,i,x:q[0],y:q[1]})):[]};
function toggleNeat(id){const r=s.cab[id],c=C[id];r.neat=!r.neat;delete r.w;if(s.route==id)s.route=null;tone(r.neat?600:300,.08,'triangle');
 say(r.neat?(c.g?['ร้อยสายผ่านช่องยางไปหลังถาดเรียบร้อย ✓ ดูได้ที่มุม "ด้านหลัง"','Routed behind the tray through the grommet ✓ (see the "Rear" view)']:['เดินสายชิดขอบเรียบร้อย ✓','Run tidily along the edges ✓']):['ดึงสายออกมา สายพาดผ่านชิ้นส่วน','Cable pulled loose: it now crosses parts']);ui()}
/* แผงจัดสายด้านข้าง: คะแนน ปุ่มจัดอัตโนมัติ/จัดเอง และรายการสายที่เสียบแล้ว (แตะเพื่อจัด) */
function cabSide(cs){const ids=Object.keys(s.cab),cls=cs.pct>=90?'ok':cs.pct>=60?'mid':'low';
 return `<details class="sec cabsec" ${s.cabOpen!==false?'open':''} ontoggle="s.cabOpen=this.open"><summary><h3>🔌 ${L(['จัดสาย','Cables'])}<i class="${cls}">${cs.pct}%</i></h3><div class="pb2 cpb"><i style="width:${cs.pct}%"></i></div></summary>
 <div class="cbtn2"><button class="go" onclick="tidyAll()">🪄 ${L(['จัดให้อัตโนมัติ','Auto-tidy'])}</button><button class="${s.sel=='route'?'on':''}" onclick="trayPick('route',event)">✋ ${L(['จัดเอง','By hand'])}</button></div>
 <small class="chint">${s.sel=='route'?L(['แตะสายในเคส แล้วลากจุดสีเหลืองให้สายเลี่ยงฮีตซิงก์ แรม การ์ดจอ','Tap a cable, then drag the yellow points around the cooler, RAM and GPU']):L(['แตะสายในเคสหรือในรายการเพื่อร้อยให้เรียบร้อย','Tap a cable (in the case or below) to tidy it'])}</small>
 <ul class="cabl">${ids.map(k=>{const r=s.cab[k],b=blk(k),st=r.neat?['c2',['✓ เรียบร้อย','✓ Tidy']]:b?['c4',['⚠ บัง '+b,'⚠ blocks '+b]]:r.w?['c3',['✋ จัดเอง','✋ Hand']]:['c1',['ยังไม่จัด','Untidy']];return `<li class="${s.route==k?'sel':''}" onclick="${s.sel=='route'?`routePick('${k}')`:`toggleNeat('${k}')`}">${cabSw(C[k].c)}<span>${L(C[k].n).replace(/ \((ทางเลือก|optional)\)/i,'')}</span><em class="chip ${st[0]}">${L(st[1])}</em></li>`}).join('')}</ul>
 ${cs.w.filter(x=>x.includes('⚠')).map(x=>`<div class="w">${x}</div>`).join('')}</details>`}
function tidyAll(){let n=0;for(const id in s.cab){if(!s.cab[id].neat){s.cab[id].neat=true;delete s.cab[id].w;n++}}s.route=null;if(s.sel=='route')s.sel=null;
 if(n){okS();say(['🪄 จัดสายให้ทุกเส้นแล้ว ✓','🪄 Every cable tidied ✓'])}else say(['สายเรียบร้อยอยู่แล้ว','Cables are already tidy']);ui()}
const cabSw=c=>`<svg width="36" height="18" viewBox="0 0 36 18" aria-hidden="true"><path d="M2 13C9 2 17 17 25 8" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="24" y="3" width="10" height="11" rx="2" fill="#1f2937"/><rect x="24" y="3" width="3" height="11" fill="${c}"/></svg>`;
/* แท็บ "สายในเคส": คะแนน + ปุ่มจัดอัตโนมัติ/จัดเอง + การ์ดสายพร้อมสถานะ */
function cabTray(){const cs=cableScore(),rq=RQ(),ids=Object.keys(C).filter(k=>(k!='pcie'||(O().gpu&&O().pcie))&&(!C[k].hdd||hdd()));
 const head=`<div class="cabh"><div class="cht"><b>🔌 ${L(['จัดสาย','Cable management'])}</b><em class="${cs.pct>=90?'ok':cs.pct>=60?'mid':'low'}">${cs.pct}%</em></div><div class="cbar"><i style="width:${cs.pct}%"></i></div>
 <div class="cbtn"><button class="go" onclick="tidyAll()">🪄 ${L(['จัดให้อัตโนมัติ','Auto-tidy'])}</button><button class="${s.sel=='route'?'on':''}" onclick="trayPick('route',event)">✋ ${L(['จัดเอง','By hand'])}</button></div>
 <small>${s.sel=='route'?L(['แตะสายในเคส แล้วลากจุดสีเหลือง','Tap a cable, then drag the yellow points']):L(['แตะสายที่เสียบแล้วเพื่อร้อยให้เรียบร้อย','Tap a plugged cable to tidy it'])}</small></div>`;
 return head+ids.map(k=>{const r=s.cab[k],b=r&&blk(k),st=!r?['c0',rq.includes(k)?['ต้องเสียบ','Required']:['ทางเลือก','Optional']]:r.neat?['c2',['✓ เรียบร้อย','✓ Tidy']]:b?['c4',['⚠ บังลม '+b,'⚠ blocks '+b]]:r.w?['c3',['✋ จัดเอง','✋ Hand-routed']]:['c1',['เสียบแล้ว · ยังไม่จัด','Plugged · untidy']];
  return `<div class="it itc ${s.sel==k||s.route==k?'sel':''} ${r&&r.neat?'dn':''} ${Guide.nextKey()==k?'nx':''}" data-id="${k}"><div class="cw">${cabSw(C[k].c)}<span>${L(C[k].n)}</span></div><span class="chip ${st[0]}">${L(st[1])}</span></div>`}).join('')}

/* ---------- 3D ---------- */
const ren=new THREE.WebGLRenderer({canvas:cv,antialias:Settings.st.aa,preserveDrawingBuffer:false});ren.shadowMap.enabled=true;ren.toneMapping=THREE.CustomToneMapping;ren.toneMappingExposure=.95;ren.setPixelRatio(Math.min(2,devicePixelRatio));
const sc=new THREE.Scene();sc.background=new THREE.Color(0x262b36);const cam=new THREE.PerspectiveCamera(40,1.5,.1,100);
const hemi=new THREE.HemisphereLight(0xffffff,0x334455,.65),dl=new THREE.DirectionalLight(0xffffff,.65);sc.add(hemi,dl);dl.position.set(3,5,8);dl.castShadow=true;dl.shadow.mapSize.set(1024,1024);Object.assign(dl.shadow.camera,{left:-9,right:9,top:8,bottom:-8,near:1,far:30});const pl2=new THREE.PointLight(0xffffff,0,9);pl2.position.set(0,.5,2.2);sc.add(pl2);
const M=(c,e,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.55,metalness:.25},e?{emissive:e,emissiveIntensity:.8}:{},o));
const V3=(x,y,z)=>new THREE.Vector3((x-450)/100,(300-y)/100,z),G=(par=sc)=>{const g=new THREE.Group();par.add(g);return g};
function B(par,x,y,w,h,d,z,col,o){const m=new THREE.Mesh(new THREE.BoxGeometry(w/100,h/100,d),typeof col=='number'?M(col,0,o):col);m.position.set((x+w/2-450)/100,(300-y-h/2)/100,z);m.castShadow=m.receiveShadow=true;par.add(m);return m}
/* ---------- ระบบไฟ RGB ---------- */
const fans=[],rgb=[];
const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
/* สร้างวัสดุเรืองแสง 1 โซน: tag = ชนิดอุปกรณ์, o = เฟสของเอฟเฟกต์, glow = [พาเรนต์, ตำแหน่ง, กว้าง, สูง] */
function led(tag,o,glow){const m=new THREE.MeshStandardMaterial({color:0x222222,emissive:0x111111,roughness:.4}),r={m,o,tag,g:null};
 if(glow){const g=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:glowTex,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));g.position.copy(glow[1]);g.scale.set(glow[2],glow[3],1);glow[0].add(g);r.g=g}rgb.push(r);return m}
function rgbCan(tag){if(!s.job)return false;const p=spec();return tag=='strip'||(tag=='fan'&&p.fan=='frgb')||(tag=='ram'&&!!K.get(p.ram).rgb)||(tag=='cool'&&!!K.get(p.cooler).rgb)||(tag=='gpu'&&!!p.gpu&&K.get(p.gpu).perf>=60)||((tag=='kb'||tag=='mouse')&&!!p[tag]&&!!K.get(p[tag]).rgb)}
const tmpC=new THREE.Color(),WHITE=new THREE.Color(0xffffff);
function rgbColor(col,o,T){const c=s.rgb,sp=T*c.speed;let k=c.bright;
 if(c.mode=='rainbow')col.setHSL((sp*.2+o/500)%1,.95,.55);
 else if(c.mode=='wave'){col.set(c.color);k*=.2+.8*Math.pow(.5+.5*Math.sin(sp*5-o/45),2)}
 else if(c.mode=='breath'){col.set(c.color);k*=.15+.85*(.5+.5*Math.sin(sp*2.2))}
 else if(c.mode=='music'){const v=Music.level();col.set(c.color);const h={};col.getHSL(h);col.setHSL((h.h+v*.35+o/2500)%1,.95,.55);k*=.2+1.1*v}
 else col.set(c.color);
 return col.multiplyScalar(Math.min(1.2,k))}
/* พัดลมเคสแบบสมจริง: กรอบเหลี่ยมมุมมน + รูน็อต 4 มุม, ขาค้ำมอเตอร์ 4 ก้าน, ใบพัดโค้ง 9 ใบเอียงมุม, ฮับมีสติกเกอร์, วงแหวน RGB, ภาพเบลอตอนหมุนเร็ว */
let fanStk=null;
function fan(par,x,y,r,z,tag='fan'){const R=r/100,g=new THREE.Group();g.position.set((x-450)/100,(300-y)/100,z);const rm=led(tag,x+y/2,[g,new THREE.Vector3(0,0,.06),r*3.4/100,r*3.4/100]);
 const S=R*1.08,c=R*.16,D=R*.28,fm=M(0x16181d,0,{roughness:.55,metalness:.1});
 const sh=new THREE.Shape();sh.moveTo(-S+c,-S);sh.lineTo(S-c,-S);sh.quadraticCurveTo(S,-S,S,-S+c);sh.lineTo(S,S-c);sh.quadraticCurveTo(S,S,S-c,S);sh.lineTo(-S+c,S);sh.quadraticCurveTo(-S,S,-S,S-c);sh.lineTo(-S,-S+c);sh.quadraticCurveTo(-S,-S,-S+c,-S);
 const hole=new THREE.Path();hole.absarc(0,0,R*.97,0,Math.PI*2,true);sh.holes.push(hole);
 [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([a,b])=>{const h=new THREE.Path();h.absarc(a*(S-R*.12),b*(S-R*.12),R*.045,0,Math.PI*2,true);sh.holes.push(h)});
 const fg=new THREE.ExtrudeGeometry(sh,{depth:D,bevelEnabled:true,bevelThickness:R*.015,bevelSize:R*.015,bevelSegments:2,curveSegments:24});fg.translate(0,0,-D+.01);g.add(new THREE.Mesh(fg,fm));
 const ring=new THREE.Mesh(new THREE.TorusGeometry(R*.985,.022,8,40),rm);ring.position.z=.012;g.add(ring);
 /* ขาค้ำมอเตอร์ด้านหลัง */for(let i=0;i<4;i++){const st=new THREE.Mesh(new THREE.BoxGeometry(R*.75,R*.06,R*.05),fm);const a=Math.PI/4+i*Math.PI/2;st.position.set(Math.cos(a)*R*.62,Math.sin(a)*R*.62,-D*.85);st.rotation.z=a;g.add(st)}
 const mot=new THREE.Mesh(new THREE.CylinderGeometry(R*.3,R*.3,D*.7,24).rotateX(Math.PI/2),fm);mot.position.z=-D*.55;g.add(mot);
 /* ใบพัด: รูปโค้งกวาด เอียงมุมรับลม */
 const bm=M(0x3a3f4a,0,{roughness:.35,metalness:.1,transparent:true,opacity:1,side:THREE.DoubleSide}),bs=new THREE.Shape(),r0=R*.27,r1=R*.93;
 bs.moveTo(r0,-R*.07);bs.quadraticCurveTo((r0+r1)/2,-R*.2,r1,-R*.02);bs.quadraticCurveTo(r1+R*.02,R*.16,r1-R*.08,R*.26);bs.quadraticCurveTo((r0+r1)/2,R*.16,r0,R*.11);bs.closePath();
 const bg=new THREE.ExtrudeGeometry(bs,{depth:.006,bevelEnabled:false,curveSegments:10});
 const bl=new THREE.Group();bl.position.z=-.02;for(let i=0;i<9;i++){const w=new THREE.Group(),b=new THREE.Mesh(bg,bm);b.rotation.x=.5;w.add(b);w.rotation.z=i*Math.PI*2/9;bl.add(w)}
 /* ฮับ + สติกเกอร์ */
 fanStk=fanStk||tex(128,128,(cx,w,h)=>{cx.fillStyle='#111318';cx.beginPath();cx.arc(64,64,64,0,7);cx.fill();cx.strokeStyle='#4fd1c5';cx.lineWidth=6;cx.beginPath();cx.arc(64,64,52,0,7);cx.stroke();cx.fillStyle='#e5e7eb';cx.font='bold 30px "Sign Mitr",sans-serif';cx.textAlign='center';cx.textBaseline='middle';cx.fillText('120',64,58);cx.font='bold 14px "Sign Mitr",sans-serif';cx.fillText('12V · 0.25A',64,86)});
 const hub=new THREE.Mesh(new THREE.CylinderGeometry(R*.27,R*.27,.05,28).rotateX(Math.PI/2),M(0x2a2e36,0,{roughness:.4}));hub.position.z=.005;bl.add(hub);
 const cap=new THREE.Mesh(new THREE.CircleGeometry(R*.25,28),new THREE.MeshStandardMaterial({map:fanStk,roughness:.5}));cap.position.z=.032;bl.add(cap);
 /* ภาพเบลอตอนหมุน */const blur=new THREE.Mesh(new THREE.RingGeometry(R*.28,R*.94,40),new THREE.MeshBasicMaterial({color:0x8a93a3,transparent:true,opacity:0,depthWrite:false}));blur.position.z=-.005;g.add(blur);
 bl.userData={blur,mat:bm};g.add(bl);par.add(g);fans.push(bl);return g}
let fanSpd=0;
function lbl(t,col='#ffdd55',z=.5){const c=document.createElement('canvas');c.width=192;c.height=48;const x=c.getContext('2d');x.font='bold 30px "Sign Mitr",system-ui';x.fillStyle=col;x.textAlign='center';x.fillText(t,96,34);
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthTest:false}));sp.scale.set(z*2,z*.5,1);sp.renderOrder=9;sp.userData.c=c;return sp}
function setTxt(sp,t,col,fs){const c=sp.userData.c,x=c.getContext('2d');x.clearRect(0,0,192,48);x.font='bold '+fs+'px system-ui';x.fillStyle=col;x.textAlign='center';x.fillText(t,96,34,188);sp.material.map.needsUpdate=true}
const flat=(par,x,y,t,col,z,size)=>{const l=lbl(t,col,size);l.material.depthTest=true;l.renderOrder=0;l.position.copy(V3(x,y,z));par.add(l);return l};
function tex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return new THREE.CanvasTexture(c)}
/* เคส */
const st0=G();B(st0,120,20,660,552,.1,0,0x171b24);B(st0,120,12,660,10,1.9,.95,0x0f1217);B(st0,120,572,660,10,1.9,.95,0x0f1217);B(st0,110,20,10,552,1.9,.95,0x0f1217);B(st0,780,20,10,552,1.9,.95,0x0f1217);
[[598,218],[598,42],[598,270]].forEach(g=>{const t=new THREE.Mesh(new THREE.TorusGeometry(.13,.03,8,24),M(0x666666));t.position.copy(V3(g[0],g[1],.06));st0.add(t);const d=new THREE.Mesh(new THREE.CircleGeometry(.12,20),M(0x000000));d.position.copy(V3(g[0],g[1],.055));st0.add(d)});
const fsG=FS.map(f=>{const g=G();B(g,f[0]-42,f[1]-42,84,84,.05,.07,0x20242d);g.userData.f=fan(g,f[0],f[1],40,.09);return g});B(st0,735,455,20,30,.15,.1,0x222222);
const panel=new THREE.Mesh(new THREE.BoxGeometry(6.6,5.54,.04),new THREE.MeshPhysicalMaterial({color:0x8cc8ff,transparent:true,opacity:.18,roughness:.1}));panel.position.set(0,.04,1.92);sc.add(panel);
/* ไฟ LED เส้นรอบเคส */
/* one diffuser tube round the tray plus the light it throws on the tray and the side walls: 2 meshes with a colour per vertex, repainted each frame */
const stripG=G(),stripL={o:[],n:0};{const N=30,run=[],P=[],I=[],GP=[],GI=[],cor=[[129,29],[771,29],[771,564],[129,564]];
 for(let s=0;s<4;s++){const [ax,ay]=cor[s],[bx,by]=cor[(s+1)%4];for(let i=0;i<=N;i++)run.push([ax+(bx-ax)*i/N,ay+(by-ay)*i/N,s,(s+i/N)*400])}
 const inn=[[0,1],[-1,0],[0,-1],[1,0]];
 run.forEach(([x,y,s,o],k)=>{const [nx,ny]=inn[s],p=V3(x,y,.1),h=.035;for(let q=0;q<6;q++){const an=q/5*Math.PI;P.push(p.x+nx*(Math.sin(an)*h),p.y-ny*(Math.sin(an)*h),p.z+Math.cos(an)*h);stripL.o.push(o)}
  if(run[k+1]&&run[k+1][2]==s){const a=k*6;for(let q=0;q<5;q++)I.push(a+q,a+q+1,a+6+q,a+q+1,a+7+q,a+6+q)}
  /* thrown light: 4 rings on the tray (bright -> black) and 3 up the wall */
  [0,.18,.5,1.25].forEach(d=>GP.push(p.x+nx*d,p.y-ny*d,.075));[.1,.45,1.2].forEach(z=>GP.push(p.x-nx*.055,p.y+ny*.055,z));
  if(run[k+1]&&run[k+1][2]==s){const a=k*7;[0,1,2,4,5].forEach(q=>GI.push(a+q,a+q+1,a+7+q,a+q+1,a+8+q,a+7+q))}});
 const mk2=(p,i,m)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(p.map(()=>.4),3));g.setIndex(i);const o=new THREE.Mesh(g,m);stripG.add(o);return o};
 stripL.tube=mk2(P,I,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}));stripL.glow=mk2(GP,GI,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));stripL.glow.renderOrder=2;stripL.run=run}
function paintStrip(on,T){if(!stripG.visible)return;const a=stripL.tube.geometry.attributes.color,b=stripL.glow.geometry.attributes.color,F=[.85,.55,.22,0,.6,.22,0],st=s.dim?1:.7;stripL.glow.visible=on;
 stripL.run.forEach((r,k)=>{if(on)rgbColor(tmpC,r[3],T);else tmpC.setRGB(.20,.21,.24);for(let q=0;q<6;q++){const w=on?.42*Math.sin(q/5*Math.PI)*Math.min(1,Math.max(tmpC.r,tmpC.g,tmpC.b)):.05*q;a.setXYZ(k*6+q,tmpC.r+w*(1-tmpC.r),tmpC.g+w*(1-tmpC.g),tmpC.b+w*(1-tmpC.b))}
  if(on)for(let q=0;q<7;q++){const f=F[q]*st;b.setXYZ(k*7+q,tmpC.r*f,tmpC.g*f,tmpC.b*f)}});a.needsUpdate=true;if(on)b.needsUpdate=true}
/* ชิ้นส่วน */
const grp={};let pcbM,sockM,mobS,cpuS,gpuS,psuS,ssdM,gpuA,pcbT;const ramM={},slM=[],coolV={},gpuF=[];const mk=(k,fn)=>{const g=G();fn(g);grp[k]=g};
mk('psu',g=>{B(g,150,440,260,110,.6,.3,0x2c3240);fan(g,220,495,38,.61,'none');psuS=flat(g,335,495,'','#fff',.95,.7)});
let ledM;mk('mobo',g=>{pcbT=tex(512,608,(x,w,h)=>{x.fillStyle='#d8d8d8';x.fillRect(0,0,w,h);x.strokeStyle='#8f8f8f';x.lineWidth=2;for(let i=0;i<90;i++){let a=(i*137)%w,b=(i*89)%h;x.beginPath();x.moveTo(a,b);a+=((i%5)-2)*30;x.lineTo(a,b);b+=((i%7)-3)*28;x.lineTo(a+18,b);x.stroke();x.fillStyle='#f4f4f4';x.fillRect(a+15,b-3,6,6)}x.fillStyle='#555';for(let i=0;i<60;i++)x.fillRect((i*211)%w,(i*163)%h,10,6)});
 pcbM=B(g,300,50,260,310,.08,.1,0x1d6a49);pcbM.material.map=pcbT;B(g,330,100,28,60,.1,.2,0x2a2f39);B(g,450,310,45,35,.08,.2,0x2a2f39);B(g,340,58,40,12,.08,.2,0x111111);B(g,546,190,12,56,.08,.2,0x111111);B(g,306,110,12,14,.08,.2,0x111111);B(g,490,338,40,10,.08,.2,0x111111);
 B(g,330,205,90,18,.03,.17,0x101318);[462,488,514,540].forEach(x=>slM.push(B(g,x,75,18,95,.03,.17,0x101318)));B(g,300,278,250,6,.04,.17,0x101318);sockM=B(g,370,90,60,60,.04,.17,0xc9ced8);mobS=flat(g,400,338,'','#fff',.34,.5);
 ledM=new THREE.Mesh(new THREE.SphereGeometry(.04,10,10),M(0x113311,0x113311));ledM.position.copy(V3(548,352,.22));g.add(ledM)});
mk('cpu',g=>{B(g,376,96,48,48,.05,.22,0xaab1bf);cpuS=flat(g,400,120,'','#222',.26,.32)});
const pasteG=G();{const b=new THREE.Mesh(new THREE.SphereGeometry(.14,12,8),M(0xdddddd));b.scale.z=.25;b.position.copy(V3(400,120,.22));pasteG.add(b)}
mk('cooler',g=>{
 const cyl=(par,r,d,z,col)=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d,28).rotateX(Math.PI/2),M(col));c.position.copy(V3(400,120,z));c.castShadow=true;par.add(c)};
 const ring=(par,r,z,o)=>{const t=new THREE.Mesh(new THREE.TorusGeometry(r,.032,8,32),led('cool',o,[par,V3(400,120,z+.05),r*3,r*3]));t.position.copy(V3(400,120,z));par.add(t)};
 const st=coolV.stock=G(g);cyl(st,.4,.18,.32,0x55595f);fan(st,400,120,34,.43,'none');
 const air=coolV.air=G(g);for(let i=0;i<6;i++)B(air,350,70+i*17,100,9,.4,.42,0x8d939c,{metalness:.7,roughness:.35});cyl(air,.5,.08,.66,0x222733);fan(air,400,120,44,.72,'cool');ring(air,.5,.72,40);
 const aio=coolV.aio=G(g);cyl(aio,.4,.3,.37,0x15171d);ring(aio,.34,.54,120);ring(aio,.18,.54,200);
 B(aio,300,16,270,40,.5,.6,0x15171d);[345,435,525].forEach(x=>fan(aio,x,36,19,.87,'cool'));
 [-18,18].forEach(d=>{const cu=new THREE.CatmullRomCurve3([V3(430,120+d,.5),V3(462,100+d,.95),V3(500,70+d/2,.95),V3(560+d/3,40,.75)]);aio.add(new THREE.Mesh(new THREE.TubeGeometry(cu,30,.05,8),M(0x0d0e12)))})});
['ram1','ram2','ram3','ram4'].forEach((k,i)=>mk(k,g=>{ramM[k]=B(g,464,75,14,95,.3,.32,0x2d3350);const rm=led('ram',i*80,[g,V3(471,122,.76),.55,1.5]);B(g,466,79,10,87,.07,.69,rm)}));
mk('nvme',g=>{ssdM=B(g,332,207,84,14,.03,.19,0x3b3f6a)});
mk('gpu',g=>{B(g,288,256,262,50,.45,.3,0x262932);B(g,270,252,18,58,.6,.3,0xaaaabb);for(let i=0;i<3;i++)gpuF.push(fan(g,340,281,20,.53,'gpu'));
 const rm=led('gpu',60,[g,V3(420,258,.6),2.8,.45]);B(g,288,256,262,4,.02,.54,rm);gpuA=B(g,288,303,262,4,.03,.54,0x76b900);gpuS=flat(g,418,315,'','#fff',.66,.55)});
/* screws */
const sm=[];for(const id in P)if(P[id].sc)P[id].sc.forEach((q,i)=>{const g=new THREE.Group();g.position.copy(V3(q[0],q[1],P[id].zs));const h=new THREE.Group();
 h.add(new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.04,14).rotateX(Math.PI/2),M(0xbbbbbb)));[[.1,.02],[.02,.1]].forEach(([w,t])=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,t,.02),M(0x333333));b.position.z=.025;h.add(b)});
 const rg=new THREE.Mesh(new THREE.TorusGeometry(.14,.018,6,24),M(0x4fd1c5,0x4fd1c5));g.add(h,rg);sc.add(g);sm.push({k:id+i,part:id,g,h,rg})});
/* tools / markers / overlays */
const dr=new THREE.Group();{const hd=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,.5,12).translate(0,.5,0),M(0xf5b942)),sh=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.4,8).translate(0,.2,0),M(0xcccccc));dr.add(hd,sh);dr.rotation.x=1.0}const drW=new THREE.Group();drW.add(dr);sc.add(drW);
const zo=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.HardBox(1,1,1)),new THREE.LineBasicMaterial({color:0x4fd1c5,depthTest:false}));zo.renderOrder=8;sc.add(zo);
const mkr={};for(const id in C){const c=C[id],g=new THREE.Group();g.position.copy(V3(c.a[0],c.a[1],c.req?.3:.15));g.add(new THREE.Mesh(new THREE.BoxGeometry(.16,.12,.12),M(new THREE.Color(c.c).getHex())));
 const rg=new THREE.Mesh(new THREE.TorusGeometry(.17,.02,6,20),M(0xffffff,0xffffff,{depthTest:false}));rg.renderOrder=8;rg.material.color.set(c.c);rg.material.emissive.set(c.c);g.add(rg);const l=lbl(c.s,'#dfe6f2',.4);l.position.set(0,.2,0);g.add(l);
 const dg=new THREE.Mesh(new THREE.TorusGeometry(.17,.02,6,20),M(0x55ff55,0x55ff55,{depthTest:false}));dg.renderOrder=8;dg.position.copy(V3(c.b[0],c.b[1],.25));sc.add(dg);sc.add(g);mkr[id]={g,rg,dg}}
const xg=G();{for(const id in P)if(P[id].sc)P[id].sc.forEach(q=>{const t=new THREE.Mesh(new THREE.TorusGeometry(.1,.012,6,16),new THREE.MeshBasicMaterial({color:0x77ccff,depthTest:false}));t.position.copy(V3(q[0],q[1],.2));t.renderOrder=8;xg.add(t)});
 [[340,58,40,12,'EPS8'],[546,190,12,56,'ATX24'],[306,110,12,14,'FAN'],[490,338,40,10,'F_PANEL'],[500,256,30,10,'PCIe PWR']].forEach(q=>{const e=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.HardBox(q[2]/100,q[3]/100,.1)),new THREE.LineBasicMaterial({color:0xffdd55,depthTest:false}));e.position.copy(V3(q[0]+q[2]/2,q[1]+q[3]/2,.25));e.renderOrder=8;xg.add(e);const l=lbl(q[4],'#ffdd55',.35);l.position.copy(V3(q[0]+q[2]/2,q[1]-10,.35));xg.add(l)})}
const cabG=G();let sig='';
/* ทางเดินสายใน 3D */
function corners(P,z){const o=[];P.forEach((q,i)=>{if(i==0||i==P.length-1){o.push(V3(q[0],q[1],z));return}const a=P[i-1],b=P[i+1],d1=Math.hypot(q[0]-a[0],q[1]-a[1])||1,d2=Math.hypot(b[0]-q[0],b[1]-q[1])||1,k=Math.min(9,d1/2,d2/2);
 o.push(V3(q[0]-(q[0]-a[0])/d1*k,q[1]-(q[1]-a[1])/d1*k,z),V3(q[0]+(b[0]-q[0])/d2*k,q[1]+(b[1]-q[1])/d2*k,z))});return o}   /* tight bends instead of loose loops */
function p3(id){const c=C[id],r=s.cab[id],za=c.req?.3:.15;
 if(r.w)return crv([c.a,...r.w,c.b],36).map((q,i,A)=>V3(q[0],q[1],i==0?za:i==A.length-1?.22:.13));
 if(!r.neat){const m=mid(c.a,c.b),o=[],zb=c.req?.3:.12;for(let i=0;i<=20;i++){const t=i/20,u=1-t;o.push(V3(u*u*c.a[0]+2*u*t*m[0]+t*t*c.b[0],u*u*c.a[1]+2*u*t*m[1]+t*t*c.b[1],zb+(c.g?.55:.2)*Math.sin(Math.PI*t)))}return o}
 if(c.nr){const o=corners([c.a,...c.nr,c.b],.1);o[0].z=za;o[o.length-1].z=.22;return o}
 return[V3(c.a[0],c.a[1],za),V3(c.a[0]+(c.req?25:0),c.a[1],-.15),V3(c.gx,c.a[1],-.2),V3(c.gx,c.g[1],-.2),V3(c.gx-3,c.g[1],.08),V3(c.b[0],c.b[1],.24)]}
/* ปลอกสายถักแบบสายแต่ง (sleeved): ลายถักวิ่งตามความยาวสาย */
const SLV={},cabR=id=>id=='atx'?.05:id=='eps'||id=='pcie'?.042:id=='sata'||id=='satap'?.03:.024;
function sleeve(hex,len){const n=Math.max(2,Math.round(len*3)),k=hex+'_'+n;if(SLV[k])return SLV[k];
 const base=SLV['t'+hex]||(SLV['t'+hex]=tex(64,16,(x,w,h)=>{x.fillStyle='#'+new THREE.Color(hex).getHexString();x.fillRect(0,0,w,h);x.lineWidth=3;x.strokeStyle='rgba(0,0,0,.32)';for(let i=-16;i<w+16;i+=8){x.beginPath();x.moveTo(i,0);x.lineTo(i+16,h);x.stroke()}x.lineWidth=1.5;x.strokeStyle='rgba(255,255,255,.28)';for(let i=-16;i<w+16;i+=8){x.beginPath();x.moveTo(i+4,h);x.lineTo(i+20,0);x.stroke()}}));
 const tx=base.clone();tx.needsUpdate=true;tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.repeat.set(n*5,1);return SLV[k]=new THREE.MeshStandardMaterial({color:0xffffff,map:tx,roughness:.62,metalness:.04,emissive:0x000000})}
const plugM=M(0x1b1d22),tieM=M(0xf3f4f6),hdlM=new THREE.MeshStandardMaterial({color:0xfacc15,emissive:0xfacc15,emissiveIntensity:.7});
function rebuild(){const n=Object.keys(s.cab).map(k=>k+s.cab[k].neat+(s.cab[k].w?JSON.stringify(s.cab[k].w):'')).join()+'|'+(s.route||'');if(n===sig)return;sig=n;
 while(cabG.children.length){const o=cabG.children[0];cabG.remove(o);o.traverse(q=>{if(q.geometry&&q.geometry.type!='BoxGeometry'&&q.geometry.type!='SphereGeometry')q.geometry.dispose()})}
 for(const id in s.cab){const c=C[id],r=s.cab[id],g=new THREE.Group(),hex=new THREE.Color(c.c).getHex(),curve=new THREE.CatmullRomCurve3(p3(id),false,'centripetal'),mt=sleeve(hex,curve.getLength());
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve,90,cabR(id),10),mt));
  [[c.a,c.req?.3:.15],[c.b,.22]].forEach(([q,z])=>{const h=new THREE.Mesh(PLUG,plugM);h.position.copy(V3(q[0],q[1],z));g.add(h);const k=new THREE.Mesh(COLLAR,mt);k.position.copy(h.position);k.position.z-=.06;g.add(k)});
  if(r.neat&&c.g){[330,400].forEach(y=>{const t=new THREE.Mesh(TIE,tieM);t.position.copy(V3(c.gx,y,-.2));g.add(t)});const t=new THREE.Mesh(TIE,tieM);t.position.copy(V3(c.g[0],c.g[1],.06));g.add(t)}
  if(r.neat&&c.nr)c.nr.forEach(q=>{const t=new THREE.Mesh(TIE,tieM);t.position.copy(V3(q[0],q[1],.1));g.add(t)});
  if(r.w)r.w.forEach(q=>{const t=new THREE.Mesh(TIE,tieM);t.position.copy(V3(q[0],q[1],.13));t.scale.setScalar(.8);g.add(t)});
  g.userData={id,mt};cabG.add(g)}
 routeHandles().forEach(h=>{const m=new THREE.Mesh(HDL,hdlM);m.position.copy(V3(h.x,h.y,.42));cabG.add(m)})}
const PLUG=new THREE.BoxGeometry(.13,.1,.1),COLLAR=new THREE.BoxGeometry(.14,.11,.03),TIE=new THREE.BoxGeometry(.09,.035,.07),HDL=new THREE.SphereGeometry(.1,16,12);
const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(75),3));const prev=new THREE.Line(pg,new THREE.LineBasicMaterial({color:0xffffff}));prev.frustumCulled=false;sc.add(prev);
/* camera */
const PRE={all:{t:[0,.1,0],r:11,th:.3,ph:1.3},mobo:{t:[-.2,.95,0],r:5.4,th:.25,ph:1.35},cpu:{t:[-.5,1.8,0],r:3.4,th:.3,ph:1.3},ramgpu:{t:[-.4,1.1,0],r:4.8,th:.3,ph:1.3},psu:{t:[-1.7,-1.95,0],r:4.6,th:.3,ph:1.3},desk:{t:[1.6,-.35,0],r:15,th:.08,ph:1.27},rear:{t:[0,.1,0],r:11,th:3.4,ph:1.3}};
const CN={all:['ภาพรวม','Overview'],mobo:['เมนบอร์ด','Motherboard'],cpu:['CPU/คูลเลอร์','CPU/Cooler'],ramgpu:['RAM/GPU','RAM/GPU'],psu:['PSU','PSU'],desk:['โต๊ะ+จอ','Desk'],rear:['ด้านหลัง (จัดสาย)','Rear cables']};
let o=JSON.parse(JSON.stringify(PRE.all)),g0=JSON.parse(JSON.stringify(PRE.all)),orb=null;
function setCam(v){s.rear=v=='rear';if(!s.rear)s.cam=v;g0=JSON.parse(JSON.stringify(PRE[v]))}
const rc=new THREE.Raycaster(),pln=new THREE.Plane(new THREE.Vector3(0,0,1),-.25),v2=new THREE.Vector2(),hv=new THREE.Vector3();
const ray=(e,camera)=>{const r=cv.getBoundingClientRect();if(window.Aim&&Aim.locked)v2.set(0,0);else v2.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);rc.setFromCamera(v2,camera);return rc};
function map(e){return ray(e,cam).ray.intersectPlane(pln,hv)?{x:450+hv.x*100,y:300-hv.y*100,cx:e.clientX,cy:e.clientY}:{x:-99,y:-99,cx:e.clientX,cy:e.clientY}}
/* screws are hit-tested in screen pixels at their real depth: the flat plane under the pointer drifts off the screw head when the camera is angled */
function scrDist(q,p){const r=cv.getBoundingClientRect(),v=V3(q.x,q.y,q.z).project(cam);return Math.hypot(r.left+(v.x+1)/2*r.width-p.cx,r.top+(1-v.y)/2*r.height-p.cy)}
const inCv=e=>{const r=cv.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom};
/* ---------- กติกาการประกอบ ---------- */
function place(id0){const al=P[id0].al,id=al||id0,q=P[id=='ram'?'ram1':id],q0=O(),wr=a=>{say(a);bad()};if(!(s.own[id0]>0))return wr(['ต้องซื้อก่อน (คลิกชิ้นส่วนในถาด)','Buy it first (click it in the tray)']);
 if(id0=='fan'){if(s.fn>=CS().slots)return wr(['ช่องพัดลมเต็มแล้ว (เคสนี้มี '+CS().slots+' ช่อง)','All fan slots are full ('+CS().slots+' in this case)']);s.fn++;s.own.fan--;Guide.log('fan');changed();okS();say(['ติดตั้งพัดลมแล้ว ✓','Fan installed ✓']);if(!(s.own.fan>0))s.sel=null;ui();return}
 if(rgbCan({rD4:'ram',rD5:'ram',cooler:'cool',led:'strip'}[id0]||id0))s.rgbDemo=(s.t||0)+4;
 if(id0=='led'){if(s.led)return;s.led=true;s.own.led--;Guide.log('led');s.sel=null;okS();say(['ติดไฟ RGB แล้ว ✓ กดปุ่ม 🌈 RGB เพื่อแต่งสี','RGB strip installed ✓ — open 🌈 RGB to style it']);ui();return}
 if(id0=='gpu'&&!q0.gpu)return wr(['ออเดอร์นี้ไม่มีการ์ดจอ — ใช้กราฟิกออนบอร์ด','This order has no GPU — it uses the iGPU']);
 if(got(id0)){say(['ใส่ครบแล้ว','Already installed']);return}
 if((id0=='mbI'&&q0.b!='i')||(id0=='mbA'&&q0.b!='a'))return wr([`เมนบอร์ดผิดรุ่น! ออเดอร์ใช้ ${q0.mb} ซ็อกเก็ต ${q0.sk}`,`Wrong board! The order uses ${q0.mb} (${q0.sk})`]);
 if((id0=='cpuI'&&q0.b!='i')||(id0=='cpuA'&&q0.b!='a'))return wr([`ซ็อกเก็ตไม่ตรง! เมนบอร์ดเป็น ${q0.sk} ใส่ซีพียูตัวนี้ไม่ได้`,`Socket mismatch! This ${q0.sk} board can't take that CPU`]);
 if((id0=='rD4'&&q0.m!='D4')||(id0=='rD5'&&q0.m!='D5'))return wr([`แรมผิดรุ่น! เมนบอร์ดรองรับ DDR${q0.m[1]} เท่านั้น (รอยบากไม่ตรง)`,`Wrong RAM! The board takes DDR${q0.m[1]} only (notch mismatch)`]);
 if(q.need){if(!s.inst[q.need]){wr([`ต้องติดตั้ง ${P[q.need].n[0]} ก่อน`,`Install the ${P[q.need].n[1]} first`]);return}
  if(q.need=='mobo'&&!sd('mobo'))return wr(['ขันสกรูเมนบอร์ดให้ครบก่อน!','Tighten all motherboard screws first!'])}
 if(id=='paste'&&s.inst.cooler)return wr(['ต้องทาซิลิโคนก่อนติดตั้งชุดระบายความร้อน','Apply paste before the cooler']);
 if(id=='cpu'&&!RL().cpu)return askCPU(id0);
 if(id=='paste'&&!RL().paste)return askPaste(id0);
 {const k=id=='ram'?rk():id;s.inst[k]=1;s.var[k]=id0;s.own[id0]--;Guide.log('part',k)}changed();okS();if(id=='cooler'&&!s.inst.paste)say(['ติดตั้งแล้วแต่ยังไม่ได้ทาซิลิโคน — CPU อาจร้อนเกิน!','Installed without thermal paste — CPU may overheat!']);
 else if(q.sc){s.sel='driver';say(['วางแล้ว! กดค้างที่รูสกรูที่เรืองแสงให้แน่น','Placed! Hold on each glowing screw hole'])}else{s.sel=id=='ram'&&ramN()<slots()&&s.own[id0]>0?s.sel:null;say(id=='ram'&&slots()==4&&q0.ram==2?['ใส่แรมช่อง A2 + B2 (ช่องที่ 2 กับ 4) ✓ ได้ Dual Channel เร็วกว่าใส่ติดกัน','RAM goes in A2 + B2 (slots 2 and 4) ✓ dual channel, faster than side by side']:['วางเรียบร้อย ✓','Placed ✓'])}ui()}
/* ---------- จุดที่มือใหม่พลาดบ่อย (อิงคลิปสอนประกอบ): จัดสามเหลี่ยมซีพียู · ปริมาณซิลิโคน · ช่องเสียบสายจอ · XMP ---------- */
const TRI=['6,6 22,6 6,22','54,6 38,6 54,22','54,54 38,54 54,38','6,54 22,54 6,38'];
const chip=(c,bg,w=64)=>`<svg viewBox="0 0 60 60" width="${w}" height="${w}"><rect x="3" y="3" width="54" height="54" rx="5" fill="${bg}"/><polygon points="${TRI[c]}" fill="#f5c542"/></svg>`;
function askCPU(id0){const r=RL();if(r.tri==null)r.tri=Math.floor(Math.random()*4);
 modal(`<h2>${L(['วางซีพียูลงซ็อกเก็ต','Seat the CPU'])}</h2><p>${L(['หมุนซีพียูให้ <b>สามเหลี่ยมทอง</b> ที่มุมซีพียู ตรงกับสามเหลี่ยมบนซ็อกเก็ต ถ้าวางผิดมุม ขาซีพียูจะงอ','Turn the CPU so its <b>gold triangle</b> matches the triangle on the socket. Wrong corner = bent pins'])}</p>
 <div class="center">${L(['ซ็อกเก็ต','Socket'])}<br>${chip(r.tri,'#3a4358',90)}</div><div class="center" style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:10px">${[0,1,2,3].map(c=>`<button id="cpuo${c}" onclick="pickCPU(${c},'${id0}')" style="padding:4px${Guide.easy&&c==r.tri?';outline:3px solid #ffd319':''}">${chip(c,'#9aa4b5')}</button>`).join('')}</div>
 <div class="center"><button onclick="unmodal()">${L(['ยกเลิก','Cancel'])}</button></div>`)}
function pickCPU(c,id0){if(c!=RL().tri){bad();const b=$('cpuo'+c);if(b)b.disabled=true;say(['ผิดมุม! ห้ามกดลงไป ขาซีพียูจะงอ — หมุนให้สามเหลี่ยมตรงกัน','Wrong corner! Don\'t press down or the pins bend — match the triangles']);return}
 RL().cpu=1;unmodal();place(id0)}
const PASTE=[['pea',['บีบเม็ดเท่าเมล็ดถั่ว ตรงกลางซีพียู','A pea-sized dot in the centre']],['flood',['บีบเยอะ ทาเต็มจนล้นขอบ','A big blob spread to the edges']],['edge',['บีบเม็ดเล็กที่มุมซีพียู','A small dot on one corner']]];
function askPaste(id0){modal(`<h2>${L(['ทาซิลิโคน','Thermal paste'])}</h2><p>${L(['บีบซิลิโคนแบบไหน? ฐานชุดระบายความร้อนจะกดให้ซิลิโคนกระจายเอง','How much paste? The cooler\'s pressure spreads it for you'])}</p><div class="menu">${PASTE.map(([k,t])=>`<button onclick="pickPaste('${k}','${id0}')" ${Guide.easy&&k=='pea'?'style="outline:3px solid #ffd319"':''}>${L(t)}</button>`).join('')}</div><div class="center"><button onclick="unmodal()">${L(['ยกเลิก','Cancel'])}</button></div>`)}
function pickPaste(k,id0){RL().paste=k;unmodal();place(id0);
 if(k=='flood')say(['ซิลิโคนเยอะเกิน ล้นลงซ็อกเก็ตได้ และความร้อนระบายแย่ลง (CPU ร้อนขึ้น ~8°C)','Too much paste can spill into the socket and insulates heat (CPU ~8°C hotter)']);
 else if(k=='edge')say(['ซิลิโคนไม่คลุมกลางซีพียู จุดที่ร้อนที่สุดไม่ได้สัมผัส (CPU ร้อนขึ้น ~8°C)','The paste misses the centre where the heat is (CPU ~8°C hotter)']);
 else say(['เม็ดเท่าถั่วตรงกลาง ถูกต้อง ✓','Pea-sized dot in the centre ✓'])}
function askDisp(){modal(`<h2>${L(['เสียบสายจอ','Plug in the monitor'])}</h2><p>${L(['หลังเคสมีพอร์ตจอ 2 ที่ จะเสียบสาย DisplayPort ที่ไหน?','The back of the case has two display outputs. Where does the DisplayPort cable go?'])}</p><div class="menu"><button onclick="pickDisp('mb')">${L(['พอร์ตบนเมนบอร์ด (ด้านบน ใกล้ USB)','Motherboard port (top, near the USB)'])}</button><button onclick="pickDisp('gpu')" ${Guide.easy?'style="outline:3px solid #ffd319"':''}>${L(['พอร์ตบนการ์ดจอ (แผงแนวนอนด้านล่าง)','Graphics card port (lower horizontal bracket)'])}</button></div>`)}
function pickDisp(k){RL().disp=k;unmodal();post()}
function xmpOn(){const r=s.res;if(!r||RL().xmp)return;RL().xmp=1;r.sc=Math.min(1000,r.sc+40);r.g=r.sc>=900?'S':r.sc>=750?'A':r.sc>=600?'B':'C';okS();say(['เปิด XMP/EXPO แล้ว แรมวิ่งเต็มสเปค ✓','XMP/EXPO on — RAM runs at its rated speed ✓']);PC.render()}
const ramMT=()=>O().m=='D4'?[2133,3200]:[4800,6000];
function srcOk(id){const c=C[id];if(c.req&&!(s.inst.psu&&sd('psu'))){say(['ติดตั้ง PSU และขันสกรูให้ครบก่อน!','Mount and fully screw the PSU first!']);bad();return 0}
 if(!s.inst[c.need]){say([`ติดตั้ง ${P[c.need].n[0]} ก่อน`,`Install the ${P[c.need].n[1]} first`]);bad();return 0}return 1}
function connect(id){if(!srcOk(id)){s.hold=null;return}s.cab[id]={neat:false};Guide.log('cab',id);s.hold=null;s.sel=null;changed();okS();say(C[id].g?['เสียบแล้ว — คลิกที่สายเพื่อร้อยผ่านช่องจัดสาย','Plugged — click the cable to route it through the grommet']:['เสียบแล้ว ✓','Plugged ✓']);ui()}
/* ตรวจ POST ตอนกดเปิดเครื่อง */
function post(){const I=s.inst,c=s.cab,e=(code,th,en,b=[])=>({ok:0,code,m:[th,en],b});let r;
 const io=s.io||{},USB=['kb','mouse','hs','spk'].filter(k=>spec()[k]&&!io[k]);
 if(!(I.psu&&sd('psu')))r=e('PWR-01','ไม่มีไฟเข้าระบบ: PSU ยังไม่ได้ติดตั้งหรือขันสกรูไม่แน่น','No power: PSU missing or screws loose');
 else if(!io.ac)r=e('AC-00','ไม่มีไฟเข้าเลย: ยังไม่ได้เสียบสายไฟ AC จากปลั๊กพ่วงเข้าหลัง PSU (ปุ่ม 🔌 หลังเครื่อง)','No power at all: the AC cord from the power strip is not in the PSU (🔌 Rear I/O button)',[]);
 else if(!io.sw)r=e('AC-SW','เสียบปลั๊กแล้ว แต่สวิตช์หลัง PSU ยังอยู่ที่ O (ปิด) ต้องกดเป็น I','Plugged in, but the PSU rear switch is at O (off). Flip it to I',[]);
 else if(!(I.mobo&&sd('mobo')))r=e('MB-02','เมนบอร์ดไม่ได้ยึด/สกรูหลวม','Motherboard missing or screws loose');
 else if(!c.atx)r=e('PWR-24','เมนบอร์ดไม่ได้รับไฟ: ยังไม่เสียบสาย ATX 24 พิน','No power to board: 24-pin ATX not connected');
 else if(!I.cpu)r=e('CPU-00','ไม่พบซีพียู','CPU not detected',[500,500,500]);
 else if(!c.eps)r=e('CPU-08','ซีพียูไม่มีไฟ: ยังไม่เสียบสาย EPS 8 พิน','CPU has no power: 8-pin EPS missing',[500,200,200]);
 else if(ramN()<O().ram)r=e('RAM-55',ramN()?'ใส่ RAM ไม่ครบตามออเดอร์':'ไม่พบหน่วยความจำ (RAM)',ramN()?'Fewer RAM sticks than ordered':'No memory detected',[600,150,150]);
 else if(!I.cooler)r=e('TMP-01','CPU ร้อนเกิน: ยังไม่ติดตั้งชุดระบายความร้อน','CPU overheat: no cooler installed',[200,200,200,200]);
 else if(!I.paste)r=e('TMP-02','อุณหภูมิ CPU พุ่งสูง: ลืมทาซิลิโคน','CPU temperature spike: thermal paste missing',[200,200,200,200]);
 else if(s.fn<1)r=e('FAN-01','ไม่มีพัดลมระบายอากาศในเคส','No case fan installed',[200,200,200]);else if(O().gpu&&!I.gpu)r=e('VGA-01','ไม่มีสัญญาณภาพ: ยังไม่ติดตั้งการ์ดจอ','No display: GPU not installed',[600,150,150,150]);
 else if(O().gpu&&!sd('gpu'))r=e('VGA-02','การ์ดจอยึดไม่แน่น: ขันสกรูที่แผ่นเหล็กท้ายการ์ด','GPU loose: tighten the bracket screws',[300,300]);
 else if(O().gpu&&O().pcie&&!c.pcie)r=e('VGA-PWR','การ์ดจอไม่มีไฟ: ยังไม่เสียบสาย PCIe','GPU has no power: PCIe cable missing',[300,300,300]);
 else if(!I.nvme)r=e('BOOT-01','ไม่พบอุปกรณ์บูต (NVMe)','No boot device (NVMe)',[400,400]);
 else if(!sd('nvme'))r=e('M2-01','NVMe ยังไม่ได้ขันสกรู','NVMe screw not tightened',[400,400]);
 else if(!io.disp){say(['ยังไม่ได้เสียบสายจอ เสียบที่หลังเครื่องก่อน','The display cable is not plugged in yet']);IO.open('disp');return}
 else if(O().gpu&&RL().disp=='mb'){IO.unplug('disp');r=e('VGA-SIG','ไม่มีสัญญาณภาพ: เสียบสายจอที่เมนบอร์ด เมื่อมีการ์ดจอต้องเสียบที่พอร์ตการ์ดจอ (ด้านล่าง)','No signal: the cable is on the motherboard — with a graphics card, use the GPU port (lower)',[])}
 else if(hdd()&&!(c.sata&&c.satap))r=e('SATA-01','เข้า Windows ได้ แต่ไม่เห็นไดรฟ์ D: ของลูกค้า: ยังไม่ได้เสียบสาย SATA '+(c.sata?'ไฟ':'ข้อมูล')+' ที่ SSD','Windows boots, but the customer\'s D: drive is missing: SATA '+(c.sata?'power':'data')+' cable not connected',[]);
 else if(USB.length)r=e('USB-01','เครื่องติด แต่ '+USB.map(k=>K.get(spec()[k]).name).join(', ')+' ยังไม่ได้เสียบหลังเครื่อง','It boots, but '+USB.map(k=>K.get(spec()[k]).name).join(', ')+' is not plugged in at the back',[]);
 else if(!io.lan&&!io.wifi)r=e('NET-01','เข้า Windows ได้ แต่ไม่มีอินเทอร์เน็ต: เสียบสาย LAN จากเราเตอร์ หรือขันเสา Wi-Fi','Windows boots, but there is no internet: plug a LAN cable from the router or fit the Wi-Fi antennas',[]);
 else{const q=cableScore().pct,n=ramN(),t=500+Math.round(q*3)+(n>=2?50:0)+s.fn*25+(c.sfan?25:0)+(c.fp?25:0)+(c.usb3?15:0)+(c.hda?15:0)+(s.esd?20:0),cp=K.get(spec().cpu),cl=K.get(spec().cooler);
  r={ok:1,sc:Math.min(1000,t),q,n,tmp:Math.round(42+cp.tdp/cl.cap*34-s.fn*3-(CS().slots>=4?3:0)+(RL().paste&&RL().paste!='pea'?8:0)+RQ().filter(i=>blk(i)).length*4),g:t>=900?'S':t>=750?'A':t>=600?'B':'C'};s.res=r}
 s.pw=!!r.ok;s.fail=!r.ok;if(r.ok){s.booted=true;window.Sfx&&Sfx.spin()}r.ok?okS():(r.b.length?r.b:[150]).reduce((t,d)=>(tone(900,d/1000,'square',.05,t),t+d/1000+.12),0);
 PC.post(r);ui()}
/* ---------- ถาด: ซื้อ/เลือก ---------- */
function buy(id){const c=pr(id);if(wallet()<c){say(['เงินไม่พอ! ต้องใช้ '+baht(c),'Not enough money! Need '+baht(c)]);bad();return false}pay(-c);s.spent+=c;tone(880,.08,'triangle');return true}
$('tray').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-id]');if(!b||!s.job)return;trayPick(b.dataset.id,e)});
/* pick a part/tool/cable from the tray or the 3D shelf (shelf.js) */
function trayPick(id,e){audio();
 if(id=='driver'||id=='unscrew'||id=='pull'||id=='route'){s.sel=s.sel==id?null:id;if(s.sel!='route')s.route=null;if(s.sel=='route'){setCam('all');say(['✋ จัดสายเอง: แตะสายในเคส แล้วลากจุดสีเหลืองให้สายเลี่ยงชิ้นส่วน','✋ Hand routing: tap a cable, then drag the yellow points'])}ui();return}
 if(id in DESKI){if(!s.desk[id]&&buy(id)){s.desk[id]=1;okS();say(['จัดวางบนโต๊ะแล้ว ✓','Placed on the desk ✓']);setCam('desk');ui()}return}
 if(P[id]&&got(id)){say(['ติดตั้งแล้ว','Already installed']);return}
 if(C[id]&&s.cab[id]){if(s.sel=='route')routePick(id);else toggleNeat(id);return}if(P[id]&&!(s.own[id]>0)){if(!buy(id))return;s.own[id]=(s.own[id]||0)+1}
 if(C[id]){if(!srcOk(id))return;s.hold={id,x:e.clientX,y:e.clientY}}   /* carry the lead from the tray: drag it to its socket, or click the socket */
 s.sel=id;if(C[id])say(['คลิก/ลากจากพอร์ตที่กะพริบไปยังช่องบนเมนบอร์ด/การ์ดจอ','Click/drag from the pulsing port to its socket']);else if(P[id])say(['ลากไปวางที่กรอบ หรือคลิกที่กรอบ','Drag to the outline (or click it)']);
 if(P[id])s.drag={id,x:e.clientX,y:e.clientY,g:null};else{ui();return}document.querySelectorAll('.it').forEach(n=>n.classList.toggle('sel',n.dataset.id==id))}
function down(p){if(s.sel=='pull'){pull(p);return 1}
 if(s.sel=='route'){const hh=routeHandles().map(h=>Object.assign(h,{d:scrDist({x:h.x,y:h.y,z:.42},p)})).filter(h=>h.d<26).sort((a,b)=>a.d-b.d)[0];if(hh){rdrag=hh;return 1}   /* handles float in front of the tray: pick them on screen */
  const id=Object.keys(s.cab).find(k=>pts(k).some(q=>Math.hypot(q[0]-p.x,q[1]-p.y)<14));if(id){routePick(id);return 1}if(s.route){s.route=null;ui()}return 0}const h=s.hold;if(h&&h.armed){if(near(p,C[h.id].b)){connect(h.id);return 1}s.hold=null}
 for(const id in C)if(!s.cab[id]&&near(p,C[id].a,16)&&(!C[id].req||s.inst.psu)&&(id!='pcie'||(O().gpu&&O().pcie))&&(!C[id].hdd||hdd())){if(!srcOk(id))return 1;s.hold={id,x:p.cx,y:p.cy};s.sel=id;ui();return 1}
 const q=screws().map(q=>({q,d:scrDist(q,p)})).filter(o=>o.d<32).sort((a,b)=>a.d-b.d).map(o=>o.q)[0],grab=q&&Guide.easy&&s.sel!='driver'&&s.sel!='unscrew';if(grab&&(s.scr[q.k]||0)<100)s.sel='driver';   /* easy mode: pressing a loose screw picks up the screwdriver */
 if(q&&!(grab&&s.sel!='driver')){const rv=s.sel=='unscrew';if(s.sel!='driver'&&!rv){say(['เลือกไขควง 🪛 จากถาดก่อน แล้วกดค้างที่รูสกรู','Select the screwdriver 🪛 first, then hold on the screw']);bad();return 1}if(rv){if((s.scr[q.k]||0)>0){s.hold={screw:q,rev:1};changed()}}else if((s.scr[q.k]||0)<100){s.hold={screw:q};s.scr[q.k]=Math.min(99,(s.scr[q.k]||0)+25)}return 1}
 for(const id in s.cab)if(pts(id).some(q=>Math.hypot(q[0]-p.x,q[1]-p.y)<(s.cab[id].neat?12:16))){toggleNeat(id);return 1}
 return 0}
cv.addEventListener('pointerdown',e=>{audio();if(s.view!='bench')return;const p=map(e);p.cx=e.clientX;p.cy=e.clientY;s.pt=p;let u=0;
 if(!s.rear&&s.job){if(s.panelOn){if(inZ([110,12,680,570],p,0))say(['ถอดแผงข้างเคสก่อน! (ปุ่มเหนือจอ)','Remove the side panel first! (button above)'])}else u=down(p)}
 if(!u)orb={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY}});
addEventListener('pointermove',e=>{if(s.view!='bench')return;if(inCv(e)||s.drag)s.pt=map(e);if(orb){g0.th-=(e.clientX-orb.x)*.008;g0.ph=Math.max(.3,Math.min(2.7,g0.ph-(e.clientY-orb.y)*.008));orb.x=e.clientX;orb.y=e.clientY}
 const d=s.drag;if(d){if(!d.g&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>8){d.g=document.createElement('div');d.g.className='ghost';d.g.innerHTML=Shelf.pic(d.id)||P[d.id].e;document.body.appendChild(d.g)}if(d.g){d.g.style.left=e.clientX+'px';d.g.style.top=e.clientY+'px'}}});
cv.addEventListener('wheel',e=>{if(s.view!='bench')return;e.preventDefault();g0.r=Math.max(2,Math.min(32,g0.r*(e.deltaY>0?1.1:.9)))},{passive:false});
function release(e){if(s.view!='bench')return;const ins=inCv(e)&&e.target==cv,p=map(e);if(ins)s.pt=p;const mv=orb?Math.hypot(e.clientX-orb.x0,e.clientY-orb.y0):99;orb=null;if(s.hold&&s.hold.screw){s.hold=null}const h=s.hold;
 if(ins&&mv<6&&s.pw&&World.hitMonitor(e)){PC.open();return}
 if(h&&h.id){const d=Object.keys(C).find(id=>near(p,C[id].b,18));if(d&&ins){if(d==h.id)connect(h.id);else{say(['ผิดช่อง! ต้องเสียบให้ตรงชนิดคอนเน็กเตอร์','Wrong socket! Match the connector type']);bad();s.hold=null}}else if(Math.hypot(e.clientX-h.x,e.clientY-h.y)<12)h.armed=true;else s.hold=null}
 else if((ins||s.drag&&inCv(e))&&!s.panelOn&&!s.rear&&(mv<8||s.drag&&s.drag.g)&&s.sel&&P[s.sel]){if(inZ(P[s.sel].z,p))place(s.sel)}
 if(s.drag){if(s.drag.g)s.drag.g.remove();s.drag=null;ui()}}
const hPl=new THREE.Plane(new THREE.Vector3(0,0,1),-.42),hV=new THREE.Vector3();
addEventListener('pointermove',e=>{if(!rdrag||s.view!='bench')return;const w=s.cab[rdrag.id]&&s.cab[rdrag.id].w;if(!w||!ray(e,cam).ray.intersectPlane(hPl,hV))return;w[rdrag.i]=[Math.max(125,Math.min(775,450+hV.x*100)),Math.max(22,Math.min(570,300-hV.y*100))]});   /* drag on the handles' own plane so they stay under the finger */
addEventListener('pointerup',()=>{if(rdrag){rdrag=null;ui()}});
addEventListener('pointerup',release);addEventListener('pointercancel',()=>{orb=null;s.hold=null;if(s.drag){if(s.drag.g)s.drag.g.remove();s.drag=null;ui()}});
addEventListener('keydown',e=>{if(e.key=='Escape'){s.hold=null;s.sel=null;ui()}});
/* ---------- อัปเดตฉากทุกเฟรม ---------- */
function benchFrame(dt,T){
 if(s.hold&&s.hold.screw){const q=s.hold.screw,p=s.scr[q.k]||0;if(scrDist(q,s.pt)<52){s.scr[q.k]=s.hold.rev?Math.max(0,p-dt*95*(window.screwBoost||1)):Math.min(100,p+dt*95*(window.screwBoost||1));s.tk=(s.tk||0)-dt;if(s.tk<=0){tone(700+Math.random()*200,.04,'square',.03);s.tk=.12}
  if(s.hold&&s.hold.rev&&s.scr[q.k]<=0){tone(420,.1,'triangle',.08);s.hold=null;say(['คลายสกรูออกแล้ว','Screw loosened']);ui()}else if(s.scr[q.k]>=100){tone(520,.1,'triangle',.08);s.hold=null;say(['ขันแน่นแล้ว ✓','Tightened ✓']);ui()}}else s.hold=null}
 for(const k of ['r','th','ph'])o[k]+=(g0[k]-o[k])*.12;for(let i=0;i<3;i++)o.t[i]+=(g0.t[i]-o.t[i])*.12;
 const rr=o.r*Math.max(1,1.35/cam.aspect),sp=Math.sin(o.ph);cam.position.set(o.t[0]+rr*sp*Math.sin(o.th),o.t[1]+rr*Math.cos(o.ph),o.t[2]+rr*sp*Math.cos(o.th));cam.lookAt(o.t[0],o.t[1],o.t[2]);
 for(const k in grp)grp[k].visible=!!s.inst[k];for(let i=1;i<=4;i++)grp['ram'+i].position.x=((RX()[i-1]||462)-462)/100;slM.forEach((m,j)=>m.visible=slots()==4||j>=2);fsG.forEach((g,i)=>{g.visible=i<CS().slots;g.userData.f.visible=i<s.fn});pasteG.visible=!!(s.inst.paste&&!s.inst.cooler);stripG.visible=s.led;
 panel.position.x+=((s.panelOn?0:7.5)-panel.position.x)*.12;panel.visible=Math.abs(panel.position.x)<7;
 const on=s.pw||s.rgb.preview||T<(s.rgbDemo||0),so=on&&s.rgb.mode!='off'&&s.led;let lit=so?1:0;paintStrip(so,T);
 rgb.forEach(r=>{const l=on&&s.rgb.mode!='off'&&rgbCan(r.tag);if(l){rgbColor(tmpC,r.o,T);r.m.color.setRGB(.08,.08,.08);r.m.emissive.copy(tmpC).lerp(WHITE,.22);r.m.emissiveIntensity=1;lit++}else{r.m.color.set(0x3a3e47);r.m.emissive.set(0x08090b)}if(r.g){r.g.material.opacity=l?(s.dim?.6:.34):0;if(l)r.g.material.color.copy(tmpC)}});
 fanSpd+=((s.pw?24:0)-fanSpd)*Math.min(1,dt*(s.pw?1.3:.5));fans.forEach(f=>{f.rotation.z-=dt*fanSpd;const u=f.userData,k=Math.min(1,fanSpd/24);if(u.blur){u.blur.material.opacity=.32*k;u.mat.opacity=1-.6*k}});pl2.intensity=lit?(s.dim?1.5:.7)*s.rgb.bright:0;if(lit)rgbColor(pl2.color,180,T);
 hemi.intensity+=((s.dim?.12:.65)-hemi.intensity)*.1;dl.intensity+=((s.dim?.12:.65)-dl.intensity)*.1;
 ledM.material.emissive.set(s.fail?(Math.sin(T*12)>0?0xff3333:0x330000):s.pw?0x44ff44:0x113311);
 sm.forEach(q=>{const v=!!s.inst[q.part];q.g.visible=v;if(!v)return;const p=s.scr[q.k]||0;q.rg.visible=p<100;q.rg.scale.setScalar(1+.15*Math.sin(T*6));q.rg.material.emissive.set(p?0xf5b942:0x4fd1c5);q.rg.material.color.set(p?0xf5b942:0x4fd1c5);q.h.position.z=(1-p/100)*.06;q.h.rotation.z=-p*.12});
 const z=s.sel&&P[s.sel]&&!got(s.sel)&&!s.panelOn?P[s.sel].z:null;zo.visible=!!z;if(z){zo.position.copy(V3(z[0]+z[2]/2,z[1]+z[3]/2,.3));zo.scale.set(z[2]/100+.1,z[3]/100+.1,.4+.02*Math.sin(T*6));zo.material.color.set(inZ(z,s.pt)?0x55ff55:0x4fd1c5)}
 const hs=s.hold&&s.hold.screw,dv=!!((s.sel=='driver'||s.sel=='unscrew')&&!s.panelOn&&!s.rear);drW.visible=dv;if(dv){const q=hs?V3(hs.x,hs.y,P[hs.k.replace(/\d+$/,'')].zs):V3(s.pt.x,s.pt.y,.3);drW.position.copy(q);dr.rotation.z=hs?Math.sin(T*35)*.12:0;dr.rotation.y=0}
 for(const id in mkr){const c=C[id],m=mkr[id],pl=s.cab[id],act=s.sel==id||(s.hold&&s.hold.id==id);m.g.visible=!pl&&!!s.job&&(id=='sfan'||id=='fp'||!!s.inst.psu)&&(id!='pcie'||(O().gpu&&O().pcie))&&(!c.hdd||hdd());m.rg.visible=!!act;m.rg.scale.setScalar(1+.2*Math.sin(T*8));m.dg.visible=!!(s.hold&&s.hold.id==id&&!pl);m.dg.scale.setScalar(1+.2*Math.sin(T*8))}
 prev.visible=!!(s.hold&&s.hold.id);if(prev.visible){const c=C[s.hold.id],pt=s.pt,m=mid(c.a,[pt.x,pt.y],25+Math.hypot(pt.x-c.a[0],pt.y-c.a[1])*.15),a=prev.geometry.attributes.position;for(let i=0;i<25;i++){const t=i/24,u=1-t,v=V3(u*u*c.a[0]+2*u*t*m[0]+t*t*pt.x,u*u*c.a[1]+2*u*t*m[1]+t*t*pt.y,.5);a.setXYZ(i,v.x,v.y,v.z)}a.needsUpdate=true;prev.material.color.set(c.c)}
 xg.visible=s.xray;rebuild();cabG.children.forEach(g=>{if(!g.userData.mt)return;const b=s.cab[g.userData.id]&&blk(g.userData.id);g.userData.mt.emissive.setRGB(b?.5+.4*Math.sin(T*8):0,0,0)});
 World.update(dt,T);
 const st=steps(),i=st.findIndex(x=>!x[1]()),ht=!s.job?L(['โต๊ะว่าง — ไปรับลูกค้าที่หน้าร้าน หรือจัดสเปคเอง','Bench is empty — serve a customer or build your own spec']):L(s.hint&&s.t-s.hintT<6?s.hint:$('step')&&$('step').style.display=='block'?['','']:i<0?['ประกอบครบแล้ว ✓ กดส่งมอบได้เลย','All done ✓ ready to deliver']:['ขั้นต่อไป: '+st[i][0][0],'Next: '+st[i][0][1]]);if($('hint').textContent!=ht)$('hint').textContent=ht}
/* ---------- ปรับหน้าตาตามสเปค ---------- */
const BRC={ASUS:0x23262e,MSI:0x331a1d,Gigabyte:0x17263d,ASRock:0x1d4a3a,Intel:0x0a84ff,AMD:0xd8232a,NVIDIA:0x76b900,Kingston:0x2a2d35,Corsair:0x1b1b1f,'G.Skill':0x6b1f2a,Samsung:0x1d3f77,WD:0x1f4a86};
function applyOrder(){const p=spec(),q=O(),i=q.b=='i',c=CS(),g=p.gpu?K.get(p.gpu):null,cl=K.get(p.cooler);
 st0.children[0].material.color.set(c.tray);for(let j=1;j<5;j++)st0.children[j].material.color.set(c.wall);panel.material.color.set(c.tint);panel.material.opacity=c.op;
 pcbM.material.color.set(BRC[K.get(p.mb).br]);sockM.material.color.set(i?0xcfd3da:0x333333);
 setTxt(mobS,`${q.mb} · ${q.sk}`,'#d8e6ff',17);setTxt(cpuS,q.cpu.replace(/Intel |Core |AMD /g,''),'#222',17);setTxt(psuS,K.get(p.psu).w+'W','#fff',30);
 if(g){setTxt(gpuS,g.name.replace(/GeForce |Radeon |Intel | \d+GB/g,''),'#fff',24);gpuA.material.color.set(BRC[g.br]);const n=g.perf<35?1:g.perf<90?2:3;gpuF.forEach((f,k)=>{f.visible=k<n;f.position.x=((n==1?345:n==2?328+k*56:314+k*43)-450)/100})}
 Object.values(ramM).forEach(m=>m.material.color.set(BRC[K.get(p.ram).br]));ssdM.material.color.set(BRC[K.get(p.ssd).br]);
 for(const k in coolV)coolV[k].visible=k==cl.kind;
 World.applyDesk()}
