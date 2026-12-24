"""Merge freshly exported editor garments into the game's shared Cait skeleton."""
import copy,json,struct
from pathlib import Path

def add_editor_wardrobe(g,binary,outfit,include_body=False,target_mesh=None):
 path=Path(__file__).resolve().parents[2]/'artifacts/cait-fit-update/editor-outfits'/f'{outfit}.glb'
 b=path.read_bytes();n=struct.unpack_from('<I',b,12)[0];source=json.loads(b[20:20+n]);raw=bytearray(b[28+n:])
 for mesh in source['meshes']:
  mesh['primitives']=[p for p in mesh['primitives'] if include_body or outfit=='nevan' or not source['materials'][p['material']].get('name','').endswith('_body')]
 target_names=[g['nodes'][i]['name'] for i in g['skins'][0]['joints']]
 skin=source['skins'][0];remap=[target_names.index(source['nodes'][i]['name']) for i in skin['joints']]
 # Rewrite only skin joint indices; all source geometry, UVs, normals and texture bytes are retained.
 used=set()
 for mesh in source['meshes']:
  for p in mesh['primitives']:
   idx=p['attributes'].get('JOINTS_0')
   if idx is None or idx in used:continue
   used.add(idx);a=source['accessors'][idx];v=source['bufferViews'][a['bufferView']];fmt={5121:'B',5123:'H'}[a['componentType']];size=struct.calcsize(fmt);stride=v.get('byteStride',size*4);offset=v.get('byteOffset',0)+a.get('byteOffset',0)
   for i in range(a['count']):
    for j in range(4):
     at=offset+i*stride+j*size;old=struct.unpack_from('<'+fmt,raw,at)[0];struct.pack_into('<'+fmt,raw,at,remap[old])
 while len(binary)%4:binary.append(0)
 start=len(binary);binary.extend(raw)
 keys=['bufferViews','accessors','images','samplers','textures','materials'];offsets={key:len(g.setdefault(key,[])) for key in keys}
 for view in source.get('bufferViews',[]):
  v=copy.deepcopy(view);v['buffer']=0;v['byteOffset']=v.get('byteOffset',0)+start;g['bufferViews'].append(v)
 for accessor in source.get('accessors',[]):
  a=copy.deepcopy(accessor)
  if 'bufferView' in a:a['bufferView']+=offsets['bufferViews']
  if 'sparse' in a:
   for k in ['indices','values']:a['sparse'][k]['bufferView']+=offsets['bufferViews']
  g['accessors'].append(a)
 for image in source.get('images',[]):
  image=copy.deepcopy(image);assert 'bufferView' in image,'Export must embed textures';image['bufferView']+=offsets['bufferViews'];g['images'].append(image)
 g['samplers'].extend(copy.deepcopy(source.get('samplers',[])))
 for texture in source.get('textures',[]):
  t=copy.deepcopy(texture)
  if 'source' in t:t['source']+=offsets['images']
  if 'sampler' in t:t['sampler']+=offsets['samplers']
  g['textures'].append(t)
 def material_textures(obj):
  if not isinstance(obj,dict):return
  for key,value in obj.items():
   if key.endswith('Texture') and isinstance(value,dict) and 'index' in value:value['index']+=offsets['textures']
   else:material_textures(value)
 for material in source.get('materials',[]):
  m=copy.deepcopy(material);material_textures(m);m.setdefault('extras',{})['wardrobe']=outfit
  if outfit=='shared':m['extras']['wardrobe']='classic'
  g['materials'].append(m)
 target=target_mesh if target_mesh is not None else next(m for m in g['meshes'] if any(g['materials'][p['material']].get('name')=='Classic_body_face' for p in m['primitives']))
 if outfit=='shared':
  for mesh in g['meshes']:mesh['primitives']=[p for p in mesh['primitives'] if g['materials'][p['material']].get('name')!='Classic_body']
 for mesh in source['meshes']:
  for primitive in mesh['primitives']:
   p=copy.deepcopy(primitive);p['attributes']={k:v+offsets['accessors'] for k,v in p['attributes'].items()}
   if 'indices' in p:p['indices']+=offsets['accessors']
   p['material']+=offsets['materials'];target['primitives'].append(p)
 for key in ['extensionsUsed','extensionsRequired']:
  if key in source:g[key]=sorted(set(g.get(key,[]))|set(source[key]))
 # Keep the original Classic material tags for outfit selection.
 for m in g['materials']:
  if (m.get('name','').startswith('Classic_') and m['name'] not in ('Classic_body','Classic_body_face')) or not m.get('name'):m.setdefault('extras',{})['wardrobe']='classic'

if __name__=='__main__':
 import hashlib
 root=Path(__file__).resolve().parents[2]
 target=Path('/data/data/com.termux/files/home/temp/cait-castle/assets/cait-current.glb')
 b=target.read_bytes();n=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+n]);binary=bytearray(b[28+n:]);before=copy.deepcopy(g)
 for mesh in g['meshes']:
  mesh['primitives']=[p for p in mesh['primitives'] if g['materials'][p['material']].get('extras',{}).get('wardrobe') not in ['gaby','winter2'] or g['materials'][p['material']].get('name','').endswith('_body')]
 for outfit in ['gaby','winter2','nevan']:add_editor_wardrobe(g,binary,outfit)
 for key in ['nodes','skins','animations']:assert g[key]==before[key]
 def kept(doc):
  return [p for m in doc['meshes'] for p in m['primitives'] if doc['materials'][p['material']].get('extras',{}).get('wardrobe') not in ['gaby','winter2','nevan'] or (doc['materials'][p['material']].get('name','').endswith('_body') and doc['materials'][p['material']].get('extras',{}).get('wardrobe')!='nevan')]
 assert kept(g)==kept(before)
 g['buffers']=[{'byteLength':len(binary)}];j=json.dumps(g,separators=(',',':')).encode();j+=b' '*((-len(j))%4);binary+=b'\0'*((-len(binary))%4)
 result=struct.pack('<III',0x46546c67,2,28+len(j)+len(binary))+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(binary),0x004e4942)+binary
 out=root/'artifacts/cait-fit-update/cait-reviewed.glb';out.write_bytes(result)
 report={'previous_sha256':hashlib.sha256(b).hexdigest(),'candidate_sha256':hashlib.sha256(result).hexdigest(),'preserved':'body, head, other outfits, restored hair, skeleton and animations'}
 (out.parent/'validation.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
