import {dialoguePage} from './dialogue-cdp.mjs';
import {writeFile} from 'node:fs/promises';
const page=await dialoguePage();
const result=await page.evaluate(async()=>{
 const d=designer,{dialogueAnimations,sequenceSample}=await import('/src/ui/characterStudio/dialogue-animation.js');
 const T=await import('/src/ui/characterStudio/vendor/three.module.js');
 d.renderer.setAnimationLoop(null);d.renderer.setPixelRatio(1);d.renderer.setSize(320,520,false);d.camera.aspect=320/520;d.camera.position.set(.9,1.2,3.35);d.camera.lookAt(0,.9,0);d.camera.updateProjectionMatrix();
 const canvas=document.createElement('canvas');canvas.width=320;canvas.height=550;const ctx=canvas.getContext('2d');
 const stream=canvas.captureStream(0),track=stream.getVideoTracks()[0],chunks=[];
 const mime=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));
 if(!mime)throw Error('No supported WebM encoder');
 const recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:1800000});
 recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};const stopped=new Promise(r=>recorder.onstop=r);recorder.start();
 const reports=[];
 for(const clip of dialogueAnimations){
  const start=performance.now();let frames=0,maxSupportDrift=0,anchor=null,minFoot=Infinity;
  while(true){
   const t=Math.min((performance.now()-start)/1000,clip.duration);
   d.runtime.pose(d.character,clip.name,t);d.renderer.render(d.scene,d.camera);
   ctx.fillStyle='#20252d';ctx.fillRect(0,0,320,550);ctx.drawImage(d.renderer.domElement,0,30);ctx.fillStyle='white';ctx.font='14px sans-serif';ctx.fillText(clip.label+' · '+t.toFixed(1)+' s',8,20);track.requestFrame();frames++;
   const foot=d.character.byName.foot_L.getWorldPosition(new T.Vector3());anchor??=foot.clone();maxSupportDrift=Math.max(maxSupportDrift,foot.distanceTo(anchor));minFoot=Math.min(minFoot,foot.y);
   if(t>=clip.duration)break;await new Promise(r=>setTimeout(r,70));
  }
  reports.push({name:clip.name,frames,maxSupportDrift,ankleHeight:minFoot});
 }
 recorder.stop();await stopped;stream.getTracks().forEach(t=>t.stop());
 const bytes=new Uint8Array(await new Blob(chunks,{type:mime}).arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=32768)binary+=String.fromCharCode(...bytes.subarray(i,i+32768));window.dialoguePlayback=btoa(binary);
 // Exercise control wiring and upper-body exports independently of appearance.
 document.getElementById('dialogue-sequence').click();const sequenceStarted=!document.getElementById('paused').checked&&document.getElementById('motion').value===dialogueAnimations[0].name;
 document.getElementById('paused').checked=true;
 const layers=d.runtime.clipsFor(d.character,{dialogueOnly:true,upperBodyOnly:true,handedness:'left',intensity:.7});
 const maskValid=layers.every(c=>c.tracks.every(t=>!/^(root|pelvis_|upperleg|lowerleg|foot_|toe|eye_|jaw\.)/.test(t.name)));
 const body=d.runtime.clipsFor(d.character,{dialogueOnly:true});
 const rig=d.character.byName.root.clone(true);const {GLTFExporter}=await import('/src/ui/characterStudio/vendor/GLTFExporter.js'),{GLTFLoader}=await import('/src/ui/characterStudio/vendor/GLTFLoader.js');
 const glb=await new GLTFExporter().parseAsync(rig,{binary:true,animations:body});
 const loaded=await new GLTFLoader().parseAsync(glb,'');
 const roundtrip=loaded.animations.map(c=>({name:c.name,duration:c.duration,valid:c.validate(),tracks:c.tracks.length}));
 return {reports,sequenceStarted,maskValid,roundtrip,videoBytes:bytes.length,mime};
});
await writeFile('artifacts/dialogue-animations/playback-review.json',JSON.stringify(result,null,2));
await writeFile('artifacts/dialogue-animations/dialogue-playback.webm',Buffer.from(await page.evaluate(()=>window.dialoguePlayback),'base64'));
console.log(JSON.stringify(result));page.close();
