// Original breath/terminal resonance. These cues identify manifestation,
// discovery and release without implying the apparition can be shot or cut.
export function residualSoundSamples(cue,rate){
 const duration=cue==='manifest'?1.15:cue==='anchor-revealed'?.8:cue==='anchor-neutralized'?1.4:0;if(!duration)return null;
 const data=new Float32Array(Math.ceil(duration*rate));let seed=339,low=0,phase=0;
 for(let i=0;i<data.length;i++){
  const t=i/rate,u=t/duration;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const noise=seed/2147483648-1;low+=.04*(noise-low);
  const hz=cue==='anchor-revealed'?270+90*u:cue==='anchor-neutralized'?170-100*u:90+8*Math.sin(t*5);phase+=2*Math.PI*hz/rate;
  const raw=cue==='manifest'?(low*.8+(noise-low)*.035)*(Math.sin(Math.PI*u)**2):cue==='anchor-revealed'?(Math.sin(phase)*.15+Math.sin(phase*1.5)*.055+low*.16)*Math.exp(-u*2):(Math.sin(phase)*.12+low*.65)*Math.exp(-u*3);
  data[i]=Math.tanh(raw)*.7*Math.min(1,t/.025)*Math.min(1,(duration-t)/.035);
 }
 return data;
}
