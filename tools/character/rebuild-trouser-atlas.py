"""Deterministic bind-pose reparameterization; source triangles/weights are immutable.
Four longitudinal leg charts; independent detail fronts, backs and edge strips.
"""
import gzip,json,math,hashlib,subprocess,itertools,runpy
seam_tools=runpy.run_path("tools/character/trouser-seams.py");front_labels=seam_tools["front_labels"];unfold_gusset=seam_tools["unfold_gusset"];untangle_chart=seam_tools["untangle_chart"]
from pathlib import Path
OUT=Path('artifacts/cait-trouser-authoring');OUT.mkdir(exist_ok=True)
src=json.load(gzip.open(OUT/'source-meshes.json.gz','rt'))
meshes=[m for m in src['meshes'] if m['component']=='06_Trousers' or 'belt_loop' in m['name']]
charts=[]
outlines={}
def find_outlines(v):
 if isinstance(v,dict):
  if 'outline' in v:outlines[v['name']]=v['outline']
  for a in v.values():find_outlines(a)
 elif isinstance(v,list):
  for a in v:find_outlines(a)
find_outlines(src['preset'])
def cross(a,b):return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
def sub(a,b):return [x-y for x,y in zip(a,b)]
def length(a):return math.sqrt(sum(x*x for x in a))
def uvarea(p):return (p[1][0]-p[0][0])*(p[2][1]-p[0][1])-(p[1][1]-p[0][1])*(p[2][0]-p[0][0])
for m in meshes:
 a=m['attributes'];pos=a['position']['array'];old=a['uv']['array'];xyz=lambda i:pos[i*3:i*3+3];tex=lambda i:old[i*2:i*2+2];groups={}
 if any(word in m['name'] for word in ('patch','pocket','waistband')):
  assert len(old)%4==0 and old[:len(old)//2]==old[len(old)//2:], 'Unexpected solidifyGarment vertex layout: '+m['name']
 # Sample local leg axes to avoid projecting muscle bulges into the atlas.
 bins={}
 if m['name']=='Classic_trousers':
  for i in set(m['index']):
   x,y,z=xyz(i);key=(x>=0,round(y/.025));bins.setdefault(key,[]).append((x,z))
 rings={}
 for key in bins:
  side,row=key;near=[q for j in range(row-1,row+2) for q in bins.get((side,j),[])];lo=[min(q[k] for q in near) for k in [0,1]];hi=[max(q[k] for q in near) for k in [0,1]]
  rings[key]=[(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,max(.014,(hi[0]-lo[0]+hi[1]-lo[1])/4)]
 def ring(p):
  x,y,z=p;side=x>=0;row=math.floor(y/.025);t=y/.025-row;fallback=rings[(side,round(y/.025))];a=rings.get((side,row),fallback);b=rings.get((side,row+1),fallback);v=[a[k]+(b[k]-a[k])*t for k in range(3)];return v[:2],v[2]
 labels=front_labels(m,ring) if m["name"]=="Classic_trousers" else None
 depths={}
 for i in set(m['index']):
  p=xyz(i);key=tuple(tex(i));depth=math.hypot(p[0],p[2]) if 'waistband' in m['name'] else p[2]
  depths.setdefault(key,[]).append(depth)
 for k in range(0,len(m['index']),3):
  ids=m['index'][k:k+3];p=list(map(xyz,ids));o=list(map(tex,ids));area=length(cross(sub(p[1],p[0]),sub(p[2],p[0])))/2
  if area<1e-14:continue
  if m['name']=='Classic_trousers':
   center=[sum(q[j] for q in p)/3 for j in range(3)];axis,r=ring(center);front=labels[k//3];side='left' if center[0]>=0 else 'right';key=side+('_front_leg' if front else '_rear_leg');key=key.replace('_leg','_crotch_gusset') if abs(center[0])<.045 and center[1]>.74 else key;uv=[]
   for q in p:
    c,r=ring(q);angle=math.atan2(q[0]-c[0],q[2]-c[1]);angle=angle if front else (angle-math.pi if angle>=0 else angle+math.pi);uv.append([angle*r,q[1]])
  else:
   det=uvarea(o)
   if any(word in m['name'] for word in ('patch','pocket','waistband')):
    # solidifyGarment appends an exact second vertex block, then wall triangles.
    # Use that construction identity, not UV winding or displaced Z, to classify.
    half=len(pos)//6
    det=1 if all(i<half for i in ids) else -1 if all(i>=half for i in ids) else 0
   if abs(det)>1e-11:
    key=m['name']+('_front' if det>0 else '_back');uv=o
    if m['name']=='Classic_trousers_binding':key+='_'+str(k//6)
    if 'pocket_front' in m['name']:
     path=outlines[m['name']][:8];uv=[]
     for point in p:
      candidates=[];distance=0
      for A,B in zip(path,path[1:]):
       dx,dy=B[0]-A[0],B[1]-A[1];L=math.hypot(dx,dy);t=max(0,min(1,((point[0]-A[0])*dx+(point[1]-A[1])*dy)/L**2));ex=point[0]-A[0]-t*dx;ey=point[1]-A[1]-t*dy
       candidates.append((ex*ex+ey*ey,distance+t*L,(ex*-dy+ey*dx)/L));distance+=L
      _,u,v=min(candidates);uv.append([u,v])
   else:
    # Continuous perimeter strip. Internal triangulation walls share this
    # concealed thickness chart; exposed front/back surfaces stay independent.
    key=m['name']+'_thickness';uv=[]
    angles=[math.atan2(q[1]-.5,q[0]-.5) for q in o]
    if max(angles)-min(angles)>math.pi:angles=[v+2*math.pi if v<0 else v for v in angles]
    for q,t,angle in zip(p,o,angles):
     depth=math.hypot(q[0],q[2]) if 'waistband' in m['name'] else q[2];ds=depths[tuple(t)];delta=max(ds)-min(ds)
     uv.append([angle, (depth-min(ds))/delta*.025 if delta>1e-9 else 0])
    if abs(uvarea(uv))<1e-14:
     u=sub(p[1],p[0]);v=sub(p[2],p[0]);l=length(u);x=sum(u[j]*v[j] for j in range(3))/l;uv=[[0,0],[l,0],[x,2*area/l]]
  g=groups.setdefault(key,{'name':key,'mesh':m['name'],'material':m['material'],'triangles':[],'area3d':0,'areaUV':0});g['triangles'].append({'source':ids,'uv':uv});g['area3d']+=area;g['areaUV']+=abs(uvarea(uv))/2
 frontUV={}
 for g in groups.values():
  if 'gusset' in g['name'] or ('patch' in g['name'] and g['name'].endswith('_front')):unfold_gusset(g,m)
  if 'patch' in m['name'] or 'pocket_front' in m['name']:
   if g['name'].endswith('_front'):
    untangle_chart(g)
    frontUV={i:uv[:] for t in g['triangles'] for i,uv in zip(t['source'],t['uv'])}
   elif g['name'].endswith('_back'):
    for t in g['triangles']:t['uv']=[frontUV[i-len(pos)//6][:] for i in t['source']]
    g['areaUV']=sum(abs(uvarea(t['uv']))/2 for t in g['triangles'])
  if not g['areaUV']:raise ValueError(g['name'])
  factor=math.sqrt(g['area3d']/g['areaUV']);vs=[v for t in g['triangles'] for v in t['uv']];lo=[min(v[k] for v in vs) for k in [0,1]];hi=[max(v[k] for v in vs) for k in [0,1]]
  g['size']=[(hi[k]-lo[k])*factor for k in [0,1]]
  for t in g['triangles']:t['uv']=[[(v[k]-lo[k])*factor for k in [0,1]] for v in t['uv']]
  if g['name'].endswith('_back') or g['name'].endswith('_thickness'):
   # Concealed backing gets lower density; all visible artwork keeps equal area density.
   detailScale=.7;g['densityScale']=detailScale;g['size']=[v*detailScale for v in g['size']]
   for t in g['triangles']:t['uv']=[[u*detailScale,v*detailScale] for u,v in t['uv']]
  if g['name'].endswith('_leg'):
   # Area-preserving grain-aligned chart aspect adjustment, reported in metrics.
   aspect=.90;g['grainAspect']=aspect;g['size']=[g['size'][0]*aspect,g['size'][1]/aspect]
   for t in g['triangles']:t['uv']=[[u*aspect,v/aspect] for u,v in t['uv']]
  charts.append(g)
# Rectangle packing with a common physical scale and 8px padding. No rotations.
charts.sort(key=lambda g:(not g['name'].endswith('_leg'),-max(g['size'])))
main=[g for g in charts if g['name'].endswith('_leg')]
# Evaluate all panel orders and 180-degree orientations before scaling.
# Profiles use the SAME top-down coordinates as the exported PNG, including
# different panel heights; the previous packer compared bottom-aligned rows.
variants=[]
for gi,g in enumerate(main):
 for rotate in (False,True):
  profile={}
  for tri in g['triangles']:
   pts=[([g['size'][0]-u,v] if rotate else [u,g['size'][1]-v]) for u,v in tri['uv']]
   for a,b in zip(pts,pts[1:]+pts[:1]):
    steps=max(1,math.ceil(abs(b[1]-a[1])*2048))
    for j in range(steps+1):
     t=j/steps;u=a[0]+(b[0]-a[0])*t;row=round((a[1]+(b[1]-a[1])*t)*2048);q=profile.setdefault(row,[u,u]);q[0]=min(q[0],u);q[1]=max(q[1],u)
  variants.append((gi,rotate,profile))
separations={}
for ai,(ag,ar,a) in enumerate(variants):
 for bi,(bg,br,b) in enumerate(variants):
  if ag==bg:continue
  separations[ai,bi]=max((a[r][1]-q[0] for row,q in b.items() for r in range(row-10,row+11) if r in a),default=0)
best=None
for order in itertools.permutations(range(4)):
 for flips in itertools.product((0,1),repeat=4):
  vs=[2*i+f for i,f in zip(order,flips)];xs=[]
  for i,v in enumerate(vs):xs.append(max([0]+[xs[j]+separations[vs[j],v]+.006 for j in range(i)]))
  width=max(x+main[variants[v][0]]['size'][0] for x,v in zip(xs,vs))
  if best is None or width<best[0]:best=(width,vs,xs)
_,vs,xs=best
ordered=[]
for v,x in zip(vs,xs):
 gi,rot,_=variants[v];g=main[gi];g['rotated180']=rot;g['packX']=x;g['packingProfile']=variants[v][2]
 if rot:
  for t in g['triangles']:t['uv']=[[g['size'][0]-u,g['size'][1]-v] for u,v in t['uv']]
 ordered.append(g)
charts=ordered+sorted([g for g in charts if not g['name'].endswith('_leg')],key=lambda g:-g['size'][0]*g['size'][1]);main=ordered

def pack(scale):
 result=[(8+g['packX']*scale,8) for g in main]
 if max(x+g['size'][0]*scale+8 for g,(x,y) in zip(main,result))>2040:return None
 # Occupancy rows let small islands use the space beside tapered legs,
 # instead of reserving one wasteful full-width strip beneath every leg.
 cell=4;N=512;rows=[0]*N;full=(1<<N)-1
 rows[0]=rows[-1]=full
 for y in range(1,N-1):rows[y]=1|(1<<(N-1))
 for g,(x,y) in zip(main,result):
  for row,(left,right) in g['packingProfile'].items():
   Y=(y+4+row/2048*scale)/cell;L=max(0,math.floor((x+left*scale)/cell));R=min(N,math.ceil((x+8+right*scale)/cell));bits=((1<<(R-L))-1)<<L
   for j in range(max(0,math.floor(Y)-1),min(N,math.ceil(Y)+2)):rows[j]|=bits
 rotations=[False]*len(main)
 for g in charts[len(main):]:
  options=[]
  for rotated in (False,True):
   sizes=list(reversed(g['size'])) if rotated else g['size']
   w,h=[max(1,math.ceil((s*scale+8)/cell)) for s in sizes]
   if w>=N or h>=N:continue
   for y in range(1,N-h):
    blocked=0
    for row in rows[y:y+h]:blocked|=row
    starts=(~blocked)&full;length=1
    while length*2<=w:starts&=starts>>length;length*=2
    if w>length:starts&=starts>>(w-length)
    if starts:
     x=(starts&-starts).bit_length()-1;options.append((y,x,rotated,w,h));break
  if not options:return None
  y,x,rotated,w,h=min(options);bits=((1<<w)-1)<<x
  for j in range(y,y+h):rows[j]|=bits
  result.append((x*cell,y*cell));rotations.append(rotated)
 return result,rotations
lo,hi=50,4000
for _ in range(16):
 mid=(lo+hi)/2
 if pack(mid):lo=mid
 else:hi=mid
placements,rotations=pack(lo);output=[]
for g,rotated in zip(charts,rotations):
 g['packingQuarterTurn']=rotated
 if rotated:
  width,height=g['size'];g['size']=[height,width]
  for t in g['triangles']:t['uv']=[[v,width-u] for u,v in t['uv']]
for m in meshes:
 result={'name':m['name'],'sourceMaterial':m['material'],'index':[],'attributes':{k:{'itemSize':v['itemSize'],'array':[]} for k,v in m['attributes'].items()},'sourceVertex':[],'triangleCharts':[]};remap={}
 for chart_id,(g,(x,y)) in enumerate(zip(charts,placements)):
  if g['mesh']!=m['name']:continue
  for tri in g['triangles']:
   for src_id,uv in zip(tri['source'],tri['uv']):
    newuv=[(x+4+uv[0]*lo)/2048,1-(y+4+g['size'][1]*lo-uv[1]*lo)/2048];key=(chart_id,src_id,tuple(newuv))
    if key not in remap:
     remap[key]=len(result['sourceVertex']);result['sourceVertex'].append(src_id)
     for name,a in m['attributes'].items():result['attributes'][name]['array'].extend(newuv if name=='uv' else a['array'][src_id*a['itemSize']:(src_id+1)*a['itemSize']])
    result['index'].append(remap[key])
   result['triangleCharts'].append(chart_id)
 output.append(result)
summary={'sourceCommit':subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip(),'resolution':2048,'padding':8,'texelsPerMeter':lo,'islands':[{k:v for k,v in g.items() if k not in ('triangles','profile','packingProfile')}|{'id':i,'pixelOrigin':placements[i]} for i,g in enumerate(charts)],'sourceMaterials':[m for m in src['materials'] if m['id'] in {m['material'] for m in meshes}],'meshes':output}
(OUT/'atlas-data.json').write_text(json.dumps(summary,separators=(',',':')))
print(json.dumps({'charts':len(charts),'density':lo,'areaCoverage':sum(g['area3d']*g.get('densityScale',1)**2 for g in charts)*lo*lo/2048**2,'triangles':sum(len(m['index'])//3 for m in output)},indent=2))
