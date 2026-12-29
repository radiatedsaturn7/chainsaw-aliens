import {getBuiltInActorMechanicalSawSegment} from '../entities/BuiltInActorVisuals.js';
import {creatureSocketPoint,streamTouchesRect} from './CreatureContacts.js';
import {clipCreatureBeam} from './CreatureBeam.js';
import {creatureBootWorldPathClear} from './CreatureBootContact.js';
import {planGroundedCut} from './GroundedCutContact.js';
import {finisherById} from '../combat/CombatChoreography.js';
const bladeAt=(p,time)=>getBuiltInActorMechanicalSawSegment(Object.assign(Object.create(Object.getPrototypeOf(p)),p,{combatAnimation:{id:'overhead-slash',time}}));
const torsoRects=e=>['abdomen','chest'].map(name=>creatureSocketPoint(e.inspectionModel,e.getModelSceneVisual(),e.interactionSockets[name])).filter(Boolean).map(p=>({x:p.x-3,y:p.y-3,w:6,h:6}));
export function groundedCutBladeClear(game,blade){
 if(!blade)return false;
 const end=clipCreatureBeam(game.world,game.abilities,blade.start,blade.end);
 return Math.hypot(end.x-blade.end.x,end.y-blade.end.y)<.01;
}
export function planGroundedCreatureCut(game,enemy){
 if(!['scroller','display'].includes(enemy?.creatureId)||!enemy.inspectionModel?.validatedFinishers?.includes('overhead-slash'))return null;
 const p=game.player,state=enemy.creatureState;
 if(enemy.facing!==-p.facing||(state.attack&&state.phase!=='recovery')||!['idle','recovery','stagger'].includes(state.phase))return null;
 const clip=finisherById('overhead-slash'),times=[...new Set([0,clip.impact,clip.duration,...Array.from({length:Math.ceil(clip.duration*60)},(_,i)=>i/60)])].sort((a,b)=>a-b);
 const samples=times.map(time=>({time,segment:bladeAt(p,time)}));
 const plan=planGroundedCut({samples,torsoRects:torsoRects(enemy),impact:clip.impact,facing:p.facing,approachClear:plan=>creatureBootWorldPathClear(plan,game),bladeClear:blade=>groundedCutBladeClear(game,blade)});
 return plan?{...plan,enemyX:enemy.x,enemyY:enemy.y}:null;
}
export function groundedCreatureCutContact(game,enemy){
 const blade=bladeAt(game.player,finisherById('overhead-slash').impact);
 return groundedCutBladeClear(game,blade)&&torsoRects(enemy).some(r=>streamTouchesRect([blade.start,blade.end],blade.radius,r));
}
export function currentGroundedCutBladeClear(game){return groundedCutBladeClear(game,getBuiltInActorMechanicalSawSegment(game.player));}
