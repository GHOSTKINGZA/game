/* ร้านตู้เกม 16-bit: เกมจังหวะ · เกมเขาวงกต · เกมกระโดดผ่านด่าน (เล่นได้จริง) */
const Arcade=(()=>{
const W=256,H=224,FONT='"Press Start 2P",monospace';
let el,cv,ctx,cur=null,isOpen=false,raf=0,last=0,acc=0;
const keys={},pressed={};
const B={left:['ArrowLeft','KeyA'],right:['ArrowRight','KeyD'],up:['ArrowUp','KeyW'],down:['ArrowDown','KeyS'],a:['Space','KeyZ','KeyX','KeyK'],start:['Enter','Space']};
const held=n=>B[n].some(c=>keys[c]),hit=n=>B[n].some(c=>pressed[c]);
const store={get(k,d){try{const v=localStorage.getItem('arc_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('arc_'+k,JSON.stringify(v))}catch(e){}}};

/* ---------- เสียง ---------- */
let ac=null,out=null,live=[];
function audio(){if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)();out=ac.createGain();out.connect(ac.destination)}catch(e){return null}}
 if(ac.state=='suspended')ac.resume();const m=typeof Settings!='undefined'?Settings.st.master:1;out.gain.value=(typeof s!='undefined'&&s.mute)?0:.32*(m==null?1:m);return ac}
function note(f,t,d,type='square',v=.15,slide=0,keep){const a=audio();if(!a)return;const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,f*slide),t+d);
 g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.02);if(keep)live.push(o)}
let nbuf=null;function noise(t,d,v=.12,hp=3000,keep){const a=audio();if(!a)return;if(!nbuf){nbuf=a.createBuffer(1,a.sampleRate*.5,a.sampleRate);const c=nbuf.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1}
 const n=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();n.buffer=nbuf;f.type='highpass';f.frequency.value=hp;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);n.connect(f);f.connect(g);g.connect(out);n.start(t);n.stop(t+d+.02);if(keep)live.push(n)}
const sfx=(f,d,type,v,slide)=>{if(seat=='own'&&beeps.length<8)beeps.push([f,d,type,v,slide]);const a=audio();if(a)note(f,a.currentTime,d,type,v,slide)};
const stopAll=()=>{live.forEach(o=>{try{o.stop()}catch(e){}});live=[]};
/* a friend at the same cabinet (party.js): the owner's device runs the game and sends the picture and the beeps, the friend sends keys */
let seat=null,beeps=[],shotT=0,pic=null,small=null;const theirs=new Set();
const mtof=m=>440*Math.pow(2,(m-69)/12);

/* ---------- ตัวช่วยวาด ---------- */
function spr(rows,pal){const c=document.createElement('canvas');c.width=rows[0].length;c.height=rows.length;const x=c.getContext('2d');
 rows.forEach((r,y)=>[...r].forEach((ch,i)=>{if(pal[ch]){x.fillStyle=pal[ch];x.fillRect(i,y,1,1)}}));return c}
function txt(c,t,x,y,col='#fff',size=8,align='left'){c.font=`${size}px ${FONT}`;c.textAlign=align;c.textBaseline='top';c.fillStyle='#000';c.fillText(t,x+1,y+1);c.fillStyle=col;c.fillText(t,x,y)}
function drawSpr(c,im,x,y,flip){x=Math.round(x);y=Math.round(y);if(!flip){c.drawImage(im,x,y);return}c.save();c.translate(x+im.width,y);c.scale(-1,1);c.drawImage(im,0,0);c.restore()}
function bandSky(c,cols,y0,y1){const n=cols.length,h=(y1-y0)/n;cols.forEach((col,i)=>{c.fillStyle=col;c.fillRect(0,Math.round(y0+i*h),W,Math.ceil(h)+1);
 if(i<n-1){c.fillStyle=cols[i+1];for(let x=0;x<W;x+=2)c.fillRect(x+((i&1)),Math.round(y0+(i+1)*h)-2,1,1)}})}
const blink=t=>Math.floor(t*2.5)%2==0;

/* =====================================================================
   เกม 1: BEAT LANES — เกมจังหวะ 4 ช่อง (D F J K)
   ===================================================================== */
