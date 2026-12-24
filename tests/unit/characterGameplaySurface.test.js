import test from 'node:test';
import assert from 'node:assert/strict';
import {reduceGameplayGLB,unpackGameplayGLB} from '../../src/ui/characterStudio/gameplay-lod.js';

function fixture(){
 const g={asset:{version:'2.0'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0}],meshes:[{primitives:[]}],materials:[{name:'Kit_skirt',extras:{wardrobe:'kit'}},{name:'Kit_hem_stripe',extras:{wardrobe:'kit'}}],accessors:[],bufferViews:[],buffers:[{}]},chunks=[];let off=0;
 const add=(a,type)=>{const id=g.accessors.length;g.accessors.push({bufferView:g.bufferViews.length,componentType:a instanceof Float32Array?5126:5125,count:a.length/({SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[type]),type});g.bufferViews.push({buffer:0,byteOffset:off,byteLength:a.byteLength});chunks.push(Buffer.from(a.buffer));off+=a.byteLength;return id;};
 for(let layer=0;layer<2;layer++){
  const pos=[],uv=[],normal=[],color=[],ix=[],N=128,M=48,r=.03+layer*.004;
  for(let y=0;y<=M;y++)for(let x=0;x<=N;x++){const a=x/N*Math.PI*2;pos.push(r*Math.cos(a),y/M*1.8,r*Math.sin(a));normal.push(Math.cos(a),0,Math.sin(a));uv.push(x/N,y/M+.04*Math.sin(y/M*Math.PI*8));color.push(layer?.05:1,1,layer?.1:1,1);}
  for(let y=0;y<M;y++)for(let x=0;x<N;x++){const a=y*(N+1)+x,b=a+N+1;ix.push(a,b,a+1,a+1,b,b+1);}
  g.meshes[0].primitives.push({material:layer,attributes:{POSITION:add(new Float32Array(pos),'VEC3'),NORMAL:add(new Float32Array(normal),'VEC3'),TEXCOORD_0:add(new Float32Array(uv),'VEC2'),COLOR_0:add(new Float32Array(color),'VEC4')},indices:add(new Uint32Array(ix),'SCALAR')});
 }
 g.buffers[0].byteLength=off;const j=Buffer.from(JSON.stringify(g)),J=(j.length+3)&~3,b=Buffer.alloc(28+J+off);[[0,0x46546c67],[4,2],[8,b.length],[12,J],[16,0x4e4f534a],[20+J,off],[24+J,0x004e4942]].forEach(([o,v])=>b.writeUInt32LE(v,o));b.fill(32,20,20+J);j.copy(b,20);Buffer.concat(chunks).copy(b,28+J);return b;
}
function read(s,id){const a=s.json.accessors[id],v=s.json.bufferViews[a.bufferView],n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type],dv=new DataView(s.bin.buffer,s.bin.byteOffset,s.bin.byteLength);return Array.from({length:a.count*n},(_,i)=>{const offset=(v.byteOffset||0)+(a.byteOffset||0)+i*(a.componentType===5123?2:4);return a.componentType===5126?dv.getFloat32(offset,true):a.componentType===5123?dv.getUint16(offset,true):dv.getUint32(offset,true);});}

test('surface-preserving reduction keeps cylindrical UV seams, colors and layer order',async()=>{
 const input=fixture(),original=Buffer.from(input),src=unpackGameplayGLB(input);
 const {buffer,report}=await reduceGameplayGLB(input,{budget:2100,head:600,maxBudget:30000});const dst=unpackGameplayGLB(buffer);
 assert.deepEqual(input,original);assert.deepEqual(dst.json.materials,src.json.materials);assert.equal(dst.json.meshes[0].primitives.length,2);assert.ok(report.triangles<=30000);assert.ok(report.triangles<report.original);
 const layers=[];
 for(const p of dst.json.meshes[0].primitives){
  const pos=read(dst,p.attributes.POSITION),uv=read(dst,p.attributes.TEXCOORD_0),colors=read(dst,p.attributes.COLOR_0),ix=read(dst,p.indices);let minRadius=Infinity,maxRadius=0;
  const originalP=src.json.meshes[0].primitives[p.material],sourcePos=read(src,originalP.attributes.POSITION),sourceUV=read(src,originalP.attributes.TEXCOORD_0),sourceColors=read(src,originalP.attributes.COLOR_0),rows=new Set();
  for(let i=0;i<sourcePos.length/3;i++)rows.add(JSON.stringify([...sourcePos.slice(i*3,i*3+3),...sourceUV.slice(i*2,i*2+2),...sourceColors.slice(i*4,i*4+4)]));
  for(let i=0;i<pos.length/3;i++)assert.ok(rows.has(JSON.stringify([...pos.slice(i*3,i*3+3),...uv.slice(i*2,i*2+2),...colors.slice(i*4,i*4+4)])),'vertex attributes stay paired');
  for(let i=0;i<ix.length;i+=3){const ids=ix.slice(i,i+3),us=ids.map(j=>uv[j*2]);assert.ok(Math.max(...us)-Math.min(...us)<.5,'no triangle crosses the texture wrap seam');const y=ids.reduce((s,j)=>s+pos[j*3+1],0)/3/1.8,t=Math.max(0,Math.min(48,y*48)),lo=Math.floor(t),hi=Math.min(48,lo+1),vAt=j=>j/48+.04*Math.sin(j/48*Math.PI*8),expected=vAt(lo)+(vAt(hi)-vAt(lo))*(t-lo),actual=ids.reduce((s,j)=>s+uv[j*2+1],0)/3;assert.ok(Math.abs(expected-actual)<.002,'interior UV interpolation stays on the painted surface');const x=ids.reduce((s,j)=>s+pos[j*3],0)/3,z=ids.reduce((s,j)=>s+pos[j*3+2],0)/3,r=Math.hypot(x,z);minRadius=Math.min(minRadius,r);maxRadius=Math.max(maxRadius,...ids.map(j=>Math.hypot(pos[j*3],pos[j*3+2])));}
  layers.push({minRadius,maxRadius});
 }
 assert.ok(layers[1].minRadius>layers[0].maxRadius,'green outer layer cannot cut through the white base');
 assert.ok(report.materials.every(m=>!m.method.includes('permissive')));
});
test('bounded fallback rejects invalid ceilings and never silently exceeds a strict cap',async()=>{
 const input=fixture();await assert.rejects(reduceGameplayGLB(input,{budget:15000,maxBudget:30001}),/maximum/);await assert.rejects(reduceGameplayGLB(input,{budget:15000,maxBudget:14999}),/maximum/);
 try{const {report}=await reduceGameplayGLB(input,{budget:2100,head:600});assert.ok(report.triangles<=2100);}catch(e){assert.equal(e.code,'SURFACE_BUDGET_EXCEEDED');}
});
