from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
import random, json, math, collections, itertools, argparse
parser=argparse.ArgumentParser(description='Generate the Frozen Core companion-progression blueprint.')
parser.add_argument('--out-dir',type=Path,default=Path(__file__).resolve().parent.parent/'docs')
OUT=parser.parse_args().out_dir;OUT.mkdir(parents=True,exist_ok=True)
# Hand-shaped region masks in coarse planning cells. Actual editor tiles and
# room geometry will be authored against these blocks, not a fixed grid scale.
defs=[
 ('H','High-Rise & Radio Towers',23,'#B6A168',[(0,3,12,15),(4,5,8,17),(6,7,10,14),(8,8,12,13)]),
 ('O','Old Office Towers',27,'#8EBC83',[(7,8,6,9),(9,9,2,9),(10,11,1,7),(12,12,2,10),(13,14,4,10),(15,15,8,10)]),
 ('C','Core & Industrial Labs',50,'#849AB9',[(9,10,13,21),(11,12,11,23),(13,15,11,21),(16,17,14,23),(18,18,16,22),(19,20,17,22)]),
 ('T','Frozen Wasteland & Interstate',37,'#D4C9AB',[(6,6,28,32),(7,8,25,34),(9,9,22,32),(10,10,22,35),(11,11,24,35),(12,12,24,32),(13,13,22,29),(14,14,22,32),(15,16,29,34)]),
 ('I','Ice Caves & Flooded Reservoir',41,'#62A8CF',[(17,18,28,34),(19,19,25,36),(20,21,26,36),(22,22,29,37),(23,26,31,37),(27,27,27,36),(28,29,28,35),(30,30,25,31),(31,31,25,29)]),
 ('D','Digital Graveyard',31,'#AB93CD',[(21,21,19,24),(22,22,20,28),(23,26,21,30),(27,27,21,26),(28,29,20,27),(30,30,20,24),(31,31,20,24),(32,33,20,25),(34,34,21,25)]),
 ('F','Deep Thermal Works',34,'#CA745D',[(18,18,10,15),(19,20,9,16),(21,22,11,18),(23,23,5,19),(24,25,5,14),(26,27,8,19),(28,29,10,17),(30,31,13,19),(32,34,15,19)]),
 ('M','Machine Core / Final Upload',18,'#C58C94',[(35,36,18,28),(37,38,19,27),(39,39,21,27),(40,41,22,25)]),
]
masks={}
for k,n,count,color,rects in defs:
 cells={(x,y) for y0,y1,x0,x1 in rects for y in range(y0,y1+1) for x in range(x0,x1+1)}
 assert not any(cells&s for s in masks.values()),(k,[(q,cells&s) for q,s in masks.items() if cells&s])
 masks[k]=cells

# Rectangle merging, with bounded room sizes and a preference for tall rooms.
# All room rectangles remain within the hand-authored mask.
def tile(cells,n,seed):
 for trial in range(100):
  rng=random.Random(seed+trial)
  rr=[(x,y,1,1) for x,y in sorted(cells,key=lambda p:(p[1],p[0]))]
  while len(rr)>n:
   candidates=[]
   for i,a in enumerate(rr):
    x,y,w,h=a
    for j in range(i+1,len(rr)):
     X,Y,W,H=rr[j]; merged=None
     if y==Y and h==H and (x+w==X or X+W==x): merged=(min(x,X),y,w+W,h)
     elif x==X and w==W and (y+h==Y or Y+H==y): merged=(x,min(y,Y),w,h+H)
     if merged:
      _,_,mw,mh=merged; area=mw*mh
      if mw>5 or mh>6 or area>10:continue
      # Bias ascent and broad horizontal rooms; avoid overlong uniform strips.
      score=(1.35 if mh>mw else .95 if mw>mh else 1.15)*(1/(1+.12*(area-2)))
      if mh>=3:score*=1.35
      candidates.append((i,j,merged,score))
   if not candidates:break
   i,j,v,_=rng.choices(candidates,weights=[c[3] for c in candidates],k=1)[0]
   rr.pop(j);rr.pop(i);rr.append(v)
  if len(rr)==n:return sorted(rr,key=lambda r:(r[1],r[0]))
 raise RuntimeError(('could not tile',len(cells),n))

