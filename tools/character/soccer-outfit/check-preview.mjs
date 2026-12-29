import fs from 'node:fs';
import {dialoguePage} from '../dialogue-cdp.mjs';
const page=await dialoguePage();
const clips=['idle','walk','wave','tpose',...JSON.parse(fs.readFileSync('src/ui/characterStudio/animations/dialogue-library.json')).clips.map(c=>c.name)];
console.log(await page.evaluate(clips=>{
 const designer=window.designer,c=designer.character;
 if(c.outfit!=='soccer')throw Error('Select Cait’s soccer outfit first');
 for(const clip of clips)for(const time of [0,.35,.8]){
  designer.runtime.pose(c,clip,time);c.skeleton.update();
  if(!Array.from(c.skeleton.boneMatrices).every(Number.isFinite))throw Error('Invalid pose: '+clip);
 }
 const visible=c.root.children.filter(m=>m.isSkinnedMesh).flatMap(m=>m.userData.materialParts?.map(p=>p.name)||[m.name]);
 if(visible.some(n=>/^(Classic|Casual|Winter)_/.test(n)))throw Error('Other outfit geometry leaked into soccer');
 if(!visible.includes('Soccer_jersey')||!visible.includes('Soccer_cleats'))throw Error('Missing soccer geometry');
 designer.runtime.pose(c,'idle',0);designer.view('body');dispatchEvent(new Event('resize'));designer.resumeRendering();
 return {outfit:c.outfit,clips:clips.length,bones:c.bones.length,checkedPoses:clips.length*3};
},clips));
page.close();
