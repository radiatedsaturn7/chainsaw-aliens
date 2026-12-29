import {beginCreatureReaction} from '../characters/CreatureReactions.js';
const attacks={demolisher:['ball-sweep','overhead-impact','pendulum','stomp'],excavator:['arm-sweep','overhead','emerge','charge'],loader:['charge','crush'],compactor:['ram'],assembler:['arm-strike']};
export function beginCreatureHeavyImpact(owner,attack,player,damaged){
 if(!damaged||player.dead||player.combatAnimation||player.creatureRestraint||!attacks[owner.creatureId]?.includes(attack))return false;
 const direction=Math.sign(player.x-owner.x)||owner.facing||1;
 // Loader already supplies collision-limited pushing during its active attack.
 player.creatureHeavyImpact={time:0,direction,speed:owner.creatureId==='loader'?0:150,recovering:false};
 beginCreatureReaction(player,'impact');return true;
}
export function tickCreatureHeavyImpact(player,dt,input={},context={}){
 const hit=player.creatureHeavyImpact;if(!hit)return;
 const elapsed=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0));
 if(player.dead||player.combatAnimation||player.creatureRestraint||input.wasPressed?.('jump')){
  player.creatureHeavyImpact=null;if(player.creatureReaction?.id==='ground-recovery')player.creatureReaction=null;return;
 }
 // The impulse ends after .18s, but a long fall must still recover on landing.
 // Leaving support during recovery returns to the airborne waiting state.
 if(hit.recovering&&!player.onGround){
  hit.recovering=false;if(player.creatureReaction?.id==='ground-recovery')player.creatureReaction=null;
 }
 const before=hit.time;hit.time=Math.min(.18,hit.time+elapsed);
 const end=Math.min(.18,hit.time),start=Math.min(.18,before);
 // Integrate a decaying impulse exactly, independent of frame rate.
 const distance=hit.direction*hit.speed*((end-start)-(end*end-start*start)/.36);
 const steps=Math.max(1,Math.ceil(Math.abs(distance)/2));
 for(let i=0;i<steps;i++){
  const next=player.x+distance/steps;
  if(context.playerPositionClear?.(next,player.y)===false){hit.speed=0;break;}
  player.x=next;
 }
 if(!hit.recovering&&hit.time>=.12&&player.onGround){hit.recovering=true;beginCreatureReaction(player,'ground-recovery');}
 if(hit.recovering&&player.creatureReaction?.id!=='ground-recovery')player.creatureHeavyImpact=null;
}
