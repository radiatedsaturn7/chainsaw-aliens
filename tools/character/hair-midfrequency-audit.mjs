import {connect,activeDesigner} from './browser.mjs';import {writeFile} from 'node:fs/promises';
const b=await connect(),p=await activeDesigner(b),report=await p.evaluate(async()=>{
 const images=[];for(const f of ['baseline-atlas.png','cluster-atlas-v1.png']){const im=await createImageBitmap(await(await fetch('/artifacts/hair-midfrequency/'+f)).blob()),c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);images.push({w:c.width,h:c.height,data:x.getImageData(0,0,c.width,c.height).data});im.close();}
 const [a,b]=images,r={dimensions:images.map(i=>[i.w,i.h]),crownPixelsChanged:0,coverage:[]};if(a.w!==b.w||a.h!==b.h)return r;
 for(let y=0;y<Math.floor(a.h/2);y++)for(let x=0;x<Math.floor(a.w/4);x++){const i=(y*a.w+x)*4;if([0,1,2,3].some(k=>a.data[i+k]!==b.data[i+k]))r.crownPixelsChanged++;}
 for(const im of images){const counts=Array(8).fill(0),total=Array(8).fill(0);for(let y=0;y<im.h;y++)for(let x=0;x<im.w;x++){const f=Math.min(1,Math.floor(y/(im.h/2)))*4+Math.min(3,Math.floor(x/(im.w/4)));total[f]++;if(im.data[(y*im.w+x)*4+3]>=82)counts[f]++;}r.coverage.push(counts.map((v,i)=>v/total[i]));}return r;
});await writeFile('artifacts/hair-midfrequency/atlas-audit.json',JSON.stringify(report,null,2));console.log(report);await b.close();
