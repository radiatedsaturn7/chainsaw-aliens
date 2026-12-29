import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;'});await page.call('Page.navigate',{url:base+'/tools/creature-lab/index.html'});
 let ready=false;for(let i=0;i<120;i++){ready=await page.evaluate(()=>document.querySelector('#creature')?.options.length===15);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);
 const result=await page.evaluate(async()=>{
  const {default:Creature,CreatureAnchor}=await import('/src/creatures/CreatureEntity.js'),{LevelScene3D}=await import('/src/model3d/LevelScene3D.js'),{modelSprites}=await import('/src/model3d/ModelSprites.js');
  const owner=new Creature('residual',0,0),placements=[];
  for(const [i,state]of ['hidden','revealed','destroyed'].entries()){
   const a=new CreatureAnchor(owner);owner.creatureState.anchor.revealedFor=i===1?4:0;owner.creatureState.anchor.health=i===2?0:3;a.dead=i===2;
   placements.push({...a.getModelSceneVisual(),key:a,x:30+i*205,y:55,w:160,h:220,label:state});
  }
  const canvas=document.createElement('canvas');canvas.width=640;canvas.height=620;const ctx=canvas.getContext('2d'),scene=new LevelScene3D(),view={x:0,y:0,width:640,height:300},settings={perspective:false,light:.4,background:'#182025'};
  const render=()=>{
   ctx.fillStyle='#182025';ctx.fillRect(0,0,640,620);scene.draw(ctx,view,settings,placements,0);
   const sprites=[];
   for(const p of placements){const source=modelSprites.image(p.model,0,{width:180,height:240,visual:p});if(source)ctx.drawImage(source,p.x,350,180,240);const root=modelSprites.renderer.root;sprites.push(root.userData.materials.find(m=>m.name==='Phosphor glass').emissiveIntensity);}
   ctx.fillStyle='#ffffff';ctx.font='16px sans-serif';ctx.fillText('Scene rendering',15,25);ctx.fillText('Sprite fallback',15,330);for(const p of placements){ctx.fillText(p.label,p.x,50);ctx.fillText(p.label,p.x,350);}
   return sprites;
  };
  render();await new Promise(r=>setTimeout(r,500));const spriteIntensity=render(),sceneIntensity=placements.map(p=>scene.entries.get(p.key).root.userData.materials.find(m=>m.name==='Phosphor glass').emissiveIntensity);
  const png=canvas.toDataURL();scene.dispose();return {sceneIntensity,spriteIntensity,png};
 });
 assert.deepEqual(result.sceneIntensity,result.spriteIntensity);assert(result.sceneIntensity[1]>result.sceneIntensity[0]*4);assert.equal(result.sceneIntensity[2],0);
 fs.writeFileSync('artifacts/creature-lab/anchor-visual-states.png',Buffer.from(result.png.split(',')[1],'base64'));delete result.png;fs.writeFileSync('artifacts/creature-lab/anchor-visual-states.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
