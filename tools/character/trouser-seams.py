"""Choose front/rear seams along mesh edges, penalizing lateral zigzags.
Minimum-cut of the triangle adjacency graph; no vertex movement or retriangulation.
"""
import math,collections,sys
sys.setrecursionlimit(100000)
def front_labels(mesh,ring):
 p=mesh['attributes']['position']['array'];ix=mesh['index'];points=[p[i:i+3] for i in range(0,len(p),3)]
 welded={};ids=[]
 for q in points:ids.append(welded.setdefault(tuple(round(v,6) for v in q),len(welded)))
 centers=[];edges={};count=len(ix)//3
 for t in range(count):
  tri=ix[t*3:t*3+3];centers.append([sum(points[i][k] for i in tri)/3 for k in range(3)])
  for a,b in zip(tri,tri[1:]+tri[:1]):edges.setdefault(tuple(sorted((ids[a],ids[b]))),[]).append((t,a,b))
 graph=[[] for _ in range(count+2)];source=count;sink=count+1
 def edge(a,b,c):
  graph[a].append([b,c,len(graph[b])]);graph[b].append([a,0.,len(graph[a])-1])
 for i,c in enumerate(centers):
  axis,r=ring(c);d=c[2]-axis[1]
  # Anchor unambiguous front and rear; only a narrow seam corridor can move.
  cost=1e6 if abs(d)>.018 else abs(d)*.6
  edge(source,i,cost if d>=0 else 0);edge(i,sink,cost if d<0 else 0)
 for entries in edges.values():
  if len(entries)!=2:continue
  (a,i,j),(b,_,_)=entries
  if (centers[a][0]>=0)!=(centers[b][0]>=0):continue
  d=[points[i][k]-points[j][k] for k in range(3)];L=math.sqrt(sum(x*x for x in d));cost=L+5*math.hypot(d[0],d[2]);edge(a,b,cost);edge(b,a,cost)
 while True:
  level=[-1]*len(graph);level[source]=0;q=collections.deque([source])
  while q:
   a=q.popleft()
   for b,c,_ in graph[a]:
    if c>1e-10 and level[b]<0:level[b]=level[a]+1;q.append(b)
  if level[sink]<0:break
  current=[0]*len(graph)
  def send(a,flow):
   if a==sink:return flow
   while current[a]<len(graph[a]):
    e=graph[a][current[a]];b,c,rev=e
    if c>1e-10 and level[b]==level[a]+1:
     v=send(b,min(flow,c))
     if v>1e-10:e[1]-=v;graph[b][rev][1]+=v;return v
    current[a]+=1
   return 0
  while send(source,1e12)>1e-10:pass
 seen={source};q=[source]
 for a in q:
  for b,c,_ in graph[a]:
   if c>1e-10 and b not in seen:seen.add(b);q.append(b)
 return [i in seen for i in range(count)]

