import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';fs.mkdirSync(out,{recursive:true});
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});
 await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});
 await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);
 const ids=await page.evaluate(async()=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));
  for(const e of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))e.style.display='none';
  return g.enemies.filter(e=>e.creatureId).map(e=>e.creatureId);
 });assert.equal(ids.length,15);const report=[];
 for(const id of ids){
  const item=await page.evaluate(id=>{
   const g=__game,e=g.enemies.find(e=>e.creatureId===id);g.player.x=e.x-190;g.player.y=21*32-g.player.height/2-2;g.player.vx=g.player.vy=0;
   for(let i=0;i<120;i++){g.player.invulnTimer=1;g.update(1/60);}
   g.camera.x=e.x-500;g.camera.y=240;g.draw();
   return {id,phase:e.creatureState.phase,clip:e.getModelSceneVisual()?.model.clip,triangles:e.inspectionModel.faces.length,joints:e.inspectionModel.joints.length,componentBoxes:e.componentRects().length,x:e.x,y:e.y,errors:__creatureErrors};
  },id);report.push(item);console.log(JSON.stringify(item));assert.equal(item.errors.length,0);assert(Number.isFinite(item.y));
  await new Promise(r=>setTimeout(r,150));await page.evaluate(()=>__game.draw());
  const shot=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`${out}/roster-${id}.png`,Buffer.from(shot.data,'base64'));
 }
 fs.writeFileSync(out+'/roster-smoke.json',JSON.stringify(report,null,2));
 if(process.env.RECORD_ROSTER==='1'){
  const recording=await page.evaluate(async()=>{
   const g=__game,canvas=document.getElementById('game'),stream=canvas.captureStream(20),chunks=[],recorder=new MediaRecorder(stream,{mimeType:'video/webm'});
   recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};const stopped=new Promise(r=>recorder.onstop=r);recorder.start();
   for(const e of g.enemies.filter(e=>e.creatureId)){
    g.player.x=e.x-70;g.player.y=21*32-g.player.height/2-2;g.player.vx=g.player.vy=0;e.disturbance=1;
    for(let i=0;i<50;i++){g.player.invulnTimer=1;g.update(.05);g.camera.x=e.x-500;g.camera.y=240;g.draw();const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.font='20px system-ui';ctx.fillText(e.creatureDefinition.name+' — WIP',25,110);await new Promise(r=>setTimeout(r,50));}
   }
   recorder.stop();await stopped;stream.getTracks().forEach(t=>t.stop());return await new Promise(r=>{const reader=new FileReader();reader.onload=()=>r(reader.result);reader.readAsDataURL(new Blob(chunks,{type:'video/webm'}));});
  });fs.writeFileSync(out+'/roster-wip.webm',Buffer.from(recording.split(',')[1],'base64'));
 }
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
