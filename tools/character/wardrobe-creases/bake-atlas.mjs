import {tops,bottoms} from './targets.mjs';import {readPNG,samplePNG} from './png-read.mjs';import fs from 'node:fs';import zlib from 'node:zlib';import {load} from './glb.mjs';
const root='artifacts/wardrobe-creases',source='/data/data/com.termux/files/home/temp/cait-castle/assets/cait-current.glb';if(!fs.existsSync(root+'/before.glb'))fs.copyFileSync(source,root+'/before.glb');const d=load(root+'/wardrobe-creases.glb');
function png(path,w,h,pixels){const crc=b=>{let c=-1;for(const v of b){c^=v;for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0);}return(c^-1)>>>0;},chunk=(t,b)=>{const data=Buffer.concat([Buffer.from(t),b]),n=Buffer.alloc(4),c=Buffer.alloc(4);n.writeUInt32BE(b.length);c.writeUInt32BE(crc(data));return Buffer.concat([n,data,c]);},head=Buffer.alloc(13);head.writeUInt32BE(w);head.writeUInt32BE(h,4);head[8]=8;head[9]=6;const scan=Buffer.alloc(h*(w*4+1));for(let y=0;y<h;y++)pixels.copy(scan,y*(w*4+1)+1,y*w*4,(y+1)*w*4);fs.writeFileSync(path,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',head),chunk('IDAT',zlib.deflateSync(scan)),chunk('IEND',Buffer.alloc(0))]));}
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l);};
const report=[],fields=new Map(),baseMaps=new Map();
for(const m of d.meshes.filter(m=>['Reporter_blouse','Winter_jacket','Shearling_coat','Floral_blazer','Ivory_jacket'].includes(m.name))){
 const name=m.name,isTop=tops.has(name),lo=isTop?.90:.75,hi=isTop?1.45:.98,tag=m.wardrobe+'-'+name+'-atlas',material=d.g.materials[m.material],originalNormal=undefined,baseIndex=originalNormal?.index;if(baseIndex!==undefined&&!baseMaps.has(baseIndex))baseMaps.set(baseIndex,readPNG(root+'/base-'+baseIndex+'.png'));const baseMap=baseMaps.get(baseIndex),baseScale=originalNormal?.scale??1,paths=[];const add=(a,b,c,width=.005,amp=.0012)=>{const pts=[];for(let i=0;i<=24;i++){const t=i/24;pts.push([((1-t)**2*a[0]+2*(1-t)*t*b[0]+t*t*c[0])*.15,(1-t)**2*a[1]+2*(1-t)*t*b[1]+t*t*c[1]]);}paths.push({pts,width,amp});};
 if(isTop){
  // Broad raised chest folds, with asymmetric diagonal sweep.
  for(let j=0;j<3;j++)add([-.58,1.225+j*.031],[-.05,1.211+j*.031],[.62,1.256+j*.032],.0075,.0060);
  for(const side of [-1,1])for(let j=0;j<3;j++)add([side*1.60,1.01+j*.047],[side*1.03,1.035+j*.043],[side*.58,1.01+j*.041],.0065,.0050);
  add([-1.28,1.025],[-.15,1.005],[.90,1.085],.008,.0058);
  // Each fold crosses the spine as one continuous diagonal curve.
  add([2.28,1.055],[3.11,1.10],[4.05,1.145],.007,.0055);
  add([2.42,1.155],[3.20,1.175],[3.95,1.235],.0075,.0058);
  add([2.48,1.265],[3.08,1.295],[3.86,1.33],.007,.0052);
 }else{
  // Continuous hip-to-low-pelvis curves wrap the outer thigh, then converge.
  for(const side of [-1,1])for(let j=0;j<4;j++)add([side*1.85,.86+j*.028],[side*1.04,.86+j*.025],[side*(.09+j*.065),.785+j*.022],.0048,.0046);
  // Two diagonal curves cross the center seat without split, drooping halves.
  add([2.17,.825],[3.16,.867],[4.12,.895],.006,.0055);
  add([2.30,.88],[3.18,.905],[4.00,.943],.006,.0052);
 }
 // A secondary per-triangle atlas avoids overlapping garment color UVs.
 const oldCount=m.position.length/3,oldIndex=m.index.slice(),cols=Math.ceil(Math.sqrt(oldIndex.length/3)),atlas=[];
 for(const key of ['position','normal','uv','skinIndex','skinWeight','color'])if(m[key]){const size=m[key].length/oldCount,a=m[key];m[key]=oldIndex.flatMap(i=>a.slice(i*size,(i+1)*size));}
 m.index=oldIndex.map((_,i)=>i);docUpdate();
 function docUpdate(){d.update(m);}
 const pad=.17;
 for(let f=0;f<oldIndex.length/3;f++){const x=f%cols,y=Math.floor(f/cols);for(const [u,v]of [[pad,pad],[1-pad,pad],[pad,1-pad]])atlas.push((x+u)/cols,(y+v)/cols);}
 d.setAttribute(m,'TEXCOORD_1',atlas,2);m.uv=atlas;
 const W=768,H=384,field=fields.get(isTop)||new Float32Array(W*H),span=Math.PI*.3;
 if(!fields.has(isTop))for(let y=0;y<H;y++)for(let x=0;x<W;x++){const s=(x/(W-1)-.5)*span,Y=lo+y/(H-1)*(hi-lo);let h=0;for(const p of paths){let best=Infinity,tBest=0;for(let k=0;k<24;k++){const a=p.pts[k],b=p.pts[k+1],wrapped=s+Math.round(((a[0]+b[0])*.5-s)/span)*span,dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((wrapped-a[0])*dx+(Y-a[1])*dy)/(dx*dx+dy*dy))),q=(wrapped-a[0]-t*dx)**2+(Y-a[1]-t*dy)**2;if(q<best){best=q;tBest=(k+t)/24;}}if(best<p.width*p.width*16){const r=best/(p.width*p.width),fade=Math.sin(Math.PI*tBest)**.7;h+=p.amp*fade*(Math.exp(-r)-.30*Math.exp(-r/4));}}field[y*W+x]=h;}
 fields.set(isTop,field);
 function sample(s,y){if(y<lo||y>hi)return 0;let u=((s/span+.5)*(W-1)),v=Math.max(1,Math.min(H-2,(y-lo)/(hi-lo)*(H-1)));u=(u%(W-1)+W-1)%(W-1);const x=Math.floor(u),j=Math.floor(v),a=u-x,b=v-j;return (field[j*W+x]*(1-a)+field[j*W+x+1]*a)*(1-b)+(field[(j+1)*W+x]*(1-a)+field[(j+1)*W+x+1]*a)*b;}
 // Explicit tangents keep the baked normal frame identical across renderer paths.
 const tangents=[],bits=[],sums=new Map(),keys=[];
 for(let i=0;i<m.position.length/3;i++)keys[i]=[...m.position.slice(i*3,i*3+3),...m.normal.slice(i*3,i*3+3),...m.uv.slice(i*2,i*2+2)].join(',');
 for(let f=0;f<m.index.length;f+=3){const ids=m.index.slice(f,f+3),p=ids.map(i=>m.position.slice(i*3,i*3+3)),u=ids.map(i=>m.uv.slice(i*2,i*2+2)),e=sub(p[1],p[0]),q=sub(p[2],p[0]),a=sub(u[1],u[0]),b=sub(u[2],u[0]),det=a[0]*b[1]-a[1]*b[0];if(Math.abs(det)<1e-10)continue;const T=e.map((v,k)=>(v*b[1]-q[k]*a[1])/det),B=e.map((v,k)=>(q[k]*a[0]-v*b[0])/det);for(const i of ids){const s=sums.get(keys[i])||[0,0,0,0,0,0];for(let k=0;k<3;k++){s[k]+=T[k];s[k+3]+=B[k];}sums.set(keys[i],s);}}
 for(let i=0;i<keys.length;i++){const n=m.normal.slice(i*3,i*3+3),s=sums.get(keys[i])||[1,0,0,0,1,0],T=s.slice(0,3),t=norm(T.map((v,k)=>v-n[k]*dot(n,T))),hand=dot(cross(n,t),s.slice(3))<0?-1:1;tangents.push(...t,hand);bits.push(...cross(n,t).map(v=>v*hand));}
 d.setAttribute(m,'TANGENT',tangents,4);
 const N=2048,out=Buffer.alloc(N*N*4),height=Buffer.alloc(N*N*4),mask=new Uint8Array(N*N);for(let i=0;i<N*N;i++){out.set([128,128,255,255],i*4);height.set([128,128,128,255],i*4);}let painted=0;
 for(let f=0;f<m.index.length;f+=3){const ids=m.index.slice(f,f+3),ps=ids.map(i=>m.position.slice(i*3,i*3+3)),ns=ids.map(i=>m.normal.slice(i*3,i*3+3)),uv=ids.map(i=>m.uv.slice(i*2,i*2+2)),a=uv[0],b=uv[1],c=uv[2],det=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(Math.abs(det)<1e-10)continue;const e1=sub(ps[1],ps[0]),e2=sub(ps[2],ps[0]),T=e1.map((v,k)=>(v*(c[1]-a[1])-e2[k]*(b[1]-a[1]))/det),B=e1.map((v,k)=>(e2[k]*(b[0]-a[0])-v*(c[0]-a[0]))/det);
 for(let y=Math.max(0,Math.floor(Math.min(...uv.map(p=>p[1]))*N));y<=Math.min(N-1,Math.ceil(Math.max(...uv.map(p=>p[1]))*N));y++)for(let x=Math.max(0,Math.floor(Math.min(...uv.map(p=>p[0]))*N));x<=Math.min(N-1,Math.ceil(Math.max(...uv.map(p=>p[0]))*N));x++){const u=(x+.5)/N-a[0],v=(y+.5)/N-a[1],w1=(u*(c[1]-a[1])-v*(c[0]-a[0]))/det,w2=((b[0]-a[0])*v-(b[1]-a[1])*u)/det,w0=1-w1-w2;if(Math.min(w0,w1,w2)<-1e-5)continue;const w=[w0,w1,w2],p=[0,1,2].map(k=>dot(w,ps.map(p=>p[k]))),n=norm([0,1,2].map(k=>dot(w,ns.map(p=>p[k])))),s=Math.atan2(p[0],p[2]-.025)*.15,r2=p[0]**2+(p[2]-.025)**2,eps=.0008,ds=(sample(s+eps,p[1])-sample(s-eps,p[1]))/(2*eps),dy=(sample(s,p[1]+eps)-sample(s,p[1]-eps))/(2*eps),grad=[ds*.15*(p[2]-.025)/r2,dy,-ds*.15*p[0]/r2],t=norm([0,1,2].map(k=>dot(w,ids.map(i=>tangents[i*4+k])))),bt=norm([0,1,2].map(k=>dot(w,ids.map(i=>bits[i*3+k])))),basePixel=baseMap?samplePNG(baseMap,(x+.5)/N,(y+.5)/N):[0,0,1],hand=dot(cross(T,B),n)<0?-1:1,rt=cross(B,n).map(v=>v*hand),rb=cross(n,T).map(v=>v*hand),frameScale=1/Math.max(Math.hypot(...rt),Math.hypot(...rb),1e-10),baseWorld=norm(n.map((v,k)=>v*basePixel[2]+frameScale*baseScale*(rt[k]*basePixel[0]+rb[k]*basePixel[1]))),baseZ=Math.max(.05,dot(baseWorld,n)),target=n.map((v,k)=>baseWorld[k]/baseZ-grad[k]+n[k]*dot(grad,n)),den=dot(t,cross(bt,n)),nn=norm([dot(target,cross(bt,n))/den,dot(target,cross(n,t))/den,dot(target,cross(t,bt))/den]),i=y*N+x;out.set([...nn.map(v=>Math.round((v*.5+.5)*255)),255],i*4);const h=Math.max(0,Math.min(255,Math.round(128+sample(s,p[1])*18000)));height.set([h,h,h,255],i*4);mask[i]=1;painted++;}}
 // Expand island edge pixels to avoid filtering seams without changing the UV layout.
 for(let pass=0;pass<8;pass++){const next=new Uint8Array(mask);for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const i=y*N+x;if(mask[i])continue;const j=[i-1,i+1,i-N,i+N].find(j=>mask[j]);if(j!==undefined){out.copy(out,i*4,j*4,j*4+4);height.copy(height,i*4,j*4,j*4+4);next[i]=1;}}mask.set(next);}
 png(root+'/'+tag+'-normal.png',N,N,out);png(root+'/'+tag+'-height.png',N,N,height);d.g.materials[m.material].normalTexture={...d.texture(root+'/'+tag+'-normal.png'),scale:1,texCoord:1};report.push({name,outfit:m.wardrobe,material:m.material,secondaryUV:true,originalNormal,newNormal:material.normalTexture,folds:paths.length,painted,triangles:m.index.length/3});console.log('Baked',tag,baseMap?'additive':'new');
}
d.save(root+'/wardrobe-creases.glb');const previous=JSON.parse(fs.readFileSync(root+'/report.json'));for(const item of report){const i=previous.findIndex(p=>p.material===item.material);previous[i]=item;}fs.writeFileSync(root+'/report.json',JSON.stringify(previous,null,2));console.log('Completed',report.length,'garments');
