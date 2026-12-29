import {applyCreatureSteering} from './CreatureSteering.js';
import {applyEmployeeCasterTurn} from './EmployeeCasterTurn.js';
import {applyCreatureTrackPose,TRACK_LENGTH,TRACK_RADIUS} from './CreatureTracks.js';
import * as T from '../vendorBridge/three.js';
import {sampleAnimation} from '../model3d/ModelRig.js';
const cache=new WeakMap(),wheelRadii={caretaker:.16,employee:.12,loader:.3,compactor:.26,conduit:.1,broadcaster:.18,extinguisher:TRACK_RADIUS,assembler:.22};
function wheelGeometry(model){
 if(cache.has(model))return cache.get(model);
 const ys=model.vertices.map(v=>v.position[1]);
 const data={height:Math.max(...ys)-Math.min(...ys),joints:model.joints.filter(j=>j.name.startsWith('wheel'))};cache.set(model,data);return data;
}
// Accumulate only accepted movement, including reverse dragging. Keeping the
// angle independent from clip time prevents wheel snapping at attack boundaries.
export function recordCreatureWheelTravel(entity,distance){
 if(!wheelRadii[entity.creatureId]||!entity.inspectionModel||!Number.isFinite(distance))return;
 const fit=entity.height/wheelGeometry(entity.inspectionModel).height;
 if(entity.creatureId==='extinguisher')entity.trackTravel=((entity.trackTravel||0)+distance*entity.facing/fit)%TRACK_LENGTH;
 entity.wheelAngle=((entity.wheelAngle||0)+distance*entity.facing/(fit*wheelRadii[entity.creatureId]))%(Math.PI*2);
}
export function creatureWheelPose(entity,clip,time,pose){
 if(!wheelRadii[entity.creatureId])return pose;
 const result=pose||sampleAnimation(entity.inspectionModel,clip,time);
 const rotation=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),entity.wheelAngle||0).toArray();
 for(const joint of wheelGeometry(entity.inspectionModel).joints){const turn=entity.creatureId==='extinguisher'?(entity.trackTurnTravel||0)*(joint.name.startsWith('wheelL')?-1:1)/TRACK_RADIUS:-(entity.wheelPivotYaw||0)*joint.position[0]/wheelRadii[entity.creatureId];result[joint.id]={...result[joint.id],rotation:turn?new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),(entity.wheelAngle||0)+turn).toArray():rotation};}
 if(entity.creatureId==='extinguisher'){
  const drive=entity.creatureState?.components.joints,maximum=entity.creatureDefinition?.components.find(c=>c.id==='joints')?.hp||4;
  const wear=drive?1-drive.health/maximum:0;
  applyCreatureTrackPose(entity.inspectionModel,result,entity.trackTravel||0,wear,entity.trackTurnTravel||0);
 }
 return applyCreatureSteering(entity,applyEmployeeCasterTurn(entity,result));
}
