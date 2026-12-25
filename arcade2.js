/* ตู้เกมเพิ่มเติม (ภาพคมชัด เอฟเฟกต์จัดเต็ม): NEON BLOCKS (ต่อบล็อก) · NEON CLASH (ต่อสู้ 1v1 เล่น 2 คนได้) */
(function(){
if(typeof Arcade=='undefined')return;
const FT='Kanit, "Sarabun", sans-serif';
function tx(c,s,x,y,size,col='#fff',align='center',o={}){c.save();c.font=`${o.w||800} ${size}px ${FT}`;c.textAlign=align;c.textBaseline='middle';
 if(o.glow){c.shadowColor=o.glow;c.shadowBlur=o.blur||18}if(o.stroke){c.lineWidth=o.sw||6;c.strokeStyle=o.stroke;c.lineJoin='round';c.strokeText(s,x,y)}c.fillStyle=col;c.fillText(s,x,y);c.restore()}
const any=(keys,codes)=>codes.some(k=>keys[k]),edge=(pressed,codes)=>codes.some(k=>pressed[k]);
const RR=(a,b)=>a+Math.random()*(b-a);

/* =====================================================================
   NEON BLOCKS — ต่อบล็อก (1 คน / 2 คนแข่งกัน ส่งแถวขยะใส่กัน)
   ===================================================================== */
Arcade.add(AX=>{const {keys,pressed,sfx,noise,audio,store}=AX;const W=640,H=400,CS=17,ROWS=22,VIS=20;
 const SH={I:[[0,1],[1,1],[2,1],[3,1]],O:[[1,0],[2,0],[1,1],[2,1]],T:[[1,0],[0,1],[1,1],[2,1]],S:[[1,0],[2,0],[0,1],[1,1]],Z:[[0,0],[1,0],[1,1],[2,1]],J:[[0,0],[0,1],[1,1],[2,1]],L:[[2,0],[0,1],[1,1],[2,1]]};
 const COL={I:'#22d3ee',O:'#facc15',T:'#c084fc',S:'#4ade80',Z:'#fb7185',J:'#60a5fa',L:'#fb923c',G:'#64748b'};
 const KICK=[[0,0],[-1,0],[1,0],[0,-1],[-2,0],[2,0],[-1,-1],[1,-1]];
 const MAP1={l:['ArrowLeft','KeyA'],r:['ArrowRight','KeyD'],d:['ArrowDown','KeyS'],cw:['ArrowUp','KeyW','KeyX'],ccw:['KeyZ','KeyQ'],hd:['Space'],hold:['KeyC','KeyE','ShiftLeft']};
 const MAPA={l:['KeyA'],r:['KeyD'],d:['KeyS'],cw:['KeyW'],ccw:['KeyQ'],hd:['Space','KeyF'],hold:['KeyE']};
 const MAPB={l:['ArrowLeft'],r:['ArrowRight'],d:['ArrowDown'],cw:['ArrowUp'],ccw:['Period','Numpad1'],hd:['ShiftRight','Slash','Numpad0'],hold:['Comma','Numpad2']};
 /* สไปรต์บล็อกเรืองแสง (วาดครั้งเดียว) */
 const SPR={};Object.entries(COL).forEach(([k,c])=>{const s=document.createElement('canvas');s.width=s.height=CS;const x=s.getContext('2d');
  const g=x.createLinearGradient(0,0,CS,CS);g.addColorStop(0,'#fff');g.addColorStop(.18,c);g.addColorStop(1,shade(c,-.45));x.fillStyle=g;x.fillRect(0,0,CS,CS);
  x.fillStyle='rgba(255,255,255,.35)';x.fillRect(1,1,CS-2,2);x.fillRect(1,1,2,CS-2);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(1,CS-3,CS-2,2);x.fillRect(CS-3,1,2,CS-2);
  x.strokeStyle='rgba(0,0,0,.55)';x.strokeRect(.5,.5,CS-1,CS-1);SPR[k]=s});
 function shade(hex,p){const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=v=>Math.max(0,Math.min(255,Math.round(p<0?v*(1+p):v+(255-v)*p)));return`rgb(${f(r)},${f(g)},${f(b)})`}
 function cells(t,r){let c=SH[t].map(a=>a.slice());if(t=='O')return c;const n=t=='I'?4:3;for(let i=0;i<(r%4+4)%4;i++)c=c.map(([x,y])=>[n-1-y,x]);return c}
 let st;
 function newP(map,bx){const p={map,bx,grid:[...Array(ROWS)].map(()=>Array(10).fill(null)),bag:[],next:[],hold:null,canHold:1,cur:null,dropT:0,lockT:0,resets:0,lines:0,score:0,level:1,combo:-1,over:0,inc:0,das:{d:0,t:0},clr:null,shake:0,parts:[],pops:[],flash:0,sent:0};
  for(let i=0;i<4;i++)p.next.push(draw7(p));spawn(p);return p}
 function draw7(p){if(!p.bag.length){p.bag=Object.keys(SH);for(let i=p.bag.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[p.bag[i],p.bag[j]]=[p.bag[j],p.bag[i]]}}return p.bag.pop()}
 const fits=(p,t,r,x,y)=>cells(t,r).every(([cx,cy])=>{const X=x+cx,Y=y+cy;return X>=0&&X<10&&Y<ROWS&&(Y<0||!p.grid[Y][X])});
 function spawn(p,t){t=t||p.next.shift();if(p.next.length<4)p.next.push(draw7(p));p.cur={t,r:0,x:3,y:1};p.dropT=0;p.lockT=0;p.resets=0;
  if(p.inc>0){addGarbage(p,p.inc);p.inc=0}
  if(!fits(p,t,0,p.cur.x,p.cur.y))topOut(p)}
 function addGarbage(p,n){const hole=Math.random()*10|0;for(let i=0;i<n;i++){p.grid.shift();const row=Array(10).fill('G');row[hole]=null;p.grid.push(row)}p.shake=8;sfx(90,.25,'square',.12,.5)}
 function topOut(p){p.over=1;sfx(300,1,'sawtooth',.12,.2);for(let y=0;y<ROWS;y++)for(let x=0;x<10;x++)if(p.grid[y][x])p.grid[y][x]='G'}
 function move(p,dx){if(fits(p,p.cur.t,p.cur.r,p.cur.x+dx,p.cur.y)){p.cur.x+=dx;resetLock(p);sfx(500,.02,'square',.03);return 1}}
 function rot(p,d){const c=p.cur,nr=c.r+d;for(const [kx,ky] of KICK)if(fits(p,c.t,nr,c.x+kx,c.y+ky)){c.r=nr;c.x+=kx;c.y+=ky;resetLock(p);sfx(700,.03,'triangle',.06);return}}
 function resetLock(p){if(p.resets<15&&!fits(p,p.cur.t,p.cur.r,p.cur.x,p.cur.y+1)){p.lockT=0;p.resets++}}
 const ghostY=p=>{let y=p.cur.y;while(fits(p,p.cur.t,p.cur.r,p.cur.x,y+1))y++;return y};
 function lock(p){const c=p.cur;let top=false;cells(c.t,c.r).forEach(([cx,cy])=>{const Y=c.y+cy;if(Y<2)top=true;if(Y>=0)p.grid[Y][c.x+cx]=c.t});p.cur=null;
  const full=[];for(let y=0;y<ROWS;y++)if(p.grid[y].every(v=>v))full.push(y);
  if(full.length){p.combo++;const n=full.length,pts=[0,100,300,500,800][n]*p.level+Math.max(0,p.combo)*50*p.level;p.score+=pts;p.clr={rows:full,t:.28};p.flash=n==4?1:.5;
   full.forEach(y=>{for(let x=0;x<10;x++){const col=COL[p.grid[y][x]]||'#fff';for(let k=0;k<3;k++)p.parts.push({x:p.bx+x*CS+CS/2,y:BY+(y-2)*CS+CS/2,vx:RR(-4,4)+(x-4.5)*.4,vy:RR(-6,-1),life:RR(.6,1.2),col,s:RR(2,4)})}});
   p.pops.push({t:n==4?'TETRA!':['','SINGLE','DOUBLE','TRIPLE'][n]+(p.combo>0?'  COMBO ×'+p.combo:''),life:1.2,big:n==4});
   const a=audio();if(a){[0,4,7,12].slice(0,n+1).forEach((s,i)=>sfx(523*Math.pow(2,s/12),.18,'square',.08));if(n==4)noise(a.currentTime,.4,.12,800)}
   let atk=[0,0,1,2,4][n]+(p.combo>1?1:0);if(st.vs&&atk){const cancel=Math.min(atk,p.inc);p.inc-=cancel;atk-=cancel;const o=st.ps.find(q=>q!==p);if(o&&atk){o.inc+=atk;p.sent+=atk}}
  }else{p.combo=-1;sfx(200,.06,'square',.05);if(top){topOut(p);return}spawn(p)}}
 function finishClear(p){const rows=p.clr.rows;p.grid=p.grid.filter((r,y)=>!rows.includes(y));while(p.grid.length<ROWS)p.grid.unshift(Array(10).fill(null));
  p.lines+=rows.length;p.level=1+Math.floor(p.lines/10);p.clr=null;spawn(p)}
 function stepP(p,dt){p.parts.forEach(q=>{q.x+=q.vx;q.y+=q.vy;q.vy+=.25;q.life-=dt});p.parts=p.parts.filter(q=>q.life>0);p.pops.forEach(q=>q.life-=dt);p.pops=p.pops.filter(q=>q.life>0);p.shake*=.85;p.flash=Math.max(0,p.flash-dt*2);
  if(p.over)return;if(p.clr){p.clr.t-=dt;if(p.clr.t<=0)finishClear(p);return}if(!p.cur)return;
  const M=p.map,K=c=>any(keys,M[c]),E=c=>edge(pressed,M[c]);
  if(E('hold')&&p.canHold){const t=p.cur.t;if(p.hold){const h=p.hold;p.hold=t;spawn(p,h)}else{p.hold=t;spawn(p)}p.canHold=0;sfx(440,.08,'triangle',.07);return}
  if(E('cw'))rot(p,1);if(E('ccw'))rot(p,-1);
  const d=(K('r')?1:0)-(K('l')?1:0);if(d){if(p.das.d!=d){p.das={d,t:.15};move(p,d)}else if((p.das.t-=dt)<=0){p.das.t=.035;move(p,d)}}else p.das.d=0;
  if(E('hd')){const gy=ghostY(p);p.score+=2*(gy-p.cur.y);const c=p.cur;cells(c.t,c.r).forEach(([cx,cy])=>{for(let k=0;k<4;k++)p.parts.push({x:p.bx+(c.x+cx)*CS+RR(0,CS),y:BY+(gy+cy-2)*CS+CS,vx:RR(-.6,.6),vy:RR(-3,-1),life:RR(.3,.6),col:COL[c.t],s:2})});
   p.cur.y=gy;p.shake=5;sfx(140,.12,'square',.1,.5);p.canHold=1;lock(p);return}
  const iv=Math.max(.05,.8*Math.pow(.84,p.level-1)),soft=K('d');p.dropT+=dt*(soft?18:1);
  while(p.dropT>=iv&&p.cur){p.dropT-=iv;if(fits(p,p.cur.t,p.cur.r,p.cur.x,p.cur.y+1)){p.cur.y++;if(soft)p.score++}else break}
  if(p.cur&&!fits(p,p.cur.t,p.cur.r,p.cur.x,p.cur.y+1)){p.lockT+=dt;if(p.lockT>.5){p.canHold=1;lock(p)}}}
 const BY=40;
 function drawPiece(c,t,x,y,s=1,a=1){c.globalAlpha=a;cells(t,0).forEach(([cx,cy])=>c.drawImage(SPR[t],x+cx*CS*s,y+cy*CS*s,CS*s,CS*s));c.globalAlpha=1}
 function drawBoard(c,p,T,label){const bx=p.bx,w=10*CS,h=VIS*CS,sx=(Math.random()-.5)*p.shake,sy=(Math.random()-.5)*p.shake;c.save();c.translate(sx,sy);
  /* กรอบเรืองแสง */
  const hue=label=='P2'?'#f472b6':'#22d3ee';c.save();c.shadowColor=hue;c.shadowBlur=24+Math.sin(T*3)*6;c.strokeStyle=hue;c.lineWidth=3;c.strokeRect(bx-4,BY-4,w+8,h+8);c.restore();
  c.fillStyle='rgba(8,10,28,.86)';c.fillRect(bx,BY,w,h);c.strokeStyle='rgba(255,255,255,.05)';c.lineWidth=1;for(let x=1;x<10;x++){c.beginPath();c.moveTo(bx+x*CS+.5,BY);c.lineTo(bx+x*CS+.5,BY+h);c.stroke()}for(let y=1;y<VIS;y++){c.beginPath();c.moveTo(bx,BY+y*CS+.5);c.lineTo(bx+w,BY+y*CS+.5);c.stroke()}
  for(let y=2;y<ROWS;y++)for(let x=0;x<10;x++){const v=p.grid[y][x];if(!v)continue;const clr=p.clr&&p.clr.rows.includes(y);if(clr){c.fillStyle=`rgba(255,255,255,${.5+p.clr.t*2})`;c.fillRect(bx+x*CS,BY+(y-2)*CS,CS,CS)}else c.drawImage(SPR[v],bx+x*CS,BY+(y-2)*CS)}
  if(p.cur&&!p.over){const cc=p.cur,gy=ghostY(p);c.strokeStyle=COL[cc.t];c.globalAlpha=.55;c.lineWidth=1.5;cells(cc.t,cc.r).forEach(([x,y])=>{if(gy+y>=2)c.strokeRect(bx+(cc.x+x)*CS+1.5,BY+(gy+y-2)*CS+1.5,CS-3,CS-3)});c.globalAlpha=1;
   c.save();c.shadowColor=COL[cc.t];c.shadowBlur=14;cells(cc.t,cc.r).forEach(([x,y])=>{if(cc.y+y>=2)c.drawImage(SPR[cc.t],bx+(cc.x+x)*CS,BY+(cc.y+y-2)*CS)});c.restore()}
  if(p.flash>0){c.fillStyle=`rgba(255,255,255,${p.flash*.35})`;c.fillRect(bx,BY,w,h)}
  /* แถบขยะที่กำลังจะมา */
  if(st.vs){c.fillStyle='rgba(255,255,255,.08)';c.fillRect(bx-12,BY,6,h);c.fillStyle='#ef4444';const gh=Math.min(h,p.inc*CS);c.fillRect(bx-12,BY+h-gh,6,gh)}
  /* ข้าง: HOLD / NEXT / คะแนน */
  const side=bx+w+12,vs=st.vs;c.fillStyle='rgba(8,10,28,.7)';c.fillRect(side,BY,74,200);if(!vs)c.fillRect(bx-86,BY,70,64);
  tx(c,'NEXT',side+37,BY+11,11,'#a5b4fc');p.next.slice(0,vs?2:3).forEach((t,i)=>drawPiece(c,t,side+37-(t=='I'?34:t=='O'?34:26)*.8,BY+26+i*54,.8));
  const hx=vs?side+37:bx-51,hy=vs?BY+136:BY+11;tx(c,'HOLD',hx,hy,11,'#a5b4fc');if(p.hold)drawPiece(c,p.hold,hx-(p.hold=='I'?27:21),hy+15,.75,p.canHold?1:.4);
  tx(c,'SCORE',side+37,BY+222,11,'#a5b4fc');tx(c,String(p.score),side+37,BY+240,15,'#fff');tx(c,'LINES '+p.lines,side+37,BY+264,11,'#cbd5e1');tx(c,'LV '+p.level,side+37,BY+282,11,'#fde047');
  if(st.vs)tx(c,label,bx+w/2,BY-16,16,hue,'center',{glow:hue});
  c.save();c.globalCompositeOperation='lighter';p.parts.forEach(q=>{c.globalAlpha=Math.min(1,q.life*1.5);c.fillStyle=q.col;c.fillRect(q.x,q.y,q.s,q.s)});c.restore();
  p.pops.forEach(q=>tx(c,q.t,bx+w/2,BY+h/2-(1.2-q.life)*40,q.big?30:18,q.big?'#fde047':'#fff','center',{glow:q.big?'#f59e0b':'#22d3ee',stroke:'#000',sw:4}));
  if(p.over)tx(c,st.vs?'LOSE':'GAME OVER',bx+w/2,BY+h/2,30,'#f87171','center',{glow:'#ef4444',stroke:'#000'});
  c.restore()}
 function bg(c,T){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0b0530');g.addColorStop(.6,'#1a0b45');g.addColorStop(1,'#3b0d4f');c.fillStyle=g;c.fillRect(0,0,W,H);
  c.save();c.strokeStyle='rgba(236,72,153,.25)';c.lineWidth=1;for(let i=-12;i<=12;i++){c.beginPath();c.moveTo(W/2+i*14,260);c.lineTo(W/2+i*70,H);c.stroke()}for(let k=0;k<8;k++){const y=260+Math.pow(((k+T*.6)%8)/8,2)*140;c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}c.restore();
  c.save();c.globalCompositeOperation='lighter';for(let i=0;i<14;i++){const x=(i*97+T*12*(1+i%3))%W,y=(i*53+Math.sin(T+i)*20)%240,r=10+(i%4)*8;const rg=c.createRadialGradient(x,y,0,x,y,r);rg.addColorStop(0,['rgba(34,211,238,.25)','rgba(244,114,182,.22)','rgba(192,132,252,.22)'][i%3]);rg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=rg;c.fillRect(x-r,y-r,r*2,r*2)}c.restore()}
 return{id:'tetro',name:'NEON BLOCKS',th:'ต่อบล็อก (1–2 คน)',keys:'1P: ←→↓ ↑หมุน Space ทิ้ง C เก็บ · 2P: P1 WASD/Space/E · P2 ลูกศร/Shift ขวา/,',res:[W,H],hd:1,
  pad:[['◀','ArrowLeft'],['▼','ArrowDown'],['▶','ArrowRight'],['⟳','ArrowUp','ab'],['⤓','Space','ab'],['HOLD','KeyC'],['START','Enter']],
  init(){st={ph:'title',sel:0,t:0}},two(){st={ph:'title',sel:1,t:0}},p2:{KeyA:'ArrowLeft',KeyD:'ArrowRight',KeyS:'ArrowDown',KeyW:'ArrowUp',KeyQ:'Period',Space:'Slash',KeyF:'Slash',KeyE:'Comma',KeyC:'Comma',ShiftLeft:'Comma'},p1:{ArrowLeft:'KeyA',ArrowRight:'KeyD',ArrowDown:'KeyS',ArrowUp:'KeyW',KeyC:'KeyE',ShiftRight:'Space',Slash:'Space',Comma:'KeyE',Period:'KeyQ'},
  update(dt){if(st.ph=='title'){st.t+=dt;if(edge(pressed,['ArrowUp','ArrowDown','KeyW','KeyS'])){st.sel=1-st.sel;sfx(660,.05)}
    if(edge(pressed,['Enter','Space'])&&st.t>.3){const vs=st.sel==1;st={ph:'play',vs,t:0};st.ps=vs?[newP(MAPA,34),newP(MAPB,352)]:[newP(MAP1,235)];sfx(880,.2,'square',.08,1.5)}return}
   if(st.ph=='end'){st.t+=dt;if(st.t>1&&edge(pressed,['Enter']))st={ph:'title',sel:st.vs?1:0,t:0};return}
   st.t+=dt;if(st.t<1.5){st.ps.forEach(p=>{p.parts.forEach(q=>q.life-=dt)});return}
   st.ps.forEach(p=>stepP(p,dt));
   if(st.vs){const al=st.ps.filter(p=>!p.over);if(al.length<2){st.win=st.ps.indexOf(al[0]);st.ph='end';st.t=0;sfx(1046,.5,'square',.1)}}
   else if(st.ps[0].over){const p=st.ps[0],hi=store.get('tetro',0);if(p.score>hi)store.set('tetro',p.score);st.hi=Math.max(hi,p.score);st.newHi=p.score>hi;st.ph='end';st.t=0}},
  draw(c,T){bg(c,T);
   if(st.ph=='title'){tx(c,'NEON',W/2,90,64,'#22d3ee','center',{glow:'#22d3ee',blur:30});tx(c,'BLOCKS',W/2,150,64,'#f472b6','center',{glow:'#ec4899',blur:30});
    ['1 PLAYER','2 PLAYERS VERSUS'].forEach((s,i)=>{const on=st.sel==i;c.fillStyle=on?'rgba(34,211,238,.18)':'rgba(255,255,255,.04)';c.fillRect(W/2-150,210+i*50,300,40);if(on){c.strokeStyle='#22d3ee';c.lineWidth=2;c.strokeRect(W/2-150,210+i*50,300,40)}tx(c,(on?'▶ ':'')+s,W/2,230+i*50,20,on?'#fff':'#94a3b8')});
    tx(c,'HI '+store.get('tetro',0),W/2,330,14,'#fde047');if(Math.floor(T*2.5)%2==0)tx(c,'กด ENTER เพื่อเริ่ม',W/2,362,16,'#fff');
    const t=['T','S','I','L','Z','O','J'];t.forEach((k,i)=>{const y=(T*40+i*70)%460-60;drawPiece(c,k,i%2?30:W-90,y,1,.5)});return}
   st.ps.forEach((p,i)=>drawBoard(c,p,T,'P'+(i+1)));
   if(st.vs){tx(c,'VS',W/2,BY+VIS*CS/2,40,'#fff','center',{glow:'#a855f7',blur:26,stroke:'#000'})}
   if(st.ph=='play'&&st.t<1.5)tx(c,st.t<1?'READY':'GO!',W/2,H/2,64,'#fde047','center',{glow:'#f59e0b',blur:30,stroke:'#000',sw:8});
   if(st.ph=='end'){c.fillStyle='rgba(0,0,0,.55)';c.fillRect(0,0,W,H);
    if(st.vs)tx(c,`PLAYER ${st.win+1} WINS!`,W/2,H/2-20,50,st.win?'#f472b6':'#22d3ee','center',{glow:st.win?'#ec4899':'#22d3ee',blur:30,stroke:'#000',sw:8});
    else{tx(c,'GAME OVER',W/2,H/2-40,48,'#f87171','center',{glow:'#ef4444',blur:24,stroke:'#000'});tx(c,'SCORE '+st.ps[0].score,W/2,H/2+10,24);tx(c,st.newHi?'NEW RECORD!':'HI '+st.hi,W/2,H/2+44,18,'#fde047')}
    if(st.t>1&&Math.floor(T*2.5)%2==0)tx(c,'กด ENTER',W/2,H-40,18)}},
  attract(c,T){const s0=st;st={ps:[]};bg(c,T*.6);st=s0;c.save();c.scale(.4,.4);['T','S','I','L','Z','O','J'].forEach((k,i)=>drawPiece(c,k,60+i*70,((T*60+i*90)%500)-60,1.4));c.restore();
   tx(c,'NEON',128,80,34,'#22d3ee','center',{glow:'#22d3ee'});tx(c,'BLOCKS',128,118,34,'#f472b6','center',{glow:'#ec4899'});if(Math.floor(T*2.5)%2==0)tx(c,'1P / 2P',128,170,18,'#fde047')}}});

/* =====================================================================
   NEON CLASH — เกมต่อสู้ 1v1 (เล่นกับ CPU หรือ 2 คนบนคีย์บอร์ดเดียวกัน)
   ===================================================================== */
Arcade.add(AX=>{const {keys,pressed,sfx,noise,audio}=AX;const W=640,H=360,GY=318,K=1.18;
 const CH=[{name:'BLAZE',col:'#ef4444',dark:'#991b1b',skin:'#f1c9a5',hair:'#1f1410',band:'#fde047',fx:'fire',glow:'#f97316'},
           {name:'VOLT',col:'#3b82f6',dark:'#1e3a8a',skin:'#c68e63',hair:'#e2e8f0',band:'#22d3ee',fx:'volt',glow:'#22d3ee'}];
 const C1={l:['KeyA'],r:['KeyD'],u:['KeyW'],d:['KeyS'],p:['KeyF'],k:['KeyG'],s:['KeyH']};
 const C1x={l:['KeyA','ArrowLeft'],r:['KeyD','ArrowRight'],u:['KeyW','ArrowUp','Space'],d:['KeyS','ArrowDown'],p:['KeyF','KeyJ','KeyZ'],k:['KeyG','KeyK','KeyX'],s:['KeyH','KeyL','KeyC']};
 const C2={l:['ArrowLeft'],r:['ArrowRight'],u:['ArrowUp'],d:['ArrowDown'],p:['Comma','Numpad1','KeyJ'],k:['Period','Numpad2','KeyK'],s:['Slash','Numpad3','KeyL']};
 const MV={punch:{st:4,ac:4,rc:9,dmg:6,stun:15,kb:3.5,limb:'fa',r:16,w:'punchW',a:'punch'},
          kick:{st:8,ac:5,rc:15,dmg:10,stun:19,kb:6.5,limb:'fl',r:18,w:'kickW',a:'kick'},
          low:{st:6,ac:5,rc:14,dmg:7,stun:16,kb:4,limb:'fl',r:16,low:1,w:'lowW',a:'low'},
          air:{st:4,ac:12,rc:4,dmg:9,stun:17,kb:5,limb:'fl',r:18,w:'jump',a:'air'},
          special:{st:14,ac:1,rc:18,w:'spW',a:'sp',cost:50}};
 const PO={idle:{h:0,lean:.12,fa:[.9,2.5],ba:[.6,2.2],fl:[.35,.05],bl:[-.35,-.15]},
  crouch:{h:-28,lean:.3,fa:[1.1,2.6],ba:[.8,2.4],fl:[1.3,.1],bl:[.4,-.9]},
  block:{h:-4,lean:-.08,fa:[2.3,2.95],ba:[2.0,2.85],fl:[.3,.1],bl:[-.4,-.2]},
  cblock:{h:-28,lean:.2,fa:[2.1,2.9],ba:[1.8,2.8],fl:[1.3,.1],bl:[.4,-.9]},
  jump:{h:0,lean:.1,fa:[1.6,2.6],ba:[1.2,2.4],fl:[1.4,.2],bl:[.5,-.6]},
  punchW:{h:0,lean:0,fa:[.2,1.6],ba:[.8,2.3],fl:[.45,.1],bl:[-.4,-.15]},
  punch:{h:0,lean:.32,fa:[1.57,1.57],ba:[.4,1.8],fl:[.6,.15],bl:[-.5,-.2]},
  kickW:{h:4,lean:-.15,fa:[1.0,2.4],ba:[.3,1.8],fl:[1.5,-.5],bl:[-.15,-.1]},
  kick:{h:8,lean:-.4,fa:[.8,2.1],ba:[-.3,1.2],fl:[1.75,1.68],bl:[-.12,-.05]},
  lowW:{h:-26,lean:.3,fa:[1.1,2.5],ba:[.8,2.3],fl:[1.0,-.2],bl:[.5,-.8]},
  low:{h:-30,lean:.35,fa:[1.2,2.5],ba:[.8,2.3],fl:[1.6,1.58],bl:[.5,-.8]},
  air:{h:0,lean:-.25,fa:[1.2,2.4],ba:[.5,1.9],fl:[1.3,1.2],bl:[.7,-.4]},
  spW:{h:-6,lean:-.25,fa:[-.4,.5],ba:[-.5,.4],fl:[.5,.1],bl:[-.5,-.2]},
  sp:{h:-4,lean:.3,fa:[1.6,1.6],ba:[1.45,1.5],fl:[.65,.15],bl:[-.55,-.2]},
  hit:{h:-4,lean:-.5,fa:[.2,.9],ba:[-.3,.4],fl:[.25,0],bl:[-.3,-.1]},
  ko:{h:-60,lean:-1.45,fa:[-1.3,-1.5],ba:[-1.6,-1.9],fl:[1.35,1.45],bl:[1.15,1.25]},
  win:{h:0,lean:0,fa:[3.0,3.1],ba:[.4,1.8],fl:[.3,.05],bl:[-.3,-.1]}};
 let st;
 const lerpP=(a,b,k)=>{const o={};for(const n in b){o[n]=Array.isArray(b[n])?b[n].map((v,i)=>a[n][i]+(v-a[n][i])*k):a[n]+(b[n]-a[n])*k}return o};
 const clone=p=>JSON.parse(JSON.stringify(p));
 function mk(i,cpu){const c=CH[i];return{i,c,cpu,x:i?470:170,y:GY,vx:0,vy:0,face:i?-1:1,hp:100,dhp:100,en:20,atk:null,t:0,stun:0,blk:0,ko:0,pose:clone(PO.idle),trail:[],combo:0,airUsed:0,flash:0,ai:{t:0,act:null,dur:0},inp:{},back:0,crouch:0,walkT:0,wins:0}}
 function newRound(){st.f=[mk(0,false),mk(1,st.cpu)].map((f,i)=>{f.wins=st.wins[i];return f});st.proj=[];st.parts=[];st.timer=60;st.intro=2;st.koT=0;st.slow=1;st.shake=0;st.flash=0;st.hitstop=0;st.msg=null}
 function startMatch(cpu){st={ph:'fight',cpu,wins:[0,0],round:1,f:null,time:0,parts:[],rings:[],pops:[]};newRound();sfx(220,.4,'sawtooth',.08,2)}
 const pt=(f,a,len)=>[Math.sin(a)*f.face*len,Math.cos(a)*len];
 function skel(f,p){p=p||f.pose;const hip=[f.x,f.y-58*K-p.h*-1*1+0];hip[1]=f.y-(58-(-p.h))*K;hip[1]=f.y-58*K+(-p.h)*-1*K;
  hip[1]=f.y-(58+p.h)*K;const tor=[Math.sin(p.lean)*f.face*44*K,-Math.cos(p.lean)*44*K],sh=[hip[0]+tor[0],hip[1]+tor[1]],head=[sh[0]+tor[0]*.38,sh[1]+tor[1]*.38];
  const limb=(o,[u,l],a,b)=>{const e=pt(f,u,a*K),m=[o[0]+e[0],o[1]+e[1]],g=pt(f,l,b*K);return[o,m,[m[0]+g[0],m[1]+g[1]]]};
  const bo=[-4*f.face,0];return{hip,sh,head,fa:limb(sh,p.fa,26,24),ba:limb([sh[0]+bo[0],sh[1]],p.ba,26,24),fl:limb(hip,p.fl,30,30),bl:limb([hip[0]+bo[0],hip[1]],p.bl,30,30)}}
 function target(f){const T=st.time;if(f.ko)return PO.ko;if(st.ph=='fight'&&st.koT>0&&!f.ko&&st.koT<1.2)return PO.win;
  if(f.stun>0)return f.blk?(f.crouch?PO.cblock:PO.block):PO.hit;
  if(f.atk){const m=f.atk.m;return f.t<m.st?PO[m.w]:f.t<m.st+m.ac+4?PO[m.a]:lerpP(PO[m.a],f.y<GY?PO.jump:PO.idle,(f.t-m.st-m.ac-4)/m.rc)}
  if(f.y<GY)return PO.jump;if(f.crouch)return f.back?PO.cblock:PO.crouch;if(f.back&&f.threat)return PO.block;
  if(Math.abs(f.vx)>.5){const s=Math.sin(f.walkT),c=Math.cos(f.walkT);return{h:Math.abs(c)*2,lean:.15,fa:[.9+s*.15,2.5],ba:[.6-s*.15,2.2],fl:[.1+s*.55,-.1+Math.max(0,-s)*.6],bl:[.1-s*.55,-.1+Math.max(0,s)*.6]}}
  const b=Math.sin(T*3+f.i)*.04;return{h:b*20,lean:.12+b,fa:[.9,2.5+b],ba:[.6,2.2-b],fl:[.35,.05],bl:[-.35,-.15]}}
 function readInp(f){if(f.cpu)return f.ai.inp||{};const m=st.cpu?C1x:(f.i?C2:C1);const o={};for(const k in m){o[k]=any(keys,m[k]);o['e'+k]=edge(pressed,m[k])}return o}
 function cpuThink(f,o,dt){const a=f.ai;a.t-=dt;const d=Math.abs(o.x-f.x),fw=o.x>f.x?'r':'l',bk=fw=='r'?'l':'r',lvl=.5+st.round*.15;let inp={};
  if(a.t<=0){a.t=RR(.12,.35)/lvl;const atk=o.atk&&o.atk.m&&o.t<o.atk.m.st+o.atk.m.ac;
   if(atk&&d<150&&Math.random()<.45+lvl*.2)a.act='block';else if(st.proj.some(p=>p.o!==f&&Math.abs(p.x-f.x)<180)&&Math.random()<.6)a.act=Math.random()<.5?'jump':'block';
   else if(d>230&&f.en>=50&&Math.random()<.35)a.act='special';else if(d>100)a.act=Math.random()<.08?'jumpin':'walk';else{const r=Math.random();a.act=r<.42?'punch':r<.72?'kick':r<.84?'low':r<.92?'back':'block'}a.fresh=1}
  const fr=a.fresh;a.fresh=0;
  switch(a.act){case'walk':inp[fw]=1;break;case'back':inp[bk]=1;break;case'block':inp[bk]=1;if(o.atk&&o.atk.m&&o.atk.m.low)inp.d=1;break;
   case'jump':inp.u=1;inp.eu=fr;break;case'jumpin':inp.u=1;inp.eu=fr;inp[fw]=1;if(f.y<GY-60&&d<120){inp.ek=1}break;
   case'punch':inp.ep=fr;break;case'kick':inp.ek=fr;break;case'low':inp.d=1;inp.ek=fr;break;case'special':inp.es=fr;break}
  f.ai.inp=inp}
 function begin(f,m){f.atk={m,hit:0};f.t=0;f.trail=[];if(m.cost){f.en-=m.cost}sfx(m==MV.special?300:m==MV.kick?180:260,.08,'triangle',.05,.6);const a=audio();if(a)noise(a.currentTime,.07,.05,2500)}
 function update(f,o,dt){const inp=f.inp=readInp(f);if(f.cpu&&!f.ko)cpuThink(f,o,dt);
  const ground=f.y>=GY;f.back=f.face>0?inp.l:inp.r;f.threat=!!(o.atk||st.proj.some(p=>p.o===o));
  if(f.ko){f.vx*=.92}else if(st.intro>0||st.koT>0){f.vx*=.8}
  else if(f.stun>0){f.stun--;f.vx*=.86;if(f.stun<=0)f.blk=0}
  else if(f.atk){f.t++;const m=f.atk.m;if(ground)f.vx*=.75;
   if(m==MV.special&&f.t==m.st){st.proj.push({o:f,x:f.x+f.face*50*K,y:f.y-82*K,vx:f.face*7.5,fx:f.c.fx,life:3,t:0});sfx(f.c.fx=='fire'?160:520,.5,'sawtooth',.1,f.c.fx=='fire'?2.5:.4);st.shake=4}
   const done=m==MV.air?ground:f.t>=m.st+m.ac+m.rc;if(done){f.atk=null;if(m==MV.air&&ground)dust(f.x,6)}}
  else{f.crouch=ground&&inp.d;
   if(ground){f.airUsed=0;if(f.y>=GY)f.face=o.x>f.x?1:-1;
    if(inp.eu&&!f.crouch){f.vy=-12.5;f.vx=((inp.r?1:0)-(inp.l?1:0))*3.8;f.y=GY-1;sfx(330,.1,'triangle',.05,1.6);dust(f.x,5)}
    else if(inp.es&&f.en>=50)begin(f,MV.special);else if(inp.ek)begin(f,f.crouch?MV.low:MV.kick);else if(inp.ep)begin(f,MV.punch);
    else{const d=(inp.r?1:0)-(inp.l?1:0);f.vx=f.crouch?0:d*(d==f.face?3.4:2.7);if(d&&!f.crouch)f.walkT+=.22}}
   else if((inp.ek||inp.ep)&&!f.airUsed){f.airUsed=1;begin(f,MV.air)}}
  f.x+=f.vx;if(f.y<GY||f.vy<0){f.vy+=.62;f.y+=f.vy;if(f.y>=GY){f.y=GY;f.vy=0;if(!f.ko)dust(f.x,4)}}
  f.x=Math.max(40,Math.min(W-40,f.x));f.flash=Math.max(0,f.flash-1);f.dhp+=(f.hp-f.dhp)*(f.dhp>f.hp+.5?.04:1);
  f.pose=lerpP(f.pose,target(f),f.atk?.5:f.ko?.12:.3);
  if(f.atk&&f.atk.m.limb){const sk=skel(f),e=sk[f.atk.m.limb][2];f.trail.push([e[0],e[1]]);if(f.trail.length>7)f.trail.shift()}else if(f.trail.length)f.trail.shift()}
 function hurt(f){const top=f.crouch?82*K:128*K;return{x0:f.x-24,x1:f.x+24,y0:f.y-top,y1:f.y}}
 function blocking(o,low,from){return!o.ko&&o.y>=GY&&!o.atk&&(o.stun<=0||o.blk)&&(o.face>0?o.inp.l:o.inp.r)&&(!low||o.crouch)}
 function applyHit(a,o,dmg,stun,kb,hx,hy,low,proj){
  if(blocking(o,low)){o.hp=Math.max(1,o.hp-dmg*.15);o.stun=10;o.blk=1;o.vx=a.face*(proj?4:kb*.8);a.vx-=a.face*1.5;spark(hx,hy,'#93c5fd',10,4);sfx(900,.05,'square',.06,.5);st.hitstop=3;o.en=Math.min(100,o.en+3);return}
  const sc=Math.max(.5,1-a.combo*.12);dmg*=sc;o.hp=Math.max(0,o.hp-dmg);o.stun=stun;o.blk=0;o.atk=null;o.vx=a.face*kb;o.flash=6;a.combo=o.stun>0&&a.lastHit&&st.time-a.lastHit<1.2?a.combo+1:0;a.lastHit=st.time;
  a.en=Math.min(100,a.en+8);o.en=Math.min(100,o.en+5);if(o.y<GY||kb>6){o.vy=-6;o.y=Math.min(o.y,GY-1)}
  spark(hx,hy,a.c.glow,22,9);st.shake=Math.min(14,4+dmg*.7);st.hitstop=proj?6:5;st.pops.push({t:Math.round(dmg)+'',x:hx,y:hy-20,life:.8,col:a.c.band});
  if(a.combo>=1)st.pops.push({t:(a.combo+1)+' HITS!',x:a.i?W-110:110,y:110,life:1,col:'#fde047',big:1});
  const au=audio();if(au){sfx(110,.18,'sine',.4,.4);noise(au.currentTime,.12,.18,600)}
  if(o.hp<=0&&!o.ko)ko(a,o)}
 function ko(a,o){o.ko=1;o.vy=-9;o.y=GY-1;o.vx=a.face*7;st.koT=3.2;st.slow=.25;st.flash=1;sfx(60,1.2,'sawtooth',.2,.3);spark(o.x,o.y-90,'#fff',40,14)}
 function spark(x,y,col,n,sp){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=RR(sp*.3,sp);st.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:RR(.25,.6),col,s:RR(2,4),line:Math.random()<.6})}
  st.rings.push({x,y,r:6,life:.3,col})}
 function dust(x,n){for(let i=0;i<n;i++)st.parts.push({x:x+RR(-14,14),y:GY-2,vx:RR(-1.5,1.5),vy:RR(-1.2,-.2),life:RR(.3,.6),col:'rgba(200,190,220,.6)',s:RR(3,6),dust:1})}
 function checkHits(){const [A,B]=st.f;[[A,B],[B,A]].forEach(([a,o])=>{if(!a.atk||a.atk.hit||!a.atk.m.limb||o.ko)return;const m=a.atk.m;if(a.t<m.st||a.t>=m.st+m.ac)return;
   const e=skel(a)[m.limb][2],h=hurt(o);if(e[0]>h.x0-m.r&&e[0]<h.x1+m.r&&e[1]>h.y0-m.r&&e[1]<h.y1+m.r){a.atk.hit=1;applyHit(a,o,m.dmg,m.stun,m.kb,e[0],e[1],m.low)}});
  st.proj.forEach(p=>{p.x+=p.vx;p.t+=1/60;p.life-=1/60;const o=st.f.find(f=>f!==p.o);const h=hurt(o);
   if(!o.ko&&p.x>h.x0-14&&p.x<h.x1+14&&p.y>h.y0&&p.y<h.y1){p.life=0;applyHit(p.o,o,13,22,5,p.x,p.y,0,1)}
   if(Math.random()<.9)st.parts.push({x:p.x-p.vx*RR(0,2),y:p.y+RR(-8,8),vx:-p.vx*.2+RR(-.5,.5),vy:RR(-1,1),life:RR(.2,.45),col:p.fx=='fire'?(Math.random()<.5?'#fde047':'#f97316'):(Math.random()<.5?'#e0f2fe':'#22d3ee'),s:RR(2,5)})});
  for(let i=0;i<st.proj.length;i++)for(let j=i+1;j<st.proj.length;j++){const p=st.proj[i],q=st.proj[j];if(p.o!==q.o&&Math.abs(p.x-q.x)<30){p.life=q.life=0;spark((p.x+q.x)/2,p.y,'#fff',30,10);st.shake=8;sfx(80,.4,'sawtooth',.15,.3)}}
  st.proj=st.proj.filter(p=>p.life>0&&p.x>-40&&p.x<W+40);
  /* ตัวไม่ทะลุกัน */
  if(Math.abs(A.x-B.x)<44&&Math.abs(A.y-B.y)<100&&!A.ko&&!B.ko){const push=(44-Math.abs(A.x-B.x))/2,s=A.x<B.x?-1:1;A.x+=s*push;B.x-=s*push;A.x=Math.max(40,Math.min(W-40,A.x));B.x=Math.max(40,Math.min(W-40,B.x))}}
 function endRound(){const [A,B]=st.f;let w=A.hp==B.hp?-1:A.hp>B.hp?0:1;if(w>=0)st.wins[w]++;
  if(st.wins[0]>=2||st.wins[1]>=2){st.ph='end';st.t=0;st.winner=st.wins[0]>=2?0:1;sfx(523,.2);setTimeout(()=>sfx(784,.4),200)}else{st.round++;newRound()}}
 /* ---------- วาด ---------- */
 function stage(c,T){const g=c.createLinearGradient(0,0,0,GY);g.addColorStop(0,'#120a33');g.addColorStop(.55,'#5b2178');g.addColorStop(.85,'#e0567a');g.addColorStop(1,'#ffb36b');c.fillStyle=g;c.fillRect(0,0,W,GY);
  c.save();c.globalCompositeOperation='lighter';const sun=c.createRadialGradient(W/2,GY-40,10,W/2,GY-40,150);sun.addColorStop(0,'rgba(255,220,150,.9)');sun.addColorStop(.3,'rgba(255,120,120,.35)');sun.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=sun;c.fillRect(0,0,W,GY);c.restore();
  c.fillStyle='#ffd08a';c.beginPath();c.arc(W/2,GY-40,58,0,Math.PI*2);c.fill();c.fillStyle='#5b2178';for(let i=0;i<6;i++)c.fillRect(W/2-60,GY-60+i*9,120,2+i*.6);
  for(let i=0;i<40;i++){c.fillStyle=`rgba(255,255,255,${.3+.5*Math.abs(Math.sin(T+i))})`;c.fillRect((i*157)%W,(i*71)%120,1.5,1.5)}
  const mid=(st&&st.f?(st.f[0].x+st.f[1].x)/2-W/2:0)*.06;
  [[.4,'#2a1145',150,11],[.7,'#1a0b2e',110,7]].forEach(([par,col,base,seed],L)=>{c.fillStyle=col;for(let i=-2;i<16;i++){const bw=40+((i*seed*13)%30),bh=base-((i*seed*7)%70)+L*20,x=i*46-mid*par*10;c.fillRect(x,GY-bh,bw,bh);
    if(L){c.fillStyle='rgba(253,224,71,.55)';for(let wy=GY-bh+8;wy<GY-10;wy+=12)for(let wx=x+5;wx<x+bw-6;wx+=9)if(((wx*7+wy*3+i)|0)%5<2)c.fillRect(wx,wy,4,5);c.fillStyle=col}}});
  ['#22d3ee','#f472b6'].forEach((col,i)=>{const on=Math.sin(T*(7+i*3))>-.85;c.save();c.shadowColor=col;c.shadowBlur=on?18:0;c.fillStyle=on?col:'#3b3b4f';c.font=`800 16px ${FT}`;c.fillText(i?'RAMEN':'GAME',i?470:110,GY-118);c.restore()});
  const fg=c.createLinearGradient(0,GY,0,H);fg.addColorStop(0,'#2b1838');fg.addColorStop(1,'#0c0614');c.fillStyle=fg;c.fillRect(0,GY,W,H-GY);
  c.strokeStyle='rgba(236,72,153,.35)';c.lineWidth=1;for(let i=-10;i<=10;i++){c.beginPath();c.moveTo(W/2+i*30,GY);c.lineTo(W/2+i*120,H);c.stroke()}for(let y=GY+6;y<H;y+=(y-GY)*.5+4){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}
  c.fillStyle='rgba(255,180,120,.35)';c.fillRect(0,GY,W,1.5)}
 function limb(c,seg,w,col){c.strokeStyle='#0b0612';c.lineWidth=w+4;c.beginPath();c.moveTo(...seg[0]);c.lineTo(...seg[1]);c.lineTo(...seg[2]);c.stroke();c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 function fighter(c,f,T,refl){const sk=skel(f),C=f.c,white=f.flash>0&&f.flash%2==0;c.lineCap='round';c.lineJoin='round';
  if(!refl){c.save();c.globalAlpha=.45;c.fillStyle='#000';c.beginPath();c.ellipse(f.x,GY+2,34-Math.min(20,(GY-f.y)*.1),6,0,0,Math.PI*2);c.fill();c.restore()}
  if(f.trail.length>2&&!refl){c.save();c.globalCompositeOperation='lighter';c.strokeStyle=C.glow;for(let i=1;i<f.trail.length;i++){c.globalAlpha=i/f.trail.length*.7;c.lineWidth=i*2.2;c.beginPath();c.moveTo(...f.trail[i-1]);c.lineTo(...f.trail[i]);c.stroke()}c.restore()}
  const cl=(x)=>white?'#fff':x;
  limb(c,sk.bl,12*K,cl(C.dark));limb(c,sk.ba,10*K,cl(C.skin));c.fillStyle=cl(C.dark);c.beginPath();c.arc(...sk.ba[2],7*K,0,7);c.fill();
  c.strokeStyle='#0b0612';c.lineWidth=24*K;c.beginPath();c.moveTo(...sk.hip);c.lineTo(...sk.sh);c.stroke();c.strokeStyle=cl(C.col);c.lineWidth=20*K;c.stroke();
  c.strokeStyle=cl(C.band);c.lineWidth=5;const bx=(sk.sh[0]-sk.hip[0])*.12,by=(sk.sh[1]-sk.hip[1])*.12;c.beginPath();c.moveTo(sk.hip[0]+bx-10*K,sk.hip[1]+by);c.lineTo(sk.hip[0]+bx+10*K,sk.hip[1]+by);c.stroke();
  limb(c,sk.fl,13*K,cl(C.col));c.fillStyle='#0b0612';c.beginPath();c.ellipse(sk.fl[2][0]+f.face*4,sk.fl[2][1],9*K,5*K,0,0,7);c.fill();c.beginPath();c.ellipse(sk.bl[2][0]+f.face*4,sk.bl[2][1],9*K,5*K,0,0,7);c.fill();
  const hd=sk.head;c.fillStyle='#0b0612';c.beginPath();c.arc(hd[0],hd[1],14.5*K,0,7);c.fill();c.fillStyle=cl(C.skin);c.beginPath();c.arc(hd[0],hd[1],12.5*K,0,7);c.fill();
  c.fillStyle=cl(C.hair);c.beginPath();c.arc(hd[0]-f.face*2,hd[1]-3,12.5*K,Math.PI*1.05,Math.PI*2.05);c.fill();
  c.strokeStyle=cl(C.band);c.lineWidth=4;c.beginPath();c.moveTo(hd[0]-12*K,hd[1]-4);c.lineTo(hd[0]+12*K,hd[1]-4);c.stroke();
  c.lineWidth=3;c.beginPath();c.moveTo(hd[0]-f.face*12*K,hd[1]-4);for(let k=1;k<=4;k++)c.lineTo(hd[0]-f.face*(12+k*7)*K,hd[1]-4+Math.sin(T*10-k)*4+k*2);c.stroke();
  c.fillStyle=f.atk&&f.atk.m==MV.special?C.glow:'#0b0612';c.fillRect(hd[0]+f.face*4*K-2,hd[1]-1,4,f.ko?1:3);
  limb(c,sk.fa,10*K,cl(C.skin));c.fillStyle=cl(C.col);c.beginPath();c.arc(...sk.fa[2],8*K,0,7);c.fill();c.strokeStyle='#0b0612';c.lineWidth=2;c.stroke();
  if(f.atk&&f.atk.m==MV.special&&f.t<f.atk.m.st+6){const p=sk.fa[2],r=6+f.t*1.4;c.save();c.globalCompositeOperation='lighter';const rg=c.createRadialGradient(p[0],p[1],0,p[0],p[1],r*2);rg.addColorStop(0,'#fff');rg.addColorStop(.3,C.glow);rg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=rg;c.beginPath();c.arc(p[0],p[1],r*2,0,7);c.fill();c.restore()}
  if(f.en>=50&&!refl&&!f.ko){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.25+.15*Math.sin(T*8);c.strokeStyle=C.glow;c.lineWidth=3;c.beginPath();c.ellipse(f.x,GY,40,8,0,0,7);c.stroke();c.restore()}}
 function proj(c,p,T){c.save();c.globalCompositeOperation='lighter';const r=18+Math.sin(T*30)*2,col=p.fx=='fire'?['#fff7d6','#fb923c','rgba(239,68,68,0)']:['#ffffff','#38bdf8','rgba(59,130,246,0)'];
  const g=c.createRadialGradient(p.x,p.y,0,p.x,p.y,r*2.2);g.addColorStop(0,col[0]);g.addColorStop(.35,col[1]);g.addColorStop(1,col[2]);c.fillStyle=g;c.beginPath();c.arc(p.x,p.y,r*2.2,0,7);c.fill();
  if(p.fx=='volt'){c.strokeStyle='#e0f2fe';c.lineWidth=2;for(let k=0;k<3;k++){c.beginPath();let x=p.x,y=p.y;c.moveTo(x,y);for(let j=0;j<5;j++){x+=RR(-12,12);y+=RR(-12,12);c.lineTo(x,y)}c.stroke()}}
  else{for(let k=0;k<5;k++){c.fillStyle='rgba(253,224,71,.6)';c.beginPath();c.arc(p.x-p.vx*k*1.3,p.y+Math.sin(T*20+k)*4,r*(1-k*.16),0,7);c.fill()}}c.restore()}
 function bar(c,f,x,flip){const w=250,h=18;c.save();c.translate(x,18);if(flip){c.translate(w,0);c.scale(-1,1)}
  c.fillStyle='rgba(0,0,0,.6)';c.beginPath();c.moveTo(0,0);c.lineTo(w,0);c.lineTo(w-10,h);c.lineTo(0,h);c.closePath();c.fill();
  c.fillStyle='#dc2626';c.fillRect(3,3,(w-16)*f.dhp/100,h-6);const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#fef08a');g.addColorStop(1,f.hp<30?'#ef4444':'#22c55e');c.fillStyle=g;c.fillRect(3,3,(w-16)*f.hp/100,h-6);
  c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(0,0);c.lineTo(w,0);c.lineTo(w-10,h);c.lineTo(0,h);c.closePath();c.stroke();
  c.fillStyle='rgba(0,0,0,.6)';c.fillRect(0,h+5,160,7);const full=f.en>=50;c.fillStyle=full?(Math.floor(st.time*8)%2?f.c.glow:'#fff'):'#6366f1';c.fillRect(1,h+6,158*f.en/100,5);c.fillStyle='rgba(255,255,255,.6)';c.fillRect(79,h+5,1.5,7);c.restore()}
 return{id:'fight',name:'NEON CLASH',th:'ต่อสู้ 1v1 (เล่น 2 คนได้)',keys:'P1: A D เดิน W กระโดด S ย่อ/ถอยหลัง=กัน F ต่อย G เตะ H ท่าพิเศษ · P2: ลูกศร , . /',res:[W,H],hd:1,
  pad:[['◀','ArrowLeft'],['▲','ArrowUp'],['▼','ArrowDown'],['▶','ArrowRight'],['👊','KeyJ','ab'],['🦵','KeyK','ab'],['🔥','KeyL','ab'],['START','Enter']],
  init(){st={ph:'title',sel:0,t:0,time:0,parts:[],rings:[],pops:[],f:null}},two(){this.init();st.sel=1},p2:{KeyA:'ArrowLeft',KeyD:'ArrowRight',KeyS:'ArrowDown',KeyW:'ArrowUp',KeyF:'Comma',KeyG:'Period',KeyH:'Slash',KeyJ:'Comma',KeyK:'Period',KeyL:'Slash'},p1:{ArrowLeft:'KeyA',ArrowRight:'KeyD',ArrowDown:'KeyS',ArrowUp:'KeyW',KeyJ:'KeyF',KeyK:'KeyG',KeyL:'KeyH',Comma:'KeyF',Period:'KeyG',Slash:'KeyH'},
  update(dt){st.time+=dt;if(st.ph=='title'){st.t+=dt;if(edge(pressed,['ArrowUp','ArrowDown','KeyW','KeyS'])){st.sel=1-st.sel;sfx(660,.05)}if(edge(pressed,['Enter','Space'])&&st.t>.3)startMatch(st.sel==0);return}
   if(st.ph=='end'){st.t+=dt;const [A,B]=st.f;[A,B].forEach((f,i)=>{f.pose=lerpP(f.pose,i==st.winner?PO.win:PO.ko,.1)});if(st.t>1.5&&edge(pressed,['Enter']))st={ph:'title',sel:st.cpu?0:1,t:0,time:0,parts:[],rings:[],pops:[]};return}
   if(st.hitstop>0){st.hitstop--;return}
   const sdt=dt*st.slow;st.acc=(st.acc||0)+st.slow;if(st.acc<1)return;st.acc-=1;
   const [A,B]=st.f;if(st.intro>0){st.intro-=dt;if(st.intro<=0)sfx(880,.3,'square',.1,1.5)}
   update(A,B,sdt);update(B,A,sdt);checkHits();
   if(st.intro<=0&&st.koT<=0){st.timer-=dt;if(st.timer<=0){st.timer=0;st.koT=2.5;st.msg='TIME'}}
   if(st.koT>0){st.koT-=dt/Math.max(st.slow,.25)*st.slow;st.slow=Math.min(1,st.slow+dt*.5);if(st.koT<=0)endRound()}
   st.shake*=.86;st.flash=Math.max(0,st.flash-dt*1.5);
   st.parts.forEach(p=>{p.x+=p.vx;p.y+=p.vy;if(p.dust){p.vx*=.95}else{p.vy+=.15;p.vx*=.96}p.life-=dt});st.parts=st.parts.filter(p=>p.life>0);
   st.rings.forEach(r=>{r.r+=4;r.life-=dt});st.rings=st.rings.filter(r=>r.life>0);st.pops.forEach(p=>{p.life-=dt;p.y-=.6});st.pops=st.pops.filter(p=>p.life>0)},
  draw(c,T){st.time=st.time||T;c.save();if(st.shake>.5)c.translate(RR(-1,1)*st.shake,RR(-1,1)*st.shake);stage(c,T);
   if(st.ph=='title'){c.restore();c.fillStyle='rgba(10,5,25,.45)';c.fillRect(0,0,W,H);
    const demo=[mk(0,0),mk(1,1)];demo[0].x=70;demo[1].x=570;demo.forEach(f=>{f.pose=target(f);if(Math.sin(T*2+f.i*2)>.7){f.pose=PO[f.i?'kick':'punch']}fighter(c,f,T)});
    tx(c,'NEON CLASH',W/2,70,58,'#fff','center',{glow:'#ec4899',blur:30,stroke:'#3b0764',sw:8});tx(c,'เกมต่อสู้ 1 ต่อ 1',W/2,112,18,'#fbcfe8');
    ['1P  vs  CPU','2P  VERSUS (2 คนคีย์บอร์ดเดียว)'].forEach((s,i)=>{const on=st.sel==i;c.fillStyle=on?'rgba(236,72,153,.3)':'rgba(0,0,0,.35)';c.fillRect(W/2-170,150+i*48,340,38);if(on){c.strokeStyle='#f9a8d4';c.lineWidth=2;c.strokeRect(W/2-170,150+i*48,340,38)}tx(c,(on?'▶ ':'')+s,W/2,169+i*48,18,on?'#fff':'#cbd5e1')});
    tx(c,'P1  A D เดิน · W กระโดด · S ย่อ · F ต่อย · G เตะ · H ท่าพิเศษ',W/2,268,13,'#fca5a5');tx(c,'P2  ← → เดิน · ↑ กระโดด · ↓ ย่อ · , ต่อย · . เตะ · / ท่าพิเศษ',W/2,288,13,'#93c5fd');
    tx(c,'กดเดินถอยหลังเพื่อกันการโจมตี · ท่าพิเศษใช้พลังครึ่งหลอด',W/2,310,12,'#e9d5ff');if(Math.floor(T*2.5)%2==0)tx(c,'กด ENTER เพื่อเริ่ม',W/2,338,16,'#fde047');return}
   const [A,B]=st.f;
   c.save();c.translate(0,GY*2);c.scale(1,-1);c.globalAlpha=.16;[A,B].forEach(f=>fighter(c,f,T,1));c.restore();
   [A,B].sort((a,b)=>(a.atk?1:0)-(b.atk?1:0)).forEach(f=>fighter(c,f,T));st.proj.forEach(p=>proj(c,p,T));
   c.save();c.globalCompositeOperation='lighter';st.parts.forEach(p=>{c.globalAlpha=Math.min(1,p.life*2);if(p.line){c.strokeStyle=p.col;c.lineWidth=p.s*.7;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*2.5,p.y-p.vy*2.5);c.stroke()}else{c.fillStyle=p.col;c.beginPath();c.arc(p.x,p.y,p.s,0,7);c.fill()}});
   st.rings.forEach(r=>{c.globalAlpha=r.life*3;c.strokeStyle=r.col;c.lineWidth=3;c.beginPath();c.arc(r.x,r.y,r.r,0,7);c.stroke()});c.restore();
   c.restore();
   bar(c,A,16,false);bar(c,B,W-16-250,true);tx(c,A.c.name,20,58,14,'#fff','left',{stroke:'#000',sw:4});tx(c,B.c.name+(st.cpu?' (CPU)':''),W-20,58,14,'#fff','right',{stroke:'#000',sw:4});
   for(let i=0;i<2;i++){c.fillStyle=st.wins[0]>i?'#fde047':'rgba(255,255,255,.25)';c.beginPath();c.arc(276-i*16,62,5,0,7);c.fill();c.fillStyle=st.wins[1]>i?'#fde047':'rgba(255,255,255,.25)';c.beginPath();c.arc(W-276+i*16,62,5,0,7);c.fill()}
   c.fillStyle='rgba(0,0,0,.6)';c.fillRect(W/2-28,10,56,40);tx(c,String(Math.ceil(st.timer)),W/2,31,28,st.timer<10?'#f87171':'#fff');
   st.pops.forEach(p=>tx(c,p.t,p.x,p.y,p.big?26:18,p.col,'center',{stroke:'#000',sw:4,glow:p.big?'#f59e0b':null}));
   if(st.intro>0)tx(c,st.intro>.7?'ROUND '+st.round:'FIGHT!',W/2,H/2-20,st.intro>.7?54:72,st.intro>.7?'#fff':'#fde047','center',{glow:'#ec4899',blur:30,stroke:'#000',sw:8});
   if(st.koT>0&&(A.ko||B.ko||st.msg)){const k=Math.min(1,(3.2-st.koT)*3);tx(c,st.msg||'K.O.',W/2,H/2-20,60+40*k,'#ef4444','center',{glow:'#f97316',blur:40,stroke:'#fff',sw:6})}
   if(st.flash>0){c.fillStyle=`rgba(255,255,255,${st.flash*.7})`;c.fillRect(0,0,W,H)}
   if(st.ph=='end'){c.fillStyle='rgba(0,0,0,.5)';c.fillRect(0,0,W,H);const w=st.f[st.winner];tx(c,w.c.name+' WINS!',W/2,H/2-30,58,w.c.band,'center',{glow:w.c.glow,blur:40,stroke:'#000',sw:8});
    tx(c,st.cpu?(st.winner==0?'คุณชนะ CPU!':'แพ้ CPU ลองใหม่นะ'):`PLAYER ${st.winner+1} ชนะ`,W/2,H/2+20,20);if(st.t>1.5&&Math.floor(T*2.5)%2==0)tx(c,'กด ENTER',W/2,H-40,18,'#fde047')}},
  attract(c,T){const s0=st;st={f:null,time:T};stage(c,T);const d=[mk(0,0),mk(1,1)];d[0].x=90;d[1].x=170;d.forEach(f=>{f.pose=Math.sin(T*3+f.i*3)>.6?PO[f.i?'kick':'punch']:target(f)});
   c.save();c.translate(0,-40);d.forEach(f=>fighter(c,f,T));c.restore();tx(c,'NEON',128,50,30,'#fff','center',{glow:'#ec4899'});tx(c,'CLASH',128,84,30,'#f472b6','center',{glow:'#ec4899'});if(Math.floor(T*2.5)%2==0)tx(c,'1P / 2P',128,200,16,'#fde047');st=s0}}});
})();
