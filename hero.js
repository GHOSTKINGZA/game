/* hero.js — ตัวละครหลักที่บังคับได้ (โมเดล glb ออกแบบเองใน Blender) + ระบบท่าทาง AnimationMixer
   ท่า: idle walk run jump crouch crouchwalk type wave — ใช้แทนตัวละครรูปทรงเดิมของพนักงานร้าน/ช่างหลังร้าน */
const Hero=(()=>{
/* ไฟล์เดียวมีทั้งตัวและ 4 ท่า (idle walk run jump) ; hero-small = ภาพผิวครึ่งขนาด สำหรับมือถือ */
const HEAD=1,mats=[];let tpl=null,clips=[],ready=false;const waiters=[];
function loadNew(){if(typeof THREE.GLTFLoader=='undefined')return load();
 const n=Look.small?'hero-small':'hero';
 new Promise((a,b)=>new THREE.GLTFLoader().load(window.HERO_URLS&&window.HERO_URLS[n]||'models/heroine/'+n+'.glb',a,undefined,b)).then(r=>{
  tpl=r.scene;tpl.scale.setScalar(1.09);   /* 1.7 ม. -> ~1.86 ม. เท่าตัวเดิม */
  clips=r.animations;
  tpl.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;
   const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>{if(m.isMeshStandardMaterial)m.defines=Object.assign({STANDARD:''},m.defines,{NOSNOW:''});if(m.map){m.emissive=new THREE.Color(0xffffff);m.emissiveMap=m.map;m.emissiveIntensity=0;mats.push(m)}})}});   /* self-light so the player isn't a black silhouette at night (shop.js light() drives emissiveIntensity) */
  fixHair(tpl);
  ready=true;waiters.splice(0).forEach(f=>{try{f()}catch(e){console.warn(e)}})}).catch(e=>{console.warn('hero new model failed, using old',e);load()})}
function load(){if(typeof THREE.GLTFLoader=='undefined')return console.warn('hero: loader missing');
 if(!window.HERO_GLB){const e=document.createElement('script');e.src='hero_model.js';e.onload=()=>window.HERO_GLB&&load();document.head.appendChild(e);return}   /* the old model is fetched only if the new one cannot be had */
 try{const bin=atob(window.HERO_GLB),buf=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)buf[i]=bin.charCodeAt(i);
  new THREE.GLTFLoader().parse(buf.buffer,'',gl=>{tpl=gl.scene;clips=gl.animations;
   /* สีใน glb เป็น linear: แปลงกลับให้ตรงกับฉากที่ใช้สีแบบ sRGB ตรง ๆ */
   tpl.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>{if(m.color)m.color.convertLinearToSRGB();if(m.emissive)m.emissive.convertLinearToSRGB()})}});
   ready=true;waiters.splice(0).forEach(f=>{try{f()}catch(e){console.warn(e)}})},e=>console.warn('hero parse',e))}catch(e){console.warn('hero load',e)}}
/* ระบบใส่กระดูกอัตโนมัติผูกผมยาวด้านหลังไว้กับแขน/ขา วิ่งแล้วผมกางเป็นปีก: ย้ายน้ำหนักของจุดที่อยู่หลังลำตัวไปที่หัว/อก/สะโพก
   ค่อยๆ ไล่จาก z=-.04 ถึง -.09 (ม.) กันรอยฉีก ; แขนขาจริงอยู่ที่ z≈.05 จึงไม่โดน */
