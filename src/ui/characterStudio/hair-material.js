import {clusteredStrandTexture} from './hair-cluster-atlas.js';
import * as T from './vendor/three.module.js';
export function strandTexture(cfg={}){
 if(cfg.clusterAtlas)return clusteredStrandTexture(cfg);
 if(cfg.featheredTips)return featheredStrandTexture(cfg);
 const c=document.createElement('canvas');c.width=1024;c.height=1024;const x=c.getContext('2d');let seed=317;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let lane=0;lane<4;lane++)for(let i=0;i<[500,300,130,25][lane];i++){
  const u=lane*256+14+rnd()*228,tip=560+rnd()*464,sway=(rnd()-.5)*13;
  const g=x.createLinearGradient(0,0,0,1024);g.addColorStop(0,'rgba(48,30,31,.8)');g.addColorStop(.06,'rgba(46,29,30,.92)');g.addColorStop(.6,'rgba(69,42,38,.95)');g.addColorStop(.9,'rgba(91,56,47,.8)');g.addColorStop(1,'rgba(91,56,47,0)');x.strokeStyle=g;x.lineWidth=.7+rnd()*.85;
  x.beginPath();x.moveTo(u,0);x.bezierCurveTo(u+sway,300,u-sway*.4,tip*.8,u+sway*.5,tip);x.stroke();
 }
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;return t;
}
export function browTexture(cfg={}){
 if(!cfg.densityLayer)return legacyBrowTexture(cfg);
 const c=document.createElement('canvas');c.width=1024;c.height=256;const x=c.getContext('2d');let seed=92;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
 // Continuous follicle density beneath overlapping curved fibers, with soft irregular borders.
 const density=x.createImageData(c.width,c.height);
 for(let y=0;y<c.height;y++)for(let u=0;u<c.width;u++){
  const v=y/c.height,t=u/c.width,edge=.075+.018*Math.sin(t*43)+.012*Math.sin(t*101);
  const mask=smooth(t/(cfg.innerSoftness||.12))*smooth((1-t)/.14)*smooth((v-edge)/.18)*smooth((1-v-edge)/.18);
  const i=(y*c.width+u)*4;density.data.set([63,44,34,Math.round(70*mask*(.94+.06*Math.sin(t*23+v*9)))],i);
 }
 x.putImageData(density,0,0);
 for(let i=0;i<1200;i++){
  const u=rnd()*1024,y=20+rnd()*216,t=u/1024,fade=smooth(t/.12)*smooth((1-t)/.16)*smooth((y-10)/45)*smooth((246-y)/45);
  const length=24+rnd()*42,rise=(t<.22?28:9)+rnd()*18;
  x.lineWidth=.9+rnd()*1.4;x.strokeStyle='rgba('+(48+Math.floor(rnd()*20))+',35,28,'+(fade*(.15+rnd()*.35))+')';x.beginPath();x.moveTo(u,y);x.quadraticCurveTo(u+length*.45,y-rise*.8,u+length*(cfg.hairDirection||.85),y-rise);x.stroke();
 }
 const fibers=x.getImageData(0,0,c.width,c.height);for(let i=3;i<fibers.data.length;i+=4)fibers.data[i]=255*(1-Math.pow(1-fibers.data[i]/255,cfg.density||3));x.putImageData(fibers,0,0);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;
}
export function repairFabric(){
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),im=x.createImageData(256,256);let seed=93;
 for(let y=0;y<256;y++)for(let u=0;u<256;u++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const noise=seed/4294967296,thread=(u%4===0?5:0)+(y%4===0?4:0),i=(y*256+u)*4;im.data.set([91+noise*12+thread,99+noise*12+thread,64+noise*10+thread,255],i);}
 x.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(4,4);return t;
}

