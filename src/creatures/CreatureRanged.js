import {creatureSocketPoint} from './CreatureContacts.js';
// Release once at the attack event. Aim is committed at release; scrap never
// homes toward Rob after he jumps or moves away.
const profiles={eject:{component:'chamber',socket:'scrap-outlet',speed:230,gravity:340,radius:7},'launch-scrap':{component:'arm-right',socket:'scrap-launcher',speed:280,gravity:260,radius:6}};
export const isCreatureProjectileAttack=id=>!!profiles[id];
export function launchCreatureScrap(entity,event,player,context){
 const profile=profiles[event.attack];if(!profile||!context.spawnProjectile)return false;
 const boxes=entity.componentRects().filter(r=>r.component===profile.component);
 if(!boxes.length||entity.creatureState.components[profile.component]?.failed)return false;
 const box=boxes.reduce((a,b)=>a.w*a.h>b.w*b.h?a:b),direction=entity.facing<0?-1:1;
 const socket=profile.socket&&entity.interactionSockets?.[profile.socket],outlet=socket&&creatureSocketPoint(entity.inspectionModel,entity.getModelSceneVisual(),socket);
 const x=outlet?outlet.x+direction*profile.radius:direction<0?box.x-profile.radius:box.x+box.w+profile.radius,y=outlet?outlet.y:box.y+box.h/2;
 const target=context.playerCreatureHurtbox?.()||player.rect||{x:player.x-11,y:player.y-17,w:22,h:34};
 const flight=Math.max(.15,Math.min(event.range,Math.abs(target.x+target.w/2-x))/profile.speed);
 const vy=(target.y+target.h/2-y-.5*profile.gravity*flight*flight)/flight;
 context.spawnProjectile(x,y,direction*profile.speed,Math.max(-350,Math.min(350,vy)),event.damage,{creatureScrap:true,gravity:profile.gravity,radius:profile.radius,life:1.8});
 return true;
}
const touches=(x,y,r,b)=>x+r>=b.x&&x-r<=b.x+b.w&&y+r>=b.y&&y-r<=b.y+b.h;
// Short swept steps prevent fast debris skipping either a thin wall or Rob.
// Terrain resolves first, so cover protects the player even at a wall boundary.
export function stepCreatureScrap(projectile,dt,world,abilities,player,hurtbox){
 const time=Math.max(0,Math.min(.25,Number.isFinite(dt)?dt:0));
 const travel=(Math.hypot(projectile.vx,projectile.vy)+Math.abs(projectile.gravity)*time)*time;
 const steps=Math.max(1,Math.ceil(travel/3));
 for(let i=0;i<steps&&!projectile.dead;i++){
  projectile.update(time/steps);if(projectile.dead)break;
  const {x,y,radius:r}=projectile,t=world.tileSize;
  for(let tx=Math.floor((x-r)/t);tx<=Math.floor((x+r)/t)&&!projectile.dead;tx++)for(let ty=Math.floor((y-r)/t);ty<=Math.floor((y+r)/t);ty++)if(world.isSolid(tx,ty,abilities)){projectile.dead=true;break;}
  if(!projectile.dead&&touches(x,y,r,hurtbox)){projectile.dead=true;player.takeDamage(projectile.damage);}
 }
}