const Beat=(()=>{
 const LK=[['KeyD','ArrowLeft'],['KeyF','ArrowDown'],['KeyJ','ArrowUp'],['KeyK','ArrowRight']],COL=['#ff4d6d','#ffd166','#06d6a0','#4cc9f0'],LX=56,LW=36,RY=188,SPD=150;
 const SONGS=[{name:'NEON RUSH',bpm:128,prog:[[57,60,64,69],[53,57,60,65],[48,52,55,60],[55,59,62,67]]},{name:'PIXEL SUNSET',bpm:112,prog:[[48,52,55,60],[57,60,64,69],[53,57,60,65],[55,59,62,67]]},{name:'TURBO CHIP',bpm:146,prog:[[50,53,57,62],[46,50,53,58],[48,52,55,60],[45,49,52,57]]}];
 let st,sel=0;
 function build(song){const bt=60/song.bpm,notes=[],bars=24;
  const pat=[[1,0,0,0,1,0,0,0],[1,0,1,0,1,0,1,0],[1,0,1,1,0,1,1,0],[1,1,1,0,1,1,1,1],[1,0,1,0,1,1,1,0]];
  const tones=[0,1,2,3,2,1,0,2,3,1,0,1];let k=0;
  for(let b=0;b<bars;b++){const p=b<2?pat[0]:b<6?pat[1]:b<12?pat[2]:b<18?pat[3]:b<22?pat[4]:pat[1],ch=song.prog[b%4];
   for(let i=0;i<8;i++){const t=(b*8+i)*bt/2;if(p[i]){const lane=tones[(k++)%tones.length];notes.push({t,lane,m:ch[lane]+12});
     if(b>=12&&b<18&&i==0)notes.push({t,lane:(lane+2)%4,m:ch[(lane+2)%4]+12,dbl:1})}}}
  return {notes,bt,bars,len:bars*8*bt/2}}
 function schedule(song,sd,t0){const a=audio();if(!a)return;const bt=sd.bt;
  for(let b=0;b<sd.bars;b++){const ch=song.prog[b%4];for(let i=0;i<8;i++){const t=t0+(b*8+i)*bt/2;
   note(mtof(ch[0]-12),t,bt/2*.9,'triangle',.22,0,1);
   if(i%2==0)note(150,t,.12,'sine',.5,.3,1);if(i%4==2)noise(t,.12,.16,1500,1);if(i%2==1)noise(t,.04,.06,7000,1);
   if(i==0)[1,2].forEach(j=>note(mtof(ch[j]),t,bt*2,'sawtooth',.025,0,1))}}
  sd.notes.forEach(n=>{if(!n.dbl)note(mtof(n.m),t0+n.t,.16,'square',.05,0,1)})}
 function start(){const a=audio();const song=SONGS[sel],sd=build(song);const t0=(a?a.currentTime:0)+2;st={ph:'play',song,sd,t0,score:0,combo:0,max:0,hp:100,j:{p:0,g:0,ok:0,m:0},pops:[],flash:[0,0,0,0],clock:0};
  schedule(song,sd,t0)}
 function now(){return ac?ac.currentTime-st.t0:st.clock-2}
 function judge(n,dt){const a=Math.abs(dt),[nm,pt,c]=a<.05?['PERFECT',300,'#fde047']:a<.1?['GREAT',200,'#4ade80']:['GOOD',100,'#60a5fa'];
  n.done=1;st.combo++;st.max=Math.max(st.max,st.combo);st.score+=Math.round(pt*(1+Math.min(st.combo,60)/60));st.hp=Math.min(100,st.hp+3);st.j[a<.05?'p':a<.1?'g':'ok']++;st.pops.push({t:nm,c,l:n.lane,life:.5})}
 return{id:'beat',name:'BEAT LANES',th:'เกมจังหวะ',keys:'D F J K',
  init(){st={ph:'title',t:0}},
  update(dt){if(st.ph=='title'){st.t+=dt;if(hit('left')){sel=(sel+SONGS.length-1)%SONGS.length;sfx(660,.05)}if(hit('right')){sel=(sel+1)%SONGS.length;sfx(660,.05)}if(hit('start'))start();return}
   if(st.ph=='end'){st.t+=dt;if(st.t>1&&hit('start'))st={ph:'title',t:0};return}
   st.clock+=dt;const t=now();
   LK.forEach((codes,l)=>{if(codes.some(c=>keys[c]))st.flash[l]=.12;if(codes.some(c=>pressed[c])){const n=st.sd.notes.filter(n=>!n.done&&n.lane==l&&Math.abs(n.t-t)<.15).sort((a,b)=>Math.abs(a.t-t)-Math.abs(b.t-t))[0];
    if(n)judge(n,n.t-t);else sfx(200,.03,'square',.03)}});
   st.sd.notes.forEach(n=>{if(!n.done&&t-n.t>.15){n.done=1;n.miss=1;st.combo=0;st.hp-=5;st.j.m++;st.pops.push({t:'MISS',c:'#f87171',l:n.lane,life:.5})}});
   st.pops.forEach(p=>p.life-=dt);st.pops=st.pops.filter(p=>p.life>0);st.flash=st.flash.map(f=>Math.max(0,f-dt));
   if(st.hp<=0||t>st.sd.len+1.5){const tot=st.sd.notes.length,acc=(st.j.p+st.j.g*.7+st.j.ok*.4)/tot,clear=st.hp>0;stopAll();
    const rank=!clear?'F':acc>.95?'S':acc>.85?'A':acc>.7?'B':acc>.5?'C':'D',hk='beat_'+sel,hi=store.get(hk,0);if(st.score>hi)store.set(hk,st.score);
    st={ph:'end',t:0,score:st.score,max:st.max,acc,rank,clear,j:st.j,hi:Math.max(hi,st.score),newHi:st.score>hi};sfx(clear?880:180,.4,'square',.1,clear?1.5:.5)}},
  draw(c,T){bandSky(c,['#0b0623','#160a3a','#22104f','#2e1463','#3b1878'],0,H);
   for(let i=0;i<40;i++){c.fillStyle=i%3?'#6d5bd0':'#fff';c.fillRect((i*53+T*8*(1+i%3))%W,(i*37)%H,1,1)}
   if(st.ph=='title'){txt(c,'BEAT LANES',W/2,40,'#ff4d6d',16,'center');txt(c,'เกมจังหวะ',W/2,64,'#ffd166',8,'center');
    txt(c,'◀ '+SONGS[sel].name+' ▶',W/2,100,'#4cc9f0',8,'center');txt(c,SONGS[sel].bpm+' BPM',W/2,114,'#a5b4fc',8,'center');
    txt(c,'HI '+store.get('beat_'+sel,0),W/2,130,'#fde047',8,'center');
    LK.forEach((k,i)=>{c.fillStyle=COL[i];c.fillRect(64+i*34,150,28,20);txt(c,'DFJK'[i],78+i*34,156,'#111',8,'center')});
    if(blink(T))txt(c,'PRESS START',W/2,190,'#fff',8,'center');return}
   if(st.ph=='end'){txt(c,st.clear?'STAGE CLEAR!':'FAILED...',W/2,30,st.clear?'#4ade80':'#f87171',12,'center');txt(c,st.rank,W/2,56,'#fde047',32,'center');
    txt(c,'SCORE '+st.score,W/2,104,'#fff',8,'center');txt(c,'ACC '+Math.round(st.acc*100)+'%  COMBO '+st.max,W/2,118,'#a5b4fc',8,'center');
    txt(c,`P${st.j.p} G${st.j.g} OK${st.j.ok} X${st.j.m}`,W/2,132,'#cbd5e1',8,'center');if(st.newHi)txt(c,'NEW RECORD!',W/2,150,'#fde047',8,'center');else txt(c,'HI '+st.hi,W/2,150,'#94a3b8',8,'center');
    if(st.t>1&&blink(T))txt(c,'PRESS START',W/2,190,'#fff',8,'center');return}
   const t=now(),beat=((t/st.sd.bt)%1+1)%1,pulse=Math.max(0,1-beat*3);
   for(let i=0;i<16;i++){const h=8+Math.abs(Math.sin(i*1.7+Math.floor(t/st.sd.bt)))*50*(.4+pulse*.6);c.fillStyle=i%2?'#3b1d7a':'#2a1460';c.fillRect(i*16,H-h,14,h)}
   c.fillStyle='rgba(5,3,20,.78)';c.fillRect(LX-4,0,LW*4+8,H);
   for(let l=0;l<4;l++){c.fillStyle=st.flash[l]>0?'rgba(255,255,255,.08)':'rgba(255,255,255,.02)';c.fillRect(LX+l*LW+1,0,LW-2,H);c.fillStyle='#2b2450';c.fillRect(LX+l*LW,0,1,H)}
   for(let l=0;l<4;l++){const x=LX+l*LW+3;c.strokeStyle=COL[l];c.lineWidth=2;c.strokeRect(x+.5,RY-4.5,LW-7,10);if(st.flash[l]>0){c.fillStyle=COL[l];c.globalAlpha=.6;c.fillRect(x,RY-5,LW-6,11);c.globalAlpha=1}
    txt(c,'DFJK'[l],x+(LW-6)/2,RY+12,COL[l],8,'center')}
   st.sd.notes.forEach(n=>{if(n.done)return;const y=RY-(n.t-t)*SPD;if(y<-10||y>H+10)return;const x=LX+n.lane*LW+3;c.fillStyle='#000';c.fillRect(x+1,y-3,LW-6,8);c.fillStyle=COL[n.lane];c.fillRect(x,y-4,LW-6,8);c.fillStyle='#fff';c.fillRect(x+2,y-3,LW-10,2);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(x,y+2,LW-6,2)});
   st.pops.forEach(p=>txt(c,p.t,LX+p.l*LW+LW/2,RY-30-(.5-p.life)*30,p.c,8,'center'));
   if(st.combo>2)txt(c,st.combo+' COMBO',LX+LW*2,70,'#fff',8,'center');
   if(t<0)txt(c,String(Math.ceil(-t)),LX+LW*2,100,'#fde047',24,'center');
   txt(c,String(st.score).padStart(7,'0'),W-4,6,'#fff',8,'right');txt(c,st.song.name,4,6,'#a5b4fc',8);
   c.fillStyle='#222';c.fillRect(8,40,8,120);c.fillStyle=st.hp>30?'#4ade80':'#f87171';c.fillRect(8,40+120*(1-st.hp/100),8,120*st.hp/100);txt(c,'HP',4,164,'#fff',8);
   const pr=Math.max(0,Math.min(1,t/st.sd.len));c.fillStyle='#333';c.fillRect(LX,H-4,LW*4,3);c.fillStyle='#4cc9f0';c.fillRect(LX,H-4,LW*4*pr,3)},
  attract(c,T){bandSky(c,['#0b0623','#22104f','#3b1878'],0,H);for(let l=0;l<4;l++){c.fillStyle=COL[l];for(let k=0;k<4;k++){const y=((T*120+k*60+l*37)%260)-20;c.fillRect(56+l*36,y,30,8)}}
   txt(c,'BEAT',W/2,70,'#fff',24,'center');txt(c,'LANES',W/2,104,'#ff4d6d',24,'center');if(blink(T))txt(c,'INSERT COIN',W/2,170,'#fde047',10,'center')},
  touch:[['D','KeyD'],['F','KeyF'],['J','KeyJ'],['K','KeyK']],
  stop(){stopAll()}}})();

