import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);



 const result=await page.evaluate(async()=>{
 const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
 await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
 const e=g.enemies.find(e=>e.creatureId==='extinguisher'),target=g.enemies.find(e=>e.creatureId==='scroller');target.x=e.x+160;target.y=21*32-target.height/2;target.creatureState.phase='dormant';
 for(const part of Object.values(target.creatureState.components))part.heat=2;
 g.player.x=e.x-160;g.player.y=21*32-g.player.height/2-1;g.player.vx=g.player.vy=0;e.creatureState.phase='idle';e.creatureState.attack=null;e.facing=-1;
 g.update(1/60);let selected=e.creatureState.attack?{attack:e.creatureState.attack,facing:e.facing}:null,coated=false;
 for(let i=0;i<120;i++){g.player.invulnTimer=1;g.update(1/60);if(!selected&&e.creatureState.attack)selected={attack:e.creatureState.attack,facing:e.facing};coated ||= target.flameSuppression>0;}
 g.camera.x=e.x-300;g.camera.y=300;g.draw();return {selected,coated,heats:Object.fromEntries(Object.entries(target.creatureState.components).map(([id,c])=>[id,c.heat])),errors:__creatureErrors};
 });
 console.log(JSON.stringify(result));assert.equal(result.selected.attack,'suppress');assert.equal(result.selected.facing,1);assert(result.coated);assert(Object.values(result.heats).some(v=>v<.01));assert.equal(result.errors.length,0);
 await new Promise(r=>setTimeout(r,250));await page.evaluate(()=>__game.draw());const image=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/extinguisher-thermal-target.png',Buffer.from(image.data,'base64'));fs.writeFileSync(out+'/thermal-target-smoke.json',JSON.stringify(result,null,2));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
