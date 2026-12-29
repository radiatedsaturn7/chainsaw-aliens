import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:1000,deviceScaleFactor:1,mobile:false});await page.call('Page.navigate',{url:base+'/tools/creature-lab/index.html'});
 for(let i=0;i<150;i++){if(await page.evaluate(()=>document.querySelector('#creature')?.options.length===15))break;await new Promise(r=>setTimeout(r,100));}
 const results=[];await page.evaluate(async()=>{const {ModelCanvasRenderer}=await import('/src/model3d/ModelRender.js');const old=ModelCanvasRenderer.prototype.draw;ModelCanvasRenderer.prototype.draw=function(...args){window.__inspectRenderer=this;return old.apply(this,args);};});
 await page.evaluate(()=>{const select=document.querySelector('#creature');select.value='compactor';select.dispatchEvent(new Event('change'));});
 for(const [phase,t]of [['grid',2.15],['no-grid',2.15]]){
  const attack='attack-crush';
  if(phase==='no-grid')await page.evaluate(()=>{const r=__inspectRenderer;const old=r.draw.bind(r);r.draw=(ctx,bounds,model,options)=>old(ctx,bounds,model,{...options,grid:false});});
  await page.evaluate(({attack,t})=>{const clip=document.querySelector('#clip');clip.value=attack;clip.dispatchEvent(new Event('change'));const slider=document.querySelector('#poseTime');slider.value=t;slider.dispatchEvent(new Event('input'));}, {attack,t});
  await new Promise(r=>setTimeout(r,150));await page.evaluate(async()=>{const {drawCreatureViewer}=await import('/tools/creature-lab/viewer.js');drawCreatureViewer(0,false,true);});
  const data=await page.evaluate(()=>document.querySelector('#mesh').toDataURL('image/png'));fs.writeFileSync('artifacts/creature-lab/compactor-'+attack+'-'+phase+'.png',Buffer.from(data.split(',')[1],'base64'));results.push({attack,phase,t});
 }

 console.log(JSON.stringify(await page.evaluate(()=>__inspectRenderer.scene.children.map(o=>({type:o.type,name:o.name,vertices:o.geometry?.attributes.position.count})))));console.log(JSON.stringify(results));

}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
