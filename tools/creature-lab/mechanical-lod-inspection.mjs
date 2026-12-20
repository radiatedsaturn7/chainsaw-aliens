import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const creature=process.argv[2];if(!['extinguisher','assembler'].includes(creature))throw Error('Choose extinguisher or assembler');const base=process.env.LAB_URL||'http://127.0.0.1:8000',target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:1000,deviceScaleFactor:1,mobile:false});await page.call('Page.navigate',{url:base+'/tools/creature-lab/index.html'});
 for(let i=0;i<150;i++){if(await page.evaluate(()=>document.querySelector('#creature')?.options.length===15))break;await new Promise(r=>setTimeout(r,100));}
 const results=[];
 await page.evaluate(id=>{const select=document.querySelector('#creature');select.value=id;select.dispatchEvent(new Event('change'));},creature);
 await page.evaluate(async id=>{document.querySelector('#lod').value='2';const {updateCreatureViewer}=await import('/tools/creature-lab/viewer.js');await updateCreatureViewer(id);},creature);
 for(const [view,yaw] of [['rear',Math.PI],['rear-quarter',2.5],['side',Math.PI/2]]){
  await page.evaluate(yaw=>{const angle=document.querySelector('#yaw');angle.value=yaw;angle.dispatchEvent(new Event('input'));const clip=document.querySelector('#clip');clip.value='idle';clip.dispatchEvent(new Event('change'));},yaw);
  await new Promise(r=>setTimeout(r,200));await page.evaluate(async()=>{const {drawCreatureViewer}=await import('/tools/creature-lab/viewer.js');drawCreatureViewer(0,false,true);});
  const data=await page.evaluate(()=>document.querySelector('#mesh').toDataURL('image/png'));fs.writeFileSync('artifacts/creature-lab/'+creature+'-lod2-'+view+'.png',Buffer.from(data.split(',')[1],'base64'));results.push({view,yaw});
 }

 console.log(JSON.stringify(results));

}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
