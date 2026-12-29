import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
const creature=process.argv[2]||'scroller';assert(/^[a-z-]+$/.test(creature));
const expected=JSON.parse(fs.readFileSync('artifacts/creature-lab/'+creature+'-survival-game.json','utf8')).recording;assert(expected);
process.env.CDP_URL||='http://127.0.0.1:9235';const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),p=await dialoguePage(target.id);
try{
 await p.call('Page.enable');await p.call('Network.enable');await p.call('Network.setCacheDisabled',{cacheDisabled:true});await p.call('Network.setBypassServiceWorker',{bypass:true});await p.call('Page.navigate',{url:'http://127.0.0.1:8000/assets/creatures/concepts/README.md'});
 const result=await p.evaluate(async({creature,expected})=>{
  const video=document.createElement('video'),canvas=document.createElement('canvas');canvas.width=expected.width;canvas.height=expected.height;const ctx=canvas.getContext('2d',{willReadFrequently:true});
  const event=(name,action)=>new Promise((resolve,reject)=>{const timer=setTimeout(()=>finish(Error('Timeout '+name)),10000),ok=()=>finish(),error=()=>finish(Error('Decode error '+name));function finish(err){clearTimeout(timer);video.removeEventListener(name,ok);video.removeEventListener('error',error);err?reject(err):resolve();}video.addEventListener(name,ok);video.addEventListener('error',error);action();});
  await event('loadedmetadata',()=>{video.src='/artifacts/creature-lab/'+creature+'-survival-game.webm';});
  const samples=[];
  for(const time of [.05,video.duration*.25,video.duration*.5,video.duration-.025]){
   await event('seeked',()=>{video.currentTime=time;});ctx.drawImage(video,0,0);const data=ctx.getImageData(0,0,canvas.width,canvas.height).data;let hash=2166136261;for(let i=0;i<data.length;i+=16)hash=Math.imul(hash^data[i],16777619)>>>0;
   samples.push({time,hash,png:canvas.toDataURL()});
  }
  const decoded=ctx.getImageData(0,0,canvas.width,canvas.height).data,image=new Image();image.src='/artifacts/creature-lab/'+creature+'-survival-canvas.png';await image.decode();ctx.drawImage(image,0,0);const original=ctx.getImageData(0,0,canvas.width,canvas.height).data;let sum=0;for(let i=0;i<original.length;i++)if(i%4!==3)sum+=Math.abs(decoded[i]-original[i]);
  const result={duration:video.duration,width:video.videoWidth,height:video.videoHeight,finalMeanAbsoluteError:sum/(original.length*.75),samples};video.removeAttribute('src');video.load();return result;
 },{creature,expected});
 for(const [index,sample]of result.samples.entries()){fs.writeFileSync('artifacts/creature-lab/'+creature+'-decoded-'+index+'.png',Buffer.from(sample.png.split(',')[1],'base64'));delete sample.png;}
 assert(Math.abs(result.duration-expected.durationMs/1000)<.01);assert.equal(result.width,expected.width);assert.equal(result.height,expected.height);assert(new Set(result.samples.map(s=>s.hash)).size>=3,'Recording must contain changing frames');assert(result.finalMeanAbsoluteError<8,'Final decoded frame matches captured defeat');
 fs.writeFileSync('artifacts/creature-lab/'+creature+'-video-verification.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}finally{p.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
