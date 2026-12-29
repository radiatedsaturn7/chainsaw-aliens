import * as T from '../vendorBridge/three.js';
import {textureSceneryModel} from './ScenerySurfaceTextures.js';

// Layered, original industrial fittings. All parts become editable model
// triangles; these are not screen overlays and never alter tile collision.
const palette=[
 ['serviceOxide','Oxide-brown service steel','#884d2c',.50,.77],
 ['serviceTrim','Raised gray fasteners and trim','#607780',.60,.65],
 ['serviceInset','Inset iron recess','#1c2830',.22,.86],
 ['serviceSafety','Faded golden safety paint','#cc9d4e',.2,.72],
 ['serviceLabel','Faded instrument lettering','#a9b6ab',.05,.85],
 ['serviceUndercoat','Exposed cement and adhesive','#66615a',.08,.91],
 ['serviceCladding','Grayed enamel panel','#41616a',.26,.8],
 ['servicePlaster','Worn plaster remnant','#827b67',.03,.96],
 ['serviceWard','Old blue-gray hospital enamel','#58747a',.12,.81]
];
function materials(b){
 for(const [id,name,color,metalness,roughness] of palette)b.model.materials.push({id,name,color,automotive:{metalness,roughness}});
}
const box=(b,w,h,d,x,y,z,m)=>b.box(w,h,d,[x,y,z],m);
function plate(b,x,y,z,w,h,m='serviceInset'){
 box(b,w,h,.025,x,y,z,'serviceTrim');
 box(b,w-.05,h-.05,.018,x,y,z+.017,m);
 for(const dx of [-1,1])for(const dy of [-1,1])box(b,.025,.025,.012,x+dx*(w*.5-.039),y+dy*(h*.5-.039),z+.029,'serviceLabel');
}
function vent(b,x,y,z,w=.56,h=.26){
 plate(b,x,y,z,w,h);
 for(let i=0;i<5;i++)box(b,w-.12,.015,.020,x,y-.07+i*.035,z+.033,i%2?'serviceInset':'serviceOxide');
}
function caution(b,x,y,z,w=.54){
 box(b,w,.072,.016,x,y,z,'serviceInset');
 for(let i=0;i<6;i++)b.add(new T.BoxGeometry(w*.09,.042,.01),'serviceSafety',[x+(i-2.5)*w*.15,y,z+.012],[0,0,-.54]);
}
function cable(b,points,r=.018,m='serviceOxide'){
 const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
 b.add(new T.TubeGeometry(curve,12,r,5,false),m);
}
function backbone(b,kind){
 const isDock=kind==='dock',office=kind==='office';
 const positions=isDock?[[-2.64,.41],[-2.18,.41],[-1.76,.24],[1.71,.29],[2.14,.47],[2.63,.34]]
  :office?[[-2.58,.62],[-1.70,.56],[-.86,.64],[.13,.49],[1.10,.84],[2.24,.66]]
  :[[-2.72,.34],[-2.07,.69],[-1.25,.61],[-.26,.96],[.85,.48],[1.65,.60],[2.52,.55]];
 for(const [x,w] of positions){
  box(b,w,.13,.085,x,3.36,-.468,'serviceOxide');
  box(b,.051,.19,.106,x-w*.5,3.32,-.437,'serviceTrim');
 }
 cable(b,[[-2.72,3.17,-.51],[-1.91,3.22,-.49],[-1.15,3.16,-.47],[-.2,3.19,-.48],[.69,3.14,-.49],[1.28,3.20,-.50],[2.60,3.18,-.49]],.017);
}
function stencil(b,points,z,material){
 const shape=new T.Shape();
 for(const [i,[x,y]] of points.entries())if(i===0)shape.moveTo(x,y);else shape.lineTo(x,y);
 shape.closePath();b.add(new T.ShapeGeometry(shape),material,[0,0,z]);
}
function shellPanel(b,x,y,z,w,h,m='serviceCladding',angle=0){
 // A deep rim silhouette makes the plate read as a housing, not a flat sticker.
 b.add(new T.BoxGeometry(w,h,.11),'serviceInset',[x,y,z],[0,0,angle]);
 b.add(new T.BoxGeometry(w-.075,h-.075,.064),m,[x,y,z+.08],[0,0,angle]);
 b.add(new T.BoxGeometry(w-.11,.032,.078),'serviceTrim',[x,y+h*.5-.063,z+.092],[0,0,angle]);
}
// Room-volume details are architecturally separated into a back wall,
// projecting ceiling, and low hatch edge. All meshes remain visual-only.
function profileMember(b,poly,z,depth,material){
 const shape=new T.Shape();
 for(const [i,[x,y]] of poly.entries())if(i===0)shape.moveTo(x,y);else shape.lineTo(x,y);
 shape.closePath();
 b.add(new T.ExtrudeGeometry(shape,{depth,steps:1,bevelEnabled:false}),material,[0,0,z]);
}
function insetCatwalk(b,gaps=[]){
 // The near lip is under the actor's feet, not a foreground fence across control space.
 box(b,5.88,.086,.33,0,-.115,.56,'serviceTrim');
 box(b,5.82,.039,.34,0,-.078,.56,'serviceInset');
 for(const [x,w] of [[-2.49,.54],[-1.69,.74],[-.76,.82],[.17,.93],[1.30,1.11],[2.31,.78]]){
  if(gaps.some(y=>Math.abs(y-x)<.38))continue;
  box(b,w,.023,.185,x,-.043,.60,'serviceOxide');
  for(let i=0;i<5;i++)box(b,.036,.016,.15,x+(i-2)*w*.19,-.025,.595,'serviceInset');
 }
 for(const x of [-2.64,-2.26,2.43,2.70])box(b,.105,.047,.094,x,-.020,.734,'serviceSafety');
}
function vault(b,{y=3.31,span=2.90,z=.43,postY=2.17,rg=[.16,.18],stops=[-2.29,-.95,.54,1.91],surface='serviceInset'}={}){
 // Cross sections in the near plane silhouette and rear lugs catch different lights.
 for(const sign of [-1,1]){
  const arm=[[span,postY],[span-.16,postY],[span-.18,y-.34],[span-.58,y-.075],[span-.63,y+.08],[span-.28,y+.20],[span,y+.17]];
  profileMember(b,arm.map(([x,h])=>[sign*x,h]),z-.14,.265,'serviceTrim');
  profileMember(b,[[span-.10,postY+.08],[span-.23,postY+.08],[span-.23,y-.39],[span-.51,y-.17],[span-.50,y-.07],[span-.12,y-.24]].map(([x,h])=>[sign*x,h]),z+.128,.032,'serviceOxide');
 }
 box(b,span*2-.07,.16,.51,0,y+.13,z-.20,surface);
 box(b,span*2-.22,.06,.15,0,y+.031,z+.066,'serviceTrim');
 for(const [i,x] of stops.entries()){
  const w=rg[i%rg.length];
  profileMember(b,[[x-w,y+.15],[x+w,y+.15],[x+w+.07,y-.06],[x+w*.54,y-.156],[x-w*.55,y-.156],[x-w-.05,y-.049]],z-.28,.51,i%3===1?'serviceInset':'serviceOxide');
  box(b,w*.96,.036,.112,x,y-.136,z+.19,'serviceSafety');
 }
}
function dockVolume(b){
 vault(b,{postY:.48,stops:[-2.08,-.84,.27,1.77],rg:[.13,.24,.16]});
 // A split crane track and suspended hardware mark the bay as a work area.
 box(b,3.58,.077,.16,-.22,3.114,.31,'serviceTrim');
 box(b,3.52,.048,.22,-.22,3.074,.32,'serviceInset');
 box(b,.55,.16,.34,-.79,3.003,.39,'serviceOxide');
 profileMember(b,[[-.91,2.99],[-.67,2.99],[-.75,2.81],[-.75,2.70],[-.87,2.70],[-.87,2.86]],.42,.11,'serviceSafety');
 for(const [x,w] of [[-2.49,.59],[2.48,.51]]){
  box(b,w,.26,.19,x,.17,.31,'serviceInset');
  box(b,w*.91,.072,.205,x,.27,.35,'serviceOxide');
  caution(b,x,.193,.42,w*.72);
 }
 insetCatwalk(b,[-.76]);
}
function officeVolume(b){
 vault(b,{postY:2.40,y:3.355,z:.46,stops:[-2.17,-.64,1.07,2.10],rg:[.14,.24],surface:'serviceUndercoat'});
 // Hung acoustic ceiling has a broken end and different masses than the dock.
 profileMember(b,[[-2.74,3.37],[-1.92,3.43],[-.49,3.43],[-.49,3.24],[-.81,3.22],[-1.06,3.30],[-2.56,3.27]],.08,.31,'serviceUndercoat');
 profileMember(b,[[.39,3.43],[2.76,3.43],[2.65,3.29],[1.86,3.235],[1.56,3.28],[.68,3.28],[.45,3.21]],.04,.34,'serviceCladding');
 box(b,1.21,.054,.22,1.47,3.28,.384,'serviceInset');
 box(b,1.04,.028,.17,1.47,3.253,.392,'serviceLabel');
 profileMember(b,[[-2.81,.05],[-2.54,.05],[-2.48,1.18],[-2.62,1.46],[-2.81,1.42]],.195,.19,'serviceUndercoat');
 profileMember(b,[[2.53,.08],[2.81,.08],[2.81,1.27],[2.68,1.37],[2.54,1.20]],.17,.20,'serviceCladding');
 for(const x of [-2.40,-1.43,.98,2.46])box(b,.32,.026,.19,x,-.018,.58,'serviceInset');
}
function hospitalVolume(b){
 vault(b,{postY:1.99,y:3.345,z:.46,stops:[-1.81,-.29,1.33],rg:[.19,.13],surface:'serviceWard'});
 // An overhead enclosed service chase and two operating lights set a different rhythm.
 box(b,3.04,.205,.33,-.28,3.24,.18,'serviceWard');
 box(b,3.01,.048,.28,-.28,3.11,.205,'serviceTrim');
 for(const [x,w] of [[-1.65,.79],[.98,1.11]]){
  profileMember(b,[[x-w*.53,3.17],[x+w*.53,3.17],[x+w*.39,3.015],[x-w*.39,3.015]],.34,.23,'serviceCladding');
  box(b,w*.67,.036,.205,x,3.022,.42,'serviceLabel');
 }
 for(const x of [-2.60,2.60]){
  box(b,.19,1.43,.23,x,.89,.20,'serviceWard');
  box(b,.22,.058,.25,x,1.08,.21,'serviceTrim');
 }
 for(const [x,w] of [[-2.2,.93],[1.92,1.29]])box(b,w,.042,.190,x,-.027,.61,'serviceWard');
}
function labVolume(b){
 // Reactor wall bays repeat with a true depth return; the actor lane does not.
 for(const [x,w,y] of [[-1.61,1.22,2.04],[-.26,1.20,2.11],[1.12,1.06,2.04],[2.00,.53,2.08]]){
  profileMember(b,[[x-w*.50,y+.24],[x+w*.50,y+.24],[x+w*.43,y+.025],[x+w*.32,y-.101],[x-w*.39,y-.075],[x-w*.45,y+.032]],.09,.247,'serviceTrim');
  box(b,w*.70,.038,.032,x,y-.06,.32,'serviceSafety');
 }
 for(const [x,h] of [[-2.22,1.87],[.055,1.21],[2.19,1.53]]){
  profileMember(b,[[x-.13,-2.15],[x+.12,-2.15],[x+.135,-2.03+h],[x+.031,-1.77+h],[x-.11,-1.85+h]],.032,.21,'serviceInset');
  box(b,.21,.054,.16,x,-1.97,.22,'serviceOxide');
 }
}

