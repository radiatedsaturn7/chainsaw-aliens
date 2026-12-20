"""Append sampled dialogue tracks to an existing GLB, retaining all asset bytes.

No mesh/material re-export: all original buffer bytes and existing animations
remain intact. Inputs are Three AnimationClip JSON and the matching named rig.
"""
import argparse,json,struct,hashlib
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('--model',required=True);p.add_argument('--clips',required=True);p.add_argument('--output',required=True);a=p.parse_args()
source=Path(a.model).read_bytes();assert source[:4]==b'glTF'
jlen=struct.unpack_from('<I',source,12)[0];doc=json.loads(source[20:20+jlen]);start=20+jlen
blen,kind=struct.unpack_from('<II',source,start);assert kind==0x004e4942
binary=bytearray(source[start+8:start+8+blen]);original=bytes(binary)
protected={k:json.dumps(doc.get(k),sort_keys=True) for k in ['meshes','materials','textures','images','skins','nodes']}
clips=json.loads(Path(a.clips).read_text());names={c['name'] for c in clips};assert len(names)==10
assert all(n.startswith('dialogue_') for n in names)
assert not names.intersection(c['name'] for c in doc.get('animations',[])), 'Dialogue already installed; use original backup'
nodes={n['name']:i for i,n in enumerate(doc['nodes']) if 'name' in n}
def accessor(values,size):
 while len(binary)%4:binary.append(0)
 offset=len(binary);binary.extend(struct.pack('<'+'f'*len(values),*values));view=len(doc['bufferViews'])
 doc['bufferViews'].append(dict(buffer=0,byteOffset=offset,byteLength=len(values)*4))
 ac=dict(bufferView=view,componentType=5126,count=len(values)//size,type={1:'SCALAR',3:'VEC3',4:'VEC4'}[size])
 if size==1:ac.update(min=[min(values)],max=[max(values)])
 idx=len(doc['accessors']);doc['accessors'].append(ac);return idx
library=json.loads(Path('src/ui/characterStudio/animations/dialogue-library.json').read_text())
for clip in clips:
 spec=next(c for c in library['clips'] if c['name']==clip['name'])
 animation=dict(name=clip['name'],channels=[],samplers=[],extras=dict(loop=spec['loop'],phases=spec['phases'],independentChannels=True,layer='body; facial/gaze/lip-sync independent'))
 times_cache={}
 for track in clip['tracks']:
  bone,prop=track['name'].rsplit('.',1);assert bone in nodes
  size,path={'quaternion':(4,'rotation'),'position':(3,'translation')}[prop]
  times,values=track['times'],track['values'];assert len(values)==len(times)*size
  if all(abs(v-values[i%size])<1e-8 for i,v in enumerate(values)):
   times=[times[0],times[-1]];values=values[:size]*2
  key=tuple(times)
  if key not in times_cache:times_cache[key]=accessor(times,1)
  sampler=len(animation['samplers']);animation['samplers'].append(dict(input=times_cache[key],output=accessor(values,size),interpolation='LINEAR'))
  animation['channels'].append(dict(sampler=sampler,target=dict(node=nodes[bone],path=path)))
 doc.setdefault('animations',[]).append(animation)
assert bytes(binary[:len(original)])==original
for k,v in protected.items():assert json.dumps(doc.get(k),sort_keys=True)==v
while len(binary)%4:binary.append(0)
doc['buffers'][0]['byteLength']=len(binary)
j=json.dumps(doc,separators=(',',':')).encode();j+=b' '*((-len(j))%4)
out=struct.pack('<III',0x46546c67,2,28+len(j)+len(binary))+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(binary),0x004e4942)+binary
Path(a.output).write_bytes(out)
print(json.dumps(dict(output=a.output,bytes=len(out),addedBytes=len(out)-len(source),clips=[c['name'] for c in doc['animations']],originalBufferUnchanged=True,geometryUVMaterialsRigUnchanged=True,sha256=hashlib.sha256(out).hexdigest()),indent=2))
