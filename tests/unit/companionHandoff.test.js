import test from 'node:test';
import assert from 'node:assert/strict';
import {tryFinisher,tickFinisher,cancelFinisher,combatEnemyVisual} from '../../src/combat/CombatRuntime.js';
import {FINISHERS,finisherById} from '../../src/combat/CombatChoreography.js';
const enemy=x=>({x,y:100,width:64,height:64,health:1,currentState:{animation:{model:{ref:'rtg-enemy-husk'}}}});
function fixture(){return {player:{x:0,y:100,facing:1,onGround:true},friendlyCompanion:{x:-65,y:100,health:3,onGround:true},enemies:[enemy(60)],world:{data:{}},getActiveWeapon:()=>({id:'chainsaw'}),isPlayerPositionClear:()=>true,isEnemyPositionClear:()=>true,awards:[],awardLoot(e){this.awards.push(e);}};}
for(const clip of FINISHERS.filter(f=>f.companion&&f.id!=='cait-vault'))test(clip.id+' hands off control while Cait retains her target',()=>{
 const game=fixture(),target=game.enemies[0];assert(tryFinisher(game,target,clip.id));assert.equal(game.combatFinisher.id,clip.id);
 const at=clip.id.startsWith('cait-handoff-')?1.8:1.5;
 tickFinisher(game,at-.01);assert(game.combatFinisher);
 tickFinisher(game,.02);assert.equal(game.combatFinisher,null);assert(game.companionFinisher);assert(target.finisherLocked);assert.equal(game.player.combatAnimation,null);assert(game.player.invulnTimer<=.2);
 const x=target.x;game.player.x=350;game.player.y=80;game.player.facing=-1;game.player.vx=100;
 tickFinisher(game,.05);assert.equal(game.player.x,350);assert.equal(game.player.y,80);assert.equal(game.player.vx,100);assert.equal(game.player.facing,-1);assert(Math.abs(target.x-x)<10);
 const visual=combatEnemyVisual(target,{model:{ref:'rtg-enemy-husk'}});assert.equal(visual.extendedContact.companion,game.friendlyCompanion);
 assert.equal(tryFinisher(game,target),false);
 game.player.y=100;game.player.facing=1;const other=enemy(410);game.enemies.push(other);assert(tryFinisher(game,other,'boot'));assert.equal(game.combatFinisher.id,'boot');
 // Finish Cait while Rob is in a different action. Her cleanup cannot clear his animation.
 const active=game.combatFinisher;game.companionFinisher.time=clip.duration-.02;game.companionFinisher.hit=false;
 tickFinisher(game,.03);assert.equal(game.companionFinisher,null);assert.equal(game.combatFinisher,active);assert.equal(game.player.combatAnimation.id,'boot');assert(!game.friendlyCompanion.finisherLocked);
 assert.equal(game.awards.filter(e=>e===target).length,1);
 tickFinisher(game,finisherById('boot').duration);assert(other.dead);assert.equal(game.awards.filter(e=>e===other).length,1);
});
for(const reason of ['reset','removed','companion-lost','player-dead'])test('detached handoff safely releases locks on '+reason,()=>{
 const game=fixture(),target=game.enemies[0],c=game.friendlyCompanion;
 tryFinisher(game,target,'cait-handoff-punch');tickFinisher(game,1.81);
 if(reason==='reset')cancelFinisher(game);
 else {if(reason==='removed')game.enemies=[];if(reason==='companion-lost')game.friendlyCompanion=null;if(reason==='player-dead')game.player.dead=true;tickFinisher(game,.1);}
 assert.equal(game.companionFinisher,null);assert(!target.finisherLocked);assert(!c.finisherLocked);assert.equal(c.combatAnimation,null);
});
test('shoulder vault remains synchronized until its recovery',()=>{const game=fixture();tryFinisher(game,game.enemies[0],'cait-vault');tickFinisher(game,1.6);assert.equal(game.combatFinisher.id,'cait-vault');assert(!game.companionFinisher);});

for(const fps of [30,60,144])test('handoffs release Rob and finish naturally at '+fps+' FPS',()=>{
 for(const clip of FINISHERS.filter(f=>f.companion&&f.id!=='cait-vault')){
  const game=fixture(),target=game.enemies[0],at=clip.id.startsWith('cait-handoff-')?1.8:1.5;
  game.input={isDown:()=>true};assert(tryFinisher(game,target,clip.id));
  let time=0,releasedAt=null;
  while(time<clip.duration+.1){
   tickFinisher(game,1/fps);time+=1/fps;
   if(!game.combatFinisher&&releasedAt===null)releasedAt=time;
   if(time+1e-8>=clip.impact)assert(target.dead,clip.id);
   if(releasedAt!==null){game.player.x+=2;game.player.facing=-1;}
  }
  assert(releasedAt>=at-1e-8&&releasedAt<=at+1/fps+1e-8,clip.id);
  assert.equal(game.awards.length,1);assert(!game.companionFinisher);assert(!game.friendlyCompanion.finisherLocked);
 }
});
