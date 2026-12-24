import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);



 const results=[];
 for(const id of ['residual','unfinished']){
  const result=await page.evaluate(async id=>{
   const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js'),{isCreatureMachineInterrupted}=await import('/src/creatures/CreatureMachinery.js');g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
   await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
   const e=g.enemies.find(e=>e.creatureId===id),target=g.world.data.creatureLab.machines.find(m=>m.creatures.includes(id)),p=g.elevatorPlatforms.find(p=>p.authoredTileX===target.x);
   g.player.x=e.x+150;g.player.y=21*32-g.player.height/2-1;g.player.vx=g.player.vy=0;e.creatureState.phase='observe';e.creatureState.phaseTime=0;
   const before=p.y;for(let i=0;i<12;i++)g.update(1/60);const movingBefore=p.y!==before;
   e.creatureState.phase='observe';e.creatureState.phaseTime=6;g.update(1/60);const interrupted=isCreatureMachineInterrupted(g.world,p),stoppedY=p.y;
   for(let i=0;i<60;i++)g.update(1/60);const stationary=p.y===stoppedY;
   g.camera.x=e.x-200;g.camera.y=240;g.draw();window.__machineProbe={p,stoppedY};return {id,movingBefore,interrupted,stationary,errors:__creatureErrors};
  },id);assert(result.movingBefore);assert(result.interrupted);assert(result.stationary);assert.equal(result.errors.length,0);
  await new Promise(r=>setTimeout(r,200));await page.evaluate(()=>__game.draw());const image=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/'+id+'-machine.png',Buffer.from(image.data,'base64'));
  const resumed=await page.evaluate(()=>{for(let i=0;i<110;i++)__game.update(1/60);return __machineProbe.p.y!==__machineProbe.stoppedY;});assert(resumed);results.push({...result,resumed});
 }
 console.log(JSON.stringify(results));fs.writeFileSync(out+'/machinery-smoke.json',JSON.stringify(results,null,2));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
