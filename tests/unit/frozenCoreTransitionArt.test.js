import test from 'node:test';
import assert from 'node:assert/strict';
import {createFrozenCoreCampaign} from '../../src/model3d/FrozenCoreCampaign.js';
import {builtinSceneryModel} from '../../src/model3d/SceneryCatalog.js';
import {frozenCoreStoryPropPlacements} from '../../src/game/FrozenCoreRuntime.js';
test('transition architecture is editable textured geometry and preserves existing room dimensions and gates',()=>{
 const level=createFrozenCoreCampaign();
 for(const ref of ['Frozen Core — Glacial shaft lining','Frozen Core — Eternity clinic entrance','Frozen Core — Machine core entrance','Frozen Core — Heat works entrance','Frozen Core — Ice descent entrance','Frozen Core — Operating android','Frozen Core — Operating android (seated)','Frozen Core — Operating android (damaged)']){
  const m=builtinSceneryModel(ref);assert.ok(m.faces.length>100&&m.faces.length<2200);assert.ok(m.materials.some(v=>v.texture?.pixels?.length));
  assert.ok(m.vertices.every(v=>v.position.every(Number.isFinite)));
 }
 const decals=level.decals.filter(p=>p.id.startsWith('frozen-polish-'));
 assert.equal(decals.length,10);assert.ok(decals.every(p=>p.x>=0&&p.y>=0&&p.x+p.w<=level.width*32&&p.y+p.h<=level.height*32));
 // Native map and gate checks are also covered by cumulative room tests.
 assert.equal(level.width,916);assert.equal(level.height,126);assert.equal(level.regions.length,262);
});
test('table android rests on native authored table, rises and changes to damaged variant without editing map or flags',()=>{
 const level=createFrozenCoreCampaign(),g={world:{tileSize:32,decals:level.decals},frozenCore:{config:level.frozenCoreCampaign,scene:0,breached:false}};
 const a=frozenCoreStoryPropPlacements(g)[0];assert.equal(a.rotation,-90);assert.equal(a.anchor,'center');assert.equal(a.model.ref,'Frozen Core — Operating android');
 g.frozenCore.scene=2;const b=frozenCoreStoryPropPlacements(g)[0];assert.equal(b.rotation,0);assert.match(b.model.ref,/seated/);assert.ok(b.y+b.h<=a.y+a.h);
 g.frozenCore.scene=6;const c=frozenCoreStoryPropPlacements(g)[0];assert.equal(c.rotation,-90);assert.match(c.model.ref,/damaged/);
 g.frozenCore.breached=true;const d=frozenCoreStoryPropPlacements(g)[0];assert.deepEqual(d.model,c.model);
});
