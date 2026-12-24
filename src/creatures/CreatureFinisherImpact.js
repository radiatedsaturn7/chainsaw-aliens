import {componentExposed} from './CreatureCombat.js';
import {finisherEligibility} from './FinisherEligibility.js';
// A paired choreography must be authored and validated for this particular rig.
// Component sockets alone do not certify an animation or a death mesh swap.
export function creatureFinisherHealth(enemy){
 const state=enemy?.creatureState,definition=enemy?.creatureDefinition;
 if(!state||state.neutralized||!state.physical||definition?.anatomy!=='humanoid')return Infinity;
 const cores=definition.components.filter(c=>c.role==='core'&&!state.components[c.id].failed);
 if(cores.length!==1||!componentExposed(state,cores[0].id))return Infinity;
 return state.components[cores[0].id].health;
}
export function applyCreatureFinisherImpact(enemy,id){
 if(!enemy?.inspectionModel?.validatedFinishers?.includes(id)||!finisherEligibility(enemy,id).eligible)return false;
 const health=creatureFinisherHealth(enemy);if(!(health>0&&health<=1))return false;
 const core=enemy.creatureDefinition.components.find(c=>c.role==='core'&&!enemy.creatureState.components[c.id].failed);
 const resistance=core.cutResistance;if(!Number.isFinite(resistance)||resistance>=1)return false;
 const contact=enemy.componentRects().find(r=>r.component===core.id);if(!contact)return false;
 // The caller owns paired contact validation. Reuse the normal damage path for
 // failure events, restraint release, health, death pose and save callbacks.
 enemy.contactComponents=[contact];enemy.lastContact=null;
 enemy.damage(health/(1-Math.max(0,resistance)),'chainsaw');
 return enemy.dead&&enemy.creatureState.neutralized&&enemy.creatureState.components[core.id].failed;
}
