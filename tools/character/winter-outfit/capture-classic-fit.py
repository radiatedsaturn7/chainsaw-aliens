"""Capture the installed Classic trouser shape, including its final fitting adjustments."""
import json,struct,hashlib
from pathlib import Path
root=Path(__file__).resolve().parents[3]
b=Path('/data/data/com.termux/files/home/temp/cait-castle/assets/cait-current.glb').read_bytes();n=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+n]);raw=b[28+n:]
def read(i):
 a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];fmt={5126:'f',5123:'H',5125:'I',5121:'B'}[a['componentType']];width={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];size=struct.calcsize(fmt)*width;start=v.get('byteOffset',0)+a.get('byteOffset',0)
 return [x for j in range(a['count']) for x in struct.unpack_from('<'+fmt*width,raw,start+j*v.get('byteStride',size))]
p=next(p for m in g['meshes'] for p in m['primitives'] if g['materials'][p['material']].get('name')=='Classic_trousers')
m={'name':'Winter_cargo_trousers','material':'winterPants','index':read(p['indices'])}
for key,attribute in [('position','POSITION'),('uv','TEXCOORD_0'),('skinIndex','JOINTS_0'),('skinWeight','WEIGHTS_0')]:m[key]=read(p['attributes'][attribute])
d=json.loads((root/'src/ui/characterStudio/assets/character.json').read_text());ids={b['name']:i for i,b in enumerate(d['bones'])};remap=[ids[g['nodes'][j]['name']] for j in g['skins'][0]['joints']];m['skinIndex']=[remap[i] for i in m['skinIndex']]
(root/'src/ui/characterStudio/assets/generated/winter-classic-trousers.json').write_text(json.dumps(m,separators=(',',':')))
print('Captured exact installed Classic trouser geometry',hashlib.sha256(b).hexdigest())
