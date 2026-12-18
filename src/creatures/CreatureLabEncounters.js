import {CREATURE_CATALOG} from './CreatureCatalog.js';
import {createCreatureLabLevel} from './CreatureLabLevel.js';
export const CREATURE_LAB_ENCOUNTERS=Object.freeze({
 call:{label:'Broadcaster + Employee',source:'broadcaster',partner:'employee',offset:6,instruction:'Watch the Employee investigate the call. Cut the speakers to stop further calls.'},
 repair:{label:'Assembler + damaged Loader',source:'assembler',partner:'loader',offset:4,instruction:'The Loader starts with a disabled lift. Interrupt fabrication with flame or cut an Assembler arm.'},
 suppression:{label:'Extinguisher + damaged Employee',source:'extinguisher',partner:'employee',offset:4,instruction:'The Employee has a hot, exposed power assembly. Watch the spray protect it, then cut the Extinguisher nozzle.'}
});
export function createCreatureLabEncounter(id){
 if(!Object.hasOwn(CREATURE_LAB_ENCOUNTERS,id))throw Error('Unknown creature lab encounter');const preset=CREATURE_LAB_ENCOUNTERS[id];
 const level=createCreatureLabLevel(),source=level.enemies.find(e=>e.type==='creature-prototype:'+preset.source),original=level.enemies.find(e=>e.type==='creature-prototype:'+preset.partner);
 level.enemies=[source,{...original,x:source.x+preset.offset}];level.spawn={x:source.x-11,y:19};
 level.creatureLab.encounterPreset=id;return level;
}
// Developer fixture setup only: apply damage through the normal component adapter.
// Gameplay controls and campaign creature spawning never call this function.
export function prepareCreatureLabEncounter(game,id){
 if(!Object.hasOwn(CREATURE_LAB_ENCOUNTERS,id))throw Error('Unknown creature lab encounter');const preset=CREATURE_LAB_ENCOUNTERS[id];
 const target=game.enemies.find(e=>e.creatureId===preset.partner);if(!target)throw Error('Encounter partner missing');
 const damage=(component,power,weapon)=>{target.contactComponents=target.componentRects().filter(r=>r.component===component);target.damage(power,weapon);};
 if(id==='repair'){
  // Present the damaged mast to the fabrication tools; reaching a mast on the
  // far side would require driving through the Loader's solid chassis.
  const source=game.enemies.find(e=>e.creatureId===preset.source);
  target.facing=Math.sign(source.x-target.x)||-1;
  target.creatureState.phase='recovery';damage('lift',100,'chainsaw');
  if(!target.creatureState.components.lift.failed)throw Error('Loader lift setup failed');
 }else if(id==='suppression'){
  damage('wheels',100,'chainsaw');damage('power',.75,'flamethrower');
  if(!target.creatureState.components.wheels.failed||!(target.creatureState.components.power.heat>0))throw Error('Employee heat setup failed');
 }
 return preset;
}

// Keep the authored bay geometry and environment needed by the selected anatomy.
export function createCreatureLabSingle(id,options={}){
 if(!Object.hasOwn(CREATURE_CATALOG,id))throw Error('Choose a creature bay before loading a single-creature encounter');
 const level=createCreatureLabLevel(options);
 level.enemies=level.enemies.filter(e=>e.type==='creature-prototype:'+id);
 const subject=level.enemies[0];level.spawn={x:subject.x-4,y:19};
 return level;
}
