import FrozenCoreArenaBoss from '../entities/FrozenCoreArenaBoss.js';

const inside=(game,c)=>{const n=game.world.tileSize,p=game.player;return p.x>=c.minX*n&&p.x<c.maxX*n&&p.y>=c.minY*n&&p.y<c.floorY*n;};
const nearConsole=(game,c)=>{const n=game.world.tileSize,p=game.player;return Math.abs(p.x-(c.consoleX+.5)*n)<n*1.4&&Math.abs(p.y-(c.consoleY+.5)*n)<n*1.5;};
const configs=game=>Array.isArray(game.frozenCore?.config?.optionalBosses)?game.frozenCore.config.optionalBosses:[];
const ready=(game,c)=>Boolean(game.frozenCore?.[c.requires]&&inside(game,c)&&nearConsole(game,c));
export function resetArenaEncounters(game){game.frozenCore.arenaBattle=null;game.frozenCore.arenaDefeated=[];}
export function restoreArenaEncounters(game,ids=[]){
 resetArenaEncounters(game);game.frozenCore.arenaDefeated=configs(game).filter(c=>ids.includes(c.id)).map(c=>c.id);
}
export function abandonArenaEncounter(game){
 const s=game.frozenCore;if(!s?.arenaBattle)return;
 const b=s.arenaBattle;game.enemies=(game.enemies||[]).filter(e=>e!==b.guard);
 game.objective=b.previousObjective;s.arenaBattle=null;
}
export function arenaEncounterHint(game){
 const s=game.frozenCore;
 if(!s||s.arenaBattle)return null;
 const c=configs(game).find(c=>ready(game,c));if(!c)return null;
 return {title:c.name,text:s.arenaDefeated?.includes(c.id)?'Security system is offline.':'Challenge encounter: Enter / Touch R / Xbox B or RT'};
}
export function arenaEncounterAction(game){
 const s=game.frozenCore;
 if(!s||s.arenaBattle)return false;
 const c=configs(game).find(c=>ready(game,c));if(!c)return false;
 if(s.arenaDefeated.includes(c.id))return false;
 const guard=new FrozenCoreArenaBoss(c,game.world.tileSize);
 game.enemies||(game.enemies=[]);game.enemies.push(guard);
 s.arenaBattle={config:c,guard,previousObjective:game.objective};
 s.subtitle={speaker:c.name,text:c.challenge,seconds:4};
 game.objective='Defeat '+c.name+'.';
 return true;
}
export function tickArenaEncounter(game){
 const s=game.frozenCore,b=s?.arenaBattle;if(!b)return;
 const c=b.config;
 if(!inside(game,c)){abandonArenaEncounter(game);return;}
 if(!b.guard.dead)return;
 s.arenaDefeated.push(c.id);s.arenaBattle=null;
 game.objective=b.previousObjective;
 game.player.health=game.player.maxHealth;
 game.lastSave={x:(c.consoleX+.5)*game.world.tileSize,y:(c.consoleY+.5)*game.world.tileSize};
 void game.frozenCoreSaves?.saveCheckpoint();
 s.subtitle={speaker:c.name,text:c.victory,seconds:5};
}
export function drawArenaWorld(ctx,game){
 const s=game.frozenCore;if(!s)return;
 const n=game.world.tileSize;
 for(const c of configs(game)){
  if(!inside(game,c))continue;
  const x=(c.consoleX+.5)*n,y=c.floorY*n;
  ctx.save();ctx.translate(x,y);const cleared=s.arenaDefeated?.includes(c.id);
  const model=game.world.decals?.find(d=>d.id==='frozen-arena-console-'+c.id);
  if(!model||!game.world.scene3d?.enabled){
   ctx.fillStyle='#162d37';ctx.fillRect(-11,-42,22,42);
   ctx.fillStyle='#718d99';ctx.fillRect(-14,-43,28,6);
   ctx.fillStyle='#0a1820';ctx.fillRect(-10,-36,20,23);
   ctx.fillStyle=cleared?'#79a68d':'#dfb978';ctx.fillRect(-7,-31,14,4);ctx.fillRect(-7,-24,7,3);ctx.fillRect(-7,-19,11,2);
  }
  ctx.fillStyle=cleared?'#79a68d':'#ffdb91';ctx.textAlign='center';ctx.font='bold 9px monospace';ctx.fillText(cleared?'OFFLINE':'CHALLENGE',0,-92);
  ctx.restore();
 }
}
export function drawArenaHud(ctx,game,width){
 const b=game.frozenCore?.arenaBattle;if(!b)return;
 const h=b.guard,w=Math.min(width-24,360),x=(width-w)/2,y=65;
 ctx.save();ctx.fillStyle='rgba(8,16,25,.94)';ctx.fillRect(x,y,w,33);
 ctx.fillStyle='#30383f';ctx.fillRect(x+4,y+21,w-8,8);
 ctx.fillStyle='#bf805c';ctx.fillRect(x+4,y+21,(w-8)*h.healthRatio,8);
 ctx.fillStyle='#ffd2b7';ctx.textAlign='center';ctx.font='bold 12px monospace';ctx.fillText(b.config.name,width/2,y+15);
 ctx.restore();
}
