"""Change robe materials only; leave all geometry, animation, and other materials intact."""
import copy,hashlib,json,struct
from pathlib import Path
root=Path(__file__).resolve().parents[2];out=root/'artifacts/cait-night-sheer'
selected=lambda n:n.startswith(('Nightgown_robe','Night3_robe'))
def patch(path,dest):
 b=path.read_bytes();n=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+n]);before=copy.deepcopy(g);binary=b[28+n:];changed=[]
 for i,m in enumerate(g['materials']):
  if not selected(m.get('name','')):continue
  m['alphaMode']='BLEND';m['doubleSided']=False;m.pop('alphaCutoff',None)
  p=m.setdefault('pbrMetallicRoughness',{});rgba=p.setdefault('baseColorFactor',[1,1,1,1]);rgba[3]= .20
  changed.append(m['name'])
 assert changed
 for key in g:
  if key!='materials':assert g[key]==before[key]
 for a,z in zip(before['materials'],g['materials']):
  if not selected(a.get('name','')):assert a==z
 j=json.dumps(g,separators=(',',':')).encode();j+=b' '*((-len(j))%4)
 result=struct.pack('<III',0x46546c67,2,28+len(j)+len(binary))+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(binary),0x004e4942)+binary
 dest.write_bytes(result)
 return {'previous_sha256':hashlib.sha256(b).hexdigest(),'candidate_sha256':hashlib.sha256(result).hexdigest(),'materials':changed,'opacity':.20,'preserved':'all geometry, head, face, hair, animations, and every non-robe material'}
report=patch(Path('/data/data/com.termux/files/home/temp/cait-castle/assets/cait-current.glb'),out/'cait-reviewed.glb')
for name in ['nightgown','night3']:
 p=root/'artifacts/cait-fit-update/editor-outfits'/f'{name}.glb';patch(p,out/f'{name}.glb')
(out/'validation.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
# Keep authoring materials separate from the opaque dresses and underwear.
p=root/'src/ui/characterStudio/assets/character.json';d=json.loads(p.read_text())
for m in d['meshes']:
 if selected(m['name']):m['material']='nightgownSheer' if m['name'].startswith('Nightgown_') else 'night3Sheer'
p.write_text(json.dumps(d,separators=(',',':')))
for relative in ['presets/cait.json','benchmark/candidate.json']:
 p=root/'src/ui/characterStudio'/relative;d=json.loads(p.read_text())
 for name,color in [('nightgownSheer','#562333'),('night3Sheer','#201921')]:
  d['materialTemplates'][name]='metal';d['materialOverrides'][name]={'color':color,'roughness':.8,'metalness':0,'transparent':True,'opacity':.20,'depthWrite':False,'doubleSided':False}
 p.write_text(json.dumps(d,indent=2)+'\n')
