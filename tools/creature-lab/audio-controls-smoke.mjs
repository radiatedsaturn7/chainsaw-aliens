import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Page.bringToFront');
 await page.call('Page.addScriptToEvaluateOnNewDocument',{source:`window.__audioTest={contexts:0,active:0,errors:[]};window.addEventListener('error',e=>__audioTest.errors.push(e.message));const Original=window.AudioContext;window.AudioContext=class extends Original{constructor(...args){super(...args);__audioTest.contexts++;}createBufferSource(){const s=super.createBufferSource(),start=s.start.bind(s),stop=s.stop.bind(s);let live=false;const finish=()=>{if(live){live=false;__audioTest.active--;}};s.start=(...a)=>{start(...a);live=true;__audioTest.active++;};s.stop=(...a)=>{stop(...a);finish();};s.addEventListener('ended',finish);return s;}};`});
 await page.call('Page.navigate',{url:base+'/tools/creature-lab/index.html'});
 for(let i=0;i<150;i++){if(await page.evaluate(()=>document.querySelector('#audioCue')?.options.length>0))break;await new Promise(r=>setTimeout(r,100));}
 const initial=await page.evaluate(()=>({...__audioTest,count:document.querySelector('#creature').options.length}));assert.equal(initial.contexts,0);assert.equal(initial.count,15);
 const click=async id=>{await page.call('Runtime.evaluate',{expression:`document.getElementById(${JSON.stringify(id)}).click()`,userGesture:true});await new Promise(r=>setTimeout(r,100));};
 await click('audioPlay');const playing=await page.evaluate(()=>({...__audioTest,status:document.querySelector('#audioStatus').textContent}));assert.equal(playing.active,1);assert.match(playing.status,/Playing/);
 await click('audioPlay');assert.equal(await page.evaluate(()=>__audioTest.active),1);
 await click('audioStop');assert.equal(await page.evaluate(()=>__audioTest.active),0);
 await click('audioPlay');await page.evaluate(()=>{const c=document.querySelector('#creature');c.value='unfinished';c.dispatchEvent(new Event('change'));});
 const switched=await page.evaluate(()=>({active:__audioTest.active,cues:[...document.querySelector('#audioCue').options].map(o=>o.value)}));assert.equal(switched.active,0);assert.deepEqual(switched.cues,['manifest','machine-interference']);
 await click('audioPlay');await click('reset');assert.equal(await page.evaluate(()=>__audioTest.active),0);
 await click('audioPlay');await new Promise(r=>setTimeout(r,1750));assert.match(await page.evaluate(()=>document.querySelector('#audioStatus').textContent),/finished/);assert.equal(await page.evaluate(()=>__audioTest.active),0);
 const layouts=[];
 for(const width of [390,1100]){
  await page.call('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:width===390});
  await page.evaluate(()=>document.querySelector('#audioPreview').scrollIntoView());
  const controls=await page.evaluate(()=>['audioCue','audioPlay','audioStop'].map(id=>{const r=document.getElementById(id).getBoundingClientRect();return {id,x:r.x,right:r.right,y:r.y,bottom:r.bottom,height:r.height};}));
  for(const r of controls){assert(r.x>=0&&r.right<=width&&r.y>=0&&r.bottom<=844);assert(r.height>=44);}
  layouts.push({width,controls});const shot=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`artifacts/creature-lab/audio-controls-${width}.png`,Buffer.from(shot.data,'base64'));
 }
 const result={initial,playing,switched,layouts,final:await page.evaluate(()=>__audioTest)};assert.deepEqual(result.final.errors,[]);
 fs.writeFileSync('artifacts/creature-lab/audio-controls.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
