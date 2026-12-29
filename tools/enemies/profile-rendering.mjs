import fs from 'node:fs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.connectOverCDP(process.env.ENEMY_REVIEW_CDP||'http://127.0.0.1:9236');
const context=await browser.newContext({viewport:{width:960,height:540}}),page=await context.newPage();
try{
 await page.route('http://127.0.0.1:8000/__enemy-profile',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}));
 await page.goto('http://127.0.0.1:8000/__enemy-profile');
 const report=await page.evaluate(async()=>{
  document.body.innerHTML='';
  const {ModelSpriteRenderer}=await import('/src/model3d/ModelSprites.js');
  const {builtinEnemyModel}=await import('/src/characters/EnemyModels.js');
  const {buildModelObject,updateModelPose,disposeModelObject}=await import('/src/model3d/ModelRender.js');
  const canvas=document.createElement('canvas');canvas.width=960;canvas.height=540;document.body.append(canvas);const ctx=canvas.getContext('2d');
  const model=builtinEnemyModel('rtg-enemy-husk'),root=buildModelObject(model);let start=performance.now();
  for(let f=0;f<60;f++)updateModelPose(root,model,{clip:'state-4',time:f/60});
  const poseMs=(performance.now()-start)/60;disposeModelObject(root);
  const gpuRoot=buildModelObject(model,{gpuSkinning:true});start=performance.now();
  for(let f=0;f<60;f++){updateModelPose(gpuRoot,model,{clip:'state-4',time:f/60});gpuRoot.updateMatrixWorld(true);gpuRoot.userData.gpuRig?.skeleton.update();}
  const gpuPoseMs=(performance.now()-start)/60;disposeModelObject(gpuRoot);
  const samples=[];
  for(const count of [1,2,4,8]){
   const renderer=new ModelSpriteRenderer();let renders=0;const draw=renderer.renderer.draw.bind(renderer.renderer);renderer.renderer.draw=(...a)=>{renders++;return draw(...a);};
   const binding={ref:'rtg-enemy-husk',clip:'state-4',rotation:[0,-.55,0]};
   renderer.image(binding,0,{width:64,height:64});
   const pass=()=>{const times=[];const initial=renders;for(let f=0;f<72;f++){const start=performance.now();for(let i=0;i<count;i++){const image=renderer.image(binding,f/60+i*.137,{width:64,height:64});if(image)ctx.drawImage(image,i*90,50,80,80);}times.push(performance.now()-start);}times.sort((a,b)=>a-b);return {meanMs:times.reduce((a,b)=>a+b,0)/times.length,p95Ms:times[Math.floor(times.length*.95)],webglRenders:renders-initial};};
   samples.push({actors:count,cold:pass(),warm:pass()});renderer.dispose();
  }
  return {poseMs,gpuPoseMs,samples,userAgent:navigator.userAgent};
 });
 const output=process.argv[2]||'artifacts/enemy-models/performance.json';fs.writeFileSync(output,JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
}finally{await context.close();await browser.close();}
