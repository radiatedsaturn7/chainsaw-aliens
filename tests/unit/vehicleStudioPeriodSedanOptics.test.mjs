import test from 'node:test';
import assert from 'node:assert/strict';
import {createVehicle,loadVehicle} from '../../src/ui/vehicleStudio/genome.mjs';
import {generateVehicle} from '../../src/ui/vehicleStudio/geometry.mjs';
import {makeOpenings} from '../../src/ui/vehicleStudio/optics.mjs';
import {buildWheels} from '../../src/ui/vehicleStudio/wheels9.mjs';
const wheel=(type)=>{
 const g=createVehicle('sedan');g.components.wheels.type=type;
 const out=[];
 buildWheels(loadVehicle(JSON.stringify(g)),{quality:'drive',compact:2,emit:(part,mat,geo)=>{
  geo.computeBoundingBox();out.push({mat,bounds:geo.boundingBox.clone()});geo.dispose();
 }});
 return out;
};
test('ten-louver period cover keeps the stock tire envelope',()=>{
 const flat=wheel('12-slot steel cover'),period=wheel('10-slot steel cover');
 assert.equal(period.filter(x=>x.mat==='seamDark').length,10);
 assert.equal(flat.filter(x=>x.mat==='seamDark').length,12);
 assert.deepEqual(period.find(x=>x.mat==='rubber').bounds,flat.find(x=>x.mat==='rubber').bounds);
});
test('the wide bumper signal is default off, and widening moves both signals lower',()=>{
 const g=createVehicle('sedan');g.components.fogs.type='amber strip';
 const from=x=>makeOpenings({end:'front',g:x,segments:16}).filter(t=>t.kind==='signal');
 const old=from(g);
 assert.equal(g.fascia.front.wideBumperSignal,0);
 g.fascia.front.wideBumperSignal=.8;
 const wide=from(loadVehicle(JSON.stringify(g)));
 assert.equal(wide.length,2);
 for(let i=0;i<2;i++){
  assert.ok(wide[i].width>old[i].width&&wide[i].center[1]>old[i].center[1]);
  assert.ok(Math.abs(wide[i].center[0]-.5)>Math.abs(old[i].center[0]-.5));
  assert.ok(wide[i].outline.every(([u,v])=>u>0&&u<1&&v>0&&v<1));
 }
});
test('period strip taillight adds independent reverse and amber optics inside the same housing',()=>{
 const g=createVehicle('sedan');Object.assign(g.optics.rear,{layout:'factory-split',housing:'round-rect',rearCells:0,width:.94,height:.56});
 assert.equal(g.optics.rear.rearRoundReverse,0);
 const a=generateVehicle(g,{quality:'drive',compact:2});
 g.optics.rear.rearRoundReverse=.75;
 const b=generateVehicle(loadVehicle(JSON.stringify(g)),{quality:'drive',compact:2});
 assert.deepEqual(a.lampMounts,b.lampMounts);
 assert.deepEqual(a.wheels,b.wheels);
 assert.deepEqual(b.diagnostics.issues,[]);
 const tails=new Set(b.parts.filter(x=>x.component==='tails').map(x=>x.material));
 for(const mat of ['opticRed','opticClear','runningRed','signalL','signalR'])assert.ok(tails.has(mat),mat);
});
