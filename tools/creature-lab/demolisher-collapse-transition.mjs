import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Page.navigate',{url:base+'/tools/creature-lab/index.html'});
 for(let i=0;i<150;i++){if(await page.evaluate(()=>document.querySelector('#creature')?.options.length===15))break;await new Promise(r=>setTimeout(r,100));}
 const result=await page.evaluate(async()=>{
  const {default:Creature}=await import('/src/creatures/CreatureEntity.js'),{ModelCanvasRenderer}=await import('/src/model3d/ModelRender.js');
  const e=new Creature('demolisher',0,0),renderer=new ModelCanvasRenderer({authoredVehiclePreview:true}),canvas=document.createElement('canvas'),sheet=document.createElement('canvas');canvas.width=400;canvas.height=450;sheet.width=1200;sheet.height=900;const ctx=canvas.getContext('2d'),output=sheet.getContext('2d');
  e.creatureState.phase='recovery';e.creatureState.attack='overhead-impact';e.attackClock=1.8;
  const before=e.getModelSceneVisual();
  for(const component of ['left-actuator','right-actuator']){e.contactComponents=[{component,x:0,y:0,w:1,h:1}];e.damage(100);}
  const states=[before,...[0,.15,.3,.9,1.8].map(time=>{e.demolisherCollapseTime=time;return e.getModelSceneVisual();})];
  for(let i=0;i<states.length;i++){
   const visual=states[i],draw=()=>{ctx.clearRect(0,0,400,450);renderer.draw(ctx,{x:0,y:0,w:400,h:450},e.inspectionModel,{yaw:.8,pitch:.15,zoom:1,clip:visual.model.clip,time:visual.time,pose:visual.pose,visual});};
   draw();await new Promise(r=>setTimeout(r,300));draw();const x=(i%3)*400,y=Math.floor(i/3)*450;output.drawImage(canvas,x,y);output.fillStyle='white';output.font='18px sans-serif';output.fillText(i===0?'Before failure':'Collapse '+visual.time+'s',x+15,y+30);
  }
  renderer.dispose();return {captured:!!e.demolisherCollapseStart,png:sheet.toDataURL()};
 });
 assert(result.captured);fs.writeFileSync('artifacts/creature-lab/demolisher-collapse-transition.png',Buffer.from(result.png.split(',')[1],'base64'));console.log('Captured interrupted overhead recovery and five collapse poses');
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