rooms={};at={}
for i,(k,n,count,color,_) in enumerate(defs):
 for j,(x,y,w,h) in enumerate(tile(masks[k],count,20261223+i*1000),1):
  rid=f'{k}{j:02d}';rooms[rid]={'id':rid,'region':k,'x':x,'y':y,'w':w,'h':h,'role':'exploration'}
  for yy in range(y,y+h):
   for xx in range(x,x+w): assert (xx,yy) not in at;at[xx,yy]=rid
assert len(rooms)==261

# Adjacent native planned room geometry defines candidate doors. Each chosen
# edge retains one exact shared cell face, so the plan can be laid out later.
adj=collections.defaultdict(list)
for (x,y),a in at.items():
 for dx,dy in [(1,0),(0,1)]:
  b=at.get((x+dx,y+dy))
  if b and b!=a:
   key=tuple(sorted((a,b)))
   # Door center on the common wall, orientation vertical/horizontal.
   adj[key].append({'x':x+(1 if dx else .5),'y':y+(.5 if dx else 1),'axis':'x' if dx else 'y'})

def closest(k,x,y):
 if (x,y) in at and rooms[at[x,y]]['region']==k:return at[x,y]
 return min((r for r in rooms if rooms[r]['region']==k),key=lambda rid:abs(rooms[rid]['x']+rooms[rid]['w']/2-x)+abs(rooms[rid]['y']+rooms[rid]['h']/2-y))

# Hand-place campaign beats (the initial story is unchanged).
objectives=[
 ('START','C',16,13,'Core discard chamber • operating table and Cait','start'),
 ('SAW','O',4,12,'Chainsaw workshop','ability'),
 ('BAT','H',13,0,'Radio beacon battery pack','ability'),
 ('GAS','T',33,15,'Snowbound gas station • three-wave boss; Cait joins','boss'),
 ('FLAME','F',10,26,'Thermal vault • flamethrower','ability'),
 ('UPLOAD','D',24,26,'Digital Graveyard • last connection ward','story'),
 ('ARM','D',24,26,'Recover a reinforced industrial arm assembly for Cait','ability'),
 ('FINAL','M',23,41,'Machine core • later story destination','future')
]
features=[]
for marker,k,x,y,name,kind in objectives:
 rid=closest(k,x,y);rooms[rid]['name']=name;rooms[rid]['role']=kind
 if marker=='ARM':rooms[rid]['name']='Last Connection Ward • Cait reinforced arms'
 features.append({'marker':marker,'room':rid,'name':name,'kind':kind})
