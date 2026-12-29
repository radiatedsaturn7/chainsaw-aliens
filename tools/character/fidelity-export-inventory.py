"""Inventory actual embedded GLB maps, sampler/channel contracts and UV density."""
import struct,json,hashlib,math,sys
from pathlib import Path
root=Path(sys.argv[1] if len(sys.argv)>1 else 'artifacts/fidelity-calibration/baseline')
report={}
for label in ['native','production']:
 path=root/f'cait-{label}.glb'
 if not path.exists():continue
 b=path.read_bytes();n=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+n]);base=28+n;images=[]
 for i,im in enumerate(g.get('images',[])):
  v=g['bufferViews'][im['bufferView']];raw=b[base+v.get('byteOffset',0):base+v.get('byteOffset',0)+v['byteLength']];dims=struct.unpack_from('>II',raw,16) if raw.startswith(b'\x89PNG') else [None,None]
  images.append({'index':i,'resolution':dims,'encoding':im.get('mimeType'),'bytes':len(raw),'sha256':hashlib.sha256(raw).hexdigest()})
 rows=[]
 for i,m in enumerate(g.get('materials',[])):
  p=m.get('pbrMetallicRoughness',{});slots={'baseColor':p.get('baseColorTexture'),'normal':m.get('normalTexture'),'metallicRoughness':p.get('metallicRoughnessTexture'),'occlusion':m.get('occlusionTexture')}
  for slot,ref in slots.items():
   if not ref:continue
   t=g['textures'][ref['index']];image=images[t['source']];sampler=g.get('samplers',[])[t['sampler']] if 'sampler'in t else {};rows.append({'material':m.get('name'),'slot':slot,'image':t['source'],'resolution':image['resolution'],'uvSet':ref.get('texCoord',0),'channel':{'baseColor':'RGBA sRGB color / linear alpha','normal':'RGB linear tangent normal','metallicRoughness':'G roughness, B metallic (linear)','occlusion':'R linear'}[slot],'sampler':sampler,'mipmaps':sampler.get('minFilter',9987) in [9984,9985,9986,9987],'textureTransform':ref.get('extensions',{}).get('KHR_texture_transform'),'meshes':[mesh.get('name',str(j)) for j,mesh in enumerate(g.get('meshes',[])) if any(pr.get('material')==i for pr in mesh['primitives'])]})
 duplicates={}
 for im in images:duplicates.setdefault(im['sha256'],[]).append(im['index'])
 report[label]={'file':str(path),'bytes':len(b),'triangles':sum(g['accessors'][p['indices']]['count']//3 for m in g.get('meshes',[]) for p in m['primitives']),'drawCalls':sum(len(m['primitives']) for m in g.get('meshes',[])),'materials':len(g.get('materials',[])),'images':images,'maps':rows,'identicalEncodedImages':[v for v in duplicates.values() if len(v)>1],'textureMiB_RGBA8_mips':sum(im['resolution'][0]*im['resolution'][1]*16/3 for im in images if im['resolution'][0])/2**20,'skins':[{'jointCount':len(s['joints']),'root':g['nodes'][s['skeleton']]['name']}for s in g.get('skins',[])],'notes':['PNG/JPEG are disk encodings, not GPU block compression. Mips generated on load, not embedded.','Map assignments survive as standard glTF slots. Native KHR specular/transmission may differ from production fallback. Visual reimport checks are separate.']}
(root/'export-texture-inventory.json').write_text(json.dumps(report,indent=2))
for k,v in report.items():print(k,v['triangles'],v['drawCalls'],len(v['images']),round(v['textureMiB_RGBA8_mips'],1),'MiB','duplicates',v['identicalEncodedImages'])
