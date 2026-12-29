import hashlib,json,shutil
from pathlib import Path
root=Path(__file__).resolve().parents[3]
dest=root.parent/'temp/cait-castle/backups/chainsaw-character-separation-20261216'
manifest=json.loads((dest/'manifest.json').read_text())
for p in (root/'tests').rglob('*'):
    if not p.is_file(): continue
    rel=p.relative_to(root); target=dest/rel
    target.parent.mkdir(parents=True,exist_ok=True)
    shutil.copy2(p,target)
    digest=hashlib.sha256(p.read_bytes()).hexdigest()
    assert hashlib.sha256(target.read_bytes()).hexdigest()==digest
    manifest[str(rel)]={'sha256':digest,'bytes':p.stat().st_size}
(dest/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
print('Tests preserved; manifest contains',len(manifest),'files')
