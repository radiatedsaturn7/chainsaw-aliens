"""Build an independent self-portrait on the shared CC0 MakeHuman 163-bone topology."""
import json,math,pathlib,collections,copy
from wardrobe import widen_cargos, straight_legs, add_lab_outfit
ROOT=pathlib.Path(__file__).resolve().parents[3];HERE=pathlib.Path(__file__).resolve().parent;P=HERE/'source';OUT=ROOT/'src/ui/characterStudio/characters/self-portrait';OUT.mkdir(parents=True,exist_ok=True)
def obj(path):
 v=[];uv=[];faces=[];group=''
 for l in open(path):
  a=l.split()
  if not a:continue
  if a[0]=='v':v.append(list(map(float,a[1:4])))
  elif a[0]=='vt':uv.append(list(map(float,a[1:3])))
  elif a[0]=='g':group=' '.join(a[1:])
  elif a[0]=='f':faces.append((group,[(int(s.split('/')[0])-1,int(s.split('/')[1])-1) for s in a[1:]]))
 return v,uv,faces
base,uv,faces=obj(P/'base.obj')
for name in ['male-base.target','male-build.target']:
 for l in open(HERE/name):
  a=l.split()
  if not a or a[0].startswith('#'):continue
  i=int(a[0]);base[i]=[base[i][k]+float(a[k+1]) for k in range(3)]
bodyids={i for g,f in faces if g=='body' for i,u in f};bottom=min(base[i][1] for i in bodyids);top=max(base[i][1] for i in bodyids);scale=1.68/(top-bottom)
def world(p):return [p[0]*scale,(p[1]-bottom)*scale,p[2]*scale]
def gauss(x,c,r):return math.exp(-((x-c)/r)**2)
# Reference calibration in canonical rig space; body height is applied at root.
for p in base:
 x,y,z=world(p)
 width=1+.055*gauss(y,1.25,.18)+.06*gauss(y,1.08,.12)
 if y<1.43:p[0]*=width;p[2]*=1+.06*gauss(y,1.11,.22)
 if y>1.46:
  p[0]*=1+.035*gauss(y,1.56,.12)
  p[2]+=(.003*gauss(x,0,.025)*gauss(y,1.54,.025))/scale
skel=json.load(open(P/'default.mhskel'));names=list(skel['bones']);bindex={n:i for i,n in enumerate(names)};weights=[{} for _ in base]
for name,values in json.load(open(P/'default_weights.mhw'))['weights'].items():
 for i,w in values:weights[i][bindex[name]]=w
bones=[]
for n,b in skel['bones'].items():
 def avg(j):
  ids=skel['joints'][j];return world([sum(base[i][k] for i in ids)/len(ids) for k in range(3)])
 bones.append({'name':n.replace('.','_'),'parent':bindex.get(b['parent'],-1),'head':avg(b['head']),'tail':avg(b['tail'])})
def pack(name,v,tex,fs,w,material,uvfn=None):
 m=dict(name=name,material=material,position=[],uv=[],index=[],skinIndex=[],skinWeight=[]);ids={}
 for f in fs:
  face=[]
  for i,u in f:
   key=(i,u)
   if key not in ids:
    ids[key]=len(m['position'])//3;pos=world(v[i]);m['position'].extend(round(x,7) for x in pos);m['uv'].extend(uvfn(pos) if uvfn else tex[u]);ws=sorted(((b,max(0,value)) for b,value in w[i].items()),key=lambda x:-x[1])[:4];total=sum(x[1] for x in ws)
    if not total:ws=[(bindex['root'],1)];total=1
    ws += [(0,0)]*(4-len(ws));m['skinIndex'].extend(x[0] for x in ws);m['skinWeight'].extend(x[1]/total for x in ws)
   face.append(ids[key])
  for k in range(1,len(face)-1):m['index'].extend([face[0],face[k],face[k+1]])
 return m
def fitted(name):
 d=P/name;v,u,fs=obj(d/(name+'.obj'));mapping=[];scales=[1,1,1];reading=False
 for l in open(d/(name+'.mhclo')):
  a=l.split()
  if not a or a[0].startswith('#'):continue
  if a[0] in ['x_scale','y_scale','z_scale']:
   k='xyz'.index(a[0][0]);scales[k]=abs(base[int(a[1])][k]-base[int(a[2])][k])/float(a[3])
  if a[0]=='verts':reading=True;continue
  if a[0]=='material':continue
  if reading:
   try:
    if len(a)==1:mapping.append(([int(a[0])],[1],[0,0,0]))
    elif len(a)==9:mapping.append((list(map(int,a[:3])),list(map(float,a[3:6])),list(map(float,a[6:]))))
    else:reading=False
   except ValueError:reading=False
 assert len(mapping)==len(v),(name,len(mapping),len(v))
 new=[];ws=[]
 for ids,blend,off in mapping:
  new.append([sum(base[i][k]*w for i,w in zip(ids,blend))+off[k]*scales[k] for k in range(3)]);ww=collections.defaultdict(float)
  for i,w in zip(ids,blend):
   for b,bw in weights[i].items():ww[b]+=bw*w
  ws.append(dict(ww))
 return new,u,[f for g,f in fs],ws
