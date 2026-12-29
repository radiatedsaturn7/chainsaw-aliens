// Voiced breath through three vowel formants; death voices fall into a raspy exhale.
// Buffers are synthesized once per variant, rather than on the gameplay hot path.
export function zombieVoiceSamples(sampleRate, death = false, variant = 0) {
 const duration = death ? 1.7 + variant * .13 : 2.1 + variant * .17;
 const samples = new Float32Array(Math.ceil(sampleRate * duration));
 let seed = 7919 + variant * 101, phase = 0, breath = 0;
 const filters = (death ? [560, 1050, 2100] : [410, 850, 1900]).map((hz, i) => {
  const r = Math.exp(-Math.PI * (90 + i * 60) / sampleRate);
  return {a: 2 * r * Math.cos(2 * Math.PI * hz / sampleRate), b: r * r, gain: 1-r, y1:0, y2:0};
 });
 for (let i=0;i<samples.length;i++) {
  const t=i/sampleRate, u=t/duration;
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const noise=seed/2147483648-1;
  const hz=(death?125-65*u:78+12*Math.sin(u*Math.PI)) + variant*9 + 3*Math.sin(t*29);
  phase=(phase+hz/sampleRate)%1;
  const glottal=2*phase-1;
  breath=.85*breath+.15*noise;
  const source=glottal*(death?1-u*.6:1)+noise*(death?.18+u*.45:.12);
  let vowel=0;
  for(const f of filters){const y=f.gain*source+f.a*f.y1-f.b*f.y2;f.y2=f.y1;f.y1=y;vowel+=y;}
  const envelope=Math.min(1,t/.13)*Math.pow(Math.max(0,1-u),death?1.1:.65)*Math.min(1,(duration-t)/.22);
  samples[i]=Math.tanh(vowel*2+breath*.25)*envelope*(.82+.18*Math.sin(t*(death?42:19)));
 }
 return samples;
}

export class ZombieVoices {
 constructor(ctx,destination){this.ctx=ctx;this.destination=destination;this.buffers=new Map();this.voices=[];this.serial=0;}
 play({death=false,gain=1,pan=0}={}) {
  if(this.voices.length>=4){if(!death)return false;(this.voices.find(v=>!v.death)||this.voices[0]).stop();}
  const ctx=this.ctx,variant=this.serial++%4,key=`${death}:${variant}`;
  if(!this.buffers.has(key)){
   const data=zombieVoiceSamples(ctx.sampleRate,death,variant),buffer=ctx.createBuffer(1,data.length,ctx.sampleRate);
   buffer.getChannelData(0).set(data);this.buffers.set(key,buffer);
  }
  const source=ctx.createBufferSource(),level=ctx.createGain(),panner=ctx.createStereoPanner?.();
  source.buffer=this.buffers.get(key);level.gain.value=Math.max(0,Math.min(1,gain))*(death?.46:.26);
  source.connect(level);level.connect(panner||this.destination);
  if(panner){panner.pan.value=Math.max(-1,Math.min(1,pan));panner.connect(this.destination);}
  const cleanup=()=>{for(const n of [source,level,panner])n?.disconnect();const i=this.voices.indexOf(voice);if(i>=0)this.voices.splice(i,1);};
  const voice={death,stop:()=>{source.stop();cleanup();}};
  source.onended=cleanup;this.voices.push(voice);source.start();return true;
 }
 stop(){for(const voice of [...this.voices])voice.stop();}
}
