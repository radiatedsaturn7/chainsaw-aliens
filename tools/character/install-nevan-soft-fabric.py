"""Install the reviewed Nevan redesign, preserving other outfits and game code."""
import hashlib,json,re,shutil,time
from pathlib import Path
root=Path(__file__).resolve().parents[2];out=root/'artifacts/cait-nevan-soft-fabric';game=Path('/data/data/com.termux/files/home/temp/cait-castle');assets=game/'assets'
report=json.loads((out/'validation.json').read_text());current=assets/'cait-current.glb';candidate=out/'cait-reviewed.glb';sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
assert sha(current)==report['previous_sha256'],'Game changed since review'
assert sha(candidate)==report['candidate_sha256']
render=json.loads((out/'render-validation.json').read_text())
assert not render['errors']
assert render['candidate_sha256']==sha(candidate),'Render review is stale'
js=(game/'game.js').read_text();html=(game/'index.html').read_text();stamp=str(int(time.time()))
js,n=re.subn(r'cait-current\.glb\?v=[^\x27\x22\s]+','cait-current.glb?v=nevan-soft-fabric-'+stamp,js);assert n==1
html,n=re.subn(r'game\.js\?v=[^\x27\x22\s]+','game.js?v=nevan-soft-fabric-'+stamp,html);assert n==1
html=html.replace('Nevan · Crimson bat-wing nightgown','Nevan · Plum nightgown')
backup=assets/('cait-before-nevan-soft-fabric-'+stamp+'.glb');shutil.copy2(current,backup)
meta=json.loads((assets/'cait-current.json').read_text());meta['output_sha256']=sha(candidate);meta['nevan_soft_fabric_update']={'preserved':report['preserved'],'backup':backup.name};meta['updated_at']=stamp
for suffix in ['glb','json']:shutil.copy2(root/f'artifacts/cait-fit-update/editor-outfits/nevan.{suffix}',assets/f'editor-outfits/nevan.{suffix}')
meta['exports']['nevan.glb']=sha(assets/'editor-outfits/nevan.glb')
shutil.copy2(candidate,current);(assets/'cait-current.json').write_text(json.dumps(meta,indent=2)+'\n');(game/'game.js').write_text(js);(game/'index.html').write_text(html)
print(json.dumps({'installed':sha(current),'backup':str(backup)}))
