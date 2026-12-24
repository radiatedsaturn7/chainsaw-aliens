import {applyHuskBehavior} from './HuskGameplay.js';
// Original actor state IDs are retained: gameplay transitions and attack emitters
// continue to own timing. Explicit artist-authored model bindings take precedence.
export const ENEMY_MODEL_STATES = {
 husk: {idle:['Idle',1], 'idle-2':['Brains',.4], 'state-3':['NoBrains',.4], 'state-4':['Attack',1.2], 'husk-grab':['Grab',1.05], 'husk-bite':['Bite',.9]},
 'husk-fast': {idle:['Idle',1], 'idle-2':['Brains',.4], 'state-3':['NoBrains',.4], 'state-4':['Attack',1.2], 'husk-grab':['Grab',1.05], 'husk-bite':['Bite',.9]},
 couchrobot: {idle:['Idle',1], 'idle-2':['Walk',4/3], 'idle-3':['Shoot',.125]},
 head: {idle:['Idle',2], 'idle-2':['LaserEyes',.5], 'idle-2-3':['FireBreath',.625], 'idle-4':['Death',.03125], 'idle-4-5':['Dead',.03125], 'idle-2-3-6':['Roar',.625], 'idle-7':['Wait',2]}
};
export function applyEnemyModelBindings(actor){
 const states=ENEMY_MODEL_STATES[actor.id];if(!states)return actor;
 for(const state of actor.states||[]){
  const spec=states[state.id];
  if(!spec||spec[0]!==state.name||state.animation?.model?.ref||state.animation?.use2D)continue;
  const dead=actor.id==='head'&&['Death','Dead'].includes(state.name);
  state.animation={...state.animation,model:{ref:`rtg-enemy-${actor.id}${dead?'-dead':''}`,clip:state.id,speed:1,position:[0,0,0],rotation:[0,-.55,0],scale:[1,1,1]}};
 }
 return applyHuskBehavior(actor);
}
