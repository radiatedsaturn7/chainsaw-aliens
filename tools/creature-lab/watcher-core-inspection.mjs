import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Page.navigate',{url:base+'/tools/creature-lab/index.html'});
 for(let i=0;i<150;i++){if(await page.evaluate(()=>document.querySelector('#creature')?.options.length===15))break;await new Promise(r=>setTimeout(r,100));}
 const result=await page.evaluate(async()=>{
  const {default:Creature}=await import('/src/creatures/CreatureEntity.js'),{tickCreatureDamagePose}=await import('/src/creatures/CreatureDamagePose.js'),{ModelCanvasRenderer}=await import('/src/model3d/ModelRender.js');
  const e=new Creature('watcher',0,0),renderer=new ModelCanvasRenderer({authoredVehiclePreview:true}),canvas=document.createElement('canvas');canvas.width=900;canvas.height=700;const ctx=canvas.getContext('2d'),captures=[];
  e.creatureState.posture='grounded';e.watcherMotion.hang=0;
  for(const stage of ['intact','exposed','defeated','restored']){
   const open=['exposed','defeated'].includes(stage);for(const id of ['optics','legs','core']){const c=e.creatureState.components[id],failed=id==='core'?stage==='defeated':open;c.failed=failed;c.health=failed?0:e.creatureDefinition.components.find(p=>p.id===id).hp;}
   for(let i=0;i<4;i++)tickCreatureDamagePose(e,.1);
   const visual=e.getModelSceneVisual(),draw=()=>renderer.draw(ctx,{x:0,y:0,w:900,h:700},e.inspectionModel,{yaw:.7,pitch:.4,zoom:1.25,clip:'idle',time:0,pose:visual.pose,visual});
   draw();await new Promise(r=>setTimeout(r,300));draw();
   const materials=renderer.root.userData.materials,optic=materials[e.inspectionModel.materials.findIndex(m=>m.id==='optic')];
   const faceComponents=new Map(e.inspectionModel.faces.map(f=>[f.id,f.component])),masks={};for(const mesh of renderer.root.children){const mask=mesh.geometry?.getAttribute('creatureEmission');if(!mask)continue;for(let i=0;i<mask.count;i++){const component=faceComponents.get(mesh.userData.faceIds[i]);if(component)(masks[component]||=[]).push(mask.getX(i));}}
   captures.push({stage,weight:e.failurePoseWeights.legs,emission:optic.emissiveIntensity,masks:Object.fromEntries(Object.entries(masks).map(([key,values])=>[key,[Math.min(...values),Math.max(...values)]])),png:canvas.toDataURL()});
  }
  renderer.dispose();return captures;
 });
 for(const r of result){fs.writeFileSync('artifacts/creature-lab/watcher-core-'+r.stage+'.png',Buffer.from(r.png.split(',')[1],'base64'));delete r.png;}
 assert.deepEqual(result.map(r=>r.weight),[0,1,1,0]);assert.deepEqual(result[1].masks.optics,[0,0]);assert.deepEqual(result[1].masks.core,[1,1]);assert.deepEqual(result[2].masks.core,[0,0]);assert.deepEqual(result[3].masks.optics,[1,1]);assert.equal(result[3].emission,result[0].emission);
 const lab=await page.evaluate(async()=>{
  const {updateCreatureViewer,drawCreatureViewer}=await import('/tools/creature-lab/viewer.js'),{createCreatureState}=await import('/src/creatures/CreatureCombat.js');
  await updateCreatureViewer('watcher');await new Promise(r=>setTimeout(r,300));
  const state=createCreatureState('watcher');state.posture='grounded';for(const id of ['optics','legs']){state.components[id].failed=true;state.components[id].health=0;}
  drawCreatureViewer(0,false,true,state);return document.querySelector('#mesh').toDataURL();
 });fs.writeFileSync('artifacts/creature-lab/watcher-core-lab.png',Buffer.from(lab.split(',')[1],'base64'));
 fs.writeFileSync('artifacts/creature-lab/watcher-core-states.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
