import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../src/vendorBridge/three.js';
import {createGameplayRig,applyGameplayPose} from '../../src/characters/GameplayCharacterAnimation.js';

function makeRig(){
 const root=new T.Group();
 const bone=(name,pos,parent)=>{const b=new T.Bone();b.name=name;b.position.set(...pos);parent.add(b);return b;};
 const hip=bone('root',[0,.92,0],root);
 const spine=bone('spine02',[0,.21,0],hip),chest=bone('spine03',[0,.22,0],spine);
 bone('head',[0,.32,0],chest);
 for(const side of ['L','R']){
  const sign=side==='L'?1:-1;
  const upper=bone('upperleg01_'+side,[.11*sign,-.01,0],hip);
  const lower=bone('lowerleg01_'+side,[0,-.44,.015],upper);
  bone('foot_'+side,[0,-.43,-.015],lower);
  const clavicle=bone('clavicle_'+side,[sign*.13,.10,0],chest);
  const arm=bone('upperarm01_'+side,[sign*.13,0,0],clavicle);
  const elbow=bone('lowerarm01_'+side,[sign*.30,0,0],arm);
  bone('wrist_'+side,[sign*.26,0,0],elbow);
 }
 return createGameplayRig(root);
}
const wrist=(rig,side)=>rig.bones.get('wrist_'+side).getWorldPosition(new T.Vector3());
test('native Cait brace loads through both wrists and toss expands upward with finite joint transforms',()=>{
 const rig=makeRig(),opts={state:'idle',locomotion:'idle',weaponMode:'unarmed',held:false};
 const load=applyGameplayPose(rig,{...opts,caitBoostPose:{role:'cait',compression:1,extension:0}});
 const low=['L','R'].map(side=>wrist(rig,side).y);
 const push=applyGameplayPose(rig,{...opts,caitBoostPose:{role:'cait',compression:0,extension:1}});
 const high=['L','R'].map(side=>wrist(rig,side).y);
 assert.ok(load.crouch>.4);assert.equal(push.crouch,0);
 assert.ok(high.every((y,i)=>y-low[i]>.6),'both arms must follow the launch, not only a crouch');
 for(const b of rig.bones.values())assert.ok([...b.position.toArray(),...b.quaternion.toArray()].every(Number.isFinite));
 const rob=applyGameplayPose(rig,{...opts,caitBoostPose:{role:'rob',compression:.8,extension:0}});
 assert.ok(rob.crouch>.25);
});
