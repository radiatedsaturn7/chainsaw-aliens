// Cait physically stations herself at a failed pressure-door actuator. The
// far-side relief frees her, using the same authored D doorway, not a cutscene.
const validPoint=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y);
const rectOK=r=>Array.isArray(r)&&r.length===4&&r.every(Number.isInteger)&&r[2]>0&&r[3]>0;
const cfgOK=(world,c)=>{
 if(!c||!validPoint(c.use)||!validPoint(c.release)||!Number.isFinite(c.station?.x)||!Number.isFinite(c.station?.floorY)||!rectOK(c.rect))return false;
 const {x,y,w,h}=c.gate||{};
 if(!rectOK([x,y,w,h])||w!==1||h<3||x<1||x+w>=world.width||y<0||y+h>=world.height)return false;
 for(let yy=y;yy<y+h;yy++)if(world.getTile(x,yy)!=='D')return false;
 return true;
};
function gateLocked(game,locked,s=game.frozenCore.sacrifice){
 const gate=s.config.gate;
 for(let yy=gate.y;yy<gate.y+gate.h;yy++)for(let xx=gate.x;xx<gate.x+gate.w;xx++)game.world.setDoorLocked(xx,yy,locked);
}
function near(game,p,distance=1.6){const n=game.world.tileSize;
 return Math.abs(game.player.x-(p.x+.5)*n)<distance*n&&Math.abs(game.player.y-(p.y+.5)*n)<1.3*n;
}
function playerInside(game,s=game.frozenCore.sacrifice){
 const n=game.world.tileSize,[x,y,w,h]=s.config.rect;
 return game.player.x>=x*n&&game.player.x<(x+w)*n&&game.player.y>=y*n&&game.player.y<(y+h)*n;
}
function cue(game,text,seconds=4){game.frozenCore.subtitle={speaker:'CAIT',text,seconds};}
function clearPath(c){
 if(!c)return;
 for(const key of ['currentPathTiles','walkingPathTiles','jumpingPathTiles'])c[key]=[];
 c.currentGoalTile=null;c.lastPlannedPlayerTile=null;c.lastRepathAtMs=0;
 c.jumpCommitActive=false;c.jumpCommitLandingTile=null;c.clearJumpReplayState?.();
}
function free(game){
 const s=game.frozenCore.sacrifice,c=game.friendlyCompanion;
 s.active=false;s.holding=false;s.bracing=false;s.returning=false;
 if(c){c.stationed=false;c.caitHoldingDoor=false;c.ducking=false;c.state='idle';c.vx=c.vy=0;clearPath(c);}
}
function release(game){
 const s=game.frozenCore.sacrifice;
 s.released=true;gateLocked(game,false);
 // Native companion navigation can stop at a room partition. Walk Cait
 // through the now-safe hatch ourselves, then restore ordinary follow AI.
 const c=game.friendlyCompanion;
 if(c&&!c.dead&&s.holding){
  s.active=s.returning=true;s.holding=s.bracing=false;
  c.stationed=true;c.caitHoldingDoor=false;clearPath(c);
 }else free(game);
 game.audio?.interact?.();const n=game.world.tileSize,p=s.config.release;game.spawnEffect?.('interact',(p.x+.5)*n,(p.y+.5)*n);
 cue(game,'Pressure is off. I am coming through.');
}
function cancel(game){
 gateLocked(game,true);free(game);cue(game,'Alright. I will let it close.');
}
function stationPos(game,c){
 const n=game.world.tileSize,p=game.frozenCore.sacrifice.config.station;
 return {x:p.x*n,y:p.floorY*n-c.height/2};
}
function pin(c,p,dir=1){
 c.x=p.x;c.y=p.y;c.vx=c.vy=0;c.onGround=true;c.facing=dir;c.state='idle';c.ducking=false;
 c.stationed=true;c.caitHoldingDoor=true;
}
function ready(game,c){
 if(!c||c.dead||c.stationed||!c.onGround||game.frozenCore?.acting)return false;
 const p=stationPos(game,c),g=game.frozenCore.sacrifice.config.gate,n=game.world.tileSize;
 return Math.abs(c.x-p.x)<2.5*n&&Math.abs(c.y-p.y)<.65*n&&(game.frozenCore.sacrifice.config.dir===-1?c.x>(g.x+g.w)*n:c.x<g.x*n);
}
export function resetCaitSacrifice(game){
 const chapter=game.frozenCore;
 if(!chapter)return;
 const configs=[chapter.config?.sacrificeGate,...(chapter.config?.pressureGates||[])].filter(c=>cfgOK(game.world,c));
 chapter.sacrifices=configs.map(config=>({config,active:false,holding:false,bracing:false,returning:false,released:false}));
 chapter.sacrifice=chapter.sacrifices[0]||null;
 for(const state of chapter.sacrifices)gateLocked(game,true,state);
}
export function restoreCaitSacrificeProgress(game,released){
 const chapter=game.frozenCore;
 for(const state of chapter.sacrifices||[]){
  state.released=released.includes(state.config.id);
  state.active=state.holding=state.bracing=state.returning=false;
  gateLocked(game,!state.released,state);
 }
}
export function respawnCaitSacrifice(game){
 const chapter=game.frozenCore;if(!chapter)return;
 const states=chapter.sacrifices||[chapter.sacrifice].filter(Boolean);
 const inside=states.find(state=>!state.config.requiresReinforcedArms&&playerInside(game,state));
 const s=inside||chapter.sacrifice;if(!s)return;
 chapter.sacrifice=s;
 for(const other of states)if(other!==s){
  other.active=other.holding=other.bracing=other.returning=false;
  gateLocked(game,!other.released,other);
 }
 // A checkpoint on the approach resets the exercise; an inside-room
 // checkpoint (future edits) cannot close the only way out.
 if(s.released){free(game);gateLocked(game,false);return;}
 if(s.config.requiresReinforcedArms){free(game);gateLocked(game,true);return;}
 if(playerInside(game)){
  if(!game.friendlyCompanion||game.friendlyCompanion.dead){
   release(game);return;
  }
  const c=game.friendlyCompanion;pin(c,stationPos(game,c),s.config.dir||1);
  s.active=s.holding=true;s.bracing=false;gateLocked(game,false);
 }else{free(game);gateLocked(game,true);}
}
export function caitSacrificeAction(game){
 const chapter=game.frozenCore;
 if(!chapter)return false;
 const states=chapter.sacrifices||[chapter.sacrifice].filter(Boolean);
 if(!chapter.sacrifice?.active){
  const nearby=states.find(state=>!state.released&&!playerInside(game,state)&&near(game,state.config.use));
  if(nearby)chapter.sacrifice=nearby;
 }
 const s=chapter.sacrifice;
 if(!s||chapter.acting||!chapter.recruited||game.player.dead||s.released)return false;
 const c=game.friendlyCompanion;
 if(s.holding&&playerInside(game)&&near(game,s.config.release)){
  release(game);return true;
 }
 if(playerInside(game)||!near(game,s.config.use))return false;
 if(s.active){cancel(game);return true;}
 if(s.config.requiresReinforcedArms&&!chapter.reinforcedArms){cue(game,'This hatch needs stronger arms.');return true;}
 if(!ready(game,c)){cue(game,'Wait for me to reach the pressure handle.');return true;}
 if(chapter.reinforcedArms){
  s.released=true;gateLocked(game,false);cue(game,'These arms can open it for good.');game.audio?.hit?.();return true;
 }
 s.active=s.bracing=true;s.holding=false;
 c.stationed=true;c.caitHoldingDoor=false;c.vx=c.vy=0;clearPath(c);
 cue(game,'I can hold this. Get to the pressure release on the other side.');
 return true;
}
// Authored service balconies have a reliable shared jump lane. Ordinary
// pathfinding is still used everywhere else; this route only starts when Rob
// is waiting at a configured pressure handle, and never moves Cait by fiat.
function updatePressureApproach(game){
 const chapter=game.frozenCore,c=game.friendlyCompanion,n=game.world.tileSize;
 if(!c)return;
 const state=(chapter?.sacrifices||[]).find(s=>s.config.approach&&!s.released&&!s.active&&near(game,s.config.use,3.5));
 const a=state?.config.approach;
 if(!chapter?.recruited||!chapter.flame||chapter.acting||game.player.dead||c.dead||c.stationed||!a||!rectOK(a.rect)||![a.laneX,a.floorY,a.waitX].every(Number.isFinite)){
  delete c.caitPressureApproach;return;
 }
 const [x,y,w,h]=a.rect;
 if(c.x<x*n||c.x>=(x+w)*n||c.y<y*n||c.y>=(y+h)*n){delete c.caitPressureApproach;return;}
 c.caitPressureApproach={laneX:a.laneX*n,floorY:a.floorY*n,waitX:a.waitX*n};
}
export function tickCaitSacrifice(game,dt){
 updatePressureApproach(game);
 const s=game.frozenCore?.sacrifice;
 if(!s?.active)return;
 const c=game.friendlyCompanion;
 // If a scripted actor removal occurs, fail safe on the inside; do not trap
 // Rob in the annex or make him abandon all progression.
 if(!c||c.dead){if(s.released)free(game);else if(playerInside(game))release(game);else cancel(game);return;}
 const p=stationPos(game,c);
 if(s.returning){
  const gate=s.config.gate,n=game.world.tileSize;
  // The door is already unlocked for the run. Pick the side Rob is on;
  // he may have turned around while she was stepping through.
  const x=(game.player.x>(gate.x+.5)*n?gate.x+gate.w+1.15:gate.x-1.5)*n;
  const dx=x-c.x,step=Math.min(Math.abs(dx),Math.max(0,dt)*170);
  c.x+=Math.sign(dx)*step;c.y=p.y;c.onGround=true;c.vx=Math.sign(dx)*170;c.vy=0;c.facing=Math.sign(dx)||1;c.state='walk';
  if(Math.abs(x-c.x)<=.5){c.x=x;free(game);}
  return;
 }
 if(s.bracing){
  // Approach is a short, visible, floor-aligned movement from a nearby
  // companion. The hatch stays physically locked until she reaches it.
  const delta=p.x-c.x,step=Math.min(Math.abs(delta),Math.max(0,dt)*130);
  c.x+=Math.sign(delta)*step;c.y=p.y;c.onGround=true;c.vx=Math.sign(delta)*130;c.vy=0;c.facing=Math.sign(delta)||1;c.state='walk';
  if(Math.abs(p.x-c.x)>.5)return;
  pin(c,p,s.config.dir||1);s.bracing=false;s.holding=true;gateLocked(game,false);
  game.audio?.interact?.();
 }else pin(c,p,s.config.dir||1);
}
export function isCaitHoldingDoorCluster(game,cluster){
 const s=game.frozenCore?.sacrifice,g=s?.config.gate;
 return !!((s?.holding||s?.returning)&&cluster?.minX===g.x&&cluster?.minY===g.y&&cluster?.width===g.w&&cluster?.height===g.h);
}
export function caitSacrificeHint(game){
 const chapter=game.frozenCore;
 const states=chapter?.sacrifices||[chapter?.sacrifice].filter(Boolean);
 const s=chapter?.sacrifice?.active?chapter.sacrifice:states.find(state=>!state.released&&!playerInside(game,state)&&near(game,state.config.use));
 if(!s||s.released||!chapter.recruited||chapter.acting)return null;
 if(s.holding&&playerInside(game,s)&&near(game,s.config.release))return 'Open pressure relief: Enter / Touch R / Xbox B or RT';
 if(!playerInside(game,s)&&near(game,s.config.use)){
  if(s.active)return 'Cancel hold: Enter / Touch R / Xbox B or RT';
  if(s.config.requiresReinforcedArms&&!chapter.reinforcedArms)return 'Reinforced arms required';
  return chapter.reinforcedArms?'Ask Cait to open the hatch permanently: Enter / Touch R / Xbox B or RT':'Ask Cait to hold the hatch: Enter / Touch R / Xbox B or RT';
 }
 if(s.holding&&playerInside(game))return 'Cait is holding the hatch. Find the pressure release.';
 return null;
}
export function drawCaitSacrificeSign(ctx,game){
 const chapter=game.frozenCore;if(!chapter)return;
 const states=chapter.sacrifices||[chapter.sacrifice].filter(Boolean);
 const n=game.world.tileSize;
 const sign=(p,text,color)=>{
  const x=(p.x+.5)*n,y=(p.y-2.15)*n;
  ctx.save();ctx.font='bold 9px monospace';ctx.textAlign='center';ctx.textBaseline='middle';
  const w=ctx.measureText(text).width+12;ctx.fillStyle='rgba(13,21,27,.94)';ctx.fillRect(x-w/2,y-9,w,18);
  ctx.fillStyle=color;ctx.fillRect(x-w/2,y-9,3,18);ctx.fillText(text,x+1,y);ctx.restore();
 };
 for(const s of states){
 sign(s.config.use,s.released?'PRESSURE RELIEVED':s.config.requiresReinforcedArms?'REINFORCED HATCH':s.holding?'MANUAL HOLD':'PRESSURE FAIL / MANUAL HOLD',s.holding?'#a9f4dc':'#fcbb74');
 if(!s.config.requiresReinforcedArms)sign(s.config.release,s.released?'RELIEF OPEN':'AUX PRESSURE RELIEF',s.released?'#a9f4dc':'#b5d9f4');
 }
}
