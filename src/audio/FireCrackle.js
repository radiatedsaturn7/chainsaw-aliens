const buffers=new WeakMap();
export function visibleFireLevel(effects,view){
 const x=Number(view?.x)||0,y=Number(view?.y)||0,w=Number(view?.width)||1,h=Number(view?.height)||1;
 let count=0;
 for(const e of effects||[]){
  if(e.alive===false||!['ignitir-flame','flamethrower-flame','flamethrower-stream','flamethrower-impact','flamethrower-burn'].includes(e.type))continue;
  const radius=Math.max(12,e.size||0,e.height||0);
  const path=e.path||[{x:0,y:0},{x:e.dx||0,y:e.dy||0}];
  const xs=path.map(p=>e.x+p.x),ys=path.map(p=>e.y+p.y);
  if(Math.max(...xs)+radius<x||Math.min(...xs)-radius>x+w||Math.max(...ys)+radius<y||Math.min(...ys)-radius>y+h)continue;
  count+=e.type==='flamethrower-burn'?2:1;
 }
 return Math.min(1,count/8);
}
export function playFireCrackle(ctx,destination,intensity){
 let buffer=buffers.get(ctx);
 if(!buffer){
  buffer=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
  const data=buffer.getChannelData(0);let seed=9281,low=0,pop=0;
  for(let i=0;i<data.length;i++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;const n=seed/2147483648-1;
   low=low*.96+n*.04;
   if(seed%2300===0)pop=.5+Math.abs(n)*.5;
   pop*=.974;data[i]=low*.65+n*(.045+pop);
  }
  buffers.set(ctx,buffer);
 }
 const source=ctx.createBufferSource(),gain=ctx.createGain(),now=ctx.currentTime;
 source.buffer=buffer;
 const volume=.12+.28*Math.max(0,Math.min(1,intensity));
 gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(volume,now+.05);
 gain.gain.setValueAtTime(volume,now+.20);gain.gain.linearRampToValueAtTime(0,now+.30);
 source.connect(gain);gain.connect(destination);source.start(now,Math.random()*2.6);source.stop(now+.31);
 source.onended=()=>{source.disconnect();gain.disconnect();};
}
