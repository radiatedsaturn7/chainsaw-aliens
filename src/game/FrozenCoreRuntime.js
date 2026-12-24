import {resetArenaEncounters,restoreArenaEncounters,arenaEncounterAction,arenaEncounterHint,abandonArenaEncounter,tickArenaEncounter,drawArenaWorld,drawArenaHud} from './FrozenCoreArenaEncounters.js';
import FrozenCoreRadioWarden from '../entities/FrozenCoreRadioWarden.js';
import {resetCaitSacrifice,restoreCaitSacrificeProgress,respawnCaitSacrifice,caitSacrificeAction,tickCaitSacrifice,caitSacrificeHint,drawCaitSacrificeSign} from './FrozenCoreCaitSacrifice.js';
import actors from '../content/combat-test-actors.json' with {type:'json'};

const clip=(v,min,max)=>Math.min(max,Math.max(min,v));
const point=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y);
const xy=(game,p)=>({x:(p.x+.5)*game.world.tileSize,y:(p.y+.5)*game.world.tileSize});
const near=(game,p,width=1.2,height=1.25)=>point(p)&&
 Math.abs(game.player.x-xy(game,p).x)<width*game.world.tileSize&&
 Math.abs(game.player.y-xy(game,p).y)<height*game.world.tileSize;
