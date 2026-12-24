import * as T from '../../vendorBridge/three.js';
import {fasciaMesh} from './fascia.mjs';

const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const ch=.22,profile=[
 [-1+ch,-1],[1-ch,-1],[1,-1+ch],[1,1-ch],[1-ch,1],[-1+ch,1],[-1,1-ch],[-1,-1+ch]
];

// Cut the apertures into the actual hood, then span their visible gap with
// recessed backing. There is no painted line or floating piece to z-fight.
export function emitFlushHoodLids({cover,hoodLength,settings,across,along,compact,put,lampMounts}){
 const surface=(u,v)=>cover(u,v);
 const inset=settings.lampLids==='inset';
 const section=inset?Array.from({length:compact?12:20},(_,i)=>{
  const a=i/(compact?12:20)*Math.PI*2,x=Math.cos(a),y=Math.sin(a);
  if(!settings.lidBoxiness)return [x,y];
  const power=1-settings.lidBoxiness*.65;
  return [Math.sign(x)*Math.abs(x)**power,Math.sign(y)*Math.abs(y)**power];
 }):profile;
 const wide=surface(1,.14)[0]-surface(0,.14)[0];
 const yLen=hoodLength;
 const hw=clamp(settings.lidWidth/wide*.5,.031,.128),hv=clamp(settings.lidLength/yLen*.5,.044,.22);
 const center=clamp(settings.lidSpread,.23,.36);
 const v0=clamp(settings.lidSetback/yLen+hv,.045+hv,.92-hv);
 const insetU=clamp(settings.lidGap/wide,.001,.012),insetV=clamp(settings.lidGap/yLen,.001,.020);
 const taperedNose=inset&&settings.noseChargeDoor===1;
 const paired=[-1,1].map(side=>{
  const u=.5+side*center,v=v0;
  const loop=(w,h)=>section.map(([x,y])=>[u+x*w*(taperedNose?.90-.28*y:1)+side*y*w*(taperedNose?.23:inset?-.13:0),v+y*h]);
  return {outline:loop(hw,hv),lip:loop(hw-insetU*.52,hv-insetV*.52),
   inner:loop(hw-insetU,hv-insetV),center:[u,v]};
 });
 const charge=settings.noseChargeDoor===1?(()=>{
  const u=.5,v=clamp(.183/yLen,.16,.41),x=clamp(.221/wide,.098,.162),y=clamp(.102/yLen,.065,.139);
  const pts=(w,h)=>section.map(([a,b])=>[u+a*w,v+b*h*(.89+.11*a*a)]);
  return {outline:pts(x,y),inner:pts(x-.003/wide,y-.003/yLen),center:[u,v]};
 })():null;
 const hood=fasciaMesh(surface,charge?[...paired,charge]:paired,{rear:true,across,down:along,tolerance:compact?.21:.114});
 if(settings.bonnetStripes){
  const uv=hood.getAttribute('uv');
  for(let i=0;i<uv.count;i++)uv.setXY(i,1-uv.getY(i),uv.getX(i));
 }
 put('hood',settings.bonnetStripes?'bonnet-stripes':'paint',hood);
 function strip(rings,drop,center=null){
  const steps=section.length;
  const positions=rings.flatMap((r,j)=>r.flatMap(([u,v])=>surface(u,v).map((n,k)=>k===1?n-drop[j]:n)));
  const uv=rings.flat(1).flat(),index=[];
  for(let j=0;j<rings.length-1;j++)for(let k=0;k<steps;k++){
   const a=j*steps+k,b=j*steps+(k+1)%steps;index.push(a,b,b+steps,a,b+steps,a+steps);
  }
  if(center){
   const at=positions.length/3,tail=at-steps,p=surface(...center);
   positions.push(p[0],p[1]-drop.at(-1),p[2]);uv.push(...center);
   for(let k=0;k<steps;k++)index.push(tail+k,tail+(k+1)%steps,at);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index);geo.computeVertexNormals();
  return geo;
 }
 if(charge){
  const bezel=strip([charge.outline,charge.inner],[0,.003]);
  bezel.userData.constructionRole='nose charge port / recessed shutline';
  put('hood','seamDark',bezel);
  const mid=charge.inner.map(p=>p.map((v,i)=>(v+charge.center[i])*.5));
  const panel=strip([charge.inner,mid],[.003,.001],charge.center);
  panel.userData.constructionRole='nose charge port / closed body-color panel';
  put('hood','paint',panel);
 }
 for(const lid of paired){
  if(inset){
   if((settings.insetLampMounts||settings.bonnetStripes)&&lampMounts){
    const p=surface(...lid.center);p[1]-=.023;
    lampMounts['HeadlightMount_'+(lid.center[0]>.5?'L':'R')]=p;
   }
   const blend=(k)=>lid.inner.map(p=>p.map((n,j)=>lid.center[j]+(n-lid.center[j])*k));
   const bezel=blend(.89), bowl=blend(.50), core=blend(.27), cover=blend(.68);
   if(settings.classicLampBezel){
    put('headlights','chrome',strip([lid.outline,lid.inner],[0,.004]));
    put('headlights','seamDark',strip([lid.inner,bezel],[.004,.018]));
   }else put('headlights','seamDark',strip([lid.outline,lid.inner,bezel],[0,.008,.026]));
   put('headlights','reflector',strip([bezel,bowl,core],[.026,.030,.035]));
   if(settings.activeInsetLamps){
    // Reuse the real projector rim and render only its central element as
    // a headlight channel. Keep the silver holder passive with lights off.
    put('headlights','projector',strip([core,blend(.14)],[.034,.024]));
    put('headlights','head',strip([blend(.14)],[.024],lid.center));
    // The amber element belongs to the outboard sector of the recessed
    // cavity. Fit the small reflector in the same trimmed surface chart.
    const sign=lid.center[0]>.5?1:-1;
    const [u,v]=lid.center;
    const x=u+sign*(hw-insetU)*.55,y=v+(hv-insetV)*.12;
    const indicator=k=>section.map(([a,b])=>[x+k*a*(hw-insetU)*.19,y+k*b*(hv-insetV)*.23]);
    put('headlights',sign>0?'signalR':'signalL',strip([indicator(1),indicator(.75)],[.014,.012],[x,y]));
   }else put('headlights','projector',strip([core,blend(.14)],[.034,.024],lid.center));
   put('headlights','opticCover',strip([lid.inner,cover],[.006,.004],lid.center));
   continue;
  }
  const seam=strip([lid.outline,lid.lip,lid.inner],[0,.006,.001]);
  seam.userData.constructionRole='headlamp covers / recessed shutline';
  put('hood','seamDark',seam);
  const mid=lid.inner.map(p=>p.map((n,j)=>(n+lid.center[j])*.5));
  const insert=strip([lid.inner,mid],[.001,.001],lid.center);
  insert.userData.constructionRole='headlamp covers / painted lid';
  put('hood','paint',insert);
 }
 return hood.userData.trimArea;
}

