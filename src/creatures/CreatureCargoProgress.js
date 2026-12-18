import {creatureLevelConfig} from './CreatureLevelConfig.js';
export function cleanCargo(entries){
 if(!Array.isArray(entries))return [];
 return entries.slice(0,512).filter(e=>e&&typeof e.id==='string'&&e.id.length>0&&e.id.length<=128&&(e.destroyed===true||[e.x,e.y,e.hp].every(Number.isFinite)&&Math.abs(e.x)<1e7&&Math.abs(e.y)<1e7)).map(e=>e.destroyed===true?{id:e.id,destroyed:true}:{id:e.id,x:e.x,y:e.y,hp:Math.max(0,Math.min(100,e.hp)),destroyed:false});
}
export function captureCreatureCargo(world,boxes){
 return cleanCargo((creatureLevelConfig(world.data)?.cargo||[]).map(entry=>{const b=boxes.find(b=>b.creatureCargoId===entry.id);return b?{id:entry.id,x:b.x,y:b.y,hp:b.hp??1}:{id:entry.id,destroyed:true};}));
}
export function applyCreatureCargoProgress(game,saved){
 const world=game.world,size=world?.tileSize;if(!size||!Array.isArray(world.boxes))return;
 for(const state of cleanCargo(saved)){
  const author=creatureLevelConfig(world.data)?.cargo?.find(c=>c.id===state.id);if(!author)continue;
  const original=world.boxes.find(b=>b.creatureCargoId===state.id||b.x===(author.x+.5)*size&&b.y===(author.y+.5)*size);if(!original)continue;
  original.creatureCargoId=state.id;
  const runtime=game.creatureCargoWorld===world.data?game.boxes?.find(b=>b.creatureCargoId===state.id):null;
  if(state.destroyed){world.boxes.splice(world.boxes.indexOf(original),1);if(runtime)game.boxes.splice(game.boxes.indexOf(runtime),1);continue;}
  const half=(game.boxSize||26)/2;
  if(state.x-half<0||state.y-half<0||state.x+half>world.width*size||state.y+half>world.height*size)continue;
  let blocked=false;
  for(let x=Math.floor((state.x-half)/size);x<=Math.floor((state.x+half-.001)/size);x++)for(let y=Math.floor((state.y-half)/size);y<=Math.floor((state.y+half-.001)/size);y++)if(world.isSolid?.(x,y,game.abilities,{ignoreOneWay:true}))blocked=true;
  if(blocked||world.boxes.some(b=>b!==original&&Math.abs(b.x-state.x)<half*2&&Math.abs(b.y-state.y)<half*2))continue;
  Object.assign(original,{x:state.x,y:state.y,creatureCargoHealth:state.hp});if(runtime)Object.assign(runtime,{x:state.x,y:state.y,hp:state.hp});
 }
}

// A save-slot replacement must start from authored cargo, including crates destroyed
// in the previously loaded slot. Ordinary, untagged boxes are left alone.
export function resetCreatureCargoProgress(game){
 const world=game.world,size=world?.tileSize;if(!size||!Array.isArray(world.boxes))return;
 const live=game.creatureCargoWorld===world.data;
 for(const author of creatureLevelConfig(world.data)?.cargo||[]){
  if(world.getTile?.(author.x,author.y)!=='K')continue;
  const x=(author.x+.5)*size,y=(author.y+.5)*size;
  world.boxes=world.boxes.filter(b=>b.creatureCargoId!==author.id&&!(b.x===x&&b.y===y));
  world.boxes.push({x,y,creatureCargoId:author.id,creatureCargoHealth:1});
  if(live){game.boxes=(game.boxes||[]).filter(b=>b.creatureCargoId!==author.id);game.boxes.push({x,y,hp:1,creatureCargoId:author.id});}
 }
}
