"""Patch only skirt surface attributes, retaining the live game's other assets."""
import json,struct,hashlib,copy,subprocess
from pathlib import Path
root=Path(__file__).resolve().parents[2];out=root/'artifacts/cait-interiors';path=Path('/data/data/com.termux/files/home/temp/cait-castle/assets/cait-current.glb')
b=path.read_bytes();n=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+n]);raw=bytearray(b[28+n:]);before=copy.deepcopy(g)
def read(i):
 a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];fmt={5126:'f',5125:'I',5123:'H',5121:'B'}[a['componentType']];size=struct.calcsize(fmt);width={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];stride=v.get('byteStride',size*width);start=v.get('byteOffset',0)+a.get('byteOffset',0)
 return [x for row in range(a['count']) for x in struct.unpack_from('<'+fmt*width,raw,start+row*stride)]
parts=[];refs=[]
for m in g['meshes']:
 for p in m['primitives']:
  mat=g['materials'][p['material']];name=mat.get('name','')
  if name in ['Nevan_skirt','Reporter2_skirt','Cheer_skirt','Casual_denim_skirt']:
   parts.append(dict(name=name,material=p['material'],wardrobe=mat['extras']['wardrobe'],position=read(p['attributes']['POSITION']),normal=read(p['attributes']['NORMAL']),uv=read(p['attributes']['TEXCOORD_0']),skinIndex=read(p['attributes']['JOINTS_0']),skinWeight=read(p['attributes']['WEIGHTS_0']),index=read(p['indices'])));refs.append(m)
legs=[]
for mesh in g['meshes']:
 for p in mesh['primitives']:
  mat=g['materials'][p['material']];name=mat.get('name');wardrobe=mat.get('extras',{}).get('wardrobe')
  if (name in ['Nevan_legs','Reporter2_legs'] or name=='Casual_exposed_legs' and wardrobe in ['casual3','casual4']):legs.append({'name':name,'wardrobe':wardrobe,'material':p['material'],'bottom':min(read(p['attributes']['POSITION'])[1::3])})
(out/'legs-input.json').write_text(json.dumps(legs))
(out/'surface-input.json').write_text(json.dumps(parts));subprocess.run(['node','tools/character/build-interiors.mjs'],cwd=root,check=True)
fixed=json.loads((out/'surface-output.json').read_text());report=[]
target=refs[0];jointNames=[g['nodes'][i]['name'] for i in g['skins'][0]['joints']]
def accessor(values,width,integer=False,index=False):
 while len(raw)%4:raw.append(0)
 fmt='I' if index else 'H' if integer else 'f';size=struct.calcsize(fmt);offset=len(raw);raw.extend(struct.pack('<'+fmt*len(values),*values));v=len(g['bufferViews']);g['bufferViews'].append({'buffer':0,'byteOffset':offset,'byteLength':len(values)*size,'target':34963 if index else 34962});a={'bufferView':v,'componentType':5125 if index else 5123 if integer else 5126,'count':len(values)//width,'type':{1:'SCALAR',2:'VEC2',3:'VEC3',4:'VEC4'}[width],'min':[min(values[k::width]) for k in range(width)],'max':[max(values[k::width]) for k in range(width)]};i=len(g['accessors']);g['accessors'].append(a);return i
for part in fixed:
 if 'boneNames' in part:part['skinIndex']=[jointNames.index(part['boneNames'][i]) for i in part['skinIndex']]
 if part.get('replace'):
  for m in g['meshes']:m['primitives']=[p for p in m['primitives'] if not (g['materials'][p['material']].get('name')==part['replace'] and g['materials'][p['material']].get('extras',{}).get('wardrobe')==part['wardrobe'])]
 mat=copy.deepcopy(g['materials'][part['material']]);mat['name']=part['name'];mat.setdefault('extras',{})['wardrobe']=part['wardrobe']
 if part.get('lining'):mat['doubleSided']=False
 mi=len(g['materials']);g['materials'].append(mat)
 attrs={semantic:accessor(part[field],width,field=='skinIndex') for field,semantic,width in [('position','POSITION',3),('normal','NORMAL',3),('uv','TEXCOORD_0',2),('skinIndex','JOINTS_0',4),('skinWeight','WEIGHTS_0',4)]}
 target['primitives'].append({'attributes':attrs,'indices':accessor(part['index'],1,index=True),'material':mi,'mode':4});report.append(part['name'])
for key in ['nodes','skins','animations','textures','images']:assert g[key]==before[key]
assert g['materials'][:len(before['materials'])]==before['materials']
assert raw[:len(b[28+n:])]==b[28+n:]
g['buffers']=[{'byteLength':len(raw)}];j=json.dumps(g,separators=(',',':')).encode();j+=b' '*((-len(j))%4);raw+=b'\0'*((-len(raw))%4)
result=struct.pack('<III',0x46546c67,2,28+len(j)+len(raw))+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(raw),0x004e4942)+raw
(out/'cait-reviewed.glb').write_bytes(result);report={'previous_sha256':hashlib.sha256(b).hexdigest(),'candidate_sha256':hashlib.sha256(result).hexdigest(),'parts':report,'preserved':'existing outer garments, head, face, hair, rig, animations and materials'};(out/'validation.json').write_text(json.dumps(report,indent=2));print(json.dumps(report))
