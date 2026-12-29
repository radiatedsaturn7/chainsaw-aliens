import fs from 'node:fs';
import assert from 'node:assert/strict';
import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9239';
const out='artifacts/scenery-catalog';fs.mkdirSync(out,{recursive:true});
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json();
const page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Network.enable');await page.call('Network.setCacheDisabled',{cacheDisabled:true});
 await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;'});
 await page.call('Page.navigate',{url:'http://127.0.0.1:8000/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);
 const result=await page.evaluate(async()=>{
  const {SCENERY_MODEL_NAMES}=await import('/src/model3d/SceneryCatalog.js');
  const {hydrateProjectFilePayload,listProjectFiles}=await import('/src/ui/projectFiles.js');
  const {default:ModelEditor}=await import('/src/ui/ModelEditor.js');
  const editor=new ModelEditor(__game),canvas=document.createElement('canvas');canvas.width=1600;canvas.height=1800;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#101923';ctx.fillRect(0,0,1600,1800);
  const listed=listProjectFiles('models',{allowSyncFetch:false}),records=[];
  for(let i=0;i<SCENERY_MODEL_NAMES.length;i++){
   const name=SCENERY_MODEL_NAMES[i],payload=await hydrateProjectFilePayload('models',name);
   editor.loadModel(payload.data,name);
   const x=(i%4)*400,y=Math.floor(i/4)*300;
   editor.modelRenderer.frameModel(editor.model);
   const bounds={x,y:y+26,w:400,h:266},options={revision:editor.revision,yaw:.4,pitch:.18,zoom:1.7};
   editor.modelRenderer.draw(ctx,bounds,editor.model,options);
   await new Promise(resolve=>setTimeout(resolve,120));
   ctx.fillStyle='#101923';ctx.fillRect(x,y+26,400,266);editor.modelRenderer.draw(ctx,bounds,editor.model,options);
   ctx.fillStyle='#d4e2eb';ctx.font='15px sans-serif';ctx.fillText(name.replace('Dark Scenery — ','').replace('Dark Props — ',''),x+12,y+22);
   records.push({name,listed:listed.some(f=>f.name===name),vertices:editor.model.vertices.length,faces:editor.model.faces.length});
  }
  editor.modelRenderer.dispose();return {image:canvas.toDataURL(),records};
 });
 fs.writeFileSync(out+'/catalog.png',Buffer.from(result.image.split(',')[1],'base64'));
 assert(result.records.every(r=>r.listed&&r.faces>0));
 fs.writeFileSync(out+'/review.json',JSON.stringify(result.records,null,2));console.log('Opened and rendered all '+result.records.length+' models in the modeller.');
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
