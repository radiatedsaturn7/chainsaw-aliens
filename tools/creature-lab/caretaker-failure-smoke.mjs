import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:1000,deviceScaleFactor:1,mobile:false});await page.call('Page.navigate',{url:base+'/tools/creature-lab/index.html'});
 for(let i=0;i<150;i++){if(await page.evaluate(()=>document.querySelector('#creature')?.options.length===15))break;await new Promise(r=>setTimeout(r,100));}
 const results=[];
 await page.evaluate(()=>{const select=document.querySelector('#creature');select.value='caretaker';select.dispatchEvent(new Event('change'));});
 for(const part of ['healthy','restraint-arm','treatment-arm','both']){
  const result=await page.evaluate(async(part)=>{
   const {default:Creature}=await import('/src/creatures/CreatureEntity.js');
   const {tickCreatureDamagePose}=await import('/src/creatures/CreatureDamagePose.js');
   const {drawCreatureViewer}=await import('/tools/creature-lab/viewer.js');
   const e=new Creature('caretaker',100,100);
   for(const id of ['restraint-arm','treatment-arm'])if(part===id||part==='both')e.creatureState.components[id].failed=true;
   for(let i=0;i<20;i++)tickCreatureDamagePose(e,1/60);
   const clip=document.querySelector('#clip');clip.value='idle';clip.dispatchEvent(new Event('change'));
   drawCreatureViewer(0,false,true,e.creatureState);
   return {part,pose:!!e.getModelSceneVisual().pose,weights:e.failurePoseWeights,status:document.querySelector('#meshStatus').textContent,image:document.querySelector('#mesh').toDataURL('image/png')};
  },part);
  assert(!result.status.includes('error'));assert.equal(result.pose,true);
  fs.writeFileSync('artifacts/creature-lab/caretaker-failure-'+part+'.png',Buffer.from(result.image.split(',')[1],'base64'));delete result.image;results.push(result);
 }
 fs.writeFileSync('artifacts/creature-lab/caretaker-failure-smoke.json',JSON.stringify(results,null,2));

 console.log(JSON.stringify(results));

}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
