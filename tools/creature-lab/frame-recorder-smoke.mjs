import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),p=await dialoguePage(target.id);
try{
 await p.call('Page.enable');await p.call('Page.navigate',{url:'http://127.0.0.1:8000/assets/creatures/concepts/README.md'});
 const result=await p.evaluate(async()=>{
  const {createReviewRecorder}=await import('/tools/creature-lab/frame-recorder.js'),canvas=document.createElement('canvas');canvas.width=320;canvas.height=180;const ctx=canvas.getContext('2d'),recorder=await createReviewRecorder(canvas);
  const colors=['rgb(220,30,20)','rgb(20,210,30)','rgb(30,40,220)'];
  for(let i=0;i<60;i++){ctx.fillStyle=colors[Math.floor(i/20)];ctx.fillRect(0,0,320,180);await recorder.capture();}
  const {blob,...metadata}=await recorder.finish(),video=document.createElement('video'),url=URL.createObjectURL(blob);
  try{
   await new Promise((resolve,reject)=>{video.onloadedmetadata=resolve;video.onerror=()=>reject(Error('Video decode failed'));video.src=url;});
   const samples=[];for(const time of [.2,1.2,2.2]){await new Promise((resolve,reject)=>{video.onseeked=resolve;video.onerror=()=>reject(Error('Video seek failed'));video.currentTime=time;});ctx.drawImage(video,0,0);samples.push({time,color:Array.from(ctx.getImageData(100,80,1,1).data).slice(0,3)});}
   return {...metadata,bytes:blob.size,decodedDuration:video.duration,samples};
  }finally{video.removeAttribute('src');video.load();URL.revokeObjectURL(url);}
 });
 assert.equal(result.frames,60);assert.equal(result.durationMs,3000);assert(Math.abs(result.decodedDuration-3)<.01);for(const [i,rgb]of [[0,[220,30,20]],[1,[20,210,30]],[2,[30,40,220]]])for(let c=0;c<3;c++)assert(Math.abs(result.samples[i].color[c]-rgb[c])<12);
 fs.writeFileSync('artifacts/creature-lab/frame-recorder-browser.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}finally{p.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
