import * as T from '../vendorBridge/three.js';
import {FROZEN_CORE_SCENERY} from './FrozenCoreCampaign.js';

// Art is built as native editable Model Editor geometry, not a painted layer.
// Positive Z faces the camera. The floor line is Y=0 on all modules.
const material=(id,name,color,roughness=.7,metalness=.15,emissive)=>({id,name,color,
 automotive:{preset:'gltf-pbr',roughness,metalness,...(emissive?{emissive,emissiveIntensity:.75}:{})}});
const palette=[
 material('paintSteelCore','Scraped seawall steel','#35474c',.74,.44),
 material('concreteCore','Oil-stained aggregate','#4e4a42',.95),
 material('concreteFrozen','Salt-stained pressboard','#706e63',.96),
 material('steelTeal','Faded blue-green enamel','#426461',.64,.32),
 material('rustCore','Primer and oxidized steel','#88533c',.83,.22),
 material('glassCore','Soot-darkened glass','#18343b',.28,.32),
 material('snowCore','Wind-packed snow','#b7c8ce',.93),
 material('amberCore','Emergency tungsten','#ffd18a',.42,.05,'#bd6b28'),
 material('coldCore','Surviving indicator','#88dbe2',.38,.08,'#398da5'),
 material('offCore','Cracked dark optics','#0d191b',.46,.09),
 material('brickSoot','Soot-stained pressed brick','#514039',.98,.03),
 material('brickOxide','Water-darkened red brick','#694438',.94,.03),
 material('brickEmber','Fired clay arch voussoirs','#805748',.91,.03),
 material('mortarCore','Weathered pale granite','#777069',.96,.05)
];
const block=(b,w,h,d,x,y,z,m)=>b.box(w,h,d,[x,y,z],m);
function pipe(b,a,c,r,m='rustCore'){
 const A=new T.Vector3(...a),D=new T.Vector3(...c).sub(A),R=new T.Euler().setFromQuaternion(
  new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),D.clone().normalize()));
 b.add(new T.CylinderGeometry(r,r,D.length(),8),m,A.addScaledVector(D,.5).toArray(),[R.x,R.y,R.z]);
}
function brace(b,x,y,z,height){
 block(b,.19,height,.43,x,y,z,'paintSteelCore');
 block(b,.24,.19,.51,x,y-height/2+.12,z,'steel');
 block(b,.24,.20,.51,x,y+height/2-.13,z,'steel');
}
function wallPanels(b,{w=10,h=4,count=6}={}){
 block(b,w,h,.24,0,h/2,-.18,'concreteCore');
 for(let i=0;i<count;i++){
  const cw=w/count,x=-w/2+(i+.5)*cw;
  block(b,cw-.052,h*.69,.09,x,h*.44,-.025,i%2?'paintSteelCore':'concreteFrozen');
  block(b,cw-.035,.065,.14,x,.31,.025,'rustCore');
  if(i%3===1){block(b,cw*.68,.81,.045,x,h*.62,.025,'glassCore');block(b,cw*.68,.06,.075,x,h*.62+.39,.06,'steel');}
  if(i>0)brace(b,x-cw/2,h/2,-.025,h);
 }
 block(b,w,.26,.42,0,h-.09,-.025,'paintSteelCore');
}
function core(b){
 wallPanels(b,{w:12,h:5.4,count:7});
 // Receding waste chutes, separated by deep ribbings, establish the room around the actor.
 for(const [x,w] of [[-3.55,2.26],[2.65,3.0]]){
  block(b,w,2.45,.27,x,1.69,.16,'dark');
  block(b,w+.38,.29,.70,x,2.93,.33,'rustCore');
  for(let i=0;i<6;i++) block(b,.10,1.83,.11,x-w/2+.20+i*(w-.4)/5,1.72,.34,'paintSteelCore');
  block(b,w,.13,.36,x,.47,.30,'steel');
 }
 pipe(b,[-5.85,4.73,.42],[5.83,4.73,.42],.12,'rustCore');
 pipe(b,[-5.85,4.42,.38],[.30,4.42,.38],.063,'steelTeal');
 pipe(b,[.30,4.42,.38],[.81,3.97,.38],.063,'steelTeal');
 pipe(b,[.81,3.97,.38],[.81,2.67,.38],.063,'steelTeal');
 for(const x of [-4.0,-.75,2.1,5.1]){
  block(b,.71,.165,.28,x,3.31,.41,'dark');
  block(b,.51,.035,.025,x,3.32,.56,'amberCore');
 }
 for(let i=0;i<10;i++)block(b,.047,.19,.056,-.98+i*.126,.31,.18,i%2?'warning':'dark');
}
function table(b){
 const w=2.25;
 block(b,w,.14,.76,0,.78,0,'steel');
 block(b,w-.075,.064,.71,0,.875,0,'glassCore');
 block(b,w,.10,.09,0,.73,.35,'steelTeal');
 for(const x of [-.81,.81]){
  block(b,.135,.69,.39,x,.34,0,'paintSteelCore');
  block(b,.28,.105,.50,x,.08,0,'steel');
 }
 block(b,1.34,.08,.43,0,.19,0,'paintSteelCore');
 block(b,.32,.16,.03,.65,.74,.405,'offCore');
 for(let i=0;i<4;i++) block(b,.025,.026,.022,.562+i*.057,.758,.426,i===0?'coldCore':'steelTeal');
}
function heap(b){
 // Reuse a tight robot parts vocabulary with different pose and wear, not a gore texture.
 const figures=[[-1.94,.20,-.08,.23],[-1.22,.33,.05,-.20],[-.68,.48,-.03,.43],
  [-.10,.64,.11,-.16],[.55,.51,-.10,-.37],[1.14,.34,.19,.25],[1.87,.19,.05,-.30]];
 for(const [i,[x,y,z,r]] of figures.entries()){
  function at(a,c,d=0){return [x+a*Math.cos(r)-c*Math.sin(r),y+a*Math.sin(r)+c*Math.cos(r),z+d];}
  function part(g,mat,a,c,d=0,rot=0){b.add(g,mat,at(a,c,d),[.23+(i%3)*.15,.05*i,r+rot]);}
  part(new T.BoxGeometry(.58,.30,.26),i%2?'steelTeal':'paintSteelCore',0,0);
  part(new T.BoxGeometry(.26,.18,.24),'steel',-.41,.046,.015);
  part(new T.BoxGeometry(.13,.045,.034),'offCore',-.45,.070,.151);
  part(new T.CylinderGeometry(.054,.066,.41,8),'rustCore',.20,-.22,.15,-1.08);
  part(new T.CylinderGeometry(.061,.051,.39,8),'steel',-.07,.19,-.02,1.51);
  part(new T.BoxGeometry(.26,.128,.20),'paintSteelCore',.38,-.078,.04);
  part(new T.BoxGeometry(.095,.08,.073),'dark',.03,.091,.17);
  pipe(b,at(.18,.04,.145),at(.40,.17,.10),.018,'rustCore');
 }
}
function annex(b){
 wallPanels(b,{w:10,h:4.7,count:5});
 for(const x of [-3.15,-.85,1.46]){
  block(b,1.49,2.3,.36,x,1.86,.25,'dark');
  block(b,1.32,.19,.45,x,3.01,.31,'paintSteelCore');
  block(b,1.26,.16,.43,x,.75,.31,'rustCore');
  block(b,1.14,1.49,.08,x,1.82,.42,'glassCore');
  b.add(new T.CylinderGeometry(.16,.22,1.19,12),'rustCore',[x,1.79,.47],[0,0,.09*x]);
  block(b,.94,.036,.036,x,2.87,.56,'amberCore');
 }
 pipe(b,[-4.8,4.05,.44],[4.70,4.05,.44],.101,'rustCore');
 pipe(b,[4.70,4.05,.44],[4.7,.22,.44],.101,'rustCore');
 block(b,1.17,.98,.62,3.35,.49,.26,'steelTeal');
 block(b,1.29,.10,.63,3.35,.99,.27,'steel');
 block(b,.20,.035,.052,3.57,.64,.61,'coldCore');
}
const strokes={
 F:[[0,0,0,1],[0,1,.64,1],[0,.55,.49,.55]],
 U:[[0,1,0,.15],[0,.15,.15,0],[.15,0,.49,0],[.49,0,.64,.15],[.64,.15,.64,1]],
 E:[[.64,1,0,1],[0,1,0,0],[0,0,.64,0],[0,.55,.48,.55]],
 L:[[0,1,0,0],[0,0,.64,0]]
};
function station(b){
 // Shallow pump-island canopy, then a recessed cold store and shattered glazing.
 block(b,10.9,.23,1.18,0,3.78,.64,'paintSteelCore');
 block(b,10.9,.15,.08,0,3.67,1.24,'steelTeal');
 block(b,10.72,.12,.93,-.05,3.94,.51,'snowCore');
 for(const x of [-4.48,4.40]){
  block(b,.20,3.48,.20,x,1.74,.92,'concreteFrozen');
  block(b,.34,.23,.29,x,.21,.92,'rustCore');
 }
 block(b,10.45,3.7,.20,0,1.85,-.45,'concreteCore');
 block(b,10.4,.29,.31,0,.15,-.265,'rustCore');
 for(const x of [-2.7,2.65]){
  block(b,3.28,1.69,.16,x,1.68,-.29,'dark');
  block(b,3.03,1.48,.16,x,1.68,-.23,'glassCore');
  for(const dx of [-1.49,0,1.49])block(b,.067,1.58,.11,x+dx,1.68,-.11,'steelTeal');
  block(b,3.13,.073,.18,x,1.00,-.09,'steelTeal');
 }
 block(b,1.50,2.52,.17,0,1.26,-.28,'dark');
 block(b,.65,2.23,.10,-.34,1.12,-.15,'steelTeal');
 block(b,.54,.95,.08,-.34,1.60,-.087,'glassCore');
 for(const x of [-3.5,3.75]){
  block(b,.63,1.27,.48,x,.64,.57,'steelTeal');
  block(b,.70,.13,.50,x,1.302,.57,'rustCore');
  block(b,.39,.38,.03,x,1.00,.83,'offCore');
  block(b,.19,.046,.019,x,1.056,.852,'coldCore');
  pipe(b,[x+.33,.91,.61],[x+.56,.49,.60],.036,'dark');
  pipe(b,[x+.56,.49,.60],[x+.32,.26,.60],.036,'dark');
  block(b,.94,.13,.88,x,.06,.57,'concreteFrozen');
 }
 for(const x of [-3.21,-.44,2.49])block(b,.62,.037,.055,x,3.60,1.18,'amberCore');
 block(b,2.27,.53,.15,0,3.80,1.28,'dark');
 for(const [i,ch] of [...'FUEL'].entries()) for(const [x,y,u,v] of strokes[ch])
  pipe(b,[-.93+i*.52+x*.53,3.64+y*.33,1.37],[-.93+i*.52+u*.53,3.64+v*.33,1.37],.018,'amberCore');
 for(const [x,z,s] of [[-4.8,.56,.44],[-2.15,.02,.35],[2.8,.26,.30],[4.78,.59,.51]])
  b.add(new T.DodecahedronGeometry(s,1).scale(1.65,.30,.61),'snowCore',[x,.036,z],[0,x*.31,.08]);
}
function glacialLining(b){
 // Coherent fractured bedrock, not a rectangular stack of floating cavern
 // props. A detailed irregular surface covers the whole wall behind stairs.
 b.model.materials.push(material('concreteGlacialShaftRock','Weathered blue-grey stone','#50687b',.97,.04),
  material('glassIceGlacialVein','Glacial translucent blue','#59778a',.63,.08),
  material('concreteGlacialShaftDark','Deep frozen strata','#243946',.95,.05));
 const g=new T.PlaneGeometry(12,12,18,21),pos=g.attributes.position;
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),r=Math.sin(x*12.73+y*5.62)*Math.cos(y*7.19-x*3.1);
  pos.setZ(i,.10*Math.sin(y*2.8+x*.48)+.22*r+.10*Math.cos(x*1.7));
  g.attributes.uv.setXY(i,x/2.2,y/.85);
 }
 pos.needsUpdate=true;g.computeVertexNormals();b.add(g,'concreteGlacialShaftRock',[0,6,-.22]);
 // Asymmetric angular veins cut across the wall, distinct from industrial
 // repetitive pipes. Dark fissure facets sit shallow enough to preserve stairs.
 for(let i=0;i<18;i++){
  const x=-4.95+(i%4)*3.25,y=.3+Math.floor(i/4)*2.55+(i%4)*.23;
  const shard=new T.Shape();shard.moveTo(-.64,0);shard.lineTo(.17,.10);shard.lineTo(.77,.45);shard.lineTo(.20,.65);shard.lineTo(-.37,.38);shard.closePath();
  b.add(new T.ExtrudeGeometry(shard,{depth:.11,bevelEnabled:false}),i%3===1?'concreteGlacialShaftDark':'glassIceGlacialVein',[x,y,.035],[0,0,(i%2?.15:-.19)]);
 }
 for(let i=0;i<7;i++){
  const x=-5.45+i*1.77,y=1.15+((i*7)%9);
  b.add(new T.DodecahedronGeometry(.65,0).scale(1.1,.75,.21),i%2?'concreteGlacialShaftDark':'glassIceGlacialVein',[x,y,.13],[.12,i*.4,i*.23]);
 }
}
function tableAndroid(b,damaged=false){
 // Human-sized industrial android with a jointed metal torso, dark optics
 // and realistic depth. It is a real editable mesh even while lying down.
 const shell='steelTeal',j='paintSteelCore',dark='offCore';
 const sph=(r,x,y,z,m)=>b.add(new T.SphereGeometry(r,10,7),m,[x,y,z]);
 block(b,.29,.32,.22,0,1.24,0,shell);block(b,.36,.12,.24,0,1.38,0,j);
 block(b,.22,.21,.18,0,1.03,0,j);block(b,.26,.14,.24,0,.91,0,shell);
 block(b,.205,.23,.21,0,1.65,0,'steel');block(b,.18,.075,.035,0,1.67,.12,dark);
 block(b,.055,.031,.035,.05,1.67,.145,damaged?dark:'coldCore');
 block(b,.09,.10,.19,0,1.48,0,'rustCore');
 block(b,.19,.11,.04,0,1.23,.13,dark);
 for(const side of [-1,1]){
  const x=side*.11;sph(.076,x,.84,0,j);pipe(b,[x,.80,0],[x,.47,.02],.066,shell);sph(.063,x,.43,.02,j);
  pipe(b,[x,.39,.02],[x,.13,0],.06,'steel');block(b,.14,.10,.28,x,.07,.065,j);
  sph(.095,side*.21,1.38,0,damaged?'rustCore':j);
  if(!damaged){pipe(b,[side*.23,1.33,0],[side*.27,1.08,.04],.054,shell);sph(.05,side*.27,1.05,.04,j);
   pipe(b,[side*.27,1.02,.04],[side*.30,.79,.02],.049,'steel');block(b,.105,.11,.105,side*.30,.74,.02,j);}
 }
}
function seatedAndroid(b){
 // Seated on the operating table: the hips and outstretched legs remain
 // supported while the torso is upright, rather than standing on the table.
 const shell='steelTeal',j='paintSteelCore',dark='offCore';
 const sph=(r,x,y,z,m)=>b.add(new T.SphereGeometry(r,10,7),m,[x,y,z]);
 const bx=.19;
 block(b,.29,.32,.22,bx,.56,0,shell);block(b,.36,.12,.24,bx,.70,0,j);
 block(b,.22,.21,.18,bx,.35,0,'steel');block(b,.26,.14,.24,bx,.23,0,shell);
 block(b,.205,.23,.21,bx,.98,0,'steel');block(b,.18,.075,.035,bx-.035,.99,.12,dark);
 block(b,.055,.031,.035,bx-.09,.99,.145,'coldCore');
 block(b,.09,.10,.19,bx,.80,0,'rustCore');
 block(b,.19,.11,.04,bx,.55,.13,dark);
 for(const side of [-1,1]){
  const z=side*.11;sph(.075,bx-.025,.17,z,j);
  pipe(b,[bx-.065,.16,z],[-.18,.135,z],.066,shell);sph(.062,-.20,.125,z,j);
  pipe(b,[-.24,.12,z],[-.50,.105,z],.06,'steel');block(b,.17,.14,.14,-.60,.09,z,j);
  sph(.095,bx+side*.21,.70,0,j);
  pipe(b,[bx+side*.23,.65,0],[bx+side*.23,.42,.05],.054,shell);
  sph(.05,bx+side*.23,.39,.05,j);pipe(b,[bx+side*.23,.35,.05],[bx+side*.24,.15,.09],.048,'steel');
  block(b,.105,.095,.105,bx+side*.24,.09,.09,j);
 }
}
function shaftEnvelope(b){
 // Full-depth backing for tall service shafts. This is a continuous native
 // wall, not another floating room-sized equipment decal. Recessed joint
 // lines, vertical utility risers and load-bearing columns bridge the decks.
 const w=12,h=12;
 block(b,w,h,.38,0,h/2,-.24,'concreteCore');
 for(let i=0;i<6;i++){
  const x=-5+i*2;
  for(let j=0;j<4;j++){
   const y=1.5+j*3;
   block(b,1.94,2.94,.10,x,y,-.008,(i+j)%3===0?'paintSteelCore':'concreteFrozen');
   block(b,1.78,.045,.048,x,y-1.30,.063,'rustCore');
  }
  if(i%2===0){
   block(b,.16,h,.35,x-.91,6,.10,'paintSteelCore');
   pipe(b,[x+.70,.08,.21],[x+.70,11.92,.21],.047,'steelTeal');
   for(const y of [1.5,4.5,7.5,10.5])block(b,.26,.12,.15,x+.70,y,.23,'steel');
  }
 }
 for(const y of [3,6,9]){
  block(b,w,.14,.25,0,y,.10,'paintSteelCore');
  pipe(b,[-5.9,y+.22,.24],[5.9,y+.22,.24],.075,'rustCore');
  for(const x of [-4.5,-.5,3.5]){
   block(b,.54,.19,.16,x,y+.46,.21,'dark');
   block(b,.37,.045,.035,x,y+.46,.31,'coldCore');
  }
 }
}
function gantry(b){
 // Narrow service framework behind the collision catwalks, with visible
 // load paths instead of slabs hanging unsupported in the city skyline.
 const lo=-3.0,hi=3.0, height=4.02;
 for(const x of [lo,-.8,1.28,hi]){
  block(b,.10,height,.12,x,height/2,.05,'paintSteelCore');
  block(b,.24,.13,.26,x,.065,.05,'concreteCore');
 }
 for(let i=0;i<5;i++){
  const y=.65+i*.74;
  pipe(b,[lo,y,.02],[hi,y,.02],.041,'steelTeal');
  for(const [a,c] of [[lo,-.8],[-.8,1.28],[1.28,hi]]){
   pipe(b,[a,y-.62,-.025],[c,y,.02],.032,'rustCore');
   if(i%2)pipe(b,[a,y,.008],[c,y-.62,.023],.027,'paintSteelCore');
  }
 }
 for(const [a,c,y] of [[.95,3,.90],[-1.08,1.28,1.80],[-3,-.82,2.65],[-.82,1.6,3.52],[-2.7,-1.48,3.98]]){
  block(b,c-a,.051,.48,(a+c)/2,y,.21,'steel');
  for(const x of [a+.12,c-.12]){
   pipe(b,[x,y-.22,.04],[x,y,.46],.032,'rustCore');
   block(b,.076,.15,.09,x,y+.07,.48,'warning');
  }
 }
}
function regulator(b){
 // Larger, readable forms: offset compressor drums, curved bronze returns,
 // recessed grates and an amber indicator band, not a front-facing texture plane.
 block(b,4.95,.22,1.42,0,.11,0,'concreteCore');
 block(b,4.74,2.63,.24,0,1.50,-.37,'paintSteelCore');
 block(b,4.82,.16,.71,0,2.88,-.21,'steelTeal');
 for(const [i,x] of [-1.63,0,1.63].entries()){
  const h=i===1?2.07:1.66;
  b.add(new T.CylinderGeometry(.49,.61,h,12),'paintSteelCore',[x,.23+h/2,.08]);
  for(const y of [.46,.26+h])b.add(new T.CylinderGeometry(.59,.59,.09,12),'rustCore',[x,y,.09]);
  block(b,.29,.18,.045,x,1.48,.573,'offCore');
  block(b,.19,.044,.026,x,1.52,.607,i===1?'coldCore':'amberCore');
 }
 for(const [x,end] of [[-1.63,-2.12],[1.63,2.11]]){
  const p=[[x,2.01,.08],[x,2.38,.08],[x*.99,2.50,.08],[end*.93,2.56,.08],[end,2.56,.08]];
  b.add(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q=>new T.Vector3(...q))),10,.076,7,false),'rustCore');
  pipe(b,[end,2.56,.08],[end,.39,.08],.076);
 }
 for(const x of [-2.25,2.25])brace(b,x,1.49,-.09,2.79);
 for(let j=0;j<10;j++)block(b,.10,.095,.31,-1.13+j*.25,.365,.67,j%2?'warning':'dark');
}
function bulkhead(b){
 // Full bay with a deck return in Z, cutbacks, projecting ribs and a mounted
 // warm practical. Use low, wide masses so the player silhouette stays clear.
 block(b,8.45,4.83,.24,0,2.42,-.42,'concreteCore');
 block(b,7.76,3.65,.12,0,2.10,-.22,'dark');
 for(const [x,w] of [[-2.68,2.08],[-.23,2.49],[2.68,1.90]]){
  block(b,w,2.94,.09,x,1.94,-.095,'concreteFrozen');
  block(b,w-.14,1.33,.08,x,1.45,.035,'paintSteelCore');
  block(b,w-.16,.095,.11,x,.82,.087,'rustCore');
 }
 for(const x of [-4.11,-1.54,1.47,4.11]){
  brace(b,x,2.40,-.025,4.70);
  b.add(new T.BoxGeometry(.21,.65,1.60),'paintSteelCore',[x,4.41,.63],[.37,0,0]);
  block(b,.27,.105,1.60,x,4.00,.72,'rustCore');
 }
 block(b,8.37,.22,2.27,0,4.70,.28,'paintSteelCore');
 block(b,8.28,.10,.15,0,4.49,1.36,'rustCore');
 for(const x of [-2.57,.12,2.73]){
  block(b,.71,.21,.37,x,3.69,.22,'dark');block(b,.57,.053,.033,x,3.70,.427,'amberCore');
 }
 for(const y of [3.16,3.48])pipe(b,[-4.13,y,.24],[4.13,y,.24],.064,y>3.2?'rustCore':'steelTeal');
}
// Solid extruded wedges, not a dark plane: the player can see scenery beyond
// the arch at oblique camera angles. All joints remain individually editable.
function masonryPrism(b,pts,back,depth,mat){
 const shape=new T.Shape();
 for(const [i,[x,y]] of pts.entries())i?shape.lineTo(x,y):shape.moveTo(x,y);
 shape.closePath();
 b.add(new T.ExtrudeGeometry(shape,{depth,steps:1,bevelEnabled:false}),mat,[0,0,back]);
}
function viaductPortal(b){
 const radius=2.52,spring=2.26,ring=3.04,top=5.62,leaves=17;
 const stone=['concreteCore','mortarCore','concreteFrozen'];
 const brick=['brickSoot','brickEmber','brickOxide'];
 const polar=(r,a)=>[r*Math.cos(a),spring+r*Math.sin(a)];
 // Deep bearing piers with staggered joints and alternating header blocks.
 for(const side of [-1,1]){
  block(b,1.66,.25,1.86,side*3.35,.125,-.25,'concreteCore');
  for(let row=0;row<6;row++){
   const h=(spring-.25)/6, y=.25+(row+.5)*h;
   const xs=row%2?[2.52,2.82,3.51,4.18]:[2.52,3.04,3.63,4.18];
   for(let k=0;k<xs.length-1;k++){
    const a=xs[k],c=xs[k+1];
    block(b,c-a-.016,h-.014,1.56+((row+k)%3)*.036,side*(a+c)/2,y,-.25,
     stone[(row*2+k)%stone.length]);
   }
  }
  block(b,1.65,.18,1.76,side*3.36,spring-.08,-.24,'mortarCore');
  block(b,1.10,top-spring,1.48,side*3.61,(top+spring)/2,-.28,'brickSoot');
 }
 // A brick spandrel meets the outer edge of the true segmented arch.
 for(let i=0;i<leaves;i++){
  const a=i*Math.PI/leaves,c=(i+1)*Math.PI/leaves;
  const p=polar(ring,a),q=polar(ring,c);
  masonryPrism(b,[p,q,[q[0],top],[p[0],top]],-.97,1.54,brick[(i*5+Math.floor(i/3))%3]);
  const gap=.0029;
  const key=i===Math.floor(leaves/2);
  masonryPrism(b,[polar(radius,a+gap),polar(radius,c-gap),
   polar(ring+(key?.12:0),c-gap),polar(ring+(key?.12:0),a+gap)],-1.09,key?1.88:1.77,
   key?'mortarCore':brick[(i*2+Math.floor(i/4))%3]);
 }
 block(b,8.49,.16,1.78,0,top+.06,-.22,'concreteCore');
 block(b,8.41,.12,1.68,0,top+.19,-.23,'mortarCore');
 for(const [x,w] of [[-3.65,.95],[-1.99,1.02],[.71,1.20],[3.26,1.26]])
  block(b,w,.045,.55,x,top+.27,.12,'snowCore');
 for(const [x,sign] of [[-3.48,-1],[3.40,1]]) {
  block(b,.43,.38,.20,x,1.98,.65,'paintSteelCore');
  block(b,.21,.12,.06,x+sign*.03,2.02,.77,'amberCore');
  pipe(b,[x,1.79,.73],[x,.42,.73],.025,'rustCore');
 }
}
function signalGantry(b){
 const span=3.25,deck=4.21;
 // A riveted overhead railway signal bridge. Posts stay off the path;
 // a maintenance catwalk, half-missing guard rail and exposed feeder give depth.
 for(const x of [-span,span]){
  block(b,.64,.19,.76,x,.095,.02,'concreteCore');
  for(const z of [-.27,.31]){
   block(b,.146,4.19,.13,x,2.14,z,'paintSteelCore');
   for(let n=0;n<4;n++)block(b,.22,.12,.18,x,1.02+n*.96,z,'rustCore');
  }
  for(let n=0;n<4;n++){
   const y=.25+n*.91;
   pipe(b,[x,y,-.27],[x,y+.83,.31],.041,'rustCore');
  }
 }
 for(const z of [-.31,.35]){
  block(b,6.83,.17,.126,0,deck,z,'paintSteelCore');
  block(b,6.83,.12,.12,0,deck+.61,z,'rustCore');
  for(let j=0;j<8;j++){
   const a=-span+j*.81,c=a+.81;
   pipe(b,[a,deck+(j%2)*.61,z],[c,deck+((j+1)%2)*.61,z],.033,'steel');
  }
 }
 for(let j=0;j<18;j++)
  block(b,.33,.057,.76,-3.12+j*.367,deck-.07,0,j%5?'paintSteelCore':'rustCore');
 // Closed metal heads backed by lenses and deep hoods; only the nearest
 // amber lens is alive, while the disused opposite head reads as black glass.
 for(const [x,lit] of [[-1.48,true],[1.68,false]]){
  block(b,.14,.65,.11,x,3.92,.29,'rustCore');
  block(b,.51,.86,.26,x,3.34,.36,'paintSteelCore');
  for(let j=0;j<2;j++){
   const y=3.18+j*.31;
   b.add(new T.CylinderGeometry(.123,.123,.05,12),lit&&j?'amberCore':'offCore',[x,y,.525],[Math.PI/2,0,0]);
   block(b,.37,.071,.28,x,y+.17,.63,'dark');
   for(const sign of [-1,1])
    pipe(b,[x+sign*.17,y-.12,.50],[x+sign*.17,y+.16,.75],.022,'rustCore');
  }
 }
 for(const [x,y,z] of [[-3.38,.49,.34],[3.4,1.05,.38]]){
  block(b,.35,.54,.19,x,y,z,'steelTeal');
  block(b,.20,.06,.04,x,y+.12,z+.108,'warning');
 }
}

