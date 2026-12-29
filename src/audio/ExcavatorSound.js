import {creatureDefinition} from '../creatures/CreatureCatalog.js';
// Original digging machinery: muffled underground scraping, loaded hydraulics,
// bucket teeth and heavy drive vibration. Terrain breakage has its own cue.
export function excavatorSoundSamples(cue,rate){
 const phase=cue.match(/-(anticipation|execution|contact)$/)?.[1];
 const id=phase?cue.slice(0,-phase.length-1):cue;
 const attack=creatureDefinition('excavator').attacks.find(a=>a.id===id);
 const duration=attack?(phase==='anticipation'?attack.anticipation:phase==='execution'?attack.active:phase==='contact'?.45:0):cue==='ground-impact'?.65:cue==='component-failed'?.75:cue==='defeated'?1.5:0;
 if(!duration)return null;
 const out=new Float32Array(Math.ceil(rate*duration));let seed=6113,low=0,mid=0,motor=0,teeth=0;
 for(let i=0;i<out.length;i++){
  const t=i/rate,u=t/duration;seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const noise=seed/2147483648-1;
  low+=(1-Math.exp(-2*Math.PI*110/rate))*(noise-low);
  mid+=(1-Math.exp(-2*Math.PI*1100/rate))*(noise-mid);
  motor+=2*Math.PI*(cue==='defeated'?90*(1-u)+22:id==='overhead'?220+180*u:id==='emerge'?65+170*u*u:id==='charge'?48+52*u:130+65*u)/rate;
  teeth+=(id==='arm-sweep'?19:7+10*u)/rate;
  const scrape=(mid-low)*(.1+.9*Math.exp(-(teeth%1)*13));
  const hydraulic=Math.sin(motor)*.09+Math.sin(motor*2.7)*.035;
  let raw;
  if(phase==='contact'||cue==='ground-impact')raw=(Math.sin(t*2*Math.PI*53)*.30+noise*.20+scrape*.4)*Math.exp(-u*6);
  else if(id==='emerge')raw=phase==='anticipation'?(low*.9+scrape*.4+hydraulic*u)*(.25+.75*u):low+scrape*.7+hydraulic*.5;
  else if(id==='overhead')raw=phase==='anticipation'?hydraulic*(.2+.8*u)+scrape*.15:(noise-mid)*.10+low*.6+hydraulic*.4;
  else if(id==='arm-sweep')raw=phase==='anticipation'?scrape*.8+hydraulic*.45:scrape*1.4+low*.5+hydraulic*.4;
  else if(id==='charge')raw=(Math.sin(motor)*.15+low*.6)*(phase==='anticipation'?.3+.7*u:.65+.35*Math.sin(t*34)**2);
  else raw=(Math.sin(motor)*.2+low+scrape*.7+noise*.09)*Math.exp(-u*4);
  const envelope=Math.min(1,t/.008)*Math.min(1,(duration-t)/.015);
  out[i]=Math.tanh(raw)*.8*envelope;
 }
 return out;
}
