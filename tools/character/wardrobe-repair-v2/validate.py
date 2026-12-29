from pathlib import Path
import json,struct,hashlib,math
root=Path('artifacts/caits-wardrobe-repair-2')
def load(p):
 b=p.read_bytes();n=struct.unpack_from('<I',b,12)[0];assert struct.unpack_from('<I',b,8)[0]==len(b);return json.loads(b[20:20+n]),b[28+n:]
def accessor(g,b,i):
 a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];fmt={5126:'f',5125:'I',5123:'H',5121:'B'}[a['componentType']];size=struct.calcsize(fmt)*n;off=v.get('byteOffset',0)+a.get('byteOffset',0);return b''.join(b[off+k*v.get('byteStride',size):off+k*v.get('byteStride',size)+size] for k in range(a['count']))
def primitives(g):return {(g['materials'][p['material']].get('name',''),g['materials'][p['material']].get('extras',{}).get('wardrobe')):p for m in g['meshes'] for p in m['primitives']}
a,ab=load(Path('artifacts/caits-castle-lod-repair/original-full.glb'));b,bb=load(root/'with-nevan.glb');pa,pb=primitives(a),primitives(b);changed=set(json.loads((root/'repair-report.json').read_text())['changed']);assert not any('Nevan_' in n for n,w in pa)
for key in ['nodes','skins','animations','scenes','scene']:assert a.get(key)==b.get(key),key
for key,p in pa.items():
 if key[0] in changed:continue
 q=pb[key];assert p['attributes']==q['attributes'] and p['indices']==q['indices'],key
 for attr,i in p['attributes'].items():assert accessor(a,ab,i)==accessor(b,bb,q['attributes'][attr]),(key,attr)
assert pa[('Classic_body_face',None)]['attributes']==pb[('Classic_body_face',None)]['attributes']
for i,m in enumerate(a['materials']):
 if m.get('pbrMetallicRoughness',{}).get('baseColorTexture',{}).get('index')==32:continue
 copy=json.loads(json.dumps(b['materials'][i]));copy.get('extras',{}).pop('surfaceDepthWrite',None);assert m==copy,m.get('name')
for i,img in enumerate(a['images']):
 av=a['bufferViews'][img['bufferView']];bv=b['bufferViews'][b['images'][i]['bufferView']];assert ab[av.get('byteOffset',0):av.get('byteOffset',0)+av['byteLength']]==bb[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']]
c,cb=load(root/'candidate.glb');pc=primitives(c)
assert c['materials']==b['materials'][:len(c['materials'])], 'Nevan build is stale relative to repaired base materials'
for key,p in pc.items():
 q=pb[key]
 for attr,i in p['attributes'].items():assert accessor(c,cb,i)==accessor(b,bb,q['attributes'][attr]),('stale base',key,attr)
 assert accessor(c,cb,p['indices'])==accessor(b,bb,q['indices']),('stale base',key,'indices')
counts={};max_joint=len(b['skins'][0]['joints'])-1
for (name,wardrobe),p in pb.items():
 v=b['accessors'][p['attributes']['POSITION']]['count'];ix=accessor(b,bb,p['indices']);fmt={5125:'I',5123:'H',5121:'B'}[b['accessors'][p['indices']]['componentType']];ind=[x[0] for x in struct.iter_unpack('<'+fmt,ix)];assert ind and len(ind)%3==0 and min(ind)>=0 and max(ind)<v,name
 counts[wardrobe or 'shared']=counts.get(wardrobe or 'shared',0)+len(ind)//3
 for k,i in p['attributes'].items():
  assert b['accessors'][i]['count']==v,(name,k)
  if b['accessors'][i]['componentType']==5126:assert all(math.isfinite(x[0]) for x in struct.iter_unpack('<f',accessor(b,bb,i))),(name,k)
 if name.startswith('Nevan_'):
  ws=[x[0] for x in struct.iter_unpack('<f',accessor(b,bb,p['attributes']['WEIGHTS_0']))];assert all(abs(sum(ws[i:i+4])-1)<1e-5 for i in range(0,len(ws),4)),name
  js=[x[0] for x in struct.iter_unpack('<H',accessor(b,bb,p['attributes']['JOINTS_0']))];assert min(js)>=0 and max(js)<=max_joint,name
result={'outfits':len(counts)-1,'fullDetailTriangles':counts,'originalFaceGeometryPreserved':True,'originalMaterialsAndImagesPreservedExceptDenimMap':True,'rigAndAnimationPreserved':True,'sha256':hashlib.sha256((root/'with-nevan.glb').read_bytes()).hexdigest()};(root/'validation.json').write_text(json.dumps(result,indent=2));print(json.dumps(result))
