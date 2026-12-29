import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/tools/creature-lab/index.html'});
 let ready=false;for(let i=0;i<120;i++){ready=await page.evaluate(()=>document.querySelector('#creature')?.options.length===15);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);
 const ids=await page.evaluate(async requested=>{
  const {LevelScene3D}=await import('/src/model3d/LevelScene3D.js'),{CREATURE_CATALOG}=await import('/src/creatures/CreatureCatalog.js');
  const canvas=document.createElement('canvas');canvas.width=640;canvas.height=360;
  window.__renderBench={scene:new LevelScene3D(),ctx:canvas.getContext('2d'),view:{x:0,y:0,width:640,height:360},settings:{perspective:false,light:1,background:'#151515'}};
  const ids=requested.length?requested:Object.keys(CREATURE_CATALOG);if(ids.some(id=>!CREATURE_CATALOG[id]))throw Error('Unknown creature');return ids;
 },process.argv.slice(2));
 const results=[];
 for(const id of ids){
  const result=await page.evaluate(async id=>{
   const {default:Creature}=await import('/src/creatures/CreatureEntity.js'),b=__renderBench,setupStart=performance.now(),e=new Creature(id,320,180),entitySetupMs=performance.now()-setupStart;e.manifestAlpha=1;e.creatureState.phase='idle';
   const rows=[],roots=new Map();
   for(const pixels of [220,140,70]){
    e.renderLod=undefined;const start=performance.now(),p=e.getRenderModelSceneVisual(pixels/e.height);b.scene.draw(b.ctx,b.view,b.settings,[p],0);const firstDrawMs=performance.now()-start;
    await new Promise(r=>setTimeout(r,250));
    const samples=[];for(let i=0;i<8;i++){e.animationClock=i/60;const t=performance.now();b.scene.draw(b.ctx,b.view,b.settings,[e.getRenderModelSceneVisual(pixels/e.height)],i/60);samples.push(performance.now()-t);}
    const entry=b.scene.entries.get(e);roots.set(e.renderLod,entry.root);const info=b.scene.renderer.info;samples.sort((a,b)=>a-b);
    rows.push({lod:e.renderLod,firstDrawMs,medianSubmissionMs:samples[4],maxSubmissionMs:samples.at(-1),triangles:info.render.triangles,drawCalls:info.render.calls,gpuRig:!!entry.root.userData.gpuRig,memory:{...info.memory}});
   }
   const memoryBefore={...b.scene.renderer.info.memory},switches=[];
   for(let pass=0;pass<3;pass++)for(const pixels of [220,140,70]){
    e.renderLod=undefined;e.animationClock+=.1;const start=performance.now();b.scene.draw(b.ctx,b.view,b.settings,[e.getRenderModelSceneVisual(pixels/e.height)],e.animationClock);
    switches.push({lod:e.renderLod,submissionMs:performance.now()-start,reused:b.scene.entries.get(e).root===roots.get(e.renderLod),triangles:b.scene.renderer.info.render.triangles});
   }
   const memoryAfter={...b.scene.renderer.info.memory};
   b.scene.draw(b.ctx,b.view,b.settings,[],0);
   return {id,entitySetupMs,rows,switches,memoryBefore,memoryAfter,afterRelease:{...b.scene.renderer.info.memory},errors:__creatureErrors};
  },id);
  assert.equal(result.errors.length,0);assert.deepEqual(result.memoryAfter,result.memoryBefore);for(const step of result.switches){assert(step.reused);assert.equal(step.triangles,result.rows[step.lod].triangles);}assert.equal(result.afterRelease.geometries,0);assert.equal(result.afterRelease.textures,0);for(const row of result.rows)assert(row.gpuRig);
  results.push(result);console.log(id+': '+result.rows.map(r=>r.triangles).join('/')+' triangles; released geometries '+result.afterRelease.geometries);
 }
 const report={scope:'Isolated creature draws, 640x360 orthographic, eight CPU submission samples after warmup per LOD. Not GPU elapsed time, whole-game FPS or target-mobile acceptance.',results};
 fs.writeFileSync(process.env.CREATURE_RENDER_REPORT||'artifacts/creature-lab/render-performance.json',JSON.stringify(report,null,2));
 await page.evaluate(()=>__renderBench.scene.dispose());
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
