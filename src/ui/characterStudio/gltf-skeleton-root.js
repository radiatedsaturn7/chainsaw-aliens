// glTF skin.skeleton must be a common ancestor of every joint, not joints[0].
// Do not reorder joints: JOINTS_0 and inverseBindMatrices depend on their order.
export function repairSkeletonRoots(gltf){
 const parents=new Map();for(const [id,node] of (gltf.nodes||[]).entries())for(const child of node.children||[])parents.set(child,id);
 const ancestors=id=>{const chain=[],seen=new Set();while(id!==undefined){if(seen.has(id))throw Error('Cyclic glTF node hierarchy');seen.add(id);chain.push(id);id=parents.get(id);}return chain;};
 let changed=false;for(const skin of gltf.skins||[]){if(!skin.joints?.length)continue;const chains=skin.joints.map(ancestors),root=chains[0].find(id=>chains.every(c=>c.includes(id)));if(root===undefined)throw Error('Skin joints have no common root');if(!chains.every(c=>c.includes(skin.skeleton))){skin.skeleton=root;changed=true;}}return changed;
}
export function repairGLBSkeletonRoots(input){
 const bytes=new Uint8Array(input),v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),len=v.getUint32(12,true),g=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+len)));if(!repairSkeletonRoots(g))return input;
 const text=new TextEncoder().encode(JSON.stringify(g)),n=Math.ceil(text.length/4)*4,tail=bytes.subarray(20+len),out=new Uint8Array(20+n+tail.length),h=new DataView(out.buffer);out.set(bytes.subarray(0,20));h.setUint32(8,out.length,true);h.setUint32(12,n,true);out.fill(32,20,20+n);out.set(text,20);out.set(tail,20+n);return out.buffer;
}
