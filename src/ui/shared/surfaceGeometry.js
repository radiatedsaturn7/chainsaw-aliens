// Renderer-independent UV diagnostics. Positions use the document's own units.
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const length=a=>Math.hypot(...a);
const area2=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
export function barycentric(p,uv){const [a,b,c]=uv,d=area2(a,b,c);if(Math.abs(d)<1e-14)return null;const w=[area2(p,b,c)/d,area2(a,p,c)/d,area2(a,b,p)/d];return w.every(x=>x>=-1e-7)?w:null;}
export function interpolate(values,w){return values[0].map((_,k)=>values.reduce((s,v,i)=>s+v[k]*w[i],0));}
export function triangleMetrics(t,resolution=1024){
 const a=sub(t.positions[1],t.positions[0]),b=sub(t.positions[2],t.positions[0]),normal=cross(a,b),worldArea=length(normal)/2;
 const du=sub(t.uv[1],t.uv[0]),dv=sub(t.uv[2],t.uv[0]),det=du[0]*dv[1]-du[1]*dv[0],uvArea=Math.abs(det)/2;
 if(worldArea<1e-14||uvArea<1e-14)return {worldArea,uvArea,density:0,stretch:Infinity,flipped:det<0,normal:[0,0,0]};
 const u=a.map((v,i)=>(v*dv[1]-b[i]*du[1])/det),v=a.map((x,i)=>(b[i]*du[0]-x*dv[0])/det);
 const aa=dot(u,u),bb=dot(u,v),cc=dot(v,v),disc=Math.sqrt(Math.max(0,(aa-cc)**2+4*bb*bb));
 return {worldArea,uvArea,density:resolution*Math.sqrt(uvArea/worldArea),stretch:Math.sqrt((aa+cc+disc)/Math.max(1e-20,aa+cc-disc)),flipped:det<0,normal:normal.map(v=>v/(2*worldArea))};
}
function intersectionArea(a,b){let polygon=a.map(p=>[...p]);const sign=Math.sign(area2(...b));
 for(let i=0;i<3&&polygon.length;i++){const p=b[i],q=b[(i+1)%3],out=[];
  for(let j=0;j<polygon.length;j++){const s=polygon[j],e=polygon[(j+1)%polygon.length],ds=sign*area2(p,q,s),de=sign*area2(p,q,e);if(ds>=0)out.push(s);if((ds>=0)!==(de>=0)){const f=ds/(ds-de);out.push(s.map((v,k)=>v+(e[k]-v)*f));}}polygon=out;
 }return Math.abs(polygon.reduce((s,p,i)=>{const q=polygon[(i+1)%polygon.length];return s+p[0]*q[1]-p[1]*q[0];},0))/2;
}
const key=a=>a.map(v=>Math.round(v*1e6)).join(',');
function edgeKey(t,i){const a=key([...t.positions[i],...t.uv[i]]),b=key([...t.positions[(i+1)%3],...t.uv[(i+1)%3]]);return [t.part||'',t.material,...[a,b].sort()].join('|');}
function segmentDistance(a,b,c,d){
 const point=(p,a,b)=>{const v=sub(b,a),w=sub(p,a),f=Math.max(0,Math.min(1,dot(w,v)/(dot(v,v)||1)));return length(sub(p,a.map((x,i)=>x+f*v[i])));};
 if(area2(a,b,c)*area2(a,b,d)<0&&area2(c,d,a)*area2(c,d,b)<0)return 0;
 return Math.min(point(a,c,d),point(b,c,d),point(c,a,b),point(d,a,b));
}
export function analyzeUV(triangles,{resolution=1024,padding=8}={}){
 const faces=triangles.map((t,i)=>({...t,index:i,...triangleMetrics(t,resolution)})),parent=faces.map((_,i)=>i),edges=new Map();
 const root=i=>parent[i]===i?i:(parent[i]=root(parent[i]));
 for(const t of faces)for(let i=0;i<3;i++){const k=edgeKey(t,i),list=edges.get(k)||[];if(list.length)parent[root(t.index)]=root(list[0].face);list.push({face:t.index,a:t.uv[i],b:t.uv[(i+1)%3]});edges.set(k,list);}
 const islands=[],groups=new Map();for(const t of faces){const r=root(t.index);if(!groups.has(r)){groups.set(r,islands.length);islands.push({id:islands.length+1,faces:[],boundary:[]});}t.island=groups.get(r)+1;islands[t.island-1].faces.push(t.index);}
 for(const list of edges.values())if(list.length===1){const e=list[0];islands[faces[e.face].island-1].boundary.push(e);}
 const issues=[],overlaps=[],grid=new Map(),cells=Math.min(256,Math.max(16,Math.ceil(Math.sqrt(faces.length/4))));let pairChecks=0,paddingChecks=0,overlapComplete=true,paddingComplete=true;const maxChecks=500000;
 for(const t of faces){
  const seen=new Set();
  if(!Number.isFinite(t.stretch))issues.push({type:'degenerate',faces:[t.index],message:'Zero-area UV or geometry triangle'});
  else if(t.stretch>4)issues.push({type:'stretch',faces:[t.index],message:`${t.stretch.toFixed(1)}:1 directional stretch`});
  if(t.uv.some(p=>p.some(v=>v<0||v>1)))issues.push({type:'outside',faces:[t.index],message:'Outside tile 0–1; paint kit covers this tile only'});
  if(t.uv.some(p=>p.some(v=>v<0||v>1)))continue;
  if(pairChecks>=maxChecks){overlapComplete=false;continue;}
  const lo=[0,1].map(k=>Math.max(0,Math.floor(Math.min(...t.uv.map(p=>p[k]))*cells))),hi=[0,1].map(k=>Math.min(cells-1,Math.floor(Math.max(...t.uv.map(p=>p[k]))*cells)));
  for(let y=lo[1];y<=hi[1];y++)for(let x=lo[0];x<=hi[0];x++){const k=t.material+':'+x+','+y,list=grid.get(k)||[];
   for(const j of list){if(pairChecks>=maxChecks){overlapComplete=false;break;}if(seen.has(j))continue;seen.add(j);pairChecks++;const other=faces[j];if(intersectionArea(t.uv,other.uv)>1e-10){const intentional=!!t.overlapGroup&&t.overlapGroup===other.overlapGroup;overlaps.push({faces:[j,t.index],intentional});if(!intentional)issues.push({type:'overlap',faces:[j,t.index],message:'Overlapping UV faces; mark a shared intentional-overlap group if mirrored/stacked'});}}
   list.push(t.index);grid.set(k,list);
  }
 }
 // Density comparisons are per material: separate textures are separate atlases.
 for(const material of new Set(faces.map(t=>t.material))){const list=faces.filter(t=>t.material===material&&t.density>0),sorted=list.map(t=>t.density).sort((a,b)=>a-b),median=sorted[Math.floor(sorted.length/2)];for(const t of list)if(t.density<median/2||t.density>median*2)issues.push({type:'density',faces:[t.index],message:`${Math.round(t.density)} px/unit; material median ${Math.round(median)}`});}
 // Boundary spatial hash avoids comparing every island edge against every other edge.
 const bins=new Map(),step=Math.max(padding/resolution,1/resolution),checked=new Set();
 for(const island of islands)for(const e of island.boundary){if(paddingChecks>=maxChecks){paddingComplete=false;continue;}const t=faces[e.face];if(e.a.concat(e.b).some(v=>v<0||v>1))continue;
  if(Math.min(...e.a,...e.b,1-e.a[0],1-e.a[1],1-e.b[0],1-e.b[1])*resolution<padding)issues.push({type:'border-padding',faces:[e.face],message:`Less than ${padding}px from tile edge`});
  // Very long diagonal edges use coarse bins to bound work while retaining exact distances.
  const cell=Math.max(step,1/32),low=[0,1].map(k=>Math.floor((Math.min(e.a[k],e.b[k])-step)/cell)),high=[0,1].map(k=>Math.floor((Math.max(e.a[k],e.b[k])+step)/cell));
  for(let y=low[1];y<=high[1];y++)for(let x=low[0];x<=high[0];x++){const k=t.material+':'+x+','+y,list=bins.get(k)||[];for(const b of list){const other=faces[b.face];if(other.island===t.island||t.overlapGroup&&t.overlapGroup===other.overlapGroup)continue;const id=[t.island,other.island].sort((a,b)=>a-b).join(':');if(checked.has(id))continue;if(paddingChecks++>=maxChecks){paddingComplete=false;break;}if(segmentDistance(e.a,e.b,b.a,b.b)*resolution<padding){checked.add(id);issues.push({type:'padding',faces:[e.face,b.face],message:`Islands ${t.island}/${other.island} closer than ${padding}px`});}}list.push(e);bins.set(k,list);}
 }
 if(!overlapComplete||!paddingComplete)issues.push({type:'incomplete',faces:faces.length?[0]:[],message:'Dense UV stacking exceeded the bounded comparison budget; overlap/padding results are incomplete'});
 return {faces,islands,issues,overlaps,resolution,padding,overlapComplete,paddingComplete};
}
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
export function uvSVG(report,{material,tag,labels=false,mask=false}={}){
 const n=report.resolution,faces=report.faces.filter(t=>(material===undefined||t.material===material)&&(tag===undefined||t.tag===tag));
 const polygon=t=>t.uv.map(([u,v])=>`${u*n},${(1-v)*n}`).join(' ');
 let body=mask?`<rect width="${n}" height="${n}" fill="black"/>`:'';
 body+=faces.map(t=>`<polygon points="${polygon(t)}" fill="${mask?'white':'none'}" stroke="${mask?'none':'#333'}" stroke-width="0.6"/>`).join('');
 const byIsland=new Map();if(labels)for(const t of faces){const list=byIsland.get(t.island)||[];list.push(t);byIsland.set(t.island,list);}
 if(labels)for(const island of report.islands){const members=byIsland.get(island.id)||[];if(!members.length)continue;const t=members.reduce((a,b)=>a.uvArea>b.uvArea?a:b),p=interpolate(t.uv,[1/3,1/3,1/3]);body+=`<text x="${p[0]*n}" y="${(1-p[1])*n}" font-size="14" fill="#d42" stroke="white" stroke-width="2" paint-order="stroke">${escape(island.id)}</text>`;}
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}" viewBox="0 0 ${n} ${n}">${body}</svg>`;
}
export function heightToNormal(height,size,strength=1){const out=new Uint8ClampedArray(size*size*4),at=(x,y)=>height[((y+size)%size)*size+(x+size)%size];for(let y=0;y<size;y++)for(let x=0;x<size;x++){
 const dx=(at(x+1,y)-at(x-1,y))*strength,dy=(at(x,y+1)-at(x,y-1))*strength,l=Math.hypot(dx,dy,1),i=(y*size+x)*4;
 out.set([(-dx/l*.5+.5)*255,(dy/l*.5+.5)*255,(1/l*.5+.5)*255,255],i);
 }return out;}
