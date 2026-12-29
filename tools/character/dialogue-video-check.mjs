import {dialoguePage} from './dialogue-cdp.mjs';import {writeFile} from 'node:fs/promises';
const page=await dialoguePage();const result=await page.evaluate(async()=>{
 const {dialogueAnimations}=await import('/src/ui/characterStudio/dialogue-animation.js');const video=document.createElement('video');video.muted=true;video.preload='auto';video.src=URL.createObjectURL(await(await fetch('/artifacts/dialogue-animations/dialogue-playback-10fps.webm',{cache:'no-store'})).blob());
 await new Promise((resolve,reject)=>{video.onloadeddata=resolve;video.onerror=()=>reject(Error(video.error?.message||'Video decode failed'));setTimeout(()=>reject(Error('Video load timeout')),20000);});
 await video.play();await new Promise(r=>setTimeout(r,350));video.pause();
 const canvas=document.createElement('canvas');canvas.width=384;canvas.height=1720;const ctx=canvas.getContext('2d');let offset=0;const frames=[];
 for(const [i,clip] of dialogueAnimations.entries()){
  const time=offset+clip.duration*.5;await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Seek timeout')),15000);video.onseeked=()=>{clearTimeout(timer);resolve();};video.currentTime=time;});ctx.drawImage(video,(i%2)*192,Math.floor(i/2)*344);frames.push({clip:clip.name,expectedTime:time,time:video.currentTime});offset+=clip.duration;
 }
 window.dialogueDecoded=canvas.toDataURL().split(',')[1];return {duration:video.duration,width:video.videoWidth,height:video.videoHeight,error:video.error,decodedFrames:video.getVideoPlaybackQuality().totalVideoFrames,samples:frames};
});await writeFile('artifacts/dialogue-animations/video-validation.json',JSON.stringify(result,null,2));await writeFile('artifacts/dialogue-animations/decoded-playback.png',Buffer.from(await page.evaluate(()=>window.dialogueDecoded),'base64'));page.close();console.log(JSON.stringify(result));
if(Math.abs(result.duration-54.5)>.11||result.samples.length!==10||result.error||result.samples.some(s=>Math.abs(s.expectedTime-s.time)>.11))throw Error('Video validation failed');
