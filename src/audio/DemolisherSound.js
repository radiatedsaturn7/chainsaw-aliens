import {creatureDefinition} from '../creatures/CreatureCatalog.js';
// Original synthesized machinery: hydraulic pressure, suspension tension and
// resonant steel. Attack timing comes from the same definition as animation.
export function demolisherSoundSamples(cue,rate){
 const anticipation=cue.endsWith('-anticipation'),execution=cue.endsWith('-execution'),contact=cue.endsWith('-contact');
 const id=cue.replace(/-(anticipation|execution|contact)$/,''),attack=creatureDefinition('demolisher').attacks.find(a=>a.id===id);
 const duration=attack?(anticipation?attack.anticipation:execution?attack.active:contact?.55:0):cue==='component-failed'?.65:cue==='defeated'?1.4:0;
 if(!duration)return null;
 const out=new Float32Array(Math.ceil(rate*duration));let seed=4173,low=0,phase=0;
 const overhead=id==='overhead-impact',stomp=id==='stomp',pendulum=id==='pendulum';
 for(let i=0;i<out.length;i++){
  const t=i/rate,u=t/duration;seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const noise=seed/2147483648-1;low+=.045*(noise-low);
  phase+=2*Math.PI*(overhead?180+280*u:stomp?65+25*u:pendulum?95+110*u:130+160*u)/rate;
  const tension=Math.sin(phase)*.08+Math.sin(phase*2.73)*.045;
  let raw;
  if(anticipation){
   const ratchet=Math.exp(-((t*(overhead?13:7))%1)*12);
   raw=overhead?(tension*.7+noise*.08*ratchet)*( .25+.75*u):stomp?(low*.85+Math.sin(phase)*.08)*( .8-.5*u):pendulum?(tension+low*.4)*( .2+.8*u):((noise-low)*.09+low*.7+tension*.35)*( .2+.8*u);
  }else if(execution){
   raw=(low*.8+noise*.055+tension*.5)*Math.sin(Math.PI*u);
  }else if(contact){
   raw=Math.sin(t*2*Math.PI*58)*.48*Math.exp(-t*7)+Math.sin(t*2*Math.PI*173)*.14*Math.exp(-t*12)+noise*.24*Math.exp(-t*45);
  }else{
   const decay=Math.exp(-u*(cue==='defeated'?4:7));
   raw=(low*1.2+Math.sin(2*Math.PI*49*t)*.23+Math.sin(2*Math.PI*137*t)*.12+noise*.16)*decay;
  }
  const env=Math.min(1,t/.008)*Math.min(1,(duration-t)/.012);out[i]=Math.tanh(raw)*.75*env;
 }
 return out;
}
