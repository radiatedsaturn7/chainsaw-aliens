const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
function target(entity){
 const state=entity.creatureState;
 if(state.components['arm-left'].failed&&state.components['arm-right'].failed)return 1;
 if(state.attack!=='assemble')return 0;
 const attack=entity.creatureDefinition.attacks.find(a=>a.id==='assemble'),time=entity.attackClock;
 return ease(time/attack.anticipation)*(1-ease((time-attack.anticipation-attack.active)/attack.recovery));
}
export function tickAssemblerChamber(entity,dt){
 if(entity.creatureId!=='assembler')return;
 const desired=target(entity),current=entity.assemblerChamberOpen??desired,step=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0))*4;
 entity.assemblerChamberOpen=current+Math.max(-step,Math.min(step,desired-current));
}
export function assemblerChamberPose(entity,pose){
 if(entity.creatureId!=='assembler')return pose;
 entity.assemblerChamberOpen??=target(entity);const open=entity.assemblerChamberOpen,result={...pose};
 for(const [side,sign]of [['L',-1],['R',1]]){
  const door=entity.inspectionModel.joints.find(j=>j.name==='chamberDoor'+side);if(!door)continue;
  result[door.id]={...result[door.id],position:[door.position[0]+sign*.30*open,door.position[1],door.position[2]]};
 }
 return result;
}
