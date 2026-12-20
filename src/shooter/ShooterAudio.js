// Original synthesized effects routed through the game's existing SFX volume bus.
export function shooterSoundSamples(kind,rate){
  const duration={fire:.09,hit:.075,shield:.13,explosion:.65,bomb:.8,hurt:.2,flyby:.65,burn:.22,engine:.5,capsule:.18,upgrade:.35,laser:.13,double:.11,ripple:.19,plasma:.28,cyclone:.16,turret:.18}[kind]||.1;
  const data=new Float32Array(Math.ceil(rate*duration));let seed=731,phase=0,low=0;
  for(let i=0;i<data.length;i++){
    const t=i/rate,u=t/duration;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const noise=seed/2147483648-1;low+=(noise-low)*.08;
    if(kind==='engine'){data[i]=Math.sin(2*Math.PI*80*t)*.35+Math.sin(2*Math.PI*120*t)*.12;continue;}
    const frequency=kind==='turret'?300*(1-u)+70:kind==='double'?900*(1-u)+140:kind==='ripple'?600+Math.sin(u*22)*250:kind==='plasma'?170*(1-u)+45:kind==='cyclone'?800+Math.sin(u*35)*400:kind==='capsule'?700+u*900:kind==='upgrade'?500+Math.floor(u*4)*250:kind==='laser'?1200*(1-u)+220:kind==='flyby'?240*(1-u)+55:kind==='burn'?85:kind==='fire'?1400*(1-u)+180:kind==='shield'?700+Math.sin(u*20)*150:kind==='hit'?230:kind==='hurt'?100:65*(1-u)+25;phase+=2*Math.PI*frequency/rate;
    const signal=kind==='plasma'?Math.sin(phase)*.7+low*.6:['capsule','upgrade','laser','double','ripple','cyclone'].includes(kind)?Math.sin(phase)*.7:kind==='fire'?Math.sin(phase)*.7:kind==='shield'?Math.sin(phase)*.5:kind==='hit'?noise*.6+Math.sin(phase)*.2:low*2+Math.sin(phase)*.4;
    data[i]=Math.tanh(signal)*Math.min(1,t/.003)*Math.pow(1-u,kind==='fire'?1.8:2)*.65;
  }
  return data;
}
export class ShooterAudio {
  constructor(audio){this.audio=audio;this.buffers=new Map();this.voices=new Set();this.lastPlayed=new Map();}
  unlock(){if(!this.audio)return;try{this.audio.ensure();}catch{}}
  stop(){for(const voice of this.voices){try{voice.source.stop();}catch{}voice.source.disconnect();voice.gain.disconnect();voice.pan?.disconnect();}this.voices.clear();this.lastPlayed.clear();this.engine=null;}
  flush(sim){
    const events=sim.sounds.splice(0);
    if(sim.player&&sim.status==='playing'&&!sim.paused&&!this.engine)events.unshift({kind:'engine'});
    if(this.engine){this.engine.gain.gain.value=.035+Math.min(1,Math.hypot(sim.player?.vx||0,sim.player?.vy||0)/9)*.025;this.engine.source.playbackRate&&(this.engine.source.playbackRate.value=1+Math.abs(sim.player?.bank||0)*.12);}
    if(sim.status&&sim.status!=='playing'&&this.engine){this.engine.source.stop();this.engine=null;}
    if(!events.length)return;
    const ctx=this.audio?.ctx;if(!ctx||ctx.state!=='running')return;
    for(const event of events){const now=ctx.currentTime;if(now-(this.lastPlayed.get(event.kind)??-Infinity)<(event.kind==='fire'?.035:.06))continue;this.lastPlayed.set(event.kind,now);
      if(this.voices.size>=16)continue;
      const key=`${event.kind}:${ctx.sampleRate}`;let buffer=this.buffers.get(key);if(!buffer){const samples=shooterSoundSamples(event.kind,ctx.sampleRate);buffer=ctx.createBuffer(1,samples.length,ctx.sampleRate);buffer.copyToChannel(samples,0);this.buffers.set(key,buffer);}
      const source=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner?.();source.buffer=buffer;gain.gain.value=event.kind==='engine'?.035:event.kind==='burn'?.08:event.kind==='flyby'?.22:event.kind==='fire'?.2:event.kind==='bomb'?.55:.35;source.connect(gain);gain.connect(pan||this.audio.effectsBus||this.audio.master);if(pan){pan.pan.value=Math.max(-.7,Math.min(.7,(event.x||0)/10));pan.connect(this.audio.effectsBus||this.audio.master);}
      const voice={source,gain,pan};if(event.kind==='engine'){source.loop=true;this.engine=voice;}this.voices.add(voice);source.onended=()=>{this.voices.delete(voice);source.disconnect();gain.disconnect();pan?.disconnect();};source.start();
    }
  }
}
