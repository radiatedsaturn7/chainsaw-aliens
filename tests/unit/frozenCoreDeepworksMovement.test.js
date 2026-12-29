import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.window=Object.assign(new EventTarget(),{location:{search:''}});
const {default:World}=await import('../../src/world/World.js');
const {default:Player}=await import('../../src/entities/Player.js');
const {createFrozenCoreCampaign}=await import('../../src/model3d/FrozenCoreCampaign.js');

function physics(x){
 const world=new World();world.applyData(createFrozenCoreCampaign());
 const player=new Player(x*32,45.46*32);
 player.onGround=true;
 let jump=false,down=false;
 const input={isGamepadDown:()=>false,isDown:k=>k==='jump'?jump:k==='down'?down:false,wasPressed:k=>k==='jump'&&jump};
 const step=(j=false,d=false)=>{jump=j;down=d;player.update(1/60,input,world,{});};
 const foot=()=>Math.floor((player.y+player.height/2+1)/32);
 const landed=()=>player.onGround&&(world.isOneWay(Math.floor(x),foot())||world.isSolid(Math.floor(x),foot(),{}));
 return {world,player,step,foot,landed};
}
for(const x of [49.5,121.5]){
 test('native one-way descent reaches safe intermediate and lowest decks at x'+x,()=>{
  const {world,player,step,foot,landed}=physics(x);
  const stops=[];
  for(let i=0;i<900;i++){
   const ready=landed();
   if(ready&&stops.at(-1)!==foot())stops.push(foot());
   if(ready&&foot()===80)break;
   const drop=ready&&world.isOneWay(Math.floor(x),foot());
   step(drop,drop);
  }
  assert.equal(foot(),80);
  assert.ok(stops.includes(64),'side landing at row 64 must be reachable');
  assert.ok(stops.length>=10,'the shaft should have frequent safe landings');
  assert.equal(player.health,5);
 });
}
