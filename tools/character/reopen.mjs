import {writeFile} from 'node:fs/promises';
import {connect,baseURL} from './browser.mjs';const b=await connect();const p=await b.newPage({viewport:{width:760,height:950}});p.on('console',m=>console.log(m.text()));p.on('pageerror',e=>console.log('ERROR',e.message));
await p.goto(baseURL+'/tools/character/import.html');await p.waitForFunction(()=>window.ready);await p.bringToFront();
const result=await p.evaluate(async()=>{
 const {modelAssets}=await import('/src/model3d/ModelAssets.js');const {ModelCanvasRenderer,getModelFrame}=await import('/src/model3d/ModelRender.js');
 console.log('Loading saved archive');const model=await modelAssets.prepare('Character Integration Validation');console.log('Decoded saved model');
 const r=new ModelCanvasRenderer({authoredVehiclePreview:true});r.framing=getModelFrame(model);const ctx=view.getContext('2d');
 const draw=()=>r.draw(ctx,{x:0,y:0,w:700,h:900},model,{view:'orbit',clip:model.animations.find(c=>c.name==='wave').id,time:1.3});draw();
 for(let i=0;i<400&&r.root.userData.materials.some(m=>Object.values(m).some(v=>v?.isTexture&&v.userData.loading));i++)await new Promise(r=>setTimeout(r,25));draw();
 return {vertices:model.vertices.length,triangles:model.faces.length,preset:model.characterPreset.id,clips:model.animations.map(c=>c.name),cached:modelAssets.get('Character Integration Validation')===model};
});console.log(JSON.stringify(result));await p.screenshot({path:'tools/character/reopened-wave.png'});await writeFile('tools/character/reopen-result.json',JSON.stringify(result,null,2));await b.close();
