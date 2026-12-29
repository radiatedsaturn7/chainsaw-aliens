"""Losslessly rebuild the active wardrobe with only referenced, deduplicated resources."""
import json,struct,hashlib,copy
from pathlib import Path
root=Path(__file__).resolve().parents[2];out=root/'artifacts/caits-castle-no-nevan';source=Path('/data/data/com.termux/files/home/temp/cait-castle/assets/cait-current.glb')
b=source.read_bytes();n=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+n]);raw=b[28+n:]
removed=0
for mesh in g['meshes']:
 original=mesh['primitives'];mesh['primitives']=[p for p in original if g['materials'][p['material']].get('extras',{}).get('wardrobe')!='nevan'];removed+=len(original)-len(mesh['primitives']);assert mesh['primitives']
assert removed>0
before=copy.deepcopy(g)
def remap_table(key,used):
 ids=sorted(used);mapping={old:new for new,old in enumerate(ids)};g[key]=[g[key][i] for i in ids];return mapping
prims=[p for m in g['meshes'] for p in m['primitives']]
mm=remap_table('materials',{p['material'] for p in prims})
for p in prims:p['material']=mm[p['material']]
def texinfos(o):
 if not isinstance(o,dict):return
 for k,v in o.items():
  if k.endswith('Texture') and isinstance(v,dict) and 'index' in v:yield v
  else:yield from texinfos(v)
infos=[i for m in g['materials'] for i in texinfos(m)]
tm=remap_table('textures',{i['index'] for i in infos})
for i in infos:i['index']=tm[i['index']]
im=remap_table('images',{t['source'] for t in g['textures'] if 'source' in t});sm=remap_table('samplers',{t['sampler'] for t in g['textures'] if 'sampler' in t})
for t in g['textures']:
 if 'source' in t:t['source']=im[t['source']]
 if 'sampler' in t:t['sampler']=sm[t['sampler']]
refs=[]
for p in prims:
 refs.extend((p['attributes'],k) for k in p['attributes'])
 if 'indices' in p:refs.append((p,'indices'))
 for target in p.get('targets',[]):refs.extend((target,k) for k in target)
for s in g.get('skins',[]):
 if 'inverseBindMatrices' in s:refs.append((s,'inverseBindMatrices'))
for a in g.get('animations',[]):
 for s in a['samplers']:refs.extend([(s,'input'),(s,'output')])
am=remap_table('accessors',{o[k] for o,k in refs})
for o,k in refs:o[k]=am[o[k]]
vrefs=[]
for a in g['accessors']:
 if 'bufferView' in a:vrefs.append((a,'bufferView'))
 if 'sparse' in a:
  for k in ['indices','values']:vrefs.append((a['sparse'][k],'bufferView'))
for i in g['images']:
 assert 'bufferView' in i;vrefs.append((i,'bufferView'))
vm=remap_table('bufferViews',{o[k] for o,k in vrefs})
for o,k in vrefs:o[k]=vm[o[k]]
# Deduplicate identical binary resources (including repeated textures and geometry).
output=bytearray();views=[];seen={};vmap={}
for old,v in enumerate(g['bufferViews']):
 data=raw[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']];meta={k:x for k,x in v.items() if k not in ['buffer','byteOffset','name']};key=(hashlib.sha256(data).digest(),json.dumps(meta,sort_keys=True))
 if key not in seen:
  output.extend(b'\0'*(-len(output)%4));new={**v,'buffer':0,'byteOffset':len(output)};output.extend(data);seen[key]=len(views);views.append(new)
 vmap[old]=seen[key]
g['bufferViews']=views
for o,k in vrefs:o[k]=vmap[o[k]]
def dedup(key,identity):
 seen={};items=[];mapping={}
 for old,item in enumerate(g[key]):
  value=identity(item)
  if value not in seen:seen[value]=len(items);items.append(item)
  mapping[old]=seen[value]
 g[key]=items;return mapping
im=dedup('images',lambda i:(i['bufferView'],i.get('mimeType')))
sm=dedup('samplers',lambda s:json.dumps(s,sort_keys=True))
for t in g['textures']:
 if 'source' in t:t['source']=im[t['source']]
 if 'sampler' in t:t['sampler']=sm[t['sampler']]
tm=dedup('textures',lambda t:json.dumps({k:v for k,v in t.items() if k!='name'},sort_keys=True))
for i in infos:i['index']=tm[i['index']]
# Resolve resources to their content to prove that resource reindexing is lossless.
def accessor_content(doc,binary,idx):
 a=copy.deepcopy(doc['accessors'][idx]);v=doc['bufferViews'][a.pop('bufferView')];offset=v.get('byteOffset',0);return a,{k:x for k,x in v.items() if k not in ['buffer','byteOffset','name']},hashlib.sha256(binary[offset:offset+v['byteLength']]).hexdigest()
def material_content(doc,binary,idx):
 m=copy.deepcopy(doc['materials'][idx])
 for info in texinfos(m):
  t=doc['textures'][info['index']];i=doc['images'][t['source']];v=doc['bufferViews'][i['bufferView']];start=v.get('byteOffset',0);info['index']={'image':hashlib.sha256(binary[start:start+v['byteLength']]).hexdigest(),'sampler':doc['samplers'][t['sampler']] if 'sampler' in t else None}
 return m
oldprims=[p for m in before['meshes'] for p in m['primitives']];assert len(oldprims)==len(prims)
for a,c in zip(oldprims,prims):
 assert material_content(before,raw,a['material'])==material_content(g,output,c['material'])
 for key in a['attributes']:assert accessor_content(before,raw,a['attributes'][key])==accessor_content(g,output,c['attributes'][key])
 if 'indices' in a:assert accessor_content(before,raw,a['indices'])==accessor_content(g,output,c['indices'])
assert g['nodes']==before['nodes']
for old,new in zip(before['skins'],g['skins']):assert accessor_content(before,raw,old['inverseBindMatrices'])==accessor_content(g,output,new['inverseBindMatrices'])
for old,new in zip(before['animations'],g['animations']):
 for a,c in zip(old['samplers'],new['samplers']):
  for k in ['input','output']:assert accessor_content(before,raw,a[k])==accessor_content(g,output,c[k])
g['buffers']=[{'byteLength':len(output)}];output.extend(b'\0'*(-len(output)%4));j=json.dumps(g,separators=(',',':')).encode();j+=b' '*(-len(j)%4);result=struct.pack('<III',0x46546c67,2,28+len(j)+len(output))+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(output),0x004e4942)+output
(out/'cait-reviewed.glb').write_bytes(result);report={'previous_sha256':hashlib.sha256(b).hexdigest(),'candidate_sha256':hashlib.sha256(result).hexdigest(),'previous_bytes':len(b),'candidate_bytes':len(result),'images_before':len(before['images']),'images_after':len(g['images']),'outfits':sorted({m.get('extras',{}).get('wardrobe') for m in g['materials'] if m.get('extras',{}).get('wardrobe')}),'removed_nevan_primitives':removed,'preserved':'All remaining active geometry, skin, colors, texture bytes, material settings, rig and animations; exact resolved-resource comparisons passed'};(out/'validation.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
