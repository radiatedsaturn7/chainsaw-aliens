import {FROZEN_CORE_SCENERY} from './FrozenCoreCampaign.js';
import {frozenCoreSceneryRecipes} from './FrozenCoreScenery.js';
import * as T from '../vendorBridge/three.js';
import {EXPEDITION_SCENERY,expeditionRecipes} from './ExpeditionScenery.js';
import {industrialSceneryModel} from './IndustrialSceneryDetail.js';
import {textureSceneryModel} from './ScenerySurfaceTextures.js';
import {sceneryBuilder} from './SceneryGeometry.js';
import {levelTileProfile} from './LevelTerrain3D.js';

export const ENVIRONMENT_SCENERY = {
 ...EXPEDITION_SCENERY,
 dock: 'Dark Scenery — Loading dock', office: 'Dark Scenery — Office',
 hospital: 'Dark Scenery — Hospital ward', tower: 'Dark Scenery — Radio tower',
 yard: 'Dark Scenery — Snowbound service yard',
 frozenOffice: 'Frozen Core — Human-scale office backdrop', frozenDock: 'Frozen Core — Human-scale loading dock',
 frozenHospital: 'Frozen Core — Human-scale hospital backdrop',
 chair: 'Dark Props — Office chair', desk: 'Dark Props — Desk and terminal',
 bench: 'Dark Props — Waiting bench', locker: 'Dark Props — Locker bank',
 cabinet: 'Dark Props — Filing cabinet', crate: 'Dark Props — Cargo crate',
 pallet: 'Dark Props — Wooden pallet', barrel: 'Dark Props — Industrial barrel',
 bed: 'Dark Props — Hospital bed', iv: 'Dark Props — IV stand',
 trolley: 'Dark Props — Medical trolley', lamp: 'Dark Props — Caged wall lamp',
 cables: 'Dark Props — Hanging cables', callBox: 'Dark Props — Emergency call box',
 tile: 'Blue Lab — Solid tile', rampUp: 'Blue Lab — Ramp up', rampDown: 'Blue Lab — Ramp down'
};
const ALL_ENVIRONMENT_SCENERY={...ENVIRONMENT_SCENERY,...FROZEN_CORE_SCENERY};
const cache = new Map();
function builder(name) {
 const b = sceneryBuilder(name);
 b.model.materials.push(
  {id:'concrete',name:'Stained concrete',color:'#343e45',automotive:{metalness:0,roughness:.95}},
  {id:'paint',name:'Aged green paint',color:'#344f4d',automotive:{metalness:.25,roughness:.72}},
  {id:'wood',name:'Weathered wood',color:'#51483a',automotive:{metalness:0,roughness:.9}},
  {id:'cloth',name:'Worn upholstery',color:'#24363b',automotive:{metalness:0,roughness:.98}},
  {id:'linen',name:'Dull hospital linen',color:'#8b9b94',automotive:{metalness:0,roughness:.95}},
  {id:'rust',name:'Oxidized metal',color:'#614536',automotive:{metalness:.35,roughness:.9}},
  {id:'red',name:'Warning beacon',color:'#c54a39',automotive:{emissive:'#8c1008',emissiveIntensity:.8,roughness:.4}}
 );
 if((name===ENVIRONMENT_SCENERY.dock||name===ENVIRONMENT_SCENERY.frozenDock))b.model.materials.push(
  {id:'shutter',name:'Dulled galvanized shutter',color:'#47565b',automotive:{metalness:.48,roughness:.77}},
  {id:'shutterLip',name:'Shutter roll edge',color:'#5e6b6c',automotive:{metalness:.42,roughness:.7}}
 );
 if((name===ENVIRONMENT_SCENERY.office||name===ENVIRONMENT_SCENERY.frozenOffice))b.model.materials.push(
  {id:'blind',name:'Faded office blinds',color:'#657063',automotive:{metalness:.15,roughness:.83}},
  {id:'glassNight',name:'Cold glass behind blinds',color:'#1c2e3d',automotive:{metalness:.1,roughness:.5}}
 );
 return b;
}
// All props use meters with their floor at y=0. This same geometry is also
// embedded in room backdrops; no background-only or foreground-only copies.
function at(b,x,y,z,s=1) {
 const p=a=>[x+a[0]*s,y+a[1]*s,z+a[2]*s];
 return {add:(g,m,pos=[0,0,0],r)=>b.add(g.scale(s,s,s),m,p(pos),r),
  box:(w,h,d,pos,m)=>b.box(w*s,h*s,d*s,p(pos),m)};
}
function rod(b,a,c,r=.025,mat='steel') {
 const from=new T.Vector3(...a),to=new T.Vector3(...c),delta=to.clone().sub(from);
 const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.clone().normalize());
 const rotation=new T.Euler().setFromQuaternion(q);
 b.add(new T.CylinderGeometry(r,r,delta.length(),8),mat,from.add(to).multiplyScalar(.5).toArray(),[rotation.x,rotation.y,rotation.z]);
}
function wheel(b,x,y,z,r=.07) {b.add(new T.CylinderGeometry(r,r,.06,12),'dark',[x,y,z],[Math.PI/2,0,0]);}
function chair(b) {
 b.box(.5,.09,.48,[0,.48,0],'cloth');b.box(.47,.5,.08,[0,.77,-.22],'cloth');
 rod(b,[0,.08,0],[0,.45,0],.045);
 for(let i=0;i<5;i++){const a=i*Math.PI*2/5,x=Math.cos(a)*.28,z=Math.sin(a)*.28;rod(b,[0,.12,0],[x,.09,z]);wheel(b,x,.065,z,.045);}
 for(const x of [-.29,.29]){rod(b,[x,.46,0],[x,.67,0]);b.box(.065,.04,.35,[x,.69,0],'dark');}
}
function desk(b) {
 b.box(1.45,.07,.7,[0,.77,0],'wood');
 for(const x of [-.64,.64]){b.box(.06,.73,.6,[x,.365,0],'steel');b.box(.2,.04,.65,[x,.02,0],'dark');}
 b.box(.4,.45,.55,[-.39,.5,0],'shell');
 for(const y of [.38,.58]){b.box(.35,.17,.025,[-.39,y,.29],'steel');b.box(.12,.025,.035,[-.39,y,.315],'dark');}
 b.box(.48,.36,.07,[.1,1.13,-.1],'dark');b.box(.41,.28,.01,[.1,1.13,-.057],'energy');
 rod(b,[.1,.8,-.1],[.1,1,-.1],.035);b.box(.23,.025,.18,[.1,.82,-.1],'steel');
 b.box(.42,.025,.16,[.1,.825,.19],'dark');
 for(let i=0;i<9;i++)b.box(.025,.006,.11,[-.07+i*.04,.842,.19],'steel');
}
function bench(b) {
 for(const x of [-.6,0,.6]){b.box(.54,.09,.5,[x,.47,0],'cloth');b.box(.54,.47,.08,[x,.73,-.22],'cloth');}
 rod(b,[-.85,.36,0],[.85,.36,0],.05);
 for(const x of [-.7,.7])for(const z of [-.19,.19])rod(b,[x,.04,z],[x,.43,z]);
}
function locker(b) {
 b.box(1.24,1.9,.45,[0,.95,0],'dark');
 for(const x of [-.4,0,.4]){b.box(.38,1.82,.04,[x,.96,.25],'paint');
  for(const y of [1.55,1.62,1.69,.25,.32])b.box(.23,.022,.015,[x,y,.277],'dark');
  b.box(.035,.18,.035,[x+.12,1,.29],'steel');b.box(.09,.04,.015,[x,1.35,.278],'warning');}
}
function cabinet(b) {
 b.box(.52,1.2,.56,[0,.6,0],'paint');
 for(let i=0;i<4;i++){const y=.17+i*.29;b.box(.46,.26,.03,[0,y,.3],'steel');b.box(.16,.025,.06,[0,y,.335],'dark');b.box(.12,.045,.01,[0,y+.07,.321],'linen');}
}
function pallet(b) {
 for(const x of [-.5,0,.5])b.box(.15,.13,.85,[x,.08,0],'wood');
 for(let i=0;i<6;i++)b.box(.16,.05,.92,[-.5+i*.2,.17,0],'wood');
}
function crate(b) {
 b.box(.98,.86,.82,[0,.45,0],'wood');
 for(const x of [-.45,.45])for(const z of [-.4,.4])b.box(.1,.94,.08,[x,.47,z],'steel');
 for(const y of [.09,.83]){b.box(1.04,.09,.86,[0,y,0],'steel');}
 for(let x=-.3;x<.4;x+=.2)b.box(.013,.7,.008,[x,.46,.415],'dark');
 b.box(.26,.17,.015,[.13,.52,.423],'warning');
}
function barrel(b) {
 b.add(new T.CylinderGeometry(.29,.29,.84,20),'paint',[0,.45,0]);
 for(const y of [.06,.25,.65,.87])b.add(new T.TorusGeometry(.29,.018,6,20),'steel',[0,y,0],[Math.PI/2,0,0]);
 b.add(new T.CylinderGeometry(.05,.05,.025,8),'rust',[.13,.88,0]);
 b.box(.18,.22,.015,[0,.45,.29],'warning');
}
function bed(b) {
 b.box(.95,.09,1.95,[0,.43,0],'steel');b.box(.9,.16,1.88,[0,.56,0],'linen');
 b.box(.65,.12,.35,[0,.7,-.65],'cloth');
 for(const z of [-.95,.95]){for(const x of [-.47,.47]){rod(b,[x,.12,z],[x,.98,z],.035);wheel(b,x,.09,z);}
  rod(b,[-.47,.98,z],[.47,.98,z],.035);
  for(const x of [-.24,0,.24])rod(b,[x,.45,z],[x,.95,z],.015);}
 for(const x of [-.46,.46]){rod(b,[x,.75,-.4],[x,.75,.5],.023);for(const z of [-.4,.5])rod(b,[x,.45,z],[x,.75,z],.023);}
 for(let i=0;i<7;i++)b.box(.88,.012,.025,[0,.65,-.35+i*.18],'cloth');
}
function iv(b) {
 rod(b,[0,.1,0],[0,1.85,0],.02);rod(b,[-.24,1.8,0],[.24,1.8,0],.018);
 for(const x of [-.22,.22]){rod(b,[0,.1,0],[x,.07,.18]);rod(b,[0,.1,0],[x,.07,-.18]);wheel(b,x,.05,.18,.04);wheel(b,x,.05,-.18,.04);}
 b.box(.17,.28,.06,[.17,1.59,0],'linen');rod(b,[.17,1.45,0],[.12,.65,.05],.009,'dark');
}
function trolley(b) {
 for(const y of [.22,.7])b.box(.65,.04,.45,[0,y,0],'steel');
 for(const x of [-.3,.3])for(const z of [-.2,.2]){rod(b,[x,.08,z],[x,.85,z]);wheel(b,x,.07,z,.055);}
 rod(b,[-.3,.85,-.2],[.3,.85,-.2]);
 for(const x of [-.18,.08])b.add(new T.CylinderGeometry(.06,.06,.13,12),'linen',[x,.79,0]);
 b.box(.22,.08,.2,[.08,.28,0],'paint');
}
function lamp(b) {
 b.box(.26,.48,.06,[0,.24,-.08],'dark');b.add(new T.CylinderGeometry(.085,.085,.32,12),'warning',[0,.24,0]);
 for(const x of [-.1,.1])for(const z of [-.04,.1])rod(b,[x,.04,z],[x,.44,z],.012);
 for(const y of [.05,.24,.43])b.add(new T.TorusGeometry(.12,.012,5,12),'steel',[0,y,.015],[Math.PI/2,0,0]);
}
function cables(b) {
 for(let i=0;i<5;i++){
  const points=[];for(let j=0;j<=12;j++){const t=j/12;points.push(new T.Vector3(-.8+i*.36+Math.sin(t*4+i)*.12,2.4-t*(1.6+i*.13),Math.sin(t*3+i)*.1));}
  b.add(new T.TubeGeometry(new T.CatmullRomCurve3(points),24,.015,6,false),i%2?'dark':'rust');
 }
 b.box(1.9,.12,.15,[0,2.4,0],'steel');
}
function callBox(b) {
 // The mount follows the existing prop convention: base y=0, readable side +z.
 b.box(.30,.49,.025,[0,.245,-.071],'dark');
 b.box(.27,.45,.12,[0,.245,0],'rust');
 b.box(.227,.406,.018,[0,.245,.066],'warning');
 b.box(.17,.182,.013,[0,.314,.079],'dark');
 for(let i=0;i<4;i++)b.box(.109,.011,.006,[0,.279+i*.022,.088],'steel');
 b.add(new T.CylinderGeometry(.044,.044,.016,10),'red',[0,.137,.085],[Math.PI/2,0,0]);
 b.box(.111,.019,.005,[0,.069,.078],'linen');
}
function roomShell(b,mat='concrete') {
 b.box(6,3.6,.2,[0,1.8,-.7],mat);b.box(6,.16,1.8,[0,-.08,0],'concrete');
 for(const x of [-2.9,2.9])b.box(.2,3.6,.4,[x,1.8,-.5],'steel');
 b.box(6,.18,.5,[0,3.5,-.5],'dark');b.box(6,.18,.1,[0,.2,-.55],'dark');
 // Narrow drip marks and uneven patches are geometry, editable with the wall.
 for(let i=0;i<10;i++)b.box(.025+(i%3)*.015,.2+(i%4)*.18,.015,[-2.5+i*.53,3.2-(i%4)*.1,-.586],'rust');
}
function dock(b,compact=false) {
 roomShell(b);b.box(3.3,2.9,.2,[0,1.45,-.5],'dark');
 for(let i=0;i<18;i++){
  const y=.12+i*.145, lower=i<4;
  b.add(new T.BoxGeometry(3,.123,.105),lower?'paint':'shutter',[0,y,-.34],[.15,0,0]);
  b.box(3,.019,.112,[0,y-.045,-.322],lower?'dark':'shutterLip');
 }
 b.box(3.02,.065,.14,[0,.062,-.32],'dark');
 for(const x of [-1.65,1.65]){
  b.box(.12,2.95,.24,[x,1.48,-.3],'steel');b.box(.12,.8,.16,[x,.4,-.12],'dark');
 }
 for(const x of [-1.95,1.95]){
  b.add(new T.CylinderGeometry(.075,.075,.9,8),'warning',[x,.45,.4]);
  for(const y of [.25,.71])b.add(new T.CylinderGeometry(.077,.077,.09,8),'dark',[x,y,.4]);
  b.box(.22,.035,.22,[x,.018,.4],'rust');
 }
 const scale=compact ? .55:1;
 pallet(at(b,-2.4,0,.2,.75*scale));crate(at(b,-2.4,.15*scale,.2,.75*scale));barrel(at(b,2.4,0,.1,scale));lamp(at(b,0,3,-.25,scale));
 // Painted bay number on a separate, editable enamel plate.
 b.box(.58,.24,.048,[0,2.83,-.29],'warning');
 b.box(.51,.18,.012,[0,2.83,-.261],'dark');
 for(const y of [2.77,2.89])b.box(.088,.014,.005,[-.083,y,-.25],'linen');
 for(const x of [-.127,-.039])b.box(.014,.107,.005,[x,2.83,-.25],'linen');
 for(const y of [2.77,2.83,2.89])b.box(.088,.014,.005,[.075,y,-.25],'linen');
 b.box(.014,.053,.005,[.119,2.861,-.25],'linen');
 b.box(.014,.053,.005,[.031,2.799,-.25],'linen');
}
function office(b,compact=false) {
 roomShell(b,'paint');
 for(const x of [-1.5,1.5]){
  b.box(2.5,1.4,.08,[x,2.05,-.52],'steel');b.box(2.38,1.28,.04,[x,2.05,-.46],'glassNight');
  b.box(2.46,.075,.095,[x,2.654,-.418],'dark');
  for(let i=0;i<11;i++){
   const leftDamage=x<0&&i<4, w=leftDamage?1.22+(i%2)*.12:2.32;
   b.add(new T.BoxGeometry(w,.027,.082),'blind',
    [x+(leftDamage?(w-2.32)/2:0),1.49+i*.102-(leftDamage?.025:0),-.417],
    [leftDamage?.52-(i%2)*.23:.39,0,leftDamage?-.035+.019*i:0]);
  }
  b.box(.017,1.13,.015,[x+.9,2.045,-.362],'dark');
 }
 const scale=compact ? .5:1;
 desk(at(b,-1.3,0,0,scale));chair(at(b,-1.4,0,compact ? .28:.55,scale));cabinet(at(b,2.3,0,-.05,scale));
 // Keep the board below the glazing so it does not intersect the blind slats.
 b.box(.8,.73,.04,[.55,.9,-.46],'wood');
 for(let i=0;i<5;i++)b.box(.17,.23,.012,[.3+(i%3)*.23,.76+Math.floor(i/3)*.27,-.427],'linen');
 lamp(at(b,-2.6,2.65,-.3,scale));
}
function hospital(b,compact=false) {
 roomShell(b,'paint');b.box(6,.05,.04,[0,1.3,-.55],'steel');
 const scale=compact ? .5:1;
 for(const x of [-1.7,1.1]){bed(at(b,x,0,.15,scale));b.box(.65,.15,.07,[x,1.5,-.5],'linen');for(const dx of [-.18,0,.18])b.box(.045,.045,.03,[x+dx,1.5,-.45],'dark');}
 iv(at(b,-.85,0,.1,scale));trolley(at(b,2.25,0,.2,scale));
 rod(b,[0,2.9,-.5],[0,2.9,1],.025);
 for(let i=0;i<12;i++)b.box(.04,1.8,.07,[.04*Math.sin(i*1.7),1.9,-.45+i*.1],'cloth');
 lamp(at(b,-2.65,2.5,-.3,scale));
}
function tower(b) {
 const h=8,levels=8;
 const corners=y=>{const r=.8-y*.075;return [[-r,y,-r],[r,y,-r],[r,y,r],[-r,y,r]];};
 for(let i=0;i<4;i++)rod(b,corners(0)[i],corners(h)[i],.045,'rust');
 for(let j=0;j<levels;j++)for(let i=0;i<4;i++){
  const a=corners(j),c=corners(j+1),k=(i+1)%4;rod(b,a[i],a[k],.025);rod(b,a[i],c[k],.018);rod(b,a[k],c[i],.018);
 }
 for(let y=.2;y<7.8;y+=.3)rod(b,[-.16,y,.82-y*.075],[.16,y,.82-y*.075],.012);
 for(const x of [-.18,.18])rod(b,[x,0,.83],[x,7.8,.245],.018);
 rod(b,[0,7.7,0],[0,9,0],.025);b.add(new T.SphereGeometry(.09,12,8),'red',[0,9,0]);
 for(const y of [4.5,6.2]){rod(b,[0,y,0],[.8,y,0]);b.add(new T.SphereGeometry(.38,16,10,0,Math.PI*2,0,Math.PI*.43),'steel',[.8,y,0],[0,0,-Math.PI/2]);}
 for(const x of [-1,1]){b.box(.5,.2,.5,[x*.8,.1,.8],'concrete');rod(b,[x*.22,7,0],[x*2,0,1],.009,'dark');}
}
function yard(b){
 // A weathered utilities yard behind the existing tower and the physical
 // ramp. Keep all shapes on the distant scenery plane, away from the player.
 b.model.materials.push({id:'linenSnow',name:'Wind-packed snow',color:'#adbcc8',automotive:{metalness:0,roughness:.95}});
 b.model.materials.push({id:'concreteDistant',name:'Cold distant rock',color:'#536578',automotive:{metalness:0,roughness:.96}});
 const hills=[[-4.8,.22],[-3.7,1.22],[-3.05,1.06],[-2.46,1.62],[-1.8,1.12],[-.75,.83],[.24,1.14],[1.28,1.58],[2.05,1.21],[3.02,1.48],[4.8,.62]];
 const silhouette=new T.Shape();silhouette.moveTo(-4.8,-.12);
 for(const [x,y] of hills)silhouette.lineTo(x,y);
 silhouette.lineTo(4.8,-.12);silhouette.closePath();
 b.add(new T.ShapeGeometry(silhouette),'concreteDistant',[0,0,-.84]);
 // Uneven chain-link enclosure sections and storm-buckled panel.
 b.box(9.5,.15,.34,[0,-.075,.20],'concrete');
 for(const x of [-4.47,-3.19,-1.72,-.24,1.3,2.9,4.42]){
  const tilt=x===2.9?.14:0;
  b.add(new T.BoxGeometry(.047,1.20,.055),'rust',[x,.60,-.23],[0,0,tilt]);
  b.box(.115,.095,.12,[x,.045,-.23],'concrete');
 }
 const bays=[[-4.47,-3.19],[-3.19,-1.72],[-1.72,-.24],[.22,1.3],[1.3,2.9],[2.9,4.42]];
 for(const [i,[a,c]] of bays.entries()){
  const w=c-a,top=i===4?.89:1.10;
  rod(b,[a,.12,-.23],[c,.12,-.23],.019,'rust');
  rod(b,[a,top,-.23],[c,top-(i===4?.20:0),-.23],.019,'steel');
  for(let j=1;j<=6;j++){const x=a+j*w/7;rod(b,[x,.14,-.24],[Math.min(c,x+.29),top-.06,-.24],.008,'dark');}
 }
 // Two dissimilar sealed utility cabinets with vented bases, bent conduit.
 for(const [x,w,h] of [[-3.50,1.12,1.15],[3.55,.87,.82]]){
  b.box(w,h,.48,[x,h/2,-.41],'paint');
  b.box(w+.055,.10,.52,[x,h+.055,-.41],'steel');
  for(let i=0;i<6;i++)b.box(w*.63,.025,.02,[x,h*.28+i*.06,-.154],'dark');
  b.box(.13,.07,.028,[x+w*.24,h*.77,-.142],'red');
  rod(b,[x-w*.32,h,-.41],[x-w*.32,h+.34,-.41],.036,'rust');
  rod(b,[x-w*.32,h+.34,-.41],[x+w*.36,h+.39,-.41],.032,'rust');
 }
 for(const [x,r] of [[-4.4,.21],[-2.1,.23],[-.5,.27],[1.05,.19],[2.5,.28],[4.34,.20]]){
  b.add(new T.DodecahedronGeometry(r,1).scale(1.5,.34,.50),'linenSnow',[x,.018,-.05],[.1,x*.36,.06]);
 }
}
function tile(b,char) {
 const shape=new T.Shape();levelTileProfile(char,1).forEach(([x,y],i)=>i?shape.lineTo(x,y+1):shape.moveTo(x,y+1));shape.closePath();
 b.add(new T.ExtrudeGeometry(shape,{depth:1.5,steps:1,bevelEnabled:true,bevelSize:.014,bevelThickness:.014,bevelSegments:1}),'shell',[-.5,0,-.75]);
 if(char==='#'){b.box(.9,.9,.025,[0,.5,.78],'shell');b.box(.5,.035,.03,[0,.87,.8],'glow');}
}
const recipes={...expeditionRecipes,...frozenCoreSceneryRecipes,dock,office,hospital,frozenOffice:b=>office(b,true),frozenDock:b=>dock(b,true),frozenHospital:b=>hospital(b,true),tower,yard,chair,desk,bench,locker,cabinet,crate,pallet,barrel,bed,iv,trolley,lamp,cables,callBox,
 tile:b=>tile(b,'#'),rampUp:b=>tile(b,'^'),rampDown:b=>tile(b,'v')};
export function environmentSceneryModel(ref) {
 const key=Object.keys(ALL_ENVIRONMENT_SCENERY).find(k=>ALL_ENVIRONMENT_SCENERY[k]===ref);
 if(!key)return null;
 if(!cache.has(ref)){const b=builder(ref);recipes[key](b);cache.set(ref,(Object.hasOwn(expeditionRecipes,key)||Object.hasOwn(frozenCoreSceneryRecipes,key))?textureSceneryModel(b.model):industrialSceneryModel(b,({frozenOffice:"office",frozenDock:"dock",frozenHospital:"hospital"})[key]||key));}
 return cache.get(ref);
}
