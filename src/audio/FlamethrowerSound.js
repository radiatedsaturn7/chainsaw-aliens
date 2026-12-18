// Overlapping filtered combustion bursts replace the old pitched buzzer.
// GameCore renews the stream every .2s; each burst tapers away on release.
const buffers=new WeakMap();
export function playFlamethrower(ctx,destination){
 let buffer=buffers.get(ctx);
 if(!buffer){
  buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
  const data=buffer.getChannelData(0);let seed=8017,rumble=0;
  for(let i=0;i<data.length;i++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const white=seed/2147483648-1;rumble=.97*rumble+.03*white;
   data[i]=.45*white+rumble*2.5;
  }
  buffers.set(ctx,buffer);
 }
 const source=ctx.createBufferSource();source.buffer=buffer;
 const roar=ctx.createBiquadFilter();roar.type='lowpass';roar.frequency.value=1600;roar.Q.value=.6;
 const hiss=ctx.createBiquadFilter();hiss.type='highpass';hiss.frequency.value=2400;
 const hissGain=ctx.createGain();hissGain.gain.value=.10;
 const envelope=ctx.createGain(),now=ctx.currentTime;
 envelope.gain.setValueAtTime(0,now);
 envelope.gain.linearRampToValueAtTime(.65,now+.035);
 envelope.gain.setValueAtTime(.65,now+.20);
 envelope.gain.linearRampToValueAtTime(0,now+.30);
 source.connect(roar);roar.connect(envelope);
 source.connect(hiss);hiss.connect(hissGain);hissGain.connect(envelope);
 envelope.connect(destination);
 source.onended=()=>{for(const node of [source,roar,hiss,hissGain,envelope])node.disconnect();};
 source.start(now,Math.random()*1.5);source.stop(now+.31);
}
