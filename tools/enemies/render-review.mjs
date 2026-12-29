// Connect to an existing local Chromium; no browser installation is needed.
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
import fs from 'node:fs';
const browser=await chromium.connectOverCDP(process.env.ENEMY_REVIEW_CDP||'http://127.0.0.1:9232');
const context=await browser.newContext({viewport:{width:1200,height:1000}}),page=await context.newPage();
const errors=[];page.on('pageerror',e=>errors.push(e.message));
try{
 await page.goto('http://127.0.0.1:8099/');
 await page.evaluate(async()=>{
  document.body.innerHTML='';document.body.style='margin:0;background:#202932;color:white;font:16px sans-serif';
  const {builtinEnemyModel}=await import('/src/characters/EnemyModels.js');const {ModelCanvasRenderer}=await import('/src/model3d/ModelRender.js');const {modelSprites}=await import('/src/model3d/ModelSprites.js');
  const renderer=new ModelCanvasRenderer();
  for(const id of ['husk','husk-fast','couchrobot','head','head-dead']){
   const model=builtinEnemyModel('rtg-enemy-'+id);const row=document.createElement('div');row.style='display:flex';document.body.append(row);
   for(const view of ['orbit','x','front']){
    const cell=document.createElement('div');cell.innerHTML=`<div>${id}: ${view}</div>`;row.append(cell);const c=document.createElement('canvas');c.width=380;c.height=270;cell.append(c);const ctx=c.getContext('2d');renderer.frameModel(model);
    renderer.draw(ctx,{x:0,y:0,w:380,h:270},model,{view:'orbit'});
    modelSprites.image({ref:'rtg-enemy-'+id,clip:'idle'},0,{width:270,height:270});
    await new Promise(resolve=>setTimeout(resolve,100));ctx.clearRect(0,0,380,270);
    if(view==='x'){const image=modelSprites.image({ref:'rtg-enemy-'+id,clip:'idle',rotation:[0,-.55,0]},0,{width:270,height:270});ctx.drawImage(image,55,0);}
    else renderer.draw(ctx,{x:0,y:0,w:380,h:270},model,{view:'orbit',yaw:view==='front'?0:.9,pitch:.2,zoom:1.3,clip:'idle',time:0});
   }
  }
 });
 await page.screenshot({path:'artifacts/enemy-models/models-review.png',fullPage:true});
 await page.evaluate(async()=>{
  document.body.innerHTML='';
  const {ensureActorDefinition}=await import('/src/content/actorEditorData.js');
  const {default:ScriptedActor}=await import('/src/entities/ScriptedActor.js');
  const {modelAssets}=await import('/src/model3d/ModelAssets.js');
  for(const file of ['Husk1.json','Husk2.json','New Actor.json','Head.json']){
   const raw=await (await fetch('/data/server-storage/files/actors/'+encodeURIComponent(file)+'/document.json')).json();
   const actor=new ScriptedActor(90,90,raw);const def=ensureActorDefinition(raw);
   for(const state of def.states){
    const row=document.createElement('div');row.style='display:flex';document.body.append(row);
    actor.stateId=state.id;
    const model=await modelAssets.prepare(state.animation.model.ref),clip=model.animations.find(c=>c.id===state.id);
    for(let frame=0;frame<5;frame++){
     const cell=document.createElement('div');cell.innerHTML=`<div>${raw.name} / ${state.name} / ${frame}</div>`;row.append(cell);
     const c=document.createElement('canvas');c.width=230;c.height=210;cell.append(c);const ctx=c.getContext('2d');
     // Render through the real entity draw path, including horizontal mirroring.
     actor.stateTimer=clip.duration*frame/5;actor.facing=frame===4?-1:1;
     const size=actor.getVisualDimensions();const scale=Math.min(190/size.width,180/size.height);ctx.translate(115,110);ctx.scale(scale,scale);ctx.translate(-actor.x,-actor.y);actor.draw(ctx);
    }
   }
  }
 });
 await page.screenshot({path:'artifacts/enemy-models/animation-review.png',fullPage:true});
 const sceneCheck=await page.evaluate(async()=>{
  document.body.innerHTML='';const c=document.createElement('canvas');c.width=1200;c.height=550;document.body.append(c);
  const {default:Actor}=await import('/src/entities/ScriptedActor.js');const {LevelScene3D}=await import('/src/model3d/LevelScene3D.js');
  const actors=[];let x=120;
  for(const file of ['Husk1.json','Husk2.json','New Actor.json','Head.json']){
   const raw=await (await fetch('/data/server-storage/files/actors/'+encodeURIComponent(file)+'/document.json')).json();
   const a=new Actor(x,300,raw);a.facing=1;const p=a.getModelSceneVisual();p.w=180;p.h=file==='Head.json'?260:220;p.x=x;p.y=120;p.time=.2;actors.push(p);x+=270;
  }
  const scene=new LevelScene3D();const drawn=scene.draw(c.getContext('2d'),{x:0,y:0,width:1200,height:550},{perspective:true,light:1,background:'#202932'},actors,.2);
  const result={expected:actors.length,drawn:drawn.size};scene.dispose();return result;
 });
 await page.screenshot({path:'artifacts/enemy-models/scene-review.png',fullPage:true});
 if(sceneCheck.drawn!==sceneCheck.expected)throw Error('An enemy was missing from the 3D scene');
 fs.writeFileSync('artifacts/enemy-models/render-check.json',JSON.stringify({errors,sceneCheck},null,2));if(errors.length)throw Error(errors.join('\n'));
}finally{await context.close();await browser.close();}
