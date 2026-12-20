import test from 'node:test';
import assert from 'node:assert/strict';
import {MenuPerformanceCapture} from '../../src/menus/MenuPerformanceCapture.js';
import MenuPlayer from '../../src/menus/MenuPlayer.js';
import {uploadRacePerformanceCapture} from '../../src/racing/RacePerformanceUpload.js';
function fixture(options={}){
 let time=0;const tick=n=>{time+=n;};
 const layer={present(){tick(1);},isActive:()=>true};
 const renderer={render(){tick(3);},getContext:()=>({}),info:{render:{calls:8,triangles:16000}}};
 const scene={setting:'map-table',canvas:{width:960,height:540},renderer,animateActor(){tick(2);},render(){this.animateActor();this.renderer.render();}};
 const game={state:'menu-player',canvas:{},update(){player.update();},draw(){player.draw();}};
 const player={game,flow:{document:{name:'Game Menu'},screen:{id:'saves-start'}},update(){tick(1);},draw(){scene.render();layer.present();}};
 const original={update:game.update,draw:game.draw,animation:scene.animateActor,submit:renderer.render};
 const start=()=>new MenuPerformanceCapture(player,{now:()=>time,observe:false,getRenderer:()=>scene,layer,...options});
 return {game,player,scene,layer,original,start,setTime:n=>{time=n;}};
}
test('no menu profiler is installed or started until explicitly requested',()=>{
 const f=fixture(),player=Object.assign(Object.create(MenuPlayer.prototype),f.player);
 assert.deepEqual(player.performanceStatus(),{active:false,starting:false,frames:0,uploadState:null,id:null});
 f.game.update();f.game.draw();assert.equal(f.game.update,f.original.update);assert.equal(f.scene.renderer.render,f.original.submit);
});
test('captures real frame spacing, nested CPU phases, per-screen context and unsupported GPU honestly',()=>{
 const f=fixture({detailed:true}),c=f.start();
 try{f.game.update();f.game.draw();f.setTime(20);f.player.flow.screen={id:'saves-copy'};f.game.update();f.game.draw();c.stop();
 const r=c.report();assert.equal(r.version,1);assert.equal(r.metadata.kind,'menu');assert.equal(r.frames.length,2);assert.equal(r.frameIntervals.averageFps,50);assert.equal(r.frames[0].context.screen,'saves-start');assert.equal(r.frames[1].context.screen,'saves-copy');assert.equal(r.frames[0].context.native3D,true);
 assert.equal(r.phases['cinematic.animation'].totalSelfMs,4);assert.equal(r.phases['webgl.submit'].totalSelfMs,6);assert.equal(r.gpuStatus,'unsupported');assert.equal(r.frames[0].gpuMs,null);assert(r.trace.spans.length>0);assert.equal(f.game.update,f.original.update);assert.equal(f.game.draw,f.original.draw);assert.equal(f.scene.animateActor,f.original.animation);assert.equal(f.scene.renderer.render,f.original.submit);
 }finally{c.stop();}
});
test('paused gaps are excluded and leaving menu removes hooks',()=>{
 const f=fixture(),c=f.start();f.game.update();f.game.draw();f.player.paused=true;f.setTime(100);f.game.update();f.game.draw();f.player.paused=false;f.setTime(200);f.game.update();f.game.draw();assert.equal(c.frames[0].intervalMs,null);
 f.game.state='title';f.game.update();assert.equal(c.active,false);assert.equal(c.reason,'menu-exited');assert.equal(f.game.draw,f.original.draw);assert.equal(c.frames.length,2);
});
test('frame and trace limits bound memory and recording restores thrown calls',()=>{
 const f=fixture({maxFrames:2,detailed:true,maxSpans:1}),c=f.start();for(let i=0;i<3;i++){f.setTime(i*20);f.game.update();f.game.draw();}
 assert.equal(c.frames.length,2);assert.equal(c.reason,'frame-limit');assert.equal(c.spans.length,1);assert(c.droppedSpans>0);assert.equal(f.game.draw,f.original.draw);
 const g=fixture();const failing=()=>{throw Error('draw failure');};g.game.draw=failing;const d=g.start();assert.throws(()=>g.game.draw(),/draw failure/);assert.equal(d.stack.length,0);d.stop();assert.equal(g.game.draw,failing);
});
test('report generation and race-compatible upload happen only after capture stops',async()=>{
 const f=fixture(),c=f.start();assert.throws(()=>c.report(),/Stop menu/);await assert.rejects(uploadRacePerformanceCapture(c),/Stop capture/);
 f.game.update();f.game.draw();c.stop();let body;
 const result=await uploadRacePerformanceCapture(c,{fetchImpl:async(url,options)=>{assert.equal(url,'/__performance/captures');body=JSON.parse(options.body);return {ok:true,json:async()=>({ok:true,id:'test-menu-capture'})};}});
 assert.equal(result.id,'test-menu-capture');assert.equal(body.metadata.kind,'menu');assert.equal(body.active,false);assert.equal(body.version,1);assert.equal(c.uploadState,'saved');
});
test('explicit API can be cancelled while its module loads and never activates later',async()=>{
 const f=fixture(),player=Object.assign(Object.create(MenuPlayer.prototype),f.player);
 const pending=player.startPerformanceCapture({autoUpload:false});player.stopPerformanceCapture();await assert.rejects(pending,/cancelled/);assert.equal(player.performanceCapture,undefined);assert.equal(f.game.update,f.original.update);
});
test('explicit API rejects duplicate starts and is stopped by caller',async()=>{
 const f=fixture(),player=Object.assign(Object.create(MenuPlayer.prototype),f.player);
 await player.startPerformanceCapture({autoUpload:false,durationMs:1000});
 try{assert.equal(player.performanceStatus().active,true);await assert.rejects(player.startPerformanceCapture(),/already active/);}finally{player.stopPerformanceCapture();}
 assert.equal(player.performanceStatus().active,false);assert.equal(f.game.update,f.original.update);
});
test('GPU timer queries are asynchronous, deleted and reported separately from CPU submission',()=>{
 const f=fixture();let deleted=0;const gl={CURRENT_QUERY:1,QUERY_RESULT_AVAILABLE:2,QUERY_RESULT:3,createQuery:()=>({}),getExtension:()=>({TIME_ELAPSED_EXT:4,GPU_DISJOINT_EXT:5}),getParameter:()=>false,getQuery:()=>null,beginQuery(){},endQuery(){},getQueryParameter:(q,p)=>p===2?true:2500000,deleteQuery(){deleted++;}};
 f.scene.renderer.getContext=()=>gl;const c=f.start();f.game.update();f.game.draw();c.stop();assert.equal(c.report().frames[0].gpuMs,2.5);assert.equal(deleted,1);assert.equal(c.report().gpuStatus,'available');
});

test('opt-in profiler times asynchronous screen preparation and separates ready frames',async()=>{
 const f=fixture();let resolve;
 f.player.resources={pending:new Map([['car:slow',{}]]),prepareScreen:()=>new Promise(r=>resolve=r)};
 const c=f.start();
 const task=f.player.resources.prepareScreen({}, {id:'saves-start'});
 f.player.pendingScreenEntry=true;f.game.update();f.game.draw();f.setTime(500);
 resolve();await task;await Promise.resolve();f.player.pendingScreenEntry=false;
 f.game.update();f.game.draw();f.setTime(516);f.game.update();f.game.draw();c.stop();
 const report=c.report();assert.equal(report.loads[0].durationMs,500);assert.equal(report.loads[0].screen,'saves-start');
 assert.deepEqual(report.frames[0].context.pendingResources,['car:slow']);
 assert.equal(report.readyScreens['saves-start'].averageFps,62.5);
});
