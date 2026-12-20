import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from '../../src/ui/characterStudio/vendor/three.module.js';
import {applyCharacterPerformance,applyGarageIdle,garageFootSample,garageActionSample} from '../../src/cinematics/CharacterPerformance.js';
function rig(path){
 const b=fs.readFileSync(new URL(path,import.meta.url)),g=JSON.parse(b.subarray(20,20+b.readUInt32LE(12))),joints=new Set(g.skins.flatMap(s=>s.joints));
 const nodes=g.nodes.map((n,i)=>{const o=joints.has(i)?new T.Bone():new T.Object3D();o.name=n.name||'';if(n.matrix)new T.Matrix4().fromArray(n.matrix).decompose(o.position,o.quaternion,o.scale);else{if(n.translation)o.position.fromArray(n.translation);if(n.rotation)o.quaternion.fromArray(n.rotation);if(n.scale)o.scale.fromArray(n.scale);}return o;});
 g.nodes.forEach((n,i)=>(n.children||[]).forEach(j=>nodes[i].add(nodes[j])));const root=new T.Group();g.scenes[g.scene||0].nodes.forEach(i=>root.add(nodes[i]));const bones=new Map(nodes.filter(n=>n.isBone).map(n=>[n.name,n]));
 return {root,bones,rest:new Map([...bones].map(([n,b])=>[n,{position:b.position.clone(),quaternion:b.quaternion.clone(),scale:b.scale.clone()}])),clips:new Map(),mixer:new T.AnimationMixer(root)};
}
test('both real title rigs keep planted feet and uncrossed elbows throughout every idle',()=>{
 for(const [name,path] of [['rob','../../src/ui/characterStudio/characters/self-portrait/lab-coat.glb'],['cait','../../src/ui/characterStudio/benchmark/cait-benchmark-chainsaw.glb']]){
  const actor=rig(path);actor.root.rotation.y=Math.PI;const local=n=>actor.root.worldToLocal(actor.bones.get(n).getWorldPosition(new T.Vector3()));let ground;
  for(let t=0;t<124;t+=.25){
   applyCharacterPerformance(actor,{setting:'providence-garage',time:t,lineTime:0,lineDuration:0,performance:'idle'},name);
   if(!ground)ground=Object.fromEntries(['L','R'].map(s=>[s,local('foot_'+s).y]));
   applyGarageIdle(actor,t,name);actor.root.updateMatrixWorld(true);
   for(const side of ['L','R']){
    const elbow=local('lowerarm01_'+side),foot=local('foot_'+side),step=garageFootSample(t,name,side);
    const action=garageActionSample(t,name);
    if(!['rub-neck','adjust-headwear'].includes(action.id)){
     const shoulder=local('upperarm01_'+side);
     assert(elbow.y<shoulder.y-.12,`${name} ${side} elbow flares into a T-pose during ${action.id} at ${t}`);
    }
    assert((side==='L'?elbow.x:-elbow.x)>.04,`${name} ${side} elbow crossed torso at ${t}`);
    assert(Math.abs(foot.x-(side==='L'?.10:-.10))<.0001,`${name} foot drift at ${t}`);
    assert(Math.abs(foot.y-ground[side]-step.y)<.0001,`${name} foot lift at ${t}`);
   }
   assert(local('wrist_L').distanceTo(local('wrist_R'))>.055,`${name} hands overlap at ${t}`);
   for(const b of actor.bones.values())assert(b.matrixWorld.elements.every(Number.isFinite));
  }
 }
});
