export const isNativeHusk = binding => /^rtg-enemy-husk(?:-fast)?$/.test(binding?.ref || '');
export function applyHuskBehavior(actor) {
 if(!['husk','husk-fast'].includes(actor.id)||!actor.states.every(s=>isNativeHusk(s.animation?.model)&&!s.animation?.use2D))return actor;
 // Version 1 disabled body contact while adding the extended melee attacks.
 // Restore authored contact damage without rebuilding saved movement/transitions.
 if(actor.advanced?.huskCombatVersion===1){
  for(const state of actor.states)state.overrides={...state.overrides,bodyDamageEnabled:null};
  actor.advanced={...actor.advanced,huskCombatVersion:2};
 }
 if(actor.advanced?.huskCombatVersion===2)return actor;
 const condition=(type,params={})=>({id:type,type,params});
 const near=()=>condition('player-within',{distance:58,verticalDistance:60});
 const sight=()=>condition('can-see-player',{range:320});
 const timer=seconds=>condition('timer-elapsed',{seconds});
 const transition=(to,conditions)=>({id:`to-${to}`,name:to,conditionMode:'all',conditions,actions:[{id:`switch-${to}`,type:'switch-state',params:{stateId:to}}]});
 const template=actor.states.find(s=>s.id==='state-4');
 if(!template)return actor;
 for(const [id,name] of [['husk-grab','Grab'],['husk-bite','Bite']])if(!actor.states.some(s=>s.id===id))actor.states.push({...structuredClone(template),id,name,animation:{...structuredClone(template.animation),model:{...template.animation.model,clip:id}}});
 for(const s of actor.states){
  s.overrides={...s.overrides,bodyDamageEnabled:null};
  if(s.id==='idle'||s.id==='state-3')s.transitions=[transition('idle-2',[sight()])];
  if(s.id==='idle-2'){
   s.movement={type:'approach-player',params:{speed:actor.id==='husk-fast'?100:65,aggroRange:320,stopDistance:48}};
   s.transitions=[transition('state-4',[near(),sight()]),transition('idle',[condition('cannot-see-player',{range:320})])];
  }
  const attack={'state-4':[1.2,'husk-grab'],'husk-grab':[1.05,'husk-bite'],'husk-bite':[.9,'idle-2']}[s.id];
  if(attack){s.movement={type:'none',params:{}};s.transitions=[transition(attack[1],[timer(attack[0]),near(),sight()]),transition('idle-2',[timer(attack[0])])];}
 }
 actor.advanced={...actor.advanced,huskCombatVersion:2};return actor;
}
export function huskMeleeAttackRect(actor){
 if(actor.dead||!isNativeHusk(actor.currentState?.animation?.model)||![1,2].includes(actor.definition?.advanced?.huskCombatVersion))return null;
 const attack={'state-4':[1.2,.26,.48,62],'husk-grab':[1.05,.43,.62,60],'husk-bite':[.9,.34,.53,54]}[actor.stateId];
 if(!attack)return null;
 const [duration,start,end,reach]=attack,t=actor.stateTimer/duration;
 if(t<start||t>end)return null;
 return {x:actor.facing<0?actor.x-reach:actor.x,y:actor.y-40,w:reach,h:65};
}
