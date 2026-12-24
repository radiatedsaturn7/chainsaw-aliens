import * as T from './vendor/three.module.js';
// Nearest-surface BVH keeps fitting interactive even for dense anatomy.
export function nearestSurfaceBVH(mesh){
 const items=[];for(let i=0;i<mesh.index.length;i+=3){const ids=mesh.index.slice(i,i+3),v=ids.map(j=>new T.Vector3().fromArray(mesh.position,j*3)),tri=new T.Triangle(...v),box=new T.Box3().setFromPoints(v);items.push({ids,tri,box,center:box.getCenter(new T.Vector3())});}
 const build=list=>{const box=new T.Box3();for(const t of list)box.union(t.box);if(list.length<=12)return {box,list};const size=box.getSize(new T.Vector3()),axis=size.x>=size.y&&size.x>=size.z?'x':size.y>=size.z?'y':'z';list.sort((a,b)=>a.center[axis]-b.center[axis]);const mid=list.length>>1;return {box,left:build(list.slice(0,mid)),right:build(list.slice(mid))};};
 const tree=build(items),point=new T.Vector3(),closest=new T.Vector3(),bary=new T.Vector3();
 return (p,radius=.12)=>{point.fromArray(p);let best=null,distance=radius;
  const visit=node=>{if(node.box.distanceToPoint(point)>distance)return;if(node.list){for(const t of node.list){t.tri.closestPointToPoint(point,closest);const d=closest.distanceTo(point);if(d>=distance)continue;distance=d;t.tri.getBarycoord(closest,bary);best={point:closest.toArray(),distance:d,ids:t.ids,weights:bary.toArray(),normal:t.tri.getNormal(new T.Vector3()).toArray()};}}else{const a=node.left.box.distanceToPoint(point),b=node.right.box.distanceToPoint(point);if(a<=b){visit(node.left);visit(node.right);}else{visit(node.right);visit(node.left);}}};visit(tree);return best;
 };
}

// Apply to fresh garment geometry, never to the anatomy or UVs. Details use the
// same body-space field as the shell so lapels, cuffs and zips stay attached.
export function repairWardrobeFit(meshes){
 const changes=[];
 for(const prefix of ['Floral','Ivory']){
  const body=meshes.find(m=>m.name===prefix+'_body');if(!body)continue;
  const under=meshes.find(m=>m.name===(prefix==='Ivory'?'Ivory_burgundy_top':'Floral_top'));
  const surface=under?{position:[...body.position,...under.position],index:[...body.index,...under.index.map(i=>i+body.position.length/3)]}:body;
  const query=nearestSurfaceBVH(surface);
  const targets=meshes.filter(m=>prefix==='Floral'?/^Floral_(blazer|lapel)/.test(m.name):/^Ivory_(jacket|collar|cuff|inner_panel|lapel|zip)/.test(m.name));
  for(const mesh of targets){let moved=0,max=0;const originalNormals=mesh.normal?.slice(),normalBlend=[];
   for(let i=0;i<mesh.position.length;i+=3){const p=mesh.position.slice(i,i+3),h=query(p,.12);if(!h)continue;
    const sleeve=Math.min(1,Math.max(0,(Math.abs(p[0])-.16)/.10)),clearance=.018*(1-sleeve)+.022*sleeve;
    // Fade above the elbow and hem; tightening their folded surfaces can invert them.
    const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
    const fit=smooth((.28-Math.abs(p[0]))/.08)*smooth((p[1]-.96)/.10);
    normalBlend[i/3]=fit;
    const amount=fit*Math.min(.025,Math.max(0,h.distance-clearance)*(prefix==='Ivory'?.78:.70));if(amount<1e-6)continue;
    for(let k=0;k<3;k++)mesh.position[i+k]=p[k]+(h.point[k]-p[k])*amount/h.distance;
    moved++;max=Math.max(max,amount);
   }
   if(moved){updateNormals(mesh);if(originalNormals)for(let i=0;i<mesh.normal.length;i+=3){const blend=normalBlend[i/3]||0;const n=new T.Vector3(...originalNormals.slice(i,i+3)).lerp(new T.Vector3(...mesh.normal.slice(i,i+3)),blend).normalize();mesh.normal.splice(i,3,...n.toArray());}changes.push({mesh:mesh.name,moved,maxMoveMm:max*1000});}
  }
 }
 const neck=meshes.find(m=>m.name==='Julia_body'),cord=meshes.find(m=>m.name==='Julia_necklace_cord');
 if(neck&&cord){const query=nearestSurfaceBVH(neck);let moved=0;
  for(let i=0;i<cord.position.length;i+=3){const p=cord.position.slice(i,i+3),blend=Math.max(0,Math.min(1,(.025-p[2])/.06));if(!blend)continue;
   const q=[p[0],p[1]+.035*blend,p[2]],h=query(q,.06);if(!h)continue;
   const pull=Math.max(0,h.distance-.002)*.85;
   for(let k=0;k<3;k++)cord.position[i+k]=q[k]+(h.point[k]-q[k])*pull/(h.distance||1);
   moved++;
  }
  if(moved){updateNormals(cord);changes.push({mesh:cord.name,moved,fitted:'back of necklace follows neck beneath hair'});}
 }
 // The old Classic binding belongs to the superseded vest pattern. Its dangling
 // shoulder/neck loops must not survive installation of the authored corset.
 if(meshes.some(m=>m.name==='Classic_vest')){
  const stale=meshes.find(m=>m.name==='Classic_vest_binding');if(stale){stale.index=[];changes.push({mesh:stale.name,removed:'superseded vest trim'});}
 }
 return changes;
}
function updateNormals(mesh){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(mesh.position,3));g.setIndex(mesh.index);g.computeVertexNormals();
 const n=g.attributes.normal.array,groups=new Map();
 for(let i=0;i<mesh.position.length;i+=3){const key=mesh.position.slice(i,i+3).map(x=>Math.round(x*1e6)).join(',');if(!groups.has(key))groups.set(key,[]);groups.get(key).push(i);}
 for(const ids of groups.values()){const sum=new T.Vector3();for(const i of ids)sum.add(new T.Vector3(...n.slice(i,i+3)));if(sum.lengthSq()<1e-10)continue;sum.normalize();for(const i of ids)n.set(sum.toArray(),i);}
 mesh.normal=Array.from(n);g.dispose();
}

export function repairCharacterWardrobe(character){
 const parts=character.root.children.filter(p=>p.isSkinnedMesh&&/^(Classic_(vest|vest_binding)$|Julia_(body|necklace_cord)$|Floral_(body|top|blazer|lapel)|Ivory_(body|burgundy_top|jacket|collar|cuff|inner_panel|lapel|zip))/.test(p.name)),meshes=parts.map(p=>({name:p.name,position:Array.from(p.geometry.attributes.position.array),normal:Array.from(p.geometry.attributes.normal.array),index:Array.from(p.geometry.index.array)}));
 const changes=repairWardrobeFit(meshes);
 for(const change of changes){const index=meshes.findIndex(m=>m.name===change.mesh),mesh=meshes[index],part=parts[index];if(change.removed){character.root.remove(part);part.geometry.dispose();continue;}part.geometry.setAttribute('position',new T.Float32BufferAttribute(mesh.position,3));part.geometry.setAttribute('normal',new T.Float32BufferAttribute(mesh.normal,3));part.geometry.computeBoundingBox();part.geometry.computeBoundingSphere();}
 return changes;
}
