"""Recolor only Nevan's torso; retain all geometry and other materials byte-for-byte."""
from pathlib import Path
import json,struct,hashlib,copy
root=Path(__file__).resolve().parents[2];out=root/'artifacts/cait-nevan-skin-tone';color=json.loads((out/'color.json').read_text())['color'];srgb=[int(color[i:i+2],16)/255 for i in [1,3,5]];linear=[v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in srgb]
def recolor(path,dest):
 b=path.read_bytes();n=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+n]);original=copy.deepcopy(g);binary=b[20+n:];used={p['material'] for mesh in g['meshes'] for p in mesh['primitives']};selected=[m for i,m in enumerate(g['materials']) if i in used and m.get('name')=='Nevan_bodice'];assert len(selected)==1
 selected[0]['pbrMetallicRoughness']['baseColorFactor']=linear+[1]
 check=copy.deepcopy(g)
 for i,m in enumerate(original['materials']):
  if m.get('name')=='Nevan_bodice':check['materials'][i]=m
 assert check==original
 j=json.dumps(g,separators=(',',':')).encode();j+=b' '*((-len(j))%4);result=struct.pack('<III',0x46546c67,2,20+len(j)+len(binary))+struct.pack('<II',len(j),0x4e4f534a)+j+binary;dest.write_bytes(result)
 return hashlib.sha256(b).hexdigest(),hashlib.sha256(result).hexdigest()
old,new=recolor(Path('/data/data/com.termux/files/home/temp/cait-castle/assets/cait-current.glb'),out/'cait-reviewed.glb')
(out/'validation.json').write_text(json.dumps({'previous_sha256':old,'candidate_sha256':new,'preserved':'all geometry and materials except the Nevan torso base color; black gloves and skirt unchanged'},indent=2))
export=root/'artifacts/cait-fit-update/editor-outfits/nevan.glb';recolor(export,export)
p=export.with_suffix('.json');d=json.loads(p.read_text())
for m in d:
 if m['name']=='Nevan_bodice':m['color']=color[1:]
p.write_text(json.dumps(d,indent=2))
p=root/'src/ui/characterStudio/assets/character.json';d=json.loads(p.read_text())
for m in d['meshes']:
 if m['name']=='Nevan_bodice':m['material']='nevanSkinTone'
p.write_text(json.dumps(d,separators=(',',':')))
for rel in ['presets/cait.json','benchmark/candidate.json']:
 p=root/'src/ui/characterStudio'/rel;d=json.loads(p.read_text());d['materialTemplates']['nevanSkinTone']='metal';d['materialOverrides']['nevanSkinTone']={'color':color,'roughness':.72,'metalness':0,'doubleSided':True};p.write_text(json.dumps(d,indent=2)+'\n')
p=root/'tools/character/nevan-outfit/build.mjs';s=p.read_text().replace("'bodice','nevanVelvet'","'bodice','nevanSkinTone'").replace("[['nevanVelvet'", "[['nevanSkinTone','"+color+"',.72],['nevanVelvet'");p.write_text(s)
print(json.dumps({'color':color,'candidate_sha256':new}))
