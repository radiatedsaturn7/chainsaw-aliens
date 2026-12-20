import {mkdir,writeFile} from 'node:fs/promises';
const out='artifacts/dialogue-animations';await mkdir(out,{recursive:true});
const {dialoguePage}=await import('./dialogue-cdp.mjs');const page=await dialoguePage();
if(!await page.evaluate(()=>window.designer?.ready))throw Error('Designer not ready');console.log('Designer ready');
const report=await page.evaluate(async()=>{
 const d=designer,T=await import('/src/ui/characterStudio/vendor/three.module.js');
 const {dialogueAnimations}=await import('/src/ui/characterStudio/dialogue-animation.js');
 d.renderer.setAnimationLoop(null);d.renderer.setPixelRatio(1);d.renderer.setSize(320,520,false);d.camera.aspect=320/520;d.camera.position.set(.9,1.2,3.35);d.camera.lookAt(0,.9,0);d.camera.updateProjectionMatrix();
 const results=[];const sheet=document.createElement('canvas');sheet.width=1280;sheet.height=dialogueAnimations.length*550;const ctx=sheet.getContext('2d');ctx.fillStyle='#20252d';ctx.fillRect(0,0,sheet.width,sheet.height);
 for(const [row,clip] of dialogueAnimations.entries()){
  const poses=[];for(const [column,fraction] of [0,.3,.55,.8].entries()){
   d.runtime.pose(d.character,clip.name,clip.duration*fraction);d.renderer.render(d.scene,d.camera);ctx.drawImage(d.renderer.domElement,column*320,row*550+30);ctx.fillStyle='white';ctx.font='15px sans-serif';ctx.fillText(clip.label+' '+(fraction*clip.duration).toFixed(1)+'s',column*320+8,row*550+22);
   poses.push({time:clip.duration*fraction,leftFoot:d.character.byName.foot_L.getWorldPosition(new T.Vector3()).toArray(),rightFoot:d.character.byName.foot_R.getWorldPosition(new T.Vector3()).toArray()});
  }results.push({name:clip.name,duration:clip.duration,poses});
 }
 window.dialogueSheet=sheet.toDataURL().split(',')[1];
 const clips=d.runtime.clipsFor(d.character);window.dialogueClips=clips;window.dialogueClipJSON=clips.filter(c=>c.name.startsWith('dialogue_')).map(c=>T.AnimationClip.toJSON(c));const checks=clips.map(c=>({name:c.name,duration:c.duration,tracks:c.tracks.length,valid:c.validate(),finite:c.tracks.every(t=>Array.from(t.values).every(Number.isFinite))}));
 return {bones:d.character.bones.length,checks,results,options:[...document.getElementById('motion').options].map(o=>o.value)};
});
await writeFile(out+'/review.json',JSON.stringify(report,null,2));await writeFile(out+'/contact-sheet.png',Buffer.from(await page.evaluate(()=>window.dialogueSheet),'base64'));await writeFile(out+'/clips.json',JSON.stringify(await page.evaluate(()=>window.dialogueClipJSON)));console.log(JSON.stringify(report.checks));page.close();
