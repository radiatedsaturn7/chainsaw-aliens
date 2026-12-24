// The terrain solver owns vertical movement. This only cancels unsupported
// attacks and provides a short, interruptible mechanical landing recovery.
export function tickExcavatorLanding(entity,dt,context={}){
 if(entity.creatureId!=='excavator'||entity.creatureState.neutralized)return false;
 const s=entity.creatureState;
 let motion=entity.excavatorLanding;
 if(entity.vy>80){
  if(!motion||motion.phase!=='falling')motion=entity.excavatorLanding={phase:'falling',time:0,startY:entity.y};
  motion.time+=dt;
 }else if(motion?.phase==='falling'&&entity.vy===0){
  if(entity.y-motion.startY<12){entity.excavatorLanding=null;return false;}
  motion.phase='landing';motion.time=0;context.creatureCue?.('excavator','ground-impact',entity.x);
 }else if(motion?.phase==='landing'){
  motion.time+=dt;if(motion.time>=.55){entity.excavatorLanding=null;return false;}
 }
 if(!motion)return false;
 if(s.attack||entity.window)context.stopCreatureAttackCues?.('creature:'+entity.id);
 entity.window=null;entity.moving=false;s.attack=null;s.phase='recovery';s.phaseTime=0;
 // An attack already queued before support was lost must not reopen a window.
 s.events=s.events.filter(e=>!['attack-window','telegraph','move','investigate'].includes(e.type)&&!(e.type==='sound'&&/-(anticipation|execution)$/.test(e.cue)));
 return true;
}
