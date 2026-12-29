import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Network.enable');await page.call('Network.setCacheDisabled',{cacheDisabled:true});await page.call('Network.setBypassServiceWorker',{bypass:true});await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);




 const result=await page.evaluate(async()=>{
 const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
 await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));for(const n of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))n.style.display='none';let reactionFrame=null;
 const ghost=g.enemies.find(e=>e.creatureId==='residual');g.player.x=ghost.x-50;g.player.y=ghost.y;g.player.facing=1;g.player.vx=g.player.vy=0;g.player.onGround=true;
 const anchor=g.enemies.find(e=>e.owner===ghost);anchor.x=ghost.x+350;
 ghost.manifestAlpha=1;ghost.creatureState.phase='observe';ghost.creatureState.phaseTime=0;
 g.camera.x=ghost.x-450;g.camera.y=280;g.draw();await new Promise(r=>setTimeout(r,400));
 const original=g.input.isDown.bind(g.input);g.input.isDown=key=>key==='attack'||original(key);g.activeWeaponIndex=g.weaponSlots.findIndex(w=>w.id==='chainsaw');
 const originalHit=g.audio.hit.bind(g.audio);let impactSounds=0;g.audio.hit=()=>{impactSounds++;};const originalEffect=g.spawnEffect.bind(g),solidEffects=[];g.spawnEffect=(type,x,y,...args)=>{if(['hit','oil','splat'].includes(type)&&Math.abs(x-ghost.x)<5)solidEffects.push(type);return originalEffect(type,x,y,...args);};
 const seen=[],timeline=[];for(let i=0;i<45;i++){g.update(1/60);if(!reactionFrame&&g.player.creatureReaction?.time>=.08){g.draw();reactionFrame=g.canvas.toDataURL();}if(g.player.creatureReaction)seen.push(g.player.creatureReaction.id);timeline.push({frame:i,id:g.player.creatureReaction?.id||null,time:g.player.creatureReaction?.time||0,cooldown:g.player.intangibleMissCooldown||0});}
 g.input.isDown=()=>false;for(let i=0;i<60;i++)g.update(1/60);const released=!g.player.creatureReaction,cooldownCleared=g.player.intangibleMissCooldown===0;
 g.input.isDown=original;g.audio.hit=originalHit;g.spawnEffect=originalEffect;return {reactionFrame,timeline,released,cooldownCleared,impactSounds,solidEffects,slowTimer:ghost.slowTimer||0,seen,neutralized:ghost.creatureState.neutralized,anchorHealth:ghost.creatureState.anchor.health,errors:__creatureErrors};
 });assert(result.reactionFrame,'Rendered reaction sample');fs.writeFileSync(out+'/intangible-miss-smoke-pose.png',Buffer.from(result.reactionFrame.split(',')[1],'base64'));delete result.reactionFrame;console.log(JSON.stringify(result));fs.writeFileSync(out+'/intangible-miss-smoke.json',JSON.stringify(result,null,2));assert(result.released,'Miss follow-through ends after releasing attack');assert(result.cooldownCleared,'Miss cooldown expires');const starts=result.timeline.filter((s,i,a)=>s.id==='intangible-miss'&&(i===0||a[i-1].id!=='intangible-miss'||s.time<a[i-1].time));assert(starts.length>0);assert(starts.every((s,i)=>i===0||s.frame-starts[i-1].frame>=41),'Held attack does not restart follow-through every contact');assert(result.timeline.some(s=>s.id===null&&s.cooldown>0),'Recovery leaves a cooldown window');assert.equal(result.impactSounds,0);assert.deepEqual(result.solidEffects,[]);assert.equal(result.slowTimer,0);assert(result.seen.includes('intangible-miss'));assert(!result.neutralized);assert.equal(result.anchorHealth,3);assert.equal(result.errors.length,0);

}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
