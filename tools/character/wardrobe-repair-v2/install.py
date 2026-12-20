from pathlib import Path
import json,hashlib,shutil,os,sys
root=Path('artifacts/caits-wardrobe-repair-2').resolve();game=Path('/data/data/com.termux/files/home/temp/cait-castle');sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest();stage=root/'install';stage.mkdir(exist_ok=True)
validation=json.loads((root/'validation.json').read_text());assert sha(root/'with-nevan.glb')==validation['sha256'],'Unvalidated asset'
files=['assets/cait-current.glb','assets/cait-current.json','game.js','index.html']
if '--install' not in sys.argv:
 expected={n:sha(game/n) for n in files};assert expected[files[0]]=='8d6ddf297f2cbf9b1a39822d6daa7f973780a68eeefb4422292c82e32735f08d','Game changed since full-detail restoration'
 (stage/'expected.json').write_text(json.dumps(expected))
 for n in files:
  p=stage/'backup'/n;p.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(game/n,p)
 meta=json.loads((game/files[1]).read_text());meta['pipeline']='Repaired full-detail wardrobe with isolated Nevan makeup variant';meta['output_sha256']=validation['sha256'];meta['wardrobe']=sorted(set(meta['wardrobe']+['nevan']));meta['wardrobeRepair']=json.loads((root/'repair-report.json').read_text());meta['validation']=validation;meta['nevan']=json.loads((root/'nevan-report.json').read_text());meta['source_exports']=meta.pop('exports',{});(stage/'cait-current.json').write_text(json.dumps(meta,indent=2));print('Prepared 24-outfit full-detail installation, game patch, manifest and backups.')
else:
 for n,h in json.loads((stage/'expected.json').read_text()).items():assert sha(game/n)==h,'Concurrent change: '+n
 mapping={files[0]:root/'with-nevan.glb',files[1]:stage/'cait-current.json','game.js':root/'game.js','index.html':root/'index.html'}
 assert json.loads(mapping[files[1]].read_text())['output_sha256']==validation['sha256']
 for n,p in mapping.items():
  target=game/n;tmp=target.with_name(target.name+'.wardrobe.tmp');assert not tmp.exists();shutil.copy2(p,tmp);assert sha(tmp)==sha(p);os.replace(tmp,target)
 result={n:sha(game/n) for n in files};(stage/'installed.json').write_text(json.dumps(result,indent=2));print('Installed repaired full-detail wardrobe and new Nevan outfit; original faces preserved.')