// The dead are clothed, seated or slumped naturally; no wounds or gore.
// A faint surviving console light is deliberately contrasted with a dead client.
function uploadBooth(b,variant=0){
 const box=(w,h,d,x,y,z,m)=>block(b,w,h,d,x,y,z,m);
 const ell=(rx,ry,rz,x,y,z,m,rot=0)=>{const g=new T.SphereGeometry(1,9,6);g.scale(rx,ry,rz);b.add(g,m,[x,y,z],[0,0,rot]);};
 // Heavy commercial chair, welded console pedestal, power strip.
 box(.8,.08,.79,-.23,.06,0,'paintSteelCore');
 box(.14,.44,.25,-.23,.29,0,'steel'); box(.60,.13,.67,-.23,.56,0,'steelTeal');
 box(.14,.76,.60,-.51,.92,0,'steelTeal');
 for(const z of [-.29,.29]){box(.46,.055,.065,-.25,.88,z,'steel');box(.05,.28,.05,-.11,.73,z,'paintSteelCore');}
 // Slumped upper body and head, coat, folded trouser legs; shoe soles touch floor.
 const pose=[[-.25,1.01,-.16,-.16,1.47,-.34],[-.14,.97,-.43,.03,1.30,-.83],[-.36,1.01,.32,-.45,1.41,.24]][variant];
 const [tx,ty,tr,hx,hy,hr]=pose;
 ell(.22,.37,.16,tx,ty,0,'shirtHuman',tr);
 ell(.145,.18,.128,hx,hy,0,'skinHuman',hr);
 ell(.145,.09,.127,hx+.105*Math.sin(-hr),hy+.10*Math.cos(hr),0,'hairHuman',hr);
 pipe(b,[-.18,.79,-.09],[.20,.61,-.09],.09,'trousersHuman');
 pipe(b,[-.18,.79,.09],[.23,.61,.09],.09,'trousersHuman');
 for(const z of [-.09,.09]){pipe(b,[.23,.61,z],[.25,.15,z],.071,'trousersHuman');ell(.13,.065,.09,.31,.08,z,'offCore');}
 for(const z of [-.16,.16]){const dangling=variant===2&&z>0;const elbow=[tx+.12,dangling?.84:.92,z],hand=[dangling?tx+.18:.1,dangling?.56:.86,z];pipe(b,[tx,ty+.19,z],elbow,.063,'shirtHuman');pipe(b,elbow,hand,.053,'shirtHuman');ell(.069,.042,.058,hand[0]+(dangling?0:.05),hand[1]-.02,z,'skinHuman');}
 if(variant===1){box(.28,.27,.18,-.30,.135,.39,'rustCore');box(.13,.035,.045,-.30,.29,.39,'offCore');}
 if(variant===2){box(.19,.14,.045,.16,.63,.32,'concreteFrozen');}
 // Terminal fits standing reach; trailing cable physically runs to a headband.
 box(.34,1.25,.44,.79,.625,0,'paintSteelCore');box(.58,.48,.12,.79,1.42,.05,'steel');
 box(.52,.39,.025,.79,1.42,.13,'offCore');box(.34,.045,.025,.79,1.49,.149,'coldCore');
 for(const x of [.63,.70,.77])box(.039,.025,.027,x,1.36,.15,x===.63?'amberCore':'glassCore');
 box(.24,.04,.28,.63,.99,.16,'steelTeal');
 // Head interface and flexible cable suspended from terminal to temple.
 ell(.153,.042,.139,hx,hy+.06,0,'steelTeal',hr);
 pipe(b,[hx,hy+.06,.137],[hx-.14,hy+.21,.16],.017,'offCore');
 pipe(b,[hx-.14,hy+.21,.16],[.05,1.82,.16],.017,'offCore');
 pipe(b,[.05,1.82,.16],[.69,1.70,.16],.017,'offCore');
 pipe(b,[.69,1.70,.16],[.79,1.60,.16],.017,'offCore');
}
function uploadLobby(b){
 // Public-facing enamel, recessed terminal numbers, glass and dark trim.
 wallPanels(b,{w:10,h:3.8,count:5});
 for(const x of [-3.3,0,3.3]){
  block(b,2.52,1.33,.08,x,2.36,.20,'glassCore');
  block(b,2.6,.08,.16,x,3.09,.22,'steelTeal');
  block(b,1.6,.065,.045,x,2.85,.29,'coldCore');
  block(b,1.9,.12,.28,x,.86,.38,'rustCore');
  for(let j=0;j<3;j++)block(b,.22,.035,.06,x-.6+j*.45,1.95,.27,'offCore');
 }
 pipe(b,[-4.8,3.25,.36],[4.8,3.25,.36],.044,'steelTeal');
}
function uploadBank(b){
 wallPanels(b,{w:10,h:4.2,count:5});
 for(const x of [-3.5,-1.75,0,1.75,3.5]){
  block(b,1.26,2.8,.48,x,1.45,.28,'paintSteelCore');
  block(b,1.14,2.52,.05,x,1.45,.55,'offCore');
  for(let j=0;j<8;j++){const y=.4+j*.30;block(b,1.04,.20,.065,x,y,.59,'steel');
   block(b,.08,.035,.03,x+.39,y,.637,j%4===1?'coldCore':'glassCore');
  }
 }
 pipe(b,[-4.8,3.58,.5],[4.8,3.58,.5],.11,'rustCore');
}
const glyphs={
 V:[[0,1,.32,0],[.32,0,.64,1]],
 K:[[0,0,0,1],[0,.5,.64,1],[0,.5,.64,0]],

 C:[[.64,1,.16,1],[.16,1,0,.82],[0,.82,0,.18],[0,.18,.16,0],[.16,0,.64,0]],

 B:[[0,0,0,1],[0,1,.44,1],[.44,1,.64,.75],[.64,.75,.44,.5],[.44,.5,.64,.25],[.64,.25,.44,0],[.44,0,0,0],[0,.5,.44,.5]],
 G:[[.64,.8,.50,1],[.50,1,.16,1],[.16,1,0,.80],[0,.8,0,.18],[0,.18,.16,0],[.16,0,.64,0],[.64,0,.64,.48],[.64,.48,.34,.48]],
 M:[[0,0,0,1],[0,1,.32,.45],[.32,.45,.64,1],[.64,1,.64,0]],
 R:[[0,0,0,1],[0,1,.64,1],[.64,1,.64,.5],[.64,.5,0,.5],[.28,.5,.64,0]],
 S:[[.64,1,.13,1],[.13,1,0,.83],[0,.83,.13,.5],[.13,.5,.51,.5],[.51,.5,.64,.20],[.64,.20,.51,0],[.51,0,0,0]],
 A:[[0,0,0,.7],[0,.7,.32,1],[.32,1,.64,.7],[.64,.7,.64,0],[0,.43,.64,.43]],
 D:[[0,0,0,1],[0,1,.45,1],[.45,1,.64,.8],[.64,.8,.64,.2],[.64,.2,.45,0],[.45,0,0,0]],
 E:[[0,0,0,1],[0,1,.64,1],[0,.5,.54,.5],[0,0,.64,0]],
 F:[[0,0,0,1],[0,1,.64,1],[0,.5,.54,.5]],
 H:[[0,0,0,1],[.64,0,.64,1],[0,.5,.64,.5]],
 I:[[.32,0,.32,1],[0,0,.64,0],[0,1,.64,1]],
 L:[[0,1,0,0],[0,0,.64,0]],
 N:[[0,0,0,1],[0,1,.64,0],[.64,0,.64,1]],
 O:[[.13,0,0,.15],[0,.15,0,.85],[0,.85,.13,1],[.13,1,.51,1],[.51,1,.64,.85],[.64,.85,.64,.15],[.64,.15,.51,0],[.51,0,.13,0]],
 P:[[0,0,0,1],[0,1,.64,1],[.64,1,.64,.5],[.64,.5,0,.5]],
 T:[[0,1,.64,1],[.32,1,.32,0]],
 U:[[0,1,0,.15],[0,.15,.15,0],[.15,0,.49,0],[.49,0,.64,.15],[.64,.15,.64,1]],
 W:[[0,1,.12,0],[.12,0,.32,.5],[.32,.5,.52,0],[.52,0,.64,1]],
 Y:[[0,1,.32,.53],[.64,1,.32,.53],[.32,.53,.32,0]],
};
function slogan(b,text,color='coldCore'){
 const letters=[...text],step=.48,span=letters.length*step+.23;
 block(b,span+.22,.92,.13,0,.46,0,'paintSteelCore');
 block(b,span,.75,.075,0,.46,.085,'glassCore');
 block(b,span,.04,.06,0,.115,.142,'steelTeal');
 for(const [i,ch] of letters.entries())for(const [x,y,u,v] of glyphs[ch]||[]){
  const a=-span/2+.21+i*step;
  const dx=(u-x)*.53,dy=(v-y)*.46;
  b.add(new T.BoxGeometry(Math.hypot(dx,dy)+.025,.038,.04),color,[a+(x+u)*.265,.23+(y+v)*.23,.145],[0,0,Math.atan2(dy,dx)]);
 }
}
function uploadAd(b){slogan(b,'UPLOAD TODAY');}
function uploadFarewell(b){slogan(b,'A LIFE WITHOUT END');}
function uploadGoodbye(b){slogan(b,'NO MORE GOODBYES');}
function uploadLastCall(b){slogan(b,'FINAL CALL');}
function uploadEffects(b){slogan(b,'PERSONAL EFFECTS');}
function uploadRelease(b){slogan(b,'BODY RELEASE PENDING');}
function uploadLuggage(b){
 // Two abandoned travel cases with worn corners, baggage tags and handles.
 for(const [x,w,h,d,m] of [[-.33,.58,.76,.26,'rustCore'],[.30,.44,.54,.25,'steelTeal']]){
  block(b,w,h,d,x,h/2+.025,0,m);
  for(const z of [-1,1]){
   block(b,w*.78,h*.78,.025,x,h/2+.025,z*(d/2+.01),'paintSteelCore');
   for(const px of [x-w*.37,x+w*.37])block(b,.036,h*.82,.043,px,h/2+.025,z*(d/2+.025),'offCore');
  }
  for(const px of [x-w*.24,x+w*.24])block(b,.045,.105,.06,px,h+.075,0,'offCore');
  block(b,w*.48,.045,.065,x,h+.13,0,'offCore');
  for(const px of [x-w*.33,x+w*.33])block(b,.09,.05,d*.68,px,.025,0,'offCore');
  block(b,.18,.105,.025,x+w*.18,h*.72,d/2+.025,'concreteFrozen');
  block(b,.12,.016,.02,x+w*.18,h*.72,d/2+.04,'offCore');
 }
}
function uploadMemorial(b){
 // Unclaimed framed silhouette photographs, not identifiable people.
 for(const [x,w,h] of [[-.69,.50,.63],[0,.70,.82],[.71,.46,.58]]){
  block(b,w,h,.09,x,h/2+.04,0,'rustCore');
  block(b,w-.08,h-.08,.025,x,h/2+.04,.052,'concreteFrozen');
  for(const [dx,r,dy] of [[-.12,.078,.16],[.11,.065,.11]]){
   b.add(new T.SphereGeometry(r,9,6),'steelTeal',[x+dx,h*.58+dy*.25,.075]);
   block(b,r*1.65,h*.29,.05,x+dx,h*.37,.075,'paintSteelCore');
  }
  block(b,w*.62,.032,.02,x,.12,.08,'offCore');
 }
 block(b,2.06,.08,.34,0,.04,0,'paintSteelCore');
}
function wordLine(b,text,{step=.48,y=.46,z=.145,scale=1,mat='coldCore'}={}){
 const span=text.length*step;
 for(const [i,ch] of [...text].entries())for(const [x,a,u,v] of glyphs[ch]||[]){
  const dx=(u-x)*step*1.1,dy=(v-a)*step*.96;
  b.add(new T.BoxGeometry(Math.hypot(dx,dy)+.023*scale,.035*scale,.035),mat,[-span/2+step*.18+i*step+(x+u)*step*.55,y+(a+v-1)*step*.48,z],[0,0,Math.atan2(dy,dx)]);
 }
}
function uploadClinicIcon(b){
 // Recurring, circular corporate wayfinding mark. The arrows use shape and
 // direction, not colour alone; mounted on human-scale enamel plaque.
 b.add(new T.CylinderGeometry(.44,.44,.075,24),'paintSteelCore',[0,.46,0],[Math.PI/2,0,0]);
 b.add(new T.CylinderGeometry(.37,.37,.037,24),'glassCore',[0,.46,.055],[Math.PI/2,0,0]);
 for(const [x,y] of [[-.18,.46],[0,.62],[.18,.46],[0,.30]]){
  b.add(new T.CylinderGeometry(.075,.075,.035,12),'coldCore',[x,y,.084],[Math.PI/2,0,0]);
 }
 pipe(b,[-.18,.46,.09],[0,.62,.09],.025,'coldCore');pipe(b,[0,.62,.09],[.18,.46,.09],.025,'coldCore');
 pipe(b,[.18,.46,.09],[0,.30,.09],.025,'coldCore');pipe(b,[0,.30,.09],[-.18,.46,.09],.025,'coldCore');
 block(b,.58,.07,.06,.66,.46,.01,'coldCore');
 b.add(new T.BoxGeometry(.25,.075,.06),'coldCore',[.92,.53,.01],[0,0,-Math.PI/4]);
 b.add(new T.BoxGeometry(.25,.075,.06),'coldCore',[.92,.39,.01],[0,0,Math.PI/4]);
}
function uploadBadgeReturn(b){
 block(b,1.80,1.02,.62,0,.52,0,'steelTeal');block(b,1.90,.09,.68,0,1.075,0,'concreteFrozen');
 block(b,1.55,.55,.035,0,.54,.325,'paintSteelCore');
 block(b,.48,.28,.045,0,.85,.345,'offCore');block(b,.52,.04,.055,0,.71,.359,'rustCore');
 for(const x of [-.62,.62])block(b,.038,.45,.06,x,.56,.345,'steel');
 block(b,.18,.12,.035,-.27,1.14,.10,'concreteFrozen');
 block(b,.07,.04,.04,-.27,1.19,.15,'steelTeal');
 block(b,1.9,.37,.075,0,1.43,.22,'glassCore');
 wordLine(b,'BADGE RETURN',{step:.148,y:1.43,z:.272,scale:.4});
}
function uploadStatus(b){
 // Two short lines, sized for handheld legibility; no UI-only text.
 block(b,8.0,1.57,.14,0,.80,0,'paintSteelCore');
 block(b,7.80,1.43,.06,0,.80,.09,'glassCore');
 wordLine(b,'TRANSFER COMPLETE',{step:.43,y:1.10,z:.14});
 wordLine(b,'SEAT STILL OCCUPIED',{step:.39,y:.49,z:.14,mat:'amberCore'});
 block(b,7.65,.04,.075,0,.80,.15,'steelTeal');
}
function elevatorCableWall(b){
 wallPanels(b,{w:10,h:8,count:4});
 // A real elevator car silhouette behind the walk plane, cables and
 // counterweight in opposing channels, guide tracks and service brackets.
 for(const x of [-3.9,-2.3,2.3,3.9]){
  block(b,.18,7.4,.32,x,4.03,.30,'steel');
  for(const y of [1.2,3.2,5.2,7.2])block(b,.45,.18,.55,x,y,.27,'paintSteelCore');
 }
 for(const x of [-.45,-.23,.03,.26,.49])pipe(b,[x,7.7,.20],[x,3.7,.20],.045,'steel');
 block(b,3.2,2.55,.54,0,2.05,.16,'steelTeal');
 block(b,2.65,2.06,.055,0,2.05,.46,'glassCore');
 for(const x of [-.66,.66])block(b,1.28,1.97,.095,x,2.04,.50,'paintSteelCore');
 block(b,.10,2.05,.10,0,2.04,.59,'steel');
 block(b,3.38,.18,.65,0,3.35,.15,'rustCore');block(b,3.38,.18,.65,0,.70,.15,'steel');
 block(b,.22,.58,.18,1.58,2.03,.55,'coldCore');
 block(b,1.12,1.68,.52,3.2,5.4,.24,'rustCore');
 for(const y of [4.8,5.1,5.4,5.7,6])block(b,1.04,.07,.08,3.2,y,.55,'steel');
 for(const x of [-3.3,3.3]){b.add(new T.CylinderGeometry(.48,.48,.18,18),'paintSteelCore',[x,7.3,.35],[Math.PI/2,0,0]);b.add(new T.CylinderGeometry(.33,.33,.20,18),'steel',[x,7.3,.35],[Math.PI/2,0,0]);}
}
function parkingGarageBay(b){
 block(b,12,5,.25,0,2.5,-.25,'concreteCore');
 for(const x of [-5.5,-1.84,1.84,5.5]){
  block(b,.65,4.9,.8,x,2.45,.17,'concreteFrozen');
  block(b,.70,.18,.85,x,.80,.19,'amberCore');block(b,.72,.20,.85,x,.38,.19,'paintSteelCore');
 }
 for(const x of [-3.65,0,3.65]){
  block(b,3.2,2.9,.28,x,1.68,-.06,'offCore');block(b,3.5,.20,.70,x,3.25,.20,'concreteFrozen');
  block(b,2.95,.08,.24,x,3.03,.28,'coldCore');
  for(const y of [.48,.84])block(b,3.0,.08,.055,x,y,.13,'steelTeal');
 }
 pipe(b,[-5.8,4.4,.45],[5.8,4.4,.45],.12,'rustCore');
 for(const x of [-3.25,3.25]){pipe(b,[x,4.4,.45],[x,3.6,.45],.085,'rustCore');block(b,.8,.14,.3,x,4.6,.42,'paintSteelCore');}
 block(b,12,.14,.7,0,.13,.02,'paintSteelCore');
}
function metroServicePlatform(b){
 wallPanels(b,{w:12,h:5.7,count:5});
 // Dark rail recess with buried empty platform, tile trim, two station
 // pillars and a row of utilitarian panels instead of another lab rack.
 block(b,10.8,2.7,.30,0,1.65,.07,'offCore');
 for(const x of [-4.8,-1.5,1.7,4.8]){
  block(b,.32,3.25,.47,x,1.98,.28,'concreteFrozen');
  block(b,.40,.13,.51,x,3.63,.30,'steelTeal');
 }
 for(const x of [-3.1,.1,3.3]){
  block(b,2.74,.34,.16,x,3.85,.31,'steelTeal');block(b,2.45,.075,.12,x,3.84,.42,'coldCore');
 }
 for(const x of [-3.6,0,3.6]){block(b,2.7,.18,.54,x,.50,.40,'concreteFrozen');block(b,2.7,.08,.58,x,.63,.42,'amberCore');}
 for(const x of [-4.5,-2.25,0,2.25,4.5])block(b,.09,1.82,.11,x,1.36,.37,'paintSteelCore');
 block(b,11,.14,.54,0,4.48,.18,'steel');pipe(b,[-5.7,5.06,.24],[5.7,5.06,.24],.085,'rustCore');
}


