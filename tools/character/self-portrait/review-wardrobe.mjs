import fs from 'node:fs';
import {dialoguePage} from '../dialogue-cdp.mjs';
const page=await dialoguePage();
await page.call('Network.clearBrowserCache',{});
await page.call('Page.navigate',{url:'http://localhost:8000/src/ui/characterStudio/designer.html?character=self-portrait&wardrobe-review=1'});
let ready=false;
for(let i=0;i<240;i++){ready=await page.evaluate(()=>window.designer?.ready);if(ready)break;await new Promise(r=>setTimeout(r,500));}
if(!ready)throw Error('Rob designer did not load: '+await page.evaluate(()=>document.querySelector('#status').textContent));
fs.mkdirSync('artifacts/self-portrait/wardrobe',{recursive:true});
console.log(await page.evaluate(()=>({name:designer.snapshot().name,outfits:designer.snapshot().wardrobe,labels:[...document.querySelector('#outfit').options].filter(o=>!o.disabled).map(o=>o.textContent)})));
for(const outfit of ['casual','classic']){
 await page.evaluate(outfit=>{const s=document.querySelector('#outfit');s.value=outfit;s.dispatchEvent(new Event('change'));if(designer.character.outfit!==outfit)throw Error('Outfit switch failed: '+outfit);designer.renderer.setAnimationLoop(null);designer.renderer.setPixelRatio(1);designer.renderer.setSize(800,1000,false);designer.camera.aspect=.8;},outfit);
 for(const [view,position,target,motion,time]of [
  ['front',[0,1.10,3.8],[0,1.02,0],'idle',0],
  ['threequarter',[2.2,1.35,3.1],[0,1.03,0],'idle',0],
  ['walk',[1.5,1.15,3.5],[0,1.02,0],'walk',.35],
  ['head',[.22,1.85,.9],[0,1.80,.06],'idle',0]
 ]){
  const image=await page.evaluate(({position,target,motion,time})=>{designer.runtime.pose(designer.character,motion,time);designer.camera.position.fromArray(position);designer.camera.lookAt(...target);designer.camera.updateProjectionMatrix();designer.renderer.render(designer.scene,designer.camera);return designer.renderer.domElement.toDataURL().split(',')[1];},{position,target,motion,time});
  fs.writeFileSync(`artifacts/self-portrait/wardrobe/${outfit}-${view}.png`,Buffer.from(image,'base64'));
 }
 console.log('Captured',outfit,await page.evaluate(()=>({parts:designer.character.parts.length,materials:designer.character.mesh.material.map(m=>m.name),hair:designer.character.mats.hairstrands.color.getHexString()})));
}
page.close();
