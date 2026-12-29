// Original restrained structural stress and interrupted electrical resonance.
// The gap belongs to this cue only: player warnings and other audio stay audible.
export function unfinishedSoundSamples(cue,rate){
 const duration=cue==='manifest'?1.6:cue==='machine-interference'?.85:0;
 if(!duration)return null;
 const out=new Float32Array(Math.ceil(rate*duration));let seed=1627,low=0,stress=0;
 for(let i=0;i<out.length;i++){
  const t=i/rate,u=t/duration;seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const noise=seed/2147483648-1;low+=(1-Math.exp(-2*Math.PI*95/rate))*(noise-low);
  stress+=2*Math.PI*(cue==='manifest'?76+11*Math.sin(t*2.3):160-95*u)/rate;
  let raw;
  if(cue==='manifest'){
   const stepAge=Math.max(0,t-.95),step=t>=.95?(noise*.10+Math.sin(stepAge*2*Math.PI*61)*.10)*Math.exp(-stepAge*14):0;
   const gap=t<.55?Math.min(1,(.55-t)/.025):t<.72?0:Math.min(1,(t-.72)/.035);
   raw=((low*.7+Math.sin(stress)*.055+Math.sin(stress*2.39)*.025)*Math.sin(Math.PI*u)**2+step)*gap;
  }else{
   const chatter=Math.exp(-((t*17)%1)*20);
   raw=(Math.sin(stress)*.085+low*.5+noise*.11*chatter)*Math.exp(-u*3);
  }
  out[i]=Math.tanh(raw)*.7*Math.min(1,t/.025)*Math.min(1,(duration-t)/.035);
 }
 return out;
}
