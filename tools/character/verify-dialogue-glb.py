"""Verify the installed dialogue animation extension against its saved baseline."""
from pathlib import Path
import json,struct,math,hashlib
root=Path('artifacts/dialogue-animations')
def load(path):
 b=Path(path).read_bytes();n=struct.unpack_from('<I',b,12)[0];d=json.loads(b[20:20+n]);size=struct.unpack_from('<I',b,20+n)[0];return d,b[28+n:28+n+size]
a,ab=load(root/'cait-before-dialogue.glb');b,bb=load('src/ui/characterStudio/benchmark/cait-benchmark-chainsaw.glb')
for k in ['meshes','materials','textures','images','skins','nodes']:assert a[k]==b[k],k
assert bb[:len(ab)]==ab
assert b['animations'][:len(a['animations'])]==a['animations']
assert len(b['skins'][0]['joints'])==163
library=json.loads(Path('src/ui/characterStudio/animations/dialogue-library.json').read_text())
def read(index):
 ac=b['accessors'][index];view=b['bufferViews'][ac['bufferView']];size={'SCALAR':1,'VEC3':3,'VEC4':4}[ac['type']];assert ac['componentType']==5126
 return struct.unpack_from('<'+'f'*(size*ac['count']),bb,view.get('byteOffset',0)+ac.get('byteOffset',0))
report=[]
for spec in library['clips']:
 animation=next(c for c in b['animations'] if c['name']==spec['name'])
 assert animation['extras']['loop']==spec['loop'];assert animation['extras']['independentChannels']
 for channel in animation['channels']:
  bone=b['nodes'][channel['target']['node']]['name'];assert bone not in ['jaw','eye_L','eye_R']
  sampler=animation['samplers'][channel['sampler']];times=read(sampler['input']);values=read(sampler['output'])
  assert abs(times[-1]-spec['duration'])<1e-5
  assert all(math.isfinite(v) for v in values)
  if channel['target']['path']=='rotation':assert all(abs(sum(v*v for v in values[i:i+4])-1)<1e-4 for i in range(0,len(values),4))
 report.append(dict(name=spec['name'],duration=spec['duration'],channels=len(animation['channels']),valid=True))
result=dict(originalBufferSHA256=hashlib.sha256(ab).hexdigest(),originalBufferUnchanged=True,geometryUVMaterialsRigUnchanged=True,originalAnimationsUnchanged=True,bones=163,animations=report)
(root/'installed-glb-validation.json').write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result,indent=2))
