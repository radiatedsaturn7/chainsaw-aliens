"""Install the reviewed winter leg fit, preserving other outfits and game code."""
import hashlib,json,re,shutil,time
from pathlib import Path
root=Path(__file__).resolve().parents[2];out=root/'artifacts/cait-winter-fit';game=Path('/data/data/com.termux/files/home/temp/cait-castle');assets=game/'assets'
report=json.loads((out/'validation.json').read_text());current=assets/'cait-current.glb';candidate=out/'cait-reviewed.glb';sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
assert sha(current)==report['previous_sha256'],'Game changed since review'
assert sha(candidate)==report['candidate_sha256']
assert not json.loads((out/'render-validation.json').read_text())['errors']
js=(game/'game.js').read_text();html=(game/'index.html').read_text();stamp=str(int(time.time()))
js,n=re.subn(r'cait-current\.glb\?v=[^\x27\x22\s]+','cait-current.glb?v=winter-fit-'+stamp,js);assert n==1
html,n=re.subn(r'game\.js\?v=[^\x27\x22\s]+','game.js?v=winter-fit-'+stamp,html);assert n==1
backup=assets/('cait-before-winter-fit-'+stamp+'.glb');shutil.copy2(current,backup)
meta=json.loads((assets/'cait-current.json').read_text());meta['output_sha256']=sha(candidate);meta['winter_fit_update']={'preserved':report['preserved'],'backup':backup.name};meta['updated_at']=stamp
for suffix in ['glb','json']:shutil.copy2(root/f'artifacts/cait-fit-update/editor-outfits/winter.{suffix}',assets/f'editor-outfits/winter.{suffix}')
meta['exports']['winter.glb']=sha(assets/'editor-outfits/winter.glb')
shutil.copy2(candidate,current);(assets/'cait-current.json').write_text(json.dumps(meta,indent=2)+'\n');(game/'game.js').write_text(js);(game/'index.html').write_text(html)
print(json.dumps({'installed':sha(current),'backup':str(backup)}))
