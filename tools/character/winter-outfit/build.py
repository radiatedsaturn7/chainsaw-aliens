"""Cait's winter expedition wardrobe, reconstructed from the Region 1 cutscenes."""
import json,math,copy,sys,collections
from pathlib import Path
ROOT=Path(__file__).resolve().parents[3]
sys.path.insert(0,str(ROOT/'tools/character/self-portrait'))
from garments import tailored_coat
from boots import continuous_boots
P=ROOT/'src/ui/characterStudio/assets/character.json'
data=json.loads(P.read_text());data['meshes']=[m for m in data['meshes'] if not m['name'].startswith('Winter_')]
bones=data['bones'];ids={b['name']:i for i,b in enumerate(bones)};meshes=[]
source=lambda name:next(m for m in data['meshes'] if m['name']==name)
buckets=collections.defaultdict(list)
for m in [data['anatomy'],source('Casual_shirt'),source('Casual_jeans')]:
 for i in range(len(m['position'])//3):
  p=m['position'][i*3:i*3+3];buckets[tuple(math.floor(v/.07) for v in p)].append((p,m['skinIndex'][i*4:i*4+4],m['skinWeight'][i*4:i*4+4]))
def weights(p):
 cell=[math.floor(v/.07) for v in p];near=[]
 for x in range(-1,2):
  for y in range(-1,2):
   for z in range(-1,2):near.extend(buckets.get((cell[0]+x,cell[1]+y,cell[2]+z),[]))
 near=sorted(near,key=lambda s:sum((a-b)**2 for a,b in zip(p,s[0])))[:4];out=collections.defaultdict(float)
 for q,idx,w in near:
  f=1/max(.00001,sum((a-b)**2 for a,b in zip(p,q)))
  for i,v in zip(idx,w):out[i]+=v*f
 total=sum(out.values());return {i:v/total for i,v in out.items()} if total else {ids['spine02']:1}
def mesh(name,material):
 m=dict(name='Winter_'+name,material=material,position=[],uv=[],index=[],skinIndex=[],skinWeight=[]);meshes.append(m);return m
def vertex(m,p,uv,w=None):
 i=len(m['position'])//3;m['position']+=p;m['uv']+=uv
 values=sorted((w or weights(p)).items(),key=lambda a:-a[1])[:4];total=sum(v for _,v in values);values += [(0,0)]*(4-len(values));m['skinIndex'] += [k for k,v in values];m['skinWeight'] += [v/total for k,v in values];return i
def grid(name,material,cols,rows,point,w=None):
 m=mesh(name,material)
 for r in range(rows+1):
  for c in range(cols+1):
   p=point(c/cols,r/rows);vertex(m,p,[c/cols,r/rows],w(p) if w else None)
 for r in range(rows):
  for c in range(cols):
   a=r*(cols+1)+c;b=a+cols+1;m['index'] += [a,a+1,b,a+1,b+1,b]
 return m
def tube(name,material,start,end,radius,w=None):
 axis=[end[k]-start[k] for k in range(3)];n=math.sqrt(sum(v*v for v in axis));axis=[v/n for v in axis];ref=[0,1,0] if abs(axis[1])<.9 else [0,0,1]
 u=[axis[1]*ref[2]-axis[2]*ref[1],axis[2]*ref[0]-axis[0]*ref[2],axis[0]*ref[1]-axis[1]*ref[0]];n=math.sqrt(sum(v*v for v in u));u=[v/n for v in u];v=[axis[1]*u[2]-axis[2]*u[1],axis[2]*u[0]-axis[0]*u[2],axis[0]*u[1]-axis[1]*u[0]]
 return grid(name,material,8,3,lambda a,t:[start[k]*(1-t)+end[k]*t+radius*(u[k]*math.cos(a*math.tau)+v[k]*math.sin(a*math.tau)) for k in range(3)],w)
# A connected, lined jacket fitted to Cait's own shirt and skeleton.
padded=copy.deepcopy(source('Casual_shirt'))
for i in range(0,len(padded['position']),3):
 x,y,z=padded['position'][i:i+3]
 if abs(x)<.23:
  ease=max(0,min(1,(1.34-y)/.20));padded['position'][i:i+3]=[x*(1+.18*ease),y,z+math.copysign(.018,z-.02)]
jacket=tailored_coat(padded,weights,bones,hem_height=.86,lapels=False,hem_flare=.025,hip_ease=0);jacket.update(name='Winter_jacket',material='winterJacket');meshes.append(jacket)
def linear(hex):
 rgb=[int(hex[i:i+2],16)/255 for i in (1,3,5)];return [v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in rgb]
# Authored vertex panels leave the continuous jacket topology intact.
jacket['color']=[]
for x,y,z in zip(jacket['position'][::3],jacket['position'][1::3],jacket['position'][2::3]):
 color='#a53525'
 if abs(x)>.285:color='#30343d'
 if y>1.337 and abs(x)<.255:color='#d4cbbb'
 if y<1.085 and abs(x)>.395 or y<.934:color='#7d2a21'
 jacket['color']+=linear(color)+[1]
# Query the actual front so pockets, scarf and zippers sit on fabric, not in the chest.
faces=[]
for a,b,c in zip(jacket['index'][::3],jacket['index'][1::3],jacket['index'][2::3]):
 pts=[jacket['position'][i*3:i*3+3] for i in (a,b,c)]
 if all(p[2]>.025 for p in pts):faces.append(pts)
def front(x,y,fallback=.14):
 hits=[]
 for a,b,c in faces:
  det=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
  if abs(det)<1e-12:continue
  u=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(y-c[1]))/det;v=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(y-c[1]))/det
  if u>=0 and v>=0 and u+v<=1:hits.append(u*a[2]+v*b[2]+(1-u-v)*c[2])
 return max(hits or [fallback])
