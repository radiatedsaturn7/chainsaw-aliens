import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1000,height:700,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);
 await page.evaluate(async()=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
  window.__trackOwner=g.enemies.find(e=>e.creatureId==='extinguisher');const e=__trackOwner;e.creatureState.phase='idle';e.creatureState.attack=null;
  g.player.x=e.x+280;g.player.y=21*32-g.player.height/2-1;g.player.vx=g.player.vy=0;
  window.__trackFrame=(steps=0)=>{for(let i=0;i<steps;i++)g.update(1/60);g.camera.x=e.x-260;g.camera.y=300;g.draw();const visual=e.getModelSceneVisual(),joint=e.inspectionModel.joints.find(j=>j.name==='treadL0');return {x:e.x,facing:e.facing,travel:e.trackTravel||0,clip:visual.model.clip,shoe:visual.pose[joint.id],errors:__creatureErrors.slice()};};__trackFrame();
 });
 await new Promise(r=>setTimeout(r,350));const frames=[];
 for(let i=0;i<4;i++){
  frames.push(await page.evaluate(n=>__trackFrame(n),i?20:0));await new Promise(r=>setTimeout(r,100));
  const capture=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`${out}/extinguisher-travel-${i}.png`,Buffer.from(capture.data,'base64'));
 }
 assert(frames.at(-1).x>frames[0].x+20,'actual AI should advance');assert.notDeepEqual(frames[0].shoe,frames.at(-1).shoe);
 await page.evaluate(()=>{__game.player.x=__trackOwner.x-280;});const turn=await page.evaluate(()=>__trackFrame(30));assert.equal(turn.facing,-1);assert(turn.x<frames.at(-1).x);
 const blocked=await page.evaluate(async()=>{const {moveCreature}=await import('/src/creatures/RosterMotion.js'),e=__trackOwner,before={x:e.x,travel:e.trackTravel};moveCreature(e,-20,{creaturePositionClear:()=>false});return {before,after:{x:e.x,travel:e.trackTravel}};});assert.deepEqual(blocked.before,blocked.after);
 assert(frames.every(f=>!f.errors.length)&&!turn.errors.length);
 const damaged=await page.evaluate(()=>{
  const e=__trackOwner,g=__game;e.creatureState.phase='recovery';e.creatureState.phaseTime=0;
  const box=e.componentRects().find(r=>r.component==='joints');e.lastPlayer=g.player;e.contactComponents=[box];e.lastContact=null;e.damage(2,'chainsaw');
  e.creatureState.phase='idle';e.creatureState.attack=null;g.player.x=e.x+280;
  const start=e.x,frame=__trackFrame(30);return {health:e.creatureState.components.joints.health,failed:e.creatureState.components.joints.failed,travel:e.x-start,frame};
 });
 assert(damaged.health>0&&damaged.health<4&&!damaged.failed);assert(damaged.travel>0&&damaged.travel<16);assert.equal(damaged.frame.clip,'damaged-locomotion');
 const recording=await page.evaluate(async()=>{
  const e=__trackOwner,g=__game;g.player.x=e.x+280;e.creatureState.phase='idle';e.creatureState.attack=null;
  const stream=document.querySelector('#game').captureStream(30),chunks=[],recorder=new MediaRecorder(stream,{mimeType:'video/webm'});
  const stopped=new Promise(resolve=>recorder.onstop=resolve);recorder.ondataavailable=event=>{if(event.data.size)chunks.push(event.data);};recorder.start();
  try{for(let i=0;i<120;i++){if(i===60)g.player.x=e.x-280;__trackFrame(1);await new Promise(r=>setTimeout(r,17));}}
  finally{recorder.stop();await stopped;stream.getTracks().forEach(track=>track.stop());}
  return await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.readAsDataURL(new Blob(chunks,{type:'video/webm'}));});
 });
 assert(recording.length>1000);fs.writeFileSync(`${out}/extinguisher-travel-game.webm`,Buffer.from(recording,'base64'));
 const result={frames,turn,blocked,damaged};fs.writeFileSync(`${out}/extinguisher-travel-game.json`,JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
