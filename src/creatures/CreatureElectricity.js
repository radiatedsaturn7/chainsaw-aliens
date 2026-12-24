import {creatureSocketPoint,streamTouchesRect} from './CreatureContacts.js';
import {beginCreatureReaction} from '../characters/CreatureReactions.js';
export function tickCreatureElectricity(source,window,dt,player,context={}){
 window.electricity=null;
 if(window.attack!=='discharge'||source.creatureId!=='employee'||source.dead||source.creatureState.components.cables.failed||source.creatureState.components.power.failed)return;
 const start=creatureSocketPoint(source.inspectionModel,source.getModelSceneVisual(),source.inspectionModel.emissionSockets?.electricity);if(!start)return;
 const target={x:start.x+(source.facing<0?-1:1)*window.range,y:start.y};
 const end=context.clipCreatureBeam?.(start,target)||target;
 window.electricity={start,end};window.electricityTime=(window.electricityTime||0)+Math.max(0,dt);
 if(window.hit||player.dead||Math.hypot(end.x-start.x,end.y-start.y)<.1)return;
 const box=context.playerCreatureHurtbox?.()||player.rect||{x:player.x-11,y:player.y-17,w:22,h:34};
 // The electrical core is four pixels wide. Check cover at the nearest body
 // point too, so expansion around the ray cannot leak through a wall endpoint.
 if(!streamTouchesRect([start,end],2,box))return;
 const point={x:Math.max(box.x,Math.min(box.x+box.w,start.x)),y:Math.max(box.y,Math.min(box.y+box.h,start.y))};
 const visible=context.clipCreatureBeam?.(start,point)||point;
 if(Math.hypot(visible.x-point.x,visible.y-point.y)>.01)return;
 window.hit=true;if(window.damage>0){player.takeDamage?.(window.damage);beginCreatureReaction(player,'impact');}
 context.creatureCue?.(source.creatureId,'discharge-contact',source.x);
}
export function drawCreatureElectricity(ctx,source){
 const window=source.window,bolt=window?.electricity;if(!bolt)return;
 const {start,end}=bolt,dx=end.x-start.x,dy=end.y-start.y,length=Math.hypot(dx,dy);if(length<.1)return;
 ctx.save();ctx.strokeStyle='#c3dce2';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(start.x,start.y);
 const count=Math.max(2,Math.ceil(length/7));
 for(let i=1;i<count;i++){const t=i/count,jitter=Math.sin(i*7.1+(window.electricityTime||0)*28)*1.5;ctx.lineTo(start.x+dx*t-dy/length*jitter,start.y+dy*t+dx/length*jitter);}
 ctx.lineTo(end.x,end.y);ctx.stroke();ctx.strokeStyle='#f0f4df';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(start.x,start.y);ctx.lineTo(end.x,end.y);ctx.stroke();ctx.restore();
}
