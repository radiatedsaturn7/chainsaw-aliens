import {creatureComponentRects} from './CreatureContacts.js';
import {isCreatureSpray} from './CreatureSpray.js';
import {isCreatureProjectileAttack} from './CreatureRanged.js';
import {isSensoryAttack} from './CreatureSensory.js';
// Shared by combat and inspection. Ranged effects own their own contact tests;
// never substitute a melee rectangle for a spray, projectile or sensory pulse.
export function creatureMeleeHitboxes(entity,attack,range){
 if(entity.creatureDefinition?.attacks.find(a=>a.id===attack)?.damage===0)return [];
 if(attack==='discharge'||isCreatureSpray(attack)||isCreatureProjectileAttack(attack)||isSensoryAttack(attack))return [];
 const authored=entity.inspectionModel.attackCollision?.[attack];
 return authored?creatureComponentRects(entity.inspectionModel,entity.getModelSceneVisual(),authored.filter(box=>!entity.creatureState.components[box.component]?.failed)):[{x:entity.facing<0?entity.x-range:entity.x,y:entity.y-entity.height/2,w:range,h:entity.height+20}];
}
export function creatureAttackDebug(entity){
 const state=entity.creatureState,attack=entity.creatureDefinition.attacks.find(a=>a.id===state.attack);
 if(entity.dead||!attack||!['anticipation','active','recovery'].includes(state.phase))return null;
 const window=entity.window,live=state.phase==='active'&&window?.attack===attack.id&&window.remaining>0&&window.damage>0&&!window.hit&&!window.crushed;
 const boxes=creatureMeleeHitboxes(entity,attack.id,attack.range);
 return {attack:attack.id,phase:state.phase,live:!!live,boxes,label:attack.id+' · '+state.phase+(boxes.length?(live?' · contact live':' · no melee damage'):' · no melee volume')};
}
