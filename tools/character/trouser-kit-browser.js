import * as T from '/src/ui/characterStudio/vendor/three.module.js';
import {GLTFExporter} from '/src/ui/characterStudio/vendor/GLTFExporter.js';
let data,parts,canvases={},stats={},renderer,originalMaterials;
const palette=['#477ccb','#d59943','#50aa7c','#aa65ac','#c95550','#62a9b1','#a19752','#b8774d'];
export async function setup(){
 data=await(await fetch('/artifacts/cait-trouser-authoring/atlas-data.json')).json();renderer=designer.renderer;renderer.setAnimationLoop(null);renderer.setPixelRatio(1);
 const c=designer.character;for(const child of [...c.root.children])if(child.userData.trouserAuthoringPart){c.root.remove(child);child.geometry.dispose();}c.skeleton.pose();c.root.updateMatrixWorld(true);c.mesh.visible=false;
 parts=data.meshes.map(m=>{const src=c.parts.find(p=>p.name===m.name);if(!src)throw Error('Missing source '+m.name);const g=new T.BufferGeometry();for(const[k,a]of Object.entries(m.attributes))g.setAttribute(k,new T.BufferAttribute(k==='skinIndex'?new Uint16Array(a.array):new Float32Array(a.array),a.itemSize));g.setIndex(m.index);const p=new T.SkinnedMesh(g,src.material);p.name=m.name;p.userData.trouserAuthoringPart=true;p.frustumCulled=false;p.receiveShadow=true;p.castShadow=true;c.root.add(p);p.bind(c.skeleton);return p;});
 originalMaterials=parts.map(p=>p.material);designer.lighting.apply({preset:'neutral',exposure:1,ambientFill:1,quality:'low'});
 stats={triangles:parts.reduce((s,p)=>s+p.geometry.index.count/3,0),vertices:parts.reduce((s,p)=>s+p.geometry.attributes.position.count,0),bones:c.bones.length};return stats;
}
function canvas(){const c=document.createElement('canvas');c.width=c.height=2048;return c;}
function semantic(name){if(name.endsWith('_leg')||name.includes('_crotch_gusset'))return name.includes('front')?0:1;if(name.includes('pocket'))return 2;if(name.includes('patch'))return 3;if(name.includes('waistband'))return 4;if(name.includes('loop'))return 5;return 6;}
function eachTriangle(fn){data.meshes.forEach((m,mi)=>{const uv=m.attributes.uv.array;for(let k=0;k<m.index.length;k+=3){const ids=m.index.slice(k,k+3),pts=ids.map(i=>[uv[i*2]*2048,(1-uv[i*2+1])*2048]);fn(pts,m.triangleCharts[k/3],mi,k);}});}
export function diagram(mode){
 const c=canvas(),ctx=c.getContext('2d');if(mode==='checker'){
 ctx.fillStyle='#c7c7c7';ctx.fillRect(0,0,2048,2048);const size=64;
 for(let y=0;y<32;y++)for(let x=0;x<32;x++){ctx.fillStyle=(x+y)%2?'#276595':'#e3d5a0';ctx.fillRect(x*size,y*size,size,size);ctx.fillStyle=(x+y)%2?'#fff':'#17232d';ctx.font='13px sans-serif';ctx.fillText(`${x},${31-y}`,x*size+4,y*size+19);ctx.fillText('↑ V',x*size+16,y*size+44);}
 }else{
 if(mode==='wireframe'){ctx.fillStyle='#fff';ctx.fillRect(0,0,2048,2048);ctx.lineWidth=.55;ctx.strokeStyle='#18222c';}
 eachTriangle((pts,id,mi,k)=>{ctx.beginPath();ctx.moveTo(...pts[0]);ctx.lineTo(...pts[1]);ctx.lineTo(...pts[2]);ctx.closePath();if(mode==='wireframe')ctx.stroke();else{ctx.fillStyle=mode==='mask'?'#fff':mode==='semantic_regions'?palette[(()=>{const m=data.meshes[mi],a=m.attributes.position.array,ids=m.index.slice(k,k+3);return m.name==='Classic_trousers'&&data.islands[id].name.includes('front')&&ids.every(i=>Math.abs(a[i*3])<.025&&a[i*3+1]>.84)?7:semantic(data.islands[id].name)})()]:`hsl(${(id*137.508)%360} 57% 55%)`;ctx.fill();}});
 if(['island_ids','semantic_regions'].includes(mode)){ctx.font='bold 19px sans-serif';ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.fillStyle='#111';data.islands.forEach((g,i)=>{if(g.size[0]*data.texelsPerMeter<60||g.size[1]*data.texelsPerMeter<20)return;const [x,y]=g.pixelOrigin,label=mode==='island_ids'?String(i):g.name.replace('Classic_','').replace('_leg','');ctx.strokeText(label,x+8,y+24);ctx.fillText(label,x+8,y+24);});}
 }
 canvases[mode]=c;if(mode==='mask'){const px=ctx.getImageData(0,0,2048,2048).data;let n=0;for(let i=3;i<px.length;i+=4)if(px[i]>127)n++;stats.rasterCoverage=n/2048**2;}return c.toDataURL().split(',')[1];
}
// Small deterministic BVH for geometric AO; finite-radius rays, no painted light.
function ambientOcclusion(){
 const tris=[];parts.forEach(p=>{const a=p.geometry.attributes.position,index=p.geometry.index.array;for(let k=0;k<index.length;k+=3){const v=Array.from(index.slice(k,k+3),i=>new T.Vector3().fromBufferAttribute(a,i));tris.push({v,box:new T.Box3().setFromPoints(v),center:v[0].clone().add(v[1]).add(v[2]).multiplyScalar(1/3)});}});
 function build(ts){const box=new T.Box3();ts.forEach(t=>box.union(t.box));if(ts.length<10)return{box,ts};const s=box.getSize(new T.Vector3()),axis=s.x>s.y&&s.x>s.z?'x':s.y>s.z?'y':'z';ts.sort((a,b)=>a.center[axis]-b.center[axis]);const mid=ts.length>>1;return{box,left:build(ts.slice(0,mid)),right:build(ts.slice(mid))};}
 const tree=build(tris),hit=new T.Vector3(),ray=new T.Ray();
 function occluded(node){if(!ray.intersectBox(node.box,hit)||hit.distanceTo(ray.origin)>.035)return false;if(node.ts){for(const t of node.ts)if(ray.intersectTriangle(...t.v,false,hit)&&hit.distanceTo(ray.origin)<.035)return true;return false;}return occluded(node.left)||occluded(node.right);}
 const cache=new Map();return parts.map(p=>{const a=p.geometry.attributes,colors=[];for(let i=0;i<a.position.count;i++){const pos=new T.Vector3().fromBufferAttribute(a.position,i),n=new T.Vector3().fromBufferAttribute(a.normal,i).normalize(),key=pos.toArray().map(x=>x.toFixed(5)).join(',')+n.toArray().map(x=>x.toFixed(2));let value=cache.get(key);if(value===undefined){const tangent=new T.Vector3(0,1,0);if(Math.abs(n.y)>.9)tangent.set(1,0,0);tangent.cross(n).normalize();const bitangent=n.clone().cross(tangent);ray.origin.copy(pos).addScaledVector(n,.0004);let count=0;for(let j=0;j<6;j++){const angle=j*2.3999632297,r=Math.sqrt((j+.5)/6);ray.direction.copy(n).multiplyScalar(Math.sqrt(1-r*r)).addScaledVector(tangent,Math.cos(angle)*r).addScaledVector(bitangent,Math.sin(angle)*r).normalize();if(occluded(tree))count++;}value=1-count/6*.75;cache.set(key,value);}colors.push(value,value,value);}return colors;});
}
export async function bake(slot){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(0,1,1,0,-1,1),ao=slot==='ambient_occlusion'?ambientOcclusion():null;
 data.meshes.forEach((m,mi)=>{const g=new T.BufferGeometry(),uv=m.attributes.uv.array,pos=[];for(let i=0;i<uv.length;i+=2)pos.push(uv[i],uv[i+1],0);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(m.index);const source=designer.character.parts.find(p=>p.name===m.name),old=source.geometry.attributes.uv,srcUV=m.sourceVertex.flatMap(i=>[old.getX(i),old.getY(i)]);g.setAttribute('uv',new T.Float32BufferAttribute(srcUV,2));let mat;if(ao){g.setAttribute('color',new T.Float32BufferAttribute(ao[mi].map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4),3));mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false});}else mat=new T.MeshBasicMaterial({map:originalMaterials[mi].map,color:originalMaterials[mi].color,side:T.DoubleSide,toneMapped:false});scene.add(new T.Mesh(g,mat));});
 const previous=renderer.toneMapping;renderer.toneMapping=T.NoToneMapping;renderer.setSize(2048,2048,false);renderer.setClearColor(slot==='basecolor'?'#8e7954':'#ffffff',1);renderer.render(scene,cam);const c=canvas();c.getContext('2d').drawImage(renderer.domElement,0,0);const ctx=c.getContext('2d'),image=ctx.getImageData(0,0,2048,2048),mask=canvases.mask.getContext('2d').getImageData(0,0,2048,2048).data;let alive=new Uint8Array(2048*2048);for(let i=0;i<alive.length;i++)alive[i]=mask[i*4+3]>127?1:0;
 for(let pass=0;pass<4;pass++){const next=alive.slice(),pixels=image.data.slice();for(let i=0;i<alive.length;i++){if(alive[i])continue;for(const j of [i-2048,i+2048,i%2048?i-1:-1,i%2048<2047?i+1:-1])if(j>=0&&j<alive.length&&alive[j]){for(let k=0;k<3;k++)pixels[i*4+k]=image.data[j*4+k];next[i]=1;break;}}alive=next;image.data.set(pixels);}ctx.putImageData(image,0,0);canvases[slot]=c;renderer.toneMapping=previous;renderer.setClearColor('#252b30');for(const p of scene.children){p.geometry.dispose();p.material.dispose();}return c.toDataURL().split(',')[1];
}
export async function render(mode,view){
 const c=designer.character;c.skeleton.pose();c.root.updateMatrixWorld(true);c.skeleton.update();
 if(mode==='checker'){const map=new T.CanvasTexture(canvases.checker);map.colorSpace=T.SRGBColorSpace;for(const p of parts)p.material=new T.MeshStandardMaterial({map,roughness:.9,metalness:0,side:T.DoubleSide});}
 else{const map=new T.CanvasTexture(canvases.basecolor);map.colorSpace=T.SRGBColorSpace;for(const p of parts)p.material=new T.MeshStandardMaterial({map,roughness:.94,metalness:0,side:T.DoubleSide});}
 const box=new T.Box3();parts.forEach(p=>box.union(new T.Box3().setFromBufferAttribute(p.geometry.attributes.position)));const center=box.getCenter(new T.Vector3()),span=box.getSize(new T.Vector3()).y*1.15,cam=new T.OrthographicCamera(-span/2,span/2,span/2,-span/2,.01,10),dirs={front:[0,0,1],rear:[0,0,-1],left:[1,0,0],right:[-1,0,0],front_threequarter:[1,0,1],rear_threequarter:[-1,0,-1]};cam.position.copy(center).addScaledVector(new T.Vector3(...dirs[view]).normalize(),3);cam.lookAt(center);cam.updateProjectionMatrix();renderer.setSize(1024,1024,false);renderer.render(designer.scene,cam);return renderer.domElement.toDataURL().split(',')[1];
}
export async function exportGLB(){
 const map=new T.CanvasTexture(canvases.basecolor);map.colorSpace=T.SRGBColorSpace;const aoMap=new T.CanvasTexture(canvases.ambient_occlusion);aoMap.colorSpace=T.NoColorSpace;const mat=new T.MeshStandardMaterial({name:'Cait_trousers_unified',map,aoMap,roughness:.94,metalness:0,side:T.DoubleSide});parts.forEach(p=>p.material=mat);designer.character.skeleton.pose();designer.character.root.updateMatrixWorld(true);
 const buffer=await new GLTFExporter().parseAsync(designer.character.root,{binary:true,onlyVisible:true});window.kitGLB=new Uint8Array(buffer);return kitGLB.length;
}
export function metrics(){return stats;}
// Pixel-centre overlap audit, independent of Canvas antialiasing and painted IDs.
export function auditUV(){
 const owner=new Int32Array(2048*2048);owner.fill(-1);let interIsland=0,visibleSelf=0,hiddenSelf=0;const signs=data.islands.map(()=>[0,0]),overlapByChart=data.islands.map(()=>0);
 eachTriangle((p,id)=>{const [a,b,c]=p,den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);signs[id][den>0?1:0]++;if(Math.abs(den)<1e-10)return;const minX=Math.max(0,Math.floor(Math.min(...p.map(q=>q[0])))),maxX=Math.min(2047,Math.ceil(Math.max(...p.map(q=>q[0])))),minY=Math.max(0,Math.floor(Math.min(...p.map(q=>q[1])))),maxY=Math.min(2047,Math.ceil(Math.max(...p.map(q=>q[1]))));
 for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){const u=((b[1]-c[1])*(x+.5-c[0])+(c[0]-b[0])*(y+.5-c[1]))/den,v=((c[1]-a[1])*(x+.5-c[0])+(a[0]-c[0])*(y+.5-c[1]))/den;if(Math.min(u,v,1-u-v)<=1e-7)continue;const index=y*2048+x;if(owner[index]>=0){overlapByChart[id]++;if(owner[index]!==id)interIsland++;else if(data.islands[id].name.endsWith('_thickness'))hiddenSelf++;else visibleSelf++;}owner[index]=id;}});
 return {overlapByChart:overlapByChart.map((samples,id)=>({id,name:data.islands[id].name,samples})).filter(v=>v.samples),interIslandOverlapSamples:interIsland,visibleSelfOverlapSamples:visibleSelf,concealedThicknessOverlapSamples:hiddenSelf,chartWinding:signs.map((counts,id)=>({id,name:data.islands[id].name,counts})),outOfBoundsVertices:data.meshes.reduce((n,m)=>n+m.attributes.uv.array.filter(v=>v<0||v>1).length,0)};
}
export function sourceCoverage(){
 const m=designer.character.parts.find(p=>p.name==='Classic_trousers'),g=m.geometry,c=canvas(),ctx=c.getContext('2d');ctx.fillStyle='#fff';
 for(let k=0;k<g.index.count;k+=3){ctx.beginPath();for(let j=0;j<3;j++){const i=g.index.getX(k+j),x=g.attributes.uv.getX(i)*2048,y=(1-g.attributes.uv.getY(i))*2048;j?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();ctx.fill();}
 const pixels=ctx.getImageData(0,0,2048,2048).data;let count=0;for(let i=3;i<pixels.length;i+=4)if(pixels[i]>127)count++;return {sourceTrouserShellAtlasCoverage:count/2048**2,note:'Shell occupancy in its original shared texture; separate material textures are not summed.'};
}
