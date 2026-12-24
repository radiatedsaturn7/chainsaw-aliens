// Frozen Core is a standalone chapter, not the racing campaign's three slots.
// Only the explicit title-screen campaign launcher creates a save session.
import {loadServerPreferenceAsync,saveServerPreference} from '../ui/serverPreferences.js';
import {OBSTACLE_TILES} from '../world/Obstacles.js';
import {restoreFrozenCoreProgress} from './FrozenCoreRuntime.js';

export const FROZEN_CORE_SAVE_KEY='frozen-core-checkpoint';
const LOCAL_KEY='rtg:frozen-core-checkpoint:v1';
// Exact 261-room staging fingerprint before this early tower guard update.
const LEGACY_CAMPAIGN_MAPS=new Set(['f105377b','7c3832a3']);
const flags=['saw','battery','breached','recruited','flame','reinforcedArms','campaignComplete'];
function migratedRemovedTile(q,map){
 if(LEGACY_CAMPAIGN_MAPS.has(map)&&q?.[1]===54&&[732,733].includes(q[0]))return [q[0]-4,q[1]];
 return q;
}
function mapFingerprint(data){
 let hash=2166136261;
 const text=[data.width,data.height,data.tileSize,...data.tiles,JSON.stringify(data.frozenCoreCampaign)].join('|');
 for(let i=0;i<text.length;i++)hash=Math.imul(hash^text.charCodeAt(i),16777619);
 return (hash>>>0).toString(16);
}
function readLocal(storage){try{return JSON.parse(storage?.getItem(LOCAL_KEY)||'null');}catch{return null;}}
function writeLocal(storage,value){try{if(!storage)return false;storage.setItem(LOCAL_KEY,JSON.stringify(value));return true;}catch{return false;}}
function localStorageAccess(){try{return globalThis.localStorage;}catch{return null;}}
function validPoint(p,data){
 return p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=data.tileSize&&p.y>=data.tileSize&&p.x<(data.width-1)*data.tileSize&&p.y<(data.height-1)*data.tileSize;
}
export class FrozenCoreSaves{
 constructor(game,data,{load=loadServerPreferenceAsync,save=saveServerPreference,storage=localStorageAccess(),now=Date.now}={}){
  this.game=game;this.data=data;this.baseline=data.tiles.slice();this.fingerprint=mapFingerprint(data);
  this.loadPreference=load;this.savePreference=save;this.storage=storage;this.now=now;this.queue=Promise.resolve();this.latest=null;
 }
 validate(v){
  if(v?.version!==1||(v.map!==this.fingerprint&&!(LEGACY_CAMPAIGN_MAPS.has(v.map)&&this.data.width===916&&this.data.height===126&&this.data.frozenCoreCampaign?.towerGuard))||!Number.isFinite(v.savedAt)||!validPoint(v.checkpoint,this.data)||!v.progress||!flags.every(f=>typeof v.progress[f]==='boolean'))return false;
  const p=v.progress;for(let i=1;i<flags.length;i++)if(p[flags[i]]&&!p[flags[i-1]])return false;
  if(v.towerGuardDefeated!==undefined&&(typeof v.towerGuardDefeated!=='boolean'||(v.towerGuardDefeated&&!p.saw)))return false;
  const arenaIds=(this.data.frozenCoreCampaign.optionalBosses||[]).map(c=>c.id);
  if(v.arenaDefeated!==undefined&&(!Array.isArray(v.arenaDefeated)||v.arenaDefeated.length!==new Set(v.arenaDefeated).size||v.arenaDefeated.some(id=>!arenaIds.includes(id))))return false;
  const gates=[this.data.frozenCoreCampaign.sacrificeGate,...(this.data.frozenCoreCampaign.pressureGates||[])].filter(Boolean);
  if(!Array.isArray(v.released)||v.released.some(id=>!gates.some(g=>g.id===id)||!p.flame||gates.some(g=>g.id===id&&g.requiresReinforcedArms&&!p.reinforcedArms)))return false;
  if(p.reinforcedArms&&!v.released.includes('last-connection-pressure'))return false;
  if(p.campaignComplete&&!v.released.includes('machine-intake'))return false;
  if(typeof v.steelOpen!=='boolean'||(v.steelOpen&&!p.recruited)||(p.flame&&!v.steelOpen))return false;
  if(!Array.isArray(v.removed)||v.removed.length>this.data.width*this.data.height)return false;
  if(!v.removed.every(q=>Array.isArray(q)&&q.length===2&&q.every(Number.isInteger)&&q[0]>=0&&q[1]>=0&&q[0]<this.data.width&&q[1]<this.data.height&&OBSTACLE_TILES.has(this.baseline[migratedRemovedTile(q,v.map)[1]][migratedRemovedTile(q,v.map)[0]])))return false;
  return true;
 }
 async load(){
  const local=readLocal(this.storage);let remote=null;
  try{remote=await this.loadPreference(FROZEN_CORE_SAVE_KEY,null);}catch{}
  // A static export keeps its checkpoint on this browser. A real storage
  // server remains the shared durable copy when available.
  const options=[local,remote].filter(v=>this.validate(v)).sort((a,b)=>b.savedAt-a.savedAt);
  this.incompatible=Boolean((local||remote)&&!options.length);
  this.latest=options[0]||null;return this.latest;
 }
 bind(){this.config=this.game.frozenCore?.config;this.game.frozenCoreSaves=this;}
 allowed(){
  const g=this.game,s=g.frozenCore;
  return g.frozenCoreSaves===this&&!!s&&s.config===this.config&&!g.playtestActive&&!g.simulationActive&&!s.acting&&!s.endingActive&&!s.arenaBattle&&!g.player.dead&&(!s.towerGuard||s.battery||s.towerGuardDefeated)&&!(s.sacrifices||[]).some(v=>v.active);
 }
 capture(){
  const g=this.game,s=g.frozenCore;
  if(!this.allowed())return null;
  const removed=[];
  for(let y=0;y<this.baseline.length;y++)for(let x=0;x<this.baseline[y].length;x++)if(OBSTACLE_TILES.has(this.baseline[y][x])&&g.world.getTile(x,y)==='.')removed.push([x,y]);
  const snapshot={version:1,map:this.fingerprint,savedAt:Math.max(this.now(),(this.latest?.savedAt||0)+1),checkpoint:{...g.lastSave},progress:Object.fromEntries(flags.map(f=>[f,Boolean(s[f])])),towerGuardDefeated:Boolean(s.towerGuardDefeated||s.battery),arenaDefeated:[...(s.arenaDefeated||[])],steelOpen:s.closed.steel===false,released:(s.sacrifices||[]).filter(q=>q.released).map(q=>q.config.id),removed};
  return this.validate(snapshot)?snapshot:null;
 }
 saveCheckpoint(){
  const snapshot=this.capture();if(!snapshot)return Promise.resolve({ok:false,reason:'not-at-stable-campaign-checkpoint'});
  this.latest=snapshot;const local=writeLocal(this.storage,snapshot);
  const task=this.queue.then(async()=>{
   let remote=null;try{remote=await this.savePreference(FROZEN_CORE_SAVE_KEY,snapshot);}catch{}
   const persisted=remote?.persisted===true;
   if(!persisted&&!local)this.game.showSystemToast?.('Checkpoint could not be kept after closing the game.');
   return {ok:local||persisted,persisted,local};
  });
  this.queue=task.catch(()=>{});return task;
 }
 restore(snapshot){
  if(!this.validate(snapshot)||!this.allowed())return false;
  for(const q of snapshot.removed){const [x,y]=migratedRemovedTile(q,snapshot.map);this.game.world.setTile(x,y,'.',{persist:false});}
  restoreFrozenCoreProgress(this.game,snapshot);
  this.latest=snapshot;return true;
 }
}
