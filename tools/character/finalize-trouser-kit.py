import gzip,json,math,hashlib,struct,collections
from pathlib import Path
P=Path('artifacts/cait-trouser-authoring');d=json.loads((P/'atlas-data.json').read_text());src=json.load(gzip.open(P/'source-meshes.json.gz','rt'));byname={m['name']:m for m in src['meshes']};obj=['# Cait trousers: bind pose, metres, Y up. One atlas; no belt/buckle.','mtllib trousers_mesh.mtl'];offset=1;stats=[]
def sha(x):return hashlib.sha256(json.dumps(x,separators=(',',':')).encode()).hexdigest()
def sub(a,b):return [x-y for x,y in zip(a,b)]
def cross(a,b):return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
def norm(a):return math.sqrt(sum(x*x for x in a))
for m in d['meshes']:
 a=m['attributes'];source=byname[m['name']];obj+=['o '+m['name'],'usemtl Cait_trousers_unified'];pos=a['position']['array'];uv=a['uv']['array'];n=a['normal']['array'];stretches=[]
 for key in ['position','normal','skinIndex','skinWeight']:
  size=a[key]['itemSize'];assert all(a[key]['array'][i*size:(i+1)*size]==source['attributes'][key]['array'][j*size:(j+1)*size] for i,j in enumerate(m['sourceVertex'])),(m['name'],key)
 assert collections.Counter(tuple(m['sourceVertex'][i] for i in m['index'][k:k+3]) for k in range(0,len(m['index']),3))==collections.Counter(tuple(source['index'][k:k+3]) for k in range(0,len(source['index']),3)), 'Oriented source triangles must remain identical'
 for i in range(0,len(pos),3):obj.append('v '+' '.join(map(str,pos[i:i+3])))
 for i in range(0,len(uv),2):obj.append('vt '+' '.join(map(str,uv[i:i+2])))
 for i in range(0,len(n),3):obj.append('vn '+' '.join(map(str,n[i:i+3])))
 for k in range(0,len(m['index']),3):
  ids=m['index'][k:k+3];obj.append('f '+' '.join(f'{i+offset}/{i+offset}/{i+offset}' for i in ids));p=[pos[i*3:i*3+3] for i in ids];t=[uv[i*2:i*2+2] for i in ids];e=sub(p[1],p[0]);f=sub(p[2],p[0]);L=norm(e);area=norm(cross(e,f));h=area/L
  if h<1e-10:continue
  x=sum(e[j]*f[j] for j in range(3))/L;u=sub(t[1],t[0]);v=sub(t[2],t[0]);A=u[0]/L;B=(v[0]-u[0]*x/L)/h;C=u[1]/L;D=(v[1]-u[1]*x/L)/h;trace=A*A+B*B+C*C+D*D;det=(A*D-B*C)**2;disc=math.sqrt(max(0,trace*trace-4*det));low=(trace-disc)/2;high=(trace+disc)/2
  if low>1e-14:stretches.append(math.sqrt(high/low))
 stretches.sort();stats.append({'mesh':m['name'],'triangles':len(m['index'])//3,'vertices':len(pos)//3,'geometryAndWeightsExact':True,'sourceTriangleSHA256':sha(source['index']),'sourcePositionSHA256':sha(source['attributes']['position']['array']),'uvSHA256':sha(uv),'anisotropyMedian':stretches[len(stretches)//2] if stretches else None,'anisotropyP95':stretches[int(len(stretches)*.95)] if stretches else None});offset+=len(pos)//3
(P/'trousers_mesh.obj').write_text('\n'.join(obj)+'\n');(P/'trousers_mesh.mtl').write_text('newmtl Cait_trousers_unified\nKd 1 1 1\nmap_Kd trousers_baked_original_basecolor_2048.png\n')
report={k:d[k] for k in ['sourceCommit','resolution','padding','texelsPerMeter','islands','sourceMaterials']};report['meshes']=stats;report['metrics']=json.loads((P/'browser-metrics.json').read_text());report['geometryPreserved']=True;report['uvAudit']=json.loads((P/'uv-audit.json').read_text());assert report['uvAudit']['interIslandOverlapSamples']==0 and report['uvAudit']['visibleSelfOverlapSamples']==0 and report['uvAudit']['outOfBoundsVertices']==0;report['sourceCoverage']=json.loads((P/'source-coverage.json').read_text());report['UVConventions']={'origin':'bottom-left','mainIslands':{g['name']:{'rotated180':g.get('rotated180',False),'packingQuarterTurn':g.get('packingQuarterTurn',False),'grainAspect':g.get('grainAspect',1),'densityScale':g.get('densityScale',1)} for g in d['islands']},'shared':'Only concealed thickness strips may overlap within the same component. No mirrored left/right front or back paint surfaces.','material':'One nonmetallic canvas atlas includes pockets, patches, waistband, binding and loops; separate leather belt and buckle excluded.'};report['files']={p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in P.iterdir() if p.suffix in ['.png','.obj','.glb']};(P/'trousers_material_mapping.json').write_text(json.dumps(report,indent=2))
print(json.dumps(stats,indent=2))
