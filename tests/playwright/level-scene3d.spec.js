import {test,expect} from '@playwright/test';

test('shared 3D level scene animates actors, scrolls in depth and removes collected items',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/tests/fixtures/level-scene3d.html');
 const report=await page.evaluate(async()=>{
 const {default:Game}=await import('/src/game/GameCore.js'),{default:World}=await import('/src/world/World.js');
 const {createModelDocument,addPrimitive}=await import('/src/model3d/ModelDocument.js'),{modelAssets}=await import('/src/model3d/ModelAssets.js');
 const {addJoint,assignVerticesToJoint,addAnimation,setKeyframe}=await import('/src/model3d/ModelRig.js');
 const {createDefaultActor}=await import('/src/content/actorEditorData.js'),{default:Actor}=await import('/src/entities/ScriptedActor.js');
 const make=(ref,color)=>{const d=createModelDocument(ref);const box=addPrimitive(d,'box');d.materials[0].color=color;modelAssets.adopt(ref,d);return {d,box};};
 make('Review hall','#657991');make('Review floor','#afbece');make('Review item','#ffce34');
 const {d,box}=make('Review actor','#d34f38'),joint=addJoint(d,[0,0,0]);assignVerticesToJoint(d,box.vertices,joint);const clip=addAnimation(d,'Move',1);setKeyframe(d,clip,joint,0,{position:[0,0,0]});setKeyframe(d,clip,joint,1,{position:[0,.25,0]});modelAssets.adopt('Review actor',structuredClone(d));
 const def=createDefaultActor();def.states[0].animation.model={ref:'Review actor',clip};const actor=new Actor(420,400,def);
 const placement=(id,x,y,w,h,depth,ref,scale=[1,1,1])=>({id,x,y,w,h,depth,model:{ref,scale}});
 const world=new World();world.applyData({width:30,height:19,tileSize:32,spawn:{x:2,y:12},tiles:Array.from({length:19},(_,i)=>(i===15?'#':'.').repeat(30)),scene3d:{enabled:true,showTiles:false},decals:[
 ...[100,300,500,700,900].map((x,i)=>placement('pillar'+i,x,100,80,400,-300,'Review hall',[1,5,1])),
 placement('floor',0,480,960,20,0,'Review floor',[48,1,8]),
 {...placement('pickup',540,430,28,28,0,'Review item'),itemType:'item'}]});
 const game=Object.create(Game.prototype);Object.assign(game,{world,worldTime:0,state:'playing',camera:{x:0,y:0,width:960,height:600},abilities:{},enemies:[actor],getIgnitirTint:()=>0,shouldKeepDeadEnemyVisible:()=>true,decalImageCache:new Map(),items:{isCollected:()=>false}});
 const ctx=document.getElementById('view').getContext('2d');
 const draw=()=>{ctx.clearRect(0,0,960,600);ctx.save();ctx.translate(-game.camera.x,0);game.drawWorld(ctx);actor.draw(ctx);ctx.restore();return ctx.getImageData(0,0,960,600).data;};
 const first=draw();actor.stateTimer=.5;const next=draw();let changed=0;for(let i=0;i<first.length;i+=4)if(first[i]!==next[i])changed++;
 const animated=changed;game.camera.x=100;const pan=draw();changed=0;for(let i=0;i<pan.length;i+=4)if(next[i]!==pan[i])changed++;
 game.items.isCollected=()=>true;draw();const removed=!game.levelScene3D.entries.has(world.decals.at(-1));
 game.items.isCollected=()=>false;game.camera.x=0;draw();
 window.review={game,actor,draw};return {animated,panPixels:changed,removed,sceneObjects:game.levelScene3D.entries.size,actorInScene:ctx.levelSceneActors.has(actor),collision:world.isSolid(0,15,{})};
 });
 expect(report.animated).toBeGreaterThan(20);expect(report.panPixels).toBeGreaterThan(100);
 expect(report.removed).toBe(true);expect(report.actorInScene).toBe(true);expect(report.collision).toBe(true);expect(errors).toEqual([]);
});
