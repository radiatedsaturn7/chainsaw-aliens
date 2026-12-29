import {creatureDefinition} from '../creatures/CreatureCatalog.js';
// Original segmented machinery: sequential rollers and resonant duct panels,
// distinct from the sustained coupling strain of a constriction warning.
export function conduitSoundSamples(cue,rate){
 const phase=cue.match(/-(anticipation|execution|contact)$/)?.[1];
 const id=phase?cue.slice(0,-phase.length-1):cue;
 const attack=creatureDefinition('conduit').attacks.find(a=>a.id===id);
 const duration=cue==='duct-anticipation'?.9:attack?(phase==='anticipation'?attack.anticipation:phase==='execution'?attack.active:phase==='contact'?.3:0):cue==='component-failed'?.65:cue==='defeated'?1.3:0;
 if(!duration)return null;
 const out=new Float32Array(Math.ceil(rate*duration));let seed=7169,low=0,tension=0,rollers=0;
 for(let i=0;i<out.length;i++){
  const t=i/rate,u=t/duration;seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const noise=seed/2147483648-1;low+=(1-Math.exp(-2*Math.PI*230/rate))*(noise-low);
  tension+=2*Math.PI*(cue==='defeated'?190*(1-u)+25:id==='constrict'?220+240*u:id==='lunge'?75+180*u:115+50*u)/rate;
  rollers+=(id==='body-sweep'?14:id==='lunge'?8+20*u:9)/rate;
  const ring=Math.sin(t*2*Math.PI*173)*.12+Math.sin(t*2*Math.PI*419)*.055;
  const clack=(noise*.22+ring)*Math.exp(-(rollers%1)*20);
  const strain=Math.sin(tension)*.10+Math.sin(tension*1.41)*.055;
  let raw;
  if(phase==='contact')raw=(noise*.21+ring+low*.6)*Math.exp(-u*6);
  else if(id==='emerge'||id==='duct')raw=(clack+low*.45+ring*.14)*(phase==='anticipation'?.25+.75*u:1);
  else if(id==='constrict')raw=phase==='anticipation'?strain*(.2+.8*u)+clack*.2:clack+strain*.7+low*.35;
  else if(id==='body-sweep')raw=clack+(phase==='anticipation'?strain*.35:(noise-low)*.12*Math.sin(Math.PI*u));
  else if(id==='lunge')raw=(clack+strain*.6+low*.3)*(phase==='anticipation'?.2+.8*u:1);
  else raw=(clack+strain+low*.6+noise*.05)*Math.exp(-u*4);
  const envelope=Math.min(1,t/.006)*Math.min(1,(duration-t)/.015);
  out[i]=Math.tanh(raw)*.8*envelope;
 }
 return out;
}
