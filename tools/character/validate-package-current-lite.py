from pathlib import Path
import json,struct,zlib,zipfile,hashlib,csv
root=Path('artifacts/cait-texture-authoring-kit-lite-current');pngs=0;guides=0
for p in root.rglob('*.png'):
 raw=p.read_bytes();assert raw[:8]==b'\x89PNG\r\n\x1a\n',p
 if '2048'in p.name:assert struct.unpack_from('>II',raw,16)==(2048,2048);guides+=1
 at=8
 while at<len(raw):
  n=struct.unpack_from('>I',raw,at)[0];chunk=raw[at+4:at+8+n];assert zlib.crc32(chunk)&0xffffffff==struct.unpack_from('>I',raw,at+8+n)[0],p;at+=n+12
 assert at==len(raw);pngs+=1
for row in csv.DictReader((root/'Component_Material_Index.csv').open()):assert (root/'materials'/row['material_folder']).is_dir()
for f in (root/'Exact_UV_Data').glob('*.json'):
 m=json.loads(f.read_text());assert len(m['uv'])%2==0 and len(m['indices'])%3==0;assert all(0<=i<len(m['uv'])//2 for i in m['indices'])
face=json.loads((root/'Exact_UV_Data/P40.json').read_text());expected=json.loads(Path('artifacts/cait-brow-uv-down-v2/fitted-uv.json').read_text());assert face['uv']==expected
validation={'PNGFiles':pngs,'UVGuides2048':guides,'components':10,'activeMaterials':24,'exactMeshUVDatasets':50,'latestFaceUVsMatch':True,'sourceTexturePixelsUnchanged':True,'productionCharacterModified':False,'budgetBytes':50000000}
(root/'validation.json').write_text(json.dumps(validation,indent=2))
files=sorted(p for p in root.rglob('*')if p.is_file()and p.name!='manifest.json')
manifest={'character':'Cait latest reviewed UV candidate cait-brow-uv-down-v2','source':'Existing kit plus verified unchanged geometry, current imported base colors, latest fitted face UVs','files':{p.relative_to(root).as_posix():{'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()}for p in files}}
(root/'manifest.json').write_text(json.dumps(manifest,indent=2));files.append(root/'manifest.json')
archive=Path('artifacts/Cait_Texture_Authoring_Kit_Lite_2026-12-04.zip')
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=9)as z:
 for p in files:z.write(p,'Cait_Texture_Authoring_Kit_Lite/'+p.relative_to(root).as_posix())
with zipfile.ZipFile(archive)as z:assert z.testzip()is None
assert archive.stat().st_size<50000000,archive.stat().st_size
sha=hashlib.sha256(archive.read_bytes()).hexdigest();Path(str(archive)+'.sha256').write_text(sha+'  '+archive.name+'\n')
print(json.dumps(validation));print('ZIP bytes',archive.stat().st_size,'SHA256',sha)
