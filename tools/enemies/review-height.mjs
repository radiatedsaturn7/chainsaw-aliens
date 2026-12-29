const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.connectOverCDP(process.env.ENEMY_REVIEW_CDP||'http://127.0.0.1:9236');
const context=await browser.newContext({viewport:{width:900,height:450}}),page=await context.newPage();
try{
 await page.goto('http://127.0.0.1:8099/');
 const result=await page.evaluate(async()=>{
  document.body.innerHTML='<canvas width="900" height="450"></canvas>';document.body.style='margin:0;background:#202932';
  const {default:Player}=await import('/src/entities/Player.js'),{default:Actor}=await import('/src/entities/ScriptedActor.js');
  const {drawBuiltInActorOverride,getBuiltInActorModelVisual}=await import('/src/entities/BuiltInActorVisuals.js');
  const {modelAssets}=await import('/src/model3d/ModelAssets.js');
  const p=new Player(60,100);p.onGround=true;p.facing=1;
  const enemies=await Promise.all(['Husk1.json','Husk2.json'].map(async(file,i)=>new Actor(160+i*100,85,await(await fetch('/data/server-storage/files/actors/'+file+'/document.json')).json())));
  const ctx=document.querySelector('canvas').getContext('2d');
  const placement=getBuiltInActorModelVisual(p);await modelAssets.prepare(placement.model.ref);
  for(const a of enemies)await modelAssets.prepare(a.currentState.animation.model.ref);
  function draw(){ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,900,450);ctx.scale(2.5,2.5);ctx.fillStyle='#aabbbb';ctx.fillRect(0,117,360,.5);drawBuiltInActorOverride(ctx,p);for(const a of enemies)a.draw(ctx);ctx.fillStyle='white';ctx.font='7px sans-serif';ctx.fillText('Player',48,135);ctx.fillText('Blue husk',145,135);ctx.fillText('Gold husk',245,135);}
  draw();await new Promise(r=>setTimeout(r,500));draw();
  return {playerHeight:placement.h,huskHeight:enemies[0].getModelSceneVisual().h};
 });
 console.log(result);await page.screenshot({path:'artifacts/enemy-models/height-review.png'});
}finally{await context.close();await browser.close();}
