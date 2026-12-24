from pathlib import Path
import json,struct,copy,hashlib
r=Path('artifacts/emerald-nevan-complexion');b=(r/'backup/assets/cait-current.glb').read_bytes();n=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+n]);original=copy.deepcopy(g)
materials={m.get('name'):m for m in g['materials']}
for target,source in [('Emerald_body','Nevan_body'),('Emerald_legs_and_feet','Nevan_legs')]:
 materials[target]['pbrMetallicRoughness']['baseColorFactor']=copy.deepcopy(materials[source]['pbrMetallicRoughness']['baseColorFactor'])
 assert {k:v for k,v in materials[target].items() if k not in ['name','extras']}=={k:v for k,v in materials[source].items() if k not in ['name','extras']}
variants=g['extensions']['KHR_materials_variants']['variants'];idx=len(variants);variants.append({'name':'emerald'})
for mesh in g['meshes']:
 for p in mesh['primitives']:
  for mapping in p.get('extensions',{}).get('KHR_materials_variants',{}).get('mappings',[]):
   if g['materials'][mapping['material']].get('name')=='Nevan_face':mapping['variants'].append(idx)
j=json.dumps(g,separators=(',',':')).encode();j+=b' '*((-len(j))%4);tail=b[20+n:];out=struct.pack('<5I',0x46546c67,2,20+len(j)+len(tail),len(j),0x4e4f534a)+j+tail;(r/'emerald.glb').write_bytes(out)
# All binary data and all material properties except the two skin factors stay identical.
assert out[20+len(j):]==b[20+n:]
check=copy.deepcopy(g)
for name in ['Emerald_body','Emerald_legs_and_feet']:
 i=next(i for i,m in enumerate(g['materials']) if m.get('name')==name);check['materials'][i]=original['materials'][i]
check['extensions']=original['extensions']
for a,z in zip(check['meshes'],original['meshes']):
 for p,q in zip(a['primitives'],z['primitives']):
  if 'extensions' in q:p['extensions']=q['extensions']
assert check==original
v={'sha256':hashlib.sha256(out).hexdigest(),'binary_unchanged':True,'other_materials_unchanged':True,'emerald_skin_matches_nevan':True,'face':'Nevan_face','variant':'emerald'};(r/'validation.json').write_text(json.dumps(v,indent=2))
s=(r/'backup/game.js').read_text();old="selectedOutfit==='nevan'?nevanFaceMaterial:originalFaceMaterial";assert s.count(old)==1;s=s.replace(old,"['nevan','emerald'].includes(selectedOutfit)?nevanFaceMaterial:originalFaceMaterial");s=s.replace('cait-current.glb?v=emerald-gown-1','cait-current.glb?v=emerald-nevan-complexion-1');(r/'game.js').write_text(s)
s=(r/'backup/index.html').read_text();assert 'emerald-gown-1' in s;(r/'index.html').write_text(s.replace('emerald-gown-1','emerald-nevan-complexion-1'))
m=json.loads((r/'backup/assets/cait-current.json').read_text());m['previousValidation']=m.get('validation');m.update(output_sha256=v['sha256'],validation=v,emeraldComplexion={'source':'nevan','skin':'exact match','makeup':'shared original Nevan face texture'});(r/'cait-current.json').write_text(json.dumps(m,indent=2))
for file in ['serve.py','check-switching.mjs']:
 s=Path('artifacts/emerald-outfit',file).read_text().replace('artifacts/emerald-outfit','artifacts/emerald-nevan-complexion').replace('8144','8145').replace("s.outfit==='nevan'?'Nevan_face'","['nevan','emerald'].includes(s.outfit)?'Nevan_face'").replace('isolated Nevan makeup','shared Emerald/Nevan makeup');(r/file).write_text(s)
print(json.dumps(v))