/* =====================================================================
   เกม 2: BYTE MUNCHER — เขาวงกต เก็บข้อมูล หลบไวรัส
   ===================================================================== */
const Maze=(()=>{
 const MAP=['###################','#........#........#','#o##.###.#.###.##o#','#.................#','#.##.#.#####.#.##.#','#....#...#...#....#','####.###.#.###.####','   #.#.......#.#   ','####.#.##-##.#.####','    ...#   #...    ','####.#.#####.#.####','   #.#.......#.#   ','####.#.#####.#.####','#........#........#','#.##.###.#.###.##.#','#o.#.....P.....#.o#','##.#.#.#####.#.#.##','#....#...#...#....#','#.######.#.######.#','#.................#','###################'];
 const T=10,C=19,R=21,OX=(W-C*T)/2,OY=14,DIRS=[[1,0],[-1,0],[0,-1],[0,1]];
 const VC=['#ff3b3b','#c77dff','#4cc9f0','#ff9f1c'];
 const bot=spr(['..KKKKK..','.KGGGGGK.','KGLGGGGGK','KGGGGGGGK','KGGGGGGGK','KGGGGGGGK','KGGGGGGGK','.KGGGGGK.','..KKKKK..'],{K:'#0b3d1f',G:'#38b764',L:'#a7f070'});
 const vir=VC.map(col=>spr(['K...K...K','.KCCCCCK.','.CCCCCCC.','KCCCCCCCK','.CCCCCCC.','KCCCCCCCK','.CCCCCCC.','.KCCCCCK.','K.K.K.K.K'],{K:'#222',C:col}));
 const scared=[spr(['K...K...K','.KBBBBBK.','.BBBBBBB.','KBWBBBWBK','.BBBBBBB.','KBWBWBWBK','.BBBBBBB.','.KBBBBBK.','K.K.K.K.K'],{K:'#111',B:'#2340d0',W:'#fff'}),spr(['K...K...K','.KWWWWWK.','.WWWWWWW.','KWRWWWRWK','.WWWWWWW.','KWRWRWRWK','.WWWWWWW.','.KWWWWWK.','K.K.K.K.K'],{K:'#111',W:'#eee',R:'#e11d48'})];
 let st;
 const tile=(x,y)=>{if(y<0||y>=R)return'#';x=(x+C)%C;return st.m[y][x]};
 const open=(x,y,g)=>{const t=tile(x,y);return t!='#'&&(t!='-'||g)};
 function reset(full){if(full){st.m=MAP.map(r=>[...r]);st.dots=0;st.m.forEach(r=>r.forEach(ch=>{if(ch=='.'||ch=='o')st.dots++}))}
  st.m[15][9]=' ';st.p={x:9*T+5,y:15*T+5,dx:0,dy:0,nx:-1,ny:0,acc:0,sp:1};
  st.g=[[9,7,'run',0],[8,9,'house',2],[9,9,'house',5],[10,9,'house',8]].map(([x,y,s,w],i)=>({i,x:x*T+5,y:y*T+5,dx:i?0:-1,dy:0,acc:0,s,wait:w,bob:0}));
  st.fright=0;st.mode=0;st.modeT=0;st.ready=2;st.dying=0;st.chain=200}
 function step1(e,choose){const cx=((e.x-5)%T+T)%T==0,cy=((e.y-5)%T+T)%T==0;if(cx&&cy)choose(e,Math.floor(e.x/T),Math.floor(e.y/T));
  e.x+=e.dx;e.y+=e.dy;if(e.x<0)e.x+=C*T;if(e.x>=C*T)e.x-=C*T}
 function move(e,sp,choose){e.acc+=sp;while(e.acc>=1){e.acc--;step1(e,choose)}}
 function pChoose(e,tx,ty){if(open(tx+e.nx,ty+e.ny)){e.dx=e.nx;e.dy=e.ny}if(!open(tx+e.dx,ty+e.dy)){e.dx=0;e.dy=0}}
 function target(g){const p=st.p,px=Math.floor(p.x/T),py=Math.floor(p.y/T);
  if(g.s=='eyes')return[9,9];if(g.s=='exit')return[9,7];
  if(st.mode==0)return[[C-2,0],[1,0],[C-2,R],[1,R]][g.i];
  if(g.i==0)return[px,py];if(g.i==1)return[px+p.dx*4,py+p.dy*4];if(g.i==2)return[2*px-Math.floor(st.g[0].x/T),2*py-Math.floor(st.g[0].y/T)];
  return Math.hypot(px-g.x/T,py-g.y/T)>8?[px,py]:[1,R]}
 function gChoose(g,tx,ty){const door=g.s=='exit'||g.s=='eyes';
  if(g.s=='eyes'&&tx==9&&ty==9){g.s='exit';}
  if(g.s=='exit'&&tx==9&&ty==7){g.s='run'}
  let opts=DIRS.filter(([dx,dy])=>open(tx+dx,ty+dy,door)&&!(dx==-g.dx&&dy==-g.dy&&(g.dx||g.dy)));
  if(!opts.length)opts=DIRS.filter(([dx,dy])=>open(tx+dx,ty+dy,door));if(!opts.length)return;
  let d;if(st.fright>0&&g.s=='run'&&!g.fresh)d=opts[(Math.random()*opts.length)|0];
  else{const [ax,ay]=target(g);d=opts.reduce((b,o)=>{const v=Math.hypot(tx+o[0]-ax,ty+o[1]-ay);return v<b[0]?[v,o]:b},[1e9,opts[0]])[1]}
  g.dx=d[0];g.dy=d[1]}
 function die(){st.dying=1.4;sfx(500,1.2,'square',.12,.15)}
 return{id:'maze',name:'BYTE MUNCHER',th:'เขาวงกตเก็บข้อมูล',keys:'← → ↑ ↓',
  init(){st={ph:'title',t:0}},
  update(dt){if(st.ph=='title'||st.ph=='over'){st.t+=dt;if(st.t>.6&&hit('start')){st={ph:'play',lives:3,score:0,level:1,t:0};reset(true)}return}
   st.t+=dt;if(st.ready>0){st.ready-=dt;return}
   if(st.dying>0){st.dying-=dt;if(st.dying<=0){st.lives--;if(st.lives<0){const hi=store.get('maze',0);if(st.score>hi)store.set('maze',st.score);st={ph:'over',t:0,score:st.score,hi:Math.max(hi,st.score)};return}reset(false)}return}
   if(st.clear>0){st.clear-=dt;if(st.clear<=0){st.level++;reset(true)}return}
   const p=st.p;[['left',-1,0],['right',1,0],['up',0,-1],['down',0,1]].forEach(([k,dx,dy])=>{if(held(k)){p.nx=dx;p.ny=dy;if(dx==-p.dx&&dy==-p.dy&&(dx||dy)){p.dx=dx;p.dy=dy}}});
   if(!p.dx&&!p.dy){const tx=Math.floor(p.x/T),ty=Math.floor(p.y/T);if(open(tx+p.nx,ty+p.ny)){p.dx=p.nx;p.dy=p.ny}}
   move(p,.95+st.level*.04,pChoose);
   const tx=Math.floor(p.x/T),ty=Math.floor(p.y/T),ch=st.m[ty]&&st.m[ty][tx];
   if(ch=='.'||ch=='o'){st.m[ty][tx]=' ';st.dots--;if(ch=='.'){st.score+=10;sfx(st.dots%2?880:1040,.04,'square',.05)}else{st.score+=50;st.fright=Math.max(2,7-st.level*.6);st.chain=200;st.g.forEach(g=>{if(g.s=='run'){g.dx=-g.dx;g.dy=-g.dy;g.fresh=0}});sfx(300,.4,'square',.1,3)}
    if(st.dots<=0){st.clear=2;sfx(660,.6,'square',.12,2)}}
   if(st.fright>0)st.fright-=dt;
   st.modeT+=dt;const per=st.mode==0?6:18;if(st.modeT>per&&st.fright<=0){st.modeT=0;st.mode=1-st.mode;st.g.forEach(g=>{if(g.s=='run'){g.dx=-g.dx;g.dy=-g.dy}})}
   for(const g of st.g){if(g.s=='house'){g.bob+=dt;if((g.wait-=dt)<=0){g.s='exit';g.x=9*T+5;g.y=9*T+5;g.dx=0;g.dy=-1}continue}
    const sp=g.s=='eyes'?2:st.fright>0&&g.s=='run'&&!g.fresh?.5:(tile(Math.floor(g.x/T),Math.floor(g.y/T))==' '&&Math.floor(g.y/T)==9&&(g.x<5*T||g.x>14*T))?.45:.85+st.level*.05;
    move(g,sp,gChoose);
    if(g.s=='run'&&Math.abs(g.x-p.x)<6&&Math.abs(g.y-p.y)<6){if(st.fright>0&&!g.fresh){g.s='eyes';g.fresh=1;st.score+=st.chain;st.pops={t:String(st.chain),x:g.x,y:g.y,life:1};st.chain*=2;sfx(1200,.25,'square',.1,.3)}else{die();return}}}
   if(st.fright<=0)st.g.forEach(g=>g.fresh=0);if(st.pops)st.pops.life-=dt},
  draw(c,Tm){c.fillStyle='#05060f';c.fillRect(0,0,W,H);
   if(st.ph=='title'||st.ph=='over'){bandSky(c,['#05060f','#0b1030','#111a4a'],0,H);
    txt(c,st.ph=='over'?'GAME OVER':'BYTE',W/2,40,st.ph=='over'?'#f87171':'#38b764',16,'center');if(st.ph=='title')txt(c,'MUNCHER',W/2,62,'#a7f070',16,'center');
    txt(c,'เก็บข้อมูลให้หมด หลบไวรัส!',W/2,92,'#cbd5e1',8,'center');
    c.save();c.scale(2,2);c.drawImage(bot,40,62);vir.forEach((v,i)=>c.drawImage(v,58+i*12,62));c.restore();
    if(st.ph=='over')txt(c,'SCORE '+st.score+'  HI '+st.hi,W/2,150,'#fde047',8,'center');else txt(c,'HI '+store.get('maze',0),W/2,150,'#fde047',8,'center');
    if(blink(Tm))txt(c,'PRESS START',W/2,186,'#fff',8,'center');return}
   for(let y=0;y<R;y++)for(let x=0;x<C;x++){const ch=st.m[y][x],px=OX+x*T,py=OY+y*T;
    if(ch=='#'){const iso=(MAP[y][x]=='#');c.fillStyle='#141a5c';c.fillRect(px,py,T,T);c.fillStyle='#4f63ff';const w=(a,b)=>tile(a,b)=='#'||(b<0||b>=R);
     if(!w(x,y-1))c.fillRect(px,py,T,2);if(!w(x,y+1))c.fillRect(px,py+T-2,T,2);if(!w(x-1,y)&&x>0)c.fillRect(px,py,2,T);if(!w(x+1,y)&&x<C-1)c.fillRect(px+T-2,py,2,T)}
    else if(ch=='-'){c.fillStyle='#f9a8d4';c.fillRect(px,py+4,T,2)}
    else if(ch=='.'){c.fillStyle='#fde68a';c.fillRect(px+4,py+4,2,2)}
    else if(ch=='o'&&blink(Tm*1.5)){c.fillStyle='#22d3ee';c.fillRect(px+2,py+2,6,6);c.fillStyle='#fff';c.fillRect(px+3,py+3,2,2)}}
   const p=st.p,sc=st.dying>0?Math.max(0,st.dying/1.4):1;
   if(sc>0){const s9=9*sc;c.drawImage(bot,OX+p.x-s9/2,OY+p.y-s9/2,s9,s9);if(sc==1){c.fillStyle='#fff';const ex=OX+p.x-2+(p.dx||p.nx),ey=OY+p.y-2+(p.dy||p.ny);c.fillRect(ex,ey,1,2);c.fillRect(ex+3,ey,1,2);c.fillStyle='#a7f070';c.fillRect(OX+p.x,OY+p.y-7+(Math.floor(Tm*6)%2),1,3)}}
   if(st.dying<=0)st.g.forEach(g=>{const x=OX+g.x-4.5,y=OY+g.y-4.5+(g.s=='house'?Math.sin(g.bob*6)*1.5:0);
    if(g.s=='eyes'){c.fillStyle='#fff';c.fillRect(x+2,y+3,2,2);c.fillRect(x+5,y+3,2,2);c.fillStyle='#2340d0';c.fillRect(x+2+g.dx,y+3+g.dy,1,1);c.fillRect(x+5+g.dx,y+3+g.dy,1,1)}
    else if(st.fright>0&&!g.fresh)c.drawImage(scared[st.fright<2&&blink(Tm*2)?1:0],x,y);
    else{c.drawImage(vir[g.i],x,y);c.fillStyle='#fff';c.fillRect(x+2,y+3,2,2);c.fillRect(x+5,y+3,2,2);c.fillStyle='#111';c.fillRect(x+2+Math.max(0,g.dx),y+3+Math.max(0,g.dy),1,1);c.fillRect(x+5+Math.max(0,g.dx),y+3+Math.max(0,g.dy),1,1)}});
   if(st.pops&&st.pops.life>0)txt(c,st.pops.t,OX+st.pops.x,OY+st.pops.y-10,'#22d3ee',8,'center');
   txt(c,'SCORE '+st.score,4,3,'#fff',8);txt(c,'LV'+st.level,W/2,3,'#a5b4fc',8,'center');for(let i=0;i<st.lives;i++)c.drawImage(bot,W-12-i*11,2);
   if(st.ready>0)txt(c,'READY!',W/2,OY+11*T+1,'#fde047',8,'center');if(st.clear>0)txt(c,'CLEAR!',W/2,OY+11*T+1,'#4ade80',8,'center')},
  attract(c,T){c.fillStyle='#05060f';c.fillRect(0,0,W,H);c.fillStyle='#4f63ff';for(let i=0;i<6;i++){c.fillRect(20,30+i*30,W-40,3)}
   const x=(T*60)%(W+80)-40;c.save();c.scale(3,3);c.drawImage(bot,x/3,48);vir.forEach((v,i)=>c.drawImage(v,x/3-16-i*12,48));c.restore();
   txt(c,'BYTE',W/2,40,'#38b764',24,'center');txt(c,'MUNCHER',W/2,74,'#a7f070',16,'center');if(blink(T))txt(c,'INSERT COIN',W/2,190,'#fde047',10,'center')},
  touch:'dpad'}})();

