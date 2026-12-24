import * as T from './vendor/three.module.js';
// A short side part distributes roots along the crown rather than at one pole.
// The fitted envelope remains underneath; neighboring sweeps have distinct depth.
export function buildCrownSweeps(volume,hair,head,tier){
 const c=hair.outerLayer,shell=hair.volume?.shell;
 if(!c?.crownSweeps||c.enabled===false||!shell)return null;
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(volume.position,3));geometry.setIndex(volume.index);
 const surface=new T.Mesh(geometry,new T.MeshBasicMaterial({side:T.DoubleSide}));surface.updateMatrixWorld();
 const origin=new T.Vector3(...shell.center),ray=new T.Raycaster();
 const m={name:'Hair_crown_sweeps',material:'hairstrands',hairLayer:'crown',position:[],uv:[],index:[],skinIndex:[],skinWeight:[],color:[]};
 const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255),linear=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4,root=rgb(c.rootColor),tip=rgb(c.tipColor);
 const steps=Math.min(24,tier?.hairSteps||24),cols=Math.min(4,tier?.hairColumns||4),locks=Math.max(3,Math.round(c.density*7/12)),part=.28+c.direction*.35;
 try{for(const side of [-1,1])for(let lock=0;lock<locks;lock++){
  const positions=[],uv=[],colors=[],z0=-.65+lock/(locks-1)*1.3+Math.sin(lock*6.7)*.025;
  let valid=true;
  for(let j=0;j<=steps&&valid;j++)for(let k=0;k<=cols;k++){
   const t=j/steps,q=k/cols,angle=part+.06*Math.sin(z0*3)+side*t*((side>0?.85:1.4)+Math.min(.5,Math.max(0,c.length||0)*(.28/.009))+Math.sin(lock*2.7)*.065),width=1.3/(locks-1)*1.57*c.width/.012;
   const z=z0+(q-.5)*width*(1-.65*t*t)+Math.sin(t*Math.PI)*(.12+side*.15+c.curvature*4);
   const dir=new T.Vector3(Math.sin(angle),Math.cos(angle),z).normalize();ray.set(origin,dir);
   const hit=ray.intersectObject(surface,false).at(-1);
   // Very short/open hairstyles may not support a sweep. Keep their existing coverage.
   if(!hit){valid=false;break;}
   const point=hit.point.clone().addScaledVector(dir,.0023+c.volume+(lock%2)*.0006+Math.sin(t*Math.PI)*.001-.005*Math.max(0,(t-.72)/.28)**2);
   positions.push(...point.toArray());uv.push((.025+.95*q)/4,1-(.12+.84*t)/2);
   colors.push(...root.map((v,i)=>linear(v*(1-t*.65)+tip[i]*t*.65)/Math.max(.001,linear(([48,30,31][i]*(1-t)+[91,56,47][i]*t)/255))),c.tipFade?Math.min(1,(1-t)/(c.tipFade*(1+.125*Math.sin(lock*2.3+q*4)))):1);
  }
  if(!valid)continue;
  const start=m.position.length/3;m.position.push(...positions);m.uv.push(...uv);m.color.push(...colors);
  for(let j=0;j<=steps;j++)for(let k=0;k<=cols;k++){
   m.skinIndex.push(head,0,0,0);m.skinWeight.push(1,0,0,0);
   if(j&&k){const n=start+j*(cols+1)+k;if(side>0)m.index.push(n-cols-2,n,n-1,n-cols-2,n-cols-1,n);else m.index.push(n-cols-2,n-1,n,n-cols-2,n,n-cols-1);}
  }
 }}finally{geometry.dispose();surface.material.dispose();}
 return m.index.length?m:null;
}
