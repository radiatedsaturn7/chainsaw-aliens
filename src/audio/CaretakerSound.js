import {creatureDefinition} from '../creatures/CreatureCatalog.js';
// Original medical-machine effects. Spoken prompts remain a separate asset task.
export function caretakerSoundSamples(cue,rate){
 const phase=cue.match(/-(anticipation|execution|contact)$/)?.[1];
 const id=phase?cue.slice(0,-phase.length-1):cue;
 const attack=creatureDefinition('caretaker').attacks.find(a=>a.id===id);
 const duration=attack?(phase==='anticipation'?attack.anticipation:phase==='execution'?attack.active:phase==='contact'?.22:0):cue==='component-failed'?.55:cue==='defeated'?1.3:0;
 if(!duration)return null;
 const out=new Float32Array(Math.ceil(rate*duration));let seed=3877,low=0,motor=0,pump=0;
 for(let i=0;i<out.length;i++){
  const t=i/rate,u=t/duration;seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const noise=seed/2147483648-1;low+=(1-Math.exp(-2*Math.PI*180/rate))*(noise-low);
  motor+=2*Math.PI*(cue==='defeated'?210*(1-u)**2+25:id==='arm-sweep'?310+120*u:id==='drag'?90+20*Math.sin(t*7):180+140*u)/rate;
  pump+=(id==='injection'?4+12*u:12+9*u)/rate;
  const pulse=Math.exp(-(pump%1)*18);
  const servo=Math.sin(motor)*.10+Math.sin(motor*2.13)*.035;
  let raw;
  if(phase==='contact')raw=(noise*.22+Math.sin(t*2*Math.PI*112)*.13)*Math.exp(-u*8);
  else if(id==='injection')raw=phase==='anticipation'?(low*.8+servo*.55)*pulse+(noise-low)*.025*u:(noise-low)*.16+servo*.3;
  else if(id==='restrain')raw=phase==='anticipation'?(noise*.20+servo*.5)*pulse:(noise*.24+Math.sin(motor)*.09)*Math.exp(-u*3);
  else if(id==='drag')raw=(servo+low*.5)*(phase==='anticipation'?.2+.8*u:.7+.3*Math.sin(t*28)**2);
  else if(id==='arm-sweep')raw=phase==='anticipation'?servo*(.2+.8*u):(noise-low)*.15*Math.sin(Math.PI*u)+servo*.3;
  else raw=(servo+low*.7+noise*(cue==='component-failed'?.2:.035))*Math.exp(-u*4);
  const envelope=Math.min(1,t/.006)*Math.min(1,(duration-t)/.012);
  out[i]=Math.tanh(raw)*.8*envelope;
 }
 return out;
}
