import fs from 'node:fs';
import {dialoguePage} from '../dialogue-cdp.mjs';
const page=await dialoguePage();
const clips=['idle','walk','wave','tpose',...JSON.parse(fs.readFileSync('src/ui/characterStudio/animations/dialogue-library.json')).clips.map(c=>c.name)];
const report=await page.evaluate(clips=>{
 const designer=window.designer,c=designer.character;
 if(c.outfit!=='gaby')throw Error('Select Cait’s gaby outfit first');
 for(const clip of clips)for(const time of [0,.35,.8]){
  designer.runtime.pose(c,clip,time);c.skeleton.update();
  if(!Array.from(c.skeleton.boneMatrices).every(Number.isFinite))throw Error('Invalid pose: '+clip);
 }
 const visible=c.root.children.filter(m=>m.isSkinnedMesh).flatMap(m=>m.userData.materialParts?.map(p=>p.name)||[m.name]);
 if(visible.some(n=>/^(Classic|Casual|Winter|Soccer|Julia)_/.test(n)))throw Error('Other outfit geometry leaked into gaby');
 if(!visible.includes('Gaby_blouse')||!visible.includes('Gaby_boots'))throw Error('Missing gaby geometry');
 designer.runtime.pose(c,'idle',0);designer.view('body');dispatchEvent(new Event('resize'));designer.resumeRendering();
 return {outfit:c.outfit,clips:clips.length,bones:c.bones.length,checkedPoses:clips.length*3};
},clips);
fs.mkdirSync('artifacts/cait-gaby',{recursive:true});
fs.writeFileSync('artifacts/cait-gaby/animation-validation.json',JSON.stringify(report,null,2)+'\n');
console.log(report);
page.close();
