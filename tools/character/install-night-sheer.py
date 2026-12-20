"""Install only the reviewed sheer-robe update, retaining all game changes."""
import hashlib,json,re,shutil,time
from pathlib import Path
root=Path(__file__).resolve().parents[2];out=root/'artifacts/cait-night-sheer';game=Path('/data/data/com.termux/files/home/temp/cait-castle');assets=game/'assets'
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
report=json.loads((out/'validation.json').read_text());current=assets/'cait-current.glb';candidate=out/'cait-reviewed.glb'
assert sha(current)==report['previous_sha256'],'Game model changed; rebuild review first'
assert sha(candidate)==report['candidate_sha256']
assert not json.loads((out/'render-validation.json').read_text())['errors']
js=(game/'game.js').read_text();html=(game/'index.html').read_text();stamp=str(int(time.time()))
old='o.castShadow=true;for(const m of materials)'
new="o.castShadow=!materials.every(m=>m.name?.startsWith('Nightgown_robe')||m.name?.startsWith('Night3_robe'));for(const m of materials)"
assert js.count(old)==1 or js.count(new)==1;js=js.replace(old,new)
js,n=re.subn(r'cait-current\.glb\?v=[^\x27\x22\s]+','cait-current.glb?v=night-sheer-'+stamp,js);assert n==1
html,n=re.subn(r'game\.js\?v=[^\x27\x22\s]+','game.js?v=night-sheer-'+stamp,html);assert n==1
backup=assets/('cait-before-night-sheer-'+stamp+'.glb');shutil.copy2(current,backup)
meta=json.loads((assets/'cait-current.json').read_text());meta['output_sha256']=sha(candidate);meta['updated_at']=stamp;meta['night_sheer_update']={'outfits':['nightgown','night3'],'opacity':report['opacity'],'backup':backup.name,'preserved':report['preserved']}
for name in ['nightgown','night3']:
 for folder in [assets/'editor-outfits',root/'artifacts/cait-fit-update/editor-outfits']:shutil.copy2(out/f'{name}.glb',folder/f'{name}.glb')
 meta['exports'][name+'.glb']=sha(out/f'{name}.glb')
shutil.copy2(candidate,current);(assets/'cait-current.json').write_text(json.dumps(meta,indent=2)+'\n');(game/'game.js').write_text(js);(game/'index.html').write_text(html)
print(json.dumps({'installed':sha(current),'backup':str(backup),'opacity':report['opacity']}))
