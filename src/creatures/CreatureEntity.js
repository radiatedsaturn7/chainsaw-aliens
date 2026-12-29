import {mechanicalIdleVisual} from './MechanicalIdleVisual.js';
import {watcherScanVisual} from './WatcherScanVisual.js';
import {captureRobotShutdown,robotShutdownBlend} from './RobotShutdownBlend.js';
import {groundedCutReaction} from './GroundedCutReaction.js';
import {captureTurnEntry,turnEntryPose} from './CreatureTurnEntry.js';
import {humanoidCreatureTurnPose} from './HumanoidCreatureTurn.js';
import {demolisherTurnPose} from './DemolisherTurn.js';
import {excavatorTurnPose} from './ExcavatorTurn.js';
import {watcherTurnPose} from './WatcherTurn.js';
import {drawCreatureHeat,recordCreatureHeatContact} from './CreatureHeatVisual.js';
import {tickCreatureIdleVariation,creatureIdleVariation} from './CreatureIdleVariation.js';
import {tickCreaturePivotTurn,creaturePivotTurnYaw} from './CreaturePivotTurn.js';
import {creatureMeleeHitboxes} from './CreatureAttackBoxes.js';
import {beginCreatureHeavyImpact} from './CreatureHeavyImpact.js';
import {beginCreatureContactReaction,tickCreatureContactReaction,creatureContactReactionPose} from './CreatureContactReaction.js';
import {recordMechanicalSawContact,mechanicalCatchPose,tickMechanicalCatchPose} from './MechanicalSawBinding.js';
import {chargeRecoveryPose} from './CreatureChargeRecovery.js';
import {tickConduitDuct} from './ConduitDuct.js';
import {hasCreatureWreckCollision,creatureWreckCollisionRects} from './CreatureWreckCollision.js';
import {tickCreatureBootKnockback} from './CreatureBootRuntime.js';
import {beginScrollerCollapse,scrollerCollapsePose} from './ScrollerCollapsePose.js';
import {beginDemolisherCollapse,demolisherCollapsePose} from './DemolisherCollapsePose.js';
import {creatureRenderVisual,prepareCreatureRenderLods} from './CreatureRenderLod.js';
import {tickAssemblerChamber,assemblerChamberPose} from './AssemblerChamberPose.js';
import {extinguisherShutdownPose} from './ExtinguisherShutdown.js';
import {drawCreatureRepair,tickAssemblerRepairContact} from './CreatureRepair.js';
import {beginConduitContact,conduitContactPose} from './ConduitMotion.js';
import {beginLoaderHydraulicFailure,tickLoaderHydraulicFailure,loaderHydraulicPose} from './LoaderMotion.js';
import {creatureVisionRange} from './CreatureHeatResponse.js';
import {creatureWheelPose} from './CreatureWheels.js';
import {tickCreatureDamagePose,creatureDamagePose,creatureFailureParts} from './CreatureDamagePose.js';
import {tickExcavatorLanding} from './ExcavatorLanding.js';
import {tickCreatureElectricity,drawCreatureElectricity} from './CreatureElectricity.js';
import {beginSawResistanceReaction,beginIntangibleMissReaction,beginManifestationStartle} from '../characters/CreatureReactions.js';
import {isCreatureSpray,tickCreatureSpray,drawCreatureSpray,tickCreatureSuppression} from './CreatureSpray.js';
import {tickLoaderContact} from './CreatureImpact.js';
import {isSensoryAttack,tickSensoryAttack,drawSensoryPulse,sensoryStrength} from './CreatureSensory.js';
import {isCreatureProjectileAttack,launchCreatureScrap} from './CreatureRanged.js';
import {beginCreatureRestraint,releaseCreatureRestraint} from './CreatureRestraint.js';
import {moveCreature,moveRosterToward,tickRosterMotion} from './RosterMotion.js';
import {residualAnchorModel} from './ResidualAnchorModel.js';
import {createWatcherMotion,tickWatcherMotion} from './WatcherMotion.js';
import {creatureComponentRects,rectsOverlap,streamTouchesRect} from './CreatureContacts.js';
import EnemyBase from '../entities/EnemyBase.js';
import {modelAssets} from '../model3d/ModelAssets.js';
import {modelSprites} from '../model3d/ModelSprites.js';
import {creatureInspectionModel} from './CreatureModels.js';
import {creatureDefinition} from './CreatureCatalog.js';
import {createCreatureState,applyCreatureHit,componentExposed,hitCreatureAnchor,drainCreatureEvents,creatureMobility,saveCreatureState,restoreCreatureState} from './CreatureCombat.js';
import {tickCreatureBehavior} from './CreatureBehavior.js';
const scale=46;const registrations=new Set();
const overlaps=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
export default class CreatureEntity extends EnemyBase {
 constructor(id,x,y,{saved=null,onStateChange=null,ceilingPath=null,harmless=false}={}){
  super(x,y);this.creatureId=id;this.type='creature-prototype:'+id;this.creatureDefinition=creatureDefinition(id);
  this.creatureState=saved?restoreCreatureState(saved):createCreatureState(id,{harmless,anchorId:id==='residual'?'anchor-'+this.id:null});
  this.onStateChange=onStateChange;
  this.inspectionModel=creatureInspectionModel(id);if(!this.inspectionModel)throw Error('No inspection mesh for '+id);
  this.modelRef='studio-session-creature-'+id;
  if(!registrations.has(id)){modelAssets.adoptTemporary(this.modelRef,this.inspectionModel);registrations.add(id);}
  this.width=this.creatureDefinition.size[0]*scale;this.height=this.creatureDefinition.size[1]*scale;
  if(!['demolisher','watcher','residual'].includes(id)){
   const points=this.inspectionModel.vertices.map(v=>v.position),extent=axis=>Math.max(...points.map(p=>p[axis]))-Math.min(...points.map(p=>p[axis]));
   // Match the renderer's side-view fit so wheels/feet meet the collision floor.
   this.width=this.height*extent(2)/Math.max(.001,extent(1));
  }
  prepareCreatureRenderLods(this);
  this.interactionSockets=this.inspectionModel.interactionSockets;
  if(creatureFailureParts(id).length)this.failurePoseWeights=Object.fromEntries(creatureFailureParts(id).map(id=>[id,this.creatureState.components[id].failed?1:0]));
  this.bodyDamageEnabled=false;this.contactDamage=0;this.gravity=this.creatureDefinition.physical&&id!=='watcher';this.solid=this.gravity;
  this.health=10;this.noLootDrops=true;this.respawnOnRoomEntry=false;this.destroyAfterDeath=this.creatureDefinition.anatomy==='machine'||id==='display';this.animationClock=0;this.attackClock=0;this.window=null;this.lastPlayer=null;this.lastContact=null;
  if(saved){this.dead=this.creatureState.neutralized;this.health=this.dead?0:Math.max(2,this.healthValue);this.animationClock=this.dead?1.8:0;if(this.creatureState.posture==='grounded'){this.gravity=this.creatureDefinition.physical;this.solid=this.gravity&&!this.dead;}}
  if(this.creatureState.placement){this.x=this.creatureState.placement.x;this.y=this.creatureState.placement.y;this.facing=this.creatureState.placement.facing;}
  if(id==='demolisher')this.demolisherCollapseTime=saved&&this.creatureState.posture==='grounded'?1.8:0;
  if(id==='watcher'){this.watcherMotion=createWatcherMotion(this,ceilingPath);if(ceilingPath&&this.creatureState.posture!=='grounded')this.y=this.watcherMotion.homeY;}
  if(!this.creatureDefinition.physical)this.manifestAlpha=0;
  if(id==='residual'){this.anchorX=x-80;this.anchorY=y+this.height/2-16;}
 }
 isDeadCollidable(){return !!hasCreatureWreckCollision(this);}
 getCollisionZoneRects(types=null){return creatureWreckCollisionRects(this,types);}
 get healthValue(){return Object.values(this.creatureState.components).reduce((n,c)=>n+c.health,0);}
 componentRects(){return creatureComponentRects(this.inspectionModel,this.getModelSceneVisual());}
 canReceiveContact(rect,player){
  this.lastPlayer=player;this.lastContact=rect;this.contactComponents=null;
  if(!this.creatureState.physical)return !!rect&&rectsOverlap(rect,this.rect);
  return !!rect&&this.componentRects().some(r=>rectsOverlap(r,rect));
 }
 canReceiveSawSegment(segment,player){
  this.lastPlayer=player;this.lastContact=null;this.contactComponents=[];
  if(!segment||!this.creatureState.physical)return false;
  this.contactComponents=this.componentRects().filter(r=>streamTouchesRect([segment.start,segment.end],segment.radius,r));
  return this.contactComponents.length>0;
 }
 canReceiveFlame(points,radius,player){
  this.lastPlayer=player;this.lastContact=null;
  const rects=this.creatureState.physical?this.componentRects():[this.rect];
  this.contactComponents=rects.filter(r=>!(this.flameSuppressedComponents?.[r.component]>0)&&streamTouchesRect(points,radius,r));
  return this.contactComponents.length>0;
 }
 damage(power,kind='chainsaw'){
  const state=this.creatureState;if(this.dead)return;this.disturbance=.8;
  const weapon=['fire','flamethrower'].includes(kind)?'flamethrower':'chainsaw';
  if(!state.physical){if(power>0&&weapon==='chainsaw'&&this.manifestAlpha>.2&&this.lastContact&&rectsOverlap(this.lastContact,this.rect))beginIntangibleMissReaction(this.lastPlayer);this.lastContact=null;applyCreatureHit(state,{weapon,power});this.persist();return;}
  const player=this.lastPlayer,point={x:player?.x??this.x,y:(player?.y??this.y)+(player?.aimingDown?24:player?.aimingUp?-35:0)};
  const confirmedSawContact=weapon==='chainsaw'&&player&&!!(this.lastContact||this.contactComponents?.length);
  const candidates=(this.contactComponents||this.componentRects()).filter(r=>!this.lastContact||rectsOverlap(r,this.lastContact));
  const holding=player?.creatureRestraint?.owner===this?player.creatureRestraint.componentId:null;
  candidates.sort((a,b)=>Number(b.component===holding)-Number(a.component===holding)||Number(componentExposed(state,b.component)&&!state.components[b.component].failed)-Number(componentExposed(state,a.component)&&!state.components[a.component].failed)||Math.hypot(point.x-(a.x+a.w/2),point.y-(a.y+a.h/2))-Math.hypot(point.x-(b.x+b.w/2),point.y-(b.y+b.h/2)));
  const component=candidates[0];if(!component)return;
  const previousDemolisherVisual=this.creatureId==='demolisher'&&state.posture!=='grounded'?this.getModelSceneVisual():null;
  const previousExtinguisherPose=this.creatureId==='extinguisher'&&component.component==='core'?this.getModelSceneVisual().pose:null;
  const previousScrollerVisual=this.creatureId==='scroller'&&component.component==='body'?this.getModelSceneVisual():null;
  const previousLoaderPose=this.creatureId==='loader'?this.getModelSceneVisual().pose:null;
  const shutdownStart=this.creatureDefinition.components.find(c=>c.id===component.component)?.role==='core'?captureRobotShutdown(this):null;
  const result=applyCreatureHit(state,{weapon,componentId:component.component,power});beginDemolisherCollapse(this,previousDemolisherVisual);beginScrollerCollapse(this,previousScrollerVisual);beginLoaderHydraulicFailure(this,previousLoaderPose);beginConduitContact(this,result,weapon);beginCreatureContactReaction(this,result,weapon,component);recordCreatureHeatContact(this,result,weapon,component);this.lastContact=null;this.contactComponents=null;
  if(confirmedSawContact&&power>0&&weapon==='chainsaw'&&['protected','resistant','component-disabled'].includes(result.reason)&&beginSawResistanceReaction(player)){
   state.events.push({type:'sound',cue:'saw-recoil-impact'});
  }
  if(result.failed){this.animationClock=0;if(this.lastPlayer?.creatureRestraint?.owner===this&&this.lastPlayer.creatureRestraint.componentId===component.component)releaseCreatureRestraint(this.lastPlayer,'appendage-disabled');}
  if(confirmedSawContact)recordMechanicalSawContact(player,this,component.component,result,component);
  if(result.damage>0){this.lastDamagePoint={x:Math.max(component.x,Math.min(component.x+component.w,point.x)),y:Math.max(component.y,Math.min(component.y+component.h,point.y))};this.hurtTimer=.15;this.health=Math.max(2,this.healthValue);}
  if(state.neutralized){if(shutdownStart)this.robotShutdownStart=shutdownStart;if(previousExtinguisherPose)this.extinguisherShutdownStart=previousExtinguisherPose;if(this.lastPlayer?.creatureRestraint?.owner===this)releaseCreatureRestraint(this.lastPlayer,'defeated');this.dead=true;this.health=0;this.deathTimer=4;this.animationClock=0;this.solid=false;this.window=null;}
  this.persist();return result;
 }
 persist(){this.onStateChange?.(this.snapshot());}
 handleAudioEvent(event,context){
  const owner='creature:'+this.id;
  if(event.type==='defeated')context?.creatureDefeatEffect?.(this);
  if(['attack-window-end','defeated','anchor-neutralized'].includes(event.type))context?.stopCreatureAttackCues?.(owner);
  if(['sound','manifest','component-failed','defeated','anchor-neutralized','anchor-revealed'].includes(event.type)){
   const cue=this.creatureId==='watcher'&&event.type==='component-failed'&&event.componentId==='optics'?'optics-failed':event.cue||event.type;
   const x=event.type.startsWith('anchor-')?(this.anchorX??this.x):this.x;
   context?.creatureCue?.(this.creatureId,cue,x,owner);
  }
 }
 flushCues(context){
  for(const e of drainCreatureEvents(this.creatureState)){
   this.handleAudioEvent(e,context);
  }
 }
 update(dt,player,context={}){
  const turnEntry=captureTurnEntry(this);
  if(this.dead)return;if(this.creatureId==='demolisher')this.demolisherCollapseTime=this.creatureState.posture==='grounded'?Math.min(1.8,this.demolisherCollapseTime+Math.max(0,dt)):0;if(this.conduitContact)this.conduitContact.time+=Math.max(0,dt);tickCreatureContactReaction(this,dt);tickMechanicalCatchPose(this,dt);tickCreatureDamagePose(this,dt);tickLoaderHydraulicFailure(this,dt);this.context=context;this.lastPlayer=player;this.animationClock+=dt;tickCreatureSuppression(this,dt);
  if(tickConduitDuct(this,dt,player,context)){this.idleVariationTime=0;this.flushCues(context);return;}
  const s=this.creatureState,oldPhase=s.phase;this.moving=false;this.grabCooldown=Math.max(0,(this.grabCooldown||0)-dt);
  const landingLocked=tickExcavatorLanding(this,dt,context);
  const previousFacing=this.facing;
  if(this.requestedTurnFacing){this.facing=this.requestedTurnFacing;this.requestedTurnFacing=null;}
  const visionRange=creatureVisionRange(s);
  const visible=Math.hypot(player.x-this.x,player.y-this.y)<visionRange&&context.canSeePlayer?.(this,visionRange)!==false;
  if(visible&&!this.restrainingPlayer&&!(this.creatureId==='loader'&&s.components['rear-drive'].failed)&&!(this.creatureId==='display'&&s.phase==='dormant')&&['idle','dormant','activation'].includes(s.phase)&&Math.abs(player.x-this.x)>1)this.facing=Math.sign(player.x-this.x);
  this.disturbance=Math.max(0,(this.disturbance||0)-dt);
  const noiseAudible=(context.chainsawNoiseActive?.()??!!player.revving)&&Math.hypot(player.x-this.x,player.y-this.y)<400;
  const digTarget=context.creatureDigTarget?.(this,visible||noiseAudible?player:s.noiseMemory>0?s.noisePosition:null);
  if(digTarget&&s.phase==='idle')this.facing=digTarget.direction;
  const fireTarget=context.creatureFireTarget?.(this);
  const repairTarget=context.creatureRepairTarget?.(this);
  if(repairTarget&&s.phase==='idle')this.facing=repairTarget.direction||this.facing;
  if(fireTarget&&s.phase==='idle')this.facing=fireTarget.direction;
  if(!this.restrainingPlayer&&!landingLocked&&tickCreaturePivotTurn(this,dt,previousFacing,player,context,turnEntry)){this.idleVariationTime=0;tickCreatureBehavior(s,dt,{suspendActions:true,noiseAudible,noisePosition:{x:player.x,y:player.y}});this.flushCues(context);return;}
  if(!this.restrainingPlayer&&!landingLocked)tickCreatureBehavior(s,dt,{digTarget,fireTarget,repairTarget,distance:this.creatureId==='excavator'?Math.hypot(player.x-this.x,player.y-this.y):Math.abs(player.x-this.x),direction:Math.sign(player.x-this.x),visible,disturbed:this.hurtTimer>0||this.disturbance>0||(this.creatureId==='display'&&visible&&Math.hypot(player.x-this.x,player.y-this.y)<65),noiseAudible,noisePosition:{x:player.x,y:player.y},encounterAuthorized:true,priorObservations:this.priorObservations||0,machineTargetId:context.creatureMachineTarget?.(this)?.id,repairTargetId:repairTarget?.id});
  if(oldPhase!==s.phase)this.animationClock=0;
  if(oldPhase!==s.phase&&s.phase==='anticipation')this.attackClock=0;else if(!this.restrainingPlayer)this.attackClock+=dt;
  tickAssemblerRepairContact(this,dt,context);
  for(const e of drainCreatureEvents(s)){
   if(e.type==='encounter-state')this.persist();
   this.handleAudioEvent(e,context);
   if(e.type==='investigate'&&s.physical&&Math.abs(e.position.x-this.x)>12){
    const direction=Math.sign(e.position.x-this.x),mobility=creatureMobility(s);
    moveRosterToward(this,{direction,mobility},dt,context);
   }
   if(e.type==='manifestation-approach'){this.facing=e.direction;moveCreature(this,e.direction*6*dt,context);}
   if(e.type==='move')moveRosterToward(this,e,dt,context);
   if(e.type==='machine-interference')context.interfereCreatureMachine?.(this,e.targetId);
   if(e.type==='repair-attempt')context.repairCreature?.(this,e.targetId);
   // Suppression follows the animated spray during its active window.
   if(e.type==='attack-window'){
    this.window={...e,remaining:e.duration,hit:false};
    if(isCreatureProjectileAttack(e.attack)){launchCreatureScrap(this,e,player,context);this.window.damage=0;}
   }
   if(e.type==='alert-existing')context.alertCreatures?.(this,e.range*(this.creatureId==='broadcaster'?sensoryStrength(this):1));
   if(e.type==='attack-window-end')this.window=null;
   if(e.type==='forced-descent'){this.gravity=true;this.solid=true;}
  }
  if(!this.creatureDefinition.physical){const previousAlpha=this.manifestAlpha;this.manifestAlpha=Math.max(0,Math.min(1,this.manifestAlpha+(s.phase==='observe'?dt/.6:-dt/.8)));if(previousAlpha<.25&&this.manifestAlpha>=.25)beginManifestationStartle(player,this,visible);}
  if(this.creatureId==='watcher')tickWatcherMotion(this,dt,player,context,visible);
  if(!this.restrainingPlayer&&!landingLocked)tickRosterMotion(this,dt,context);
  if(this.window){if(this.window.attack==='discharge')tickCreatureElectricity(this,this.window,dt,player,context);if(isCreatureSpray(this.window.attack))tickCreatureSpray(this,this.window,dt,player,context);if(isSensoryAttack(this.window.attack))tickSensoryAttack(this,this.window,dt,player,context);this.window.remaining-=dt;
   const hitboxes=creatureMeleeHitboxes(this,this.window.attack,this.window.range);
   context.strikeCreatureStructures?.(this,hitboxes,this.window);
   const contacting=hitboxes.find(hitbox=>overlaps(context.playerCreatureHurtbox?.()||player.rect||{x:player.x-12,y:player.y-24,w:24,h:48},hitbox));
   if(contacting&&this.window.damage>0){
    tickLoaderContact(this,this.window,dt,player,context);
    if(!this.window.hit){const damaged=!this.window.crushed&&player.takeDamage?.(this.window.damage);this.window.hit=true;
     if(this.creatureId==='caretaker')context.creatureCue?.(this.creatureId,this.window.attack+'-contact',this.x,'creature:'+this.id);
     beginCreatureRestraint(this,player,this.window.attack,contacting);beginCreatureHeavyImpact(this,this.window.attack,player,damaged);}
   }
   if(this.window.remaining<=0)this.window=null;
  }
  tickAssemblerChamber(this,dt);tickCreatureIdleVariation(this,dt);
  if(s.neutralized&&!this.dead){this.dead=true;this.health=0;this.deathTimer=3;this.animationClock=0;}
 }
 updateDeath(dt,player,context=this.context){tickCreatureBootKnockback(this,dt,context);if(this.creatureId==='demolisher'&&this.creatureState.posture==='grounded')this.demolisherCollapseTime=Math.min(1.8,this.demolisherCollapseTime+Math.max(0,dt));tickAssemblerChamber(this,dt);tickCreatureContactReaction(this,dt);tickMechanicalCatchPose(this,dt);tickCreatureDamagePose(this,dt);tickLoaderHydraulicFailure(this,dt);this.flushCues(context);if(!this.creatureDefinition.physical)this.manifestAlpha=Math.max(0,this.manifestAlpha-dt/1.2);this.animationClock+=dt;this.deathTimer=Math.max(0,this.deathTimer-dt);}
 getModelSceneVisual(){
  const state=this.creatureState;
  if(!this.creatureDefinition.physical&&!(this.manifestAlpha>0))return null;
  const locomotion=this.creatureId==='demolisher'&&creatureMobility(state)<1?(state.components['left-actuator'].failed?'damaged-left-locomotion':'damaged-right-locomotion'):creatureMobility(state)<1?'damaged-locomotion':'locomotion';
  const releasing=this.creatureId==='watcher'&&state.posture==='grounded'&&this.watcherMotion.hang>0;
  const landing=this.excavatorLanding;
  let clip=landing&&!this.dead?(landing.phase==='falling'?'falling':'landing'):releasing?'overheated':!this.creatureDefinition.physical?(this.creatureId==='unfinished'?(state.phase==='vanish'?'vanish':state.phase==='observe'&&this.animationClock<.6?'activation':'idle'):'idle'):this.dead||this.creatureId==='demolisher'&&state.posture==='grounded'?'defeat':state.attack?'attack-'+state.attack:state.phase==='recovery'?'idle':state.phase==='observe'?'idle':this.moving?locomotion:state.phase;
  const variation=creatureIdleVariation(this,clip);if(variation)clip=variation.clip;
  const poseTime=this.creatureId==='demolisher'&&clip.includes('locomotion')?(this.demolisherGaitCycle||0)*(creatureMobility(state)<1?2.4:2):this.creatureId==='watcher'&&clip.includes('locomotion')?(this.watcherMotion.travel||0)/34:variation?variation.time:clip==='idle'&&this.creatureDefinition.physical&&state.phase==='idle'?(this.idleVariationTime??this.animationClock):this.creatureId==='unfinished'&&clip==='idle'?Math.max(0,this.animationClock-.6):this.creatureId==='conduit'&&clip.includes('locomotion')?(this.conduitTravel||0)/38:this.creatureId==='display'&&clip.includes('locomotion')?(this.displayTravel||0)/32:this.creatureId==='scroller'&&clip.includes('locomotion')?(this.scrollerTravel||0)/54:landing&&!this.dead?landing.time:releasing?.4*(1-this.watcherMotion.hang):this.creatureId==='demolisher'&&state.posture==='grounded'?this.demolisherCollapseTime:state.attack?this.attackClock:this.animationClock;
  const visual={pose:chargeRecoveryPose(this,clip,poseTime,scrollerCollapsePose(this,demolisherCollapsePose(this,assemblerChamberPose(this,extinguisherShutdownPose(this,conduitContactPose(this,clip,poseTime,loaderHydraulicPose(this,clip,poseTime,creatureWheelPose(this,clip,poseTime,creatureDamagePose(this.inspectionModel,clip,poseTime,this.failurePoseWeights))))))))),key:this,actor:true,alpha:!this.creatureDefinition.physical?this.manifestAlpha:1,componentDamage:Object.fromEntries(this.creatureDefinition.components.map(c=>[c.id,{damage:1-state.components[c.id].health/c.hp,failed:state.components[c.id].failed}])),model:{ref:this.modelRef,clip,rotation:[0,-.25+creaturePivotTurnYaw(this),this.watcherMotion?Math.PI*this.watcherMotion.hang:0]},time:poseTime,facing:this.facing,x:this.x-this.width/2,y:this.y-this.height/2,w:this.width,h:this.height,flash:false};
  if(this.dead&&this.destroyAfterDeath&&!this.isDeadCollidable())visual.alpha=Math.min(1,Math.max(0,this.deathTimer));
  visual.pose=humanoidCreatureTurnPose(this,demolisherTurnPose(this,excavatorTurnPose(this,watcherTurnPose(this,visual.pose))));
  visual.pose=turnEntryPose(this,visual.pose);
  visual.pose=mechanicalCatchPose(this,clip,poseTime,creatureContactReactionPose(this,clip,poseTime,visual.pose));if(this.groundedCutReaction)visual.pose=groundedCutReaction(this.inspectionModel,visual.pose,{creatureId:this.creatureId,time:this.groundedCutReaction.time,dead:this.dead});visual.pose=robotShutdownBlend(this,visual.pose,clip,poseTime);return visual;
 }
 getRenderModelSceneVisual(screenScale=1){return creatureRenderVisual(this,mechanicalIdleVisual(this,watcherScanVisual(this,this.getModelSceneVisual())),this.height*screenScale);}
 draw(ctx){
  drawCreatureRepair(ctx,this);drawSensoryPulse(ctx,this);drawCreatureSpray(ctx,this);drawCreatureElectricity(ctx,this);
  if(this.restrainingPlayer&&this.lastPlayer?.creatureRestraint?.owner===this){const p=this.lastPlayer,r=this.componentRects().find(r=>p.creatureRestraint.contactJoint?r.joint===p.creatureRestraint.contactJoint:r.component===p.creatureRestraint.componentId);if(r){ctx.save();ctx.strokeStyle='#b8b3a1';ctx.lineWidth=2;ctx.beginPath();const targetY=p.y-p.height*.8;ctx.moveTo(Math.max(r.x,Math.min(r.x+r.w,p.x)),Math.max(r.y,Math.min(r.y+r.h,targetY)));ctx.lineTo(p.x,targetY);ctx.stroke();ctx.restore();}}
  if(this.watcherMotion?.beam){const target=this.watcherMotion.beam;ctx.save();ctx.strokeStyle=this.creatureState.phase==='active'?'#eab66f':'#67aebc';ctx.globalAlpha=.55;ctx.lineWidth=1.5;ctx.setLineDash([4,5]);ctx.beginPath();ctx.moveTo(this.x,this.y);ctx.lineTo(target.x,target.y);ctx.stroke();ctx.restore();}
  if(!ctx.levelSceneActors?.has?.(this)){const v=this.getRenderModelSceneVisual(Math.abs(ctx.getTransform?.().a||1));if(v){const image=modelSprites.image(v.model,v.time,{width:256,height:256,visual:v});if(image)ctx.drawImage(image,v.x,v.y,v.w,v.h);}}
  drawCreatureHeat(ctx,this);
 }
 snapshot(){const saved=saveCreatureState(this.creatureState);delete saved.placement;if(this.creatureState.physical&&(this.creatureState.neutralized||this.creatureState.posture==='grounded'))saved.placement={x:this.x,y:this.y,facing:this.facing};return saved;}
}

