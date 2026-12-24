import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),p=await dialoguePage(target.id);
try{
 await p.call('Page.enable');await p.call('Page.bringToFront');await p.call('Network.enable');await p.call('Network.setCacheDisabled',{cacheDisabled:true});await p.call('Page.navigate',{url:'http://127.0.0.1:8000/tools/creature-lab/play.html?encounter=single'});
 let ready=false;for(let i=0;i<240;i++){ready=await p.evaluate(()=>document.querySelector('#visit')?.disabled===false);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);
 const result=await p.evaluate(async()=>{
  const g=document.querySelector('#gameFrame').contentWindow.__game,e=g.enemies.find(e=>e.creatureId==='demolisher'),ctx=g.ctx,fill=ctx.fillText,input=g.input.isDown,rows=[],seen=new Set();
  document.querySelector('#boxes').checked=true;g.player.x=e.x-95;g.player.vx=0;g.input.isDown=a=>a==='attack';
  try{
   for(let i=0;i<600&&seen.size<3;i++){
    g.player.invulnTimer=1;g.update(1/60);const phase=e.creatureState.phase;
    if(!['anticipation','active','recovery'].includes(phase)||seen.has(phase))continue;
    const labels=[];ctx.fillText=function(text,...args){if(String(text).includes(' · '+phase))labels.push(String(text));return fill.call(this,text,...args);};
    g.draw();ctx.fillText=fill;seen.add(phase);rows.push({phase,labels,png:g.canvas.toDataURL()});await new Promise(r=>setTimeout(r,50));
   }
   document.querySelector('#boxes').checked=false;const labels=[];ctx.fillText=function(text,...args){if(String(text).includes(' · recovery'))labels.push(String(text));return fill.call(this,text,...args);};g.draw();
   return {rows,disabledLabels:labels};
  }finally{ctx.fillText=fill;g.input.isDown=input;}
 });
 for(const row of result.rows){assert(row.labels.some(s=>s.includes(' · '+row.phase)));fs.writeFileSync('artifacts/creature-lab/attack-overlay-'+row.phase+'.png',Buffer.from(row.png.split(',')[1],'base64'));delete row.png;}
 assert.equal(result.rows.length,3);assert.equal(result.disabledLabels.length,0);fs.writeFileSync('artifacts/creature-lab/attack-overlay-browser.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}finally{p.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
