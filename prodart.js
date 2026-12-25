/* prodart.js — ลายกล่องและรูปทรงสินค้าทุกร้าน (วาดด้วยโค้ดทั้งหมด ยี่ห้อแต่งขึ้นเอง) โหลดก่อน shop.js
   One atlas per trade, 8 products across. Each product owns a front (192×240), a side (96×160) and a top (96×160).
   ProdArt.canvas(kind,list) paints the atlas, ProdArt.geo(w,h,d,cell,shape,axis) builds the matching shape. */
const ProdArt=(()=>{
const CW=192,FH=240,AH=400,N=8,FT='"Sign Mitr","Noto Sans Thai",sans-serif';
const FONT={it:['italic bold','"Sign Kanit"'],phone:['italic bold','"Sign Kanit"'],game:['italic bold','"Sign Kanit"'],pharm:['bold','"Sign Prompt"'],copy:['bold','"Sign Prompt"'],book:['bold','"Sign Pridi"'],bake:['','"Sign Itim"'],ice:['','"Sign Itim"'],flower:['','"Sign Itim"'],mart:['bold','"Sign Mitr"']};
const BRAND={it:'VOLTRA',phone:'MOBIO',game:'PIXELON',pharm:'HAPPYCARE',copy:'PAPERLY',bake:'OVENLY',ice:'SNOWIE',mart:'DAYMART',book:'',flower:''};
const shade=(h,d)=>{let s=h.slice(1);if(s.length==3)s=[...s].map(a=>a+a).join('');const n=parseInt(s,16),f=v=>Math.max(0,Math.min(255,Math.round(v+d)));return '#'+((f(n>>16)<<16)|(f(n>>8&255)<<8)|f(n&255)).toString(16).padStart(6,'0')};
const lum=h=>{const n=parseInt(shade(h,0).slice(1),16);return((n>>16)*.3+(n>>8&255)*.59+(n&255)*.11)/255};
let c;   /* the canvas being painted */
const R=(f,x,y,w,h,r=4)=>{r=Math.min(r,w/2,h/2);c.fillStyle=f;c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.fill()},
 E=(f,x,y,a,b=a,t=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,t,0,7);c.fill()},
 path=p=>{c.beginPath();for(let i=0;i<p.length;i+=2)i?c.lineTo(p[i],p[i+1]):c.moveTo(p[0],p[1])},
 P=(f,...p)=>{c.fillStyle=f;path(p);c.closePath();c.fill()},
 L=(f,w,...p)=>{c.strokeStyle=f;c.lineWidth=w;c.lineCap=c.lineJoin='round';path(p);c.stroke()},
 A=(f,w,x,y,r,a=0,b=6.3)=>{c.strokeStyle=f;c.lineWidth=w;c.lineCap='round';c.beginPath();c.arc(x,y,r,a,b);c.stroke()},
 Q=(f,w,...p)=>{c.strokeStyle=f;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(p[0],p[1]);c.bezierCurveTo(...p.slice(2));c.stroke()},
 V=(a,b,y0=-45,y1=45)=>{const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g},
 RGB=()=>{const g=c.createLinearGradient(-45,0,45,0);['#ff4d8d','#ffb347','#4dffb8','#4db8ff','#b04dff'].forEach((k,i)=>g.addColorStop(i/4,k));return g},
 bolt=(x,y,k,f)=>P(f,x+2*k,y-12*k,x-8*k,y+3*k,x-1*k,y+3*k,x-3*k,y+13*k,x+8*k,y-3*k,x+1*k,y-3*k);
/* the picture on each pack: drawn around 0,0 inside about ±45. a = the pack's accent colour */
const petals=(f,n,r,s,m='#ffd93b')=>{for(let i=0;i<n;i++){const t=i*Math.PI*2/n;E(f,Math.cos(t)*r,Math.sin(t)*r,s*1.25,s*.75,t)}E(m,0,0,r*.55)};
const cone=(f,g)=>{P(V('#f0b35c','#c97b2a',0,48),-20,2,20,2,0,48);L('#b0651c',2,-12,4,6,30);L('#b0651c',2,12,4,-6,30);E(f,0,-10,25,22);E(g,-9,-18,8,5,-.5);R(f,-25,-4,50,10,5);E('#e11d48',4,-35,6)};
const ICON={
 it:[a=>{E(V('#4b5568','#171b26'),0,2,25,41);L('#0a0d14',2,0,-38,0,-6);R(RGB(),-4,-28,8,18,4);A(RGB(),3,0,4,31,.7,2.44);E('rgba(255,255,255,.22)',-11,-14,5,14,.25);E(a,0,24,5)},
  a=>{c.rotate(-.14);R(V('#3b4356','#151926',-22,24),-48,-22,96,46,6);for(let y=0;y<4;y++)for(let x=0;x<9;x++)if(y<3||x<2||x>6)R(['#ff6fae','#ffb86b','#7dffce','#6fc3ff','#c08bff'][(x+y)%5],-43+x*9.8,-17+y*9.7,7.6,7.4,1.5);R('#e9edf6',-23.5,12.1,46,7.4,2)},
  a=>{A('#39425a',9,0,2,33,Math.PI*1.02,Math.PI*1.98);A(a,2.5,0,2,38,Math.PI*1.1,Math.PI*1.9);[-1,1].forEach(k=>{R(V('#4a546e','#161b29'),k*33-11,-4,22,38,9);R(a,k*(k>0?1:1)*38-2.5,4,5,22,2.5)});Q('#39425a',4,-32,30,-30,44,-14,44,-6,42);E('#10141f',-4,42,6,4)},
  a=>{Q('#23293a',7,-30,-20,-20,48,22,-48,30,22);c.save();c.translate(-30,-26);R('#2f374c',-13,-8,26,20,4);R('#f2c14e',-9,-17,18,11,2);c.restore();c.save();c.translate(30,26);R('#2f374c',-13,-12,26,20,4);R('#f2c14e',-9,6,18,11,2);c.restore()},
  a=>{c.rotate(-.1);R(V('#36507f','#111a33'),-42,-27,84,54,5);R(V('#6fc3ff','#3056d3',-20,20),-34,-19,50,38,3);bolt(-9,0,1.2,'#fff');[0,1,2,3,4].forEach(i=>R('#f2c14e',24,-18+i*7.6,13,5,1));E('#8795b5',-37,-22,2);E('#8795b5',37,22,2)},
  a=>{R('#1a1f2e',-43,-43,86,86,10);[[-36,-36],[36,-36],[-36,36],[36,36]].forEach(p=>E('#59647f',...p,3));E('#0c0f18',0,0,38);A(RGB(),5,0,0,36);for(let i=0;i<9;i++){c.save();c.rotate(i*.698);P('rgba(214,222,255,.85)',5,-7,31,-13,29,5,9,5);c.restore()}E('#1a1f2e',0,0,12);A(RGB(),2.5,0,0,10)},
  a=>{R('#2a3144',-6,18,12,18,2);R(V('#59647f','#232a3b',30,44),-28,32,56,10,5);R(V('#4b5568','#161b29'),-40,-34,80,54,16);E('#0a0d16',0,-7,22);E('#2456d8',0,-7,16);E('#0a1030',0,-7,9);E('#d8f0ff',-6,-13,5);E('#ff4d5e',28,-24,3)},
  a=>{c.rotate(.5);R('#cfd6e4',-12,-46,24,26,2);R('#4a546e',-7,-40,5,7,1);R('#4a546e',2,-40,5,7,1);R(V('#ffd84d','#e09a1a',-20,40),-17,-20,34,62,7);R('rgba(255,255,255,.45)',-12,-15,6,48,3);E('#5a3c05',4,30,4);c.fillStyle='#5a3c05';c.font=`bold 14px ${FT}`;c.textAlign='center';c.fillText('64',4,8)}],
 phone:[a=>{R('#0a0d16',-24,-44,48,88,9);const g=c.createLinearGradient(-20,-40,20,40);g.addColorStop(0,'#7c5cff');g.addColorStop(.5,'#ff6fae');g.addColorStop(1,'#ffc66b');R(g,-21,-41,42,82,7);R('#0a0d16',-8,-38,16,5,3);[0,1,2,3,4,5].forEach(i=>R('rgba(255,255,255,.8)',-15+(i%3)*11,12+(i/3|0)*12,8,8,2.5))},
  a=>{R('rgba(255,255,255,.55)',-27,-46,54,92,12);A('#fff',0,0,0,1);c.strokeStyle='#fff';c.lineWidth=4;c.strokeRect(-24,-43,48,86);R('#3b4254',-19,-37,20,24,6);E('#0a0d16',-13,-30,4.5);E('#0a0d16',-5,-20,4.5);petals('#fff',6,10,6)},
  a=>{R(V('#ffffff','#cdd5e3'),-26,-22,52,58,11);R('#aab4c8',-14,-42,7,22,2);R('#aab4c8',7,-42,7,22,2);bolt(0,6,1.3,'#22c55e');R('#5b667f',-8,28,16,5,2.5)},
  a=>{R('#0a2540',-34,-36,40,76,7);c.save();c.translate(12,-4);c.rotate(.16);R('rgba(224,246,255,.78)',-20,-40,42,78,7);L('#fff',4,-10,-26,-2,-34);L('#fff',4,-12,-12,10,-34);c.restore();E('#ffd84d',28,28,14);c.fillStyle='#5a3c05';c.font=`bold 14px ${FT}`;c.textAlign='center';c.fillText('9H',28,33)},
  a=>{R(V('#f4f7fc','#b8c2d6'),-26,-44,52,88,10);[0,1,2,3].forEach(i=>E(i<3?'#22c55e':'#cbd3e0',-13+i*8.7,-33,2.8));bolt(0,4,1.9,'#22c55e');R('#5b667f',-9,38,18,4,2)},
  a=>{Q('#2b3347',7,-28,-28,40,-40,-40,40,26,26);[[-28,-30,-.6],[27,28,2.4]].forEach(([x,y,t])=>{c.save();c.translate(x,y);c.rotate(t);R('#2b3347',-9,-4,18,20,4);R('#d5dbe7',-7,-16,14,13,5);c.restore()})},
  a=>{R(V('#ffffff','#cfd6e6'),-34,2,68,38,17);L('#aab4c8',2,-33,16,33,16);E('#22c55e',0,27,3);[-1,1].forEach(k=>{R('#fff',k*17-5,-24,10,30,5);E(V('#fff','#d6dcea',-45,-15),k*17,-28,13,12);E('#39425a',k*20,-28,4,6)})},
  a=>{P(V('#dfe5f0','#97a3b8'),-30,42,30,42,14,20,-14,20);c.save();c.rotate(-.12);R('#0a0d16',-20,-46,42,74,7);R(V('#59d2ff','#5b5bf0',-42,24),-17,-43,36,68,5);P('#fff',-5,-20,-5,2,13,-9);c.restore();R('#7c879d',-24,26,48,6,3)}],
 game:[a=>{E('rgba(244,63,94,.35)',0,0,44);c.rotate(.7);P(V('#ffffff','#9fb0cf'),-6,14,-6,-36,0,-48,6,-36,6,14);L('#6d7d9e',1.5,0,-42,0,12);R('#f2c14e',-19,13,38,8,4);R('#7a3b12',-4,20,8,20,3);E('#f2c14e',0,43,6)},
  a=>{[[-34,-30],[30,-36],[36,10],[-38,18],[-14,-42]].forEach(p=>E('#fff',...p,1.8));A('#fbbf24',3,22,24,18,-.3,2.6);E('#818cf8',22,24,14);c.rotate(.5);P('#ff7a3d',-9,28,0,50,9,28);E(V('#fff','#b9c4e6'),0,-4,15,36);P('#f43f5e',-14,6,-27,30,-10,24);P('#f43f5e',14,6,27,30,10,24);E('#38bdf8',0,-13,7);A('#475577',2.5,0,-13,7)},
  a=>{E('#fde047',26,-28,12);E('#4ade80',-14,35,36,11);E('#22c55e',24,36,28,10);R('#dc2626',-32,-6,38,36,2);P('#7f1d1d',-38,-4,-13,-30,12,-4);R('#fff',-21,10,16,20,1);L('#dc2626',2,-21,10,-5,30);L('#dc2626',2,-5,10,-21,30);[18,28,38].forEach(x=>{L('#fef08a',3,x,34,x,14);E('#facc15',x,12,4,7)})},
  a=>{P('#475569',-50,46,50,46,14,-8,-14,-8);[0,1,2].forEach(i=>P('#fff',-2-i,40-i*16,2+i,40-i*16,2,32-i*16,-2,32-i*16));E('#fdba74',0,-22,20);c.translate(0,14);R('#111',-32,14,14,14,4);R('#111',18,14,14,14,4);R(V('#ff5a4d','#a51515',-10,24),-34,0,68,22,8);P('#ef4444',-24,2,-15,-15,15,-15,24,2);P('#1e293b',-18,1,-11,-11,11,-11,18,1);E('#fef9c3',-24,10,5);E('#fef9c3',24,10,5)},
  a=>{E('rgba(0,0,0,.25)',2,42,30,6);E(V('#fff','#cbd5e1'),0,0,38);const pt=(r,t)=>[Math.cos(t)*r,Math.sin(t)*r];P('#1e293b',...[0,1,2,3,4].flatMap(i=>pt(14,i*1.2566-1.57)));for(let i=0;i<5;i++){const t=i*1.2566-1.57;L('#1e293b',2.5,...pt(14,t),...pt(27,t));P('#1e293b',...pt(27,t),...pt(35,t-.32),...pt(38,t),...pt(35,t+.32))}},
  a=>{[['#f472b6',-36,-36],['#60a5fa',2,-36],['#facc15',-36,2],['#4ade80',2,2]].forEach(([f,x,y])=>R(f,x,y,35,35,5));E('#f472b6',2,-19,7);E('#60a5fa',19,2,7);E('#facc15',-18,-1,7);E('#4ade80',-1,19,7);E('rgba(255,255,255,.35)',-24,-26,7,4,-.6)},
  a=>{R(V('#5b6785','#1e2436',-24,30),-44,-22,88,40,20);E('#262d42',-32,20,14,22,.4);E('#262d42',32,20,14,22,-.4);R('#dbe2f2',-31,-9,18,6,2);R('#dbe2f2',-25,-15,6,18,2);[['#4ade80',24,5],['#f87171',32,-4],['#60a5fa',16,-4],['#facc15',24,-13]].forEach(([f,x,y])=>E(f,x,y,4.4));E('#0b0e18',-9,12,7);E('#0b0e18',9,12,7);E('#a5b4fc',0,-8,3.4)},
  a=>{c.rotate(-.12);R(V('#7c3aed','#db2777'),-44,-27,88,54,8);R('rgba(255,255,255,.25)',-44,-16,88,9,0);E('#ffd84d',22,8,14);A('#b7791f',2.5,22,8,10);c.fillStyle='#8a5a0a';c.font=`bold 17px ${FT}`;c.textAlign='center';c.fillText('฿',22,14);R('#fff',-36,2,30,5,2);R('#fff',-36,11,20,5,2)}],
 pharm:[a=>{[[-17,-10,-.5],[16,6,.4]].forEach(([x,y,t])=>{c.save();c.translate(x,y);c.rotate(t);E('rgba(0,0,0,.18)',2,4,24,15);E(V('#fff','#d5dbe7',-14,14),0,0,24,15);L('#b8c0cf',2,0,-13,0,13);c.restore()})},
  a=>{E(V('#ffb02e','#f07800'),0,4,36);E('#ffe0a3',0,4,29);for(let i=0;i<8;i++){c.save();c.translate(0,4);c.rotate(i*.785);P('#ff9d1c',0,-3,-8,-24,8,-24);c.restore()}E('#3fa34d',14,-36,14,6,-.5)},
  a=>{R('#fff',-9,-44,18,14,3);P(V('#0fa56f','#065f46'),-22,-18,-10,-32,10,-32,22,-18,22,40,-22,40);R('#fff',-22,-6,44,30,0);R('#0f9d6a',-4,-3,8,24,1);R('#0f9d6a',-12,5,24,8,1);E('rgba(255,255,255,.35)',-15,-16,3,8)},
  a=>{A('#e2efff',4,-34,2,14,1.2,5.1);A('#e2efff',4,34,2,14,-1.9,1.9);P(V('#ffffff','#bcd8f5'),-34,-20,0,-28,34,-20,34,16,0,32,-34,16);[-8,2,12].forEach(y=>L('#93bfe6',2,-31,y,31,y))},
  a=>{[.75,-.75].forEach((t,i)=>{c.save();c.rotate(t);R(i?'#ffd9b0':'#f3b98a',-42,-13,84,26,13);R(i?'#ffeeda':'#ffd9b8',-14,-13,28,26,2);[-6,0,6].forEach(x=>[-6,0,6].forEach(y=>E('#c98b5c',x,y,1.3)));c.restore()})},
  a=>{R(V('#fff','#d9cff2'),-14,-4,28,48,8);R('#6d3fc0',-14,10,28,16,0);R(V('#8b5cf6','#4c1d95',-46,-4),-11,-44,22,42,8);E('#a7f3d0',26,-26,12,5,-.8);E('#6ee7b7',-27,-16,12,5,.7)},
  a=>{E('#38bdf8',0,12,29);P('#38bdf8',-24,-3,0,-46,24,-3);E('rgba(255,255,255,.55)',-11,14,6,11,.4);R('#fff',5,2,6,22,2);R('#fff',-3,10,22,6,2)},
  a=>{c.rotate(-.7);R(V('#fff','#e8dcc0',-10,10),-26,-9,52,18,4);[[-28,-9],[-28,9],[28,-9],[28,9]].forEach(p=>E('#fffaf0',...p,12))}],
 mart:[a=>{P(V('#5b1a12','#2a0805'),-22,-32,22,-32,16,42,-16,42);[[-8,-18],[7,-8],[-3,6],[8,20]].forEach(p=>{c.save();c.translate(...p);c.rotate(.4);R('rgba(255,255,255,.55)',-7,-7,14,14,3);c.restore()});R('rgba(255,255,255,.35)',-18,-32,6,68,3);L('#fff',5,6,-30,16,-48);E('#fff',0,-32,22,5)},
  a=>{E('#eafbd0',0,0,38);E('#84cc16',0,0,34);E('#ecfccb',0,0,29);for(let i=0;i<8;i++){c.save();c.rotate(i*.785);P('#a3e635',0,-4,-8,-25,8,-25);c.restore()}[[-32,26],[34,-22],[28,34]].forEach(p=>E('#fff',...p,4))},
  a=>{[[-16,-14,.5],[15,-8,-.4],[-4,16,.1]].forEach(([x,y,t])=>{E('#b45309',x+2,y+3,25,17,t);E(V('#ffd766','#f2a81d',-30,30),x,y,24,16,t);E('rgba(255,255,255,.35)',x-7,y-5,8,3,t);E('#b91c1c',x+8,y+4,1.8);E('#15803d',x-3,y+6,1.8)})},
  a=>{[-20,-8,4,16].forEach((x,i)=>Q('#ffe27a',5,x,0,x-14,-22,x+22,-26,x+6,-6));E('#dc2626',0,0,42,12);E('#ff8a3d',0,0,36,8);E('#fff',-12,-1,8,5);E('#facc15',-12,-1,4,3);E('#fb7185',14,-2,9,4,.4);P(V('#fff','#d4dae6',0,40),-42,2,42,2,24,40,-24,40);L('#b91c1c',4,-37,12,37,12);L('#8a5a2b',4,20,-6,44,-42);L('#8a5a2b',4,28,-6,50,-38)},
  a=>{E('#7dd3fc',0,12,28);P('#7dd3fc',-23,-3,0,-44,23,-3);E('#fff',-10,14,6,10,.4);Q('#1d4ed8',5,-44,36,-20,20,10,52,44,32)},
  a=>{E('#fff',0,4,34,32);E('#1f2937',-19,-12,13,10,.4);E('#1f2937',22,20,10,7,.2);E('#f8b4c4',0,20,20,12);E('#9d4c60',-7,20,3);E('#9d4c60',7,20,3);A('#1f2937',3,-12,1,5,Math.PI,0);A('#1f2937',3,12,1,5,Math.PI,0);P('#e6d5b0',-26,-24,-36,-42,-16,-31);P('#e6d5b0',26,-24,36,-42,16,-31)},
  a=>{E('#6b3b16',2,3,36);E(V('#dc9a55','#b06a2a'),0,0,35);[[-14,-12],[10,-18],[16,8],[-6,14],[-20,8],[2,-2]].forEach(p=>E('#3f1d0b',...p,5,4,.4));E('rgba(255,255,255,.25)',-12,-22,10,4,-.5)},
  a=>{c.fillStyle='#fff';c.beginPath();c.moveTo(0,-26);c.bezierCurveTo(-14,-42,-38,-32,-34,-6);c.bezierCurveTo(-32,12,-26,40,-16,40);c.bezierCurveTo(-8,40,-10,14,0,14);c.bezierCurveTo(10,14,8,40,16,40);c.bezierCurveTo(26,40,32,12,34,-6);c.bezierCurveTo(38,-32,14,-42,0,-26);c.fill();E('rgba(125,211,252,.7)',-20,-12,5,12,.2);P('#fde047',30,-44,33,-35,42,-32,33,-29,30,-20,27,-29,18,-32,27,-35)}],
 bake:[a=>{R('#8a4b16',-38,-18,76,52,10);E('#c67a30',-19,-16,22,17);E('#c67a30',19,-16,22,17);R('#ffe3b0',-32,-14,64,43,8);E('#ffe3b0',-17,-13,17,13);E('#ffe3b0',17,-13,17,13);[[-14,2],[10,-6],[16,14],[-6,18]].forEach(p=>E('#d9a55e',...p,3,2))},
  a=>{for(let i=-3;i<=3;i++){const t=i*.42,x=Math.sin(t)*36,y=22-Math.cos(t)*36;E(i%2?'#d98a33':'#f0ac50',x,y+6,13,21-Math.abs(i)*3.6,t)}E('rgba(255,255,255,.35)',-6,-18,9,3,-.2)},
  a=>{[[-17,-12,.6],[16,-6,-.5],[-2,20,1.2]].forEach(([x,y,t])=>{c.save();c.translate(x,y);c.rotate(t);E(V('#a5642a','#5a2d0c',-20,20),0,0,15,21);Q('#2f1504',3.5,0,-19,-9,-6,9,6,0,19);c.restore()})},
  a=>{P('#fff',-38,-2,38,-14,38,34,-38,34);P('#f9c9d8',-38,-2,38,-14,38,0,-38,10);R('#f3a6bd',-38,18,76,6,0);P('#fff3f7',-38,-2,6,-24,38,-14);E('#e11d48',2,-26,11,12);E('#16a34a',2,-37,9,3.5);[-3,4,1].forEach((x,i)=>E('#ffd6df',x,-28+i*5,1.2))},
  a=>{P(V('#fff','#d8e6c4',-10,40),-28,-12,28,-12,20,40,-20,40);E('#fff',0,-12,28,8);E('#84b53c',0,-12,24,6);A('#fff',6,31,8,11,-1.4,1.6);A('#bbd68a',3,-7,-32,7,1,4);A('#bbd68a',3,9,-32,7,1,4);c.save();c.translate(0,15);E('#5d9a24',0,0,12,6,-.6);c.restore()},
  a=>ICON.mart[6](a),
  a=>{P(V('#fff','#dfe6f0'),-18,-14,-10,-30,10,-30,18,-14,18,42,-18,42);R('#38bdf8',-12,-42,24,13,3);R('#7dd3fc',-18,2,36,22,0);E('#fff',-6,13,6);E('#fff',6,12,8);E('#1f2937',7,11,3)},
  a=>{c.rotate(-.18);R('#fcd34d',-30,-4,60,46,4);R(V('#8a4a20','#4a2109'),-28,-42,56,60,3);for(let y=0;y<3;y++)for(let x=0;x<3;x++){R('#a35c2c',-25+x*17.5,-39+y*18,15,15,2);R('#6d3513',-22+x*17.5,-36+y*18,10,10,1)}}],
 copy:[a=>{[8,4,0].forEach(k=>{c.save();c.rotate(k*.02);R(k?'#c9d3e4':'#f7f9fd',-28+k,-40+k,56,78,2);c.restore()});c.fillStyle='#1d4ed8';c.font=`bold 27px ${FT}`;c.textAlign='center';c.fillText('A4',0,6);[16,23].forEach(y=>R('#c4d0e6',-18,y,36,3,1))},
  a=>{R(V('#4a546e','#10141f'),-32,-32,64,66,6);R('#fff',-24,-14,48,28,3);E('#0f172a',0,2,7);P('#0f172a',-6,0,0,-12,6,0);R('#f2c14e',-20,34,40,6,1);[['#06b6d4',-14],['#ec4899',0],['#facc15',14]].forEach(([f,x])=>E(f,x,-23,4))},
  a=>{R('#b7791f',-40,-30,38,20,5);R('#fff',-32,-24,66,50,2);[-14,-6,2].forEach(y=>R('#d3dbea',-24,y,48,3,1));P(V('#ffc83d','#e08a00',-14,36),-42,-10,42,-10,36,36,-36,36)},
  a=>{[['#dc2626',-.5,-15],['#2563eb',-.1,0],['#16a34a',.3,15]].forEach(([f,t,x])=>{c.save();c.translate(x,0);c.rotate(t);R(f,-6,-40,12,56,4);P('#e2e8f0',-6,16,6,16,1.5,34,-1.5,34);L('#1e293b',2,0,34,0,38);R('#fff',2,-34,3,28,1.5);c.restore()})},
  a=>{R(V('#e8c48a','#c0935a',-30,30),-42,-28,84,56,4);P('#d6ab6e',-42,-28,42,-28,0,8);L('#a8763b',2,-42,-28,0,8,42,-28);E('#b91c1c',0,8,8);E('#ef4444',-1,7,5)},
  a=>{R(V('#22c55e','#15803d'),-28,-40,62,80,5);R('#fff',-14,-26,38,24,3);[-19,-12].forEach(y=>R('#a3b1c6',-8,y,26,3,1));for(let y=-33;y<=33;y+=11){A('#cbd5e1',3.5,-29,y,5,1.6,4.8);E('#0f3d1e',-22,y,2)}},
  a=>{[['#facc15',-16,-14,20],['#38bdf8',18,-12,17],['#a3e635',4,18,20]].forEach(([f,x,y,r],i)=>{E('#fff',x,y,r+4);E(f,x,y,r);E('#1e293b',x-6,y-4,2.4);E('#1e293b',x+6,y-4,2.4);A('#1e293b',2.5,x,y+1,7,.3,2.8)})},
  a=>{R('#334155',-42,24,84,10,4);P(V('#f43f5e','#9f1239',-20,20),-42,4,30,-26,42,-18,40,-4,-36,18);R('#cbd5e1',28,14,12,10,1);[0,1,2].forEach(i=>{c.strokeStyle='#64748b';c.lineWidth=2.5;c.strokeRect(-24+i*16,-38,11,9)})}],
 ice:[a=>cone('#ff8fb3','#ffd1df'),a=>cone('#fff3c4','#fffdf2'),a=>cone('#7a4220','#b5774a'),a=>{cone('#9be8c0','#dcfcec');[[-10,-4],[6,-16],[12,-3],[-2,-24]].forEach(p=>E('#4a2109',...p,3))},
  a=>{R('#d9a55e',-5,18,10,28,4);R(V('#7dd3fc','#2563eb',-44,24),-19,-44,38,66,18);R('rgba(255,255,255,.5)',-11,-34,6,42,3)},a=>{cone('#ffb02e','#ffe0a3')},a=>cone('#a78bfa','#ddd6fe'),
  a=>{[-22,0,22].forEach((x,i)=>{c.save();c.translate(x,i==1?-4:4);c.scale(.62,.8);cone(['#ff8fb3','#fff3c4','#9be8c0'][i],'rgba(255,255,255,.6)');c.restore()})}],
 flower:Array(7).fill(a=>petals(a,8,20,14)).concat(a=>{E('#6b3b16',0,24,38,16);E('#8a4b1d',0,18,34,13);L('#16a34a',5,0,14,0,-16);E('#4ade80',-13,-22,15,8,.5);E('#22c55e',13,-28,15,8,-.5)}),
 book:[a=>{R('#0b1020',-34,-30,68,46,4);R(V('#38bdf8','#6366f1',-28,14),-30,-26,60,38,2);R('#fde68a',-10,16,20,8,0);R('#fde68a',-22,24,44,5,2)},a=>{[-24,-8,8,24].forEach(x=>{R('#f2c14e',x-3,-42,6,84,1);R('#f2c14e',-42,x-3,84,6,1)});R('#0f172a',-32,-32,64,64,6);R('#64748b',-22,-22,44,44,4)},
  a=>{E('#fff',-14,-10,18);E('#fff',14,-10,18);P('#fff',-31,-3,31,-3,0,38)},a=>{P('#ef4444',0,-46,12,-20,42,-28,24,0,42,28,12,20,0,46,-12,20,-42,28,-24,0,-42,-28,-12,-20);E('#fff',0,0,20);E('#111',-7,-4,3);E('#111',7,-4,3);A('#111',3,0,2,9,.2,2.9)},
  a=>{P('#fff',-42,-26,0,-16,0,34,-42,24);P('#d1fae5',42,-26,0,-16,0,34,42,24);[-12,-2,8].forEach(y=>{L('#6b9c86',2.5,-34,y-2,-8,y+4);L('#6b9c86',2.5,34,y-2,8,y+4)})},a=>{L('#22d3ee',8,-16,-24,-40,0,-16,24);L('#22d3ee',8,16,-24,40,0,16,24);L('#fff',6,7,-32,-7,32)},
  a=>{P('#ffe3b0',-42,-18,0,-42,42,-18);R('#ffe3b0',-40,30,80,9,1);[-30,-10,10,30].forEach(x=>R('#ffe3b0',x-5,-14,10,42,1))},a=>{E('#fff',0,10,42,12);E('#1f2937',0,4,34,18);E('#fbbf24',0,0,27,11);E('#fff',-6,0,13,7);E('#f97316',-6,-1,5);[-14,4,20].forEach(x=>Q('rgba(255,255,255,.8)',3.5,x,-18,x-10,-28,x+10,-34,x,-44))}]};
const font=(k,px)=>`${FONT[k][0]} ${px}px ${FONT[k][1]},${FT}`;
const fit=(k,t,px,max)=>{c.font=font(k,px);const w=c.measureText(t).width;if(w>max)c.font=font(k,Math.floor(px*max/w))};
const text=(k,t,x,y,px,max,f)=>{c.fillStyle=f;c.textAlign='center';c.textBaseline='middle';fit(k,t,px,max);c.fillText(t,x,y)};
const icon=(k,i,a,x,y,z)=>{c.save();c.translate(x,y);c.scale(z,z);ICON[k][i](a);c.restore()};
const clip=(x,y,w,h,fn)=>{c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);fn(w,h);c.restore()};
const grad=(bg,x,y,w,h,a=26,b=-34)=>{const g=c.createLinearGradient(x,y,x+w*.6,y+h);g.addColorStop(0,shade(bg,a));g.addColorStop(1,shade(bg,b));c.fillStyle=g;c.fillRect(x,y,w,h)};
const edges=(w,h)=>{c.fillStyle='rgba(255,255,255,.35)';c.fillRect(0,0,w,3);c.fillRect(0,0,3,h);c.fillStyle='rgba(0,0,0,.28)';c.fillRect(0,h-3,w,3);c.fillRect(w-3,0,3,h)};
const bars=(x,y,w,h)=>{R('#fff',x-3,y-3,w+6,h+6,2);c.fillStyle='#111';for(let q=x,i=0;q<x+w-2;i++){const t=1+(i*7%3);c.fillRect(q,y,t,h);q+=t+1.5+(i*5%2)}};
/* near-white packs burn out under the shop lamps: tint them with their own accent */
const pale=(bg,fg)=>{if(lum(bg)<.8)return bg;const a=parseInt(shade(bg,0).slice(1),16),b=parseInt(shade(fg,0).slice(1),16),m=q=>Math.round((a>>q&255)*.76+(b>>q&255)*.24);return '#'+((m(16)<<16)|(m(8)<<8)|m(0)).toString(16).padStart(6,'0')};
function front(k,i,[bg0,fg,ti,sub,sh],W,H){const bg=pale(bg0,fg),light=lum(bg)>.55;
 if(sh=='book'){[0,1,2,3].forEach(j=>{const w=W/4;c.save();c.translate(j*w,0);grad(shade(bg,[0,-26,16,-12][j]),0,0,w,H,18,-20);c.fillStyle='rgba(0,0,0,.3)';c.fillRect(0,0,3,H);c.fillRect(w-3,0,3,H);c.fillStyle='rgba(255,255,255,.22)';c.fillRect(8,0,5,H);
   c.fillStyle=fg;[16,22,H-24,H-18].forEach(y=>c.fillRect(3,y,w-6,2.5));c.save();c.translate(w/2,H*.44);c.rotate(-Math.PI/2);text(k,ti,0,2,26,H-104,fg);c.restore();icon(k,i,fg,w/2,H-46,.34);c.restore()});return}
 grad(bg,0,0,W,H);
 /* accent shape behind the picture */
 c.save();c.globalAlpha=light?.16:.24;const v=i%4;
 if(v==0)P(fg,W*.55,0,W,0,W,H*.72,W*.1,H*.72);else if(v==1){E(fg,W/2,H*.41,78);c.globalAlpha*=.8;E(fg,W/2,H*.41,96)}else if(v==2){for(let q=0;q<14;q++){const t=q*Math.PI/7;P(fg,W/2,H*.41,W/2+Math.cos(t)*260,H*.41+Math.sin(t)*260,W/2+Math.cos(t+.22)*260,H*.41+Math.sin(t+.22)*260)}}else{c.fillStyle=fg;c.beginPath();c.moveTo(0,H*.36);c.bezierCurveTo(W*.35,H*.12,W*.6,H*.62,W,H*.3);c.lineTo(W,H*.7);c.lineTo(0,H*.7);c.fill()}
 c.restore();
 const g=c.createRadialGradient(W/2,H*.41,4,W/2,H*.41,82);g.addColorStop(0,'rgba(255,255,255,.6)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,W,H*.8);
 const wrap=/can|cup|bottle/.test(sh),z=wrap?.92:1.36;
 c.save();c.shadowColor='rgba(0,0,0,.35)';c.shadowBlur=9;c.shadowOffsetY=5;icon(k,i,fg,W/2,H*.42,z);c.restore();
 /* title plate, detail pill, brand line */
 P(fg,0,H*.71,W,H*.665,W,H*.685,0,H*.73);c.fillStyle=light?'rgba(255,255,255,.35)':'rgba(0,0,0,.28)';P(c.fillStyle,0,H*.73,W,H*.685,W,H,0,H);
 text(k,ti,W/2,H*.8,34,wrap?W*.6:W-24,fg);
 if(sub){c.font=font(k,16);const pw=Math.min(W-30,c.measureText(sub).width+24);R(fg,W/2-pw/2,H*.885,pw,21,10);text(k,sub,W/2,H*.885+11.5,16,pw-14,bg)}
 if(BRAND[k]&&!wrap&&sh!='game'){R(fg,10,11,9,14,2);R(fg,21,11,4,14,1);c.save();c.textAlign='left';c.textBaseline='middle';c.fillStyle=fg;c.font=font(k,14);c.fillText(BRAND[k],30,19);c.restore();
  if(i%3==0){P('#ffcf33',W-20,8,W-15,15,W-7,14,W-9,22,W-3,28,W-11,31,W-13,39,W-20,35,W-27,39,W-29,31,W-37,28,W-31,22,W-33,14,W-25,15);text(k,'NEW',W-20,24,10,24,'#7a2e00')}}
 if(sh=='bag'){c.fillStyle='rgba(255,255,255,.3)';for(let y=2;y<12;y+=4)c.fillRect(0,y,W,1.6);for(let y=H-11;y<H;y+=4)c.fillRect(0,y,W,1.6);R('rgba(255,255,255,.2)',12,24,12,H-60,6)}
 else if(sh=='can'){c.fillStyle='#d5dbe6';c.fillRect(0,0,W,8);c.fillRect(0,H-8,W,8)}
 else if(sh=='game'){c.fillStyle='rgba(255,255,255,.9)';c.fillRect(0,0,W,30);text(k,BRAND[k]+' · '+sub,W/2,16,15,W-16,'#111827')}
 if(!wrap&&sh!='bag')edges(W,H)}
function side(k,i,[bg0,fg,ti,sub,sh],W,H){const bg=pale(bg0,fg);
 if(sh=='book'){grad(bg,0,0,W,H);c.strokeStyle=fg;c.lineWidth=2;c.strokeRect(6,6,W-12,H-12);icon(k,i,fg,W/2,H*.4,.72);text(k,ti,W/2,H*.78,19,W-18,fg);edges(W,H);return}
 if(sh=='flower'||sh=='plant'){['#c2673a','#3f9142',fg,'#ffd23f'].forEach((f,j)=>{c.fillStyle=f;c.fillRect(0,j*H/4,W,H/4)});return}   /* plain colours for the 3D plant */
 grad(shade(bg,-14),0,0,W,H,14,-24);if(/can|cup|bottle/.test(sh))return;
 c.fillStyle=fg;c.globalAlpha=.9;c.fillRect(0,0,W,20);c.globalAlpha=1;text(k,BRAND[k],W/2,11,12,W-12,bg);
 icon(k,i,fg,W/2,52,.5);text(k,ti,W/2,92,17,W-14,fg);c.globalAlpha=.75;[106,112,118].forEach((y,j)=>{c.fillStyle=fg;c.fillRect(14,y,W-28-j*12,2.4)});c.globalAlpha=1;bars(24,131,W-48,17);edges(W,H)}
function top(k,i,[bg0,fg,ti,sub,sh],W,H){const bg=pale(bg0,fg);
 if(sh=='book'){c.fillStyle='#f3ead2';c.fillRect(0,0,W,H);c.fillStyle='rgba(120,90,40,.25)';for(let x=0;x<W;x+=4)c.fillRect(x,0,1.4,H);return}
 if(sh=='can'){c.fillStyle='#c5ccd9';c.fillRect(0,0,W,H);A('#8f9ab0',4,W/2,H/2,38);E('#9aa5ba',W/2,H/2,12,20);E('#5d6880',W/2,H/2+30,9,12);return}
 if(sh=='bottle'||sh=='cup'){c.fillStyle=sh=='cup'?shade(bg,34):fg;c.fillRect(0,0,W,H);return}
 grad(shade(bg,18),0,0,W,H,20,-12);c.fillStyle='rgba(0,0,0,.14)';c.fillRect(0,H/2-1,W,2);c.fillStyle='rgba(255,255,255,.3)';c.fillRect(W*.36,0,W*.28,H);c.fillStyle=fg;c.fillRect(0,0,W,7);c.fillRect(0,H-7,W,7);edges(W,H)}
function canvas(k,list,scale=1){const cv=document.createElement('canvas');cv.width=CW*N*scale;cv.height=AH*scale;c=cv.getContext('2d');c.scale(scale,scale);
 list.forEach((it,i)=>{clip(i*CW,0,CW,FH,(w,h)=>front(k,i,it,w,h));clip(i*CW,FH,96,160,(w,h)=>side(k,i,it,w,h));clip(i*CW+96,FH,96,160,(w,h)=>top(k,i,it,w,h))});return cv}
/* ---- shapes ---- */
const rect={f:[0,0,CW,FH],s:[0,FH,96,160],t:[96,FH,96,160]};
const sub=(r,x,y,w,h)=>{const [X,Y,Wd,Hd]=rect[r];return[X+x*Wd,Y+y*Hd,w*Wd,h*Hd]};
/* move a geometry's 0..1 uv into one area of the atlas (from vertex a to b) */
const uvTo=(g,cell,[x,y,w,h],a=0,b)=>{const u=g.attributes.uv,p=1.2;for(let i=a;i<(b==null?u.count:b);i++)u.setXY(i,(cell*CW+x+p+u.getX(i)*(w-2*p))/(CW*N),1-(y+p+(1-u.getY(i))*(h-2*p))/AH);return g};
const box=(w,h,d,cell,F=rect.f,S=rect.s,T=rect.t,...seg)=>{const g=new THREE.HardBox(w,h,d,...seg),n=g.groups.map(q=>{const ix=g.index.array.slice(q.start,q.start+q.count);return[Math.min(...ix),Math.max(...ix)+1]});[S,S,T,T,F,F].forEach((r,i)=>uvTo(g,cell,r,...n[i]));return g};
const drum=(r1,r0,h,y,cell,r)=>[-1,1].map(s=>uvTo(new THREE.CylinderGeometry(r1,r0,h,6,1,true,s*Math.PI/2,Math.PI),cell,r).translate(0,y,0));   /* two halves, so the label is whole on both sides */
const lid=(r,y,cell,a)=>uvTo(new THREE.CircleGeometry(r,12),cell,a).rotateX(-Math.PI/2).translate(0,y,0);
const join=L=>{const o={position:[],normal:[],uv:[]};L.forEach(g=>{const q=g.index?g.toNonIndexed():g;for(const n in o)o[n].push(...q.attributes[n].array)});const g=new THREE.BufferGeometry();for(const n in o)g.setAttribute(n,new THREE.Float32BufferAttribute(o[n],n=='uv'?2:3));return g};
const TALL={can:.74,cup:.7,pill:.62,flower:1,plant:1,bottle:1,bag:.96,game:.98,case:.9};
/* w,h,d as asked for by the shelf; the goods stand on the same base line. axis 'x' = the shelf is seen along x */
/* the same few shapes fill every shelf in town: sizes to the nearest centimetre, each made once */
const made_={};function geo(w,h,d,cell,sh,axis){const cm=v=>v<.07?v:Math.round(v*100)/100;w=cm(w);h=cm(h);d=cm(d);const k=[w,h,d,cell,sh,axis].join();return made_[k]||(made_[k]=shape(w,h,d,cell,sh,axis))}
function shape(w,h,d,cell,sh,axis){if(axis=='x')[w,d]=[d,w];const h0=h,flat=d<.07;if(!flat)h*=TALL[sh]||[1,.84,.7,.93][cell%4];const r=Math.min(w,d)/2;let g;
 if(flat)g=sh=='book'?box(w,h,d,cell,rect.s,rect.t,rect.t):box(w,h,d,cell);
 else if(sh=='can')g=join([...drum(r*.86,r*.86,h,0,cell,rect.f),lid(r*.8,h/2,cell,rect.t)]);
 else if(sh=='cup')g=join([...drum(r*.98,r*.72,h*.9,-h*.05,cell,rect.f),...drum(r,r,h*.1,h*.45,cell,rect.t),lid(r,h/2,cell,rect.t)]);
 else if(sh=='bottle')g=join([...drum(r*.8,r*.8,h*.68,-h*.16,cell,rect.f),...drum(r*.3,r*.8,h*.16,h*.26,cell,rect.s),...drum(r*.34,r*.34,h*.16,h*.42,cell,rect.t),lid(r*.34,h/2,cell,rect.t)]);
 else if(sh=='bag'){g=box(w,h,d*.8,cell,rect.f,rect.s,rect.t,1,5,1);const p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)/h+.5;p.setZ(i,p.getZ(i)*(.12+.88*Math.sqrt(Math.max(0,Math.sin(Math.PI*Math.min(1,t*1.08+.0))))));if(t<.05)p.setZ(i,Math.sign(p.getZ(i)||1)*d*.3)}g.computeVertexNormals()}
 else if(sh=='book'){const k=[.96,.82,1,.88];g=join([0,1,2,3].map(j=>{const q=(j+cell)%4,bh=h0*k[q];return box(w/4*.96,bh,d*.8,cell,sub('f',q/4,0,.25,1)).translate((j-1.5)*w/4,(bh-h0)/2,0)}));h=h0}
 else if(sh=='flower'||sh=='plant'){const col=i=>sub('s',.4,i/4+.1,.2,.05),ball=(x,y,z,s,i,sy=1)=>uvTo(new THREE.IcosahedronGeometry(s,0),cell,col(i)).scale(1,sy,1).translate(x,y,z),L=[...drum(r*.72,r*.5,h*.36,-h*.32,cell,col(0)),lid(r*.7,-h*.15,cell,col(1))];
  if(sh=='flower'){L.push(ball(0,h*.02,0,r*.74,1,.8));for(let i=0;i<6;i++){const t=i*1.047,q=i%2;L.push(ball(Math.cos(t)*r*.55,h*(q?.2:.1),Math.sin(t)*r*.55,r*.34,2))}L.push(ball(0,h*.27,0,r*.36,2),ball(0,h*.36,0,r*.15,3))}
  else for(let i=0;i<6;i++){const t=i*1.047;L.push(uvTo(new THREE.ConeGeometry(r*.24,h*.6,4),cell,col(1)).translate(0,h*.3,0).rotateZ(.25+(i%2)*.3).rotateY(t).translate(0,-h*.18,0))}
  g=join(L)}
 else g=box(w,h,d,cell);
 g.translate(0,(h-h0)/2,0);if(axis=='x')g.rotateY(Math.PI/2);return g}
