import * as T from '../vendorBridge/three.js';
import {industrialSceneryModel} from './IndustrialSceneryDetail.js';
import {sceneryBuilder as builder} from './SceneryGeometry.js';
import {skinVertices,sampleAnimation} from './ModelRig.js';
import {creatureInspectionModel} from '../creatures/CreatureModels.js';
export const LAB_SCENERY={core:'Blue Lab — Reactor core',mound:'Blue Lab — Robot scrap mound',wall:'Blue Lab — Wall bay',pipe:'Blue Lab — Foreground pipe',containment:'Blue Lab — Containment bay',transfer:'Blue Lab — Transfer bay',maintenance:'Blue Lab — Maintenance bay'};
const cache=new Map();
function core(){
 const b=builder(LAB_SCENERY.core),{add,box,ring}=b;
 box(4.8,4.8,.24,[0,0,-.55],'dark');
 for(const x of [-2.15,2.15]){box(.4,4.8,.7,[x,0,-.3]);for(let y=-2;y<=2;y+=.45)box(.44,.06,.78,[x,y,-.25],'steel');}
 add(new T.CylinderGeometry(1.64,1.64,.38,48),'shell',[0,0,-.25],[Math.PI/2,0,0]);
 ring(1.6,.18,[0,0,0]);ring(1.34,.08,[0,0,.16],'dark');ring(1.25,.045,[0,0,.21],'glow');
 add(new T.SphereGeometry(.85,28,18),'energy',[0,0,.1]);
 ring(.98,.045,[0,0,.8],'steel',[.65,.15,0]);ring(1.02,.045,[0,0,.8],'steel',[-.6,-.25,0]);
 for(let i=0;i<12;i++){const a=i*Math.PI/6,x=Math.cos(a)*1.49,y=Math.sin(a)*1.49;
  add(new T.BoxGeometry(.33,.16,.27),'shell',[x,y,.25],[0,0,a]);
  add(new T.CylinderGeometry(.055,.055,.12,8),'steel',[Math.cos(a)*1.72,Math.sin(a)*1.72,.18],[Math.PI/2,0,0]);
 }
 for(const sign of [-1,1]){box(.28,1.05,.38,[sign*.9,-1.91,-.15]);box(.1,.5,.42,[sign*.9,-1.9,.05],'glow');}
 box(3.5,.28,.85,[0,-2.3,-.12]);box(1.1,.3,.2,[0,1.98,.02],'dark');box(.75,.07,.22,[0,1.98,.03],'warning');
 return industrialSceneryModel(b,'labCore');
}
function wall(){
 const b=builder(LAB_SCENERY.wall),{box,add}=b;
 box(4.8,4.8,.2,[0,0,-.3],'dark');
 for(const x of [-1.2,1.2])for(const y of [-1.2,1.2]){box(2.3,2.3,.15,[x,y,-.15]);box(2.15,.025,.04,[x,y+.98,-.05],'steel');}
 for(const x of [-2.35,2.35]){box(.15,4.8,.28,[x,0,0],'steel');box(.035,3.8,.31,[x,0,.02],'glow');}
 box(4.8,.17,.3,[0,-2.2,0],'steel');
 for(let x=-1.7;x<1.8;x+=.18)box(.07,.38,.06,[x,-1.75,.02],'dark');
 for(const y of [1.65,1.88])add(new T.CylinderGeometry(.06,.06,4.7,10),'steel',[0,y,.05],[0,0,Math.PI/2]);
 return industrialSceneryModel(b,'labWall');
}
function pipe(){const b=builder(LAB_SCENERY.pipe);b.add(new T.CylinderGeometry(.12,.12,5,16),'shell',[0,0,0],[0,0,Math.PI/2]);for(const x of [-2,-1,0,1,2]){b.add(new T.CylinderGeometry(.17,.17,.1,16),'steel',[x,0,0],[0,0,Math.PI/2]);b.box(.14,.45,.12,[x,-.18,-.08],'dark');}return industrialSceneryModel(b,'labPipe');}
function mound(){
 const b=builder(LAB_SCENERY.mound),source=creatureInspectionModel('display',1);
 // Bake the existing articulated humanoid machine into varied inert poses.
 b.model.materials.push(...source.materials.map(m=>({...m,id:'robot-'+m.id,color:m.id==='optic'?'#233a40':'#607382',automotive:{...m.automotive,emissive:'#000000',emissiveIntensity:0}})));
 const clip=source.animations.find(a=>a.id==='defeat'||a.name==='defeat');
 for(let i=0;i<9;i++){
  const pose=sampleAnimation(source,clip?.id,clip?.duration||3),skinned=skinVertices(source,pose,{normals:true}),byId=new Map(skinned.map(v=>[v.id,v]));
  const layer=i<4?0:i<7?1:2,col=layer===0?i:layer===1?i-4:i-7;
  const matrix=new T.Matrix4().compose(new T.Vector3((col-(layer===0?1.5:layer===1?1:.5))*1.0,layer*.42,(i%3-1)*.22),new T.Quaternion().setFromEuler(new T.Euler((i%3-1)*.12,(i%2?1:-1)*Math.PI/2+(i%3-1)*.23,(i%2?.10:-.12))),new T.Vector3(.95,.95,.95));
  const normal=new T.Matrix3().getNormalMatrix(matrix),ids=new Map();
  for(const v of skinned){const id='v-'+b.model.nextId++;ids.set(v.id,id);b.model.vertices.push({id,position:new T.Vector3(...v.position).applyMatrix4(matrix).toArray(),weights:[]});}
  for(const f of source.faces)b.model.faces.push({...f,id:'f-'+b.model.nextId++,vertices:f.vertices.map(id=>ids.get(id)),material:'robot-'+f.material,cornerNormals:f.cornerNormals?.map((n,k)=>new T.Vector3(...n).applyMatrix3(byId.get(f.vertices[k]).normalMatrix).applyMatrix3(normal).normalize().toArray())});
 }
 // Broken cables, detached plating and chassis fragments bind the pile together.
 for(let i=0;i<12;i++)b.add(new T.TorusGeometry(.15+(i%3)*.025,.014,5,14,Math.PI*1.4),'dark',[(i%6-2.5)*.65,.08+Math.floor(i/6)*.18,.2+(i%2)*.15],[Math.PI/2,0,i*.6]);
 return industrialSceneryModel(b,'labMound');
}
// Containment gallery modules are shallow architecture behind the play plane.
function creatureBay(kind){
 const b=builder(LAB_SCENERY[kind]),{box,add}=b;
 const B=(w,h,d,x,y,z,m)=>box(w,h,d,[x,y,z],m);
 const tint={containment:'#3f5055',transfer:'#484a46',maintenance:'#354f50'}[kind];
 for(const [id,color] of [['bayWall',tint],['bayRim','#626a65'],['bayRust','#91664b']]){
  b.model.materials.push({id,name:id,color,automotive:{preset:'gltf-pbr',metalness:.32,roughness:.81}});
 }
 B(8,5.2,.12,0,0,-.48,'bayWall');
 b.model.materials.push({id:'bayLamp',name:'Warm status lamp',color:'#d8aa62',
  automotive:{preset:'gltf-pbr',roughness:.68,emissive:'#db9140',emissiveIntensity:.46}});
 B(8,.55,.18,0,-2.32,-.36,'dark');
 B(8,.24,.27,0,2.38,-.26,'bayRim');
 B(7.95,.10,.18,0,-1.95,-.28,'bayRim');
 for(const x of [-3.83,3.83]){
  B(.32,5.18,.30,x,0,-.22,'bayRim');
  B(.07,4.61,.11,x+.10,.22,-.021,'bayRust');
 }
 add(new T.CylinderGeometry(.07,.07,7.65,8),'bayRust',[0,1.92,-.18],[0,0,Math.PI/2]);
 for(const x of [-3.18,-.70,1.32,3.04])B(.105,.26,.18,x,1.92,-.18,'bayRim');
 // Low utility conduit provides a continuous visual shelf below the windows.
 add(new T.CylinderGeometry(.057,.057,7.60,6),'bayRust',[0,-1.57,-.195],[0,0,Math.PI/2]);
 for(const x of [-2.62,1.04,2.83])B(.09,.20,.12,x,-1.57,-.15,'bayRim');
 if(kind==='containment'){
  for(const x of [-1.76,.06,1.88]){
   B(1.63,2.12,.18,x,-.02,-.30,'bayRim');
   B(1.45,1.86,.13,x,.06,-.19,'dark');
   B(1.35,.105,.13,x,-.84,-.095,'bayRust');
   for(const dx of [-.46,-.23,0,.23,.46])B(.034,1.62,.085,x+dx,.08,-.07,'bayWall');
  }
 }else if(kind==='transfer'){
  B(4.75,2.98,.20,-.35,-.35,-.29,'bayRim');
  B(4.47,2.70,.13,-.35,-.34,-.16,'dark');
  for(let j=0;j<12;j++) B(4.27,.072,.12,-.35,-1.55+j*.21,-.064,'bayWall');
  for(const x of [-2.74,2.04])B(.115,2.95,.19,x,-.38,-.065,'bayRust');
  B(.31,.58,.16,2.60,-.43,-.10,'bayRim'); B(.12,.095,.04,2.60,-.34,.008,'warning');
 }else{
  for(const [x,w,h,y] of [[-2.18,1.62,1.72,-.58],[.16,2.66,1.1,-.20],[2.47,1.30,2.02,-.45]]){
   B(w,h,.22,x,y,-.23,'bayRim');B(w-.16,h-.16,.08,x,y,-.085,'bayWall');
   for(let k=0;k<5;k++) B(w-.32,.037,.074,x,y+.26-k*.10,-.025,'dark');
   B(.16,.08,.071,x+(w-.28)/2,y-h/2+.16,-.022,'warning');
  }
 }
 const x=kind==='transfer'?-2.49:kind==='maintenance'?2.58:-2.62;
 B(.58,.13,.16,x,1.49,-.085,'dark');B(.40,.045,.05,x,1.43,.025,'bayLamp');
 B(.22,.30,.08,x,-1.10,-.25,'dark');B(.075,.10,.045,x,-1.08,-.18,'bayLamp');
 return industrialSceneryModel(b,'labGallery');
}
const labRecipes={core,mound,wall,pipe,containment:()=>creatureBay('containment'),
 transfer:()=>creatureBay('transfer'),maintenance:()=>creatureBay('maintenance')};
export function labSceneryModel(ref){
 const key=Object.keys(LAB_SCENERY).find(k=>LAB_SCENERY[k]===ref);
 if(!key)return null;
 if(!cache.has(ref))cache.set(ref,labRecipes[key]());
 return cache.get(ref);
}
export function labSceneryPlacement(kind,x,y,w,h,depth){return {id:'lab-'+kind+'-'+x+'-'+y,name:LAB_SCENERY[kind],model:{ref:LAB_SCENERY[kind]},x,y,w,h,baseW:w,baseH:h,anchor:kind==='mound'?'bottom':'center',depth,rotation:0};}
