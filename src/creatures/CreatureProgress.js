import {creatureLevelConfig} from './CreatureLevelConfig.js';
import {cleanCargo,captureCreatureCargo,applyCreatureCargoProgress,resetCreatureCargoProgress} from './CreatureCargoProgress.js';
import {restoreCreatureState,saveCreatureState} from './CreatureCombat.js';
const scopeFor=data=>typeof data?.creatureProgressScope==='string'?data.creatureProgressScope.trim().slice(0,128):'';
function cleanEntries(entries){
 const result=new Map();if(!Array.isArray(entries))return result;
 for(const pair of entries.slice(0,512)){
  if(!Array.isArray(pair)||typeof pair[0]!=='string'||pair[0].length>256)continue;
  try{const state=restoreCreatureState(pair[1]);if(!['creature-prototype:','creature:'].some(prefix=>pair[0].startsWith(prefix+state.id+':')))continue;result.set(pair[0],saveCreatureState(state));}catch{/* Ignore incompatible or damaged entries without breaking the save slot. */}
 }
 return result;
}
function cleanStructures(entries){
 if(!Array.isArray(entries))return [];
 return entries.slice(0,512).filter(s=>s&&typeof s.id==='string'&&s.id.length<=128).map(s=>({id:s.id,health:Math.max(0,Math.min(100,Number(s.health)||0)),destroyed:s.destroyed===true}));
}
export function archiveCreatureProgress(game){
 const scope=scopeFor(game.world?.data);if(!scope)return;
 // Damage callbacks can precede the final fall/slide. Capture settled live positions
 // before leaving the area or saving, using the original encounter keys.
 for(const enemy of game.enemies||[])if(enemy.creatureProgressScope===scope&&enemy.creatureEncounterKey&&typeof enemy.snapshot==='function'){
  game.creatureEncounterStates ||= new Map();game.creatureEncounterStates.set(enemy.creatureEncounterKey,enemy.snapshot());
 }
 game.creatureProgress ||= new Map();
 game.creatureCargoProgress ||= new Map();
 if(game.creatureCargoWorld===game.world.data)game.creatureCargoProgress.set(scope,captureCreatureCargo(game.world,game.boxes||[]));
 game.creatureStructureProgress ||= new Map();
 game.creatureStructureProgress.set(scope,cleanStructures(creatureLevelConfig(game.world.data)?.structures));
 game.creatureProgress.set(scope,cleanEntries([...(game.creatureEncounterStates||new Map())]));
}
export function enterCreatureProgress(game){
 const scope=scopeFor(game.world?.data);
 applyCreatureCargoProgress(game,game.creatureCargoProgress?.get(scope));
 for(const saved of game.creatureStructureProgress?.get(scope)||[]){
  const target=creatureLevelConfig(game.world?.data)?.structures?.find(t=>t.id===saved.id);if(!target)continue;
  target.health=saved.health;target.destroyed=saved.destroyed;
  if(saved.destroyed)for(const tile of target.tiles||[]){
   if(Number.isInteger(tile.x)&&Number.isInteger(tile.y)&&tile.x>=0&&tile.y>=0&&tile.x<game.world.width&&tile.y<game.world.height&&game.world.getTile?.(tile.x,tile.y)===tile.tile)game.world.setTile?.(tile.x,tile.y,'.',{persist:true});
  }
 }
 game.creatureEncounterStates=cleanEntries([...(game.creatureProgress?.get(scope)||new Map())]);
}
export function captureCreatureProgress(game){
 archiveCreatureProgress(game);
 return {version:1,cargo:[...(game.creatureCargoProgress||new Map())].slice(0,100).map(([scope,entries])=>[scope,cleanCargo(entries)]),structures:[...(game.creatureStructureProgress||new Map())].slice(0,100).map(([scope,entries])=>[scope,cleanStructures(entries)]),scopes:[...(game.creatureProgress||new Map())].slice(0,100).map(([scope,entries])=>[scope,[...cleanEntries([...entries])]])};
}
export function restoreCreatureProgress(game,snapshot){
 resetCreatureCargoProgress(game);
 const progress=new Map();
 if(snapshot?.version===1&&Array.isArray(snapshot.scopes))for(const pair of snapshot.scopes.slice(0,100)){
  if(!Array.isArray(pair)||typeof pair[0]!=='string'||!pair[0].trim()||pair[0].length>128)continue;
  progress.set(pair[0],cleanEntries(pair[1]));
 }
 game.creatureStructureProgress=new Map();
 if(snapshot?.version===1&&Array.isArray(snapshot.structures))for(const pair of snapshot.structures.slice(0,100)){
  if(Array.isArray(pair)&&progress.has(pair[0]))game.creatureStructureProgress.set(pair[0],cleanStructures(pair[1]));
 }
 game.creatureCargoProgress=new Map();
 if(snapshot?.version===1&&Array.isArray(snapshot.cargo))for(const pair of snapshot.cargo.slice(0,100)){if(Array.isArray(pair)&&progress.has(pair[0]))game.creatureCargoProgress.set(pair[0],cleanCargo(pair[1]));}
 game.creatureProgress=progress;enterCreatureProgress(game);
}
