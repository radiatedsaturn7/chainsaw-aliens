"""Continuous western boot shells fitted around Cait's calves."""
import json,sys,math
from pathlib import Path
root=Path(__file__).resolve().parents[3]
sys.path.insert(0,str(root/'tools/character/self-portrait'))
from boots import continuous_boots
x=json.load(open(root/'src/ui/characterStudio/assets/character.json'))
m=continuous_boots(next(m for m in x['meshes'] if m['name']=='Casual_shoes'),x['bones'],.445)
bones={b['name']:b for b in x['bones']}
skin=[x['anatomy']['position'][i:i+3] for i in range(0,len(x['anatomy']['position']),3)]
for i in range(0,len(m['position']),3):
 px,y,z=m['position'][i:i+3]
 if y<.18:continue
 side='L' if px>0 else 'R';foot=bones['foot_'+side]['head'];leg=bones['lowerleg02_'+side]['head'];h=(y-foot[1])/(leg[1]-foot[1]);cx=foot[0]+h*(leg[0]-foot[0]);cz=foot[2]+h*(leg[2]-foot[2]);dx=px-cx;dz=z-cz;a=math.atan2(dx,dz)
 t=max(0,min(1,(y-.18)/.12))
 # Carry calf clearance up to the opening so the V-cut does not narrow
 # onto the sock and the shaft has the straight western silhouette.
 samples=[p for p in skin if p[0]*px>0 and .24<p[1]<.46]
 rx=max([abs(p[0]-cx) for p in samples]+[.044])+.007
 rz=max([abs(p[2]-cz) for p in samples]+[.047])+.007
 if y>.4 and math.hypot(dx/.044,dz/.047)<.97:rx-=.0025;rz-=.0025
 # A shallow front V with tall side points and a closed rear cuff, characteristic western shaft.
 notch=.058*max(0,math.cos(a))**6*max(0,(y-.31)/.135)
 m['position'][i:i+3]=[cx+dx*(1-t)+rx*math.sin(a)*t,y-notch,cz+dz*(1-t)+rz*math.cos(a)*t]
 m['uv'][i//3*2:i//3*2+2]=[a/math.tau+.5,(y-.18)/.265]
print(json.dumps(m,separators=(',',':')))
