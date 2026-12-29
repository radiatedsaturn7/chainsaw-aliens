"""Apply the generator's float32 collapsed-root filter to existing GLBs.
No textures, positions, UVs, skeletons or animation data are rewritten.
"""
from pathlib import Path
import json,struct
for path in Path('artifacts/head-likeness/final').glob('cait-*.glb'):
 raw=path.read_bytes();n=struct.unpack_from('<I',raw,12)[0];g=json.loads(raw[20:20+n]);binary=bytearray(raw[28+n:]);removed=0
 for mesh in g['meshes']:
  for p in mesh['primitives']:
   if not g['materials'][p['material']].get('name','').lower().startswith(('hairstrands','hair_')):continue
   a=g['accessors'][p['attributes']['POSITION']];v=g['bufferViews'][a['bufferView']];off=v.get('byteOffset',0)+a.get('byteOffset',0);stride=v.get('byteStride',12)
   pos=lambda i:struct.unpack_from('<3f',binary,off+i*stride)
   ia=g['accessors'][p['indices']];iv=g['bufferViews'][ia['bufferView']];io=iv.get('byteOffset',0)+ia.get('byteOffset',0);fmt={5123:'H',5125:'I'}[ia['componentType']];ids=struct.unpack_from('<'+fmt*ia['count'],binary,io);kept=[]
   for j in range(0,len(ids),3):
    aa,bb,cc=[pos(i) for i in ids[j:j+3]];u=[bb[k]-aa[k] for k in range(3)];v=[cc[k]-aa[k] for k in range(3)];cross=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
    if sum(q*q for q in cross)>=1e-20:kept.extend(ids[j:j+3])
    else:removed+=1
   if len(kept)!=len(ids):
    struct.pack_into('<'+fmt*len(kept),binary,io,*kept);ia['count']=len(kept)
    if 'min' in ia:ia['min']=[min(kept)]
    if 'max' in ia:ia['max']=[max(kept)]
 js=json.dumps(g,separators=(',',':')).encode();js+=b' '*((-len(js))%4)
 path.write_bytes(struct.pack('<III',0x46546c67,2,28+len(js)+len(binary))+struct.pack('<II',len(js),0x4e4f534a)+js+struct.pack('<II',len(binary),0x004e4942)+binary)
 print(path,removed,'collapsed hair triangles removed')
