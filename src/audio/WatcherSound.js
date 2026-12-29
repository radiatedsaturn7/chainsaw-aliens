import {creatureDefinition} from '../creatures/CreatureCatalog.js';
// Original camera-servo/chirp synthesis; no recordings or speech samples.
export function watcherSoundSamples(cue,rate){
 const warning=cue.endsWith('-anticipation'),execution=cue.endsWith('-execution'),id=cue.replace(/-(anticipation|execution)$/,''),attack=creatureDefinition('watcher').attacks.find(a=>a.id===id);
 const duration=attack?(warning?attack.anticipation:execution?attack.active:0):cue==='optics-failed'?.7:cue==='component-failed'?.4:cue==='defeated'?.9:0;
 if(!duration)return null;
 const data=new Float32Array(Math.ceil(rate*duration));let seed=803,low=0,phase=0;
 for(let i=0;i<data.length;i++){
  const t=i/rate,u=t/duration;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const noise=seed/2147483648-1;low+=.12*(noise-low);
  const hz=id==='alarm'?500+u*700:id==='track-beam'?210+u*80:id==='descend'?240-u*170:id==='leg-strike'?330+u*130:cue==='optics-failed'?1800*(1-u)+170:160*(1-u)+35;phase+=2*Math.PI*hz/rate;
  let raw;
  if(id==='alarm'){
   const chirp=(t%(warning?.24:.10))/(warning?.24:.10),pulse=Math.sin(Math.PI*Math.min(1,chirp/.7))**2;
   raw=(Math.sin(phase)*.22+Math.sin(phase*2)*.05)*pulse*(warning?.35+.65*u:1);
  }else if(id==='track-beam'){
   const tick=Math.exp(-((t*(warning?8:18))%1)*18);
   raw=Math.sin(phase)*.08+noise*.16*tick+Math.sin(phase*3.1)*.035;
  }else if(id==='descend')raw=(Math.sin(phase)*.12+low*.6+noise*.06)*(warning?.3+.7*u:Math.sin(Math.PI*u));
  else if(id==='leg-strike')raw=(noise*.14+Math.sin(phase)*.09)*Math.exp(-((t*(warning?6:14))%1)*7);
  else if(cue==='optics-failed')raw=(noise*.28+Math.sin(phase)*.13+Math.sin(phase*1.73)*.09)*Math.exp(-u*6)+low*.2*(1-u);
  else raw=(low*.7+Math.sin(phase)*.13)*Math.exp(-u*5);
  data[i]=Math.tanh(raw)*.75*Math.min(1,t/.005)*Math.min(1,(duration-t)/.015);
 }
 return data;
}