// Hood-top combination lamp seat. Cut through the hood surface first, then
// use the same parametric contour for the formed pocket, gasket and lens.
export function emitIntegratedHoodMarkers({cover,hoodLength,length,depth,across,along,compact,put,material}){
 const end=clamp(length/hoodLength,.075,.70), start=.029;
 const steps=compact?12:24;
 const paired=[-1,1].map(side=>{
  const center=[.5+side*.405,start+end*.5];
  const outline=Array.from({length:steps},(_,i)=>{
   const a=i/steps*Math.PI*2,t=(1-Math.cos(a))/2;
   const x=.867+.069*t;
   return [.5+side*(x-.5)+(.025+.015*t)*Math.sin(a),start+end*t];
  });
  if(side<0)outline.reverse();
  return {side,center,outline};
 });
 const hood=fasciaMesh(cover,paired,{rear:true,across,down:along,tolerance:compact?.21:.114});
 if(material==='bonnet-stripes'){
  const uv=hood.getAttribute('uv');
  for(let i=0;i<uv.count;i++)uv.setXY(i,1-uv.getY(i),uv.getX(i));
 }
 put('hood',material,hood);
 for(const {side,center,outline} of paired){
  const mesh=(rings,fill=false,drift=0)=>{
   const pos=[],uv=[],ids=[];
   for(const [scale,lift] of rings)for(const p of outline){
    const u=center[0]+(p[0]-center[0])*scale+side*drift*.09,v=center[1]+(p[1]-center[1])*scale+drift;
    const q=cover(u,v);q[1]+=lift;pos.push(...q);uv.push(u,v);
   }
   for(let j=1;j<rings.length;j++)for(let k=0;k<steps;k++){
    const a=(j-1)*steps+k,b=(j-1)*steps+(k+1)%steps;
    ids.push(a,b,b+steps,a,b+steps,a+steps);
   }
   if(fill){
    const tail=(rings.length-1)*steps,u0=center[0]+side*drift*.09,v0=center[1]+drift, q=cover(u0,v0);q[1]+=rings.at(-1)[1]+.001;
    pos.push(...q);uv.push(u0,v0);
    for(let k=0;k<steps;k++)ids.push(tail+k,tail+(k+1)%steps,tail+steps);
   }
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ids);geo.computeVertexNormals();return geo;
  };
  put('headlights',material==='roofPaint'?'roofPaint':'paint',mesh([[1,0],[.96,-depth*.21]]));
  put('headlights','seamDark',mesh([[.96,-depth*.21],[.88,-depth*.51],[.83,-depth*.76]]));
  put('headlights','reflector',mesh([[.84,-depth*.76],[.66,-depth*.80]],true));
  put('headlights',side>0?'signalR':'signalL',mesh([[.43,-depth*.65],[.26,-depth*.62]],true,end*.17));
  put('headlights','opticCover',mesh([[.90,-depth*.34],[.80,-depth*.27],[.35,-depth*.22]],true));
 }
 return hood.userData.trimArea;
}

