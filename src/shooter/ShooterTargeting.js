import {shotRadiusAtDepth} from './ShotAppearance.js';
import {aimPoint} from './ShooterFlight.js';
import {enemyHitRadius} from './EnemyHandling.js';
import {firePlayer} from './ShooterPowerups.js';

// A sight solution, not guidance: no target selection alters weapon trajectories.
// Constant-velocity prediction assumes the pilot holds the current firing line.
export function computeGunSight(sim,spotFor){
 const speed=sim.laser.speed,candidates=[];
 for(const e of sim.entities){
  if(e.dead||!e.actor||e.rearEntry&&!e.entryComplete)continue;
  const spot=spotFor(e),target=spot||e,v=e.sightVelocity||{x:0,y:0,z:0};
  const closing=speed-v.z,time=(target.z-1)/closing;
  if(target.z<=3||target.z>=145||closing<=0||time<0||time>1.5)continue;
  const depth=target.z+v.z*time;if(depth<=1||depth>=149)continue;
  const ray=aimPoint(sim.player,depth);
  const point={x:ray.x-v.x*time,y:ray.y-v.y*time,z:target.z};
  const miss=Math.hypot(point.x-target.x,point.y-target.y),window=2+target.z*.08;
  if(miss>window)continue;
  candidates.push({entity:e,target,point,time,depth,miss,spot,score:miss/window-(sim.gunSight?.entity===e ? .18 : 0)});
 }
 candidates.sort((a,b)=>a.score-b.score||a.target.z-b.target.z);
 const chosen=candidates[0];if(!chosen)return null;
 // Use the actual primary weapon patterns, including twin offsets and wide beams.
 const probe={...sim,shots:[],power:{...sim.power,missile:0,drones:[]},sound(){}};
 firePlayer(probe);
 const radius=chosen.spot?.radius??enemyHitRadius(chosen.entity.actor);
 chosen.aligned=(!chosen.spot||chosen.spot.open)&&probe.shots.some(s=>{
  const t=(chosen.depth-1)/s.vz;
  let x=s.x+s.vx*t,y=s.y+s.vy*t;
  if(s.kind==='cyclone'){const a=chosen.depth*.22+(s.phase||0);x+=Math.sin(a)*.6;y+=Math.cos(a)*.6;}
  const v=chosen.entity.sightVelocity||{x:0,y:0};
  // A nearer hull or closed shield can intercept this stream first.
  for(const e of sim.entities){
   if(e===chosen.entity||e.dead||!['enemy','asteroid'].includes(e.type))continue;
   const spot=spotFor(e),v=e.sightVelocity||{x:0,y:0,z:0},t=((spot?.z??e.z)-1)/(s.vz-v.z);
   if(t<=0||t>=chosen.time)continue;
   const hit=Math.hypot(s.x+s.vx*t-e.x-v.x*t,s.y+s.vy*t-e.y-v.y*t)<(e.actor?enemyHitRadius(e.actor):.85)+shotRadiusAtDepth(s,1+s.vz*t);
   if(hit&&(!s.pierce||spot&&(!spot.open||Math.hypot(s.x+s.vx*t-spot.x-v.x*t,s.y+s.vy*t-spot.y-v.y*t)>spot.radius+shotRadiusAtDepth(s,1+s.vz*t))))return false;
  }
  return Math.hypot(x-chosen.target.x-v.x*chosen.time,y-chosen.target.y-v.y*chosen.time)<radius+shotRadiusAtDepth(s,chosen.depth);
 });
 return chosen;
}

export function drawGunSight(ctx,sim,project){
 const sight=sim.gunSight,p=project(sight?.point||aimPoint(sim.player,48));
 if(sight){
  const target=project(sight.target);
  if(target.visible){
   const size=Math.max(6,Math.min(16,(sight.spot?.radius??enemyHitRadius(sight.entity.actor))*target.scale+3));
   ctx.strokeStyle=sight.spot&&!sight.spot.open?'#83aaff99':'#b8d7e080';ctx.lineWidth=.8;ctx.beginPath();
   for(const x of [-1,1])for(const y of [-1,1]){ctx.moveTo(target.x+x*(size-3),target.y+y*size);ctx.lineTo(target.x+x*size,target.y+y*size);ctx.lineTo(target.x+x*size,target.y+y*(size-3));}ctx.stroke();
  }
 }
 if(!p.visible)return;
 ctx.strokeStyle=sim.hitConfirm>0?'#ffe69c':sight?.aligned?'#8dffc7':'#ceeaf0aa';ctx.fillStyle=ctx.strokeStyle;ctx.lineWidth=1;
 ctx.beginPath();ctx.arc(p.x,p.y,sight?.aligned?5:4,0,Math.PI*2);ctx.stroke();ctx.fillRect(p.x-.75,p.y-.75,1.5,1.5);
 if(sight?.aligned){ctx.beginPath();ctx.moveTo(p.x-8,p.y);ctx.lineTo(p.x-6,p.y);ctx.moveTo(p.x+6,p.y);ctx.lineTo(p.x+8,p.y);ctx.stroke();}
}
