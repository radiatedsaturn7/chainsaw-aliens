import test from 'node:test';
import assert from 'node:assert/strict';
import {createVehicle,loadVehicle,serializeVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {makeOpenings,emitOpenings} from '../../src/ui/vehicleStudio/optics.mjs';
import {exportVehicle} from '../../src/ui/vehicleStudio/export.mjs';

const design=()=>{
 const g=createVehicle('sedan');
 g.components.grille.type='contoured chrome bars';
 Object.assign(g.fascia.front,{grilleHeightPosition:.20,grilleHeight:.85,grilleWidth:1,grilleShape:'tapered hexagon',grilleBezel:.6});
 Object.assign(g.optics.front,{housing:'swept three-bowl',layout:'factory-split',tripleBowls:1,width:1,height:.85,position:.1,sideWrap:.88,outboard:.61});
 return g;
};
const span=(p,y)=>p.flatMap(([x,v],i)=>{
 const [xx,vv]=p[(i+1)%p.length];
 return ((v<=y&&vv>y)||(vv<=y&&v>y))?[x+(xx-x)*(y-v)/(vv-v)]:[];
});
test('contoured grille maintains a real painted gap from the front circuits as edits change the headlamp tips',()=>{
 for(const position of [0,.1,.3,.57,1])for(const angle of [-1,.2,1]){
  const g=design();Object.assign(g.optics.front,{position,angle});
  const holes=makeOpenings({g,end:'front'}).filter(a=>a.id==='upper-grille'||a.kind==='lamp');
  const grille=holes.find(a=>a.id==='upper-grille');
  assert(grille?.width>.075);
  for(const lamp of holes.filter(a=>a.kind==='lamp')){
   const points=[...new Set([...lamp.outline,...grille.outline].map(p=>p[1]))].sort((a,b)=>a-b);
   for(let i=1;i<points.length;i++){
    const y=(points[i-1]+points[i])*.5,left=span(lamp.outline,y),right=span(grille.outline,y);
    if(left.length&&right.length) assert(lamp.center[0]<.5?Math.max(...left)+.012<Math.min(...right):Math.min(...left)-.012>Math.max(...right),String(y));
   }
  }
 }
});
test('stepped grille adds a deeper real opening and exports chrome and separate lamps',()=>{
 const g=design(),wire=loadVehicle(serializeVehicle(g));
 const holes=makeOpenings({g:wire,end:'front'});
 const aperture=holes.find(a=>a.id==='upper-grille');
 const old=structuredClone(g);old.components.grille.type='broad chrome bars';
 const legacy=makeOpenings({g:old,end:'front'}).find(a=>a.id==='upper-grille');
 assert(aperture.height>legacy.height+.08);
 assert(aperture.width>legacy.width-.01);
 const mats=new Map();
 emitOpenings({end:'front',openings:holes,surface:(x,y)=>[x,-y,1],put:(_,m,geo)=>{mats.set(m,(mats.get(m)||0)+geo.index.count);geo.dispose();}});
 for(const name of ['chrome','trim','projector','signalL','signalR'])assert(mats.get(name)>0,name);
 const p=exportVehicle(wire,{quality:'drive'});
 assert(p.metrics.carTriangles<=15000);
 assert.deepEqual(p.models,exportVehicle(g,{quality:'drive'}).models);
});

test('Crosstour three-bowl aperture runs back along the fender without a mismatched seam',async()=>{
 const {readFileSync}=await import('node:fs');
 const {generateVehicle,disposeDesign}=await import('../../src/ui/vehicleStudio/geometry.mjs');
 const g=loadVehicle(readFileSync(new URL('../../src/ui/vehicleStudio/examples/honda-accord-crosstour-ex-2010-us.json',import.meta.url),'utf8'));
 const d=generateVehicle(g);
 try{
  assert.deepEqual(d.diagnostics.issues,[]);
  assert.equal(d.fascia.front.trimArea.unmatched,0);
  for(const side of ['L','R']){
   const points=d.features.find(f=>f.id==='front-lamp-'+side).points;
   assert(Math.max(...points.map(q=>q[2]))-Math.min(...points.map(q=>q[2]))>.25);
  }
 }finally{disposeDesign(d);}
});