/* ---- the parts sold in our own shop: sixteen different boxes of every kind, all brands made up ----
   One atlas of 256 px cells. Wide boxes: front 256×160, side and lid under it. Square boxes: front 176×192, side to its right, lid under it.
   A row is [brand, model, spec, ground 1, ground 2, accent, pattern, how the part looks…]. */
const RGBx=(w=45)=>{const g=c.createLinearGradient(-w,0,w,0);['#ff5d95','#ffb95a','#5fe0ae','#5bb4f5','#ae72f2'].forEach((k,i)=>g.addColorStop(i/4,k));return g};
const blades=(x,y,r,n,f,t=.6)=>{for(let i=0;i<n;i++){c.save();c.translate(x,y);c.rotate(i*Math.PI*2/n);P(f,r*.16,-r*.18,r*.86,-r*.18-r*.22*t,r*.92,r*.10,r*.20,r*.16);c.restore()}};
const DRAW={
 /* fans, shroud colour, ring colour (0 = rainbow), shroud shape */
 GPU(a,[n,sh,ring,form]){c.rotate(-.10);const W=[0,58,78,92][n],k=lum(sh)>.6;R('#c9a24a',-W*.5,31,W*.75,6,1);R(shade(sh,-46),-W+3,-30,W*2,66,8);
  if(form==0)R(V(shade(sh,34),shade(sh,-26),-34,34),-W,-35,W*2,68,9);else if(form==1)P(V(shade(sh,34),shade(sh,-26),-34,34),-W,-24,-W+13,-35,W-26,-35,W-8,-22,W,-22,W,22,W-13,33,-W+26,33,-W+8,20,-W,20);else R(V(shade(sh,34),shade(sh,-26),-34,34),-W,-35,W*2,68,33);
  for(let q=0;q<n;q++){const x=(q-(n-1)/2)*(n==3?58:60);E(k?'#c9cfdb':'#090c14',x,-1,26.5);blades(x,-1,25,n==1?11:9,k?'#ffffff':'rgba(196,206,232,.92)');E(shade(sh,k?-16:18),x,-1,8);A(ring||RGBx(26),3,0,0,0,0,0);c.save();c.translate(x,-1);A(ring||RGBx(26),3,0,0,25.5);c.restore()}
  R('#cfd6e6',W-2,-40,6,80,1);c.save();c.globalAlpha=.9;R(ring||RGBx(W),-W+16,-39,W*2-34,3.4,1.5);c.restore()},
 /* substrate, metal, letters, lid shape */
 CPU(a,[sub,met,t1,form]){c.rotate(-.13);R(shade(sub,-40),-45,-42,94,94,6);R(V(shade(sub,22),shade(sub,-14)),-48,-48,94,94,6);for(let i=0;i<9;i++)[[-44+i*10.4,-46],[-44+i*10.4,39],[-46,-44+i*10.4],[39,-44+i*10.4]].forEach(p=>R('#eec15a',...p,5,5,1));const m=V(shade(met,18),shade(met,-44),-34,34);
  if(form==0)R(m,-34,-34,66,66,8);else if(form==1){R(m,-34,-22,66,42,5);R(m,-22,-34,42,66,5);R(m,-30,-30,58,58,5)}else if(form==2)E(m,-1,-1,35);else P(m,-34,-18,-18,-34,16,-34,32,-18,32,16,16,32,-18,32,-34,16);
  c.save();c.globalAlpha=.42;P('#fff',-26,-27,6,-27,-22,8,-28,8);c.restore();text('it',t1,-1,0,t1.length>2?20:32,56,lum(met)>.5?'#28303f':'#fff');P('#eec15a',-46,46,-35,46,-46,35)},
 /* heat spreader, second tone, light (0 = rainbow, '' = none), edge shape, sticks */
 RAM(a,[c1,c2,lit,form,n]){for(let q=n-1;q>=0;q--){c.save();c.translate(q*9-(n-1)*4.5,-q*21+(n-1)*10.5);c.rotate(-.12);const X=62;R('#1c5a3a',-X,9,X*2,17,2);for(let i=0;i<21;i++)if(i!=9)R('#eec15a',-X+3+i*5.8,20,3.5,6.5,0);const g=V(shade(c1,30),shade(c1,-34),-22,16),top=-20;
   if(form==0)P(g,-X,16,-X,top+8,-X+12,top,X-12,top,X,top+8,X,16);else if(form==1){const p=[-X,16,-X,top+6];for(let i=0;i<7;i++){const x=-X+8+i*16.5;p.push(x,top,x+9,top,x+11,top+7,x+14,top+7)}p.push(X,top+6,X,16);P(g,...p)}else if(form==2){R(g,-X,top,X*2,16-top,10);R(g,-X,0,X*2,16,2)}else P(g,-X,16,-X,top+10,-20,top+10,-10,top,10,top,20,top+10,X,top+10,X,16);
   P(c2,-34,16,-18,-8,2,-8,-14,16);P(c2,-8,16,8,-8,14,-8,-2,16);if(lit!=='')R(lit||RGBx(X),-X+14,form==3?-9:top-4,X*2-28,form==3?3.5:6,3);c.restore()}},
 /* case, grill colour, grill shape, sockets on the side */
 PSU(a,[cs,gr,form,mod]){Q('#262c3a',5,54,18,84,30,74,54,100,46);Q('#3a4256',5,54,8,94,14,88,34,108,28);R(shade(cs,-46),-58,-38,118,88,7);R(V(shade(cs,30),shade(cs,-22)),-62,-44,116,88,7);E(shade(cs,-60),-12,0,38);blades(-12,0,34,form==2?7:9,lum(cs)>.6?'#eef1f7':'rgba(196,206,232,.85)');
  if(form==0)[13,24,35].forEach(r=>A(gr,2.4,-12,0,r));else if(form==1){for(let i=0;i<8;i++){const t=i*Math.PI/4;L(gr,2.2,-12+Math.cos(t)*9,Math.sin(t)*9,-12+Math.cos(t+.5)*37,Math.sin(t+.5)*37)}A(gr,2.6,-12,0,37)}else if(form==2){A(gr,3,-12,0,37);for(let y=-2;y<3;y++)for(let x=-2;x<3;x++)if(Math.hypot(x+(y&1)/2,y)<2.4)A(gr,1.6,-12+(x+(y&1)/2)*13,y*11.5,6.6)}else{A(gr,2.6,-12,0,37);L(gr,2.6,-47,0,23,0);L(gr,2.6,-12,-35,-12,35);A(gr,2.2,-12,0,20)}
  E(gr,-12,0,8);bolt(-12,0,.55,shade(cs,-30));if(mod)for(let i=0;i<5;i++)R(shade(cs,-64),35,-36+i*15,13,10,2);else R(a,38,-36,8,72,3)},
 SSD(a,[pcb,lab,t1,heat]){c.rotate(-.12);R(shade(pcb,-30),-80,-19,164,46,4);R(V(shade(pcb,24),shade(pcb,-20),-24,24),-84,-24,164,46,4);if(heat){R(V(shade(lab,20),shade(lab,-34),-20,20),-66,-22,122,42,4);for(let i=0;i<9;i++)R('rgba(0,0,0,.28)',-58+i*13,-18,5,34,2);R(a,-66,-4,122,8,1);text('it',t1,-6,0,14,110,lum(a)>.5?'#1d2433':'#fff')}else{R(V(shade(lab,12),shade(lab,-20),-18,18),-66,-18,92,34,3);text('it',t1,-20,-1,22,84,lum(lab)>.5?'#1d2433':'#fff');[34,54].forEach(x=>R('#0c101a',x,-15,14,28,2))}for(let i=0;i<8;i++)if(i!=5)R('#eec15a',-84,-20+i*4.9,7,3.2,0)},
 FAN(a,[fr,bl,ring,n]){R(shade(fr,-40),-42,-40,88,88,10);R(fr,-46,-46,88,88,10);[[-39,-39],[35,-39],[-39,35],[35,35]].forEach(p=>E(shade(fr,lum(fr)>.6?-70:60),...p,3.2));E(lum(fr)>.6?'#cdd4e0':'#0b0f18',-2,-2,39);c.save();c.translate(-2,-2);A(ring||RGBx(38),5,0,0,37);blades(0,0,33,n,bl,1);E(fr,0,0,12);A(ring||RGBx(12),2.4,0,0,10.5);c.restore()}};
