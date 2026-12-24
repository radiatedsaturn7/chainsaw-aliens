import fs from 'node:fs';
import {dialoguePage} from '../dialogue-cdp.mjs';
const stage=process.argv[2]||'after',page=await dialoguePage(process.env.DIALOGUE_TARGET||'1BF466B9FAC5DE14C69B740C92F01F00');
await page.call('Network.clearBrowserCache',{});await page.call('Page.navigate',{url:'http://localhost:8000/src/ui/characterStudio/designer.html?character=self-portrait&straight-pants-review='+stage});
let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.designer?.ready);if(ready)break;await new Promise(r=>setTimeout(r,500));}if(!ready)throw Error('Designer unavailable');
const dir='artifacts/self-portrait/straight-pants-'+stage;fs.mkdirSync(dir,{recursive:true});
await page.evaluate(()=>{const s=document.querySelector('#outfit');s.value='classic';s.dispatchEvent(new Event('change'));designer.renderer.setAnimationLoop(null);designer.renderer.setPixelRatio(1);designer.renderer.setSize(700,900,false);designer.camera.aspect=7/9;window.coatSheet=document.createElement('canvas');coatSheet.width=1400;coatSheet.height=1800;});
for(const outfit of ['casual','classic']){
 await page.evaluate(outfit=>{const s=document.querySelector('#outfit');s.value=outfit;s.dispatchEvent(new Event('change'));},outfit);
for(const pose of ['boots','boots-walk']){
 for(let i=0;i<16;i++){
 const shot=await page.evaluate(({i,pose})=>{designer.runtime.pose(designer.character,pose==='boots-walk'?'walk':'idle',pose==='boots-walk'?.35:0);const a=i*Math.PI/8,c=designer.camera;c.up.set(0,1,0);const head=pose==='goggles',radius=pose==='boots-walk'?2.3:1.9;c.position.set(Math.sin(a)*radius, .70,(head?.04:.04)+Math.cos(a)*radius);c.lookAt(0,.55,.04);c.updateProjectionMatrix();designer.renderer.render(designer.scene,c);const x=i%4*350,y=Math.floor(i/4)*450,ctx=coatSheet.getContext('2d');ctx.drawImage(designer.renderer.domElement,x,y,350,450);ctx.fillStyle='white';ctx.font='18px sans-serif';ctx.fillText(`${i*22.5}°`,x+10,y+25);return designer.renderer.domElement.toDataURL().split(',')[1];},{i,pose});
 fs.writeFileSync(`${dir}/${outfit}-${pose}-${i*22.5}.png`,Buffer.from(shot,'base64'));
 }
 fs.writeFileSync(`${dir}/${outfit}-${pose}-sheet.png`,Buffer.from(await page.evaluate(()=>coatSheet.toDataURL().split(',')[1]),'base64'));console.log('Captured',stage,pose,'16 angles');
}}page.close();
