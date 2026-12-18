import {creatureLevelConfig} from './CreatureLevelConfig.js';
import {rectsOverlap} from './CreatureContacts.js';
// Only explicit authored tiles may be demolished. An animated contact volume,
// not attack range or proximity, must intersect them during the damage window.
export function strikeCreatureStructures(world,source,hitboxes,window,{onDestroyed}={}){
 const structures=creatureLevelConfig(world?.data)?.structures;if(!Array.isArray(structures)||!window)return [];
 const eligible=source.creatureId==='demolisher'?['overhead-impact','pendulum','ball-sweep']:source.creatureId==='excavator'?['arm-sweep','overhead','emerge']:[];
 if(!eligible.includes(window.attack))return [];
 window.structuresHit ||= new Set();const changed=[];
 for(const target of structures){
  if(target.destroyed||!target.id||window.structuresHit.has(target.id)||!target.creatures?.includes(source.creatureId))continue;
  const tiles=(target.tiles||[]).filter(t=>Number.isInteger(t.x)&&Number.isInteger(t.y)&&t.x>=0&&t.y>=0&&t.x<world.width&&t.y<world.height&&typeof t.tile==='string'&&t.tile.length===1&&t.tile!=='.'&&world.getTile(t.x,t.y)===t.tile);
  if(!tiles.some(t=>hitboxes.some(b=>rectsOverlap(b,{x:t.x*world.tileSize,y:t.y*world.tileSize,w:world.tileSize,h:world.tileSize}))))continue;
  window.structuresHit.add(target.id);target.health=Math.max(0,(Number.isFinite(target.health)?target.health:1)-1);
  if(target.health>0)continue;
  for(const t of tiles)world.setTile(t.x,t.y,'.',{persist:true});target.destroyed=true;changed.push(target.id);onDestroyed?.(target,tiles);
 }
 return changed;
}

// Select only authored, still-matching terrain on the way to a seen/heard
// disturbance. This grants no permission to tunnel through ordinary level tiles.
export function excavatorDigTarget(world,source,stimulus){
 if(source.creatureId!=='excavator'||source.creatureState.components['digging-arm'].failed||!stimulus)return null;
 const direction=Math.sign(stimulus.x-source.x)||source.facing||1;
 const size=world.tileSize,targets=[];
 for(const structure of creatureLevelConfig(world.data)?.structures||[]){
  if(structure.destroyed||!structure.creatures?.includes('excavator'))continue;
  for(const tile of structure.tiles||[]){
   if(world.getTile(tile.x,tile.y)!==tile.tile||tile.tile==='.')continue;
   const x=tile.x*size,y=tile.y*size,near=direction>0?x:x+size;
   if(structure.kind==='floor'){
    // Only pursue a lower disturbance through explicitly designated flooring.
    const feet=source.y+source.height/2,distance=Math.abs(near-source.x);
    if(stimulus.y<=y+size||Math.abs(y-feet)>size||(near-source.x)*direction<0||distance>source.width/2+100)continue;
    targets.push({id:structure.id,kind:'floor',distance,direction,contactRange:source.width*.25,x:near,y});continue;
   }
   if((near-source.x)*direction<0||(near-stimulus.x)*direction>0)continue;
   if(y+size<source.y-source.height/2||y>source.y+source.height/2)continue;
   const distance=Math.abs(near-source.x);
   if(distance<=source.width/2+100)targets.push({id:structure.id,distance,direction,contactRange:source.width/2+8,x:near,y:y+size/2});
  }
 }
 return targets.sort((a,b)=>a.distance-b.distance)[0]||null;
}
