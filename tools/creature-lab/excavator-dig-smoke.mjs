import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);



 const result=await page.evaluate(async()=>{
 const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
 await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
 const e=g.enemies.find(e=>e.creatureId==='excavator'),wall=g.world.data.creatureLab.structures.find(s=>s.id==='excavator-barrier');
 g.player.x=94*32+180;g.player.y=21*32-g.player.height/2-1;g.player.vx=g.player.vy=0;
 const original=g.input.isDown.bind(g.input);g.input.isDown=action=>action==='attack'||original(action);g.activeWeaponIndex=g.weaponSlots.findIndex(s=>s.id==='chainsaw');
 const before=e.x,phases=[],trace=[];
 for(let i=0;i<720;i++){g.player.invulnTimer=1;g.update(1/60);if(i%30===0)trace.push({x:e.x,phase:e.creatureState.phase,attack:e.creatureState.attack,destroyed:wall.destroyed});if(!phases.includes(e.creatureState.phase))phases.push(e.creatureState.phase);}
 g.input.isDown=original;g.camera.x=e.x-250;g.camera.y=300;g.draw();
 return {before,after:e.x,destroyed:!!wall.destroyed,floor:g.world.getTile(94,21),phases,trace,errors:__creatureErrors};
 });
 await new Promise(r=>setTimeout(r,300));await page.evaluate(()=>__game.draw());
 const capture=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/excavator-dig.png',Buffer.from(capture.data,'base64'));
 console.log(JSON.stringify(result));fs.writeFileSync(out+'/excavator-dig-smoke.json',JSON.stringify(result,null,2));
 assert(result.destroyed,'Excavator must open its authored barrier');assert(result.after>94*32,'Excavator must cross the opened passage');assert.equal(result.floor,'#');assert.equal(result.errors.length,0);
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
