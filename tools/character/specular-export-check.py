from pathlib import Path
import json,struct,hashlib
root=Path('artifacts/current-renderer-benchmark/specular/final')
def load(p):
 r=p.read_bytes();n=struct.unpack_from('<I',r,12)[0];return json.loads(r[20:20+n]),r[28+n:]
def differences(a,b,path=''):
 if a==b:return []
 if isinstance(a,dict) and isinstance(b,dict):
  return [d for k in a.keys()|b.keys() for d in differences(a.get(k),b.get(k),path+'/'+k)]
 if isinstance(a,list) and isinstance(b,list) and len(a)==len(b):
  return [d for i,(x,y) in enumerate(zip(a,b)) for d in differences(x,y,path+'/'+str(i))]
 return [{'path':path,'before':a,'after':b}]
report={}
for kind in ['native','production']:
 a,ab=load(Path('artifacts/crown-atlas/final')/f'cait-{kind}.glb');b,bb=load(root/f'cait-{kind}.glb')
 def view(g,r,i):
  v=g['bufferViews'][i];o=v.get('byteOffset',0);return r[o:o+v['byteLength']]
 assert len(a['accessors'])==len(b['accessors'])
 for x,y in zip(a['accessors'],b['accessors']):
  assert view(a,ab,x['bufferView'])==view(b,bb,y['bufferView']),kind+' accessor payload changed'
 assert len(a['images'])==len(b['images'])
 for x,y in zip(a['images'],b['images']):
  assert view(a,ab,x['bufferView'])==view(b,bb,y['bufferView']),kind+' image changed'
 # Async image encoding changes buffer-view order, not content or texture references.
 for g in [a,b]:
  del g['bufferViews']
  for x in g['accessors']+g['images']:x.pop('bufferView',None)
 changes=differences(a,b)
 materialChanges=[d for d in changes if d['path'].startswith('/materials/')]
 assert materialChanges,kind+' missing material change'
 for d in materialChanges:
  index=int(d['path'].split('/')[2]);assert a['materials'][index]['name'] in ('face','Classic_body_face'),d['path']
  if d['path'].endswith('/KHR_materials_specular'):
   assert d['before'] in ({'specularFactor':.6},{'specularFactor':.6,'specularColorFactor':[1,1,1]}) and d['after'] is None,d
  else:
   assert d['path'].endswith('/KHR_materials_specular/specularFactor'),d['path']
   assert d['before']==.6 and d['after'] in (1,None),d
 for d in changes:
  assert d in materialChanges or '/extras/' in d['path'],d['path']
 report[kind]={'accessorAndImagePayloadsIdentical':True,'bufferLayoutMayDiffer':True,'preserved':'All geometry, UVs, normals, skin weights, animation data and encoded texture image bytes.','materialChanges':materialChanges,'metadataChanges':[d['path'] for d in changes if d not in materialChanges],'bones':len(b['skins'][0]['joints']),'triangles':sum(b['accessors'][p['indices']]['count']//3 for m in b['meshes'] for p in m['primitives'])}
(root/'export-check.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report,indent=2))
