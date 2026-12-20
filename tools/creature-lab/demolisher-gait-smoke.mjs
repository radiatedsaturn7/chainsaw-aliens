import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Page.navigate',{url:base+'/tools/creature-lab/index.html'});
 for(let i=0;i<120;i++){if(await page.evaluate(()=>document.querySelector('#creature')?.options.length===15))break;await new Promise(r=>setTimeout(r,100));}
 const result=await page.evaluate(async()=>{
  const {updateCreatureViewer,drawCreatureViewer}=await import('/tools/creature-lab/viewer.js'),{creatureDefinition}=await import('/src/creatures/CreatureCatalog.js');
  document.querySelector('#creature').value='demolisher';await updateCreatureViewer('demolisher');document.querySelector('#yaw').value=.65;
  const canvas=document.querySelector('#mesh'),stream=canvas.captureStream(20),recorder=new MediaRecorder(stream,{mimeType:'video/webm'}),chunks=[],shots=[],done=new Promise(resolve=>recorder.onstop=resolve);recorder.ondataavailable=e=>chunks.push(e.data);recorder.start();
  for(const attack of [{id:'locomotion',anticipation:.5,active:1,recovery:2.5},{id:'damaged-left-locomotion',anticipation:.6,active:1.2,recovery:3},{id:'damaged-right-locomotion',anticipation:.6,active:1.2,recovery:3}]){
   const clip=document.querySelector('#clip');clip.value=attack.id;clip.dispatchEvent(new Event('change'));const duration=attack.anticipation+attack.active+attack.recovery;
   const times=[attack.anticipation*.8,attack.anticipation+attack.active*.5,attack.anticipation+attack.active+attack.recovery*.5];let next=0;
   for(let time=0;time<=duration;time+=.05){const slider=document.querySelector('#poseTime');slider.value=time%(attack.id==='locomotion'?2:2.4);slider.dispatchEvent(new Event('input'));drawCreatureViewer(0,false,true);if(next<times.length&&time>=times[next]){shots.push({name:attack.id+'-'+['windup','strike','recovery'][next++],png:canvas.toDataURL()});}await new Promise(r=>setTimeout(r,50));}
  }
  recorder.stop();await done;stream.getTracks().forEach(t=>t.stop());const video=await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsDataURL(new Blob(chunks,{type:'video/webm'}));});return {video,shots};
 });
 assert.equal(result.shots.length,9);fs.writeFileSync(out+'/demolisher-gaits.webm',Buffer.from(result.video.split(',')[1],'base64'));for(const shot of result.shots)fs.writeFileSync(out+'/demolisher-'+shot.name+'.png',Buffer.from(shot.png.split(',')[1],'base64'));console.log('Recorded healthy and two damaged Demolisher gaits with nine captures');
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