/* =====================================================================
   เกม 3: PIXEL TECH — กระโดดผ่านด่าน เก็บชิป เหยียบแมลงบั๊ก
   ===================================================================== */
const Plat=(()=>{
 const TS=16,LW=176,LH=14;
 const rob=[0,1,2].map(f=>spr(['....K.......','....Y.......','...KKKKK....','..KCCCCCK...','.KCWWWWWCK..','.KCWBBBWCK..','.KCWWWWWCK..','..KCCCCCK...','.KKKKKKKKK..','KCCCCYCCCCK.','KWCCCCCCCWK.','KWCCCCCCCWK.','.KKCCCCCKK..'].concat(f==0?['..KCK.KCK...','..KCK.KCK...','.KKKK.KKKK..']:f==1?['..KCK..KCK..','.KCK....KCK.','KKKK....KKKK']:['.KCK...KCK..','.KCK...KCK..','KKK.....KKK.']),{K:'#1a1c2c',C:'#41a6f6',W:'#f4f4f4',B:'#29366f',Y:'#ffcd75'}));
 const bugS=[0,1].map(f=>spr(['....KKKKKK....','..KKPPPPPPKK..','.KPPLPPPPLPPK.','.KPWKPPPPWKPK.','KPPPPPPPPPPPPK','KPPPPMMMMPPPPK','.KKPPPPPPPPKK.','..KKKKKKKKKK..'].concat(f?['..K..K..K..K..','.K..K....K..K.']:['.K..K....K..K.','K..K......K..K']),{K:'#1a1c2c',P:'#8b3fbf',L:'#e0a3ff',W:'#fff',M:'#2a0a2a'}));
 const chip=spr(['.K.K.K.','KKKKKKK','.KGGGK.','KKGYGKK','.KGGGK.','KKKKKKK','.K.K.K.'],{K:'#c0c0c0',G:'#1f6f3f',Y:'#ffd166'});
 const heart=spr(['.RR.RR.','RRRRRRR','RRRRRRR','.RRRRR.','..RRR..','...R...'],{R:'#ef4444'});
 let st;
 function level(){const m=[...Array(LH)].map(()=>Array(LW).fill('.'));const set=(x,y,ch)=>{if(x>=0&&x<LW&&y>=0&&y<LH)m[y][x]=ch};
  for(let x=0;x<LW;x++){set(x,12,'#');set(x,13,'#')}
  [[28,30],[57,60],[95,97],[121,123],[146,148]].forEach(([a,b])=>{for(let x=a;x<=b;x++){set(x,12,'.');set(x,13,'.')}});
  [[16,8,'bBBb'],[38,8,'bBbBb'],[44,4,'BB'],[68,8,'bbBbb'],[84,7,'=====' ],[100,8,'bBb'],[106,5,'bbbB'],[134,8,'BbB'],[140,5,'===']].forEach(([x,y,s])=>[...s].forEach((ch,i)=>set(x+i,y,ch)));
  [[24,11,2],[50,11,2],[63,11,3],[78,11,2],[112,11,3],[129,11,2],[154,11,3]].forEach(([x,y,h])=>{for(let k=0;k<h;k++){set(x,y-k,'T');set(x+1,y-k,'T')}});
  for(let k=0;k<6;k++)for(let j=0;j<=k;j++)set(158+k,11-j,'S');
  [[10,10],[11,10],[12,10],[33,9],[34,8],[35,9],[46,2],[47,2],[58,9],[59,8],[60,9],[86,5],[87,5],[88,5],[96,9],[115,9],[116,9],[117,9],[141,3],[142,3]].forEach(([x,y])=>set(x,y,'c'));
  const en=[20,35,46,55,72,82,90,104,118,127,138,152];
  return{m,en:en.map((x,i)=>({x:x*TS,y:11*TS-10+2,vx:i%2?.5:-.5,w:14,h:10,dead:0,alive:1}))}}
 const solid=ch=>ch=='#'||ch=='b'||ch=='B'||ch=='U'||ch=='T'||ch=='='||ch=='S';
 const at=(x,y)=>{const tx=Math.floor(x/TS),ty=Math.floor(y/TS);if(tx<0||tx>=LW)return'#';if(ty<0)return'.';if(ty>=LH)return'.';return st.m[ty][tx]};
 function collide(o,dx,dy){o.x+=dx;let hitY=0;
  if(dx){const xs=dx>0?o.x+o.w:o.x;for(let yy=o.y+1;yy<o.y+o.h;yy+=6){if(solid(at(xs,yy))){o.x=dx>0?Math.floor(xs/TS)*TS-o.w-.01:Math.floor(xs/TS)*TS+TS;o.vx=0;break}}if(solid(at(xs,o.y+o.h-1))){o.x=dx>0?Math.floor(xs/TS)*TS-o.w-.01:Math.floor(xs/TS)*TS+TS;o.vx=0}}
  o.y+=dy;if(dy){const ys=dy>0?o.y+o.h:o.y;for(const xx of [o.x+1,o.x+o.w/2,o.x+o.w-1]){const ch=at(xx,ys);if(solid(ch)){if(dy>0){o.y=Math.floor(ys/TS)*TS-o.h;o.ground=1}else{o.y=Math.floor(ys/TS)*TS+TS;hitY=[Math.floor(xx/TS),Math.floor(ys/TS)]}o.vy=0;break}}}
  return hitY}
 function start(){const L=level();st={ph:'play',m:L.m,en:L.en,p:{x:40,y:150,w:10,h:15,vx:0,vy:0,face:1,ground:0,inv:0,anim:0},cam:0,score:0,chips:0,hp:3,lives:3,time:200,parts:[],pops:[],cp:40,t:0,win:0}}
 function hurt(){const p=st.p;if(p.inv>0)return;st.hp--;p.inv=1.5;p.vy=-4;sfx(160,.3,'square',.12,.4);if(st.hp<=0)lose()}
 function lose(){st.lives--;sfx(400,.8,'triangle',.14,.2);if(st.lives<0){const hi=store.get('plat',0);if(st.score>hi)store.set('plat',st.score);st={ph:'over',t:0,score:st.score,hi:Math.max(hi,st.score)};return}
  const p=st.p;p.x=st.cp;p.y=120;p.vx=p.vy=0;st.hp=3;p.inv=2;st.time=Math.max(st.time,100)}
 return{id:'plat',name:'PIXEL TECH',th:'กระโดดผ่านด่าน',keys:'← → + Space',
  init(){st={ph:'title',t:0}},
  update(dt){if(st.ph!='play'){st.t+=dt;if(st.t>.6&&hit('start')){if(st.ph=='win'){st={ph:'title',t:0};return}start()}return}
   const p=st.p;st.t+=dt;if(st.win){st.win-=dt;if(st.time>0){st.time=Math.max(0,st.time-2);st.score+=20;if(Math.floor(st.t*20)%2)sfx(1300,.02,'square',.03)}if(st.win<=0){const hi=store.get('plat',0);if(st.score>hi)store.set('plat',st.score);st={ph:'win',t:0,score:st.score,hi:Math.max(hi,st.score)}}return}
   st.time-=dt;if(st.time<=0){st.time=0;lose();return}
   const dir=(held('right')?1:0)-(held('left')?1:0);if(dir){p.vx+=dir*.22;p.face=dir}else p.vx*=p.ground?.8:.95;p.vx=Math.max(-2.3,Math.min(2.3,p.vx));
   if(hit('a')&&p.ground){p.vy=-6.4;p.ground=0;sfx(520,.15,'square',.08,1.8)}if(!held('a')&&p.vy<-2.2)p.vy*=.6;
   p.vy=Math.min(6,p.vy+.32);const wasG=p.ground;p.ground=0;collide(p,p.vx,0);const hy=collide(p,0,p.vy);
   if(hy){const [tx,ty]=hy;const ch=st.m[ty][tx];if(ch=='B'){st.m[ty][tx]='U';st.score+=100;st.chips++;st.parts.push({x:tx*TS+4,y:ty*TS-8,vy:-3,life:.6});sfx(988,.08,'square',.08);setTimeout(()=>sfx(1318,.2,'square',.08),70)}else sfx(120,.06,'square',.06)}
   if(p.x<st.cam)p.x=st.cam,p.vx=0;p.anim+=Math.abs(p.vx)*.08;if(p.inv>0)p.inv-=dt;
   for(let yy=p.y;yy<p.y+p.h;yy+=7)for(const xx of [p.x,p.x+p.w]){const tx=Math.floor(xx/TS),ty=Math.floor(yy/TS);if(st.m[ty]&&st.m[ty][tx]=='c'){st.m[ty][tx]='.';st.score+=50;st.chips++;sfx(1318,.08,'square',.06)}}
   if(p.ground&&p.x>st.cp+64&&at(p.x,p.y+p.h+2)=='#')st.cp=p.x;
   if(p.y>LH*TS+20){st.hp=0;lose();return}
   for(const e of st.en){if(!e.alive)continue;if(e.dead){e.dead-=dt;if(e.dead<=0)e.alive=0;continue}if(Math.abs(e.x-p.x)>300)continue;
    e.vy=(e.vy||0)+.3;const vx=e.vx;e.ground=0;collide(e,e.vx,0);if(!e.vx)e.vx=-vx;collide(e,0,e.vy);
    if(e.ground&&!solid(at(e.vx>0?e.x+e.w+1:e.x-1,e.y+e.h+2)))e.vx=-e.vx;if(e.y>LH*TS)e.alive=0;
    if(p.x<e.x+e.w&&p.x+p.w>e.x&&p.y<e.y+e.h&&p.y+p.h>e.y){if(p.vy>0&&p.y+p.h-e.y<9){e.dead=.5;p.vy=-4.5;st.score+=200;st.pops.push({t:'200',x:e.x,y:e.y,life:.8});sfx(700,.12,'square',.1,.4)}else hurt()}}
   st.parts.forEach(q=>{q.y+=q.vy;q.vy+=.25;q.life-=dt});st.parts=st.parts.filter(q=>q.life>0);st.pops.forEach(q=>{q.life-=dt;q.y-=.5});st.pops=st.pops.filter(q=>q.life>0);
   st.cam=Math.max(st.cam,Math.min(p.x-100,LW*TS-W));
   if(p.x>=(LW-8)*TS){st.win=3;st.score+=1000;sfx(523,.15);setTimeout(()=>sfx(659,.15),150);setTimeout(()=>sfx(784,.15),300);setTimeout(()=>sfx(1046,.4),450)}},
  draw(c,T){bandSky(c,['#3a7bd5','#4f8fe0','#69a5ea','#86bdf2','#a8d4f7','#c7e6fb'],0,H);
   const cam=st.ph=='play'?st.cam:(T*20)%600;
   for(let i=0;i<6;i++){const x=((i*90-cam*.15)%540+540)%540-60;c.fillStyle='#fff';c.fillRect(x,20+(i%3)*14,36,8);c.fillRect(x+6,14+(i%3)*14,22,6)}
   c.fillStyle='#5b6ea8';for(let i=0;i<30;i++){const x=((i*28-cam*.3)%840+840)%840-40,h=40+((i*37)%50);c.fillRect(x,176-h,24,h);c.fillStyle='#c7e6fb';for(let w=0;w<h-8;w+=8)c.fillRect(x+4,176-h+4+w,3,3),c.fillRect(x+14,176-h+4+w,3,3);c.fillStyle='#5b6ea8'}
   c.fillStyle='#3e9b57';for(let x=-20;x<W+20;x+=2){const X=x+cam*.55;c.fillRect(x,170+Math.sin(X*.03)*10+Math.sin(X*.011)*12,2,60)}
   c.fillStyle='#2d7a44';for(let x=0;x<W;x+=8)c.fillRect(x+(Math.floor(cam*.55)%8)*-1,190,4,1);
   if(st.ph!='play'){c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,0,W,H);
    txt(c,st.ph=='over'?'GAME OVER':st.ph=='win'?'YOU WIN!':'PIXEL',W/2,40,st.ph=='over'?'#f87171':'#fde047',16,'center');if(st.ph=='title')txt(c,'TECH',W/2,62,'#41a6f6',16,'center');
    txt(c,st.ph=='title'?'เหยียบบั๊ก เก็บชิป ไปให้ถึงเส้นชัย!':'SCORE '+st.score,W/2,96,'#fff',8,'center');txt(c,'HI '+(st.hi!=null?st.hi:store.get('plat',0)),W/2,112,'#fde047',8,'center');
    c.save();c.scale(3,3);drawSpr(c,rob[Math.floor(T*6)%2],36,44);drawSpr(c,bugS[Math.floor(T*4)%2],48,48);c.restore();
    if(blink(T))txt(c,'PRESS START',W/2,196,'#fff',8,'center');return}
   const x0=Math.floor(st.cam/TS),ox=-Math.round(st.cam%TS);
   for(let y=0;y<LH;y++)for(let i=0;i<=W/TS+1;i++){const tx=x0+i;if(tx>=LW)continue;const ch=st.m[y][tx],X=ox+i*TS,Y=y*TS;
    if(ch=='#'){const top=y==0||st.m[y-1][tx]!='#';c.fillStyle='#8a5a33';c.fillRect(X,Y,TS,TS);c.fillStyle='#6e4426';for(let k=0;k<6;k++)c.fillRect(X+((k*5+y*3+tx*7)%14),Y+((k*7+tx)%14),2,2);if(top){c.fillStyle='#38b764';c.fillRect(X,Y,TS,5);c.fillStyle='#a7f070';c.fillRect(X,Y,TS,2);c.fillStyle='#257946';c.fillRect(X,Y+5,TS,1)}}
    else if(ch=='b'){c.fillStyle='#b4532a';c.fillRect(X,Y,TS,TS);c.fillStyle='#6b2d18';c.fillRect(X,Y+7,TS,1);c.fillRect(X,Y+15,TS,1);c.fillRect(X+7,Y,1,7);c.fillRect(X+3,Y+8,1,7);c.fillRect(X+11,Y+8,1,7);c.fillStyle='#e07a4a';c.fillRect(X,Y,TS,1)}
    else if(ch=='B'||ch=='U'){const u=ch=='U';c.fillStyle=u?'#7a5a3a':'#ffb627';c.fillRect(X,Y,TS,TS);c.fillStyle=u?'#5a3f28':'#c77700';c.fillRect(X,Y+TS-2,TS,2);c.fillRect(X+TS-2,Y,2,TS);c.fillStyle=u?'#8d6c4b':'#ffe08a';c.fillRect(X,Y,TS,2);c.fillRect(X,Y,2,TS);
     if(!u){const b=Math.floor(T*4)%2;c.drawImage(chip,X+4,Y+4-b)}}
    else if(ch=='T'){const top=st.m[y-1]&&st.m[y-1][tx]!='T',L=st.m[y][tx-1]!='T';c.fillStyle='#2b2f3a';c.fillRect(X,Y,TS,TS);c.fillStyle='#3b4252';c.fillRect(X+(L?2:0),Y,TS-2,TS);
     for(let k=0;k<3;k++){c.fillStyle=(Math.floor(T*3+k+tx+y)%3)?'#22c55e':'#0f3d1f';c.fillRect(X+(L?5:3)+k*3,Y+4,2,2)}c.fillStyle='#1a1d26';c.fillRect(X,Y+10,TS,1);if(top){c.fillStyle='#64748b';c.fillRect(X,Y,TS,3)}}
    else if(ch=='='){c.fillStyle='#94a3b8';c.fillRect(X,Y,TS,6);c.fillStyle='#475569';c.fillRect(X,Y+5,TS,1);for(let k=0;k<TS;k+=4)c.fillRect(X+k,Y+1,1,4)}
    else if(ch=='S'){c.fillStyle='#64748b';c.fillRect(X,Y,TS,TS);c.fillStyle='#94a3b8';c.fillRect(X,Y,TS,2);c.fillRect(X,Y,2,TS);c.fillStyle='#334155';c.fillRect(X,Y+TS-2,TS,2)}
    else if(ch=='c'){const b=Math.sin(T*5+tx)*1.5;c.drawImage(chip,X+4,Y+4+b)}}
   const gx=(LW-8)*TS-st.cam;c.fillStyle='#e2e8f0';c.fillRect(gx+7,40,3,152);c.fillStyle='#fde047';c.fillRect(gx+6,36,5,5);const wav=Math.floor(T*6)%2;c.fillStyle='#ef4444';c.fillRect(gx+10,44+wav,26,16);c.fillStyle='#fff';c.fillRect(gx+14,48+wav,4,4);c.fillRect(gx+22,48+wav,4,4);c.fillRect(gx+18,52+wav,4,4);c.fillRect(gx+26,52+wav,4,4);
   c.fillStyle='#1e293b';c.fillRect(gx+28,140,30,52);c.fillStyle='#38bdf8';for(let k=0;k<4;k++)c.fillRect(gx+33,146+k*10,20,3);c.fillStyle=Math.floor(T*4)%2?'#f472b6':'#a78bfa';c.fillRect(gx+31,186,24,2);
   st.en.forEach(e=>{if(!e.alive)return;const X=e.x-st.cam,Y=e.y;if(X<-20||X>W+20)return;if(e.dead){c.drawImage(bugS[0],0,4,14,6,X,Y+4,14,6);return}drawSpr(c,bugS[Math.floor(T*6)%2],X,Y-2,e.vx>0)});
   st.parts.forEach(q=>c.drawImage(chip,q.x-st.cam,q.y));
   const p=st.p;if(!(p.inv>0&&Math.floor(T*15)%2)){const f=!p.ground?2:Math.abs(p.vx)>.3?(Math.floor(p.anim)%2):0;drawSpr(c,rob[f],p.x-1-st.cam,p.y-1,p.face<0)}
   st.pops.forEach(q=>txt(c,q.t,q.x-st.cam,q.y,'#fff',8));
   c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,0,W,16);txt(c,String(st.score).padStart(6,'0'),4,4,'#fff',8);c.drawImage(chip,70,4);txt(c,'×'+st.chips,80,4,'#fde047',8);
   for(let i=0;i<3;i++){c.globalAlpha=i<st.hp?1:.25;c.drawImage(heart,124+i*9,5)}c.globalAlpha=1;txt(c,'♥'+Math.max(0,st.lives),156,4,'#fca5a5',8);txt(c,'T'+Math.ceil(st.time),W-4,4,st.time<40?'#f87171':'#fff',8,'right');
   if(st.win)txt(c,'COURSE CLEAR!',W/2,90,'#fde047',12,'center')},
  attract(c,T){const s0=st;st={ph:'attract'};bandSky(c,['#3a7bd5','#69a5ea','#a8d4f7'],0,H);c.fillStyle='#38b764';c.fillRect(0,176,W,48);c.fillStyle='#8a5a33';c.fillRect(0,184,W,40);
   c.save();c.scale(3,3);drawSpr(c,rob[Math.floor(T*6)%2],((T*30)%110)-10,46);drawSpr(c,bugS[Math.floor(T*4)%2],60,49,true);c.restore();
   txt(c,'PIXEL',W/2,34,'#fde047',24,'center');txt(c,'TECH',W/2,66,'#fff',24,'center');if(blink(T))txt(c,'INSERT COIN',W/2,110,'#ef4444',10,'center');st=s0},
  touch:'dpad'}})();

