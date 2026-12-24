import fs from 'node:fs';
import {dialoguePage} from '../dialogue-cdp.mjs';
const page=await dialoguePage();
const reports=[];
for(const outfit of ['casual','lab']){
 await page.call('Page.navigate',{url:'http://localhost:8000/tools/character/self-portrait/preview.html?outfit='+outfit});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.ready);if(ready)break;await new Promise(r=>setTimeout(r,500));}
 if(!ready)throw Error('Export preview did not load '+outfit);
 const report=await page.evaluate(()=>{
  const v=preview;v.renderer.setAnimationLoop(null);const meshes=[];v.gltf.scene.traverse(o=>{if(o.isSkinnedMesh)meshes.push(o);});
  const clips=v.gltf.animations.map(c=>{for(const time of [0,c.duration*.25,c.duration*.65]){v.setPose(c.name,time);if(!meshes.every(m=>m.skeleton.bones.every(b=>b.matrixWorld.elements.every(Number.isFinite))))throw Error('Invalid pose '+c.name);}return c.name;});
  return {clips,bones:meshes.map(m=>m.skeleton.bones.length)};
 });
 if(report.clips.length!==14||report.bones.some(n=>n!==163))throw Error('Missing animations or skeleton');
 reports.push({outfit,...report});console.log(outfit,report.clips.length,'clips, finite poses');
}
fs.writeFileSync('artifacts/self-portrait/wardrobe/export-validation.json',JSON.stringify(reports,null,2));page.close();