function archiveShelving(b){
 wallPanels(b,{w:12,h:5.6,count:5});
 // Real alternating archive rows, cabinet backs and filled/empty
 // compartments. Human-size boxes share the same native editable material.
 for(const [x,w] of [[-4.5,2.65],[-1.5,2.65],[1.5,2.65],[4.5,2.65]]){
  block(b,w,3.95,.27,x,2.30,.08,'paintSteelCore');
  for(const dx of [-w/2+.05,w/2-.05])block(b,.12,4.0,.62,x+dx,2.3,.25,'steel');
  for(let i=0;i<4;i++){const y=.45+i*.99;block(b,w-.05,.11,.68,x,y,.27,'steelTeal');
   for(let j=0;j<3;j++){if((i*7+j*3+Math.round(x*2))%6===0)continue;const bx=x-w/2+.48+j*.80,h=.36+.07*((i+j)%3);
    block(b,.61,h,.44,bx,y+.07+h/2,.29,(i+j)%3===0?'concreteFrozen':(i+j)%3===1?'rustCore':'steelTeal');
    block(b,.21,.06,.012,bx,y+.18,.52,'snowCore');
   }
  }
 }
 for(const x of [-3.0,3.0])block(b,.9,.09,.16,x,4.76,.31,'coldCore');
}
function corporateAtrium(b){
 // Two stories of weathered steel glass mullions. The frosted glass
 // is staggered and partially darkened, with a central vertical opening.
 block(b,14,10,.24,0,5,-.25,'concreteCore');
 for(const x of [-6.4,-4.25,-2.1,2.1,4.25,6.4]){
  block(b,1.8,6.7,.09,x,5.5,-.06,'glassCore');
  block(b,.12,7.2,.23,x-1.03,5.6,.12,'steel');block(b,.12,7.2,.23,x+1.03,5.6,.12,'steel');
  for(const y of [2.1,4.5,6.9,9.1])block(b,1.96,.14,.30,x,y,.14,'paintSteelCore');
  for(const y of [3.1,7.7])block(b,1.65,.08,.08,x,y,.03,'snowCore');
 }
 for(const x of [-5.85,5.85]){block(b,.62,9.8,.74,x,4.9,.22,'concreteFrozen');block(b,.72,.21,.85,x,.33,.25,'steelTeal');}
 block(b,13.8,.34,.68,0,4.6,.17,'paintSteelCore');block(b,13.8,.12,.11,0,4.83,.57,'steel');
 for(const x of [-5.1,-2.9,-.7,1.5,3.7,5.9])block(b,.09,.92,.10,x,5.37,.56,'steel');
 block(b,13.8,.08,.10,0,5.85,.56,'steel');block(b,10,.12,.28,0,9.48,.36,'coldCore');
 // Unoccupied receptionist counter and planter islands at the ground.
 block(b,3.45,1.12,.65,0,.56,.38,'steelTeal');block(b,3.6,.11,.72,0,1.16,.38,'concreteFrozen');
 for(const x of [-4.1,4.1]){block(b,1.2,.68,.72,x,.34,.32,'concreteFrozen');block(b,1.08,.11,.62,x,.72,.32,'paintSteelCore');}
}
function evacRegister(b){
 block(b,2.8,1.13,.75,0,.57,0,'steelTeal');block(b,2.9,.10,.82,0,1.17,0,'concreteFrozen');
 for(const x of [-.86,0,.86]){block(b,.77,.59,.045,x,.54,.39,'paintSteelCore');block(b,.25,.055,.04,x,.78,.43,'steel');}
 block(b,2.8,.52,.10,0,1.62,.16,'glassCore');wordLine(b,'EVAC REGISTER',{step:.151,y:1.62,z:.23,scale:.40});
 for(const [x,z,r] of [[-.71,.09,.13],[.64,.06,-.16]]){b.add(new T.BoxGeometry(.42,.035,.31),'concreteFrozen',[x,1.25,z],[0,r,0]);block(b,.15,.015,.12,x,1.28,z,'rustCore');}
 block(b,.45,.31,.095,1.02,1.41,.07,'offCore');block(b,.39,.23,.031,1.02,1.41,.13,'glassCore');
}


