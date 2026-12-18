import {creatureDefinition} from '../creatures/CreatureCatalog.js';
// Original hollow mannequin joints, dry clicks and stressed plastic surfaces.
export function displaySoundSamples(cue,rate){
 const phase=cue.match(/-(anticipation|execution|contact)$/)?.[1],id=phase?cue.slice(0,-phase.length-1):cue;
 const attack=creatureDefinition('display').attacks.find(a=>a.id===id);
 const duration=attack?(phase==='anticipation'?attack.anticipation:phase==='execution'?attack.active:phase==='contact'?.25:0):cue==='activation'?.6:cue==='component-failed'?.55:cue==='defeated'?1.1:0;
 if(!duration)return null;
 const out=new Float32Array(Math.ceil(rate*duration));let seed=3019,creak=0;
 for(let i=0;i<out.length;i++){
  const t=i/rate,u=t/duration;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const noise=seed/2147483648-1;
  creak+=2*Math.PI*(id==='grab'?280+100*Math.sin(u*3):470-190*u)/rate;
  const click=Math.exp(-((t*(id==='grab'?9:5))%1)*26);
  const hollow=Math.sin(t*2*Math.PI*340)*.10+Math.sin(t*2*Math.PI*817)*.055;
  let raw;
  if(phase==='contact'||cue==='component-failed'||cue==='defeated')raw=(hollow+noise*.25)*Math.exp(-u*(cue==='defeated'?3:6));
  else if(cue==='activation')raw=(noise*.17+hollow)*click+Math.sin(creak)*.045*Math.sin(Math.PI*u);
  else if(phase==='anticipation')raw=(noise*.12+hollow*.6)*click+Math.sin(creak)*.065*(id==='grab'?u:1-u*.5);
  else raw=noise*.09*Math.sin(Math.PI*u)+hollow*click+Math.sin(creak)*.045;
  out[i]=Math.tanh(raw)*.8*Math.min(1,t/.004)*Math.min(1,(duration-t)/.012);
 }
 return out;
}