# Deliberate regional transitions. Only one initial way out of the Core,
# story-wall into Tundra and Cait-only lab gate remain locked as before.
link_specs=[
 ('C','O',(11,13),'normal','Initial westward route'),
 ('O','H',(10,7),'saw','Chainsaw clears collapsed timber and elevator barricade'),
 ('H','C',(13,9),'switch','Tower return shortcut, switch opens from tower side'),
 ('C','T',(22,13),'story','Cait breaks the right wall'),
 ('T','I',(29,17),'normal','Ice cave descent'),
 ('I','T',(34,17),'normal','Cave exit near gas station'),
 ('C','F',(16,19),'steel','Cait can breach steel after gas station'),
 ('C','D',(21,21),'flame','Thaw upload campus access'),
 ('F','D',(19,22),'flame','Thaw thermal/archives return link'),
 ('I','D',(31,25),'flame','Flooded archive shortcut'),
 ('I','D',(27,28),'switch','Reservoir relay return'),
 ('D','M',(23,35),'arm','Reinforced arms destroy pressure door to Machine Core'),
 ('F','M',(18,35),'arm','Reinforced arms destroy the deep service door')
]
doors={}
def add(key,kind='normal',note=''):
 if key in doors:return
 opts=adj[key]
 # Center selected adjacent wall segment, favor vertical shafts when possible
 pos=opts[len(opts)//2]
 doors[key]={'a':key[0],'b':key[1],'kind':kind,'note':note,**pos}
def cross(k,l,target,kind,note):
 bestkey=None;bestpos=None;score=math.inf
 for key,opts in adj.items():
  if {rooms[e]['region'] for e in key}!={k,l} or key in doors:continue
  for pos in opts:
   v=abs(pos['x']-target[0])+abs(pos['y']-target[1])
   if v<score:score,bestkey,bestpos=v,key,pos
 if not bestkey:raise RuntimeError('missing inter-region adjacency '+k+l)
 doors[bestkey]={'a':bestkey[0],'b':bestkey[1],'kind':kind,'note':note,**bestpos}
for k,l,t,g,desc in link_specs:cross(k,l,t,g,desc)

# Construct intentional intra-biome loops, using adjacent edges only, with
# randomized DFS spanning trees biased toward vertical paths plus a modest
# number of redundant links. Locks placed only on redundant links so early
# story access cannot be accidentally made impossible.
rng=random.Random(992942)
for k,name,count,color,_ in defs:
 nodes={rid for rid,r in rooms.items() if r['region']==k}
 graph=collections.defaultdict(list)
 for key,opts in adj.items():
  if set(key)<=nodes:
   a,b=key;axis=opts[0]['axis'];graph[a].append((b,axis));graph[b].append((a,axis))
 start=next((o['room'] for o in features if o['room'].startswith(k)),sorted(nodes)[0])
 seen={start}; stack=[start]
 while stack:
  u=stack[-1];choices=[(v,ax) for v,ax in graph[u] if v not in seen]
  if not choices:stack.pop();continue
  v,ax=rng.choices(choices,weights=[1.8 if a=='y' else 1 for _,a in choices],k=1)[0]
  add(tuple(sorted((u,v))));seen.add(v);stack.append(v)
 assert seen==nodes,(k,len(seen),len(nodes))
 extras=[key for key in adj if set(key)<=nodes and key not in doors]
 rng.shuffle(extras);extras=extras[:max(2,round(count*.27))]
 for i,key in enumerate(extras):
  # Secondary locks used for optional shortcuts, never forced early.
  kind='normal' if i%4 in [0,1] else 'switch' if i%4==2 else 'flame' if k in ['I','D','F','T'] else 'steel' if k in ['C','M'] else 'normal'
  add(key,kind,'Optional shortcut' if kind!='normal' else 'Alternate loop')

# Original room geometry remains unchanged. Place new abilities on concrete
# doors or an interior landing immediately before the indicated connector.
def retag(a,b,kind,note,**extra):
 z=doors[tuple(sorted((a,b)))];z.update(kind=kind,note=note,**extra)
# The discard chamber starts locked on the east and above, with exactly one
# accessible west door; don't force the first player to leave via the right.
del doors[('C19','C21')]
add(('C17','C21'),'normal','First exit from the discard chamber; west toward offices')
retag('C21','C22','story','Cait breaches the east wall in the operating-table scene')
retag('C01','H23','switch','Return switch can only be activated from tower side',open_from='H23')
retag('D24','I28','switch','Archive relay releases this door only from the archive side',open_from='D24')
retag('F15','F16','boost','Mandatory raised service ledge in F16 before the flame vault; no unassisted air jump',approach='F16')
retag('C21','C24','boost','Return to discard chamber for a high storage hatch after Cait joins',approach='C24')
retag('T05','T09','boost','Roof hatch leads to optional cache; approach from lower floor',approach='T09')
retag('I24','I36','boost','Flooded reservoir upper exit: boost from a dry landing',approach='I36')
retag('D16','D19','hold','Cait braces a pressure hatch while Rob crosses alone; recover her arm assembly, then use a mechanical relief control to reunite',approach='D19',release_from='D16')
retag('F23','F28','hold','Optional pressure-door shortcut; Cait must hold it until Rob unlatches the far side',approach='F23',release_from='F28')
retag('D22','D29','hold','Optional old upload machinery service shortcut',approach='D22',release_from='D29')

# Short early loop instead of exposing the entire 77-room Core+office wing
# before the first upgrade. Pick the shortest westward path to the chainsaw
# and a few neighboring exploration rooms, then mark its ordinary frontier
# with damaged, visibly saw-cuttable barricades.
early_graph=collections.defaultdict(set)
for z in doors.values():
 if z['kind'] in ('normal','switch') and not z.get('open_from'):
  early_graph[z['a']].add(z['b']);early_graph[z['b']].add(z['a'])
start_id=next(f['room'] for f in features if f['marker']=='START')
saw_id=next(f['room'] for f in features if f['marker']=='SAW')
q=collections.deque([[start_id]]);visited={start_id}
while q:
 path=q.popleft()
 if path[-1]==saw_id:break
 for v in sorted(early_graph[path[-1]]):
  if v not in visited:visited.add(v);q.append(path+[v])
else:raise RuntimeError('No initial westward path to chainsaw')
first_rooms=set(path)
q=collections.deque(path)
while q and len(first_rooms)<18:
 u=q.popleft()
 for v in sorted(early_graph[u]):
  if len(first_rooms)>=18:break
  if v not in first_rooms:first_rooms.add(v);q.append(v)
for z in doors.values():
 if z['kind'] in ('normal','switch') and not z.get('open_from') and ((z['a'] in first_rooms)!=(z['b'] in first_rooms)):
  z.update(kind='saw',note='Damaged barricade: return with the chainsaw')
# Distinct checkpoints and optional reward niches placed in each region.
for k,name,count,color,_ in defs:
 rs=[r for r in rooms.values() if r['region']==k and r['role']=='exploration']
 rs.sort(key=lambda r:(r['y'],r['x']))
 for idx in [len(rs)//3,2*len(rs)//3]:
  r=rs[idx];r['role']='checkpoint'
 for idx in [int(len(rs)*.18),int(len(rs)*.83)]:
  if rs[idx]['role']=='exploration':rs[idx]['role']='cache'
assert len(rooms)==261

# Stateful graph reachability. The two cross-biome switches cannot be
# magically opened from the wrong side. The hold mechanic is a temporary
# traversal obligation; a one-sided release lets Cait rejoin after crossing.
neighbors=collections.defaultdict(list)
for z in doors.values():
 for u,v in ((z['a'],z['b']),(z['b'],z['a'])):
  neighbors[u].append((v,z))
def reachable(start,allowed):
 seen={start};q=collections.deque([start])
 while q:
  u=q.popleft()
  for v,z in neighbors[u]:
   if z['kind'] not in allowed or v in seen:continue
   if z.get('open_from') and u!=z['open_from']:continue
   seen.add(v);q.append(v)
 return seen
feat={f['marker']:f['room'] for f in features};start=feat['START']
stages=[
 ('No upgrades',{'normal','switch'}),
 ('Chainsaw',{'normal','switch','saw'}),
 ('Battery and story breach',{'normal','switch','saw','story'}),
 ('Cait recruited',{'normal','switch','saw','story','steel','boost','hold'}),
 ('Flamethrower',{'normal','switch','saw','story','steel','boost','hold','flame'}),
 ('Reinforced arms',{'normal','switch','saw','story','steel','boost','hold','flame','arm'})
]
reach=[reachable(start,allowed) for _,allowed in stages]
assert feat['SAW'] in reach[0] and feat['BAT'] not in reach[0]
assert feat['BAT'] in reach[1] and feat['GAS'] not in reach[1]
assert feat['GAS'] in reach[2] and feat['FLAME'] not in reach[2]
assert feat['FLAME'] not in reachable(start,stages[3][1]-{'boost'})
assert feat['FLAME'] in reach[3] and feat['UPLOAD'] not in reach[3]
assert feat['ARM'] not in reachable(start,stages[4][1]-{'hold'})
assert feat['ARM'] in reach[4] and feat['FINAL'] not in reach[4]
assert feat['FINAL'] in reach[5] and len(reach[5])==261
plan={'title':'Frozen Core / Last on the Grid — Cait traversal floor plan','status':'concept blueprint; power-ups not all built','grid_units':'planning cells; not literal editor tiles or screens','room_target':261,
 'regions':[{'id':k,'name':n,'rooms':c,'color':color} for k,n,c,color,_ in defs],
 'rooms':list(rooms.values()),'doors':list(doors.values()),'story_beats':features,
 'ability_progression':[
 {'id':'saw','unlocked_at':feat['SAW'],'gate':'saw','verb':'cut damaged barricades','status':'existing'},
 {'id':'battery','unlocked_at':feat['BAT'],'verb':'reanimate operating-table robot; triggers story breach','status':'existing'},
 {'id':'cait','unlocked_at':feat['GAS'],'verb':'breach ordinary steel; grounded boost after holding Up three seconds; brace heavy pressure doors via contextual Use','status':'boost and hold prototype under development'},
 {'id':'flame','unlocked_at':feat['FLAME'],'gate':'flame','verb':'thaw frozen machinery','status':'existing'},
 {'id':'arm','unlocked_at':feat['ARM'],'gate':'arm','verb':'permanently break reinforced pressure doors previously requiring Cait to brace them','status':'planned later upgrade'}],
 'reachability':[{'after':name,'reachable_rooms':len(rs)} for (name,_),rs in zip(stages,reach)],
 'sequence':['Core: only west opens','Office chainsaw required to reach high-rises','High-rise radio battery','Return to operating table; Cait wakes and breaks right wall','Tundra, interstate, cave, gas-station boss; Cait joins','Return to labs. Cait breaches steel and boosts Rob to the raised vault entrance','Recover flamethrower in Deep Thermal Works','Thaw Digital Graveyard: Cait holds a pressure hatch; Rob crosses alone and releases the mechanism','Cait receives reinforced arms in the Last Connection Ward','Reinforced doors unlock Machine Core; final story still to be authored'],
 'mechanic_requirements':[
 'Boost: hold Up for three seconds, grounded Rob; Cait must be recruited, alive, available and close enough; no midair repeat; a deliberate visible lift launches Rob. Reflowed pre-recruit rooms must be passable without ordinary double jump.',
 'Hold: use the existing contextual interaction; Cait braces the door at its authored side, Rob traverses alone, and uses a clearly marked far-side bypass to release her. No free companion teleport while holding; provide accessible cancel and death recovery.',
 'Arm: acquired later, permanent strengthened arms allow Cait to break pressure doors rather than hold them. Ordinary steel breach stays available after recruitment; upgraded doors use distinct visual construction and feedback.',
 'No new permanent ability is awarded by simply entering a room; story beats and pickup gates remain explicit.'
 ],
 'notes':['Build and verify one tier at a time, preserve story and save behavior.','Do not copy Metroid maps or room art.','Existing 51 staged rooms and 7-room vertical prototype are reference assets; coordinates here are target planning cells, not in-game coordinates.','Reachability is a graph-level check, not a geometry/physics playtest. Interior boost ledges and pressure gates must be authored and physically tested.']}

(OUT/'frozen-core-world-plan.json').write_text(json.dumps(plan,indent=2)+'\n')
print('validated',len(rooms),'rooms,',len(doors),'doors',collections.Counter(z['kind'] for z in doors.values()),'vertical connectors',sum(d['axis']=='y' for d in doors.values()))

# High-resolution in-world-inspired schematic. Actual room rectangles and
# connectors come directly from the file above.
cell=79; x0=112; y0=250
maxx=max(x for x,y in at)+1;maxy=max(y for x,y in at)+1
W=x0+maxx*cell+80; H=y0+maxy*cell+462
img=Image.new('RGB',(W,H),'#101723');d=ImageDraw.Draw(img)
FONT='/usr/share/fonts/truetype/dejavu/DejaVuSans';font=lambda n,b=False:ImageFont.truetype(FONT+('-Bold' if b else '')+'.ttf',n)
def color(c):return tuple(int(c[i:i+2],16) for i in [1,3,5])
def blend(a,b,t):return tuple(round(x*(1-t)+y*t) for x,y in zip(a,b))
d.text((x0,55),'FROZEN CORE  /  WORLD FLOOR PLAN',font=font(67,True),fill='#F2F5F8')
d.text((x0,143),'TARGET DESIGN  •  261 rooms  •  CAIT traversal and reinforced arm progression',font=font(30),fill='#B8C6D9')
palette={k:color(c) for k,_,_,c,_ in defs}
for x in range(maxx+1):d.line((x0+x*cell,y0,x0+x*cell,y0+maxy*cell),fill='#1a2433',width=1)
for y in range(maxy+1):d.line((x0,y0+y*cell,x0+maxx*cell,y0+y*cell),fill='#1a2433',width=1)
for r in rooms.values():
 x=x0+r['x']*cell;y=y0+r['y']*cell;w=r['w']*cell;h=r['h']*cell;col=palette[r['region']]
 d.rectangle((x+5,y+5,x+w-5,y+h-5),fill=blend(col,(20,31,44),.66),outline=col,width=3)
 d.text((x+13,y+10),r['id'],font=font(20,True),fill='#F3F6F9')
 if r['role'] in ['checkpoint','cache']:
  sym='S' if r['role']=='checkpoint' else '+'
  d.ellipse((x+w-39,y+h-39,x+w-11,y+h-11),fill='#1c3544',outline='#c7e4df',width=2)
  d.text((x+w-31,y+h-37),sym,font=font(19,True),fill='#d9f5f1')
# Door marks on shared wall, with white normal links and accent colors for gates.
gatecol={'normal':'#d8e1e6','switch':'#f6cd72','story':'#c98ce5','steel':'#f6a0b6','flame':'#f6ad65','future':'#ef6574','saw':'#9ade7e','boost':'#56e8e0','hold':'#ae8cf5','arm':'#ff7885'}
for z in doors.values():
 X=x0+z['x']*cell;Y=y0+z['y']*cell;co=gatecol[z['kind']]
 if z['axis']=='x': d.rounded_rectangle((X-10,Y-17,X+10,Y+17),radius=4,fill=co)
 else:d.rounded_rectangle((X-17,Y-10,X+17,Y+10),radius=4,fill=co)
for f in features:
 r=rooms[f['room']];x=x0+(r['x']+r['w']/2)*cell;y=y0+(r['y']+r['h']/2)*cell
 if f['marker']=='UPLOAD':continue
 label=f['marker'] if f['marker']!='ARM' else 'UPLOAD / ARM';w=d.textlength(label,font=font(22,True))+26
 d.rounded_rectangle((x-w/2,y-18,x+w/2,y+18),radius=8,fill='#FFE4A3',outline='#0e1720',width=2)
 d.text((x-w/2+13,y-14),label,font=font(22,True),fill='#26303A')
# Region labels placed in nearby voids where possible; numbered collateral key.
# A two-row footer identifies all biomes, room counts and gates clearly.
footer=y0+maxy*cell+40
d.text((x0,footer),'BIOMES  /  ROOM ALLOCATION',font=font(30,True),fill='#eef4f8')
for i,(k,n,count,col,_) in enumerate(defs):
 row=i//4;j=i%4;X=x0+j*((W-2*x0)//4);Y=footer+59+row*55
 d.rectangle((X,Y+3,X+30,Y+33),fill=col)
 label=f'{k}  {n}  ({count})'
 d.text((X+40,Y+2),label,font=font(25),fill='#dee7f0')
Y=footer+188
d.text((x0,Y),'DOORS',font=font(27,True),fill='#eef4f8')
for i,(kind,label) in enumerate([('normal','Open'),('switch','Local switch'),('story','Story breach'),('saw','Chainsaw'),('steel','Cait / steel'),('flame','Flamethrower'),('boost','Cait boost'),('hold','Cait holds'),('arm','Reinforced arms')]):
 row=i//5;j=i%5;X=x0+174+j*int((W-2*x0-174)/5);YY=Y+row*47
 d.rounded_rectangle((X,YY,X+24,YY+30),radius=4,fill=gatecol[kind]);d.text((X+34,YY+1),label,font=font(23),fill='#d9e3eb')
d.text((x0,Y+110),'S = checkpoint   + = cache    START → SAW → BAT → START → GAS / CAIT → BOOST → FLAME → HOLD → ARM → FINAL',font=font(25),fill='#b8c6d9')
img.save(OUT/'frozen-core-world-plan.png')
# A zoomable source drawing is also available in a compact SVG file.