shirt=copy.deepcopy(source('Casual_shirt'));shirt.update(name='Winter_sweater',material='winterDark');shirt['index']=[i for j in range(0,len(shirt['index']),3) if all(abs(shirt['position'][k*3])<.16 for k in shirt['index'][j:j+3]) for i in shirt['index'][j:j+3]];meshes.append(shirt)
body=copy.deepcopy(source('Casual_body'));body['name']='Winter_body';kept=[]
for j in range(0,len(body['index']),3):
 tri=body['index'][j:j+3];arm=sum(body['skinWeight'][i*4+k] for i in tri for k in range(4) if 'arm' in bones[body['skinIndex'][i*4+k]]['name'])/3
 if arm>.35:continue
 kept+=tri
body['index']=kept;meshes.append(body)
pants=copy.deepcopy(source('Casual_jeans'));pants.update(name='Winter_cargo_trousers',material='winterPants');meshes.append(pants)
for i in range(0,len(pants['position']),3):
 x,y,z=pants['position'][i:i+3];sign=1 if x>0 else -1;cx=sign*(.106+max(0,.85-y)*.105);ease=max(0,min(1,(.96-y)/.2));pants['position'][i:i+3]=[cx+(x-cx)*(1+.13*ease),y,.02+(z-.02)*(1+.12*ease)]
boots=continuous_boots(source('Casual_shoes'),bones,cuff_height=.33);boots.update(name='Winter_boots',material='winterLeather');meshes.append(boots)
# Dark cargo trousers and tall strapped boots follow the Boston music-shop scene.
# The standing Providence image is excluded as a separate outfit alternative.
for i in range(0,len(pants['position']),3):
 x,y,z=pants['position'][i:i+3]
 if y>=.42:continue
 side='L' if x>0 else 'R';foot=bones[ids['foot_'+side]]['head'];leg=bones[ids['lowerleg02_'+side]]['head'];h=(y-foot[1])/(leg[1]-foot[1]);cx=foot[0]+h*(leg[0]-foot[0]);cz=foot[2]+h*(leg[2]-foot[2]);dx=x-cx;dz=z-cz;r=math.hypot(dx/.031,dz/.033);t=max(0,min(1,(.42-y)/.09));f=1+(min(1,1/max(.001,r))-1)*t;pants['position'][i:i+3]=[cx+dx*f,y,cz+dz*f]
 if y<.34:
  v=i//3;t=max(0,min(1,(y-.07)/.065));pants['skinIndex'][v*4:v*4+4]=[ids['foot_'+side],ids['lowerleg02_'+side],0,0];pants['skinWeight'][v*4:v*4+4]=[1-t,t,0,0]
# Scarf coils form a draped cowl, with a separate weighted front tail and fringe.
chest=lambda p:{ids['spine01']:1}
for layer in range(3):
 def scarf(u,v):
  a=u*math.tau;b=v*math.tau;r=.095+layer*.012;th=.018
  return [(r+.006*math.cos(b))*math.sin(a),1.445-layer*.025-.040*max(0,math.cos(a))+th*math.sin(b),.023+(r*.86+.006*math.cos(b))*math.cos(a)]
 grid('scarf_wrap_'+str(layer),'winterScarf',80,14,scarf,chest)
