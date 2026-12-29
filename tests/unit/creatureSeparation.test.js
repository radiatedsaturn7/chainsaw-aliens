import test from 'node:test';import assert from 'node:assert/strict';
import {creatureBodiesClear,creatureBodyRects} from '../../src/creatures/CreatureSeparation.js';
import {tickRosterMotion} from '../../src/creatures/RosterMotion.js';
import {creatureDefinition} from '../../src/creatures/CreatureCatalog.js';
import {createCreatureState} from '../../src/creatures/CreatureCombat.js';
function actor(x,y=0){
 const e={x,y,width:20,height:20,creatureId:'loader',creatureState:{physical:true},creatureDefinition:{components:[{id:'core',role:'core'},{id:'arm',role:'weapon'}]}};
 e.inspectionModel={vertices:[{position:[-1,-1,-1]},{position:[1,1,1]}],joints:[{id:'body',name:'body',position:[0,0,0],rotation:[0,0,0,1]},{id:'arm',name:'arm',position:[0,0,0],rotation:[0,0,0,1]}],collision:{shapes:[{joint:'body',component:'core',center:[0,0,0],size:[1,1,1]},{joint:'arm',component:'arm',center:[0,0,3],size:[1,1,1]}]}};
 e.getModelSceneVisual=()=>({model:{rotation:[0,0,0]},pose:{},facing:1,x:e.x-10,y:e.y-10,w:20,h:20});return e;
}
test('torso separation blocks deeper contact in both directions without treating appendages as bodies',()=>{
 const a=actor(0),b=actor(11);assert.equal(creatureBodyRects(a).length,1);
 assert(creatureBodiesClear(a,1,0,[a,b]));assert(!creatureBodiesClear(a,3,0,[a,b]));assert(creatureBodiesClear(a,-3,0,[a,b]));
 b.x=-11;assert(!creatureBodiesClear(a,-3,0,[a,b]));assert(creatureBodiesClear(a,3,0,[a,b]));
 b.x=32;assert(creatureBodiesClear(a,3,0,[a,b]));
});
test('existing overlaps may separate but cannot deepen; vertical clearance and intangible actors remain traversable',()=>{
 const a=actor(0),b=actor(8);assert(creatureBodiesClear(a,-1,0,[b]));assert(!creatureBodiesClear(a,1,0,[b]));
 b.y=20;assert(creatureBodiesClear(a,1,0,[b]));b.y=0;
 for(const flag of ['dead','neutralized','intangible']){
  b.dead=flag==='dead';b.creatureState.neutralized=flag==='neutralized';b.creatureState.physical=flag!=='intangible';assert(creatureBodiesClear(a,1,0,[b]));
 }
});
test('a committed charge stops at another chassis and enters full recovery without pushing it',()=>{
 const a=actor(0),b=actor(11);a.creatureState=createCreatureState('loader');a.creatureDefinition=creatureDefinition('loader');
 // The synthetic body's component follows the catalog core designation.
 a.inspectionModel.collision.shapes[0].component='power';
 Object.assign(a.creatureState,{phase:'active',attack:'charge',phaseTime:.05});a.attackClock=1.05;a.facing=1;a.window={attack:'charge'};
 tickRosterMotion(a,1/60,{creaturePositionClear:(e,x,y)=>creatureBodiesClear(e,x,y,[a,b])});
 assert.equal(a.x,0);assert.equal(b.x,11);assert.equal(a.creatureState.phase,'recovery');assert.equal(a.creatureState.phaseTime,0);assert.equal(a.window,null);
});


// Use the shipped rig: a synthetic body named "body" cannot catch anatomy
// omissions such as the Watcher's central hub. Legs remain attack appendages.
test('Watcher housing blocks another chassis on the ceiling and after grounding',async()=>{
 const {default:Creature}=await import('../../src/creatures/CreatureEntity.js');
 const watcher=new Creature('watcher',300,200);
 for(const hang of [1,0]){
  watcher.watcherMotion.hang=hang;
  watcher.creatureState.posture=hang?'ceiling':'grounded';
  const rects=creatureBodyRects(watcher);
  assert(rects.length>0,'Watcher needs physical housing separation');
  const names=new Map(watcher.inspectionModel.joints.map(j=>[j.id,j.name]));
  assert(rects.every(r=>names.get(r.joint)==='hub'));
  const r=rects[0],y=r.y+r.h/2;
  for(const side of [-1,1]){
   const other=actor(side<0?r.x-6:r.x+r.w+6,y);
   assert(creatureBodiesClear(other,other.x,y,[watcher]));
   assert(!creatureBodiesClear(other,other.x-side*4,y,[watcher]));
   assert(creatureBodiesClear(other,other.x+side*4,y,[watcher]));
  }
 }
 watcher.creatureState.neutralized=true;
 assert.deepEqual(creatureBodyRects(watcher),[]);
});

test('every physical roster anatomy supplies a blocking torso or chassis',async()=>{
 const {default:Creature}=await import('../../src/creatures/CreatureEntity.js');
 for(const id of ['demolisher','watcher','excavator','caretaker','employee','loader','scroller','compactor','display','conduit','broadcaster','extinguisher','assembler']){
  const e=new Creature(id,300,200);
  const bodies=creatureBodyRects(e);
  assert(bodies.length>0,`${id}: missing physical body`);
  assert(bodies.every(r=>[r.x,r.y,r.w,r.h].every(Number.isFinite)&&r.w>0&&r.h>0),`${id}: invalid body bounds`);
 }
});
