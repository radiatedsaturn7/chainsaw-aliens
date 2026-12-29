const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const length=v=>Math.hypot(...v),sub=(a,b)=>a.map((n,i)=>n-b[i]);
function metrics(f,vertices){
 const [a,b,c]=f.vertices.map(id=>vertices.get(id).position),u=sub(b,a),v=sub(c,a),area=length([u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]])*.5;
 const [t0,t1,t2]=f.uv,du=sub(t1,t0),dv=sub(t2,t0),det=du[0]*dv[1]-du[1]*dv[0];
 if(Math.abs(det)<1e-10)return {area,aspect:1};
 const U=u.map((n,i)=>(n*dv[1]-v[i]*du[1])/det),V=u.map((n,i)=>(v[i]*du[0]-n*dv[0])/det);
 return {area,aspect:Math.max(.1,Math.min(10,length(U)/Math.max(1e-8,length(V))))};
}
function layout(charts,size,padding,scale){
 const boxes=charts.map(c=>({...c,w:Math.max(2,Math.ceil(Math.sqrt(c.area*c.aspect)*scale)),h:Math.max(2,Math.ceil(Math.sqrt(c.area/c.aspect)*scale))})).sort((a,b)=>b.h-a.h||b.w-a.w||a.id.localeCompare(b.id));
 let x=0,y=0,row=0;
 for(const b of boxes){const w=b.w+2*padding,h=b.h+2*padding;if(w>size||h>size)return null;if(x+w>size){x=0;y+=row;row=0;}if(y+h>size)return null;b.x=x+padding;b.y=y+padding;x+=w;row=Math.max(row,h);}
 return boxes;
}
export function packCreaturePaintUV(source,{size=1024,padding=4}={}){
 if(!Number.isInteger(size)||size<256||size>4096||!Number.isInteger(padding)||padding<2||padding>32)throw Error('Invalid atlas dimensions or padding');
 const model=structuredClone(source),vertices=new Map(model.vertices.map(v=>[v.id,v])),groups=new Map();
 for(const f of model.faces){if(!f.uvIsland)throw Error('Missing authored UV island');let g=groups.get(f.uvIsland);if(!g){g={id:f.uvIsland,area:0,aspectSum:0,faces:[]};groups.set(g.id,g);}const m=metrics(f,vertices);g.area+=m.area;g.aspectSum+=m.aspect*m.area;g.faces.push(f);}
 const charts=[...groups.values()].map(g=>({...g,area:Math.max(1e-6,g.area),aspect:g.aspectSum/Math.max(1e-6,g.area)||1}));
 let lo=0,hi=size*100;if(!layout(charts,size,padding,0))throw Error('Too many islands for this atlas size and gutter');
 for(let i=0;i<32;i++){const mid=(lo+hi)/2;if(layout(charts,size,padding,mid))lo=mid;else hi=mid;}
 const boxes=layout(charts,size,padding,lo),islands=[];
 for(const [index,b]of boxes.entries()){
  const allUV=b.faces.flatMap(f=>f.uv),min=[0,1].map(a=>Math.min(...allUV.map(uv=>uv[a]))),max=[0,1].map(a=>Math.max(...allUV.map(uv=>uv[a])));
  for(const f of b.faces){f.sourceUV=f.uv.map(uv=>[...uv]);f.uv=f.uv.map(([u,v])=>[(b.x+(u-min[0])/Math.max(1e-8,max[0]-min[0])*b.w)/size,(b.y+(v-min[1])/Math.max(1e-8,max[1]-min[1])*b.h)/size]);}
  islands.push({id:b.id,number:index+1,x:b.x,y:b.y,w:b.w,h:b.h,area:b.area,components:[...new Set(b.faces.map(f=>f.component))],materials:[...new Set(b.faces.map(f=>f.material))]});
 }
 // Old tiled textures cannot be applied to a newly packed atlas. Keep the
 // source mapping for a real rebake and provide a neutral editable mesh.
 for(const m of model.materials){m.texture=null;m.surfaceMaps={};}
 model.production={...model.production,ready:false,stage:'paint-kit',requiresTextureBake:true};
 model.paintKit={version:1,size,padding,islands,normalConvention:'OpenGL +Y; retain tangent basis on import',sourceMapping:'Each face.sourceUV retains the original tiled UVs. Reproject maps; do not reuse them directly.'};
 return model;
}
const header=size=>`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">`;
const polygon=(f,size)=>f.uv.map(([u,v])=>`${(u*size).toFixed(3)},${((1-v)*size).toFixed(3)}`).join(' ');
export function creaturePaintKitFiles(source,options={}){
 const model=packCreaturePaintUV(source,options),{size,islands}=model.paintKit,files={};
 const paths=model.faces.map(f=>`<polygon points="${polygon(f,size)}"/>`).join('');
 files['uv-guide.svg']=header(size)+`<g fill="none" stroke="#333" stroke-width=".45">${paths}</g></svg>`;
 files['island-reference.svg']=header(size)+'<rect width="100%" height="100%" fill="#eee"/>'+islands.map(i=>`<rect x="${i.x}" y="${size-i.y-i.h}" width="${i.w}" height="${i.h}" fill="hsl(${i.number*137.508%360} 38% 78%)" stroke="#333"/><text x="${i.x+i.w/2}" y="${size-i.y-i.h/2}" font-family="sans-serif" font-size="${Math.max(5,Math.min(14,i.h/2))}" text-anchor="middle">${i.number}</text>`).join('')+'</svg>';
 for(const face of model.faces)face.surface ||= face.material;
 for(const field of ['component','material','surface'])for(const name of [...new Set(model.faces.map(f=>f[field]))]){
  if(!/^[a-zA-Z0-9_-]+$/.test(name))throw Error('Unsafe mask name');
  files[`${field}-${name}.svg`]=header(size)+`<title>${esc(field+' '+name)}</title><rect width="100%" height="100%" fill="black"/><g fill="white">`+model.faces.filter(f=>f[field]===name).map(f=>`<polygon points="${polygon(f,size)}"/>`).join('')+'</g></svg>';
 }
 files['mesh.json']=JSON.stringify(model);
 files['manifest.json']=JSON.stringify({version:1,name:model.name,size,padding:model.paintKit.padding,islands,ready:false,needs:['Rebake base color, tangent normals, roughness, metallic, AO and emission to these UVs.','Verify chart stretching and texel density on the final mesh.','Dilate baked maps into the reserved gutters before mipmapping.'],mapsAre:'SVG UV guide and binary authoring masks, not baked PBR textures.'},null,2);
 return files;
}
