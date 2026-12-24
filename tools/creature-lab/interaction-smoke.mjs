// Actual GameCore weapon adapters in the existing renderer; local CDP evidence.
import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';fs.mkdirSync(out,{recursive:true});
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});
 await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});
 await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready,'Game initialization');
 const report=await page.evaluate(async()=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));
  for(const element of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))element.style.display='none';
  const w=g.enemies.find(e=>e.creatureId==='watcher');g.player.x=w.x-145;g.player.y=21*32-g.player.height/2-2;const start=w.x;
  for(let i=0;i<600;i++){g.player.invulnTimer=1;g.update(1/60);}
  const pathMovement={start,end:w.x,path:w.watcherMotion.path,rotation:w.getModelSceneVisual().model.rotation};
  // Place Rob under the mount, hold the same upward aim + B input used in game.
  g.player.x=w.x;g.player.y=21*32-g.player.height/2-2;g.player.aimX=0;g.player.aimY=-1;g.activeWeaponIndex=g.weaponSlots.findIndex(s=>s.id==='flamethrower');
  const isDown=g.input.isDown;g.input.isDown=action=>action==='attack'||action==='up';
  for(let i=0;i<240&&!w.creatureState.components.optics.failed;i++){g.player.invulnTimer=1;g.update(1/60);g.draw();}
  g.input.isDown=isDown;
  for(let i=0;i<120;i++){g.player.invulnTimer=1;g.update(1/60);}
  g.camera.x=w.x-450;g.camera.y=280;g.draw();
  return {pathMovement,watcher:{optics:w.creatureState.components.optics,posture:w.creatureState.posture,y:w.y,gravity:w.gravity,hang:w.watcherMotion.hang},gpuActors:[...g.levelScene3D.entries.values()].filter(e=>e.root?.userData.gpuRig).length,watcherGpu:!!g.levelScene3D.entries.get(w)?.root?.userData.gpuRig,errors:__creatureErrors};
 });
 fs.writeFileSync(out+'/watcher-interaction.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
 const shot=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/watcher-overheated.png',Buffer.from(shot.data,'base64'));
 assert(report.watcher.optics.failed,'Upward flame must overheat actual Watcher optics');assert.equal(report.watcher.posture,'grounded');assert.equal(report.watcher.hang,0);assert(report.watcherGpu);assert.equal(report.errors.length,0);
 const anchor=await page.evaluate(()=>{
  const g=__game,r=g.enemies.find(e=>e.creatureId==='residual'),a=g.enemies.find(e=>e.owner===r);
  const anchorCues=[],playCue=g.audio.creatureCue;g.audio.creatureCue=function(kind,cue,options){if(kind==='residual'&&cue.startsWith('anchor-'))anchorCues.push({cue,options,expectedPan:Math.max(-1,Math.min(1,(a.x-g.player.x)/450))});return playCue.call(this,kind,cue,options);};
  g.player.x=a.x-50;g.player.y=21*32-g.player.height/2-2;g.player.facing=1;g.player.aimX=1;g.player.aimY=0;g.activeWeaponIndex=g.weaponSlots.findIndex(s=>s.id==='flamethrower');
  const isDown=g.input.isDown;g.input.isDown=action=>action==='attack';for(let i=0;i<45;i++){g.player.invulnTimer=1;g.update(1/60);}g.input.isDown=isDown;
  const revealed=r.creatureState.anchor.revealedFor>0,aliveAfterFlame=!r.creatureState.neutralized;
  g.activeWeaponIndex=g.weaponSlots.findIndex(s=>s.id==='chainsaw');g.player.x=a.x-22;g.player.y=a.y;g.player.facing=1;
  for(let i=0;i<3;i++)g.handleAttack({allowDash:false});
  g.update(.016);g.camera.x=a.x-450;g.camera.y=280;g.draw();
  g.audio.creatureCue=playCue;return {anchorCues,revealed,aliveAfterFlame,neutralized:r.creatureState.neutralized,terminalModel:a.getModelSceneVisual().model.ref,terminalHealth:a.health,errors:__creatureErrors};
 });console.log(JSON.stringify(anchor));fs.writeFileSync(out+'/anchor-interaction.json',JSON.stringify(anchor,null,2));const terminal=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/residual-terminal.png',Buffer.from(terminal.data,'base64'));
 assert.equal(anchor.anchorCues.filter(c=>c.cue==='anchor-revealed').length,1);assert.equal(anchor.anchorCues.filter(c=>c.cue==='anchor-neutralized').length,1);for(const c of anchor.anchorCues)assert.equal(c.options.pan,c.expectedPan);
 assert(anchor.revealed);assert(anchor.aliveAfterFlame);assert(anchor.neutralized);assert.equal(anchor.errors.length,0);
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
