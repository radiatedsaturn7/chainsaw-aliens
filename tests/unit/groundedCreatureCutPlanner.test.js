import test from 'node:test';import assert from 'node:assert/strict';
import {planGroundedCut,groundedCutAdvance} from '../../tools/creature-lab/grounded-cut-planner.js';
const segment=(x,y=0)=>({start:{x,y},end:{x:x+10,y},radius:1});
const fixture=()=>({samples:[{time:0,segment:segment(0)},{time:1,segment:segment(0)},{time:1.5,segment:segment(0)}],torsoRects:[{x:20,y:-2,w:5,h:4}],impact:1,facing:1,approachClear:()=>true,bladeClear:()=>true});
test('grounded cut finds the shortest supported approach without moving its target',()=>{
 const args=fixture(),before=JSON.stringify(args.torsoRects),plan=planGroundedCut(args);assert(plan);assert(plan.advance>=8&&plan.advance<=10);assert.equal(JSON.stringify(args.torsoRects),before);assert.equal(groundedCutAdvance(plan,0),0);assert.equal(groundedCutAdvance(plan,1),plan.advance);assert.equal(groundedCutAdvance(plan,2),plan.advance);
});
test('opposite-facing plans mirror the same physical cut',()=>{
 const right=fixture(),left=fixture();left.facing=-1;left.samples=left.samples.map(s=>({...s,segment:{start:{x:-s.segment.start.x,y:0},end:{x:-s.segment.end.x,y:0},radius:1}}));left.torsoRects=[{x:-25,y:-2,w:5,h:4}];assert.equal(planGroundedCut(left).advance,-planGroundedCut(right).advance);
});
test('unreachable torso, missing support, blocked approach and invalid samples reject',()=>{
 for(const kind of ['height','distance','support','missingImpact','invalid']){const args=fixture();if(kind==='height')args.torsoRects[0].y=20;if(kind==='distance')args.torsoRects[0].x=50;if(kind==='support')args.approachClear=()=>false;if(kind==='missingImpact')args.impact=.9;if(kind==='invalid')args.samples[1].segment.start.x=NaN;assert.equal(planGroundedCut(args),null,kind);}
});
test('weapon sweep detects an obstruction between supplied pose samples',()=>{
 const args=fixture();args.torsoRects=[{x:30,y:-2,w:5,h:4}];args.samples[1].segment=segment(30);args.samples[2].segment=segment(30);args.bladeClear=s=>s.start.x<14||s.start.x>16;assert.equal(planGroundedCut(args),null);
});
test('post-impact follow-through must also clear terrain',()=>{
 const args=fixture();args.samples[2].segment=segment(0,-20);args.bladeClear=s=>s.start.y>-10;assert.equal(planGroundedCut(args),null);
});
