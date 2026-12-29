import test from 'node:test';
import assert from 'node:assert/strict';
import {createFrozenCoreCampaign} from '../../src/model3d/FrozenCoreCampaign.js';
import {builtinSceneryModel,EDITOR_SCENERY_MODEL_NAMES} from '../../src/model3d/SceneryCatalog.js';
test('full-height service shaft backing is editable textured native geometry',()=>{
 const ref='Frozen Core — Continuous service shaft';
 assert.ok(EDITOR_SCENERY_MODEL_NAMES.includes(ref));
 const m=builtinSceneryModel(ref);assert.ok(m.faces.length>150&&m.faces.length<3000);
 assert.ok(m.materials.some(v=>v.texture?.pixels?.length));
 assert.ok(m.vertices.every(v=>v.position.every(Number.isFinite)));
});
test('six shaft backdrops span the actual full vertical room behind physical platforms',()=>{
 const l=createFrozenCoreCampaign(),n=l.tileSize;
 const placements=l.decals.filter(p=>p.model?.ref==='Frozen Core — Continuous service shaft');
 assert.equal(placements.length,9);
 for(const p of placements){assert.equal(p.anchor,'center');const s=Math.min(p.w,p.h);assert.ok(Math.abs(s*p.model.scale[0]-p.w)<.001);assert.ok(Math.abs(s*p.model.scale[1]-p.h)<.001);}
 const rooms=[[759,29,26,26],[825,29,19,26],[864,29,14,42],[901,29,14,51],[786,56,17,24],[825,56,19,24]];
 for(const [x,y,w,h] of rooms)assert.ok(placements.some(p=>p.x<=x*n&&p.y<=y*n&&p.x+p.w>=(x+w)*n&&p.y+p.h>=(y+h)*n&&p.depth<=-230));
 assert.equal(l.width,916);assert.equal(l.height,126);
});
test('fitted shaft wall still culls distant geometry without changing hand-scaled placement behavior',async()=>{
 const {generatedLabSceneryInView}=await import('../../src/model3d/LevelScene3D.js');
 const d=createFrozenCoreCampaign().decals.find(p=>p.id==='machine-nexus-spine-envelope');
 assert.equal(generatedLabSceneryInView(d,{x:d.x,y:d.y,width:500,height:400},true),true);
 assert.equal(generatedLabSceneryInView(d,{x:0,y:0,width:500,height:400},true),false);
 const edited={...d,model:{...d.model,scale:[1,9,1]}};
 assert.equal(generatedLabSceneryInView(edited,{x:0,y:0,width:500,height:400},true),true);
});
