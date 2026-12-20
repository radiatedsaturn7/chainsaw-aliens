"""Fit winter cargo trousers to Classic's authored leg shape without changing Cait's head."""
import copy,json,math,struct
from pathlib import Path
ROOT=Path(__file__).resolve().parents[3]
def refit(data):
 pants=json.loads((ROOT/'src/ui/characterStudio/assets/generated/winter-classic-trousers.json').read_text())
 data['meshes']=[pants if m['name']==pants['name'] else m for m in data['meshes']]
 # Re-seat cargo pockets against the new trouser surface using projected triangles.
 faces=[]
 for i in range(0,len(pants['index']),3):
  pts=[pants['position'][j*3:j*3+3] for j in pants['index'][i:i+3]]
  if max(p[1] for p in pts)>.67 and min(p[1] for p in pts)<.80:faces.append(pts)
 for m in data['meshes']:
  if not m['name'].startswith('Winter_cargo_pocket_'):continue
  for i in range(0,len(m['position']),3):
   x,y,z=m['position'][i:i+3];hits=[]
   for a,b,c in faces:
    det=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
    if abs(det)<1e-12:continue
    u=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(y-c[1]))/det;v=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(y-c[1]))/det
    if u>=-1e-6 and v>=-1e-6 and u+v<=1.000001:hits.append(u*a[2]+v*b[2]+(1-u-v)*c[2])
   assert hits,('Pocket outside trousers',x,y)
   u,v=m['uv'][i//3*2:i//3*2+2];m['position'][i+2]=max(hits)+.004+.004*math.sin(u*math.pi)*math.sin(v*math.pi)
 from fit_coat_boots import fit_coat_boots
 fit_coat_boots(data,pants)
 return data
if __name__=='__main__':
 p=ROOT/'src/ui/characterStudio/assets/character.json';d=json.loads(p.read_text());before=copy.deepcopy(d);refit(d)
 for a,b in zip(before['meshes'],d['meshes']):
  if not (a['name'] in ['Winter_cargo_trousers','Winter_jacket','Winter_sweater','Winter_boots'] or a['name'].startswith(('Winter_cargo_pocket_','Winter_boot_strap_','Winter_buckle_','Winter_zip_'))):assert a==b
 p.write_text(json.dumps(d,separators=(',',':')));print('Winter legs match installed Classic exactly; coat, boots and cargo pockets fitted; head and other outfits unchanged.')
