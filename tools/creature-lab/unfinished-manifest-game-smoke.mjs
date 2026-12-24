import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);




 const result=await page.evaluate(async()=>{
 const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');
 g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
 await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
 const owner=g.enemies.find(e=>e.creatureId==='unfinished');g.player.x=owner.x+200;g.player.y=21*32-g.player.height/2-1;g.player.invulnTimer=100;
 window.__unfinishedOwner=owner;for(let i=0;i<20;i++)g.update(1/60);
 g.camera.x=owner.x-200;g.camera.y=300;g.draw();
 return {phase:owner.creatureState.phase,clip:owner.getModelSceneVisual()?.model.clip,alpha:owner.manifestAlpha,observations:owner.creatureState.encounter.observations,errors:__creatureErrors};
 });
 await new Promise(r=>setTimeout(r,300));await page.evaluate(()=>__game.draw());
 const capture=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/unfinished-manifest-game.png',Buffer.from(capture.data,'base64'));
 result.after=await page.evaluate(()=>{const g=__game,e=__unfinishedOwner;g.player.x=e.x+40;for(let i=0;i<660;i++)g.update(1/60);return {phase:e.creatureState.phase,alpha:e.manifestAlpha,observations:e.creatureState.encounter.observations,window:e.window,errors:__creatureErrors};});
 console.log(JSON.stringify(result));fs.writeFileSync(out+'/unfinished-manifest-game.json',JSON.stringify(result,null,2));
 assert.equal(result.phase,'observe');assert.equal(result.clip,'activation');assert(result.alpha>0);assert.equal(result.after.phase,'dormant');assert.equal(result.after.alpha,0);assert.equal(result.after.observations,1);assert.equal(result.after.window,null);assert.equal(result.after.errors.length,0);

}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
