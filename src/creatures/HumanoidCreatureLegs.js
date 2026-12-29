import * as T from '../vendorBridge/three.js';
import {sampleAnimation,jointMatrices} from '../model3d/ModelRig.js';
export function poseGroundedHumanoidLeg(model,{key,joints},name,time,side,cycle){
    key(name,'leg'+side,time);key(name,'leg'+side+'Tip',time);key(name,'leg'+side+'Foot',time);
    const matrices=jointMatrices(model,sampleAnimation(model,name,time,{loop:false}));
    const hip=model.joints.find(j=>j.id===joints['leg'+side]),knee=model.joints.find(j=>j.id===joints['leg'+side+'Tip']),foot=model.joints.find(j=>j.id===joints['leg'+side+'Foot']);
    const origin=new T.Vector3().setFromMatrixPosition(matrices.get(hip.id));
    const dy=.08+cycle.lift-origin.y,dz=cycle.z-origin.z,l1=Math.hypot(knee.position[1],knee.position[2]),l2=Math.hypot(foot.position[1],foot.position[2]);
    const bend=Math.acos(Math.max(-1,Math.min(1,(dy*dy+dz*dz-l1*l1-l2*l2)/(2*l1*l2))));
    const restUpper=Math.atan2(-knee.position[2],-knee.position[1]),restLower=Math.atan2(-foot.position[2],-foot.position[1]);
    const upper=Math.atan2(-dz,-dy)-Math.atan2(l2*Math.sin(bend),l1+l2*Math.cos(bend))-restUpper,lower=bend+restUpper-restLower;
    key(name,'leg'+side,time,[upper,0,0]);key(name,'leg'+side+'Tip',time,[lower,0,0]);key(name,'leg'+side+'Foot',time,[-upper-lower,0,0]);
}