const GAMES=[Beat,Maze,Plat];

/* ---------- หน้าต่างตู้เกม ---------- */
function ensure(){if(el)return;el=document.createElement('div');el.id='arc';el.innerHTML=`<div class="arcbox"><div class="arctop"><b>🕹 ARCADE 16-BIT</b><span class="arctabs"></span><button class="arcx" title="Esc">✕</button></div>
 <div class="arcscr"><canvas width="${W}" height="${H}"></canvas><div class="scan"></div></div><div class="arcpad"></div><div class="arcinfo"></div></div>`;document.body.appendChild(el);
 cv=el.querySelector('canvas');ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=false;el.querySelector('.arcx').onclick=close;
 el.addEventListener('pointerdown',e=>{if(e.target==el)close()});
 try{document.fonts&&document.fonts.load('8px "Press Start 2P"')}catch(e){}}
function tabs(){el.querySelector('.arctabs').innerHTML=seat=='guest'?'':GAMES.map(g=>`<button class="${g===cur?'on':''}" data-g="${g.id}">${g.name}</button>`).join('');
 el.querySelectorAll('.arctabs button').forEach(b=>b.onclick=()=>{select(b.dataset.g);b.blur()});
 const th=typeof L=='function'?L:(a=>a[0]);
 el.querySelector('.arcinfo').innerHTML=`<b>${cur.name}</b> · ${th([cur.th,cur.name])} · ${th(['ปุ่ม','Keys'])}: <kbd>${cur.keys}</kbd> · <kbd>Enter</kbd> ${th(['เริ่ม','start'])} · <kbd>Esc</kbd> ${th(['ออก','exit'])}${seat?' · 👥 '+(cur.two?th(seat=='own'?['คุณคือ P1 เพื่อนคือ P2','You are P1, your friend is P2']:['คุณคือ P2 ใช้ปุ่ม WASD หรือลูกศรก็ได้','You are P2: WASD or the arrow keys']):th(['ช่วยกันกดกับเพื่อน','You and your friend share the buttons'])):''}`;
 const pad=el.querySelector('.arcpad');
 if(cur.pad)pad.innerHTML=cur.pad.map(([t,k,c])=>`<button class="${c||''}" data-k="${k}">${t}</button>`).join('');
 else if(cur.touch=='dpad')pad.innerHTML=[['◀','ArrowLeft'],['▲','ArrowUp'],['▼','ArrowDown'],['▶','ArrowRight']].map(([t,k])=>`<button data-k="${k}">${t}</button>`).join('')+`<span></span><button class="ab" data-k="Space">A</button><button data-k="Enter">START</button>`;
 else pad.innerHTML=cur.touch.map(([t,k])=>`<button class="ln" data-k="${k}">${t}</button>`).join('')+`<span></span><button data-k="ArrowLeft">◀</button><button data-k="ArrowRight">▶</button><button data-k="Enter">START</button>`;
 pad.querySelectorAll('button').forEach(b=>{const k=b.dataset.k;b.onpointerdown=e=>{e.preventDefault();key(k,1);audio()};const up=()=>key(k,0);b.onpointerup=up;b.onpointerleave=up;b.onpointercancel=up})}
