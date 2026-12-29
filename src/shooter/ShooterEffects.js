import {isSurfaceEnemy} from './SurfaceEnemies.js';
// Cosmetic state stays separate from live enemies: wrecks cannot shoot or score twice.
export function effectSeed(value){let seed=0;for(const c of String(value))seed=(seed*31+c.charCodeAt(0))>>>0;return seed;}
export function emitEffect(sim,type,point,{size=1,damage=0}={}){
  if(type==='explosion')sim.sound?.('explosion',point.x);
  sim.effects.push({type,x:point.x,y:point.y,z:point.z,age:0,life:type==='explosion'?.85:type==='smoke'? .8:.4,size,damage,seed:sim.effectSerial++});
  if(sim.effects.length>240)sim.effects.splice(0,sim.effects.length-240);
}
export function destroyShip(sim,entity){
  if(isSurfaceEnemy(entity)){emitEffect(sim,'explosion',entity,{size:2});for(let i=0;i<4;i++)emitEffect(sim,'smoke',{...entity,x:entity.x+(i-1.5)*.3},{size:.9});return;}
  const seed=effectSeed(entity.id||entity.actorRef||sim.effectSerial),side=seed%2?1:-1;
  sim.wrecks.push({...entity,dying:true,deathAge:0,deathDuration:entity.actor.boss?2.3:1.15+(seed%5)*.12,spin:side*(2.2+(seed%7)*.3),drift:side*(.6+(seed%3)*.4),fallSpeed:.7,smokeIn:0,deathYaw:entity.forward?0:Math.PI});
  if(sim.wrecks.length>64){const oldest=sim.wrecks.shift();emitEffect(sim,'explosion',oldest,{size:oldest.actor.boss?4:1.5});}
}
export function updateEffects(sim,dt){
  sim.muzzleFlash=Math.max(0,sim.muzzleFlash-dt);sim.hitConfirm=Math.max(0,sim.hitConfirm-dt);
  for(const fx of sim.effects){fx.age+=dt;if(fx.type==='contrail'||fx.type==='player-flame'){fx.z-=dt*18;if(fx.type==='player-flame')fx.y-=dt*.4;}}
  sim.effects=sim.effects.filter(fx=>fx.age<fx.life);
  for(const e of sim.entities){e.hitFlash=Math.max(0,(e.hitFlash||0)-dt);e.damageVisible=Math.max(0,(e.damageVisible||0)-dt);
    if(e.actor&&e.health<e.actor.health*.5&&!e.dead){e.smokeIn=(e.smokeIn||0)-dt;if(e.smokeIn<=0){emitEffect(sim,'smoke',e,{size:e.actor.boss?1.3:.5});e.smokeIn=.16;}}
  }
  for(const wreck of sim.wrecks){wreck.deathAge+=dt;wreck.age+=dt;wreck.x+=wreck.drift*dt;wreck.fallSpeed+=5*dt;wreck.y+=wreck.fallSpeed*dt;wreck.z-=(sim.railSpeed??sim.level.speed)*.28*dt;wreck.smokeIn-=dt;if(sim.level.world!=='space'&&wreck.y>=5.2){wreck.y=5.2;wreck.deathDuration=wreck.deathAge;}
    if(wreck.smokeIn<=0){emitEffect(sim,'smoke',wreck,{size:wreck.actor.boss?2:.8});wreck.smokeIn=.07;}
    if(wreck.deathAge>=wreck.deathDuration)emitEffect(sim,'explosion',wreck,{size:wreck.actor.boss?4:1.6});
  }
  sim.wrecks=sim.wrecks.filter(w=>w.deathAge<w.deathDuration);
}
