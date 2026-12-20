import {applyStageControl} from './StageTriggers.js';
import {isSurfaceEnemy,placeSurfaceEnemy,surfaceRoll} from './SurfaceEnemies.js';
import {computeGunSight} from './ShooterTargeting.js';
import {createPowerState,collectCapsule,equipPower,dropCapsule,absorbPowerDamage,updatePower,firePlayer,steerPowerShot} from './ShooterPowerups.js';
import {enemyScale,enemyHitRadius,enemyMotionStep,startEnemyAim,constrainEnemyEntry,entryClearance} from './EnemyHandling.js';
import {emitEffect,destroyShip,updateEffects} from './ShooterEffects.js';
import {updateFlightFX} from './ShooterFlightFX.js';
import {aimPoint,updatePlayerFlight} from './ShooterFlight.js';
import {clamp,normalizeLevel,resolveShooterAssets} from './shooterData.js';

export function sampleRoute(route,age){
  if(age<=route[0].time)return {...route[0]};
  const end=route.at(-1);if(age>=end.time)return {...end};
  const i=route.findIndex(p=>p.time>age),a=route[i-1],b=route[i],t=(age-a.time)/(b.time-a.time),u=t*t*(3-2*t);
  return {x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,z:a.z+(b.z-a.z)*u};
}
export function weakSpot(e){
  if(!e.actor?.weakSpot)return null;
  const phase=e.actor.boss?Math.min(2,Math.floor((1-e.health/e.actor.health)*3+.00001)):0;
  const cycle=e.actor.weakCycle,open=e.age%cycle>=cycle-Math.min(cycle-.3,e.actor.weakOpen);
  const offset=e.actor.boss?[-2.5,2.5,0][phase]:0,roll=isSurfaceEnemy(e)?surfaceRoll(e):0;
  return {x:e.x+Math.cos(roll)*offset,y:e.y+Math.sin(roll)*offset,z:e.z-(e.actor.boss?6.8:2.6*enemyScale(e.actor)),radius:e.actor.boss?1:.55*enemyScale(e.actor)/.65,open,phase,label:e.actor.boss?['LEFT GENERATOR','RIGHT GENERATOR','CORE'][phase]:'REACTOR'};
}
export class ShooterSimulation {
  constructor(level,assets=resolveShooterAssets(level)){
    this.level=normalizeLevel(structuredClone(level));this.assets=structuredClone(assets);this.ship=this.assets.ships[this.level.shipRef];
    this.timeScale=1;this.railSpeed=this.level.speed;
    this.laser=this.assets.weapons[this.ship.weaponRef];this.bomb=this.assets.weapons[this.ship.bombRef];
    this.player={x:0,y:0,z:0,vx:0,vy:0,aimX:0,aimY:0,bank:0,pitch:0,yaw:0,health:this.ship.health};this.power=createPowerState();this.time=0;this.timeline=0;this.distance=0;this.score=0;this.nextEvent=0;this.entities=[];this.mounts=[];this.shots=[];this.effects=[];this.wrecks=[];this.sounds=[];this.effectSerial=0;this.muzzleFlash=0;this.hitConfirm=0;this.cooldown=0;this.invulnerable=0;this.flash=0;this.status='playing';this.powerHeld=false;this.bossDefeated=false;
  }
  update(dt,input={}) {if(this.status!=='playing'||this.pendingTravel)return;let remaining=clamp(Number(dt)||0,0,.25);while(remaining>0){const realStep=Math.min(remaining,1/(60*this.timeScale));this.step(realStep*this.timeScale,input);remaining-=realStep;if(this.status!=='playing'||this.pendingTravel)break;}}
  sound(kind,x=0){this.sounds.push({kind,x});if(this.sounds.length>64)this.sounds.shift();}
  damagePlayer(amount,source='collision'){if(this.invulnerable>0)return;amount=absorbPowerDamage(this,amount,source);if(amount<=0){this.invulnerable=.12;return;}this.sound('hurt');this.player.health=Math.max(0,this.player.health-amount);this.invulnerable=.65;if(!this.player.health)this.status='lost';}
  hit(e,damage,point=null){
    if(e.dead)return false;
    const spot=weakSpot(e);
    if(spot){if(!spot.open||point&&Math.hypot(point.x-spot.x,point.y-spot.y)>spot.radius){emitEffect(this,'shield',{x:point?.x??spot.x,y:point?.y??spot.y,z:spot.z});this.sound('shield',e.x);return false;}
      // A blast cannot skip a generator phase; every stage must be opened and aimed at.
      if(e.actor.boss)damage=Math.min(damage,e.health-e.actor.health*(2-spot.phase)/3);
    }
    this.sound('hit',e.x);const applied=Math.min(e.health,damage);e.health-=damage;e.hitFlash=.16;e.damageVisible=1.6;this.hitConfirm=.18;emitEffect(this,'hit',{x:point?.x??e.x,y:point?.y??e.y,z:spot?.z??e.z},{damage:Math.ceil(applied),size:e.actor?.boss?1.5:1});if(e.health<=.00001){e.dead=true;this.score+=e.actor?.score||0;if(e.actor){destroyShip(this,e);dropCapsule(this,e);}else emitEffect(this,'explosion',e);if(e.actor?.boss)this.bossDefeated=true;}return true;
  }
  fireEnemy(e){
    if(isSurfaceEnemy(e))this.sound('turret',e.x);
    const w=this.assets.weapons[e.actor.weaponRef],travel=Math.max(.3,e.z/w.speed),p=this.player;
    const fire=(ox,oy)=>this.shots.push({x:e.x,y:e.y,z:e.z,vx:(p.x+ox-e.x)/travel,vy:(p.y+oy-e.y)/travel,vz:-w.speed,enemy:true,damage:w.damage});
    const phase=weakSpot(e)?.phase||0,pattern=e.actor.boss&&phase===2?'ring':e.actor.attack;
    if(pattern==='spread')for(const x of [-2,0,2])fire(x,0);
    else if(pattern==='ring')for(let i=0;i<8;i++)fire(Math.cos(i*Math.PI/4)*2.6,Math.sin(i*Math.PI/4)*2.6);
    else fire(0,0);
    e.fire=pattern==='burst'&&(e.burst=(e.burst||0)+1)%3? .16:e.actor.fireInterval;
  }
  step(dt,input){
    updateEffects(this,dt);this.time+=dt;this.distance+=dt*this.railSpeed;
    this.bossActive=this.entities.some(e=>e.actor?.boss&&!e.dead);
    if(!this.bossActive)this.timeline+=dt;
    this.cooldown-=dt;this.invulnerable-=dt;this.flash=Math.max(0,this.flash-dt);
    const p=this.player;updatePlayerFlight(p,input,this.ship.speed*(1+this.power.speed*.18),dt);updatePower(this,dt);updateFlightFX(this,dt);
    while(!this.bossActive&&this.nextEvent<this.level.events.length&&this.level.events[this.nextEvent].time<=this.timeline){
      const e=this.level.events[this.nextEvent++],actor=e.type==='enemy'?this.assets.actors[e.actorRef]:null;
      if(e.type==='control'){applyStageControl(this,e.control);if(this.status!=='playing')return;continue;}
      if(e.type==='travel'){this.pendingTravel=structuredClone(e.destination);return;}
      const route=e.route?.length>=2?e.route:actor?.route?.length>=2?actor.route:[];
      this.entities.push({...e,red:e.red??actor?.red,route,baseX:e.x,baseY:e.y,z:actor&&(e.surface??actor.surface??'air')!=='air'?110:route.length>=2?route[0].z:actor?.movement==='overtake'?-10:e.type==='powerup'?55:110,age:0,flightAge:0,entryClearance:actor?entryClearance(actor,this.assets.ships[actor.shipRef]):0,entrySide:e.x<0?-1:e.x>0?1:this.nextEvent%2?1:-1,rearEntry:actor&&((route.length>=2?route[0].z:actor.movement==='overtake'?-10:110)<0),actor,health:actor?actor.health:40,fire:actor?.fireDelay??1.6});
      const spawned=this.entities.at(-1);if(isSurfaceEnemy(spawned)){placeSurfaceEnemy(spawned);this.mounts.push({surface:spawned.surface??actor.surface,x:spawned.x,y:spawned.y,z:spawned.z,size:actor.boss?1.8:actor.size,enemy:spawned});}
      if(actor?.boss)this.bossActive=true;
    }
    for(const mount of this.mounts){mount.z-=this.railSpeed*dt;if(mount.enemy.actor.boss&&!mount.enemy.dead)mount.z=Math.max(36,mount.z);}this.mounts=this.mounts.filter(m=>m.z> -24);
    if(input.powerup&&!this.powerHeld)equipPower(this);this.powerHeld=Boolean(input.powerup);
    if(input.shoot&&this.cooldown<=0)firePlayer(this);
    for(const e of this.entities){
      if(e.dead)continue;
      if(e.type==='scenery'){e.age+=dt;e.z-=this.railSpeed*dt;if(e.z < -24)e.dead=true;continue;}
      if(e.type==='powerup'){e.age+=dt;e.z-=Math.min(12,this.railSpeed)*dt;if(e.z<18&&Math.hypot(e.x-p.x,e.y-p.y)<4){const k=1-Math.exp(-dt*3);e.x+=(p.x-e.x)*k;e.y+=(p.y-e.y)*k;}if(e.z<=2&&Math.hypot(e.x-p.x,e.y-p.y)<1.8){collectCapsule(this);e.dead=true;}if(e.z< -4)e.dead=true;continue;}
      e.prevX=e.x;e.prevY=e.y;e.prevZ=e.z;e.age+=dt;const oldX=e.x,oldZ=e.z,motionDt=enemyMotionStep(e,dt);e.flightAge=(e.flightAge||0)+motionDt;
      if(isSurfaceEnemy(e)){e.z-=this.railSpeed*dt;placeSurfaceEnemy(e);}
      else if(motionDt>0){
      if(e.route?.length>=2){const pos=sampleRoute(e.route,e.flightAge);e.x=e.baseX+pos.x;e.y=e.baseY+pos.y;e.z=pos.z;if(e.flightAge>e.route.at(-1).time)e.z-=this.railSpeed*(e.flightAge-e.route.at(-1).time);}
      else if(e.actor?.movement==='overtake'&&!e.actor.boss){const t=e.flightAge;e.z=t<3?-10+t*26:68-(t-3)*this.railSpeed*.65;e.x=e.baseX+Math.sin(t*1.1)*2;e.y=e.baseY+Math.sin(t*1.5)*1.4;}
      else {e.z-=this.railSpeed*motionDt;if(e.actor){const move=e.actor.boss?'weave':e.actor.movement;e.x=e.baseX+(move==='straight'?0:Math.sin(e.flightAge*(move==='swoop'?2:1.2))*(e.actor.boss?1.2:1.8));e.y=e.baseY+(['swoop','barrel-roll'].includes(move)?Math.sin(e.flightAge*1.5)*1.5:e.actor.boss?Math.sin(e.flightAge*.7)*1.2:0);if(move==='pincer')e.x=e.baseX+(e.baseX>0?-1:1)*Math.sin(Math.min(Math.PI,e.flightAge*.7))*4;}}
      }
      if(e.actor?.boss)e.z=Math.max(36,e.z);
      // Forward combat stays inside the player's reachable lane, including route offsets.
      if(e.actor&&!isSurfaceEnemy(e)){e.x=clamp(e.x,e.actor.boss?-2.7:-4.8,e.actor.boss?2.7:4.8);e.y=clamp(e.y,-2.8,2.8);}
      if(e.rearEntry&&!e.passSound&&oldZ<8&&e.z>=8){this.sound('flyby',e.x);e.passSound=true;}
      if(!isSurfaceEnemy(e)){constrainEnemyEntry(e);startEnemyAim(e,oldZ);}
      e.sightVelocity={x:(e.x-e.prevX)/dt,y:(e.y-e.prevY)/dt,z:(e.z-e.prevZ)/dt};
      e.forward=e.z>oldZ;e.bank=clamp((e.x-oldX)/dt*-.12,-.6,.6);if(e.actor?.movement==='barrel-roll')e.bank=e.flightAge*3;
      if(e.actor&&(!e.rearEntry||e.entryComplete)&&(e.actor.boss||e.hasAimed)&&e.z>8&&e.z<(isSurfaceEnemy(e)?85:55)){e.fire-=dt;if(e.fire<=0)this.fireEnemy(e);}
      if(e.actor){
        if(!isSurfaceEnemy(e)&&(!e.rearEntry||e.hasAimed)&&oldZ>1&&e.z<=1&&Math.hypot(e.x-p.x,e.y-p.y)<1.2){this.damagePlayer(25);e.dead=true;destroyShip(this,e);}
        // Keep flybys alive until safely behind the chase camera.
        if(e.z<-24)e.dead=true;
      }else if(e.z<=1){if(Math.hypot(e.x-p.x,e.y-p.y)<1.2){if(e.type==='health')p.health=Math.min(this.ship.health,p.health+35);else this.damagePlayer(25);}e.dead=true;}

    }
    for(const s of this.shots){steerPowerShot(this,s,dt,weakSpot);const old=s.z,oldX=s.x,oldY=s.y;s.z+=s.vz*dt;s.x+=(s.vx||0)*dt;s.y+=(s.vy||0)*dt;
      const at=z=>{const t=clamp((z-old)/(s.z-old||1),0,1);return {x:oldX+(s.x-oldX)*t,y:oldY+(s.y-oldY)*t};};
      if(s.enemy){
        const guard=this.power.shield>0&&this.ship.upgrades.shield==='rotate',point=at(guard?4:0),radius=guard?1.8:this.power.shield>0&&this.ship.upgrades.shield==='reduce'?.35:.65;
        if(old>=(guard?4:0)&&s.z<=(guard?4:0)&&Math.hypot(point.x-p.x,point.y-p.y)<radius){this.damagePlayer(s.damage,'bullet');s.dead=true;}
      }
      else {
        // Sweep relative to each moving target, then resolve the nearest impact.
        // Array/event order must not let a distant shield swallow a closer hit.
        const impacts=[];
        for(const e of this.entities){
          if(e.dead||s.hitTargets?.includes(e)||!['enemy','asteroid'].includes(e.type))continue;
          const spot=weakSpot(e),offset=(spot?.z??e.z)-e.z,prevZ=(e.prevZ??e.z)+offset;
          const from=old-prevZ,to=s.z-(e.z+offset);
          if(from>0||to<0)continue;
          const t=clamp(-from/(to-from||1),0,1),x=oldX+(s.x-oldX)*t,y=oldY+(s.y-oldY)*t;
          const ex=(e.prevX??e.x)+(e.x-(e.prevX??e.x))*t,ey=(e.prevY??e.y)+(e.y-(e.prevY??e.y))*t;
          const radius=e.actor?enemyHitRadius(e.actor):.85;
          if(Math.hypot(x-ex,y-ey)>radius+(s.radius||0))continue;
          impacts.push({e,t,point:{x:x+e.x-ex,y:y+e.y-ey}});
        }
        impacts.sort((a,b)=>a.t-b.t);for(const first of impacts){
          const point=first.point,spot=weakSpot(first.e);if(spot&&s.radius){const dx=point.x-spot.x,dy=point.y-spot.y,d=Math.hypot(dx,dy);if(d>0){const k=Math.max(0,d-s.radius)/d;point.x=spot.x+dx*k;point.y=spot.y+dy*k;}}
          const damaged=this.hit(first.e,s.damage,point);s.hitTargets?.push(first.e);
          if(s.blast)for(const e of this.entities)if(e!==first.e&&e.actor&&!e.dead&&Math.hypot(e.x-first.e.x,e.y-first.e.y,(e.z-first.e.z)*.3)<s.blast)this.hit(e,s.damage*.5);
          if(!s.pierce||!damaged){s.dead=true;break;}
        }
      }
    }
    this.entities=this.entities.filter(e=>!e.dead);this.shots=this.shots.filter(s=>!s.dead&&s.z>=-1&&s.z<150);
    this.gunSight=computeGunSight(this,weakSpot);
    if(this.status==='playing'&&this.timeline>=this.level.duration&&this.nextEvent>=this.level.events.length&&!this.entities.some(e=>e.actor)&&!this.wrecks.length&&!this.effects.some(f=>f.type==='explosion'))this.status='won';
  }
}
