import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.window=Object.assign(new EventTarget(),{location:{search:''}});
const {default:World}=await import('../../src/world/World.js');
const {default:Player}=await import('../../src/entities/Player.js');
const {default:FriendlyCompanion}=await import('../../src/entities/FriendlyCompanion.js');
const {createFrozenCoreCampaign}=await import('../../src/model3d/FrozenCoreCampaign.js');
const {resetFrozenCore,tickFrozenCore,frozenCoreAction}=await import('../../src/game/FrozenCoreRuntime.js');
const {configureCaitBoost,tickCaitBoost}=await import('../../src/game/FrozenCoreCaitBoost.js');

test('Cait cannot be recalled for a boost until Rob releases the pressure door',async()=>{
 const world=new World();world.applyData(createFrozenCoreCampaign());const n=world.tileSize;
 const p=new Player(67.5*n,64*n-17),c=new FriendlyCompanion(66.65*n,p.y);
 p.onGround=c.onGround=true;
 const actions=new Set(),input={isDown:a=>actions.has(a),isGamepadDown:()=>false,wasPressed:()=>false};
 const game={world,player:p,abilities:{},input,state:'playing',weaponSlots:[{id:'chainsaw'},{id:'flamethrower'}],
  removeFriendlyCompanion(){this.friendlyCompanion=null;},spawnEffect(){},audio:{interact(){}}};
 resetFrozenCore(game);configureCaitBoost(game);game.friendlyCompanion=c;
 Object.assign(game.frozenCore,{saw:true,battery:true,breached:true,recruited:true,flame:true,finished:true,wave:3});
 // The general follow planner is verified separately in browser Playtest;
 // this focused fixture exercises the actual deterministic hatch and boost motions.
 c.schedulePlanPathToPlayer=()=>{};
 const tick=async(n=1)=>{let boosts=0;for(let i=0;i<n;i++){
  p.update(1/60,input,world,game.abilities);tickFrozenCore(game,1/60);
  if(!c.stationed)c.update(1/60,world,game.abilities,{player:p});
  boosts+=Number(tickCaitBoost(game,1/60));
  await Promise.resolve();
 }return boosts;};
 assert.equal(frozenCoreAction(game),true);await tick(90);
 assert.ok(game.frozenCore.sacrifice.holding&&c.stationed);
 const heldPosition={x:c.x,y:c.y};
 // Authored annex floor. This relocation only sets a new test fixture; actual
 // crossing is separately verified in native browser Playtest.
 p.x=85.5*n;p.y=64*n-17;p.vx=p.vy=0;p.onGround=true;
 actions.add('up');assert.equal(await tick(240),0);
 assert.deepEqual({x:c.x,y:c.y},heldPosition);
 assert.equal(game.frozenCore.caitBoost.phase,'idle');
 actions.clear();await tick(1);
 assert.equal(frozenCoreAction(game),true);assert.ok(game.frozenCore.sacrifice.released);assert.equal(c.stationed,true);
 // She remains unavailable while physically walking through the open hatch.
 actions.add('up');assert.equal(await tick(2),0);
 assert.ok(game.frozenCore.sacrifice.returning);
 actions.clear();await tick(90);
 assert.ok(c.x>70*n,'Cait crosses the actual hatch on her own before following resumes');
 assert.equal(c.stationed,false);assert.equal(game.frozenCore.sacrifice.active,false);
 // A new local fixture on her side of the opened door exercises the real
 // boost motion after reunion, independent of asynchronous general path AI.
 p.x=c.x+2*n;p.y=64*n-17;p.vx=p.vy=0;p.onGround=true;
 await tick(1);actions.add('up');assert.equal(await tick(260),1);
});
