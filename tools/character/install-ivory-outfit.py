import hashlib,json,re,shutil,time
from pathlib import Path
root=Path(__file__).resolve().parents[2];out=root/'artifacts/cait-ivory-outfit';game=Path('/data/data/com.termux/files/home/temp/cait-castle');assets=game/'assets';sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
r=json.loads((out/'validation.json').read_text());render=json.loads((out/'render-validation.json').read_text());current=assets/'cait-current.glb';candidate=out/'cait-reviewed.glb'
assert sha(current)==r['previous_sha256'];assert sha(candidate)==r['candidate_sha256']==render['candidate_sha256'];assert not render['errors']
backup=assets/('cait-before-ivory-chest-v2-'+str(int(time.time()))+'.glb')
stamp=str(int(time.time()));js=(game/'game.js').read_text();html=(game/'index.html').read_text()
assert js.count("'floral']")==2
js=js.replace("'floral']","'floral','ivory']")
assert '<option value="ivory">' not in html
html=html.replace('<option value="floral">','<option value="ivory">Ivory · Jacket &amp; boots</option><option value="floral">')
js,n=re.subn(r'cait-current\.glb\?v=[^\x27\x22\s]+','cait-current.glb?v=ivory-chest-v2-'+stamp,js);assert n==1
html,n=re.subn(r'game\.js\?v=[^\x27\x22\s]+','game.js?v=ivory-chest-v2-'+stamp,html);assert n==1
meta=json.loads((assets/'cait-current.json').read_text());meta['output_sha256']=sha(candidate);meta['updated_at']=stamp;meta['ivory_chest_refit_v2']={'backup':backup.name,'changes':r['changes'],'added':r['added'],'preserved':r['preserved']}
shutil.copy2(current,backup);assert sha(backup)==r['previous_sha256'];shutil.copy2(candidate,current);(assets/'cait-current.json').write_text(json.dumps(meta,indent=2)+'\n');(game/'game.js').write_text(js);(game/'index.html').write_text(html)
assert sha(current)==r['candidate_sha256'];print(json.dumps({'installed':sha(current),'backup':str(backup),'outfit':'ivory'}))
