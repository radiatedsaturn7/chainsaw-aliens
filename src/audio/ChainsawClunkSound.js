// A short blade-on-resistant-housing impact, separate from flesh/cutting hits.
export function chainsawClunkSamples(sampleRate=22050){
 const duration=.22,data=new Float32Array(Math.ceil(sampleRate*duration));let seed=417;
 for(let i=0;i<data.length;i++){
  const t=i/sampleRate;seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const noise=seed/2147483648-1,attack=Math.min(1,t/.0015);
  const body=.55*Math.sin(2*Math.PI*185*t)*Math.exp(-t*32);
  const metal=(.23*Math.sin(2*Math.PI*731*t)+.12*Math.sin(2*Math.PI*1193*t))*Math.exp(-t*24);
  data[i]=(body+metal+.22*noise*Math.exp(-t*180))*attack*Math.max(0,1-t/duration);
 }
 return data;
}
