import {tickMechanicalSawBinding} from './MechanicalSawBinding.js';
import {beginMechanicalWithdrawal} from '../characters/CreatureReactions.js';
import {componentExposed} from './CreatureCombat.js';
import {resolveAttackIntent} from './AttackIntent.js';
// Choose by the space occupied in front of Rob, not enemy insertion order.
// A wide machine may straddle him; its forward half remains a valid target.
export function mechanicalCutTarget(player,enemies){
 const facing=player.facing<0?-1:1;let selected=null,best=Infinity,tie=Infinity;
 for(const enemy of enemies){
  const anchor=enemy.type==='creature-prototype-anchor'&&enemy.owner?.creatureState?.anchor?.revealedFor>0&&!enemy.owner?.creatureState?.neutralized;
  if(enemy.dead||(!anchor&&(enemy.creatureDefinition?.anatomy!=='machine'||!enemy.creatureState?.physical||enemy.creatureState.neutralized)))continue;
  const dx=(enemy.x-player.x)*facing,dy=Math.abs(enemy.y-player.y),halfWidth=Math.max(0,enemy.width||0)/2,halfHeight=Math.max(0,enemy.height||0)/2;
  if(dx+halfWidth<0||Math.abs(dx)>=100+halfWidth||dy>=100+halfHeight)continue;
  const distance=Math.hypot(Math.max(0,dx-halfWidth),Math.max(0,dy-halfHeight-Math.max(0,player.height||0)/2)),center=Math.hypot(dx,dy);
  if(distance<best||(distance===best&&center<tie)){selected=enemy;best=distance;tie=center;}
 }
 return selected;
}
// Ordinary directional attack selects a physical cutting stance near machines.
// Blend directions without teleporting targets or locking locomotion/input.
export function tickMechanicalCut(player,enemies,{active=false,down=false,up=false,heldSeconds=0,dt=0,moveX=0,jump=false,chainsawEquipped=true}={}){
 // Keep one authoritative pose throughout held contact, not only damage pulses.
 player.creatureSawContactPose=Boolean(player.creatureSawContactPose&&active&&chainsawEquipped&&!player.dead&&!player.combatAnimation&&!player.sawDeployed);
 tickMechanicalSawBinding(player,enemies,{active,chainsawEquipped,moveX,jump,dt});
 if(chainsawEquipped&&player.onGround)beginMechanicalWithdrawal(player,moveX);else if(!chainsawEquipped)player.mechanicalSawContact=null;
 const enabled=active&&(player.onGround||player.mechanicalSawBinding?.lifting)&&!player.dead&&!player.combatAnimation;
 const nearby=enabled?mechanicalCutTarget(player,enemies):null;
 // Authored contact height helps a simple held attack reach an exposed low component.
 // Directional input still takes priority in the intent resolver.
 const contact=nearby?.type==='creature-prototype-anchor'?{cutHeight:.35}:nearby?.creatureDefinition?.components?.find(c=>Number.isFinite(c.cutHeight)&&!nearby.creatureState.components?.[c.id]?.failed&&componentExposed(nearby.creatureState,c.id));
 // A grounded player can stand on a low machine; reach beneath the feet
 // instead of continuing a horizontal low cut over its exposed center.
 const below=!!nearby&&player.y<nearby.y&&Math.abs(player.x-nearby.x)<Math.max(0,nearby.width||0)/2&&player.y+Math.max(0,player.height||0)/2<=nearby.y+Math.max(0,nearby.height||0)/2;
 const intent=nearby?resolveAttackIntent({weapon:'chainsaw',directionY:down?1:up?-1:below?1:0,heldSeconds,target:{physical:true,posture:nearby.creatureState?.posture},componentHeight:contact?.cutHeight??.9}):null;
 const action=intent?({'low-cut':'low','downward-cut':'low','overhead-cut':'overhead','sustained-cut':'sustained','forward-thrust':'thrust','grounded-cut':contact?.cutHeight<.6?'low':'sustained'}[intent.action]||null):null;
 const raised=nearby?.creatureDefinition?.components?.find(c=>Number.isFinite(c.cutGripHeight)&&!nearby.creatureState.components?.[c.id]?.failed&&componentExposed(nearby.creatureState,c.id));
 // Blend the shared two-hand grip to the authored internal cutting height.
 // This moves the actual rig and blade; collision reach stays unchanged.
 const targetHeight=action==='sustained'?Math.max(1.02,Math.min(1.4,raised?.cutGripHeight??1.02)):1.02;
 const oldHeight=Number.isFinite(player.mechanicalSustainedHeight)?player.mechanicalSustainedHeight:1.02;
 const heightStep=Math.max(0,Number.isFinite(dt)?dt:0)*3.2;
 player.mechanicalSustainedHeight=oldHeight+Math.max(-heightStep,Math.min(heightStep,targetHeight-oldHeight));
 const thrustAllowed=chainsawEquipped&&player.onGround&&!player.dead&&!player.combatAnimation&&!player.creatureRestraint&&!player.creatureReaction;
 const thrustStep=Math.max(0,Number.isFinite(dt)?dt:0)/.12;
 player.mechanicalThrustWeight=thrustAllowed?Math.max(0,Math.min(1,(player.mechanicalThrustWeight||0)+(action==='thrust'?thrustStep:-thrustStep))):0;
 const step=Math.max(0,Number.isFinite(dt)?dt:0)/.12;
 for(const [id,field] of [['low','mechanicalCutWeight'],['overhead','mechanicalOverheadWeight'],['sustained','mechanicalSustainedWeight']]){
  player[field]=enabled?Math.max(0,Math.min(1,(player[field]||0)+(action===id?step:-step))):0;
 }
 player.mechanicalDownwardWeight=enabled?Math.max(0,Math.min(1,(player.mechanicalDownwardWeight||0)+(action==='low'&&below?step:-step))):0;
 return player.mechanicalCutWeight;
}
export const mechanicalCutActive=player=>(player.mechanicalCutWeight||0)+(player.mechanicalOverheadWeight||0)+(player.mechanicalSustainedWeight||0)+(player.mechanicalThrustWeight||0)>0;

// Tap attacks resolve on release in GameCore. Put the grip at contact before
// its existing damage query, then let tickMechanicalCut recover the pose.
export function commitMechanicalThrust(player,enemies){
 if(!player.onGround||player.dead||player.combatAnimation||player.creatureRestraint||player.creatureReaction||player.aimingUp||player.aimingDown||(player.mechanicalCutWeight||0)+(player.mechanicalOverheadWeight||0)+(player.mechanicalSustainedWeight||0)>.1)return false;
 const target=mechanicalCutTarget(player,enemies);
 if(!target||target.type==='creature-prototype-anchor'||target.creatureDefinition.components?.some(c=>c.cutHeight<.6&&!target.creatureState.components[c.id]?.failed&&componentExposed(target.creatureState,c.id)))return false;
 player.mechanicalThrustWeight=1;return true;
}
