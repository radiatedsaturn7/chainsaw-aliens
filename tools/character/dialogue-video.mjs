import {dialoguePage} from './dialogue-cdp.mjs';
import {writeFile} from 'node:fs/promises';
const page=await dialoguePage();
const clips=await page.evaluate(async()=>{
 const d=designer,{dialogueAnimations}=await import('/src/ui/characterStudio/dialogue-animation.js');
 if(!window.VideoEncoder)throw Error('WebCodecs unavailable');
 d.renderer.setAnimationLoop(null);d.renderer.shadowMap.enabled=false;d.renderer.setPixelRatio(1);d.renderer.setSize(192,320,false);d.camera.aspect=192/320;d.camera.position.set(.9,1.2,3.35);d.camera.lookAt(0,.9,0);d.camera.updateProjectionMatrix();
 const canvas=document.createElement('canvas');canvas.width=192;canvas.height=344;
 window.dialogueVideo={canvas,ctx:canvas.getContext('2d'),chunks:[],frame:0};const v=window.dialogueVideo;
 v.encoder=new VideoEncoder({output:chunk=>{const data=new Uint8Array(chunk.byteLength);chunk.copyTo(data);let s='';for(let i=0;i<data.length;i+=32768)s+=String.fromCharCode(...data.subarray(i,i+32768));v.chunks.push({timestamp:chunk.timestamp,key:chunk.type==='key',bytes:btoa(s)});},error:e=>{v.error=e.message;}});
 v.encoder.configure({codec:'vp8',width:192,height:344,bitrate:450000,framerate:10});
 return dialogueAnimations.map(c=>({name:c.name,label:c.label,duration:c.duration}));
});
for(const clip of clips){
 const result=await page.evaluate(async clip=>{
  const d=designer,v=window.dialogueVideo,count=Math.round(clip.duration*10);
  for(let i=0;i<count;i++){
   d.runtime.pose(d.character,clip.name,i/10);d.renderer.render(d.scene,d.camera);
   v.ctx.fillStyle='#20252d';v.ctx.fillRect(0,0,192,344);v.ctx.drawImage(d.renderer.domElement,0,24);v.ctx.fillStyle='white';v.ctx.font='11px sans-serif';v.ctx.fillText(clip.label,5,16);
   const frame=new VideoFrame(v.canvas,{timestamp:v.frame*100000,duration:100000});v.encoder.encode(frame,{keyFrame:i===0});frame.close();v.frame++;
   if(i%10===0)await new Promise(r=>setTimeout(r,0));
  }
  await v.encoder.flush();if(v.error)throw Error(v.error);return {name:clip.name,frames:count};
 },clip);console.log(JSON.stringify(result));
}
const chunks=await page.evaluate(async()=>{await dialogueVideo.encoder.flush();dialogueVideo.encoder.close();designer.renderer.shadowMap.enabled=true;return dialogueVideo.chunks;});page.close();
const id=h=>Buffer.from(h,'hex');
function size(n){for(let len=1;len<=8;len++)if(BigInt(n)<(1n<<BigInt(7*len))-1n){let v=BigInt(n)|(1n<<BigInt(7*len));const b=Buffer.alloc(len);for(let i=len-1;i>=0;i--){b[i]=Number(v&255n);v>>=8n;}return b;}throw Error('EBML size');}
const el=(tag,data)=>Buffer.concat([id(tag),size(data.length),data]);
const uint=(tag,n)=>{let len=1;while(n>=2**(8*len))len++;const b=Buffer.alloc(len);b.writeUIntBE(n,0,len);return el(tag,b);};
const str=(tag,s)=>el(tag,Buffer.from(s));
const header=el('1a45dfa3',Buffer.concat([uint('4286',1),uint('42f7',1),uint('42f2',4),uint('42f3',8),str('4282','webm'),uint('4287',2),uint('4285',2)]));
const duration=Buffer.alloc(8);duration.writeDoubleBE(chunks.length*100);
const info=el('1549a966',Buffer.concat([uint('2ad7b1',1000000),str('4d80','Chainsaw dialogue review'),str('5741','WebCodecs VP8'),el('4489',duration)]));
const tracks=el('1654ae6b',el('ae',Buffer.concat([uint('d7',1),uint('73c5',1),uint('83',1),str('86','V_VP8'),el('e0',Buffer.concat([uint('b0',192),uint('ba',344)]))])));
const clusters=chunks.map(c=>{const block=Buffer.concat([Buffer.from([0x81,0,0,c.key?0x80:0]),Buffer.from(c.bytes,'base64')]);return el('1f43b675',Buffer.concat([uint('e7',Math.round(c.timestamp/1000)),el('a3',block)]));});
const bytes=Buffer.concat([header,el('18538067',Buffer.concat([info,tracks,...clusters]))]);await writeFile('artifacts/dialogue-animations/dialogue-playback-10fps.webm',bytes);console.log(JSON.stringify({frames:chunks.length,duration:chunks.length/10,bytes:bytes.length}));

await import('./index-dialogue-video.mjs');
