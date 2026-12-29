"""Restore only hair primitives and embedded materials from an accepted game GLB."""
import copy,json,struct,hashlib
from pathlib import Path
GAME=Path('/data/data/com.termux/files/home/temp/cait-castle')
OUT=Path(__file__).resolve().parents[2]/'artifacts/cait-game-hair'
def load(p):
 b=p.read_bytes();n=struct.unpack_from('<I',b,12)[0];return json.loads(b[20:20+n]),bytearray(b[28+n:])
def save(g,b):
 g['buffers']=[{'byteLength':len(b)}];j=json.dumps(g,separators=(',',':')).encode();j+=b' '*((-len(j))%4);b+=b'\0'*((-len(b))%4)
 return struct.pack('<III',0x46546c67,2,28+len(j)+len(b))+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(b),0x004e4942)+b
source=GAME/'assets/cait-before-soccer.glb';target=GAME/'assets/cait-current.glb'
s,raw=load(source);g,binary=load(target);before=copy.deepcopy(g);original_binary=bytes(binary)
is_hair=lambda doc,p:doc['materials'][p['material']].get('name','').startswith('Hair_')
selected=[p for m in s['meshes'] for p in m['primitives'] if is_hair(s,p)]
assert len(selected)>=3
names=[g['nodes'][i]['name'] for i in g['skins'][0]['joints']];remap=[names.index(s['nodes'][i]['name']) for i in s['skins'][0]['joints']]
cache={k:{} for k in ['bufferViews','accessors','images','samplers','textures','materials']}
def view(i):
 if i in cache['bufferViews']:return cache['bufferViews'][i]
 v=copy.deepcopy(s['bufferViews'][i]);start=v.get('byteOffset',0);binary.extend(b'\0'*((-len(binary))%4));v['byteOffset']=len(binary);v['buffer']=0;binary.extend(raw[start:start+v['byteLength']]);return add('bufferViews',i,v)
def add(k,i,v):
 n=len(g.setdefault(k,[]));g[k].append(v);cache[k][i]=n;return n
def accessor(i,joints=False):
 if i in cache['accessors']:return cache['accessors'][i]
 a=copy.deepcopy(s['accessors'][i]);assert 'sparse' not in a;a['bufferView']=view(a['bufferView'])
 if joints:
  v=g['bufferViews'][a['bufferView']];fmt={5121:'B',5123:'H'}[a['componentType']];size=struct.calcsize(fmt);stride=v.get('byteStride',size*4);offset=v.get('byteOffset',0)+a.get('byteOffset',0)
  for row in range(a['count']):
   for col in range(4):
    at=offset+row*stride+col*size;old=struct.unpack_from('<'+fmt,binary,at)[0];struct.pack_into('<'+fmt,binary,at,remap[old])
 return add('accessors',i,a)
def texture(i):
 if i in cache['textures']:return cache['textures'][i]
 t=copy.deepcopy(s['textures'][i]);image=t['source']
 if image not in cache['images']:
  im=copy.deepcopy(s['images'][image]);im['bufferView']=view(im['bufferView']);add('images',image,im)
 t['source']=cache['images'][image]
 if 'sampler'in t:
  j=t['sampler']
  if j not in cache['samplers']:add('samplers',j,copy.deepcopy(s['samplers'][j]))
  t['sampler']=cache['samplers'][j]
 return add('textures',i,t)
def material(i):
 if i in cache['materials']:return cache['materials'][i]
 m=copy.deepcopy(s['materials'][i]);m.get('extras',{}).pop('wardrobe',None)
 def walk(obj):
  if not isinstance(obj,dict):return
  for k,v in obj.items():
   if k.endswith('Texture') and isinstance(v,dict) and 'index'in v:v['index']=texture(v['index'])
   else:walk(v)
 walk(m);return add('materials',i,m)
mesh=next(m for m in g['meshes'] if any(is_hair(g,p) for p in m['primitives']))
for m in g['meshes']:m['primitives']=[p for p in m['primitives'] if not is_hair(g,p)]
for primitive in selected:
 p=copy.deepcopy(primitive);p['attributes']={k:accessor(i,k=='JOINTS_0') for k,i in p['attributes'].items()}
 if 'indices'in p:p['indices']=accessor(p['indices'])
 p['material']=material(p['material']);mesh['primitives'].append(p)
for key in ['extensionsUsed','extensionsRequired']:g[key]=sorted(set(g.get(key,[]))|set(s.get(key,[])))
# All non-hair primitives, rig and clips remain byte-for-byte identical.
for old,new in zip(before['meshes'],g['meshes']):assert [p for p in old['primitives'] if not is_hair(before,p)]==[p for p in new['primitives'] if not is_hair(g,p)]
for key in ['nodes','skins','animations']:assert g[key]==before[key]
assert binary[:len(original_binary)]==original_binary
OUT.mkdir(parents=True,exist_ok=True);result=save(g,binary);(OUT/'cait-hair-restored.glb').write_bytes(result)
report={'source':str(source),'previous_sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'candidate_sha256':hashlib.sha256(result).hexdigest(),'restoredHair':[s['materials'][p['material']]['name'] for p in selected],'outfitsPreserved':True,'rigAndAnimationsPreserved':True}
(OUT/'validation.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report,indent=2))
