import {repairGLBSkeletonRoots,repairSkeletonRoots} from './gltf-skeleton-root.js';
// Keep one glTF mesh while giving each material primitive only the vertices it uses.
// Chainsaw Aliens flattens loaded primitives, so shared whole-character accessors
// otherwise duplicate the complete character once for every material.
export function compactGLB(input){
 const bytes=new Uint8Array(input),dv=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),jsonLength=dv.getUint32(12,true),json=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+jsonLength)));
 if(json.asset.extras?.compactMaterialGeometry)return repairGLBSkeletonRoots(input);
 repairSkeletonRoots(json);
 const binStart=20+jsonLength+8,binLength=dv.getUint32(20+jsonLength,true),original=bytes.slice(binStart,binStart+binLength),chunks=[original];let size=original.length;
 const componentSize={5120:1,5121:1,5122:2,5123:2,5125:4,5126:4},components={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16};
 const readIndex=(accessor,i)=>{const a=json.accessors[accessor],v=json.bufferViews[a.bufferView],offset=(v.byteOffset||0)+(a.byteOffset||0)+i*(v.byteStride||componentSize[a.componentType]);const view=new DataView(original.buffer);return a.componentType===5125?view.getUint32(offset,true):a.componentType===5123?view.getUint16(offset,true):view.getUint8(offset);};
 const append=(data,target)=>{const pad=(4-size%4)%4;if(pad){chunks.push(new Uint8Array(pad));size+=pad;}const id=json.bufferViews.length;json.bufferViews.push({buffer:0,byteOffset:size,byteLength:data.byteLength,...(target?{target}:{})});chunks.push(data);size+=data.byteLength;return id;};
 for(const mesh of json.meshes||[])for(const primitive of mesh.primitives){
  if(primitive.mode!==undefined&&primitive.mode!==4)throw Error('Only triangle primitives are supported');
  const indexed=primitive.indices!==undefined,count=json.accessors[indexed?primitive.indices:primitive.attributes.POSITION]?.count;if(!Number.isInteger(count)||count<=0)throw Error('Empty primitive cannot be compacted');const used=[],remap=new Map(),indices=[];
  for(let i=0;i<count;i++){const old=indexed?readIndex(primitive.indices,i):i;if(!remap.has(old)){remap.set(old,used.length);used.push(old);}indices.push(remap.get(old));}
  for(const [semantic,accessor] of Object.entries(primitive.attributes)){const a=json.accessors[accessor];if(a.sparse)throw Error('Sparse export attributes are unsupported');const view=json.bufferViews[a.bufferView],element=componentSize[a.componentType]*components[a.type],stride=view.byteStride||element,base=(view.byteOffset||0)+(a.byteOffset||0),data=new Uint8Array(used.length*element);used.forEach((old,i)=>data.set(original.subarray(base+old*stride,base+old*stride+element),i*element));
   const next={...a,bufferView:append(data,34962),byteOffset:0,count:used.length};delete next.min;delete next.max;
   if(semantic==='POSITION'){const floats=new Float32Array(data.buffer);next.min=[Infinity,Infinity,Infinity];next.max=[-Infinity,-Infinity,-Infinity];for(let i=0;i<floats.length;i++){const k=i%3;next.min[k]=Math.min(next.min[k],floats[i]);next.max[k]=Math.max(next.max[k],floats[i]);}}
   primitive.attributes[semantic]=json.accessors.length;json.accessors.push(next);
  }
  const indexData=used.length<65536?new Uint16Array(indices):new Uint32Array(indices);primitive.indices=json.accessors.length;json.accessors.push({bufferView:append(new Uint8Array(indexData.buffer),34963),componentType:used.length<65536?5123:5125,count:indices.length,type:'SCALAR',min:[0],max:[used.length-1]});
 }
 json.buffers[0].byteLength=size;json.asset.extras={...json.asset.extras,compactMaterialGeometry:true};const encoded=new TextEncoder().encode(JSON.stringify(json)),jsonSize=Math.ceil(encoded.length/4)*4,binSize=Math.ceil(size/4)*4,total=12+8+jsonSize+8+binSize,out=new Uint8Array(total),header=new DataView(out.buffer);header.setUint32(0,0x46546c67,true);header.setUint32(4,2,true);header.setUint32(8,total,true);header.setUint32(12,jsonSize,true);header.setUint32(16,0x4e4f534a,true);out.fill(32,20,20+jsonSize);out.set(encoded,20);header.setUint32(20+jsonSize,binSize,true);header.setUint32(24+jsonSize,0x004e4942,true);let at=28+jsonSize;for(const chunk of chunks){out.set(chunk,at);at+=chunk.length;}return out.buffer;
}
