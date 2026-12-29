import hashlib,json,re,shutil,time
from pathlib import Path
root=Path(__file__).resolve().parents[2];game=Path('/data/data/com.termux/files/home/temp/cait-castle');assets=game/'assets'
r=json.loads((root/'artifacts/cait-chest-coverage/validation.json').read_text());backup=assets/'cait-before-chest-coverage-1796710236.glb';current=assets/'cait-current.glb';sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
assert sha(backup)==r['previous_sha256'];assert sha(current)==r['candidate_sha256'],'Installed model changed since chest fix'
stamp=str(int(time.time()));js=(game/'game.js').read_text();html=(game/'index.html').read_text()
js,n=re.subn(r'cait-current\.glb\?v=[^\x27\x22\s]+','cait-current.glb?v=chest-reverted-'+stamp,js);assert n==1
html,n=re.subn(r'game\.js\?v=[^\x27\x22\s]+','game.js?v=chest-reverted-'+stamp,html);assert n==1
shutil.copy2(backup,current)
meta=json.loads((assets/'cait-current.json').read_text());meta.pop('chest_coverage',None);meta['output_sha256']=sha(current);meta['updated_at']=stamp;meta['chest_fix_reverted']={'backup':backup.name,'time':stamp}
(assets/'cait-current.json').write_text(json.dumps(meta,indent=2)+'\n');(game/'game.js').write_text(js);(game/'index.html').write_text(html)
assert sha(current)==r['previous_sha256'];print('Restored bump-map version:',sha(current))
