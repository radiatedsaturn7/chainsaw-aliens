import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);




 const result=await page.evaluate(async()=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');
  const level=createCreatureLabLevel();level.enemies=level.enemies.filter(e=>e.type==='creature-prototype:extinguisher');
  level.enemies.push({type:'creature-prototype:employee',x:level.enemies[0].x+4,y:19,respawnOnRoomEntry:false});
  g.enterEditor();g.applyWorldData(level);g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  const source=g.enemies.find(e=>e.creatureId==='extinguisher'),target=g.enemies.find(e=>e.creatureId==='employee');
  g.player.x=source.x-500;g.player.y=650;
  target.contactComponents=target.componentRects().filter(r=>r.component==='wheels');target.damage(100,'chainsaw');
  target.contactComponents=target.componentRects().filter(r=>r.component==='power');target.damage(.75,'flamethrower');
  const heatedPower=target.creatureState.components.power.heat;if(!(heatedPower>0))throw Error('Power must be exposed and heated');
  let frames=0;for(;frames<600;frames++){g.update(1/60);if(Object.keys(target.flameSuppressedComponents||{}).length)break;}
  const protectedHealth=target.creatureState.components.power.health;
  const powerFlame=()=>{const r=target.componentRects().find(r=>r.component==='power');return [{x:r.x+r.w/2,y:r.y+r.h/2},{x:r.x+r.w/2+.01,y:r.y+r.h/2}];};
  const protectedContact=target.canReceiveFlame(powerFlame(),0,g.player)&&target.contactComponents.some(r=>r.component==='power');
  const coated={...target.flameSuppressedComponents},heat=Object.fromEntries(Object.entries(target.creatureState.components).map(([id,c])=>[id,c.heat]));
  const flame=[{x:target.x-100,y:target.y},{x:target.x+100,y:target.y}];
  target.canReceiveFlame(flame,100,g.player);const vulnerable=[...new Set((target.contactComponents||[]).map(r=>r.component))];
  await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
  g.camera.x=source.x-200;g.camera.y=280;g.draw();await new Promise(r=>setTimeout(r,300));g.draw();const image=g.canvas.toDataURL('image/png');
  source.contactComponents=source.componentRects().filter(r=>r.component==='nozzle');source.damage(100,'chainsaw');
  for(let i=0;i<120;i++)g.update(1/60);
  const after={...target.flameSuppressedComponents};target.canReceiveFlame(flame,100,g.player);const afterVulnerable=[...new Set((target.contactComponents||[]).map(r=>r.component))];
  const exposedContact=target.canReceiveFlame(powerFlame(),0,g.player)&&target.contactComponents.some(r=>r.component==='power');if(exposedContact)target.damage(.5,'flamethrower');
  return {image,heatedPower,protectedHealth,protectedContact,exposedContact,finalPowerHealth:target.creatureState.components.power.health,frames,coated,heat,vulnerable,after,afterVulnerable,nozzleFailed:source.creatureState.components.nozzle.failed,errors:__creatureErrors};
 });
 fs.writeFileSync(out+'/extinguisher-protection-game.png',Buffer.from(result.image.split(',')[1],'base64'));delete result.image;
 console.log(JSON.stringify(result));fs.writeFileSync(out+'/extinguisher-protection-game.json',JSON.stringify(result,null,2));
 assert(result.heatedPower>0);assert(!result.protectedContact);assert(result.exposedContact);assert(result.finalPowerHealth<result.protectedHealth);assert(result.frames<600);assert(Object.keys(result.coated).length);assert(result.vulnerable.length);assert(result.vulnerable.every(id=>!result.coated[id]));assert(result.nozzleFailed);assert.deepEqual(result.after,{});assert(result.afterVulnerable.length>result.vulnerable.length);assert.equal(result.errors.length,0);

}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
