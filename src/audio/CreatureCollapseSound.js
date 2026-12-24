// Original break/crumble synthesis for authored terrain destruction.
export function creatureCollapseSamples(rate){
 const duration=.85,data=new Float32Array(Math.ceil(rate*duration));let seed=601,low=0;
 for(let i=0;i<data.length;i++){
  const t=i/rate;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const noise=seed/2147483648-1;low+=.06*(noise-low);
  const crack=noise*.36*Math.exp(-t*65),rumble=(low*1.1+Math.sin(t*2*Math.PI*47)*.14)*Math.exp(-t*5);
  const chips=noise*.15*Math.exp(-t*3)*Math.max(0,Math.sin(t*99))**8;
  data[i]=Math.tanh(crack+rumble+chips)*.8*Math.min(1,t/.002)*Math.min(1,(duration-t)/.02);
 }
 return data;
}
