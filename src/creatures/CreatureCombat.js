import {updateCreatureHeatResponse} from './CreatureHeatResponse.js';
import {creatureDefinition} from './CreatureCatalog.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const amount=v=>Number.isFinite(v)?Math.max(0,v):0;
export function createCreatureState(id,{harmless=false,anchorId=null}={}){
 const definition=creatureDefinition(id);if(!definition)throw Error(`Unknown creature: ${id}`);
 return {version:1,id,encounter:id==='unfinished'?{armed:true,observations:0}:null,physical:definition.physical,posture:definition.locomotion==='ceiling'?'ceiling':'standing',phase:definition.dormant?'dormant':'idle',phaseTime:0,restrained:false,impaled:false,neutralized:false,harmless:!!(harmless&&definition.harmlessVariant),components:Object.fromEntries(definition.components.map(c=>[c.id,{health:c.hp,heat:0,failed:false}])),anchor:definition.anchor?{id:anchorId,health:definition.anchor.health,revealedFor:0}:null,history:[],events:[],attack:null,attackHit:false};
}
export function componentExposed(state,id){
 const definition=creatureDefinition(state.id),component=definition?.components.find(c=>c.id===id);
 if(!component||state.neutralized)return false;
 if(component.requires?.some(key=>!state.components[key]?.failed))return false;
 return !component.recoveryOnly||state.phase==='recovery'||state.posture==='grounded';
}
export function coreVulnerable(state){
 const definition=creatureDefinition(state.id);
 return !!(state.physical&&!state.neutralized&&definition?.components.some(c=>c.role==='core'&&componentExposed(state,c.id)));
}
function emit(state,type,detail={}){state.events.push({type,...detail});if(state.events.length>64)state.events.shift();}
export function drainCreatureEvents(state){return state.events.splice(0);}
export function applyCreatureHit(state,{weapon,componentId,power=1}={}){
 const definition=creatureDefinition(state.id);
 if(!definition||state.neutralized)return {damage:0,reason:'neutralized'};
 if(weapon!=='chainsaw'&&weapon!=='flamethrower')return {damage:0,reason:'unsupported-weapon'};
 power=amount(power);
 if(!state.physical){
  // Illumination reveals a target; it never damages consciousness directly.
  if(weapon==='flamethrower'&&power>0&&state.anchor?.id){const newlyRevealed=state.anchor.revealedFor<=0;state.anchor.revealedFor=definition.anchor.revealSeconds;if(newlyRevealed)emit(state,'anchor-revealed',{anchorId:state.anchor.id});}
  return {damage:0,reason:'intangible'};
 }
 const component=definition.components.find(c=>c.id===componentId),current=state.components[componentId];
 if(!component||!current)return {damage:0,reason:'no-component-contact'};
 if(current.failed)return {damage:0,reason:'component-disabled'};
 if(!componentExposed(state,componentId)){emit(state,'resisted',{componentId,weapon});return {damage:0,reason:'protected'};}
 const resistance=weapon==='flamethrower'?component.fireResistance:component.cutResistance;
 const damage=power*(1-clamp(resistance,0,1));
 if(weapon==='flamethrower')current.heat+=damage;
 current.health=Math.max(0,current.health-damage);
 emit(state,damage>0?'contact':'resisted',{componentId,weapon,damage});
 // Open fabrication work is heat-sensitive even before an arm is destroyed.
 // A real flame contact cancels the committed repair, not ordinary attacks.
 if(damage>0&&weapon==='flamethrower'&&state.id==='assembler'&&state.attack==='assemble'&&['anticipation','active'].includes(state.phase)){
  state.phase='stagger';state.phaseTime=0;state.attack=null;state.repairReady=false;state.repairTargetId=null;state.repairComponentId=null;emit(state,'attack-window-end');
 }
 if(current.health<=1e-8||(component.heatThreshold&&current.heat>=component.heatThreshold)){
  current.health=0;current.failed=true;if(['weapon','grab'].includes(component.role)||(state.id==='scroller'&&componentId==='screen'&&state.attack==='disorient')){state.phase='stagger';state.phaseTime=0;state.attack=null;emit(state,'attack-window-end');}emit(state,'component-failed',{componentId,role:component.role});
  if(state.id==='watcher'&&componentId==='optics'){state.posture='grounded';state.phase='stagger';state.phaseTime=0;state.attack=null;emit(state,'attack-window-end');emit(state,'forced-descent');}
  const legs=definition.components.filter(c=>c.role==='locomotion');
  if(legs.length&&legs.every(c=>state.components[c.id].failed)){state.posture='grounded';state.phase='stagger';state.phaseTime=0;state.attack=null;emit(state,'attack-window-end');emit(state,'locomotion-disabled');}
  if(component.role==='core'){state.neutralized=true;state.phase='defeated';state.attack=null;emit(state,'defeated');}
 }
 updateCreatureHeatResponse(state);
 return {damage,reason:damage>0?'hit':'resistant',failed:current.failed};
}
export function hitCreatureAnchor(state,{anchorId,weapon,power=1}={}){
 const anchor=state.anchor;
 if(state.neutralized||!anchor||!anchor.id||anchor.id!==anchorId||anchor.revealedFor<=0||weapon!=='chainsaw')return false;
 anchor.health=Math.max(0,anchor.health-amount(power));
 if(anchor.health===0){state.neutralized=true;state.phase='dispersed';emit(state,'anchor-neutralized',{anchorId});}
 return true;
}
export function creatureMobility(state){
 if(state.neutralized)return 0;
 if(state.id==='extinguisher'){const drive=state.components.joints;if(drive.failed)return 0;const hp=creatureDefinition(state.id).components.find(c=>c.id==='joints').hp;return .55+.45*Math.max(0,Math.min(1,drive.health/hp));}
 const legs=creatureDefinition(state.id).components.filter(c=>c.role==='locomotion');
 if(!legs.length)return 1;
 const failed=legs.filter(c=>state.components[c.id].failed).length;
 return failed===legs.length?0:1-.65*failed/legs.length;
}
export function tickCreatureStatus(state,dt){
 const elapsed=amount(dt);if(state.anchor)state.anchor.revealedFor=Math.max(0,state.anchor.revealedFor-elapsed);
 for(const component of Object.values(state.components))component.heat=Math.max(0,component.heat-elapsed*.12);
 updateCreatureHeatResponse(state);
}
export function saveCreatureState(state){
 const {events,...persistent}=state;return structuredClone(persistent);
}
export function restoreCreatureState(snapshot){
 if(snapshot?.version!==1)throw Error('Unsupported creature state version');
 const state=createCreatureState(snapshot.id,{harmless:snapshot.harmless,anchorId:snapshot.anchor?.id});
 const definition=creatureDefinition(state.id);
 for(const c of definition.components){const saved=snapshot.components?.[c.id];if(!saved)continue;const current=state.components[c.id];current.health=clamp(Number.isFinite(saved.health)?saved.health:c.hp,0,c.hp);current.heat=clamp(amount(saved.heat),0,100);current.failed=saved.failed===true||current.health===0;if(current.failed)current.health=0;}
 state.neutralized=snapshot.neutralized===true||definition.components.some(c=>c.role==='core'&&state.components[c.id].failed);
 if(state.anchor&&snapshot.anchor){state.anchor.health=clamp(Number.isFinite(snapshot.anchor.health)?snapshot.anchor.health:definition.anchor.health,0,definition.anchor.health);state.anchor.revealedFor=clamp(amount(snapshot.anchor.revealedFor),0,definition.anchor.revealSeconds);if(state.anchor.health===0)state.neutralized=true;}
 state.posture=state.id==='watcher'&&state.components.optics?.failed||creatureMobility(state)===0?'grounded':'standing';
 if(definition.locomotion==='ceiling'&&!state.components.optics?.failed)state.posture='ceiling';
 state.phase=state.neutralized?'defeated':definition.dormant?'dormant':'idle';
 const placement=snapshot.placement;
 if(definition.physical&&(state.neutralized||state.posture==='grounded')&&placement&&[placement.x,placement.y].every(n=>Number.isFinite(n)&&Math.abs(n)<=1e7))state.placement={x:placement.x,y:placement.y,facing:placement.facing===-1?-1:1};
 // Never restore half-finished grabs/impalements with missing participants.
 state.heatAgitated=snapshot.heatAgitated===true;updateCreatureHeatResponse(state,{silent:true});
 if(state.encounter){state.encounter.armed=snapshot.encounter?.armed!==false;state.encounter.observations=Math.min(999,Math.floor(amount(snapshot.encounter?.observations)));}
 const duct=snapshot.ductTransit;if(state.id==='conduit'&&duct&&typeof duct.id==='string'&&duct.id.length<=128&&['waiting','warning','travelling','complete'].includes(duct.phase)&&[duct.x,duct.y].every(n=>Number.isFinite(n)&&Math.abs(n)<1e7))state.ductTransit={id:duct.id,phase:duct.phase,x:duct.x,y:duct.y};
 state.history=Array.isArray(snapshot.history)?snapshot.history.filter(v=>typeof v==='string').slice(-6):[];
 return state;
}