// Integrated hood-to-fascia lens: the bumper rollover and bonnet are a
// single trimmed chart. Molded optics use local surface normals, so a deep
// hood slope cannot hide the lenses behind the panel's forward return.
export function emitSweptNoseLenses({surface,length,settings,across,rows,compact,put,lampMounts}){
 const steps=compact?16:26;
 const unit=(x)=>Math.max(0,Math.min(1,x));
 const width=surface(1,.31)[0]-surface(0,.31)[0];
 const half=clamp(settings.lidWidth/width*.49,.041,.129);
 const start=clamp(settings.lidSetback/length,.03,.145),end=clamp(start+(settings.sweptLensLength??.53)/length,.32,.69);
 const spread=clamp(settings.lidSpread,.23,.36);
 const centerV=(start+end)*.5;
 const map=(side,theta,k=1)=>{
  const t=(1-Math.cos(theta))*.5;
  const v=start+(end-start)*t;
  const mid=.5+side*(spread+.084*(t-.5));
  const bulge=.85+.24*(1-t)**2-.39*t**2;
  return [mid+side*Math.sin(theta)*half*bulge*k,v];
 };
 const lens=[-1,1].map(side=>{
  const outline=Array.from({length:steps},(_,i)=>map(side,(side>0?i:-i)*2*Math.PI/steps));
  const center=[.5+side*spread,centerV];
  return {outline,center,side};
 });
 const charge=settings.noseChargeDoor===1?(()=>{
  const u=.5,v=clamp(.21/length,.135,.295),halfU=clamp(.235/width,.09,.176),halfV=clamp(.124/length,.067,.145);
  const outline=Array.from({length:steps},(_,i)=>{
   const th=2*Math.PI*i/steps,x=Math.cos(th),y=Math.sin(th);
   const round=(a)=>Math.sign(a)*Math.abs(a)**.62;
   return [u+round(x)*halfU*(.92+.17*y),v+round(y)*halfV];
  });
  return {outline,center:[u,v]};
 })():null;
 const skin=fasciaMesh(surface,charge?[...lens,charge]:lens,{rear:true,across,rows,tolerance:compact?.144:.083});
 skin.userData.constructionRole='continuous swept nose / trimmed hood rollover';
 put('hood','paint',skin);
 const offset=([u,v],depth)=>{
  const p=new T.Vector3(...surface(u,v));
  if(!depth)return p.toArray();
  const tangent=new T.Vector3(...surface(unit(u+.001),v)).sub(new T.Vector3(...surface(unit(u-.001),v)));
  const down=new T.Vector3(...surface(u,unit(v+.001))).sub(new T.Vector3(...surface(u,unit(v-.001))));
  return p.addScaledVector(tangent.cross(down).normalize(),depth).toArray();
 };
 const build=(loops,center=null)=>{
  const n=loops[0][0].length,verts=loops.flatMap(([poly,depth])=>poly.map(p=>offset(p,depth)));
  const uv=loops.flatMap(([poly])=>poly),idx=[];
  const triangle=(a,b,c)=>{
   const A=new T.Vector3(...verts[a]),B=new T.Vector3(...verts[b]).sub(A),C=new T.Vector3(...verts[c]).sub(A);
   const [u,v]=uv[a],P=offset([u,v],1),Q=offset([u,v],0),N=new T.Vector3(...P).sub(new T.Vector3(...Q));
   idx.push(...(B.cross(C).dot(N)>=0?[a,b,c]:[a,c,b]));
  };
  for(let r=1;r<loops.length;r++)for(let i=0;i<n;i++){
   const j=(i+1)%n,a=(r-1)*n+i,b=(r-1)*n+j;triangle(a,b,b+n);triangle(a,b+n,a+n);
  }
  if(center){
   const k=verts.length;verts.push(offset(...center));uv.push(center[0]);
   for(let i=0;i<n;i++)triangle(k-n+i,k-n+(i+1)%n,k);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(verts.flat(),3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv.flat(),2));g.setIndex(idx);g.computeVertexNormals();return g;
 };
 const inset=(poly,center,k)=>poly.map(p=>p.map((n,i)=>center[i]+(n-center[i])*k));
 const putNose=(key,mat,geo,role)=>{geo.userData.constructionRole=role;put(key,mat,geo);};
 if(charge){
  const {outline,center}=charge,inner=inset(outline,center,.969);
  putNose('hood','seamDark',build([[outline,0],[inner,-.003]]),'nose charge port / quantized recessed shutline');
  putNose('hood','paint',build([[inner,-.003],[inset(outline,center,.52),-.001]],[center,-.0005]),'nose charge port / closed body-color panel');
  // The factory split runs under the headlamp and charge-door surrounds;
  // it ends at each real aperture rather than crossing the optical shell.
  const intersections=(p,y)=>p.flatMap((a,i)=>{
   const b=p[(i+1)%p.length];
   return (a[1]>y)===(b[1]>y)?[]:[a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1])];
  });
  const y=center[1]+.025,cuts=intersections(outline,y);
  for(const {outline:outer,side} of lens){
   const at=intersections(outer,y);
   if(at.length!==2||cuts.length!==2)continue;
   const root=(side>0?Math.max(...cuts):Math.min(...cuts))+side*.005;
   const end=(side>0?Math.min(...at):Math.max(...at))-side*.009;
   if((end-root)*side<.025)continue;
   const rim=new T.BufferGeometry(),positions=[],indices=[],count=compact?8:16;
   for(let j=0;j<=count;j++)for(const k of [-1,1])positions.push(...offset([root+(end-root)*j/count,y+.002*k],.0015));
   for(let j=0;j<count;j++){
    const a=2*j,b=a+1,c=a+2,d=a+3;
    indices.push(...(side>0?[a,c,d,a,d,b]:[a,d,c,a,b,d]));
   }
   rim.setAttribute('position',new T.Float32BufferAttribute(positions,3));rim.setIndex(indices);rim.computeVertexNormals();
   putNose('hood','seamDark',rim,'swept nose / charge-side panel split');
  }
 }
 for(const {outline,side,center} of lens){
  const scale=k=>inset(outline,center,k);
  putNose('headlights','seamDark',build([[outline,0],[scale(.92),-.007],[scale(.86),-.012]]),'swept nose / socket return');
  putNose('headlights','reflector',build([[scale(.86),-.012],[scale(.72),-.016],[scale(.47),-.018]],[center,-.020]),'swept nose / reflector basin');
  const p=(a,b)=>[center[0]+side*half*a,start+(end-start)*b];
  for(const [j,t] of [.22,.51,.76].entries()){
   const p0=p(-.20+.37*t,t),rx=half*(j===2?.22:.38),ry=(end-start)*(j===2?.070:.116);
   const oval=(p,k)=>Array.from({length:compact?8:12},(_,i)=>{const a=i*2*Math.PI/(compact?8:12);return [p[0]+rx*k*Math.cos(a),p[1]+ry*k*Math.sin(a)];});
   putNose('headlights','reflectorFluted',build([[oval(p0,1),-.008],[oval(p0,.82),-.013]]),'swept nose / chamber ring');
   putNose('headlights',j===2?(side>0?'signalR':'signalL'):'head',build([[oval(p0,.81),-.012],[oval(p0,.63),-.008]],[p0,-.007]),'swept nose / functional chamber');
  }
  const crown=settings.sweptLensCrown??.018;
  putNose('headlights','opticCover',build([[scale(.91),-.002],[scale(.66),crown*.72],[scale(.32),crown]],[center,crown*1.06]),'swept nose / raised clear cover');
  if(lampMounts)lampMounts['HeadlightMount_'+(side>0?'L':'R')]=surface(...p(-.13,.42));
 }
 return skin.userData.trimArea;
}
