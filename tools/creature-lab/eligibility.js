import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';
import {finisherEligibility} from '../../src/creatures/FinisherEligibility.js';
import {FINISHERS} from '../../src/combat/CombatChoreography.js';
// This bench has component state and the real rig, but no player/world clearance.
// Report the rule result explicitly, not a promise that a live finisher can start.
export function inspectCreatureFinisherEligibility(state){
 const model=creatureInspectionModel(state.id),enemy={creatureState:state,dead:state.neutralized,inspectionModel:model,interactionSockets:model.interactionSockets,onGround:state.posture!=='ceiling'};
 return FINISHERS.map(f=>({id:f.id,name:f.name,...finisherEligibility(enemy,f.id)}));
}
export function creatureEligibilitySummary(rows){
 const eligible=rows.filter(r=>r.eligible).map(r=>r.name);
 if(eligible.length)return 'Rules eligible: '+eligible.join(', ')+'. Gameplay also checks health, contact, reach and terrain clearance.';
 const reasons=[...new Set(rows.map(r=>r.reason.replaceAll('-',' ')))];
 return 'No rule-eligible humanoid finishers: '+reasons.join('; ')+'.';
}
