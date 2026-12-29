import * as T from '../vendorBridge/three.js';
// Connected swept surfaces with shared ring vertices and smooth normals.
// Each section supplies its own silhouette, material and skin influences.
export function enemySculpt(model,joints){
 return function sweep(material,sections,{segments=14,bone='body',closed=false}={}){
  const positions=[],uv=[],weights=[],indices=[];
  for(let r=0;r<sections.length;r++){
   const s=sections[r],p=new T.Vector3(...s.p),before=new T.Vector3(...sections[Math.max(0,r-1)].p),after=new T.Vector3(...sections[Math.min(sections.length-1,r+1)].p);
   const tangent=(s.tangent?new T.Vector3(...s.tangent):after.sub(before)).normalize(),u=new T.Vector3(1,0,0);if(Math.abs(tangent.x)>.9)u.set(0,0,1);
   u.addScaledVector(tangent,-u.dot(tangent)).normalize();const v=new T.Vector3().crossVectors(tangent,u).normalize();
   for(let k=0;k<=segments;k++){
    const angle=s.arc?s.arc[0]+k/segments*(s.arc[1]-s.arc[0]):k/segments*Math.PI*2,c=Math.cos(angle),sn=Math.sin(angle),shape=s.shape||1;
    const q=p.clone().addScaledVector(u,Math.sign(c)*Math.abs(c)**shape*s.r[0]).addScaledVector(v,Math.sign(sn)*Math.abs(sn)**shape*s.r[1]);
    if(typeof s.deform==='function')q.fromArray(s.deform(q.toArray(),angle));
    positions.push(...q.toArray());uv.push(k/segments,r/(sections.length-1));weights.push((s.weights||[[s.bone||bone,1]]).map(([name,weight])=>({joint:joints[name],weight})));
   }
  }
  for(let r=0;r<sections.length-1;r++)for(let k=0;k<segments;k++){
   const a=r*(segments+1)+k,b=a+segments+1;indices.push(a,a+1,b,a+1,b+1,b);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();
  // Weld the UV seam's normals without welding the UV coordinates.
  const normal=g.attributes.normal;
  for(let r=0;r<sections.length;r++){if(sections[r].arc)continue;const a=r*(segments+1),b=a+segments,n=new T.Vector3().fromBufferAttribute(normal,a).add(new T.Vector3().fromBufferAttribute(normal,b)).normalize();normal.setXYZ(a,...n.toArray());normal.setXYZ(b,...n.toArray());}
  const start=model.vertices.length;
  for(let i=0;i<positions.length/3;i++)model.vertices.push({id:`v-${model.nextId++}`,position:positions.slice(i*3,i*3+3),weights:weights[i]});
  for(let i=0;i<indices.length;i+=3){const ii=indices.slice(i,i+3),row=Math.floor(ii[0]/(segments+1));model.faces.push({id:`f-${model.nextId++}`,vertices:ii.map(j=>model.vertices[start+j].id),uv:ii.map(j=>uv.slice(j*2,j*2+2)),cornerNormals:ii.map(j=>[normal.getX(j),normal.getY(j),normal.getZ(j)]),material:sections[row].material||material});}
  g.dispose();
 };
}
