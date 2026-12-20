"""Tailor the lower coat and boot shafts around the unchanged Classic leg silhouette."""
import json,copy,math
from pathlib import Path
ROOT=Path(__file__).resolve().parents[3]
def fit_coat_boots(data,pants):
 baseline=json.loads((ROOT/'src/ui/characterStudio/assets/generated/winter-fit-base.json').read_text());base={m['name']:m for m in baseline}
 ids={b['name']:i for i,b in enumerate(data['bones'])}
 def axis(y,side):
  foot=data['bones'][ids['foot_'+side]]['head'];leg=data['bones'][ids['lowerleg02_'+side]]['head'];h=(y-foot[1])/(leg[1]-foot[1]);return foot[0]+h*(leg[0]-foot[0]),foot[2]+h*(leg[2]-foot[2])
 def triangles(m):
  return [[m['position'][i*3:i*3+3] for i in m['index'][j:j+3]] for j in range(0,len(m['index']),3)]
 pt=triangles(pants);bt=triangles(base['Winter_boots'])
 def radii(tris,y,side):
  cx,cz=axis(y,side);sign=1 if side=='L' else -1;edges=[]
  for tri in tris:
   if any(p[0]*sign<0 for p in tri) or not min(p[1] for p in tri)<=y<max(p[1] for p in tri):continue
   cross=[]
   for a,b in zip(tri,tri[1:]+tri[:1]):
    if min(a[1],b[1])<=y<max(a[1],b[1]):
     t=(y-a[1])/(b[1]-a[1]);cross.append((a[0]+t*(b[0]-a[0])-cx,a[2]+t*(b[2]-a[2])-cz))
   if len(cross)==2:edges.append(cross)
  result=[]
  for k in range(64):
   a=k*math.tau/64;dx,dz=math.sin(a),math.cos(a);hits=[]
   for (x,z),(xx,zz) in edges:
    ex,ez=xx-x,zz-z;det=dx*ez-dz*ex
    if abs(det)<1e-10:continue
    r=(x*ez-z*ex)/det;t=(x*dz-z*dx)/det
    if r>0 and 0<=t<=1:hits.append(r)
   assert hits,('Missing section',side,y,k)
   result.append(max(hits))
  return result
 tables={}
 for side in ['L','R']:
  tables[side]=[]
  for j in range(24):
   y=.22+j*.005;pr=radii(pt,max(.220001,y),side);br=radii(bt,min(y,.32999),side);tables[side].append([max(0,p+.005-b) for p,b in zip(pr,br)])
 def delta(y,a,side):
  row=max(0,min(23,(y-.22)/.005));lo=min(22,int(row));f=row-lo;col=(a%math.tau)*64/math.tau;k=int(col)%64;t=col-int(col);tab=tables[side]
  return ((tab[lo][k]*(1-t)+tab[lo][(k+1)%64]*t)*(1-f)+(tab[lo+1][k]*(1-t)+tab[lo+1][(k+1)%64]*t)*f)
 for i,m in enumerate(data['meshes']):
  if m['name'] not in base:continue
  m=copy.deepcopy(base[m['name']]);data['meshes'][i]=m
  for j in range(0,len(m['position']),3):
   x,y,z=m['position'][j:j+3]
   if m['name'] in ['Winter_jacket','Winter_sweater'] or m['name'].startswith('Winter_zip_'):
    t=max(0,min(1,(1.14-y)/.20));t=t*t*(3-2*t);t*=max(0,min(1,(.30-abs(x))/.06))
    x*=1-.14*t;z=.025+(z-.025)*(1-(.17 if z<.025 else .14)*t)
   elif y>.13:
    side='L' if x>0 else 'R';cx,cz=axis(y,side);dx,dz=x-cx,z-cz;r=math.hypot(dx,dz);a=math.atan2(dx,dz);t=max(0,min(1,(y-.13)/.09));t=t*t*(3-2*t);dr=delta(y,a,side)*t
    if r>1e-8:x+=dx/r*dr;z+=dz/r*dr
   m['position'][j:j+3]=[x,y,z]
  m.pop('normal',None)
