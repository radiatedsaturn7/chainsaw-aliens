import test from 'node:test';
import assert from 'node:assert/strict';
import {MenuFrameBudget,menuRenderSize} from '../../src/cinematics/MenuFrameBudget.js';
test('uses physical menu pixels and caps resolution without changing aspect',()=>{
 assert.deepEqual(menuRenderSize(1216/3,228,3),{width:1216,height:684});
 assert.deepEqual(menuRenderSize(1920,1080,2),{width:1280,height:720});
 assert.deepEqual(menuRenderSize(1216/3,228,3,.75),{width:912,height:513});
});
test('sustained slow frames reduce quality but preserve a usable resolution floor',()=>{
 const b=new MenuFrameBudget();for(let i=0;i<600;i++)b.record(40,i*40);
 assert.equal(b.scale,.75);
});
test('steady 60 FPS restores full resolution instead of staying blurry',()=>{
 const b=new MenuFrameBudget();b.scale=.75;
 for(let i=0;i<800;i++)b.record(3,i*1000/60);
 assert.equal(b.scale,1);
});
test('loading gaps and isolated stalls do not reduce resolution',()=>{
 const b=new MenuFrameBudget();for(let i=0;i<120;i++)b.record(3,i*16.67);
 b.record(200,5000);for(let i=1;i<120;i++)b.record(3,5000+i*16.67);
 b.record(NaN);assert.equal(b.scale,1);
});
