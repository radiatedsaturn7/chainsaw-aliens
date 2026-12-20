from pathlib import Path
import json,struct,zlib,hashlib,zipfile,subprocess,re
root=Path('artifacts/cait-texture-authoring-kit');data=json.loads((root/'mesh-data.json').read_text());components=sorted(set(m['component'] for m in data['meshes']));assert len(components)==10
excluded={'uv-drawing-data.json','export.log','draw.log','full-uv.log','polish.log','manifest.json','validation.json'}
files=[p for p in root.rglob('*') if p.is_file() and p.name not in excluded]
pngCount=0
for p in files:
 if p.suffix!='.png':continue
 raw=p.read_bytes();assert raw[:8]==b'\x89PNG\r\n\x1a\n',p;w,h=struct.unpack_from('>II',raw,16)
 if '2048' in p.name:assert (w,h)==(2048,2048),(p,w,h)
 if p.parent.name=='renders':assert (w,h)==(1024,1024)
 pos=8
 while pos<len(raw):
  n=struct.unpack_from('>I',raw,pos)[0];chunk=raw[pos+4:pos+8+n];crc=struct.unpack_from('>I',raw,pos+8+n)[0];assert zlib.crc32(chunk)&0xffffffff==crc,p;pos+=n+12
 assert pos==len(raw);pngCount+=1
for c in components:
 for f in ['UV_Wireframe_2048.png','UV_Island_IDs_2048.png','uv_Full_Extents.json','materials.json','README.txt']+[f'renders/{v}.png' for v in ['front','rear','side']]:assert (root/c/f).exists(),(c,f)
for m in data['materials']:
 doc=json.loads((root/'materials'/m['id']/'material.json').read_text())
 for slot,item in doc['exports'].items():
  for k in ['source','extractedChannel','alpha','textureGuide']:
   if item[k]:assert (root/'materials'/m['id']/item[k]).exists()
for target in re.findall(r'(?:href|src)="([^"]+)"',(root/'index.html').read_text()):assert (root/target).exists(),target
for m in data['meshes']:
 n=len(m['attributes']['position']['array'])//3;assert all(0<=i<n for i in m['index']);assert len(m['index'])%3==0
assert data['preset']==json.loads(Path('src/ui/characterStudio/presets/cait.json').read_text())
subprocess.run(['git','diff','--exit-code','--','src/ui/characterStudio'],check=True)
validation={'components':len(components),'componentRenders':30,'meshParts':len(data['meshes']),'triangles':sum(len(m['index'])//3 for m in data['meshes']),'materials':len(data['materials']),'originalTextureImages':data['textureCount'],'pngFilesValidated':pngCount,'wireframeDimensions':[2048,2048],'renderDimensions':[1024,1024],'characterSourceUnchanged':True,'presetMatchesAccepted':True,'allPNGChunkCRCsValid':True,'allIndexLinksResolve':True}
(root/'validation.json').write_text(json.dumps(validation,indent=2)+'\n');files.append(root/'validation.json')
manifest={'sourceCommit':subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip(),'character':'Cait accepted Classic wardrobe','validation':validation,'files':{p.relative_to(root).as_posix():{'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()} for p in sorted(files)}}
(root/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n');files.append(root/'manifest.json')
archive=Path('artifacts/Cait_Texture_Authoring_Kit.zip')
with zipfile.ZipFile(archive,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for p in sorted(files):z.write(p,'Cait_Texture_Authoring_Kit/'+p.relative_to(root).as_posix())
with zipfile.ZipFile(archive) as z:assert z.testzip() is None
sha=hashlib.sha256(archive.read_bytes()).hexdigest();Path('artifacts/Cait_Texture_Authoring_Kit.zip.sha256').write_text(sha+'  Cait_Texture_Authoring_Kit.zip\n')
print(json.dumps(validation,indent=2));print('ZIP',archive.stat().st_size,'bytes',sha)
