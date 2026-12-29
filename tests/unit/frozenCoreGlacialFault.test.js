import test from 'node:test';
import assert from 'node:assert/strict';
import World from '../../src/world/World.js';
import {createFrozenCoreCampaign} from '../../src/model3d/FrozenCoreCampaign.js';
import {GLACIAL_FAULT_SPACES} from '../../src/model3d/FrozenCoreGlacialFault.js';
globalThis.window=globalThis.window||{location:{search:''}};
const {default:GameCore}=await import('../../src/game/GameCore.js');
function setup(){const l=createFrozenCoreCampaign(),w=new World();w.applyData(l);return {l,w};}
test('twelve glacial fault rooms with separate native boundaries and paired exits',()=>{
 const {w}=setup(),ctx={world:w,abilities:{}};
 assert.equal(new Set(GLACIAL_FAULT_SPACES.map(s=>w.roomAtTile(...s[3]))).size,12);
 for(const [x,y,dx,dy] of [[281,78,1,0],[322,27,0,1],[330,30,1,0],...[46,61,80].flatMap(f=>[293,306,318,330].map(x=>[x,f-2,1,0]))]){
  assert.equal(w.getTile(x,y),'D');const a=GameCore.prototype.findDoorExit.call(ctx,x,y,{dx,dy}),b=GameCore.prototype.findDoorExit.call(ctx,x,y,{dx:-dx,dy:-dy});
  assert.ok(a&&b,'paired door '+x+','+y);assert.equal(Math.sign(a.x-x),dx);assert.equal(Math.sign(a.y-y),dy);assert.equal(Math.sign(b.x-x),-dx||0);assert.equal(Math.sign(b.y-y),-dy||0);
 }
});
test('both entrances are flame-only and original arena floor is intact',()=>{
 const {l,w}=setup();
 assert.ok(l.tiles[27].slice(283,315).split('').every(t=>t==='#'));
 const reach=(start,end)=>{const q=[start],seen=new Set([start.join(',')]);for(let i=0;i<q.length;i++){const [x,y]=q[i];if(x===end[0]&&y===end[1])return true;
 for(const [a,b] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){const k=a+','+b;if(a<269||a>342||b<27||b>=w.height||seen.has(k)||w.isSolid(a,b,{}, {ignoreOneWay:true}))continue;q.push([a,b]);seen.add(k);}
 }return false;};
 assert.equal(reach([272,79],[287,79]),false);
 assert.equal(reach([322,30],[337,30]),false);
 for(let y=76;y<80;y++)w.setTile(274,y,'.',{persist:false});
 assert.equal(reach([272,79],[337,30]),true);
 assert.equal(reach([272,79],[322,30]),false);
 for(let y=28;y<32;y++)w.setTile(326,y,'.',{persist:false});
 assert.equal(reach([272,79],[322,30]),true);
});
test('all optional floor hatches including East Works are crossed with one native jump',async()=>{
 const {w}=setup(),{default:Player}=await import('../../src/entities/Player.js');
 const idle={isGamepadDown:()=>false,isDown:()=>false,wasPressed:()=>false,getGamepadAxes:()=>[0,0,0,0]};
 for(const [x,y,k,target] of [[315.35,61,'left',311],[299.4,46,'right',304],[319.4,27,'right',324],[324.6,27,'left',320]]){
  const p=new Player(x*32,y*32-17-.01);p.caitBoostReplacesAirJump=true;
  for(let i=0;i<10;i++)p.update(1/60,idle,w,{});
  p.update(1/60,{...idle,isDown:a=>a===k||a==='jump',wasPressed:a=>a==='jump'},w,{});
  for(let i=0;i<43;i++)p.update(1/60,{...idle,isDown:a=>a===k},w,{});
  for(let i=0;i<20;i++)p.update(1/60,idle,w,{});
  assert.ok(k==='left'?p.x/32<target:p.x/32>target);assert.ok(p.onGround);assert.ok(Math.abs((p.y+17)/32-y)<.3);
 }
});