// Material-space grain, shallow compression, and seam wear use separate scales.
export function tailoredLeather(source,atlas,cfg={}){
 const size=cfg.resolution||1024,albedo=document.createElement('canvas'),relief=document.createElement('canvas'),rough=document.createElement('canvas');
 for(const c of [albedo,relief,rough])c.width=c.height=size;
 const ctx=albedo.getContext('2d'),b=relief.getContext('2d'),r=rough.getContext('2d'),im=ctx.createImageData(size,size),hm=b.createImageData(size,size),rm=r.createImageData(size,size);
 const original=document.createElement('canvas');original.width=original.height=size;const oc=original.getContext('2d');oc.drawImage(source,0,0,size,size);const preserved=oc.getImageData(0,0,size,size).data;oc.drawImage(atlas,atlas.width*.10,atlas.height*.12,atlas.width*.32,atlas.height*.20,0,0,size,size);const legacy=oc.getImageData(0,0,size,size).data;
 const sourceMean=[0,0,0];for(let i=0;i<preserved.length;i+=4)for(let k=0;k<3;k++)sourceMean[k]+=(preserved[i+k]*.32+legacy[i+k]*.68)/(size*size);
 const seams=cfg.seamPositions||[.12,.25,.38,.65,.85];
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const palette=cfg.base?{base:rgb(cfg.base),mid:rgb(cfg.midtone||cfg.base),wear:rgb(cfg.wear||cfg.base),seam:rgb(cfg.seam||cfg.base)}:null;
 const hash=(x,y)=>{let n=Math.imul(x+113,374761393)^Math.imul(y+17,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;};
 const noise=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,s=u*u*(3-2*u),t=v*v*(3-2*v);return (hash(a,b)*(1-s)+hash(a+1,b)*s)*(1-t)+(hash(a,b+1)*(1-s)+hash(a+1,b+1)*s)*t;};
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size,i=(y*size+x)*4,grain=hash(Math.floor(x/2),Math.floor(y/2))-.5,cell=hash(Math.floor(x/6),Math.floor(y/6)),pore=Math.exp(-(((x%6-1-cell*3)/1.25)**2+((y%6-1-cell*3)/1.25)**2)),pebble=(grain*9-pore*13)*(cfg.grainStrength??1);
  const broad=3*Math.sin(u*17+Math.sin(v*8))+2*Math.sin(v*14-u*5);
  const fold=Math.sin(v*85+Math.sin(u*15)*3)*Math.exp(-(((v-.68)/.15)**2));
  const seam=Math.min(...seams.map(s=>Math.abs(u-s)),...(cfg.boundaryStitching?[v,1-v]:[])),wear=Math.exp(-seam*size/3);
  im.data.set([preserved[i]*.32+legacy[i]*.68+10+broad*2+grain*8+wear*9+fold*4,preserved[i+1]*.32+legacy[i+1]*.68+5+broad+grain*6+wear*7+fold*3,preserved[i+2]*.32+legacy[i+2]*.68+3+broad*.8+grain*5+wear*5+fold*2,255],i);
  if(palette){const reference=[165,120,85],recess=Math.exp(-seam*size/1.5)*.18;for(let k=0;k<3;k++){const ratio=cfg.recoverSourceDetail?.85+(im.data[i+k]/sourceMean[k]-1)*(cfg.detailContrast??.65):im.data[i+k]/reference[k],base=palette.base[k],central=(cfg.centralWarmth??.12)*Math.exp(-(((u-.5)/.3)**2)),worn=Math.min(.22,wear*.2+Math.max(0,ratio-1)*.18),pigment=base*(1-central)+palette.mid[k]*central;const preservedDetail=pigment*Math.max(cfg.recoverSourceDetail?.45:.7,Math.min(cfg.recoverSourceDetail?1.35:1.25,ratio))*(1-worn)+palette.wear[k]*worn;im.data[i+k]=preservedDetail*(1-recess)+palette.seam[k]*recess;}}

  let tailoredFold=fold,roughVariation=0;
  if(cfg.procedural&&palette){
   const age=noise(u*13,v*17),local=noise(u*49,v*61),fine=noise(u*180,v*210),handled=Math.max(0,age-.62)*2.2;
   const panelShade=1-(cfg.panelContrast??.17)*Math.pow(Math.abs(u-.5)*2,1.5),warm=(cfg.centralWarmth??.3)*(.3+.7*noise(u*3,v*4));
   const crease=Math.sin(v*210+noise(u*9,v*8)*4)*Math.exp(-(((v-.20)/.13)**2))*Math.pow(Math.max(0,Math.sin(u*17+v*9)),4);
   tailoredFold=crease;roughVariation=(local-.5)*18-handled*26;
   for(let k=0;k<3;k++){const pigment=palette.base[k]*(1-warm)+palette.mid[k]*warm,abrade=Math.min(.35,wear*.26+handled*.10);const sourceDetail=(preserved[i+k]/Math.max(1,sourceMean[k])-1),recovered=cfg.recoverSourceDetail?Math.max(-.18,Math.min(.18,sourceDetail*(cfg.detailContrast??.4))):0;im.data[i+k]=(pigment*(.8+age*.32+local*.10+recovered)*panelShade)*(1-abrade)+palette.wear[k]*abrade+(fine-.5)*5+crease*2;}
  }
  const creaseRelief=(cfg.creaseBands||[]).reduce((sum,f)=>{const du=(u-f.centerU)/f.radiusU;if(Math.abs(du)>=1)return sum;const dy=(v-f.v-f.curvature*du*du)/f.width;return sum-f.depth*Math.exp(-dy*dy*.5)*(1-du*du)**2;},0);const height=128+pebble+(cfg.creaseBands?creaseRelief:tailoredFold*6)-wear*9;for(let k=0;k<3;k++)im.data[i+k]+=pebble*.25;hm.data.set([height,height,height,255],i);
  const roughness=163+pebble*.8+cell*12-wear*32+tailoredFold*3+roughVariation;rm.data.set([roughness,roughness,roughness,255],i);
 }
 ctx.putImageData(im,0,0);b.putImageData(hm,0,0);r.putImageData(rm,0,0);
 ctx.lineWidth=size/1024;ctx.strokeStyle=cfg.base?'rgba(164,126,88,.7)':'rgba(192,150,104,.55)';ctx.setLineDash([3*size/1024,5*size/1024]);
 for(const u of seams)for(const offset of [-3,3]){ctx.beginPath();ctx.moveTo(u*size+offset,0);ctx.lineTo(u*size+offset,size);ctx.stroke();}
 if(cfg.boundaryStitching)for(const y of [3,size-3]){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(size,y);ctx.stroke();}
 const texture=(canvas,color=false)=>{const t=new T.CanvasTexture(canvas);t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=8;return t;};
 return {map:texture(albedo,true),bump:texture(relief),rough:texture(rough)};
}

