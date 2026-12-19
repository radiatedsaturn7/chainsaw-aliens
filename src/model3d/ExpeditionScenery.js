import * as T from '../vendorBridge/three.js';

export const EXPEDITION_SCENERY={
 iceCave:'Expedition — Ice cave',destroyedCity:'Expedition — Destroyed city',
 interstate:'Expedition — Interstate',rooftopSkyline:'Expedition — Rooftop skyline',tundra:'Expedition — Tundra'
};
const WIDTH=16;
function mat(b,id,name,color,metalness=0,roughness=.90){b.model.materials.push({id,name,color,automotive:{metalness,roughness}});}
function box(b,w,h,d,x,y,z,m){b.box(w,h,d,[x,y,z],m);}
function block(b,r,x,y,z,s,m,rot=0){b.add(new T.DodecahedronGeometry(r,0).scale(...s),m,[x,y,z],[.17,rot,.12]);}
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
 for(let r=1;r<rows.length;r++)for(let i=1;i<rows[0].length;i++){
  for(const [j,k] of [[r-1,i-1],[r,i],[r,i-1],[r-1,i-1],[r-1,i],[r,i]]){
   faces.push(...rows[j][k]);uv.push(k/(rows[0].length-1),j/(rows.length-1));
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(faces,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();b.add(g,m);
}
function cave(b){
 terrain(b);shelf(b,'concreteRubble');
 // A single crooked vault, with an open tall chamber on the right rather
 // than two isolated mouths. Nonuniform strata extend across the entire room.
 const arch=[1.15,2.15,2.85,3.51,3.59,3.82,3.45,3.10,3.38,4.03,4.62,4.95,4.56,4.24,3.86,2.55,1.53];
 const row=(dy,z)=>arch.map((y,i)=>[i-8,y+dy+.16*Math.sin(i*1.4+z),z+.21*Math.cos(i*1.18)]);
 strip(b,[row(-.29,-2.7),row(0,-1.74),row(.39,-1.45),row(.62,-2.78)],'concreteRubble');
 strip(b,[row(-.62,-3.7),row(-.25,-2.72),row(.11,-2.80)],'concreteDistant');
 strip(b,[arch.map((_,i)=>[i-8,-.14,-4.0]),
   arch.map((y,i)=>[i-8,y*.70,-3.7+.23*Math.sin(i*1.14)]),
   arch.map((y,i)=>[i-8,y+.61,-4.0])],'concreteDistant');
 for(const i of [1,2,4,6,7,10,12,13,15]){
  const h=.36+((i*7)%11)*.068;
  b.add(new T.ConeGeometry(.12+(i%4)*.038,h,6),'glassIce',[i-8+.23,arch[i]-.33-h*.5,-1.74],[Math.PI,0,.14*Math.sin(i)]);
 }
 for(const [x,h] of [[-7.25,1.32],[-5.7,.48],[-2.8,.68],[2.18,.48],[3.78,1.28],[6.5,1.74],[7.45,2.52]]){
  block(b,.50,x,.23,-1.69,[1.44,.73,1],'concreteRubble',x);
  for(let j=0;j<3;j++)b.add(new T.ConeGeometry(h*(.12-j*.024),h*(1-j*.22),5),'glassIce',[x+j*.27-.21,h*(1-j*.22)*.50,-1.31+j*.075],[0,x,.17*(j-1)]);
 }
 for(const [x,y] of [[-6.7,.17],[-5.18,.0],[-3.2,.08],[.4,.01],[2.9,.1],[5.71,.08],[7.54,.09]])
  block(b,.34,x,y,-1.03,[1.52,.46,.79],'linenSnow',x);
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
function towers(b,ruined){
 for(const [i,[x,w,h,z]] of (ruined?damaged:intact).entries()){
  const side=.4+(i%3)*.18, front=z+side/2,wall=i%3===0?'concreteRubble':'concreteDistant';
  box(b,w,h,side,x,h/2-.09,z,wall);
  if(ruined){
   for(const [j,rise] of [.25,.63,.18,.38].entries())box(b,w*.23,rise,side*.88,x+(j-1.5)*w*.243,h-.11+rise*.49,z,wall);
   if(i===2||i===7)for(let j=0;j<4;j++)box(b,.018,.48+(j%2)*.22,.016,x+(j-1.5)*.13,h+.37,z,'rust');
  }else{
   box(b,w+.12,.10,side+.11,x,h-.066,z,'steel');
   if(i===2||i===4||i===9){box(b,w*.68,.32,side*.72,x+.06,h+.10,z,'concreteDistant');
    box(b,.031,.54+(i%2)*.21,.03,x+.18,h+.49,z,'steel');}
   if(i===5)box(b,.72,.27,.28,x,h+.08,z,'steel');
  }
  const columns=w>.98?4:3,floors=Math.ceil(h/.48)-1;
  for(let r=0;r<floors;r++)for(let c=0;c<columns;c++){
   if(ruined&&((r*5+i*7+c)%9<3||i===2&&c===columns-1&&r>2))continue;
   const m=ruined?'dark':(i*3+r*7+c)%4?'glassNight':'steel';
   box(b,w*.125,.19,.016,x+w*((c+.5)/columns-.5),.24+r*.48,front+.009,m);
  }
 }
}
function city(b){
 terrain(b);shelf(b);towers(b,true);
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
 const upper=levels.map((y,i)=>[-8+16*i/(levels.length-1),y,z+.26*Math.sin(i*1.54)]);
 strip(b,[upper.map(([x,y,d])=>[x,-.24,d+.32]),upper.map(([x,y,d],i)=>[x,y*.49,d+.19+.13*Math.cos(i)]),upper],m);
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
 for(const [x,w,h] of [[-6.13,.93,.59],[-3.40,1.41,.49],[2.43,.78,.90],[6.20,1.33,.46]]){
  box(b,w,h,.61,x,h/2,-1.61,'steel');
  for(let j=0;j<5;j++)box(b,w*.12,h*.29,.025,x+(j-2)*w*.16,h*.52,-1.289,'dark');
  box(b,w+.06,.06,.64,x,h+.032,-1.61,'linenSnow');
 }
 box(b,.35,1.03,.40,4.2,.50,-1.62,'rust');box(b,.49,.12,.55,4.2,1.04,-1.62,'steel');
}
function tundra(b){
 terrain(b);shelf(b);
 // Long overlapping ranges, a central saddle, and drifting tongues instead of
 // an evenly spaced string of identical boulders.
 ridge(b,[1.38,1.9,2.78,3.55,2.94,2.25,1.68,1.28,1.38,1.54,2.14,2.91,3.42,3.08,2.32,1.63,1.48],-4.12,'concreteDistant');
 ridge(b,[.73,1.22,1.96,2.42,1.84,1.50,1.12,.77,.48,.87,1.41,1.75,2.18,2.01,1.53,1.1,.76],-3.47,'linenSnow');
 ridge(b,[.21,.41,.49,.62,.82,.65,.51,.40,.23,.18,.41,.70,.85,.59,.52,.41,.26],-2.63,'linenIceCap');
 for(const [x,r] of [[-6.8,.63],[-4.59,.40],[-2.84,.46],[-.64,.36],[1.94,.44],[5.26,.71],[6.96,.54]])
  block(b,r,x,.035,-1.28,[1.8,.42,.99],'linenSnow',r*x);
 for(const [x,s] of [[-6.31,1],[-5.84,.65],[-4.8,.82],[-4.48,.58],[3.98,.64],[5.71,1.10],[6.30,.77],[7.05,.69]]){
  box(b,.045*s,.52*s,.05*s,x,.26*s,-1.68,'wood');
  for(let j=0;j<3;j++)b.add(new T.ConeGeometry((.30-j*.06)*s,.44*s,6),'paint',[x,(.42+j*.22)*s,-1.68]);
  b.add(new T.ConeGeometry(.114*s,.24*s,6),'linenSnow',[x,.965*s,-1.68]);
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
export const expeditionRecipes={
 iceCave:shallowVista(cave),destroyedCity:shallowVista(city),interstate:shallowVista(road),
 rooftopSkyline:shallowVista(roof),tundra:shallowVista(tundra)
};
