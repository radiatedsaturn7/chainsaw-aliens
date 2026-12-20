"""Check the final game model against its own Classic geometry, not a precursor asset."""
import json,struct
from pathlib import Path
root=Path(__file__).resolve().parents[2];b=(root/'artifacts/cait-winter-fit/cait-reviewed.glb').read_bytes();n=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+n]);raw=b[28+n:]
def read(i):
 a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];fmt={5126:'f',5123:'H',5125:'I',5121:'B'}[a['componentType']];width={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];size=struct.calcsize(fmt)*width;start=v.get('byteOffset',0)+a.get('byteOffset',0)
 return [x for j in range(a['count']) for x in struct.unpack_from('<'+fmt*width,raw,start+j*v.get('byteStride',size))]
def primitive(name):
 found=[p for m in g['meshes'] for p in m['primitives'] if g['materials'][p['material']].get('name')==name];assert len(found)==1,(name,len(found));return found[0]
a=primitive('Classic_trousers');z=primitive('Winter_cargo_trousers')
errors={}
for key in ['POSITION','WEIGHTS_0','JOINTS_0']:
 av=read(a['attributes'][key]);zv=read(z['attributes'][key]);assert len(av)==len(zv);error=max(abs(x-y) for x,y in zip(av,zv));assert error<1e-6,(key,error);errors[key]=error
assert read(a['indices'])==read(z['indices'])
for m in g['materials']:
 if m.get('name','').startswith(('Nightgown_robe','Night3_robe')):assert m['pbrMetallicRoughness']['baseColorFactor'][3]==.2
print(json.dumps({'classic_match_max_error':errors,'night_opacity_preserved':True}))
