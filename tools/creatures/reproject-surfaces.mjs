import {decodePNG} from './png.mjs';
const linear=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
const srgb=v=>v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055;
const hex=color=>{const n=parseInt((color||'#ffffff').slice(1),16);return [(n>>16)&255,(n>>8)&255,n&255];};
const decode=image=>image?.png?decodePNG(Buffer.from(image.png.split(',')[1],'base64')):null;
export function sampleSurface(image,u,v,fallback,srgbData=false){
 if(!image)return fallback;
 const x=Math.max(0,Math.min(image.width-1,u*image.width-.5)),y=Math.max(0,Math.min(image.height-1,(1-v)*image.height-.5)),ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy;
 return [0,1,2].map(c=>{const at=(px,py)=>{const n=image.data[(Math.min(py,image.height-1)*image.width+Math.min(px,image.width-1))*image.channels+(image.channels===1?0:c)];return srgbData?linear(n/255):n;};const value=at(ix,iy)*(1-fx)*(1-fy)+at(ix+1,iy)*fx*(1-fy)+at(ix,iy+1)*(1-fx)*fy+at(ix+1,iy+1)*fx*fy;return srgbData?srgb(value)*255:value;});
}
export function reprojectSurfaces(source,packed,{size=512,padding=2}={}){
 if(!packed.paintKit||source.faces.length!==packed.faces.length)throw Error('Matching source and packed mesh required');
 const materials=new Map(source.materials.map(m=>[m.id,{color:hex(m.color),roughness:m.automotive?.roughness??1,metalness:m.automotive?.metalness??0,emission:hex(m.automotive?.emissive||'#000000').map(v=>Math.round(srgb(linear(v/255)*(m.automotive?.emissiveIntensity??1))*255)),maps:{baseColor:decode(m.texture),normal:decode(m.surfaceMaps?.normalMap),roughness:decode(m.surfaceMaps?.roughnessMap),metallic:decode(m.surfaceMaps?.metalnessMap),emissive:decode(m.surfaceMaps?.emissiveMap)}}]));
 const defaults={baseColor:[0,0,0],normal:[128,128,255],roughness:[255,255,255],metallic:[0,0,0],emissive:[0,0,0]},maps={};
 for(const [name,color]of Object.entries(defaults)){maps[name]=new Uint8Array(size*size*3);for(let i=0;i<size*size;i++)maps[name].set(color,i*3);}
 const covered=new Uint8Array(size*size);
 for(let f=0;f<packed.faces.length;f++){
  const face=packed.faces[f],original=source.faces[f],material=materials.get(original.material),uv=face.uv.map(([u,v])=>[u*size,(1-v)*size]),[a,b,c]=uv;
  if(!material||!face.sourceUV)throw Error('Missing source mapping');
  const su1=face.sourceUV[1][0]-face.sourceUV[0][0],sv1=face.sourceUV[1][1]-face.sourceUV[0][1],su2=face.sourceUV[2][0]-face.sourceUV[0][0],sv2=face.sourceUV[2][1]-face.sourceUV[0][1],sd=su1*sv2-sv1*su2;
  if(Math.abs(sd)>1e-10){const du1=face.uv[1][0]-face.uv[0][0],dv1=face.uv[1][1]-face.uv[0][1],du2=face.uv[2][0]-face.uv[0][0],dv2=face.uv[2][1]-face.uv[0][1];if((du1*sv2-du2*sv1)/sd<=0||(dv2*su1-dv1*su2)/sd<=0||Math.abs((du2*su1-du1*su2)/sd)>1e-6||Math.abs((dv1*sv2-dv2*sv1)/sd)>1e-6)throw Error('Normal reprojection requires positive, unrotated UV chart scaling');}

  const den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(den)<1e-8)continue;
  const minX=Math.max(0,Math.floor(Math.min(...uv.map(p=>p[0])))),maxX=Math.min(size-1,Math.ceil(Math.max(...uv.map(p=>p[0])))),minY=Math.max(0,Math.floor(Math.min(...uv.map(p=>p[1])))),maxY=Math.min(size-1,Math.ceil(Math.max(...uv.map(p=>p[1]))));
  for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
   const u=((b[1]-c[1])*(x+.5-c[0])+(c[0]-b[0])*(y+.5-c[1]))/den,v=((c[1]-a[1])*(x+.5-c[0])+(a[0]-c[0])*(y+.5-c[1]))/den,w=1-u-v;if(Math.min(u,v,w)<-1e-8)continue;const i=y*size+x;if(covered[i])continue;covered[i]=1;
   const weights=[u,v,w],su=weights.reduce((s,n,j)=>s+n*face.sourceUV[j][0],0),sv=weights.reduce((s,n,j)=>s+n*face.sourceUV[j][1],0);
   for(const name of Object.keys(maps)){
    let color=sampleSurface(material.maps[name],su,sv,name==='baseColor'?[255,255,255]:name==='emissive'?[255,255,255]:defaults[name],name==='baseColor'||name==='emissive');
    if(name==='baseColor')color=color.map((n,j)=>srgb(linear(n/255)*linear(material.color[j]/255))*255);
    if(name==='emissive')color=color.map((n,j)=>srgb(linear(n/255)*linear(material.emission[j]/255))*255);
    if(name==='roughness')color=color.map(n=>n*material.roughness);
    if(name==='metallic')color=material.maps.metallic?color.map(n=>n*material.metalness):[material.metalness*255,material.metalness*255,material.metalness*255];
    if(name==='normal'){const n=color.map(c=>c/255*2-1),length=Math.hypot(...n)||1;color=n.map(c=>(c/length*.5+.5)*255);}
    maps[name].set(color.map(c=>Math.round(Math.max(0,Math.min(255,c)))),i*3);
   }
  }
 }
 const dilated=covered.slice();for(let pass=0;pass<padding;pass++){const previous=dilated.slice();for(let y=0;y<size;y++)for(let x=0;x<size;x++){const i=y*size+x;if(previous[i])continue;const j=[x>0?i-1:-1,x<size-1?i+1:-1,y>0?i-size:-1,y<size-1?i+size:-1].find(j=>j>=0&&previous[j]);if(j===undefined)continue;for(const map of Object.values(maps))map.set(map.subarray(j*3,j*3+3),i*3);dilated[i]=1;}}
 return {maps,covered,metadata:{size,padding,covered:covered.reduce((a,b)=>a+b,0),normalConvention:'OpenGL +Y; positive unrotated UV-chart scaling preserves the tangent frame',stage:'reprojected development surfaces, not final unique painting'}};
}