function select(id){if(cur&&cur.stop)cur.stop();cur=GAMES.find(g=>g.id==id)||GAMES[0];const [rw,rh]=cur.res||[W,H];if(cv.width!=rw||cv.height!=rh){cv.width=rw;cv.height=rh}
 el.querySelector('.arcscr').style.aspectRatio=rw+'/'+rh;el.querySelector('.arcbox').classList.toggle('hd',!!cur.hd);cur.init();theirs.clear();if(seat=='own'&&cur.two)cur.two();tabs()}
/* with a friend in a two-player game both sets of keys on this keyboard belong to player 1 */
function key(k,v){if(seat=='guest'){if(!!keys[k]!=!!v){keys[k]=v;Party.send({k,v})}return}if(seat=='own'&&cur.p1)k=cur.p1[k]||k;if(v&&!keys[k])pressed[k]=1;keys[k]=v}
const CODE=/^(Key[A-Z]|Arrow(Left|Right|Up|Down)|Space|Enter|Shift(Left|Right)|Comma|Period|Slash|Digit\d|Numpad\d)$/;
function net(i,d){if(seat=='own'){if(typeof d.k!='string'||!CODE.test(d.k)||!cur)return;const k=cur.p2&&cur.p2[d.k]||d.k;if(d.v){if(!keys[k])pressed[k]=1;keys[k]=1;theirs.add(k)}else{keys[k]=0;theirs.delete(k)}}
 else if(seat=='guest'&&i==Party.owner){if(typeof d.g=='string'&&d.g!=cur.id&&GAMES.some(g=>g.id==d.g))select(d.g);if(typeof d.p=='string'&&d.p.length<200000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(d.p)){const m=new Image();m.onload=()=>pic=m;m.src=d.p}
  if(Array.isArray(d.b))d.b.slice(0,8).forEach(b=>{if(Array.isArray(b)&&b[0]>20&&b[0]<9000&&b[1]>0&&b[1]<2&&['square','sine','triangle','sawtooth'].includes(b[2]||'square'))sfx(b[0],b[1],b[2]||'square',Math.min(.15,+b[3]||.1),+b[4]||0)})}}
