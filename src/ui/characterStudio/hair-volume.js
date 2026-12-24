import * as T from './vendor/three.module.js';
// A continuous under-layer: scalp contact at the crown, independent haircut
// volume below the head. Spline locks supply direction and silhouette breakup.
export function validateHairVolume(c){
 if(!c)return;
 for(const k of ['center','radii'])if(!Array.isArray(c[k])||c[k].length!==3||c[k].some(v=>!Number.isFinite(v)))throw Error('Hair volume needs finite center and radii');
 if(c.radii.some(v=>v<=0||v>.3)||!Array.isArray(c.hem)||c.hem.length<3||c.hem.some(p=>p.length!==2||p.some(v=>!Number.isFinite(v))))throw Error('Invalid hair volume envelope');
 if(c.hem.some((p,i)=>i&&p[0]<=c.hem[i-1][0])||Math.abs(c.hem[0][0]+Math.PI)>1e-6||Math.abs(c.hem.at(-1)[0]-Math.PI)>1e-6||Math.abs(c.hem[0][1]-c.hem.at(-1)[1])>1e-6)throw Error('Hair hem must close across -pi to pi');
 for(const [k,min,max]of [['lowerCoverage',0,1],['crownLift',0,.015],['crownFlow',0,.005],['clearance',0,.015],['edgeVariation',0,.02],['lowerFlare',-.03,.03]])if(c[k]!==undefined&&(!Number.isFinite(c[k])||c[k]<min||c[k]>max))throw Error('Invalid hair volume '+k);
}
export function buildHairVolume(c,head,anatomy){
 validateHairVolume(c);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(anatomy.position,3));g.setIndex(anatomy.index.filter((_,j)=>anatomy.index.slice(j-j%3,j-j%3+3).some(i=>anatomy.position[i*3+1]>c.center[1]-.025)));const scalp=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide})),ray=new T.Raycaster(),origin=new T.Vector3(...c.center);scalp.updateMatrixWorld();
 const m={name:'Hair_primary_mass',material:'hairbase',position:[],index:[],uv:[],color:[],skinIndex:[],skinWeight:[]},rows=40,cols=96;
 const edge=a=>{for(let i=1;i<c.hem.length;i++)if(a<=c.hem[i][0]){const t=(a-c.hem[i-1][0])/(c.hem[i][0]-c.hem[i-1][0]),s=t*t*(3-2*t);return c.hem[i-1][1]*(1-s)+c.hem[i][1]*s;}return c.hem.at(-1)[1];};
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const a=-Math.PI+i/cols*Math.PI*2,v=j/rows,bottom=edge(a),tail=bottom<c.center[1],capAngle=Math.acos(Math.max(0,Math.min(.99,(Math.max(bottom,c.center[1])-c.center[1])/c.radii[1]))),capLength=capAngle*(c.radii[0]+c.radii[1]+c.radii[2])/3,capFraction=capLength/(capLength+Math.max(0,c.center[1]-bottom));
  const theta=Math.min(1,v/capFraction)*capAngle,skirt=Math.max(0,(v-capFraction)/(1-capFraction||1));
  const wave=(c.edgeVariation||0)*(Math.sin(a*11+.6)+.35*Math.sin(a*19))*skirt**4*Math.min(1,Math.max(0,c.center[1]-bottom)/.025),flare=(c.lowerFlare||0)*Math.sin(skirt*Math.PI*.8);
  const p=new T.Vector3(c.center[0]+(c.radii[0]*Math.sin(theta)+flare)*Math.sin(a),c.center[1]+c.radii[1]*Math.cos(theta)+(tail?(bottom-c.center[1])*skirt:0)+wave,c.center[2]+(c.radii[2]*Math.sin(theta)+flare)*Math.cos(a));
  if(p.y>c.center[1]-.02){const direction=p.clone().sub(origin),distance=direction.length();ray.set(origin,direction.normalize());const h=ray.intersectObject(scalp,false).at(-1);if(h&&distance<h.distance+(c.clearance??.001))p.copy(origin).addScaledVector(direction,h.distance+(c.clearance??.001));}
  const crown=Math.max(0,Math.cos(theta))**2;const lift=(c.crownLift||0)*crown+(c.crownFlow||0)*Math.sin(a*5+theta*3)**2*Math.sin(theta)*crown;p.y+=lift;
  // Keep scalp opacity independent from the lower bob backing.
  const scalpBase=c.center[1]-c.radii[1]*.56,t=Math.max(0,Math.min(1,(p.y-(scalpBase-.015))/.03)),scalpCoverage=t*t*(3-2*t),coverage=(c.lowerCoverage??1)+(1-(c.lowerCoverage??1))*scalpCoverage;
  m.position.push(...p.toArray());m.uv.push(i/cols*4,1-v);m.color.push(1,1,1,Math.min(1,(1-v)/.045)*coverage);m.skinIndex.push(head,0,0,0);m.skinWeight.push(1,0,0,0);
  if(j&&i){const n=j*(cols+1)+i;if(j>1)m.index.push(n-cols-2,n,n-cols-1);m.index.push(n-cols-2,n-1,n);}
 }
 m.grid={rows,cols,scalpBase:c.center[1]-c.radii[1]*.56};g.dispose();scalp.material.dispose();return m;
}
