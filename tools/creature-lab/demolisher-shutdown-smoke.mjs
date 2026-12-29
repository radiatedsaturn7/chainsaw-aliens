import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
const lod=Number(process.env.DEMOLISHER_LOD||0),prefix=lod?'demolisher-lod'+lod:'demolisher';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Page.navigate',{url:base+'/tools/creature-lab/index.html'});
 for(let i=0;i<120;i++){if(await page.evaluate(()=>document.querySelector('#creature')?.options.length===15))break;await new Promise(r=>setTimeout(r,100));}
 const result=await page.evaluate(async lod=>{
  const {updateCreatureViewer,drawCreatureViewer}=await import('/tools/creature-lab/viewer.js'),{createCreatureState}=await import('/src/creatures/CreatureCombat.js');
  document.querySelector('#lod').value=lod;document.querySelector('#creature').value='demolisher';await updateCreatureViewer('demolisher');document.querySelector('#yaw').value=.65;
  const state=createCreatureState('demolisher');for(const id of ['left-actuator','right-actuator']){state.components[id].failed=true;state.components[id].health=0;}
  const canvas=document.querySelector('#mesh'),stream=canvas.captureStream(20),recorder=new MediaRecorder(stream,{mimeType:'video/webm'}),chunks=[],shots=[],done=new Promise(resolve=>recorder.onstop=resolve);recorder.ondataavailable=e=>chunks.push(e.data);recorder.start();
  for(const attack of [{id:'defeat',anticipation:.3,active:.5,recovery:1},{id:'post-defeat',anticipation:.2,active:.3,recovery:.5}]){
   if(attack.id==='post-defeat'){state.components.core.failed=true;state.components.core.health=0;}const clip=document.querySelector('#clip');clip.value=attack.id;clip.dispatchEvent(new Event('change'));const duration=attack.anticipation+attack.active+attack.recovery;
   const times=[attack.anticipation*.8,attack.anticipation+attack.active*.5,attack.anticipation+attack.active+attack.recovery*.5];let next=0;
   for(let time=0;time<=duration;time+=.05){const slider=document.querySelector('#poseTime');slider.value=time;slider.dispatchEvent(new Event('input'));drawCreatureViewer(0,false,true,state);if(next<times.length&&time>=times[next]){shots.push({name:attack.id+'-'+['windup','strike','recovery'][next++],png:canvas.toDataURL()});}await new Promise(r=>setTimeout(r,50));}
  }
  recorder.stop();await done;stream.getTracks().forEach(t=>t.stop());const video=await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsDataURL(new Blob(chunks,{type:'video/webm'}));});return {video,shots};
 },lod);
 assert.equal(result.shots.length,6);fs.writeFileSync(out+'/'+prefix+'-shutdown.webm',Buffer.from(result.video.split(',')[1],'base64'));for(const shot of result.shots)fs.writeFileSync(out+'/'+prefix+'-'+shot.name+'.png',Buffer.from(shot.png.split(',')[1],'base64'));console.log('Recorded Demolisher shutdown and stable resting pose with six captures');
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
