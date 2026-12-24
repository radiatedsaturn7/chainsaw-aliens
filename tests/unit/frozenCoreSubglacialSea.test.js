import test from 'node:test';
import assert from 'node:assert/strict';
import World from '../../src/world/World.js';
import {createFrozenCoreCampaign} from '../../src/model3d/FrozenCoreCampaign.js';
import {SUBGLACIAL_SEA_SPACES} from '../../src/model3d/FrozenCoreSubglacialSea.js';
globalThis.window=globalThis.window||{location:{search:''}};
const {default:GameCore}=await import('../../src/game/GameCore.js');
const setup=()=>{const l=createFrozenCoreCampaign(),w=new World();w.applyData(l);return {l,w};};
test('deep world extension has fourteen distinct native room witnesses and paired native doors',()=>{
 const {l,w}=setup();assert.equal(l.height,126);assert.equal(new Set(SUBGLACIAL_SEA_SPACES.map(s=>w.roomAtTile(...s[3]))).size,14);
 for(let y=84;y<126;y++){assert.equal(l.tiles[y][89],'#');assert.equal(l.tiles[y][176],'#');assert.equal(l.tiles[y][343],'#');assert.equal(l.tiles[y][489],'#');assert.equal(l.tiles[y][549],'#');assert.equal(l.tiles[y][603],y>=118&&y<122?'D':'#');assert.ok(l.tiles[y].slice(688).split('').every(t=>t==='#'));}
 const ctx={world:w,abilities:{}};
 for(const [x,y,dx,dy] of [[224,80,0,1],[341,80,0,1],[258,109,0,1],[319,101,0,1],...[ [94,[233,251,264,283]],[109,[251,264]],[101,[294,312,331]],[122,[233,251,264,283,294,314]] ].flatMap(([f,xs])=>xs.map(x=>[x,f-2,1,0]))]){
  assert.equal(w.getTile(x,y),'D');const a=GameCore.prototype.findDoorExit.call(ctx,x,y,{dx,dy}),b=GameCore.prototype.findDoorExit.call(ctx,x,y,{dx:-dx,dy:-dy});
  assert.ok(a&&b,'paired door '+x+','+y);assert.equal(Math.sign(a.x-x),dx);assert.equal(Math.sign(a.y-y),dy);assert.equal(Math.sign(b.x-x),-dx||0);assert.equal(Math.sign(b.y-y),-dy||0);
 }
});
test('subglacial branch does not bypass late eastern thaw gates',()=>{
 const {w}=setup();
 const reach=(start,end)=>{const q=[start],seen=new Set([start.join(',')]);for(let i=0;i<q.length;i++){const [x,y]=q[i];if(x===end[0]&&y===end[1])return true;for(const [a,b] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){const k=a+','+b;if(a<222||a>342||b<80||b>=w.height||seen.has(k)||w.isSolid(a,b,{}, {ignoreOneWay:true}))continue;q.push([a,b]);seen.add(k);}}return false;};
 assert.ok(reach([227,81],[320,100]));assert.ok(reach([227,81],[322,121]));assert.equal(reach([227,81],[337,82]),false);
 for(let y=97;y<101;y++)w.setTile(326,y,'.',{persist:false});
 assert.ok(reach([227,81],[337,82]));
});
test('ordinary jumps climb three deep shafts and reach all upper hatch planes',async()=>{
 const {w}=setup(),{default:Player}=await import('../../src/entities/Player.js');
 const idle={isGamepadDown:()=>false,isDown:()=>false,wasPressed:()=>false,getGamepadAxes:()=>[0,0,0,0]};
 const jump={...idle,wasPressed:k=>k==='jump'};
 for(const [x,f,t] of [[227.5,122,83],[288.5,122,94],[337.5,101,83],[257.5,122,113],[319.5,122,105]]){
  const p=new Player(x*32,f*32-17-.01);p.caitBoostReplacesAirJump=true;
  for(let i=0;i<10;i++)p.update(1/60,idle,w,{});
  for(let i=0;i<25&&(p.y+17)/32>t+.2;i++){const prev=p.y;p.update(1/60,jump,w,{});for(let j=0;j<8;j++)p.update(1/60,idle,w,{});for(let j=0;j<120&&!p.onGround;j++)p.update(1/60,idle,w,{});assert.ok(p.y<prev-4);}
  assert.ok((p.y+17)/32<=t+.2);assert.equal(p.health,5);
 }
 for(const [x,f,top] of [[257.5,113,109],[319.5,105,101],[224.5,83,80],[340.5,83,80]]){
  const p=new Player(x*32,f*32-17-.01);p.caitBoostReplacesAirJump=true;for(let i=0;i<10;i++)p.update(1/60,idle,w,{});p.update(1/60,jump,w,{});let apex=p.y;
  for(let i=0;i<80;i++){p.update(1/60,idle,w,{});apex=Math.min(apex,p.y);}
  assert.ok((apex+17)/32<top,'hatch plane '+x);
 }
});
