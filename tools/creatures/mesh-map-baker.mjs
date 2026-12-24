// Deterministic CPU geometry bake. Inputs must use unique packed UV islands.
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=a=>{const d=Math.hypot(...a)||1;return a.map(v=>v/d);};
export function meshGeometry(model){
 const vertices=new Map(model.vertices.map(v=>[v.id,v.position]));
 const triangles=model.faces.map((face,id)=>{const p=face.vertices.map(v=>vertices.get(v)),normal=unit(cross(sub(p[1],p[0]),sub(p[2],p[0])));return {id,face,p,e1:sub(p[1],p[0]),e2:sub(p[2],p[0]),n:face.cornerNormals||[normal,normal,normal],center:[0,1,2].map(a=>(p[0][a]+p[1][a]+p[2][a])/3)};});
 function build(list){
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(const t of list)for(const p of t.p)for(let a=0;a<3;a++){min[a]=Math.min(min[a],p[a]);max[a]=Math.max(max[a],p[a]);}
  if(list.length<=8)return {min,max,triangles:list};
  let axis=0;for(let a=1;a<3;a++)if(max[a]-min[a]>max[axis]-min[axis])axis=a;list.sort((a,b)=>a.center[axis]-b.center[axis]);const mid=list.length>>1;return {min,max,left:build(list.slice(0,mid)),right:build(list.slice(mid))};
 }
 return {triangles,tree:build([...triangles])};
}
function boxHit(node,p,d,radius){
 let lo=0,hi=radius;for(let a=0;a<3;a++){
  if(Math.abs(d[a])<1e-12){if(p[a]<node.min[a]||p[a]>node.max[a])return false;continue;}
  const x=(node.min[a]-p[a])/d[a],y=(node.max[a]-p[a])/d[a];lo=Math.max(lo,Math.min(x,y));hi=Math.min(hi,Math.max(x,y));if(hi<lo)return false;
 }return true;
}
export function occluded(tree,p,d,radius,ignore=-1){
 if(!boxHit(tree,p,d,radius))return false;
 if(!tree.triangles)return occluded(tree.left,p,d,radius,ignore)||occluded(tree.right,p,d,radius,ignore);
 for(const t of tree.triangles){
  if(t.id===ignore)continue;
  const h=cross(d,t.e2),det=dot(t.e1,h);if(Math.abs(det)<1e-10)continue;
  const inv=1/det,s=sub(p,t.p[0]),u=inv*dot(s,h);if(u<0||u>1)continue;
  const q=cross(s,t.e1),v=inv*dot(d,q);if(v<0||u+v>1)continue;
  const distance=inv*dot(t.e2,q);if(distance>1e-7&&distance<radius)return true;
 }return false;
}
export function ambientVisibility(geometry,p,normal,{samples=16,radius=1,epsilon=.0001,ignore=-1,rotation=0}={}){
 const n=unit(normal),u=unit(cross(Math.abs(n[1])<.9?[0,1,0]:[1,0,0],n)),v=cross(n,u),origin=p.map((x,a)=>x+n[a]*epsilon);let hits=0;
 for(let i=0;i<samples;i++){
  const r=Math.sqrt((i+.5)/samples),angle=i*2.399963229728653+rotation,z=Math.sqrt(1-r*r),x=Math.cos(angle)*r,y=Math.sin(angle)*r;
  const direction=n.map((value,a)=>u[a]*x+v[a]*y+value*z);if(occluded(geometry.tree,origin,direction,radius,ignore))hits++;
 }return 1-hits/samples;
}
function curvature(geometry,scale){
 const nodes=new Map(),key=p=>p.map(x=>Math.round(x*1e5)).join(',');
 for(const t of geometry.triangles){t.nodes=t.p.map((p,i)=>{const k=key(p);let n=nodes.get(k);if(!n){n={p,n:[0,0,0],neighbors:new Set()};nodes.set(k,n);}for(let a=0;a<3;a++)n.n[a]+=t.n[i][a];return n;});for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(i!==j)t.nodes[i].neighbors.add(t.nodes[j]);}
 for(const n of nodes.values())n.n=unit(n.n);
 for(const n of nodes.values()){let sum=0,count=0;for(const b of n.neighbors){const e=sub(b.p,n.p),length2=dot(e,e);if(length2>1e-12){sum+=dot(sub(b.n,n.n),e)/length2;count++;}}n.curvature=.5+.5*Math.tanh(sum/Math.max(1,count)*scale*.08);}
}
export function bakeMeshMaps(model,{size=256,samples=16,radius=null,padding=1}={}){
 if(!model.paintKit)throw Error('Bake requires a uniquely packed paint-kit mesh');
 if(!Number.isInteger(size)||size<16||size>2048||!Number.isInteger(samples)||samples<1||samples>128)throw Error('Invalid bake settings');
 const geometry=meshGeometry(model),extent=Math.max(...geometry.tree.max.map((v,a)=>v-geometry.tree.min[a]));radius ||= extent*.2;curvature(geometry,extent);
 const ao=new Uint8Array(size*size).fill(255),curve=new Uint8Array(size*size).fill(128),coverage=new Uint8Array(size*size),owner=new Int32Array(size*size).fill(-1);let covered=0;
 for(const t of geometry.triangles){
  const uv=t.face.uv.map(([u,v])=>[u*size,(1-v)*size]),[a,b,c]=uv,den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(den)<1e-8)continue;
  const minX=Math.max(0,Math.floor(Math.min(...uv.map(p=>p[0])))),maxX=Math.min(size-1,Math.ceil(Math.max(...uv.map(p=>p[0])))),minY=Math.max(0,Math.floor(Math.min(...uv.map(p=>p[1])))),maxY=Math.min(size-1,Math.ceil(Math.max(...uv.map(p=>p[1]))));
  for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
   const px=x+.5,py=y+.5,u=((b[1]-c[1])*(px-c[0])+(c[0]-b[0])*(py-c[1]))/den,v=((c[1]-a[1])*(px-c[0])+(a[0]-c[0])*(py-c[1]))/den,w=1-u-v;if(Math.min(u,v,w)<-1e-8)continue;
   const index=y*size+x;if(coverage[index])continue;const weights=[u,v,w],p=[0,1,2].map(a=>weights.reduce((sum,n,i)=>sum+n*t.p[i][a],0)),normal=[0,1,2].map(a=>weights.reduce((sum,n,i)=>sum+n*t.n[i][a],0));
   const visibility=ambientVisibility(geometry,p,normal,{samples,radius,epsilon:extent*.0002,ignore:t.id,rotation:((x*73+y*151)%997)/997*Math.PI*2});
   ao[index]=Math.round(visibility*255);curve[index]=Math.round(weights.reduce((sum,n,i)=>sum+n*t.nodes[i].curvature,0)*255);coverage[index]=255;owner[index]=t.id;covered++;
  }
 }
 // Denoise within the same chart and similar geometric normals only.
 const raw=ao.slice();for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=y*size+x;if(owner[i]<0)continue;const triangle=geometry.triangles[owner[i]];let sum=raw[i]*2,weight=2;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   if(!dx&&!dy||x+dx<0||x+dx>=size||y+dy<0||y+dy>=size)continue;const j=(y+dy)*size+x+dx;if(owner[j]<0)continue;
   const other=geometry.triangles[owner[j]];if(other.face.uvIsland!==triangle.face.uvIsland||dot(other.n[0],triangle.n[0])<.75||Math.abs(raw[i]-raw[j])>100)continue;
   sum+=raw[j];weight++;
  }ao[i]=Math.round(sum/weight);
 }
 // Expand only into empty texels, retaining a separate undilated coverage map.
 for(let pass=0;pass<padding;pass++){
  const previous=owner.slice();for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const i=y*size+x;if(previous[i]>=0)continue;
   const neighbors=[x>0?i-1:-1,x+1<size?i+1:-1,y>0?i-size:-1,y+1<size?i+size:-1];const from=neighbors.find(j=>j>=0&&previous[j]>=0);if(from===undefined)continue;ao[i]=ao[from];curve[i]=curve[from];owner[i]=previous[from];
  }
 }
 return {ao,curvature:curve,coverage,metadata:{size,samples,radius,padding,covered,filter:'3x3 same-island normal/contrast-preserving AO filter',triangles:geometry.triangles.length,ao:'cosine-weighted hemisphere visibility; white=open',curvature:'normal variation; mid-gray=flat, white=convex, black=concave',stage:'development geometry bake; not high-poly sculpt detail'}};
}