function dock(b){
 backbone(b,'dock');
 shellPanel(b,-2.37,1.97,-.525,.77,1.55,'serviceCladding');
 shellPanel(b,2.35,1.94,-.54,.84,1.52,'serviceOxide',-.028);
 shellPanel(b,0,2.99,-.51,2.89,.23,'serviceInset');
 for(const x of [-2.57,2.73])box(b,.07,1.44,.17,x,2.10,-.375,'serviceTrim');
 cable(b,[[-2.72,3.05,-.39],[-2.20,3.03,-.40],[-1.88,2.93,-.39],[-1.22,2.93,-.38],[-.78,2.92,-.38]],.039,'serviceOxide');
 cable(b,[[1.18,3.07,-.45],[1.50,3.06,-.40],[1.83,2.82,-.37],[2.47,2.75,-.37],[2.57,2.53,-.38]],.033,'serviceOxide');
 for(let i=0;i<6;i++)box(b,.078,.53,.021,2.10+i*.096,1.28,-.403,i%2?'serviceInset':'serviceTrim');
 vent(b,2.43,1.55,-.50,.59,.28);
 plate(b,-2.41,1.63,-.50,.42,.55,'serviceOxide');
 for(let i=0;i<3;i++)box(b,.092,.055,.017,-2.48+i*.075,1.72,-.465,i?'serviceLabel':'serviceSafety');
 caution(b,-1.67,.82,-.135,.25);caution(b,1.67,.82,-.135,.25);
 cable(b,[[-2.56,3.13,-.49],[-2.53,2.73,-.46],[-2.63,2.30,-.47],[-2.55,1.91,-.48]],.023);
 // Ribs across the floor apron form a non-repeating grate silhouette.
 for(const [x,w] of [[-2.54,.50],[-1.78,.38],[-.82,.64],[.37,.61],[1.22,.29],[2.03,.63]])
  box(b,w,.026,.12,x,-.006,.73,'serviceInset');
}
function office(b){
 backbone(b,'office');
 // Broken plaster and acoustic pads give the office a different architecture
 // from the steel cargo bay, even at the wide side-on camera.
 stencil(b,[[-2.79,.45],[-2.36,.43],[-2.11,.65],[-2.40,.93],[-2.30,1.26],[-2.58,1.43],[-2.62,1.71],[-2.84,1.61]],-.587,'serviceUndercoat');
 stencil(b,[[-2.73,.57],[-2.33,.53],[-2.18,.69],[-2.48,.90],[-2.53,1.30],[-2.71,1.36]],-.583,'servicePlaster');
 stencil(b,[[2.49,.51],[2.81,.49],[2.81,1.49],[2.60,1.41],[2.48,1.21],[2.32,1.17],[2.42,.93]],-.586,'serviceUndercoat');
 stencil(b,[[2.56,.60],[2.80,.58],[2.80,1.30],[2.63,1.08],[2.47,1.12],[2.49,.88]],-.582,'servicePlaster');
 for(const [x,w] of [[-1.97,1.47],[-.87,.60],[.93,1.16],[2.06,.96]])shellPanel(b,x,.51,-.551,w,.58,'serviceUndercoat');
 shellPanel(b,-.30,2.98,-.535,2.67,.25,'serviceInset');
 for(let i=0;i<12;i++)box(b,.055,.077,.025,-1.27+i*.18,3.00,-.431,'serviceTrim');
 box(b,.066,1.20,.075,0,2.17,-.485,'serviceOxide');
 vent(b,2.44,.73,-.495,.47,.24);
 plate(b,-.15,.93,-.50,.26,.35,'serviceOxide');
 cable(b,[[.20,3.13,-.465],[.20,2.68,-.47],[.13,2.15,-.45],[.16,1.62,-.47],[.02,1.12,-.46]],.015,'serviceInset');
 for(const x of [-2.45,-1.7,1.29,2.12])box(b,.34,.052,.036,x,.33,-.51,'serviceTrim');
}
function hospital(b){
 backbone(b,'hospital');
 // Enamel sanitation panels form a low band; gas lines and the cracked
 // service column follow different shapes from the office and dock.
 for(const [x,w,h] of [[-2.25,1.16,.83],[-1.03,1.12,.91],[-.02,.78,1.09],[.96,1.05,.90],[2.12,1.20,.84]]){
  shellPanel(b,x,.22+h*.5,-.547,w,h,'serviceWard');
 }
 shellPanel(b,-2.23,2.51,-.535,.66,.48,'serviceCladding');
 shellPanel(b,1.43,2.45,-.538,.93,.36,'serviceWard');
 for(const [x,y] of [[-1.75,1.71],[1.13,1.71]]){
  box(b,.93,.064,.072,x,y,-.518,'serviceOxide');
  for(let i=0;i<4;i++)box(b,.041,.18,.10,x+(i-1.5)*.21,y-.03,-.49,'serviceTrim');
 }
 cable(b,[[-2.64,2.78,-.41],[-1.97,2.80,-.41],[-1.27,2.71,-.42],[-.51,2.74,-.42],[-.22,2.44,-.42],[-.24,1.96,-.42]],.021,'serviceSafety');
 stencil(b,[[2.42,2.07],[2.72,2.00],[2.85,2.20],[2.85,2.74],[2.70,2.61],[2.54,2.66],[2.60,2.37],[2.41,2.27]],-.588,'serviceUndercoat');
 box(b,5.72,.06,.050,0,1.32,-.445,'serviceTrim');
 for(const [x,y] of [[-2.24,2.22],[1.53,2.04]]){
  plate(b,x,y,-.515,.51,.35,'serviceInset');
  for(let i=0;i<4;i++)box(b,.040,.037,.013,x+(i-1.5)*.087,y,-.475,i===2?'serviceSafety':'serviceLabel');
 }
 for(const x of [-2.45,-1.41,1.0,2.39])box(b,.10,.29,.10,x,.145,-.49,'serviceOxide');
}
function core(b){
 // Chunky shell framing leaves the reactor rings and animated glow intact.
 for(const x of [-1.96,1.96]){
  for(const y of [-1.22,.72,1.58])box(b,.23,.57,.14,x,y,-.04,'serviceOxide');
  vent(b,x,-1.73,.10,.42,.33);
  caution(b,x,1.91,.08,.30);
 }
 for(const x of [-1.43,1.38])plate(b,x,-1.94,.17,.40,.34,'serviceInset');
 cable(b,[[-1.78,-1.6,.05],[-1.67,-2.00,.08],[-1.06,-2.14,.12],[-.61,-2.13,.10]],.044);
 cable(b,[[1.84,1.50,.01],[1.77,1.87,.06],[1.36,2.18,.11],[.65,2.20,.10]],.043);
}
function wall(b){
 // Staggered cast housings break the tiled silhouette on the Blue Lab walls.
 for(const [x,y,w,h] of [[-1.37,1.07,1.47,.89],[-1.27,-.90,1.49,.61],[.96,1.23,1.57,.89],[1.08,-.63,1.40,.70]]){
  shellPanel(b,x,y,-.086,w,h,'serviceCladding');
 }
 cable(b,[[-2.05,1.81,.023],[-1.70,1.77,.031],[-1.16,1.76,.027],[-.94,1.58,.020],[-.96,1.23,.021]],.040);
 cable(b,[[.89,-.79,.039],[1.22,-1.06,.032],[1.63,-1.14,.036],[1.87,-1.43,.028],[1.84,-1.72,.03]],.032,'serviceOxide');

 for(const [x,w,y] of [[-1.49,1.28,1.33],[-.49,.60,1.33],[.14,.49,1.33],[1.09,1.04,1.33],[1.81,.30,1.33]]){
  box(b,w,.095,.042,x,y,-.021,'serviceOxide');
  box(b,.042,.14,.052,x-w*.48,y,-.005,'serviceTrim');
 }
 vent(b,-1.49,-.63,-.006,.74,.34);vent(b,1.17,.67,-.004,.68,.37);
 plate(b,.60,-1.05,-.006,.82,.56,'serviceOxide');
 caution(b,.60,-1.21,.034,.57);
 cable(b,[[-1.62,-1.58,.008],[-1.22,-1.56,.021],[-.47,-1.35,.024],[.15,-1.39,.029],[.48,-1.12,.024]],.022,'serviceInset');
}
function pipe(b){
 for(const x of [-1.64,-.62,.43,1.57])box(b,.054,.13,.054,x,-.095,.077,'serviceOxide');
}
function chair(b){
 // Exposed buckle and underside repairs read at close profile.
 box(b,.22,.047,.042,0,.423,.18,'serviceTrim');
 box(b,.105,.042,.022,.11,.53,.245,'serviceLabel');
}
function desk(b){
 plate(b,-.39,.285,.315,.26,.13,'serviceInset');
 cable(b,[[.22,.79,-.08],[.35,.57,-.10],[.54,.44,-.09],[.62,.32,-.10]],.011,'serviceInset');
}
function storage(b,key){
 if(key==='locker'){
  for(const x of [-.37,.04,.43]){
   caution(b,x,.13,.28,.21);
   for(let i=0;i<3;i++)box(b,.018,.033,.013,x+(i-1)*.039,1.45,.285,'serviceLabel');
  }
 }else{
  plate(b,.045,.108,.318,.25,.13,'serviceInset');
  box(b,.27,.025,.032,0,.045,.299,'serviceOxide');
 }
}
function loadingProps(b,key){
 if(key==='crate'){caution(b,.20,.25,.432,.28);box(b,.28,.05,.019,-.22,.67,.431,'serviceInset');}
 if(key==='pallet')for(const x of [-.43,.015,.39])box(b,.072,.032,.18,x,.195,.26,'serviceOxide');
 if(key==='barrel'){
  // A label on the front arc and a rusty closure strip.
  box(b,.17,.047,.018,0,.36,.294,'serviceInset');
  box(b,.042,.48,.015,-.094,.47,.277,'serviceOxide');
 }
}
function clinicalProps(b,key){
 if(key==='bed')for(const x of [-.19,.19])box(b,.19,.049,.021,x,.55,.966,'serviceTrim');
 if(key==='iv')box(b,.076,.052,.012,.17,1.59,.032,'serviceLabel');
 if(key==='trolley')box(b,.25,.045,.023,.01,.70,.224,'serviceSafety');
 if(key==='bench')box(b,.32,.037,.029,0,.411,.252,'serviceTrim');
}
function terminals(b,key){
 if(key==='callBox')box(b,.083,.022,.018,0,.404,.076,'serviceLabel');
 if(key==='lamp')box(b,.083,.038,.023,0,.058,.121,'serviceOxide');
 if(key==='cables')for(const x of [-.63,.38,.71])box(b,.088,.095,.17,x,2.392,.003,'serviceOxide');
 if(key==='tower')for(const x of [-.74,.74])caution(b,x,.14,.987,.26);
}
const geometric={dock,office,hospital,labCore:core,labWall:wall,labPipe:pipe,chair,desk};
const group={
 locker:storage,cabinet:storage,crate:loadingProps,pallet:loadingProps,barrel:loadingProps,
 bed:clinicalProps,iv:clinicalProps,trolley:clinicalProps,bench:clinicalProps,
 callBox:terminals,lamp:terminals,cables:terminals,tower:terminals
};
function finishTextures(model,key){
 // Convert the previous stationery-like grain into scuffs, runs and edge wear
 // without shipping new bitmap files. Any original robot atlas is untouched.
 const salt=[...key].reduce((n,c)=>n+c.charCodeAt(0),0);
 for(const material of model.materials){
  const t=material.texture;
  if(t?.sampling!=='linear-mipmap'||!t.pixels||t.authoredAtlas)continue;
  const emissive=/glow|energy|optic|red|emiss/i.test(material.id), size=t.width;
  t.pixels=t.pixels.map((pixel,i)=>{
   if(!pixel||pixel.length!==7)return pixel;
   const x=i%size,y=Math.floor(i/size), stain=Math.sin(.47*x+.21*y+salt)*Math.cos(.29*y-.185*x);
   const thin=Math.abs((x+salt*.125+1.31*Math.sin(y*.157))%11-5.5)<.64&&y>3&&y<27;
   const edge=1-Math.min(1,Math.min(x,size-1-x,y,size-1-y)/2.6);
   const wear=emissive?Math.round(2*stain):Math.round(9*stain-(thin?17:0)+edge*10);
   const val=k=>Math.max(0,Math.min(255,parseInt(pixel.slice(k,k+2),16)+wear)).toString(16).padStart(2,'0');
   return '#'+val(1)+val(3)+val(5);
  });
 }
 return model;
}
export function industrialSceneryModel(builder,key){
 const detail=geometric[key]??group[key];
 if(detail){materials(builder);detail(builder,key);}
 const volume={dock:dockVolume,office:officeVolume,hospital:hospitalVolume,labWall:labVolume}[key];
 if(volume)volume(builder);
 return finishTextures(textureSceneryModel(builder.model),key);
}
