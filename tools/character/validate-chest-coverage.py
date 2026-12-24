import json,struct,hashlib
from pathlib import Path
root=Path(__file__).resolve().parents[2];folder=root/'artifacts/cait-chest-coverage'
def read(p):
 b=p.read_bytes();n=struct.unpack_from('<I',b,12)[0];return b,json.loads(b[20:20+n]),b[28+n:]
old,a,raw=read(Path('/data/data/com.termux/files/home/temp/cait-castle/assets/cait-current.glb'));new,b,updated=read(folder/'cait-reviewed.glb');r=json.loads((folder/'validation.json').read_text());assert hashlib.sha256(old).hexdigest()==r['previous_sha256'];assert hashlib.sha256(new).hexdigest()==r['candidate_sha256'];assert updated[:len(raw)]==raw
for k in ['materials','textures','images','skins','animations','nodes']:assert a[k]==b[k],k
count=0
for am,bm in zip(a['meshes'],b['meshes']):
 for ap,bp in zip(am['primitives'],bm['primitives']):
  if ap==bp:continue
  count+=1;mat=b['materials'][bp['material']];assert mat['extras']['wardrobe'] in ['hitomi','reporter','reporter2'];assert ap['indices']==bp['indices']
  for k in ['TEXCOORD_0','JOINTS_0','WEIGHTS_0']:assert ap['attributes'][k]==bp['attributes'][k]
  for k in ['POSITION','NORMAL']:
   ac=b['accessors'][bp['attributes'][k]];view=b['bufferViews'][ac['bufferView']];values=struct.unpack_from('<'+'f'*(ac['count']*3),updated,view['byteOffset']);assert all(abs(v)<100 for v in values)
print('PASS:',count,'targeted garment parts; materials, Classic and all other outfits preserved')
