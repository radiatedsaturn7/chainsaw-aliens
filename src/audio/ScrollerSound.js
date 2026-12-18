import {creatureDefinition} from '../creatures/CreatureCatalog.js';
// Original damaged screen and breath synthesis; notification tones are authored
// here rather than sampled from an existing device or notification service.
export function scrollerSoundSamples(cue,rate){
 const phase=cue.match(/-(anticipation|execution|contact)$/)?.[1],id=phase?cue.slice(0,-phase.length-1):cue;
 const attack=creatureDefinition('scroller').attacks.find(a=>a.id===id);
 const duration=attack?(phase==='anticipation'?attack.anticipation:phase==='execution'?attack.active:phase==='contact'?.25:0):cue==='component-failed'?.55:cue==='defeated'?1.2:0;
 if(!duration)return null;
 const out=new Float32Array(Math.ceil(rate*duration));let seed=5641,low=0,mid=0,tone=0;
 for(let i=0;i<out.length;i++){
  const t=i/rate,u=t/duration;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const noise=seed/2147483648-1;
  low+=(1-Math.exp(-2*Math.PI*170/rate))*(noise-low);mid+=(1-Math.exp(-2*Math.PI*1400/rate))*(noise-mid);
  tone+=2*Math.PI*(id==='disorient'?620+270*u:id==='lunge'?(u<.45?740:990):cue==='defeated'?120-65*u:130+20*Math.sin(t*21))/rate;
  const breath=(mid-low)*.22*(.25+.75*Math.sin(Math.PI*u)**2),rasp=Math.sin(tone)*.055*(.6+.4*Math.sin(t*37));
  let raw;
  if(cue==='component-failed')raw=(noise*.25+Math.sin(tone*6.7)*.10)*Math.exp(-u*6);
  else if(cue==='defeated')raw=(breath+rasp+low*.3)*(1-u)**2;
  else if(id==='disorient')raw=(Math.sin(tone)*.11+Math.sin(tone*1.035)*.055+(noise-mid)*.035)*(phase==='anticipation'?.1+.9*u:Math.exp(-u*2));
  else if(id==='lunge'&&phase==='anticipation'){
   const age=t%.22,gate=Math.min(1,age/.008)*Math.max(0,Math.min(1,(.12-age)/.015));
   raw=Math.sin(tone)*.105*gate+breath*.35;
  }else if(phase==='contact')raw=(low*.6+noise*.12)*Math.exp(-u*6);
  else raw=breath+rasp+(id==='grab'?(noise-mid)*.055*Math.sin(t*52)**2:low*.3);
  out[i]=Math.tanh(raw)*.8*Math.min(1,t/.006)*Math.min(1,(duration-t)/.015);
 }
 return out;
}
