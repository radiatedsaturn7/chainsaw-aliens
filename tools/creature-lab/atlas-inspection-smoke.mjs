import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),p=await dialoguePage(target.id);
try{
 await p.call('Page.enable');await p.call('Network.enable');await p.call('Network.setCacheDisabled',{cacheDisabled:true});await p.call('Page.navigate',{url:'http://127.0.0.1:8000/tools/creature-lab/index.html'});
 for(let i=0;i<120;i++){if(await p.evaluate(()=>document.querySelector('#creature')?.options.length===15))break;await new Promise(r=>setTimeout(r,100));}
 const rows=[];
 for(const mode of ['map-baseColor','map-normal','map-roughness','map-metallic','map-emissive','runtime']){
  await p.evaluate(mode=>{const s=document.querySelector('#surface');s.value=mode;s.dispatchEvent(new Event('change'));},mode);
  let status='';for(let i=0;i<200;i++){status=await p.evaluate(()=>document.querySelector('#meshStatus').textContent);if(status.startsWith(mode==='runtime'?'WIP:':'Raw '+mode.slice(4)))break;if(/stale|unavailable|Renderer error/.test(status))throw Error(status);await new Promise(r=>setTimeout(r,100));}
  assert(status.startsWith(mode==='runtime'?'WIP:':'Raw '+mode.slice(4)),status);
  const row=await p.evaluate(async mode=>{const {drawCreatureViewer}=await import('/tools/creature-lab/viewer.js');drawCreatureViewer(0,false,true);const canvas=document.querySelector('#mesh'),pixels=canvas.getContext('2d').getImageData(0,0,800,600).data;let opaque=0;for(let i=3;i<pixels.length;i+=4)if(pixels[i])opaque++;return {mode,status:document.querySelector('#meshStatus').textContent,opaque,disabled:document.querySelector('#clip').disabled,lodDisabled:document.querySelector('#lod').disabled,png:canvas.toDataURL()};},mode);
  assert(row.opaque>10000);assert.equal(row.disabled,mode!=='runtime');assert.equal(row.lodDisabled,mode!=='runtime');
  fs.writeFileSync('artifacts/creature-lab/atlas-'+mode+'.png',Buffer.from(row.png.split(',')[1],'base64'));delete row.png;rows.push(row);
 }
 const ids=await p.evaluate(()=>Array.from(document.querySelector('#creature').options,o=>o.value)),roster=[];
 for(const id of ids){
  await p.evaluate(id=>{const mode=document.querySelector('#surface');mode.value='map-normal';const select=document.querySelector('#creature');select.value=id;select.dispatchEvent(new Event('change'));},id);
  let status='';for(let i=0;i<300;i++){status=await p.evaluate(()=>document.querySelector('#meshStatus').textContent);if(status.startsWith('Raw normal'))break;if(/stale|unavailable|Renderer error/.test(status))throw Error(id+': '+status);await new Promise(r=>setTimeout(r,100));}
  assert(status.startsWith('Raw normal'),id+': '+status);roster.push({id,status});
 }
 await p.call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});
 const width=await p.evaluate(()=>({page:document.documentElement.scrollWidth,viewport:innerWidth}));assert(width.page<=width.viewport);
 fs.writeFileSync('artifacts/creature-lab/atlas-inspection-browser.json',JSON.stringify({rows,roster,width},null,2));console.log(JSON.stringify({rows,roster,width}));
}finally{p.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
