import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:4190',dir='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);fs.mkdirSync(dir,{recursive:true});
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:800,deviceScaleFactor:1,mobile:false});
 await page.call('Page.navigate',{url:base+'/tools/creature-lab/play.html'});
 for(let i=0;i<240;i++){if(await page.evaluate(()=>document.querySelector('#visit')?.disabled===false))break;await new Promise(r=>setTimeout(r,250));}
 const report=await page.evaluate(async()=>{
  if(document.querySelector('#visit').disabled)throw Error(document.querySelector('#status').textContent);
  const g=document.querySelector('iframe').contentWindow.__game;g.player.invulnTimer=999;document.querySelector('#invulnerable').checked=true;
  const out={partnerOptions:document.querySelector('#partner').options.length,weapons:g.weaponSlots.map(w=>w.id),bays:[],errors:[]};
  for(const id of [...document.querySelector('#bay').options].map(o=>o.value)){
   document.querySelector('#bay').value=id;document.querySelector('#visit').click();await new Promise(r=>setTimeout(r,250));
   const e=g.enemies.find(e=>e.creatureId===id);out.bays.push({id,playerX:g.player.x,creatureX:e.x,phase:e.creatureState.phase});
  }
  document.querySelector('#bay').value='assembler';document.querySelector('#partner').value='employee';document.querySelector('#pair').click();const assembler=g.enemies.find(e=>e.creatureId==='assembler'),employee=g.enemies.find(e=>e.creatureId==='employee');out.partnerPlaced=Math.abs(employee.x-assembler.x-110)<1;
  document.querySelector('#bay').value='demolisher';document.querySelector('#visit').click();document.querySelector('#boxes').checked=true;
  return out;
 });assert.deepEqual(report.weapons,['chainsaw','flamethrower']);assert.equal(report.bays.length,15);assert.equal(report.partnerOptions,13);assert(report.partnerPlaced);
 await new Promise(r=>setTimeout(r,1000));const capture=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(dir+'/play-lab.png',Buffer.from(capture.data,'base64'));fs.writeFileSync(dir+'/play-smoke.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
 await page.call('Emulation.setUserAgentOverride',{userAgent:'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36',platform:'Android',userAgentMetadata:{brands:[{brand:'Chromium',version:'130'}],fullVersion:'130.0.0.0',platform:'Android',platformVersion:'14.0.0',architecture:'arm',model:'Pixel 7',mobile:true}});
 await page.call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await page.call('Emulation.setTouchEmulationEnabled',{enabled:true});await page.evaluate(()=>document.querySelector('iframe').contentWindow.dispatchEvent(new Event('resize')));
 await new Promise(r=>setTimeout(r,600));assert.equal(await page.evaluate(()=>document.querySelector('iframe').contentWindow.__game.isMobile),true,'Mobile controls must be enabled');assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'Gameplay wrapper overflow');
 const mobile=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(dir+'/play-lab-mobile.png',Buffer.from(mobile.data,'base64'));
 await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:800,deviceScaleFactor:1,mobile:false});await page.call('Emulation.setTouchEmulationEnabled',{enabled:false});
 await page.call('Page.navigate',{url:base+'/tools/creature-lab/index.html'});
 for(let i=0;i<100;i++){if(await page.evaluate(()=>!!document.querySelector('#creature option')))break;await new Promise(r=>setTimeout(r,100));}
 await page.evaluate(()=>document.querySelector('#rob').click());
 let rob=false;for(let i=0;i<240;i++){rob=await page.evaluate(()=>document.querySelector('#robStatus').textContent.includes('1.8 m'));if(rob)break;await new Promise(r=>setTimeout(r,250));}assert(rob,'Actual Rob reference must load');
 await page.evaluate(()=>{const clip=document.querySelector('#clip');clip.value='attack-ball-sweep';clip.dispatchEvent(new Event('change'));const slider=document.querySelector('#poseTime');slider.value='1.35';slider.dispatchEvent(new Event('input'));});
 const image=await page.call('Page.captureScreenshot',{format:'png',captureBeyondViewport:true});fs.writeFileSync(dir+'/rob-scale.png',Buffer.from(image.data,'base64'));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