const GROUND=[
 (w,h,a,b)=>{c.globalAlpha=.85;P(b,w*.52,0,w,0,w,h,w*.24,h);c.globalAlpha=.16;P(a,w*.66,0,w*.74,0,w*.46,h,w*.38,h);P(a,w*.80,0,w*.83,0,w*.55,h,w*.52,h)},
 (w,h,a,b)=>{c.globalAlpha=.9;E(b,w*.60,h*.42,h*.52);c.globalAlpha=.22;A(a,3,w*.60,h*.42,h*.60);A(a,1.6,w*.60,h*.42,h*.68)},
 (w,h,a,b)=>{c.globalAlpha=.30;for(let y=0;y<9;y++)for(let x=0;x<10;x++){const X=x*30+(y&1)*15,Y=y*26;if(X+Y*.7<w*.52)continue;c.strokeStyle=(x+y*3)%5?b:a;c.lineWidth=2;c.beginPath();for(let k=0;k<7;k++)c.lineTo(X+Math.cos(k*Math.PI/3+.52)*14,Y+Math.sin(k*Math.PI/3+.52)*14);c.stroke();if((x*7+y*5)%6==0){c.fillStyle=b;c.fill()}}},
 (w,h,a,b)=>{c.globalAlpha=.42;for(let q=0;q<16;q++){const t=q*Math.PI/8;P(b,w*.58,h*.42,w*.58+Math.cos(t)*320,h*.42+Math.sin(t)*320,w*.58+Math.cos(t+.2)*320,h*.42+Math.sin(t+.2)*320)}},
 (w,h,a,b)=>{[[.34,.55,b],[.52,.8,a],[.62,.95,b]].forEach(([y,al,f],i)=>{c.globalAlpha=al*.55;c.fillStyle=f;c.beginPath();c.moveTo(0,h*(y+.12));c.bezierCurveTo(w*.3,h*(y-.16+i*.06),w*.55,h*(y+.26),w,h*(y-.06));c.lineTo(w,h);c.lineTo(0,h);c.fill()})},
 (w,h,a,b)=>{c.globalAlpha=.5;c.fillStyle=b;for(let x=0;x<w;x+=14)c.fillRect(x,0,6,h);c.globalAlpha=1;P(a,w,0,w,h*.16,w*.80,0)},
 (w,h,a,b)=>{c.globalAlpha=.9;const g=c.createLinearGradient(0,h*.05,0,h*.62);g.addColorStop(0,a);g.addColorStop(1,b);E(g,w*.60,h*.36,h*.30);c.globalAlpha=.55;c.strokeStyle=a;c.lineWidth=1.4;for(let i=0;i<6;i++){const y=h*.62+Math.pow(i/5,1.8)*h*.38;c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}for(let i=-7;i<8;i++){c.beginPath();c.moveTo(w*.6+i*9,h*.62);c.lineTo(w*.6+i*46,h);c.stroke()}},
 (w,h,a,b)=>{for(let y=0;y<9;y++)for(let x=0;x<14;x++){const q=(x*13+y*7+x*y)%11;if(x+y*.8<7||q>5)continue;c.globalAlpha=.18+.09*q;c.fillStyle=q%3?b:a;c.fillRect(w-(14-x)*w/14,y*w/14,w/14-2,w/14-2)}}];
