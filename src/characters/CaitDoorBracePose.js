import * as T from '../vendorBridge/three.js';
import {reachGameplayHand,reachGameplayFoot} from './GameplayCharacterAnimation.js';

// Hands remain planted against the failed actuator while she bears load.
// Goals are model-local, not screen-space; the native rig and joint limits
// are shared with other gameplay poses.
export function applyCaitDoorBracePose(rig){
 const {root,bones}=rig;
 const pelvis=bones.get('root');
 if(!pelvis||!bones.get('wrist_L')||!bones.get('wrist_R'))return;
 const feet=['L','R'].map(side=>({side,goal:root.worldToLocal(bones.get('foot_'+side).getWorldPosition(new T.Vector3()))}));
 const floor=Math.min(...feet.map(p=>p.goal.y));
 pelvis.position.y-=.10;pelvis.position.z+=.045;
 const spine=bones.get('spine02');if(spine)spine.rotation.x+=.16;
 root.updateWorldMatrix(true,true);
 for(const {side,goal} of feet){
  goal.y=floor;goal.z+=side==='L'?.14:-.12;
  reachGameplayFoot(rig,side,root.localToWorld(goal));
 }
 for(const side of ['L','R']){
  const goal=new T.Vector3(side==='L'?.24:-.21,floor+(side==='L'?1.38:1.15),.52);
  reachGameplayHand(rig,side,root.localToWorld(goal));
 }
}
