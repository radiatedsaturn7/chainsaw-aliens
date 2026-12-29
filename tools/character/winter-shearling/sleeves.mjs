export function fillSleeves(coat,bones){
 const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
 for(let i=0;i<coat.position.length;i+=3){const p=coat.position.slice(i,i+3),side=p[0]>=0?'L':'R';
 const armWeight=coat.skinIndex.slice(i/3*4,i/3*4+4).reduce((sum,id,n)=>sum+(/(?:upperarm|lowerarm|wrist)/.test(bones[id].name)?coat.skinWeight[i/3*4+n]:0),0);
 const fade=smooth((Math.abs(p[0])-.19)/.075)*smooth((armWeight-.25)/.5);if(!fade)continue;
 let best=null;for(const name of ['upperarm01_','upperarm02_','lowerarm01_','lowerarm02_']){const b=bones.find(b=>b.name===name+side),v=b.tail.map((x,k)=>x-b.head[k]),len=v.reduce((s,x)=>s+x*x,0),t=clamp(v.reduce((s,x,k)=>s+x*(p[k]-b.head[k]),0)/len),q=b.head.map((x,k)=>x+v[k]*t),delta=p.map((x,k)=>x-q[k]),r=Math.hypot(...delta);if(!best||r<best.r)best={q,delta,r};}
 if(!best||best.r<.006||best.r>.11)continue;
 const cuff=smooth((.465-Math.abs(p[0]))/.06),extra=fade*(.004+best.r*.16)*(.55+.45*cuff);
 for(let k=0;k<3;k++)coat.position[i+k]+=best.delta[k]/best.r*extra;
 }
 delete coat.normal;return coat;
}
