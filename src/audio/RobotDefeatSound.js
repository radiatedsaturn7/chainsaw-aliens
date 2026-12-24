// Layer a chassis impact, electrical crackle and failing motor over each robot's
// existing anatomy-specific shutdown cue. Preserve its duration and quiet end.
export function enhanceRobotDefeat(samples,kind,rate){
 const heavy=['demolisher','excavator','loader','compactor'].includes(kind),out=new Float32Array(samples.length);
 const duration=out.length/rate;let seed=613,phase=0,low=0;
 for(let i=0;i<out.length;i++){
  const t=i/rate,u=t/duration;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const n=seed/2147483648-1;low+=.12*(n-low);
  phase+=2*Math.PI*((heavy?135:260)*(1-u)**2+23)/rate;
  const slam=(Math.sin(2*Math.PI*(heavy?53:102)*t)*.55+low*.8+n*.12)*Math.exp(-t*16);
  const clatter=[.09,.22,.36].reduce((v,delay)=>t>delay?v+(Math.sin(2*Math.PI*497*(t-delay))*.18+n*.14)*Math.exp(-(t-delay)*35):v,0);
  const motor=Math.sin(phase)*.17*(1-u)**1.5,crackle=n*.18*Math.max(0,Math.sin(t*83))**12*(1-u)**2;
  const envelope=Math.min(1,t/.0015)*Math.min(1,(duration-t)/.04);
  out[i]=Math.tanh(samples[i]*.7+(slam+clatter+motor+crackle)*envelope)*.9;
 }
 return out;
}

export function robotBurstSamples(rate=22050){
 const out=new Float32Array(Math.ceil(rate*.38));let seed=981,low=0;
 for(let i=0;i<out.length;i++){const t=i/rate;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const n=seed/2147483648-1;low+=.18*(n-low);
 out[i]=Math.tanh(Math.sin(2*Math.PI*64*t)*.6*Math.exp(-t*18)+low*.9*Math.exp(-t*12)+n*.3*Math.exp(-t*55))*Math.min(1,t/.002)*(1-t/.38);}
 return out;
}
