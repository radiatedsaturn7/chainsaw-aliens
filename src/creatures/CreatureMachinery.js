import {creatureLevelConfig,creatureMachineryEnabled} from './CreatureLevelConfig.js';
// Transient encounter interference is kept outside authored level data. Only
// explicitly linked machines can be affected; unrelated elevators are untouched.
const states=new WeakMap();
const targets=world=>{const config=creatureLevelConfig(world?.data);return creatureMachineryEnabled(world?.data)&&Array.isArray(config.machines)?config.machines:[];};
const valid=t=>t?.kind==='elevator'&&typeof t.id==='string'&&Number.isInteger(t.x)&&Number.isInteger(t.y);
const platformFor=(platforms,t)=>platforms.find(p=>p.authoredTileX===t.x&&p.authoredTileY===t.y);
export function creatureMachineTarget(world,source,platforms=[]){
 if(source.dead||!['residual','unfinished'].includes(source.creatureId)||source.creatureState?.neutralized)return null;
 const map=states.get(world);
 return targets(world).filter(t=>valid(t)&&t.creatures?.includes(source.creatureId)&&platformFor(platforms,t)&&!(map?.get(t.id)?.cooldown>0)&&Math.hypot((t.x+.5)*world.tileSize-source.x,(t.y+.5)*world.tileSize-source.y)<=320)
  .sort((a,b)=>Math.hypot((a.x+.5)*world.tileSize-source.x,(a.y+.5)*world.tileSize-source.y)-Math.hypot((b.x+.5)*world.tileSize-source.x,(b.y+.5)*world.tileSize-source.y))[0]||null;
}
export function interfereCreatureMachine(world,source,id,platforms=[]){
 const target=creatureMachineTarget(world,source,platforms);if(!target||target.id!==id)return false;
 let map=states.get(world);if(!map){map=new Map();states.set(world,map);}
 map.set(id,{source,remaining:2.5,cooldown:10});return true;
}
export function tickCreatureMachinery(world,dt){
 const map=states.get(world);if(!map)return;
 const step=Math.max(0,Number.isFinite(dt)?dt:0);
 for(const [id,state]of map){
  state.remaining=Math.max(0,state.remaining-step);state.cooldown=Math.max(0,state.cooldown-step);
  if(state.source.dead||state.source.creatureState?.neutralized)state.remaining=0;
  if(!targets(world).some(t=>t.id===id)||state.cooldown<=0)map.delete(id);
 }
}
export function isCreatureMachineInterrupted(world,platform){
 const map=states.get(world);return targets(world).some(t=>valid(t)&&t.x===platform.authoredTileX&&t.y===platform.authoredTileY&&(map?.get(t.id)?.remaining||0)>0);
}
export function resetCreatureMachinery(world){states.delete(world);}
