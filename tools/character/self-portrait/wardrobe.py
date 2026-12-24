"""Rob's skinned cargo cut and lab outfit, in the existing canonical rig space."""
import copy
import collections
import math
from garments import tailored_coat
from boots import continuous_boots
from hair import solid_hair, fit_goggle_strap


def widen_cargos(mesh):
    # Keep the waist fitted; carry real fabric volume from thigh to straight hems.
    for i in range(0, len(mesh['position']), 3):
        x, y, z = mesh['position'][i:i+3]
        sign = 1 if x >= 0 else -1
        center = .106 + max(0, .85-y)*.105
        blend = max(0, min(1, (.94-y)/.22))
        width = 1 + blend * (.13 + .12*max(0, min(1, (.65-y)/.4)))
        depth = 1 + blend * .16
        # Preserve the crotch seam rather than sending either inner thigh across it.
        nx = sign*max(abs(x)*.7, center+(abs(x)-center)*width)
        nz = .025+(z-.025)*depth
        # Small folds around the knee/cuff, not a skin-tight anatomical contour.
        fold = .0015*blend*math.sin(y*77+abs(x)*11)
        mesh['position'][i:i+3] = [nx, y, nz+fold]


def straight_legs(mesh, bones, cargo=False):
    """Carry a constant knee-to-hem section over shoes and boot shafts."""
    ids={b['name']:i for i,b in enumerate(bones)}
    for i in range(0,len(mesh['position']),3):
        x,y,z=mesh['position'][i:i+3]
        if y>=.62:continue
        side='L' if x>0 else 'R';foot=bones[ids['foot_'+side]]['head'];knee=bones[ids['lowerleg01_'+side]]['head']
        h=(y-foot[1])/(knee[1]-foot[1]);cx=foot[0]+h*(knee[0]-foot[0]);cz=foot[2]+h*(knee[2]-foot[2])
        angle=math.atan2(x-cx,z-cz);ease=1.05 if cargo else 1
        fold=.0012*math.sin(y*77+angle*3)
        q=[cx+(.066*ease+fold)*math.sin(angle),y,cz+(.072*ease+fold)*math.cos(angle)]
        blend=max(0,min(1,(.62-y)/.12))
        mesh['position'][i:i+3]=[x+(q[0]-x)*blend,y,z+(q[2]-z)*blend]
        # The hem drapes over footwear while following the same ankle articulation.
        if y<.225:
            v=i//3;motion=max(0,min(1,(y-.07)/.065))
            mesh['skinIndex'][v*4:v*4+4]=[ids['foot_'+side],ids['lowerleg02_'+side],0,0]
            mesh['skinWeight'][v*4:v*4+4]=[1-motion,motion,0,0]


