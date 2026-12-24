import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.window=Object.assign(new EventTarget(),{location:{search:''}});
const {default:World}=await import('../../src/world/World.js');
const {default:Player}=await import('../../src/entities/Player.js');
const {createFrozenCoreCampaign}=await import('../../src/model3d/FrozenCoreCampaign.js');
const {resetFrozenCore,tickFrozenCore}=await import('../../src/game/FrozenCoreRuntime.js');
const {configureCaitBoost}=await import('../../src/game/FrozenCoreCaitBoost.js');

test('the actual pre-Cait radio tower ascent reaches the battery deck without an air jump, but the guard blocks pickup',()=>{
 const data=createFrozenCoreCampaign(),w=new World();w.applyData(data);
 const p=new Player(60.4*w.tileSize,27*w.tileSize-17);
 p.onGround=true;const game={world:w,player:p,abilities:{},weaponSlots:[],enemies:[],removeFriendlyCompanion(){}};
 resetFrozenCore(game);configureCaitBoost(game);game.frozenCore.saw=true;
 assert.equal(p.caitBoostReplacesAirJump,true);
 let keys=new Set(),pressed=new Set();
 const input={isDown:a=>keys.has(a),wasPressed:a=>pressed.has(a),isGamepadDown:()=>false};
 const tick=(dir=0,j=false)=>{
  keys=new Set(dir?[dir<0?'left':'right']:[]);pressed=new Set();
  if(j){keys.add('jump');pressed.add('jump');assert.ok(p.onGround||p.coyote>0||p.onWall!==0,'no air-jump input');}
  p.update(1/60,input,w,game.abilities);tickFrozenCore(game,1/60);
  assert.equal(p.jumpsRemaining,0);
 };
 const go=x=>{
  for(let i=0;i<180&&Math.abs(p.x/32-x)>.08;i++)tick(Math.sign(x-p.x/32));
  assert.ok(Math.abs(p.x/32-x)<.10);
 };
 const hop=x=>{
  const y=p.y;tick(Math.sign(x-p.x/32),true);
  for(let i=0;i<92;i++){
   tick(Math.abs(x-p.x/32)<.08?0:Math.sign(x-p.x/32));
   if(i>10&&p.onGround&&p.y<y-4)return;
  }
  assert.fail('single jump failed toward '+x);
 };
 hop(56);go(53.4);hop(49.6);go(46.2);hop(42.6);go(43.5);hop(47.5);go(45.5);hop(41.1);go(34.5);
 assert.equal(game.frozenCore.battery,false);
 assert.ok(game.frozenCore.towerGuard instanceof Object);
 assert.equal(game.frozenCore.towerGuard.health,14);
 assert.equal(game.frozenCore.recruited,false);
});
