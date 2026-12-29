import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9239';const out='artifacts/lab-environment';fs.mkdirSync(out,{recursive:true});
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Network.enable');await page.call('Network.setCacheDisabled',{cacheDisabled:true});await page.call('Network.setBypassServiceWorker',{bypass:true});await page.call('Emulation.setDeviceMetricsOverride',{width:1280,height:800,deviceScaleFactor:1,mobile:false});
 await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.labErrors=[];window.addEventListener("error",e=>labErrors.push(e.message));'});
 await page.call('Page.navigate',{url:'http://127.0.0.1:8000/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready,await page.evaluate(()=>labErrors));
 const setup=await page.evaluate(async()=>{
  const g=__game,{createCombatTestLevel}=await import('/src/combat/CombatTestArena.js'),{prepareNativeCharacter}=await import('/src/characters/NativeGameplayCharacters.js');
  const level=createCombatTestLevel();level.combatTest.enabled=false;level.enemies=level.enemies.filter(e=>e.type==='friendly-companion');
  g.enterEditor();g.applyWorldData(level);g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;g.player.x=490;g.player.y=655;g.player.onGround=true;
  await Promise.all([prepareNativeCharacter('Rob Lab Coat'),prepareNativeCharacter('Cait Winter')]);
  for(let i=0;i<3;i++){g.update(1/60);g.draw();await new Promise(r=>setTimeout(r,100));}
  return {errors:labErrors,settings:g.world.scene3d,decals:g.world.decals.length};
 });assert.deepEqual(setup.errors,[]);console.log(JSON.stringify(setup));
 for(const [name,x]of [['core',490],['mound',1010],['ramps',1330]]){
  const image=await page.evaluate(async x=>{const g=__game;g.player.x=x;g.player.y=x>1200?591:655;g.player.onGround=true;g.player.vy=0;g.camera.x=Math.max(0,x-g.camera.width/2);for(let i=0;i<3;i++)g.update(1/60);g.draw();await new Promise(r=>setTimeout(r,300));g.draw();return g.canvas.toDataURL();},x);
  fs.writeFileSync(out+'/'+name+'.png',Buffer.from(image.split(',')[1],'base64'));
 }
 const editorChecks=await page.evaluate(()=>{
  const g=__game;g.enterEditor();const e=g.editor;e.persistAutosave=()=>{};
  const count=g.world.decals.length;e.addLabScenery('pipe');const added=g.world.decals.length;e.undo();const undone=g.world.decals.length;e.redo();const redone=g.world.decals.length;
  const saved=JSON.parse(JSON.stringify(g.buildWorldData()));g.applyWorldData(saved);
  e.paintLabRamp('^');const ramp=e.tileType.char;
  return {count,added,undone,redone,ramp,fullColor:g.world.scene3d.fullColor,depth:g.world.decals.at(-1).depth,actions:e.getScene3DMenuItems().map(i=>i.id)};
 });assert.equal(editorChecks.added,editorChecks.count+1);assert.equal(editorChecks.undone,editorChecks.count);assert.equal(editorChecks.redone,editorChecks.count+1);assert.equal(editorChecks.ramp,'^');assert(editorChecks.fullColor&&editorChecks.depth>0);
 const layouts=[];
 for(const [mode,w,h,mobile]of [['desktop',1280,800,false],['portrait',390,844,true],['landscape',844,390,true]]){
  const result=await page.evaluate(({mode,w,h,mobile})=>{const g=__game,e=g.editor;g.canvas.width=w;g.canvas.height=h;g.inputMode=mobile?'mobile':'keyboard';g.setViewport({width:w,height:h,scale:1,dpr:1,isMobile:mobile});e.setPanelTab('graphics');e.drawer.open=true;e.camera.x=200;e.camera.y=250;g.draw();const buttons=e.uiButtons.map(b=>({x:b.x,y:b.y,w:b.w,h:b.h,tooltip:b.tooltip}));return {image:g.canvas.toDataURL(),mode:e.activeViewportMode,buttons,zoom:e.zoomSlider.bounds,joystick:{x:e.panJoystick.center.x,y:e.panJoystick.center.y},scroll:e.panelScrollMax.graphics};},{mode,w,h,mobile});
  fs.writeFileSync(out+'/editor-'+mode+'.png',Buffer.from(result.image.split(',')[1],'base64'));delete result.image;layouts.push(result);
  assert.equal(result.mode,mode==='landscape'?'landscape-touch':mode);
  if(mode==='portrait'){assert(result.buttons.some(b=>b.tooltip==='Undo'));assert(result.buttons.some(b=>b.tooltip==='Redo'));assert(result.buttons.some(b=>b.tooltip==='Start playtest from spawn'));assert(result.joystick.y<h);const workspace=await page.evaluate(()=>{const g=__game,e=g.editor;e.drawer.open=false;g.draw();return {image:g.canvas.toDataURL(),zoom:e.zoomSlider.bounds};});fs.writeFileSync(out+'/editor-portrait-workspace.png',Buffer.from(workspace.image.split(',')[1],'base64'));assert(workspace.zoom.w>0);}
 }
 fs.writeFileSync(out+'/editor-checks.json',JSON.stringify({editorChecks,layouts},null,2));
 const errors=await page.evaluate(()=>labErrors);assert.deepEqual(errors,[]);fs.writeFileSync(out+'/review.json',JSON.stringify(setup,null,2));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
