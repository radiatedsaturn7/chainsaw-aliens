from pathlib import Path
from functools import lru_cache
import struct,json,hashlib,math,sys
root=Path(sys.argv[1] if len(sys.argv)>1 else 'artifacts/surface-detail/final')
def audit(path):
 b=path.read_bytes();n=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+n]);start=28+n
 @lru_cache(None)
 def read(i):
  a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];count={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];fmt={5126:'f',5125:'I',5123:'H',5121:'B'}[a['componentType']];size=struct.calcsize(fmt)*count;offset=start+v.get('byteOffset',0)+a.get('byteOffset',0);stride=v.get('byteStride',size)
  return [struct.unpack_from('<'+fmt*count,b,offset+j*stride) for j in range(a['count'])]
 triangles=[];color_min=1;color_max=0
 for mesh in g['meshes']:
  for p in mesh['primitives']:
   positions=read(p['attributes']['POSITION']);indices=[v[0] for v in read(p['indices'])]
   for j in range(0,len(indices),3):triangles.append(tuple(sorted(tuple(round(x,7) for x in positions[i]) for i in indices[j:j+3])))
   if 'COLOR_0' in p['attributes']:
    for rgba in read(p['attributes']['COLOR_0']):
     assert all(math.isfinite(x) for x in rgba);color_min=min(color_min,*rgba);color_max=max(color_max,*rgba)
 triangles.sort();h=hashlib.sha256()
 for t in triangles:h.update(struct.pack('<9d',*(x for v in t for x in v)))
 assert 0<=color_min<=color_max<=1.000001,(path,color_min,color_max)
 tints=[m.get('extras',{}).get('exportTint') for m in g['materials'] if m.get('extras',{}).get('exportTint')]
 assert all(t['clippedChannels']==0 for t in tints),'Accepted preset loses albedo gamut'
 bindings=[sorted((g['nodes'][joint].get('name'),tuple(round(v,7) for v in matrix)) for joint,matrix in zip(skin['joints'],read(skin['inverseBindMatrices']))) for skin in g['skins']]
 animations=[]
 for animation in g['animations']:
  channels=[]
  for channel in animation['channels']:
   sampler=animation['samplers'][channel['sampler']];channels.append((g['nodes'][channel['target']['node']].get('name'),channel['target']['path'],sampler.get('interpolation','LINEAR'),[[round(v,7) for v in row] for row in read(sampler['input'])],[[round(v,7) for v in row] for row in read(sampler['output'])]))
  animations.append((animation.get('name'),sorted(channels)))
 fingerprint=lambda x:hashlib.sha256(json.dumps(x,sort_keys=True,separators=(',',':')).encode()).hexdigest()
 return {'bindMatricesSHA256':fingerprint(bindings),'animationsSHA256':fingerprint(sorted(animations)),'bytes':len(b),'sha256':hashlib.sha256(b).hexdigest(),'triangles':len(triangles),'trianglePositionSHA256':h.hexdigest(),'colorRange':[color_min,color_max],'exportTintNormalization':tints,'rigBones':sorted(set(len(s['joints']) for s in g['skins'])),'clips':[a.get('name') for a in g['animations']],'provenance':[n['extras']['provenance'] for n in g['nodes'] if 'provenance' in n.get('extras',{})]}
r={name:audit(root/f'cait-{name}.glb') for name in ['native','production']};r['matchingBindGeometry']=r['native']['trianglePositionSHA256']==r['production']['trianglePositionSHA256'];assert r['matchingBindGeometry'];r['matchingBindMatrices']=r['native']['bindMatricesSHA256']==r['production']['bindMatricesSHA256'];r['matchingAnimations']=r['native']['animationsSHA256']==r['production']['animationsSHA256'];assert r['matchingBindMatrices'] and r['matchingAnimations'];assert all(r[n]['rigBones']==[163] for n in ['native','production']);(root/'export-consistency.json').write_text(json.dumps(r,indent=2)+'\n');print('Matching bind geometry, normalized colors, 163 bones and no albedo gamut loss')
