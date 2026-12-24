import {getJumpHeight, MOVEMENT_MODEL} from './MovementModel.js';

export const CAIT_BOOST_HOLD_SECONDS=3;
export const CAIT_BOOST_BRACE_SECONDS=.65;
// 2.45x the normal ballistic height, still with normal tile collision.
export const CAIT_BOOST_JUMP_MULTIPLIER=Math.sqrt(2.45);
const TOSS_RECOVERY_SECONDS=.38;
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
const held=(game,action)=>Boolean(game.input?.isDown(action));
const alive=actor=>Boolean(actor&&!actor.dead&&Number(actor.health)>0);
const feet=actor=>actor.y+actor.height/2;
const stationary=actor=>actor.onGround&&Math.abs(actor.vx||0)<12&&Math.abs(actor.vy||0)<30;
const room=(world,x,y)=>world.roomAtTile(Math.floor(x/world.tileSize),Math.floor(y/world.tileSize));
const water=(world,x,y)=>world.getTileLiquid?.(Math.floor(x/world.tileSize),Math.floor(y/world.tileSize))==='water';
const hazard=(world,x,y)=>world.isHazard(Math.floor(x/world.tileSize),Math.floor(y/world.tileSize));
const isClear=(game,x,y)=>!game.world.isSolid(Math.floor(x/game.world.tileSize),Math.floor(y/game.world.tileSize),game.abilities,{ignoreOneWay:true});
const isSupport=(game,x,y)=>game.world.isSolid(Math.floor(x/game.world.tileSize),Math.floor(y/game.world.tileSize),game.abilities);
function solidDryStandingSite(game,x,foot,height,width,roomId) {
 const world=game.world;
 for(const sx of [x-width/2+2,x,x+width/2-2]){
  if(!isSupport(game,sx,foot+1)||hazard(world,sx,foot+1)||water(world,sx,foot-2))return false;
  for(const sy of [foot-height+2,foot-height*.5,foot-2]){
   if(!isClear(game,sx,sy)||hazard(world,sx,sy)||water(world,sx,sy)||room(world,sx,sy)!==roomId)return false;
  }
 }
 return true;
}
function clearLaunchSpace(game,p) {
 // Pass through one-way ledges naturally, never launch against a solid roof.
 const world=game.world;
 for(let y=p.y-p.height/2-2;y>=p.y-p.height/2-world.tileSize;y-=4){
  if(!isClear(game,p.x-p.width/2+2,y)||!isClear(game,p.x+p.width/2-2,y))return false;
 }
 return true;
}
function caitAvailable(game){
 const state=game.frozenCore, c=game.friendlyCompanion;
 return state?.recruited&&alive(c)&&!c.finisherLocked&&!c.stationed&&
  !state.sacrifice?.holding&&!state.sacrifice?.active&&!(state.steelBreak>0&&state.closed?.steel)&&!c.hurtTimer;
}
function playerAvailable(game) {
 const p=game.player;
 return game.state==='playing'&&alive(p)&&stationary(p)&&!p.hurtTimer&&!p.creatureRestraint&&!p.sawRideActive&&!p.dashTimer&&!p.attackLungeTimer&&
  !game.frozenCore?.acting&&!game.frozenCore?.endingActive&&!game.combatFinisher&&!game.cutscenePlayer?.active&&!game.doorTransition&&!game.activeTriggerText&&
  !game.input?.isGamepadDown?.('aimMode')&&!game.input?.wasPressed?.('pause')&&
  !['left','right','down','jump','drop','dash','attack','rev','throw','flame','interact','cancel'].some(action=>held(game,action));
}
// Only approach on a genuine walkable lane. Cait follows ordinarily on stairs
// or when another route is needed; the boost waits rather than teleporting her.
function chooseTarget(game){
 const p=game.player,c=game.friendlyCompanion,w=game.world,f=feet(p),id=room(w,p.x,p.y);
 if(id==null||!solidDryStandingSite(game,p.x,f,p.height,p.width,id)||!clearLaunchSpace(game,p))return null;
 const preferred=c.x===p.x?-(p.facing||1):Math.sign(c.x-p.x);
 const offset=(p.width+c.width)/2+4;
 for(const dir of [preferred,-preferred]){
  const x=p.x+dir*offset;
  if(solidDryStandingSite(game,x,f,c.height,c.width,id))return {x,foot:f,room:id};
 }
 return null;
}
function walkableApproach(game,target){
 const c=game.friendlyCompanion,w=game.world;
 if(!c.onGround||Math.abs(feet(c)-target.foot)>3||room(w,c.x,c.y)!==target.room||Math.abs(c.x-target.x)>w.tileSize*5)return false;
 const span=target.x-c.x,samples=Math.max(1,Math.ceil(Math.abs(span)/6));
 for(let i=0;i<=samples;i++){
  if(!solidDryStandingSite(game,c.x+span*i/samples,target.foot,c.height,c.width,target.room))return false;
 }
 return true;
}
function clearActorPoses(game,s){
 if(game.player)delete game.player.caitBoostPose;
 for(const c of new Set([s?.companion,game.friendlyCompanion])){
  if(!c)continue;
  delete c.caitBoostTargetX;delete c.caitBoostPose;
 }
}
export function resetCaitBoost(game,{requireRelease=false}={}){
 const s=game.frozenCore?.caitBoost;
 clearActorPoses(game,s);
 if(game.frozenCore)game.frozenCore.caitBoost={phase:'idle',heldFor:0,braceFor:0,recovery:0,requireRelease};
}
export function configureCaitBoost(game){
 resetCaitBoost(game);
 if(!game.player)return;
 game.player.caitBoostReplacesAirJump=Boolean(game.frozenCore?.config?.caitBoostReplacesAirJump);
 if(game.player.caitBoostReplacesAirJump)game.player.jumpsRemaining=0;
}
// Called during input collection as well as active simulation, so a paused
// charge cannot carry across a room passage, menu, modal, or checkpoint.
export function cancelInterruptedCaitBoost(game){
 const s=game.frozenCore?.caitBoost;
 if(!s)return;
 const blocked=game.state!=='playing'||game.doorTransition||game.spawnPauseTimer>0||game.pickupPauseTimer>0||game.player?.dead||
  game.frozenCore?.acting||game.frozenCore?.endingActive||game.combatFinisher||game.cutscenePlayer?.active||game.activeTriggerText||game.journey?.busy||game.input?.wasPressed?.('pause');
 if(blocked)resetCaitBoost(game,{requireRelease:held(game,'up')});
}
export function tickCaitBoost(game,dt){
 const chapter=game.frozenCore;
 if(!chapter)return false;
 chapter.caitBoost ||= {phase:'idle',heldFor:0,braceFor:0,recovery:0,requireRelease:false};
 const s=chapter.caitBoost,p=game.player,c=game.friendlyCompanion;
 const up=held(game,'up');
 if(!chapter.caitBoostTeachShown&&chapter.recruited&&!chapter.subtitle&&!chapter.acting&&!game.combatFinisher&&caitAvailable(game)){
  chapter.caitBoostTeachShown=true;chapter.subtitle={speaker:'CAIT',text:'Need a boost? Stand still and hold UP for 3 seconds.',seconds:5};
 }
 if(s.phase==='toss'){
  if(!up)s.requireRelease=false;
  if(!caitAvailable(game)||!alive(p)||s.companion!==c||game.doorTransition){
   resetCaitBoost(game,{requireRelease:up});return false;
  }
  s.recovery=Math.min(TOSS_RECOVERY_SECONDS,s.recovery+dt);
  c.caitBoostPose={role:'cait',compression:0,extension:smooth(1-s.recovery/TOSS_RECOVERY_SECONDS)};
  if(s.recovery>=TOSS_RECOVERY_SECONDS)resetCaitBoost(game,{requireRelease:s.requireRelease});
  return false;
 }
 if(!up){if(s.phase!=='idle'||s.requireRelease||s.companion)resetCaitBoost(game);return false;}
 if(s.requireRelease)return false;
 if(!caitAvailable(game)||!playerAvailable(game)){
  resetCaitBoost(game,{requireRelease:s.phase!=='idle'});return false;
 }
 if(s.companion&&s.companion!==c){resetCaitBoost(game,{requireRelease:true});return false;}
 s.companion=c;
 const target=s.target??chooseTarget(game);
 if(!target||room(game.world,p.x,p.y)!==target.room||Math.abs(p.x-(s.originX??p.x))>5||Math.abs(feet(p)-target.foot)>3||
  !clearLaunchSpace(game,p)||!solidDryStandingSite(game,target.x,target.foot,c.height,c.width,target.room)){
  resetCaitBoost(game,{requireRelease:s.phase!=='idle'&&s.phase!=='blocked'});
  game.frozenCore.caitBoost.phase='blocked';return false;
 }
 // Once the requested action begins, the progress meter teaches the hold;
 // remove only this tutorial subtitle so the two actors remain visible.
 if(chapter.subtitle?.speaker==='CAIT'&&chapter.subtitle.text==='Need a boost? Stand still and hold UP for 3 seconds.')chapter.subtitle=null;
 s.target=target;s.originX=p.x;s.heldFor=Math.min(CAIT_BOOST_HOLD_SECONDS,s.heldFor+dt);s.phase='calling';
 if(walkableApproach(game,target))c.caitBoostTargetX=target.x;
 else delete c.caitBoostTargetX;
 const ready=c.caitBoostTargetX!=null&&Math.abs(c.x-target.x)<=6&&stationary(c);
 if(ready&&s.heldFor>=CAIT_BOOST_HOLD_SECONDS-CAIT_BOOST_BRACE_SECONDS){
  s.phase='bracing';s.braceFor=Math.min(CAIT_BOOST_BRACE_SECONDS,s.braceFor+dt);
  c.facing=Math.sign(p.x-c.x)||p.facing;
  const u=s.braceFor/CAIT_BOOST_BRACE_SECONDS;
  const compress=smooth(u/.65),extend=smooth((u-.65)/.35);
  c.caitBoostPose={role:'cait',compression:compress*(1-extend),extension:extend};
  p.caitBoostPose={role:'rob',compression:.8*compress*(1-extend),extension:0};
 }else{
  s.braceFor=0;
  delete c.caitBoostPose;delete p.caitBoostPose;
 }
 if(s.phase!=='bracing'||s.heldFor<CAIT_BOOST_HOLD_SECONDS-1e-8||s.braceFor<CAIT_BOOST_BRACE_SECONDS-1e-8)return false;
 // Set velocity on the simulation actor, not its model. The next movement
 // frame uses the standard gravity, one-way platform and ceiling collision.
 p.vy=-Math.max(p.jumpPower||0,MOVEMENT_MODEL.baseJumpPower)*CAIT_BOOST_JUMP_MULTIPLIER;
 p.onGround=false;p.coyote=0;p.jumpBuffer=0;p.jumpsRemaining=0;p.justJumped=true;
 p.state='jump';delete p.caitBoostPose;
 s.phase='toss';s.recovery=0;s.requireRelease=true;
 c.caitBoostPose={role:'cait',compression:0,extension:1};
 game.shakeTimer=Math.max(game.shakeTimer||0,.13);game.shakeMagnitude=Math.max(game.shakeMagnitude||0,3);
 return true;
}
export function drawCaitBoostHud(ctx,game,width,height){
 const s=game.frozenCore?.caitBoost;
 if(!s||s.phase==='idle'||game.state!=='playing')return;
 const label=s.phase==='toss'?'CAIT BOOST':s.phase==='blocked'?'CAIT • NEED CLEAR SPACE TO BOOST':s.phase==='bracing'?'CAIT • READYING BOOST':s.heldFor>=CAIT_BOOST_HOLD_SECONDS?'CAIT • WAITING FOR CLEAR APPROACH':'HOLD UP • CALL CAIT';
 const percent=s.phase==='toss'?1:Math.min(s.heldFor/CAIT_BOOST_HOLD_SECONDS,s.phase==='bracing'?.78+.22*s.braceFor/CAIT_BOOST_BRACE_SECONDS:.78);
 const w=Math.min(280,width-24),x=(width-w)/2,y=Math.max(50,Math.floor(height*.46));
 ctx.save();
 ctx.fillStyle='rgba(7,18,28,.90)';ctx.fillRect(x,y,w,34);
 ctx.fillStyle='#68dade';ctx.fillRect(x,y,w*percent,3);
 ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillStyle='#e0fbfb';ctx.fillText(label,width/2,y+19,w-12);ctx.restore();
}
export const caitBoostHeight=()=>getJumpHeight(MOVEMENT_MODEL.baseJumpPower*CAIT_BOOST_JUMP_MULTIPLIER);
