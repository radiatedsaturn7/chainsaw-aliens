import {unfinishedObservationProfile} from './UnfinishedHistory.js';
import {demolisherGroundContactFraction} from './DemolisherMotion.js';
import {creatureDefinition} from './CreatureCatalog.js';
import {creatureMobility,tickCreatureStatus} from './CreatureCombat.js';
const emit=(s,type,detail={})=>{s.events.push({type,...detail});if(s.events.length>64)s.events.shift();};
const finite=(n,fallback=0)=>Number.isFinite(n)?n:fallback;
const phase=(s,next)=>{s.phase=next;s.phaseTime=0;emit(s,'animation',{state:next,attack:s.attack});};
const attackDefinition=s=>creatureDefinition(s.id).attacks.find(a=>a.id===s.attack);
function availableAttacks(s,d){
 return d.attacks.filter(a=>{
  if(s.id==='demolisher'&&(creatureMobility(s)===0||s.components.suspension.failed&&a.id!=='stomp'))return false;
  if(s.id==='watcher'&&((s.posture==='grounded'&&a.id==='descend')||(s.posture!=='grounded'&&a.id==='leg-strike')||(s.components.legs.failed&&a.id==='leg-strike')||(s.cooldowns?.[a.id]>0)))return false;
  if(s.id==='watcher'&&s.components.optics.failed&&['alarm','track-beam'].includes(a.id))return false;
  if(s.id==='scroller'&&s.components.screen.failed&&a.id==='disorient')return false;
  if(s.id==='caretaker'&&s.components['restraint-arm'].failed&&['restrain','drag'].includes(a.id))return false;
  if(s.id==='caretaker'&&s.components['treatment-arm'].failed&&['injection','arm-sweep'].includes(a.id))return false;
  if(s.id==='extinguisher'&&s.components.nozzle.failed&&['suppress','pressure-blast','arm-strike'].includes(a.id))return false;
  if(s.id==='assembler'&&(s.components['arm-left'].failed||s.components['arm-right'].failed)&&a.id==='assemble')return false;
  if(s.id==='assembler'&&s.components['arm-right'].failed&&a.id==='launch-scrap')return false;
  if(s.id==='assembler'&&s.components['arm-left'].failed&&s.components['arm-right'].failed&&a.id==='arm-strike')return false;
  if(s.id==='loader'&&s.components.lift.failed&&['lift','crush'].includes(a.id))return false;
  if(s.id==='employee'&&s.components.cables.failed&&['cable-lash','discharge'].includes(a.id))return false;
  if(s.id==='conduit'&&s.components['front-link'].failed&&['emerge','constrict','lunge'].includes(a.id))return false;
  if(s.id==='compactor'&&s.components.collector.failed&&a.id==='collect')return false;
  if(s.id==='broadcaster'&&s.components['speaker-left'].failed&&s.components['speaker-right'].failed)return false;
  if(s.id==='excavator'&&s.components['digging-arm'].failed&&['arm-sweep','overhead','emerge'].includes(a.id))return false;
  if(creatureMobility(s)===0&&['charge','chair-charge','ram','spin','lunge','push'].includes(a.id))return false;
  return true;
 });
}
// Eligibility is resolved first. Prefer the least recently used candidates so
// every available move gets a turn; randomize equally fresh choices after the
// authored opening attack. A one-move pool remains valid despite repetition.
export function selectCreatureAttack(pool,history=[],random=Math.random){
 if(!pool.length)return null;
 if(!history.length)return pool[0];
 const recency=pool.map(a=>history.lastIndexOf(a.id)),oldest=Math.min(...recency);
 const candidates=pool.filter((a,i)=>recency[i]===oldest);
 const roll=Math.max(0,Math.min(.999999,Number(random())||0));
 return candidates[Math.floor(roll*candidates.length)];
}
// Adapter contract: movement, hit volumes, sounds and authored environmental
// changes consume these events. This module never directly moves a player,
// mutates arbitrary tiles, or creates another enemy.
export function tickCreatureBehavior(state,dt,observation={}){
 const d=creatureDefinition(state.id);if(!d)throw Error('Unknown creature behavior');
 let remaining=Math.min(.25,Math.max(0,finite(dt))); // No instant attacks after tab suspension.
 tickCreatureStatus(state,remaining);
 for(const id of Object.keys(state.cooldowns||{}))state.cooldowns[id]=Math.max(0,state.cooldowns[id]-remaining);
 if(state.phase!=='active'&&state.phase!=='anticipation'){state.repairTargetId=null;state.repairReady=false;}
 if(state.neutralized)return;
 state.noiseMemory=Math.max(0,(state.noiseMemory||0)-remaining);
 if(observation.noiseAudible&&Number.isFinite(observation.noisePosition?.x)){state.noiseMemory=3;state.noisePosition={...observation.noisePosition};}
 // A committed turn pauses actions, not cooling, cooldowns or hearing.
 if(observation.suspendActions)return;
 const distance=Math.max(0,finite(observation.distance,Infinity));
 if(d.anatomy==='manifestation'){
  state.phaseTime+=remaining;
  const manifestation=state.id==='unfinished'?unfinishedObservationProfile(state,observation.priorObservations):{approachDistance:90,watchSeconds:6};
  if(state.phase==='idle'||state.phase==='dormant'){
   if(state.encounter&&!state.encounter.armed&&distance>600){state.encounter.armed=true;emit(state,'encounter-state');}
   if(observation.encounterAuthorized&&distance<480&&(!state.encounter||state.encounter.armed)){if(state.encounter){state.encounter.armed=false;state.encounter.observations=Math.min(999,state.encounter.observations+1);emit(state,'encounter-state');}phase(state,'observe');emit(state,'manifest',{harmless:state.harmless});}
  }else if(state.phase==='observe'&&(distance<manifestation.approachDistance||state.phaseTime>manifestation.watchSeconds)){
   phase(state,'vanish');emit(state,'visibility',{visible:false});
   if(!state.harmless&&observation.machineTargetId)emit(state,'machine-interference',{targetId:observation.machineTargetId});
  }else if(state.phase==='vanish'&&state.phaseTime>3)phase(state,'dormant');
  if(state.harmless&&state.phase==='observe'&&state.phaseTime>1&&state.phaseTime<3&&observation.visible&&distance>120&&distance<260)emit(state,'manifestation-approach',{direction:Math.sign(observation.direction)||1});
  return;
 }
 if(state.phase==='dormant'){
  if(observation.disturbed||observation.noiseAudible){phase(state,'activation');emit(state,'sound',{cue:'activation'});}return;
 }
 if(state.phase==='activation'||state.phase==='stagger'){
  state.phaseTime+=remaining;if(state.phaseTime>=.6)phase(state,'idle');return;
 }
 if(state.phase==='idle'){
  const dig=state.id==='excavator'&&!state.components['digging-arm'].failed?observation.digTarget:null;
  const repair=state.id==='assembler'?observation.repairTarget:null;
  if(repair&&!repair.reachable){emit(state,'move',{direction:repair.direction,mobility:creatureMobility(state),locomotion:d.locomotion});return;}
  const fire=state.id==='extinguisher'&&!state.components.nozzle.failed?observation.fireTarget:null;
  if(!observation.visible&&!dig&&!fire&&!repair){state.approachAttack=null;if(state.noiseMemory>0&&state.noisePosition)emit(state,'investigate',{position:state.noisePosition});return;}
  const available=availableAttacks(state,d);
  // The medical robot must approach for its chosen treatment, rather than
  // forever repeating the longest-reaching injection at the edge of range.
  let approach=null;
  if(state.id==='caretaker'&&observation.visible){
   approach=available.find(a=>a.id===state.approachAttack)||selectCreatureAttack(available,state.history,observation.random);
   state.approachAttack=approach?.id||null;
   if(approach&&distance>approach.range){emit(state,'move',{direction:Math.sign(observation.direction||1),mobility:creatureMobility(state),locomotion:d.locomotion});return;}
  }
  const pool=available.filter(a=>repair?a.id==='assemble'&&repair.reachable:fire?a.id==='suppress'&&fire.distance<=a.range:dig?(dig.kind==='floor'?a.id==='overhead':['arm-sweep','overhead'].includes(a.id))&&dig.distance<=Math.min(a.range,dig.contactRange??a.range):distance<=a.range&&(a.id!=='assemble'||observation.repairTargetId));
  if(!pool.length){emit(state,'move',{direction:Math.sign(fire?.direction||dig?.direction||observation.direction||1),mobility:creatureMobility(state),locomotion:d.locomotion});return;}
  const selected=approach||selectCreatureAttack(pool,state.history,observation.random);state.approachAttack=null;
  state.repairTargetId=selected.id==='assemble'?observation.repairTargetId:null;state.repairComponentId=selected.id==='assemble'?repair?.componentId:null;state.repairReady=false;
  state.attack=selected.id;state.attackHit=false;state.history=[...state.history,selected.id].slice(-6);
  phase(state,'anticipation');emit(state,'telegraph',{attack:selected.id,duration:selected.anticipation,range:selected.range});emit(state,'sound',{cue:selected.id+'-anticipation'});return;
 }
 // Consume crossed boundaries in order. Damage begins only after anticipation;
 // one event per committed attack, independent of the number of render frames.
 for(let transitions=0;remaining>0&&transitions<4;transitions++){
  const attack=attackDefinition(state);if(!attack){phase(state,'idle');return;}
  const duration=state.phase==='anticipation'?attack.anticipation:state.phase==='active'?attack.active:attack.recovery;
  const before=state.phaseTime,step=Math.min(remaining,Math.max(0,duration-state.phaseTime));state.phaseTime+=step;remaining-=step;
  const contact=state.id==='demolisher'&&state.phase==='active'?demolisherGroundContactFraction(attack.id):null;
  if(contact!==null&&before<attack.active*contact&&state.phaseTime>=attack.active*contact)emit(state,'sound',{cue:attack.id+'-contact'});
  if(state.phaseTime+1e-8<duration)break;
  if(state.phase==='anticipation'){
   phase(state,'active');state.attackHit=true;
   if(state.id==='broadcaster'&&attack.id==='sonic-pulse')emit(state,'sound',{cue:'sonic-pulse-contact'});
   if(['employee','demolisher','watcher','loader','caretaker','excavator','compactor','extinguisher','assembler','conduit','display','scroller'].includes(state.id))emit(state,'sound',{cue:attack.id+'-execution'});
   if(state.id==='watcher'){state.cooldowns ||= {};state.cooldowns[attack.id]=attack.id==='alarm'?9:attack.id==='track-beam'?5:2;}
   emit(state,'attack-window',{attack:attack.id,range:attack.range,damage:attack.damage,duration:attack.active});
   if(attack.id==='alarm'||attack.id==='call')emit(state,'alert-existing',{range:attack.range});
   if(attack.id==='suppress')emit(state,'suppress-fire',{range:attack.range});
  }else if(state.phase==='active'){
   if(attack.id==='assemble'&&state.repairTargetId&&!state.components['arm-left'].failed&&!state.components['arm-right'].failed){state.repairReady=true;emit(state,'repair-attempt',{targetId:state.repairTargetId});}
   phase(state,'recovery');emit(state,'attack-window-end');
  }
  else{state.attack=null;phase(state,'idle');break;}
 }
}

export function repairCreatureComponent(assembler,target,componentId){
 if(assembler.id!=='assembler'||assembler.neutralized||assembler.phase!=='recovery'||assembler.attack!=='assemble'||!assembler.repairReady)return false;
 if(assembler.components['arm-left'].failed||assembler.components['arm-right'].failed||target.neutralized)return false;
 const definition=creatureDefinition(target.id),component=definition?.components.find(c=>c.id===componentId);
 if(definition?.anatomy!=='machine'||!component||component.role==='core')return false;
 const current=target.components[componentId];if(!current.failed)return false;
 assembler.repairReady=false;current.failed=false;current.health=component.hp*.35;current.heat=0;if(component.role==='locomotion'&&creatureMobility(target)>0&&target.id!=='watcher')target.posture='standing';emit(target,'repaired',{componentId});return true;
}
