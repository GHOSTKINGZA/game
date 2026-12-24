/* settings.js — ตั้งค่าภาพ (ต่ำ/ปานกลาง/สูง, ความละเอียด, เงา) และเสียง
   โหลดก่อน game.js เพราะค่าภาพขอบเรียบต้องรู้ตั้งแต่สร้างตัววาดภาพ */
/* stored data is trusted only where it has the same kind of value as the default, so a damaged or very old save can never put text where a number belongs */
const keepTypes=(def,got)=>{const o=Object.assign({},def);if(got&&typeof got=='object'&&!Array.isArray(got))for(const k in got){const d=def[k];let v=got[k];if(typeof d=='number'&&typeof v=='string'&&v.trim()!==''&&isFinite(v))v=+v;
 if(d==null||typeof v==typeof d&&(typeof v!='number'||isFinite(v))&&(typeof v!='object'||v!==null&&Array.isArray(v)==Array.isArray(d)))o[k]=v}return o};
const Settings=(()=>{
const KEY='pcsim2_settings';
const PRE={
 low:{res:'auto',shadows:0,aa:false,glow:false,fx:false},
 medium:{res:'auto',shadows:1,aa:true,glow:true,fx:true},
 high:{res:'auto',shadows:2,aa:true,glow:true,fx:true}};
const st=Object.assign({q:'medium',master:.8,sfx:.8,fps:false},PRE.medium);
try{const sv=JSON.parse(localStorage.getItem(KEY));if(sv&&typeof sv=='object'){Object.assign(st,keepTypes(st,sv));if(+sv.res>0)st.res=+sv.res;if(!PRE[st.q]&&st.q!='custom')st.q='medium'}else if(matchMedia('(pointer:coarse)').matches)Object.assign(st,PRE.low,{q:'low'})}catch(e){}   /* first run on a touch device: start on Low */
const bootAA=st.aa;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const RES=[['auto',['อัตโนมัติ (ตามคุณภาพ)','Auto (by quality)']],[.5,['50% — ลื่นสุด','50% — fastest']],[.75,['75%','75%']],[1,['100%','100%']],[1.25,['125%','125%']],[1.5,['150% — คมชัด','150% — sharp']],[2,['200% — คมชัดพิเศษ','200% — ultra sharp']]];
/* อัตราส่วนพิกเซลที่ใช้วาดจริง */
function pr(){const d=window.devicePixelRatio||1;
 if(st.res!='auto')return +st.res;
 return st.q=='low'?matchMedia('(pointer:coarse)').matches?1:.7:st.q=='high'?Math.min(2,Math.max(d,1.5)):Math.min(d,1.25)}
let lastSh=-1,lastLit='';
function apply(){
 if(typeof ren=='undefined')return;
 ren.setPixelRatio(pr());try{W=0}catch(e){}
 const sh=+st.shadows;ren.shadowMap.enabled=sh>0;
 if(sh!==lastSh){lastSh=sh;ren.shadowMap.type=sh>1?THREE.PCFSoftShadowMap:THREE.PCFShadowMap;const size=sh>1?2048:1024;
  [sc,typeof Shop!='undefined'&&Shop.scene].forEach(scene=>scene&&scene.traverse(o=>{
   if(o.isLight&&o.shadow){o.shadow.mapSize.set(size,size);if(o.shadow.map){o.shadow.map.dispose();o.shadow.map=null}}
   const m=o.material;if(m)(Array.isArray(m)?m:[m]).forEach(x=>x.needsUpdate=true)}))}
 if(typeof Shop!='undefined')Shop.scene.traverse(o=>{if(o.isLight&&o.userData.deco)o.visible=st.q!='low'});   /* each point light costs every pixel; Low drops the street lamps */
 if(window.Realism)Realism.fx(st.fx!==false);
 if(typeof rgb!='undefined')rgb.forEach(r=>{if(r.g)r.g.visible=!!st.glow});
 if(typeof Music!='undefined')Music.volume();
 {const lit=[sh,st.q=='low',!!st.fx,!!st.glow].join();if(lastLit&&lit!==lastLit&&typeof Perf!='undefined'&&Perf.warm)Perf.warm();lastLit=lit}   /* other shadows or lights = new shaders for everything: made in the background, the menu stays usable. Last, once every light is where it will be */
 $('fps').style.display=st.fps?'block':'none';
 save()}
function preset(q){st.q=q;Object.assign(st,PRE[q]);apply();refresh()}
function set(k,v){st[k]=v;if(['res','shadows','aa','glow','fx'].includes(k)){const p=PRE[st.q];if(p&&Object.keys(p).some(x=>p[x]!=st[x]))st.q='custom'}apply();refresh()}
const refresh=()=>{if(typeof Menu!='undefined')Menu.refresh();if(typeof ui=='function')ui()};
const gain=()=>st.master*st.sfx;
function vol(k,v){st[k]=Math.round(+v*100)/100;if(k=='master'&&s.mute&&v>0)s.mute=false;apply();const e=document.getElementById('v_'+k);if(e)e.textContent=Math.round(st[k]*100)+'%'}
function nudge(d){s.mute=false;st.master=Math.max(0,Math.min(1,Math.round((st.master+d)*10)/10));apply();tone(660,.08,'triangle');if(typeof toast=='function')toast((st.master?'🔊 ':'🔇 ')+L(['เสียงหลัก ','Volume '])+Math.round(st.master*100)+'%');ui()}
/* ตัวนับเฟรม */
let fc=0,ft=0;
function tick(dt){if(!st.fps)return;fc++;ft+=dt;if(ft>=.5){const e=$('fps'),c=cv.width+'×'+cv.height;e.textContent=Math.round(fc/ft)+' FPS · '+c;fc=0;ft=0}}
/* หน้าตั้งค่า */
function html(tab){
 const chk=(k,label,note='')=>`<label class="chk tog"><input type="checkbox" ${st[k]?'checked':''} onchange="Settings.set('${k}',this.checked)"> ${label}${note}</label>`;
 const slide=(k,label,val,fn)=>`<label class="vol">${label} <b id="v_${k}">${Math.round(val*100)}%</b><input type="range" min="0" max="1" step="0.05" value="${val}" oninput="${fn}"></label>`;
 if(tab=='audio')return slide('master','🔊 '+L(['เสียงหลัก','Master volume']),st.master,"Settings.vol('master',this.value)")
  +slide('music','🎵 '+L(['เพลงประกอบ','Music']),Music.st.vol,"Settings.music(this.value)")
  +slide('sfx','🔧 '+L(['เสียงเอฟเฟกต์ (ไขควง ปุ่ม ฯลฯ)','Sound effects']),st.sfx,"Settings.sfxv(this.value)")
  +`<label class="chk tog"><input type="checkbox" ${s.mute?'checked':''} onchange="s.mute=this.checked;Settings.apply();ui()"> 🔇 ${L(['ปิดเสียงทั้งหมด','Mute everything'])}</label>
  <div class="row2"><button onclick="tone(523,.15,'triangle',.07);tone(784,.2,'triangle',.07,.12)">🔔 ${L(['ทดสอบเสียง','Test sound'])}</button><button onclick="Music.toggle();Menu.refresh()">${Music.playing?'⏸ '+L(['หยุดเพลง','Pause music']):'▶ '+L(['เล่นเพลง','Play music'])}</button></div>
  <small class="mu">${L(['คีย์ลัด: กด - / + เพื่อลด/เพิ่มเสียงได้ทุกเวลา','Shortcut: press - / + any time to change volume'])}</small>`;
 if(tab=='general')return `${typeof UI4!='undefined'?UI4.themeHTML():''}${window.UI7?UI7.html():''}<label>🌐 ${L(['ภาษา','Language'])}<select onchange="s.lang=this.value;save();Menu.refresh();ui();renderDock()"><option value="th"${s.lang=='th'?' selected':''}>ภาษาไทย</option><option value="en"${s.lang=='en'?' selected':''}>English</option></select></label>
  <label class="vol">🖱️ ${L(['ความไวเมาส์ตอนเดินเอง','Mouse speed while walking'])} <b id="v_sens">${Math.round((st.sens||1)*100)}%</b><input type="range" min=".2" max="3" step=".1" value="${st.sens||1}" oninput="Settings.vol('sens',this.value)"></label>
  ${chk('look','🖱️ '+L(['หันตามเมาส์ทันที ไม่ต้องกดค้าง','Look by moving the mouse, no button held']))}
  ${chk('fps','📈 '+L(['แสดง FPS และความละเอียดที่วาดจริง','Show FPS and render resolution']))}
  <div class="keys"><b>${L(['ปุ่มลัด','Shortcuts'])}</b><span><kbd>Esc</kbd> ${L(['เปิด/ปิดเมนู','menu'])}</span><span><kbd>Alt</kbd> ${L(['ตอนเดินเอง: เอาเมาส์ไปกดปุ่ม','while walking: free the mouse'])}</span><span><kbd>[</kbd> <kbd>]</kbd> ${L(['ความไวเมาส์','mouse speed'])}</span><span><kbd>-</kbd> <kbd>+</kbd> ${L(['ปรับเสียง','volume'])}</span><span><kbd>P</kbd> ${L(['ถ่ายรูปเครื่อง','photo'])}</span><span><kbd>←</kbd><kbd>→</kbd> ${L(['ในเกมบนจอ PC','in the PC game'])}</span></div>`;
 const q=(k,n,d)=>`<button class="qbtn ${st.q==k?'on':''}" onclick="Settings.preset('${k}')"><b>${n}</b><small>${d}</small></button>`;
 const w=Math.round(cv.clientWidth*pr()),h=Math.round(cv.clientHeight*pr());
 return `<div class="qrow">${q('low',L(['ต่ำ','Low']),L(['เครื่องช้า/มือถือ','slow PC / phone']))}${q('medium',L(['ปานกลาง','Medium']),L(['สมดุล','balanced']))}${q('high',L(['สูง','High']),L(['สวยสุด','best looking']))}</div>
 ${st.q=='custom'?`<div class="w">⚙ ${L(['กำหนดเอง','Custom'])}</div>`:''}
 <label>🖼 ${L(['ความละเอียดของภาพ','Render resolution'])} <b>${w}×${h}</b><select onchange="Settings.set('res',this.value=='auto'?'auto':+this.value)">${RES.map(([v,n])=>`<option value="${v}"${String(st.res)==String(v)?' selected':''}>${L(n)}</option>`).join('')}</select></label>
 <label>🌑 ${L(['เงา','Shadows'])}<select onchange="Settings.set('shadows',+this.value)">${[L(['ปิด','Off']),L(['ปกติ','Normal']),L(['นุ่ม ละเอียดสูง','Soft, high detail'])].map((n,i)=>`<option value="${i}"${+st.shadows==i?' selected':''}>${n}</option>`).join('')}</select></label>
 ${chk('aa','🪚 '+L(['ภาพขอบเรียบ (Anti-aliasing)','Anti-aliasing']),st.aa!==bootAA?` <button class="go sm" onclick="save();location.reload()">${L(['โหลดใหม่เพื่อใช้','Reload to apply'])}</button>`:'')}
 ${chk('glow','✨ '+L(['แสงเรืองของไฟ RGB','RGB glow']))}
 ${chk('fx','🎉 '+L(['เอฟเฟกต์ประกาย / พลุกระดาษ','Sparkles & confetti']))}
 ${chk('fps','📈 '+L(['แสดง FPS','Show FPS']))}`}
return{st,apply,preset,set,vol,nudge,gain,tick,html,pr,
 music(v){Music.setVol(v);Music.st.vol=+v;const e=$('v_music');if(e)e.textContent=Math.round(v*100)+'%';if(typeof save=='function')save()},
 sfxv(v){vol('sfx',v);tone(880,.05,'triangle')}}})();
