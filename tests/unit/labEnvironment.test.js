import test from 'node:test';import assert from 'node:assert/strict';
import Player from '../../src/entities/Player.js';import World from '../../src/world/World.js';
import {rampSurface} from '../../src/world/RampCollision.js';
import {levelTileProfile,LevelTerrain3D} from '../../src/model3d/LevelTerrain3D.js';
import {normalizeLevelScene3D} from '../../src/model3d/LevelScene3D.js';
import {LAB_SCENERY,labSceneryModel} from '../../src/model3d/LabSceneryModels.js';
import {validateModelDocument} from '../../src/model3d/ModelDocument.js';
import {createCombatTestLevel} from '../../src/combat/CombatTestArena.js';
import * as T from '../../src/vendorBridge/three.js';
function world(){const w=new World(),data=createCombatTestLevel();w.applyData(data);return w;}
for(const rate of [30,60,144])for(const sign of [-1,1])test(`continuous ramp walking at ${rate} Hz, direction ${sign}`,()=>{
 const w=world(),p=new Player(sign===1?37*32:46*32,21*32-17);p.onGround=true;p.height=34;
 let previous=p.y,min=p.y;for(let i=0;i<rate*3;i++){p.vx=sign*110;p.vy+=700/rate;p.moveAndCollide(1/rate,w,{});assert(Math.abs(p.y-previous)<110/rate+3,`step at ${p.x}, ${p.y-previous}`);previous=p.y;min=Math.min(min,p.y);}
 assert(sign===1?p.x>45*32:p.x<38*32,`blocked at ${p.x}`);assert(min<19*32-10);assert(Math.abs(p.y-(21*32-17))<2);
});
test('jumping away from a ramp does not glue Rob to its surface',()=>{const w=world(),p=new Player(39*32+16,19*32+16-17-6);p.onGround=true;p.vx=0;p.vy=-250;const y=p.y;p.moveAndCollide(1/60,w,{});assert(p.y<y);assert(!p.onGround);});
test('falling lands on the diagonal surface and the slope underside remains solid',()=>{const w=world(),p=new Player(39*32+16,17*32);p.onGround=false;p.vx=0;for(let i=0;i<120;i++){p.vy+=700/60;p.moveAndCollide(1/60,w,{});}assert(p.onGround);assert(p.y<20*32-17);const q=new Player(38*32+16,22*32);q.vy=-200;q.onGround=false;const before=q.y;q.moveAndCollide(1/60,w,{});assert(q.y>=before-4);});
test('rendered ramp profiles have the same surface as collision',()=>{for(const char of ['^','v']){const profile=levelTileProfile(char,32);for(const x of [0,32]){const y=-rampSurface(char,0,0,x,32);assert(profile.some(p=>p[0]===x&&p[1]===y));}}});
test('blue lab settings survive normalization, terrain edits rebuild and disabled scenes release tiles',()=>{const w=world(),scene=new T.Scene(),t=new LevelTerrain3D(scene),settings=normalizeLevelScene3D(w.scene3d),view={x:1180,y:580,width:300,height:200};assert.equal(settings.tileStyle,'lab-blue');assert.equal(settings.tileDepth,160);t.update(w,view,settings);assert(t.entries.size>0);w.tiles[20]=w.tiles[20].slice(0,38)+'.'+w.tiles[20].slice(39);t.update(w,view,settings);assert(![...t.entries.keys()].some(k=>k.startsWith('38:20:')));t.update(w,view,{tileStyle:'artwork'});assert.equal(t.entries.size,0);t.dispose();assert.equal(scene.children.length,0);});
test('lab scenery is editable model geometry and the mound contains nine posed humanoid machines',()=>{for(const ref of Object.values(LAB_SCENERY)){const m=labSceneryModel(ref);assert.equal(validateModelDocument(m).kind,'rtg-model');assert(m.faces.length>100);assert(m.vertices.every(v=>v.position.every(Number.isFinite)));}const mound=labSceneryModel(LAB_SCENERY.mound);assert(mound.faces.length>10000);assert.equal(mound.joints.length,0);});
test('animation lab retains its flat combat floor and places scenery on separate depth planes',()=>{const l=createCombatTestLevel();for(let x=1;x<38;x++)assert.equal(l.tiles[21][x],'#');assert(l.decals.some(d=>d.depth<0&&d.model.ref===LAB_SCENERY.core));assert(l.decals.some(d=>d.depth>0));assert.equal(l.tiles[20][38],'^');assert.equal(l.tiles[20][44],'v');});

test('running jumps keep horizontal momentum when leaving an uphill ramp',()=>{for(const sign of [-1,1]){const w=world(),p=new Player(sign>0?39*32+16:43*32+16,19*32+16-17-6);p.onGround=true;p.vx=sign*180;p.vy=-300;const x=p.x,y=p.y;p.moveAndCollide(1/30,w,{});assert((p.x-x)*sign>0);assert(p.y<y);assert.equal(p.vx,sign*180);}});

for(const rate of [30,60,144])for(const sign of [-1,1])test(`normal controls can land on and climb a ramp at ${rate} Hz, direction ${sign}`,()=>{
 const w=world(),p=new Player(sign>0?1205:1451,600);
 const input={isDown:key=>key===(sign>0?'right':'left'),wasPressed:()=>false,isGamepadDown:()=>false};
 for(let i=0;i<rate*2;i++)p.update(1/rate,input,w,{});
 assert(sign>0?p.x>1450:p.x<1200,`stuck on ramp at ${p.x}, ${p.y}`);
 assert.equal(p.onGround,true);assert(Math.abs(p.y-655)<1);
});
