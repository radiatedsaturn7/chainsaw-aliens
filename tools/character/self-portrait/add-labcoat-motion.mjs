import fs from 'node:fs';

const file='src/ui/characterStudio/characters/self-portrait/lab-coat.glb';
const bytes=fs.readFileSync(file),view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
if(view.getUint32(0,true)!==0x46546c67||view.getUint32(4,true)!==2)throw Error('Expected a GLB 2.0 file.');
const jsonLength=view.getUint32(12,true),json=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+jsonLength)).trim());
const binStart=20+jsonLength+8,binLength=view.getUint32(20+jsonLength,true),bin=bytes.subarray(binStart,binStart+binLength);
const node=json.nodes.findIndex(n=>n.name==='Rob_classic_skinned'),meshIndex=json.nodes[node]?.mesh;
if(node<0||meshIndex===undefined)throw Error('Could not find Rob’s skinned lab outfit.');
const mesh=json.meshes[meshIndex],coatPart=json.nodes[node].extras?.materialParts?.find(p=>p.name==='Classic_lab_coat');
if(!coatPart)throw Error('Could not locate the named lab coat in the exported mesh.');
const coat=mesh.primitives.find(p=>p.material===6&&json.accessors[p.attributes.POSITION]?.count===coatPart.vertexCount);
if(!coat)throw Error('Could not map the lab coat to its exported primitive.');
if(mesh.primitives.some(p=>p.targets?.length))throw Error('Lab-coat GLB already has morph targets.');

const chunks=[],append=(data,target)=>{while((binLength+chunks.reduce((n,c)=>n+c.length,0))%4)chunks.push(Buffer.alloc(1));const offset=binLength+chunks.reduce((n,c)=>n+c.length,0),chunk=Buffer.from(data.buffer,data.byteOffset,data.byteLength);chunks.push(chunk);const index=json.bufferViews.length;json.bufferViews.push({buffer:0,byteOffset:offset,byteLength:chunk.length,...(target?{target}:{})});return index;};
const vecAccessor=(array,target)=>{const bufferView=append(array,34962),minimum=[Infinity,Infinity,Infinity],maximum=[-Infinity,-Infinity,-Infinity];for(let i=0;i<array.length;i+=3)for(let axis=0;axis<3;axis++){minimum[axis]=Math.min(minimum[axis],array[i+axis]);maximum[axis]=Math.max(maximum[axis],array[i+axis]);}const index=json.accessors.length;json.accessors.push({bufferView,componentType:5126,count:array.length/3,type:'VEC3',min:minimum,max:maximum});return index;};
const floatAccessor=(array,count)=>{const bufferView=append(array);const index=json.accessors.length;json.accessors.push({bufferView,componentType:5126,count,type:'SCALAR'});return index;};
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const positionAccessor=json.accessors[coat.attributes.POSITION],positionView=json.bufferViews[positionAccessor.bufferView];
if(positionAccessor.componentType!==5126||positionAccessor.type!=='VEC3'||positionView.byteStride)throw Error('Unexpected lab-coat position format.');
const pOffset=(positionView.byteOffset||0)+(positionAccessor.byteOffset||0),pCount=positionAccessor.count,positions=new Float32Array(pCount*3);
for(let i=0;i<positions.length;i++)positions[i]=bin.readFloatLE(pOffset+i*4);
const targetCount=9,frameCount=8,duration=1.3;
for(const primitive of mesh.primitives){
 const count=json.accessors[primitive.attributes.POSITION].count,targets=[];
 for(let targetIndex=0;targetIndex<targetCount;targetIndex++){
  const deltas=new Float32Array(count*3);
  if(primitive===coat){
   for(let i=0;i<count;i++){
    const x=positions[i*3],y=positions[i*3+1],lower=smooth((1.16-y)/.44);
    if(lower<.001)continue;
    if(targetIndex===0){deltas[i*3+1]=-.0008*lower;continue;}
    const phase=(targetIndex-1)/frameCount*Math.PI*2;
    const side=.35+.65*Math.min(1,Math.abs(x)/.5);
    deltas[i*3]=.0026*lower*side*Math.sin(phase);
    deltas[i*3+1]=.0014*lower*Math.cos(phase*2);
    deltas[i*3+2]=-.0065*lower*(.58+.42*Math.cos(phase))+.0018*lower*Math.sin(phase);
   }
  }
  targets.push({POSITION:vecAccessor(deltas)});
 }
 primitive.targets=targets;
}
mesh.weights=Array(targetCount).fill(0);json.nodes[node].weights=Array(targetCount).fill(0);
const restTimes=new Float32Array([0,1]),restWeights=new Float32Array([...Array(targetCount).keys()].map(i=>i===0?1:0).concat([...Array(targetCount).keys()].map(i=>i===0?1:0)));
const restInput=floatAccessor(restTimes,restTimes.length),restOutput=floatAccessor(restWeights,restTimes.length*targetCount);
json.animations.push({name:'secondary-rest',samplers:[{input:restInput,output:restOutput,interpolation:'LINEAR'}],channels:[{sampler:0,target:{node,path:'weights'}}],extras:{bakedSecondaryMotion:true,mode:'rest',parts:['Classic_lab_coat']}});
const motionTimes=new Float32Array(frameCount+1),motionWeights=new Float32Array((frameCount+1)*targetCount);
for(let frame=0;frame<=frameCount;frame++){
 motionTimes[frame]=frame/frameCount*duration;
 const active=1+(frame%frameCount);motionWeights[frame*targetCount+active]=1;
}
const motionInput=floatAccessor(motionTimes,motionTimes.length),motionOutput=floatAccessor(motionWeights,motionTimes.length*targetCount);
json.animations.push({name:'secondary-motion',samplers:[{input:motionInput,output:motionOutput,interpolation:'LINEAR'}],channels:[{sampler:0,target:{node,path:'weights'}}],extras:{loop:true,bakedSecondaryMotion:true,mode:'movement',baseMotion:'walk',parts:['Classic_lab_coat']}});

const added=Buffer.concat(chunks);json.buffers[0].byteLength=bin.length+added.length;
let jsonBytes=Buffer.from(JSON.stringify(json));while(jsonBytes.length%4)jsonBytes=Buffer.concat([jsonBytes,Buffer.from(' ')]);
const binBytes=Buffer.concat([bin,added]);while(binBytes.length%4)binBytes=Buffer.concat([binBytes,Buffer.alloc(1)]);
const totalLength=12+8+jsonBytes.length+8+binBytes.length,header=Buffer.alloc(12),jsonHeader=Buffer.alloc(8),binHeader=Buffer.alloc(8);
header.writeUInt32LE(0x46546c67,0);header.writeUInt32LE(2,4);header.writeUInt32LE(totalLength,8);jsonHeader.writeUInt32LE(jsonBytes.length,0);jsonHeader.writeUInt32LE(0x4e4f534a,4);binHeader.writeUInt32LE(binBytes.length,0);binHeader.writeUInt32LE(0x004e4942,4);
fs.writeFileSync(file+'.tmp',Buffer.concat([header,jsonHeader,jsonBytes,binHeader,binBytes]));fs.renameSync(file+'.tmp',file);
console.log(JSON.stringify({file,coatVertices:pCount,targets:targetCount,movementFrames:frameCount,clips:['secondary-rest','secondary-motion'],addedBytes:added.length}));
