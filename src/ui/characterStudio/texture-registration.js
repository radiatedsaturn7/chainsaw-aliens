// Local material registration, in normalized image coordinates (top-left origin).
// Changes sampling only: source artwork and mesh UV coordinates remain intact.
export function validateTextureRegistration(regions=[]){
 if(!Array.isArray(regions)||regions.length>32)throw Error('Invalid texture registration regions');
 for(const r of regions){if(r.kind==='pigment'){if(!Array.isArray(r.center)||!Array.isArray(r.radius)||r.center.length!==2||r.radius.length!==2||r.center.some(v=>!Number.isFinite(v)||v<0||v>1)||r.radius.some(v=>!Number.isFinite(v)||v<=0||v>1)||!/^#[0-9a-f]{6}$/i.test(r.color)||!Number.isFinite(r.opacity)||r.opacity<0||r.opacity>1)throw Error('Invalid texture pigment');continue;}if(r.kind==='surfacePatch'){validateSurfacePatch(r);continue;}for(const key of ['from','to','radius'])if(!Array.isArray(r[key])||r[key].length!==2||r[key].some(v=>!Number.isFinite(v)))throw Error('Invalid texture registration '+key);if(r.radius.some(v=>v<=0||v>1)||[...r.from,...r.to].some(v=>v<0||v>1)||Math.hypot(...r.from.map((v,k)=>(v-r.to[k])/r.radius[k]))>.65)throw Error('Texture registration displacement exceeds local support');}
}
export function registeredUV(x,y,regions){
 let u=x,v=y;
 for(const r of regions){if(r.kind==='pigment'){if(!Array.isArray(r.center)||!Array.isArray(r.radius)||r.center.length!==2||r.radius.length!==2||r.center.some(v=>!Number.isFinite(v)||v<0||v>1)||r.radius.some(v=>!Number.isFinite(v)||v<=0||v>1)||!/^#[0-9a-f]{6}$/i.test(r.color)||!Number.isFinite(r.opacity)||r.opacity<0||r.opacity>1)throw Error('Invalid texture pigment');continue;}if(r.kind==='surfacePatch'||r.kind==='pigment')continue;const d=Math.hypot((x-r.to[0])/r.radius[0],(y-r.to[1])/r.radius[1]);if(d>=1)continue;const w=(1-d*d)**2;u+=(r.from[0]-r.to[0])*w;v+=(r.from[1]-r.to[1])*w;}
 return [u,v];
}
export function registerTexture(texture,regions,T){
 validateTextureRegistration(regions);if(!regions?.length)return texture;
 const image=texture.image,c=document.createElement('canvas');c.width=image.width;c.height=image.height;const ctx=c.getContext('2d');ctx.drawImage(image,0,0);const src=ctx.getImageData(0,0,c.width,c.height),dst=ctx.createImageData(c.width,c.height);dst.data.set(src.data);
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
  const nx=x/(c.width-1),ny=y/(c.height-1),[u,v]=registeredUV(nx,ny,regions);if(u===nx&&v===ny)continue;
  const sx=Math.max(0,Math.min(c.width-1,u*(c.width-1))),sy=Math.max(0,Math.min(c.height-1,v*(c.height-1))),x0=Math.floor(sx),y0=Math.floor(sy),x1=Math.min(c.width-1,x0+1),y1=Math.min(c.height-1,y0+1),fx=sx-x0,fy=sy-y0;
  for(let k=0;k<4;k++)dst.data[(y*c.width+x)*4+k]=(src.data[(y0*c.width+x0)*4+k]*(1-fx)+src.data[(y0*c.width+x1)*4+k]*fx)*(1-fy)+(src.data[(y1*c.width+x0)*4+k]*(1-fx)+src.data[(y1*c.width+x1)*4+k]*fx)*fy;
 }
 for(const patch of regions.filter(r=>r.kind==='surfacePatch'))applySurfacePatch(src,dst,c.width,c.height,patch);
 for(const pigment of regions.filter(r=>r.kind==='pigment'))applyPigment(dst,c.width,c.height,pigment);
 ctx.putImageData(dst,0,0);const result=new T.CanvasTexture(c);for(const key of ['colorSpace','flipY','wrapS','wrapT','minFilter','magFilter','anisotropy','channel'])result[key]=texture[key];result.offset.copy(texture.offset);result.repeat.copy(texture.repeat);result.center.copy(texture.center);result.rotation=texture.rotation;return result;
}

// A UV correspondence mesh measured on the rendered surface. Source and destination
// samples can follow the same horizontal face row even when atlas rows curve.
export function validateSurfacePatch(p){
 if(!Array.isArray(p.vertices)||p.vertices.length>4096||!Array.isArray(p.triangles)||p.triangles.length>24576||p.triangles.length%3)throw Error('Invalid surface registration patch');
 for(const v of p.vertices)for(const k of ['from','to'])if(!Array.isArray(v[k])||v[k].length!==2||v[k].some(n=>!Number.isFinite(n)||n<0||n>1))throw Error('Invalid surface registration UV');
 if(p.triangles.some(i=>!Number.isInteger(i)||i<0||i>=p.vertices.length))throw Error('Invalid surface registration index');
}
function applySurfacePatch(src,dst,width,height,patch){
 const pixel=(uv)=>[uv[0]*(width-1),uv[1]*(height-1)];
 for(let i=0;i<patch.triangles.length;i+=3){
  const v=patch.triangles.slice(i,i+3).map(j=>patch.vertices[j]);const [a,b,c]=v.map(v=>pixel(v.to));
  const det=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(det)<1e-8)continue;
  const minX=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0]))),maxX=Math.min(width-1,Math.floor(Math.max(a[0],b[0],c[0])));
  const minY=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1]))),maxY=Math.min(height-1,Math.floor(Math.max(a[1],b[1],c[1])));
  for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
   const wa=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(y-c[1]))/det,wb=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(y-c[1]))/det,wc=1-wa-wb;if(Math.min(wa,wb,wc)<-1e-7)continue;
   const u=wa*v[0].from[0]+wb*v[1].from[0]+wc*v[2].from[0],w=wa*v[0].from[1]+wb*v[1].from[1]+wc*v[2].from[1];
   const sx=Math.max(0,Math.min(width-1,u*(width-1))),sy=Math.max(0,Math.min(height-1,w*(height-1))),x0=Math.floor(sx),y0=Math.floor(sy),x1=Math.min(width-1,x0+1),y1=Math.min(height-1,y0+1),fx=sx-x0,fy=sy-y0;
   for(let k=0;k<4;k++)dst.data[(y*width+x)*4+k]=(src.data[(y0*width+x0)*4+k]*(1-fx)+src.data[(y0*width+x1)*4+k]*fx)*(1-fy)+(src.data[(y1*width+x0)*4+k]*(1-fx)+src.data[(y1*width+x1)*4+k]*fx)*fy;
  }
 }
}

// Authored pigment fills a UV-local gap without transporting existing skin or eye detail.
export function applyPigment(dst,width,height,p){
 const rgb=[1,3,5].map(i=>parseInt(p.color.slice(i,i+2),16));
 const x0=Math.max(0,Math.floor((p.center[0]-p.radius[0])*(width-1))),x1=Math.min(width-1,Math.ceil((p.center[0]+p.radius[0])*(width-1)));
 const y0=Math.max(0,Math.floor((p.center[1]-p.radius[1])*(height-1))),y1=Math.min(height-1,Math.ceil((p.center[1]+p.radius[1])*(height-1)));
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const d=((x/(width-1)-p.center[0])/p.radius[0])**2+((y/(height-1)-p.center[1])/p.radius[1])**2;if(d>=1)continue;const a=p.opacity*(1-d)**2,i=(y*width+x)*4;for(let k=0;k<3;k++)dst.data[i+k]=dst.data[i+k]*(1-a)+rgb[k]*a;}
}