export function lashTexture(){const c=document.createElement('canvas');c.width=32;c.height=128;const x=c.getContext('2d'),im=x.createImageData(32,128);for(let y=0;y<128;y++)for(let u=0;u<32;u++){const edge=Math.max(0,1-Math.abs(u-15.5)/15.5),tip=Math.min(1,(128-y)/18),i=(y*32+u)*4;im.data.set([35,27,25,Math.round(255*Math.min(1,edge*3)*tip)],i)}x.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;}

export function scalpTexture(cfg={}){
 const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');x.fillStyle=cfg.foundationColor||'#342320';x.fillRect(0,0,1024,1024);
 // Fine continuous fibers with unequal spacing, mild curvature and auburn variation.
 let seed=417;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<2100;i++){const u=random()*1024,sway=(random()-.5)*12;x.strokeStyle=i%4?'rgba(87,53,42,.26)':'rgba(25,17,19,.4)';x.lineWidth=.45+random()*.7;x.beginPath();x.moveTo(u,0);x.bezierCurveTo(u+sway,300,u-sway*.5,710,u,1024);x.stroke();}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t;
}

function legacyBrowTexture(cfg={}){
 const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');let seed=92;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<2300;i++){const u=rnd()*512,y=8+rnd()*112;if(rnd()>Math.min(1,u/(512*(cfg.innerSoftness||.12)),(512-u)/45)*Math.min(1,y/18,(128-y)/18))continue;x.lineWidth=.6+rnd();x.strokeStyle='rgba(45,30,25,'+(.2+rnd()*.6)+')';x.beginPath();x.moveTo(u,y);x.quadraticCurveTo(u+10,y-5,u+(10+rnd()*21)*(cfg.hairDirection||.85),y-4-rnd()*(u<100?24:12));x.stroke();}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;
}