grid('scarf_tail','winterScarf',12,28,lambda u,t:[.026+(u-.5)*.065,1.383-t*.225,.158+.012*math.sin(t*math.pi)+.003*math.sin(u*math.pi*6)],chest)
for j in range(14):tube('scarf_fringe_'+str(j),'winterScarf',[.026+(j/13-.5)*.065,1.158,.158],[.026+(j/13-.5)*.065,1.124+.005*math.sin(j),.16],.0014,chest)
# Dense sculpted fur collar: irregular short tufts on one continuous backing.
def fur(u,v):
 a=.40+u*(math.tau-.80);b=v*math.tau
 tuft=max(0,math.sin(a*43+b*9)*math.cos(a*19-b*5))**3
 r=.043+.012*tuft
 return [(.175+r*math.cos(b))*math.sin(a),1.384+.025*(-math.cos(a)) +r*math.sin(b),.020+(.126+r*math.cos(b))*math.cos(a)]
grid('fur_collar','winterFur',192,28,fur,chest)
for sign in [-1,1]:
 side='L' if sign>0 else 'R'
 # Front cargo pockets with raised flap and brass press stud.
 for label,y,h in [('chest',1.255,.078)]:
  def pocket(u,t):
   x=sign*(.099+(u-.5)*.064);yy=y+(t-.5)*h;return [x,yy,front(x,yy)+.004+math.sin(u*math.pi)*math.sin(t*math.pi)*.005]
  grid('pocket_'+label+'_'+side,'winterRed',12,12,pocket)
  grid('flap_'+label+'_'+side,'winterRed',12,4,lambda u,t:[sign*(.099+(u-.5)*.069),y+h/2-.016*t,front(sign*(.099+(u-.5)*.069),y+h/2-.016*t)+.012])
  x=sign*.099;yy=y+h/2-.009;zz=front(x,yy)+.014
  grid('snap_'+side,'winterBrass',16,8,lambda u,t:[x+.004*math.sin(t*math.pi)*math.cos(u*math.tau),yy+.004*math.sin(t*math.pi)*math.sin(u*math.tau),zz+.002*math.cos(t*math.pi)])
 # Zipper tracks follow the open jacket edges.
 for j in range(38):
  y=.918+j*.0108;x=sign*(.033+max(0,y-1.13)*.19+.003);z=front(x,y)+.004
  tube('zip_'+side+'_'+str(j),'winterBrass',[x-.0017,y,z],[x+.0017,y,z],.0013)
 # Thigh pockets sit on the outer-front trousers.
 # Place thigh pockets at the outer front of each fitted leg.
 def cargo(u,t):
  y=.735+(t-.5)*.11;x=sign*(.125+(u-.5)*.067)
  samples=[pants['position'][i:i+3] for i in range(0,len(pants['position']),3) if abs(pants['position'][i]-x)<.035 and abs(pants['position'][i+1]-y)<.04]
  z=max([p[2] for p in samples] or [.075])+.004
  return [x,y,z+.004*math.sin(u*math.pi)*math.sin(t*math.pi)]
 grid('cargo_pocket_'+side,'winterPants',10,12,cargo)
 # Tall boot straps and rectangular buckles from the seated Boston reference.
 foot=bones[ids['foot_'+side]]['head'];leg=bones[ids['lowerleg02_'+side]]['head']
 w=lambda p,side=side:{ids['lowerleg02_'+side]:1}
 for j in range(4):
  y=.14+j*.052;h=(y-foot[1])/(leg[1]-foot[1]);cx=foot[0]+h*(leg[0]-foot[0]);cz=foot[2]+h*(leg[2]-foot[2])
  def boot_radius(angle,yy):
   hh=(yy-foot[1])/(leg[1]-foot[1]);xx=foot[0]+hh*(leg[0]-foot[0]);zz=foot[2]+hh*(leg[2]-foot[2]);dx,dz=math.sin(angle),math.cos(angle);hits=[]
   for k in range(0,len(boots['index']),3):
    tri=[boots['position'][v*3:v*3+3] for v in boots['index'][k:k+3]]
    if any(p[0]*sign<0 for p in tri) or min(p[1] for p in tri)>yy or max(p[1] for p in tri)<yy:continue
    cross=[]
    for a,b in zip(tri,tri[1:]+tri[:1]):
     if (a[1]<=yy<b[1]) or (b[1]<=yy<a[1]):
      f=(yy-a[1])/(b[1]-a[1]);cross.append([a[0]+f*(b[0]-a[0])-xx,a[2]+f*(b[2]-a[2])-zz])
    if len(cross)!=2:continue
    a,b=cross;ex,ez=b[0]-a[0],b[1]-a[1];det=dx*ez-dz*ex
    if abs(det)<1e-9:continue
    r=(a[0]*ez-a[1]*ex)/det;t=(a[0]*dz-a[1]*dx)/det
    if r>0 and 0<=t<=1:hits.append(r)
   return xx,zz,max(hits or [.04])+.002
  def strap(u,t):
   yy=y+(t-.5)*.017;a=u*math.tau;xx,zz,r=boot_radius(a,yy);return [xx+r*math.sin(a),yy,zz+r*math.cos(a)]
  grid('boot_strap_'+side+'_'+str(j),'winterLeather',48,3,strap,w)
  xx,zz,r=boot_radius(sign*.5,y);x=xx+math.sin(sign*.5)*r;z=zz+math.cos(.5)*r+.002
  corners=[[x-.012,y-.011,z],[x+.012,y-.011,z],[x+.012,y+.011,z],[x-.012,y+.011,z]]
  for k in range(4):tube('buckle_'+side+'_'+str(j)+'_'+str(k),'winterBrass',corners[k],corners[(k+1)%4],.002,w)
