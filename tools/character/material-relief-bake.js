// UV-space normal baking from rest-position cloth compression and leather flex zones.
window.bakeRelief=async function({parts,kind,old}){
 const size=512,canvas=document.createElement('canvas');canvas.width=canvas.height=size;const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(size,size),data=pixels.data,mask=new Uint8Array(size*size);
 let source=null;if(old){const image=new Image();image.src=old.url;await image.decode();const c=document.createElement('canvas');c.width=image.width;c.height=image.height;const x=c.getContext('2d');x.drawImage(image,0,0);source={data:x.getImageData(0,0,c.width,c.height).data,w:c.width,h:c.height};}
 const wrap=x=>x-Math.floor(x),norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)},dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 function previous(u,v){if(!source)return [0,0,1];const t=old.transform||{},s=t.scale||[1,1],o=t.offset||[0,0],r=t.rotation||0,U=u*s[0],V=v*s[1];u=wrap(U*Math.cos(r)-V*Math.sin(r)+o[0]);v=wrap(U*Math.sin(r)+V*Math.cos(r)+o[1]);const i=(Math.min(source.h-1,Math.floor(v*source.h))*source.w+Math.min(source.w-1,Math.floor(u*source.w)))*4;return norm([(source.data[i]/127.5-1)*(old.scale??1),(source.data[i+1]/127.5-1)*(old.scale??1),source.data[i+2]/127.5-1]);}
 function height(x,y,z){const g=(c,w)=>Math.exp(-(((y-c)/w)**2)),side=Math.min(1,Math.max(0,(Math.abs(x)-.20)/.10));let amp=kind==='satin'?.00014:kind==='leather'?.00038:.00025;
 const compression=kind==='leather'?(g(.125,.055)+.45*g(.48,.045)):(g(1.035,.060)+.4*g(.56,.05)+.55*side*g(1.15,.06));
 const waves=Math.sin(y*310+x*28+1.1*Math.sin(x*27)+z*11)+.32*Math.sin(y*510-x*41+z*18);
 const grain=kind==='leather'?Math.sin(x*1700+Math.sin(y*1100))*Math.sin(z*1900+y*1300):Math.sin(x*1900+z*800)*Math.sin(y*1900);
 return amp*compression*waves+(kind==='satin'?.000004:.000012)*grain;
 }
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const n=previous((x+.5)/size,(y+.5)/size),i=(y*size+x)*4;for(let k=0;k<3;k++)data[i+k]=Math.round((n[k]+1)*127.5);data[i+3]=255;}
 for(const p of parts){const {position:P,uv:U,normal:N,index:I}=p;for(let a=0;a<I.length;a+=3){const ids=I.slice(a,a+3),uv=ids.map(i=>U.slice(i*2,i*2+2)),pos=ids.map(i=>P.slice(i*3,i*3+3)),e1=pos[1].map((v,k)=>v-pos[0][k]),e2=pos[2].map((v,k)=>v-pos[0][k]),du1=uv[1][0]-uv[0][0],dv1=uv[1][1]-uv[0][1],du2=uv[2][0]-uv[0][0],dv2=uv[2][1]-uv[0][1],det=du1*dv2-du2*dv1;if(Math.abs(det)<1e-10)continue;
 const T=norm(e1.map((v,k)=>(v*dv2-e2[k]*dv1)/det)),B=norm(e1.map((v,k)=>(e2[k]*du1-v*du2)/det));
 const minU=Math.min(...uv.map(p=>p[0])),maxU=Math.max(...uv.map(p=>p[0])),minV=Math.min(...uv.map(p=>p[1])),maxV=Math.max(...uv.map(p=>p[1]));if(maxU-minU>2||maxV-minV>2)continue;
 for(let y=Math.floor(minV*size);y<=Math.ceil(maxV*size);y++)for(let x=Math.floor(minU*size);x<=Math.ceil(maxU*size);x++){const u=(x+.5)/size,v=(y+.5)/size,w1=((u-uv[0][0])*dv2-(v-uv[0][1])*du2)/det,w2=((v-uv[0][1])*du1-(u-uv[0][0])*dv1)/det,w0=1-w1-w2;if(Math.min(w0,w1,w2)<-1e-6)continue;const w=[w0,w1,w2],point=[0,1,2].map(k=>pos.reduce((s,p,j)=>s+p[k]*w[j],0)),n=norm([0,1,2].map(k=>ids.reduce((s,id,j)=>s+N[id*3+k]*w[j],0))),t=norm(T.map((v,k)=>v-n[k]*dot(T,n))),b=norm(cross(n,t).map(v=>v*(dot(cross(n,t),B)<0?-1:1))),eps=.0002;
 const deriv=dir=>{const plus=point.map((v,k)=>v+dir[k]*eps),minus=point.map((v,k)=>v-dir[k]*eps);return (height(...plus)-height(...minus))/(2*eps);},oldN=previous(u,v),result=norm([oldN[0]-deriv(t)*oldN[2],oldN[1]-deriv(b)*oldN[2],oldN[2]]),px=((y%size+size)%size)*size+(x%size+size)%size;for(let k=0;k<3;k++)data[px*4+k]=Math.round((result[k]+1)*127.5);mask[px]=1;
 }
 }}
 // Extend island edges into unused texels to avoid mip seams.
 for(let pass=0;pass<3;pass++){const next=mask.slice();for(let y=1;y<size-1;y++)for(let x=1;x<size-1;x++){const i=y*size+x;if(mask[i])continue;const j=[i-1,i+1,i-size,i+size].find(j=>mask[j]);if(j===undefined)continue;for(let k=0;k<3;k++)data[i*4+k]=data[j*4+k];next[i]=1;}mask.set(next);}
 ctx.putImageData(pixels,0,0);return {png:canvas.toDataURL('image/png').split(',')[1],coverage:mask.reduce((s,v)=>s+v,0)/(size*size)};
};
