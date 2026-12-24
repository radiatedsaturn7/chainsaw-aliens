"""Connected garment topology and opaque, volumetric short hair."""
import copy, math, collections

def tailored_coat(source, weights, bones, hem_height=.66, lapels=True, hem_flare=.23, hip_ease=.12):
    m=dict(name='Classic_lab_coat',material='labCoat',position=[],uv=[],index=[],skinIndex=[],skinWeight=[])
    lookup={}
    bone_ids={b['name']:i for i,b in enumerate(bones)}
    source_weights=weights
    def weights(p):
        x,y,z=p
        if y>=.98:return source_weights(p)
        # Coat tails follow the pelvis, with restrained thigh motion and no knee pull.
        leg=bone_ids['upperleg01_'+('L' if x>=0 else 'R')]
        motion=.32*max(0,min(1,(.96-y)/.22))
        return {bone_ids['spine05']:1-motion,leg:motion}
    def vertex(p,w):
        key=tuple(round(v,6) for v in p)
        if key in lookup:return lookup[key]
        i=len(m['position'])//3;lookup[key]=i;m['position']+=p;m['uv'] += [p[0]*2+.5,p[1]]
        top=sorted(w.items(),key=lambda a:-a[1])[:4];total=sum(v for _,v in top);top += [(0,0)]*(4-len(top))
        m['skinIndex'] += [i for i,v in top];m['skinWeight'] += [v/total for i,v in top];return i
    remap=[]
    for i in range(len(source['position'])//3):
        x,y,z=source['position'][i*3:i*3+3]
        ease=max(0,min(1,(1.28-y)/.23)) if abs(x)<.22 else 0
        p=[x*(1.04+.045*ease),y+.004,z+(.015 if z>.025 else -.015)]
        w=dict(zip(source['skinIndex'][i*4:i*4+4],source['skinWeight'][i*4:i*4+4]));remap.append(vertex(p,w))
    m['index']=[remap[i] for i in source['index']]
    edges=collections.Counter();direct={}
    for a,b,c in zip(m['index'][::3],m['index'][1::3],m['index'][2::3]):
        for a,b in [(a,b),(b,c),(c,a)]:key=tuple(sorted((a,b)));edges[key]+=1;direct[key]=(a,b)
    adj={a:b for k,(a,b) in direct.items() if edges[k]==1};seen=set();loops=[]
    for start in adj:
        if start in seen:continue
        loop=[];a=start
        while a not in seen:seen.add(a);loop.append(a);a=adj[a]
        loops.append(loop)
    for loop in loops:
        points=[m['position'][i*3:i*3+3] for i in loop];center=[sum(p[k] for p in points)/len(points) for k in range(3)]
        if center[1]>1.35:
            # Extend the neckline itself into a connected standing collar.
            previous=loop
            for row in range(1,4):
                t=row/3;current=[]
                for p in points:
                    q=[p[0]*(1+.045*t),p[1]+.024*t,p[2]+(p[2]-.02)*.07*t]
                    current.append(vertex(q,weights(q)))
                for j,a in enumerate(previous):
                    b=previous[(j+1)%len(loop)];c=current[j];d=current[(j+1)%len(loop)];m['index'] += [b,a,c,b,c,d]
                previous=current
            continue
        hem=center[1]<1.0;sign=1 if center[0]>0 else -1
        end=[0,hem_height,.02] if hem else next(b['head'] for b in bones if b['name']=='wrist_'+('L' if sign>0 else 'R'))
        elbow=next(b['head'] for b in bones if b['name']=='lowerarm01_'+('L' if sign>0 else 'R'))
        def basis(axis):
            n=math.sqrt(sum(v*v for v in axis));a=[v/n for v in axis];u=[-a[1],a[0],0];n=math.sqrt(sum(v*v for v in u));u=[v/n for v in u];v=[a[1]*u[2]-a[2]*u[1],a[2]*u[0]-a[0]*u[2],a[0]*u[1]-a[1]*u[0]];return u,v
        base_u,base_v=basis([elbow[k]-center[k] for k in range(3)])
        # Arm endpoints come from fitted garment direction; wrists remain exposed.
        previous=loop
        for row in range(1,13):
            t=row/12;current=[]
            for p in points:
                if hem:q=[p[0]*(1+hem_flare*t),p[1]*(1-t)+hem_height*t,p[2]+(p[2]-.02)*.16*t]
                else:
                    f=min(1,t/.48);g=max(0,(t-.48)/.52)
                    c=[center[k]*(1-f)+elbow[k]*f+(end[k]-elbow[k])*g for k in range(3)]
                    direction=[(elbow[k]-center[k])*(1-t)+(end[k]-elbow[k])*t for k in range(3)];u,v=basis(direction)
                    du=sum((p[k]-center[k])*base_u[k] for k in range(3));dv=sum((p[k]-center[k])*base_v[k] for k in range(3))
                    q=[c[k]+(du*u[k]+dv*v[k])*(1-.04*t) for k in range(3)]
                current.append(vertex(q,weights(q)))
            for j,a in enumerate(previous):
                b=previous[(j+1)%len(loop)];c=current[j];d=current[(j+1)%len(loop)];m['index'] += [b,a,c,b,c,d]
            previous=current
    # Relax the original short-sleeve hem into the extended sleeve surface.
    adjacency=collections.defaultdict(set)
    for a,b,c in zip(m['index'][::3],m['index'][1::3],m['index'][2::3]):
        for a,b in [(a,b),(b,c),(c,a)]:adjacency[a].add(b);adjacency[b].add(a)
    for _ in range(5):
        positions=m['position'][:]
        for i,neighbors in adjacency.items():
            x,y,z=positions[i*3:i*3+3]
            if not (.20<abs(x)<.34 and 1.19<y<1.39):continue
            for k in range(3):m['position'][i*3+k]=positions[i*3+k]*.4+.6*sum(positions[j*3+k] for j in neighbors)/len(neighbors)
    # Add hip ease without the bell-shaped hem; the cloth clears the trouser shell.
    for i in range(0,len(m['position']),3):
        x,y,z=m['position'][i:i+3]
        if y<1.05:
            ease=max(0,1-abs(y-.82)/.23)
            m['position'][i]=x*(1+hip_ease*ease)
    # Relax inherited shirt wrinkles into a less body-hugging coat back/chest.
    boundary=set()
    edge_count=collections.Counter()
    for a,b,c in zip(m['index'][::3],m['index'][1::3],m['index'][2::3]):
        for a,b in [(a,b),(b,c),(c,a)]:edge_count[tuple(sorted((a,b)))]+=1
    for (a,b),n in edge_count.items():
        if n==1:boundary.update([a,b])
    for _ in range(4):
        positions=m['position'][:]
        for i,neighbors in adjacency.items():
            x,y,z=positions[i*3:i*3+3]
            if i in boundary or not (abs(x)<.225 and 1.0<y<1.405):continue
            for k in range(3):m['position'][i*3+k]=positions[i*3+k]*.55+.45*sum(positions[j*3+k] for j in neighbors)/len(neighbors)
    # Cut an exact open front, interpolating edges instead of deleting entire triangles.
    old=copy.deepcopy(m);m['position']=[];m['uv']=[];m['index']=[];m['skinIndex']=[];m['skinWeight']=[];lookup.clear()
    def point(i):return old['position'][i*3:i*3+3]
    def gap(y):return .033+max(0,y-1.13)*.19
    for a,b,c in zip(old['index'][::3],old['index'][1::3],old['index'][2::3]):
        pts=[point(i) for i in [a,b,c]]
        if min(p[2] for p in pts)<.045:
            m['index'] += [vertex(p,weights(p)) for p in pts];continue
        for sign in [-1,1]:
            poly=[]
            for p,q in zip(pts,pts[1:]+pts[:1]):
                f=sign*p[0]-gap(p[1]);g=sign*q[0]-gap(q[1])
                if f>=0:poly.append(p)
                if (f>=0)!=(g>=0):
                    t=f/(f-g);poly.append([p[k]+(q[k]-p[k])*t for k in range(3)])
            ids=[vertex(p,weights(p)) for p in poly]
            for j in range(1,len(ids)-1):m['index'] += [ids[0],ids[j],ids[j+1]]
    # Fold front edges over the measured chest surface, with a narrow cloth gap.
    edges=collections.Counter();direct={};front_faces=[]
    for a,b,c in zip(m['index'][::3],m['index'][1::3],m['index'][2::3]):
        pts=[m['position'][i*3:i*3+3] for i in [a,b,c]]
        if all(p[2]>.025 for p in pts):front_faces.append(pts)
        for a,b in [(a,b),(b,c),(c,a)]:key=tuple(sorted((a,b)));edges[key]+=1;direct[key]=(a,b)
    def front_z(x,y,fallback):
        hits=[]
        for a,b,c in front_faces:
            det=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
            if abs(det)<1e-12:continue
            u=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(y-c[1]))/det
            v=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(y-c[1]))/det
            if u>=-1e-6 and v>=-1e-6 and u+v<=1.000001:hits.append(u*a[2]+v*b[2]+(1-u-v)*c[2])
        return max(hits or [fallback])
    for key,count in edges.items():
        if count!=1 or not lapels:continue
        a,b=direct[key];pts=[m['position'][i*3:i*3+3] for i in [a,b]]
        if not all(1.14<p[1]<1.46 and p[2]>.045 and abs(abs(p[0])-gap(p[1]))<.0001 for p in pts):continue
        previous=[a,b]
        for row in range(1,5):
            t=row/4;current=[]
            for x,y,z in pts:
                width=.039*math.sin(math.pi*min(1,(y-1.14)/.38));qx=x+math.copysign(width*t,x)
                qz=front_z(qx,y,z)+.0035*math.sin(t*math.pi/2)
                current.append(vertex([qx,y,qz],weights([qx,y,qz])))
            a,b=previous;c,d=current;m['index'] += [b,a,c,b,c,d];previous=current
    # Give the complete garment a thin lining and close its hem/cuff/front rims.
    count=len(m['position'])//3;normals=[[0.,0.,0.] for _ in range(count)];edges=collections.Counter();direct={}
    original=m['index'][:]
    for a,b,c in zip(original[::3],original[1::3],original[2::3]):
        p,q,r=[m['position'][i*3:i*3+3] for i in [a,b,c]];u=[q[k]-p[k] for k in range(3)];v=[r[k]-p[k] for k in range(3)];n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
        for i in [a,b,c]:
            for k in range(3):normals[i][k]+=n[k]
        for a,b in [(a,b),(b,c),(c,a)]:key=tuple(sorted((a,b)));edges[key]+=1;direct[key]=(a,b)
    for i,n in enumerate(normals):
        length=math.sqrt(sum(v*v for v in n)) or 1;p=m['position'][i*3:i*3+3]
        m['position'] += [p[k]-.0012*n[k]/length for k in range(3)]
    for key in ['uv','skinIndex','skinWeight']:m[key]+=m[key][:]
    for a,b,c in zip(original[::3],original[1::3],original[2::3]):m['index'] += [c+count,b+count,a+count]
    for key,n in edges.items():
        if n==1:
            a,b=direct[key];m['index'] += [b,a,a+count,b,a+count,b+count]
    return m
