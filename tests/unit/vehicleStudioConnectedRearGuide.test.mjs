import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {loadVehicle,serializeVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {makeOpenings,emitOpenings} from '../../src/ui/vehicleStudio/optics.mjs';
import {generateVehicle,disposeDesign} from '../../src/ui/vehicleStudio/geometry.mjs';
import {exportVehicle} from '../../src/ui/vehicleStudio/export.mjs';

const src=new URL('../../src/ui/vehicleStudio/examples/polestar-2-dual-motor-2021-uk.json',import.meta.url);
const study=()=>loadVehicle(readFileSync(src,'utf8'));
const axes=(o,index)=>[Math.min(...o.outline.map(p=>p[index])),Math.max(...o.outline.map(p=>p[index]))];
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const intersect=(a,b,c,d)=>cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0;
const distance=(p,a,b)=>{
 const x=b[0]-a[0],y=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y)));
 return Math.hypot(p[0]-a[0]-t*x,p[1]-a[1]-t*y);
};
const clearance=(a,b)=>Math.min(...a.flatMap((p,i)=>b.flatMap((q,j)=>{
 const r=a[(i+1)%a.length],s=b[(j+1)%b.length];
 return intersect(p,r,q,s)?[0]:[distance(p,q,s),distance(q,p,r)];
})));
const materials=(end,o)=>{
 const mats=new Set(),sign=end==='front'?1:-1;
 emitOpenings({end,openings:[o],surface:(x,y)=>[(x-.5)*1.9,1-y*.77,sign*(2.3-.22*(x-.5)**2)],compact:2,
  put:(_,m,g)=>{assert.ok(g.attributes.position.array.every(Number.isFinite));mats.add(m);g.dispose();}});
 return mats;
};

test('broad rectangular gridded grille is an opt-in aperture between the headlamps',()=>{
 const g=study();
 assert.equal(loadVehicle(serializeVehicle(g)).fascia.front.rectangularGrilleFrame,1);
 const front=makeOpenings({end:'front',g});
 const wide=front.find(o=>o.id==='upper-grille');
 assert(wide.width>.44);
 assert.deepEqual(axes(wide,0).map(v=>Number(v.toFixed(5))),axes(wide,0).map(v=>Number((1-v).toFixed(5))).reverse());
 const lamps=front.filter(o=>o.kind==='lamp');
 assert.equal(lamps.length,2);
 for(const lamp of lamps)assert(clearance(wide.outline,lamp.outline)>.005);
 assert(axes(wide,1)[1]+.025<axes(front.find(o=>o.id==='lower-duct'),1)[0]);
 assert(materials('front',wide).has('trim'));
 g.fascia.front.rectangularGrilleFrame=0;
 const ordinary=makeOpenings({end:'front',g}).find(o=>o.id==='upper-grille');
 assert(ordinary.width<wide.width-.10);
});

test('curved rear guide has a running-only blade between both independent corner housings',()=>{
 const g=study();
 assert.equal(loadVehicle(serializeVehicle(g)).fascia.rear.connectedTailGuide,1);
 const cuts=()=>makeOpenings({end:'rear',g});
 const list=cuts(),left=list.find(o=>o.id==='tail-r'),right=list.find(o=>o.id==='tail-l'),bar=list.find(o=>o.opt.connectedBridge);
 assert(bar.outline.length>=18);
 assert.equal(bar.center[0],.5);
 assert(axes(bar,0)[0]-axes(left,0)[1]>.0049);
 assert(axes(right,0)[0]-axes(bar,0)[1]>.0049);
 assert(!list.some(o=>o.kind==='liftgate-lens'));
 assert.deepEqual(materials('rear',bar),new Set(['trim','seamDark','runningRed']));
 for(const [o,signal] of [[left,'rearSignalL'],[right,'rearSignalR']]){
  const m=materials('rear',o);
  for(const channel of ['runningRed','opticRed','opticClear',signal]) assert(m.has(channel),channel);
 }
 g.fascia.rear.platePosition=.18;
 assert(axes(cuts().find(o=>o.kind==='plate'),1)[0]-axes(bar,1)[1]>.0169);
 g.fascia.rear.tailBridge=0;
 assert(!cuts().some(o=>o.opt.connectedBridge));
});

test('opt-in guides make closed finite drive fasciae without adding EV exhaust or moving fitment',()=>{
 const g=study();
 assert.equal(g.construction.cabin.driverSide,'right');
 assert.equal(g.components.wheels.type,'5 split spoke flared Y');
 assert.equal(g.components.exhaust.type,'off');
 assert.deepEqual(g.construction.exhaust,[]);
 const d=generateVehicle(g,{quality:'drive',compact:2});
 try {
  assert.deepEqual(d.diagnostics.issues,[]);
  assert.deepEqual(d.diagnostics.warnings,[]);
  for(const q of Object.values(d.fascia))assert.equal(q.trimArea.unmatched,0);
 }finally{disposeDesign(d);}
 assert.ok(exportVehicle(g,{quality:'drive'}).metrics.carTriangles<=15000);
});
