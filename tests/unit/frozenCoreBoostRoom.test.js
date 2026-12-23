import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.window=Object.assign(new EventTarget(),{location:{search:''}});
const {default:World}=await import('../../src/world/World.js');
const {default:Player}=await import('../../src/entities/Player.js');
const {default:FriendlyCompanion}=await import('../../src/entities/FriendlyCompanion.js');
const {createFrozenCoreCampaign}=await import('../../src/model3d/FrozenCoreCampaign.js');
const {BOOST_ROOM}=await import('../../src/model3d/FrozenCoreBoostRoom.js');
const {configureCaitBoost,tickCaitBoost}=await import('../../src/game/FrozenCoreCaitBoost.js');
test('high service room needs Cait boost: physical six-tile landing, separate room and safe return',()=>{
 const data=createFrozenCoreCampaign(),world=new World();world.applyData(data);
 const n=world.tileSize,p=new Player(85.5*n,64*n-17),c=new FriendlyCompanion(83.5*n,p.y);
 p.onGround=c.onGround=true;c.schedulePlanPathToPlayer=()=>{};
 const held=new Set(),pressed=new Set(),input={isDown:a=>held.has(a),isGamepadDown:()=>false,wasPressed:a=>pressed.has(a)};
 const game={state:'playing',player:p,friendlyCompanion:c,world,input,abilities:{},frozenCore:{config:data.frozenCoreCampaign,recruited:true,closed:{}}};
 configureCaitBoost(game);assert.equal(p.caitBoostReplacesAirJump,true);
 const room=world.roomAtTile(...BOOST_ROOM.witness),annex=world.roomAtTile(81,63);
 assert.notEqual(room,annex);assert.deepEqual(world.getRoomBounds(room),{minX:90,maxX:101,minY:53,maxY:57});
 let launches=0;
 const tick=(n=1)=>{for(let i=0;i<n;i++){
  p.update(1/60,input,world,game.abilities);c.update(1/60,world,game.abilities,{player:p});
  launches+=Number(tickCaitBoost(game,1/60));pressed.clear();
 }};
 // Unaided jump must land back at the lower floor.
 pressed.add('jump');held.add('jump');tick();held.clear();tick(150);
 assert.equal(Math.floor((p.y+17+1)/32),64);
 // The actual boost crosses the one-way deck and lands on the high ledge.
 held.add('up');tick(320);
 assert.equal(launches,1);assert.equal(Math.floor((p.y+17+1)/32),58);
 held.clear();tick(1);held.add('right');
 for(let i=0;i<160&&p.x/32<95.5;i++)tick();
 held.clear();tick(8);assert.equal(world.roomAtTile(Math.floor(p.x/32),Math.floor(p.y/32)),room);assert.ok(p.onGround);
 held.add('left');
 for(let i=0;i<160&&p.x/32>83.5;i++)tick();
 held.clear();tick(70);assert.equal(world.roomAtTile(Math.floor(p.x/32),Math.floor(p.y/32)),annex);
 assert.equal(Math.floor((p.y+17+1)/32),64);assert.equal(p.health,p.maxHealth);
});