const N0='#22262f',W0='#eceef3';
const STOCK={
 GPU:['การ์ดจอ',[
  ['VOLTRA','XG-7800','16GB GDDR7','#2b0f16','#8d2233','#ffc2a8',0,3,'#2b2f3b','#ff7a5c',1],['NIMBOO','CLOUD 60','8GB · ITX','#e9ecf0','#cfdce8','#d2566a',1,1,W0,'#7cc4e8',2],['ORBIQA','ORBIT 90X','24GB GDDR7','#121627','#33306b','#8fdcf2',2,3,'#171b28',0,0],['PHAYU','STORM 70','12GB GDDR6','#b8452f','#de8a4c','#ffeccb',3,2,N0,'#ffd27a',1],
  ['SURIYA','SOLAR X','16GB OC','#f0d3a0','#e3a060','#7b3318',6,2,'#4a3028','#ffb45a',2],['ZENKRA','Z-50 MINI','6GB · 75W','#343a45','#4d5663','#f3cb6a',5,1,'#262a33','#f3cb6a',0],['MEKHALA','THUNDER 80','16GB GDDR7','#231540','#5c2f96','#f6d264',0,3,'#31204f','#f6d264',1],['PIXLON','RETRO 8','8GB GDDR6','#efe3cd','#dcae9c','#3d427f',7,2,'#e6dcc6','#d9776b',0],
  ['AURELO','GALA 75','16GB WHITE','#f0eee9','#d9d3e8','#7a62b0',4,3,W0,0,2],['TORRIK','FORGE 65','12GB · DUAL','#20262b','#44525a','#f08a4a',2,2,'#3a434b','#f08a4a',1],['WAVIQA','TIDE 60','8GB SILENT','#0e4a5c','#2e8c98','#d8f5ec',4,2,'#12323f','#8be3d0',2],['LANNAX','DOI 85','16GB GDDR7','#1f4636','#58875c','#f4dfa4',6,3,'#26352c','#f4dfa4',0],
  ['HEXALO','HX-40','4GB LOW-PRO','#5a6b86','#7f93b0','#fff1d6',2,1,'#2b3444','#cfe1ff',1],['RUNEKO','NEKO 70','12GB PINK','#f2d3da','#e6a9ba','#8c3b5c',1,2,'#f6e4e8','#e07a9b',2],['STELLO','NOVA 95','24GB GDDR7','#0f1118','#7c2550','#ff9fc0',6,3,'#1a1d27',0,1],['KRAMO','WORK 32','32GB PRO','#d6d9dd','#aab4bf','#1f5f4a',5,1,'#3e4a46','#8fcfae',0]]],
 CPU:['ซีพียู',[
  ['VOLTRA','CORE Z9','8C / 16T','#16336b','#3a72c4','#d8ecff',0,'#1f6b4a','#d9dee8','Z9',0],['NIMBOO','MIST 5','6C / 12T','#e8edf3','#c4d6e6','#2f62a4',1,'#2f7f9a','#e6e9ef','5',2],['ORBIQA','ION 7','8C · 5.0GHz','#11162a','#29407c','#86d7f0',2,'#1b2f4e','#b9c2d4','Q7',1],['AURELO','AURUM 9','16C / 32T','#1a2140','#3b3a63','#f0cd78',3,'#4b3a1c','#edd08c','9',3],
  ['PHAYU','GUST 3','4C / 8T','#6fb3c9','#a7d6df','#123f5a',4,'#1f6b4a','#dfe6ec','3',0],['ZENKRA','ZK-600','6C · 65W','#363c47','#525c6a','#9ad0ff',5,'#23303f','#c4ccd8','600',1],['SURIYA','DAWN 7','8C / 16T','#f1d2b4','#e39a78','#6b2c3c',6,'#7a3a2a','#f0dfcf','7',2],['PIXLON','8-BIT 8','8C RETRO','#e9e2d0','#b9c4a6','#34506b',7,'#3a7a4e','#d7d2c2','8B',0],
  ['MEKHALA','VIOLA 9','12C / 24T','#2a1b4e','#6b49a8','#e8d5ff',0,'#3a2a5e','#d5cbe8','V9',3],['HEXALO','HX-12','12C · AI','#0f3f4a','#25808a','#bff2ea',2,'#154a4a','#cfe3e2','12',3],['KRAMO','WORK 24','24C / 48T','#dcdfe3','#aeb8c2','#2c4c7c',5,'#4a5566','#eef0f4','24',1],['STELLO','NOVA X3','3D CACHE','#141826','#40306e','#ffb3cf',1,'#2a2140','#cfc6de','X3',2],
  ['WAVIQA','REEF 5','6C / 12T','#1d6f8f','#5cb3bd','#fdf3d0',4,'#154c63','#e4ecee','R5',0],['LANNAX','TEAK 7','8C / 16T','#4f3524','#8a6242','#f5dcae',3,'#5f4027','#ead6b4','T7',3],['RUNEKO','MIMI 3','4C · 35W','#f1dbe3','#d6b3cf','#7a4588',7,'#8a5a9a','#f3ecf5','3',2],['TORRIK','ANVIL 9','16C / 32T','#23282d','#59453a','#f59a5a',6,'#3d3029','#bfb6ae','A9',1]]],
 RAM:['แรม',[
  ['VOLTRA','PULSE 6000','32GB DDR5','#2a1c5a','#6a48bf','#ecdcff',0,'#3a4056','#8f7be0',0,0,2],['NIMBOO','CLOUD 5600','16GB DDR5','#eceaf2','#d3cbe6','#6a55a8',1,W0,'#b9addb','',2,2],['ORBIQA','COMET 7200','48GB DDR5','#10142a','#3a2c74','#8ee3f0',2,'#1c2236','#5cc8dc','#8ee3f0',1,2],['MEKHALA','VIOLET 6400','32GB RGB','#4a2a82','#9a63c8','#ffe3a8',3,'#5b3a96','#ffe3a8',0,3,2],
  ['PIXLON','BRICK 3200','16GB DDR4','#ead9c6','#cfa58c','#4b3b7a',7,'#c96f5a','#f2d9a0','',1,2],['AURELO','GILT 6000','64GB DDR5','#231d2e','#5a4668','#f0d088',4,'#d9b25e','#fff0c2','',3,4],['STELLO','NEBULA 6800','32GB RGB','#141224','#7a2f72','#ffb0d8',6,'#22202f','#d86aa8',0,1,2],['ZENKRA','SLIM 4800','8GB DDR5','#3b404d','#5c6474','#c3b0ff',5,'#5d6679','#c3b0ff','',0,1],
  ['WAVIQA','KELP 5600','32GB DDR5','#17544f','#4d9a82','#f0f3c8',4,'#1f3f3c','#8fd6b0','#bff0cf',2,2],['RUNEKO','MOMO 6000','32GB PINK','#f3d6e2','#df9dbd','#8a3568',1,'#f5dfe9','#e58cb2',0,3,2],['SURIYA','EMBER 6400','32GB DDR5','#6b2331','#d1674a','#ffe2b8',3,'#2c2024','#f08a5a','#ffb067',1,2],['HEXALO','HX 3600','16GB DDR4','#40557a','#7d95be','#fff0cc',2,'#2a3650','#a9c0ea','',0,2],
  ['LANNAX','ORCHID 6000','48GB DDR5','#5a2a60','#b06ba4','#fbeec6',0,'#efe4ee','#b06ba4','',2,3],['KRAMO','ECC 5600','64GB SERVER','#dadde2','#b0b6c4','#40337c',5,'#7b8597','#e3e7ef','',0,4],['TORRIK','CARBON 7000','32GB DDR5','#1f2228','#454a55','#ff9a62',2,'#30343c','#ff9a62','',3,2],['PHAYU','BREEZE 5200','16GB DDR5','#b9cfe6','#8fa9d6','#352a6a',6,'#dfe8f4','#6f86c6','',1,1]]],
 PSU:['พาวเวอร์',[
  ['VOLTRA','PRO 850W','80+ GOLD','#0f3d2a','#2f8a58','#e4ffd6',0,'#262b36','#8fb3a0',0,1],['NIMBOO','HUSH 650W','80+ SILVER','#e9eeea','#c6dccd','#2f7a55',1,W0,'#9fb8aa',1,1],['ORBIQA','CORE 1000W','80+ PLATINUM','#10201f','#1f5a58','#8ff0d8',2,'#151c22','#8ff0d8',2,1],['AURELO','REGAL 1200W','80+ TITANIUM','#1c231e','#4c5640','#f0cf7c',3,'#2b2a26','#e4bf68',3,1],
  ['WAVIQA','LAGOON 750W','80+ GOLD','#146a68','#58b39e','#fff4cf',4,'#173c40','#a5e6d2',1,0],['KRAMO','OFFICE 500W','80+ BRONZE','#d5dad4','#a9b6a9','#3d5c43',5,'#6c776f','#d9e2da',0,0],['LANNAX','FERN 850W','80+ GOLD','#28502f','#7fa653','#fbf0b6',6,'#2c3a2c','#c8dc8a',2,1],['PIXLON','BIT 550W','80+ BRONZE','#e7e0c4','#a9bd84','#4a4a2c',7,'#d8d2b4','#6f8a4c',3,0],
  ['ZENKRA','SFX 600W','ITX · GOLD','#333b3a','#53605d','#a8f0c0',5,'#1f2526','#a8f0c0',0,1],['MEKHALA','BOLT 1000W','80+ PLATINUM','#1d2c4a','#2f7a7a','#fbe07a',0,'#22304c','#fbe07a',1,1],['SURIYA','AMBER 750W','80+ GOLD','#8a5a1e','#d8a545','#fff3cf',3,'#33291c','#ffd27a',2,0],['RUNEKO','MINT 650W','80+ WHITE','#d3ece0','#9fd2be','#2c6a63',1,'#eef7f2','#79c2a8',3,1],
  ['TORRIK','IRON 850W','80+ GOLD','#262a2c','#4a5a50','#ff9f63',2,'#3b4143','#ff9f63',3,0],['STELLO','ECLIPSE 1300W','80+ TITANIUM','#0f1412','#37685a','#c9ffe6',6,'#121716','#7fe0b8',1,1],['HEXALO','HX 700W','80+ SILVER','#4d6f6a','#86aca2','#fff5dc',2,'#2b3c3b','#d6efe6',2,0],['PHAYU','ZEPHYR 550W','FANLESS ECO','#b7d7c0','#7fb08e','#1f4d3a',4,'#e3efe6','#5b9474',0,0]]],
 SSD:['เอสเอสดี',[
  ['VOLTRA','NV-4000','1TB NVMe','#8a4a10','#dd9a3a','#fff0cf',0,'#1f5a6b','#eef1f6','1TB',0],['NIMBOO','FEATHER','500GB','#f0e9dd','#e6cfa6','#8a5a1e',1,'#3a7a6a','#f3f4f7','500G',0],['ORBIQA','WARP 9','2TB GEN5','#14182a','#4a3a2a','#ffcf7a',2,'#171b26','#3a4154','GEN5',1],['SURIYA','NOON 7','2TB NVMe','#c96a2a','#f0b35a','#fff6da',3,'#23303a','#fbe3b0','2TB',0],
  ['WAVIQA','DRIFT 4','1TB','#1c5a6a','#5fae9e','#fff0c4',4,'#143c48','#d8efe6','1TB',0],['KRAMO','VAULT','4TB PRO','#d9d6cf','#b9b1a0','#5a4420',5,'#4a4a4a','#8d949f','4TB',1],['LANNAX','AMBER 3','1TB','#5a3a1a','#b07a3a','#ffe6b0',6,'#2d4a3a','#f2ddb0','1TB',0],['PIXLON','SAVE 8','256GB','#e9dcc0','#d2a878','#3f3a6a',7,'#3a6a4a','#efe6d0','256',0],
  ['TORRIK','SLAB 5','2TB HEATSINK','#24272b','#5a4a3a','#ffa55a',0,'#22262c','#4a4f58','SLAB',1],['STELLO','FLARE','1TB GEN4','#1a1420','#8a4a2a','#ffc89a',6,'#1a1d27','#e9d9d0','1TB',0],['HEXALO','HX-M2','1TB','#6a5a3a','#b09a62','#fff3d0',2,'#2b3444','#e8e2cf','M2',0],['RUNEKO','PURR 2','2TB','#f4e2cc','#eebf98','#8a4a2a',1,'#7a4a3a','#fbeee0','2TB',0]]],
 FAN:['พัดลม',[
  ['VOLTRA','AERO 120','ARGB','#4a1a4e','#a0469a','#ffe0fa',0,'#1c1f29','rgba(225,232,250,.85)',0,9],['NIMBOO','PUFF 140','SILENT','#eeeaf0','#d8cbdc','#8a4f94',1,W0,'#ffffff','#c9a4d4',7],['ORBIQA','RING 120','ARGB × 3','#12142a','#4a2c6e','#9ae6f5',2,'#151824','rgba(180,205,235,.8)','#9ae6f5',11],['PHAYU','LOM 120','1800 RPM','#7fb6cc','#b5dbe2','#1d4a62',4,'#e6eef2','#fbfdff','#5aa3c0',9],
  ['MEKHALA','VIOLA 140','ARGB','#33205c','#8a55bd','#ffe7a0',3,'#241a3a','rgba(230,210,255,.8)',0,7],['KRAMO','FLOW 120','2-PACK','#d6d4da','#b3adbd','#4f3a66',5,'#5a5f6b','#c9ced8','#e8eaf0',9],['STELLO','HALO 120','INFINITY','#141220','#8a2f6a','#ffb4da',6,'#17161f','rgba(255,205,230,.75)',0,11],['RUNEKO','SAKURA','120mm','#f4dbe5','#e3a9c4','#8a3a66',1,'#fbeef3','#ffffff','#e58cb2',7],
  ['TORRIK','GALE 140','2200 RPM','#262429','#544a52','#ff9e6e',2,'#2c2f36','rgba(255,190,150,.85)','#ff9e6e',9],['PIXLON','SPIN 8','80mm','#e6dccb','#c6a4b4','#54407a',7,'#d9cfbd','#fff7e6','#8a6fb0',9]]]};
