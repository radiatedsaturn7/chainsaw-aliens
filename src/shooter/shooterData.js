import {normalizeStageControl} from './StageTriggers.js';
import {normalizeTravelDestination,normalizeShooterEnvironment} from './TravelDestination.js';
import {STAGE_SCENERY} from './StageScenery.js';
import {SURFACE_MOUNTS} from './SurfaceEnemies.js';
import {createTurretModel} from './ShipGeometry.js';
import {normalizeUpgrades} from './PowerupCatalog.js';
import {validateModelDocument} from '../model3d/ModelDocument.js';
// Data-only rail-shooter documents. References are project filenames, never executable code.
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const num=(v,d,a,b)=>clamp(Number.isFinite(Number(v))?Number(v):d,a,b);
const text=(v,d='')=>typeof v==='string'?v.slice(0,160):d;
export function normalizeShip(value={}) {
  const s=value.ship||value;
  return {kind:'spaceship',version:3,upgrades:normalizeUpgrades(s.upgrades),model:s.model?validateModelDocument(structuredClone(s.model)):null,name:text(s.name,'Peregrine'),color:/^#[0-9a-f]{6}$/i.test(s.color)?s.color:'#66d9ff',
    hull:num(s.hull,1,.3,3),wings:num(s.wings,1.6,.4,4),sweep:num(s.sweep,.5,0,1.5),engines:Math.round(num(s.engines,2,1,4)),
    speed:num(s.speed,3,1,8),health:num(s.health,100,10,1000),weaponRef:text(s.weaponRef,'Pulse Laser'),bombRef:text(s.bombRef,'Nova Bomb')};
}
export function normalizeShooterWeapon(v={}) {return {kind:v.kind==='bomb'?'bomb':'laser',damage:num(v.damage,12,1,1000),cooldown:num(v.cooldown,.16,.04,5),speed:num(v.speed,240,10,600),ammo:Math.round(num(v.ammo,3,0,99))};}
export const FLIGHT_PATTERNS=['straight','weave','swoop','overtake','barrel-roll','pincer'];
export const ATTACK_PATTERNS=['aimed','spread','ring','burst'];
export function normalizeRoute(v){return (Array.isArray(v)?v:[]).slice(0,32).map((p,i)=>({time:num(p.time,i*2,0,120),x:num(p.x,0,-12,12),y:num(p.y,0,-7,7),z:num(p.z,70,-12,140)})).sort((a,b)=>a.time-b.time).filter((p,i,a)=>!i||p.time>a[i-1].time);}
export function normalizeShooterActor(v={}) {return {surface:SURFACE_MOUNTS.includes(v.surface)?v.surface:'air',red:Boolean(v.red),size:num(v.size,1.05,.5,1.8),flightSpeed:num(v.flightSpeed,.65,.25,2),aimPause:num(v.aimPause,2.4,0,8),fireDelay:num(v.fireDelay,1.6,0,8),shipRef:text(v.shipRef,'Vespid'),health:num(v.health,30,1,10000),movement:FLIGHT_PATTERNS.includes(v.movement)?v.movement:'weave',route:normalizeRoute(v.route),attack:ATTACK_PATTERNS.includes(v.attack)?v.attack:'aimed',weakSpot:Boolean(v.weakSpot??v.boss),weakCycle:num(v.weakCycle,5,2,20),weakOpen:num(v.weakOpen,2.6,.5,10),fireInterval:num(v.fireInterval,2,.3,10),weaponRef:text(v.weaponRef,'Enemy Pulse'),boss:Boolean(v.boss),score:Math.round(num(v.score,100,0,100000))};}
export const SHIPS=[normalizeShip({name:'Peregrine',color:'#8ce9ff',wings:1.8,sweep:.7}),normalizeShip({name:'Vespid',color:'#ff8976',hull:1.2,wings:.9,sweep:1.2,engines:1}),normalizeShip({name:'Obsidian Crown',color:'#ba9bff',hull:1.8,wings:3.6,sweep:.3,engines:4}),normalizeShip({name:'Bastion Turret',color:'#ce9757',model:createTurretModel()})];
export const ACTORS=[{name:'Vespid Scout',shooter:normalizeShooterActor({})},{name:'Vespid Striker',shooter:normalizeShooterActor({health:50,movement:'overtake',attack:'burst',fireInterval:1.2,score:200})},{name:'Vespid Roller',shooter:normalizeShooterActor({movement:'barrel-roll',attack:'ring',fireInterval:2.5,score:150})},{name:'Vespid Pincer',shooter:normalizeShooterActor({movement:'pincer',attack:'spread',score:150})},{name:'Vespid Sentinel',shooter:normalizeShooterActor({movement:'straight',weakSpot:true,health:24,weakCycle:3,weakOpen:2,score:250})},{name:'Obsidian Warden',shooter:normalizeShooterActor({shipRef:'Obsidian Crown',health:650,boss:true,attack:'spread',weakSpot:true,fireInterval:1.2,score:5000})},{name:'Bastion Turret',shooter:normalizeShooterActor({surface:'ground',shipRef:'Bastion Turret',health:55,movement:'straight',attack:'burst',fireDelay:1.2,fireInterval:1.8,score:250})}];
export const WEAPONS=[{id:'shooter-pulse-laser',name:'Pulse Laser',shooterWeapon:normalizeShooterWeapon({})},{id:'shooter-nova-bomb',name:'Nova Bomb',shooterWeapon:normalizeShooterWeapon({kind:'bomb',damage:180,cooldown:1,ammo:3})},{id:'shooter-enemy-pulse',name:'Enemy Pulse',shooterWeapon:normalizeShooterWeapon({damage:12,speed:24,cooldown:2})}];
export function normalizeLevel(value={}) {
  const s=value.level||value;
  return {kind:'shooter-level',version:4,environment:normalizeShooterEnvironment(s.environment),introCutsceneRef:text(s.introCutsceneRef),finishBehavior:normalizeTravelDestination(s.finishBehavior),failureBehavior:normalizeTravelDestination(s.failureBehavior),world:['city','canyon','space'].includes(s.world)?s.world:'city',name:text(s.name,'Helios Run'),shipRef:text(s.shipRef,'Peregrine'),duration:num(s.duration,65,10,600),speed:num(s.speed,24,5,80),
    events:(Array.isArray(s.events)?s.events:[]).slice(0,1000).map((e,i)=>({id:text(e.id,`event-${i}`),...(e.type==='control'?{control:normalizeStageControl(e.control)}:{}),...(e.type==='travel'?{destination:normalizeTravelDestination(e.destination)}:{}),surface:SURFACE_MOUNTS.includes(e.surface)?e.surface:null,time:num(e.time,5,0,600),red:typeof e.red==='boolean'?e.red:null,type:e.type==='bomb'?'powerup':['enemy','powerup','health','asteroid','scenery','travel','control'].includes(e.type)?e.type:'enemy',sceneryRef:text(e.sceneryRef,'Beacon'),scale:num(e.scale,1,.25,8),actorRef:text(e.actorRef,'Vespid Scout'),route:normalizeRoute(e.route),x:num(e.x,0,-6,6),y:num(e.y,0,-4,4)})).sort((a,b)=>a.time-b.time)};
}
export function sampleLevel(){return normalizeLevel({events:[...Array.from({length:18},(_,i)=>({id:`wave-${i}`,red:i%3!==1,time:3+i*2.2,type:'enemy',actorRef:['Vespid Striker','Vespid Scout','Vespid Roller','Vespid Scout','Vespid Pincer','Vespid Sentinel'][i%6],x:Math.sin(i*2)*4,y:Math.cos(i)*2.5})),...['ground','left-wall','ceiling','right-wall'].map((surface,i)=>({id:`turret-${i}`,time:8+i*7,type:'enemy',actorRef:'Bastion Turret',surface,red:true,x:i%2?2:-2,y:0})),{id:'rock',time:12,type:'asteroid',x:0,y:0},...[1,3,5,7].map((time,i)=>({id:`starter-capsule-${i}`,time,type:'powerup',x:0,y:0})),{id:'capsule',time:19,type:'powerup',x:-2,y:0},{id:'repair',time:31,type:'health',x:2,y:0},{id:'boss',time:46,type:'enemy',actorRef:'Obsidian Warden',x:0,y:0}]});}
export function resolveShooterAssets(level,lookup=()=>null){
  const find=(folder,name,defaults,normalize)=>{const raw=lookup(folder,name);const v=raw?.data||raw||defaults.find(x=>x.name===name);if(!v)throw Error(`Missing ${folder} reference: ${name}`);return normalize(v);};
  const ships={},actors={},weapons={},scenery={};
  const weapon=name=>weapons[name] ||= find('items',name,WEAPONS,v=>{const w=(v.item||v).shooterWeapon;if(!w)throw Error(`Item ${name} has no shooter weapon settings`);return normalizeShooterWeapon(w);});
  const ship=name=>{if(!ships[name]){ships[name]=find('spaceships',name,SHIPS,normalizeShip);weapon(ships[name].weaponRef);weapon(ships[name].bombRef);}return ships[name];};
  ship(level.shipRef);
  for(const e of level.events)if(e.type==='enemy'&&!actors[e.actorRef]){actors[e.actorRef]=find('actors',e.actorRef,ACTORS,v=>{const a=(v.actor||v).shooter;if(!a)throw Error(`Actor ${e.actorRef} has no shooter settings`);return normalizeShooterActor(a);});ship(actors[e.actorRef].shipRef);weapon(actors[e.actorRef].weaponRef);}
  for(const e of level.events)if(e.type==='scenery'&&!scenery[e.sceneryRef]){const raw=lookup('models',e.sceneryRef);const model=raw?.data||raw||STAGE_SCENERY[e.sceneryRef];if(!model)throw Error(`Missing scenery model: ${e.sceneryRef}`);scenery[e.sceneryRef]=validateModelDocument(structuredClone(model));}
  return {ships,actors,weapons,scenery};
}
export function shooterBuiltins(folder){return folder==='spaceships'?SHIPS:folder==='shooter-levels'?[sampleLevel()]:folder==='actors'?ACTORS:folder==='items'?WEAPONS:[];}
export function shooterBuiltin(folder,name){const value=shooterBuiltins(folder).find(v=>v.name===name);return value?structuredClone(value):null;}
