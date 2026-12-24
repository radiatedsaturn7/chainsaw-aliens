import * as T from './vendor/three.module.js';
// UV rasterization of garment-space masks. Folds come from geometry, never painted illumination.
export function compileWorkCloth(mesh,source,cfg={},sourceNormal=null){
 const size=cfg.resolution||1024,canvas=document.createElement('canvas');canvas.width=canvas.height=size;const ctx=canvas.getContext('2d');ctx.drawImage(source,0,0,size,size);const im=ctx.getImageData(0,0,size,size),original=new Uint8ClampedArray(im.data),normal=ctx.createImageData(size,size),rough=ctx.createImageData(size,size),base=[1,3,5].map(i=>parseInt((cfg.color||'#9a814e').slice(i,i+2),16));
 for(let i=0;i<normal.data.length;i+=4){im.data.set([...base,255],i);normal.data.set([128,128,255,255],i);rough.data.set([235,235,235,255],i);}
 let sourceNormals=null;if(sourceNormal){const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d');x.drawImage(sourceNormal,0,0,size,size);sourceNormals=x.getImageData(0,0,size,size).data;}
 const hash=(x,y)=>{let n=Math.imul(x+71,374761393)^Math.imul(y+43,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;};
 for(let t=0;t<mesh.index.length;t+=3){const ids=mesh.index.slice(t,t+3),uv=ids.map(i=>[mesh.uv[i*2]*size,(1-mesh.uv[i*2+1])*size]),[a,b,c]=uv,den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(den)<1e-8)continue;const lo=[0,1].map(k=>Math.max(0,Math.floor(Math.min(...uv.map(p=>p[k]))))),hi=[0,1].map(k=>Math.min(size-1,Math.ceil(Math.max(...uv.map(p=>p[k])))));
 for(let y=lo[1];y<=hi[1];y++)for(let x=lo[0];x<=hi[0];x++){const w0=((b[1]-c[1])*(x+.5-c[0])+(c[0]-b[0])*(y+.5-c[1]))/den,w1=((c[1]-a[1])*(x+.5-c[0])+(a[0]-c[0])*(y+.5-c[1]))/den,w2=1-w0-w1;if(Math.min(w0,w1,w2)<-.001)continue;const height=ids.reduce((v,id,j)=>v+mesh.position[id*3+1]*[w0,w1,w2][j],0),i=(y*size+x)*4,grain=(hash(x,y)-.5)*2,weave=((x%3===0?1:0)+(y%3===0?1:0)-.66),wear=(cfg.wearZones||[]).reduce((sum,z)=>sum+z.strength*Math.exp(-(((height-z.height)/z.radius)**2)),0),legacy=(original[i]*.3+original[i+1]*.59+original[i+2]*.11-120)*(height>(cfg.detailZone?.height??Infinity)?(cfg.detailZone?.strength??0):(cfg.detailZone?.baseStrength??0));
 const world=ids.reduce((p,id,n)=>p.map((v,k)=>v+mesh.position[id*3+k]*[w0,w1,w2][n]),[0,0,0]),threadU=(world[0]+world[2]*.4)*Math.PI*2/(cfg.weaveSize||.0018),threadV=height*Math.PI*2/(cfg.weaveSize||.0018),woven=Math.sin(threadU)*Math.cos(threadV),mottle=Math.sin(world[0]*97+Math.sin(height*73))*Math.sin(world[2]*111-height*49);const luminance=j=>original[j]*.3+original[j+1]*.59+original[j+2]*.11,detail=(luminance(i)-[-4,4,-4*size,4*size].reduce((sum,o)=>sum+luminance(Math.max(0,Math.min(original.length-4,i+o*4))),0)/4)*.12;const recovery=cfg.constructionRecovery,blend=recovery?Math.max(0,Math.min(1,(height-recovery.startHeight)/(recovery.endHeight-recovery.startHeight))):0,retained=recovery?(luminance(i)-recovery.sourceMidtone)*(recovery.lowerContrast+(recovery.upperContrast-recovery.lowerContrast)*blend):0;for(let k=0;k<3;k++)im.data[i+k]=base[k]+wear+detail*(height>.74&&cfg.suppressSourcePockets?0:(cfg.sourceDetailStrength??1))+grain*.6+woven*(cfg.weaveContrast||3)+mottle*(cfg.dirtStrength??2.5)+(height>.74&&cfg.suppressSourcePockets?0:(recovery?retained:legacy));im.data[i+3]=255;normal.data[i]=128+Math.cos(threadU)*Math.cos(threadV)*9;normal.data[i+1]=128-Math.sin(threadU)*Math.sin(threadV)*9;if(sourceNormals){const strength=(height>.74&&cfg.suppressSourcePockets?0:1)*(cfg.normalRecoveryZones||[]).reduce((n,z)=>n+z.strength*Math.exp(-(((height-z.height)/z.radius)**2)),cfg.normalRecovery??.7),nx=(sourceNormals[i]/127.5-1)*strength+(normal.data[i]-128)/127.5,ny=(sourceNormals[i+1]/127.5-1)*strength+(normal.data[i+1]-128)/127.5,nz=Math.max(.1,sourceNormals[i+2]/127.5-1),length=Math.hypot(nx,ny,nz);normal.data[i]=127.5+127.5*nx/length;normal.data[i+1]=127.5+127.5*ny/length;normal.data[i+2]=127.5+127.5*nz/length;}rough.data[i]=rough.data[i+1]=rough.data[i+2]= (cfg.roughnessBase??225)+woven*6+grain*4+mottle*7;
 }}
 ctx.putImageData(im,0,0);const tex=(image,color)=>{const c=document.createElement('canvas');c.width=c.height=size;c.getContext('2d').putImageData(image,0,0);const t=new T.CanvasTexture(c);t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=8;return t;};return {map:tex(im,true),normal:tex(normal,false),roughness:tex(rough,false)};
}

// Atlas-independent cloth for newly constructed facings and pocket panels.
// A 10 cm tile gives these components a continuous UV domain, not UVs interpolated
// between unrelated islands in the inherited trouser atlas.
export function compileCanvasTile(cfg={}) {
 const size=512,base=[1,3,5].map(i=>parseInt((cfg.color||'#8e7852').slice(i,i+2),16));
 const make=()=>{const c=document.createElement('canvas');c.width=c.height=size;return c;};
 const canvases=[make(),make(),make()],images=canvases.map(c=>c.getContext('2d').createImageData(size,size));
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size,warp=Math.sin(u*Math.PI*112),weft=Math.sin(v*Math.PI*112),woven=warp*weft;
  const mottle=Math.sin(u*Math.PI*6+Math.sin(v*Math.PI*4))*Math.sin(v*Math.PI*8),grain=Math.sin(x*73+y*193),i=(y*size+x)*4;
  images[0].data.set([...base.map(b=>b+woven*3.5+mottle*4+grain*1.5),255],i);
  images[1].data.set([128+Math.cos(u*Math.PI*112)*weft*12,128-warp*Math.cos(v*Math.PI*112)*12,254,255],i);
  const r=(cfg.roughnessBase??225)+woven*7+mottle*6;images[2].data.set([r,r,r,255],i);
 }
 const maps=canvases.map((c,i)=>{c.getContext('2d').putImageData(images[i],0,0);const t=new T.CanvasTexture(c);t.colorSpace=i===0?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t;});
 return {map:maps[0],normal:maps[1],roughness:maps[2]};
}
