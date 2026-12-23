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
function slogan(b,text){
 const letters=[...text],step=.48,span=letters.length*step+.23;
 block(b,span+.22,.92,.13,0,.46,0,'paintSteelCore');
 block(b,span,.75,.075,0,.46,.085,'glassCore');
 block(b,span,.04,.06,0,.115,.142,'steelTeal');
 for(const [i,ch] of letters.entries())for(const [x,y,u,v] of glyphs[ch]||[]){
  const a=-span/2+.21+i*step;
  const dx=(u-x)*.53,dy=(v-y)*.46;
  b.add(new T.BoxGeometry(Math.hypot(dx,dy)+.025,.038,.04),'coldCore',[a+(x+u)*.265,.23+(y+v)*.23,.145],[0,0,Math.atan2(dy,dx)]);
 }
}
function uploadAd(b){slogan(b,'UPLOAD TODAY');}
function uploadFarewell(b){slogan(b,'A LIFE WITHOUT END');}
function uploadGoodbye(b){slogan(b,'NO MORE GOODBYES');}
const recipes={core,table,heap,annex,station,gantry,regulator,bulkhead,viaductPortal,signalGantry,uploadBooth,uploadBoothB:b=>uploadBooth(b,1),uploadBoothC:b=>uploadBooth(b,2),uploadLobby,uploadBank,uploadAd,uploadFarewell,uploadGoodbye};
export const frozenCoreSceneryRecipes=Object.fromEntries(Object.entries(FROZEN_CORE_SCENERY).map(([key])=>[key,b=>{
 b.model.materials.push(...palette.slice(0,key==='viaductPortal'?palette.length:10).map(m=>({...m,automotive:{...m.automotive}})));
 if(key.startsWith('uploadBooth'))b.model.materials.push(material('skinHuman','Pale weathered skin',key==='uploadBoothB'?'#b3a7a1':key==='uploadBoothC'?'#9a8475':'#ada594',.94,.02),material('shirtHuman','Faded wool overcoat',key==='uploadBoothB'?'#725852':key==='uploadBoothC'?'#5c6070':'#67716e',.95,.02),material('hairHuman','Dark hair','#514d44',.95,.02),material('trousersHuman','Charcoal cloth','#3b3d40',.96,.01));
 recipes[key](b);
}]));
