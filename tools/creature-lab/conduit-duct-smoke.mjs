import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);




 const result=await page.evaluate(async()=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');
  const level=createCreatureLabLevel();level.enemies=level.enemies.filter(e=>e.type==='creature-prototype:conduit');
  g.enterEditor();g.applyWorldData(level);g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  const e=g.enemies.find(e=>e.creatureId==='conduit'),route=level.creatureLab.ductPaths[0];
  g.player.x=route.endX+100;g.player.y=672;g.player.invulnTimer=100;
  await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));
  for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
  const samples=[],images=[],attacks=[];
  const draw=()=>{g.camera.x=route.startX-260;g.camera.y=280;g.draw();};
  draw();await new Promise(r=>setTimeout(r,400));

  for(let i=0;i<900;i++){
   g.update(1/60);
   if(e.creatureState.phase==='active'&&!attacks.includes(e.creatureState.attack))attacks.push(e.creatureState.attack);
   if(i%120===0)samples.push({x:e.x,y:e.y,phase:e.conduitDuct?.phase,moving:e.moving});
   if([30,240,490,760].includes(i)){draw();await new Promise(r=>setTimeout(r,300));draw();images.push({frame:i,data:g.canvas.toDataURL('image/png')});}
  }
  return {images,attacks,route,samples,phase:e.conduitDuct?.phase,x:e.x,y:e.y,errors:__creatureErrors};
 });
 for(const image of result.images)fs.writeFileSync(out+'/conduit-duct-'+image.frame+'.png',Buffer.from(image.data.split(',')[1],'base64'));delete result.images;
 console.log(JSON.stringify(result));fs.writeFileSync(out+'/conduit-duct-game.json',JSON.stringify(result,null,2));
 assert.ok(result.attacks.length>0,'Combat resumes after emerging');assert.equal(result.phase,'complete');assert.ok(result.samples.some(s=>s.phase==='travelling'&&s.moving));assert.ok(result.samples.every(s=>Number.isFinite(s.x)&&Number.isFinite(s.y)));assert.equal(result.errors.length,0);

}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
