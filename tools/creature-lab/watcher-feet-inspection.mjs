import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
const lod=Number(process.env.WATCHER_LOD||0),prefix=lod?'watcher-lod'+lod:'watcher-feet';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:1000,deviceScaleFactor:1,mobile:false});await page.call('Page.navigate',{url:base+'/tools/creature-lab/index.html'});
 for(let i=0;i<150;i++){if(await page.evaluate(()=>document.querySelector('#creature')?.options.length===15))break;await new Promise(r=>setTimeout(r,100));}
 const results=[];
 await page.evaluate(lod=>{document.querySelector('#lod').value=lod;const select=document.querySelector('#creature');select.value='watcher';select.dispatchEvent(new Event('change'));},lod);
 for(const [view,yaw] of [['front',0],['front-quarter',.7],['side',Math.PI/2],['rear',Math.PI]]){
  await page.evaluate(yaw=>{const angle=document.querySelector('#yaw');angle.value=yaw;angle.dispatchEvent(new Event('input'));const clip=document.querySelector('#clip');clip.value='idle';clip.dispatchEvent(new Event('change'));},yaw);
  await new Promise(r=>setTimeout(r,200));await page.evaluate(async()=>{const {drawCreatureViewer}=await import('/tools/creature-lab/viewer.js');drawCreatureViewer(0,false,true);});
  const data=await page.evaluate(()=>document.querySelector('#mesh').toDataURL('image/png'));fs.writeFileSync('artifacts/creature-lab/'+prefix+'-'+view+'.png',Buffer.from(data.split(',')[1],'base64'));results.push({view,yaw});
 }

 console.log(JSON.stringify(results));

 const underside=await page.evaluate(async lod=>{
  const {creatureInspectionModel}=await import('/src/creatures/CreatureModels.js'),{ModelCanvasRenderer}=await import('/src/model3d/ModelRender.js');
  const canvas=document.createElement('canvas');canvas.width=900;canvas.height=700;const renderer=new ModelCanvasRenderer({authoredVehiclePreview:true}),ctx=canvas.getContext('2d'),m=creatureInspectionModel('watcher',lod);
  const draw=()=>renderer.draw(ctx,{x:0,y:0,w:900,h:700},m,{yaw:.7,pitch:-.55,zoom:1.35,clip:'idle',time:0});draw();await new Promise(r=>setTimeout(r,300));draw();const png=canvas.toDataURL();renderer.dispose();return png;
 },lod);fs.writeFileSync('artifacts/creature-lab/'+prefix+'-underside.png',Buffer.from(underside.split(',')[1],'base64'));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
