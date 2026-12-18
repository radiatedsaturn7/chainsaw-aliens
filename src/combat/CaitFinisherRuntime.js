import {caitFinisher} from './CaitFinishers.js';
export function beginCaitFinish(enemy,finisher){
 const clip=caitFinisher(finisher.id);if(!clip||!enemy.combatDeath)return;
 const d=enemy.combatDeath;
 d.extendedPose={id:clip.id,time:finisher.time,partner:finisher.companion,rob:finisher.player};
 if(clip.id==='cait-head-toss')d.caitProjectile={delay:clip.tossAt-clip.impact,x:finisher.companion?finisher.companion.x-finisher.facing*20:enemy.x,y:finisher.companion?finisher.companion.y-50:enemy.y-45,vx:-finisher.facing*250,vy:-110,age:0,done:false};
 if(clip.id==='cait-high-head-kick')d.caitProjectile={delay:0,x:enemy.x,y:enemy.y-50,vx:finisher.facing*320,vy:-95,age:0,done:false};
 if(clip.wallLaunch)d.caitLaunch={vx:finisher.facing*360,age:0,done:false};
}
function burst(game,x,y,direction){game.spawnEffect?.('green-blood',x,y,{death:true,direction});game.audio?.hit?.();}
// Sweep in short increments: a low frame rate cannot carry a projectile through a wall.
export function tickCaitFinish(enemy,dt,game){
 const d=enemy.combatDeath;if(!d)return;
 const p=d.caitProjectile;
 if(p&&!p.done&&d.time>=p.delay){
  const step=Math.min(Math.max(0,dt),Math.max(0,d.time-p.delay));p.age+=step;
  const dx=p.vx*step,dy=p.vy*step;let hit=false;
  for(let i=1,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/4));i<=n;i++){
   const x=p.x+dx*i/n,y=p.y+dy*i/n;
   if(game.isEnemyPositionClear?.({width:12,height:12},x,y)===false){burst(game,x,y,Math.sign(p.vx));hit=true;break;}
  }
  if(hit){p.done=true;p.hit=true;}else{p.x+=dx;p.y+=dy;p.vy+=300*step;if(p.age>2)p.done=true;}
 }
 const launch=d.caitLaunch;
 if(launch&&!launch.done){
  launch.age+=dt;const dx=launch.vx*dt;
  for(let i=1,n=Math.max(1,Math.ceil(Math.abs(dx)/4));i<=n;i++){
   const x=enemy.x+dx/n;
   if(game.isEnemyPositionClear?.(enemy,x,enemy.y)===false){launch.done=true;launch.hit=true;burst(game,x,enemy.y,Math.sign(dx));enemy.deathTimer=0;d.time=d.duration;return;}
   enemy.x=x;
  }
  if(launch.age>.85){launch.done=true;}
 }
}
