import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const creature='conduit',facing=Number(process.argv[2]||1);assert([-1,1].includes(facing));
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Network.enable');await page.call('Network.setCacheDisabled',{cacheDisabled:true});await page.call('Network.setBypassServiceWorker',{bypass:true});await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);




 const result=await page.evaluate(async({creature,facing})=>{
 const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js'),{beginCreatureRestraint,releaseCreatureRestraint}=await import('/src/creatures/CreatureRestraint.js'),{gameplayLocomotion}=await import('/src/characters/GameplayCharacterCatalog.js');
 g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
 await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
 const owner=g.enemies.find(e=>e.creatureId===creature);owner.x=owner.conduitDuct.endX;owner.conduitDuct.phase='complete';g.player.x=owner.x+facing*(owner.width/2+10);g.player.y=21*32-g.player.height/2-1;g.player.vx=g.player.vy=0;g.player.invulnTimer=3;
 for(let i=0;i<5;i++)g.update(1/60);owner.facing=facing;
 owner.creatureState.phase='anticipation';owner.creatureState.phaseTime=0;owner.creatureState.attack='constrict';owner.creatureState.events=[];owner.attackClock=0;owner.window=null;owner.facing=facing;
 const {creatureComponentRects}=await import('/src/creatures/CreatureContacts.js');
 const r=creatureComponentRects(owner.inspectionModel,owner.getModelSceneVisual(),owner.inspectionModel.attackCollision.constrict)[0];g.player.x=owner.x+facing*(owner.width/2+10);g.player.invulnTimer=0;g.player.armor=0;g.player.unlocks['cheat.ignore']=false;
 g.player.facing=-facing;
 const startY=g.player.y,startHealth=g.player.health;let hit=false,contactFrame=null,contactJoint=null;
 for(let i=0;i<100;i++){g.update(1/60);hit ||= g.player.health<startHealth;if(g.player.creatureRestraint)contactJoint=owner.inspectionModel.joints.find(j=>j.id===g.player.creatureRestraint.contactJoint)?.name;if(hit&&contactFrame===null)contactFrame=i;if(contactFrame!==null&&i-contactFrame>=6)break;}
 g.camera.x=owner.x-200;g.camera.y=300;g.draw();
 const heldFrame=g.canvas.toDataURL(),input=g.input.isDown;g.input.isDown=action=>action===(facing>0?'right':'left');let releaseFrames=0;for(;releaseFrames<100&&g.player.creatureRestraint;releaseFrames++)g.update(1/60);g.input.isDown=()=>false;for(let i=0;i<20;i++)g.update(1/60);g.input.isDown=input;
 return {creature,facing,heldFrame,released:!g.player.creatureRestraint,releaseFrames,brace:g.player.creatureBraceWeight,reason:g.player.creatureEscapeReason,contactJoint,startY,y:g.player.y,startHealth,health:g.player.health,hit,phase:owner.creatureState.phase,errors:__creatureErrors};
 },{creature,facing});
 fs.writeFileSync(out+'/'+creature+'-restraint-'+facing+'-held.png',Buffer.from(result.heldFrame.split(',')[1],'base64'));delete result.heldFrame;
 const capture=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/'+creature+'-restraint-'+facing+'-released.png',Buffer.from(capture.data,'base64'));
 console.log(JSON.stringify(result));fs.writeFileSync(out+'/'+creature+'-restraint-'+facing+'.json',JSON.stringify(result,null,2));
 assert(result.released);assert(result.releaseFrames>0&&result.releaseFrames<100);assert.equal(result.brace,0);assert(['released','pulled-free'].includes(result.reason));assert(result.hit);assert(result.contactJoint,'Constricting front assembly establishes contact');assert.equal(result.health,result.startHealth-1);assert.equal(result.errors.length,0);

}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
