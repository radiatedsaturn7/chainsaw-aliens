import * as T from '../vendorBridge/three.js';
import {jointMatrices} from '../model3d/ModelRig.js';
// Contacts sit on the exposed mannequin frame, not its burned-away shell.
export function bindDisplayAnatomySockets(model){
 const matrices=jointMatrices(model),joints=new Map(model.joints.map(j=>[j.name,j]));
 const definitions={head:['head',[0,1.75,.08]],neck:['body',[0,1.61,.04]],chest:['body',[0,1.31,.07]],abdomen:['body',[0,1.05,.07]],pelvis:['body',[0,.87,.07]],shoulder:['armR',[.21,1.49,0]]};
 for(const [name,[jointName,point]]of Object.entries(definitions)){
  const joint=joints.get(jointName);if(!joint)throw Error('Missing Display socket joint: '+jointName);
  model.interactionSockets[name]={joint:joint.id,position:new T.Vector3(...point).applyMatrix4(matrices.get(joint.id).clone().invert()).toArray(),component:'joints'};
 }
 // Grounded boot contact and native defeat reviewed in both directions; no lifts or wrestling.
 model.validatedFinishers=['boot','overhead-slash'];
}
