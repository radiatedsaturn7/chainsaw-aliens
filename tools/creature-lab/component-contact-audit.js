// Browser-only diagnostic for real encounter routes. Samples the native render
// at accepted blade contact, before damage reactions change either pose.
import * as T from '/src/vendorBridge/three.js';
import {getBuiltInActorMechanicalSawSegment} from '/src/entities/BuiltInActorVisuals.js';
import {clipCreatureBeam} from '/src/creatures/CreatureBeam.js';
import {streamTouchesRect} from '/src/creatures/CreatureContacts.js';
export function installComponentContactAudit(game, enemy) {
 const samples=[];
 const receive=enemy.canReceiveSawSegment;
 let contact=null;
 enemy.canReceiveSawSegment=function(segment,player){
  const accepted=receive.call(this,segment,player);contact=null;
  if(!accepted)return accepted;
  contact={segment,raw:getBuiltInActorMechanicalSawSegment(player),player,rects:(this.contactComponents||[]).map(r=>({...r}))};
  return accepted;
 };
 const damage=enemy.damage;
 enemy.damage=function(...args){
  const before=Object.fromEntries(Object.entries(this.creatureState.components).map(([id,c])=>[id,c.health]));
  let sample=null;
  if(contact){
  const {segment,raw,player,rects}=contact;
  game.draw();
  const mesh=game.levelScene3D?.entries.get(player)?.native?.attachments.get('flame-saw')?.mesh;
  if(!mesh)throw Error('Missing native saw at accepted creature contact');
  const points=[.25,1.25].map(z=>mesh.localToWorld(new T.Vector3(0,.075,z))).map(p=>({x:p.x,y:-p.y}));
  const clipped=[points[0],clipCreatureBeam(game.world,game.abilities,points[0],points[1])];
  sample={playerState:player.state,renderState:game.levelScene3D?.entries.get(player)?.native?.state,renderLocomotion:game.levelScene3D?.entries.get(player)?.native?.lastLocomotion,reaction:player.creatureReaction?.id,raw,points,facing:player.facing,posture:this.creatureState.posture,low:player.mechanicalCutWeight||0,sustained:player.mechanicalSustainedWeight||0,overhead:player.mechanicalOverheadWeight||0,downward:player.mechanicalDownwardWeight||0,bladeError:Math.max(...points.map((p,i)=>Math.hypot(p.x-raw[i?'end':'start'].x,p.y-raw[i?'end':'start'].y))),clippedError:Math.max(...clipped.map((p,i)=>Math.hypot(p.x-segment[i?'end':'start'].x,p.y-segment[i?'end':'start'].y))),renderedComponents:rects.filter(r=>streamTouchesRect(clipped,segment.radius,r)).map(r=>r.component)};
  }
  contact=null;
  const result=damage.apply(this,args);
  if(!['fire','flamethrower'].includes(args[1]))for(const [component,state]of Object.entries(this.creatureState.components))if(state.health<before[component])samples.push({...sample,component,before:before[component],after:state.health,confirmed:!!sample});
  return result;
 };
 return samples;
}
