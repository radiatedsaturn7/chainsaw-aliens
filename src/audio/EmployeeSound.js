// Original workstation/caster/electrical synthesis. No external recordings.
const durations={'chair-charge-anticipation':.75,'chair-charge-execution':.55,'cable-lash-anticipation':.65,'cable-lash-execution':.25,'spin-anticipation':.9,'spin-execution':.6,'discharge-anticipation':1,'discharge-execution':.3,'discharge-contact':.16,'component-failed':.42,'defeated':.7};
export function employeeSoundSamples(cue,rate){
 const duration=durations[cue];if(!duration)return null;
 const out=new Float32Array(Math.ceil(rate*duration));let seed=9929,low=0,phase=0,clickPhase=0,lastClick=-1;
 const charge=cue.startsWith('chair-charge'),spin=cue.startsWith('spin'),lash=cue.startsWith('cable-lash'),electric=cue.startsWith('discharge'),anticipation=cue.endsWith('anticipation');
 for(let i=0;i<out.length;i++){
  const t=i/rate,u=t/duration;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const noise=seed/2147483648-1;low=.90*low+.10*noise;
  phase+=2*Math.PI*(spin?470+u*180:charge?72+u*80:electric?140+u*u*780:cue==='defeated'?120*(1-u)+20:85)/rate;
  clickPhase+=(7+22*u*u)/rate;if(clickPhase>=1){clickPhase-=1;lastClick=t;}
  const age=t-lastClick,click=lastClick>=0&&age<.035?(noise*.35+Math.sin(age*2*Math.PI*2100)*.15)*Math.exp(-age*110):0;
  let raw;
  if(charge)raw=anticipation?click+Math.sin(phase)*.045*u:Math.sin(phase)*.13+low*.65+Math.sin(phase*5.3)*.05*u;
  else if(spin)raw=(Math.sin(phase)*.14+Math.sin(phase*1.53)*.07)*(anticipation?u:1-u*.6)+low*.45;
  else if(lash)raw=anticipation?low*.65*(.3+.7*u)+Math.sin(phase)*.045:noise*.22*Math.sin(Math.PI*u)**2+low*.8;
  else if(electric)raw=anticipation?(Math.sin(phase)*.12+noise*.07)*u:(noise*.30+Math.sin(phase*3)*.10)*Math.exp(-u*(cue==='discharge-contact'?8:4));
  else if(cue==='defeated')raw=(Math.sin(phase)*.15+low*.8)*(1-u)**2;
  else raw=(noise*.22+low*.7)*(Math.sin(t*100)>0?1:.2)*(1-u);
  const env=Math.min(1,t/.005)*Math.min(1,(duration-t)/.015);out[i]=Math.tanh(raw)*.8*env;
 }
 return out;
}
