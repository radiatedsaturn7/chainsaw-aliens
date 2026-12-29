import * as T from '../vendorBridge/three.js';
import {createModelDocument} from './ModelDocument.js';
export function sceneryBuilder(name){
 const model=createModelDocument(name);model.materials=[
  {id:'shell',name:'Blue enamel',color:'#244c68',automotive:{preset:'gltf-pbr',metalness:.65,roughness:.42}},
  {id:'steel',name:'Brushed steel',color:'#648193',automotive:{preset:'gltf-pbr',metalness:.8,roughness:.32}},
  {id:'dark',name:'Rubber and recesses',color:'#0d1923',automotive:{preset:'gltf-pbr',metalness:.15,roughness:.8}},
  {id:'glow',name:'Core cyan',color:'#82ebff',automotive:{preset:'gltf-pbr',emissive:'#2ab6de',emissiveIntensity:1.8,metalness:.2,roughness:.22}},
  {id:'energy',name:'Reactor plasma',color:'#1d759b',automotive:{preset:'gltf-pbr',emissive:'#116a92',emissiveIntensity:.55,metalness:.45,roughness:.18}},
  {id:'warning',name:'Service markings',color:'#bda36d',automotive:{preset:'gltf-pbr',metalness:.1,roughness:.7}}
 ];
 const add=(geometry,material='shell',p=[0,0,0],r=[0,0,0])=>{
  const matrix=new T.Matrix4().compose(new T.Vector3(...p),new T.Quaternion().setFromEuler(new T.Euler(...r)),new T.Vector3(1,1,1));geometry.applyMatrix4(matrix);
  const g=geometry.index?geometry.toNonIndexed():geometry,pos=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
  for(let i=0;i<pos.count;i+=3){const ids=[];for(let k=0;k<3;k++){const id='v-'+model.nextId++;ids.push(id);model.vertices.push({id,position:[pos.getX(i+k),pos.getY(i+k),pos.getZ(i+k)],weights:[]});}
   model.faces.push({id:'f-'+model.nextId++,vertices:ids,material,uv:[0,1,2].map(k=>uv?[uv.getX(i+k),uv.getY(i+k)]:[0,0]),cornerNormals:[0,1,2].map(k=>[n.getX(i+k),n.getY(i+k),n.getZ(i+k)])});
  }if(g!==geometry)g.dispose();geometry.dispose();
 };
 const box=(w,h,d,p,mat='shell')=>add(new T.BoxGeometry(w,h,d),mat,p);
 const ring=(radius,tube,p,mat='steel',rotation=[0,0,0],arc=Math.PI*2)=>add(new T.TorusGeometry(radius,tube,8,48,arc),mat,p,rotation);
 return {model,add,box,ring};
}
