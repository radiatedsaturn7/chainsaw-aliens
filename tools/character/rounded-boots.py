"""Rounded, below-knee leather boots with continuous shafts and cylindrical UVs."""
import json,math,sys
from pathlib import Path
root=Path(__file__).resolve().parents[2]
data=json.loads((root/'src/ui/characterStudio/assets/character.json').read_text())
jeans=next(m for m in data['meshes'] if m['name']=='Casual_jeans')['position']
height=float(sys.argv[1]);ids={b['name']:i for i,b in enumerate(data['bones'])}
m={k:[] for k in ['position','uv','index','skinIndex','skinWeight']}
# Rounded toe, low sole, shaped instep, and an ankle that flows into the calf.
keys=[(.002,.045,.070,.135),(.012,.047,.070,.138),(.027,.047,.070,.137),(.040,.045,.070,.134),(.060,.044,.065,.123),(.080,.041,.048,.094),(.105,.036,.033,.062),(.140,.034,.030,.046)]
def foot(y):
 for a,b in zip(keys,keys[1:]):
  if a[0]<=y<=b[0]:
   t=(y-a[0])/(b[0]-a[0]);t=t*t*(3-2*t)
   return [a[i]*(1-t)+b[i]*t for i in [1,2,3]]
 return list(keys[-1][1:])
for side in [-1,1]:
 suffix='L' if side>0 else 'R';skin=[data['anatomy']['position'][i:i+3] for i in range(0,len(data['anatomy']['position']),3) if data['anatomy']['position'][i]*side>0]
 rings=[]
 for row in range(65):
  y=.002+(height-.002)*row/64
  cx=side*(.17372-(y-.07377)*.07953)
  if y<=.14:rx,cz,rz=foot(y)
  else:
   fabric=[jeans[i:i+3] for i in range(0,len(jeans),3) if jeans[i]*side>0 and abs(jeans[i+1]-y)<.018]
   ps=fabric if y>.26 and fabric else [p for p in skin if abs(p[1]-y)<.018]
   lo=[min(p[k] for p in ps) for k in [0,2]];hi=[max(p[k] for p in ps) for k in [0,2]]
   cx=(lo[0]+hi[0])/2;cz=(lo[1]+hi[1])/2;rx=(hi[0]-lo[0])/2+.007;rz=(hi[1]-lo[1])/2+.008
   blend=min(1,(y-.14)/.055);fr,fc,fz=foot(.14);rx=fr*(1-blend)+rx*blend;cz=fc*(1-blend)+cz*blend;rz=fz*(1-blend)+rz*blend
  rings.append([y,cx,cz,rx,rz])
 # Smooth anatomical sampling; keep the toe and rolled cuff shape explicit.
 for _ in range(12):
  old=[r[:] for r in rings]
  for j in range(18,64):
   for k in range(1,5):rings[j][k]=(old[j-1][k]+2*old[j][k]+old[j+1][k])/4
 top=rings[-1]
 for dy,dr in [(0,-.0015),(-.004,-.003),(-.014,-.003)]:rings.append([top[0]+dy,top[1],top[2],top[3]+dr,top[4]+dr])
 start=len(m['position'])//3;cols=80
 for j,(y,cx,cz,rx,rz) in enumerate(rings):
  for col in range(cols+1):
   a=col/cols*math.tau
   # A soft ankle flex crease, small enough to retain a smooth silhouette.
   crease=.0012*math.sin((y-.13)*125)*math.exp(-((y-.16)/.05)**2)
   m['position'] += [cx+(rx+crease)*math.sin(a),y,cz+(rz+crease)*math.cos(a)]
   m['uv'] += [col/cols,y/.28]
   footw=max(0,min(1,(.15-y)/.075));upper=max(0,min(1,(y-.20)/.14))*(1-footw)
   m['skinIndex'] += [ids['foot_'+suffix],ids['lowerleg02_'+suffix],ids['lowerleg01_'+suffix],0]
   m['skinWeight'] += [footw,1-footw-upper,upper,0]
   if j and col:
    i=start+j*(cols+1)+col;m['index'] += [i-cols-2,i,i-cols-1,i-cols-2,i-1,i]
 # Seal the outsole so it remains solid from low camera angles.
 center=len(m['position'])//3;m['position'] += [rings[0][1],.002,rings[0][2]];m['uv'] += [.5,0];m['skinIndex'] += [ids['foot_'+suffix],0,0,0];m['skinWeight'] += [1,0,0,0]
 for c in range(cols):m['index'] += [center,start+c,start+c+1]
print(json.dumps(m,separators=(',',':')))