anatomy=pack('Anatomy_body',base,uv,[f for g,f in faces if g=='body'],weights,'skin')
# Face material uses a deliberately authored frontal chart; rear head stays skin.
headfs=[];skinfs=[]
for g,f in faces:
 if g!='body':continue
 pts=[world(base[i]) for i,u in f];y=sum(p[1] for p in pts)/len(pts);z=sum(p[2] for p in pts)/len(pts)
 if y>1.44 and z>.015:headfs.append(f)
 elif y>.93:skinfs.append(f)
# Vertical correspondence uses anatomical feature levels, not photo perspective.
def faceuv(p):
 x,y,z=p;anchors=[(1.44,.98),(1.485,.87),(1.510,.723),(1.551,.56),(1.576,.402),(1.63,.15),(1.68,.015)]
 sy=anchors[-1][1]
 for (a,ta),(b,tb) in zip(anchors,anchors[1:]):
  if y<=b:sy=ta+(tb-ta)*max(0,min(1,(y-a)/(b-a)));break
 return [.5+x/.205,1-sy]
meshes=[pack('Casual_body',base,uv,skinfs+headfs,weights,'skin'),pack('Portrait_face',base,uv,headfs,weights,'portraitFace',faceuv)]
v,u,fs,w=fitted('female_casualsuit01')
adj=[set() for _ in v]
for f in fs:
 for i,_ in f:adj[i].update(j for j,_ in f)
seen=set();shirtids=set()
for i in range(len(v)):
 if i in seen:continue
 stack=[i];seen.add(i);comp=[]
 while stack:
  j=stack.pop();comp.append(j)
  for k in adj[j]:
   if k not in seen:seen.add(k);stack.append(k)
 if sum(world(v[j])[1] for j in comp)/len(comp)>1.04:shirtids.update(comp)
for i,p in enumerate(v):
 x,y,z=world(p)
 if i in shirtids:
  # A relaxed cotton shell, with no breast-target deformation.
  p[0]*=1.045;p[2]+=(.009 if z>0 else -.008)/scale;p[1]+=(.008*gauss(y,1.35,.10)+.027*gauss(x,0,.085)*gauss(y,1.31,.05)*(1 if z>.02 else 0))/scale
 else:
  center=math.copysign(.10+max(0,.87-y)*.095,x);p[0]=(center+(x-center)*1.11)/scale;p[2]=(.025+(z-.025)*1.10)/scale
shirt=[f for f in fs if f[0][0] in shirtids];pants=[f for f in fs if f[0][0] not in shirtids]
# Distinct front/rear panels; longitudinal grain remains vertical.
def shirtuv(p):
 x,y,z=p;return [(.25 if z>=0 else .75)+x/.96,max(.015,min(.985,(y-.91)/.52))]