def unfold_gusset(g,mesh):
 """Tutte disk embedding: convex arclength boundary, positive interior weights."""
 p=mesh['attributes']['position']['array'];key=lambda i:tuple(round(v,7) for v in p[i*3:i*3+3]);verts={};source={};tris=[]
 for t in g['triangles']:
  ids=[]
  for i in t['source']:
   k=key(i);j=verts.setdefault(k,len(verts));source[i]=j;ids.append(j)
  tris.append(ids)
 points=list(verts);adj=[set() for _ in points];edges={}
 for ids in tris:
  for a,b in zip(ids,ids[1:]+ids[:1]):adj[a].add(b);adj[b].add(a);edges[tuple(sorted((a,b)))]=edges.get(tuple(sorted((a,b))),0)+1
 boundary={}
 for (a,b),n in edges.items():
  if n==1:boundary.setdefault(a,[]).append(b);boundary.setdefault(b,[]).append(a)
 if any(len(n)!=2 for n in boundary.values()):raise ValueError('Non-disk gusset boundary '+g['name'])
 first=min(boundary);loop=[first];previous=None;current=first
 while True:
  nxt=next(v for v in boundary[current] if v!=previous)
  if nxt==first:break
  loop.append(nxt);previous,current=current,nxt
 if len(loop)!=len(boundary):
  if 'gusset' in g['name']:raise ValueError('Multiple gusset boundary loops '+g['name'])
  loop=list(boundary)
 # Least-squares conformal map. A circular boundary avoided flips but
 # stretched this long, curved crotch patch severely; free the boundary.
 anchor0=max(loop,key=lambda i:math.dist(points[i],points[loop[0]]))
 anchor1=max(loop,key=lambda i:math.dist(points[i],points[anchor0]))
 N=len(points);fixed={anchor0:0.,anchor0+N:0.,anchor1:math.dist(points[anchor0],points[anchor1]),anchor1+N:0.}
 free=[i for i in range(2*N) if i not in fixed];lookup={v:i for i,v in enumerate(free)};rows=[];rhs=[]
 for ids in tris:
  A,B,C=[points[i] for i in ids];e=[B[k]-A[k] for k in range(3)];f=[C[k]-A[k] for k in range(3)];L=math.sqrt(sum(v*v for v in e));x=sum(e[k]*f[k] for k in range(3))/L;h=math.sqrt(max(1e-20,sum(v*v for v in f)-x*x));w=math.sqrt(L*h/2)
  dx=[-1/L,1/L,0];dy=[(x/L-1)/h,-x/L/h,1/h]
  for coeff in ([v*w for v in dx]+[-v*w for v in dy],[v*w for v in dy]+[v*w for v in dx]):
   keys=ids+[i+N for i in ids];rows.append([(lookup[k],c) for k,c in zip(keys,coeff) if k in lookup]);rhs.append(-sum(fixed[k]*c for k,c in zip(keys,coeff) if k in fixed))
 n=len(free);diag=[0.]*n;b=[0.]*n
 for row,v in zip(rows,rhs):
  for i,c in row:diag[i]+=c*c;b[i]+=c*v
 def product(x):
  result=[0.]*n
  for row in rows:
   value=sum(c*x[i] for i,c in row)
   for i,c in row:result[i]+=c*value
  return result
 sol=[0.]*n;r=b[:];z=[v/max(diag[i],1e-20) for i,v in enumerate(r)];direction=z[:];rz=sum(a*b for a,b in zip(r,z));initial=rz
 for iteration in range(2500):
  Ad=product(direction);den=sum(a*b for a,b in zip(direction,Ad))
  if den<1e-30:break
  alpha=rz/den;sol=[a+alpha*b for a,b in zip(sol,direction)];r=[a-alpha*b for a,b in zip(r,Ad)];z=[v/max(diag[i],1e-20) for i,v in enumerate(r)];nextRz=sum(a*b for a,b in zip(r,z))
  if nextRz<max(1e-22,initial*1e-18):break
  beta=nextRz/rz;direction=[a+beta*b for a,b in zip(z,direction)];rz=nextRz
 result=[fixed[i] if i in fixed else sol[lookup[i]] for i in range(2*N)]
 uv=[[-result[i+N],result[i]] for i in range(N)]
 if points[anchor1][1]<points[anchor0][1]:uv=[[-u,-v] for u,v in uv]
 for t in g['triangles']:t['uv']=[uv[source[i]][:] for i in t['source']]
 g['areaUV']=sum(abs((t['uv'][1][0]-t['uv'][0][0])*(t['uv'][2][1]-t['uv'][0][1])-(t['uv'][2][0]-t['uv'][0][0])*(t['uv'][1][1]-t['uv'][0][1]))/2 for t in g['triangles'])
 g['parameterization']='least-squares conformal, two boundary pins'

def untangle_chart(g):
 """Remove tiny boundary inversions without touching the mesh or splitting artwork."""
 uv={i:q[:] for t in g['triangles'] for i,q in zip(t['source'],t['uv'])};original={i:p[:] for i,p in uv.items()}
 def area(ids):
  a,b,c=[uv[i] for i in ids];return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
 sign=1 if sum(area(t['source']) for t in g['triangles'])>=0 else -1
 target=max(abs(sum(area(t['source']) for t in g['triangles']))/len(g['triangles'])*1e-5,1e-12)
 for iteration in range(2000):
  bad=0
  for t in g['triangles']:
   ids=t['source'];value=sign*area(ids)
   if value>=target:continue
   bad+=1;a,b,c=[uv[i] for i in ids];grad=[[b[1]-c[1],c[0]-b[0]],[c[1]-a[1],a[0]-c[0]],[a[1]-b[1],b[0]-a[0]]];den=sum(v*v for q in grad for v in q)
   if den<1e-30:continue
   factor=sign*(target*2-value)/den
   for i,q in zip(ids,grad):uv[i]=[uv[i][k]+factor*q[k] for k in (0,1)]
  if not bad:break
 if any(sign*area(t['source'])<=0 for t in g['triangles']):raise ValueError('UV untangle did not converge '+g['name'])
 for t in g['triangles']:t['uv']=[uv[i][:] for i in t['source']]
 g['areaUV']=sum(abs(area(t['source']))/2 for t in g['triangles']);g['boundaryUntangleIterations']=iteration;g['boundaryUntangleMaxTravel']=max(math.dist(original[i],q) for i,q in uv.items())
