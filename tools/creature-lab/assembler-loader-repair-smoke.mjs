import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);




 const result=await page.evaluate(async()=>{
 const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');
 g.enterEditor();const level=createCreatureLabLevel();level.enemies=level.enemies.filter(e=>e.type==='creature-prototype:assembler');g.applyWorldData(level);g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
 await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
 const {default:Creature}=await import('/src/creatures/CreatureEntity.js');
 const owner=g.enemies.find(e=>e.creatureId==='assembler');g.player.x=owner.x-500;g.player.y=21*32-g.player.height/2-1;
 const target=new Creature('loader',owner.x+110,owner.y);target.y=672-target.height/2;target.facing=-1;g.enemies.push(target);target.creatureState.phase='recovery';target.contactComponents=[target.componentRects().find(r=>r.component==='lift')];target.damage(100,'chainsaw');
 const initiallyFailed=target.creatureState.components.lift.failed;if(!initiallyFailed)throw Error('Repair fixture must start with a disabled lift');const start=owner.x;let workFrames=0,maxContact=0;
 for(let i=0;i<900;i++){g.update(1/60);if(owner.creatureState.attack==='assemble')workFrames++;maxContact=Math.max(maxContact,owner.repairContactTime||0);if(!target.creatureState.components['lift'].failed)break;}
 g.camera.x=owner.x-200;g.camera.y=300;g.draw();
 return {start,x:owner.x,workFrames,maxContact,repaired:!target.creatureState.components['lift'].failed,phase:owner.creatureState.phase,candidate:owner.context.creatureRepairTarget(owner),errors:__creatureErrors};
 });
 const capture=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/assembler-loader-repair-game.png',Buffer.from(capture.data,'base64'));
 console.log(JSON.stringify(result));fs.writeFileSync(out+'/assembler-loader-repair-game.json',JSON.stringify(result,null,2));
 assert(result.repaired);assert(result.workFrames>0);assert(result.maxContact>=.75);assert.equal(result.errors.length,0);

}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
