import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Page.navigate',{url:base+'/tools/creature-lab/index.html'});
 for(let i=0;i<150;i++){if(await page.evaluate(()=>document.querySelector('#creature')?.options.length===15))break;await new Promise(r=>setTimeout(r,100));}
 const result=await page.evaluate(async()=>{
  const {updateCreatureViewer,drawCreatureViewer}=await import('/tools/creature-lab/viewer.js');
  document.querySelector('#creature').value='scroller';await updateCreatureViewer('scroller');document.querySelector('#rig').checked=true;
  const frames=[];
  for(const [view,yaw]of [['front',0],['quarter',.7],['side',1.57]]){
   document.querySelector('#yaw').value=yaw;document.querySelector('#clip').value='attack-disorient';document.querySelector('#clip').dispatchEvent(new Event('change'));document.querySelector('#poseTime').value=.7;document.querySelector('#poseTime').dispatchEvent(new Event('input'));
   drawCreatureViewer(0,false,true);await new Promise(r=>setTimeout(r,300));drawCreatureViewer(0,false,true);frames.push({view,png:document.querySelector('#mesh').toDataURL()});
  }
  return {frames,status:document.querySelector('#meshStatus').textContent};
 });
 assert(!result.status.includes('Renderer error'));for(const frame of result.frames)fs.writeFileSync('artifacts/creature-lab/scroller-sockets-'+frame.view+'.png',Buffer.from(frame.png.split(',')[1],'base64'));console.log('Captured Scroller anatomical sockets in front, quarter and side views');
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
