import {addExtendedEnemyReactions,finishUpperSplit} from './ExtendedEnemyReactions.js';
import * as T from '../vendorBridge/three.js';
import {addJoint,setKeyframe} from '../model3d/ModelRig.js';
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
export function addCombatReactions(model){
 const joints=Object.fromEntries(model.joints.map(j=>[j.name,j]));
 for(const name of ['combat-react','combat-carry-flail','combat-ragdoll','combat-blind','combat-stomach','combat-punch-slump','combat-throw-kick','combat-burn','combat-collapse','combat-ddt','combat-lift-split','combat-stuck-saw']){
  if(model.animations.some(c=>c.id===name))continue;
  const duration=name==='combat-throw-kick'?3.4:name==='combat-punch-slump'?1.5:name==='combat-burn'?4.8:name==='combat-collapse'||name==='combat-ragdoll'?3.5:name==='combat-ddt'?1.4:name==='combat-carry-flail'?3:name==='combat-lift-split'?2.8:name==='combat-stuck-saw'?3.35:1;
  model.animations.push({id:name,name,duration,fps:30,loop:name==='combat-blind'||name==='combat-react'||name==='combat-carry-flail',tracks:{}});
  for(let t=0;t<=duration+.001;t+=duration/48){
   const reacting=name==='combat-react'||name==='combat-punch-slump';
   const phase=t*17,fall=name==='combat-collapse'?smooth(t/.85):name==='combat-burn'?smooth((t-2.3)/.95):name==='combat-ragdoll'?smooth(t/.72):0;
   const ragdoll=name==='combat-ragdoll',decay=ragdoll?Math.exp(-1.65*t):0,impact=ragdoll?Math.exp(-Math.abs(t-.72)*7):0;
   for(const j of Object.values(joints)){
    const rot=[0,0,0],pos=[...j.position];
    if(j.name==='body'){rot[0]=ragdoll?-1.35*fall+Math.sin(phase*.71)*.30*decay:name==='combat-stomach'?.3:-1.48*fall;rot[2]=ragdoll?Math.sin(phase*.53)*.20*decay:0;pos[1]-=(j.position[1]-(ragdoll?.20:.18))*fall;}
    if(j.name==='chest'){rot[0]=name==='combat-carry-flail'?Math.sin(phase*.72)*.32:reacting?-.2+Math.sin(phase*.58)*.3:name==='combat-stomach'?.62:ragdoll?.12+Math.sin(phase*.83)*.72*decay+impact*.10:.15;if(reacting)rot[2]=Math.sin(phase*.43)*.22;if(ragdoll)rot[2]=Math.sin(phase*.62+1)*.55*decay;}
    if(name==='combat-carry-flail'&&(/Arm|Elbow/.test(j.name)))rot[0]=(j.name.includes('Elbow')?-.85:-1.25)+Math.sin(phase+(j.name.includes('left')||j.name.includes('-1')?0:Math.PI))*.9;
    if(name==='combat-carry-flail'&&/head/i.test(j.name))rot[2]=Math.sin(phase*.55)*.34;
    if(j.name==='head'){rot[0]=name==='combat-blind'?.3:name==='combat-stomach'?.78:reacting?-.15+Math.sin(phase*.8)*.28:ragdoll?-.15+Math.sin(phase*.66+2)*.62*decay:-.15;if(reacting)rot[2]=Math.sin(phase*.54)*.22;if(ragdoll)rot[2]=Math.sin(phase*.48+1.7)*.48*decay;}
    if(/Arm/.test(j.name)){const side=j.name.includes('left')||j.name.includes('-1')?0:Math.PI;rot[0]=name==='combat-blind'?-1.85:name==='combat-burn'?-1.1+Math.sin(phase)*.6:name==='combat-stomach'?(side===0?-.35:-1.55):reacting?-0.9+Math.sin(phase*.82+side)*.82:ragdoll?.18+Math.sin(phase*.91+side)*1.55*decay:-.7;if(reacting)rot[2]=Math.sin(phase*.63+side)*.42;if(ragdoll)rot[2]=Math.sin(phase*.72+side)*1.05*decay;}
    if(/Elbow/.test(j.name)){const side=j.name.includes('left')||j.name.includes('-1')?0:Math.PI;rot[0]=name==='combat-blind'?-1.5:name==='combat-stomach'?-1.15:reacting?-.55+Math.max(0,Math.sin(phase*.82+side))*.72:ragdoll?-.15+Math.sin(phase*1.13+side)*1.2*decay:-.4;}
    if(/Leg|^leg/.test(j.name))rot[0]=(name==='combat-burn'||name==='combat-blind'||reacting||ragdoll)?Math.sin(phase+(j.name.includes('left')||j.name.includes('-1')?0:Math.PI))*(reacting?.32:ragdoll?1.05:.65)*(ragdoll?decay:1-fall):.15*fall;
    if(/Knee/.test(j.name))rot[0]=-(reacting?.62:ragdoll?1.15:.4)*Math.max(0,Math.sin(phase+(j.name.includes('left')||j.name.includes('-1')?0:Math.PI)))*(ragdoll?decay:1-fall)+ (ragdoll?.24*fall:0);
    if(name==='combat-punch-slump'){
     // Contact is .68s. Fold after the hit and stay folded until the cut.
     const slump=smooth((t-.68)/.24),blend=(axis,value)=>rot[axis]+=(value-rot[axis])*slump;
     if(j.name==='body')blend(0,.12);
     if(j.name==='chest'){blend(0,.65);blend(2,0);}
     if(j.name==='head'){blend(0,-.72);blend(2,0);}
     if(/Arm/.test(j.name)){blend(0,-1.30);blend(2,j.name.includes('left')?.75:-.75);}
     if(/Elbow/.test(j.name))blend(0,1.90);
     if(/Leg|Knee/.test(j.name))blend(0,0);
    }
    if(name==='combat-throw-kick'){
     const hit=smooth((t-.60)/.10),fall=smooth((t-1.18)/.37),reach=1-fall;
     if(j.name==='body'){rot[0]=-1.48*fall;pos[1]=j.position[1]*(1-fall)+.24*fall;}
     if(j.name==='chest')rot[0]=-.12*hit*(1-fall)+.08*fall;
     if(j.name==='head')rot[0]=.16*hit;
     if(/Arm/.test(j.name)){rot[0]=-1.1*hit*reach+.2*fall;rot[2]=(j.name.includes('left')?1:-1)*(.25*hit+.35*fall);}
     if(/Elbow/.test(j.name))rot[0]=-.12*hit;
     if(/Leg|Knee/.test(j.name))rot[0]=0;
    }
    if(name==='combat-ddt'){
     const settle=smooth(t/.42),horizontal=smooth((t-.44)/.64);
     if(j.name==='body')rot[0]=-.92*settle+(1.48+.92*settle)*horizontal;
     if(j.name==='chest')rot[0]=-.48*settle+(.08+.48*settle)*horizontal;
     if(j.name==='head'){pos[1]-=.20*settle*(1-horizontal);pos[2]-=.16*settle*(1-horizontal);rot[0]=.68*settle*(1-horizontal);}
     if(/Arm/.test(j.name))rot[0]=-.75*settle;
     if(/Elbow/.test(j.name))rot[0]=-.45*settle;
     if(/Leg/.test(j.name))rot[0]=.22*settle;
     if(/Knee/.test(j.name))rot[0]=-.3*settle;
    }
    if(name==='combat-lift-split'){
     // The airborne victim rolls chest-first; a flat screen-space spin leaves
     // the face and abdomen pointing up even though the body looks horizontal.
     const settle=smooth(t/.82);
     if(j.name==='body')rot[0]=1.12*settle;
     if(j.name==='chest')rot[0]=.82*settle;
     if(j.name==='head'){rot[0]=-.62*settle;pos[2]-=.12*settle;}
     if(/Arm/.test(j.name))rot[0]=-1.15*settle;
     if(/Elbow/.test(j.name))rot[0]=-.68*settle;
     if(/Leg|^leg/.test(j.name))rot[0]=.28*settle;
     if(/Knee/.test(j.name))rot[0]=-.42*settle;
    }
    if(name==='combat-stuck-saw'){
     // Keep the victim folded around the blade while the legs struggle; the
     // finisher runtime holds the enemy root at the saw until the last kick.
     if(j.name==='body')rot[0]=-.34+Math.sin(phase*.38)*.08;
     if(j.name==='chest')rot[0]=-.42+Math.sin(phase*.62)*.14;
     if(/Arm/.test(j.name)){const side=j.name==='leftArm'?0:Math.PI;rot[0]=-1.38+Math.sin(phase*.72+side)*.34;rot[2]=(j.name==='leftArm'?.48:-.48);}
     if(/Elbow/.test(j.name))rot[0]=-.82+Math.sin(phase*.91+(j.name==='leftElbow'?0:Math.PI))*.24;
     if(/Leg|^leg/.test(j.name))rot[0]=Math.sin(phase*.84+(j.name==='leftLeg'?0:Math.PI))*.42;
     if(/Knee/.test(j.name))rot[0]=-.34*Math.max(0,Math.sin(phase*.84+(j.name==='leftKnee'?0:Math.PI)));
     if(j.name==='head')rot[0]=.24+Math.sin(phase*.51)*.1;
    }
    if(name==='combat-blind'&&j.name==='head')rot[1]=Math.sin(phase*.62)*.58;
    setKeyframe(model,name,j.id,Math.min(t,duration),{position:pos,rotation:new T.Quaternion().setFromEuler(new T.Euler(...rot)).toArray()});
   }
  }
 }
 return model.name.includes('husk')?addExtendedEnemyReactions(model):model;
}
// Clip the source triangles, interpolating UVs/normals at the actual cut.
// Each half retains its original materials; no stand-in polygon debris.
export function createEnemyDeathModel(source,mode){
 if(mode==='upper-split')return finishUpperSplit(createEnemyDeathModel(source,'vertical'));
 if(['arm-collapse','grounded'].includes(mode))return {...source,name:source.name+'-death-'+mode,animations:source.animations.map(c=>c.id===(mode==='grounded'?'combat-sweep-impale':'combat-own-arm')?{...c,id:'combat-death',loop:false}:c)};
 if(['burn','collapse','ddt'].includes(mode)){
  const sourceClip=mode==='ddt'?'combat-ddt':`combat-${mode}`;
  const m={...source,name:source.name+'-death-'+mode,animations:source.animations.map(c=>c.id===sourceClip?{...c,id:'combat-death',loop:false}:c)};return m;
 }
 const m={...source,name:source.name+'-death-'+mode,vertices:[],faces:[],joints:[],animations:[],materials:[...source.materials,{id:'combat-cut',name:'Cut interior',color:'#302723',roughness:1}],nextId:1};
 const couch=source.name.includes('couchrobot'),height=couch?1.6:1.9;
 const normal=new T.Vector3(...(mode==='vertical'?[1,0,0]:mode==='diagonal'?[1,1,0]:[0,1,0])).normalize();
 const level=mode==='vertical'?0:mode==='neck'?(couch?1.4:1.57):mode==='diagonal'?height*.57/Math.SQRT2:height*.53;
 const lookup=new Map(source.vertices.map(v=>[v.id,v]));const joints=[addJoint(m,[0,level,0],null,'lower-half'),addJoint(m,[0,level,0],null,'upper-half')];
 const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),distance=p=>new T.Vector3(...p).dot(normal)-level;
 const addFace=(poly,material,side)=>{
  for(let i=1;i<poly.length-1;i++){
   const tri=[poly[0],poly[i],poly[i+1]],ids=tri.map(v=>{const id=`v-${m.nextId++}`;m.vertices.push({id,position:v.p,weights:[{joint:joints[side],weight:1}]});return id;});
   m.faces.push({id:`f-${m.nextId++}`,vertices:ids,uv:tri.map(v=>v.uv),cornerNormals:tri.map(v=>v.n),material});
  }
 };
 const segments=[];
 for(const face of source.faces){
  for(let k=1;k<face.vertices.length-1;k++){
   const indices=[0,k,k+1],poly=indices.map(i=>({p:lookup.get(face.vertices[i]).position,uv:face.uv?.[i]||[0,0],n:face.cornerNormals?.[i]||[0,1,0]}));
   const cuts=[];
   for(let side=0;side<2;side++){
    const clipped=[],sign=side?1:-1;
    for(let i=0;i<3;i++){const a=poly[i],b=poly[(i+1)%3],da=distance(a.p)*sign,db=distance(b.p)*sign;
     if(da>=0)clipped.push(a);
     if((da>=0)!==(db>=0)){const t=da/(da-db),v={p:lerp(a.p,b.p,t),uv:lerp(a.uv,b.uv,t),n:lerp(a.n,b.n,t)};clipped.push(v);if(side===0)cuts.push(v.p);}
    }
    if(clipped.length>=3)addFace(clipped,face.material,side);
   }
   if(cuts.length===2)segments.push(cuts);
  }
 }
 // Close each connected contour independently, including armor and limb shells.
 const key=p=>p.map(v=>Math.round(v*1e6)).join(','),edges=new Map();
 segments.forEach((s,i)=>s.forEach(p=>{const k=key(p);if(!edges.has(k))edges.set(k,[]);edges.get(k).push(i);}));const used=new Set();
 for(let i=0;i<segments.length;i++){
  if(used.has(i))continue;used.add(i);const loop=[segments[i][0],segments[i][1]];
  for(let guard=0;guard<segments.length;guard++){const last=loop.at(-1);if(key(last)===key(loop[0]))break;const n=edges.get(key(last))?.find(n=>!used.has(n));if(n===undefined)break;used.add(n);const s=segments[n];loop.push(key(s[0])===key(last)?s[1]:s[0]);}
  if(loop.length<4||key(loop.at(-1))!==key(loop[0]))continue;loop.pop();const center=loop.reduce((a,p)=>a.map((v,k)=>v+p[k]/loop.length),[0,0,0]);
  for(let side=0;side<2;side++)for(let k=0;k<loop.length;k++){
   const points=[center,loop[k],loop[(k+1)%loop.length]],n=normal.clone().multiplyScalar(side?-1:1).toArray();
   const cross=new T.Vector3(...points[1]).sub(new T.Vector3(...points[0])).cross(new T.Vector3(...points[2]).sub(new T.Vector3(...points[0])));if(cross.dot(new T.Vector3(...n))<0)points.reverse();
   addFace(points.map(p=>({p,uv:[0,0],n})),'combat-cut',side);
  }
 }
 const id='combat-death';m.animations=[{id,name:id,duration:3.5,fps:30,loop:false,tracks:{}}];
 for(let side=0;side<2;side++)for(const t of [0,.15,.4,.8,1.2,2.8,3.5]){
  const sign=side?1:-1,fall=smooth(t/1.2),spread=smooth(t/.65),j=m.joints[side];
  const pos=[j.position[0]+normal.x*sign*.25*spread,j.position[1]-(side?level-.24:Math.max(0,level-.35))*fall+(side?.14:0)*Math.sin(fall*Math.PI),sign*.4*spread];
  setKeyframe(m,id,joints[side],t,{position:pos,rotation:new T.Quaternion().setFromEuler(new T.Euler(sign*1.45*fall,sign*.22*fall,normal.x*sign*.35*fall)).toArray()});
 }
 return m;
}