meshes.append(pack('Casual_shirt',v,u,shirt,w,'cotton',shirtuv));meshes.append(pack('Casual_jeans',v,u,pants,w,'cargo'))
# Fitted cargo pockets: a lightweight gridded panel with inherited trouser weights.
pant=meshes[-1]
original_jeans=copy.deepcopy(pant)
widen_cargos(pant)
straight_legs(pant,bones,cargo=True)
for sign in [-1,1]:
 panel=dict(name='Casual_cargo_pocket_'+str(sign),material='cargoPocket',position=[],uv=[],index=[],skinIndex=[],skinWeight=[])
 samples=[i for i in range(len(pant['position'])//3) if pant['position'][i*3]*sign>.12 and .52<pant['position'][i*3+1]<.88]
 for row in range(9):
  for col in range(7):
   y=.77-row*.14/8;z=.005+col*.105/6
   near=sorted(samples,key=lambda i:(pant['position'][3*i+1]-y)**2+(pant['position'][3*i+2]-z)**2)[:4]
   blend=[1/max(.00001,(pant['position'][3*i+1]-y)**2+(pant['position'][3*i+2]-z)**2) for i in near];total=sum(blend);blend=[a/total for a in blend]
   x=sum(pant['position'][3*i]*a for i,a in zip(near,blend))+sign*(.003+.005*math.sin(math.pi*col/6)*math.sin(math.pi*row/8))
   panel['position'].extend([x,y,z]);panel['uv'].extend([.02+.96*col/6,.98-.96*row/8]);ww=collections.defaultdict(float)
   for i,a in zip(near,blend):
    for k in range(4):ww[pant['skinIndex'][4*i+k]]+=a*pant['skinWeight'][4*i+k]
   top=sorted(ww.items(),key=lambda a:-a[1])[:4];t=sum(a for i,a in top);top += [(0,0)]*(4-len(top));panel['skinIndex'].extend(i for i,a in top);panel['skinWeight'].extend(a/t for i,a in top)
 for row in range(8):
  for col in range(6):
   a=row*7+col;tri=[a,a+7,a+1,a+1,a+7,a+8]
   if sign<0:tri=[tri[0],tri[2],tri[1],tri[3],tri[5],tri[4]]
   panel['index'].extend(tri)
 meshes.append(panel)
v,u,fs,w=fitted('shoes01');meshes.append(pack('Casual_shoes',v,u,fs,w,'shoes'))
v,u,fs,w=fitted('high-poly');meshes.append(pack('Eyes',v,u,fs,w,'eyes',lambda p:[.5+(p[0]-math.copysign(.02945,p[0]))/.040,.5+(p[1]-1.5756)/.040]))
# Fitted crown coverage from the actual scalp triangles, not an estimated sphere.
scalp=[]
for g,f in faces:
 if g!='body':continue
 pts=[world(base[i]) for i,u in f]
 def hairline(p):
  x,y,z=p;return 1.625 if z>.055 else 1.57 if abs(x)>.057 else 1.56
 if all(p[1]>hairline(p) for p in pts):scalp.append(f)
scalpv=[p[:] for p in base]
for p in scalpv:
 x,y,z=world(p)
 if y>1.55:
  p[0]*=1.014;p[2]+=(z-.015)*.018/scale;p[1]+=.001/scale
meshes.append(pack('Portrait_scalp',scalpv,uv,scalp,weights,'shortHair',lambda p:[.5+p[0]/.24,(p[1]-1.55)/.14]))
cap=meshes[-1];cap['color']=[]
for i in range(len(cap['position'])//3):
 x,y,z=cap['position'][i*3:i*3+3];t=max(0,min(1,(y-1.625)/.025));t=t*t*(3-2*t)
 cap['color'].extend([.012*(1-t)+.18*t,.014*(1-t)+.27*t,.018*(1-t)+.45*t,1])
# A separate short full beard shell carries silhouette depth and follows jaw weights.
beard=[]
for f in headfs:
 pts=[world(base[i]) for i,u in f];x=sum(p[0] for p in pts)/len(pts);y=sum(p[1] for p in pts)/len(pts);z=sum(p[2] for p in pts)/len(pts)
 if y<1.502 and z>.045:beard.append(f)
bv=[p[:] for p in base]
for p in bv:
 x,y,z=world(p)
 if 1.44<y<1.515 and z>.02:
  fade=max(0,min(1,(1.515-y)/.018));p[0]*=1+.035*fade;p[2]+=.004*fade/scale;p[1]-=.004*gauss(y,1.475,.018)/scale
meshes.append(pack('Portrait_beard',bv,uv,beard,weights,'portraitFace',faceuv))
# Feather the front projection over continuous skin, preserving ears and neck.
for m in meshes:
 if m['material']!='portraitFace':continue
 m['color']=[]
 for i in range(len(m['position'])//3):
  x,y,z=m['position'][i*3:i*3+3]
  fade=max(0,min(1,(y-1.447)/.022))*max(0,min(1,(z-.035)/.035))
  # Smoothstep contact transition and submillimetre normal offset avoid z fighting.
  fade=fade*fade*(3-2*fade);m['color'].extend([1,1,1,fade])
  dx=x;dy=(y-1.56)*.4;dz=z-.025;length=math.sqrt(dx*dx+dy*dy+dz*dz) or 1
  for k,d in enumerate([dx,dy,dz]):m['position'][i*3+k]+=.0006*d/length
meshes.append(pack('Classic_body',base,uv,skinfs+headfs,weights,'skin'))
add_lab_outfit(meshes,bones,original_jeans)
profile={'brows':{},'height':1.905};data={'bones':bones,'meshes':meshes,'anatomy':anatomy,'height':1.68,'profile':profile,'morphs':{},'hairGuides':[],'source':{'license':'CC0 MakeHuman system assets','builder':'tools/character/self-portrait/build.py'}}
(OUT/'character.json').write_text(json.dumps(data,separators=(',',':')))
print([(m['name'],len(m['position'])//3,len(m['index'])//3) for m in meshes]);print({b['name']:b['head'] for b in bones if b['name'] in ['eye_L','eye_R','jaw','head']})
