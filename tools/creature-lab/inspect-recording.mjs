import fs from 'node:fs';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const name=process.argv[2]||'demolisher-defeat-game';if(!/^[a-z0-9-]+$/.test(name))throw Error('Invalid recording name');
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),p=await dialoguePage(target.id);
try{
 await p.call('Page.enable');await p.call('Page.bringToFront');await p.call('Page.navigate',{url:'http://127.0.0.1:8000/tools/creature-lab/index.html'});
 for(let i=0;i<100;i++){if(await p.evaluate(()=>!!document.body))break;await new Promise(r=>setTimeout(r,50));}
 const result=await p.evaluate(async name=>{
  const v=document.createElement('video');document.body.replaceChildren(v);v.style.width='100%';v.muted=true;v.src=URL.createObjectURL(await(await fetch('/artifacts/creature-lab/'+name+'.webm')).blob());await new Promise((r,j)=>{v.onloadeddata=r;v.onerror=()=>j(Error('Video decode failed'));});
  const seek=t=>new Promise(r=>{v.onseeked=r;v.currentTime=t;});await seek(1e6);const duration=v.duration;
  const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;const ctx=c.getContext('2d'),shots=[];
  for(const t of [duration*.1,duration*.9,duration*.25,duration*.5,duration*.75]){
   // Paused seek completion provides the requested decoded frame. Playing
   // first can consume the final frame before a callback is installed.
   v.pause();await seek(t);
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   if(v.readyState<2)throw Error('Seek completed without decoded frame');
   ctx.drawImage(v,0,0);shots.push({time:v.currentTime,png:c.toDataURL()});
  }
  return {duration,width:v.videoWidth,height:v.videoHeight,shots};
 },name);
 for(let i=0;i<result.shots.length;i++){const shot=result.shots[i],data=Buffer.from(shot.png.split(',')[1],'base64');fs.writeFileSync('artifacts/creature-lab/'+name+'-frame-'+i+'.png',data);shot.hash=createHash('sha256').update(data).digest('hex');delete shot.png;}
 fs.writeFileSync('artifacts/creature-lab/'+name+'-recording.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 assert(result.duration>2);assert(result.shots[1].time-result.shots[0].time>result.duration*.7);assert.notEqual(result.shots[0].hash,result.shots[1].hash,'Recording must show changing frames');
}finally{p.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