function seats(){if(!isOpen)return;const r=Party.role,v=r=='guest'?r:r&&Party.ids.length?'own':null;if(v==seat)return;const was=seat;seat=v;theirs.forEach(k=>keys[k]=0);theirs.clear();if(v=='own'&&cur.two)cur.two();else if(was=='own'&&cur.two)cur.init();tabs()}
function guest(){pic=null;open('beat');seat='guest';tabs()}
/* fifteen pictures a second; none while the line is still busy with the last one (room.js drops them) */
function share(now){if(now-shotT<66)return;shotT=now;const w=Math.min(480,cv.width),h=Math.round(cv.height*w/cv.width);let c=cv;if(w<cv.width){small=small||document.createElement('canvas');if(small.width!=w||small.height!=h){small.width=w;small.height=h}small.getContext('2d').drawImage(cv,0,0,w,h);c=small}Party.send({g:cur.id,p:c.toDataURL('image/jpeg',cur.hd?.55:.8)},1);if(beeps.length)Party.send({b:beeps.splice(0)})}
function open(id){ensure();audio();isOpen=true;el.className='on';select(id||'beat');for(const k in keys)keys[k]=0;
 if(typeof Music!='undefined'&&Music.playing){Music.pause();open.resume=1}else open.resume=0;
 last=performance.now();acc=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
function close(){if(!isOpen)return;isOpen=false;seat=null;pic=null;Party.out('arc');el.className='';if(cur&&cur.stop)cur.stop();cancelAnimationFrame(raf);if(open.resume&&typeof Music!='undefined')Music.play();for(const k in keys)keys[k]=0}
let TT=0;
function loop(now){if(!isOpen)return;if(seat=='guest'){ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';if(pic){ctx.imageSmoothingEnabled=!!cur.hd;ctx.drawImage(pic,0,0,cv.width,cv.height)}else{ctx.fillStyle='#05060f';ctx.fillRect(0,0,cv.width,cv.height)}raf=requestAnimationFrame(loop);return}let dt=Math.min(.1,(now-last)/1000);last=now;acc+=dt;let n=0;
 while(acc>=1/60&&n<6){cur.update(1/60);for(const k in pressed)delete pressed[k];acc-=1/60;n++;TT+=1/60}
 ctx.imageSmoothingEnabled=!!cur.hd;ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';cur.draw(ctx,TT);if(seat=='own')share(now);raf=requestAnimationFrame(loop)}
addEventListener('keydown',e=>{if(!isOpen)return;if(e.key=='Escape'){close();e.preventDefault();e.stopImmediatePropagation();return}if(e.ctrlKey||e.metaKey)return;
 key(e.code,1);e.preventDefault();e.stopImmediatePropagation()},true);
addEventListener('keyup',e=>{if(!isOpen)return;key(e.code,0)},true);
addEventListener('blur',()=>{if(isOpen)for(const k in keys)if(keys[k]&&!theirs.has(k))key(k,0)});

/* หน้าจอตู้ในฉาก 3D: วาดฉากโชว์ (attract) ลง canvas เล็ก */
function attract(id,c,t){const g=GAMES.find(g=>g.id==id);if(!g)return;c.save();c.imageSmoothingEnabled=false;c.scale(c.canvas.width/W,c.canvas.height/H);try{g.attract(c,t)}catch(e){}c.restore()}
const AX={keys,pressed,held,hit,sfx,note,noise,audio,store,blink,txt,bandSky,W,H,get T(){return TT}};
function add(f){try{const g=f(AX);if(g&&!GAMES.find(x=>x.id==g.id))GAMES.push(g)}catch(e){console.error('arcade add',e)}}
return{add,open,close,attract,guest,net,seats,get seat(){return seat},get keys(){return keys},get isOpen(){return isOpen},get games(){return GAMES.map(g=>({id:g.id,name:g.name,th:g.th}))}}})();
