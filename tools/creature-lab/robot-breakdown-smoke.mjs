import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Network.enable');await page.call('Network.setCacheDisabled',{cacheDisabled:true});await page.call('Network.setBypassServiceWorker',{bypass:true});await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);




 const result=await page.evaluate(async()=>{
 const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');const level=createCreatureLabLevel();level.enemies=level.enemies.filter(e=>e.type==='creature-prototype:assembler');
 g.enterEditor();g.applyWorldData(level);g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
 await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));
 for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
 const e=g.enemies.find(e=>e.creatureId==='assembler');g.player.x=e.x-100;g.player.y=21*32-g.player.height/2-1;g.player.invulnTimer=3;
 for(let i=0;i<10;i++)g.update(1/60);g.camera.x=e.x-450;g.camera.y=280;g.draw();await new Promise(r=>setTimeout(r,1500));g.draw();
 const sounds=[],cue=g.audio.creatureCue;g.audio.creatureCue=function(id,c,...rest){sounds.push(c);return cue?.call(this,id,c,...rest);};
 for(const part of ['arm-left','arm-right','core']){e.creatureState.phase='recovery';e.lastPlayer=g.player;e.contactComponents=[e.componentRects().find(r=>r.component===part)];e.lastContact=null;e.damage(100,'chainsaw');}
 g.player.invulnTimer=0;g.player.armor=0;g.player.unlocks['cheat.ignore']=false;
 const startHealth=g.player.health,frames=[],counts=[];
 for(let i=0;i<120;i++){g.update(1/60);g.camera.x=e.x-450;g.camera.y=280;
 if([1,17,38,62,115].includes(i)){g.draw();frames.push({frame:i,image:g.canvas.toDataURL()});counts.push({frame:i,sequences:g.effects.filter(f=>f.type==='robot-breakdown').length,bursts:g.effects.find(f=>f.type==='robot-breakdown')?.breakdown.bursts.length||0});}}
 for(let i=0;i<180;i++)g.update(1/60);
 const corpseVisible=g.shouldKeepDeadEnemyVisible(e);g.draw();frames.push({frame:300,image:g.canvas.toDataURL()});
 return {corpseVisible,dead:e.dead,blendCaptured:!!e.robotShutdownStart,counts,frames,sounds,startHealth,endHealth:g.player.health,errors:__creatureErrors};
 });
 for(const frame of result.frames)fs.writeFileSync(out+'/robot-breakdown-'+frame.frame+'.png',Buffer.from(frame.image.split(',')[1],'base64'));delete result.frames;
 fs.writeFileSync(out+'/robot-breakdown-game.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 assert(result.dead&&result.blendCaptured);assert.equal(result.corpseVisible,false);assert.equal(result.sounds.filter(c=>c==='robot-burst').length,4);assert.equal(result.sounds.filter(c=>c==='defeated').length,1);assert.equal(result.startHealth,result.endHealth);assert.equal(result.counts.at(-1).sequences,0);assert.equal(result.errors.length,0);
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
