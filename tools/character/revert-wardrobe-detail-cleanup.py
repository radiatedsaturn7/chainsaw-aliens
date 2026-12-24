"""Restore the exact installed character from before the last wardrobe batch."""
import hashlib,json,re,shutil,time
from pathlib import Path
root=Path(__file__).resolve().parents[2]
game=Path('/data/data/com.termux/files/home/temp/cait-castle');assets=game/'assets'
report=json.loads((root/'artifacts/cait-wardrobe-detail-cleanup/validation.json').read_text())
backup=assets/'cait-before-wardrobe-detail-cleanup-1796704733.glb';current=assets/'cait-current.glb'
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
assert sha(backup)==report['previous_sha256'],'Backup differs from previous installed model'
assert sha(current)==report['candidate_sha256'],'Installed model changed after this batch'
stamp=str(int(time.time()))
js=(game/'game.js').read_text();html=(game/'index.html').read_text()
js,n=re.subn(r'cait-current\.glb\?v=[^\x27\x22\s]+','cait-current.glb?v=wardrobe-reverted-'+stamp,js);assert n==1
html,n=re.subn(r'game\.js\?v=[^\x27\x22\s]+','game.js?v=wardrobe-reverted-'+stamp,html);assert n==1
shutil.copy2(current,assets/('cait-rejected-wardrobe-detail-cleanup-'+stamp+'.glb'))
shutil.copy2(backup,current)
meta=json.loads((assets/'cait-current.json').read_text());meta.pop('wardrobe_detail_cleanup',None);meta['output_sha256']=sha(current);meta['updated_at']=stamp;meta['wardrobe_detail_cleanup_reverted']={'restored_backup':backup.name,'time':stamp}
(assets/'cait-current.json').write_text(json.dumps(meta,indent=2)+'\n');(game/'game.js').write_text(js);(game/'index.html').write_text(html)
assert sha(current)==report['previous_sha256']
print('Restored previous installed model:',sha(current))
