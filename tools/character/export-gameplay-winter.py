"""Extract the complete winter outfit and shared head; compact all referenced buffers."""
import sys,copy,json
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path.home()/'temp/cait-castle/tools'))
from watch_outfits import unpack,save_glb
from refresh_wardrobe_keep_head import fingerprint
def compact(g,b):
 source=copy.deepcopy(g);out=copy.deepcopy(g);blob=bytearray();maps={}
 kinds=['bufferViews','accessors','materials','textures','images','samplers']
 for k in kinds:out[k]=[]
 def take(kind,index):
  key=(kind,index)
  if key in maps:return maps[key]
  item=copy.deepcopy(source[kind][index])
  if kind=='bufferViews':
   at=item.get('byteOffset',0)
   while len(blob)%4:blob.append(0)
   item['byteOffset']=len(blob);item['buffer']=0;blob.extend(b[at:at+item['byteLength']])
  elif kind=='accessors':
   assert 'sparse' not in item
   if 'bufferView' in item:item['bufferView']=take('bufferViews',item['bufferView'])
  elif kind=='images':item['bufferView']=take('bufferViews',item['bufferView'])
  elif kind=='textures':
   if 'source' in item:item['source']=take('images',item['source'])
   if 'sampler' in item:item['sampler']=take('samplers',item['sampler'])
  elif kind=='materials':
   def visit(obj):
    if not isinstance(obj,dict):return
    for k,v in obj.items():
     if k.endswith('Texture') and isinstance(v,dict) and 'index' in v:v['index']=take('textures',v['index'])
     else:visit(v)
   visit(item)
  idx=len(out[kind]);out[kind].append(item);maps[key]=idx;return idx
 meshmap={};out['meshes']=[]
 for i,mesh in enumerate(source['meshes']):
  if not mesh['primitives']:continue
  m=copy.deepcopy(mesh)
  for p in m['primitives']:
   p.pop('extensions',None)
   if 'targets' in p:p['targets']=[{k:take('accessors',v) for k,v in target.items()} for target in p['targets']]
   p['attributes']={k:take('accessors',v) for k,v in p['attributes'].items()}
   if 'indices' in p:p['indices']=take('accessors',p['indices'])
   p['material']=take('materials',p['material'])
  meshmap[i]=len(out['meshes']);out['meshes'].append(m)
 for n in out['nodes']:
  if 'mesh' in n:
   if n['mesh'] in meshmap:n['mesh']=meshmap[n['mesh']]
   else:n.pop('mesh')
 for skin in out['skins']:
  if 'inverseBindMatrices' in skin:skin['inverseBindMatrices']=take('accessors',skin['inverseBindMatrices'])
 for clip in out.get('animations',[]):
  for sampler in clip['samplers']:
   sampler['input']=take('accessors',sampler['input']);sampler['output']=take('accessors',sampler['output'])
 return out,blob

_,g,b=unpack(Path.home()/'temp/cait-castle/assets/cait-current.glb')
before=fingerprint(g,b)
for mesh in g['meshes']:mesh['primitives']=[p for p in mesh['primitives'] if g['materials'][p['material']].get('extras',{}).get('wardrobe') in (None,'winter')]
g,b=compact(g,b)
assert fingerprint(g,b)==before
out=save_glb(g,b)
Path('src/ui/characterStudio/benchmark/cait-winter.glb').write_bytes(out)
Path('artifacts/creature-lab/winter-head-restoration.json').write_text(json.dumps({'bytes':len(out),'sharedHeadFingerprint':before,'source':'cait-current.glb','outfit':'winter'},indent=2))
print('Complete winter character:',len(out),'bytes; shared head unchanged:',before)
