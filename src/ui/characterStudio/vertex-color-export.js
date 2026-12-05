import * as T from './vendor/three.module.js';
const linear=x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4;
const srgb=x=>x<=.0031308?x*12.92:1.055*x**(1/2.4)-.055;
// Keep glTF COLOR_0 in [0,1] without losing authored tint multipliers.
// Character parts have disjoint vertices across material groups.
export function normalizeExportVertexColors(mesh){
 const g=mesh.geometry,color=g.attributes.color;if(!color)return;
 const mats=Array.isArray(mesh.material)?mesh.material:[mesh.material],sets=mats.map(()=>new Set());
 for(const group of g.groups.length?g.groups:[{start:0,count:g.index.count,materialIndex:0}])for(let j=group.start;j<group.start+group.count;j++)sets[group.materialIndex].add(g.index.getX(j));
 const owners=new Map();for(let k=0;k<sets.length;k++)for(const i of sets[k]){if(owners.has(i)&&owners.get(i)!==k)throw Error('Export tint normalization requires split material vertices');owners.set(i,k);}
 for(let k=0;k<mats.length;k++){
  const ids=sets[k],m=mats[k],gain=[1,1,1];for(const i of ids)for(let ch=0;ch<3;ch++){const v=color.getComponent(i,ch);if(!Number.isFinite(v)||v<0)throw Error('Invalid export vertex color');gain[ch]=Math.max(gain[ch],v);}
  if(gain.every(v=>v===1))continue;let clippedChannels=0;
  if(!m.map){const values=m.color.toArray().map((v,i)=>{if(v*gain[i]>1)clippedChannels++;return Math.min(1,v*gain[i]);});m.color.fromArray(values);for(const i of ids)for(let ch=0;ch<3;ch++)color.setComponent(i,ch,color.getComponent(i,ch)/gain[ch]);m.userData.exportTint={gain,clippedChannels};continue;}
  const c=document.createElement('canvas');c.width=m.map.image.width;c.height=m.map.image.height;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(m.map.image,0,0);const pixels=ctx.getImageData(0,0,c.width,c.height);
  for(let j=0;j<pixels.data.length;j+=4)for(let ch=0;ch<3;ch++){const value=linear(pixels.data[j+ch]/255)*gain[ch];if(value>1.00001&&pixels.data[j+3]>Math.max(0,m.alphaTest||0)*255)clippedChannels++;pixels.data[j+ch]=Math.round(srgb(Math.min(1,value))*255);}
  ctx.putImageData(pixels,0,0);const map=m.map.clone();map.source=new T.Source(c);map.needsUpdate=true;m.map=map;m.userData.exportTint={gain,clippedChannels};
  for(const i of ids)for(let ch=0;ch<3;ch++)color.setComponent(i,ch,color.getComponent(i,ch)/gain[ch]);
 }
 for(let i=0;i<color.count;i++)if(color.itemSize===4){const a=color.getW(i);if(!Number.isFinite(a)||a<0||a>1)throw Error('Invalid export vertex alpha');}color.needsUpdate=true;
}
