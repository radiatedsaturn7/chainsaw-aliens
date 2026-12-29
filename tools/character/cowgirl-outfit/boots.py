"""Photo-sized western boots fitted to local calf cross sections, not Gaby's boots."""
import json,math,sys
from pathlib import Path
root=Path(__file__).resolve().parents[3]
sys.path.insert(0,str(root/'tools/character/self-portrait'))
from boots import continuous_boots
x=json.loads((root/'src/ui/characterStudio/assets/character.json').read_text())
m=continuous_boots(next(m for m in x['meshes'] if m['name']=='Casual_shoes'),x['bones'],.445)
bones={b['name']:b for b in x['bones']}
skin=[x['anatomy']['position'][i:i+3] for i in range(0,len(x['anatomy']['position']),3)]
for i in range(0,len(m['position']),3):
 px,y,z=m['position'][i:i+3]
 if y<.15:continue
 side='L' if px>0 else 'R';foot=bones['foot_'+side]['head'];leg=bones['lowerleg02_'+side]['head'];t=(y-foot[1])/(leg[1]-foot[1]);cx=foot[0]+t*(leg[0]-foot[0]);cz=foot[2]+t*(leg[2]-foot[2]);dx=px-cx;dz=z-cz;a=math.atan2(dx,dz)
 samples=[p for p in skin if p[0]*px>0 and abs(p[1]-y)<.020]
 if samples:
  lo=[min(p[k] for p in samples) for k in [0,2]];hi=[max(p[k] for p in samples) for k in [0,2]];cx=(lo[0]+hi[0])/2;cz=(lo[1]+hi[1])/2;rx=(hi[0]-lo[0])/2+.005;rz=(hi[1]-lo[1])/2+.005
 else:rx=.035;rz=.038
 if y>.41 and math.hypot(dx/.044,dz/.047)<.97:rx-=.0025;rz-=.0025
 blend=max(0,min(1,(y-.15)/.10));m['position'][i:i+3]=[px*(1-blend)+(cx+rx*math.sin(a))*blend,y,z*(1-blend)+(cz+rz*math.cos(a))*blend]
for i in range(0,len(m['position']),3):
 px,y,z=m['position'][i:i+3]
 if y>.30:
  side='L' if px>0 else 'R';f=bones['foot_'+side]['head'];l=bones['lowerleg02_'+side]['head'];t=(y-f[1])/(l[1]-f[1]);a=math.atan2(px-(f[0]+t*(l[0]-f[0])),z-(f[2]+t*(l[2]-f[2])));m['position'][i+1]-=.050*max(0,math.cos(a))**6*min(1,(y-.30)/.145)
print(json.dumps(m,separators=(',',':')))
