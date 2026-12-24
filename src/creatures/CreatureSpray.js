import {creatureSocketPoint} from './CreatureContacts.js';
import {beginCreatureReaction} from '../characters/CreatureReactions.js';
export const isCreatureSpray=id=>id==='suppress'||id==='pressure-blast';
export function sprayTouches(spray,box,context={}){
 const x=Math.max(box.x,Math.min(box.x+box.w,spray.x)),y=Math.max(box.y,Math.min(box.y+box.h,spray.y));
 const dx=(x-spray.x)*spray.direction,dy=Math.abs(y-spray.y);
 if(dx<0||Math.hypot(dx,dy)>spray.radius||dy>1+dx*Math.tan(.25))return false;
 const end=context.clipCreatureBeam?.({x:spray.x,y:spray.y},{x,y})||{x,y};
 return Math.hypot(end.x-x,end.y-y)<.1;
}
export function tickCreatureSpray(source,window,dt,player,context={}){
 if(!isCreatureSpray(window.attack)||source.creatureState.components.nozzle?.failed){window.spray=null;return;}
 const direction=source.facing<0?-1:1;
 const boxes=source.componentRects().filter(r=>r.component==='nozzle');
 if(!boxes.length)return;
 const tip=boxes.reduce((a,b)=>direction>0?(a.x+a.w>b.x+b.w?a:b):(a.x<b.x?a:b));
 window.sprayElapsed=(window.sprayElapsed||0)+Math.max(0,Math.min(.25,dt));
 const socket=creatureSocketPoint(source.inspectionModel,source.getModelSceneVisual?.(),source.inspectionModel?.emissionSockets?.spray);
 const spray=window.spray={x:socket?.x??(direction>0?tip.x+tip.w-1:tip.x+1),y:socket?.y??(tip.y+tip.h/2),direction,radius:window.range*Math.min(1,window.sprayElapsed/.18),rays:[]};
 for(let i=0;i<=8;i++){
  const angle=(i/8-.5)*.5,target={x:spray.x+direction*Math.cos(angle)*spray.radius,y:spray.y+Math.sin(angle)*spray.radius};
  spray.rays.push(context.clipCreatureBeam?.({x:spray.x,y:spray.y},target)||target);
 }
 if(window.attack==='suppress')context.suppressCreatureFire?.(source,spray);
 const box=context.playerCreatureHurtbox?.()||player.rect||{x:player.x-11,y:player.y-17,w:22,h:34};
 if(player.dead||!sprayTouches(spray,box,context))return;
 if(!window.hit){window.hit=true;player.takeDamage?.(window.damage);beginCreatureReaction(player,'impact');}
 if(window.attack==='pressure-blast'){
  const distance=100*Math.max(0,Math.min(.25,dt)),steps=Math.max(1,Math.ceil(distance/2));
  for(let i=0;i<steps;i++){const x=player.x+direction*distance/steps;if(context.playerPositionClear?.(x,player.y)===false)break;player.x=x;}
 }
}
export function suppressWithSpray(source,spray,heatFields,enemies,context={}){
 for(const [key,field] of heatFields||[])if(sprayTouches(spray,{x:field.x,y:field.y,w:0,h:0},context))heatFields.delete(key);
 for(const enemy of enemies||[]){
  if(enemy===source||!enemy.creatureState||enemy.dead)continue;
  if(Math.hypot(enemy.x-spray.x,enemy.y-spray.y)>spray.radius+Math.max(enemy.width||0,enemy.height||0))continue;
  const contacts=enemy.componentRects?.().filter(box=>sprayTouches(spray,box,context))||[];
  for(const box of contacts){const component=enemy.creatureState.components[box.component];if(component){component.heat=0;enemy.flameSuppressedComponents ||= {};enemy.flameSuppressedComponents[box.component]=.75;}}

 }
}
export function tickCreatureSuppression(entity,dt){
 const timers=entity.flameSuppressedComponents;if(!timers)return;
 const step=Math.max(0,Number.isFinite(dt)?dt:0);
 for(const id of Object.keys(timers)){timers[id]=Math.max(0,timers[id]-step);if(timers[id]===0)delete timers[id];}
}
export function drawCreatureSpray(ctx,entity){
 const spray=entity.window?.spray;if(!spray)return;
 ctx.save();ctx.fillStyle='rgba(185,218,224,.18)';ctx.strokeStyle='rgba(210,235,238,.55)';ctx.lineWidth=1;
 ctx.beginPath();ctx.moveTo(spray.x,spray.y);for(const p of spray.rays)ctx.lineTo(p.x,p.y);ctx.closePath();ctx.fill();
 for(const p of spray.rays){ctx.beginPath();ctx.moveTo(spray.x,spray.y);ctx.lineTo(p.x,p.y);ctx.stroke();}ctx.restore();
}

// Thermal targeting is separate from player visibility. A reachable burning
// machine can distract the Extinguisher, but a wall cannot be sensed through.
export function extinguisherFireTarget(source,player,heatFields,enemies,context={}){
 if(source.creatureId!=='extinguisher'||source.dead||source.creatureState.components.nozzle.failed)return null;
 const origin=creatureSocketPoint(source.inspectionModel,source.getModelSceneVisual?.(),source.inspectionModel?.emissionSockets?.spray)||{x:source.x,y:source.y};
 const candidates=[];
 if(context.playerFlameActive?.()&&!player.dead){
  const box=context.playerCreatureHurtbox?.()||player.rect||{x:player.x-11,y:player.y-17,w:22,h:34};
  candidates.push({x:player.x,y:Math.max(box.y,Math.min(box.y+box.h,origin.y)),kind:'flamethrower'});
 }
 for(const field of heatFields?.values?.()||[])if(field.heat>.05)candidates.push({x:field.x,y:field.y,kind:'heat-field'});
 for(const enemy of enemies||[]){
  if(enemy===source||enemy.dead||!enemy.creatureState)continue;
  if(Math.hypot(enemy.x-source.x,enemy.y-source.y)>450||!Object.values(enemy.creatureState.components).some(c=>c.heat>.1))continue;
  for(const box of enemy.componentRects?.()||[]){
   if(!(enemy.creatureState.components[box.component]?.heat>.1))continue;
   candidates.push({x:box.x+box.w/2,y:Math.max(box.y,Math.min(box.y+box.h,origin.y)),kind:'heated-component',owner:enemy.id});
  }
 }
 return candidates.map(target=>({...target,distance:Math.hypot(target.x-origin.x,target.y-origin.y),direction:Math.sign(target.x-source.x)||source.facing}))
  .filter(target=>{
   if(!Number.isFinite(target.distance)||target.distance>360)return false;
   // Do not chase unreachable flames on another floor. Current nozzle pitch
   // supports this horizontal cone; other-height navigation remains authored.
   if(Math.abs(target.y-origin.y)>Math.min(170*Math.sin(.25),1+Math.abs(target.x-origin.x)*Math.tan(.25)))return false;
   const end=context.clipCreatureBeam?.(origin,target)||target;
   return Math.hypot(end.x-target.x,end.y-target.y)<.1;
  }).sort((a,b)=>a.distance-b.distance)[0]||null;
}
