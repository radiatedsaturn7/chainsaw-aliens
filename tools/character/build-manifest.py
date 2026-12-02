"""Fingerprint the integrated local designer without changing its benchmark assets."""
from pathlib import Path
from hashlib import sha256
import json,datetime,subprocess
root=Path(__file__).resolve().parents[2]/'src/ui/characterStudio'
previous=json.loads((root/'build-manifest.json').read_text())
assets={}
for p in sorted(root.rglob('*')):
 if p.is_file() and p.name!='build-manifest.json':
  data=p.read_bytes();assets[p.relative_to(root).as_posix()]={'sha256':sha256(data).hexdigest(),'bytes':len(data)}
manifest={'build':sha256(json.dumps(assets,sort_keys=True).encode()).hexdigest()[:16],
 'sourceRevision':subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip(),
 'workingTreeModified':True,'integratedFromCharacterBuild':'5d44daecc6a54029',
 'generatedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),
 'preset':'benchmark/candidate.json','mesh':'assets/character.json',
 'note':'Source anatomy plus serialized preset are compiled in the designer. Bundled GLB preserves the accepted pre-integration export.',
 'assets':assets,'exportedTextureHashes':previous.get('exportedTextureHashes',{})}
(root/'build-manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
print(manifest['build'])