export class CreatureAnchor extends EnemyBase {
 constructor(owner){super(owner.anchorX,owner.anchorY);this.owner=owner;this.dead=owner.creatureState.neutralized;this.type='creature-prototype-anchor';this.preventGenericExecution=true;this.width=28;this.height=38;this.gravity=false;this.solid=false;this.bodyDamageEnabled=false;this.health=owner.creatureState.anchor.health;this.noLootDrops=true;this.destroyAfterDeath=false;this.respawnOnRoomEntry=false;this.modelRef='studio-session-creature-residual-anchor';if(!registrations.has('anchor')){modelAssets.adoptTemporary(this.modelRef,residualAnchorModel());registrations.add('anchor');}}
 damage(power,kind='chainsaw'){
  if(kind==='fire'){applyCreatureHit(this.owner.creatureState,{weapon:'flamethrower',power});this.owner.persist();return;}
  hitCreatureAnchor(this.owner.creatureState,{anchorId:this.owner.creatureState.anchor.id,weapon:'chainsaw',power});this.health=this.owner.creatureState.anchor.health;this.dead=this.health<=0;this.owner.persist();
 }
 update(dt=0){this.animationClock=(this.animationClock||0)+Math.max(0,Number(dt)||0);if(this.owner.creatureState.neutralized)this.dead=true;}
 getModelSceneVisual(){return {key:this,actor:false,model:{ref:this.modelRef,rotation:[0,.3,0]},x:this.x-this.width/2,y:this.y-this.height/2,w:this.width,h:this.height,time:0,componentDamage:{anchor:{damage:1-this.owner.creatureState.anchor.health/3,failed:this.dead}},anchorState:{revealedFor:this.owner.creatureState.anchor.revealedFor,neutralized:this.dead,time:this.animationClock||0}};}
 draw(ctx){
  if(ctx.levelSceneActors?.has?.(this))return;const v=this.getModelSceneVisual(),image=modelSprites.image(v.model,0,{width:128,height:160,visual:v});if(image)ctx.drawImage(image,v.x,v.y,v.w,v.h);
 }
}