export function generateDetail(size,{kind='leather',scale=32,amount=.3}={}){const height=new Float32Array(size*size);for(let y=0;y<size;y++)for(let x=0;x<size;x++){const u=x/size*Math.PI*2*scale,v=y/size*Math.PI*2*scale;const value=kind==='weave'?(Math.sin(u)*Math.cos(v)*.35+Math.cos(u*2+v*2)*.15):kind==='none'?0:Math.sin(u+Math.sin(v*3))*.25+Math.sin(v*2+Math.cos(u*2))*.2;height[y*size+x]=value*amount;}return height;}
// Stamp world-space spheres into all triangles, so a single placed mark crosses UV seams.
export function projectStamps(triangles,size,stamps,height,color){
 for(const t of triangles){if(!t.uv?.length)continue;const lo=[0,1].map(k=>Math.max(0,Math.floor(Math.min(...t.uv.map(p=>p[k]))*size))),hi=[0,1].map(k=>Math.min(size-1,Math.ceil(Math.max(...t.uv.map(p=>p[k]))*size)));
  const applicable=stamps.filter(s=>[0,1,2].every(k=>s.position[k]+s.radius+(s.halfLength||0)>=Math.min(...t.positions.map(p=>p[k]))&&s.position[k]-s.radius-(s.halfLength||0)<=Math.max(...t.positions.map(p=>p[k]))));
  if(!applicable.length)continue;
  for(let y=lo[1];y<=hi[1];y++)for(let x=lo[0];x<=hi[0];x++){const w=barycentric([(x+.5)/size,(y+.5)/size],t.uv);if(!w)continue;const p=interpolate(t.positions,w),i=(size-1-y)*size+x;for(const s of applicable){const delta=sub(p,s.position);if(s.kind==='stitch'&&s.axis){const along=Math.max(-s.halfLength,Math.min(s.halfLength,dot(delta,s.axis)));for(let k=0;k<3;k++)delta[k]-=along*s.axis[k];}const distance=length(delta)/s.radius;if(distance>=1)continue;const weight=(1-distance*distance)**2;if(s.kind==='pigment'){const rgb=s.color.match(/\w\w/g).map(v=>parseInt(v,16));for(let k=0;k<3;k++)color[i*4+k]=color[i*4+k]*(1-weight)+rgb[k]*weight;}else height[i]+=s.height*weight;}}
 }
}

