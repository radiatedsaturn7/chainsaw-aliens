import fs from 'node:fs';
import {dialoguePage} from '../dialogue-cdp.mjs';
const stage=process.argv[2]||'after',page=await dialoguePage(process.env.DIALOGUE_TARGET||'1BF466B9FAC5DE14C69B740C92F01F00');
await page.call('Network.clearBrowserCache',{});await page.call('Page.navigate',{url:'http://localhost:8000/src/ui/characterStudio/designer.html?character=self-portrait&head-review='+stage});
let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.designer?.ready);if(ready)break;await new Promise(r=>setTimeout(r,500));}if(!ready)throw Error('Designer unavailable');
const dir='artifacts/self-portrait/head-'+stage;fs.mkdirSync(dir,{recursive:true});
for(const outfit of ['casual','classic']){
 await page.evaluate(outfit=>{const s=document.querySelector('#outfit');s.value=outfit;s.dispatchEvent(new Event('change'));designer.renderer.setAnimationLoop(null);designer.renderer.setPixelRatio(1);designer.renderer.setSize(640,640,false);designer.camera.aspect=1;designer.runtime.pose(designer.character,'idle',0);window.headShots=[];window.headSheet=document.createElement("canvas");headSheet.width=headSheet.height=1260;},outfit);
 for(let i=0;i<9;i++){
 const shot=await page.evaluate(i=>{const a=i*Math.PI/4,c=designer.camera;c.up.set(0,i===8?0:1,i===8?-1:0);c.position.set(i===8?0:Math.sin(a)*.72,i===8?2.55:1.86,i===8?.04:.04+Math.cos(a)*.72);c.lookAt(0,1.82,.04);c.updateProjectionMatrix();designer.renderer.render(designer.scene,c);const url=designer.renderer.domElement.toDataURL();headShots.push(url);const ctx=headSheet.getContext('2d'),x=i%3*420,y=Math.floor(i/3)*420;ctx.drawImage(designer.renderer.domElement,x,y,420,420);ctx.fillStyle='white';ctx.font='20px sans-serif';ctx.fillText(i===8?'Top':`${i*45}°`,x+12,y+28);return url.split(',')[1];},i);
 fs.writeFileSync(`${dir}/${outfit}-${i===8?'top':i*45}.png`,Buffer.from(shot,'base64'));
 }
 const sheet=await page.evaluate(()=>headSheet.toDataURL().split(',')[1]);fs.writeFileSync(`${dir}/${outfit}-sheet.png`,Buffer.from(sheet,'base64'));console.log('Captured',outfit,stage,'eight angles + top');
}page.close();
