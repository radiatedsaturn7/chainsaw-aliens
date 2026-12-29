import {sampleFinisher} from './CombatChoreography.js';
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
export function teamPosition(f,time){
 const pose=sampleFinisher(f.id,time,'companion'),blend=ease(time/.45);
 return {x:f.companionX+(f.originX+f.facing*pose.enemy[0]*85-f.companionX)*blend,y:f.companionY-pose.enemy[1]*85};
}
export function eligibleTeamPartner(game,clip){
 if(!clip.companion)return null;
 const c=game.friendlyCompanion,p=game.player;
 if(!c||c.dead||c.health<=0||c.finisherLocked||c.creatureRestraint||c.combatAnimation||c.onGround===false)return null;
 const behind=(p.x-c.x)*p.facing;
 if(behind<18||behind>145||Math.abs(c.y-p.y)>24)return null;
 const f={id:clip.id,originX:p.x,originY:p.y,facing:p.facing,companionX:c.x,companionY:c.y};
 for(let t=0;t<=clip.duration+.001;t+=1/30){const pos=teamPosition(f,t);if(game.isPlayerPositionClear?.(pos.x,pos.y)===false)return null;}
 return c;
}
export function tickTeamPartner(game,f){
 const c=f.companion;if(!c)return true;
 if(game.friendlyCompanion!==c||c.dead||c.creatureRestraint)return false;
 const pos=teamPosition(f,f.time),steps=Math.max(1,Math.ceil(Math.hypot(pos.x-c.x,pos.y-c.y)/4));
 for(let i=1;i<=steps;i++)if(game.isPlayerPositionClear?.(c.x+(pos.x-c.x)*i/steps,c.y+(pos.y-c.y)*i/steps)===false)return false;
 c.x=pos.x;c.y=pos.y;c.vx=c.vy=0;c.facing=f.facing;c.combatAnimation={id:f.id,time:f.time,role:'companion'};c.finisherLocked=true;c.finisherUnarmed=true;
 return true;
}
export function releaseTeamPartner(f){
 const c=f?.companion;if(!c)return;c.finisherLocked=false;c.finisherUnarmed=false;c.combatAnimation=null;c.vx=c.vy=0;c.onGround=false;
}
