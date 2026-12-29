import {nativeCharacterDescriptor} from '../characters/GameplayCharacterCatalog.js';
import {addAnimationLabRooms} from '../model3d/AnimationLabRooms.js';
import {dressAnimationLab} from '../model3d/LabLevelTheme.js';
import actors from '../content/combat-test-actors.json' with {type:'json'};
import {createCreatureLabLevel} from '../creatures/CreatureLabLevel.js';
export const COMBAT_ARENA_NAME='Rob Chainsaw Animation Lab';
export const LAB_SCENERY_TOUR_NAME=COMBAT_ARENA_NAME+' - Scenery Tour';
// Only the 3D Animation Lab's new playtest player gets this override. Keeping
// it on the instance prevents asynchronous legacy Actor hydration replacing the
// rig, without rewriting anyone's Actor document or changing campaign visuals.
export function animationLabPlayerModel(world,playtest=false){
 const lab=world?.data?.combatTest,scene=world?.scene3d,size=world?.tileSize;
 if(!playtest||scene?.enabled!==true||scene.tileStyle!=='lab-blue'||lab?.enabled!==true||!Number.isFinite(size)||size<=0)return null;
 const rooms=Array.isArray(lab.rooms)?lab.rooms:[];
 const reactor=rooms.find(room=>room?.id==='reactor'),dock=rooms.find(room=>room?.id==='dock');
 if(reactor?.minX!==0||reactor.maxX!==48*size||reactor.floorY!==21*size||
    !(dock?.minX>=reactor.maxX)||dock.maxX!==dock.minX+32*size||dock.floorY!==reactor.floorY)return null;
 const model=Object.hasOwn(lab,'previewPlayerModel')?lab.previewPlayerModel:'Rob Lab Coat';
 return nativeCharacterDescriptor(model)?model:null;
}
// Keep the established finisher area beside the same authored creature bays used by the inspection lab.
export function createCombatTestLevel(options={}){
 const level=createCreatureLabLevel(options),offset=48,shift=p=>({...p,x:p.x+offset});
 level.width+=offset;level.spawn={x:14,y:18};
 level.tiles=level.tiles.map((row,y)=>(y===0||y>=21?'#'.repeat(offset):'#'+'.'.repeat(offset-1))+(y>0&&y<21?'.'+row.slice(1):row));
 level.enemies=level.enemies.map(shift);level.elevators=level.elevators.map(shift);level.elevatorPaths=level.elevatorPaths.map(shift);
 level.enemies.push({type:'friendly-companion',x:12,y:18,modelRef:'Cait Winter'});
 const lab=level.creatureLab;
 lab.encounters=lab.encounters.map(shift);lab.machines=lab.machines.map(shift);lab.cargo=lab.cargo.map(shift);
 lab.structures=lab.structures.map(s=>({...s,tiles:s.tiles.map(shift)}));
 lab.ductPaths=lab.ductPaths.map(p=>({...p,startX:p.startX+offset*level.tileSize,endX:p.endX+offset*level.tileSize}));
 lab.ceilingPaths=lab.ceilingPaths.map(p=>({...p,minX:p.minX+offset*level.tileSize,maxX:p.maxX+offset*level.tileSize}));
 level.combatTest={enabled:true,cycleFinishers:false,maxAlive:3,spawnSeconds:2.5,floorY:21,spawnTiles:[7,24,35],maxPlayerX:offset*level.tileSize,description:'Left bay: repeating husks and Couch Robot, 35 finishers, fuel refill. To the right: all fifteen WIP creatures in authored test bays.'};
 return addAnimationLabRooms(dressAnimationLab(level));
}
// A separate editable document, not a change to stock encounter difficulty.
export function createAnimationLabSceneryTour(){
 const level=createCombatTestLevel();
 level.enemies=[];
 level.creatureLab={...level.creatureLab,enabled:false,encounters:[]};
 level.combatTest={...level.combatTest,sceneryTour:true,cycleFinishers:false,
  description:'Scenery Tour: original Animation Lab rooms, ramps and doors, without combat spawns.'};
 return level;
}
export function tickCombatTestArena(game,dt){
 const config=game.world?.data?.combatTest;if(!config?.enabled||config.sceneryTour===true){game.combatArena=null;return;}
 if(game.combatArena?.data!==game.world.data){
  for(const definition of actors)game.registerRuntimeActorDefinition?.(definition);
  game.combatArena={data:game.world.data,timer:0,spawned:0};game.finisherSerial=0;
  game.showSystemToast?.('Animation Lab: random finishers, with more Cait handoffs when available. Flame mode tests burning deaths.',6);
 }
 const state=game.combatArena,p=game.player;
 if(Number.isFinite(config.maxPlayerX)&&p.x>=config.maxPlayerX)return;
 // Health follows ordinary damage/death rules; only test fuel is replenished.
 p.oilLevel=1;
 state.timer-=dt;if(state.timer>0||game.combatFinisher)return;
 const active=game.enemies.filter(e=>e.combatTestSpawn&&!e.dead);if(active.length>=Math.max(1,Math.min(6,config.maxAlive||3)))return;
 const definition=actors[state.spawned%5===4?2:state.spawned%2],points=config.spawnTiles||[7,24,35],tileSize=game.world.tileSize;
 const x=(points[state.spawned%points.length]+.5)*tileSize,y=(config.floorY||15)*tileSize-definition.size.height/2-2;
 const enemy=game.spawnEnemyByType('custom:'+definition.id,x,y,{preferRuntimeDefinition:true});
 if(enemy){enemy.combatTestSpawn=true;enemy.noLootDrops=true;enemy.health=1;enemy.facing=x<p.x?1:-1;}
 state.spawned++;state.timer=Math.max(.5,config.spawnSeconds||2.5);
 // A long test session must not retain expired actors/corpses indefinitely.
 game.enemies=game.enemies.filter(e=>!e.combatTestSpawn||!e.dead||e.deathTimer>0||e.finisherLocked);
}
