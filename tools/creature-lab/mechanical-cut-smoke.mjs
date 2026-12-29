// Actual GameCore weapon adapters in the existing renderer; local CDP evidence.
import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';fs.mkdirSync(out,{recursive:true});
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Network.enable');await page.call('Network.setCacheDisabled',{cacheDisabled:true});await page.call('Network.setBypassServiceWorker',{bypass:true});await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});
 await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});
 await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready,'Game initialization');
 const reports=[];for(const facing of [1,-1])for(const mode of ['low','sustained','overhead']){const report=await page.evaluate(async ({mode,facing})=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));
  for(const element of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))element.style.display='none';
  const e=g.enemies.find(e=>e.creatureId==='employee');g.player.x=e.x-facing*35;e.creatureState.components.wheels.failed=true;e.creatureState.components.wheels.health=0;g.player.y=21*32-g.player.height/2-2;g.player.facing=facing;g.activeWeaponIndex=g.weaponSlots.findIndex(s=>s.id==='chainsaw');
  for(let i=0;i<5;i++)g.update(1/60);g.draw();await new Promise(r=>setTimeout(r,500));
  const {getBuiltInActorMechanicalSawSegment}=await import('/src/entities/BuiltInActorVisuals.js'),T=await import('/src/vendorBridge/three.js');
  const contactErrors=[],contactSamples=[];
  const before=structuredClone(e.creatureState.components),isDown=g.input.isDown;g.input.isDown=action=>action==='attack'||mode==='overhead'&&action==='up'||mode==='low'&&action==='down';
  for(let i=0;i<32;i++){g.player.invulnTimer=1;g.update(1/60);g.draw();
   const segment=getBuiltInActorMechanicalSawSegment(g.player),native=g.levelScene3D?.entries.get(g.player)?.native,attached=native?.attachments.get('flame-saw');
   if(!segment||!attached)throw Error('Native scene blade missing');
   const points=[.25,1.25].map(z=>attached.mesh.localToWorld(new T.Vector3(0,.075,z)));
   if(i===31)contactSamples.push({segment,points:points.map(p=>({x:p.x,y:-p.y})),root:native.root.position.toArray(),group:native.object.position.toArray()});
   contactErrors.push(Math.max(...points.map((p,i)=>Math.hypot(p.x-segment[i?'end':'start'].x,-p.y-segment[i?'end':'start'].y))));
  }
  g.input.isDown=isDown;g.camera.x=e.x-220;g.camera.y=300;g.draw();
  const {getBuiltInActorLowSawSegment}=await import('/src/entities/BuiltInActorVisuals.js');
  return {facing,contactSamples,contactErrors,before,after:e.creatureState.components,mode,weight:mode==='overhead'?g.player.mechanicalOverheadWeight:mode==='low'?g.player.mechanicalCutWeight:g.player.mechanicalSustainedWeight,segment:getBuiltInActorLowSawSegment(g.player),rects:e.componentRects(),errors:__creatureErrors};
 },{mode,facing});
 reports.push(report);console.log(JSON.stringify(report));fs.writeFileSync(out+'/mechanical-'+mode+(facing<0?'-left':'')+'-smoke.json',JSON.stringify(report,null,2));
 const shot=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/mechanical-'+mode+(facing<0?'-left':'')+'-contact.png',Buffer.from(shot.data,'base64'));
 assert.equal(report.errors.length,0);assert.equal(report.weight,1);assert(report.segment);assert(Math.max(...report.contactErrors)<.5,'Visible blade follows damage segment within half a pixel');if(mode!=='low')assert(report.after.power.health<report.before.power.health,'posed saw reaches exposed power');}

}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
