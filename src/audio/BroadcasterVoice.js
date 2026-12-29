// Original nonverbal vocal-source synthesis through a damaged PA. No sampled
// speech or borrowed voices: intelligible voice mimicry remains separate work.
export function broadcasterVoiceSamples(cue,sampleRate){
 const call=cue==='call-anticipation',pulse=cue==='sonic-pulse-contact',warning=cue==='sonic-pulse-anticipation';
 const failed=cue==='component-failed',dead=cue==='defeated';
 const duration=call?1.5:pulse?.35:warning?1:dead?.7:failed?.42:1.2;
 const out=new Float32Array(Math.ceil(duration*sampleRate));let phase=0,feedback=0,noise=0,seed=2137;
 for(let i=0;i<out.length;i++){
  const t=i/sampleRate,u=t/duration;seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const n=seed/2147483648-1;noise=.91*noise+.09*n;
  const f0=(dead?95*(1-u):112+15*Math.sin(t*5)+7*Math.sin(t*17));phase+=2*Math.PI*f0/sampleRate;
  const f1=call?500+180*Math.sin(t*4):430,f2=call?1300+330*Math.sin(t*3+1):1150;
  let voice=0;
  for(let h=1;h<=24;h++){
   const hz=h*f0;if(hz>sampleRate*.45)break;
   const formant=.12*Math.exp(-(((hz-f1)/160)**2))+.08*Math.exp(-(((hz-f2)/240)**2))+.015/h;
   voice+=Math.sin(phase*h)*formant;
  }
  const syllable=call?.18+.82*Math.sin(Math.PI*Math.min(1,(t% .49)/.38))**2:1;
  feedback+=2*Math.PI*(warning?380+u*u*970:155-60*u)/sampleRate;
  const raw=warning?(Math.sin(feedback)*(.03+.2*u*u)+noise*.2):pulse?(voice*.9+Math.sin(feedback)*.25+noise*.8):failed?(n*.22+voice*.5)*(Math.sin(t*95)>0?1:.12):voice*syllable+noise*(dead?.8:.18);
  const envelope=Math.min(1,t/.015)*Math.min(1,(duration-t)/.025)*(dead?(1-u)**2:warning?.4+.6*u:1);
  out[i]=Math.tanh(raw*1.4)*.48*envelope;
 }
 return out;
}
