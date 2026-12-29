import {creatureComponentRects} from './CreatureContacts.js';
import {repairCreatureComponent} from './CreatureBehavior.js';
function connection(a,b){
 const x=Math.max(a.x,Math.min(a.x+a.w,b.x+b.w/2)),y=Math.max(a.y,Math.min(a.y+a.h,b.y+b.h/2));
 const target={x:Math.max(b.x,Math.min(b.x+b.w,x)),y:Math.max(b.y,Math.min(b.y+b.h,y))};
 return {start:{x,y},target,gap:Math.hypot(target.x-x,target.y-y),verticalGap:Math.abs(target.y-y)};
}
export function findCreatureRepairTarget(source,enemies,context={},committed=false){
 if(source.creatureId!=='assembler'||source.dead||source.creatureState.components['arm-left'].failed||source.creatureState.components['arm-right'].failed)return null;
 const candidates=[];
 for(const target of enemies||[]){
  if(target===source||target.dead||target.creatureDefinition?.anatomy!=='machine'||Math.hypot(target.x-source.x,target.y-source.y)>150)continue;
  if(committed&&target.id!==source.creatureState.repairTargetId)continue;
  const direction=Math.sign(target.x-source.x)||source.facing,visual=source.getModelSceneVisual();if(!visual)continue;
  const tools=creatureComponentRects(source.inspectionModel,committed?visual:{...visual,facing:direction},source.inspectionModel.attackCollision['arm-strike']);
  for(const box of target.componentRects()){
   if(!target.creatureState.components[box.component]?.failed||target.creatureDefinition.components.find(c=>c.id===box.component)?.role==='core')continue;
   if(committed&&source.creatureState.repairComponentId&&box.component!==source.creatureState.repairComponentId)continue;
   for(const tool of tools){
    const link=connection(tool,box);if(link.verticalGap>12)continue;
    const end=context.clipCreatureBeam?.(link.start,link.target)||link.target;if(Math.hypot(end.x-link.target.x,end.y-link.target.y)>.1)continue;
    candidates.push({id:target.id,componentId:box.component,direction,distance:link.gap,reachable:link.gap<=(committed?12:1),toolJoint:tool.joint,...link});
   }
  }
 }
 return candidates.sort((a,b)=>a.distance-b.distance).find(candidate=>{
  if(committed||candidate.reachable||!context.creaturePositionClear)return true;
  // Do not choose a repair that requires passing through a chassis or wall.
  // A different exposed component (or a later approach) may be accessible.
  const distance=Math.max(0,candidate.gap-1),steps=Math.ceil(distance/5);
  for(let i=1;i<=steps;i++)if(!context.creaturePositionClear(source,source.x+candidate.direction*distance*i/steps,source.y))return false;
  return true;
 })||null;
}
// Give articulation a short tolerance for losing contact, then withdraw rather
// than spending the complete work cycle repairing empty space.
export function tickAssemblerRepairContact(source,dt,context={}){
 if(source.creatureId!=='assembler')return;
 const state=source.creatureState,step=Math.max(0,Math.min(.25,Number.isFinite(dt)?dt:0));
 if(state.attack!=='assemble'||state.phase!=='active'){
  source.repairContactLost=0;if(state.phase!=='recovery')source.repairContactTime=0;return;
 }
 if(typeof context.creatureRepairContact!=='function')return;
 const contact=context.creatureRepairContact(source);
 if(contact?.reachable){source.repairContactTime=(source.repairContactTime||0)+step;source.repairContactLost=0;return;}
 source.repairContactTime=0;source.repairContactLost=(source.repairContactLost||0)+step;
 if(source.repairContactLost<.25-1e-8)return;
 const attack=source.creatureDefinition.attacks.find(a=>a.id==='assemble');
 state.phase='recovery';state.phaseTime=0;state.repairReady=false;state.repairTargetId=null;state.repairComponentId=null;
 source.attackClock=attack.anticipation+attack.active;source.animationClock=0;source.repairContactLost=0;
 state.events.push({type:'attack-window-end'});
}
export function performCreatureRepair(source,enemies,id,context={}){
 if(source.creatureState.repairTargetId!==id||!(source.repairContactTime>=.75))return false;
 const contact=findCreatureRepairTarget(source,enemies,context,true);if(!contact?.reachable)return false;
 const target=enemies.find(e=>e.id===id);if(!target||!repairCreatureComponent(source.creatureState,target.creatureState,contact.componentId))return false;
 target.persist();return true;
}
export function drawCreatureRepair(ctx,source){
 if(source.creatureId!=='assembler'||source.dead||source.creatureState.attack!=='assemble'||source.creatureState.phase!=='active')return;
 const contact=source.context?.creatureRepairContact?.(source);if(!contact?.reachable)return;
 ctx.save();ctx.strokeStyle='#d6d5b2';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(contact.start.x,contact.start.y);ctx.lineTo(contact.target.x,contact.target.y);ctx.stroke();
 ctx.fillStyle='#dbd9b5';ctx.beginPath();ctx.arc(contact.target.x,contact.target.y,2,0,Math.PI*2);ctx.fill();ctx.restore();
}
