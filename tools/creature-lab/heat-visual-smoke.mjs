import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),p=await dialoguePage(target.id);
try{
 await p.call('Page.enable');await p.call('Network.enable');await p.call('Network.setCacheDisabled',{cacheDisabled:true});await p.call('Network.setBypassServiceWorker',{bypass:true});await p.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});
 await p.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});
 await p.call('Page.navigate',{url:'http://127.0.0.1:8000/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await p.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);
 const result=await p.evaluate(async()=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js'),{creatureHeatVisuals}=await import('/src/creatures/CreatureHeatVisual.js');g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));
  const all=g.enemies,rows=[];
  for(const [id,part,expected]of [['employee','cables','sparks'],['caretaker','treatment-arm','smoke'],['display','exterior','flame'],['extinguisher','nozzle',null]]){
   const e=all.find(e=>e.creatureId===id);g.enemies=[e];e.animationClock=.43;e.creatureState.phase='idle';
   const b=e.componentRects().filter(b=>b.component===part).at(-1),x=b.x+b.w/2,y=b.y+b.h/2;
   const contact=e.canReceiveFlame([{x:x-.01,y},{x:x+.01,y}],.01,{x,y});if(contact)e.damage(2,'fire');
   const sources=creatureHeatVisuals(e);g.player.x=e.x-180;g.player.y=21*32-g.player.height/2-2;g.camera.x=e.x-450;g.camera.y=280;g.draw();
   const png=g.canvas.toDataURL();e.flameSuppressedComponents=Object.fromEntries(Object.keys(e.creatureState.components).map(id=>[id,.5]));
   rows.push({id,expected,contact,sources,suppressedCount:creatureHeatVisuals(e).length,png});
  }
  return {rows,errors:__creatureErrors};
 });
 fs.writeFileSync('artifacts/creature-lab/heat-visual-browser.json',JSON.stringify({...result,rows:result.rows.map(({png,...r})=>r)},null,2));
 for(const row of result.rows){fs.writeFileSync('artifacts/creature-lab/heat-visual-'+row.id+'.png',Buffer.from(row.png.split(',')[1],'base64'));delete row.png;assert(row.contact,row.id);if(row.expected)assert(row.sources.some(s=>s.kind===row.expected),row.id);else assert.equal(row.sources.length,0,row.id);assert.equal(row.suppressedCount,0);}
 assert.equal(result.errors.length,0);console.log(JSON.stringify(result));
}finally{p.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
