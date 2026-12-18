import {recordCreatureWheelTravel} from './CreatureWheels.js';
// A short physical tether, never a QTE or a cinematic lock. Ordinary movement,
// jumping and weapon use stay available. Only a contacting appendage can grab.
export const RESTRAINT_COMPONENTS={caretaker:{restrain:'restraint-arm',drag:'restraint-arm'},compactor:{collect:'collector'},conduit:{constrict:'front-link'},scroller:{grab:'screen'},display:{grab:'exterior'}};
export function releaseCreatureRestraint(player,reason='released'){
 const hold=player?.creatureRestraint;if(!hold)return false;
 const owner=hold.owner;owner.restrainingPlayer=false;owner.creatureState.restrained=false;
 owner.context?.stopCreatureAttackCues?.('creature:'+owner.id);
 if(owner.creatureState.events)owner.creatureState.events=owner.creatureState.events.filter(e=>!(e.type==='sound'&&/-(anticipation|execution)$/.test(e.cue)));
 if(!owner.dead&&!owner.creatureState.neutralized){owner.creatureState.phase='recovery';owner.creatureState.phaseTime=0;}
 owner.window=null;owner.grabCooldown=3;player.creatureRestraint=null;player.creatureMoveScale=1;player.creatureDragVelocity=0;player.creatureReleaseRemaining=.18*Math.max(0,Math.min(1,player.creatureBraceWeight||0));
 player.creatureEscapeReason=reason;return true;
}
export function beginCreatureRestraint(owner,player,attack,contact=null){
 const componentId=RESTRAINT_COMPONENTS[owner.creatureId]?.[attack];
 if(!componentId||owner.dead||player.dead||player.creatureRestraint||owner.grabCooldown>0||owner.creatureState.components[componentId]?.failed)return false;
 player.creatureRestraint={owner,componentId,contactJoint:contact?.joint||null,remaining:2.2,escape:0,length:Math.hypot(owner.x-player.x,owner.y-player.y)+18};
 player.creatureMoveScale=.45;owner.restrainingPlayer=true;owner.creatureState.restrained=true;
 return true;
}
export function tickCreatureRestraint(player,dt,input={},context={}){
 if(player)player.creatureDragVelocity=0;
 const hold=player?.creatureRestraint;if(!hold){if(player){player.creatureReleaseRemaining=Math.max(0,(player.creatureReleaseRemaining||0)-Math.max(0,dt));player.creatureBraceWeight=player.creatureReleaseRemaining/.18;}return;}
 const owner=hold.owner,s=owner.creatureState;dt=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0));
 if(player.dead||owner.dead||s.neutralized||s.components[hold.componentId]?.failed||context.ownerPresent===false){releaseCreatureRestraint(player,'appendage-disabled');return;}
 hold.remaining-=dt;
 const direction=(input.isDown?.('right')?1:0)-(input.isDown?.('left')?1:0),away=Math.sign(player.x-owner.x)||-owner.facing;
 if(direction===away)hold.escape+=dt*(input.isDown?.('jump')?1.8:1);else hold.escape=Math.max(0,hold.escape-dt*.3);
 if(hold.escape>=.8||hold.remaining<=0||Math.hypot(player.x-owner.x,player.y-owner.y)>hold.length+65){releaseCreatureRestraint(player,hold.escape>=.8?'pulled-free':'released');return;}
 player.creatureMoveScale=.45;player.creatureBraceWeight=Math.min(1,(2.2-hold.remaining)/.15);
 // Dragging remains grounded, slow and collision-limited. Never pull through
 // a wall or snap the player to a socket when the original hit was distant.
 if(owner.creatureId==='caretaker'&&Math.abs(player.y-owner.y)<owner.height/2+player.height){
  const shift=-owner.facing*18*dt,nx=owner.x+shift;
  if(owner.context?.creaturePositionClear?.(owner,nx,owner.y)!==false){
   const px=player.x+shift;if(context.playerPositionClear?.(px,player.y)!==false){owner.x=nx;recordCreatureWheelTravel(owner,shift);player.x=px;player.creatureDragVelocity=dt>0?shift/dt:0;}
  }
 }
}
