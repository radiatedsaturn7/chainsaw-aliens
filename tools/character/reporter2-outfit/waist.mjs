import {radialSurface} from '../../../src/ui/characterStudio/garment-attachment.js';
export function cleanWaist(skirt,bodice){
 const surface=radialSurface(bodice),cols=128,rows=40;
 for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++){
  const i=r*(cols+1)+c,k=i*3,a=c/cols*Math.PI*2,t=r/rows,f=Math.max(0,1-t/.24),h=surface(a,.938);
  if(!h||!f)continue;
  skirt.position[k+1]-=.012*f;
  skirt.position[k]=skirt.position[k]*(1-f)+(h.point[0]+Math.sin(a)*.004)*f;
  skirt.position[k+2]=skirt.position[k+2]*(1-f)+(h.point[2]+Math.cos(a)*.004)*f;
  const map=new Map();h.ids.forEach((id,j)=>{for(let n=0;n<4;n++){const b=bodice.skinIndex[id*4+n];map.set(b,(map.get(b)||0)+bodice.skinWeight[id*4+n]*h.weights[j]*f);}});
  for(let n=0;n<4;n++){const b=skirt.skinIndex[i*4+n];map.set(b,(map.get(b)||0)+skirt.skinWeight[i*4+n]*(1-f));}
  const w=[...map].sort((a,b)=>b[1]-a[1]).slice(0,4);while(w.length<4)w.push([0,0]);const sum=w.reduce((s,p)=>s+p[1],0);skirt.skinIndex.splice(i*4,4,...w.map(p=>p[0]));skirt.skinWeight.splice(i*4,4,...w.map(p=>p[1]/sum));
 }
 delete skirt.normal;return skirt;
}
