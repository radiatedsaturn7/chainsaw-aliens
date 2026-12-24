import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.window=Object.assign(new EventTarget(),{location:{search:''}});
const {default:World}=await import('../../src/world/World.js');
const {default:Player}=await import('../../src/entities/Player.js');
const {default:FriendlyCompanion}=await import('../../src/entities/FriendlyCompanion.js');
const {configureCaitBoost,tickCaitBoost}=await import('../../src/game/FrozenCoreCaitBoost.js');
const {createFrozenCoreCampaign}=await import('../../src/model3d/FrozenCoreCampaign.js');
function fixture(recruited){
 const level=createFrozenCoreCampaign(),world=new World();world.applyData(level);
 const p=new Player(5.5*32,35*32-17),c=new FriendlyCompanion(3.5*32,p.y);
 p.onGround=c.onGround=true;
 const keys=new Set(),pressed=new Set(),input={isDown:a=>keys.has(a),wasPressed:a=>pressed.has(a),isGamepadDown:()=>false};
 const game={world,player:p,friendlyCompanion:c,state:'playing',input,abilities:{},frozenCore:{recruited,closed:{},config:{caitBoostReplacesAirJump:true}}};configureCaitBoost(game);
 let launches=0,closest=Infinity;
 const marker=level.frozenCoreCampaign.points.flamethrower;
 const step=n=>{for(let i=0;i<n;i++){p.update(1/60,input,world,game.abilities);c.update(1/60,world,game.abilities,{player:p});if(tickCaitBoost(game,1/60))launches++;closest=Math.min(closest,Math.abs(p.y-(marker.y+.5)*32));pressed.clear();}};
 return {world,p,c,game,keys,pressed,step,get launches(){return launches},get closest(){return closest}};
}
test('flame rack has no ordinary solo approach above the dry landing',()=>{
 const f=fixture(false);
 assert.equal(f.world.getTile(5,29),'=');
 assert.equal(f.world.getTile(5,35),'#');
 for(let row=30;row<35;row++)for(let x=2;x<=6;x++)assert.equal(f.world.getTile(x,row),'.');
 f.pressed.add('jump');f.step(140);assert.ok(f.p.onGround);assert.ok(f.closest>1.25*32,'solo jump cannot collect reward even at apex');
 f.keys.add('up');f.step(240);assert.equal(f.launches,0);
});
test('the same real flame-rack geometry is reached by physical Cait boost and ordinary collision',()=>{
 const f=fixture(true);f.keys.add('up');f.step(310);assert.equal(f.launches,1);assert.ok(f.closest<1.25*32,'passes native pickup reach');assert.ok(f.p.onGround);
 assert.ok(Math.abs(f.p.y+17-29*32)<6,'land on the actual flamethrower rack');
});
