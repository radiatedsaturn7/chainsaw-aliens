"""Assert material-only edits and exact preservation of Classic and shared surfaces."""
import json,struct,hashlib
from pathlib import Path
root=Path(__file__).resolve().parents[2];out=root/'artifacts/cait-material-relief'
def read(path):
 b=path.read_bytes();n=struct.unpack_from('<I',b,12)[0];return b,json.loads(b[20:20+n]),b[28+n:]
a,old,raw=read(Path('/data/data/com.termux/files/home/temp/cait-castle/assets/cait-current.glb'));b,new,updated=read(out/'cait-reviewed.glb');report=json.loads((out/'validation.json').read_text())
assert hashlib.sha256(a).hexdigest()==report['previous_sha256']
assert updated[:len(raw)]==raw,'Original embedded textures or geometry bytes changed'
for key in ['meshes','nodes','skins','animations','accessors']:assert old[key]==new[key],key
changed=[]
for i,(m,n) in enumerate(zip(old['materials'],new['materials'])):
 if m==n:continue
 assert m.get('extras',{}).get('wardrobe') not in [None,'classic'],m.get('name')
 x=dict(m);y=dict(n);x.pop('normalTexture',None);y.pop('normalTexture',None);assert x==y,m.get('name')
 assert n['normalTexture']['index']>=len(old['textures'])
 changed.append(m['name'])
assert len(changed)==len(report['changes'])
expected={m.get('extras',{}).get('wardrobe') for m in old['materials']}-{None,'classic'}
actual={c['outfit'] for c in report['changes']};assert expected==actual,(expected-actual)
print('PASS:',len(changed),'material maps across',len(actual),'outfits; all geometry and Classic unchanged')