function decontaminationBay(b){
 wallPanels(b,{w:12,h:6.4,count:6});
 for(const x of [-4.2,0,4.2]){
  block(b,3.1,4.6,.34,x,2.65,.08,'steelTeal');
  block(b,2.62,3.9,.09,x,2.7,.31,'glassCore');
  for(const dx of [-1.48,1.48]){block(b,.17,4.5,.43,x+dx,2.62,.26,'steel');block(b,.28,.20,.49,x+dx,.55,.30,'rustCore');}
  block(b,3.18,.24,.52,x,5.02,.24,'paintSteelCore');
  block(b,2.75,.10,.15,x,4.80,.54,'amberCore');
  for(const dx of [-.8,0,.8]){pipe(b,[x+dx,4.30,.30],[x+dx,3.82,.55],.055,'steel');block(b,.19,.12,.21,x+dx,3.77,.55,'coldCore');}
  block(b,1.55,.19,.10,x,1.15,.37,'paintSteelCore');
  for(const dx of [-.55,-.18,.20,.56])block(b,.19,.06,.11,x+dx,1.15,.43,'amberCore');
 }
 pipe(b,[-5.8,5.74,.50],[5.8,5.74,.50],.13,'rustCore');
 for(const x of [-4.2,0,4.2])pipe(b,[x,5.74,.50],[x,5.13,.50],.085,'steelTeal');
}
function observationLab(b){
 wallPanels(b,{w:14,h:6.1,count:5});
 // Long armored observation windows and angular steel ribs with
 // practical light. Dark glass exposes silhouettes of lab equipment.
 for(const x of [-4.55,0,4.55]){
  block(b,4.0,2.62,.23,x,3.60,.06,'paintSteelCore');
  block(b,3.65,2.30,.09,x,3.60,.20,'glassCore');
  block(b,3.65,.07,.11,x,2.51,.28,'steelTeal');
  block(b,3.65,.08,.13,x,4.72,.27,'coldCore');
  for(const dx of [-1.18,1.14])block(b,.10,2.36,.18,x+dx,3.60,.26,'steel');
  block(b,.56,1.0,.09,x-.62,3.10,.27,'offCore');
  block(b,.36,.14,.04,x-.62,3.7,.33,'steelTeal');
 }
 for(const x of [-6.6,-2.25,2.25,6.6]){
  block(b,.24,5.8,.40,x,3.0,.26,'steel');
  block(b,.31,.33,.60,x,.45,.22,'rustCore');
 }
 pipe(b,[-6.7,5.65,.4],[6.7,5.65,.4],.11,'rustCore');
 block(b,13.7,.18,.44,0,.32,.19,'paintSteelCore');
}
function containmentTankWall(b){
 wallPanels(b,{w:12,h:8.0,count:4});
 for(const x of [-3.9,0,3.9]){
  // Faceted pressure cylinder with grounded base, ribs, contrasting
  // tank gauge and off-set pipework. All are editable native geometry.
  b.add(new T.CylinderGeometry(1.12,1.12,5.25,16),'steelTeal',[x,3.8,.18]);
  b.add(new T.CylinderGeometry(1.23,1.22,.30,16),'paintSteelCore',[x,1.08,.18]);
  b.add(new T.CylinderGeometry(1.23,1.23,.32,16),'paintSteelCore',[x,6.55,.18]);
  for(const y of [2.1,4.0,5.8])b.add(new T.CylinderGeometry(1.17,1.17,.15,16),'steel',[x,y,.18]);
  block(b,.52,2.67,.12,x,3.88,1.26,'glassCore');
  block(b,.16,2.42,.08,x,3.88,1.35,'coldCore');
  block(b,.64,.22,.16,x,1.66,1.23,'rustCore');
  pipe(b,[x,6.73,.18],[x,7.37,.18],.25,'steel');
  pipe(b,[x,7.37,.18],[x+.92,7.37,.18],.25,'rustCore');
  b.add(new T.CylinderGeometry(.29,.29,.09,12),'amberCore',[x+.64,2.0,1.13],[Math.PI/2,0,0]);
 }
 pipe(b,[-5.8,7.50,.45],[5.8,7.50,.45],.16,'rustCore');
 block(b,11.7,.23,.56,0,.35,.3,'paintSteelCore');
}


