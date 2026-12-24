/* io.js — ต่อสายด้านหลังเครื่อง (ไฟ AC · จอ · USB · LAN · Wi-Fi · ลำโพง), เราเตอร์ + ปลั๊กพ่วงบนโต๊ะ, เครื่องมือช่าง, SSD SATA ของลูกค้าในเคส
   rear I/O cabling, router + power strip on the bench, technician tools, the customer's SATA drive */
window.IO=(()=>{
const io=()=>s.io||(s.io={});
const wifiOK=()=>{try{return K.get(spec().mb).p>=4400}catch(e){return false}};   /* the better boards in the catalogue have Wi-Fi built in */
const PN={ac:['ช่องไฟ AC ของ PSU','PSU AC inlet'],sw:['สวิตช์ PSU','PSU switch'],ant:['ขั้วเสา Wi-Fi','Wi-Fi antenna jacks'],mhd:['HDMI บนเมนบอร์ด','Motherboard HDMI'],mdp:['DisplayPort บนเมนบอร์ด','Motherboard DisplayPort'],
 u2a:['USB 2.0','USB 2.0'],u2b:['USB 2.0','USB 2.0'],u3a:['USB 3.0 (ฟ้า)','USB 3.0 (blue)'],u3b:['USB 3.0 (ฟ้า)','USB 3.0 (blue)'],rj:['ช่อง LAN (RJ45)','LAN port (RJ45)'],
 jb:['Line-in (ฟ้า)','Line-in (blue)'],jg:['ลำโพง/หูฟัง (เขียว)','Speakers (green)'],jp:['ไมค์ (ชมพู)','Mic (pink)'],ghd:['HDMI การ์ดจอ','GPU HDMI'],gdp1:['DisplayPort การ์ดจอ','GPU DisplayPort'],gdp2:['DisplayPort การ์ดจอ','GPU DisplayPort'],gdp3:['DisplayPort การ์ดจอ','GPU DisplayPort']};
const USB=['u2a','u2b','u3a','u3b'];
const CAB={ac:{e:'🔌',c:'#e2e8f0',n:['สายไฟ AC (จากปลั๊กพ่วง)','AC cord (from the power strip)'],ok:['ac']},
 disp:{e:'🖥️',c:'#f59e0b',n:['สายจอ DisplayPort','DisplayPort cable'],ok:['gdp1','gdp2','gdp3','mdp']},
 lan:{e:'🌐',c:'#38bdf8',n:['สาย LAN (จากเราเตอร์)','LAN cable (from the router)'],ok:['rj']},
 wifi:{e:'📶',c:'#9ca3af',n:['เสาอากาศ Wi-Fi ×2','Wi-Fi antennas ×2'],ok:['ant']},
 kb:{e:'⌨️',c:'#a78bfa',n:['คีย์บอร์ด USB','USB keyboard'],ok:USB,desk:1},
 mouse:{e:'🖱️',c:'#f472b6',n:['เมาส์ USB','USB mouse'],ok:USB,desk:1},
 hs:{e:'🎧',c:'#34d399',n:['หูฟัง USB','USB headset'],ok:USB,desk:1},
 spk:{e:'🔈',c:'#22c55e',n:['สายลำโพง 3.5 มม.','3.5 mm speaker plug'],ok:['jg'],desk:1}};
const list=()=>{const p=spec();return Object.keys(CAB).filter(k=>k=='wifi'?wifiOK():CAB[k].desk?!!p[k]:true)};
const need=()=>list().filter(k=>k!='lan'&&k!='wifi');
const net=()=>{const o=io();return o.lan&&o.wifi?'LAN + Wi-Fi':o.lan?'LAN':o.wifi?'Wi-Fi':''};
const done=()=>!!io().sw&&need().every(k=>io()[k])&&!!net();
const best=k=>k=='disp'?(O().gpu?['gdp1','gdp2','gdp3']:['mdp']):CAB[k].ok;
function unplug(k){const o=io();delete o[k];if(k=='disp'&&s.rl)delete s.rl.disp;changed()}
/* everything plugged, used by auto-build and by the customer's own (already working) PC */
function all(){const o=io(),p=spec(),g=!!(O().gpu&&s.inst.gpu),u=USB.slice();o.sw=1;o.ac='ac';o.disp=g?'gdp1':'mdp';RL().disp=g?'gpu':'mb';o.lan='rj';if(wifiOK())o.wifi='ant';
 ['kb','mouse','hs'].forEach(k=>{if(p[k])o[k]=u.shift()});if(p.spk)o.spk='jg'}

/* ---------- แผงหลังเครื่อง (2D) ---------- */
let sel=null,note=null;
const GEO={ant:[26,24,62,22],mhd:[42,58,30,12],mdp:[42,80,30,12],u2a:[40,104,34,10],u2b:[40,120,34,10],u3a:[40,142,34,10],u3b:[40,158,34,10],rj:[42,180,30,24],
 jb:[29,226,14,14],jg:[50,226,14,14],jp:[71,226,14,14],ghd:[34,278,30,12],gdp1:[80,278,30,12],gdp2:[126,278,30,12],gdp3:[172,278,30,12],ac:[146,392,40,26],sw:[198,394,22,24]};
function shape(id){const [x,y,w,h]=GEO[id],o=io();
 if(id=='ant')return[x+10,x+52].map(cx=>`<circle cx="${cx}" cy="${y+12}" r="8" fill="#d9b24a" stroke="#7a5d12" stroke-width="2"/><circle cx="${cx}" cy="${y+12}" r="3" fill="#fff6"/>`).join('')+(o.wifi?[x+7,x+49].map(ax=>`<rect x="${ax}" y="${y-22}" width="7" height="32" rx="3.5" fill="#15171b"/>`).join(''):'');
 if(id=='mhd'||id=='ghd')return `<path d="M${x} ${y}h${w}v${h*.55}l-4 ${h*.45}h${-(w-8)}l-4 ${-h*.45}z" fill="#14161a" stroke="#000"/>`;
 if(id[1]=='d'&&id[2]=='p'||id.startsWith('gdp'))return `<path d="M${x} ${y}h${w}v${h}h${-(w-6)}l-6 -6z" fill="#14161a" stroke="#000"/>`;
 if(id[0]=='u')return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="${id[1]=='3'?'#1f6fd6':'#121418'}" stroke="#000"/><rect x="${x+3}" y="${y+2}" width="${w-6}" height="3" fill="#e5e7eb"/>`;
 if(id=='rj'){const on=o.lan&&s.booted;return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#14161a" stroke="#000"/><rect x="${x+11}" y="${y+h-6}" width="8" height="6" fill="#aab1bb"/><rect x="${x+2}" y="${y+2}" width="6" height="3" fill="${on?'#4ade80':'#1d3b2a'}"/><rect x="${x+w-8}" y="${y+2}" width="6" height="3" fill="${on?'#fbbf24':'#3b2f12'}"/>`}
 if(id[0]=='j')return `<circle cx="${x+7}" cy="${y+7}" r="7" fill="${{jb:'#3b82f6',jg:'#22c55e',jp:'#ec4899'}[id]}" stroke="#000"/><circle cx="${x+7}" cy="${y+7}" r="2.6" fill="#111"/>`;
 if(id=='ac')return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#0f1114" stroke="#555"/><path d="M${x+6} ${y+5}h${w-12}l-4 ${h-10}h${-(w-20)}z" fill="#1c1f24"/>`+[x+13,x+20,x+27].map((px,i)=>`<rect x="${px-1.5}" y="${y+(i==1?9:13)}" width="3" height="6" fill="#d1d5db"/>`).join('');
 if(id=='sw')return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#111" stroke="#555"/><rect x="${x+3}" y="${o.sw?y+3:y+h/2}" width="${w-6}" height="${h/2-3}" rx="2" fill="${o.sw?'#ef4444':'#3a3f47'}"/><text x="${x+w/2}" y="${y+9.5}" font-size="8" fill="#fff" text-anchor="middle" font-weight="700">I</text><text x="${x+w/2}" y="${y+h-3.5}" font-size="8" fill="#fff" text-anchor="middle" font-weight="700">O</text>`;
 return ''}
function svg(){const o=io(),q=O(),gpu=!!(q.gpu&&s.inst.gpu),psu=!!s.inst.psu,mb=!!s.inst.mobo,used={},ez=Guide.easy;for(const k in o)if(CAB[k])used[o[k]]=k;
 const port=id=>{const [x,y,w,h]=GEO[id],u=used[id],hint=ez&&(id=='sw'?!sel&&o.ac&&!o.sw:sel&&!u&&best(sel).includes(id));   /* all plugged but the PSU switch still off: point at it */
  return `<g class="iop${hint?' hint':''}" onclick="IO.port('${id}')"><title>${L(PN[id])}</title><rect x="${x-5}" y="${y-5}" width="${w+10}" height="${h+10}" rx="4" fill="${hint?'#facc1533':'#0000'}" ${hint?'stroke="#facc15" stroke-width="2"':''}/>${shape(id)}${u&&id!='ant'?`<rect x="${x-2}" y="${y-2}" width="${w+4}" height="${h+4}" rx="3" fill="${CAB[u].c}" stroke="#fff" stroke-width="1.5"/><text x="${x+w/2}" y="${y+h/2+4}" font-size="10" text-anchor="middle">${CAB[u].e}</text>`:''}</g>`};
 let g=`<rect x="0" y="0" width="250" height="480" rx="10" fill="#1e222a" stroke="#000" stroke-width="2"/>`;
 g+=`<circle cx="172" cy="112" r="58" fill="#14171c" stroke="#333a45" stroke-width="2"/>`+[14,28,42,56].map(r=>`<circle cx="172" cy="112" r="${r}" fill="none" stroke="#39404c" stroke-width="2"/>`).join('');
 g+=mb?`<rect x="16" y="16" width="82" height="238" rx="3" fill="#aab1bb" stroke="#6b727d"/>`+(wifiOK()?port('ant'):'')+['mhd','mdp','u2a','u2b','u3a','u3b','rj','jb','jg','jp'].map(port).join(''):`<rect x="16" y="16" width="82" height="238" rx="3" fill="#0b0d10" stroke="#333"/><text x="57" y="136" font-size="10" fill="#9ca3af" text-anchor="middle">${L(['ยังไม่มีบอร์ด','no board'])}</text>`;
 for(let i=0;i<7;i++)g+=`<rect x="18" y="${268+i*13}" width="214" height="10" rx="2" fill="#2b3039" stroke="#151820"/>`;
 if(gpu)g+=`<rect x="18" y="266" width="214" height="36" rx="3" fill="#5b6270" stroke="#2b3039"/>`+['ghd','gdp1','gdp2','gdp3'].map(port).join('');
 g+=psu?`<rect x="16" y="372" width="218" height="96" rx="4" fill="#23272e" stroke="#000"/><circle cx="72" cy="420" r="38" fill="#111" stroke="#444"/>`+[10,20,30].map(r=>`<circle cx="72" cy="420" r="${r}" fill="none" stroke="#3a3f47" stroke-width="2"/>`).join('')+port('ac')+port('sw')+`<text x="182" y="450" font-size="9" fill="#9ca3af" text-anchor="middle">${K.get(spec().psu).w}W</text>`
  :`<rect x="16" y="372" width="218" height="96" rx="4" fill="#0b0d10" stroke="#333"/><text x="125" y="424" font-size="11" fill="#9ca3af" text-anchor="middle">${L(['ยังไม่มี PSU','no PSU yet'])}</text>`;
 return `<svg class="iosv" viewBox="-4 -26 258 510">${g}</svg>`}
function draw(){const b=document.getElementById('iob');if(!b)return;const o=io(),st=(ok,t)=>`<span class="${ok?'ok':'no'}">${ok?'✓':'✗'} ${L(t)}</span>`;
 b.innerHTML=`<h2>🔌 ${L(['ต่อสายด้านหลังเครื่อง','Rear I/O cables'])}</h2><p class="ios">${L(['เลือกสายทางซ้าย แล้วแตะช่องที่ถูกต้องบนหลังเครื่อง · แตะช่องที่เสียบอยู่เพื่อถอด · สวิตช์ PSU แตะเพื่อเปิด/ปิด','Pick a cable on the left, then tap the right port on the back · tap a used port to unplug · tap the PSU switch to flip it'])}</p>
 <div class="iow"><div class="iol">${list().map(k=>`<button class="ioc${sel==k?' sel':''}${o[k]?' dn':''}" style="--c:${CAB[k].c}" onclick="IO.pick('${k}')"><b>${CAB[k].e}</b><span>${L(CAB[k].n)}<small>${o[k]?'✓ '+L(PN[o[k]]):k=='lan'||k=='wifi'?L(['LAN หรือ Wi-Fi อย่างน้อยหนึ่งอย่าง','LAN or Wi-Fi, at least one']):L(['ยังไม่เสียบ','not plugged'])}</small></span></button>`).join('')}
 <p class="ionote">${wifiOK()?L(['บอร์ดนี้มี Wi-Fi ในตัว: ขันเสาที่ขั้วสีทอง หรือใช้สาย LAN ก็ได้ (สาย LAN เสถียรกว่า)','This board has built-in Wi-Fi: screw the antennas onto the gold jacks, or use LAN (steadier)']):L(['บอร์ดนี้ไม่มี Wi-Fi ต้องใช้สาย LAN จากเราเตอร์','This board has no Wi-Fi, so use a LAN cable from the router'])}</p></div>${svg()}</div>
 <div class="iost">${st(o.ac&&o.sw,['ไฟเข้า','Power'])}${st(o.disp,['จอ','Display'])}${st(net(),['อินเทอร์เน็ต','Internet'])}${need().filter(k=>CAB[k].desk).map(k=>st(o[k],CAB[k].n)).join('')}</div>
 ${note?`<p class="iomsg">${L(note)}</p>`:''}<div class="menu"><button class="go" onclick="unmodal()">${done()?'✓ ':''}${L(['เสร็จ','Done'])}</button></div>`}
const fin=()=>{draw();ui()};
function open(k){if(!s.job)return;sel=k&&CAB[k]?k:list().find(x=>!io()[x])||null;note=null;modal('<div id="iob"></div>',true);draw()}
function pick(k){sel=sel==k?null:k;note=null;tone(560,.04,'triangle');draw();if(sel&&innerWidth<620){const v=document.querySelector('.iosv');v&&v.scrollIntoView({block:'nearest',behavior:'smooth'})}}
function why(k,id){const c=CAB[k];
 if(k=='disp'&&(id=='mhd'||id=='ghd'))return['หัว DisplayPort มีมุมตัดข้างเดียว ใส่ช่อง HDMI (ทรงคางหมู) ไม่ได้','A DisplayPort plug has one cut corner; it will not fit the HDMI port'];
 if(k=='spk'&&id=='jp')return['ช่องชมพูคือไมค์ ลำโพงต้องใช้ช่องเขียว','Pink is the mic jack. Speakers go in the green one'];
 if(k=='spk'&&id=='jb')return['ช่องฟ้าคือ Line-in (รับเสียงเข้า) ลำโพงต้องใช้ช่องเขียว','Blue is line-in (sound coming in). Speakers go in green'];
 if(c.ok==USB&&id=='rj')return['ช่อง LAN ใหญ่กว่าหัว USB และมีสลักล็อก ใช้กับสาย LAN เท่านั้น','The LAN port is bigger than USB and has a latch, so it is for LAN cables only'];
 if(k=='lan'&&USB.includes(id))return['หัว RJ45 ใหญ่กว่าช่อง USB ใส่ไม่ได้','An RJ45 plug is bigger than a USB port'];
 if(k=='wifi')return['เสา Wi-Fi ขันที่ขั้วเกลียวสีทองบนแผงหลังเมนบอร์ด','Wi-Fi antennas screw onto the gold jacks on the motherboard I/O'];
 if(k=='ac')return['สายไฟ AC เสียบที่ช่องสามขาบน PSU ด้านล่างเท่านั้น','The AC cord only fits the three-pin inlet on the PSU at the bottom'];
 return[`ใส่ไม่ได้: ${c.n[0]} ไม่ใช่สายของช่อง ${PN[id][0]}`,`Won't fit: the ${c.n[1]} does not go in the ${PN[id][1]}`]}
function tip(k,id){
 if(k=='ac')return io().sw?['เสียบสายไฟแล้ว ✓','AC cord in ✓']:['เสียบสายไฟแล้ว ✓ อย่าลืมแตะสวิตช์หลัง PSU ให้เป็น I','AC cord in ✓ Now flip the PSU switch to I'];
 if(k=='disp')return['เสียบสายจอแล้ว ✓','Display cable in ✓'];
 if(k=='lan')return['ต่อเน็ตผ่านสาย LAN ✓ เสถียรและเร็วกว่า Wi-Fi','Wired internet ✓ Steadier and faster than Wi-Fi'];
 if(k=='wifi')return['ขันเสา Wi-Fi แล้ว ✓ ไม่ต้องเดินสาย แต่สัญญาณแกว่งได้ถ้าเราเตอร์อยู่ไกล','Antennas on ✓ No cable to run, but the signal can drop far from the router'];
 if(k=='spk')return['เสียบช่องเขียวแล้ว ✓','Green jack ✓'];
 return id[1]=='3'?['เสียบ USB แล้ว ✓ (ช่องฟ้าคือ USB 3.0 เร็วกว่า เก็บไว้เสียบแฟลชไดรฟ์ก็ได้)','USB in ✓ (blue is the faster USB 3.0, handy to keep free for a flash drive)']:['เสียบ USB แล้ว ✓','USB in ✓']}
function port(id){const o=io();
 if(id=='sw'){o.sw=o.sw?0:1;tone(o.sw?700:300,.06,'square',.05);changed();note=o.sw?(o.ac?['สวิตช์ PSU = I (เปิด) ✓','PSU switch = I (on) ✓']:['สวิตช์เปิดแล้ว แต่ยังไม่ได้เสียบสายไฟ AC','Switch on, but the AC cord is not plugged in yet']):['สวิตช์ PSU = O (ปิด)','PSU switch = O (off)'];return fin()}
 const cur=Object.keys(o).find(k=>CAB[k]&&o[k]==id);
 if(!sel){if(cur){unplug(cur);tone(300,.08);note=[`ถอด${CAB[cur].n[0]}ออกแล้ว`,`Unplugged the ${CAB[cur].n[1]}`];return fin()}note=['เลือกสายทางซ้ายก่อน แล้วค่อยแตะช่อง','Pick a cable on the left first'];return draw()}
 if(cur&&cur!=sel){bad();note=[`ช่องนี้มี${CAB[cur].n[0]}เสียบอยู่แล้ว (แตะโดยไม่เลือกสายเพื่อถอด)`,`That port already holds the ${CAB[cur].n[1]} (tap with no cable picked to unplug)`];return draw()}
 if(!CAB[sel].ok.includes(id)){bad();note=why(sel,id);return draw()}
 if(CAB[sel].desk&&!s.desk[sel]){bad();note=['วางอุปกรณ์ชิ้นนี้บนโต๊ะก่อน (แท็บชิ้นส่วน)','Put this item on the desk first (Parts tab)'];return draw()}
 if(o[sel])delete o[sel];o[sel]=id;if(sel=='disp')RL().disp=id=='mdp'?'mb':'gpu';
 changed();tone(880,.06,'triangle',.06);tone(1175,.08,'triangle',.05,.06);note=tip(sel,id);
 sel=list().find(k=>!o[k]&&!(k=='wifi'&&o.lan)&&!(k=='lan'&&o.wifi))||null;fin()}

/* ---------- 3D: SSD ในเคส, เราเตอร์, ปลั๊กพ่วง, เครื่องมือ, สายด้านนอก ---------- */
const TOP=-2.77,root=G(),mat=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.6,metalness:.05},o));
const box=(par,x,y,z,w,h,d,m)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.castShadow=b.receiveShadow=true;par.add(b);return b};
const cyl=(par,x,y,z,r,h,m,rx=0,rz=0)=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,14),m);c.position.set(x,y,z);c.rotation.set(rx,0,rz);c.castShadow=true;par.add(c);return c};
const hit=(par,x,z,w,d)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,.3,d),new THREE.MeshBasicMaterial());m.visible=false;m.position.set(x,.15,z);par.add(m)};   /* invisible, easier to tap on a phone */
const grp=(x,z,ry,tip)=>{const g=new THREE.Group();g.position.set(x,TOP,z);g.rotation.y=ry;g.userData.tip=tip;root.add(g);return g};
const face=(par,x,y,z,w,d,fn,ry=0)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshStandardMaterial({map:tex(Math.round(w*256),Math.round(d*256),fn),roughness:.5}));m.rotation.set(-Math.PI/2,0,ry);m.position.set(x,y,z);par.add(m);return m};
/* SSD 2.5" ของลูกค้า ติดบนถาดไดรฟ์ มุมขวาล่างของเคส */
const ssd=G();B(ssd,590,436,144,96,.05,.06,0x4b5260);B(ssd,600,444,124,80,.1,.14,0x1f2430);B(ssd,606,444,18,9,.12,.2,0x0d0d0d);B(ssd,636,444,32,9,.12,.2,0x0d0d0d);flat(ssd,662,490,'SSD 1TB','#e5e7eb',.2,.42);ssd.visible=false;
/* ปลั๊กพ่วง 4 ช่อง มีสวิตช์ */
const SX=-4.3,SZ=-1.75,strip=grp(SX,SZ,0,['🔌 ปลั๊กพ่วงมีสวิตช์และกันไฟกระชาก: PSU จอ เราเตอร์ เสียบที่นี่ ไม่ควรเอาปลั๊กพ่วงมาต่อกันหลายทอด','🔌 Surge-protected power strip: the PSU, monitor and router plug in here. Never daisy-chain strips']);
box(strip,0,.07,0,1.7,.14,.42,mat(0xf1f1ef,{roughness:.45}));
face(strip,-.12,.142,0,1.3,.34,(x,w,h)=>{[.08,.31,.54,.77].forEach(f=>{const cx=f*w,cy=h/2;x.fillStyle='#d9d9d6';x.beginPath();x.arc(cx,cy,h*.36,0,7);x.fill();x.fillStyle='#222';[[-.12,-.06],[.12,-.06],[0,.14]].forEach(([dx,dy])=>{x.beginPath();x.arc(cx+dx*h,cy+dy*h,h*.05,0,7);x.fill()})})});
const swM=mat(0xb91c1c,{emissive:0xff2222,emissiveIntensity:.9});box(strip,.7,.16,0,.16,.05,.22,swM);
const plugAt=i=>new THREE.Vector3(SX-.6+i*.3+.0,TOP+.19,SZ);
const plugs=[0,1,2].map(i=>{const p=box(strip,-.6+i*.3,.2,0,.16,.12,.2,mat(0x15161a));p.visible=false;return p});   /* 0: PC · 1: monitor · 2: router */
/* เราเตอร์ */
const router=grp(-7.6,-1.9,.35,['📡 เราเตอร์: แจกอินเทอร์เน็ตให้คอมผ่านสาย LAN หรือ Wi-Fi ไฟกะพริบตอนมีข้อมูลวิ่ง','📡 Router: gives the PC internet over a LAN cable or Wi-Fi. The lights blink when data flows']);
box(router,0,.09,0,.95,.16,.62,mat(0x23262d,{roughness:.35}));face(router,0,.171,0,.9,.56,(x,w,h)=>{x.fillStyle='#2b2f37';x.fillRect(0,0,w,h);x.strokeStyle='#3a3f49';x.lineWidth=3;for(let i=12;i<w;i+=18){x.beginPath();x.moveTo(i,10);x.lineTo(i-30,h-10);x.stroke()}x.fillStyle='#cbd5e1';x.font=`bold ${h*.16}px "Sign Mitr",sans-serif`;x.fillText('NETTO AX',w*.06,h*.9)});
const ledM=mat(0x111111,{emissive:0x22ff66,emissiveIntensity:1});box(router,0,.11,.312,.6,.035,.01,ledM);
[-.36,0,.36].forEach((x,i)=>cyl(router,x,.55,-.27,.03,.8,mat(0x15161a),i==1?0:0,(i-1)*-.12));
/* ชุดเครื่องมือช่าง บนแผ่นยางมุมซ้ายหลัง */
box(root,-7.8,TOP+.005,.45,2.8,.01,1.9,mat(0x1f4d3a,{roughness:.9})).castShadow=false;
const mm=grp(-8.55,.05,.35,['📟 มัลติมิเตอร์: วัดไฟ PSU / ถ่าน CMOS / ไฟรั่ว เป็นเครื่องมือแรกที่ช่างใช้ไล่หาจุดเสีย','📟 Multimeter: checks PSU rails, the CMOS battery and shorts. The first tool for tracing faults']);
box(mm,0,.07,0,.55,.12,.92,mat(0xf5c400));face(mm,0,.132,0,.5,.86,(x,w,h)=>{x.fillStyle='#1f2937';x.fillRect(w*.08,h*.06,w*.84,h*.3);x.fillStyle='#bef264';x.font=`bold ${h*.17}px monospace`;x.fillText('12.06',w*.14,h*.29);x.fillStyle='#111';x.beginPath();x.arc(w/2,h*.62,w*.24,0,7);x.fill();x.strokeStyle='#eee';x.lineWidth=4;x.beginPath();x.moveTo(w/2,h*.62);x.lineTo(w*.66,h*.5);x.stroke();[.25,.5,.75].forEach((f,i)=>{x.fillStyle=['#111','#dc2626','#111'][i];x.beginPath();x.arc(w*f,h*.9,w*.05,0,7);x.fill()})});
[[0xdc2626,.12],[0x111111,-.12]].forEach(([c,o])=>{const pts=[new THREE.Vector3(o,.1,.4),new THREE.Vector3(o*2,.03,.7),new THREE.Vector3(o*3,.03,.4),new THREE.Vector3(o*2.6+.1,.03,-.1)];mm.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),16,.018,6),mat(c)))});
const lt=grp(-7.55,.35,-.2,['🔎 เครื่องเทสสาย LAN: เสียบปลายสองข้าง ไฟ 1–8 ต้องวิ่งเรียงครบ ถ้าดวงไหนไม่ติดแปลว่าสายขาดหรือเข้าหัวผิด','🔎 LAN tester: plug both ends in; lights 1–8 must run in order. A dark light means a broken wire or a bad crimp']);
box(lt,0,.06,0,.46,.11,.78,mat(0x1e3a8a));face(lt,0,.116,0,.42,.72,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=i%3?'#4ade80':'#86efac';x.beginPath();x.arc(w*.3,h*(.12+i*.1),w*.06,0,7);x.fill();x.fillStyle='#e5e7eb';x.font=`${h*.07}px "Sign Mitr",sans-serif`;x.fillText(i+1,w*.5,h*(.14+i*.1))}});box(lt,.42,.05,.1,.26,.09,.42,mat(0x1e3a8a));
const cr=grp(-6.95,1.0,.9,['🗜️ คีมเข้าหัว RJ45: เรียงสีสายตามมาตรฐาน T568B (ส้มขาว-ส้ม-เขียวขาว-ฟ้า-ฟ้าขาว-เขียว-น้ำตาลขาว-น้ำตาล) แล้วบีบหัวให้แน่น','🗜️ RJ45 crimper: line the wires up to T568B (white-orange, orange, white-green, blue, white-blue, green, white-brown, brown) and crimp firmly']);
box(cr,0,.05,-.25,.26,.08,.32,mat(0x9ca3af,{metalness:.7,roughness:.3}));[-.1,.1].forEach(o=>{const h=box(cr,o,.05,.25,.09,.07,.75,mat(0xdc2626));h.rotation.y=o*1.1});
const fl=grp(-8.7,1.05,1.2,['🔦 ไฟฉาย: ส่องหาสกรูตก ขาซีพียูงอ หรือดูชื่อรุ่นที่มุมมืดในเคส','🔦 Flashlight: for dropped screws, bent socket pins and reading labels in dark corners']);
cyl(fl,0,.08,0,.07,.62,mat(0x18181b),0,Math.PI/2);cyl(fl,-.36,.08,0,.095,.14,mat(0x9ca3af,{metalness:.6}),0,Math.PI/2);
const coil=grp(-8.1,-.55,0,['🧵 สาย LAN สำรอง Cat6: ไว้ต่อเครื่องลูกค้ากับเราเตอร์ตอนทดสอบเน็ต','🧵 Spare Cat6 LAN cable: for hooking customer PCs to the router while testing']);
{const pts=[];for(let i=0;i<=60;i++){const a=i/60*Math.PI*6;pts.push(new THREE.Vector3(Math.cos(a)*(.28+i*.0008),.03+i*.0011,Math.sin(a)*(.28+i*.0008)))}coil.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),120,.022,6),mat(0x2563eb)))}
/* ด้านหน้าบนแผ่น ESD: สายรัดข้อมือ, ถาดแม่เหล็ก, แหนบ */
const esdM=mat(0x2563eb,{emissive:0x000000});
const ws=grp(-2.35,3.0,0,['🖐️ สายรัดข้อมือกันไฟฟ้าสถิต (ESD): หนีบคลิปกับโครงเคสก่อนจับชิ้นส่วน ไฟฟ้าสถิตจากตัวเราทำซีพียู/แรมเสียได้ (แตะเพื่อใส่/ถอด)','🖐️ Anti-static wrist strap: clip it to the case frame before touching parts. Static from your body can kill a CPU or RAM (tap to wear/remove)']);ws.userData.esd=1;
{const t=new THREE.Mesh(new THREE.TorusGeometry(.17,.045,8,20),esdM);t.rotation.x=Math.PI/2;t.position.y=.05;ws.add(t);const pts=[];for(let i=0;i<=40;i++){const a=i/40*Math.PI*8;pts.push(new THREE.Vector3(.25+i*.018,.04+.03*Math.sin(a),.05*Math.cos(a)))}ws.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),80,.012,5),mat(0x1f2937)));box(ws,1.05,.04,0,.16,.06,.07,mat(0xdc2626));hit(ws,.45,0,1.4,.5)}
const mt=grp(2.3,3.0,0,['🧲 ถาดแม่เหล็กใส่สกรู: แยกสกรูแต่ละชุดไม่ให้หาย สกรู M.2 ตัวจิ๋วหายง่ายที่สุด','🧲 Magnetic screw tray: keeps each set of screws apart. The tiny M.2 screw is the easiest to lose']);
cyl(mt,0,.035,0,.36,.06,mat(0xc0c4ca,{metalness:.8,roughness:.25}));{const f=face(mt,0,.067,0,.62,.62,(x,w,h)=>{x.fillStyle='#d4d7db';x.beginPath();x.arc(w/2,h/2,w/2,0,7);x.fill();[[.35,.35],[.55,.3],[.45,.55],[.62,.62],[.3,.6]].forEach(([a,b])=>{x.fillStyle='#4b5563';x.beginPath();x.arc(w*a,h*b,w*.04,0,7);x.fill();x.strokeStyle='#9ca3af';x.lineWidth=2;x.beginPath();x.moveTo(w*a-5,h*b);x.lineTo(w*a+5,h*b);x.stroke()})});f.material.transparent=true}
const tw=grp(1.2,3.05,-.4,['🪡 แหนบ + ไม้งัด (spudger): หยิบจัมเปอร์ สาย F_PANEL เส้นเล็ก และงัดคลิปโดยไม่ข่วนบอร์ด','🪡 Tweezers + spudger: for jumpers, the tiny F_PANEL leads and prying clips without scratching the board']);
[-.03,.03].forEach(o=>{const b=box(tw,o,.02,0,.025,.02,.6,mat(0xd1d5db,{metalness:.8,roughness:.3}));b.rotation.y=o*1.5});box(tw,.22,.02,.05,.05,.03,.55,mat(0x111827));hit(tw,.1,0,.5,.7);
/* เสา Wi-Fi + แผงหลังเครื่อง บนผนังซ้ายของเคส */
const ant=new THREE.Group();root.add(ant);[.28,.62].forEach(z=>{const a=cyl(ant,-2.26,2.42,z,.035,.62,mat(0x15161a),0,.35)});
box(root,-2.052,1.78,.42,.02,1.38,.44,mat(0xaab1bb,{metalness:.6,roughness:.4}));
/* สายด้านนอก (สร้างใหม่เมื่อมีการเปลี่ยน) */
const wires=new THREE.Group();root.add(wires);let wsig='';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),T=y=>TOP+y;
function wire(pts,c,r=.03){wires.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),Math.max(24,pts.length*10),r,6),mat(c,{roughness:.5})))}
const MON=V(6.73,T(.55),-3.5),HIDE=[V(-3,T(.03),-.85),V(3,T(.03),-.85)];   /* run cables behind the case */
function wiresBuild(){while(wires.children.length){const m=wires.children[0];wires.remove(m);m.geometry.dispose();m.material.dispose()}
 const o=io(),d=s.desk||{};
 wire([V(SX+.85,T(.06),SZ),V(-3.3,T(.03),-2.4),V(-3.6,T(.03),-5.3),V(-3.6,T(-.5),-5.56),V(-3.6,-6.5,-5.6)],0x18181b,.035);   /* strip → wall */
 wire([plugAt(1),V(-4.0,T(.03),-2.6),V(-2.5,T(.03),-4.6),V(5.6,T(.03),-4.5),V(6.6,T(.3),-3.7),MON],0x18181b);   /* monitor power */
 wire([plugAt(2),V(-5.3,T(.03),-2.1),V(-6.5,T(.03),-2.3),V(-7.45,T(.1),-2.2)],0x18181b);   /* router power */
 plugs[1].visible=plugs[2].visible=true;plugs[0].visible=!!o.ac;
 if(o.ac)wire([V(-2.11,-1.95,1.2),V(-2.39,-2.3,1.1),V(-3.9,T(.03),.6),V(-4.2,T(.03),-1.1),plugAt(0)],0x18181b,.035);
 if(o.lan)wire([V(-2.11,1.25,.45),V(-2.29,.2,.4),V(-2.49,-1.8,.3),V(-4.6,T(.03),-.6),V(-5.0,T(.03),-1.45),V(-6.2,T(.03),-1.5),V(-7.15,T(.08),-1.75)],0x2563eb,.025);
 if(o.disp)wire([V(-2.11,o.disp=='mdp'?1.9:.2,.7),V(-2.34,-.6,.4),V(-2.34,-2.3,-.3),...HIDE,V(3.8,T(.03),-1.2),V(5.2,T(.03),-2.2),V(6.2,T(.13),-3.2),MON],0x111827);
 const usb=(k,end,via)=>{if(o[k]&&d[k])wire([V(-2.11,1.55,.5),V(-2.34,.4,.45),V(-2.44,-2.3,0),...HIDE,...via,end],0x18181b,.022)};
 usb('kb',V(4.9,T(.04),1.62),[V(4.4,T(.03),-.3),V(4.5,T(.03),1.3)]);usb('mouse',V(6.85,T(.08),1.75),[V(4.4,T(.03),-.3),V(4.5,T(.03),1.3),V(6.2,T(.03),1.32)]);
 if(o.hs&&d.hs)wire([V(-2.11,1.45,.55),V(-3.9,-2.2,.5),V(-4.6,T(.03),.75),V(-4.95,T(.1),.8)],0x18181b,.022);
 if(o.spk&&d.spk)wire([V(-2.11,.95,.7),V(-2.34,-.4,.5),V(-2.44,-2.3,0),...HIDE,V(3.8,T(.03),-.1),V(3.85,T(.3),.25)],0x22c55e,.02)}

