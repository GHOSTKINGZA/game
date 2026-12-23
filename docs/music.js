/* music.js — เพลงประกอบ: เพลงในตัว (สังเคราะห์สด) + เพลงที่ผู้เล่นใส่เอง
   เพลงที่ใส่เองเก็บในเบราว์เซอร์เครื่องนี้ (IndexedDB) ไม่ได้ส่งออกไปที่ไหน */
const Music=(()=>{
const SONGS=[
 {n:['Lo-fi ร้านคอม','Lo-fi Shop'],bpm:76,root:57,wave:'triangle',drums:1,prog:[[0,3,7,10],[-4,0,3,7],[3,7,10,14],[-2,2,5,9]]},
 {n:['ค่ำคืนชิลๆ','Chill Night'],bpm:62,root:53,wave:'sine',drums:0,prog:[[0,4,7,11],[-3,0,4,7],[5,9,12,16],[-5,-1,2,5]]},
 {n:['อาร์เคด 8-bit','8-bit Arcade'],bpm:118,root:60,wave:'square',drums:2,prog:[[0,4,7,12],[5,9,12,17],[7,11,14,19],[5,9,12,17]]},
 {n:['ตลาดนัดยามเย็น','Evening Market'],bpm:96,root:55,wave:'triangle',drums:1,prog:[[0,2,7,9],[5,7,12,14],[3,7,10,12],[-2,2,5,9]]},
 {n:['ฝนพรำหน้าร้าน','Rainy Window'],bpm:66,root:50,wave:'sine',drums:0,prog:[[0,3,7,10],[5,8,12,15],[-2,2,5,9],[3,7,10,14]]}];
const st={on:true,i:0,vol:.45,shuffle:false};
let files=[],playing=false,bus,an,data,gen,timer=null,step=0,next=0,noiseBuf,el=null,smooth=0,onchange=()=>{};
const total=()=>SONGS.length+files.length,isFile=()=>st.i>=SONGS.length;
const title=i=>i<SONGS.length?L(SONGS[i].n):files[i-SONGS.length].name;
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
function graph(){const ac=audio();if(!ac)return null;if(!bus){bus=ac.createGain();an=ac.createAnalyser();an.fftSize=256;an.smoothingTimeConstant=.7;data=new Uint8Array(an.frequencyBinCount);bus.connect(an);an.connect(ac.destination);
 noiseBuf=ac.createBuffer(1,ac.sampleRate*.4,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}volume();return ac}
let duck=1;function volume(){if(bus)bus.gain.value=s.mute?0:st.vol*Settings.st.master*duck}
/* ---------- เพลงสังเคราะห์ ---------- */
const hz=m=>440*Math.pow(2,(m-69)/12);
function note(f,t,d,type,v,att=.01,cut=0){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+d);let n=o;if(cut){const fl=AC.createBiquadFilter();fl.type='lowpass';fl.frequency.value=cut;o.connect(fl);n=fl}n.connect(g);g.connect(gen);o.start(t);o.stop(t+d+.05)}
function hit(t,d,v,type,freq){const n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();n.buffer=noiseBuf;f.type=type;f.frequency.value=freq;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);n.connect(f);f.connect(g);g.connect(gen);n.start(t);n.stop(t+d)}
function kick(t){const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(42,t+.16);g.gain.setValueAtTime(.5,t);g.gain.exponentialRampToValueAtTime(.0001,t+.24);o.connect(g);g.connect(gen);o.start(t);o.stop(t+.26)}
function tick(){const S=SONGS[st.i];if(!S||!AC)return;const six=60/S.bpm/4;if(next<AC.currentTime)next=AC.currentTime+.05;
 while(next<AC.currentTime+.35){const b=step%16,bar=Math.floor(step/16),ch=S.prog[bar%S.prog.length],t=next+(b%2?six*.12:0),sq=S.wave=='square';
  if(b==0)ch.forEach(n=>note(hz(S.root+n),t,six*16,sq?'triangle':S.wave,.07,.25,1100));
  if(b==0||b==7||b==10||(sq&&b%4==2))note(hz(S.root+ch[0]-24),t,six*3,sq?'square':'sine',sq?.07:.22,.02,sq?500:0);
  if(S.drums){if(b==0||b==8||(S.drums==2&&b%4==0)||b==11&&bar%2)kick(t);if(b==4||b==12)hit(t,.16,.16,'bandpass',1800);if(b%2==0)hit(t,.04,b%4?.07:.035,'highpass',7000)}
  const r=Math.abs(Math.sin((bar%8)*91.7+b*13.3+st.i*7));
  if((sq||b%2==0)&&r>(sq?.55:.68))note(hz(S.root+ch[Math.floor(r*997)%ch.length]+(r>.9?24:12)),t,six*(sq?2:5),sq?'square':'triangle',sq?.045:.11,.01,sq?2600:2000);
  next+=six;step++}}
function stopGen(){clearInterval(timer);timer=null;if(gen){gen.disconnect();gen=null}}
/* ---------- ควบคุม ---------- */
function halt(){stopGen();if(el)el.pause()}
function play(restart){const ac=graph();if(!ac)return;st.on=true;if(st.i>=total())st.i=0;halt();playing=true;
 if(isFile()){const f=files[st.i-SONGS.length];if(!el){el=new Audio();el.addEventListener('ended',()=>skip(1,true));el.addEventListener('error',()=>{playing=false;toast(L(['เล่นไฟล์นี้ไม่ได้ ลองใช้ .mp3 / .m4a / .ogg','Cannot play this file — try .mp3 / .m4a / .ogg']));onchange()});ac.createMediaElementSource(el).connect(bus)}
  if(el._id!==f.url){el.src=f.url;el._id=f.url}else if(restart)el.currentTime=0;el.play().catch(()=>{playing=false;onchange()})}
 else{gen=ac.createGain();gen.connect(bus);step=0;next=0;timer=setInterval(tick,90);tick()}onchange()}
function pause(){st.on=false;playing=false;halt();onchange()}
const toggle=()=>playing?pause():play();
function skip(d,auto){const n=total();if(st.shuffle&&n>1){let j=st.i;while(j==st.i)j=Math.floor(Math.random()*n);st.i=j}else if(auto&&isFile()){const k=files.length;st.i=SONGS.length+((st.i-SONGS.length+d+k)%k)}else st.i=(st.i+d+n)%n;play(true)}
const select=i=>{st.i=i;play(true)};
const setVol=v=>{st.vol=+v;volume()};
/* ---------- เก็บเพลงของผู้เล่น ---------- */
function db(fn){return new Promise(res=>{try{const r=indexedDB.open('pcsim-music',1);r.onupgradeneeded=()=>r.result.createObjectStore('songs',{keyPath:'id',autoIncrement:true});r.onsuccess=()=>{const tx=r.result.transaction('songs','readwrite'),q=fn(tx.objectStore('songs'));tx.oncomplete=()=>{r.result.close();res(q&&q.result)};tx.onerror=tx.onabort=()=>res(null)};r.onerror=()=>res(null)}catch(e){res(null)}})}
const entry=(id,name,blob)=>({id,name,url:URL.createObjectURL(blob)});
async function addFiles(list){const add=[...list].filter(f=>f.type.startsWith('audio/')||/\.(mp3|m4a|aac|ogg|oga|wav|flac|opus|webm)$/i.test(f.name));if(!add.length){toast(L(['ไม่พบไฟล์เสียง','No audio files found']));return}
 const first=total();let saved=true;for(const f of add){const name=f.name.replace(/\.[^.]+$/,''),id=await db(o=>o.add({name,blob:f}));if(id==null)saved=false;files.push(entry(id,name,f))}
 st.i=first;play(true);toast(saved?L([`🎵 เพิ่มเพลงแล้ว ${add.length} เพลง`,`🎵 Added ${add.length} song(s)`]):L(['เล่นได้ แต่เบราว์เซอร์ไม่ยอมบันทึก — ปิดหน้าแล้วต้องใส่ใหม่','Playing, but the browser would not save it']))}
function remove(k){const f=files[k];if(!f)return;const cur=st.i==SONGS.length+k,was=playing;if(cur){halt();playing=false;if(el){el.removeAttribute('src');el._id=null}}files.splice(k,1);URL.revokeObjectURL(f.url);if(f.id!=null)db(o=>o.delete(f.id));if(cur){st.i=0;if(was)play()}else if(st.i>SONGS.length+k)st.i--;onchange()}
async function load(){const rows=await db(o=>o.getAll());if(rows)files=rows.map(r=>entry(r.id,r.name,r.blob));if(st.i>=total())st.i=0;onchange()}
/* ระดับเสียงเบส 0..1 สำหรับไฟ RGB เต้นตามเพลง */
function level(){let v=0;if(playing&&an&&!s.mute){an.getByteFrequencyData(data);for(let i=1;i<12;i++)v+=data[i];v=Math.pow(v/11/255,1.6)*1.5}smooth=Math.max(v,smooth*.88);return Math.min(1,smooth)}
function html(){const row=i=>`<div class="song ${st.i==i?'on':''}"><button onclick="Music.select(${i})">${st.i==i&&playing?'▶ ':''}${esc(title(i))}</button>${i>=SONGS.length?`<button title="ลบ" onclick="Music.remove(${i-SONGS.length})">🗑</button>`:''}</div>`;
 return `<div class="mrow"><button onclick="Music.skip(-1)">⏮</button><button class="big" onclick="Music.toggle()">${playing?'⏸ '+L(['หยุด','Pause']):'▶ '+L(['เล่น','Play'])}</button><button onclick="Music.skip(1)">⏭</button><button class="${st.shuffle?'on':''}" onclick="Music.shuffle()">🔀</button></div>
 <label>${L(['ความดังเพลง','Music volume'])}<input type="range" min="0" max="1" step="0.01" value="${st.vol}" oninput="Music.setVol(this.value)"></label>
 ${s.mute?`<div class="w">${L(['ตอนนี้ปิดเสียงอยู่ กดปุ่ม 🔇 ด้านบนเพื่อเปิด','Sound is muted — tap 🔇 above'])}</div>`:''}
 <label class="file">➕ ${L(['ใส่เพลงของคุณเอง (เลือกได้หลายไฟล์)','Add your own songs'])}<input type="file" accept="audio/*,.mp3,.m4a,.ogg,.wav,.flac" multiple onchange="Music.addFiles(this.files)"></label>
 <small>${L(['เพลงในตัว','Built-in'])}</small>${SONGS.map((_,i)=>row(i)).join('')}<small>${L(['เพลงของฉัน','My songs'])}</small>${files.length?files.map((_,k)=>row(SONGS.length+k)).join(''):`<div class="w mu">${L(['ยังไม่มี','None yet'])}</div>`}`}
/* เบราว์เซอร์ให้เสียงเริ่มได้หลังผู้เล่นแตะหน้าจอครั้งแรก */
let armed=false;addEventListener('pointerdown',e=>{if(armed)return;armed=true;setTimeout(()=>{if(st.on&&!playing)play()},60)},true);
return{get duck(){return duck},set duck(v){if(Math.abs(v-duck)>.01){duck=v;volume()}},st,play,pause,toggle,skip,select,setVol,volume,addFiles,remove,load,level,html,shuffle(){st.shuffle=!st.shuffle;onchange()},set onchange(f){onchange=f},get playing(){return playing},get current(){return title(Math.min(st.i,total()-1))}}})();
