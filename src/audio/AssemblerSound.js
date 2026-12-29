import {creatureDefinition} from '../creatures/CreatureCatalog.js';
// Original fabrication sounds: irregular arc crackle, sorting pawls and loaded
// tool servos. Playback ownership lets interruption cut the work sound short.
export function assemblerSoundSamples(cue,rate){
 const phase=cue.match(/-(anticipation|execution|contact)$/)?.[1];
 const id=phase?cue.slice(0,-phase.length-1):cue;
 const attack=creatureDefinition('assembler').attacks.find(a=>a.id===id);
 const duration=attack?(phase==='anticipation'?attack.anticipation:phase==='execution'?attack.active:phase==='contact'?.3:0):cue==='component-failed'?.65:cue==='defeated'?1.3:0;
 if(!duration)return null;
 const out=new Float32Array(Math.ceil(rate*duration));let seed=8219,low=0,motor=0,sort=0,burst=0;
 for(let i=0;i<out.length;i++){
  const t=i/rate,u=t/duration;seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const noise=seed/2147483648-1;low+=(1-Math.exp(-2*Math.PI*220/rate))*(noise-low);
  motor+=2*Math.PI*(cue==='defeated'?240*(1-u)**2+28:id==='launch-scrap'?110+270*u:190+70*u)/rate;
  sort+=(id==='assemble'?9:14+9*u)/rate;
  const click=(noise*.19+Math.sin(motor*3.3)*.05)*Math.exp(-(sort%1)*22);
  // A deterministic sparse impulse envelope, independent of the sample rate.
  burst*=Math.exp(-80/rate);if(noise>1-110/rate)burst=1;
  const servo=Math.sin(motor)*.10+Math.sin(motor*1.7)*.035;
  let raw;
  if(phase==='contact')raw=(noise*.22+low*.6)*Math.exp(-u*7);
  else if(id==='assemble')raw=phase==='anticipation'?click+servo*.35:(noise-low)*(.10+.23*burst)+Math.sin(t*2*Math.PI*100)*.025;
  else if(id==='launch-scrap')raw=phase==='anticipation'?servo*(.2+.8*u)+click*.6:(noise*.25+low*.7)*Math.exp(-u*4);
  else if(id==='arm-strike')raw=phase==='anticipation'?servo*(.2+.8*u)+click*.2:(noise-low)*.12*Math.sin(Math.PI*u)+servo*.4;
  else raw=(servo+click+low*.8+noise*.07)*Math.exp(-u*4);
  const envelope=Math.min(1,t/.006)*Math.min(1,(duration-t)/.015);
  out[i]=Math.tanh(raw)*.8*envelope;
 }
 return out;
}
