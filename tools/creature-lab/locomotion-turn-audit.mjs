// Measure pose discontinuities at actual moving-to-turn transitions.
// Model-local distances isolate skeletal snapping from entity travel/yaw.
import fs from 'node:fs';
import Creature from '../../src/creatures/CreatureEntity.js';
import {jointMatrices,sampleAnimation} from '../../src/model3d/ModelRig.js';
const rows=[];
for(const id of ['scroller','display','demolisher','excavator']){
 const e=new Creature(id,300,200),player={x:600,y:200},context={canSeePlayer:()=>true,creaturePositionClear:()=>true};
 e.facing=1;e.creatureState.phase='idle';
 for(let i=0;i<30;i++)e.update(1/60,player,context);
 const before=e.getModelSceneVisual();
 const matrices=v=>jointMatrices(e.inspectionModel,v.pose||sampleAnimation(e.inspectionModel,v.model.clip,v.time));
 const a=matrices(before);player.x=e.x-300;e.update(1/60,player,context);
 const after=e.getModelSceneVisual(),b=matrices(after);
 let maxJointStep=0,joint='';
 for(const j of e.inspectionModel.joints){const x=a.get(j.id).elements,y=b.get(j.id).elements,d=Math.hypot(x[12]-y[12],x[13]-y[13],x[14]-y[14]);if(d>maxJointStep){maxJointStep=d;joint=j.name;}}
 rows.push({id,before:before.model.clip,after:after.model.clip,turnProgress:e.pivotTurn?.progress,maxJointStep,joint});
}
const result={scope:'Moving-to-turn entry; model-local joint displacement over one 60Hz update',rows};
fs.mkdirSync('artifacts/creature-lab',{recursive:true});
fs.writeFileSync('artifacts/creature-lab/locomotion-turn-audit.json',JSON.stringify(result,null,2));
console.log(JSON.stringify(result));