// Cotangent mean curvature, welded through UV seams within each source part.
// Positive values mean convex relative to the authored outward winding.
export function meanCurvature(triangles){
 const vertices=new Map(),refs=[];
 const vertex=(t,p)=>{const id=(t.part||'')+'|'+key(p);if(!vertices.has(id))vertices.set(id,{p,area:0,normal:[0,0,0],lap:[0,0,0]});return vertices.get(id);};
 for(const t of triangles){const v=t.positions.map(p=>vertex(t,p));refs.push(v);const n=cross(sub(v[1].p,v[0].p),sub(v[2].p,v[0].p)),twiceArea=length(n);if(twiceArea<1e-14)continue;
  for(const a of v){a.area+=twiceArea/6;for(let k=0;k<3;k++)a.normal[k]+=n[k];}
  for(let i=0;i<3;i++){const a=v[i],b=v[(i+1)%3],c=v[(i+2)%3],cot=dot(sub(a.p,c.p),sub(b.p,c.p))/twiceArea;for(let k=0;k<3;k++){const delta=(b.p[k]-a.p[k])*cot;a.lap[k]+=delta;b.lap[k]-=delta;}}
 }
 for(const v of vertices.values())v.curvature=v.area?-dot(v.lap,v.normal)/(4*v.area*(length(v.normal)||1)):0;
 return refs.map(list=>list.map(v=>v.curvature));
}
export function padMap(bytes,coverage,size,pixels){
 const result=new Uint8ClampedArray(bytes),visited=new Uint8Array(coverage);let frontier=[];for(let i=0;i<coverage.length;i++)if(coverage[i])frontier.push(i);
 for(let step=0;step<pixels&&frontier.length;step++){const next=[];for(const i of frontier){const x=i%size,y=Math.floor(i/size);for(const j of [x>0?i-1:-1,x<size-1?i+1:-1,y>0?i-size:-1,y<size-1?i+size:-1])if(j>=0&&!visited[j]){visited[j]=1;result.set(result.subarray(i*4,i*4+4),j*4);next.push(j);}}frontier=next;}
 return result;
}
export function topologySignature(triangles){let hash=2166136261;for(const t of triangles){const text=t.id+':'+(t.vertexIds||t.indices||[]).join(',');for(let i=0;i<text.length;i++){hash^=text.charCodeAt(i);hash=Math.imul(hash,16777619);}}return triangles.length+':'+(hash>>>0).toString(16);}