// Continuous clump coverage plus individually tapered fibers; avoids abrupt comb-like strand endpoints.
function featheredStrandTexture(cfg){const size=1024,c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d'),im=x.createImageData(size,size);const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};let seed=317;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);for(let y=0;y<size;y++)for(let px=0;px<size;px++){const lane=Math.floor(px/256),u=(px%256)/256,v=y/size,center=.5+.025*Math.sin(v*7+lane),width=.43*(1-.68*v**5),edge=smooth((width-Math.abs(u-center))/.08),tip=.77+.20*(.5+.5*Math.sin(u*47+Math.sin(u*16)*2+lane)),fade=1-smooth((v-tip)/.08),alpha=edge*fade*((cfg.rootOpacity??0)+(1-(cfg.rootOpacity??0))*smooth((v-(cfg.rootFade??.08)*(.35+.25*Math.sin(u*73+Math.sin(u*29)*2)))/Math.max(.001,cfg.rootFade??.08)))*[.80,.46,.12,0][lane]*(cfg.densityScale??1)*(cfg.baseCoverage??1),i=(y*size+px)*4;const fiber=.87+.13*Math.sin(u*490+Math.sin(v*7+lane)*2)+.07*Math.sin(u*127+v*.9);im.data.set([(48*(1-v)+91*v)*fiber,(30*(1-v)+56*v)*fiber,(31*(1-v)+47*v)*fiber,255*alpha],i);}x.putImageData(im,0,0);for(let lane=0;lane<4;lane++)for(let i=0;i<[145,110,65,20][lane]*(cfg.fiberScale??1);i++){const u=lane*256+20+random()*216,tip=680+random()*344,sway=(random()-.5)*20,g=x.createLinearGradient(0,0,0,tip);g.addColorStop(0,'rgba(48,30,31,'+(cfg.rootOpacity??0)+')');g.addColorStop(cfg.rootFade??.045,'rgba(48,30,31,.9)');g.addColorStop(.5,'rgba(67,41,37,.95)');g.addColorStop(.84,'rgba(86,53,45,.85)');g.addColorStop(1,'rgba(91,56,47,0)');x.strokeStyle=g;x.lineWidth=.4+random()*.55;x.lineCap='round';x.beginPath();x.moveTo(u,0);x.bezierCurveTo(u+sway,tip*.3,u-sway*.3,tip*.75,u+sway*.5,tip);x.stroke();}const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;return tex;}

export function plaidFabric(cfg){
 const size=512,c=document.createElement('canvas');c.width=c.height=size;const ctx=c.getContext('2d'),im=ctx.createImageData(size,size);
 const rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),base=rgb(cfg.base),stripe=rgb(cfg.stripe),accent=rgb(cfg.accent),period=size/cfg.repeat;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x%period/period,v=y%period/period,a=(u<.24?.48:0)+(v<.24?.48:0),fine=(Math.abs(u-.55)<.018||Math.abs(v-.55)<.018)? .65:0;
  const weave=((x+y)%4===0?3:-1)+Math.sin(x*13+y*31)*1.2,i=(y*size+x)*4;
  for(let k=0;k<3;k++)im.data[i+k]=(base[k]*(1-a)+stripe[k]*a)*(1-fine)+accent[k]*fine+weave;im.data[i+3]=255;
 }
 ctx.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;
}
