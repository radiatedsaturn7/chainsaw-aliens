import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:800,deviceScaleFactor:1,mobile:false});await page.call('Page.navigate',{url:base+'/tools/creature-lab/play.html?encounter=call'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>document.querySelector('#loadEncounter')?.disabled===false);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready,'Encounter controls ready');
 const results=await page.evaluate(async()=>{
  const rows=[],$=id=>document.getElementById(id),g=$('gameFrame').contentWindow.__game;
  for(const id of ['call','repair','suppression']){
   $('encounter').value=id;await $('loadEncounter').onclick();
   const snapshot=()=>({id:g.world.data.creatureLab.encounterPreset,actors:g.enemies.filter(e=>e.creatureId).map(e=>({id:e.creatureId,components:JSON.parse(JSON.stringify(e.creatureState.components))})),bay:$('bay').value,weapons:g.weaponSlots.map(w=>w.id)});
   const before=snapshot();let observed=false;
   for(let i=0;i<900&&!observed;i++){g.update(1/60);const partner=g.enemies.find(e=>e.creatureId!==$('bay').value);observed=id==='call'?partner.creatureState.noiseMemory>0:id==='repair'?!partner.creatureState.components.lift.failed:Object.keys(partner.flameSuppressedComponents||{}).length>0;}
   const subject=g.enemies.find(e=>e.creatureId===$('bay').value);if(!subject)throw Error(JSON.stringify({before,status:$('status').textContent}));subject.creatureState.components[Object.keys(subject.creatureState.components)[0]].health=0;
   await $('reset').onclick();rows.push({before,reset:snapshot(),observed});
  }
  return rows;
 });
 for(const {before,reset,observed}of results){assert(observed,before.id+' interaction observed');assert.equal(before.actors.length,2);assert.deepEqual(reset,before);assert.deepEqual(before.weapons,['chainsaw','flamethrower']);}
 assert(results[1].before.actors.find(e=>e.id==='loader').components.lift.failed);assert(results[2].before.actors.find(e=>e.id==='employee').components.wheels.failed);assert(results[2].before.actors.find(e=>e.id==='employee').components.power.heat>0);
 fs.writeFileSync(out+'/encounter-presets.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results.map(r=>({id:r.before.id,actors:r.before.actors.map(a=>a.id),reset:true,observed:r.observed}))));
 await new Promise(r=>setTimeout(r,500));const capture=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/encounter-presets.png',Buffer.from(capture.data,'base64'));
await page.call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await new Promise(r=>setTimeout(r,500));const mobile=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/encounter-presets-portrait.png',Buffer.from(mobile.data,'base64'));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
