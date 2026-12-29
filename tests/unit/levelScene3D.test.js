import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeLevelScene3D,projectLevelSceneRect} from '../../src/model3d/LevelScene3D.js';
import World from '../../src/world/World.js';
const previousWindow=globalThis.window;globalThis.window={location:{search:''}};
const {default:GameCore}=await import('../../src/game/GameCore.js');
globalThis.window=previousWindow;
const data={width:4,height:2,tileSize:32,spawn:{x:0,y:0},tiles:['####','....'],scene3d:{enabled:true,showTiles:false,light:1.4,background:'#334455'},decals:[{id:'hall',model:{ref:'Hall'},x:0,y:0,w:128,h:64,depth:-256}]};
test('3D level settings and depth survive game serialization; hidden tiles remain solid',()=>{
 const world=new World();world.applyData(data);const game=Object.create(GameCore.prototype);game.world=world;
 const saved=JSON.parse(JSON.stringify(game.buildWorldData()));const loaded=new World();loaded.applyData(saved);
 assert.equal(loaded.scene3d.enabled,true);assert.equal(loaded.scene3d.showTiles,false);assert.equal(loaded.scene3d.light,1.4);assert.equal(loaded.decals[0].depth,-256);assert.equal(loaded.isSolid(0,0,{}),true);
 loaded.applyData({...data,scene3d:undefined});assert.equal(loaded.scene3d.enabled,false);
});
test('perspective keeps gameplay aligned and gives distant scenery camera parallax',()=>{
 const view={x:0,y:0,width:800,height:600},rect={x:100,y:100,w:100,h:200};
 assert.deepEqual(projectLevelSceneRect(rect,view),rect);
 const far=projectLevelSceneRect({...rect,depth:-500},view),pan=projectLevelSceneRect({...rect,depth:-500},{...view,x:100});
 assert(far.w<rect.w);assert(pan.x>far.x&&pan.x-far.x<100);
 assert.deepEqual(projectLevelSceneRect({...rect,depth:-500},view,false),rect);
 assert.equal(normalizeLevelScene3D({light:Infinity,background:'bad'}).light,1);
});
test('shared scene renders model actors and pickups once, and excludes collected pickups',()=>{
 const game=Object.create(GameCore.prototype),world=new World();world.applyData(data);
 const enemy={getModelSceneVisual(){return {key:this,model:{ref:'Enemy'},x:20,y:20,w:20,h:30};}};
 Object.assign(game,{world,worldTime:1,state:'playing',camera:{x:0,y:0,width:128,height:64},abilities:{},decalImageCache:new Map(),getIgnitirTint:()=>0,enemies:[enemy],shouldKeepDeadEnemyVisible:()=>true});
 world.decals.push({id:'collected',itemType:'item',model:{ref:'Item'},x:0,y:0,w:20,h:20});game.items={isCollected:id=>id==='item:collected'};
 let placements;game.levelScene3D={renderer:{},draw(ctx,v,s,p){placements=p;return new Set(p.map(p=>p.key));}};
 const ctx=new Proxy({},{get:(o,k)=>k in o?o[k]:()=>{}});game.drawWorld(ctx);
 assert.equal(placements.length,2);assert(ctx.levelSceneActors.has(enemy));assert.equal(placements[0].depth,-256);
});
test('scene setting history restores both the live world and its saved data',async()=>{
 const {default:LevelEditor}=await import('../../src/ui/LevelEditorCore.js');
 const world=new World();world.applyData(data);const editor=Object.create(LevelEditor.prototype);
 let action;Object.assign(editor,{game:{world},ensureDecals:()=>world.decals,persistAutosave:()=>{},history:{commit:value=>{action=value;}}});
 const before=structuredClone({settings:world.scene3d,decals:world.decals});
 world.scene3d={...world.scene3d,enabled:false};editor.commitScene3D(before);
 assert.equal(world.data.scene3d.enabled,false);
 editor.applyAction(action,'undo');assert.equal(world.scene3d.enabled,true);assert.equal(world.data.scene3d.enabled,true);
 editor.applyAction(action,'redo');assert.equal(world.scene3d.enabled,false);assert.equal(world.data.scene3d.enabled,false);
});
