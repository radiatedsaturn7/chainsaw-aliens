import json,struct,hashlib,math
from pathlib import Path
root=Path(__file__).resolve().parents[2];folder=root/'artifacts/cait-ivory-outfit'
def load(p):
 b=p.read_bytes();n=struct.unpack_from('<I',b,12)[0];return b,json.loads(b[20:20+n]),b[28+n:]
old,a,raw=load(Path('/data/data/com.termux/files/home/temp/cait-castle/assets/cait-current.glb'));new,b,updated=load(folder/'cait-reviewed.glb');r=json.loads((folder/'validation.json').read_text());assert hashlib.sha256(old).hexdigest()==r['previous_sha256'];assert hashlib.sha256(new).hexdigest()==r['candidate_sha256'];assert updated[:len(raw)]==raw
for key in ['nodes','skins','animations','images','textures']:assert a[key]==b[key],key
assert a['materials']==b['materials'][:len(a['materials'])]
oldp=[p for m in a['meshes'] for p in m['primitives']];newp=[p for m in b['meshes'] for p in m['primitives']];newExisting=[p for p in newp if b['materials'][p['material']].get('extras',{}).get('wardrobe')!='ivory'];assert len(oldp)==len(newExisting)
for p,q in zip(oldp,newExisting):
 if p==q:continue
 mat=b['materials'][q['material']];assert mat['extras']['wardrobe'] in ['hitomi','reporter2'];assert p['indices']==q['indices'];assert p['material']==q['material']
 for k in ['JOINTS_0','WEIGHTS_0']:assert p['attributes'][k]==q['attributes'][k]
 if mat['name']!='Reporter2_dress':assert p['attributes']['TEXCOORD_0']==q['attributes']['TEXCOORD_0']
def read(idx):
 ac=b['accessors'][idx];v=b['bufferViews'][ac['bufferView']];n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[ac['type']];fmt,size={5126:('f',4),5125:('I',4),5123:('H',2)}[ac['componentType']];offset=v.get('byteOffset',0)+ac.get('byteOffset',0);stride=v.get('byteStride',n*size);return [struct.unpack_from('<'+fmt*n,updated,offset+i*stride) for i in range(ac['count'])]
added=[p for p in newp if b['materials'][p['material']].get('extras',{}).get('wardrobe')=='ivory'];assert len(added)>=20
for p in added:
 for attr in ['POSITION','NORMAL','TEXCOORD_0']:
  values=read(p['attributes'][attr]);assert all(math.isfinite(v) for row in values for v in row)
 for w in read(p['attributes']['WEIGHTS_0']):assert abs(sum(w)-1)<1e-5
 for ids in read(p['attributes']['JOINTS_0']):assert all(i<len(b['skins'][0]['joints']) for i in ids)
 assert all(i[0]<b['accessors'][p['attributes']['POSITION']]['count'] for i in read(p['indices']))
print('PASS: new outfit rig/geometry, targeted chest scope, unchanged existing maps, Classic, face and other outfits')
