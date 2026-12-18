// A two-stroke firing pulse beneath filtered chain chatter, with RPM flutter.
export class ChainsawSound {
 constructor(ctx,destination){
  this.ctx=ctx;this.sources=[];this.nodes=[];
  const gain=()=>{const n=ctx.createGain();this.nodes.push(n);return n;};
  this.output=gain();this.output.gain.value=.0001;this.output.connect(destination);
  this.engine=ctx.createOscillator();
  const real=new Float32Array(20),imag=new Float32Array(20);
  for(let i=1;i<20;i++)imag[i]=(i%2?1:.6)/Math.pow(i,.8);
  this.engine.setPeriodicWave(ctx.createPeriodicWave(real,imag));
  const body=ctx.createBiquadFilter();body.type='lowpass';body.frequency.value=1700;body.Q.value=.7;
  this.nodes.push(body);const bodyGain=gain();bodyGain.gain.value=.65;
  this.engine.connect(body);body.connect(bodyGain);bodyGain.connect(this.output);
  this.chain=ctx.createBufferSource();const buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),data=buffer.getChannelData(0);
  let seed=1777;
  for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=(seed/2147483648-1)*(.65+.35*Math.sin(2*Math.PI*97*i/ctx.sampleRate));}
  this.chain.buffer=buffer;this.chain.loop=true;
  this.filter=ctx.createBiquadFilter();this.filter.type='bandpass';this.filter.frequency.value=1800;this.filter.Q.value=.55;this.nodes.push(this.filter);
  const chainGain=gain();chainGain.gain.value=.30;
  this.chain.connect(this.filter);this.filter.connect(chainGain);chainGain.connect(this.output);
  this.flutter=ctx.createOscillator();this.flutter.frequency.value=27;
  const flutterGain=gain();flutterGain.gain.value=5;
  this.flutter.connect(flutterGain);flutterGain.connect(this.engine.frequency);
  this.sources.push(this.engine,this.chain,this.flutter);this.sources.forEach(s=>s.start());
 }
 update(intensity=.4){
  const amount=Math.max(0,Math.min(1,Number(intensity)||0)),now=this.ctx.currentTime;
  this.output.gain.setTargetAtTime(.16+amount*.20,now,.035);
  this.engine.frequency.setTargetAtTime(75+amount*105,now,.065);
  this.chain.playbackRate.setTargetAtTime(.75+amount*.65,now,.065);
  this.filter.frequency.setTargetAtTime(1100+amount*1900,now,.06);
 }
 stop(when=this.ctx.currentTime){
  if(this.stopped)return;this.stopped=true;
  const now=when;
  this.output.gain.setTargetAtTime(.0001,now,.025);
  this.engine.frequency.setTargetAtTime(45,now,.04);
  this.sources[0].onended=()=>{for(const n of [...this.sources,...this.nodes])n.disconnect();};
  this.sources.forEach(s=>s.stop(now+.18));
 }
}
