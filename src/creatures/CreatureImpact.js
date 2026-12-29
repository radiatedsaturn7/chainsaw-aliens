import {beginCreatureReaction} from '../characters/CreatureReactions.js';
// Loader contacts use existing player collision and velocities. No paired pose,
// input lock, or teleport to a fork socket is introduced.
export function tickLoaderContact(owner,window,dt,player,context={}){
 if(owner.creatureId!=='loader'||player.dead||owner.creatureState.components.lift.failed&&window.attack==='lift')return;
 const direction=owner.facing<0?-1:1;
 if(window.attack==='lift'){
  if(window.lifted)return;
  window.lifted=true;
  // Cancel an upward impulse under a ceiling; ordinary player gravity and
  // collision handle the flight and landing on subsequent frames.
  if(context.playerPositionClear?.(player.x,player.y-4)!==false){
   beginCreatureReaction(player,'lifted');
   player.vy=Math.min(Number(player.vy)||0,-320);player.onGround=false;
  }
  return;
 }
 if(!['charge','push','crush'].includes(window.attack))return;
 // Rear contact cannot drag Rob through the machine to its leading forks.
 if((player.x-owner.x)*direction<0)return;
 if(!window.hit)beginCreatureReaction(player,'impact');
 const distance=(window.attack==='push'?85:window.attack==='charge'?180:145)*Math.max(0,Math.min(.25,Number.isFinite(dt)?dt:0));
 const steps=Math.max(1,Math.ceil(distance/2)),step=direction*distance/steps;
 for(let i=0;i<steps;i++){
  if(context.playerPositionClear?.(player.x+step,player.y)===false){
   // A pinned target stops the committed drive. Only one crushing event per
   // attack, and normal invulnerability remains authoritative.
   if(!window.crushed){window.crushed=true;player.takeDamage?.(window.damage+1);context.creatureCue?.('loader','crush-contact',owner.x);}
   owner.creatureState.phase='recovery';owner.creatureState.phaseTime=0;window.remaining=0;return;
  }
  player.x+=step;
 }
}
