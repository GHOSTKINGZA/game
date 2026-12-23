/* envlight.js — soft "surroundings" light (environment map) so materials get gentle gradients and reflections
   instead of the flat plastic look. Built once from a tiny gradient sky + softbox scene with PMREM (no image files).
   Street: day / dusk / night versions picked from the street's own sun level. Low quality: off. */
window.EnvLight=(()=>{
if(typeof ren=='undefined'||!THREE.PMREMGenerator)return null;
if(window.Settings&&Settings.st&&Settings.st.q=='low')return null;
const pm=new THREE.PMREMGenerator(ren);
function make(top,mid,bot,boxes){
  const s=new THREE.Scene(),g=new THREE.SphereGeometry(40,32,16),c=[],p=g.attributes.position,tc=new THREE.Color(top),mc=new THREE.Color(mid),bc=new THREE.Color(bot),k=new THREE.Color();
  for(let i=0;i<p.count;i++){const y=p.getY(i)/40;y>0?k.copy(mc).lerp(tc,Math.pow(y,.6)):k.copy(mc).lerp(bc,Math.pow(-y,.5));c.push(k.r,k.g,k.b)}
  g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
  s.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
  (boxes||[]).forEach(([x,y,z,w,h,col])=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:col,side:THREE.DoubleSide}));q.position.set(x,y,z);q.lookAt(0,0,0);s.add(q)});
  const t=pm.fromScene(s,.04).texture;g.dispose();return t}
/* values are kept low: this adds soft fill + reflections on top of the existing lights, it does not replace them */
const bench=make(new THREE.Color(.36,.34,.32),new THREE.Color(.26,.23,.21),new THREE.Color(.11,.095,.085),[[0,14,8,16,6,new THREE.Color(1.15,1.1,1.02)],[-14,6,-6,8,6,new THREE.Color(.6,.62,.7)]]);
const day=make(new THREE.Color(.27,.34,.44),new THREE.Color(.26,.25,.23),new THREE.Color(.1,.095,.09),[[10,20,6,14,10,new THREE.Color(1.1,1.03,.9)]]);
const dusk=make(new THREE.Color(.3,.26,.32),new THREE.Color(.45,.28,.2),new THREE.Color(.1,.08,.08),[[16,6,4,12,5,new THREE.Color(1.2,.6,.35)]]);
const night=make(new THREE.Color(.03,.04,.08),new THREE.Color(.06,.06,.08),new THREE.Color(.03,.03,.03),[[0,3,10,20,2,new THREE.Color(.35,.28,.18)]]);
pm.dispose();
if(typeof sc!='undefined')sc.environment=bench;

const S=typeof Shop!='undefined'&&Shop.scene,hemi=S&&S.children.find(o=>o.isHemisphereLight);
let cur=null;
function tick(){if(S&&hemi){const dayF=1-(window.Look&&Look.night||0),want=dayF>.62?day:dayF>.28?dusk:night;if(want!==cur){cur=want;S.environment=want}
  /* by day the sun adds a lot inside: the shop's own surfaces take it down so nothing glares */const M=typeof World!='undefined'&&World.mats;if(M)for(const k of ['shopWall','shopFloor','counter'])M[k].color.setScalar(1-.36*dayF)}}
setInterval(tick,1000);tick();
return{bench,day,dusk,night,tick}})();
