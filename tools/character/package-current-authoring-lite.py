from pathlib import Path
import json,shutil,base64,struct,zlib,math,csv,hashlib,zipfile
old=Path('artifacts/cait-texture-authoring-kit-lite');out=Path('artifacts/cait-texture-authoring-kit-lite-current');out.mkdir(exist_ok=True)
shutil.copytree(old,out,dirs_exist_ok=True)
data=json.loads(Path('artifacts/cait-texture-authoring-kit/mesh-data.json').read_text());candidate=json.loads(Path('artifacts/cait-brow-uv-down-v2/candidate.json').read_text());uv=json.loads(Path('artifacts/cait-brow-uv-down-v2/fitted-uv.json').read_text());baseline=json.loads(Path('artifacts/cait-brow-uv-down-v2/original-uv.json').read_text())
face=next(m for m in data['meshes']if m['name']=='Classic_body_face');assert face['attributes']['position']['array']==baseline['position'];assert face['attributes']['uv']['array']==baseline['uv'];face['attributes']['uv']['array']=uv
hidden=set(candidate.get('hiddenMeshes',[]));meshes=[m for m in data['meshes']if m['name']not in hidden];active={m['material']for m in meshes}
# Remove stale material directories from the new copy only, not the prior kit.
for d in (out/'materials').iterdir():
 if d.is_dir()and d.name not in active:shutil.rmtree(d)
# Paint-guide rasterizer: exact UV lines, transparent 2048-square PNG, no re-unwrapping.
N=2048
def png(path,buf):
 def chunk(t,d):return struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d)&0xffffffff)
 raw=b''.join(b'\0'+buf[y*N*4:(y+1)*N*4]for y in range(N));path.write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',N,N,8,6,0,0,0))+chunk(b'IDAT',zlib.compress(raw,9))+chunk(b'IEND',b''))
def guide(selected,path,padding=0):
 buf=bytearray(N*N*4);edges=set()
 for m in selected:
  coords=m['attributes']['uv']['array'];idx=m['index']
  for k in range(0,len(idx),3):
   t=idx[k:k+3]
   for a,b in zip(t,t[1:]+t[:1]):
    p=(coords[2*a],coords[2*a+1]);q=(coords[2*b],coords[2*b+1]);edges.add(tuple(sorted([p,q])))
 for (u,v),(s,t) in edges:
  # Clip to image tile (clamp-to-edge materials); no wrapping or atlas fitting.
  x0=padding+u*(N-2*padding);y0=padding+(1-v)*(N-2*padding);x1=padding+s*(N-2*padding);y1=padding+(1-t)*(N-2*padding)
  dx=x1-x0;dy=y1-y0;lo=0.;hi=1.;skip=False
  for p,q in [(-dx,x0),(dx,N-1-x0),(-dy,y0),(dy,N-1-y0)]:
   if p==0:
    if q<0:skip=True;break
   else:
    r=q/p
    if p<0:lo=max(lo,r)
    else:hi=min(hi,r)
  if skip or lo>hi:continue
  a=x0+lo*dx;b=y0+lo*dy;c=x0+hi*dx;d=y0+hi*dy;steps=max(1,math.ceil(max(abs(c-a),abs(d-b))))
  for i in range(steps+1):
   x=max(0,min(N-1,round(a+(c-a)*i/steps)));y=max(0,min(N-1,round(b+(d-b)*i/steps)));offset=(y*N+x)*4;buf[offset:offset+4]=b'\x00\x00\x00\xff'
 png(path,buf)
for component in sorted({m['component']for m in meshes}):
 subset=[m for m in meshes if m['component']==component]
 (out/component/'mesh_material_mapping.json').write_text(json.dumps([{'id':m['id'],'name':m['name'],'material':m['material']}for m in subset],indent=2))
 if component=='01_Face_and_head':guide(subset,out/component/'UV_Wireframe_2048.png',32)
# Original imported source images retained byte-for-byte; renderer may resize to 1024.
for material,key in [('M02','leather'),('M22','hairstrands'),('M23','face')]:
 d=out/'materials'/material;raw=base64.b64decode(candidate['textureOverrides'][key].split(',')[1]);(d/'BaseColor_source.png').write_bytes(raw)
 meta=json.loads((d/'base_color_material.json').read_text());meta['baseColorFiles']['resolution']=list(struct.unpack_from('>II',raw,16));meta['baseColorFiles']['sourceNote']='Unmodified imported source; current balanced renderer uses 1024 maximum. Last face preview uses this source directly.'
 meta['colorLinear']=[1,1,1]if key!='hairstrands'else meta['colorLinear'];meta['baseColorBinding'].update(texture='Imported_'+key,wrapS=1001,wrapT=1001,anisotropy=1);meta['runtimeOverrides']=candidate.get('materialOverrides',{}).get(key,{})
 (d/'base_color_material.json').write_text(json.dumps(meta,indent=2));guide([m for m in meshes if m['material']==material],d/'BaseColor_TEXTURE_ALIGNED_UV_2048.png')
# Exact mesh UVs, indices and positions let an artist reproduce the preview mapping.
uvdir=out/'Exact_UV_Data';uvdir.mkdir(exist_ok=True)
for m in meshes:
 doc={'mesh':m['name'],'component':m['component'],'material':m['material'],'uv':m['attributes']['uv']['array'],'indices':m['index']}
 if 'uv1'in m['attributes']:doc['uv1']=m['attributes']['uv1']['array']
 (uvdir/(m['id']+'.json')).write_text(json.dumps(doc,separators=(',',':')))
lines=['# Latest preview face; exact geometry and UVs; meters, Y up','o Classic_body_face']
pos=face['attributes']['position']['array'];lines+=['v '+' '.join(map(str,pos[i:i+3]))for i in range(0,len(pos),3)];lines+=['vt '+' '.join(map(str,uv[i:i+2]))for i in range(0,len(uv),2)];lines+=['f '+' '.join(f'{j+1}/{j+1}'for j in face['index'][i:i+3])for i in range(0,len(face['index']),3)];(out/'01_Face_and_head'/'Face_latest_UVs.obj').write_text('\n'.join(lines)+'\n')
with (out/'Component_Material_Index.csv').open('w',newline='')as f:
 w=csv.writer(f);w.writerow(['component','mesh_id','mesh_name','material_folder']);w.writerows([m['component'],m['id'],m['name'],m['material']]for m in sorted(meshes,key=lambda m:(m['component'],m['id'])))
# Retain the unchanged components' measured sharing evidence; remove hidden brow entries.
p=out/'UV_Shared_and_Mirrored_Islands.csv';rows=list(csv.DictReader(p.open()));fields=list(rows[0]);rows=[r for r in rows if r['mesh_A']not in hidden and r['mesh_B']not in hidden and r['material']!='M23']
with p.open('w',newline='')as f:w=csv.DictWriter(f,fieldnames=fields);w.writeheader();w.writerows(rows)
# Small visual reference from the actual latest preview.
for name in ['after-front-flat.png','after-eyes.png']:
 d=out/'Preview';d.mkdir(exist_ok=True);shutil.copyfile(Path('artifacts/cait-brow-uv-down-v2')/name,d/name)
print('Prepared',len(meshes),'mesh UV datasets and',len(active),'materials')
