import {beginCaitFinish,tickCaitFinish} from './CaitFinisherRuntime.js';
import {eligibleTeamPartner,tickTeamPartner,releaseTeamPartner} from './TeamFinishers.js';
import {extendedFinisher} from './ExtendedFinishers.js';
import {spawnEnemyImpact} from './EnemyImpactFX.js';
import {planGroundedCreatureCut,groundedCreatureCutContact,currentGroundedCutBladeClear} from '../creatures/GroundedCutRuntime.js';
import {groundedCutAdvance} from '../creatures/GroundedCutContact.js';
import {finisherPathClear,finisherStepClear} from './FinisherClearance.js';
import {planGroundedCreatureBoot,groundedCreatureBootContact,beginCreatureBootKnockback} from '../creatures/CreatureBootRuntime.js';
import {creatureBootApproach,creatureBootWorldPathClear} from '../creatures/CreatureBootContact.js';
import {creatureFinisherHealth,applyCreatureFinisherImpact} from '../creatures/CreatureFinisherImpact.js';
import {finisherEligibility,selectVariedFinisher} from '../creatures/FinisherEligibility.js';
import {FINISHERS,finisherById,sampleFinisher,combatEnemyKind} from './CombatChoreography.js';
export function beginModelDeath(enemy,mode='ragdoll'){
 const kind=combatEnemyKind(enemy);if(!kind||enemy.combatDeath)return false;
 enemy.combatDeath={kind,mode,time:0,duration:mode==='burn'?4.8:3.5,startX:enemy.x,startY:enemy.y};
 if(mode==='launch')enemy.combatDeath.motion={vx:60,vy:-220,land:220/150,delay:enemy.combatDeath.delay||0,floorY:enemy.y,spin:150};
 enemy.dead=true;enemy.health=0;enemy.solid=false;enemy.collidableAfterDeath=false;enemy.contactDamage=0;enemy.bodyDamageEnabled=false;enemy.destroyAfterDeath=true;enemy.deathTimer=enemy.combatDeath.duration;
 return true;
}
export function tickModelDeath(enemy,dt,game){
 const d=enemy.combatDeath;if(!d)return false;d.time+=Math.max(0,dt);enemy.deathTimer=Math.max(0,d.duration-d.time);
 tickCaitFinish(enemy,dt,game);
 if(d.motion){const t=Math.min(Math.max(0,d.time-(d.motion.delay||0)),d.motion.land),x=d.startX+d.motion.vx*t;enemy.y=Math.min(d.motion.floorY,d.startY+d.motion.vy*t+150*t*t);if(game.isEnemyPositionClear?.(enemy,x,enemy.y)!==false)enemy.x=x;}
 if(d.mode==='burn'&&d.time<2.3){const next=enemy.x+(enemy.facing||1)*75*dt;if(game.isEnemyPositionClear?.(enemy,next,enemy.y)!==false)enemy.x=next;else enemy.facing*=-1;
  if(Math.floor(d.time*8)!==Math.floor((d.time-dt)*8))game.spawnEffect?.('flamethrower-burn',enemy.x,enemy.y,{life:.45,size:12,height:28});
 }
 return true;
}
export function tryFinisher(game,enemy,requested){
 const p=game.player;if(game.combatFinisher||p.dead||p.onGround===false||p.flameMode||game.sawAnchor?.active||game.getActiveWeapon?.()?.id!=='chainsaw')return false;
 if(!enemy||enemy.finisherLocked||(!enemy.creatureState&&game.enemyUsesCustomDeathState?.(enemy))||enemy.dead||enemy.training||enemy.invulnerable||enemy.destructible===false||(enemy.creatureState?creatureFinisherHealth(enemy):enemy.health)>1||(!enemy.creatureState&&!combatEnemyKind(enemy)))return false;
 const dx=enemy.x-p.x;if(Math.abs(dx)>100||Math.abs(enemy.y-p.y)>65||Math.sign(dx)!==p.facing)return false;
 if(game.canPlayerDamageEnemyByZones?.(enemy,{x:p.x-100,y:p.y-65,w:200,h:130})===false||game.canEnemySeePlayer?.(enemy,160)===false)return false;
 const kind=combatEnemyKind(enemy),creaturePlans=enemy.creatureState?{boot:planGroundedCreatureBoot(game,enemy),'overhead-slash':planGroundedCreatureCut(game,enemy)}:null;
 if(creaturePlans&&!Object.values(creaturePlans).some(Boolean))return false;
 const livingZombies=(game.enemies||[]).filter(other=>!other.dead&&other.health>0&&['husk','husk-fast'].includes(combatEnemyKind(other)));
 const carryTarget=(kind==='husk'||kind==='husk-fast')&&livingZombies.length===2&&livingZombies.includes(enemy)?livingZombies.find(other=>{if(other===enemy||other.finisherLocked)return false;const along=(other.x-enemy.x)*p.facing,lateral=Math.abs(other.y-enemy.y);return along>=24&&along<=150&&lateral<=48;}):null;
 const basePool=kind==='couchrobot'?FINISHERS.filter(f=>!['ddt','chin-stomp','eye-poke','shoulder-throw','lift-split','punch-decap','throw-kick-retrieve'].includes(f.id)):FINISHERS;
 const pool=basePool.filter(f=>(!f.zombieOnly||['husk','husk-fast'].includes(kind))&&(!f.companion||eligibleTeamPartner(game,f))&&(!creaturePlans||creaturePlans[f.id])&&(f.id!=='carry'||carryTarget)&&(kind==='couchrobot'||finisherEligibility(enemy,f.id).eligible));
 // Do not select a choreography that carries either participant through a wall.
 const clear=pool.filter(f=>creaturePlans?.[f.id]||finisherPathClear(game,enemy,f));
 if(!clear.length)return false;
 // Ignore legacy lab cycleFinishers saves: gameplay uses weighted random choice.
 // Cait gets three times the weight per eligible move; recent-use penalties still apply.
 const clip=clear.find(f=>f.id===requested)||(kind==='couchrobot'?clear.filter(f=>f.id!==game.lastFinisher)[Math.floor(Math.random()*Math.max(1,clear.filter(f=>f.id!==game.lastFinisher).length))]:selectVariedFinisher(clear,game.finisherHistory||[],Math.random,f=>f.companion?3:1))||clear[0];
 game.finisherSerial=(game.finisherSerial||0)+1;game.lastFinisher=clip.id;
 if(kind!=='couchrobot')game.finisherHistory=[...(game.finisherHistory||[]),clip.id].slice(-6);
 game.combatFinisher={id:clip.id,time:0,enemy,eventIndex:0,companion:clip.companion?game.friendlyCompanion:null,companionX:game.friendlyCompanion?.x,companionY:game.friendlyCompanion?.y,secondary:clip.id==='carry'?carryTarget:null,player:p,originX:p.x,originY:p.y,enemyY:enemy.y,facing:p.facing,hit:false,secondaryHits:0,creatureBoot:clip.id==='boot'?creaturePlans?.boot:null,creatureCut:clip.id==='overhead-slash'?creaturePlans?.['overhead-slash']:null};
 if(game.combatFinisher.companion){const c=game.combatFinisher.companion;c.finisherLocked=true;c.finisherUnarmed=true;c.invulnTimer=Math.max(c.invulnTimer||0,clip.duration+.15);}
 enemy.finisherLocked=true;enemy.vx=enemy.vy=0;p.vx=p.vy=0;p.dashTimer=0;p.attackLungeTimer=0;p.invulnTimer=Math.max(p.invulnTimer||0,clip.duration+.15);
 p.teamFinisherCompanion=game.combatFinisher.companion;p.combatAnimation={id:clip.id,time:0};if(game.combatFinisher.creatureCut)enemy.groundedCutReaction={time:0};enemy.combatReaction=enemy.creatureState?null:{id:clip.id,time:0,flail:clip.id==='carry',partner:p};
 game.testHarness?.recordExecution(clip.id);if(game.world?.data?.combatTest?.enabled)game.showSystemToast?.(clip.name,1.5);return true;
}
// A kill can precede the blade exit or landing. Protect that essential motion;
// held controls can interrupt the cosmetic recovery after the authored release.
function interruptRecovery(game,f=game.combatFinisher){
 if(f?.detached)return false;
 if(!f?.hit||f.time+1e-8<(finisherById(f.id)?.releaseAt??Infinity))return false;
 const input=game.input;
 if(!['left','right','up','down','jump','dash','attack','rev','throw','drop','interact'].some(action=>input?.isDown?.(action)||input?.wasPressed?.(action)))return false;
 finishSequence(game,f);return true;
}
function tickSequence(game,f,dt){
 if(!f)return false;const p=f.detached?f.anchor:game.player,e=f.enemy,clip=finisherById(f.id);
 if(game.player.dead||!game.enemies.includes(e)||e.dead&&!f.hit){finishSequence(game,f);return false;}
 if(interruptRecovery(game,f))return false;
 const grounded=f.creatureBoot||f.creatureCut;
 if(grounded&&!f.hit&&(Math.abs(e.x-grounded.enemyX)>.1||Math.abs(e.y-grounded.enemyY)>.1)){finishSequence(game,f);return false;}
 f.time=Math.min(clip.duration,f.time+Math.max(0,dt));const pose=sampleFinisher(f.id,f.time);
 if(!tickTeamPartner(game,f)){finishSequence(game,f);return false;}
 while(f.eventIndex<(clip.events?.length||0)&&f.time>=clip.events[f.eventIndex].time){const event=clip.events[f.eventIndex++];if(event.kind==='cut')spawnEnemyImpact(game,e);if(event.kind==='win')game.showSystemToast?.('Rob wins. Paper beats rock.',1.2);if(event.kind!=='count')game.audio?.execute?.();else game.audio?.hit?.();}
 if(grounded&&!creatureBootWorldPathClear(grounded,Object.assign(Object.create(game),{player:{...p,x:f.originX,y:f.originY}}))){finishSequence(game,f);return false;}
 const nextPlayerX=f.originX+(f.creatureCut?groundedCutAdvance(f.creatureCut,f.time):f.creatureBoot?creatureBootApproach(f.creatureBoot,f.time):f.facing*pose.travel*85);
 if(f.detached&&!f.hit&&game.isEnemyPositionClear?.(e,nextPlayerX+f.facing*pose.enemy[0]*85,f.enemyY-pose.enemy[1]*85)===false){finishSequence(game,f);return false;}
 if(!f.detached&&!grounded&&!finisherStepClear(game,e,{px:nextPlayerX,py:f.originY,ex:nextPlayerX+f.facing*pose.enemy[0]*85,ey:f.enemyY-pose.enemy[1]*85},{checkEnemy:!f.hit,floorY:f.enemyY})){finishSequence(game,f);return false;}
 p.x=nextPlayerX;p.y=f.originY;p.vx=p.vy=0;p.facing=f.facing;p.combatAnimation={id:f.id,time:f.time};p.attackTimer=.1;
 if(f.creatureCut){if(!currentGroundedCutBladeClear(game)){finishSequence(game,f);return false;}if(!f.hit)e.groundedCutReaction={time:f.time};}
 if(!f.hit&&!grounded){e.x=p.x+f.facing*pose.enemy[0]*85;e.y=f.enemyY-pose.enemy[1]*85;e.facing=pose.blind?f.facing:-f.facing;e.combatReaction={id:f.id,time:f.time,flail:f.id==='carry',partner:f.player,companion:f.companion};e.vx=e.vy=0;}
 if(f.id==='carry'&&f.secondary&&!f.secondary.dead){
  const pulses=[1.18,2.06];while(f.secondaryHits<pulses.length&&f.time>=pulses[f.secondaryHits]){const target=f.secondary;if(!target.dead&&target.health>0&&!target.finisherLocked){target.damage?.(1,'chainsaw');target.vx=(target.vx||0)+f.facing*95;target.hurtTimer=Math.max(target.hurtTimer||0,.2);spawnEnemyImpact(game,target);game.audio?.execute?.();}f.secondaryHits++;}
 }
 if(!f.hit&&f.time+1e-8>=clip.impact){
  e.finisherLocked=false;
  if(e.creatureState){
   if((f.creatureBoot&&!groundedCreatureBootContact(game,e))||(f.creatureCut&&!groundedCreatureCutContact(game,e))||!applyCreatureFinisherImpact(e,f.id)){finishSequence(game,f);return false;}
   f.hit=true;e.combatReaction=null;delete e.groundedCutReaction;if(f.creatureBoot)beginCreatureBootKnockback(e,f.facing);
  }else{
  f.hit=true;e.combatReaction=null;beginModelDeath(e,clip.death);beginCaitFinish(e,f);
  if(f.id==='shoulder-throw'&&e.combatDeath){e.combatDeath.time=.32;e.deathTimer=Math.max(0,e.combatDeath.duration-e.combatDeath.time);}
  if(['sweep-impale','own-arm','impale-snap-boot','cait-handoff-snap'].includes(f.id))e.combatDeath.extendedPose={id:f.id,time:f.time,partner:f.companion,rob:f.player};
  if(f.id==='throw-kick-retrieve')e.combatDeath.finisherPose={id:f.id,time:f.time,partner:p};
  if(f.id==='ddt')e.combatDeath.partner=p;
  e.combatDeath.rotation=pose.enemy[2]*(e.facing<0?-1:1);
  const launch=clip.death==='launch',throwBack=f.id==='shoulder-throw',knock=['boot','roundhouse','stuck-boot','impale-snap-boot','cait-vault'].includes(f.id);
  if(launch||throwBack||knock){const vy=launch?-220:throwBack?-100:-60,dy=e.y-f.enemyY,land=(-vy+Math.sqrt(vy*vy-600*dy))/300;e.combatDeath.motion={vx:f.facing*(throwBack?-125:launch?65:f.id==='roundhouse'?210:140),vy,land,delay:launch?.18:throwBack?.32:0,floorY:f.enemyY,spin:launch?150:throwBack?-105:70};}
  }
  game.awardLoot?.(e,true);game.audio?.execute?.();spawnEnemyImpact(game,e,{death:true});game.recordFeedback?.('execute','visual');
 }
 // The authored transfer is complete before Cait's independent action starts.
 if(!f.detached&&f.companion&&f.id!=='cait-vault'&&f.id.startsWith('cait-')&&f.time>= (f.id.startsWith('cait-handoff-')?1.8:1.5)&&f.time<clip.duration){
  f.detached=true;f.anchor={x:p.x,y:p.y,vx:0,vy:0,facing:f.facing};
  game.companionFinisher=f;game.combatFinisher=null;releasePlayer(game);return false;
 }
 if(interruptRecovery(game,f))return false;
 if(f.time+1e-8>=clip.duration){finishSequence(game,f);return false;}return true;
}
// Cait's sequence advances independently of Rob's current attack and input.
export function tickFinisher(game,dt){
 if(game.companionFinisher)tickSequence(game,game.companionFinisher,dt);
 return tickSequence(game,game.combatFinisher,dt);
}
function releasePlayer(game){
 const p=game.player;if(!p)return;
 p.teamFinisherCompanion=null;p.combatAnimation=null;p.attackTimer=0;
 p.invulnTimer=Math.min(p.invulnTimer||0,.2);
}
function finishSequence(game,f){
 if(!f)return;
 releaseTeamPartner(f);f.enemy.finisherLocked=false;f.enemy.combatReaction=null;delete f.enemy.groundedCutReaction;
 if(game.companionFinisher===f)game.companionFinisher=null;
 if(game.combatFinisher===f){game.combatFinisher=null;releasePlayer(game);}
}
export function cancelFinisher(game){
 finishSequence(game,game.companionFinisher);finishSequence(game,game.combatFinisher);
 releasePlayer(game);game.combatFinisher=null;game.companionFinisher=null;
}
export function combatEnemyVisual(enemy,visual){
 if(!visual)return visual;
 if(enemy.combatDeath){const d=enemy.combatDeath,m=d.motion,flightTime=m?Math.max(0,d.time-(m.delay||0)):0,airborne=m&&d.time>=(m.delay||0)&&flightTime<m.land;
  if(d.extendedPose){const r=d.extendedPose;return {...visual,extendedContact:r.id.startsWith('cait-')?{id:r.id,time:r.time+d.time,companion:r.partner,partner:r.rob,projectile:d.caitProjectile?{...d.caitProjectile,dx:d.caitProjectile.x-enemy.x,dy:enemy.y-d.caitProjectile.y}:null}:null,flash:false,model:{...visual.model,clip:'combat-'+r.id},time:r.time+d.time,rotation:0};}
  if(d.finisherPose?.id==='throw-kick-retrieve')return {...visual,thrownSaw:{partner:d.finisherPose.partner,time:d.finisherPose.time+d.time},flash:false,model:{...visual.model,clip:'combat-throw-kick'},time:d.finisherPose.time+d.time,rotation:0};
  const ragdoll=d.mode==='ragdoll'||d.mode==='launch';
  const rotation=ragdoll?(airborne?(d.rotation||0)+m.spin*flightTime:0):(airborne?(d.rotation||0)+m.spin*flightTime:!m?(d.rotation||0)*Math.max(0,1-d.time/.7):0);
  return {...visual,pairedHead:d.mode==='ddt'?{partner:d.partner,time:1.38+d.time,release:Math.max(0,1-d.time/.2)}:null,flash:false,model:{...visual.model,ref:d.mode==='ragdoll'?visual.model.ref:`rtg-enemy-${d.kind}-death-${d.mode==='launch'?'collapse':d.mode}`,clip:ragdoll?'combat-ragdoll':'combat-death'},time:d.mode==='ddt'?1.38+d.time:ragdoll?d.time:Math.max(0,d.time-(m?.land||0)-(m?.delay||0)),rotation};
 }

  if(enemy.combatReaction){const r=enemy.combatReaction,p=sampleFinisher(r.id,r.time);if(extendedFinisher(r.id))return {...visual,extendedContact:{id:r.id,time:r.time,partner:r.partner,companion:r.companion||r.partner?.teamFinisherCompanion},flash:false,model:{...visual.model,clip:'combat-'+r.id},time:r.time,rotation:0};return {...visual,liftSaw:r.id==='lift-split'?{partner:r.partner,time:r.time}:null,thrownSaw:r.id==='throw-kick-retrieve'?{partner:r.partner,time:r.time}:null,pairedHead:r.id==='ddt'?{partner:r.partner,time:r.time,release:1}:null,flash:false,model:{...visual.model,clip:r.id==='throw-kick-retrieve'?'combat-throw-kick':r.id==='punch-decap'?'combat-punch-slump':r.id==='stuck-boot'?'combat-stuck-saw':r.flail?'combat-carry-flail':r.id==='ddt'?'combat-ddt':r.id==='lift-split'?'combat-lift-split':p.stomach?'combat-stomach':p.blind?'combat-blind':'combat-react'},time:r.time,rotation:p.enemy[2]*(enemy.facing<0?-1:1)+ (r.flail?Math.sin(r.time*31)*12:0)};}
 return visual;
}
