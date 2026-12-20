from pathlib import Path
import json,struct
root=Path('artifacts/lip-tint-detail')
def load(path):
 raw=path.read_bytes();n=struct.unpack_from('<I',raw,12)[0];return json.loads(raw[20:20+n]),raw[28+n:]
def values(g,raw,i):
 a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];size={5121:1,5123:2,5125:4,5126:4}[a['componentType']]*{'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];start=v.get('byteOffset',0)+a.get('byteOffset',0);stride=v.get('byteStride',size)
 return b''.join(raw[start+j*stride:start+j*stride+size] for j in range(a['count']))
report={}
for kind in ['native','production']:
 a,ab=load(Path(f'artifacts/crown-flow/final/cait-{kind}.glb'));b,bb=load(root/f'final/cait-{kind}.glb')
 assert a['skins']==b['skins'];assert a['animations']==b['animations'];changes=[]
 for skin in a['skins']:assert values(a,ab,skin['inverseBindMatrices'])==values(b,bb,skin['inverseBindMatrices'])
 for old,new in zip(a['meshes'],b['meshes']):
  assert len(old['primitives'])==len(new['primitives'])
  for x,y in zip(old['primitives'],new['primitives']):
   assert values(a,ab,x['indices'])==values(b,bb,y['indices'])
   for key in ['TEXCOORD_0','JOINTS_0','WEIGHTS_0']:
    if key in x['attributes']:assert values(a,ab,x['attributes'][key])==values(b,bb,y['attributes'][key])
 for animation,other in zip(a['animations'],b['animations']):
  for channel in animation['channels']:
   s=animation['samplers'][channel['sampler']];t=other['samplers'][channel['sampler']]
   assert values(a,ab,s['input'])==values(b,bb,t['input'])
   if values(a,ab,s['output'])!=values(b,bb,t['output']):
    name=a['nodes'][channel['target']['node']]['name'];path=channel['target']['path'];assert name=='jaw' and path=='rotation',(name,path)
    changes.append({'animation':animation['name'],'bone':name,'path':path})
 def counts(g):return {'triangles':sum(g['accessors'][p['indices']]['count']//3 for m in g['meshes'] for p in m['primitives']),'groups':sum(len(m['primitives']) for m in g['meshes']),'materials':len(g['materials']),'images':len(g['images']),'bones':len(g['skins'][0]['joints'])}
 assert counts(a)==counts(b)
 report[kind]={'counts':counts(b),'changedAnimationTracks':changes,'otherAnimationOutputsAndAllTimesIdentical':True,'skinDescriptorsIdentical':True,'allUVSkinWeightsIndicesAndInverseBindsIdentical':True}
(root/'final/export-check.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report,indent=2))