function sterileImager(b){
 // Abandoned medical imaging station: an armored annular scanner,
 // motorized patient bed and independent display at human scale.
 wallPanels(b,{w:8,h:4.8,count:4});
 block(b,3.4,.34,1.60,0,.18,.32,'paintSteelCore');
 b.add(new T.TorusGeometry(1.12,.34,8,32),'concreteFrozen',[0,1.87,.67]);
 b.add(new T.TorusGeometry(.91,.092,6,32),'steelTeal',[0,1.87,1.02]);
 b.add(new T.TorusGeometry(.82,.045,6,32),'coldCore',[0,1.87,1.05]);
 for(const x of [-1.30,1.30])block(b,.34,1.05,.55,x,.70,.62,'steel');
 block(b,1.35,.16,2.45,0,.88,1.19,'steel');
 block(b,1.24,.17,2.30,0,1.01,1.19,'glassCore');
 block(b,.74,.52,.35,2.36,2.12,.52,'paintSteelCore');
 block(b,.63,.39,.055,2.36,2.12,.72,'offCore');
 for(let i=0;i<4;i++)block(b,.11,.035,.08,2.15+i*.14,2.05+i*.05,.76,'coldCore');
 block(b,.16,1.65,.27,2.36,.9,.49,'steel');
 pipe(b,[2.36,1.4,.49],[3.45,.38,.49],.07,'rustCore');
}

