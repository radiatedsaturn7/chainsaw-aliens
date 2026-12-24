import * as T from './vendor/three.module.js';
import {refineLegSurface} from './leg-tessellation.js';
import {fairGarmentGeometry} from './garment-surface-cleanup.js';
import {normalPixels} from './surface-maps.js';

// Share skin refinement across wardrobes; keep the approved face and clothes intact.
export function prepareCasualSurface(g,name){
 if(name==='Casual_body'||name==='Classic_body'){
  const original=g.attributes.normal.array.slice();
  // Subdividing alone retains the coarse cage's flat planes. Fair the cage
  // first, bounded to 2 mm, then interpolate curved edge samples.
  fairGarmentGeometry(g,{iterations:12,strength:.3,maxTravel:.002,minY:.9,maxY:1.47});
  const n=g.attributes.normal,p=g.attributes.position;
  for(let i=0;i<p.count;i++)if(p.getY(i)<.9||p.getY(i)>=1.47)n.setXYZ(i,...original.slice(i*3,i*3+3));
  for(let pass=0;pass<2;pass++)refineLegSurface(g,{minY:.90,maxY:1.47,maxEdge:.012,rounding:.001,preserveNormals:true});
 }
 if(name==='Casual_shirt'||name==='Casual_tank_top'){
  // Dense fitted vertices inherit planar body triangles. Fair those transitions,
  // retaining the actual neckline/armhole boundary and all UVs and skin weights.
  fairGarmentGeometry(g,{iterations:16,strength:.35,maxTravel:.002,minY:.97,maxY:1.46});

 }
}

// Relief authored separately from white/pink/red pigmentation. A few curved
// tension folds and fine knit, rather than converting color into height.
export function casualCottonNormal(mesh){
 const size=512,h=new Float32Array(size*size);
 const relief=(px,py)=>{
  const v=(py-.9)/.6,side=px/.25;
  let z=0; // Fine knit stays in the existing color texture, avoiding aliased relief.
  for(const [center,depth,curve,width]of [[.22,.0012,.12,.012],[.29,.0008,-.07,.014],[.48,.00065,.13,.018],[.68,.0008,-.09,.015]]){
   const d=(v-center-curve*side*side-.012*side)/width,fade=Math.exp(-Math.pow(side/.72,6));
   z+=depth*fade*(Math.exp(-d*d*.5)-.5*Math.exp(-Math.pow(d+1.6,2)*.6));
  }return z;
 };
 // Bake onto the garment's existing UV0 so the normal frame and GLB export agree.
 for(let t=0;t<mesh.index.length;t+=3){
  const ids=mesh.index.slice(t,t+3),p=ids.map(i=>[mesh.uv[i*2]*size,(1-mesh.uv[i*2+1])*size]),[a,b,c]=p;
  const den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(den)<1e-8)continue;
  const lo=[0,1].map(k=>Math.max(0,Math.floor(Math.min(...p.map(v=>v[k]))))),hi=[0,1].map(k=>Math.min(size-1,Math.ceil(Math.max(...p.map(v=>v[k])))));
  for(let y=lo[1];y<=hi[1];y++)for(let x=lo[0];x<=hi[0];x++){
   const u=((b[1]-c[1])*(x+.5-c[0])+(c[0]-b[0])*(y+.5-c[1]))/den,v=((c[1]-a[1])*(x+.5-c[0])+(a[0]-c[0])*(y+.5-c[1]))/den,w=1-u-v;if(Math.min(u,v,w)<0)continue;
   const weights=[u,v,w],point=[0,1].map(k=>ids.reduce((sum,id,j)=>sum+mesh.position[id*3+k]*weights[j],0));h[y*size+x]=relief(...point);
  }
 }
 const c=document.createElement('canvas');c.width=c.height=size;const ctx=c.getContext('2d'),im=ctx.createImageData(size,size);
 im.data.set(normalPixels(h,size,size,{strength:1,wrap:false}));ctx.putImageData(im,0,0);
 const map=new T.CanvasTexture(c);map.colorSpace=T.NoColorSpace;map.channel=0;map.anisotropy=8;return map;
}