const KIND=Object.keys(STOCK),WIDE={GPU:1,PSU:1,SSD:1},CELL=256;
const boxF=(k,w,h,row,n)=>{const [br,md,sp,b1,b2,ac,pt,...look]=row,dark=lum(b1)<.52,ink=dark?'#fff':shade(ac,-30),wide=WIDE[k],plate=h*.70;
 grad(b1,0,0,w,h,16,-20);c.save();GROUND[pt](w,h,ac,b2);c.restore();
 {const g=c.createRadialGradient(w*.58,h*.40,4,w*.58,h*.40,h*.55);g.addColorStop(0,dark?'rgba(255,255,255,.26)':'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,w,plate)}
 c.save();c.shadowColor='rgba(0,0,0,.42)';c.shadowBlur=9;c.shadowOffsetY=5;c.translate(wide?w*.60:w*.53,wide?h*.40:h*.43);const z=(wide?{GPU:.86,PSU:.84,SSD:.86}[k]:{CPU:.98,RAM:1.04,FAN:.98}[k]);c.scale(z,z);DRAW[k](ac,look);c.restore();
 /* name plate: three looks in turn */
 const q=n%3;if(q==0){c.fillStyle=dark?'rgba(0,0,0,.42)':'rgba(255,255,255,.62)';c.fillRect(0,plate,w,h-plate);c.fillStyle=ac;c.fillRect(0,plate-3,w,3)}else if(q==1){P(ac,0,plate+4,w*.70,plate+4,w*.62,h,0,h)}else{P(dark?'rgba(0,0,0,.45)':'rgba(255,255,255,.66)',0,plate+8,w,plate-8,w,h,0,h)}
 const on=q==1?(lum(ac)>.5?shade(b1,dark?-10:-150):'#fff'):ink,mw=q==1?w*.56:w-(wide?86:20);
 c.textAlign='left';c.textBaseline='middle';c.fillStyle=on;fit('it',md,wide?28:27,mw);c.fillText(md,10,plate+(h-plate)*.40+(q==2?2:0));c.fillStyle=q==1?on:dark?ac:shade(ac,-10);fit('it',sp,wide?14:14,mw);c.fillText(sp,11,plate+(h-plate)*.78+(q==2?1:0));
 /* maker top left, kind as a tab */
 c.fillStyle=ink;fit('it',br,wide?19:17,w*.42);c.fillText(br,10,17);c.save();c.globalAlpha=.85;fit('it',k,12,60);c.fillText(k,11,33);c.restore();
 if(wide){R(ac,w-68,h-31,58,20,10);text('it','.COM',w-39,h-20.5,13,50,lum(ac)>.5?shade(b1,dark?-10:-150):'#fff')}else{R(ac,w-50,8,42,17,8);text('it','.COM',w-29,17,11,38,lum(ac)>.5?shade(b1,dark?-10:-150):'#fff')}
 edges(w,h)};
const boxS=(k,w,h,[br,md,sp,b1,b2,ac],th)=>{const dark=lum(b1)<.52,ink=dark?'#fff':shade(ac,-30);grad(b1,0,0,w,h,4,-34);c.fillStyle=ac;c.fillRect(0,0,w,h*.13);text('it',br,w/2,h*.07,h*.09,w-14,lum(ac)>.5?shade(b1,dark?-10:-150):'#fff');text('it',k,w/2,h*.30,h*.20,w-16,ink);text('it',th,w/2,h*.46,h*.11,w-16,ink);text('it',md,w/2,h*.62,h*.11,w-14,dark?ac:ink);bars(w*.18,h*.75,w*.64,h*.14);edges(w,h)};
const boxT=(k,w,h,[br,md,sp,b1,b2,ac])=>{grad(b1,0,0,w,h,26,-6);c.fillStyle=ac;c.globalAlpha=.9;c.fillRect(0,h*.44,w,h*.12);c.globalAlpha=1;text('it',br,w/2,h*.24,h*.22,w-20,lum(b1)<.52?'#fff':shade(ac,-30));edges(w,h)};
const FACE=k=>WIDE[k]?{f:[0,0,256,160],s:[0,160,128,96],t:[128,160,128,96]}:{f:[0,0,176,192],s:[176,0,80,192],t:[0,192,176,64]};
/* kinds painted into one picture, 8 cells across */
function stock(kinds,k0=1){const first={};let n=0;kinds.forEach(k=>{first[k]=n;n+=STOCK[k][1].length});const rows=Math.pow(2,Math.ceil(Math.log2(Math.ceil(n/8)))),cv=document.createElement('canvas');cv.width=CELL*8*k0;cv.height=CELL*rows*k0;c=cv.getContext('2d');c.scale(k0,k0);
 kinds.forEach(k=>{const [th,L_]=STOCK[k],F=FACE(k);L_.forEach((r,i)=>{const q=first[k]+i,X=(q%8)*CELL,Y=(q>>3)*CELL;clip(X+F.f[0],Y+F.f[1],F.f[2],F.f[3],(w,h)=>boxF(k,w,h,r,i));clip(X+F.s[0],Y+F.s[1],F.s[2],F.s[3],(w,h)=>boxS(k,w,h,r,th));clip(X+F.t[0],Y+F.t[1],F.t[2],F.t[3],(w,h)=>boxT(k,w,h,r))})});return{cv,first,rows}}
/* the box itself, its front towards +z */
function pack(st,k,i,w,h,d){const L_=STOCK[k][1],q=st.first[k]+i%L_.length,F=FACE(k),g=new THREE.HardBox(w,h,d),u=g.attributes.uv,W=CELL*8,H=CELL*st.rows,p=1.5;
 [F.s,F.s,F.t,F.t,F.f,F.f].forEach(([x,y,fw,fh],j)=>{for(let a=j*4;a<j*4+4;a++)u.setXY(a,((q%8)*CELL+x+p+u.getX(a)*(fw-2*p))/W,1-((q>>3)*CELL+y+p+(1-u.getY(a))*(fh-2*p))/H)});return g}
const row=(k,i)=>STOCK[k][1][i%STOCK[k][1].length];
return{canvas,geo,join,stock,pack,row,KIND}})();
