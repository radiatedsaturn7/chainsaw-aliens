import * as T from './vendor/three.module.js';

// Smooth sampling ridges along the hanging cloth, without rounding away pleats
// around its circumference or moving either finished edge.
export function smoothSkirtRows(mesh, columns, rows, {passes=10, startRow=0, closed=true}={}) {
 const width=columns+1;
 if(mesh.position.length!==width*(rows+1)*3)throw Error('Unexpected skirt grid');
 for(let pass=0;pass<passes;pass++){
  const old=mesh.position.slice();
  for(let row=Math.max(1,startRow+1);row<rows;row++)for(let col=0;col<=columns;col++)for(const axis of [0,2]){
   const i=(row*width+col)*3+axis;
   mesh.position[i]=old[i]*.5+(old[i-width*3]+old[i+width*3])*.25;
  }
 }
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(mesh.position,3));geometry.setIndex(mesh.index);geometry.computeVertexNormals();
 mesh.normal=Array.from(geometry.attributes.normal.array);
 if(closed)for(let row=0;row<=rows;row++){
  const a=row*width*3,b=(row*width+columns)*3,n=new T.Vector3();
  for(let k=0;k<3;k++)n.setComponent(k,mesh.normal[a+k]+mesh.normal[b+k]);n.normalize();
  for(let k=0;k<3;k++)mesh.normal[a+k]=mesh.normal[b+k]=n.getComponent(k);
 }
 geometry.dispose();return mesh;
}

// Blend neighboring cloth attachments so the back panel cannot jump directly
// from one leg to the other along a single column of triangles.
export function smoothSkirtWeights(mesh,columns,rows,{passes=24,closed=true,startRow=0}={}){
 const width=columns+1;
 let weights=Array.from({length:width*(rows+1)},(_,i)=>{const w=new Map();for(let k=0;k<4;k++)w.set(mesh.skinIndex[i*4+k],(w.get(mesh.skinIndex[i*4+k])||0)+mesh.skinWeight[i*4+k]);return w;});
 for(let pass=0;pass<passes;pass++){
  const next=weights.map(w=>new Map(w));
  for(let r=startRow+1;r<=rows;r++)for(let c=0;c<=columns;c++){
   const i=r*width+c,neighbors=[i-width];if(r<rows)neighbors.push(i+width);if(c>0)neighbors.push(i-1);else if(closed)neighbors.push(i+columns-1);if(c<columns)neighbors.push(i+1);else if(closed)neighbors.push(i-columns+1);
   const w=new Map([...weights[i]].map(([b,v])=>[b,v*.5]));for(const j of neighbors)for(const [b,v]of weights[j])w.set(b,(w.get(b)||0)+v*.5/neighbors.length);next[i]=w;
  }weights=next;
 }
 if(closed)for(let r=startRow+1;r<=rows;r++){
  const a=r*width,b=a+columns,w=new Map();for(const i of [a,b])for(const [joint,v]of weights[i])w.set(joint,(w.get(joint)||0)+v*.5);weights[a]=weights[b]=w;
 }
 for(let i=(startRow+1)*width;i<weights.length;i++){const w=[...weights[i]].sort((a,b)=>b[1]-a[1]).slice(0,4);while(w.length<4)w.push([0,0]);const sum=w.reduce((s,p)=>s+p[1],0);for(let k=0;k<4;k++){mesh.skinIndex[i*4+k]=w[k][0];mesh.skinWeight[i*4+k]=w[k][1]/sum;}}
 return mesh;
}
