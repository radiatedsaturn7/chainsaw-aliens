from pathlib import Path
import struct,json,hashlib,collections
root=Path('artifacts/cait-makeup-inward')
def load(p):
 raw=Path(p).read_bytes();n=struct.unpack_from('<I',raw,12)[0];d=json.loads(raw[20:20+n]);return d,raw[28+n:]
a,ab=load(root/'accepted-before.glb');b,bb=load(root/'corrected.glb')
def access(d,raw,i):
 ac=d['accessors'][i];v=d['bufferViews'][ac['bufferView']];sizes={5120:1,5121:1,5122:2,5123:2,5125:4,5126:4};n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[ac['type']]*sizes[ac['componentType']];start=v.get('byteOffset',0)+ac.get('byteOffset',0);stride=v.get('byteStride',n);return b''.join(raw[start+j*stride:start+j*stride+n]for j in range(ac['count']))
def signatures(d,raw):
 out=[]
 for mesh in d['meshes']:
  for p in mesh['primitives']:
   if d['materials'][p['material']].get('name')=='Directional_brows':continue
   out.append(tuple((key,hashlib.sha256(access(d,raw,idx)).hexdigest())for key,idx in sorted({**p['attributes'],'INDEX':p['indices']}.items())))
 return collections.Counter(out)
geometry=signatures(a,ab)==signatures(b,bb)
assert geometry,'Geometry attributes, UVs or skinning changed'
assert len(b['skins'][0]['joints'])==163
assert len(b['animations'])==14
old={c['name']:c for c in a['animations']};anim=[]
for c in b['animations']:
 prior=old[c['name']];assert len(prior['channels'])==len(c['channels'])
 for x,y in zip(prior['channels'],c['channels']):
  assert a['nodes'][x['target']['node']]['name']==b['nodes'][y['target']['node']]['name'];assert x['target']['path']==y['target']['path']
  sa=prior['samplers'][x['sampler']];sb=c['samplers'][y['sampler']]
  for k in ['input','output']:assert access(a,ab,sa[k])==access(b,bb,sb[k]),(c['name'],k)
 anim.append(c['name'])
report={'allNonBrowGeometryUVNormalsSkinningUnchanged':geometry,'generatedBrowsRemoved':not any(d.get('name')=='Directional_brows' for d in b['materials']),'bones':163,'animationDataUnchanged':True,'clips':anim,'beforeBytes':(root/'accepted-before.glb').stat().st_size,'afterBytes':(root/'corrected.glb').stat().st_size}
(root/'validation.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
