from pathlib import Path
import json,struct
root=Path('artifacts/eye-export')
def load(path):
 raw=path.read_bytes();n=struct.unpack_from('<I',raw,12)[0];return json.loads(raw[20:20+n]),raw[28+n:]
def values(g,raw,i):
 a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];size={5121:1,5123:2,5125:4,5126:4}[a['componentType']]*{'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];start=v.get('byteOffset',0)+a.get('byteOffset',0);stride=v.get('byteStride',size)
 return b''.join(raw[start+j*stride:start+j*stride+size] for j in range(a['count']))
report={}
for kind in ['native','production']:
 a,ab=load(root/f'baseline/cait-{kind}.glb');b,bb=load(root/f'final/cait-{kind}.glb')
 assert a['skins']==b['skins'];assert a['animations']==b['animations'];changes=[]
 for skin in a['skins']:assert values(a,ab,skin['inverseBindMatrices'])==values(b,bb,skin['inverseBindMatrices'])
 for old,new in zip(a['meshes'],b['meshes']):
  assert len(old['primitives'])==len(new['primitives'])
  partKey=lambda g,p:(g['materials'][p['material']].get('name',''),g['accessors'][p['indices']]['count'])
  otherParts={partKey(b,p):p for p in new['primitives']}
  assert len(otherParts)==len(new['primitives'])
  for x in old['primitives']:
   y=otherParts[partKey(a,x)]
   assert values(a,ab,x['indices'])==values(b,bb,y['indices'])
   for key in ['POSITION','NORMAL','TEXCOORD_0','COLOR_0','JOINTS_0','WEIGHTS_0']:
    if key in x['attributes']:assert values(a,ab,x['attributes'][key])==values(b,bb,y['attributes'][key])
 for animation,other in zip(a['animations'],b['animations']):
  for channel in animation['channels']:
   s=animation['samplers'][channel['sampler']];t=other['samplers'][channel['sampler']]
   assert values(a,ab,s['input'])==values(b,bb,t['input'])
   assert values(a,ab,s['output'])==values(b,bb,t['output'])
 def counts(g):return {'triangles':sum(g['accessors'][p['indices']]['count']//3 for m in g['meshes'] for p in m['primitives']),'groups':sum(len(m['primitives']) for m in g['meshes']),'materials':len(g['materials']),'images':len(g['images']),'bones':len(g['skins'][0]['joints'])}
 assert counts(a)==counts(b)
 report[kind]={'counts':counts(b),'changedAnimationTracks':changes,'otherAnimationOutputsAndAllTimesIdentical':True,'skinDescriptorsIdentical':True,'allGeometryUVColorsSkinWeightsIndicesAndInverseBindsIdentical':True,'comparisonScope':'Primitives matched by material name and index count; transmission cornea moves from transparent to opaque draw grouping.'}
(root/'final/export-check.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report,indent=2))
