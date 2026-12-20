"""Install the reviewed skirt correction without replacing concurrent game edits."""
import hashlib,json,re,shutil,time
from pathlib import Path
root=Path(__file__).resolve().parents[2];out=root/'artifacts/cait-interiors';game=Path('/data/data/com.termux/files/home/temp/cait-castle');assets=game/'assets'
report=json.loads((out/'validation.json').read_text());current=assets/'cait-current.glb';candidate=out/'cait-reviewed.glb';sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
assert sha(current)==report['previous_sha256'],'Game asset changed; rebuild correction before installing'
assert sha(candidate)==report['candidate_sha256']
assert not json.loads((out/'after/render-validation.json').read_text())['errors']
stamp=str(int(time.time()));backup=assets/f'cait-before-interior-fix-{stamp}.glb';shutil.copy2(current,backup)
meta=json.loads((assets/'cait-current.json').read_text());meta.update(output_sha256=sha(candidate),updated_at=stamp);meta['garment_interior_update']={'parts':report['parts'],'preserved':report['preserved'],'backup':backup.name}
js=(game/'game.js').read_text();html=(game/'index.html').read_text();js,n=re.subn(r'cait-current\.glb\?v=[^\x27\x22\s]+','cait-current.glb?v=interiors-'+stamp,js);assert n==1
html,n=re.subn(r'game\.js\?v=[^\x27\x22\s]+','game.js?v=interiors-'+stamp,html);assert n==1
shutil.copy2(candidate,current);(assets/'cait-current.json').write_text(json.dumps(meta,indent=2)+'\n');(game/'game.js').write_text(js);(game/'index.html').write_text(html)
print(json.dumps({'installed':sha(current),'backup':str(backup),'wardrobe':meta['wardrobe']}))
