/* room.js — playing together: a room with a 4-digit code, up to 8 people.
   Firebase only introduces the devices to each other (rooms/<code>: h = host, at = still open, j = offers, a = answers); after that everything goes device to device over WebRTC.
   Everybody is connected to the host, who passes the positions on, decides who may play and judges the races. When the host leaves the room closes.
   The ready-made sentences in SAY travel as numbers. Typed chat goes only to the people in the room and is never stored; links, e-mails and phone numbers are blanked and the host can switch it off. Everything received is checked by clean… before use. */
window.Room=(()=>{
const T=THREE,MAX=8,LATE=200,ICE=[{urls:'stun:stun.l.google.com:19302'}];   /* shortcut: no TURN relay, so two very strict networks cannot connect; add one here if schools report that */
const SAY=[['สวัสดี!','Hello!'],['มาทางนี้','Come over here'],['รอแป๊บนะ','Wait a moment'],['ไปสวนกัน','Let us go to the park'],['แข่งกันไหม?','Want to race?'],['เก่งมาก!','Well done!'],['ขอบคุณนะ','Thank you'],['ไปก่อนนะ บ๊ายบาย','Got to go, bye']];
const ACT=[['👋',['โบกมือ','Wave'],'wave'],['🎉',['ดีใจ','Cheer'],'cheer']];
const RACE={bb:['🏀',['แข่งบาส','Basketball race']],pc:['🔧',['แข่งประกอบคอม','PC building race']]},LIMIT={bb:480000,pc:1200000};
const COL=[0x2563c9,0xd4403a,0x2f9e5b,0xe0a21a,0x8b5cf6,0x0ea5b7,0xe06a9a,0x64748b],SKIN=[0xf1c9a5,0xc68e63,0xf5d6ba,0xe0ac84],HAIR=[0x14100e,0x4a2f1d,0x2b3a67,0x7a4a2a];
let host=false,on=false,code='',myId=0,busy=false,msg='',stops=[],peers=new Map(),list=[],mates=new Map(),race=null,board=null,seen='',chatOn=true,log=[],chatT=-9e9,own=0,oth=0,want=0,shown=0,sent=null,inkT=0,ink=false,beatT=0,uid='',lastB=null;
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const nick=()=>{try{return cleanNick(localStorage.getItem('pcsim2_nick'))}catch(e){return ''}};
const say_=t=>toast(L(t));

/* ---------- what comes over the wire is checked here ---------- */
function cleanNick(n){return String(n==null?'':n).replace(/[<>&"'`\u0000-\u001f]/g,'').trim().slice(0,20)}
/* shortcut: blanks links, e-mails and runs of 7+ digits, not rude words or spelled-out contacts; the host removes people for those */
function cleanChat(v){return typeof v!='string'?'':[...v.slice(0,400).normalize('NFKC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g,' ')
 .replace(/\S+@\S+|(?:https?:|www\.)\S*|[a-z0-9-]+\.(?:com|net|org|io|gg|me|co|th|app|dev|ly|tv|link|xyz)(?![a-z0-9])\S*|[0-9๐-๙](?:[\s().+-]*[0-9๐-๙]){6,}/gi,'•••')].slice(0,100).join('').replace(/\s+/g,' ').trim()}
const cash=v=>Number.isFinite(v)?Math.max(-1e9,Math.min(1e9,v)):null;
const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b?v:null;
/* [x, y, z, yaw, flags, sender's ms] · flags: 1 in the street, 2 crouching, 4 in the air */
function cleanPos(a){return Array.isArray(a)&&a.length==6&&a.every(Number.isFinite)&&Math.abs(a[0])<2000&&Math.abs(a[1])<200&&Math.abs(a[2])<2000?a:null}
/* r: {t} seconds for pc, {a,b} points for bb, null = gave up. sec = how long the host has been waiting: a time that does not fit it is replaced */
function cleanRes(k,r,sec){if(!r||typeof r!='object')return null;if(k=='pc'){const t=+r.t;return{t:Math.round((Number.isFinite(t)&&t<=sec+3&&t>=sec-6?t:sec)*10)/10}}
 const a=int(r.a,0,99),b=int(r.b,0,99);return a==null||b==null?null:{a,b}}
/* best first; those who gave up last, those still playing are not in it */
function judge(k,res){const m=r=>r.r?(k=='pc'?-r.r.t:(r.r.a-r.r.b)*100+r.r.a):-1e9;return res.slice().sort((x,y)=>m(y)-m(x)||x.id-y.id)}

/* ---------- connecting ---------- */
const gathered=pc=>new Promise(ok=>{if(pc.iceGatheringState=='complete')return ok();const t=setTimeout(ok,3000);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState=='complete'){clearTimeout(t);ok()}})});
const newPC=()=>new RTCPeerConnection({iceServers:ICE});
const put=(p,v,o)=>Cloud.rest(p,Object.assign({method:v===null?'DELETE':'PUT',body:v===null?undefined:JSON.stringify(v)},o));
const send=(p,m)=>{try{if(p.r&&p.r.readyState=='open')p.r.send(JSON.stringify(m))}catch(e){}},fast=(p,m)=>{try{if(p.f&&p.f.readyState=='open'&&p.f.bufferedAmount<60000)p.f.send(JSON.stringify(m))}catch(e){}};
const all=(m,but)=>peers.forEach(p=>{if(p!==but&&p.id)send(p,m)});
/* each channel is listened to the moment it exists: the first message may come before the second channel */
function wire(p,c){const got=e=>{let m;try{m=JSON.parse(e.data)}catch(x){return}if(m&&typeof m=='object')try{host?fromGuest(p,m):fromHost(m)}catch(x){console.warn('room',x)}};
 c.onmessage=got;if(c===p.r)c.onclose=()=>gone(p);p.pc.onconnectionstatechange=()=>{if(['failed','closed'].includes(p.pc.connectionState))gone(p)}}
const can=()=>window.Cloud&&Cloud.ready&&!!window.RTCPeerConnection;

async function create(){if(on||busy)return;if(!needNick())return;busy=true;say(['กำลังเปิดห้อง…','Opening the room…']);
 try{await Cloud.sign();uid=Cloud.uid;for(let i=0;i<8&&!on;i++){const c=String(crypto.getRandomValues(new Uint32Array(1))[0]%10000).padStart(4,'0');
   try{await put('rooms/'+c,{h:uid,at:{'.sv':'timestamp'}});code=c;on=host=true}catch(e){if(e.code!='denied')throw e}}   /* denied: somebody else is using that number */
  if(!on)throw 0;myId=0;list=[{id:0,n:nick(),b:!!hasJob()}];
  stops.push(Cloud.stream('rooms/'+code+'/j',(path,v)=>{const k=path.split('/').filter(Boolean);if(!k.length){if(v&&typeof v=='object')Object.keys(v).forEach(u=>answer(u,v[u]))}else if(k.length==1)answer(k[0],v)},lost));
  const h=setInterval(()=>put('rooms/'+code+'/at',{'.sv':'timestamp'}).catch(()=>{}),60000);stops.push(()=>clearInterval(h));begin()}
 catch(e){on=host=false;say(['เปิดห้องไม่ได้ ลองใหม่อีกครั้ง','Could not open a room, try again'])}busy=false;Menu.refresh()}
async function answer(u,offer){if(!on||!host||typeof offer!='string')return;const old=peers.get(u);if(old)gone(old);
 const pc=newPC(),p={pc,u,id:0,n:''},c=code;peers.set(u,p);
 pc.ondatachannel=e=>{p[e.channel.label=='f'?'f':'r']=e.channel;wire(p,e.channel)};
 const t=setTimeout(()=>{if(!p.id)gone(p)},30000);p.stop=()=>clearTimeout(t);
 try{await pc.setRemoteDescription({type:'offer',sdp:offer});await pc.setLocalDescription(await pc.createAnswer());await gathered(pc);if(on&&code==c)await put('rooms/'+c+'/a/'+u,pc.localDescription.sdp)}catch(e){gone(p)}}
async function join(){if(on||busy)return;const c=String($('rmc').value||'').trim();if(!/^\d{4}$/.test(c)){say(['รหัสห้องเป็นเลข 4 หลัก','The room code is 4 digits']);return}if(!needNick())return;
 busy=true;say(['กำลังเข้าห้อง…','Joining…']);let p=null,stop=null,why=['เข้าห้องไม่ได้ เครือข่ายอาจปิดกั้นการต่อตรง ลองเปลี่ยน Wi-Fi','Could not connect. This network may block direct connections, try another Wi-Fi'];
 try{await Cloud.sign();uid=Cloud.uid;try{await Cloud.rest('rooms/'+c+'/at')}catch(e){if(e.code=='denied')why=['ไม่พบห้องนี้ หรือห้องปิดไปแล้ว','No such room, or it has closed'];throw e}
  const pc=newPC();p={pc,u:'host',id:0};p.r=pc.createDataChannel('r');p.f=pc.createDataChannel('f',{ordered:false,maxRetransmits:0});
  const open=new Promise((ok,no)=>{p.r.onopen=ok;setTimeout(no,25000)});open.catch(()=>{});
  await pc.setLocalDescription(await pc.createOffer());await gathered(pc);await put('rooms/'+c+'/a/'+uid,null).catch(()=>{});
  let first=true;stop=Cloud.stream('rooms/'+c+'/a/'+uid,(path,v)=>{if(typeof v=='string'&&pc.signalingState=='have-local-offer')pc.setRemoteDescription({type:'answer',sdp:v}).catch(()=>{});if(first){first=false;put('rooms/'+c+'/j/'+uid,pc.localDescription.sdp).catch(()=>{})}});
  await open;
  const hi=new Promise((ok,no)=>{p.hi=ok;p.no=no;setTimeout(no,8000)});peers.set('host',p);wire(p,p.r);wire(p,p.f);send(p,{t:'hi',n:nick(),b:!!hasJob()});
  const me=await hi;code=c;myId=me;on=true;begin()}
 catch(e){if(p){peers.delete('host');try{p.pc.close()}catch(x){}}say(e&&e.full?['ห้องเต็มแล้ว (8 คน)','The room is full (8 people)']:why)}
 if(stop)stop();if(uid)put('rooms/'+c+'/j/'+uid,null).catch(()=>{});busy=false;Menu.refresh()}
const needNick=()=>{const e=Menu.isOpen&&$('rmn');if(e)Online.setNick(e.value);if(nick())return true;say(['ตั้งชื่อเล่นก่อน','Set a nickname first']);return false};
function lost(){if(on)say(['การเชื่อมต่อกับฐานข้อมูลหลุด คนใหม่เข้าห้องไม่ได้จนกว่าจะเปิดห้องใหม่','Lost the database connection: nobody new can join until you open a new room'])}
/* somebody's connection ended (for a guest: the host's) */
function gone(p){if(peers.get(p.u)!==p)return;peers.delete(p.u);p.stop&&p.stop();try{p.pc.close()}catch(e){}if(p.no)p.no(0);
 if(!host){if(on){leave();say_(['ห้องปิดแล้ว','The room has closed'])}return}
 if(!p.id)return;if(race)result(p.id,null);list=list.filter(x=>x.id!=p.id);drop(p.id);Party.gone(p.id);share();say_([p.n+' ออกจากห้องแล้ว',p.n+' left the room'])}
function leave(){if(!on)return;Party.left();const c=code,h=host;on=host=false;s.money-=oth;oth=want=0;sent=null;save();ui();if(h)put('rooms/'+c,null,{keepalive:true}).catch(()=>{});stops.splice(0).forEach(f=>f());
 const l=[...peers.values()];peers.clear();l.forEach(p=>{p.stop&&p.stop();setTimeout(()=>{try{p.pc.close()}catch(e){}},50)});[...mates.keys()].forEach(drop);list=[];log=[];chatOn=true;race=board=null;code='';msg='';chip();Menu.refresh()}
addEventListener('pagehide',leave);

/* ---------- in the room ---------- */
function begin(){msg='';race=board=null;own=shown=s.money;if(!s.started){s.started=true;setView('shop')}if(s.view=='shop'&&!Shop.pov&&!Party.busy)Shop.togglePOV();const h=setInterval(tick,100);stops.push(()=>clearInterval(h));lastB=null;chip();
 say_(host?['เปิดห้องแล้ว รหัส '+code,'Room open, code '+code]:['เข้าห้องแล้ว','You are in'])}
const hasJob=()=>s.job&&!s.job.race;
const nameOf=id=>{const m=list.find(x=>x.id===id);return m?m.n:'?'};
function share(){all({t:'list',l:list,c:chatOn});chip();redraw()}
function fromGuest(p,m){
 if(m.t=='hi'&&!p.id){if(list.length>=MAX){send(p,{t:'full'});setTimeout(()=>gone(p),500);return}
  let id=1;while(list.some(x=>x.id==id))id++;p.id=id;p.n=cleanNick(m.n)||'Player '+id;list.push({id,n:p.n,b:!!m.b});list.sort((a,b)=>a.id-b.id);
  put('rooms/'+code+'/a/'+p.u,null).catch(()=>{});send(p,{t:'you',id});share();Party.list();say_([p.n+' เข้าห้องแล้ว',p.n+' joined']);return}
 if(!p.id)return;
 if(m.t=='p'){const a=cleanPos(m.a);if(a){moveTo(p.id,a);peers.forEach(q=>{if(q!==p&&q.id)fast(q,{t:'p',i:p.id,a})})}}
 else if(m.t=='say'||m.t=='act'){const now=performance.now();if(now-(p.st||-9e9)<700)return;p.st=now;const k=int(m.k,0,(m.t=='say'?SAY:ACT).length-1);if(k!=null){show(p.id,m.t,k);all({t:m.t,i:p.id,k},p)}}
 else if(m.t=='chat'){const now=performance.now(),k=cleanChat(m.k);if(!chatOn||!k||now-(p.ct||-9e9)<400)return;p.ct=now;show(p.id,'chat',k);all({t:'chat',i:p.id,k},p)}
 else if(m.t=='m'){const v=cash(m.v);if(v!=null)p.own=v}
 else if(m.t=='b'){const x=list.find(x=>x.id==p.id);if(x&&x.b!==!!m.b){x.b=!!m.b;share()}}
 else if(m.t=='fin'&&race&&m.id===race.id)result(p.id,m.r)
 else if(m.t=='g')pass(p.id,m)}
/* messages of a game that friends play together (party.js). The host passes them on and says who they are from; to: -1 = everybody */
function post(to,g,quick){if(!on)return;const m={t:'g',to,g,q:quick?1:0};host?pass(0,m):(quick?fast:send)(peers.get('host')||{},m)}
function pass(i,m){const to=int(m.to,-1,MAX-1);if(to==null||!m.g||typeof m.g!='object')return;if(i&&(to==0||to==-1))Party.got(i,m.g);const w=m.q?fast:send;peers.forEach(p=>{if(p.id&&p.id!=i&&(to==-1||to==p.id))w(p,{t:'g',i,g:m.g})})}
function fromHost(m){const p=peers.get('host');
 if(m.t=='you'){const i=int(m.id,1,MAX-1);if(i!=null&&p&&p.hi)p.hi(i)}
 else if(m.t=='full'){if(p&&p.no)p.no({full:1})}
 else if(m.t=='kick'){leave();say_(['เจ้าของห้องให้ออกจากห้อง','The host removed you from the room'])}
 else if(m.t=='list'&&Array.isArray(m.l)){chatOn=m.c!==false;list=m.l.slice(0,MAX).filter(x=>x&&int(x.id,0,MAX-1)!=null).map(x=>({id:x.id,n:cleanNick(x.n)||'?',b:!!x.b}));[...mates.keys()].forEach(i=>{if(!list.some(x=>x.id==i)){drop(i);Party.gone(i)}});chip();redraw()}
 else if(m.t=='p'||m.t=='say'||m.t=='act'){const i=int(m.i,0,MAX-1);if(i==null||i==myId)return;if(m.t=='p'){const a=cleanPos(m.a);if(a)moveTo(i,a)}else{const k=int(m.k,0,(m.t=='say'?SAY:ACT).length-1);if(k!=null)show(i,m.t,k)}}
 else if(m.t=='chat'){const i=int(m.i,0,MAX-1),k=cleanChat(m.k);if(i!=null&&i!=myId&&k)show(i,'chat',k)}
 else if(m.t=='m'){const v=cash(m.o);if(v!=null)want=v}
 else if(m.t=='g'){const i=int(m.i,0,MAX-1);if(i!=null&&i!=myId)Party.got(i,m.g)}
 else if(m.t=='race'&&RACE[m.k]&&Number.isInteger(m.id)&&Array.isArray(m.who)&&m.who.includes(myId))run(m.k,m.id)
 else if(m.t=='rank'&&RACE[m.k]&&Array.isArray(m.l))ranked({k:m.k,id:+m.id,left:int(m.left,0,MAX)||0,l:m.l.slice(0,MAX).map(x=>({n:cleanNick(x&&x.n)||'?',r:cleanRes(m.k,x&&x.r,x&&x.r?+x.r.t:0)}))})}
function kick(id){const p=[...peers.values()].find(p=>p.id==id);if(!host||!p)return;send(p,{t:'kick'});setTimeout(()=>gone(p),300)}
function tell(kind,k){unmodal();if(!on)return;const m={t:kind,k,i:myId};if(host)all(m);else send(peers.get('host'),m);const w=kind=='say'?SAY[k]:[ACT[k][0]+' '+ACT[k][1][0],ACT[k][0]+' '+ACT[k][1][1]];say_(['คุณ: '+w[0],'You: '+w[1]])}

/* one purse for the room: everybody's money added up. Each device reports only its own share (own: what it brought, plus what it earned, minus what it spent) and is told the sum of the others (oth), so nothing is counted twice and whoever leaves takes their own share along.
   shortcut: spending more than your share is covered by the others only while you are in the room; you leave with a debt, which a reload forgives */
function purse(){own+=s.money-shown;if(host){want=0;peers.forEach(p=>{if(p.id)want+=p.own||0})}
 if(want!==oth)ink=true;oth=want;s.money=shown=own+oth;
 if(host)peers.forEach(p=>{const o=shown-(p.own||0);if(p.id&&p.told!==o){p.told=o;send(p,{t:'m',o})}});else if(own!==sent){sent=own;send(peers.get('host'),{t:'m',v:own})}
 const now=performance.now();if(now-inkT<1000)return;inkT=now;document.querySelectorAll('.rmw').forEach(e=>e.textContent=purseText());
 if(ink&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement&&document.activeElement.tagName)){ink=false;ui()}}
const purseText=()=>'💰 '+L(['กระเป๋ารวม','Shared money'])+' ฿'+Math.round(s.money).toLocaleString('en-US')+' · '+L(['ส่วนของคุณ','your share'])+' ฿'+Math.round(s.money-oth).toLocaleString('en-US');

/* typed chat: the last 50 lines, kept only while in the room */
function line(n,k){log.push([n,k]);if(log.length>50)log.shift();drawLog()}
function chat(){const e=$('rmt'),k=cleanChat(e&&e.value),now=performance.now();if(!on||!chatOn||!k||now-chatT<800)return;chatT=now;e.value='';const m={t:'chat',k,i:myId};if(host)all(m);else send(peers.get('host'),m);line(nick(),k)}
function setChat(v){if(!host)return;chatOn=!!v;share()}

/* ten times a second: where I am. Only while I walk in the street; at the bench or in a game friends see no body */
function tick(){const v=s.view=='shop'&&Shop.pov&&!Shop.pov.dead&&!document.documentElement.dataset.ball&&!document.documentElement.dataset.back?Shop.pov:null,g=v&&v.p.f.g,r=x=>Math.round(x*100)/100,
  a=g?[r(g.position.x),r(g.position.y),r(g.position.z),r(g.rotation.y%(2*Math.PI)),1|(v.crouch?2:0)|(v.y>.05?4:0),0]:[0,0,0,0,0,0];a[5]=Math.round(performance.now());
 const m={t:'p',i:myId,a};host?peers.forEach(p=>{if(p.id)fast(p,m)}):fast(peers.get('host')||{},m);
 const b=!!hasJob();if(b!==lastB){lastB=b;if(host){const x=list.find(x=>x.id==0);if(x&&x.b!==b){x.b=b;share()}}else send(peers.get('host'),{t:'b',b})}
 purse();watch()}

/* ---------- friends in the street ---------- */
const figs=[];   /* one body per seat, kept for the whole visit */
const mate=i=>{let m=mates.get(i);if(!m)mates.set(i,m={q:[],off:null,say:null,sayT:0,act:'',actT:0,tag:null});return m};
function drop(i){const m=mates.get(i);if(!m)return;mates.delete(i);if(figs[i])figs[i].f.g.visible=false;if(m.tag)m.tag.remove()}
/* the sender's clock, moved to ours by the quickest message so far: uneven delivery does not show */
function moveTo(i,a){const m=mate(i),off=performance.now()-a[5];if(m.off==null||off<m.off||off>m.off+3000)m.off=off;else m.off+=(off-m.off)*.002;const t=a[5]+m.off,l=m.q[m.q.length-1];if(l&&t<=l.t)return;m.q.push({t,a});if(m.q.length>30)m.q.shift()}
function show(i,kind,k){const m=mate(i);if(kind=='chat'){m.say=k;m.sayT=7;line(nameOf(i),k);tone(740,.08,'triangle',.04);if(!m.on&&!$('rml'))toast(nameOf(i)+': '+k);return}if(kind=='say'){m.say=k;m.sayT=4.5}else{m.act=ACT[k][2];m.actT=2.6;m.say=null}tone(740,.08,'triangle',.04);if(!m.on)say_([nameOf(i)+': '+(kind=='say'?SAY[k][0]:ACT[k][0]),nameOf(i)+': '+(kind=='say'?SAY[k][1]:ACT[k][0])])}
/* where the friend was LATE ms ago, between the two messages around that moment */
function at(q,t){if(!q.length)return null;let i=q.length-1;while(i>0&&q[i].t>t)i--;const A=q[i],B=q[i+1];if(!B||t<=A.t)return A.a;const a=A.a,b=B.a,k=(t-A.t)/(B.t-A.t);if(!(a[4]&1)||!(b[4]&1)||Math.hypot(b[0]-a[0],b[2]-a[2])>4)return b;   /* came out of a door: do not slide across the town */
 const w=Math.atan2(Math.sin(b[3]-a[3]),Math.cos(b[3]-a[3]));return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k,a[3]+w*k,b[4]]}
/* everybody plays the same character (hero.js), so a friend looks exactly as on their own screen. Until that model has loaded: a plain figure, then swapped */
const body=i=>{const old=figs[i],H=typeof Hero!='undefined'&&Hero.ready;if(old&&(old.f.hero||!H))return old;
 const f=H?Hero.make():Shop.figure({female:i%2==1,skin:SKIN[i%4],shirt:COL[i],pants:0x2b3240,hair:HAIR[(i*3)%4],hs:i%2?3:1,skirt:false,h:1,acc:1,acc2:1,iris:'#3a2418',plain:1,noModel:1});
 if(old)Shop.scene.remove(old.f.g);f.g.visible=false;Shop.scene.add(f.g);Ahead.ask([f.g],Shop.scene,Shop.camera);return figs[i]={f,t:i,speed:1.3,seed:i*1.7,v:0,x:0,z:0}};
const v3=new T.Vector3();
function draw(dt){const now=performance.now(),shop=s.view=='shop'&&!document.documentElement.dataset.ball;
 mates.forEach((m,i)=>{m.sayT-=dt;m.actT-=dt;const q=m.q,a=at(q,now-LATE),fresh=q.length&&now-q[q.length-1].t<4000,vis=m.on=!!(shop&&a&&a[4]&1&&fresh),p=vis?body(i):figs[i];
  if(p){const g=p.f.g;if(vis){if(!g.visible||Math.hypot(a[0]-p.x,a[2]-p.z)>4){p.x=a[0];p.z=a[2]}const sp=Math.min(6,Math.hypot(a[0]-p.x,a[2]-p.z)/Math.max(.001,dt));p.x=a[0];p.z=a[2];p.v+=(sp-p.v)*Math.min(1,dt*10);
    g.position.set(a[0],a[1],a[2]);g.rotation.y=a[3];p.t+=dt;Shop.anim(p,dt,p.v>.25,{run:p.v>3,crouch:!!(a[4]&2),air:!!(a[4]&4),wave:m.actT>0&&m.act=='wave',cheer:m.actT>0&&m.act=='cheer'})}g.visible=vis}
  if(!vis){if(m.tag)m.tag.style.display='none';return}
  if(!m.tag){m.tag=document.createElement('div');m.tag.className='bubble mate';$('bubbles').appendChild(m.tag)}
  const txt=nameOf(i)+(m.say!=null&&m.sayT>0?'\n'+(typeof m.say=='string'?m.say:L(SAY[m.say])):'');if(m.tag.textContent!=txt)m.tag.textContent=txt;m.tag.classList.toggle('says',m.sayT>0&&m.say!=null);
  v3.set(a[0],a[1]+2.12,a[2]);const far=v3.distanceTo(Shop.camera.position);v3.project(Shop.camera);const ok=v3.z<1&&Math.abs(v3.x)<1.1&&Math.abs(v3.y)<1.1&&far<60;m.tag.style.display=ok?'block':'none';if(ok){m.tag.style.left=(v3.x+1)*50+'%';m.tag.style.top=(1-v3.y)*50+'%'}})}
let prev=performance.now();(function loop(n){requestAnimationFrame(loop);const dt=Math.min(.05,Math.max(0,(n-prev)/1000||0));prev=n;if(on&&mates.size)draw(dt);if(on)late()})(prev);

/* ---------- races: the host starts them, collects the results and sends everybody the same table ---------- */
function start(k){if(!host||!RACE[k])return;if(race){say_(['ยังแข่งรอบนี้ไม่จบ','This race is not over yet']);return}
 const who=list.filter(x=>k!='pc'||!x.b).map(x=>x.id);if(who.length<2){say_(k=='pc'&&list.length>1?['ต้องมีอย่างน้อย 2 คนที่ไม่มีงานค้างบนโต๊ะประกอบ','At least 2 people without an unfinished job are needed']:['ต้องมีอย่างน้อย 2 คน','At least 2 people are needed']);return}
 const id=Date.now()%1e9;race={k,id,who,t0:performance.now()+3000,res:[]};all({t:'race',k,id,who});
 const h=setTimeout(()=>{if(race&&race.id==id)race.who.filter(i=>!race.res.some(r=>r.id==i)).forEach(i=>result(i,null))},LIMIT[k]);stops.push(()=>clearTimeout(h));if(who.includes(0))run(k,id);else unmodal()}
function result(id,r){if(!race||!race.who.includes(id)||race.res.some(x=>x.id==id))return;race.res.push({id,n:nameOf(id),r:cleanRes(race.k,r,(performance.now()-race.t0)/1000)});
 const m={t:'rank',k:race.k,id:race.id,left:race.who.length-race.res.length,l:judge(race.k,race.res).map(x=>({n:x.n,r:x.r}))};if(!m.left)race=null;all(m);ranked(m)}
let mine=null;   /* the race on this device: {k,id,t0,job} */
function finish(r){const m=mine;if(!m)return;mine=null;if(!on)return;host?race&&race.id==m.id&&result(0,r):send(peers.get('host'),{t:'fin',id:m.id,r})}
function run(k,id){Party.end();unmodal();Menu.isOpen&&Menu.hide();if(typeof PC!='undefined'&&PC.isOpen)PC.close();board=null;const me=mine={k,id,t0:performance.now()+3000,job:null};
 [3,2,1].forEach((n,i)=>setTimeout(()=>{if(mine===me){toast(L(RACE[k][1])+' … '+n);tone(660,.1,'square',.03)}},i*1000));
 setTimeout(()=>{if(mine!==me)return;tone(990,.25,'square',.04);
  if(k=='pc'){if(hasJob())return finish(null);startJob({mode:'free',race:id,spec:Object.assign(K.defaultSpec(),{hdd:false})});me.job=s.job;say_(['เริ่ม! ประกอบให้เปิดติดก่อนใคร (ประกอบอัตโนมัติไม่นับ)','Go! First machine to boot wins (auto-build does not count)'])}
  else{if(s.view!='shop')setView('shop');const go=n=>{if(mine!==me)return;if(window.Street3)Street3.versus(1,sc=>{if(mine===me)finish(sc&&{a:sc[0],b:sc[1]})});else if(n>60)finish(null);else setTimeout(()=>go(n+1),250)};if(!window.Street3)Park.play3();go(0)}},3000)}
/* the building race ends when the machine boots, or when the job is dropped or built by the helper */
function watch(){if(!mine||mine.k!='pc'||!mine.job)return;if(s.job!==mine.job||s.autoBuilt)finish(null);else if(s.booted)finish({t:(performance.now()-mine.t0)/1000})}
function ranked(b){board=b;if(typeof tone=='function'&&!b.left)[660,880,1175].forEach((f,i)=>tone(f,.14,'triangle',.05,i*.1));redraw()}
const fmt=(k,r)=>!r?L(['ไม่จบ','Did not finish']):k=='pc'?Math.floor(r.t/60)+':'+(r.t%60).toFixed(1).padStart(4,'0'):r.a+' : '+r.b;
const table=()=>`<ol class="lb">${board.l.map((x,i)=>`<li><span class="rk">${x.r&&i<3?['🥇','🥈','🥉'][i]:i+1}</span><span class="nk">${esc(x.n)}</span><b>${esc(fmt(board.k,x.r))}</b></li>`).join('')}</ol>${board.left?`<p class="mu">${L(['ยังแข่งอยู่อีก ','Still playing: '])}${board.left}${L([' คน',''])}</p>`:''}`;
/* the table waits until this player is out of their own game */
function late(){if(!board||mine||document.documentElement.dataset.ball||Menu.isOpen)return;const k=board.id+':'+board.l.length,cz=$('cz'),open=cz.className=='on';if(k==seen||open&&!cz.querySelector('#rmr'))return;seen=k;
 modal(`<div id="rmr"><h2>🏁 ${L(['ผล','Results'])}: ${L(RACE[board.k][1])}</h2>${table()}<div class="center"><button class="go" onclick="unmodal()">${L(['ตกลง','OK'])}</button></div></div>`)}

/* ---------- the page in the menu, the panel (T) and the chip on the picture ---------- */
function say(t){msg=L(t);const e=$('rmm');if(e)e.textContent=msg;const q=document.querySelector('#pty .ms_');if(q)q.textContent=msg}
const people=()=>`<ol class="lb">${list.map(x=>`<li class="${x.id==myId?'me':''}"><span class="rk">${x.id==0?'👑':'👤'}</span><span class="nk">${esc(x.n)}${x.id==myId?' ('+L(['คุณ','you'])+')':''}${x.b?' · '+L(['มีงานค้างบนโต๊ะ','has a job on the bench']):''}</span>${host&&x.id?`<button onclick="Room.kick(${x.id})">${L(['ให้ออก','Remove'])}</button>`:''}</li>`).join('')}</ol>`;
const inside=()=>`<p>${L(['รหัสห้อง','Room code'])} <b style="font-size:30px;letter-spacing:4px;user-select:all">${code}</b> · ${list.length}/${MAX}</p><p class="rmw">${purseText()}</p>${people()}${Party.rows()}
 ${host?`<div class="row2">${Object.keys(RACE).map(k=>`<button class="go" onclick="Room.start('${k}')">${RACE[k][0]} ${L(RACE[k][1])}</button>`).join('')}</div><p class="mu">${L(['แข่งบาส: ทุกคนเล่นแมตช์ของตัวเองกับคอมระดับเดียวกัน ใครชนะห่างสุดได้ที่ 1 · แข่งประกอบคอม: สเปคเดียวกัน ใครเปิดเครื่องติดก่อนชนะ','Basketball: everybody plays their own match against the same computer level, the biggest winning margin takes first · Building: the same parts for all, first to boot wins'])}</p>`:`<p class="mu">${L(['เจ้าของห้องเป็นคนเริ่มการแข่ง','The host starts the races'])}</p>`}
 ${board?`<h4>🏁 ${L(RACE[board.k][1])}</h4>${table()}`:''}${host?`<button onclick="Room.setChat(${!chatOn})">${chatOn?'🔇 '+L(['ปิดแชทพิมพ์','Turn typed chat off']):'💬 '+L(['เปิดแชทพิมพ์','Turn typed chat on'])}</button>`:chatOn?'':`<p class="mu">${L(['เจ้าของห้องปิดแชทพิมพ์อยู่','The host has turned typed chat off'])}</p>`}<button onclick="Room.leave()">🚪 ${host?L(['ปิดห้อง','Close the room']):L(['ออกจากห้อง','Leave the room'])}</button>`;
function page(){const back=`<button class="mback" onclick="Menu.back()">⬅ ${L(['กลับ','Back'])}</button>`,h=`<h2>👥 ${L(['เล่นกับเพื่อน','Play with friends'])}</h2>`;
 if(on)return`${h}<div class="spane" id="rmp">${inside()}</div><button class="go mback" onclick="Menu.hide()">▶ ${L(['เข้าเมือง','Into the town'])}</button>${back}`;
 if(!can())return`${h}<div class="spane"><p>📴 ${window.claude?L(['ห้องเล่นด้วยกันใช้บนลิงก์ claude.ai ไม่ได้ ต้องเปิดเกมจากเว็บของเกมเอง','Rooms do not work on a claude.ai link. Open the game from its own website']):L(['ยังไม่ได้ตั้งค่า Firebase','Firebase is not set up yet'])}</p></div>${back}`;
 return`${h}<div class="spane"><div class="nickbox"><label>👤 ${L(['ชื่อเล่นที่เพื่อนจะเห็น (อย่าใช้ชื่อจริง)','Nickname your friends will see (not your real name)'])}<input id="rmn" maxlength="20" value="${esc(nick())}" autocomplete="off"></label></div>
 <div class="nickbox"><button class="go" onclick="Room.create()">➕ ${L(['สร้างห้อง','Open a room'])}</button></div>
 <div class="nickbox"><label>🔑 ${L(['รหัสห้อง 4 หลัก','4-digit room code'])}<input id="rmc" inputmode="numeric" maxlength="4" autocomplete="off" onkeydown="if(event.key=='Enter')Room.join()"></label><button class="go" onclick="Room.join()">${L(['เข้าห้อง','Join'])}</button></div>
 <p id="rmm" role="status">${esc(msg)}</p><small class="mu">${L(['คนในห้องเห็นชื่อเล่นและตัวละครของคุณ เครื่องของคุณต่อตรงกับเครื่องเจ้าของห้อง ให้รหัสเฉพาะเพื่อนที่รู้จัก','People in the room see your nickname and character. Your device connects directly to the host’s, so share the code only with friends you know'])}</small></div>${back}`}
const drawLog=()=>{const e=$('rml');if(!e)return;e.innerHTML=log.length?log.map(([n,k])=>`<div><b>${esc(n)}</b> ${esc(k)}</div>`).join(''):`<span class="mu">${L(['ยังไม่มีข้อความ','No messages yet'])}</span>`;e.scrollTop=1e6};
function redraw(){const c=$('rmf');if(c)c.hidden=!chatOn;const e=$('rmp');if(e)e.innerHTML=inside();const q=$('rmq');if(q)q.innerHTML=panelIn()}
const panelIn=()=>`<div class="rmg">${SAY.map((t,i)=>`<button onclick="Room.tell('say',${i})">${L(t)}</button>`).join('')}${ACT.map((t,i)=>`<button onclick="Room.tell('act',${i})">${t[0]} ${L(t[1])}</button>`).join('')}</div>${inside()}`;
function panel(){if(!on||Menu.isOpen||document.documentElement.dataset.ball)return;const cz=$('cz');if(cz.className=='on'){if($('rmq'))unmodal();return}modal(`<h2>💬 ${L(['คุยกับเพื่อน','Talk to friends'])}</h2><div id="rml" role="log" aria-live="polite"></div><form id="rmf" onsubmit="Room.chat();return false"${chatOn?'':' hidden'}><input id="rmt" maxlength="100" autocomplete="off" enterkeyhint="send" aria-label="${L(['ข้อความ','Message'])}" placeholder="${L(['พิมพ์ข้อความ…','Type a message…'])}"><button class="go">${L(['ส่ง','Send'])}</button><small class="mu">${L(['ทุกคนในห้องเห็น อย่าบอกชื่อจริง เบอร์โทร หรือที่อยู่','Everybody in the room sees this. Do not share your real name, phone or address'])}</small></form><div id="rmq">${panelIn()}</div><div class="center"><button onclick="unmodal()">${L(['ปิด','Close'])}</button></div>`,true);drawLog();const e=$('rmt');if(e){e.onkeydown=k=>{if(k.key!='Escape')k.stopPropagation()};if(chatOn&&!matchMedia('(pointer:coarse)').matches)e.focus()}}
const css=document.createElement('style');css.textContent=`#rmb{position:absolute;left:10px;top:10px;z-index:4;display:none}#rmb.on{display:block}.bubble.mate{white-space:pre-line;background:#1d2a3fe6!important;color:#fff!important;font-weight:600;pointer-events:none}.bubble.mate.says{background:#fff!important;color:#1a2030!important;font-size:14px}#rml{max-height:150px;overflow:auto;text-align:left;overflow-wrap:anywhere;margin-bottom:8px}#rmf:not([hidden]){display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}#rmf input{flex:1;min-width:0;min-height:44px;font-size:16px}#rmf small{flex-basis:100%}.bubble.mate{max-width:220px;overflow-wrap:anywhere}.rmg{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px;margin-bottom:12px}.rmg button{min-height:44px}#rmp .row2,#rmq .row2{display:flex;gap:8px;flex-wrap:wrap}`;document.head.appendChild(css);
const btn=document.createElement('button');btn.id='rmb';btn.onclick=panel;document.querySelector('.stage').appendChild(btn);
function chip(){btn.classList.toggle('on',on);btn.textContent='💬 '+code+' · '+list.length+'/'+MAX;btn.title=L(['คุยกับเพื่อน (T)','Talk to friends (T)'])}
addEventListener('keydown',e=>{if(e.code!='KeyT'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||!on||/INPUT|TEXTAREA|SELECT/.test(document.activeElement&&document.activeElement.tagName)||document.documentElement.dataset.back||typeof PC!='undefined'&&PC.isOpen||typeof Arcade!='undefined'&&Arcade.isOpen)return;e.preventDefault();panel()});
return{page,create,join,leave,kick,tell,chat,setChat,start,panel,post,nameOf,redraw,get id(){return myId},get can(){return can()},get nick(){return nick()},get msg(){return msg},test:{cleanPos,cleanRes,cleanNick,cleanChat,judge,at},get on(){return on},get code(){return code},get list(){return list},get mates(){return mates},get figs(){return figs},get board(){return board},get log(){return log},get extra(){return oth}}})();
