import fs from 'node:fs';
import * as T from '../../src/ui/characterStudio/vendor/three.module.js';
import {applyCharacterPerformance,applyGarageIdle,garageActionSample} from '../../src/cinematics/CharacterPerformance.js';
export function loadRig(path){
 const bytes=fs.readFileSync(path),n=bytes.readUInt32LE(12),g=JSON.parse(bytes.subarray(20,20+n)),raw=bytes.subarray(28+n),joints=new Set(g.skins.flatMap(s=>s.joints));
 const read=i=>{const a=g.accessors[i],v=g.bufferViews[a.bufferView],width={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}[a.type],size={5126:4,5125:4,5123:2,5121:1}[a.componentType],get={5126:'readFloatLE',5125:'readUInt32LE',5123:'readUInt16LE',5121:'readUInt8'}[a.componentType],out=[];for(let j=0;j<a.count;j++)for(let k=0;k<width;k++)out.push(raw[get]((v.byteOffset||0)+(a.byteOffset||0)+j*(v.byteStride||size*width)+k*size));return out;};
 const nodes=g.nodes.map((n,i)=>{const o=joints.has(i)?new T.Bone():new T.Object3D();o.name=n.name||'';if(n.matrix)new T.Matrix4().fromArray(n.matrix).decompose(o.position,o.quaternion,o.scale);else{if(n.translation)o.position.fromArray(n.translation);if(n.rotation)o.quaternion.fromArray(n.rotation);if(n.scale)o.scale.fromArray(n.scale);}return o;});g.nodes.forEach((n,i)=>(n.children||[]).forEach(j=>nodes[i].add(nodes[j])));const root=new T.Group();g.scenes[g.scene||0].nodes.forEach(i=>root.add(nodes[i]));const bones=new Map(nodes.filter(n=>n.isBone).map(n=>[n.name,n]));
 const actor={root,bones,rest:new Map([...bones].map(([n,b])=>[n,{position:b.position.clone(),quaternion:b.quaternion.clone(),scale:b.scale.clone()}])),clips:new Map(),mixer:new T.AnimationMixer(root)};
 const skin=g.skins[0],ib=read(skin.inverseBindMatrices),inverses=skin.joints.map((_,i)=>new T.Matrix4().fromArray(ib,i*16)),skinBones=skin.joints.map(i=>nodes[i]);
 const surfaces=[];
 for(const mesh of g.meshes)for(const p of mesh.primitives){
  if(!['labCoat','cotton','Winter_jacket','Winter_sweater'].includes(g.materials[p.material].name))continue;
  const pos=read(p.attributes.POSITION),idx=read(p.indices),si=read(p.attributes.JOINTS_0),sw=read(p.attributes.WEIGHTS_0),keep=[];
  for(let i=0;i<pos.length/3;i++){let arm=0;for(let k=0;k<4;k++)if(/arm|wrist|finger|metacarpal/.test(skinBones[si[i*4+k]].name))arm+=sw[i*4+k];keep[i]=arm<.18&&Math.abs(pos[i*3])<.31;}
  const triangles=[];for(let i=0;i<idx.length;i+=3)if(idx.slice(i,i+3).every(j=>keep[j]))triangles.push(...idx.slice(i,i+3));surfaces.push({pos,si,sw,triangles,used:[...new Set(triangles)]});
 }
 actor.surface=()=>{
  root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),matrices=skinBones.map((b,i)=>new T.Matrix4().multiplyMatrices(inv,b.matrixWorld).multiply(inverses[i])),bins=new Map(),v=new T.Vector3(),sum=new T.Vector3(),triangles=[];
  for(const s of surfaces){const points=new Map();for(const i of s.used){sum.set(0,0,0);for(let k=0;k<4;k++){const w=s.sw[i*4+k];if(w)sum.addScaledVector(v.fromArray(s.pos,i*3).applyMatrix4(matrices[s.si[i*4+k]]),w);}points.set(i,sum.toArray());}
   for(let i=0;i<s.triangles.length;i+=3){const tri=s.triangles.slice(i,i+3).map(j=>points.get(j)),index=triangles.length;triangles.push(tri);const xs=tri.map(p=>p[0]),ys=tri.map(p=>p[1]);for(let x=Math.floor(Math.min(...xs)/.05);x<=Math.floor(Math.max(...xs)/.05);x++)for(let y=Math.floor(Math.min(...ys)/.05);y<=Math.floor(Math.max(...ys)/.05);y++){const key=x+','+y;if(!bins.has(key))bins.set(key,[]);bins.get(key).push(index);}}
  }
  return (x,y)=>{let front=-Infinity;for(const i of bins.get(Math.floor(x/.05)+','+Math.floor(y/.05))||[]){const [a,b,c]=triangles[i],det=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(det)<1e-10)continue;const u=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(y-c[1]))/det,w=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(y-c[1]))/det;if(u>=0&&w>=0&&u+w<=1)front=Math.max(front,u*a[2]+w*b[2]+(1-u-w)*c[2]);}return front;};
 };
 return actor;
}
export function audit(actor,name,step=.25){
 const worst=[];let minimum=Infinity,closest=null;
 for(let time=0;time<121;time+=step){applyCharacterPerformance(actor,{setting:'providence-garage',time,lineTime:0,lineDuration:0,performance:'idle'},name);applyGarageIdle(actor,time,name);const front=actor.surface(),local=n=>actor.root.worldToLocal(actor.bones.get(n).getWorldPosition(new T.Vector3()));
  for(const side of ['L','R']){const shoulder=local('upperarm01_'+side),elbow=local('lowerarm01_'+side),wrist=local('wrist_'+side);
   for(const [label,a,b,start,radius] of [['forearm',elbow,wrist,0,.045],['upperarm',shoulder,elbow,.55,.05],['hand',wrist,local('finger3-3_'+side),0,.025]])for(let f=start;f<=1.001;f+=.1){const p=a.clone().lerp(b,f);for(const [dx,dy,dz] of [[0,0,radius],[radius,0,0],[-radius,0,0],[0,radius,0],[0,-radius,0]]){const clearance=p.z-dz-front(p.x+dx,p.y+dy);if(clearance<minimum){minimum=clearance;closest={time,action:garageActionSample(time,name).id,side,label,point:p.toArray()};}if(clearance<-.002)worst.push({name,time,action:garageActionSample(time,name).id,side,label,clearance,point:p.toArray()});}}
  }
 }
 return {name,minimum,closest,collisions:worst.length,byPart:Object.fromEntries(['upperarm','forearm','hand'].map(label=>[label,worst.filter(x=>x.label===label).length])),worst:worst.sort((a,b)=>a.clearance-b.clearance).slice(0,12)};
}
if(process.argv[1]?.endsWith('audit-arm-clearance.mjs')){
 const reports=[];for(const [name,path] of [['rob','src/ui/characterStudio/characters/self-portrait/lab-coat.glb'],['cait','src/ui/characterStudio/benchmark/cait-winter.glb']]){if(process.env.ARM_ACTOR&&process.env.ARM_ACTOR!==name)continue;const result=audit(loadRig(path),name,Number(process.env.ARM_AUDIT_STEP||.5));reports.push(result);console.log(JSON.stringify(result));}
 fs.writeFileSync(process.env.ARM_AUDIT_OUT||'artifacts/garage-arm-clearance/audit.json',JSON.stringify(reports,null,2));
}
