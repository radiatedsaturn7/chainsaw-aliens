from pathlib import Path
from datetime import datetime, timezone
import hashlib, json, os, shutil, sys, time

root=Path('artifacts/emerald-nevan-complexion')
game=Path('/data/data/com.termux/files/home/temp/cait-castle')
source=root/'emerald.glb'
baseline='538f22eeac183834a1ce3a3372012328728f80231029fcb43fba28ab6bf8029d'
expected='25db7512bcf3046af6e8252d1d9fc4432a795cc7302944aa9fc6aa3c27507972'
digest=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
target=game/'assets/cait-current.glb'
metadata=game/'assets/cait-current.json'
if '--install' not in sys.argv:
    raise SystemExit('Pass --install to replace the active Cait asset.')
assert digest(source)==json.loads((root/'validation.json').read_text())['sha256'],'Edited asset validation hash mismatch'
assert digest(root/'nape-before.glb')==baseline,'Workspace baseline changed since review'
assert digest(target)==expected,'Active game asset changed since review; refusing to overwrite'
current=json.loads(metadata.read_text())
assert current.get('output_sha256')==expected,'Active Cait metadata changed since review; refusing to overwrite'
backup=Path('artifacts/emerald-nevan-complexion/nape-side-ear-backup/assets')
backup.mkdir(parents=True,exist_ok=True)
shutil.copy2(target,backup/'cait-current.glb')
shutil.copy2(metadata,backup/'cait-current.json')
assert digest(backup/'cait-current.glb')==expected
new_hash=digest(source)
updated=json.loads((root/'cait-current.json').read_text())
updated['previousValidation']=current.get('validation')
updated['output_sha256']=new_hash
updated['validation']=json.loads((root/'validation.json').read_text())
updated['emeraldHairNapeFit']=updated['validation']['napeFit']
updated['updated_at']=str(int(time.time()))
for path,data in ((target,source),(metadata,None)):
    temp=path.with_name(path.name+'.nape.tmp')
    assert not temp.exists(),'Refusing to overwrite a leftover temporary file: '+str(temp)
    if data is None:
        temp.write_text(json.dumps(updated,indent=2))
    else:
        shutil.copy2(data,temp)
    os.replace(temp,path)
assert digest(target)==new_hash,'Installed Cait asset hash mismatch'
installed=json.loads(metadata.read_text())
assert installed['output_sha256']==new_hash
(root/'nape-side-ear-installed.json').write_text(json.dumps({'asset_sha256':new_hash,'metadata_sha256':digest(metadata),'backup_sha256':expected,'installed_at':datetime.now(timezone.utc).isoformat()},indent=2))
print('Installed and verified Emerald nape fit:',new_hash)