# Fingerless gloves follow the palm and knuckles, preserving the fingertips.
glove=copy.deepcopy(data['anatomy']);glove.update(name='Winter_fingerless_gloves',material='winterDark');glove['index']=[]
for j in range(0,len(data['anatomy']['index']),3):
 tri=data['anatomy']['index'][j:j+3]
 influence=sum(glove['skinWeight'][i*4+k] for i in tri for k in range(4) if bones[glove['skinIndex'][i*4+k]]['name'].startswith('wrist'))/3
 if influence>.38:glove['index']+=tri
normals=[[0.,0.,0.] for _ in range(len(glove['position'])//3)]
for j in range(0,len(data['anatomy']['index']),3):
 tri=data['anatomy']['index'][j:j+3];a,b,c=[glove['position'][k*3:k*3+3] for k in tri];u=[b[k]-a[k] for k in range(3)];v=[c[k]-a[k] for k in range(3)];n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
 for k in tri:
  for axis in range(3):normals[k][axis]+=n[axis]
for i,n in enumerate(normals):
 length=math.sqrt(sum(x*x for x in n)) or 1
 for k in range(3):glove['position'][i*3+k]+=.003*n[k]/length
meshes.append(glove)
# Strip unused vertices from cut body/gloves and round for deterministic compact assets.
for m in meshes:
 used=sorted(set(m['index']));rem={old:new for new,old in enumerate(used)}
 for key,n in [('position',3),('normal',3),('uv',2),('skinIndex',4),('skinWeight',4),('color',4)]:
  if key in m:m[key]=[round(v,7) if key!='skinIndex' else v for i in used for v in m[key][i*n:i*n+n]]
 m['index']=[rem[i] for i in m['index']]
data['meshes']+=meshes
from refit import refit
refit(data)
P.write_text(json.dumps(data,separators=(',',':')))
colors={'winterJacket':'#ffffff','winterRed':'#a53525','winterDark':'#292c33','winterPants':'#34363b','winterLeather':'#252324','winterScarf':'#c5b69a','winterFur':'#3d3c44','winterBrass':'#aa8850'}
for path in ['presets/cait.json','benchmark/candidate.json']:
 p=ROOT/'src/ui/characterStudio'/path;d=json.loads(p.read_text())
 if 'winter' not in d['wardrobe']:d['wardrobe'].append('winter')
 d.setdefault('outfitLabels',{})['winter']='Winter expedition · cutscene outfit'
 for name,color in colors.items():
  d.setdefault('materialTemplates',{})[name]='metal'
  d['materialOverrides'][name]={'color':color,'roughness':.92 if name!='winterBrass' else .4,'metalness':.65 if name=='winterBrass' else 0,'doubleSided':True}
 d['materialOverrides']['winterJacket']['vertexColors']=True
 p.write_text(json.dumps(d,indent=2)+'\n')
print('Built winter outfit:',len(meshes),'meshes,',sum(len(m['position'])//3 for m in meshes),'vertices')

# Finish panel seams, fitted cream hood, and fine cloth relief.
import subprocess
subprocess.run(["node","tools/character/winter-outfit/finish.mjs"],cwd=ROOT,check=True)
subprocess.run(["python","tools/character/winter-outfit/weave.py"],cwd=ROOT,check=True)
