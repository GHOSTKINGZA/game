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
/* ---- the parts sold in our own shop: wide front, narrow side, lid ---- */
const PC={
 GPU:a=>{c.rotate(-.1);R('#c9a24a',-46,30,62,6,1);R(V('#5a6480','#141826',-30,34),-88,-34,172,66,9);R('#cfd6e6',84,-38,6,76,1);[-57,-2,53].forEach(x=>{E('#0a0d16',x,-1,26);for(let i=0;i<9;i++){c.save();c.translate(x,-1);c.rotate(i*.698);P('rgba(205,214,240,.9)',4,-5,22,-9,20,3,4,4);c.restore()}E('#1a1f2e',x,-1,8);c.save();c.translate(x,0);A(RGB(),3,0,-1,25);c.restore()});c.save();c.scale(1.9,1);R(RGB(),-45,-39,88,4,2);c.restore()},
 CPU:a=>{c.rotate(-.12);R(V('#2f8f5b','#14532d'),-46,-46,92,92,5);for(let i=0;i<9;i++)[[-44+i*10.4,-44],[-44+i*10.4,40],[-44,-44+i*10.4],[40,-44+i*10.4]].forEach(p=>R('#f2c14e',...p,5,5,1));R(V('#f6f8fc','#9aa5b8'),-33,-33,66,66,8);R('rgba(255,255,255,.5)',-28,-28,56,14,5);c.fillStyle='#39425a';c.textAlign='center';c.font=`bold 21px ${FT}`;c.fillText('CORE',0,8);c.font=`bold 13px ${FT}`;c.fillText('8 / 16',0,24);P('#f2c14e',-44,44,-34,44,-44,34)},
 RAM:a=>{[[-14,-16,.75],[12,12,1]].forEach(([x,y,k])=>{c.save();c.translate(x,y);c.rotate(-.12);R('#14532d',-78,8,156,20,2);for(let i=0;i<26;i++)R('#f2c14e',-74+i*5.8,20,3.6,8,0);P(V('#6b7694','#1c2233',-24,16),-80,16,-80,-14,-64,-24,64,-24,80,-14,80,16);P('rgba(255,255,255,.25)',-30,16,-10,-24,6,-24,-14,16);c.save();c.scale(1.7,1);R(RGB(),-40,-32,80,9,4);c.restore();c.restore()})},
 SSD:a=>{c.rotate(-.12);R(V('#1f6f8b','#0b2e3c',-24,24),-84,-24,168,48,4);R(V('#eef3ff','#b9c6e6',-18,18),-66,-18,96,36,3);c.fillStyle='#1b2a4a';c.textAlign='center';c.font=`bold 20px ${FT}`;c.fillText('1 TB',-18,2);c.font=`bold 11px ${FT}`;c.fillText('NVMe Gen4',-18,14);[38,58].forEach(x=>R('#0a0d16',x,-15,15,30,2));for(let i=0;i<9;i++)R('#f2c14e',-84,-20+i*4.6,7,3,0);E('#0b2e3c',84,0,6)},
 PSU:a=>{Q('#2b3347',5,52,20,80,30,70,52,96,46);Q('#2b3347',5,52,10,90,16,84,34,104,28);R(V('#5a6480','#151926'),-60,-44,116,88,7);E('#0a0d16',-10,0,37);for(let i=0;i<9;i++){c.save();c.translate(-10,0);c.rotate(i*.698);P('rgba(205,214,240,.85)',6,-7,32,-12,29,5,6,6);c.restore()}[14,25,36].forEach(r=>A('#8b97b3',2.2,-10,0,r));E('#f2c14e',-10,0,9);bolt(-10,0,.6,'#3b2a05');R(a,38,-34,9,68,3)},
 FAN:a=>{c.scale(1.08,1.08);ICON.it[5](a)},
 RGB:a=>{c.save();c.scale(1.7,1);[-24,0,24].forEach((y,i)=>Q(RGB(),6,-46,y,-16,y-28,16,y+28,46,y));c.restore()}};
const PCOL={GPU:['#d3213a','#ffe3d1','การ์ดจอ'],CPU:['#1c66d6','#d6f1ff','ซีพียู'],RAM:['#5b34c9','#ffd9f4','แรม'],SSD:['#e08600','#fff4cf','เอสเอสดี'],PSU:['#0f8f58','#e2ffd2','พาวเวอร์'],FAN:['#b0268f','#ffe0fa','พัดลม'],RGB:['#0b8b9c','#d8fffb','ไฟ RGB']};
const made=(w,h,fn)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;c=cv.getContext('2d');fn(w,h);return cv};
/* face: 'front' 384×288 · 'side' 128×256 · 'lid' 128×128; m = [model, spec] */
function part(k,face,m=['','']){const [bg,fg,th]=PCOL[k]||PCOL.RGB,Fk='it';
 if(face=='lid')return made(128,128,(w,h)=>{grad(shade(bg,10),0,0,w,h);c.fillStyle='rgba(255,255,255,.28)';c.fillRect(0,h*.36,w,h*.28);c.fillStyle=fg;c.fillRect(0,0,w,6);c.fillRect(0,h-6,w,6);edges(w,h)});
 if(face=='side')return made(128,256,(w,h)=>{grad(shade(bg,-22),0,0,w,h);c.fillStyle=fg;c.fillRect(0,0,w,30);text(Fk,'.COM',w/2,16,19,w-20,shade(bg,-40));c.save();c.translate(w/2,84);c.scale(.52,.52);PC[k]&&PC[k](fg);c.restore();text(Fk,k,w/2,142,38,w-16,'#fff');text(Fk,th,w/2,172,19,w-16,fg);bars(26,202,w-52,32);edges(w,h)});
 return made(k=='GPU'?384:304,288,(w,h)=>{grad(bg,0,0,w,h,30,-52);
  c.save();c.globalAlpha=.2;P(fg,w*.5,0,w,0,w,h*.7,w*.18,h*.7);c.globalAlpha=.16;P('#fff',w*.62,0,w*.72,0,w*.4,h*.7,w*.3,h*.7);c.restore();
  const g=c.createRadialGradient(w*.55,h*.4,6,w*.55,h*.4,150);g.addColorStop(0,'rgba(255,255,255,.62)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,w,h*.72);
  c.save();c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=14;c.shadowOffsetY=8;c.translate(w*.56,h*.42);c.scale(w/270,w/270);PC[k]&&PC[k](fg);c.restore();
  P(fg,0,h*.72,w,h*.66,w,h*.685,0,h*.745);P('rgba(0,0,0,.34)',0,h*.745,w,h*.685,w,h,0,h);
  c.textAlign='left';c.textBaseline='middle';c.fillStyle='#fff';fit(Fk,k,46,w*.34);c.fillText(k,16,40);c.fillStyle=fg;fit(Fk,th,20,w*.3);c.fillText(th,17,74);
  c.fillStyle='#fff';fit(Fk,m[0]||k,30,w-140);c.fillText(m[0]||k,16,h*.835);c.fillStyle=fg;fit(Fk,m[1]||'',19,w-140);c.fillText(m[1]||'',16,h*.93);
  R(fg,w-104,h*.8,90,34,8);text(Fk,'.COM',w-59,h*.8+18,23,78,shade(bg,-40));edges(w,h)})}
return{canvas,geo,part}})();
