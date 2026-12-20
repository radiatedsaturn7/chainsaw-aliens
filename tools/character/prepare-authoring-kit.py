from pathlib import Path
import json,hashlib,shutil,math,collections
root=Path('artifacts/cait-texture-authoring-kit');data=json.loads((root/'mesh-data.json').read_text());materials={m['id']:m for m in data['materials']};draw={'components':{},'materials':{},'meshes':{}};islands=[];triangleSharing=collections.defaultdict(list)
def uv_at(m,i,channel='uv'):
 a=m['attributes'][channel]['array'];return a[i*2:i*2+2]
for m in data['meshes']:
 attrs=m['attributes'];pos=attrs['position']['array'];uv=attrs.get('uv');idx=m['index'];name=m['id']+'_'+m['name'];folder=root/m['component'];folder.mkdir(exist_ok=True);(folder/'meshes').mkdir(exist_ok=True)
 # Rest-space OBJ includes exact existing vertex UVs and normals, without re-unwrapping.
 lines=['# Exact generated rest-space geometry; meters, Y up. See mesh-data.json for UV1, colors and skinning.','o '+name,'usemtl '+m['material']]
 lines+=['v '+' '.join(map(str,pos[i:i+3])) for i in range(0,len(pos),3)]
 if uv:lines+=['vt '+' '.join(map(str,uv['array'][i:i+2])) for i in range(0,len(uv['array']),2)]
 normal=attrs.get('normal');
 if normal:lines+=['vn '+' '.join(map(str,normal['array'][i:i+3])) for i in range(0,len(normal['array']),3)]
 for k in range(0,len(idx),3):lines.append('f '+' '.join(f'{i+1}/{i+1}/{i+1}' if uv and normal else f'{i+1}/{i+1}' if uv else str(i+1) for i in idx[k:k+3]))
 (folder/'meshes'/(name+'.obj')).write_text('\n'.join(lines)+'\n')
 if not uv:continue
 # Weld only coincident position+UV vertices; independent overlapping surfaces stay separate.
 parent=list(range(len(pos)//3)); keys={}
 def find(i):
  while parent[i]!=i:parent[i]=parent[parent[i]];i=parent[i]
  return i
 def union(a,b):parent[find(a)]=find(b)
 for i in set(idx):
  key=tuple(round(v,7) for v in pos[i*3:i*3+3]+uv_at(m,i))
  if key in keys:union(i,keys[key])
  else:keys[key]=i
 for k in range(0,len(idx),3):
  a,b,c=idx[k:k+3];union(a,b);union(a,c)
 groups=collections.defaultdict(list)
 for k in range(0,len(idx),3):groups[find(idx[k])].append(k//3)
 meshDraw=[]
 for j,faces in enumerate(groups.values()):
  islandId=f'{m["id"]}_I{j:04d}';tris=[];signed=[0,0,0];bounds=[math.inf,math.inf,-math.inf,-math.inf]
  for f in faces:
   ids=idx[f*3:f*3+3];t=[uv_at(m,i) for i in ids];tris.append(t)
   a,b,c=t;area=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);signed[0 if area>1e-12 else 1 if area< -1e-12 else 2]+=1
   for u,v in t:bounds=[min(bounds[0],u),min(bounds[1],v),max(bounds[2],u),max(bounds[3],v)]
   signature=tuple(sorted(tuple(round(x,6) for x in q) for q in t))
   triangleSharing[(m['material'],signature)].append((islandId,m['id'],f,ids))
  entry={'id':islandId,'mesh':m['id'],'material':m['material'],'triangles':len(faces),'uvBounds':bounds,'uvWinding':{'positive':signed[0],'negative':signed[1],'degenerate':signed[2]},'outsideUnitTile':bounds[0]<-1e-6 or bounds[1]<-1e-6 or bounds[2]>1.000001 or bounds[3]>1.000001}
  islands.append(entry);meshDraw.append({'id':islandId,'triangles':tris})
 draw['meshes'][name]={'component':m['component'],'material':m['material'],'islands':meshDraw}
 draw['components'].setdefault(m['component'],[]).extend(meshDraw)
 draw['materials'].setdefault(m['material'],[]).extend(meshDraw)
# Exact shared triangles, with a spatial mirror check independent of UV winding.
meshBy={m['id']:m for m in data['meshes']};shared=collections.defaultdict(lambda:{'triangles':0,'mirrorTriangles':0})
for entries in triangleSharing.values():
 if len(entries)<2:continue
 for a in entries[1:]:
  first=entries[0];key=tuple(sorted([first[0],a[0]]));record=shared[key];record['triangles']+=1
  def points(e):
   m=meshBy[e[1]];p=m['attributes']['position']['array'];return {tuple(round(x,6) for x in uv_at(m,i)):p[i*3:i*3+3] for i in e[3]}
  x,y=points(first),points(a)
  if x.keys()==y.keys() and all(math.dist([-p[0],p[1],p[2]],y[u])<.00025 for u,p in x.items()) and any(abs(p[0])>.001 for p in x.values()):record['mirrorTriangles']+=1
sharing=[{'islands':list(k),**v,'mirroredAcrossX':v['mirrorTriangles']>0} for k,v in shared.items()]
(root/'uv-islands.json').write_text(json.dumps({'islands':islands,'exactSharedUVTriangles':sharing,'method':'Topology components welded at coincident position+UV (1e-7). Exact UV triangle coincidence at 1e-6. Mirror matches reflect geometry across X with 0.25mm tolerance; negative UV winding alone is not proof of mirrored reuse. Partial overlaps also appear in separately supplied raster overlap diagnostics.'},indent=2))
(root/'uv-drawing-data.json').write_text(json.dumps(draw,separators=(',',':')))
for component in draw['components']:
 subset=[m for m in data['meshes'] if m['component']==component];mats=[materials[x] for x in sorted(set(m['material'] for m in subset))]
 (root/component/'materials.json').write_text(json.dumps({'meshes':[{'id':m['id'],'name':m['name'],'material':m['material']} for m in subset],'materials':mats},indent=2))
shutil.copy2('src/ui/characterStudio/presets/cait.json',root/'Cait.character.json')
print(len(islands),'islands;',len(sharing),'shared pairs;',sum(x['mirroredAcrossX'] for x in sharing),'mirrored pairs')