function snowboundTram(b){
 // A frost-bound carriage standing on the track bed behind the playable
 // platform: window recesses, compressed suspension, damaged doors.
 block(b,7.1,.34,1.40,0,.47,.02,'offCore');
 for(const x of [-2.6,-1.95,1.95,2.6]){
  b.add(new T.CylinderGeometry(.34,.34,.28,14),'steel',[x,.37,.58],[Math.PI/2,0,0]);
  b.add(new T.CylinderGeometry(.17,.17,.06,12),'rustCore',[x,.37,.76],[Math.PI/2,0,0]);
 }
 block(b,6.95,2.1,1.35,0,1.74,0,'steelTeal');
 block(b,6.90,.25,1.44,0,2.88,0,'paintSteelCore');
 block(b,6.87,.13,1.39,0,3.05,.025,'snowCore');
 for(const x of [-2.59,-1.43,.90,2.14]){
  block(b,.95,.91,.08,x,2.14,.72,'offCore');
  block(b,.84,.78,.036,x,2.14,.78,'glassCore');
  block(b,.88,.069,.07,x,1.73,.79,'snowCore');
  block(b,.88,.055,.08,x,2.51,.78,'steel');
 }
 for(const x of [-.45,.12]){
  block(b,.54,1.8,.09,x,1.61,.73,'paintSteelCore');
  block(b,.39,.60,.045,x,2.03,.79,'glassCore');
 }
 block(b,6.91,.12,.045,0,1.19,.70,'rustCore');
 block(b,6.91,.07,.045,0,1.36,.70,'concreteFrozen');
 for(const x of [-3.00,3.0])block(b,.22,.13,.07,x,1.13,.76,'amberCore');
 for(let i=0;i<8;i++){
  const x=-3.1+i*.86;block(b,.44+(i%3)*.11,.07+(i%4)*.026,.39,x,3.16,.40,'snowCore');
  block(b,.10,.24+(i%3)*.09,.11,x,2.68,.73,'snowCore');
 }
}

