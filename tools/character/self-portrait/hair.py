"""Continuous scalp-fitted spiky hair; opaque surface, no floating cones/cards."""
import math, random, collections

def solid_hair(scalp,head):
    rng=random.Random(731);points=[];faces=[];lookup={}
    def vertex(p):
        key=tuple(round(v,7) for v in p)
        if key not in lookup:lookup[key]=len(points);points.append(list(p))
        return lookup[key]
    def hairline(p):
        x,y,z=p
        front=max(0,min(1,(z-.035)/.055));side=max(0,min(1,(abs(x)-.035)/.045))
        return 1.563+.061*front+.025*side*(1-front)+.0007*math.sin(x*180+z*91)
    for k in range(0,len(scalp['index']),3):
        tri=[scalp['position'][i*3:i*3+3] for i in scalp['index'][k:k+3]]
        if max(p[1] for p in tri)<1.56:continue
        poly=[]
        for p,q in zip(tri,tri[1:]+tri[:1]):
            a=p[1]-hairline(p);b=q[1]-hairline(q)
            if a>=0:poly.append(p)
            if (a>=0)!=(b>=0):
                t=a/(a-b);poly.append([p[j]+(q[j]-p[j])*t for j in range(3)])
        ids=[vertex(p) for p in poly]
        for j in range(1,len(ids)-1):faces.append([ids[0],ids[j],ids[j+1]])
    for _ in range(3):
        new=[]
        for a,b,c in faces:
            ab=vertex([(points[a][k]+points[b][k])/2 for k in range(3)]);bc=vertex([(points[b][k]+points[c][k])/2 for k in range(3)]);ca=vertex([(points[c][k]+points[a][k])/2 for k in range(3)])
            new += [[a,ab,ca],[ab,b,bc],[ca,bc,c],[ab,bc,ca]]
        faces=new
    normals=[[0.,0.,0.] for p in points]
    for a,b,c in faces:
        u=[points[b][j]-points[a][j] for j in range(3)];v=[points[c][j]-points[a][j] for j in range(3)];n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
        for i in [a,b,c]:
            for j in range(3):normals[i][j]+=n[j]
    for n in normals:
        length=math.sqrt(sum(v*v for v in n)) or 1
        for j in range(3):n[j]/=length
    candidates=[i for i,p in enumerate(points) if p[1]>1.623 and p[1]-hairline(p)>.005];rng.shuffle(candidates);seeds=[]
    for i in candidates:
        p=points[i]
        if any(sum((p[k]-q[k])**2 for k in range(3))<.010**2 for q,h,r in seeds):continue
        seeds.append((p,rng.uniform(.007,.017),rng.uniform(.010,.017)))
    deformed=[];colors=[];spikes=[]
    for p,n in zip(points,normals):
        edge=max(0,min(1,(p[1]-hairline(p))/.008));crown=max(0,min(1,(p[1]-1.610)/.025));crown=crown*crown*(3-2*crown)
        spike=max([h*max(0,1-math.sqrt(sum((p[k]-q[k])**2 for k in range(3)))/r)**1.5 for q,h,r in seeds] or [0])*edge
        spike*=crown
        offset=.0008+.0018*edge+spike
        deformed.append([p[k]+n[k]*offset+([.12,0,-.28][k]*spike) for k in range(3)]);colors.append(crown);spikes.append(spike)
    count=len(points);indices=[i for tri in faces for i in tri];edges=collections.Counter();direct={}
    for a,b,c in faces:
        indices += [c+count,b+count,a+count]
        for a,b in [(a,b),(b,c),(c,a)]:key=tuple(sorted((a,b)));edges[key]+=1;direct[key]=(a,b)
    for key,n in edges.items():
        if n==1:
            a,b=direct[key];indices += [b,a,a+count,b,a+count,b+count]
    inside=[[p[k]+n[k]*.0003 for k in range(3)] for p,n in zip(points,normals)]
    result=[]
    for prefix,dye in [('Casual',[.045,.085,.15]),('Classic',[.64,.43,.16])]:
        outer=deformed
        if prefix=='Classic':
            outer=[]
            for p,n,spike,q in zip(points,normals,spikes,deformed):
                # A resting elastic band compresses the tufts under it.
                keep=max(0,min(1,(abs(p[1]-1.645)-.016)/.009))
                outer.append([q[k]-(n[k]+[.12,0,-.28][k])*spike*(1-keep) for k in range(3)])
        m=dict(name=prefix+'_spiky_hair',material='spikyHair',position=[v for p in outer+inside for v in p],uv=[],index=indices[:],skinIndex=[head,0,0,0]*(count*2),skinWeight=[1,0,0,0]*(count*2),color=[])
        for p,t in zip(points*2,colors*2):
            m['uv'] += [p[0]*5+.5,p[2]*5+.5];m['color'] += [.009*(1-t)+v*t for v in dye]+[1]
        result.append(m)
    return result

def fit_goggle_strap(meshes):
    """Fit each strap row to the actual head/hair cross section."""
    strap=next(m for m in meshes if m['name']=='Classic_goggle_strap')
    hair=next(m for m in meshes if m['name']=='Classic_spiky_hair')
    rows={}
    for i in range(0,len(strap['position']),3):
        y=strap['position'][i+1]
        if y not in rows:
            segments=[]
            for j in range(0,len(hair['index']),3):
                pts=[hair['position'][k*3:k*3+3] for k in hair['index'][j:j+3]];hits=[]
                for p,q in zip(pts,pts[1:]+pts[:1]):
                    if (p[1]>y)!=(q[1]>y):
                        t=(y-p[1])/(q[1]-p[1]);hits.append([p[0]+(q[0]-p[0])*t,p[2]+(q[2]-p[2])*t-.025])
                if len(hits)==2:segments.append(hits)
            rows[y]=segments
        col=(i//3)%65;a=.7+col/64*(math.tau-1.4);dx,dz=math.sin(a),math.cos(a);distances=[]
        for p,q in rows[y]:
            vx,vz=q[0]-p[0],q[1]-p[1];den=dx*vz-dz*vx
            if abs(den)<1e-10:continue
            t=(p[0]*vz-p[1]*vx)/den;u=(p[0]*dz-p[1]*dx)/den
            if t>0 and 0<=u<=1:distances.append(t)
        r=max(distances or [.08])+.002
        strap['position'][i:i+3]=[r*dx,y,.025+r*dz]
