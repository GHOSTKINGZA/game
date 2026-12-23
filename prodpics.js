/* prodpics.js — little product pictures for the town shop menus, drawn on a canvas (no image files, no real brands).
   ProdPic(englishName) -> data URL, cached. */
window.ProdPic=(()=>{
const S=128,cache={};
const KIND=[ // first match wins: [regex on the English name, kind, main colour, accent]
 [/americano/i,'iced','#3b2416','#e9dccb'],[/latte/i,'hot','#c79a6b','#fff8ef'],[/thai iced tea/i,'iced','#e8792b','#fff1e0'],
 [/espresso machine/i,'espresso','#c0c4cc','#2b2f36'],[/chocolate cake|party cake/i,'cake','#5a3220','#ff6b8a'],
 [/fried chicken|bucket/i,'drum','#d98a34','#f7efe0'],[/biryani/i,'rice','#f0c25a','#c9782a'],[/iced tea/i,'water','#e08a3c','#0f766e'],
 [/tom yum/i,'bowl','#e2542b','#f7c948'],[/clear noodle/i,'bowl','#f2e3c4','#7cc36a'],[/meatball/i,'bowl','#d9b38c','#8a5a3a'],[/big special/i,'bowl','#e2542b','#8a5a3a'],
 [/chicken rice/i,'rice','#f6f2e8','#e9c07a'],[/croissant/i,'croissant','#d9913a','#f2c27a'],[/donut/i,'donut','#e6b07a','#4a2a1a'],[/garlic bread/i,'bread','#d9a35a','#6cae4a'],
 [/cookie/i,'jar','#d9a35a','#6b3e1f'],[/thermal paste/i,'tube','#c9ced6','#2b6cb0'],[/energy drink/i,'can','#d92b3a','#f7c948'],[/water/i,'water','#8fd3ff','#2b6cb0'],
 [/snack/i,'chips','#f2b630','#d92b3a'],[/potted plant/i,'plant','#3f9a4a','#b5643c'],[/flyer/i,'flyer','#2b6cb0','#f7c948'],[/business card/i,'cards','#ffffff','#2b6cb0'],
 [/sticker/i,'stickers','#ff6b8a','#4ac08a'],[/poster/i,'poster','#7c5cff','#f7c948'],[/banner/i,'banner','#e2342b','#ffffff'],
 [/uniform|t-shirt/i,'shirt','#2b6cb0','#ffffff'],[/apron/i,'apron','#2f3a4a','#f7c948'],[/wrist strap/i,'strap','#2b2f36','#e2342b'],[/cap/i,'cap','#2b6cb0','#ffffff'],
 [/manual|hardware book/i,'book','#2b6cb0','#f7c948'],[/magazine/i,'mag','#e2342b','#ffffff'],[/comic/i,'comic','#f7c948','#e2342b'],[/bookshelf/i,'shelf','#8a5a3a','#e2342b'],
 [/quiz/i,'quiz','#7c5cff','#ffffff'],[/power bank/i,'powerbank','#2b2f36','#4ac08a'],[/phone case/i,'phonecase','#ff6b8a','#ffffff'],[/tablet/i,'tablet','#2b2f36','#8fd3ff'],
 [/game screen/i,'screen','#2b2f36','#7c5cff'],[/screwdriver/i,'drivers','#e2342b','#c0c4cc'],[/compressed air/i,'aircan','#2b6cb0','#c0c4cc'],[/cable ties/i,'ties','#2b2f36','#ffffff'],
 [/mousepad/i,'mousepad','#1d1f2a','#ff4fd8'],[/headlamp/i,'lamp','#2b2f36','#fff3a0'],[/vanilla cone/i,'cone','#fff3d6','#d9a35a'],[/choc-mint/i,'cone','#9be3c4','#5a3220'],
 [/bingsu/i,'bingsu','#ffffff','#e2342b'],[/tub|ice cream party/i,'tub','#ff9fc6','#fff3d6'],[/rose/i,'rose','#d92b3a','#3f9a4a'],[/bouquet/i,'bouquet','#ff6b8a','#f7c948'],
 [/garland/i,'garland','#f7a21b','#ffffff'],[/cactus/i,'cactus','#4a9a4a','#d9a35a'],[/vertical garden/i,'garden','#3f9a4a','#8a5a3a'],[/arcade/i,'arcade','#7c5cff','#4ac08a'],
 [/top-up/i,'topup','#4ac08a','#2b2f36'],[/tournament/i,'trophy','#f7c948','#c08a1a'],[/gamepad/i,'pad','#2b2f36','#e2342b'],[/esports/i,'jersey','#7c5cff','#ffffff']];
const shade=(h,a)=>{const n=parseInt(h.slice(1),16),f=v=>Math.max(0,Math.min(255,v+a));return `rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`};
function draw(c,kind,A,B,label){
 const R=(x,y,w,h,r,f,s)=>{c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h);if(f){c.fillStyle=f;c.fill()}if(s!==0){c.lineWidth=3;c.strokeStyle='rgba(30,25,45,.85)';c.stroke()}},
  E=(x,y,rx,ry,f,s)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(f){c.fillStyle=f;c.fill()}if(s!==0){c.lineWidth=3;c.strokeStyle='rgba(30,25,45,.85)';c.stroke()}},
  P=(pts,f,s)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(f){c.fillStyle=f;c.fill()}if(s!==0){c.lineWidth=3;c.strokeStyle='rgba(30,25,45,.85)';c.stroke()}},
  T=(t,x,y,px,f='#fff')=>{c.fillStyle=f;c.font=`bold ${px}px Kanit,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y)},
  shine=(x,y,w,h)=>{c.fillStyle='rgba(255,255,255,.35)';c.fillRect(x,y,w,h)};
 E(64,112,40,7,'rgba(0,0,0,.18)',0);   // floor shadow
 switch(kind){
 case 'iced':P([[38,30],[90,30],[84,108],[44,108]],'rgba(220,240,255,.7)');P([[41,46],[87,46],[83,104],[45,104]],A,0);c.fillStyle=B;c.fillRect(42,46,44,10);[[52,64],[70,72],[60,86]].forEach(([x,y])=>R(x,y,10,10,2,'rgba(255,255,255,.55)',0));R(34,24,60,8,3,'#fff');R(66,6,5,26,2,'#e2342b');break;
 case 'hot':E(64,104,34,8,'#fff');R(40,46,46,56,10,'#fff');E(63,48,23,6,A);c.lineWidth=6;c.strokeStyle='rgba(30,25,45,.85)';c.beginPath();c.arc(88,72,11,-1.3,1.3);c.stroke();c.strokeStyle='#fff';c.lineWidth=3;c.stroke();
  c.strokeStyle='rgba(150,150,160,.6)';[50,64,78].forEach(x=>{c.beginPath();c.moveTo(x,38);c.bezierCurveTo(x-6,28,x+6,22,x,12);c.stroke()});break;
 case 'espresso':R(28,22,72,84,8,A);R(36,30,56,18,4,B);R(52,62,24,10,3,B);R(50,82,28,18,4,'#fff');shine(32,26,6,74);break;
 case 'cake':P([[24,96],[104,96],[104,62],[24,62]],A);P([[24,62],[104,62],[104,54],[24,54]],shade(A,40));R(24,72,80,6,0,'#f3e6d8',0);E(64,46,8,8,B);E(44,50,6,6,B);E(84,50,6,6,B);break;
 case 'bowl':c.beginPath();c.moveTo(18,56);c.lineTo(110,56);c.bezierCurveTo(108,96,90,106,64,106);c.bezierCurveTo(38,106,20,96,18,56);c.fillStyle='#fff';c.fill();c.lineWidth=3;c.strokeStyle='rgba(30,25,45,.85)';c.stroke();
  E(64,56,46,10,A);for(let i=0;i<5;i++){c.strokeStyle='#f7e7b8';c.lineWidth=3;c.beginPath();c.arc(44+i*10,56,6,Math.PI,0);c.stroke()}E(48,52,6,4,B,0);E(80,54,6,4,B,0);c.strokeStyle='#8a5a3a';c.lineWidth=4;c.beginPath();c.moveTo(78,20);c.lineTo(96,54);c.moveTo(88,18);c.lineTo(102,52);c.stroke();
  c.fillStyle='#d92b3a';c.fillRect(30,74,68,5);break;
 case 'rice':E(64,90,48,14,'#fff');E(64,74,30,18,A);P([[70,60],[100,66],[96,82],[70,80]],B);E(40,84,8,5,'#7cc36a',0);E(92,92,10,4,'#7cc36a',0);break;
 case 'croissant':c.beginPath();c.moveTo(18,84);c.bezierCurveTo(30,34,98,34,110,84);c.bezierCurveTo(90,70,38,70,18,84);c.fillStyle=A;c.fill();c.lineWidth=3;c.strokeStyle='rgba(30,25,45,.85)';c.stroke();
  [42,64,86].forEach(x=>{c.strokeStyle=shade(A,-50);c.beginPath();c.moveTo(x,50);c.lineTo(x-4,74);c.stroke()});shine(48,50,30,4);break;
 case 'donut':E(64,70,40,34,A);E(64,64,36,28,B);E(64,66,11,9,'#fdf6ee');['#f7c948','#ff6b8a','#8fd3ff','#fff'].forEach((col,i)=>{c.fillStyle=col;c.fillRect(38+i*14,48+(i%2)*28,8,3)});break;
 case 'bread':R(16,56,96,36,18,A);for(let i=0;i<5;i++){c.strokeStyle=shade(A,-60);c.lineWidth=3;c.beginPath();c.moveTo(30+i*18,60);c.lineTo(38+i*18,88);c.stroke()}[30,50,70,90].forEach(x=>E(x,66,3,2,B,0));break;
 case 'jar':R(32,30,64,74,12,'rgba(220,240,255,.75)');R(36,20,56,14,4,'#e2342b');[[52,62],[74,70],[56,86],[78,92]].forEach(([x,y])=>{E(x,y,11,10,A);[[-3,-2],[3,2],[0,4]].forEach(([a,b])=>E(x+a,y+b,1.8,1.8,B,0))});break;
 case 'tube':P([[26,46],[96,54],[96,74],[26,82]],A);R(96,54,14,20,3,'#2b2f36');P([[18,44],[30,44],[30,84],[18,84]],shade(A,-30));R(40,56,44,16,3,B);T('PASTE',62,64,11);break;
 case 'can':R(42,22,44,88,10,A);R(42,22,44,10,5,'#c0c4cc');R(42,100,44,10,5,'#c0c4cc');P([[44,52],[84,40],[84,62],[44,74]],B,0);T('⚡',64,58,26,'#fff');shine(48,34,6,62);break;
 case 'water':for(let i=0;i<3;i++){const x=30+i*24;R(x,34,20,70,7,'rgba(160,215,255,.8)');R(x+5,24,10,12,3,B);R(x,58,20,16,0,B,0)}R(24,52,80,24,4,'rgba(255,255,255,.25)');break;
 case 'chips':P([[30,22],[98,22],[104,104],[24,104]],A);P([[30,22],[98,22],[94,32],[34,32]],shade(A,-30),0);P([[24,104],[104,104],[100,94],[28,94]],shade(A,-30),0);E(64,62,22,18,B);T('CHIPS',64,62,14);break;
 case 'plant':P([[38,72],[90,72],[84,108],[44,108]],B);[[64,22],[40,40],[88,40],[50,58],[80,60]].forEach(([x,y])=>{c.save();c.translate(x,y);c.rotate((x-64)/40);E(0,0,10,22,A);c.restore()});break;
 case 'flyer':c.save();c.translate(64,64);c.rotate(-.12);R(-36,-46,72,92,4,'#fff');R(-30,-40,60,30,3,A,0);T('SALE',0,-25,18);[0,10,20].forEach(y=>R(-26,-2+y,52,4,2,'#c0c4cc',0));R(-26,30,30,8,3,B,0);c.restore();break;
 case 'cards':[[-.2,10],[0,0],[.18,-10]].forEach(([r,d])=>{c.save();c.translate(64+d,64+d/2);c.rotate(r);R(-40,-24,80,48,5,A);R(-34,-16,14,14,3,B,0);R(-14,-14,42,5,2,'#9aa1ad',0);R(-14,-4,30,4,2,'#c0c4cc',0);c.restore()});break;
 case 'stickers':R(22,22,84,84,8,'#fff');E(46,46,15,15,A);E(82,46,15,15,B);E(46,82,15,15,'#8fd3ff');E(82,82,15,15,'#f7c948');T('★',82,82,16);T('♥',46,46,16);break;
 case 'poster':R(26,14,76,98,4,A);E(64,50,22,22,B);T('.COM',64,92,18);R(26,14,76,98,4,null);break;
 case 'banner':R(8,40,112,48,3,A);[16,112].forEach(x=>E(x,46,4,4,'#c0c4cc'));T('PROMO!',64,64,24,B);break;
 case 'shirt':P([[34,24],[50,18],[78,18],[94,24],[112,44],[98,56],[90,50],[90,108],[38,108],[38,50],[30,56],[16,44]],A);c.beginPath();c.arc(64,20,12,0,Math.PI);c.fillStyle=shade(A,-40);c.fill();T('.COM',64,64,15,B);break;
 case 'apron':P([[44,20],[84,20],[84,40],[98,46],[96,108],[32,108],[30,46],[44,40]],A);R(50,64,28,22,3,B);c.strokeStyle='#c0c4cc';c.lineWidth=3;c.beginPath();c.moveTo(44,20);c.lineTo(40,8);c.moveTo(84,20);c.lineTo(88,8);c.stroke();break;
 case 'strap':c.lineWidth=10;c.strokeStyle=A;c.beginPath();c.ellipse(52,64,24,30,0,0,Math.PI*2);c.stroke();R(62,52,22,24,5,'#c0c4cc');c.strokeStyle=B;c.lineWidth=4;c.beginPath();c.moveTo(84,64);c.bezierCurveTo(100,64,96,96,112,100);c.stroke();E(112,100,6,6,'#2b2f36');break;
 case 'cap':c.beginPath();c.arc(58,74,34,Math.PI,0);c.fillStyle=A;c.fill();c.lineWidth=3;c.strokeStyle='rgba(30,25,45,.85)';c.stroke();P([[86,70],[118,78],[112,86],[86,80]],shade(A,-40));E(58,40,5,4,B);T('.COM',56,62,12,B);break;
 case 'book':R(30,18,66,90,4,A);R(30,18,10,90,3,shade(A,-40));R(48,34,40,26,3,B,0);c.fillStyle='rgba(30,25,45,.85)';c.fillRect(56,40,24,14);T('CPU',68,47,9,'#4ac08a');R(48,70,40,5,2,'#fff',0);R(48,80,30,5,2,'#fff',0);break;
 case 'mag':R(28,14,72,98,4,A);T('GAME',64,30,22,B);E(64,72,24,24,'#2b2f36');T('🎮',64,72,26);R(36,98,56,6,2,'#f7c948',0);break;
 case 'comic':R(28,14,72,98,4,'#fff');R(32,18,30,40,2,A,0);R(66,18,30,40,2,'#8fd3ff',0);R(32,62,64,46,2,'#ffd6e7',0);T('POW!',64,84,22,B);break;
 case 'shelf':R(22,14,84,96,3,A);[46,74].forEach(y=>R(26,y,76,5,0,shade(A,-40),0));[[30,18,B],[42,18,'#2b6cb0'],[54,18,'#f7c948'],[32,50,'#4ac08a'],[46,50,'#7c5cff'],[30,80,'#ff6b8a'],[44,80,'#2b6cb0'],[58,80,'#f7a21b']].forEach(([x,y,col])=>R(x,y,10,26,1,col,0));break;
 case 'quiz':E(64,58,44,40,A);P([[48,90],[40,112],[66,94]],A,0);T('?',64,58,54,B);break;
 case 'powerbank':R(34,20,60,90,12,A);R(56,26,16,4,2,'#9aa1ad',0);[0,1,2,3].forEach(i=>R(48,82-i*14,32,10,3,i<3?B:'#444',0));T('⚡',64,40,18,'#f7c948');break;
 case 'phonecase':R(36,14,56,100,14,A);E(52,32,8,8,'#2b2f36');T('.COM',64,72,14,B);break;
 case 'tablet':P([[46,100],[82,100],[70,80],[58,80]],'#9aa1ad');c.save();c.translate(64,56);c.rotate(-.08);R(-38,-30,76,56,7,A);R(-32,-24,64,44,3,B,0);[-14,-4,6].forEach(y=>R(-26,y,40,5,2,'#fff',0));c.restore();break;
 case 'screen':R(14,20,100,66,6,A);R(20,26,88,54,2,B,0);T('▶',64,53,26);R(58,86,12,14,0,'#9aa1ad');R(40,100,48,6,3,'#9aa1ad');break;
 case 'drivers':R(16,30,96,64,8,'#2b2f36');[0,1,2,3,4].forEach(i=>{const x=26+i*18;R(x,40,10,24,4,i%2?A:'#f7c948');R(x+3,64,4,22,1,B,0)});break;
 case 'aircan':R(42,32,44,78,8,A);R(48,20,32,14,4,'#c0c4cc');R(60,12,40,6,3,'#e2342b');T('AIR',64,70,16);shine(48,40,6,60);break;
 case 'ties':for(let i=0;i<9;i++){c.strokeStyle=i%2?A:'#4b5563';c.lineWidth=4;c.beginPath();c.moveTo(20,30+i*2);c.quadraticCurveTo(64,40+i*6,108,98-i*3);c.stroke()}R(46,48,36,22,4,B);T('100',64,59,12,'#2b2f36');break;
 case 'mousepad':R(12,34,104,64,12,A);c.lineWidth=5;c.strokeStyle=B;c.beginPath();c.roundRect?c.roundRect(14,36,100,60,10):c.rect(14,36,100,60);c.stroke();E(84,66,12,16,'#9aa1ad');break;
 case 'lamp':c.lineWidth=8;c.strokeStyle=A;c.beginPath();c.ellipse(64,70,40,26,0,Math.PI*1.05,Math.PI*1.95);c.stroke();c.beginPath();c.ellipse(64,70,40,26,0,.1,Math.PI-.1);c.stroke();R(48,30,32,24,6,'#4b5563');E(64,42,8,8,B);c.fillStyle='rgba(255,243,160,.4)';c.beginPath();c.moveTo(56,40);c.lineTo(10,10);c.lineTo(40,4);c.fill();break;
 case 'cone':P([[42,58],[86,58],[64,116]],'#e9b46a');for(let i=0;i<4;i++){c.strokeStyle=shade('#e9b46a',-50);c.lineWidth=2;c.beginPath();c.moveTo(46+i*10,58);c.lineTo(70,100-i*6);c.stroke()}E(64,46,26,22,A);E(56,40,8,5,'rgba(255,255,255,.5)',0);if(B=='#5a3220')[[54,48],[70,38],[74,54]].forEach(([x,y])=>E(x,y,3,3,B,0));break;
 case 'bingsu':P([[26,70],[102,70],[88,104],[40,104]],'#8fd3ff');c.beginPath();c.arc(64,70,36,Math.PI,0);c.fillStyle=A;c.fill();c.lineWidth=3;c.strokeStyle='rgba(30,25,45,.85)';c.stroke();[[52,46],[72,44],[62,32],[82,58],[44,60]].forEach(([x,y])=>{P([[x,y-8],[x+7,y+2],[x,y+8],[x-7,y+2]],B,0)});break;
 case 'tub':R(30,40,68,68,8,A);R(26,30,76,14,5,shade(A,20));T('ICE',64,74,20,'#fff');E(64,26,20,8,B,0);break;
 case 'rose':c.strokeStyle=B;c.lineWidth=5;c.beginPath();c.moveTo(64,54);c.lineTo(58,112);c.stroke();E(76,84,12,6,B,0);E(64,40,20,20,A);c.strokeStyle=shade(A,-60);c.lineWidth=3;c.beginPath();c.arc(64,40,10,0,5);c.stroke();break;
 case 'bouquet':P([[40,64],[88,64],[70,112],[58,112]],'#f3e6d8');[[48,48,A],[64,38,B],[80,48,'#fff'],[56,60,'#7c5cff'],[74,62,A]].forEach(([x,y,col])=>E(x,y,13,13,col));R(54,86,20,8,3,'#e2342b',0);break;
 case 'garland':c.lineWidth=12;c.strokeStyle=A;c.beginPath();c.arc(64,52,32,0,Math.PI*2);c.stroke();for(let i=0;i<16;i++){const a=i/16*Math.PI*2;E(64+Math.cos(a)*32,52+Math.sin(a)*32,5,5,i%2?B:A,0)}P([[58,84],[70,84],[72,112],[56,112]],'#e2342b');break;
 case 'cactus':P([[42,82],[86,82],[80,112],[48,112]],B);R(54,30,20,56,10,A);R(36,48,14,26,7,A);R(78,42,14,24,7,A);E(64,28,5,5,'#ff6b8a');break;
 case 'garden':R(18,14,92,96,4,B);for(let i=0;i<12;i++)E(30+(i%4)*22,30+((i/4)|0)*28,12,10,i%3?A:shade(A,30));break;
 case 'arcade':P([[36,14],[92,14],[96,112],[32,112]],A);R(44,24,40,32,3,'#111',0);T('★',64,40,18,'#f7c948');R(40,64,48,14,3,'#2b2f36',0);E(54,71,4,4,'#e2342b',0);E(72,71,5,5,B,0);break;
 case 'topup':R(18,34,92,58,8,A);R(18,48,92,10,0,B,0);T('+100',64,78,22,'#fff');break;
 case 'trophy':P([[42,18],[86,18],[82,56],[46,56]],A);c.lineWidth=6;c.strokeStyle=B;c.beginPath();c.arc(40,34,12,1.2,4.8);c.stroke();c.beginPath();c.arc(88,34,12,-1.7,1.9);c.stroke();R(58,56,12,22,2,A);R(44,78,40,12,3,B);R(38,90,52,16,3,'#2b2f36');break;
 case 'pad':c.beginPath();c.moveTo(24,48);c.bezierCurveTo(24,30,104,30,104,48);c.bezierCurveTo(112,84,100,104,86,90);c.lineTo(42,90);c.bezierCurveTo(28,104,16,84,24,48);c.fillStyle=A;c.fill();c.lineWidth=3;c.strokeStyle='rgba(30,25,45,.85)';c.stroke();
  R(36,48,8,22,2,'#9aa1ad',0);R(29,55,22,8,2,'#9aa1ad',0);[[84,50,B],[94,60,'#4ac08a'],[74,60,'#2b6cb0'],[84,70,'#f7c948']].forEach(([x,y,col])=>E(x,y,5,5,col,0));break;
 case 'jersey':P([[38,18],[54,14],[74,14],[90,18],[110,38],[96,50],[90,46],[90,110],[38,110],[38,46],[32,50],[18,38]],A);T('01',64,70,30,B);break;
 case 'drum':c.save();c.translate(64,64);c.rotate(.6);R(-8,18,16,34,5,B);E(-7,54,9,9,B);E(8,54,9,9,B);E(0,-12,32,36,A);E(-10,-22,6,5,'#f0b466',0);E(12,-4,5,4,'#b5631c',0);E(-6,6,4,4,'#b5631c',0);c.restore();break;
 default:R(30,30,68,68,10,A);T(label.slice(0,1),64,64,40,B)}
}
return name=>{if(cache[name])return cache[name];const cv=document.createElement('canvas');cv.width=cv.height=S;const c=cv.getContext('2d'),k=KIND.find(r=>r[0].test(name))||[0,'box','#9aa1ad','#fff'];
 try{draw(c,k[1],k[2],k[3],name)}catch(e){}return cache[name]=cv.toDataURL()}})();