const rectValues=g=>[g.x,g.y,g.w,g.h];
const validRect=g=>g&&rectValues(g).every(Number.isInteger)&&g.w>0&&g.h>0;
const objective=(game,text)=>{game.objective=text;};
function cue(game,speaker,text,seconds=3){
 game.frozenCore.subtitle={speaker,text,seconds};
}
function setGate(game,id,closed){
 const s=game.frozenCore,g=s.config.gates[id];
 if(!validRect(g)||s.closed[id]===closed)return;
 game.world.setSolidZone(rectValues(g),closed);
 s.closed[id]=closed;
}
function splitGate(game,id){
 const g=game.frozenCore.config.gates[id];
 setGate(game,id,false);
 if(!validRect(g))return;
 const size=game.world.tileSize;
 for(let i=0;i<6;i++)game.spawnEffect?.('interact',(g.x+g.w*.5)*size,(g.y+(i+.5)*g.h/6)*size);
 game.shakeTimer=Math.max(game.shakeTimer||0,.32);
 game.shakeMagnitude=Math.max(game.shakeMagnitude||0,7);
 game.audio?.hit?.();
}
function loadOut(game){
 const s=game.frozenCore;
 Object.assign(game.abilities,{anchor:false,flame:false,ignitir:false,magboots:false,resonance:false,flamethrower:s.flame});
 game.ensureActiveWeaponAvailable?.();
}
export function frozenCoreWeaponAvailable(game,id){
 const s=game.frozenCore;
 if(!s)return true;
 return id==='chainsaw'?s.saw:id==='flamethrower'?s.flame:false;
}
export function prepareFrozenCoreActors(game){
 if(game.world?.data?.frozenCoreCampaign?.version!==1)return;
 for(const definition of actors.slice(0,2))game.registerRuntimeActorDefinition(definition);
}
export function resetFrozenCore(game){
 const cfg=game.world?.data?.frozenCoreCampaign;
 game.frozenCore=null;
 if(cfg?.version!==1||!cfg.points||!cfg.gates||
 !['chainsaw','battery','table','cait','gas','flamethrower'].every(k=>point(cfg.points[k]))||
 !['exit','steel'].every(k=>validRect(cfg.gates[k]))||
 !Array.isArray(cfg.waves)||!cfg.waves.length||cfg.waves.some(w=>!Array.isArray(w)||!w.length||w.some(p=>!point(p))))return;
 game.frozenCore={config:cfg,saw:false,battery:false,flame:false,breached:false,recruited:false,
  finished:false,campaignComplete:false,endingActive:false,endingTime:0,reinforcedArms:false,closed:{},scene:0,acting:false,steelBreak:0,seen:new Set(),sighting:null,
  wave:-1,foes:[],wavePause:0,subtitle:null,towerGuard:null,towerGuardDefeated:false};
 game.player.gameplayModelRef='Rob Lab Coat';
 game.player.ignoreSavedDamageCheat=true;
 game.removeFriendlyCompanion?.();
 game.player.oilLevel=1;
 loadOut(game);
 setGate(game,'exit',true);
 setGate(game,'steel',true);
 setGate(game,'arenaWest',false);
 setGate(game,'arenaEast',false);
 resetCaitSacrifice(game);
 resetArenaEncounters(game);
 objective(game,cfg.towerGuard?'Go left into the offices. Climb the Records Stairwell to find a chainsaw.':'Go left into the office and find a chainsaw.');
}
function checkpoint(game,p=null){
 game.lastSave=p?xy(game,p):{x:game.player.x,y:game.player.y};
 void game.frozenCoreSaves?.saveCheckpoint();
}
// Reconstruct only persistent progression after a fresh authored world reset.
export function restoreFrozenCoreProgress(game,snapshot){
 const s=game.frozenCore,p=s.config.points;
 Object.assign(s,snapshot.progress);
 s.scene=s.breached?12:0;s.finished=s.flame;s.wave=s.recruited?s.config.waves.length:-1;
 s.acting=false;s.endingActive=false;s.endingTime=0;s.foes=[];
 s.towerGuard=null;s.towerGuardDefeated=!!(s.battery||snapshot.towerGuardDefeated);
 setGate(game,'exit',!s.breached);setGate(game,'steel',!snapshot.steelOpen);
 setGate(game,'arenaWest',false);setGate(game,'arenaEast',false);
 restoreCaitSacrificeProgress(game,snapshot.released);
 restoreArenaEncounters(game,snapshot.arenaDefeated||[]);
 game.lastSave={...snapshot.checkpoint};
 Object.assign(game.player,{x:game.lastSave.x,y:game.lastSave.y,vx:0,vy:0,health:game.player.maxHealth,oilLevel:1});
 loadOut(game);
 if(s.recruited){
  const n=game.world.tileSize,x=Math.floor(game.player.x/n),y=Math.floor(game.player.y/n);
  const dx=[1,-1,0].find(v=>!game.world.isSolid(x+v,y,game.abilities,{ignoreOneWay:true}))||0;
  game.spawnFriendlyCompanion(game.player.x+dx*n,game.player.y,{modelRef:'Cait Winter',assistEnabled:false});
 }
 if(s.campaignComplete)objective(game,'Frozen Core complete. Continue exploring, or return to the title.');
 else if(s.reinforcedArms)objective(game,'Reinforced arms recovered. Find the Machine Core.');
 else if(s.flame)objective(game,'Explore the Digital Graveyard. Find a way into the Last Connection Ward.');
 else if(s.recruited)objective(game,snapshot.steelOpen?'Reach the high flame rack. Stand with Cait and hold UP for 3 seconds.':'Return to the lab. Cait can breach the steel barrier.');
 else if(s.breached)objective(game,'Follow Cait east into the frozen wasteland.');
 else if(s.battery)objective(game,'Return to the core. Interact with the robot on the operating table.');
 else if(s.saw)objective(game,s.towerGuardDefeated?'Collect the battery pack on the radio tower deck.':'Climb the high-rise radio tower for a battery pack.');
 else objective(game,s.config.towerGuard?'Go left into the offices. Climb the Records Stairwell to find a chainsaw.':'Go left into the office and find a chainsaw.');
 game.snapCameraToPlayer?.();
}
// The first boss is encounter-local and is defeated only by the real combat
// pipeline. Simply reaching the battery marker never grants the reward.
function towerEncounter(game){
 const s=game.frozenCore,cfg=s.config.towerGuard;
 if(!cfg||s.battery||!s.saw||s.towerGuardDefeated)return;
 const n=game.world.tileSize,d=cfg.deck;
 const inside=game.player.x>=(d.minX+.35)*n&&game.player.x<=(d.maxX-.35)*n&&game.player.y>=(d.floorY-3.5)*n&&game.player.y<=(d.floorY-.3)*n;
 if(!s.towerGuard&&inside){
  checkpoint(game,cfg.checkpoint);
  game.player.health=game.player.maxHealth;game.player.oilLevel=1;
  const guard=new FrozenCoreRadioWarden((cfg.spawn.x+.5)*n,d.floorY*n-24,{minX:(d.minX+1)*n,maxX:(d.maxX-1)*n});
  game.enemies||(game.enemies=[]);game.enemies.push(guard);s.towerGuard=guard;
  cue(game,'RADIO WARDEN','Security unit active. Destroy it to recover the battery.',4);
  objective(game,'Defeat the Radio Warden to recover the battery.');
 }
 if(s.towerGuard?.dead){
  s.towerGuardDefeated=true;
  cue(game,'RADIO WARDEN','Security unit disabled. Battery latch released.',3.5);
  objective(game,'Collect the battery pack on the radio tower deck.');
 }
}
function wave(game){
 const s=game.frozenCore,g=s.config;
 s.wave++;
 const authored=g.waves[s.wave];
 if(!authored){
  s.wave=g.waves.length;
  s.recruited=true;
  s.foes=[];
  setGate(game,'arenaWest',false);setGate(game,'arenaEast',false);
  const hide=xy(game,g.points.hide||g.points.gas);
  game.spawnFriendlyCompanion(hide.x,hide.y,{modelRef:'Cait Winter',assistEnabled:false});
  game.player.health=game.player.maxHealth;
  checkpoint(game,g.points.gasCheckpoint||g.points.gas);
  cue(game,'CAIT','I can get through steel. Take me back to the lab.',4);
  objective(game,'Return to the lab. Cait can breach the steel barrier.');
  return;
 }
 s.foes=authored.map(p=>{
  const {x,y}=xy(game,p);
  const type=p.type==='husk-fast'?'husk-fast':'husk';
  const enemy=game.spawnEnemyByType('custom:'+type,x,y,{preferRuntimeDefinition:true,spawnLinkedParts:false});
  if(enemy){enemy.frozenCoreHorde=true;enemy.noLootDrops=true;enemy.health=Number.isFinite(p.hp)?clip(p.hp,1,6):(s.wave===g.waves.length-1?2:1);enemy.maxHealth=enemy.health;enemy.facing=x<game.player.x?1:-1;}
  return enemy;
 }).filter(Boolean);
 s.wavePause=.8;
 cue(game,'GAS STATION',s.wave===0?'Cait is hiding behind the table. Protect her!':'Horde '+(s.wave+1)+' / '+g.waves.length,2.8);
}
function beginHorde(game){
 const s=game.frozenCore;
 checkpoint(game,s.config.points.gasCheckpoint||s.config.points.gas);
 s.foes=[];
 setGate(game,'arenaWest',true);setGate(game,'arenaEast',true);
 game.player.health=game.player.maxHealth;game.player.oilLevel=1;
 prepareFrozenCoreActors(game);
 wave(game);
 objective(game,'Survive the gas station horde.');
}
export function respawnFrozenCore(game){
 const s=game.frozenCore;
 if(!s)return;
 if(s.endingActive&&!s.campaignComplete){s.endingActive=false;s.endingTime=0;objective(game,'Return to the Machine Core relay.');}
 game.player.oilLevel=1;
 abandonArenaEncounter(game);
 if(s.towerGuard&&!s.battery&&!s.towerGuardDefeated){
  game.enemies=game.enemies.filter(e=>!e.frozenCoreTowerGuard);
  s.towerGuard=null;s.towerGuardDefeated=false;
  objective(game,'Climb the high-rise radio tower for a battery pack.');
 }
 if(s.wave>=0&&!s.recruited){
  game.enemies=game.enemies.filter(e=>!e.frozenCoreHorde);
  s.wave=-1;
  beginHorde(game);
 }else if(s.recruited&&game.friendlyCompanion){
  game.friendlyCompanion.x=game.player.x+32;
  game.friendlyCompanion.y=game.player.y;
 }
 respawnCaitSacrifice(game);
}
function canFinishCampaign(s){
 const gates=s?.sacrifices||[];
 const ward=gates.find(g=>g.config.id==='last-connection-pressure');
 const machine=gates.find(g=>g.config.id==='machine-intake');
 return Boolean(s&&s.saw&&s.battery&&s.breached&&s.recruited&&s.flame&&s.reinforcedArms
   &&ward?.released&&!ward.active&&machine?.released);
}
function startCampaignEnding(game){
 const s=game.frozenCore;s.endingActive=true;s.endingTime=0;
 game.player.vx=0;game.player.vy=0;
 cue(game,'MACHINE CORE','Relay online. External signal detected.',3);
 objective(game,'Inspect the final relay.');
}
function tickCampaignEnding(game,dt){
 const s=game.frozenCore;if(!s.endingActive)return false;
 const old=s.endingTime;s.endingTime+=dt;
 if(old<2.5&&s.endingTime>=2.5)cue(game,'CAIT','There is a signal west of the city. The relay still works.',3.5);
 if(old<5.5&&s.endingTime>=5.5)cue(game,'ROB','Then we keep moving.',2.8);
 if(s.endingTime>=8){
  s.endingActive=false;s.campaignComplete=true;checkpoint(game);
  objective(game,'Frozen Core complete. Continue exploring, or return to the editor.');
  cue(game,'CAMPAIGN COMPLETE','Frozen Core — westbound signal acquired.',10);
 }
 return true;
}
export function frozenCoreAction(game){
 const s=game.frozenCore;
 if(!s)return false;
 const p=s.config.points;
 if(s.endingActive)return true;
 if(near(game,p.finalRelay,1.5,1.4)&&!s.campaignComplete){
  if(canFinishCampaign(s)){startCampaignEnding(game);return true;}
  cue(game,'MACHINE CORE','Access requires Cait and the reinforced-arm route.',3);return true;
 }
 if(s.battery&&s.saw&&!s.breached&&!s.acting&&near(game,p.table,2,1.8)){
  s.scene=0;s.acting=true;s.sceneWait=0;
  game.player.vx=0;game.player.vy=0;game.player.facing=1;
  game.player.x=xy(game,p.table).x-game.world.tileSize*1.35;
  cue(game,'OPERATING TABLE',s.actorAssetsPending?'Preparing scene…':'Battery installed. Power restored.',1.5);
  return true;
 }
 return arenaEncounterAction(game)||caitSacrificeAction(game);
}
export function tickFrozenCore(game,dt){
 const s=game.frozenCore;
 if(!s||game.player.dead)return;
 const {points:p,gates:g,waves}=s.config;
 if(s.subtitle){s.subtitle.seconds-=dt;if(s.subtitle.seconds<=0)s.subtitle=null;}
 if(tickCampaignEnding(game,dt))return;
 if(s.acting){
  // Do not race a slow native actor decode; keep a bounded timeout so the story is never stranded.
  if(s.scene===0&&s.actorAssetsPending&&s.sceneWait<8){
   s.sceneWait+=dt;cue(game,'OPERATING TABLE','Preparing scene…',1.5);return;
  }
  if(s.scene===0&&s.sceneWait>0)cue(game,'OPERATING TABLE','Battery installed. Power restored.',1.5);
  const old=s.scene;s.scene+=dt;
  if(old<1.4&&s.scene>=1.4)cue(game,'ROBOT','i understand how you feel',2.8);
  for(const hit of [4.4,4.95,5.5,6.0,6.4])if(old<hit&&s.scene>=hit){
   const body=xy(game,p.table);game.audio?.hit?.();game.spawnEffect?.('interact',body.x,body.y-13);
   game.shakeTimer=Math.max(game.shakeTimer||0,.17);game.shakeMagnitude=Math.max(game.shakeMagnitude||0,4);
  }
  if(old<6.8&&s.scene>=6.8){
   const head=xy(game,p.cait);
   game.audio?.hit?.();game.spawnEffect?.('interact',head.x-24,head.y-16);
   cue(game,'CAIT','…Rob?',1.5);
  }
  if(old<8.25&&s.scene>=8.25)cue(game,'ROB','...Cait?',1.8);

  if(s.scene>=12){
   s.acting=false;s.breached=true;
   splitGate(game,'exit');checkpoint(game,p.cait);
   objective(game,'Follow Cait east into the frozen wasteland.');
  }
  return;
 }
 if(!s.saw&&near(game,p.chainsaw)){
  s.saw=true;game.player.oilLevel=1;loadOut(game);checkpoint(game);
  cue(game,'ACQUIRED','Chainsaw');
  objective(game,'Climb the high-rise radio tower for a battery pack.');
 }
 towerEncounter(game);
 if(s.saw&&!s.battery&&(!s.config.towerGuard||s.towerGuardDefeated)&&near(game,p.battery,1.15,.80)){
  s.battery=true;checkpoint(game);
  cue(game,'ACQUIRED','Battery pack');
  objective(game,'Return to the core. Interact with the robot on the operating table.');
 }
 if(s.breached&&!s.recruited){
  if(s.sighting){s.sighting.time+=dt;if(s.sighting.time>=1.5)s.sighting=null;}
  if(s.wave<0){
   (Array.isArray(p.sightings)?p.sightings:[]).forEach((site,i)=>{
    if(!s.seen.has(i)&&near(game,site,5,2)){
     s.seen.add(i);s.sighting={site,time:0};
    }
   });
   if(near(game,p.gas,2.75,2))beginHorde(game);
  }else if(s.wave<waves.length){
   s.wavePause=Math.max(0,s.wavePause-dt);
   if(!s.wavePause&&s.foes.every(e=>e.dead||e.health<=0))wave(game);
  }
 }
 if(s.recruited&&s.closed.steel){
  const size=game.world.tileSize;
  const edge=(g.steel.x+g.steel.w)*size;
  const canReach=game.player.x>=edge-size*.25&&game.player.x<=edge+size*2.7
   &&game.player.y>=g.steel.y*size&&game.player.y<=(g.steel.y+g.steel.h)*size;
  if(canReach){
   if(!s.steelBreak){
    game.spawnFriendlyCompanion(edge+size*.72,game.player.y,{modelRef:'Cait Winter',assistEnabled:false});
    cue(game,'CAIT','Stand back.',1);
   }
   s.steelBreak+=dt;
   if(s.steelBreak>=.7){
    splitGate(game,'steel');
    objective(game,'Reach the high flame rack. Stand with Cait and hold UP for 3 seconds.');
   }
  }else s.steelBreak=0;
 }
 if(s.recruited&&!s.closed.steel&&!s.flame&&near(game,p.flamethrower)){
  s.flame=true;s.finished=true;loadOut(game);
  game.player.oilLevel=1;game.selectWeapon?.(game.weaponSlots.findIndex(slot=>slot.id==='flamethrower'));
  // The pickup can trigger during the boost ascent; persist the authored
  // rack landing, not an airborne point below the one-way ledge.
  checkpoint(game,p.flamethrower);
  cue(game,'CHAPTER COMPLETE','Flamethrower recovered. Cait is on your team.',7);
  objective(game,'Explore the Digital Graveyard. Find a way into the Last Connection Ward.');
 }
 tickCaitSacrifice(game,dt);
 tickArenaEncounter(game);
 // The pressure relief is part of this upgrade's progression, not merely
 // decoration. An alternate route cannot grant arms before Cait rejoins.
 const ward=s.sacrifices?.find(gate=>gate.config.id==='last-connection-pressure');
 if(s.flame&&!s.reinforcedArms&&ward?.released&&!ward.active&&s.recruited&&near(game,p.reinforcedArms)){
  s.reinforcedArms=true;checkpoint(game);
  cue(game,'CAIT','Industrial arm assembly installed. I can open these hatches permanently.',5);
  objective(game,'Reinforced arms recovered. Find the Machine Core.');
 }

}