/* แตะเครื่องมือบนโต๊ะเพื่อดูว่าใช้ทำอะไร */
let pd=null;cv.addEventListener('pointerdown',e=>{pd={x:e.clientX,y:e.clientY}});
cv.addEventListener('pointerup',e=>{if(!pd||s.view!='bench')return;const mv=Math.hypot(e.clientX-pd.x,e.clientY-pd.y);pd=null;if(mv>6||s.hold||s.sel||s.drag)return;
 const h=ray(e,cam).intersectObjects([root,st0],true)[0];if(!h)return;let o=h.object;while(o&&o!==root&&!o.userData.tip)o=o.parent;if(!o||!o.userData||!o.userData.tip)return;
 if(o.userData.esd){s.esd=!s.esd;tone(s.esd?660:330,.08,'triangle');toast(s.esd?L(['🖐️ ใส่สายรัดข้อมือ ESD แล้ว (หนีบคลิปกับโครงเคส) ได้คะแนนความปลอดภัย +20','🖐️ ESD strap on (clipped to the case frame): +20 safety points']):L(['ถอดสายรัดข้อมือ ESD','ESD strap off']));return}
 tone(620,.05,'triangle');toast(L(o.userData.tip))});

let lt0=0;
function frame(dt,T){const o=io();ssd.visible=hdd();ant.visible=!!o.wifi;esdM.emissive.setHex(s.esd?0x1d4ed8:0);
 if(o.disp&&o.disp[0]=='g'&&!s.inst.gpu)unplug('disp');
 if(!s.inst.psu&&(o.ac||o.sw)){delete o.ac;o.sw=0}
 if(!s.inst.mobo)Object.keys(CAB).forEach(k=>{if(k!='ac'&&o[k])unplug(k)});   /* board out: everything on its I/O comes out too */
 const sg=JSON.stringify(o)+JSON.stringify(s.desk||{});if(sg!=wsig){wsig=sg;wiresBuild()}
 if((lt0-=dt)<=0){lt0=.09;ledM.emissiveIntensity=o.lan&&s.booted?(Math.random()<.5?1.4:.2):.8}}
