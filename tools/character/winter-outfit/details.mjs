import {clipGarment} from '../../../src/ui/characterStudio/casual-two.js';
export function crispWinterPanels(mesh){
 const output={...mesh,position:[],normal:[],uv:[],skinIndex:[],skinWeight:[],color:[],index:[]};
 const xs=[-2,-.395,-.285,-.255,.255,.285,.395,2],ys=[0,.934,1.085,1.337,2];
 const linear=hex=>[1,3,5].map(i=>{const v=parseInt(hex.slice(i,i+2),16)/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;});
 for(let ix=0;ix<xs.length-1;ix++)for(let iy=0;iy<ys.length-1;iy++){
  let part=mesh;for(const f of [p=>p[0]-xs[ix],p=>xs[ix+1]-p[0],p=>p[1]-ys[iy],p=>ys[iy+1]-p[1]]){part=clipGarment(part,f);if(!part.index.length)break;}if(!part.index.length)continue;
  const x=(xs[ix]+xs[ix+1])/2,y=(ys[iy]+ys[iy+1])/2;let color='#a53525';if(Math.abs(x)>.285)color='#30343d';if(y>1.337&&Math.abs(x)<.255)color='#d4cbbb';if(y<1.085&&Math.abs(x)>.395||y<.934)color='#7d2a21';const rgb=linear(color),base=output.position.length/3;
  for(const key of ['position','normal','uv','skinIndex','skinWeight'])output[key].push(...part[key]);output.index.push(...part.index.map(i=>i+base));for(let i=0;i<part.position.length/3;i++)output.color.push(...rgb,1);
 }
 return output;
}
