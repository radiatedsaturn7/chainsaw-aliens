import * as T from '../vendorBridge/three.js';
import {jointMatrices} from '../model3d/ModelRig.js';
// Authored in the Scroller sculpt's model coordinates, then bound to its actual
// articulated joints. These are contact locations, not choreography approval.
export function bindScrollerAnatomySockets(model){
 const matrices=jointMatrices(model),joints=new Map(model.joints.map(j=>[j.name,j]));
 const definitions={head:['head',[0,1.77,.055]],neck:['head',[0,1.64,.04]],chest:['body',[0,1.35,.12]],abdomen:['body',[0,1.02,.115]],pelvis:['body',[0,.82,.105]],shoulder:['armR',[.21,1.49,0]],'shoulder-left':['armL',[-.21,1.49,0]],'shoulder-right':['armR',[.21,1.49,0]]};
 for(const [name,[jointName,point]]of Object.entries(definitions)){
  const joint=joints.get(jointName);if(!joint)throw Error('Missing Scroller socket joint: '+jointName);
  model.interactionSockets[name]={joint:joint.id,position:new T.Vector3(...point).applyMatrix4(matrices.get(joint.id).clone().invert()).toArray(),component:'body'};
 }
 // Grounded boot and overhead cut reviewed in both facings; other pairings remain gated.
 model.validatedFinishers=['boot','overhead-slash'];
}
