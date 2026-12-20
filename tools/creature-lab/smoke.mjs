// Local direct-CDP smoke only. GitHub Docker Playwright remains merge-gating.
import fs from 'node:fs';import assert from 'node:assert/strict';
import {dialoguePage} from '../character/dialogue-cdp.mjs';
const out='artifacts/creature-lab';fs.mkdirSync(out,{recursive:true});
process.env.CDP_URL ||= 'http://127.0.0.1:9235';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json();
const page=await dialoguePage(target.id),reports=[];
try{for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
 await page.call('Emulation.setDeviceMetricsOverride',{...viewport,deviceScaleFactor:1,mobile:viewport.width<500});
 const navigation=await page.call('Page.navigate',{url:(process.env.LAB_URL||'http://127.0.0.1:4173')+'/tools/creature-lab/index.html'});if(navigation.errorText)throw Error(navigation.errorText);
 for(let i=0;i<100;i++){if(await page.evaluate(()=>!!document.querySelector('#creature option')))break;await new Promise(r=>setTimeout(r,100));}
 const ready=await page.evaluate(()=>({url:location.href,title:document.title,body:document.body?.innerText?.slice(0,300),ready:!!document.querySelector('#creature option')}));if(!ready.ready)throw Error(JSON.stringify(ready));
 const report=await page.evaluate(()=>{
  const $=id=>document.getElementById(id),select=(id,value)=>{$(id).value=value;$(id).dispatchEvent(new Event('change',{bubbles:true}));};
  const count=$('creature').options.length;select('creature','watcher');select('component','optics');$('flame').click();$('flame').click();const grounded=$('phase').textContent.includes('grounded');
  select('creature','residual');$('anchor').click();const protectedAnchor=$('result').textContent.includes('revealed first');$('flame').click();for(let i=0;i<3;i++)$('anchor').click();const neutralized=$('phase').textContent.includes('NEUTRALIZED');
  $('reset').click();const reset=!$('phase').textContent.includes('NEUTRALIZED');select('creature','demolisher');$('step').click();const activated=$('phase').textContent.includes('activation');
  return {count,grounded,protectedAnchor,neutralized,reset,activated,overflow:document.documentElement.scrollWidth>innerWidth};
 });
 assert.equal(report.count,15);for(const key of ['grounded','protectedAnchor','neutralized','reset','activated'])assert(report[key],key);assert.equal(report.overflow,false);
 const capture=await page.call('Page.captureScreenshot',{format:'png',captureBeyondViewport:true});fs.writeFileSync(`${out}/rules-${viewport.width}.png`,Buffer.from(capture.data,'base64'));reports.push({viewport,...report});
}}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
fs.writeFileSync(`${out}/smoke.json`,JSON.stringify({scope:'Combat rules bench only; no production creatures',reports},null,2));console.log(JSON.stringify(reports));
