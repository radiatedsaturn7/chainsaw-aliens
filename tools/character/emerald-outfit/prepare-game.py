from pathlib import Path
import hashlib,json,shutil,re
root=Path('artifacts/emerald-outfit');game=Path('/data/data/com.termux/files/home/temp/cait-castle');files=['assets/cait-current.glb','assets/cait-current.json','game.js','index.html'];sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
assert sha(root/'before.glb')==sha(game/files[0])
if True:
 (root/'expected.json').write_text(json.dumps({n:sha(game/n) for n in files}))
 for n in files:
  p=root/'install-backup'/n;p.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(game/n,p)
s=(game/'game.js').read_text();assert s.count("'ivory','nevan'].includes")==2
s=s.replace("'ivory','nevan'].includes","'ivory','nevan','emerald'].includes")
old='if(outfit)material.visible=outfit===selectedOutfit;'
assert s.count(old)==1;s=s.replace(old,old+"else if(material.name?.startsWith('Hair_'))material.visible=selectedOutfit!=='emerald';")
old='const bounds=new THREE.Box3().setFromObject(cait);'
assert s.count(old)==1;s=s.replace(old,"cait.updateMatrixWorld(true);const bounds=new THREE.Box3();cait.traverse(o=>{if(o.isMesh&&![].concat(o.material||[]).every(m=>m.userData?.wardrobe==='emerald'))bounds.union(new THREE.Box3().setFromObject(o));});")
s=re.sub(r'cait-current\.glb\?v=[^\x27\x22\s]+','cait-current.glb?v=emerald-gown-1',s);(root/'game.js').write_text(s)
s=(game/'index.html').read_text();assert '<option value="nevan">' in s;s=s.replace('</select>','<option value="emerald">Emerald · gilded gown &amp; curled updo</option></select>',1).replace('wardrobe-fitted-creases-2','emerald-gown-1');s=re.sub(r'game\.js\?v=[^\x27\x22\s]+','game.js?v=emerald-gown-1',s);(root/'index.html').write_text(s)
print('Prepared isolated outfit/hair selection and preserved character scale')
