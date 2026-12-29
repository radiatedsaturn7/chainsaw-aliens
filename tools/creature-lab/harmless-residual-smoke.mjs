import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',dir='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);fs.mkdirSync(dir,{recursive:true});
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:800,deviceScaleFactor:1,mobile:false});
 await page.call('Page.navigate',{url:base+'/tools/creature-lab/play.html'});
 for(let i=0;i<240;i++){if(await page.evaluate(()=>document.querySelector('#visit')?.disabled===false))break;await new Promise(r=>setTimeout(r,250));}
 const report=await page.evaluate(async()=>{
 document.querySelector('#bay').value='residual';document.querySelector('#harmless').checked=true;document.querySelector('#reset').click();
 await new Promise(r=>setTimeout(r,1200));
 const g=document.querySelector('iframe').contentWindow.__game,e=g.enemies.find(e=>e.creatureId==='residual');
 return {harmless:e.creatureState.harmless,persisted:g.creatureEncounterStates.get(e.creatureEncounterKey)?.harmless,status:document.querySelector('#status').textContent};
 });assert(report.harmless);assert(report.persisted);assert(report.status.includes('harmless'));
 console.log(JSON.stringify(report));fs.writeFileSync(dir+'/harmless-residual-smoke.json',JSON.stringify(report,null,2));

}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
