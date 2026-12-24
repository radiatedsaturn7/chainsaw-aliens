import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const plan=JSON.parse(readFileSync(new URL('../../docs/frozen-core-world-plan.json',import.meta.url),'utf8'));
const rooms=new Map(plan.rooms.map(r=>[r.id,r]));
const story=Object.fromEntries(plan.story_beats.map(x=>[x.marker,x.room]));
const keys=new Set();
const near=(u,v)=>Math.abs(u-v)<1e-9;
function reachable(unlocks){
 const live=new Set([story.START]),queue=[story.START];
 for(let i=0;i<queue.length;i++){
  const u=queue[i];
  for(const d of plan.doors){
   const v=d.a===u?d.b:d.b===u?d.a:null;
   if(!v||live.has(v)||!unlocks.includes(d.kind)||d.open_from&&d.open_from!==u)continue;
   live.add(v);queue.push(v);
  }
 }
 return live;
}
test('the 261-room original blueprint has nonoverlapping cells, exact region counts and shared-edge connections',()=>{
 assert.equal(rooms.size,261);
 assert.equal(plan.doors.length,336);
 assert.equal(plan.doors.filter(d=>d.axis==='y').length,169);
 const covered=new Set();
 for(const {id,x,y,w,h} of rooms.values()){
  assert.ok([x,y,w,h].every(Number.isInteger)&&w>0&&h>0,id);
  for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++){
   const k=`${i},${j}`; assert.ok(!covered.has(k),id+' overlaps '+k);covered.add(k);
  }
 }
 for(const {id,rooms:count} of plan.regions)assert.equal(plan.rooms.filter(r=>r.region===id).length,count,id);
 for(const d of plan.doors){
  const a=rooms.get(d.a),b=rooms.get(d.b);
  assert.ok(a&&b&&a!==b);
  const k=[d.a,d.b].sort().join('/');assert.ok(!keys.has(k));keys.add(k);
  if(d.axis==='x'){
   assert.ok((near(a.x+a.w,d.x)&&near(b.x,d.x))||(near(b.x+b.w,d.x)&&near(a.x,d.x)),k);
   assert.ok(d.y>Math.max(a.y,b.y)&&d.y<Math.min(a.y+a.h,b.y+b.h),k);
  }else{
   assert.equal(d.axis,'y');
   assert.ok((near(a.y+a.h,d.y)&&near(b.y,d.y))||(near(b.y+b.h,d.y)&&near(a.y,d.y)),k);
   assert.ok(d.x>Math.max(a.x,b.x)&&d.x<Math.min(a.x+a.w,b.x+b.w),k);
  }
  for(const field of ['open_from','approach','release_from'])if(d[field])assert.ok([d.a,d.b].includes(d[field]),k+' '+field);
 }
});
test('only the western door is usable at spawn; chainsaw, story, boost, flame, hold and reinforced arms are required in order',()=>{
 const start=rooms.get(story.START);
 const initial=plan.doors.filter(d=>[d.a,d.b].includes(start.id)&&['normal','switch'].includes(d.kind));
 assert.equal(initial.length,1);assert.equal(initial[0].axis,'x');assert.equal(initial[0].x,start.x);
 const base=['normal','switch'];
 const saw=[...base,'saw'],breach=[...saw,'story'],cait=[...breach,'steel','boost','hold'],flame=[...cait,'flame'],arm=[...flame,'arm'];
 assert.ok(reachable(base).has(story.SAW));
 assert.ok(!reachable(base).has(story.BAT));
 assert.ok(reachable(saw).has(story.BAT));
 assert.ok(!reachable(saw).has(story.GAS));
 assert.ok(reachable(breach).has(story.GAS));
 assert.ok(!reachable(breach).has(story.FLAME));
 assert.ok(!reachable(cait.filter(k=>k!=='boost')).has(story.FLAME));
 assert.ok(reachable(cait).has(story.FLAME));
 assert.ok(!reachable(cait).has(story.ARM));
 assert.ok(!reachable(flame.filter(k=>k!=='hold')).has(story.ARM));
 assert.ok(reachable(flame).has(story.ARM));
 assert.ok(!reachable(flame).has(story.FINAL));
 assert.ok(reachable(arm).has(story.FINAL));
 assert.deepEqual([base,saw,breach,cait,flame,arm].map(k=>reachable(k).size),plan.reachability.map(x=>x.reachable_rooms));
 assert.equal(reachable(arm).size,261);
});
