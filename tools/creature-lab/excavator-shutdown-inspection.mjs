import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Page.navigate',{url:base+'/tools/creature-lab/index.html'});
 for(let i=0;i<150;i++){if(await page.evaluate(()=>document.querySelector('#creature')?.options.length===15))break;await new Promise(r=>setTimeout(r,100));}
 const result=await page.evaluate(async()=>{
  const {updateCreatureViewer,drawCreatureViewer}=await import('/tools/creature-lab/viewer.js');
  document.querySelector('#creature').value='excavator';await updateCreatureViewer('excavator');document.querySelector('#rig').checked=false;
  const frames=[];
  for(const [view,yaw,time]of [['start',1.57,0],['buckle',1.57,.25],['fall',1.57,.65],['settled-side',1.57,1.8],['settled-quarter',.7,1.8]]){
   document.querySelector('#yaw').value=yaw;document.querySelector('#clip').value='defeat';document.querySelector('#clip').dispatchEvent(new Event('change'));document.querySelector('#poseTime').value=time;document.querySelector('#poseTime').dispatchEvent(new Event('input'));
   drawCreatureViewer(0,false,true);await new Promise(r=>setTimeout(r,300));drawCreatureViewer(0,false,true);frames.push({view,png:document.querySelector('#mesh').toDataURL()});
  }
  return {frames,status:document.querySelector('#meshStatus').textContent};
 });
 assert(!result.status.includes('Renderer error'),result.status);for(const frame of result.frames)fs.writeFileSync('artifacts/creature-lab/excavator-shutdown-'+frame.view+'.png',Buffer.from(frame.png.split(',')[1],'base64'));console.log('Captured Excavator defeat stages and settled views');
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