/* CSS */
const css=document.createElement('style');css.textContent=`.iow{display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap}.iol{flex:1 1 260px;display:flex;flex-direction:column;gap:6px}
.ioc{display:flex;justify-content:flex-start;width:100%;gap:8px;align-items:center;text-align:left;padding:7px 9px;border-radius:10px;border:2px solid #0002;border-left:6px solid var(--c);cursor:pointer}.ioc b{font-size:20px}.ioc span{display:flex;flex-direction:column;font-weight:700}.ioc small{font-weight:400;opacity:.75}
.ioc.sel{outline:3px solid var(--coin);background:var(--p3)}.ioc.dn{opacity:.9}.ioc.dn small{color:var(--ok);opacity:1;font-weight:700}
.iosv{flex:0 1 250px;width:250px;max-width:100%;height:auto;background:#0f1115;border-radius:12px;padding:4px}.iop{cursor:pointer}.iop:hover>rect:first-child{fill:#ffffff22}.iop.hint>rect:first-child{animation:ioh .8s infinite alternate}@keyframes ioh{to{fill:#facc1566}}
.ios{font-size:13px;opacity:.85;text-align:center;margin:0 0 8px}.ionote{font-size:12px;opacity:.8;margin:4px 0 0}.iost{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 4px;justify-content:center}.iost span{padding:3px 8px;border-radius:99px;font-size:12px;font-weight:700}.iost span{background:var(--p2)}.iost .ok{color:var(--ok)}.iost .no{color:var(--bad)}
.iosv{position:sticky;top:0}@media(max-width:620px){.iol{display:grid;grid-template-columns:1fr 1fr;gap:5px}.ioc{padding:5px 6px;gap:5px}.ioc b{font-size:16px}.ioc span{font-size:12px}.ioc small{font-size:11.5px}.iosv{margin:auto;width:230px}}
.iomsg{text-align:center;font-weight:700;margin:6px 0;padding:6px;border-radius:8px;background:var(--p2);color:var(--coin)}`;document.head.appendChild(css);
return{open,pick,port,all,done,net,need,frame,unplug,has:k=>!!io()[k],get wifi(){return wifiOK()}}})();
