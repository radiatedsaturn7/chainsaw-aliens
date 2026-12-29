// WIP gameplay integration capture, not production/mobile performance acceptance.
import fs from 'node:fs';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL ||= 'http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:4190';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
const dir='artifacts/creature-lab';fs.mkdirSync(dir,{recursive:true});
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});
 await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});
 const navigation=await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});if(navigation.errorText)throw Error(navigation.errorText);
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}if(!ready)throw Error('Game did not initialize');
 const result=await page.evaluate(async()=>{
  const {createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');const g=window.__game;g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;g.activeWeaponIndex=0;g.player.flameMode=false;
  for(let i=0;i<90;i++)g.update(1/60);
  const creatures=g.enemies.filter(e=>e.creatureState);const result={state:g.state,weapons:g.weaponSlots.map(w=>w.id),creatures:creatures.map(e=>({id:e.creatureId,x:e.x,y:e.y,phase:e.creatureState.phase,model:e.modelRef})),errors:window.__creatureErrors};
  const demolisher=creatures.find(e=>e.creatureId==='demolisher');if(!demolisher)throw Error('Missing prototype actors');
  g.player.x=demolisher.x-90;g.player.y=21*32-g.player.height/2-2;g.player.health=g.player.maxHealth;g.camera.x=demolisher.x-400;g.camera.y=280;
  demolisher.creatureState.phase='idle';await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));g.draw();await new Promise(r=>setTimeout(r,500));g.draw();
  for(const e of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))e.style.display='none';
  return result;
 });
 const screenshot=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(dir+'/gameplay-wip.png',Buffer.from(screenshot.data,'base64'));
 fs.writeFileSync(dir+'/runtime-smoke.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 const recording=await page.evaluate(async()=>{
  const g=__game,canvas=document.getElementById('game');if(!canvas.captureStream||typeof MediaRecorder==='undefined')return null;
  const stream=canvas.captureStream(30),chunks=[],recorder=new MediaRecorder(stream,{mimeType:'video/webm'});recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};const stopped=new Promise(r=>recorder.onstop=r);recorder.start();
  for(let i=0;i<120;i++){g.player.invulnTimer=1;g.update(1/30);g.draw();await new Promise(r=>setTimeout(r,34));}
  recorder.stop();await stopped;for(const track of stream.getTracks())track.stop();const blob=new Blob(chunks,{type:'video/webm'});return await new Promise(r=>{const reader=new FileReader();reader.onload=()=>r(reader.result);reader.readAsDataURL(blob);});
 });if(recording)fs.writeFileSync(dir+'/gameplay-wip.webm',Buffer.from(recording.split(',')[1],'base64'));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
