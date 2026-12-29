import {creatureDefinition} from '../creatures/CreatureCatalog.js';
// Original pressurized tank/nozzle synthesis. Spray lasts only for its authored
// active window; normal owner cancellation also handles a severed nozzle.
export function extinguisherSoundSamples(cue,rate){
 const phase=cue.match(/-(anticipation|execution|contact)$/)?.[1];
 const id=phase?cue.slice(0,-phase.length-1):cue;
 const attack=creatureDefinition('extinguisher').attacks.find(a=>a.id===id);
 const duration=attack?(phase==='anticipation'?attack.anticipation:phase==='execution'?attack.active:phase==='contact'?.25:0):cue==='component-failed'?.7:cue==='defeated'?1.4:0;
 if(!duration)return null;
 const out=new Float32Array(Math.ceil(rate*duration));let seed=9181,low=0,mid=0,valve=0;
 for(let i=0;i<out.length;i++){
  const t=i/rate,u=t/duration;seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const noise=seed/2147483648-1;low+=(1-Math.exp(-2*Math.PI*180/rate))*(noise-low);mid+=(1-Math.exp(-2*Math.PI*1800/rate))*(noise-mid);
  valve+=2*Math.PI*(id==='pressure-blast'?420+600*u:id==='suppress'?600+130*u:cue==='defeated'?180*(1-u)+30:120+70*u)/rate;
  const hiss=noise-mid,rattle=(noise*.16+Math.sin(valve*2.2)*.045)*Math.exp(-((t*13)%1)*20);
  let raw;
  if(phase==='contact')raw=(low*.8+noise*.2)*Math.exp(-u*7);
  else if(id==='suppress')raw=phase==='anticipation'?(Math.sin(valve)*.075+hiss*.025)*(.2+.8*u):hiss*.25+low*.35;
  else if(id==='pressure-blast')raw=phase==='anticipation'?(Math.sin(valve)*.10+hiss*.045)*u:(hiss*.4+low*.8)*Math.exp(-u*3);
  else if(id==='arm-strike')raw=phase==='anticipation'?rattle+Math.sin(valve)*.06:(hiss*.12+low*.3)*Math.sin(Math.PI*u)+rattle*.5;
  else raw=(hiss*.18+low*.7+rattle+Math.sin(valve)*.05)*Math.exp(-u*4);
  const envelope=Math.min(1,t/.006)*Math.min(1,(duration-t)/.015);
  out[i]=Math.tanh(raw)*.8*envelope;
 }
 return out;
}
