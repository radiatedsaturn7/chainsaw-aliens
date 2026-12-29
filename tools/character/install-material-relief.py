"""Install only the reviewed material-relief GLB, backing up the restored model."""
import hashlib,json,re,shutil,time
from pathlib import Path
root=Path(__file__).resolve().parents[2];out=root/'artifacts/cait-material-relief';game=Path('/data/data/com.termux/files/home/temp/cait-castle');assets=game/'assets'
r=json.loads((out/'validation.json').read_text());render=json.loads((out/'render-validation.json').read_text());current=assets/'cait-current.glb';candidate=out/'cait-reviewed.glb';sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
assert sha(current)==r['previous_sha256'],'Installed model changed since baking'
assert sha(candidate)==r['candidate_sha256']==render['candidate_sha256']
assert not render['errors']
stamp=str(int(time.time()));js=(game/'game.js').read_text();html=(game/'index.html').read_text()
js,n=re.subn(r'cait-current\.glb\?v=[^\x27\x22\s]+','cait-current.glb?v=material-relief-'+stamp,js);assert n==1
html,n=re.subn(r'game\.js\?v=[^\x27\x22\s]+','game.js?v=material-relief-'+stamp,html);assert n==1
backup=assets/('cait-before-material-relief-'+stamp+'.glb');shutil.copy2(current,backup)
meta=json.loads((assets/'cait-current.json').read_text());meta['output_sha256']=sha(candidate);meta['updated_at']=stamp;meta['material_relief']={'backup':backup.name,'changes':r['changes'],'preserved':r['preserved'],'source':'restored installed model; no editor geometry re-export'}
shutil.copy2(candidate,current);(assets/'cait-current.json').write_text(json.dumps(meta,indent=2)+'\n');(game/'game.js').write_text(js);(game/'index.html').write_text(html)
assert sha(current)==r['candidate_sha256'];print(json.dumps({'installed':sha(current),'backup':str(backup)}))
