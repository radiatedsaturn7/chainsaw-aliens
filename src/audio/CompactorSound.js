import {creatureDefinition} from '../creatures/CreatureCatalog.js';
// Original waste-processor effects: sorting pawls, loaded screw drive,
// compressed scrap and a short pressure release at debris launch.
export function compactorSoundSamples(cue,rate){
 const phase=cue.match(/-(anticipation|execution|contact)$/)?.[1];
 const id=phase?cue.slice(0,-phase.length-1):cue;
 const attack=creatureDefinition('compactor').attacks.find(a=>a.id===id);
 const duration=attack?(phase==='anticipation'?attack.anticipation:phase==='execution'?attack.active:phase==='contact'?.35:0):cue==='component-failed'?.7:cue==='defeated'?1.5:0;
 if(!duration)return null;
 const out=new Float32Array(Math.ceil(rate*duration));let seed=4289,low=0,motor=0,pawls=0;
 for(let i=0;i<out.length;i++){
  const t=i/rate,u=t/duration;seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const noise=seed/2147483648-1;low+=(1-Math.exp(-2*Math.PI*160/rate))*(noise-low);
  motor+=2*Math.PI*(cue==='defeated'?110*(1-u)**2+18:id==='crush'?80+150*u:id==='eject'?170+280*u:id==='ram'?42+45*u:150)/rate;
  pawls+=(id==='collect'?6+6*u:18-10*u)/rate;
  const clack=(noise*.23+Math.sin(motor*3.7)*.065)*Math.exp(-(pawls%1)*24);
  const drive=Math.sin(motor)*.14+Math.sin(motor*3)*.04;
  let raw;
  if(phase==='contact')raw=(Math.sin(t*2*Math.PI*48)*.33+noise*.23)*Math.exp(-u*6);
  else if(id==='collect')raw=clack+(phase==='anticipation'?drive*.25:drive*.6)+low*.2;
  else if(id==='crush')raw=phase==='anticipation'?drive*(.25+.75*u)+clack*.35:(clack*1.6+low*.7+noise*.10)*(.4+.6*Math.sin(Math.PI*u));
  else if(id==='eject')raw=phase==='anticipation'?(drive*.5+(noise-low)*.055)*u:(noise-low)*.26*Math.exp(-u*5)+clack*.4;
  else if(id==='ram')raw=(drive+low*.7)*(phase==='anticipation'?.25+.75*u:.7+.3*Math.sin(t*38)**2);
  else raw=(drive+clack+low*.8+noise*.07)*Math.exp(-u*4);
  const envelope=Math.min(1,t/.006)*Math.min(1,(duration-t)/.015);
  out[i]=Math.tanh(raw)*.8*envelope;
 }
 return out;
}
