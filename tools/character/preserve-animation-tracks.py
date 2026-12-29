"""Retain exact animation samples when refreshing a GLB's material export."""
import json,struct,copy,sys
from pathlib import Path
source,target=map(Path,sys.argv[1:3])
def load(path):
 raw=path.read_bytes();n=struct.unpack_from('<I',raw,12)[0];return json.loads(raw[20:20+n]),bytearray(raw[28+n:])
a,ab=load(source);b,bb=load(target);nodeByName={n.get('name'):i for i,n in enumerate(b['nodes'])};converted={}
for anim in a['animations']:
 for sampler in anim['samplers']:
  for key in ['input','output']:
   i=sampler[key]
   if i in converted:continue
   ac=copy.deepcopy(a['accessors'][i]);view=a['bufferViews'][ac['bufferView']];start=view.get('byteOffset',0);data=ab[start:start+view['byteLength']]
   bb.extend(b'\0'*(-len(bb)%4));newview=copy.deepcopy(view);newview.update(buffer=0,byteOffset=len(bb));b['bufferViews'].append(newview);bb.extend(data);ac['bufferView']=len(b['bufferViews'])-1;converted[i]=len(b['accessors']);b['accessors'].append(ac)
b['animations']=copy.deepcopy(a['animations'])
for anim in b['animations']:
 for sampler in anim['samplers']:
  for key in ['input','output']:sampler[key]=converted[sampler[key]]
 for channel in anim['channels']:channel['target']['node']=nodeByName[a['nodes'][channel['target']['node']]['name']]
bb.extend(b'\0'*(-len(bb)%4));b['buffers'][0]['byteLength']=len(bb);j=json.dumps(b,separators=(',',':')).encode();j+=b' '*(-len(j)%4);target.write_bytes(struct.pack('<III',0x46546c67,2,28+len(j)+len(bb))+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(bb),0x004e4942)+bb)
print('Preserved',len(b['animations']),'original clips')