function fixHair(root){const v=new THREE.Vector3();root.updateMatrixWorld(true);root.traverse(o=>{if(!o.isSkinnedMesh)return;const g=o.geometry,P=g.attributes.position,I=g.attributes.skinIndex,W=g.attributes.skinWeight,names=o.skeleton.bones.map(b=>b.name),id=n=>names.indexOf(n);
 const head=id('Head'),chest=id('Spine'),hips=id('Hips');if(head<0||chest<0||hips<0)return;
 o.skeleton.update();const H=new Float32Array(P.count*3);g.setAttribute('aHair',new THREE.BufferAttribute(H,3));
 for(let i=0;i<P.count;i++){o.boneTransform(i,v);v.applyMatrix4(o.matrixWorld);const t=Math.min(1,(-.04-v.z)/.05),back=t>0&&v.y>=.9?t:0;
  H[i*3]=back*Math.max(0,Math.min(1,(1.5-v.y)/.55));H[i*3+1]=Math.max(back,v.y>1.56&&v.z<.05?1:0);H[i*3+2]=v.x;
  if(!back)continue;
  const to=v.y>1.38?head:v.y>1.02?chest:hips,m=new Map();
  for(let k=0;k<4;k++){const b=I['get'+'XYZW'[k]](i),w=W['get'+'XYZW'[k]](i);if(!w)continue;const limb=/Arm|Hand|Shoulder|Leg|Foot|Toe/.test(names[b]);if(limb)m.set(to,(m.get(to)||0)+w*t);m.set(b,(m.get(b)||0)+(limb?w*(1-t):w))}
  const top=[...m].filter(e=>e[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,4),sum=top.reduce((a,e)=>a+e[1],0)||1;
  const e=k=>top[k]||[0,0];I.setXYZW(i,e(0)[0],e(1)[0],e(2)[0],e(3)[0]);W.setXYZW(i,e(0)[1]/sum,e(1)[1]/sum,e(2)[1]/sum,e(3)[1]/sum)}
 I.needsUpdate=W.needsUpdate=true})}
function clone(src){if(THREE.SkeletonUtils&&THREE.SkeletonUtils.clone)return THREE.SkeletonUtils.clone(src);return src.clone(true)}
/* คืนวัตถุหน้าตาเหมือน figure() เดิม (มีตัวแทนกระดูกปลอมให้โค้ดเก่าไม่พัง) */
function make(){if(!ready)return null;const g=new THREE.Group(),m=clone(tpl);g.add(m);
 m.traverse(o=>{if(o.isBone&&o.name=='Head')o.scale.setScalar(HEAD)});   /* โมเดล Meshy: ย่อหัวให้สัดส่วนเล็กลง */
 const sway={value:new THREE.Vector3()};m.traverse(o=>{if(o.isSkinnedMesh&&o.geometry.attributes.aHair)o.material=hairMat(o.material,sway)});
 const mixer=new THREE.AnimationMixer(m),acts={};clips.forEach(c=>{acts[c.name]=mixer.clipAction(c)});
 ['jump','crouch'].forEach(n=>{if(acts[n])acts[n].setLoop(THREE.LoopRepeat)});
 const O=()=>new THREE.Object3D(),arm=()=>{const a=O();a.userData.fore=O();return a},torso=O();
 const h={mixer,acts,sway,cur:null,play(name,fade=.2,ts=1){const a=acts[name]||acts.idle;if(!a)return;a.timeScale=ts;if(h.cur===a)return;a.reset().setEffectiveWeight(1).fadeIn(fade).play();if(h.cur)h.cur.fadeOut(fade);h.cur=a}};
 h.play('idle',0);
 return{g,hero:h,legs:[O(),O()],knees:[O(),O()],arms:[arm(),arm()],head:O(),body:O(),torso,hips:O(),face:null}}
/* เลือกท่าตามสถานะ แล้วอัปเดต mixer */
function anim(p,dt,moving,o){const h=p.f.hero;let n='idle',ts=1;
 if(o.air)n='jump';else if(o.crouch)n=moving?'crouchwalk':'crouch';else if(moving)n=o.run?'run':'walk';else if(o.type)n='type';else if(o.wave)n='wave';else if(o.cheer)n='cheer';
 if(n=='jump')ts=2.2;   /* คลิปกระโดด 1.9 วิ -> เร่งให้พอดีเวลาลอยจริง */
 if(n=='walk')ts=Math.max(.6,Math.min(1.6,(p.v||1.4)/1.5));
 h.play(n,n=='jump'?.12:.22,ts);h.mixer.update(dt);
 if(n=='idle'||!h.acts[n])pose(p.f.g,h,dt,h.kind=POSES[n]?n:'idle');else{const w=h.acts.idle.getEffectiveWeight();if(w>.01&&h.kind)pose(p.f.g,h,dt,h.kind,w)}
 /* no clip for this action (type, wave, crouch...): pose the bones ourselves instead of leaving the rig's T-pose. Setting off: the standing pose fades out with its clip, so the hands do not jump */
 swing(p.f.g,h,dt)}
/* shortcut: one spring per character, not per strand; back hair trails the movement. Real strand physics needs hair bones in the model */
const now=new THREE.Vector3(),goal=new THREE.Vector3(),fwd=new THREE.Vector3();
function swing(g,h,dt){dt=Math.min(.05,dt||0);if(!dt)return;g.getWorldPosition(now);const s=h.s||(h.s={last:now.clone(),vel:new THREE.Vector3(),t:0});s.t+=dt;
 goal.copy(s.last).sub(now).divideScalar(dt);s.last.copy(now);if(goal.length()>12)goal.set(0,0,0);   /* teleport */
 const sp=Math.min(5,goal.length());goal.setLength(sp*.035);goal.y+=sp*.014+Math.sin(s.t*(sp>.3?13:1.7))*(sp>.3?.016*Math.min(1,sp/2):.004);
 fwd.set(0,0,1).applyQuaternion(g.getWorldQuaternion(q1));const into=goal.dot(fwd);if(into>.01)goal.addScaledVector(fwd,.01-into);   /* never push hair into the body */
 const x=h.sway.value;s.vel.addScaledVector(goal.sub(x),90*dt).multiplyScalar(Math.exp(-9*dt));x.addScaledVector(s.vel,dt).clampLength(0,.2)}
function hairMat(src,sway){const m=src.clone();m.defines=Object.assign({},src.defines);   /* r128 clone() drops defines: without NOSNOW the snow settles on her hair, nose and shoulders */
 mats.push(m);m.onBeforeCompile=sh=>{sh.uniforms.uSway=sway;
 sh.vertexShader='attribute vec3 aHair;uniform vec3 uSway;varying vec3 vHair;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvHair=aHair;mvPosition.xyz+=(viewMatrix*vec4(uSway*aHair.x,0.)).xyz;gl_Position=projectionMatrix*mvPosition;');
 sh.fragmentShader='varying vec3 vHair;\n'+sh.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\nfloat strand=sin(vHair.z*620.+sin(vHair.z*137.)*2.)*.5+sin(vHair.z*291.)*.5;gl_FragColor.rgb*=1.+strand*.13*vHair.y;float band=clamp(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))-.8)*4.,0.,1.);gl_FragColor.rgb+=vec3(1.,.72,.84)*band*band*(.16+.1*strand)*vHair.y;\n/* black cloth: a little of the light that falls on it, more toward the edges, so legs and shorts have a shape */\nfloat dk=1.-smoothstep(.02,.07,max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b));if(dk>.01){vec3 li=min((reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)/max(diffuseColor.rgb,vec3(.004)),vec3(1.2));float rim=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));gl_FragColor.rgb+=li*dk*(vec3(.055,.055,.068)+vec3(.20,.20,.25)*rim*rim);}')};
 return m}
