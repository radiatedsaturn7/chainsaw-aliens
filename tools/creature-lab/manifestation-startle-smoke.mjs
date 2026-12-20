import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Network.enable');await page.call('Network.setCacheDisabled',{cacheDisabled:true});await page.call('Network.setBypassServiceWorker',{bypass:true});await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);




 const result=await page.evaluate(async()=>{
 const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
 await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));for(const n of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))n.style.display='none';let reactionFrame=null;
 const ghost=g.enemies.find(e=>e.creatureId==='residual');g.player.x=ghost.x-120;g.player.y=ghost.y;g.player.facing=1;g.player.vx=g.player.vy=0;g.player.onGround=true;
 ghost.manifestAlpha=0;ghost.creatureState.phase='idle';ghost.creatureState.phaseTime=0;
 g.camera.x=ghost.x-450;g.camera.y=280;g.draw();await new Promise(r=>setTimeout(r,400));
 const seen=[];for(let i=0;i<20;i++){g.update(1/60);if(!reactionFrame&&g.player.creatureReaction?.time>=.08){g.draw();reactionFrame=g.canvas.toDataURL();}if(g.player.creatureReaction)seen.push({reaction:g.player.creatureReaction.id,alpha:ghost.manifestAlpha});}
 const before={x:g.player.x,health:g.player.health};const original=g.input.isDown.bind(g.input);g.input.isDown=key=>key==='attack'||original(key);g.update(1/60);g.update(1/60);g.input.isDown=original;
 return {reactionFrame,seen,before,after:{x:g.player.x,health:g.player.health},afterAttack:g.player.creatureReaction?.id||null,errors:__creatureErrors};
 });assert(result.reactionFrame,'Rendered reaction sample');fs.writeFileSync(out+'/manifestation-startle-smoke-pose.png',Buffer.from(result.reactionFrame.split(',')[1],'base64'));delete result.reactionFrame;console.log(JSON.stringify(result));fs.writeFileSync(out+'/manifestation-startle-smoke.json',JSON.stringify(result,null,2));assert(result.seen.some(e=>e.reaction==='startled'&&e.alpha>=.25));assert.notEqual(result.afterAttack,'startled');assert.equal(result.before.health,result.after.health);assert.equal(result.errors.length,0);

}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
