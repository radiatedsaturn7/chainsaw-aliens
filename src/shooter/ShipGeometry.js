import {createModelDocument,addVertex,joinPolygon} from '../model3d/ModelDocument.js';

// Native RTG meshes: forward +Z, up +Y. All surfaces have thickness.
export function createShipModel(ship){
  const m=createModelDocument(ship.name),heavy=ship.engines>=4;
  m.materials=[['hull',ship.color],['armor','#dce5ee'],['canopy','#174e71'],['engine','#3fe6ff']].map(([id,color])=>({id,name:id,color,texture:null}));
  const solid=(points,faces,material)=>{const ids=points.map(p=>addVertex(m,p));for(const face of faces)joinPolygon(m,face.map(i=>ids[i]),material);};
  const wedge=(x,w,y,h,back,front,material)=>solid([[x-w,y-h,back],[x+w,y-h,back],[x+w,y+h,back],[x-w,y+h,back],[x,y,front]],[[0,1,2,3],[0,4,1],[1,4,2],[2,4,3],[3,4,0]],material);
  wedge(0,heavy?.9:.42,0,heavy?.65:.3,-ship.hull,ship.hull*1.9,'armor');
  wedge(0,.24,.3,.23,-ship.hull*.35,ship.hull*.9,'canopy');
  for(const side of [-1,1]){
    const a=.2*side,b=ship.wings*side,z=-ship.sweep;
    solid([[a,-.07,.5],[b,-.07,z],[b*.8,-.07,z-.65],[a,-.07,-.7],[a,.09,.5],[b,.09,z],[b*.8,.09,z-.65],[a,.09,-.7]],[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],'hull');
    wedge(b*.75,.13,.12,.16,z-.7,z+.35,'armor');
  }
  if(heavy)for(const side of [-1,1]){wedge(side*1.5,.7,0,.65,-ship.hull,ship.hull*1.1,'hull');wedge(side*1.5,.3,.6,.35,-ship.hull,0,'armor');}
  // Dorsal fin and exhaust housings make top/side/front silhouettes distinct.
  solid([[-.06,.15,-.9],[.06,.15,-.9],[-.06,.9,-.8],[.06,.9,-.8],[-.06,.2,.2],[.06,.2,.2]],[[0,2,4],[1,5,3],[0,1,3,2],[2,3,5,4],[4,5,1,0]],'hull');
  for(let i=0;i<ship.engines;i++)wedge((i-(ship.engines-1)/2)*.34,.13,0,.14,-ship.hull-.3,-ship.hull+.4,'engine');
  return m;
}
const cache=new WeakMap();
export function shipModel(ship){if(ship.model)return ship.model;const key=[ship.name,ship.color,ship.hull,ship.wings,ship.sweep,ship.engines].join('|');let entry=cache.get(ship);if(entry?.key!==key){entry={key,model:createShipModel(ship)};cache.set(ship,entry);}return entry.model;}

// Editable solid turret: armored plinth, raised core and two forward cannons.
export function createTurretModel(){
 const m=createModelDocument('Bastion Turret');
 m.materials=[['base','#404d60'],['armor','#ce9757'],['core','#ff6635'],['barrel','#b8c6ce']].map(([id,color])=>({id,name:id,color,texture:null}));
 const box=(x,y,z,w,h,d,material)=>{
  const ids=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(p=>addVertex(m,[x+p[0]*w,y+p[1]*h,z+p[2]*d]));
  for(const f of [[0,3,2,1],[4,5,6,7],[0,1,5,4],[3,7,6,2],[0,4,7,3],[1,2,6,5]])joinPolygon(m,f.map(i=>ids[i]),material);
 };
 box(0,-.5,0,1.2,.2,1.15,'base');box(0,-.05,0,.8,.3,.7,'armor');box(0,.35,-.15,.35,.25,.4,'core');
 for(const x of [-.58,.58]){box(x,.23,-.8,.16,.16,.85,'barrel');box(x,.23,-1.67,.19,.19,.08,'core');}
 return m;
}
