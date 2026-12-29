"""Continuous leather boots extended from the fitted shoes' ankle openings."""
import collections, math

def continuous_boots(source,bones,cuff_height=.218):
    m=dict(name='Classic_boots',material='labBoots',position=[],uv=[],index=[],skinIndex=[],skinWeight=[])
    ids={b['name']:i for i,b in enumerate(bones)};lookup={};rem=[]
    for i in range(len(source['position'])//3):
        p=source['position'][i*3:i*3+3];key=tuple(round(v,6) for v in p)
        if key not in lookup:
            lookup[key]=len(m['position'])//3
            for field,n in [('position',3),('uv',2),('skinIndex',4),('skinWeight',4)]:m[field]+=source[field][i*n:i*n+n]
        rem.append(lookup[key])
    triangles=[[rem[i] for i in source['index'][j:j+3]] for j in range(0,len(source['index']),3)]
    adj=collections.defaultdict(set)
    for a,b,c in triangles:
        for a,b in [(a,b),(b,c),(c,a)]:adj[a].add(b);adj[b].add(a)
    seen=set();keep=set()
    for start in adj:
        if start in seen:continue
        todo=[start];component=set()
        while todo:
            a=todo.pop()
            if a in seen:continue
            seen.add(a);component.add(a);todo.extend(adj[a]-seen)
        # Discard the separate sock inserts; retain sole + leather upper.
        if min(m['position'][i*3+1] for i in component)<.01:keep.update(component)
    m['index']=[i for tri in triangles if tri[0] in keep for i in tri]
    edges=collections.Counter();direct={}
    for a,b,c in zip(m['index'][::3],m['index'][1::3],m['index'][2::3]):
        for a,b in [(a,b),(b,c),(c,a)]:key=tuple(sorted((a,b)));edges[key]+=1;direct[key]=(a,b)
    boundary={a:b for key,(a,b) in direct.items() if edges[key]==1};seen=set()
    for start in boundary:
        if start in seen:continue
        loop=[];a=start
        while a not in seen:seen.add(a);loop.append(a);a=boundary[a]
        points=[m['position'][i*3:i*3+3] for i in loop];center=[sum(p[k] for p in points)/len(points) for k in range(3)]
        side='L' if center[0]>0 else 'R';foot=bones[ids['foot_'+side]]['head'];leg=bones[ids['lowerleg02_'+side]]['head']
        previous=loop
        # Shared ankle vertices, shaped shaft, rolled edge, then inner cuff.
        for row in range(1,16):
            t=min(row/12,1);current=[]
            for j,p in enumerate(points):
                angle=math.atan2(p[0]-center[0],p[2]-center[2]);y=p[1]*(1-t)+cuff_height*t
                if row>12:y=cuff_height-(row-12)*.009
                h=(y-foot[1])/(leg[1]-foot[1]);cx=foot[0]+h*(leg[0]-foot[0]);cz=foot[2]+h*(leg[2]-foot[2])
                rx=.044;rz=.047
                if row>12:rx-=.0025;rz-=.0025
                q=[p[0]*(1-t)+(cx+rx*math.sin(angle))*t,y,p[2]*(1-t)+(cz+rz*math.cos(angle))*t]
                i=len(m['position'])//3;current.append(i);m['position']+=q
                # Sample a small plain leather region rather than stretch the shoe sole across the shaft.
                m['uv'] += [.42+.025*math.sin(angle),.58+.04*t]
                blend=max(0,min(1,(y-.07)/.065));m['skinIndex'] += [ids['foot_'+side],ids['lowerleg02_'+side],0,0];m['skinWeight'] += [1-blend,blend,0,0]
            for j,a in enumerate(previous):
                b=previous[(j+1)%len(loop)];c=current[j];d=current[(j+1)%len(loop)];m['index'] += [b,a,c,b,c,d]
            previous=current
    # Compact away discarded sock vertices.
    used=sorted(set(m['index']));rem={old:new for new,old in enumerate(used)}
    for field,n in [('position',3),('uv',2),('skinIndex',4),('skinWeight',4)]:m[field]=[v for i in used for v in m[field][i*n:i*n+n]]
    m['index']=[rem[i] for i in m['index']]
    return m
