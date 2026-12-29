import {GROUND_RECOVERY_DURATION} from './GroundRecovery.js';
// Short additive reactions. They never change input, weapon ownership, or
// world position; gameplay collision/velocity owns the actual impact.
export const CREATURE_REACTIONS=Object.freeze({'ground-recovery':{duration:GROUND_RECOVERY_DURATION},lifted:{duration:.55},impact:{duration:.42},'saw-lifted':{duration:.7},'saw-struggle':{duration:.7},'saw-recoil':{duration:.28},'saw-withdrawal':{duration:.38},'intangible-miss':{duration:.36},startled:{duration:.32}});
export function beginCreatureReaction(player,id){
 if(player.dead||!CREATURE_REACTIONS[id])return;
 player.creatureReaction={id,time:0};
}
export function beginSawResistanceReaction(player){
 if(!player||player.dead||player.sawDeployed||player.combatAnimation||player.creatureReaction||player.sawResistanceCooldown>0)return false;
 beginCreatureReaction(player,'saw-recoil');player.sawResistanceCooldown=.55;return true;
}
export function beginIntangibleMissReaction(player){
 if(!player||player.dead||player.combatAnimation||player.creatureReaction||player.intangibleMissCooldown>0)return false;
 beginCreatureReaction(player,'intangible-miss');player.intangibleMissCooldown=.7;return true;
}
const attacking=player=>player.attackTimer>0||player.chainsawHeld||player.revving||player.flamethrowerFiring;
export function beginManifestationStartle(player,source,visible){
 if(!player||!visible||player.dead||player.hurtTimer>0||player.combatAnimation||player.creatureReaction||player.manifestationStartleCooldown>0||attacking(player)||Math.hypot(source.x-player.x,source.y-player.y)>180||(source.x-player.x)*(player.facing||1)<0)return false;
 beginCreatureReaction(player,'startled');player.manifestationStartleCooldown=4;return true;
}
export function beginMechanicalWithdrawal(player,moveX){
 const contact=player?.mechanicalSawContact,owner=contact?.owner;
 if(!owner||owner.dead||player.dead||player.combatAnimation||player.creatureReaction||player.sawWithdrawalCooldown>0||Math.abs(moveX)<.1||moveX*(owner.x-player.x)>=0)return false;
 beginCreatureReaction(player,'saw-withdrawal');player.sawWithdrawalCooldown=.6;player.mechanicalSawContact=null;return true;
}
export function tickCreatureReaction(player,dt){
 const elapsed=Math.max(0,Number.isFinite(dt)?dt:0);
 player.sawWithdrawalCooldown=Math.max(0,(player.sawWithdrawalCooldown||0)-elapsed);
 if(player.mechanicalSawContact){player.mechanicalSawContact.age+=elapsed;if(player.dead||player.mechanicalSawContact.owner.dead||player.mechanicalSawContact.age>.2)player.mechanicalSawContact=null;}

 player.manifestationStartleCooldown=Math.max(0,(player.manifestationStartleCooldown||0)-Math.max(0,Number.isFinite(dt)?dt:0));
 player.intangibleMissCooldown=Math.max(0,(player.intangibleMissCooldown||0)-Math.max(0,Number.isFinite(dt)?dt:0));
 player.sawResistanceCooldown=Math.max(0,(player.sawResistanceCooldown||0)-Math.max(0,Number.isFinite(dt)?dt:0));
 const reaction=player.creatureReaction;if(!reaction)return;
 reaction.time+=Math.max(0,Number.isFinite(dt)?dt:0);
 if(player.dead||player.combatAnimation||(reaction.id==='startled'&&attacking(player))||reaction.time>=CREATURE_REACTIONS[reaction.id]?.duration)player.creatureReaction=null;
}
export function sampleCreatureReaction(reaction){
 const definition=CREATURE_REACTIONS[reaction?.id];if(!definition)return {weight:0,lifted:false};
 const t=Math.max(0,Number(reaction.time)||0),duration=definition.duration;
 const smooth=n=>{n=Math.max(0,Math.min(1,n));return n*n*(3-2*n);};
 return {weight:smooth(t/.045)*(1-smooth((t-duration*.4)/(duration*.6))),groundRecovery:reaction.id==='ground-recovery',progress:Math.min(1,t/duration),lifted:['lifted','saw-lifted'].includes(reaction.id),sawLifted:reaction.id==='saw-lifted',startled:reaction.id==='startled',sawStruggle:['saw-struggle','saw-lifted'].includes(reaction.id),strugglePull:Math.sin(t*29)*.5+.5,sawRecoil:reaction.id==='saw-recoil',sawWithdrawal:reaction.id==='saw-withdrawal',intangibleMiss:reaction.id==='intangible-miss',twoHanded:['saw-lifted','saw-struggle','saw-recoil','saw-withdrawal','intangible-miss'].includes(reaction.id)};
}
