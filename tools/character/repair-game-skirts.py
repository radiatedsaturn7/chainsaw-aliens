"""Patch only skirt surface attributes, retaining the live game's other assets."""
import json,struct,hashlib,copy,subprocess
from pathlib import Path
root=Path(__file__).resolve().parents[2];out=root/'artifacts/cait-skirts';path=Path('/data/data/com.termux/files/home/temp/cait-castle/assets/cait-current.glb')
b=path.read_bytes();n=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+n]);raw=bytearray(b[28+n:]);before=copy.deepcopy(g)
def read(i):
 a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];fmt={5126:'f',5125:'I',5123:'H',5121:'B'}[a['componentType']];size=struct.calcsize(fmt);width={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];stride=v.get('byteStride',size*width);start=v.get('byteOffset',0)+a.get('byteOffset',0)
 return [x for row in range(a['count']) for x in struct.unpack_from('<'+fmt*width,raw,start+row*stride)]
parts=[];refs=[]
for m in g['meshes']:
 for p in m['primitives']:
  mat=g['materials'][p['material']];name=mat.get('name','')
  if name in ['Nevan_skirt','Reporter2_skirt','Cheer_skirt','Casual_denim_skirt'] or name.startswith(('Cheer_hem_','Cheer_waist_stripe')):
   parts.append(dict(name=name,position=read(p['attributes']['POSITION']),normal=read(p['attributes']['NORMAL']),skinIndex=read(p['attributes']['JOINTS_0']),skinWeight=read(p['attributes']['WEIGHTS_0']),index=read(p['indices'])));refs.append(p)
(out/'surface-input.json').write_text(json.dumps(parts));subprocess.run(['node','tools/character/repair-skirt-surfaces.mjs'],cwd=root,check=True)
fixed=json.loads((out/'surface-output.json').read_text());report=[]
for p,original,part in zip(refs,parts,fixed):
 for field,semantic in [('position','POSITION'),('normal','NORMAL'),('skinIndex','JOINTS_0'),('skinWeight','WEIGHTS_0')]:
  values=part[field];assert len(values)==len(original[field]);a=copy.deepcopy(g['accessors'][p['attributes'][semantic]])
  while len(raw)%4:raw.append(0)
  fmt='H' if field=='skinIndex' else 'f';width=4 if field.startswith('skin') else 3;size=struct.calcsize(fmt);a['componentType']=5123 if field=='skinIndex' else 5126;offset=len(raw);raw.extend(struct.pack('<'+fmt*len(values),*values));a['bufferView']=len(g['bufferViews']);a.pop('byteOffset',None)
  g['bufferViews'].append({'buffer':0,'byteOffset':offset,'byteLength':len(values)*size,'target':34962})
  a['min']=[min(values[k::width]) for k in range(width)];a['max']=[max(values[k::width]) for k in range(width)]
  p['attributes'][semantic]=len(g['accessors']);g['accessors'].append(a)
 report.append({'name':part['name'],'maxMove':max(abs(a-b) for a,b in zip(part['position'],original['position']))})
for key in ['nodes','skins','animations','materials','textures','images']:assert g[key]==before[key]
assert raw[:len(b[28+n:])]==b[28+n:]
g['buffers']=[{'byteLength':len(raw)}];j=json.dumps(g,separators=(',',':')).encode();j+=b' '*((-len(j))%4);raw+=b'\0'*((-len(raw))%4)
result=struct.pack('<III',0x46546c67,2,28+len(j)+len(raw))+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(raw),0x004e4942)+raw
(out/'cait-reviewed.glb').write_bytes(result);report={'previous_sha256':hashlib.sha256(b).hexdigest(),'candidate_sha256':hashlib.sha256(result).hexdigest(),'parts':report,'preserved':'all other primitives, head, face, hair, rig, animations and materials'};(out/'validation.json').write_text(json.dumps(report,indent=2));print(json.dumps(report))