def add_lab_outfit(meshes, bones, original_jeans):
    ids = {b['name']: i for i,b in enumerate(bones)}
    def bone(name): return ids[name]
    buckets=collections.defaultdict(list)
    for source in [m for m in meshes if m['name'] in ['Casual_body','Casual_shirt']]+[original_jeans]:
        for i in range(len(source['position'])//3):
            p=source['position'][i*3:i*3+3]
            buckets[tuple(math.floor(v/.07) for v in p)].append((p,source['skinIndex'][i*4:i*4+4],source['skinWeight'][i*4:i*4+4]))
    def surface_weights(p):
        cell=[math.floor(v/.07) for v in p];near=[]
        for x in range(-2,3):
            for y in range(-2,3):
                for z in range(-2,3):near.extend(buckets.get((cell[0]+x,cell[1]+y,cell[2]+z),[]))
        samples=sorted(near,key=lambda s:sum((a-b)**2 for a,b in zip(p,s[0])))[:4]
        result=collections.defaultdict(float)
        for pos,indices,weights in samples:
            influence=1/max(.00001,sum((a-b)**2 for a,b in zip(p,pos)))
            for i,w in zip(indices,weights):result[i]+=w*influence
        total=sum(result.values())
        return {i:w/total for i,w in result.items()} if total else {bone('spine01'):1}
    def torso(p):
        x,y,z=p
        if y < .95:return surface_weights(p)
        if y < 1.14: return {bone('spine04'):.35,bone('spine02'):.65}
        return surface_weights(p)
    def head(p): return {bone('head'):1}
    def mesh(name, material):
        m=dict(name=name,material=material,position=[],uv=[],index=[],skinIndex=[],skinWeight=[])
        meshes.append(m)
        return m
    def vertex(m,p,uv,weights):
        m['position'].extend(p);m['uv'].extend(uv)
        values=sorted(weights.items(),key=lambda a:-a[1])[:4];total=sum(v for _,v in values)
        values += [(0,0)]*(4-len(values))
        m['skinIndex'].extend(k for k,v in values);m['skinWeight'].extend(v/total for k,v in values)
    def grid(name, material, cols, rows, point, weights=torso, reverse=False):
        m=mesh(name,material)
        for r in range(rows+1):
            for c in range(cols+1):
                p=point(c/cols,r/rows);vertex(m,p,[c/cols,r/rows],weights(p))
        for r in range(rows):
            for c in range(cols):
                a=r*(cols+1)+c;b=a+cols+1
                tris=[a,a+1,b,a+1,b+1,b]
                if reverse: tris=[tris[0],tris[2],tris[1],tris[3],tris[5],tris[4]]
                m['index'].extend(tris)
        return m
    def patch(name, material, points, weights=torso):
        m=mesh(name,material)
        for i,p in enumerate(points):vertex(m,p,[(i%2),i//2],weights(p))
        for i in range(1,len(points)-1):m['index'].extend([0,i,i+1])
        # The open lapels and pocket flaps have visible cloth on both sides.
        return m
    def ring(name,material,center,radius,tube,weights=head,tilt=0):
        def point(u,v):
            a=u*math.tau;b=v*math.tau
            x=(radius+tube*math.cos(b))*math.cos(a);y=(radius+tube*math.cos(b))*math.sin(a);z=tube*math.sin(b)
            return [center[0]+x,center[1]+y*math.cos(tilt)-z*math.sin(tilt),center[2]+y*math.sin(tilt)+z*math.cos(tilt)]
        return grid(name,material,32,8,point,weights)
    def tube(name,material,start,end,radius,weights=head):
        axis=[end[i]-start[i] for i in range(3)];length=math.sqrt(sum(a*a for a in axis));axis=[a/length for a in axis]
        ref=[0,1,0] if abs(axis[1])<.9 else [0,0,1]
        u=[axis[1]*ref[2]-axis[2]*ref[1],axis[2]*ref[0]-axis[0]*ref[2],axis[0]*ref[1]-axis[1]*ref[0]];n=math.sqrt(sum(a*a for a in u));u=[a/n for a in u]
        v=[axis[1]*u[2]-axis[2]*u[1],axis[2]*u[0]-axis[0]*u[2],axis[0]*u[1]-axis[1]*u[0]]
        return grid(name,material,20,3,lambda a,t:[start[i]+(end[i]-start[i])*t+radius*(u[i]*math.cos(a*math.tau)+v[i]*math.sin(a*math.tau)) for i in range(3)],weights)

    jeans=copy.deepcopy(original_jeans);jeans['name']='Classic_black_jeans';jeans['material']='labDenim';meshes.append(jeans)
    straight_legs(jeans,bones)
    shirt=copy.deepcopy(next(m for m in meshes if m['name']=='Casual_shirt'));shirt['name']='Classic_blue_undershirt';meshes.append(shirt)
    meshes.append(continuous_boots(next(m for m in meshes if m['name']=='Casual_shoes'),bones))
    meshes.append(tailored_coat(shirt,surface_weights,bones))
    # Remove only skin and undershirt sleeve faces hidden beneath the long coat.
    body=next(m for m in meshes if m['name']=='Classic_body')
    for m in [body,shirt]:
        kept=[]
        for i in range(0,len(m['index']),3):
            tri=m['index'][i:i+3];points=[m['position'][j*3:j*3+3] for j in tri]
            x,y,z=[sum(p[k] for p in points)/3 for k in range(3)]
            if m is body:
                arm=sum(m['skinWeight'][j*4+k] for j in tri for k in range(4) if 'arm' in bones[m['skinIndex'][j*4+k]]['name'])/3
                hand=sum(m['skinWeight'][j*4+k] for j in tri for k in range(4) if bones[m['skinIndex'][j*4+k]]['name'].startswith(('wrist','finger')))/3
                if arm>.5 and hand<.2:continue
            if m is shirt and not (abs(x)<.15 and z>.035):continue
            kept.extend(tri)
        m['index']=kept
    for sign in [-1,1]:
        side='L' if sign>0 else 'R'
        # Resting goggles: blue metal barrels, glass, brass rims and rivet details.
        center=[sign*.043,1.653,.139];tilt=-.40
        ring('Classic_goggle_barrel_'+side,'goggleBlue',center,.032,.008,head,tilt)
        rim=[center[0],center[1]+.004,center[2]+.009]
        ring('Classic_goggle_brass_'+side,'goggleBrass',rim,.030,.003,head,tilt)
        grid('Classic_goggle_lens_'+side,'goggleLens',32,6,lambda u,t:[rim[0]+.027*t*math.cos(u*math.tau),rim[1]+.027*t*math.sin(u*math.tau)*math.cos(tilt),rim[2]+.027*t*math.sin(u*math.tau)*math.sin(tilt)+.001],head,True)
        for j in range(8):
            a=j*math.tau/8;p=[center[0]+.039*math.cos(a),center[1]+.039*math.sin(a)*math.cos(tilt),center[2]+.039*math.sin(a)*math.sin(tilt)]
            ring('Classic_goggle_rivet_'+side+'_'+str(j),'goggleBrass',p,.0025,.0015,head,tilt)
    tube('Classic_goggle_bridge','goggleBrass',[-.014,1.659,.148],[.014,1.659,.148],.005)
    grid('Classic_goggle_strap','goggleStrap',64,4,lambda u,t:[.099*math.sin(.7+u*(math.tau-1.4)),1.645+(t-.5)*.019,.042+.108*math.cos(.7+u*(math.tau-1.4))],head)
    meshes[:]=[m for m in meshes if m['name']!='Portrait_scalp']
    meshes.extend(solid_hair(next(m for m in meshes if m['name']=='Casual_body'),bone('head')))
    # Scale frames, lenses, bridge and rivets together around the forehead rest point.
    for m in meshes:
        if m['name'].startswith('Classic_goggle_') and m['name']!='Classic_goggle_strap':
            for i in range(0,len(m['position']),3):
                x,y,z=m['position'][i:i+3]
                m['position'][i:i+3]=[x*.76,1.653+(y-1.653)*.76,.129+(z-.139)*.76]
    fit_goggle_strap(meshes)
    # Continue the fitted band to each reduced frame, sharing its endpoint edge.
    strap=next(m for m in meshes if m['name']=='Classic_goggle_strap')
    for col,sign in [(0,1),(64,-1)]:
        previous=[r*65+col for r in range(5)]
        ends=[strap['position'][i*3:i*3+3] for i in previous]
        for step in range(1,7):
            t=step/6;current=[]
            for r,p in enumerate(ends):
                q=[p[0]*(1-t)+sign*.061*t,p[1]*(1-t)+(1.653+(r/4-.5)*.014)*t,p[2]*(1-t)+.129*t]
                current.append(len(strap['position'])//3);vertex(strap,q,[t,r/4],head(q))
            for r in range(4):
                a,b=previous[r:r+2];c,d=current[r:r+2]
                strap['index'].extend([a,c,b,b,c,d] if sign>0 else [a,b,c,b,d,c])
            previous=current
