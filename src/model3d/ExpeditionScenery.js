import * as T from '../vendorBridge/three.js';

export const EXPEDITION_SCENERY={
 iceCave:'Expedition — Ice cave',destroyedCity:'Expedition — Destroyed city',
 interstate:'Expedition — Interstate',rooftopSkyline:'Expedition — Rooftop skyline',tundra:'Expedition — Tundra',glacialDunes:'Expedition — Glacial dune fields',glacialArch:'Expedition — Glacial desert arch',iceFissure:'Expedition — Layered ice fissure',iceNeedles:'Expedition — Ice needle chamber',iceCascade:'Expedition — Frozen cascade',iceVaultTall:'Expedition — Tall glacial vault',iceRibArch:'Expedition — Subglacial rib arch',iceLens:'Expedition — Fossil ice lens'
};
const WIDTH=16;
function mat(b,id,name,color,metalness=0,roughness=.90){b.model.materials.push({id,name,color,automotive:{metalness,roughness}});}
function box(b,w,h,d,x,y,z,m){b.box(w,h,d,[x,y,z],m);}
function block(b,r,x,y,z,s,m,rot=0){
 // Distorted fractured blocks: deterministic, differently worn silhouettes.
 const g=new T.DodecahedronGeometry(r,1),a=g.attributes.position;
 for(let i=0;i<a.count;i++){
  const px=a.getX(i)/r,py=a.getY(i)/r,pz=a.getZ(i)/r;
  const f=1+.12*Math.sin(px*4.8+py*3.3+x*7.1)+.07*Math.cos(pz*5.7-py*2.2+z*8.3);
  a.setXYZ(i,px*r*f,py*r*f,pz*r*f);
 }
 g.computeVertexNormals();b.add(g.scale(...s),m,[x,y,z],[.17,rot,.12]);
}
function iceSpike(r,h,seed){
 const g=new T.CylinderGeometry(.012*r,r,h,9,3),a=g.attributes.position;
 for(let i=0;i<a.count;i++){
  const t=(a.getY(i)+h/2)/h,px=a.getX(i),pz=a.getZ(i),angle=Math.atan2(pz,px);
  const skew=Math.sin(seed*1.7)*r*.42*t*t,f=1+.18*Math.sin(angle*3+seed)+.08*Math.cos(t*6+angle);
  a.setXYZ(i,px*f+skew,a.getY(i),pz*f+Math.cos(seed)*r*.18*t*t);
 }
 g.computeVertexNormals();return g;
}
function terrain(b){
 mat(b,'concreteDistant','Blue-gray stone and concrete','#313e4d');
 mat(b,'concreteRubble','Fractured slate and rubble','#536676');
 mat(b,'linenSnow','Wind-packed snow','#aabbc7');
 mat(b,'linenIceCap','Glacier snow','#dce7ef');
 mat(b,'glassIce','Blue ice','#72b6cd',.13,.41);
 mat(b,'glassNight','Cold blue glazing','#31546a',.16,.38);
}
function shelf(b,m='linenSnow'){box(b,WIDTH,.28,1.8,0,-.15,-1.55,m);}
function strip(b,rows,m){
 const faces=[],uv=[];
 // Broad natural landforms use material-scale UVs, not a single texture
 // stretched over sixteen metres. The relief atlas repeats at ~2.5m.
 const raster=/^(concrete|linenSnow|linenIceCap|linenBankSnow|glassIce|linenWindCrust|linenSalt)/.test(m);
 const pts=rows.flat(),yspan=Math.max(...pts.map(p=>p[1]))-Math.min(...pts.map(p=>p[1]));
 for(let r=1;r<rows.length;r++)for(let i=1;i<rows[0].length;i++){
  for(const [j,k] of [[r-1,i-1],[r,i],[r,i-1],[r-1,i-1],[r-1,i],[r,i]]){
   faces.push(...rows[j][k]);const [x,y,z]=rows[j][k];
   if(raster)uv.push(x/2.5,(yspan>.4?y:z)/2.5);else uv.push(k/(rows[0].length-1),j/(rows.length-1));
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(faces,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();b.add(g,m);
}
function caveIceBank(b){
 // One grounded bank replaces the rectangular shelf and the white
 // ellipsoids on top of it. Variable cut lines conceal the floor junction
 // while the bank stays in the scenery plane, behind the collision lane.
 mat(b,'concreteBankSlate','Cave bank exposed slate','#3c505e');
 mat(b,'linenBankSnow','Cave bank compacted frost','#778f9e');
 const crests=[.07,.17,.37,.48,.35,.20,.11,.18,.35,.38,.22,.15,.26,.45,.32,.14,.17,.29,.53,.62,.48,.27,.12,.07,.07,.18,.43,.56,.48,.27,.16,.11,.06];
 const rows=Array.from({length:5},()=>[]);
 for(let i=0;i<crests.length;i++){
  const x=i*.5-8,y=crests[i];
  const advance=.20*Math.sin(i*.76)+.12*Math.sin(i*1.95);
  rows[0].push([x,-.29,-.71+advance*.16]);
  rows[1].push([x,-.05+y*.28,-.94+advance]);
  rows[2].push([x,y*.74,-1.15+advance]);
  rows[3].push([x,y,-1.86+advance*.67]);
  rows[4].push([x,y*.69-.055,-2.34+advance*.54]);
 }
 strip(b,rows.slice(0,4),'concreteBankSlate');
 // Frost clings on the broad pockets, with bare wet slate between them.
 // These patches share the cap mesh, so they cannot z-fight or float.
 for(const [from,to,frost] of [[0,2,false],[2,7,true],[7,9,false],[9,11,true],[11,13,false],
  [13,17,true],[17,18,false],[18,22,true],[22,25,false],[25,28,true],[28,32,false]]){
  strip(b,rows.slice(3).map(row=>row.slice(from,to+1)),frost?'linenBankSnow':'concreteBankSlate');
 }
}
function cave(b){
 terrain(b);
 caveIceBank(b);
 // Draw continuous ceiling mass rather than putting two strips on a
 // diagonal facade. Densify only the vault; retain large rock planes.
 const arch=[2.46,2.96,3.29,3.58,3.71,3.77,3.55,3.22,3.37,3.98,4.53,4.82,4.61,4.24,3.86,3.26,2.81];
 const sections=48;
 const slope=(i)=>i===0?arch[1]-arch[0]:i===16?arch[16]-arch[15]:(arch[i+1]-arch[i-1])*.5;
 const profile=Array.from({length:sections+1},(_,j)=>{
  const k=j/3,i=Math.min(15,Math.floor(k)),t=k-i,t2=t*t,t3=t2*t;
  const y=(2*t3-3*t2+1)*arch[i]+(t3-2*t2+t)*slope(i)+(-2*t3+3*t2)*arch[i+1]+(t3-t2)*slope(i+1);
  const x=k-8;
  return [x,y+.052*Math.sin(x*7.2)+.081*Math.sin(x*2.5+.7)];
 });
 const row=(dy,z,noise=1)=>profile.map(([x,y])=>[x,y+dy+noise*(.069*Math.cos(x*5.1+z)+.12*Math.sin(x*1.8+z)),z+noise*(.16*Math.cos(x*1.65)+.08*Math.sin(x*5))]);
 const ledge=row(.21,-1.64),shoulder=row(.50,-1.32);
 const cap=(t,z)=>profile.map(([x,y])=>[x,y+(5.57-y)*t+.055*Math.sin(x*4.4)*Math.sin(t*Math.PI),z+.13*Math.cos(x*1.9+t)]);
 mat(b,'concreteCavernSlate','Cave ceiling overburden','#394652');
 mat(b,'concreteCavernWetSlate','Layered wet cave stone','#4e6371');
 mat(b,'concreteCavernDeepSlate','Cave ceiling recess','#24323f');
 strip(b,[row(-.43,-3.6),row(-.28,-2.93),row(-.16,-2.37)],'concreteCavernDeepSlate');
 strip(b,[row(-.16,-2.37),row(.02,-1.96),ledge],'concreteCavernSlate');
 strip(b,[ledge,shoulder,cap(.61,-1.43)],'concreteCavernWetSlate');
 strip(b,[cap(.61,-1.43),cap(.79,-1.55),cap(1,-1.57)],'concreteCavernSlate');
 strip(b,[profile.map(([x])=>[x,-.14,-4.10]),
   profile.map(([x,y])=>[x,y*.40,-4.00+.37*Math.sin(x*1.08)+.16*Math.sin(x*2.9)]),
   profile.map(([x,y])=>[x,y*.78,-4.22+.19*Math.cos(x*.88)]),
   profile.map(([x,y])=>[x,y+.61,-4.45])],'concreteCavernDeepSlate');
 for(const i of [1,3,4,7,10,11,14,15]){
  const h=.28+((i*7)%11)*.051;
  b.add(iceSpike(.12+(i%4)*.038,h,i),'glassIce',[i-8+.23,arch[i]+.05-h*.5,-1.83],[Math.PI,0,.14*Math.sin(i)]);
 }
 for(const [x,h] of [[-7.25,1.32],[-5.7,.48],[-2.8,.68],[2.18,.48],[3.78,1.28],[6.5,1.74],[7.38,2.52]]){
  block(b,.50,x,.23,-1.69,[1.44,.73,1],'concreteRubble',x);
  for(let j=0;j<3;j++)b.add(iceSpike(h*(.12-j*.024),h*(1-j*.22),x*3+j),'glassIce',[x+j*.27-.21,h*(1-j*.22)*.50+.10,-1.84+j*.075],[0,x,.17*(j-1)]);
 }

}
const intact=[
 [-7.32,.94,3.27,-3.30],[-5.94,1.30,2.54,-4.35],[-4.93,1.12,4.02,-3.21],
 [-3.21,.91,3.37,-4.13],[-1.95,1.01,4.79,-3.12],[-.62,1.27,3.20,-4.34],
 [.68,.78,2.38,-3.60],[1.97,1.52,4.05,-3.04],[3.51,1.16,3.18,-4.10],
 [4.57,.94,4.52,-3.22],[5.90,1.08,3.68,-4.1],[7.03,1.18,2.73,-3.36]
];
const damaged=[
 [-7.22,1.14,2.52,-3.02],[-6.27,.87,3.48,-4.42],[-4.84,1.39,4.28,-3.40],
 [-3.12,.96,2.25,-3.55],[-2.04,.90,3.13,-4.12],[-.58,1.20,1.53,-3.65],
 [1.30,1.15,2.83,-4.33],[2.78,1.48,3.94,-3.22],[3.81,.77,2.41,-4.32],
 [5.09,1.16,3.45,-3.48],[6.35,.81,2.28,-4.45],[7.33,.89,3.08,-3.33]
];
// The top of a damaged building is a section through a structure, not
// another solid cube stacked on it. Keep the surviving side wall and rear
// shell, with floor plates and air visible through the missing façade.
function brokenUpperStories(b,i,x,w,h,z,core,side,wall){
 const dir=i%2===0?1:-1,span=h-core,front=z+side*.5,base=core-.09;
 const f=(u,y,depth)=>[x+dir*w*(u-.5),base+span*y,depth];
 const shape=(profile,rear,frontDepth,m)=>{
  const pts=profile.map(([u,y])=>new T.Vector2(x+dir*w*(u-.5),base+span*y));
  if(dir<0)pts.reverse();
  const g=new T.ExtrudeGeometry(new T.Shape(pts),{depth:frontDepth-rear,bevelEnabled:false});
  g.translate(0,0,rear);
  // Meter-scale relief on both cut elevations and the exposed floor edges.
  const a=g.attributes.position,uv=g.attributes.uv;
  for(let n=0;n<a.count;n++){uv.setXY(n,a.getX(n)*.72,(a.getY(n)+a.getZ(n)*.32)*.72);}
  b.add(g,m);
 };
 const notch=(i%3)*.043;
 shape([[0,0],[1,0],[1,.30],[.87,.38],[.74,.30],[.60,.53],[.47,.51],[.41,.82],[.24,.73],[.13,.93],[0,1]],z-side*.51,z-side*.24,'concreteDistant');
 shape([[0,0],[.39,0],[.32,.29],[.42,.43],[.23,.51],[.31,.65],[.16,.77],[.17,.96],[.06,.89],[0,1]],z-side*.24,front,wall);
 const widths=[.90,.68,.48];
 for(let j=0;j<widths.length;j++){
  const y=.15+j*.27,wide=widths[j]-notch;
  // floor plan outline in the XZ plane, with a snapped irregular lip
  const edge=[[.13,-.9],[wide,-.9],[wide,.03],[wide-.065,.22],[wide-.18,.14],[wide-.28,.37],[.13,.48]];
  const pts=edge.map(([u,d])=>new T.Vector2(x+dir*w*(u-.5),-(z+d*side)));
  if(dir<0)pts.reverse();
  const g=new T.ExtrudeGeometry(new T.Shape(pts),{depth:.052,bevelEnabled:false});
  g.rotateX(-Math.PI/2);g.translate(0,base+span*y,0);
  b.add(g,j===0?'concreteRubble':'concreteExposedFloor');
  const [px,py,pz]=f(wide-.11,y,front-side*.18);
  b.add(new T.BoxGeometry(.026,.15+j*.04,.022),'rust',[px,py+.042,pz],[.2*j,0,dir*(.35+j*.23)]);
 }
 const [cx,cy,cz]=f(.08,.54,front-.01);
 box(b,w*.074,span*.97,.045,cx,cy,cz,'concreteRubble');
}
function towers(b,ruined){
 for(const [i,[x,w,h,z]] of (ruined?damaged:intact).entries()){
  const side=.4+(i%3)*.18, front=z+side/2,wall=i%3===0?'concreteRubble':'concreteDistant';
  const torn=ruined&&[1,2,5,7,9,10].includes(i), tiered=!ruined&&[0,2,4,7,9,10].includes(i);
  const core=h*(torn?[.66,.74,.60][i%3]:tiered?[.74,.80,.68][i%3]:1);
  if(ruined&&!torn&&i!==0&&i!==11){
   const drift=i%2?1:-1, step=.16+.065*(i%4),cut=w*(.20+.045*(i%3));
   box(b,w,core-step,side,x,(core-step)/2-.09,z,wall);
   const frame=w-cut;
   box(b,frame,step,side*.95,x+drift*cut*.5,core-step/2-.09,z,wall);
   box(b,w*.16,.044,side*.92,x-drift*w*.36,core-step-.065,z,'concreteExposedFloor');
  }else box(b,w,core,side,x,core/2-.09,z,wall);
  if(ruined){
   if(torn){
    brokenUpperStories(b,i,x,w,h,z,core,side,wall);
   }else{
    const h2=.16+.10*(i%4),w2=w*(.42+i%3*.12),sign=i%2?1:-1;
    b.add(new T.BoxGeometry(w2,h2,side*.88),wall,[x+sign*(w-w2)*.46,h-.09+h2*.43,z],[0,0,sign*.17]);
   }
  }else{
   if(tiered){
    const tw=w*(.56+.10*(i%3)), th=h-core, tx=x+(i%2?1:-1)*(w-tw)*.18;
    box(b,w+.075,.065,side+.06,x,core-.082,z,'steel');
    box(b,tw,th,side*.75,tx,(core+h)/2-.09,z,wall);
    box(b,tw+.05,.068,side*.80,tx,h-.063,z,'steel');
    for(let j=0;j<2;j++)box(b,.042,th*.83,.021,tx+(j?1:-1)*tw*.26,(core+h)/2-.09,z+side*.38,'glassNight');
   }else{
    box(b,w+.06,.075,side+.07,x,h-.06,z,'steel');
    for(const d of [-1,1])box(b,.043,.11,side,x+d*w*.46,h-.019,z,'concreteRubble');
   }
   if(i===2||i===4||i===9){box(b,w*.38,.21,side*.46,x+.04,h+.052,z,'concreteDistant');
    box(b,.028,.43+(i%2)*.18,.027,x+.13,h+.336,z,'steel');}
   if(i===5)box(b,.60,.23,.27,x,h+.061,z,'steel');
  }
  // Façades have structural returns, deeper floor bands, partial spandrels,
  // and broken column stubs. Each building has its own damage pattern.
  const residential=i%4===1||i%4===3;
  const columns=residential?(w>.98?3:2):(w>.98?4:3), floors=Math.max(0,Math.floor((core-.25)/.48));
  const sideRail=ruined?'concreteRubble':'steel';
  for(const sideSign of [-1,1]){
   const height=ruined?core*(sideSign===1?.58+.09*(i%4):.77+.055*(i%3)):core-.16;
   box(b,w*.055,height,.05,x+sideSign*w*.455,height/2-.06,front+.022,sideRail);
  }
  for(let floor=1;floor<floors;floor++){
   if(ruined&&(floor+i)%4===0)continue;
   const span=ruined?w*(.56+.11*((floor+i)%4)):w*.96;
   box(b,span,.039,.055,x+(ruined?Math.sin(floor+i)*w*.095:0),floor*.48-.03,front+.026,sideRail);
  }
  for(let r=0;r<floors;r++)for(let c=0;c<columns;c++){
   if(ruined&&((r*5+i*7+c)%9<3||i===2&&c===columns-1&&r>2))continue;
   const m=ruined?'dark':(i*3+r*7+c)%4?'glassNight':'steel';
   const cx=x+w*((c+.5)/columns-.5),cy=.24+r*.48,ww=w*(residential?.16:.143);
   box(b,ww,residential?.20:.29,.016,cx,cy,front+.009,m);
   if(!ruined&&residential&&(r+i)%2===0){box(b,ww*1.45,.048,.108,cx,cy-.15,front+.051,'concreteRubble');box(b,ww*1.35,.055,.013,cx,cy-.103,front+.102,'steel');}
   if((i+r+c)%3===0){
    box(b,ww+.02,.024,.035,cx,cy-.104,front+.028,sideRail);
    if(!ruined)box(b,.018,.17,.022,cx,cy,front+.023,sideRail);
   }
   if(ruined&&(i*3+r+c)%11===0){
    b.add(new T.BoxGeometry(ww*.98,.030,.045),'rust',[cx,cy,front+.036],[0,0,.31*((i+c)%3-1)]);
   }
  }
 }
}
// Human-scale remnants in the midground, where the building silhouettes
// would otherwise meet the walkway as a continuous blank wall.
function ruinedStreetFront(b){
 const z=-2.78;
 mat(b,'concreteCityBrick','Soot-stained storefront masonry','#735b4e');
 mat(b,'paintCityCanopy','Faded transit canopy','#52676a',.25,.74);
 // Keep the entrance recessed between real jambs. No new scenery placement
 // or collision: the sidewalk and canopy live entirely behind the lane.
 box(b,2.48,.12,.65,-.61,-.043,z,'concreteRubble');
 box(b,2.24,.68,.12,-.61,.33,z-.23,'dark');
 box(b,.43,.70,.28,-1.55,.33,z-.11,'concreteCityBrick');
 box(b,.19,.69,.29,-.54,.34,z-.10,'concreteCityBrick');
 box(b,.27,.67,.29,.42,.32,z-.10,'concreteCityBrick');
 box(b,2.12,.13,.31,-.61,.73,z-.10,'concreteCityBrick');
 box(b,.71,.43,.026,-1.04,.38,z-.105,'glassNight');
 box(b,.024,.45,.027,-1.07,.38,z-.082,'steel');
 box(b,.76,.045,.21,-1.04,.15,z-.036,'concreteExposedFloor');
 // Two remaining shutter sections, one hanging out of square.
 for(let i=0;i<5;i++)box(b,.65,.023,.018,-.09,.43+i*.043,z-.055,'steel');
 b.add(new T.BoxGeometry(.41,.068,.025),'rust',[-.10,.38,z-.036],[0,0,-.26]);
 // The damaged awning breaks before the door; exposed struts carry it.
 b.add(new T.BoxGeometry(1.12,.071,.42),'paintCityCanopy',[-1.06,.72,z+.12],[-.21,0,.055]);
 b.add(new T.BoxGeometry(.54,.066,.38),'rust',[-.25,.67,z+.13],[-.24,0,-.24]);
 for(const x of [-1.48,-.68])b.add(new T.BoxGeometry(.03,.31,.032),'rust',[x,.56,z+.13],[.62,0,0]);
 // A scraped utility cabinet and knocked-down railing on the far side.
 box(b,.28,.39,.20,1.25,.21,z+.14,'steel');
 box(b,.21,.045,.022,1.25,.33,z+.25,'paintCityCanopy');
 box(b,.035,.41,.031,1.61,.19,z+.32,'steel');
 b.add(new T.BoxGeometry(.62,.044,.035),'rust',[1.88,.21,z+.32],[0,0,-.48]);
}
function city(b){
 terrain(b);mat(b,'concreteExposedFloor','Exposed unpainted concrete','#697078');shelf(b);towers(b,true);ruinedStreetFront(b);
 // Burnt-out overpass terminates at the bombed gap, without continuing behind
 // the central break. Asymmetric snow piles and foundations hide repetitions.
 for(const [x,w,a] of [[-5.5,3.1,.11],[-3.8,1.0,-.66],[5.7,1.9,-.20]]){
  b.add(new T.BoxGeometry(w,.15,.44),'rust',[x,.48,-1.66],[0,.04,a]);
  box(b,.14,.55,.32,x-.41,.20,-1.66,'concreteRubble');
 }
 for(let i=0;i<27;i++){
  const x=-7.69+i*.563;
  block(b,.12+i%5*.035,x,.02+.10*Math.max(0,Math.sin(i*1.8)),-1.58-i%3*.42,[1.6,.56,.92],i%4?'concreteRubble':'linenSnow',i*.72);
 }
}
function ridge(b,levels,z,m){
 const steps=3,upper=[];
 for(let i=0;i<levels.length-1;i++)for(let k=0;k<steps;k++){
  const t=k/steps,f=i+t,x=-8+16*f/(levels.length-1),base=levels[i]*(1-t)+levels[i+1]*t;
  upper.push([x,base+.085*Math.sin(Math.PI*t)*Math.sin(f*7.3+z),z+.22*Math.sin(f*1.54)+.07*Math.sin(f*5.3)]);
 }
 upper.push([8,levels.at(-1),z+.22*Math.sin((levels.length-1)*1.54)]);
 const rows=[0,.27,.52,.76,1].map((t,r)=>upper.map(([x,y,d],i)=>{
  const interior=Math.sin(Math.PI*t);
  return [x,-.24+(y+.24)*t+.105*interior*Math.sin(i*1.62+r*2.3+z),d+.32*(1-t)+.16*interior*Math.cos(i*.91+r*2.5)];
 }));
 const start=b.model.vertices.length;strip(b,rows,m);
 // Height and exposure gently tint strata; never a high-contrast painted stripe.
 for(const v of b.model.vertices.slice(start)){
  const [x,y,d]=v.position,light=.80+.12*Math.min(1,Math.max(0,y)/3)+.04*Math.sin(x*1.3+d*3);
  v.color=[light,light,Math.min(1,light+.025)];
 }
}
function road(b){
 terrain(b);mat(b,'concreteAsphalt','Salt-worn asphalt','#293139');
 ridge(b,[.94,1.12,1.39,1.63,1.48,.87,.79,.86,1.31,1.62,1.96,1.82,1.64,1.15,.96],-4.4,'concreteDistant');
 ridge(b,[.37,.42,.56,.61,.37,.24,.52,.64,.50,.48,.21,.54,.46,.38,.33],-2.82,'linenSnow');
 box(b,WIDTH,.23,2.25,0,-.13,-1.62,'concreteAsphalt');
 box(b,WIDTH,.012,.033,0,-.006,-2.15,'linenSnow');
 for(let i=0;i<14;i++){
  const x=-7.35+i*1.12;
  box(b,.48,.015,.052,x,-.006,-1.55,'warning');
  if(i!==3&&i!==4){box(b,1.03,.14,.083,x,.18,-2.57,'steel');box(b,.043,.29,.079,x,.071,-2.58,'rust');}
  if(i%3!==0)block(b,.17+(i%4)*.035,x-.12,-.025,-.62+(i%3)*.055,[2.1,.34,.69],'linenSnow',i*.7);
 }
 for(const x of [-4.05,.24,5.88]){
  box(b,.061,2.02,.068,x,.98,-2.51,'steel');
  box(b,.39,.064,.091,x+.12,1.94,-2.51,'steel');
  box(b,.18,.056,.15,x+.32,1.90,-2.51,'warning');
 }
 box(b,2.1,.53,.084,-2.06,1.82,-2.44,'paint');
 box(b,1.90,.025,.013,-2.06,1.98,-2.388,'linen');
 for(let i=0;i<9;i++)box(b,.071,.064,.012,-2.83+i*.183,1.82,-2.382,'linen');
 box(b,.92,.37,.077,5.38,1.75,-2.43,'warning');
 box(b,.58,.061,.02,5.38,1.76,-2.383,'dark');
}
function roof(b){
 terrain(b);towers(b,false);
 box(b,WIDTH,.18,2.18,0,-.105,-1.65,'concreteRubble');
 box(b,WIDTH,.50,.23,0,.15,-2.36,'concreteDistant');
 box(b,WIDTH,.074,.28,0,.43,-2.36,'linenSnow');
 mat(b,'steelRooftopDuct','Weathered galvanized air duct','#5e6a74',.32,.63);
 mat(b,'steelRooftopEdge','Raised duct seams and braces','#879199',.25,.68);
 mat(b,'concreteRooftopHood','Oxidized rooftop fan casing','#4a555e',.14,.84);
 // The machinery belongs to the roof itself, not the playable lane.
 for(const [i,[x,w,h]] of [[-6.13,.93,.59],[-3.40,1.41,.49],[2.43,.78,.90],[6.20,1.33,.46]].entries()){
  const z=-1.61;
  box(b,w*.84,.115,.63,x,.044,z,'concreteRubble');
  box(b,w,h*.79,.61,x,.105+h*.395,z,'concreteRooftopHood');
  const forward=z+.312,cy=.105+h*.41;
  box(b,w*.72,h*.52,.017,x,cy,forward,'dark');
  // Angled slats cast a repeating lip rather than five painted black bars.
  for(let j=0;j<5;j++)b.add(new T.BoxGeometry(w*.67,h*.06,.071),'steelRooftopDuct',
   [x,cy+(j-2)*h*.10,forward+.019],[.42,0,0]);
  for(const d of [-1,1])box(b,w*.06,h*.60,.047,x+d*w*.372,cy,forward+.009,'steelRooftopEdge');
  const y=.11+h*.79;
  box(b,w*1.05,.067,.653,x,y,z,'steelRooftopDuct');
  const snow=[[x-w*.52,y+.037,z-.29],[x-w*.25,y+.086,z-.32],[x+w*.11,y+.071,z-.286],[x+w*.48,y+.040,z-.31]];
  const toe=snow.map(([a,c,d],j)=>[a,c-.018,d+.20+.09*Math.sin((i+1)*(j+1))]);
  strip(b,[toe,snow],'linenSnow');
 }
 // A broad extraction elbow and stack interrupt the row of rectangular units.
 const bend=new T.CatmullRomCurve3([[2.64,.49,-1.68],[3.20,.49,-1.68],[3.52,.58,-1.68],[3.64,.88,-1.68],[3.64,1.16,-1.68]].map(p=>new T.Vector3(...p)));
 b.add(new T.TubeGeometry(bend,12,.139,10,false),'steelRooftopDuct');
 const collar=(t)=>{
  const p=bend.getPointAt(t),axis=bend.getTangentAt(t);
  const g=new T.CylinderGeometry(.154,.154,.05,12).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis));
  b.add(g,'steelRooftopEdge',p.toArray());
 };
 for(const t of [.08,.36,.69,.91])collar(t);
 b.add(new T.CylinderGeometry(.215,.17,.083,12),'concreteRooftopHood',[3.64,1.20,-1.68]);
 b.add(new T.CylinderGeometry(.217,.205,.044,12),'linenSnow',[3.64,1.255,-1.68]);
 for(const [x,h] of [[-4.92,.74],[5.1,.48]]){
  box(b,.33,.10,.34,x,.049,-1.9,'concreteRubble');
  b.add(new T.CylinderGeometry(.094,.112,h,10),'steelRooftopDuct',[x,h/2+.08,-1.90]);
  b.add(new T.CylinderGeometry(.173,.133,.064,12),'steelRooftopEdge',[x,h+.101,-1.90]);
 }
}
// Branching silhouette: quiet clustered rows, not evenly spaced triangular cones.
function spruce(b,x,scale,z,seed){
 const stem=0.036*scale, lean=scale*.09*Math.sin(seed*3.6), h=1.15*scale;
 b.add(new T.BoxGeometry(stem,h*.91,stem),'wood',[x+lean*.45,h*.45,z],[0,0,-lean/h]);
 for(const [i,height,length,bend] of [[0,.26,.31,.09],[1,.45,.27,.11],[2,.64,.23,.064],[3,.80,.16,.052],[4,.94,.09,.036]]){
  for(const dir of [-1,1]){
   const f=1+.14*Math.sin(seed*4.7+i*2.3+dir), w=scale*length*f;
   const y=(height+.032*Math.cos(seed+i*.86+dir))*scale, sx=x+lean*height;
   const tipY=y-bend*scale,z0=z+dir*.025+i*.006;
   let points=[[sx-dir*.029*scale,y,z0],[sx+dir*w*.47,y-.02*scale,z0+.05],[sx+dir*w,tipY,z0-.034]];
   let base=points.map(([a,yy,d],j)=>[a,yy-scale*[.088,.083,.006][j],d-.043]);
   if(dir<0){points=points.reverse();base=base.reverse();}
   strip(b,[base,points], 'evergreen');
   if((i+dir+(seed<0?1:0)+8)%3!==0){
    const snow=points.map(([a,yy,d],j)=>[a,yy+.021*scale,d+.014+(j%2)*.032]);
    strip(b,[points,snow], 'linenSnow');
   }
  }
 }
 const tip=[[x+lean-.055*scale,h*.83,z],[x+lean,h,z+.023],[x+lean+.041*scale,h*.83,z]];
 strip(b,[tip.map(([a,y,d])=>[a,y-.046*scale,d+.014]),tip],'evergreen');
}
function tundra(b){
 terrain(b);mat(b,'evergreen','Cold evergreen foliage','#334b43',0,.97);shelf(b);
 // Long overlapping ranges, a central saddle, and drifting tongues instead of
 // an evenly spaced string of identical boulders.
 ridge(b,[1.38,1.9,2.78,3.55,2.94,2.25,1.68,1.28,1.38,1.54,2.14,2.91,3.42,3.08,2.32,1.63,1.48],-4.12,'concreteDistant');
 ridge(b,[.73,1.22,1.96,2.42,1.84,1.50,1.12,.77,.48,.87,1.41,1.75,2.18,2.01,1.53,1.1,.76],-3.47,'linenSnow');
 ridge(b,[.21,.41,.49,.62,.82,.65,.51,.40,.23,.18,.41,.70,.85,.59,.52,.41,.26],-2.63,'linenIceCap');
 // Rolling wind slab replaces the seven discrete faceted chunks. Its
 // toe meets the existing shelf, and frost texture stays at world scale.
 mat(b,'linenSnowWindApron','Wind-packed foreground snow','#a3b8ca',.03,.91);
 const mounds=[[-7,.38,.93],[-4.9,.42,1.31],[-2.3,.29,1.05],[-.28,.33,.84],[1.58,.42,1.25],[4.55,.40,1.13],[7.03,.31,.94]];
 const rise=(x)=>.08+mounds.reduce((h,[m,a,w])=>h+a*Math.exp(-(((x-m)/w)**2)),0);
 const rows=Array.from({length:6},()=>[]);
 for(let i=0;i<=64;i++){
  const x=-8+i*.25, wave=Math.sin(x*.96)+.29*Math.sin(x*2.31+.3),crest=rise(x);
  const sections=[[-.12,-.72],[-.013,-.93], [crest*.38,-1.13],[crest*.83,-1.43],[crest,-1.77],[crest*.77,-2.14]];
  sections.forEach(([y,z],j)=>rows[j].push([x,y,z+.07*wave*Math.sin(j*Math.PI/6)]));
 }
 strip(b,rows,'linenSnowWindApron');
 // Sparse low stones sink below the lip instead of sitting on top.
 for(const [x,r,z] of [[-6.03,.12,-1.06],[-3.66,.15,-1.10],[.84,.11,-1.07],[2.64,.16,-1.11],[6.12,.13,-1.09]]){
  block(b,r,x,-.006,z,[1.18,.80,.84],'concreteRubble',x*.55);
 }
 for(const [x,s] of [[-6.31,1],[-5.84,.65],[-4.8,.82],[-4.48,.58],[3.98,.64],[5.71,1.10],[6.30,.77],[7.05,.69]]){
  spruce(b,x,s,-1.78-.079*Math.sin(x*5),x);
 }
}
// Wide models are scaled up to fill a 64-tile chamber. Limit their z depth so
// far layers do not project across a neighboring door and near props never
// enter the player's plane. Correct normals for the nonuniform scale.
function shallowVista(recipe){
 return b=>{
  recipe(b);
  const zScale=.14;
  for(const v of b.model.vertices)v.position[2]*=zScale;
  for(const f of b.model.faces)for(const n of f.cornerNormals||[]){
   n[2]/=zScale;
   const length=Math.hypot(...n)||1;
   n[0]/=length;n[1]/=length;n[2]/=length;
  }
 };
}
// Flat fracture ribbons carry material seams along irregular source geometry.
function fracture(b,pts,width,m){
 const back=pts.map(([x,y,z])=>[x,y-width,z-.007]);
 strip(b,[back,pts],m);
}
function polishCave(b){
 mat(b,'glassIceEdge','Fresh fractured ice edge','#9cd6df',.16,.28);
 // Uneven grounded cave pillars and ledges, with a hollow between them.
 for(const [x,z,levels] of [[-6.9,-1.22,[[-.66,.04,.92],[-.51,.47,.72],[-.37,.94,.52],[-.48,1.54,.4],[-.31,2.11,.31]]],[6.85,-1.32,[[.34,.02,.92],[.45,.51,.82],[.16,.93,.55],[.39,1.57,.48],[.45,2.37,.23]]]]){
  const rows=levels.map(([dx,y,w])=>[[x+dx-w*.43,y,z-.23],[x+dx-w*.11,y+.085,z+.14],[x+dx+w*.19,y-.03,z+.23],[x+dx+w*.55,y,z-.14]]);
  strip(b,rows,'concreteRubble');
 }
 ridge(b,[.93,.76,.43,.37,.16,.17,.24,.11,.08,.08,.11,.13,.28,.41,.53,.64,.94],-2.51,'concreteRubble');
 fracture(b,[[3.4,.24,-1.16],[3.72,.28,-1.15],[4.35,.19,-1.12],[4.87,.21,-1.10],[5.86,.13,-1.11],[6.37,.31,-1.14],[7.08,.37,-1.13]],.042,'glassIceEdge');
}
function oldWindowBand(b,x,y,w,z,id,breakAt){
 const a=x-w*.5,c=x+w*.5,cut=a+w*breakAt;
 fracture(b,[[a,y,z],[cut,y-.022,z],[c,y+.030,z]],.032,id);
}
function polishCity(b){
 mat(b,'concreteHaze','Ash-hazed distant masonry','#868083');
 mat(b,'concreteScorch','Burnt façade','#322d30');
 mat(b,'rustBridge','Oxidized bridge frame','#67423b',.25,.8);
 for(const [i,[x,w,h]] of [[-6.88,1.08,3.21],[-5.14,.71,4.49],[-3.32,.91,3.80],[-1.22,1.46,3.90],[.56,.64,3.19],[2.04,1.25,4.6],[5.24,.98,4.01],[6.86,.83,3.71]].entries()){
  const left=x-w*.5,right=x+w*.5,d=h*.08+(i%3)*.045;
  const crown=i%2===0?[[right,h-.14],[x+w*.26,h-.10],[x+w*.15,h+.02],[x-w*.04,h+.04],[x-w*.25,h-d],[left,h-d]]:
   [[right,h-d],[x+w*.21,h-d],[x+w*.08,h-.13],[x-w*.19,h-.11],[x-w*.28,h-.04],[left,h-.20]];
  const points=[[left,-.17],[right,-.17],...crown].map(([u,v])=>new T.Vector2(u,v));
  const g=new T.ShapeGeometry(new T.Shape(points));g.translate(0,0,-4.97);
  const pos=g.attributes.position,uv=g.attributes.uv;
  for(let n=0;n<pos.count;n++)uv.setXY(n,pos.getX(n)*.68,pos.getY(n)*.61);
  b.add(g,'concreteHaze');
 }

 for(const [i,[x,w,h,z]] of damaged.entries()){
  const front=z+(.4+(i%3)*.18)/2+.023;
  if(i!==1&&i!==8)for(const y of [h*.29,h*.53])oldWindowBand(b,x,y,w*.84,front,'concreteScorch',i%2?.68:.27);
  if(i===2||i===4||i===7||i===9){const a=x-w*.31;fracture(b,[[a,h*.14,front],[a+w*.07,h*.37,front],[a-w*.10,h*.51,front],[a+w*.21,h*.53,front],[a+w*.13,h*.57,front]],.067,'concreteScorch');}
 }
 for(const [x,h,w,rot] of [[-6.7,.79,.85,-.21],[-5.34,.60,1.65,.07],[-4.3,.52,1.2,-.47],[5.07,.47,1.72,.16]]){
  b.add(new T.BoxGeometry(w,.082,.32),'rustBridge',[x,h,-1.61],[0,0,rot]);
  b.add(new T.BoxGeometry(.080,h,.095),'rustBridge',[x-w*.17,h*.48,-1.53],[0,0,rot+.45]);
 }
}
function polishInterstate(b){
 mat(b,'concreteRoadTar','Dark asphalt fracture repair','#171f27');
 mat(b,'linenSalt','Grayed road salt','#859296');
 mat(b,'concretePier','Overpass shadowed concrete','#414851');
 mat(b,'steelOverpass','Dark painted overpass girders','#495766',.16,.78);
 // Use a common deck datum so pitched spans keep their girders and frost attached.
 for(const [x,y,w,tilt,fractured] of [[-5.38,2.63,4.48,.014,false],[-1.71,2.52,1.51,-.12,true],[5.91,2.57,3.8,-.044,true]]){
  const c=Math.cos(tilt),sn=Math.sin(tilt);
  const point=(u,v,z)=>[x+u*c-v*sn,y+u*sn+v*c,-4.10+z];
  const piece=(l,h,d,u,v,z,m)=>b.add(new T.BoxGeometry(l,h,d),m,point(u,v,z),[0,0,tilt]);
  const end=x<0?1:-1;
  if(fractured){
   // Closed deck thickness at the fracture, leaving open space beneath the lip.
   const a=-end*w*.5,bx=end*w*.5,back=-.41,front=.41;
   const edge=[[bx-end*.10,back],[bx+end*.038,-.18],[bx-end*.105,.06],[bx+end*.012,.26],[bx-end*.065,front]];
   // Orient each skin outwards before converting to world coordinates.
   const skin=(rows,axis,dir)=>{
    const [origin,diagonal,next]=[rows[0][0],rows[1][1],rows[1][0]];
    const u=new T.Vector3(...diagonal).sub(new T.Vector3(...origin));
    const v=new T.Vector3(...next).sub(new T.Vector3(...origin));
    if(u.cross(v).getComponent(axis)*dir<0)rows.reverse();
    strip(b,rows.map(row=>row.map(p=>point(...p))),'concretePier');
   };
   const row=(u,y)=>edge.map(([,z])=>[u,y,z]);
   const sample=y=>edge.map(([u,z])=>[u,y,z]);
   skin([sample(.015),sample(.135)],0,end);
   skin([row(a,.135),sample(.135)],1,1);
   skin([row(a,.015),sample(.015)],1,-1);
   for(const [i,z] of [back,front].entries()){
    const [u]=edge[i===0?0:edge.length-1];
    skin([[[a,.015,z],[u,.015,z]],[[a,.135,z],[u,.135,z]]],2,i===0?-1:1);
   }
   skin([[[a,.015,back],[a,.015,front]],[[a,.135,back],[a,.135,front]]],0,-end);
  }else piece(w,.12,.82,0,.075,0,'concretePier');
  for(const [i,z] of [-.31,-.025,.265].entries()){
   const loss=fractured?[.36,.22,.48][i]:.06;
   piece(w-loss,.185,.043,-end*loss*.46,-.077,z,'steelOverpass');
   piece(w-loss,.035,.111,-end*loss*.46,-.179,z,'steelOverpass');
  }
  const spanLoss=fractured?.40:.03;
  piece(w-spanLoss,.078,.067,-end*spanLoss*.46,.172,.334,'concretePier');
  piece(w-spanLoss,.025,.056,-end*spanLoss*.46,.218,.334,'linenSalt');
  for(const u of [-.33*w,.1*w])piece(.052,.086,.64,u,-.113,-.025,'steelOverpass');
  const [pierX,top]=point(-w*.22,-.186,0);
  const stem=.095+(x>0?.055:0);
  box(b,.59,.13,.51,pierX,.04,-4.08,'concretePier');
  box(b,.57,.155,.79,pierX,top-.065,-4.10,'concretePier');
  const pierRows=[[.255,.08],[.209,.36],[.165,top*.56],[stem,top*.81],[.19,top-.048]].map(([half,yy],i)=>{
   const n=i%3===1?.036:0;return [[pierX-half,yy,-4.06],[pierX+n,yy,-3.846],[pierX+half,yy,-4.06]];
  });
  strip(b,pierRows,'concretePier');
  if(x<0)fracture(b,[[pierX-.13,.20,-3.84],[pierX-.043,.47,-3.84],[pierX-.02,.82,-3.84],[pierX+.10,1.23,-3.84]],.038,'concreteRoadTar');
 }
 for(const [x,z,p] of [[-6.32,-1.44,.69],[-3.60,-1.26,1.08],[-.20,-1.31,.82],[2.78,-1.28,.84],[6.59,-1.40,.54]]){
  const pts=[[x-p,.0,z],[x-p*.25,.003,z+.14],[x,.001,z-.05],[x+p*.36,.003,z+.18],[x+p,.001,z+.05]];
  strip(b,[pts.map(([a,y,d])=>[a,y+.001,d+.055]),pts],'concreteRoadTar');
 }
 for(const [x,w] of [[-6.0,.73],[-3.14,.38],[1.1,1.54],[3.64,.58],[6.15,.81]])box(b,w,.012,.17,x,-.005,-.91,'linenSalt');
}
function polishRooftop(b){
 mat(b,'concreteFacadeHaze','Distant cold skyline','#404f61');
 mat(b,'glassOfficeWarm','Emergency penthouse window','#756854',.19,.47);
 mat(b,'steelDuctBright','Galvanized duct and cable trays','#69747b',.55,.61);
 for(const [x,w,h] of [[-6.78,.95,3.86],[-4.32,.68,4.56],[-2.8,1.43,4.21],[-.92,.73,4.04],[.88,1.03,3.55],[3.4,.89,4.33],[6.69,1.16,4.49]]){
  box(b,w,h,.14,x,h/2-.07,-4.94,'concreteFacadeHaze');
  box(b,w*.70,.11,.12,x+w*.06,h+.01,-4.95,'concreteFacadeHaze');
 }
 for(const [i,[x,w,h,z]] of intact.entries())if(i%3!==1){
  const front=z+(.4+(i%3)*.18)/2+.022;
  oldWindowBand(b,x,h*.57,w*.94,front,'steelDuctBright',.62);
  box(b,w*.13,.18,.015,x+w*.25,h*.54,front,'glassOfficeWarm');
 }
 box(b,2.57,.115,.24,-.21,.19,-1.55,'steelDuctBright');
 box(b,.25,.47,.25,1.03,.33,-1.55,'steelDuctBright');
 box(b,.275,.075,.28,1.03,.58,-1.55,'linenSnow');
 fracture(b,[[-6.79,.43,-1.77],[-5.6,.43,-1.77],[-5.33,.26,-1.76],[-4.4,.26,-1.71],[-4.16,.52,-1.71]],.064,'steelDuctBright');
}
function polishTundra(b){
 mat(b,'concreteGlacialHaze','Far cool glacial ridge','#697d93');
 mat(b,'linenWindCrust','Sunlit wind-formed snow crust','#c3d6e5');
 ridge(b,[1.87,2.61,3.75,3.47,2.98,2.92,3.10,3.67,4.29,4.02,3.44,3.10,2.80,3.41,3.63,2.81,2.16],-5.10,'concreteGlacialHaze');
 // Erased wind terraces expose little ledges of dark stone beneath snow.
 for(const [z,pts] of [[-2.41,[[-7.9,.31],[-7.41,.39],[-6.73,.51],[-6.58,.73],[-5.91,.74],[-5.40,.53],[-4.88,.39],[-3.75,.29],[-3.11,.27]]],[-2.58,[[.90,.21],[1.58,.36],[2.12,.31],[2.79,.57],[3.34,.60],[3.55,.77],[4.41,.75],[4.67,.52],[5.67,.35],[6.95,.36],[7.81,.30]]]]){
  const cap=pts.map(([a,y],i)=>[a,y,z+.062*Math.sin(i*.97)]);
  strip(b,[cap.map(([a,y,d],i)=>[a,y-.11-.035*(i%3),d+.073]),cap],'concreteRubble');
  strip(b,[cap,cap.map(([a,y,d],i)=>[a,y+.035+.025*Math.cos(i),d-.069])],'linenWindCrust');
 }
 // Exposed mountain bands are rendered via layered relief and mineral textures instead of floating dark graphic strokes.
 for(const [x,w,z] of [[-6.2,1.3,-.98],[-3.6,.91,-.83],[-.31,2.16,-.99],[3.28,1.42,-1.02],[6.45,.81,-.97]]){
  const edge=[[x-w*.5,.016,z],[x-w*.12,.092,z-.125],[x+w*.21,.095,z-.16],[x+w*.5,.029,z]];
  strip(b,[edge.map(([a,y,d])=>[a,y-.024,d+.19]),edge],'linenWindCrust');
 }
}

// Frozen desert: wind-shaped solid ice, with no rock, sand or vegetation.
// Use indexed grids so normal continuity is maintained at every shared edge.
// Each receding ice layer is a distinct volume, not a striped flat facade.
function polarSurface(b,n,m,position,material,tint,flip=false,wrap=false){
 const vertices=[],uv=[],index=[];
 const columns=wrap?m:m+1;
 for(let i=0;i<=n;i++)for(let j=0;j<columns;j++){
  const u=i/n,v=j/m,p=position(u,v);
  vertices.push(...p);uv.push(p[0]/2.5,(p[1]+p[2]*.45)/2.5);
 }
 const stride=columns;
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  const k=(j+1)%stride,a=i*stride+j,c=i*stride+k,d=(i+1)*stride+j,e=(i+1)*stride+k;
  index.push(...(flip?[a,c,d,c,e,d]:[a,d,c,c,d,e]));
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();
 const start=b.model.vertices.length;b.add(g,material);
 // Vertex tint is subtle and continuous, independent of tessellation/material.
 for(let i=start;i<b.model.vertices.length;i++){
  const p=b.model.vertices[i].position,shade=tint(p);
  b.model.vertices[i].color=[shade,Math.min(1,shade+.025),Math.min(1,shade+.05),1];
 }
}
function polarMaterials(b){
 mat(b,'glassIceHaze','Distant glacial ice','#7699b1',.03,.77);
 mat(b,'glassIceDune','Wind-polished glacier','#a5d3e2',.07,.52);
 mat(b,'glassIceRidge','Pale wind-scoured ice','#c1e0e7',.05,.56);
 mat(b,'glassIceTrough','Refrozen blue ice','#456f8e',.09,.55);
 mat(b,'glassIceArch','Layered blue glacial ice','#91c8de',.10,.46);
 mat(b,'glassIceOlder','Shadowed refrozen ice','#5a91b3',.07,.60);
}
function polarDune(b,{z,amp,period,phase,wide,material,resolution=[48,16]}){
 polarSurface(b,resolution[0],resolution[1],(u,v)=>{
  const x=16*u-8,along=x/period+phase,wind=v-.37-.10*Math.sin(along*1.7);
  // Short windward face, longer leeward shoulder; separate crest waves
  // avoid repeating identical hills or interpreting the desert as snow.
  const asym=wind<0?Math.exp(-Math.pow(wind/.16,2)):Math.exp(-Math.pow(wind/.43,2));
  const envelope=.35+.65*Math.pow(.5+.5*Math.cos(along),1.5);
  const edge=Math.min(1,Math.max(0,v*9),Math.max(0,(1-v)*9));
  const taper=Math.pow(Math.max(0,Math.sin(Math.PI*u)),.38);
  const h=-.31+edge*(.31+amp*envelope*asym*(.82+.18*Math.sin(x*.55+phase))*taper);
  return [x,h,z+wide*(v-.5)+.18*Math.sin(x*.55+phase)];
 },material,([x,y,z])=>.83+.14*Math.max(0,Math.min(1,y/amp)),true);
}
function glacialDunes(b){
 polarMaterials(b);
 for(const layer of [
  {z:-7.3,amp:6.2,period:4.8,phase:-.9,wide:2.8,material:'glassIceHaze',resolution:[48,8]},
  {z:-6.0,amp:4.6,period:2.8,phase:.25,wide:2.4,material:'glassIceOlder',resolution:[48,8]},
  {z:-4.8,amp:3.4,period:3.3,phase:1.4,wide:2.7,material:'glassIceHaze'},
  {z:-3.4,amp:2.15,period:2.1,phase:.5,wide:2.15,material:'glassIceDune'},
  {z:-1.85,amp:1.05,period:1.5,phase:-.4,wide:1.7,material:'glassIceRidge'}
 ])polarDune(b,layer);
 polarSurface(b,64,8,(u,v)=>{const x=16*u-8;return [x,-.31+.045*Math.sin(x*.83+v)*Math.sin(Math.PI*v),-1.16+v*.9+.08*Math.sin(x*.8)];},'glassIceTrough',([x,y,z])=>.84+.08*Math.sin(x*.53+z),true);
}
function glacialArch(b){
 polarMaterials(b);
 polarDune(b,{z:-6.1,amp:3.4,period:3.1,phase:-1.1,wide:2.4,material:'glassIceHaze',resolution:[48,8]});
 // Two independently grounded irregular ribs. Their openings deliberately
 // differ in width, center and shoulder height; dark interior reads as ice.
 for(const [center,radius,height,z,thick,phase,material] of [
  [.9,5.85,5.0,-4.0,.83,2.2,'glassIceOlder'],
  [-.8,5.15,5.3,-2.15,.96,.5,'glassIceArch']
 ]){
  polarSurface(b,64,24,(u,v)=>{
   const a=Math.PI*u,t=2*Math.PI*v;
   const rx=radius*(1+.048*Math.sin(4*a+phase));
   const cy=height*Math.pow(Math.max(0,Math.sin(a)),.91)-.31+.21*Math.sin(3*a+phase)*Math.sin(a)+.09*Math.cos(9*a+phase)*Math.sin(a);
   const cx=center+rx*Math.cos(a);
   const w=thick*(1+.22*Math.sin(3*a+phase)+.12*Math.cos(7*a-phase)+.035*Math.sin(13*a+t*3));
   const dx=Math.cos(a)*Math.cos(t)*w,dy=Math.sin(a)*Math.cos(t)*w;
   return [cx+dx,cy+dy,z+Math.sin(t)*w*.85+.18*Math.sin(a*3+phase)];
  },material,([x,y,z])=>.84+.10*Math.sin(.7*y+.25*x+.6*z)*Math.sin(.7*y+.25*x+.6*z)+.03*Math.min(1,Math.max(0,y/5)),false,true);
 }
 polarDune(b,{z:-1.30,amp:.52,period:2.0,phase:.7,wide:1.0,material:'glassIceRidge'});
}


function iceFissure(b){
 terrain(b);polarMaterials(b);
 // A tall, jagged, smoothly striated glacial wall: different widths at
 // each height and a shaded trough instead of repeating concrete panels.
 mat(b,'concreteIceDeep','Deep glacial slate','#334d60',.02,.85);
 polarSurface(b,24,36,(u,v)=>{
  const y=12*v,x=6*(u-.5);
  const relief=.40*Math.sin(4.5*x+.28*y)+.23*Math.sin(8.2*x-.39*y);
  return [x+.18*Math.sin(y*.55+u*8),y,-2.75+relief+.17*Math.cos(y*1.1+x)];
 },'concreteIceDeep',([x,y,z])=>.78+.15*Math.sin(x*2+y*.3)**2,true);
 for(const [x,w,h,phase] of [[-2.45,.48,12,.1],[-1.05,.66,11,.8],[1.46,.57,12,1.3],[2.6,.41,10,-.7]]){
  polarSurface(b,32,16,(u,v)=>{
   const y=h*u,t=v*2*Math.PI,r=w*(.77+.24*Math.sin(u*8+phase)+.10*Math.cos(t*4+u*9));
   return [x+r*Math.cos(t)+.18*Math.sin(y*.67+phase),y,-1.85+r*.68*Math.sin(t)+.20*Math.cos(y*.8+phase)];
  },'glassIceOlder',([x,y,z])=>.84+.12*Math.sin(y*.38+x*.5)**2,false,true);
 }
}
function iceNeedles(b){
 terrain(b);polarMaterials(b);mat(b,'concreteIceDeep','Glacial cavern back','#344b5d',.02,.86);
 polarSurface(b,40,20,(u,v)=>{const x=13*(u-.5),y=7*v;return [x,y,-4.1+.65*Math.cos(x*.57)+.22*Math.sin(y*1.7+x*2.1)];},'concreteIceDeep',([x,y,z])=>.77+.17*Math.sin(x*.6+y*.8)**2,true);
 for(const [x,h,w,ph] of [[-5.6,3.3,.62,1],[-3.7,2.0,.47,3],[1.8,1.25,.4,2],[3.7,3.6,.66,1.4],[5.3,5.4,.72,3.1]]){
  polarSurface(b,32,16,(u,v)=>{const t=v*2*Math.PI,r=w*Math.pow(1-u,.57)*(1+.18*Math.cos(t*5+u*8+ph));return [x+r*Math.cos(t)+.19*Math.sin(u*4+ph)*u,h*u,-1.9+r*Math.sin(t)*.7];},'glassIceArch',([x,y,z])=>.8+.17*Math.min(1,y/h),false,true);
 }
 for(const [x,h,w] of [[-5,1.2,.23],[-1.5,1.7,.28],[2.8,2.0,.31],[5.7,1.1,.23]])b.add(iceSpike(w,h,x),'glassIce',[x,6.8-h*.5,-1.88],[Math.PI,0,.12]);
}
function iceCascade(b){
 terrain(b);polarMaterials(b);mat(b,'concreteIceDeep','Cascade cavern back','#344c60',.02,.85);
 polarSurface(b,40,24,(u,v)=>{const x=13*(u-.5),y=v*8;return [x,y,-3.8+.5*Math.sin(x*.67)+.15*Math.cos(y*1.2+x)];},'concreteIceDeep',([x,y,z])=>.78+.16*Math.sin(x*.9+y*.4)**2,true);
 // A broad frozen cascade fans near the floor, with ripples stretched in
 // the direction of falling water. The narrow blue streaks remain behind
 // the physical traversal lane.
 polarSurface(b,48,32,(u,v)=>{const y=7.8*v,w=2.6+2.0*Math.pow(1-v,2),x=(u-.5)*w;return [x+.18*Math.sin(y*.7),y,-1.7+.22*Math.cos(45*u+.5*Math.sin(v*8))+.18*Math.cos(y*.9)];},'glassIceArch',([x,y,z])=>.87+.12*Math.sin(x*7.3+y*.23)**2,true);
 for(const [x,h] of [[-4.9,2.3],[-3.9,1.5],[3.3,2.1],[5.0,3.0]])block(b,.7,x,h*.38,-1.9,[1,h*.65,.85],'concreteRubble',x*.5);
}


function iceRibArch(b){
 terrain(b);polarMaterials(b);mat(b,'concreteIceDeep','Dark mineral bedrock','#34485b',.02,.86);
 polarSurface(b,48,24,(u,v)=>{const x=15*(u-.5),y=10*v;return [x,y,-4.8+.58*Math.sin(x*.8)+.3*Math.sin(x*2.8+y*.7)];},'concreteIceDeep',([x,y,z])=>.74+.18*Math.sin(y*.55+x*.8)**2,true);
 // Three unequal glacial ribs converge into an asymmetric vaulted tunnel;
 // there is no perfect circular arch, and the seams flow into the bedrock.
 for(const [x,r,h,z,thick,phase,matId] of [[-.9,6.9,8.8,-3.4,.72,.2,'glassIceOlder'],[.5,5.3,9.6,-2.35,.72,2.4,'glassIceArch'],[-.4,4.5,7.7,-1.7,.42,4,'glassIceRidge']]){
  polarSurface(b,56,18,(u,v)=>{
   const a=Math.PI*u,t=v*2*Math.PI,rad=thick*(.70+.22*Math.cos(a*5+phase)+.12*Math.sin(t*4+a*13));
   return [x+r*Math.cos(a)+.36*Math.sin(a*3+phase)*Math.sin(a)+rad*Math.cos(a)*Math.cos(t),
    h*Math.pow(Math.max(0,Math.sin(a)),.78)+rad*Math.sin(a)*Math.cos(t)-.2,
    z+rad*Math.sin(t)*.9+.25*Math.sin(a*4+phase)];
  },matId,([x,y,z])=>.79+.17*Math.sin(x*.82+y*.37)**2,false,true);
 }
}


function iceLens(b){
 terrain(b);polarMaterials(b);mat(b,'concreteIceDeep','Ancient compressed slate','#304958',.02,.85);
 polarSurface(b,40,28,(u,v)=>{const x=9*(u-.5),y=9*v;return [x,y,-3.9+.32*Math.cos(x*2.2+y*.4)];},'concreteIceDeep',([x,y,z])=>.70+.22*Math.sin(x*.9+y*.57)**2,true);
 // Layered oval cross-section of compressed blue ice, mineral bands
 // ripple across the middle rather than suggesting a man-made window.
 for(const [rx,ry,z,phase,material] of [[4.1,3.6,-2.1,.2,'glassIceOlder'],[3.4,2.9,-1.84,2.4,'glassIceArch'],[2.7,2.1,-1.55,4,'glassIceRidge']]){
  polarSurface(b,56,12,(u,v)=>{const a=u*2*Math.PI,r=.72+.28*v,dr=1+.065*Math.sin(5*a+phase)+.034*Math.cos(9*a+phase);return [rx*r*dr*Math.cos(a)+.18*Math.sin(a*3+phase),4.5+ry*r*dr*Math.sin(a),z+.30*Math.cos(a*3+phase)*v+.10*Math.sin(v*15+a)];},material,([x,y,z])=>.77+.19*Math.sin(y*1.13+x*.7)**2,true);
 }
 for(const [x,h,w] of [[-3.2,2.4,.4],[3.6,3.6,.48]])b.add(iceSpike(w,h,x),'glassIce',[x,8.8-h*.5,-1.2],[Math.PI,0,.1]);
}

function taller(recipe,yScale){return b=>{
 recipe(b);for(const v of b.model.vertices)v.position[1]*=yScale;
 for(const f of b.model.faces)for(const n of f.cornerNormals||[]){
  n[1]/=yScale;const length=Math.hypot(...n)||1;n[0]/=length;n[1]/=length;n[2]/=length;
 }
};}
const layered=(base,details)=>shallowVista(b=>{base(b);details(b);});
export const expeditionRecipes={
 iceCave:layered(cave,polishCave),destroyedCity:layered(city,polishCity),interstate:layered(road,polishInterstate),
 rooftopSkyline:layered(roof,polishRooftop),tundra:layered(tundra,polishTundra),
 glacialDunes:shallowVista(glacialDunes),glacialArch:shallowVista(glacialArch),iceFissure:shallowVista(iceFissure),iceNeedles:shallowVista(taller(iceNeedles,1.65)),iceCascade:shallowVista(taller(iceCascade,1.45)),iceVaultTall:shallowVista(taller(b=>{cave(b);polishCave(b);},2.25)),iceRibArch:shallowVista(iceRibArch),iceLens:shallowVista(iceLens)
};
