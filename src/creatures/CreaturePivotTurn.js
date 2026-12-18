import {humanoidCreatureTurnStep} from './HumanoidCreatureTurn.js';
import {demolisherTurnStep} from './DemolisherTurn.js';
import {excavatorTurnStep,leggedTurnCenterShift} from './ExcavatorTurn.js';
import {steeredTurnFraction,recordSteeredTurn} from './CreatureSteering.js';
import {watcherTurnStep} from './WatcherTurn.js';
import {creatureBodyRects} from './CreatureSeparation.js';
import {moveCreature} from './RosterMotion.js';
import {recordEmployeeTurn} from './EmployeeCasterTurn.js';
import {creatureMobility} from './CreatureCombat.js';
const widths=new WeakMap();
function sweepWidth(e){
 let width=widths.get(e.inspectionModel);if(width===undefined){const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(const v of e.inspectionModel.vertices)for(let i=0;i<3;i++){min[i]=Math.min(min[i],v.position[i]);max[i]=Math.max(max[i],v.position[i]);}width=Math.hypot(max[0]-min[0],max[2]-min[2])/Math.max(.001,max[1]-min[1]);widths.set(e.inspectionModel,width);}
 return Math.max(e.width,e.height*width);
}
const durations=Object.freeze({extinguisher:.8,employee:.65,caretaker:.9,broadcaster:1.1,assembler:1.2,compactor:1.4,watcher:1.82,loader:1.8,excavator:3.6,conduit:2.4,demolisher:3.2,scroller:1.6,display:2});
export const usesCreaturePivotTurn=e=>Object.hasOwn(durations,e.creatureId);
const turnKey=e=>e.creatureId==='employee'?'chairTurn':e.creatureId==='extinguisher'?'trackedTurn':'pivotTurn';
// Powered bases pivot in place; Watcher uses alternating support tripods.
// Commit direction, suspend attacks, and keep render/contact yaw identical.
const overlap=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
function playerBlocksTurn(e,key,turn,angle,player){
 if(!player||player.dead)return false;
 const w=player.width||22,h=player.height||34,body=player.rect||{x:player.x-w/2,y:player.y-h/2,w,h};
 // Reserve the full chassis sweep before starting; later checks catch a
 // player entering the remaining turn without forcing them out of the way.
 if(turn.progress===0)angle=(turn.to-turn.from)*Math.PI/2;
 const before=creatureBodyRects(e).reduce((sum,r)=>sum+overlap(r,body),0),steps=Math.max(1,Math.ceil(Math.abs(angle-turn.angle)/.04));
 for(let i=1;i<=steps;i++){
  const candidate=Object.create(e);candidate[key]={...turn,angle:turn.angle+(angle-turn.angle)*i/steps};candidate.x=e.x+leggedTurnCenterShift(e,candidate[key].angle)-leggedTurnCenterShift(e,turn.angle);
  if(creatureBodyRects(candidate).reduce((sum,r)=>sum+overlap(r,body),0)>before+1e-6)return true;
 }
 return false;
}
export function tickCreaturePivotTurn(e,dt,previousFacing,player,context,entryPose=null){
 if(!usesCreaturePivotTurn(e))return false;
 if(e.creatureId==='watcher'&&e.creatureState.posture==='grounded'&&e.watcherMotion.hang>0)return false;
 const state=e.creatureState,mobility=creatureMobility(state);
 if(['scroller','display'].includes(e.creatureId)&&state.phase==='activation'){e.facing=previousFacing;return false;}
 if(!mobility){e.facing=previousFacing;return false;}
 if(!['idle','activation'].includes(state.phase))return false;
 const key=turnKey(e);let turn=e[key];
 if(!turn&&e.facing!==previousFacing){turn=e[key]={from:previousFacing,to:e.facing,progress:0,angle:0,entryPose};}
 if(!turn)return false;
 e.facing=turn.from;e.moving=false;
 const width=sweepWidth(e),proxy=Object.create(e);proxy.width=width;
 const progress=Math.min(1,turn.progress+Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0))*mobility/durations[e.creatureId]);
 const smooth=progress*progress*(3-2*progress),angle=['scroller','display'].includes(e.creatureId)?humanoidCreatureTurnStep(progress,(turn.to-turn.from)*Math.PI/2).angle:e.creatureId==='demolisher'?demolisherTurnStep(progress,(turn.to-turn.from)*Math.PI/2).angle:e.creatureId==='excavator'?excavatorTurnStep(progress,(turn.to-turn.from)*Math.PI/2).angle:e.creatureId==='watcher'?watcherTurnStep(progress,(turn.to-turn.from)*Math.PI/2).angle:(turn.to-turn.from)*Math.PI/2*(['loader','conduit'].includes(e.creatureId)?steeredTurnFraction(progress):smooth);
 if(context.creatureTurnClear?.(e,angle)===false)return true;
 const playerBlocked=playerBlocksTurn(e,key,turn,angle,player);
 if(playerBlocked){
  if(e.creatureId==='watcher'||e.creatureId==='loader'||e.creatureId==='excavator'||e.creatureId==='conduit'||e.creatureId==='demolisher'||['scroller','display'].includes(e.creatureId))return true;
  // Small clearance steps remain possible if gravity or an approaching
  // player obstructs a partly completed turn. They may not deepen overlap.
  const distance=(Math.sign(e.x-player.x)||e.facing)*18*mobility*Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0));
  const w=player.width||22,h=player.height||34,body=player.rect||{x:player.x-w/2,y:player.y-h/2,w,h},rects=creatureBodyRects(e);
  const before=rects.reduce((sum,r)=>sum+overlap(r,body),0),after=rects.reduce((sum,r)=>sum+overlap({...r,x:r.x+distance},body),0);
  if(after<=before+1e-6&&context.creaturePositionClear?.(proxy,e.x+distance,e.y)!==false)e.moving=moveCreature(e,distance,context);
  return true;
 }
 const centerShift=leggedTurnCenterShift(e,angle)-leggedTurnCenterShift(e,turn.angle);
 if(context.creaturePositionClear?.(proxy,e.x+centerShift,e.y)===false)return true;
 e.x+=centerShift;
 const before=turn.angle;turn.progress=progress;turn.angle=angle;
 if(['loader','conduit'].includes(e.creatureId))recordSteeredTurn(e,turn.angle-before,turn.progress);
 else if(e.creatureId==='employee')recordEmployeeTurn(e,turn.angle-before,turn.progress);
 else if(e.creatureId==='extinguisher')e.trackTurnTravel=(e.trackTurnTravel||0)-(turn.angle-before)*.55;
 else if(!['watcher','excavator','demolisher','scroller','display'].includes(e.creatureId))e.wheelPivotYaw=(e.wheelPivotYaw||0)+(turn.angle-before);
 if(turn.progress>=1){e.facing=turn.to;e[key]=null;}
 return true;
}
export const creaturePivotTurnYaw=e=>e[turnKey(e)]?.angle||0;
