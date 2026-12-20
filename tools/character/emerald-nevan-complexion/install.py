from pathlib import Path
import json,hashlib,shutil,os,sys
r=Path('artifacts/emerald-nevan-complexion');game=Path('/data/data/com.termux/files/home/temp/cait-castle');sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest();v=json.loads((r/'validation.json').read_text());assert sha(r/'emerald.glb')==v['sha256'];expected=json.loads((r/'expected.json').read_text())
for n,h in expected.items():assert sha(game/n)==h,'Concurrent change: '+n
if '--install' not in sys.argv:
 m=json.loads((game/'assets/cait-current.json').read_text());m['previousValidation']=m.get('validation');m.update(output_sha256=v['sha256'],validation=v,emeraldComplexion={'source':'nevan'});m['wardrobe']=sorted(set(m['wardrobe']+['emerald']));(r/'cait-current.json').write_text(json.dumps(m,indent=2));print('Manifest ready; backups already prepared')
else:
 assert json.loads((r/'cait-current.json').read_text())['output_sha256']==v['sha256']
 for n,src in [('assets/cait-current.glb','emerald.glb'),('assets/cait-current.json','cait-current.json'),('game.js','game.js'),('index.html','index.html')]:
  target=game/n;temp=target.with_name(target.name+'.emerald-complexion.tmp');assert not temp.exists();shutil.copy2(r/src,temp);assert sha(temp)==sha(r/src);os.replace(temp,target)
 result={n:sha(game/n) for n in expected};assert result['assets/cait-current.glb']==v['sha256'];(r/'installed.json').write_text(json.dumps(result,indent=2));print('Installed and verified Emerald complexion and fitted hair')
