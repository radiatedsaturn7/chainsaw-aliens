import {shipModel} from './ShipGeometry.js';
// Keep visual size and hit geometry in agreement. Boss scale/weak-spot layout is fixed.
export const enemyScale=actor=>actor?.boss?1.8:(actor?.size??1.05);
export const enemyHitRadius=actor=>actor?.boss?6.5:.85*enemyScale(actor)/.65;
export function enemyMotionStep(enemy,dt){
  if(!enemy.actor)return dt;
  if(enemy.aimRemaining>0){enemy.aimRemaining=Math.max(0,enemy.aimRemaining-dt);return 0;}
  return dt*(enemy.actor.boss?1:enemy.actor.flightSpeed??.65);
}
export function startEnemyAim(enemy,oldZ){
  if(!enemy.actor||enemy.actor.boss||enemy.hasAimed||enemy.z>40||enemy.z<=8||enemy.z>=oldZ||enemy.rearEntry&&!enemy.entryComplete)return;
  enemy.hasAimed=true;enemy.aimRemaining=enemy.actor.aimPause??2.4;
  enemy.fire=enemy.rearEntry?Math.max(1.6,enemy.actor.fireDelay??1.6):enemy.actor.fireDelay??1.6;
}

// Rear arrivals are scenery-like flybys until safely ahead of the flight box.
export function entryClearance(actor,ship){
  return 10+enemyScale(actor)*shipModel(ship).vertices.reduce((radius,v)=>Math.max(radius,Math.hypot(...v.position)),1);
}
export function constrainEnemyEntry(e){
  if(!e.actor)return;
  if(e.z<0&&!e.hasAimed)e.rearEntry=true;
  if(!e.rearEntry||e.entryComplete)return;
  const t=Math.max(0,Math.min(1,(e.z-20)/20)),blend=t*t*(3-2*t);
  const side=e.entrySide||1,outer=e.entryClearance??10+enemyHitRadius(e.actor);
  e.x=side*outer*(1-blend)+e.x*blend;
  if(t>=1)e.entryComplete=true;
}