/* ท่ายืนตรง: หัวตั้ง แขนปล่อยข้างตัวเท่ากันสองข้าง เท้าอยู่ใต้สะโพก หายใจเบาๆ — หันกระดูกไปตามทิศที่ต้องการ (พิกัดตัวละคร หน้า=+z) จึงไม่ขึ้นกับแกนของโมเดล */
const both=(a,b,x,y,z)=>[['Left'+a,'Left'+b,x,y,z],['Right'+a,'Right'+b,-x,y,z]];
const LEGS=[...both('UpLeg','Leg',.02,-1,.04),...both('Leg','Foot',.01,-1,-.03),...both('Foot','ToeBase',.09,-.85,.52)];
const POSE=[...both('Arm','ForeArm',.2,-.98,0),...both('ForeArm','Hand',.08,-.98,.16),['neck','Head',0,1,0],['Head','head_end',0,1,.04],...LEGS];
/* พิมพ์คีย์บอร์ด: แขนท่อนบนลง ท่อนล่างยื่นไปข้างหน้า ก้มหน้ามองจอ · โบกมือ: แขนขวายกขึ้นแล้วแกว่ง */
const POSES={idle:POSE,
 type:[['RightArm','RightForeArm',-.22,-.86,.46],['RightForeArm','RightHand',-.1,-.22,1],['LeftArm','LeftForeArm',.22,-.86,.46],['LeftForeArm','LeftHand',.1,-.22,1],['neck','Head',0,1,.12],['Head','head_end',0,.9,.42],...LEGS],
 wave:[['RightArm','RightForeArm',-.85,.5,.12],['RightForeArm','RightHand',-.08,1,.1],['LeftArm','LeftForeArm',.2,-.98,0],['LeftForeArm','LeftHand',.08,-.98,.16],['neck','Head',.05,1,0],['Head','head_end',.11,1,.04],...LEGS],
 cheer:[...both('Arm','ForeArm',.5,.85,.1),...both('ForeArm','Hand',.12,1,.05),['neck','Head',0,1,0],['Head','head_end',0,1,-.05],...LEGS],
 crouch:POSE,crouchwalk:POSE};
const va=new THREE.Vector3(),vb=new THREE.Vector3(),q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),q3=new THREE.Quaternion();
function pose(g,h,dt,kind='idle',w=h.cur&&h.cur.getEffectiveWeight()||0){h.b=h.b||{};h.t=(h.t||0)+dt;h.w=Math.min(1,w);
 for(const [a,c,x0,y0,z] of POSES[kind]){let x=x0,y=y0;
  if(kind=='type'&&a.endsWith('ForeArm'))y+=.07*Math.sin(h.t*12+(a[0]=='R'?0:1.9));   /* fingers tapping */
  if(kind=='wave'&&a=='RightForeArm')x+=.55*Math.sin(h.t*7);if(kind=='cheer'&&a.endsWith('ForeArm'))x+=.35*Math.sin(h.t*9);const bone=h.b[a]||(h.b[a]=g.getObjectByName(a)),tip=h.b[c]||(h.b[c]=g.getObjectByName(c));if(!bone||!tip)continue;
  bone.updateWorldMatrix(true,true);bone.getWorldPosition(va);tip.getWorldPosition(vb).sub(va).normalize();
  if(kind=='idle'&&a.endsWith('Arm'))x+=Math.sign(x)*.014*Math.sin(h.t*1.8);
  va.set(x,y,z).normalize().applyQuaternion(g.getWorldQuaternion(q1));
  q2.setFromUnitVectors(vb,va);bone.getWorldQuaternion(q3).premultiply(q2);bone.parent.getWorldQuaternion(q1).invert();
  bone.quaternion.slerp(q3.premultiply(q1),h.w)}}
function onReady(f){ready?f():waiters.push(f)}
loadNew();
return{make,anim,onReady,mats,get ready(){return ready}}})();
