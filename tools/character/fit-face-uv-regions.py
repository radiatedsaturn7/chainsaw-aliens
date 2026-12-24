import json,math,pathlib,shutil
out=pathlib.Path('artifacts/cait-face-uv-regions');old=pathlib.Path('artifacts/cait-face-uv-horizontal-v2')
a=json.loads((old/'original-uv.json').read_text());pos=a['position'];orig=a['uv'];top=json.loads((out/'topology.json').read_text());loops=json.loads((out/'boundaries.json').read_text())
def smooth(a,b,x):
 t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)
uv=[]
for i in range(a['count']):
 x,y,z=pos[i*3:i*3+3];u,v=orig[i*2:i*2+2]
 d=abs(v-.5);inner=.105;outer=.168
 mapped=d*1.42 if d<=inner else d if d>=outer else inner*1.42+(d-inner)*(outer-inner*1.42)/(outer-inner)
 uv.extend([u,.5+math.copysign(mapped,v-.5)])
# Monotone, compact regional coordinate transforms; texture pixels stay untouched.
def widen(d,inner,outer,scale):
 a=abs(d);mapped=a*scale if a<=inner else a if a>=outer else inner*scale+(a-inner)*(outer-inner*scale)/(outer-inner)
 return math.copysign(mapped,d)
for i in range(a['count']):
 u,v=uv[i*2:i*2+2]
 if abs(orig[i*2+1]-.5)>=.168:continue
 # Lift brow artwork by sampling farther down U; broad feather avoids creasing.
 brow=(1-smooth(.018,.048,abs(u-.506)))*smooth(.018,.035,abs(v-.5))*(1-smooth(.13,.19,abs(v-.5)))
 u+=.006*brow
 eye_base=[u,v]
 for vc in [.569,.431]:
  dv=v-vc
  weight=1-smooth(.017,.052,abs(dv))
  if weight:
   center=.5596+.12*dv
   du=u-center
   shaped=center+widen(du,.004,.030,4.5)-.003*(1-smooth(.015,.030,abs(du)))
   u+=(shaped-u)*weight
 # Expand only the eye-aperture sampling width, retaining surrounding skin.
 for vc in [.569,.431]:
  du=abs(u-.553)
  weight=1-smooth(.022,.060,du)
  dv=v-vc
  shift=(-.010 if vc>.5 else .006)
  v+=(widen(dv,.014,.058,1.65)-dv+shift*(1-smooth(.025,.058,abs(dv))))*weight
 u=eye_base[0]+.45*(u-eye_base[0]);v=eye_base[1]+.45*(v-eye_base[1])
 fade=1-smooth(.135,.168,abs(orig[i*2+1]-.5))
 uv[i*2:i*2+2]=[uv[i*2]+(u-uv[i*2])*fade,uv[i*2+1]+(v-uv[i*2+1])*fade]
fixed=set();free=[];it=0
(out/'fitted-uv.json').write_text(json.dumps(uv))
for name in ['original.json','candidate.json','original-uv.json']:shutil.copyfile(old/name,out/name)
for f in old.glob('after-*.png'):shutil.copyfile(f,out/f.name.replace('after-','previous-'))
# Validate anatomical invariants and exact preservation of requested regions.
checks={'eyeBoundaryVertices':len(fixed),'smoothedNeighbors':len(free),'iterations':it+1,'lipVertices':0,'originalEarVertices':0}
for i in range(a['count']):
 x,y,z=pos[i*3:i*3+3]
 if 1.48<y<1.53 and abs(x)<.04 and z>.105:
  assert abs(uv[i*2]-orig[i*2])<1e-10 and abs(uv[i*2+1]-(.5+(orig[i*2+1]-.5)*1.42))<1e-10;checks['lipVertices']+=1
 if abs(x)>.07:
  assert uv[i*2:i*2+2]==orig[i*2:i*2+2];checks['originalEarVertices']+=1
assert all(math.isfinite(x) for x in uv)
(out/'region-checks.json').write_text(json.dumps(checks,indent=2));print(checks)
