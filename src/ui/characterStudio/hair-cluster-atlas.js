import * as T from './vendor/three.module.js';
// Eight coherent lock families in a 4 x 2 atlas. Each carries groups of fibers;
// guide geometry supplies curvature and the atlas supplies internal separation.
export const clusterFamilies=['crown','directional','fringe','temple','side','nape','edge','flyaway'];
export function clusterAtlasIndex(guide){if(Number.isInteger(guide.atlasCluster))return Math.max(0,Math.min(7,guide.atlasCluster));if(guide.layer==='detail'||guide.layer==='flyaway')return guide.strandDensity>.15?6:7;if(guide.layer==='crown')return 0;if(guide.layer==='fringe')return 2;const p=guide.controlPoints?.at(-1)||guide.root;if(p?.[2]<0&&p?.[1]<1.5)return 5;if(p?.[1]<1.52)return 4;return guide.layer==='secondary'?3:1;}
export function clusteredStrandTexture(cfg={}){
 const size=1024,c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d'),im=x.createImageData(size,size),smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
 const groups=[7,5,4,5,6,5,3,2],coverage=[.98,.94,.92,.9,.93,.91,.60,.24];
 for(let y=0;y<size;y++)for(let px=0;px<size;px++){const family=Math.floor(y/512)*4+Math.floor(px/256),u=(px%256)/256,v=(y%512)/512;let strand=0,pigment=0;
  for(let j=0;j<groups[family];j++){const seed=family*7+j*2.31,center=.12+(j+.5)/groups[family]*.76+.025*Math.sin(seed),bend=(family===2?.09:.035)*Math.sin(v*3.4+seed*.3)*v,width=(.034+.013*(.5+.5*Math.sin(seed*2)))*(1-.82*smooth((v-.65)/.35)),q=(u-center-bend)/width,envelope=Math.exp(-q*q*1.4),end=.78+.20*(.5+.5*Math.sin(seed*5)),fade=1-smooth((v-end)/.07),fibers=.72+.20*Math.sin(q*17+Math.sin(v*8+seed))+.08*Math.sin(q*37+v*3);strand=Math.max(strand,envelope*fade);pigment+=envelope*fade*fibers;}
  const edge=smooth((u-.025)/.06)*smooth((.975-u)/.06),root=smooth(v/.045),tip=1-smooth((v-.92)/.065),base=(cfg.baseCoverage??.5)*(1-smooth((v-.65)/.35)),density=Math.min(1,(base+strand*(1-base))*coverage[family]*(cfg.densityScale??1)),alpha=edge*root*tip*density;const mid=Math.min(1,pigment),gain=.68+.40*mid+.055*Math.sin(u*480+Math.sin(v*8+family)*2),i=(y*size+px)*4;
  im.data.set([(48*(1-v)+91*v)*gain,(30*(1-v)+56*v)*gain,(31*(1-v)+47*v)*gain,255*alpha],i);
 }
 x.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.minFilter=T.LinearMipmapLinearFilter;return t;
}
