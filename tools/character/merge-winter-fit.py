"""Append only the winter uniform, preserving every existing character surface."""
import json,struct,copy,hashlib,runpy
from pathlib import Path
root=Path(__file__).resolve().parents[2]
add=runpy.run_path(str(root/'tools/character/merge-game-fit.py'))['add_editor_wardrobe']
target=Path('/data/data/com.termux/files/home/temp/cait-castle/assets/cait-current.glb')
b=target.read_bytes();n=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+n]);binary=bytearray(b[28+n:]);before=copy.deepcopy(g);original=bytes(binary)
def selected(doc,p):
 name=doc['materials'][p['material']].get('name','')
 return name in ['Winter_cargo_trousers','Winter_jacket','Winter_sweater','Winter_boots'] or name.startswith(('Winter_cargo_pocket_','Winter_boot_strap_','Winter_buckle_','Winter_zip_'))
def kept(doc):return [p for m in doc['meshes'] for p in m['primitives'] if not selected(doc,p)]
for mesh in g['meshes']:mesh['primitives']=[p for p in mesh['primitives'] if not selected(g,p)]
material_count=len(g['materials'])
add(g,binary,'winter',include_body=False)
for mesh in g['meshes']:mesh['primitives']=[p for p in mesh['primitives'] if p['material']<material_count or selected(g,p)]
assert kept(g)==kept(before)
assert binary[:len(original)]==original
for key in ['nodes','skins','animations']:assert g[key]==before[key]
assert g['materials'][:len(before['materials'])]==before['materials']
g['buffers']=[{'byteLength':len(binary)}];j=json.dumps(g,separators=(',',':')).encode();j+=b' '*((-len(j))%4);binary+=b'\0'*((-len(binary))%4)
result=struct.pack('<III',0x46546c67,2,28+len(j)+len(binary))+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(binary),0x004e4942)+binary
out=root/'artifacts/cait-winter-fit/cait-reviewed.glb';out.write_bytes(result)
report={'previous_sha256':hashlib.sha256(b).hexdigest(),'candidate_sha256':hashlib.sha256(result).hexdigest(),'preserved':'all geometry except winter trousers, cargo pockets, coat and boot fit, head, face, hair, materials, rig and animations'}
(out.parent/'validation.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
