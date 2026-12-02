import * as T from './vendor/three.module.js';
// UV-aligned sewn details: no additional geometry, depth sorting, or independent skin weights.
export function compileTextureLayers(source,pattern,layers,size=2048){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size;const ctx=canvas.getContext('2d');ctx.drawImage(source,0,0,size,size);
 for(const l of layers){if(!Array.isArray(l.boundary)||l.boundary.length<3)throw Error('Texture layer needs a UV boundary');const points=l.boundary.map(([u,v])=>[u*size,(1-v)*size]),xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),minX=Math.min(...xs),minY=Math.min(...ys),w=Math.max(...xs)-minX,h=Math.max(...ys)-minY;ctx.save();ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.clip();ctx.drawImage(pattern,minX,minY,w,h);ctx.globalAlpha=.12;ctx.fillStyle=l.tint||'#6c7450';ctx.fillRect(minX,minY,w,h);ctx.globalAlpha=1;ctx.restore();
 // Frayed, irregular edges and inset stitches follow the actual authored UV contour.
 const cx=xs.reduce((s,x)=>s+x,0)/xs.length,cy=ys.reduce((s,y)=>s+y,0)/ys.length;
 ctx.lineWidth=.8;ctx.strokeStyle='#736b4b';for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length],len=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let s=0;s<len;s+=2.4){const t=s/len,x=a[0]*(1-t)+b[0]*t,y=a[1]*(1-t)+b[1]*t;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.sin(s*17+i)*1.5,y+Math.cos(s*11+i)*1.5);ctx.stroke();}}
 ctx.beginPath();points.forEach(([x,y],i)=>{x=cx+(x-cx)*.94;y=cy+(y-cy)*.94;i?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.closePath();ctx.setLineDash([2,2.4]);ctx.lineWidth=1.1;ctx.strokeStyle=l.stitchColor||'#aaa186';ctx.stroke();ctx.setLineDash([]);
 }
 const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;
}
