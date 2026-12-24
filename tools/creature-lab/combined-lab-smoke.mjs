import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:850,deviceScaleFactor:1,mobile:false});
 await page.call('Page.navigate',{url:'http://127.0.0.1:8000/tools/creature-lab/play.html?animationLab=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>document.getElementById('visit')?.disabled===false);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready,'wrapper loads');
 const result=await page.evaluate(()=>{
 const g=document.getElementById('gameFrame').contentWindow.__game,bay=document.getElementById('bay');document.getElementById('invulnerable').checked=true;
 const ids=g.enemies.filter(e=>e.creatureId).map(e=>e.creatureId),visits=[];
 for(const id of ids){bay.value=id;document.getElementById('visit').click();const e=g.enemies.find(e=>e.creatureId===id);visits.push({id,aligned:Math.abs(g.player.x-(e.x-115))<1});}
 bay.value='demolisher';document.getElementById('visit').click();return {ids,visits,options:bay.options.length,width:g.world.data.width,combat:g.world.data.combatTest.enabled};
 });assert.equal(result.ids.length,15);assert.equal(result.options,16);assert(result.visits.every(v=>v.aligned));assert(result.combat);
 await new Promise(r=>setTimeout(r,1500));const capture=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync('artifacts/creature-lab/combined-animation-lab.png',Buffer.from(capture.data,'base64'));fs.writeFileSync('artifacts/creature-lab/combined-animation-lab.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
