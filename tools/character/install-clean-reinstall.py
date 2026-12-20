import hashlib,json,re,shutil,time,os
from pathlib import Path
root=Path(__file__).resolve().parents[2];out=root/'artifacts/cait-clean-reinstall';game=Path('/data/data/com.termux/files/home/temp/cait-castle');assets=game/'assets';sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
r=json.loads((out/'validation.json').read_text());render=json.loads((out/'render-validation.json').read_text());current=assets/'cait-current.glb';candidate=out/'cait-reviewed.glb'
assert sha(current)==r['previous_sha256'],'Installed model changed during verification'
assert sha(candidate)==r['candidate_sha256']==render['candidate_sha256'];assert not render['errors']
stamp=str(int(time.time()));backup=assets/('cait-before-clean-reinstall-'+stamp+'.glb');temp=assets/('cait-clean-install-'+stamp+'.tmp')
js=(game/'game.js').read_text();html=(game/'index.html').read_text()
js,n=re.subn(r'cait-current\.glb\?v=[^\x27\x22\s]+','cait-current.glb?v=clean-wardrobe-'+stamp,js);assert n==1
html,n=re.subn(r'game\.js\?v=[^\x27\x22\s]+','game.js?v=clean-wardrobe-'+stamp,html);assert n==1
# Atomic replacement retains a real backup without copying a 358 MB inode on a nearly full device.
shutil.copy2(current,backup);shutil.copy2(candidate,temp);assert sha(temp)==r['candidate_sha256'];os.replace(temp,current)
meta=json.loads((assets/'cait-current.json').read_text());meta['output_sha256']=sha(current);meta['updated_at']=stamp;meta['clean_reinstall']={**r,'backup':backup.name};(assets/'cait-current.json').write_text(json.dumps(meta,indent=2)+'\n');(game/'game.js').write_text(js);(game/'index.html').write_text(html)
assert sha(backup)==r['previous_sha256'];print(json.dumps({'installed':sha(current),'backup':str(backup),'outfits':len(r['outfits']),'size':current.stat().st_size}))
