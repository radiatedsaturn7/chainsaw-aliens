import {creatureDefinition} from './CreatureCatalog.js';
import {coreVulnerable} from './CreatureCombat.js';
const requirements={
 'cait-high-head-kick':{sockets:['head']},'cait-flying-mount':{sockets:['chest','head']},
 'cait-chest-split':{sockets:['chest','shoulder']},
 'cait-overhead-split':{sockets:['chest','pelvis'],lift:true},'cait-knee-stomp':{sockets:['head','pelvis']},
 ...Object.fromEntries(['chest-punch','heart-pull','head-toss','arm-pull','head-crush','wall-kick'].map(id=>['cait-'+id,{sockets:['chest','head','shoulder'],throw:true}])),
 'gut-rise':{sockets:['abdomen','head'],impale:true},'impale-snap-boot':{sockets:['abdomen','neck'],impale:true},'own-arm':{sockets:['shoulder','head','abdomen'],impale:true},'sweep-impale':{sockets:['abdomen'],impale:true},'rock-paper-scissors':{sockets:['head']},'cait-vault':{sockets:['chest']},'cait-handoff-punch':{sockets:['shoulder','head'],throw:true},'cait-handoff-snap':{sockets:['shoulder','neck'],throw:true},
 'rising-uppercut':{sockets:['abdomen'],lift:true,impale:true},boot:{sockets:['abdomen']},
 carry:{sockets:['abdomen'],lift:true,impale:true},'slow-split':{sockets:['head','pelvis']},
 'chin-stomp':{sockets:['head','abdomen']},ddt:{sockets:['neck','shoulder'],lift:true,throw:true},
 'shoulder-throw':{sockets:['abdomen'],impale:true,lift:true,throw:true},
 'punch-decap':{sockets:['abdomen','neck']},'diagonal-split':{sockets:['shoulder','pelvis']},
 'vertical-split':{sockets:['head','pelvis']},'lift-split':{sockets:['chest'],lift:true,impale:true},
 'overhead-slash':{sockets:['shoulder']},'stuck-boot':{sockets:['abdomen'],impale:true},
 'eye-poke':{sockets:['head','shoulder','pelvis']},'throw-kick-retrieve':{sockets:['chest'],impale:true},
 roundhouse:{sockets:['head']}
};
const legacyHusk={anatomy:'humanoid',mass:'human',size:[.65,1.8],physical:true,lift:true,throw:true,impale:true,sockets:['head','neck','abdomen','chest','shoulder','pelvis'],posture:'standing',vulnerable:true};
export function enemyCombatProfile(enemy){
 if(enemy?.creatureState){const state=enemy.creatureState,definition=creatureDefinition(state.id);if(!definition)return null;
  // Actual rig sockets must be supplied by the production asset, not inferred
  // from a design manifest. Empty/unvalidated socket bindings fail closed.
  return {...definition,physical:state.physical,posture:state.posture,vulnerable:coreVulnerable(state),restrained:state.restrained,impaled:state.impaled,sockets:Object.keys(enemy.interactionSockets||{})};
 }
 if(enemy?.combatProfile)return enemy.combatProfile;
 if(/^rtg-enemy-husk(?:-fast)?$/.test(enemy?.currentState?.animation?.model?.ref||''))return legacyHusk;
 return null;
}
export function finisherEligibility(enemy,id,{clearance=true}={}){
 const p=enemyCombatProfile(enemy),r=requirements[id];
 if(!p||!r)return {eligible:false,reason:'unknown-compatibility'};
 if(enemy.dead||enemy.finisherLocked||p.restrained||p.impaled)return {eligible:false,reason:'occupied'};
 if(!p.physical||!p.vulnerable)return {eligible:false,reason:'not-vulnerable'};
 if(p.anatomy!=='humanoid'||!['human','medium'].includes(p.mass))return {eligible:false,reason:'incompatible-anatomy-or-mass'};
 if(!Array.isArray(p.size)||p.size[0]>.95||p.size[1]<1.35||p.size[1]>2.15)return {eligible:false,reason:'incompatible-size'};
 if(p.posture!=='standing'||enemy.onGround===false)return {eligible:false,reason:'incompatible-posture'};
 for(const capability of ['lift','throw','impale'])if(r[capability]&&!p[capability])return {eligible:false,reason:`cannot-${capability}`};
 if(r.sockets.some(socket=>!p.sockets?.includes(socket)))return {eligible:false,reason:'missing-socket'};
 if(enemy.creatureState&&!enemy.inspectionModel?.validatedFinishers?.includes(id))return {eligible:false,reason:'unsupported-choreography'};
 if(!clearance)return {eligible:false,reason:'blocked'};
 return {eligible:true,reason:'eligible'};
}
export function selectVariedFinisher(pool,history=[],random=Math.random,baseWeight=()=>1){
 if(!pool.length)return null;
 // Filtering must happen first; history can never make an invalid move eligible.
 const weights=pool.map(clip=>{let weight=baseWeight(clip);history.slice(-6).forEach((id,index,list)=>{if(id===clip.id)weight*=.15+.6*(list.length-1-index)/Math.max(1,list.length);});return weight;});
 let pick=Math.max(0,Math.min(.999999,Number(random())||0))*weights.reduce((a,b)=>a+b,0);
 for(let i=0;i<pool.length;i++){pick-=weights[i];if(pick<0)return pool[i];}return pool.at(-1);
}
