from pathlib import Path
import struct,json,hashlib,sys,os
root=Path(os.environ.get("CHARACTER_CAPTURE_ROOT","artifacts/render-fidelity"))
files={'baseline':root/'baseline/cait-benchmark-chainsaw.glb','native':root/'final/cait-native.glb','engine':Path('src/ui/characterStudio/benchmark/cait-benchmark-chainsaw.glb')}
report={}
for name,path in files.items():
 b=path.read_bytes();n=struct.unpack_from('<I',b,12)[0];d=json.loads(b[20:20+n]);start=20+n+8;images=[]
 for i,im in enumerate(d.get('images',[])):
  v=d['bufferViews'][im['bufferView']];data=b[start+v.get('byteOffset',0):start+v.get('byteOffset',0)+v['byteLength']];dims=struct.unpack_from('>II',data,16) if data[:8]==b'\x89PNG\r\n\x1a\n' else (None,None)
  images.append({'index':i,'width':dims[0],'height':dims[1],'bytes':len(data),'sha256':hashlib.sha256(data).hexdigest()})
 report[name]={'bytes':len(b),'triangles':sum(d['accessors'][p['indices']]['count']//3 for m in d.get('meshes',[]) for p in m['primitives']),'drawCalls':sum(len(m['primitives']) for m in d.get('meshes',[])),'materialCount':len(d.get('materials',[])),'images':images,'rgba8WithMipmapsMiB':sum(i['width']*i['height']*4*4/3 for i in images if i['width'])/2**20,'materials':[{'name':m.get('name'),'baseColorTexture':m.get('pbrMetallicRoughness',{}).get('baseColorTexture'),'normalTexture':m.get('normalTexture'),'metallicRoughnessTexture':m.get('pbrMetallicRoughness',{}).get('metallicRoughnessTexture')}for m in d.get('materials',[])],'note':'Uncompressed RGBA8 image storage plus full mip chain; estimate excludes geometry, render targets, CPU images and driver overhead. PNG size is not GPU memory.'}
Path(sys.argv[1] if len(sys.argv)>1 else 'artifacts/render-fidelity/texture-export-audit.json').write_text(json.dumps(report,indent=2))
for name,r in report.items():print(name,len(r['images']),round(r['bytes']/2**20,2),'MiB GLB',round(r['rgba8WithMipmapsMiB'],1),'MiB textures')
