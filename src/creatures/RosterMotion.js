import {usesCreaturePivotTurn} from './CreaturePivotTurn.js';
import {creatureDefinition} from './CreatureCatalog.js';
import {captureChargeRecovery} from './CreatureChargeRecovery.js';
import {creatureHeatPursuitScale} from './CreatureHeatResponse.js';
import {recordCreatureWheelTravel} from './CreatureWheels.js';
import {creatureMobility} from './CreatureCombat.js';
// Root movement is swept against the existing level collider. Charges commit
// to their initial direction; an enemy never teleports Rob into a paired pose.
const speeds={demolisher:24,excavator:28,caretaker:26,employee:42,loader:26,scroller:54,compactor:20,display:32,conduit:38,broadcaster:18,extinguisher:34,assembler:22};
const charges={'charge':180,'chair-charge':210,'ram':145,'lunge':160,'push':85};
export function moveCreature(e,distance,context){
 const steps=Math.max(1,Math.ceil(Math.abs(distance)/5)),step=distance/steps;
 for(let i=0;i<steps;i++){
  if(context.creaturePositionClear?.(e,e.x+step,e.y)===false||context.isWallAhead?.(e)===true)return false;
  if(context.moveCreatureCargo?.(e,step)===false)return false;
  if(e.creatureId==='demolisher'){const mobility=creatureMobility(e.creatureState);if(mobility>0)e.demolisherGaitCycle=(e.demolisherGaitCycle||0)+Math.abs(step)/(24*mobility*(mobility<1?2.4:2));}
  e.x+=step;if(e.creatureId==='conduit')e.conduitTravel=(e.conduitTravel||0)+step*e.facing;recordCreatureWheelTravel(e,step);if(e.creatureId==='scroller')e.scrollerTravel=(e.scrollerTravel||0)+step*e.facing;if(e.creatureId==='display')e.displayTravel=(e.displayTravel||0)+step*e.facing;
 }
 return true;
}
export function tickRosterMotion(e,dt,context){
 const s=e.creatureState,mobility=creatureMobility(s);if(!mobility||!s.physical)return;
 if(s.phase==='active'&&charges[s.attack]){
  const moved=moveCreature(e,e.facing*charges[s.attack]*mobility*Math.min(.25,dt),context);
  e.moving=moved;if(!moved){
   captureChargeRecovery(e);
   s.phase='recovery';s.phaseTime=0;e.window=null;e.disturbance=.3;
   const attack=(e.creatureDefinition||creatureDefinition(e.creatureId))?.attacks.find(a=>a.id===s.attack);
   if(attack)e.attackClock=attack.anticipation+attack.active;
   e.animationClock=0;context.stopCreatureAttackCues?.('creature:'+e.id);
  }
 }
}
export function moveRosterToward(e,event,dt,context){
 const speed=speeds[e.creatureId];if(!speed||!event.mobility)return;
 if(usesCreaturePivotTurn(e)&&e.facing!==event.direction){e.requestedTurnFacing=event.direction;return;}
 const before=e.x;e.facing=event.direction;e.moving=moveCreature(e,event.direction*speed*event.mobility*creatureHeatPursuitScale(e.creatureState)*Math.min(.25,dt),context);
 if(e.creatureId==='demolisher')e.moving=Math.abs(e.x-before)>.001;
}
