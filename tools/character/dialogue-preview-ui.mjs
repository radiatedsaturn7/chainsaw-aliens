import {dialoguePage} from './dialogue-cdp.mjs';import {writeFile} from 'node:fs/promises';
const page=await dialoguePage();await page.call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
await new Promise(r=>setTimeout(r,300));
const report=await page.evaluate(()=>{
 const d=designer;document.querySelector('aside').classList.add('host-open');document.getElementById('dialogue-speed').closest('details').open=true;document.getElementById('dialogue-sequence').scrollIntoView({block:'center'});
 document.getElementById('dialogue-intensity').value='.7';document.getElementById('dialogue-speed').value='1.25';document.getElementById('dialogue-hand').value='left';document.getElementById('dialogue-sequence').click();
 const started=!document.getElementById('paused').checked;document.getElementById('paused').checked=true;
 d.runtime.pose(d.character,'dialogue_explain_casual',1.8,{handedness:'left',intensity:.7});d.renderer.render(d.scene,d.camera);
 const bounds=id=>{const r=document.getElementById(id).getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,visible:r.width>0&&r.height>0};};
 return {viewport:[innerWidth,innerHeight],started,motions:[...document.getElementById('motion').options].map(o=>o.value),actions:['host-pan','host-menu','host-undo','host-redo','host-play','host-hotbar','host-zoom'].map(id=>({id,...bounds(id)})),sequence:bounds('dialogue-sequence')};
});
const image=await page.call('Page.captureScreenshot',{format:'png'});await writeFile('artifacts/dialogue-animations/portrait-preview.png',Buffer.from(image.data,'base64'));await writeFile('artifacts/dialogue-animations/portrait-ui.json',JSON.stringify(report,null,2));
await page.call('Emulation.clearDeviceMetricsOverride',{});await page.evaluate(()=>{document.querySelector('aside').classList.remove('host-open');document.getElementById('dialogue-intensity').value='1';document.getElementById('dialogue-speed').value='1';document.getElementById('dialogue-hand').value='right';});page.close();console.log(JSON.stringify(report));
