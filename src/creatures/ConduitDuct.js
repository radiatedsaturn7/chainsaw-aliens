import {recordCreatureWheelTravel} from './CreatureWheels.js';
import {creatureMobility,tickCreatureStatus} from './CreatureCombat.js';
// Explicit horizontal maintenance ducts only. Ordinary solid terrain is never
// bypassed; designers provide a clear passage and a clear exit for the body.
export function bindConduitDuct(entity,path){
 if(entity.creatureId!=='conduit'||!path||typeof path.id!=='string'||!path.id.length||path.id.length>128||![path.startX,path.endX,path.y].every(n=>Number.isFinite(n)&&Math.abs(n)<1e7)||Math.abs(path.endX-path.startX)<entity.width||Math.abs(path.endX-path.startX)>800)return;
 const saved=entity.creatureState.ductTransit;
 // Authored entrance placement faces down the duct before activation. A
 // completed saved encounter retains its ordinary persisted facing.
 if(!saved||saved.phase==='waiting')entity.facing=Math.sign(path.endX-path.startX);
 entity.conduitDuct={...path,phase:saved?.id===path.id?saved.phase:'waiting',restore:saved?.id===path.id?saved:null,time:0};
}
function save(e){const m=e.conduitDuct;e.creatureState.ductTransit={id:m.id,phase:m.phase,x:e.x,y:e.y};e.persist?.();}
export function tickConduitDuct(e,dt,player,context={}){
 const m=e.conduitDuct;if(!m||e.dead)return false;
 const s=e.creatureState,dir=Math.sign(m.endX-m.startX),inside=x=>x>=Math.min(m.startX,m.endX)-1&&x<=Math.max(m.startX,m.endX)+1;
 if(m.restore){const saved=m.restore;m.restore=null;if(saved.phase!=='waiting'){
  if(!inside(saved.x)||Math.abs(saved.y-m.y)>2||context.creaturePositionClear?.(e,saved.x,saved.y)!==true){m.phase='complete';save(e);return false;}
  e.x=saved.x;e.y=saved.y;
 }}
 if(m.phase==='complete'){e.gravity=true;return false;}
 if(!creatureMobility(s)){context.stopCreatureAttackCues?.('creature:'+e.id);m.phase='complete';e.gravity=true;save(e);return false;}
 const step=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0));
 e.window=null;e.moving=false;
 tickCreatureStatus(s,step);
 if(m.phase==='waiting'){
  // Let ordinary gravity settle the actor at the authored tunnel entrance.
  if(Math.abs(e.x-m.startX)>16){m.phase='complete';save(e);return false;}
  if(Math.abs(e.y-m.y)>2){e.gravity=true;return true;}
  s.phase='dormant';s.attack=null;
  if(Math.abs(player.x-e.x)<420||e.hurtTimer>0){m.phase='warning';m.time=0;context.creatureCue?.('conduit','duct-anticipation',e.x,'creature:'+e.id);save(e);}
  return true;
 }
 e.gravity=false;e.vy=0;e.facing=dir;s.attack=null;s.phase='idle';
 if(m.phase==='warning'){m.time+=step;if(m.time>=.9){m.phase='travelling';save(e);}return true;}
 if(m.phase!=='travelling'){m.phase='complete';e.gravity=true;save(e);return false;}
 const travel=Math.min(Math.abs(m.endX-e.x),38*creatureMobility(s)*step),steps=Math.max(1,Math.ceil(travel/3));
 for(let i=0;i<steps;i++){
  const x=e.x+dir*travel/steps;
  if(context.creaturePositionClear?.(e,x,m.y)!==true)break;
  recordCreatureWheelTravel(e,dir*travel/steps);e.x=x;e.y=m.y;e.moving=travel>0;e.conduitTravel=(e.conduitTravel||0)+travel/steps;
 }
 if(Math.abs(e.x-m.endX)<.01){m.phase='complete';e.gravity=true;s.phase='recovery';s.phaseTime=0;}
 save(e);return true;
}