// Original heavy circular power machinery. Curved ribs, bearings and
// offset cables read as mechanical assemblies instead of plain boxes.
function geothermalTurbine(b){
 wallPanels(b,{w:14,h:7.8,count:7});
 block(b,11.9,.45,2.3,0,.28,.17,'paintSteelCore');
 for(const x of [-3.6,3.6]){
  b.add(new T.CylinderGeometry(1.75,1.75,1.65,14),'steelTeal',[x,2.77,.45],[Math.PI/2,0,0]);
  b.add(new T.TorusGeometry(1.68,.17,6,18),'steel',[x,2.77,1.34]);
  b.add(new T.CircleGeometry(1.46,14),'offCore',[x,2.77,1.29]);
  for(let i=0;i<6;i++){
   const a=Math.PI*2*i/6,dx=Math.cos(a),dy=Math.sin(a);
   b.add(new T.BoxGeometry(.22,1.0,.11),'rustCore',[x+dx*.95,2.77+dy*.95,1.40],[0,0,a-Math.PI/2]);
  }
  b.add(new T.CylinderGeometry(.52,.52,.4,12),'paintSteelCore',[x,2.77,1.50],[Math.PI/2,0,0]);
  b.add(new T.TorusGeometry(.44,.065,6,16),'amberCore',[x,2.77,1.72]);
  for(const dx of [-1.05,1.05])block(b,.51,.95,1.7,x+dx,.92,.35,'steel');
  pipe(b,[x,4.34,.3],[x,6.28,.3],.32,'rustCore');
  pipe(b,[x,6.28,.3],[x+1.4,6.28,.3],.32,'rustCore');
 }
 pipe(b,[-6.7,6.28,.30],[6.7,6.28,.30],.27,'steelTeal');
 block(b,1.5,1.7,.7,0,1.1,.7,'steel');
 block(b,1.22,.57,.08,0,1.6,1.09,'glassCore');
 for(const x of [-.41,-.14,.13,.4])block(b,.12,.11,.08,x,1.54,1.16,'coldCore');
}
function thermalExchanger(b){
 wallPanels(b,{w:13,h:8.5,count:6});
 for(const x of [-4.1,0,4.1]){
  b.add(new T.CylinderGeometry(1.12,1.28,5.15,12),'paintSteelCore',[x,3.8,.28]);
  b.add(new T.CylinderGeometry(1.19,1.19,.19,12),'rustCore',[x,1.31,.28]);
  b.add(new T.CylinderGeometry(1.19,1.19,.21,12),'steel',[x,6.36,.28]);
  for(const y of [2.15,3.15,4.15,5.15])b.add(new T.CylinderGeometry(1.17,1.17,.12,12),'steelTeal',[x,y,.28]);
  block(b,.52,3.6,.12,x,3.8,1.34,'glassCore');
  block(b,.13,2.75,.055,x,3.55,1.43,'amberCore');
  for(const y of [2.30,3.0,3.7,4.4,5.1])block(b,.61,.035,.12,x,y,1.42,'steel');
  pipe(b,[x,6.45,.28],[x,7.26,.28],.22,'rustCore');
  pipe(b,[x,7.26,.28],[x+1.25,7.26,.28],.22,'rustCore');
  block(b,1.75,.22,.75,x,.54,.63,'steel');
 }
 pipe(b,[-6.1,7.26,.28],[6.1,7.26,.28],.27,'rustCore');
 pipe(b,[-6.1,.82,1.08],[6.1,.82,1.08],.19,'steelTeal');
}
const recipes={glacialLining,tableAndroid:b=>tableAndroid(b),tableAndroidSeated:seatedAndroid,tableAndroidSpent:b=>tableAndroid(b,true),clinicThreshold:b=>slogan(b,'ETERNITY CLINIC'),machineThreshold:b=>slogan(b,'MACHINE CORE','amberCore'),thermalThreshold:b=>slogan(b,'HEAT WORKS','amberCore'),descentThreshold:b=>slogan(b,'ICE DESCENT'),shaftEnvelope,geothermalTurbine,thermalExchanger,snowboundTram,core,table,heap,annex,station,gantry,regulator,bulkhead,sterileImager,decontaminationBay,observationLab,containmentTankWall,archiveShelving,corporateAtrium,evacRegister,elevatorCableWall,parkingGarageBay,metroServicePlatform,viaductPortal,signalGantry,uploadBooth,uploadBoothB:b=>uploadBooth(b,1),uploadBoothC:b=>uploadBooth(b,2),uploadLobby,uploadBank,uploadAd,uploadFarewell,uploadGoodbye,uploadLastCall,uploadEffects,uploadRelease,uploadLuggage,uploadMemorial,uploadClinicIcon,uploadBadgeReturn,uploadStatus};
export const frozenCoreSceneryRecipes=Object.fromEntries(Object.entries(FROZEN_CORE_SCENERY).map(([key])=>[key,b=>{
 b.model.materials.push(...palette.slice(0,key==='viaductPortal'?palette.length:10).map(m=>({...m,automotive:{...m.automotive}})));
 if(key.startsWith('uploadBooth'))b.model.materials.push(material('skinHuman','Pale weathered skin',key==='uploadBoothB'?'#b3a7a1':key==='uploadBoothC'?'#9a8475':'#ada594',.94,.02),material('shirtHuman','Faded wool overcoat',key==='uploadBoothB'?'#725852':key==='uploadBoothC'?'#5c6070':'#67716e',.95,.02),material('hairHuman','Dark hair','#514d44',.95,.02),material('trousersHuman','Charcoal cloth','#3b3d40',.96,.01));
 recipes[key](b);
}]));
