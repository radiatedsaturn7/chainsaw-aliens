import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Network.enable');await page.call('Network.setCacheDisabled',{cacheDisabled:true});await page.call('Network.setBypassServiceWorker',{bypass:true});await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);




 const result=await page.evaluate(async()=>{
 const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js'),{beginCreatureRestraint,releaseCreatureRestraint}=await import('/src/creatures/CreatureRestraint.js'),{gameplayLocomotion}=await import('/src/characters/GameplayCharacterCatalog.js');
 g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
 await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
 const owner=g.enemies.find(e=>e.creatureId==='caretaker');g.player.x=owner.x+85;g.player.y=21*32-g.player.height/2-1;g.player.vx=g.player.vy=0;g.player.invulnTimer=3;
 for(let i=0;i<5;i++)g.update(1/60);owner.facing=1;
 const began=beginCreatureRestraint(owner,g.player,'drag'),start=g.player.x;
 for(let i=0;i<20;i++)g.update(1/60);
 const held={x:g.player.x,velocity:g.player.creatureDragVelocity,locomotion:gameplayLocomotion(g.player),brace:g.player.creatureBraceWeight,wheelAngle:owner.wheelAngle};
 g.camera.x=owner.x-200;g.camera.y=300;g.draw();
 window.__releaseDrag=()=>{releaseCreatureRestraint(g.player);for(let i=0;i<15;i++)g.update(1/60);return {velocity:g.player.creatureDragVelocity,hold:!!g.player.creatureRestraint,brace:g.player.creatureBraceWeight,locomotion:gameplayLocomotion(g.player)};};
 return {began,start,held,errors:__creatureErrors};
 });await new Promise(r=>setTimeout(r,200));await page.evaluate(()=>__game.draw());const capture=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/caretaker-drag.png',Buffer.from(capture.data,'base64'));
 result.released=await page.evaluate(()=>__releaseDrag());console.log(JSON.stringify(result));fs.writeFileSync(out+'/caretaker-drag-smoke.json',JSON.stringify(result,null,2));
 assert(result.held.wheelAngle<0);assert(result.began);assert(result.held.x<result.start);assert.equal(result.held.velocity,-18);assert.equal(result.held.locomotion,'dragged');assert.equal(result.released.hold,false);assert.equal(result.released.velocity,0);assert.equal(result.released.brace,0);assert.notEqual(result.released.locomotion,'dragged');assert.equal(result.errors.length,0);

}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
