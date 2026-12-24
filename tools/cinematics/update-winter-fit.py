"""Apply the reviewed winter garments to the title-screen asset, keeping its head and clips."""
import json,struct,copy,runpy,shutil
from pathlib import Path
root=Path(__file__).resolve().parents[2];path=root/'src/ui/characterStudio/benchmark/cait-winter.glb';backup=root/'artifacts/cait-winter-fit/cinematic-before.glb'
if not backup.exists():shutil.copy2(path,backup)
b=backup.read_bytes();n=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+n]);before=copy.deepcopy(g);binary=bytearray(b[28+n:]);original=bytes(binary)
materials={'winterJacket','winterPants','winterLeather','winterBrass','winterDark'}
kept=lambda d:[p for m in d['meshes'] for p in m['primitives'] if d['materials'][p['material']].get('name') not in materials]
expected=kept(g)
for m in g['meshes']:m['primitives']=[p for p in m['primitives'] if g['materials'][p['material']].get('name') not in materials]
count=len(g['materials']);add=runpy.run_path(str(root/'tools/character/merge-game-fit.py'))['add_editor_wardrobe'];add(g,binary,'winter',include_body=False,target_mesh=g['meshes'][0])
selected=lambda name:name in ['Winter_jacket','Winter_sweater','Winter_fingerless_gloves','Winter_cargo_trousers','Winter_boots'] or name.startswith(('Winter_cargo_pocket_','Winter_boot_strap_','Winter_buckle_','Winter_zip_','Winter_snap_'))
for m in g['meshes']:m['primitives']=[p for p in m['primitives'] if p['material']<count or selected(g['materials'][p['material']]['name'])]
assert [p for m in g['meshes'] for p in m['primitives'] if p['material']<count]==expected
for k in ['nodes','skins','animations']:assert g[k]==before[k]
assert bytes(binary[:len(original)])==original
assert g['materials'][:count]==before['materials']
g['buffers']=[{'byteLength':len(binary)}];j=json.dumps(g,separators=(',',':')).encode();j+=b' '*((-len(j))%4);binary+=b'\0'*((-len(binary))%4)
path.write_bytes(struct.pack('<III',0x46546c67,2,28+len(j)+len(binary))+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(binary),0x004e4942)+binary)
print('Title-screen winter garments updated; original head, hair, skeleton and all animation clips preserved.')
