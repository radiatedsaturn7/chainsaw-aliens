import {test,expect} from '@playwright/test';
test('windowed WAV rendering preserves note timing and shared effect tails',async({page})=>{
 await page.goto('/');
 const result=await page.evaluate(async()=>{
  const {renderOfflineMidi}=await import('/src/midi/renderOfflineMidi.js');
  const {default:Composer}=await import('/src/ui/MidiComposerCore.js');
  const editor=Object.create(Composer.prototype);
  const sampleRate=22050,length=sampleRate*12;
  const quantum=128/sampleRate,boundary=Math.floor(5/quantum)*quantum;
  const events=[0,1,4.8,boundary-1/sampleRate,boundary,boundary+1/sampleRate,7,9.9].map((startSec,i)=>({startSec,durationSec:.3,pitch:60+i,program:0,channel:0,volume:.4,pedals:[]}));
  const render=async(windowed)=>{
   const ctx=new OfflineAudioContext(2,length,sampleRate);
   const master=ctx.createGain();master.connect(ctx.destination);
   // Deterministic shared reverb remains alive across scheduling checkpoints.
   const reverb=ctx.createConvolver(),impulse=ctx.createBuffer(1,sampleRate,sampleRate);
   impulse.getChannelData(0)[0]=.5;impulse.getChannelData(0)[sampleRate/2]=.25;
   reverb.buffer=impulse;reverb.connect(ctx.destination);
   const schedule=e=>editor.scheduleWavNote(ctx,{dry:master,reverb},e);
   if(windowed)return renderOfflineMidi(ctx,events,schedule);
   events.forEach(schedule);return ctx.startRendering();
  };
  const before=await render(false),after=await render(true);
  let error=0,peak=0;
  for(let c=0;c<2;c++){
   const a=before.getChannelData(c),b=after.getChannelData(c);
   for(let i=0;i<a.length;i++){error=Math.max(error,Math.abs(a[i]-b[i]));peak=Math.max(peak,Math.abs(a[i]));}
  }
  return {error,peak};
 });
 expect(result.peak).toBeGreaterThan(.001);
 expect(result.error).toBeLessThan(.00001);
});
