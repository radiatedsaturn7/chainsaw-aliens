import fs from 'node:fs';
import {dialoguePage} from './dialogue-cdp.mjs';
const page=await dialoguePage();
await page.call('Network.clearBrowserCache',{});await page.call('Page.navigate',{url:'http://localhost:8000/src/ui/characterStudio/designer.html?character=cait&wardrobe-review=restored-face'});
let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.designer?.ready);if(ready)break;await new Promise(r=>setTimeout(r,500));}if(!ready)throw Error('Designer unavailable');
const clips=['idle','walk','wave','tpose',...JSON.parse(fs.readFileSync('src/ui/characterStudio/animations/dialogue-library.json')).clips.map(c=>c.name)];
for(const outfit of ['winter2','cowgirl']){
 const dir='artifacts/cait-'+outfit;fs.mkdirSync(dir,{recursive:true});
 const report=await page.evaluate(({outfit,clips})=>{const d=designer,s=document.querySelector('#outfit');s.value=outfit;s.dispatchEvent(new Event('change'));d.renderer.setAnimationLoop(null);const c=d.character;if(c.outfit!==outfit)throw Error('Selection failed');for(const clip of clips)for(const t of [0,.35,.8]){d.runtime.pose(c,clip,t);c.skeleton.update();if(!Array.from(c.skeleton.boneMatrices).every(Number.isFinite))throw Error('Invalid pose');}return {outfit,checkedPoses:clips.length*3,bones:c.bones.length};},{outfit,clips});
 for(const pose of ['idle','walk'])for(const [name,pos]of [['front',[0,1.15,3.3]],['side',[3.3,1.15,0]],['rear',[0,1.15,-3.3]],['threequarter',[2.3,1.15,2.3]]]){
 const png=await page.evaluate(({pose,pos})=>{const d=designer;d.runtime.pose(d.character,pose,pose==='walk'?.35:0);d.renderer.setPixelRatio(1);d.renderer.setSize(700,900,false);d.camera.aspect=7/9;d.camera.position.fromArray(pos);d.camera.lookAt(0,.88,0);d.camera.updateProjectionMatrix();d.renderer.render(d.scene,d.camera);return d.renderer.domElement.toDataURL().split(',')[1];},{pose,pos});fs.writeFileSync(`${dir}/${pose}-${name}.png`,Buffer.from(png,'base64'));}
 fs.writeFileSync(dir+'/validation.json',JSON.stringify(report,null,2)+'\n');console.log(report);
}
page.close();
