import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:800,deviceScaleFactor:1,mobile:false});await page.call('Page.navigate',{url:base+'/tools/creature-lab/play.html?encounter=single'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>document.querySelector('#loadEncounter')?.disabled===false);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready,'Encounter controls ready');
 const results=await page.evaluate(async()=>{
  const rows=[],$=id=>document.getElementById(id),g=$('gameFrame').contentWindow.__game;
  for(const id of ['watcher','residual','conduit']){
   $('bay').value=id;$('harmless').checked=id==='residual';await $('loadEncounter').onclick();
   const actors=g.enemies.filter(e=>e.creatureId),subject=actors[0];
   rows.push({id,actors:actors.map(e=>e.creatureId),harmless:subject.creatureState.harmless,paths:g.world.data.creatureLab.ceilingPaths.length,ducts:g.world.data.creatureLab.ductPaths.length,weapons:g.weaponSlots.map(w=>w.id)});
   await $('reset').onclick();rows.at(-1).reset=g.enemies.filter(e=>e.creatureId).map(e=>e.creatureId);
  }
  $('bay').value='broadcaster';await $('loadEncounter').onclick();$('partner').value='employee';await $('pair').onclick();await $('pair').onclick();
  const paired=g.enemies.filter(e=>e.creatureId);rows.push({added:paired.map(e=>e.creatureId),separated:Math.abs(paired[0].x-paired[1].x)>=(paired[0].width+paired[1].width)/2});
  paired[1].dead=true;await $('pair').onclick();rows.at(-1).replacement=g.enemies.filter(e=>e.creatureId==='employee'&&!e.dead).length;
  const clear=g.isEnemyPositionClear;g.isEnemyPositionClear=()=>false;$('partner').value='loader';await $('pair').onclick();g.isEnemyPositionClear=clear;rows.at(-1).blockedAdded=g.enemies.some(e=>e.creatureId==='loader');
  await $('reset').onclick();rows.at(-1).reset=g.enemies.filter(e=>e.creatureId).map(e=>e.creatureId);
  $('encounter').value='repair';await $('loadEncounter').onclick();rows.push({pair:g.enemies.filter(e=>e.creatureId).map(e=>e.creatureId)});
  return rows;
 });
 for(const r of results.slice(0,3)){assert.deepEqual(r.actors,[r.id]);assert.deepEqual(r.reset,[r.id]);assert.deepEqual(r.weapons,['chainsaw','flamethrower']);assert(r.paths>0&&r.ducts>0);}
 assert(results[1].harmless);assert.deepEqual(results[3].added,['broadcaster','employee']);assert(results[3].separated);assert.equal(results[3].replacement,1);assert.equal(results[3].blockedAdded,false);assert.deepEqual(results[3].reset,['broadcaster']);assert.deepEqual(results[4].pair,['assembler','loader']);
 fs.writeFileSync(out+'/single-encounter.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));
 await page.call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await new Promise(r=>setTimeout(r,500));
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 const shot=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/single-encounter-portrait.png',Buffer.from(shot.data,'base64'));

}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
