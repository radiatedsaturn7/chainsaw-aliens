import * as T from './vendor/three.module.js';
// Bake bump relief into core normal maps for renderers without EXT_materials_bump.
// glTF does not encode the renderer MSAA alpha-to-coverage flag.
export function estimateUVScale(g,materialIndex){let world=0,uv=0;const p=g.attributes.position,t=g.attributes.uv;if(!t)return 1;for(const group of g.groups.filter(x=>x.materialIndex===materialIndex))for(let k=group.start;k<group.start+group.count;k+=9){const a=g.index.getX(k),b=g.index.getX(k+1),du=Math.hypot(t.getX(a)-t.getX(b),t.getY(a)-t.getY(b));if(du<1e-6||du>.5)continue;world+=Math.hypot(p.getX(a)-p.getX(b),p.getY(a)-p.getY(b),p.getZ(a)-p.getZ(b));uv+=du;}return Math.max(.03,Math.min(3,world/(uv||1)));}
export function prepareMaterialForExport(material,metersPerUV=1){
 const copy=material.clone();copy.wireframe=false;
 if(copy.alphaToCoverage&&copy.transparent){copy.transparent=false;copy.alphaTest=Math.max(.15,copy.alphaTest||0);}
 if(copy.bumpMap&&!copy.normalMap){const source=copy.bumpMap,im=source.image,c=document.createElement('canvas');c.width=im.width;c.height=im.height;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0);const a=ctx.getImageData(0,0,c.width,c.height),out=ctx.createImageData(c.width,c.height),sample=(x,y)=>a.data[((y+c.height)%c.height*c.width+(x+c.width)%c.width)*4]/255;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const dx=(sample(x+1,y)-sample(x-1,y))*.5*c.width*copy.bumpScale/metersPerUV,dy=(sample(x,y+1)-sample(x,y-1))*.5*c.height*copy.bumpScale/metersPerUV,n=Math.hypot(dx,dy,1),i=(y*c.width+x)*4;out.data.set([127.5-dx/n*127.5,127.5+dy/n*127.5,127.5+127.5/n,255],i);}ctx.putImageData(out,0,0);const normal=new T.CanvasTexture(c);normal.colorSpace=T.NoColorSpace;normal.wrapS=source.wrapS;normal.wrapT=source.wrapT;normal.repeat.copy(source.repeat);normal.offset.copy(source.offset);normal.center.copy(source.center);normal.rotation=source.rotation;normal.channel=source.channel;normal.anisotropy=source.anisotropy;copy.normalMap=normal;copy.normalScale=new T.Vector2(1,1);copy.bumpMap=null;copy.userData.exportNormalBaked=true;}
 // glTF stores one normal scale, so bake unequal X/Y (including green flips).
 if(copy.normalMap&&copy.normalScale.x!==copy.normalScale.y){
  const source=copy.normalMap,im=source.image,c=document.createElement('canvas');c.width=im.width;c.height=im.height;
  const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0);const pixels=ctx.getImageData(0,0,c.width,c.height);
  for(let i=0;i<pixels.data.length;i+=4){const x=(pixels.data[i]/127.5-1)*copy.normalScale.x,y=(pixels.data[i+1]/127.5-1)*copy.normalScale.y,z=pixels.data[i+2]/127.5-1,n=Math.hypot(x,y,z)||1;pixels.data[i]=(x/n+1)*127.5;pixels.data[i+1]=(y/n+1)*127.5;pixels.data[i+2]=(z/n+1)*127.5;}
  ctx.putImageData(pixels,0,0);const normal=source.clone();normal.image=c;normal.colorSpace=T.NoColorSpace;normal.needsUpdate=true;copy.normalMap=normal;copy.normalScale.set(1,1);copy.userData.exportNormalBaked=true;
 }
 return copy;
}