function bar(ctx,x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}
function line(ctx,color,width,points){
 ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';
 ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
}
function android(ctx,x,y,{cait=false,lay=0,run=0,lean=0,powered=false,fade=1,missing=false,armed=false}={}){
 ctx.save();ctx.translate(x,y);ctx.rotate(lay);ctx.scale(1,1);ctx.globalAlpha=fade;
 const shell=cait?'#c3d3e0':'#677482',light=cait?'#64e9f2':'#fcab65';
 const swing=Math.sin(run)*13;
 ctx.rotate(lean);
 line(ctx,'#14212b',11,[[1,-2],[swing*.55,12],[-swing+1,28]]);
 line(ctx,shell,6,[[1,-2],[swing*.55,12],[-swing+1,27]]);
 line(ctx,'#14212b',11,[[-4,-1],[-swing*.48,14],[swing-5,28]]);
 line(ctx,shell,6,[[-4,-1],[-swing*.48,14],[swing-5,27]]);
 bar(ctx,-10,-23,20,24,'#15212b');bar(ctx,-7,-21,14,20,shell);bar(ctx,-7,-11,14,5,'#273945');
 if(!missing){
  line(ctx,'#13232d',8,[[-9,-20],[-14+swing*.52,-9],[-11+swing*.7,2]]);
  line(ctx,shell,4,[[-9,-20],[-14+swing*.52,-9],[-11+swing*.7,2]]);
  const arm=armed?[[9,-20],[16,-24],[25,-25]]:[[9,-20],[14-swing*.48,-9],[11-swing*.55,2]];
  line(ctx,'#13232d',8,arm);line(ctx,shell,4,arm);
  if(armed)line(ctx,'#ccbca5',4,[[24,-25],[39,-35],[42,-41]]);
 }
 bar(ctx,-7,-38,14,16,'#15212b');bar(ctx,-4,-36,10,12,shell);
 if(cait)bar(ctx,-8,-38,4,17,'#924f39');
 bar(ctx,1,-32,5,2,powered?light:'#333e45');
 if(powered)bar(ctx,-2,-18,4,4,light);
 ctx.restore();
}
function gate(ctx,rect,size,id){
 const x=rect.x*size,y=rect.y*size,w=rect.w*size,h=rect.h*size;
 const fill=ctx.createLinearGradient(x,y,x+w,y);
 fill.addColorStop(0,'#18232d');fill.addColorStop(.38,'#697681');fill.addColorStop(1,'#14212d');
 bar(ctx,x,y,w,h,fill);
 for(let row=0;row<rect.h;row++){
  const yy=y+row*size;
  bar(ctx,x+3,yy+2,w-6,2,'#83929a');bar(ctx,x+3,yy+size-5,w-6,3,'#16232c');
  bar(ctx,x+w*.45,yy+8,Math.max(3,w*.1),4,id==='steel'?'#e5a949':'#ad4658');
 }
 bar(ctx,x,y,3,h,'#171b20');bar(ctx,x+w-3,y,3,h,'#171b20');
}
function pickup(ctx,game,p,id,color){
 const at=xy(game,p),b=Math.sin((game.clock||0)*4.5)*3;
 ctx.save();ctx.translate(at.x,at.y+b);ctx.shadowColor=color;ctx.shadowBlur=10;
 ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.strokeRect(-14,-12,28,24);
 if(id==='chainsaw'){bar(ctx,-10,-4,9,9,color);bar(ctx,-1,-2,11,4,'#d4d9da');}
 if(id==='battery'){bar(ctx,-6,-6,12,12,color);bar(ctx,-2,-9,4,3,'#f1f0d2');bar(ctx,-2,-4,4,8,'#405650');}
 if(id==='flamethrower'){bar(ctx,-8,-5,8,11,color);bar(ctx,0,-2,11,5,'#e5bf81');}
 if(id==='reinforced arms'){bar(ctx,-10,-7,7,13,color);bar(ctx,3,-7,7,13,color);bar(ctx,-9,5,5,4,'#506f70');bar(ctx,4,5,5,4,'#506f70');}
 ctx.restore();
}
const FROZEN_CAIT_KEY='frozen-core-scripted-cait';
function findFoot(game,x,authoredY){
 const size=game.world.tileSize,tx=Math.floor(x/size);
 // Support placement following the terrain, but not clipping on closed sequence gates.
 for(let ty=authoredY;ty<=authoredY+4;ty++){
  const t=game.world.getTile?.(tx,ty);
  if(t==='#'||t==='='||t==='^'||t==='v')return ty*size;
 }
 return (authoredY+1.6)*size;
}
export function frozenCoreCaitPlacements(game){
 const s=game.frozenCore;
 if(!s||s.recruited)return [];
 const {points:p,gates:g}=s.config,t=s.scene,size=game.world.tileSize;
 let x,feet,roll=0,depth=-2,locomotion='idle',speed=0,clock=0,facing=1;
 if(!s.breached){
  const a=xy(game,p.cait),wake=clip((t-6.8)/1.1,0,1),flight=clip((t-9.0)/3,0,1);
  const exit=(g.exit.x+g.exit.w)*size+8;
  x=a.x+(exit-a.x)*flight+(1-wake)*20;
  const startFoot=(p.cait.y+1.42)*size;
  feet=startFoot+(findFoot(game,x,p.cait.y)-startFoot)*wake;
  roll=1.44*(1-wake);
  if(t>=9){locomotion='run';speed=(exit-a.x)/3;}
  else if(t>=8.0){locomotion='walk';facing=-1;speed=-35;x-=(t-8.0)*16;}
  else if(t>=6.8){locomotion='crouch';facing=-1;}
  clock=t<6.8?0:t;
 }else if(s.wave>=0){
  const a=xy(game,p.hide||p.gas);x=a.x;feet=findFoot(game,x,(p.hide||p.gas).y);
  depth=-32;facing=-1;locomotion='crouch';clock=game.worldTime||0;
 }else if(s.sighting){
  const sight=s.sighting,time=sight.time;
  x=xy(game,sight.site).x+time*size*4.5;feet=findFoot(game,x,sight.site.y);
  depth=-45;locomotion='run';speed=size*4.5;clock=time;
 }else return [];
 const w=64,h=61;
 return [{key:FROZEN_CAIT_KEY,actor:true,model:{ref:'Cait Winter'},nativeRoll:roll,depth,
  x:x-w/2,y:feet-h,w,h,animationState:locomotion,locomotion,facing,time:clock,velocityX:speed,velocityY:0,weaponMode:'unarmed'}];
}
const FROZEN_ANDROID_KEY='frozen-core-table-android';
function tableRest(game,p){
 const td=game.world.decals?.find(d=>d.id==='frozen-core-operating-table'),table=xy(game,p.table);
 const top=td?td.y+td.h-Math.min(td.w/2.25,td.h/.907)*.907:table.y;
 return {x:td?td.x+td.w/2:table.x,top,depth:td?td.depth+10:-40};
}
// The table android is an actual native 3D model in gameplay, not a
// floating flat icon. The 2D artwork remains only as the renderer fallback.
export function frozenCoreStoryPropPlacements(game){
 const s=game.frozenCore;if(!s)return [];
 const t=s.scene,{x,top,depth}=tableRest(game,s.config.points);
 const upright=s.breached?0:clip((t-.8)/.6,0,1)*(1-clip((t-4.5)/.5,0,1));
 const damaged=s.breached||t>5.5,seated=upright>.58&&!damaged;
 const h=seated?45:72,w=seated?56:28,centerY=seated?top-21:top-13-upright*15;
 return [{key:FROZEN_ANDROID_KEY,model:{ref:damaged?'Frozen Core — Operating android (damaged)':seated?'Frozen Core — Operating android (seated)':'Frozen Core — Operating android'},
  x:x-w/2,y:centerY-h/2,w,h,depth,rotation:seated?(upright===1?0:-12*(1-upright)):-90*(1-upright),anchor:'center',time:t}];
}
export function drawFrozenCoreWorld(ctx,game){
 const s=game.frozenCore;
 if(!s)return;
 drawCaitSacrificeSign(ctx,game);
 drawArenaWorld(ctx,game);
 const {points:p,gates:g}=s.config,size=game.world.tileSize;
 for(const [id,closed] of Object.entries(s.closed))if(closed)gate(ctx,g[id],size,id);
 const hasNativeCait=ctx.levelSceneActors?.has(FROZEN_CAIT_KEY);
 const hasNativeAndroid=ctx.levelSceneActors?.has(FROZEN_ANDROID_KEY);
 const table=xy(game,p.table),cait=xy(game,p.cait);
 const t=s.scene;
 // Use authored table dimensions (including edits to prop scale), not a magic offset from its interaction marker.
 const rest=tableRest(game,p),bodyX=rest.x,restY=rest.top-10;
 if(!s.breached){
  const upright=clip((t-.8)/.6,0,1),fall=clip((t-4.5)/.5,0,1);
  if(!hasNativeAndroid)android(ctx,bodyX,restY-(upright*(1-fall))*8,{lay:-Math.PI/2*(1-upright+fall),powered:t>1.0&&t<5.3,missing:t>5.5});
  if(t>5.5){
   for(const [time,d] of [[5.5,1],[6.0,-1]])if(t>=time){
    const age=clip(t-time,0,.65);
    line(ctx,'#77838a',6,[[table.x+age*d*96,table.y-19-age*58+age*age*114],[table.x+age*d*96+8,table.y-15-age*58+age*age*114]]);
   }
  }
  const run=clip((t-9.0)/3,0,1);
  const cross=(g.exit.x+g.exit.w)*size+8;
  if(!hasNativeCait)android(ctx,cait.x+(cross-cait.x)*run,cait.y-8-clip((t-6.8)/.25,0,1)*7,
   {cait:true,powered:t>=6.8,lay:-1.52*(1-clip((t-6.8)/.65,0,1)),run:run>0?t*17:0,lean:run>0?.2:0});
  if(s.acting&&t>=4.1&&t<7.5){
   // The loose wrench visibly strikes Cait before she wakes.
   let x=game.player.x+12,y=game.player.y-6,angle=t<4.35?-.97:Math.sin((t-4.35)*14)*.84;
   if(t<6.35){
    const shoulder=[game.player.x+6,game.player.y-17];
    const swing=Math.sin((t-4.35)*14);
    const elbow=[shoulder[0]+10,shoulder[1]-6-swing*4];
    x=elbow[0]+9;y=elbow[1]+swing*10;
    line(ctx,'#424b51',9,[shoulder,elbow,[x,y]]);
    line(ctx,'#e2e6e5',6,[shoulder,elbow,[x,y]]);
    line(ctx,'#bc9f88',5,[[x-2,y+1],[x+2,y-1]]);
   }
   if(t>=6.35){
    const flight=clip((t-6.35)/.45,0,1);
    x=table.x+(cait.x-23-table.x)*flight;
    y=table.y-15-Math.sin(flight*Math.PI)*30+Math.max(0,t-6.8)*25;
    angle=t*21;
   }
   ctx.save();ctx.translate(x,y);ctx.rotate(angle);
   line(ctx,'#292d31',7,[[0,0],[29,0],[34,-3]]);line(ctx,'#a1a7a9',4,[[0,0],[29,0],[34,-3]]);
   ctx.restore();
  }
 }else{
  if(!hasNativeAndroid)android(ctx,bodyX,restY,{lay:-Math.PI/2,missing:true});
 }
 if(s.sighting&&!hasNativeCait){
  const a=xy(game,s.sighting.site),u=s.sighting.time;
  android(ctx,a.x+u*size*4.5,a.y-10,{cait:true,powered:true,run:u*23,lean:.22,fade:clip((1.46-u)*3,0,1)});
 }
 if(s.wave>=0&&!s.recruited&&!hasNativeCait){
  const a=xy(game,p.hide||p.gas);
  ctx.save();ctx.translate(a.x,a.y+5);ctx.scale(.9,.62);
  android(ctx,0,0,{cait:true,powered:true,lean:.32});ctx.restore();
  bar(ctx,a.x-33,a.y+1,67,6,'#39343c');bar(ctx,a.x-29,a.y+7,5,24,'#26282e');bar(ctx,a.x+24,a.y+7,5,24,'#26282e');
 }
 if(!s.saw)pickup(ctx,game,p.chainsaw,'chainsaw','#e7b166');
 if(s.saw&&!s.battery){
  const locked=s.config.towerGuard&&!s.towerGuardDefeated;
  pickup(ctx,game,p.battery,'battery',locked?'#9a6856':'#7be3cf');
  if(locked){const at=xy(game,p.battery);ctx.save();ctx.fillStyle='#d59d78';ctx.font='bold 9px monospace';ctx.textAlign='center';ctx.fillText('LOCKED',at.x,at.y-20);ctx.restore();}
 }
 if(s.recruited&&!s.closed.steel&&!s.flame)pickup(ctx,game,p.flamethrower,'flamethrower','#ffa36f');
 if(s.flame&&!s.reinforcedArms&&p.reinforcedArms)pickup(ctx,game,p.reinforcedArms,'reinforced arms','#9ff2d7');
 if(canFinishCampaign(s)&&!s.campaignComplete&&!s.endingActive&&p.finalRelay)pickup(ctx,game,p.finalRelay,'core relay','#a1ddff');
}
export function drawFrozenCoreHud(ctx,game,width,height){
 const s=game.frozenCore;
 if(!s)return;
 const nearTable=s.battery&&s.saw&&!s.acting&&!s.breached&&near(game,s.config.points.table,2,1.8);
 const sacrificeHint=caitSacrificeHint(game);
 const arenaHint=arenaEncounterHint(game);
 drawArenaHud(ctx,game,width);
 const relayHint=canFinishCampaign(s)&&!s.campaignComplete&&!s.endingActive&&near(game,s.config.points.finalRelay,1.5,1.4);
 if(s.towerGuard&&!s.towerGuardDefeated&&!s.battery){
  const b=s.towerGuard,n=game.world.tileSize;
  if(Math.abs(game.player.y-b.y)<n*5&&Math.abs(game.player.x-b.x)<n*15){
   const w=Math.min(width-24,360),x=(width-w)/2,y=65;
   ctx.save();bar(ctx,x,y,w,33,'rgba(8,16,25,.92)');
   bar(ctx,x+4,y+21,w-8,8,'#30383f');bar(ctx,x+4,y+21,(w-8)*clip(b.health/b.maxHealth,0,1),8,'#cb8660');
   ctx.fillStyle='#ffd2b7';ctx.textAlign='center';ctx.font='bold 12px monospace';ctx.fillText('RADIO WARDEN',width/2,y+15);ctx.restore();
  }
 }
 if(!s.subtitle&&!nearTable&&!sacrificeHint&&!relayHint&&!arenaHint)return;
 const title=nearTable?'OPERATING TABLE':s.subtitle?.speaker||(relayHint?'FINAL RELAY':sacrificeHint?'PRESSURE HATCH':arenaHint?.title||'');
 const message=nearTable?'Install battery: Enter / Touch R / Xbox B or RT':s.subtitle?.text||(relayHint?'Inspect relay: Enter / Touch R / Xbox B or RT':sacrificeHint||arenaHint?.text);
 const w=Math.min(width-16,460),x=(width-w)/2,y=Math.max(14,height*.78-70);
 ctx.save();
 bar(ctx,x,y,w,70,'rgba(8,16,25,.95)');bar(ctx,x,y,3,70,'#79d4d6');
 ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.font='bold 11px monospace';ctx.fillStyle='#8de0dd';ctx.fillText(title,width/2,y+15,w-14);
 ctx.font='bold 15px sans-serif';ctx.fillStyle='#eff7f7';
 const lines=[];let row='';for(const word of message.split(' ')){const next=row?row+' '+word:word;if(row&&ctx.measureText(next).width>w-20){lines.push(row);row=word;}else row=next;}if(row)lines.push(row);
 lines.forEach((line,i)=>ctx.fillText(line,width/2,y+36+i*17,w-14));
 ctx.restore();
}
