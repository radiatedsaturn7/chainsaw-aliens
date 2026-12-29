import {creatureDefinition} from '../creatures/CreatureCatalog.js';
// Original forklift synthesis: loaded drive motor, mast chain and hydraulics.
// Warning/execution lengths follow gameplay rather than an independent timer.
export function loaderSoundSamples(cue,rate){
 const phase=cue.match(/-(anticipation|execution|contact)$/)?.[1];
 const id=phase?cue.slice(0,-phase.length-1):cue;
 const attack=creatureDefinition('loader').attacks.find(a=>a.id===id);
 const duration=attack?(phase==='anticipation'?attack.anticipation:phase==='execution'?attack.active:phase==='contact'?.32:0):cue==='activation'?.8:cue==='component-failed'?.65:cue==='defeated'?1.2:0;
 if(!duration)return null;
 const out=new Float32Array(Math.ceil(rate*duration));let seed=7181,low=0,motor=0,chain=0;
 for(let i=0;i<out.length;i++){
  const t=i/rate,u=t/duration;seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const noise=seed/2147483648-1;low+=(1-Math.exp(-2*Math.PI*240/rate))*(noise-low);
  motor+=2*Math.PI*(cue==='defeated'?95*(1-u)+22:id==='charge'?55+145*u*u:id==='push'?58+30*u:130+90*u)/rate;
  chain+=(id==='crush'?15:8+10*u)/rate;
  const rattle=Math.exp(-(chain%1)*22)*(noise*.16+Math.sin(motor*5.1)*.06);
  const drive=Math.sin(motor)*.16+Math.sin(motor*2)*.055+low*.25;
  let raw;
  if(cue==='activation'){
   const pulse=t%.28,gate=Math.min(1,pulse/.008)*Math.max(0,Math.min(1,(.16-pulse)/.012));
   raw=gate*(Math.sin(2*Math.PI*780*t)*.13+Math.sin(2*Math.PI*1560*t)*.025);
  }else if(phase==='contact')raw=(Math.sin(2*Math.PI*(id==='crush'?43:71)*t)*.33+noise*.18)*Math.exp(-u*7);
  else if(phase==='anticipation')raw=id==='charge'?drive*(.2+.8*u):id==='push'?drive*.55+rattle*.3:(noise-low)*.07*u+rattle+Math.sin(motor)*.055;
  else if(phase==='execution')raw=id==='charge'||id==='push'?drive+low*.35:rattle*1.3+(noise-low)*.11+Math.sin(motor)*.07;
  else raw=(drive+noise*(cue==='defeated'?.08:.22)+rattle)*Math.exp(-u*4);
  const envelope=Math.min(1,t/.008)*Math.min(1,(duration-t)/.015);
  out[i]=Math.tanh(raw)*.8*envelope;
 }
 return out;
}
