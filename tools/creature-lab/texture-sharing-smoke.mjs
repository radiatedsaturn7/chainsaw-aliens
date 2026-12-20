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
 const result=await page.evaluate(async()=>{
  const {default:Creature}=await import('/src/creatures/CreatureEntity.js'),b=__renderBench;
  const a=new Creature('employee',210,180),other=new Creature('employee',430,180);a.creatureState.phase=other.creatureState.phase='idle';
  const draw=actors=>b.scene.draw(b.ctx,b.view,b.settings,actors.map(e=>e.getRenderModelSceneVisual(e===a?1:70/e.height)),0);
  draw([a,other]);await new Promise(r=>setTimeout(r,500));draw([a,other]);
  const rootA=b.scene.entries.get(a).root,rootB=b.scene.entries.get(other).root,materialA=rootA.userData.materials[2],materialB=rootB.userData.materials[2];
  const shared=materialA.map===materialB.map,independentMaterials=materialA!==materialB;let disposals=0;materialA.map.addEventListener('dispose',()=>disposals++);
  const withBoth={...b.scene.renderer.info.memory};draw([other]);const withSurvivor={...b.scene.renderer.info.memory},disposedWhileLive=disposals;
  await new Promise(r=>setTimeout(r,100));draw([other]);
  document.body.replaceChildren(b.ctx.canvas);b.ctx.canvas.id='sharingResult';b.ctx.canvas.style.width='640px';
  const png=b.ctx.canvas.toDataURL('image/png');
  draw([]);const afterRelease={...b.scene.renderer.info.memory},poolEntries=b.scene.creatureTexturePool.images.size;
  const afterFirstRelease=disposals;draw([other]);await new Promise(r=>setTimeout(r,250));draw([other]);const reloadFresh=b.scene.entries.get(other).root.userData.materials[2].map!==materialB.map;
  draw([]);const afterReloadRelease={...b.scene.renderer.info.memory};b.scene.dispose();
  return {shared,independentMaterials,withBoth,withSurvivor,disposedWhileLive,afterFirstRelease,afterRelease,poolEntries,reloadFresh,afterReloadRelease,errors:__creatureErrors,png};
 });
 fs.writeFileSync('artifacts/creature-lab/texture-sharing-survivor.png',Buffer.from(result.png.split(',')[1],'base64'));delete result.png;
 fs.writeFileSync('artifacts/creature-lab/texture-sharing-multi-actor.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 assert(result.shared);assert(result.independentMaterials);assert.equal(result.disposedWhileLive,0);assert.equal(result.afterFirstRelease,1);assert.equal(result.poolEntries,0);assert(result.reloadFresh);
 for(const memory of [result.afterRelease,result.afterReloadRelease])assert.deepEqual(memory,{geometries:0,textures:0});assert.equal(result.errors.length,0);
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
