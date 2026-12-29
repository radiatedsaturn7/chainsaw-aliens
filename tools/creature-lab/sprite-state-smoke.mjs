import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__spriteErrors=[];window.addEventListener("error",e=>__spriteErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/tools/creature-lab/index.html'});
 let ready=false;for(let i=0;i<120;i++){ready=await page.evaluate(()=>document.querySelector('#creature')?.options.length===15);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);
 const result=await page.evaluate(async()=>{
  const {default:Creature}=await import('/src/creatures/CreatureEntity.js'),{CREATURE_CATALOG}=await import('/src/creatures/CreatureCatalog.js'),{modelSprites}=await import('/src/model3d/ModelSprites.js');
  const entities={},rigs=[];
  for(const id of Object.keys(CREATURE_CATALOG)){
   const e=new Creature(id,0,0);e.manifestAlpha=1;entities[id]=e;const v=e.getRenderModelSceneVisual();modelSprites.image(v.model,v.time,{width:192,height:256,visual:v});rigs.push({id,gpu:!!modelSprites.renderer.root.userData.gpuRig});
  }
  const gallery=document.createElement('canvas');gallery.width=600;gallery.height=600;const ctx=gallery.getContext('2d');ctx.fillStyle='#20252a';ctx.fillRect(0,0,600,600);ctx.fillStyle='#ffffff';ctx.font='15px sans-serif';
  const d=entities.display,visual=d.getRenderModelSceneVisual(),snapshot=()=>modelSprites.renderer.root.children.filter(m=>m.isMesh).map(m=>Array.from(m.geometry.getAttribute('color')?.array||[]));
  const draw=(v,x,y,label,withVisual=true)=>{const c=modelSprites.image(v.model,v.time,{width:192,height:256,...(withVisual?{visual:v}:{})});ctx.drawImage(c,x,y);ctx.fillText(label,x+5,y+18);return c;};
  draw(visual,0,30,'Intact');await new Promise(r=>setTimeout(r,500));draw(visual,0,30,'Intact');const before=snapshot();
  const failed={...visual,componentDamage:{...visual.componentDamage,exterior:{damage:1,failed:true}}};draw(failed,200,30,'Exterior destroyed');const damaged=snapshot();
  draw(visual,400,30,'Next intact instance',false);const restored=snapshot();
  const r=entities.residual,rv=r.getRenderModelSceneVisual(),sum=c=>{const a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<a.length;i+=4)n+=a[i];return n;};
  draw(rv,0,330,'Visible');await new Promise(r=>setTimeout(r,300));
  const full=sum(draw({...rv,alpha:1},0,330,'Visible')),faded=sum(draw({...rv,alpha:.25},200,330,'Quarter fade')),hidden=sum(modelSprites.image(rv.model,rv.time,{width:192,height:256,visual:{...rv,alpha:0}})),again=sum(draw({...rv,alpha:1},400,330,'Visible again'));
  const png=gallery.toDataURL();return {rigs,damageChanged:JSON.stringify(before)!==JSON.stringify(damaged),restored:JSON.stringify(before)===JSON.stringify(restored),full,faded,hidden,again,png,errors:__spriteErrors};
 });
 assert.equal(result.errors.length,0);assert(result.rigs.every(r=>r.gpu));assert(result.damageChanged);assert(result.restored);assert(result.full>0);assert(result.faded/result.full>.20&&result.faded/result.full<.30);assert.equal(result.hidden,0);assert.equal(result.again,result.full);
 fs.writeFileSync('artifacts/creature-lab/sprite-state-check.png',Buffer.from(result.png.split(',')[1],'base64'));delete result.png;fs.writeFileSync('artifacts/creature-lab/sprite-state-check.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
