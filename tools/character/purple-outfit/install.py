from pathlib import Path
import hashlib,json,shutil,os,sys
root=Path('artifacts/purple-outfit')
game=Path('/data/data/com.termux/files/home/temp/cait-castle')
def sha(p):
 h=hashlib.sha256()
 with p.open('rb') as f:
  for chunk in iter(lambda:f.read(1024*1024),b''):h.update(chunk)
 return h.hexdigest()
v=json.loads((root/'validation.json').read_text())
assert sha(root/'purple.glb')==v['sha256'],'Candidate changed after validation'
expected=json.loads((root/'expected.json').read_text())
for n,h in expected.items():assert sha(game/n)==h,'Concurrent change: '+n+'; refresh staged integration first'
if '--install' not in sys.argv:
 m=json.loads((game/'assets/cait-current.json').read_text())
 m['previousValidation']=m.get('validation')
 m.update(output_sha256=v['sha256'],validation=v,purple=json.loads((root/'report.json').read_text()))
 m['wardrobe']=sorted(set(m['wardrobe']+['purple']))
 (root/'cait-current.json').write_text(json.dumps(m,indent=2))
 print('Purple manifest prepared; candidate validated and live source hashes match.')
else:
 assert json.loads((root/'cait-current.json').read_text())['output_sha256']==v['sha256']
 files=[('assets/cait-current.glb','purple.glb'),('assets/cait-current.json','cait-current.json'),('game.js','game.js'),('index.html','index.html')]
 staged=[]
 for n,src in files:
  target=game/n;tmp=target.with_name(target.name+'.purple.tmp')
  assert not tmp.exists()
  shutil.copy2(root/src,tmp);assert sha(tmp)==sha(root/src)
  staged.append((target,tmp))
 for n,h in expected.items():assert sha(game/n)==h,'Concurrent change during staging: '+n
 for target,tmp in staged:os.replace(tmp,target)
 result={n:sha(game/n) for n in expected}
 assert result['assets/cait-current.glb']==v['sha256']
 (root/'installed.json').write_text(json.dumps(result,indent=2))
 print('Installed Purple outfit and selector; verified all output hashes.')
