"""Merge Gaby boots, fitted shearling, denim texture and Hitomi back clearance; preserve the head."""
import json,struct,copy,hashlib,runpy
from pathlib import Path
root=Path(__file__).resolve().parents[2]
add=runpy.run_path(str(root/'tools/character/merge-game-fit.py'))['add_editor_wardrobe']
target=Path('/data/data/com.termux/files/home/temp/cait-castle/assets/cait-current.glb')
b=target.read_bytes();n=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+n]);binary=bytearray(b[28+n:]);before=copy.deepcopy(g);original=bytes(binary)
def kept(doc):return [p for m in doc['meshes'] for p in m['primitives'] if doc['materials'][p['material']].get('extras',{}).get('wardrobe')not in ['gaby','winter2','floral','hitomi']]
for mesh in g['meshes']:mesh['primitives']=[p for p in mesh['primitives'] if g['materials'][p['material']].get('extras',{}).get('wardrobe')not in ['gaby','winter2','floral','hitomi']]
for outfit in ['gaby','winter2','floral','hitomi']:add(g,binary,outfit,include_body=True)
assert kept(g)==kept(before)
assert binary[:len(original)]==original
for key in ['nodes','skins','animations']:assert g[key]==before[key]
assert g['materials'][:len(before['materials'])]==before['materials']
for m in g['materials']:
 if m.get('name','').startswith(('Nightgown_robe','Night3_robe')):m['pbrMetallicRoughness']['baseColorFactor'][3]=.3
g['buffers']=[{'byteLength':len(binary)}];j=json.dumps(g,separators=(',',':')).encode();j+=b' '*((-len(j))%4);binary+=b'\0'*((-len(binary))%4)
result=struct.pack('<III',0x46546c67,2,28+len(j)+len(binary))+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(binary),0x004e4942)+binary
out=root/'artifacts/cait-wardrobe-refinement/cait-reviewed.glb';out.write_bytes(result)
report={'previous_sha256':hashlib.sha256(b).hexdigest(),'candidate_sha256':hashlib.sha256(result).hexdigest(),'preserved':'head, face, hair, rig, animations and all unrelated outfit geometry'}
(out.parent/'validation.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
