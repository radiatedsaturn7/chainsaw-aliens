from pathlib import Path
import struct,json
root=Path('artifacts/hair-sweep')
def load(p):
 b=p.read_bytes();n=struct.unpack_from('<I',b,12)[0];return json.loads(b[20:20+n]),b[28+n:]
def access(g,b,i):
 a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];size={5121:1,5123:2,5125:4,5126:4}[a['componentType']]*{'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];offset=v.get('byteOffset',0)+a.get('byteOffset',0);stride=v.get('byteStride',size);return b''.join(b[offset+j*stride:offset+j*stride+size] for j in range(a['count']))
report={}
for name in ['native','production']:
 a,ab=load(Path('artifacts/hair-curvature/final')/('cait-'+name+'.glb'));b,bb=load(root/'final'/('cait-'+name+'.glb'))
 assert len(a['accessors'])==len(b['accessors'])
 diffs=[i for i in range(len(a['accessors'])) if access(a,ab,i)!=access(b,bb,i)]
 mats=[]
 for x,y in zip(a['materials'],b['materials']):
  diff={k:[x.get(k),y.get(k)] for k in set(x)|set(y) if x.get(k)!=y.get(k)}
  if diff:mats.append({'material':x.get('name'),'changes':diff})
 report[name]={'accessorCount':len(a['accessors']),'accessorDifferences':diffs,'animationsIdentical':a['animations']==b['animations'],'skinsIdentical':a['skins']==b['skins'],'materialChanges':mats,'bones':len(b['skins'][0]['joints'])}
 assert not diffs and a['animations']==b['animations'] and a['skins']==b['skins']
 assert all(m['changes']=={'doubleSided':[True,None]} and m['material'] in ['hairbase','Hair_scalp','Hair_primary_mass'] for m in mats)
(root/'final/export-differences.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report,indent=2))
