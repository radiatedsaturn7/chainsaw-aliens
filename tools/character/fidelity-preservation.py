from pathlib import Path
from functools import lru_cache
import struct,json,math,hashlib,sys
root=Path(sys.argv[1] if len(sys.argv)>1 else 'artifacts/fidelity-calibration')
exceptHair='--except-hair' in sys.argv
includeHead='--all-components' in sys.argv or exceptHair
def inspect(path):
 raw=path.read_bytes();length=struct.unpack_from('<I',raw,12)[0];g=json.loads(raw[20:20+length]);start=28+length
 @lru_cache(None)
 def read(i):
  a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];fmt={5126:'f',5125:'I',5123:'H',5121:'B'}[a['componentType']];stride=v.get('byteStride',struct.calcsize(fmt)*n);off=start+v.get('byteOffset',0)+a.get('byteOffset',0)
  return [struct.unpack_from('<'+fmt*n,raw,off+j*stride) for j in range(a['count'])]
 signatures={};errors=[];weights=0;degenerate=0;invalidNormals=0
 for mesh in g['meshes']:
  for p in mesh['primitives']:
   name=g['materials'][p['material']].get('name','');attrs={k:read(v) for k,v in p['attributes'].items()};ids=[r[0] for r in read(p['indices'])]
   for key,values in attrs.items():
    if any(not math.isfinite(v) for row in values for v in row):errors.append('Nonfinite '+name+' '+key)
   if 'WEIGHTS_0' in attrs:
    for i in set(ids):
     weights+=1
     if abs(sum(attrs['WEIGHTS_0'][i])-1)>1e-4:errors.append('Unnormalized weights '+name);break
   for i in set(ids):
    if 'NORMAL' in attrs and abs(math.sqrt(sum(v*v for v in attrs['NORMAL'][i]))-1)>.01:invalidNormals+=1
   for j in range(0,len(ids),3):
    aa,bb,cc=[attrs['POSITION'][i] for i in ids[j:j+3]];u=[bb[k]-aa[k] for k in range(3)];v=[cc[k]-aa[k] for k in range(3)];cross=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
    if sum(q*q for q in cross)<1e-20:degenerate+=1
   if not includeHead and (name=='face' or any(s in name.lower() for s in ['hair','brow','lash','eye','cornea','tear'])):continue
   tris=[]
   for j in range(0,len(ids),3):
    tri=ids[j:j+3]
    if not includeHead and name.startswith('skin') and any(attrs['POSITION'][i][1]>=1.365 for i in tri):continue
    tris.append(tuple(sorted(tuple(round(v,7) for key in ['POSITION','TEXCOORD_0','JOINTS_0','WEIGHTS_0'] for v in (attrs[key][i] if key in attrs else ())) for i in tri)))
   signatures.setdefault(name,[]).extend(tris)
 return {'fingerprints':{name:hashlib.sha256(repr(sorted(tris)).encode()).hexdigest() for name,tris in signatures.items()},'triangles':{name:len(v) for name,v in signatures.items()},'errors':errors,'weightsChecked':weights,'degenerateTrianglesAt1eMinus20AreaSquared':degenerate,'nonUnitUsedNormals':invalidNormals}
a=inspect(root/'baseline/cait-native.glb');b=inspect(root/'final/cait-native.glb')
if exceptHair:
 for result in [a,b]:result['fingerprints']={k:v for k,v in result['fingerprints'].items() if 'hair' not in k.lower()}
report={'before':a,'after':b,'unchangedNonHeadGeometryUVsAndSkinning':a['fingerprints']==b['fingerprints'],'scope':'all components' if includeHead else 'non-head components','note':'Exact rest-space triangle attributes, rounded to 1e-7, for non-head materials and skin triangles wholly below neck height 1.365 m. Normal/tangent appearance and posed intersections require rendered review.'}
if includeHead:
 report['unchangedAllGeometryUVsAndSkinning']=report.pop('unchangedNonHeadGeometryUVsAndSkinning');report['note']='Exact rest-space triangle positions, UVs and skinning for every material, rounded to 1e-7. Normals are checked for finite unit length separately.'
if exceptHair:report['unchangedNonHairGeometryUVsAndSkinning']=report.pop('unchangedAllGeometryUVsAndSkinning');report['scope']='all components except hair';report['note']='Indexed triangle attributes checked for body, face, eyes, eyebrows, clothing and accessories; hair excluded. Finite coordinates, weights and normals still checked on all geometry.'
(root/('final/all-preservation-export.json' if includeHead else 'final/preservation-export.json')).write_text(json.dumps(report,indent=2));assert report['unchangedNonHairGeometryUVsAndSkinning' if exceptHair else 'unchangedAllGeometryUVsAndSkinning' if includeHead else 'unchangedNonHeadGeometryUVsAndSkinning'],report;assert not b['errors'],b['errors'];print(('Non-hair component' if exceptHair else 'All component' if includeHead else 'Unrelated mesh')+' positions, UVs and skinning preserved; finite exported attributes and normalized weights')
