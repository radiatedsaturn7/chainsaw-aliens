import test from 'node:test';import assert from 'node:assert/strict';import * as T from '../../src/vendorBridge/three.js';
import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';
import {sampleAnimation,skinVertices} from '../../src/model3d/ModelRig.js';
import {watcherFootTarget} from '../../src/creatures/WatcherGait.js';
test('Watcher magnetic shoes keep their contact rails on the planted plane through gait at every LOD',()=>{
 for(const lod of [0,1,2]){
  const m=creatureInspectionModel('watcher',lod),bounds=new T.Box3();for(const v of m.vertices)bounds.expandByPoint(new T.Vector3(...v.position));const size=bounds.getSize(new T.Vector3()),speed=34/Math.min(1.8*46/size.z,.85*46/size.y);
  const feet=[];for(const side of ['L','R'])for(let n=0;n<3;n++){
   const id=m.joints.find(j=>j.name==='pad'+side+n).id,ids=new Set(m.vertices.filter(v=>v.position[1]<=.010001&&v.weights.some(w=>w.joint===id)).map(v=>v.id));assert(ids.size>0);feet.push({side,n,ids});
  }
  for(let frame=0;frame<=30;frame++){
   const t=frame/30,vertices=skinVertices(m,sampleAnimation(m,'locomotion',t));
   for(const foot of feet){const y=Math.min(...vertices.filter(v=>foot.ids.has(v.id)).map(v=>v.position[1]));assert(y>.006);if(watcherFootTarget(t,foot.side,foot.n,speed).planted)assert(Math.abs(y-.01)<.004);}
  }
 }
});
