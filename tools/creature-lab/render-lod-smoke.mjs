import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);



 const result=await page.evaluate(async()=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');
  g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));
  for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
  const e=g.enemies.find(e=>e.creatureId==='employee');g.player.x=e.x+140;g.player.y=e.y;
  g.camera.x=e.x-180;g.camera.y=300;g.draw();
  const entry=g.levelScene3D.entries.get(e),triangles=m=>m.faces.reduce((n,f)=>n+f.vertices.length-2,0);
  return {lod:e.renderLod,fullTriangles:triangles(e.inspectionModel),renderedTriangles:triangles(entry.model),offscreenBuilt:g.enemies.filter(other=>other!==e&&other.renderLod!==undefined).map(other=>other.creatureId),errors:__creatureErrors};
 });
 assert.equal(result.errors.length,0);assert.equal(result.lod,2);assert.equal(result.fullTriangles,17940);assert.equal(result.renderedTriangles,5436);
 await new Promise(r=>setTimeout(r,300));await page.evaluate(()=>__game.draw());
 const image=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/employee-runtime-lod.png',Buffer.from(image.data,'base64'));
 fs.writeFileSync(out+'/creature-render-lod-game.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
