import * as T from '../../vendorBridge/three.js';

const TAU=Math.PI*2;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const mix=(a,b,t)=>a+(b-a)*t;
const lathe=(p,n)=>new T.LatheGeometry(p.map(([r,x])=>new T.Vector2(r,-x)),n).rotateZ(Math.PI/2);
const mesh=(p,idx,uv)=>{
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p.flat(),3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv.flat(),2));
 g.setIndex(idx);g.computeVertexNormals();return g;
};
const radial=(g,r)=>{
 const p=g.attributes.position,u=g.attributes.uv,a=2*r;
 for(let i=0;i<p.count;i++)u.setXY(i,
  clamp(.5+p.getY(i)/a),clamp(.5+p.getZ(i)/a));
 return g;
};
const vec=(x,r,a)=>[x,r*Math.cos(a),r*Math.sin(a)];
const tone=(y)=>{const h=Math.round(clamp(y,0,255)).toString(16).padStart(2,'0');return '#'+h+h+h;};

export function wheelTireTexture(type='road',shape=.5,depth=1){
 const width=96,height=56,pixels=[];
 const rally=type==='rally';
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  // Lathe V is explicitly partitioned into shoulder/sidewall and tread
  // bands below; U is a seamless circumference with repeated fine sipes.
  const u=x/(width-1),v=1-y/(height-1),band=Math.abs(v-.5);
  const noise=(Math.sin(u*TAU*43+v*77)*.5+Math.sin(u*TAU*29-v*91)*.5)*6;
  let sh;
  if(band<.174){
   const k=Math.max(-.98,Math.min(.98,(v-.5)/.170));
   const n=rally?14:20;
   const slope=(rally?1.45:.90)*Math.abs(k)+(rally?.31:.21)*(k<0?-1:1);
   const lug=Math.abs(Math.cos(Math.PI*(n*u+slope)));
   const channel=Math.min(...(rally?[.15,.59,.93]:[.23,.58,.93]).map(b=>Math.abs(Math.abs(k)-b)));
   const groove=lug<(rally?.21:.145)*(1+.28*(depth-1))||channel<(rally?.029:.036);
   const bevel=clamp((lug-.12)*6);
   sh=(groove?108:177+bevel*29)+noise+(rally?8:0);
  }else{
   const rib=Math.pow(Math.max(0,Math.cos((band-.17)*166)),13);
   const bead=Math.exp(-((band-.445)**2)/.0008),shine=Math.exp(-((band-.264)**2)/.003);
   const moldedDot=Math.max(0,Math.sin(u*TAU*31)*Math.cos((band-.31)*210))**7;
   sh=154+shape*17+18*shine+10*rib-26*bead+8*moldedDot+noise;
  }
  pixels.push(tone(sh));
 }
 return {width,height,pixels};
}

export function wheelRotorTexture(){
 const width=64,height=64,pixels=[];
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const a=(x+.5-width/2)/(width/2),b=(y+.5-height/2)/(height/2),r=Math.hypot(a,b);
  const phi=Math.atan2(b,a);
  // Concentric turning marks and a dull unswept outer/inner lip; no
  // painted-in drill holes or overbright chrome highlight.
  const swept=(r>.48&&r<.94);
  const thread=8*Math.sin(r*138)+5*Math.cos(r*207+.35*Math.sin(7*phi));
  const fade=12*Math.cos(3*phi+.82)*Math.sin(8*r)+6*Math.cos(13*phi-4*r);
  pixels.push(tone((swept?206:r>=.94?165:155)+(swept?thread:thread*.27)+fade));
 }
 return {width,height,pixels};
}

const tireBands=[0,.105,.215,.325,.390,.610,.675,.785,.895,1];
function tire(r,c,rim,shape,depth,size,rally,n,compact=0){
 const bulk=r*(rally?.023:.011)*(1+.37*(depth-1));
 const shoulder=clamp(.77+shape*.13+(size-1)*.12,.71,.93);

 // Closed, pinched bead around a real alloy barrel. Width, radius and hub
 // have not moved. No geometry for grooves that only matter at texture scale.
 const p=[
  [rim*.988,-c*.74],[rim+(r-rim)*.35,-c*(.966-.032*shape)],
  [r-(r-rim)*(.15-.06*shape),-c],[r-bulk,-c*shoulder],
  [r,-c*.48],[r,c*.48],[r-bulk,c*shoulder],
  [r-(r-rim)*(.15-.06*shape),c],[rim+(r-rim)*.35,c*(.966-.032*shape)],[rim*.988,c*.74],
  [rim*.988,-c*.74]
 ];
 // Preserve the true outside radius at the crown.
 const rows=compact?[0,1,2,4,5,7,8,9,10]:p.map((_,i)=>i);
 const geom=lathe(rows.map(i=>p[i]),n),uv=geom.attributes.uv;
 for(let k=0;k<uv.count;k++){
  const row=rows[k%rows.length];
  uv.setY(k,tireBands[row]??1);
 }
 return geom;
}

function spoke(r,face,dish,i,count,style,depth,low){
 const narrow=style==='5 split spoke narrow slot',flared=style==='5 split spoke flared Y';
 const turbine=style==='5 swept turbine spokes';
 const paired=narrow||flared||turbine||style==='10 twin spoke'||style==='7 twin spoke'||style==='6 twin spoke'||style==='5 twin spoke',half=i%2===0?-1:1;
 const a=paired?Math.floor(i/2)*TAU/(count/2)+(narrow||flared||turbine?0:half*.092):i*TAU/count;
 const swept=style==='3-spoke sweep',broad=style==='5 sculpted broad spokes';
 const lean=(paired?half*.041:swept?-.37:broad?-.053:style==='mesh'?(i%2===0?-.097:.097):style==='5-spoke'?-.105:style==='15-spoke'?0:style==='10-spoke'?.009:style==='9-spoke'?.016:-.052);
 const P=[],U=[],I=[];
 const section=[[-.52,-.85],[-.52,-.14],[-.30,.53],[.30,.53],[.52,-.14],[.52,-.85]];
 const radii=narrow||flared||turbine?(low?[0,.56,1]:[0,.34,.65,1]):broad?(low?[0,.50,1]:[0,.32,.68,1]):low&&!swept?[0,1]:[0,.46,1];
 for(const s of radii){
  const rr=mix(.212,.968,s)*r;
  const fullWidth=((narrow||flared)?mix(narrow?.057:.048,narrow?.142:.148,s**.68):turbine?(half>0?mix(.075,.235,s**.75):mix(.037,.083,s)):paired?mix(.077,.052,s):swept?mix(.318,.259,s):broad?mix(.282,.171,s)+.045*Math.sin(Math.PI*s):style==='4-spoke'?mix(.213,.151,s):style==='5-spoke'?mix(.159,.111,s):style==='mesh'?mix(.072,.052,s):style==='15-spoke'?mix(.079,.048,s):style==='10-spoke'?mix(.099,.060,s):style==='9-spoke'?mix(.128,.087,s):style==='7-spoke'?mix(.144,.076,s):style==='8-spoke'?mix(.145,.112,s):mix(.122,.070,s))*depth;
  const angle=a+(narrow?half*mix(.078,.098,s):flared?half*mix(.070,.198,s**1.27):turbine?half*mix(.048,half>0?.122:.204,s)-.255*s*s:lean*s*s);
  for(const [side,b] of section){
   const x=face-(.005+dish*(1-s)**1.45)+b*r*(.043-.010*s);
   P.push(vec(x,rr,angle+fullWidth*side*r/rr));U.push([s,side+.5]);
  }
 }
 const n=section.length;
 for(let k=0;k+1<radii.length;k++)for(let j=0;j<n;j++){
  const q=k*n+j,k1=k*n+(j+1)%n,h=q+n,h1=k1+n;
  I.push(q,h,h1,q,h1,k1);
 }
 return mesh(P,I,U);
}

// The wire center is not a cast face: two axial banks of slender
// tensioned rods cross in projection but on separate dish depths.
function crossLacedWheel(rim,c,face,hub,compact,detail,depth){
 const n=compact?12:detail?24:16, sides=compact?3:detail?5:4;
 const result=[], Y=new T.Vector3(0,1,0);
 const radius=clamp(.00165*depth,.0012,.0022);
 for(const bank of [-1,1])for(let i=0;i<n;i++){
  const angle=(i+.21*bank)*TAU/n;
  const a=new T.Vector3(...vec(hub-.009+.012*(bank+1)/2,rim*.198,angle+bank*.63));
  const b=new T.Vector3(...vec(face-.013-(bank+1)*.005,rim*.926,angle));
  const v=b.clone().sub(a);
  const rod=new T.CylinderGeometry(radius,radius,v.length(),sides,1,true);
  rod.applyQuaternion(new T.Quaternion().setFromUnitVectors(Y,v.normalize()));
  rod.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);
  result.push(rod);
 }
 // Rolled center-lock cap. Ends stay inside the physical tire half width.
 const h=Math.min(c-.006,hub+.021);
 result.push(lathe([[rim*.191,hub-.003],[rim*.178,hub+.002],[rim*.133,h-.003],[rim*.094,h],[0,h]],compact?8:14));
 return result;
}

function boltSocket(x,r,i){
 const a=TAU*i/5,y=Math.cos(a)*r,z=Math.sin(a)*r,R=r*.19;
 const p=[[x,y,z]],u=[[.5,.5]],tri=[];
 for(let k=0;k<6;k++){
  const b=k*TAU/6;
  p.push([x,y+R*Math.cos(b),z+R*Math.sin(b)]);u.push([.5+.5*Math.cos(b),.5+.5*Math.sin(b)]);
  tri.push(0,k+1,(k+1)%6+1);
 }
 return mesh(p,tri,u);
}

function caliper(rotor,thick,low){
 // Follows a ring sector instead of a rectangular chrome block. The
 // angular shape wraps over the disc edge and is shaped toward the pads.
 const theta=2.09;
 const outer=low?[-.33,.0,.36]:[-.38,-.27,0,.27,.37];
 const p=[],uv=[],tri=[];
 for(const t of outer){
  const end=Math.abs(t)/.38,or=rotor*(1.145-.105*end**2);
  const ir=rotor*(.77+.13*end**2);
  for(const [x,r] of [[-.43,or],[-.37,ir],[.51,ir],[.54,or]]){
   p.push(vec(x*thick,r,theta+t));uv.push([t/.76+.5,r/rotor*.5]);
  }
 }
 const l=outer.length;
 for(let i=0;i<l-1;i++)for(let j=0;j<4;j++){
  const a=i*4+j,b=i*4+(j+1)%4;
  tri.push(a,b,b+4,a,b+4,a+4);
 }
 const last=(l-1)*4;
 tri.push(0,2,1,0,3,2,last,last+1,last+2,last,last+2,last+3);
 const g=mesh(p,tri,uv);g.userData.nonSpinning=true;return g;
}

// Directional forged face: five broad raised ribs alternating with five
// slim, unbridged forks. Their mouths and windows are genuinely open.
function rallyForkAlloy(r,face,dish,weight,detail){
 const out=[];
 const plate=(profile,a,reveal)=>{
  const planar=profile.map(([s,t])=>[s*r,t*r*weight]);
  const outline=planar.map(([s,t])=>new T.Vector2(s,t));
  const top=planar.map(([s,t])=>[face-.010-dish*(1-s/r)**2+reveal,
   s*Math.cos(a)-t*Math.sin(a),s*Math.sin(a)+t*Math.cos(a)]);
  const n=top.length,back=top.map(([x,y,z])=>[x-(detail?.011:.007),y,z]);
  const index=T.ShapeUtils.triangulateShape(outline,[]).flatMap(([i,j,k])=>
   (planar[j][0]-planar[i][0])*(planar[k][1]-planar[i][1])-(planar[j][1]-planar[i][1])*(planar[k][0]-planar[i][0])>0?[i,j,k]:[i,k,j]);
  for(let i=0;i<n;i++){
   const j=(i+1)%n;index.push(i,i+n,j,j,i+n,j+n);
  }
  const pts=[...top,...back];
  return mesh(pts,index,pts.map(([,y,z])=>[.5+y/(2*r),.5+z/(2*r)]));
 };
 for(let i=0;i<5;i++){
  const a=(i+.040)*TAU/5;
  const main=plate([[.195,-.075],[.48,-.104],[.953,-.122],[.980,-.090],[.969,.105],[.48,.090],[.195,.061]],a,.007);
  main.userData.constructionRole='rally arm';out.push(main);
  const fork=plate([[.245,-.036],[.66,-.058],[.917,-.219],[.957,-.204],[.784,-.035],
   [.752,0],[.785,.043],[.965,.202],[.926,.229],[.654,.063],[.245,.028]],a+TAU/10,-.002);
  fork.userData.constructionRole='unbridged rally fork';out.push(fork);
  if(detail)for(let k=0;k<4;k++){
   const at=.46+k*.113;
   const grip=plate([[at,-.041],[at+.041,-.040],[at+.049,.030],[at+.007,.031]],a,.009);
   grip.userData.constructionRole='raised arm grip';out.push(grip);
  }
 }
 return out;
}

// Rear deltas are relative to the legal front settings. A radius-only
// stagger must not silently widen a narrow tire or increase its rim ratio.
export const rearWheelDimensions=d=>({tireWidth:clamp(d.tireWidth+(d.rearTireWidthOffset??0),.12,.36),rimRatio:clamp(d.rimRatio+(d.rearRimRatioOffset??0),.50,.86)});

export function buildWheels(g,{quality='preview',compact=0,emit,rear=false}={}){
 const out=[];
 const put=(k,m,x)=>{if(emit)emit(k,m,x);else out.push({component:k,material:m,geometry:x});};
 const {diameter}=g.dimensions;
 const {tireWidth,rimRatio}=rear?rearWheelDimensions(g.dimensions):g.dimensions;
 const r=diameter/2+(rear?(g.dimensions.rearWheelRadiusDelta??0):0),c=tireWidth/2,w=g.components.wheels,t=g.components.tires;
 const detail=quality==='export'||quality==='preview'||quality==='garage';
 const low=quality==='opponent'||quality==='lod'||compact>0;
 const n=compact?[0,20,20,16][compact]:detail?24:low?16:20,innerN=compact?[0,12,10,9][compact]:detail?20:low?12:16;
 const rim=r*clamp(rimRatio*w.size,.44,.883);
 const face=c*.969,inner=c*.68;
 const lip=rim*(.043+.010*w.shape);
 const autoDish=(.008+w.shape*.037)*clamp(c/.108,.71,1.49);
 const dish=clamp(autoDish,.006,c*.53);
 put('tires','rubber',tire(r,c,rim,t.shape,t.depth,t.size,t.type==='rally',n,compact));
 if(g.dimensions.whitewallWidth>0){
  // Inlaid matte sidewall on the original outboard sidewall chart. Ends
  // remain below the shoulder; wheel radius, tire width and hub stay fixed.
  const outer=r-(r-rim)*(.15-.06*t.shape),inner=rim+(r-rim)*.35;
  const reach=Math.min((outer-inner)*.83,g.dimensions.whitewallWidth);
  const center=mix(inner,outer,.53),at=radius=>[radius,mix(c*(.966-.032*t.shape),c,(radius-inner)/(outer-inner))+.00055];
  put('tires','whitewall',lathe([at(center-reach*.5),at(center+reach*.5)],n));
 }
 // The barrel is hollow and dark: separate alloy face from the cast cavity.
 const tube=[
  [rim*.965,-inner],[rim*.861,-inner],[rim*.874,-inner+.006],
  [rim*.894,face-.020],[rim*.924,face-.011],[rim*.977,face-.015]
 ];
 put('wheels','barrel',lathe(compact?[tube[0],tube[1],tube[3],tube[5]]:tube,n));
 const rimProfile=[
  [rim*.922,face-.014],[rim-lip*1.20,face-.006],[rim-lip*.69,face+.001],
  [rim-lip*.16,face+.001],[rim,face-.005]
 ];
 put('wheels','wheel',lathe(compact?rimProfile.filter((p,i)=>i!==1&&i!==3):rimProfile,n));
 const hub=Math.min(face-dish+r*.017,c-.0048);
 const hubProfile=[
  [rim*.239,hub-.012],[rim*.221,hub-.004],[rim*.202,hub+.002],
  [rim*.188,hub+.004],[0,hub+.004]
 ];
 const ringSlots=w.type==='fine rim-slot steel cover';
 const eightPocket=w.type==='8-pocket steel cover',tenSlot=w.type==='10-slot steel cover',thinCover=ringSlots||eightPocket||tenSlot||w.type==='12-slot steel cover';
 const doubleRib=w.type==='5 double-rib steel cover';
 const ovalCover=w.type==='5 oval-port steel cover',roundedCover=w.type==='6 rounded steel cover',radialCover=w.type==='10 radial steel cover';
 const scallopCover=w.type==='10 scalloped steel cover',broadCover=w.type==='6 broad vent steel cover';
 const cover=scallopCover||broadCover||ovalCover||roundedCover||radialCover||w.type==='interface cover'||w.type==='swept steel cover'||thinCover||doubleRib;
 if(!cover)put('wheels','wheel',lathe(compact?hubProfile.filter((p,i)=>i!==1&&i!==3):hubProfile,innerN));

 if(w.type==='wire cross-laced'){
  for(const part of crossLacedWheel(rim,c,face,hub,compact,detail,w.depth))put('wheels','wheel',part);
 }else if(doubleRib||ovalCover||roundedCover||radialCover||scallopCover||broadCover){
  // Molded base-trim cover: five wide openings alternate with the narrow
  // slots between paired relief ribs. The pressed steel floor sits back.
  const x=face-.008,uv=([_,y,z])=>[.5+y/(2*rim),.5+z/(2*rim)];
  const polar=(r,a)=>new T.Vector2(rim*r*Math.cos(a),rim*r*Math.sin(a));
  const contour=Array.from({length:n},(_,i)=>polar(.953,i*TAU/n));
  const holes=[];
  if(ovalCover){
   // Five rounded dark windows punched into a continuous molded cover.
   // Shape the pockets on the cover plane and back them with pressed steel.
   const ports=compact?8:14;
   for(let k=0;k<5;k++){
    const a=(k+.5)*TAU/5;
    holes.push(Array.from({length:ports},(_,i)=>{
     const t=i*TAU/ports, radial=.647+.188*Math.cos(t), angle=.243*Math.sin(t)*(1+.10*Math.cos(t));
     return polar(radial,a+angle);
    }).reverse());
   }
  }else if(roundedCover||radialCover||scallopCover||broadCover){
   const count=roundedCover||broadCover?6:10;
   const rimOutline=scallopCover?[[.662,-.029],[.70,-.078],[.784,-.123],[.876,-.138],[.926,-.114],[.928,.119],[.874,.15],[.786,.131],[.701,.088],[.662,.032]]:
    broadCover?[[.334,-.123],[.426,-.155],[.882,-.171],[.929,-.116],[.929,.142],[.874,.179],[.412,.153],[.335,.103]]:roundedCover
    ?[[.40,-.05],[.49,-.14],[.68,-.236],[.865,-.246],[.890,-.17],[.888,.165],[.855,.238],[.67,.227],[.48,.133],[.40,.049]]
    :[[.462,-.055],[.59,-.093],[.835,-.131],[.9,-.087],[.906,.084],[.851,.134],[.59,.096],[.465,.053]];
   for(let i=0;i<count;i++)holes.push(rimOutline.map(([r,a])=>polar(r,i*TAU/count+a)).reverse());
  }else for(let i=0;i<5;i++){
   const a=(i+.5)*TAU/5,b=i*TAU/5;
   holes.push([[.40,-.12],[.55,-.32],[.83,-.35],[.89,-.17],[.87,.24],[.62,.36],[.42,.19]]
    .map(([r,t])=>polar(r,a+t)).reverse());
   holes.push([[.47,-.017],[.56,-.050],[.88,-.071],[.91,.025],[.80,.056],[.51,.028]]
    .map(([r,t])=>polar(r,b+t)).reverse());
  }
  const surface=p=>[x+.009*(1-Math.hypot(p.x,p.y)/rim),p.x,p.y];
  const facePoints=[...contour,...holes.flat()].map(surface);
  const ccw=(q,points)=>{
   const [a,b,c]=q.map(i=>points[i]);
   return (b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1])>0?q:[q[0],q[2],q[1]];
  };
  const indices=T.ShapeUtils.triangulateShape(contour,holes).flatMap(q=>ccw(q,facePoints));
  put('wheels','wheel',mesh(facePoints,indices,facePoints.map(uv)));
  for(const hole of holes){
   const faceEdge=hole.map(surface),[my,mz]=hole.reduce(([y,z],p)=>[y+p.x/hole.length,z+p.y/hole.length],[0,0]);
   const recess=faceEdge.map(([_,y,z])=>[x-.020,mix(my,y,.84),mix(mz,z,.84)]);
   const points=[...faceEdge,...recess],m=hole.length;
   put('wheels','wheel',mesh(points,hole.flatMap((_,i)=>{const j=(i+1)%m;return [i,j,i+m,j,j+m,i+m];}),points.map(uv)));
   const floor=[...recess,[x-.020,my,mz]];
   const recessFloor=mesh(floor,hole.flatMap((_,i)=>ccw([m,i,(i+1)%m],floor)),floor.map(uv));
   if(scallopCover||broadCover)recessFloor.userData.constructionRole='steel cover / recessed vent floor';
   put('wheels','barrel',recessFloor);
  }
  if(ovalCover||roundedCover||radialCover||scallopCover||broadCover){
   put('wheels','wheel',lathe([[rim*.203,x+.009],[rim*.181,x+.012],[0,x+.013]],innerN));
  }else for(let i=0;i<5;i++){
   const a=(i+.5)*TAU/5,r=rim*.181;
   const well=new T.CircleGeometry(rim*.038,compact?6:10).rotateY(Math.PI*.5)
    .translate(x+.010,Math.cos(a)*r,Math.sin(a)*r);
   put('wheels','trim',well);
  }
 }else if(ringSlots){
  // The plain center and short outer rim slots are backed by the steel
  // barrel. Thin raised ribs sit between slots, not over the center cap.
  const x=face-.011,count=18,angle=TAU/count;
  put('wheels','wheel',lathe([[rim*.955,x-.008],[rim*.907,x-.006],[rim*.794,x],
    [rim*.63,x+.004],[rim*.288,x+.010],[rim*.261,x+.012],[0,x+.012]],n));
  for(let k=0;k<count;k++){
   const a=k*angle,pt=(r,t,h)=>vec(x+h,rim*r,a+t);
   const make=(m,vs)=>put('wheels',m,mesh(vs,[0,1,2,0,2,3],[[0,0],[1,0],[1,1],[0,1]]));
   make('seamDark',[pt(.785,-.096,.0018),pt(.903,-.118,-.0040),
    pt(.903,.118,-.0040),pt(.785,.096,.0018)]);
   make('wheel',[pt(.750,.119,.004),pt(.924,.128,.0002),
    pt(.924,.157,.0002),pt(.750,.146,.004)]);
  }
 }else if(cover){
  const dodge=w.type==='interface cover',s=eightPocket?8:tenSlot?10:thinCover?12:dodge?6:7,al=TAU/s,x=face-.006;
  // Clip-on convex painted cap, with low molded shoulder and smooth center
  // concealing the studs. The trim slots use real formed surface relief.
  put('wheels','wheel',lathe([[rim*.954,x-.007],[rim*.919,x+.002],[rim*.78,x+.004],[rim*.33,x+.008],[rim*.22,x+.009],[0,x+.010]],n));
  for(let i=0;i<s;i++){
   const a=i*al,pt=(p,b,h)=>[x+h,Math.cos(a+b)*rim*p,Math.sin(a+b)*rim*p];
   const outer=dodge?.90:.895,inner=tenSlot?.56:thinCover?.51:dodge?.61:.49,tw=thinCover?.021:dodge?.05:.19;
   const poly=eightPocket?[pt(.41,-.106,.0088),pt(.74,-.195,.0068),pt(.878,-.136,.0047),pt(.891,.128,.0051),pt(.74,.185,.007),pt(.43,.104,.0089)]:tenSlot?[pt(inner,-.063,.0088),pt(outer,-.16,.006),pt(outer,.16,.006),pt(inner,.073,.0088)]:thinCover?[pt(inner,-.063-tw,.0082),pt(outer,-.104,.0055),pt(outer,.103,.0055),pt(inner,.058-tw,.0082)]:[pt(inner,-.11-tw,.0075),pt(outer,-.12,.0045),pt(outer,.114,.0045),pt(inner,.079-tw,.0075)];
   put('wheels','seamDark',mesh(poly,eightPocket?[0,1,2,0,2,3,0,3,4,0,4,5]:[0,1,2,0,2,3],eightPocket?[[.1,0],[0,.75],[.2,1],[.8,1],[1,.75],[.9,0]]:[[0,0],[0,1],[1,1],[1,0]]));
   const rib=thinCover?[pt(inner,-.092-tw,.0102),pt(outer,-.129,.0071),pt(outer,-.104,.0071),pt(inner,-.063-tw,.0102)]:[pt(inner,-.16-tw,.010),pt(outer,-.145,.0068),pt(outer,-.115,.0068),pt(inner,-.08-tw,.010)];
   put('wheels','wheel',mesh(rib,[0,1,2,0,2,3],[[0,0],[0,1],[1,1],[1,0]]));
  }
  if(tenSlot||eightPocket)for(let i=0;i<4;i++){
   const a=(i+.5)*TAU/4,r=rim*.185;
   const well=new T.CircleGeometry(rim*.045,compact?6:10).rotateY(Math.PI*.5)
    .translate(x+.011,Math.cos(a)*r,Math.sin(a)*r);
   put('wheels','barrel',well);
  }
 }else if(w.type==='5 cast arms with Y braces'){
  for(const part of rallyForkAlloy(rim,face,dish,clamp(.76+w.depth*.31,.82,1.19),detail&&!compact))put('wheels','wheel',part);
 }else if(w.type==='pentagonal cast pockets'){
  // Low, broad cast alloy face with five genuine pentagonal recesses.
  // Openings share the same triangulated boundary as the wall and floor.
  const x=face-.010,pent=5,pockets=5;
  const contour=Array.from({length:n},(_,i)=>new T.Vector2(rim*.943*Math.cos(i*TAU/n),rim*.943*Math.sin(i*TAU/n)));
  const holes=Array.from({length:pockets},(_,i)=>{
   const a=(i+.5)*TAU/pockets,center=vec(x,rim*.568,a);
   return Array.from({length:pent},(_,j)=>new T.Vector2(center[1]+rim*.220*Math.cos(a-j*TAU/pent),center[2]+rim*.220*Math.sin(a-j*TAU/pent)));
  });
  const radialUv=([_,y,z])=>[.5+y/(rim*2),.5+z/(rim*2)];
  const split=(p)=>[x,p.x,p.y];
  const top=[...contour,...holes.flat()].map(split);
  const faceIndices=T.ShapeUtils.triangulateShape(contour,holes).flatMap(q=>{
   const [a,b,c]=q.map(i=>top[i]),n=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]);
   return n>0?q:[q[0],q[2],q[1]];
  });
  put('wheels','wheel',mesh(top,faceIndices,top.map(radialUv)));
  for(const hole of holes){
   const mid=hole.reduce(([y,z],p)=>[y+p.x/pent,z+p.y/pent],[0,0]);
   const depth=rim*(.058+.052*w.shape),bottom=hole.map(p=>[x-depth,mix(mid[0],p.x,.83),mix(mid[1],p.y,.83)]),mouth=hole.map(split);
   const wall=[...mouth,...bottom],wallTri=hole.flatMap((_,i)=>{
    const j=(i+1)%pent;return [i,i+pent,j,j,i+pent,j+pent];});
   put('wheels','wheel',mesh(wall,wallTri,wall.map(radialUv)));
   const pts=[...bottom,[x-depth,mid[0],mid[1]]];
   put('wheels','seamDark',mesh(pts,hole.flatMap((_,i)=>[pent,(i+1)%pent,i]),pts.map(radialUv)));
  }
 }else if(w.type==='stamped steel'){
  // Pressed wheel centers are shallow metal discs, not cast spokes.
  // Recess the web between the wheel's central cap and turned outer lip.
  const b=face-.013, web=[[rim*.931,b],[rim*.795,b-.020],[rim*.709,b-.027],[rim*.465,b-.027],[rim*.31,b],[rim*.239,b]];
  put('wheels','wheel',lathe(web,n));
  // Small dark stamped vent pockets; they are blind relief, not texture.
  for(let k=0;k<8;k++){
   const a=k*TAU/8,r=rim*.587,rr=rim*.10;
   const recess=new T.CircleGeometry(rr,compact?5:8).rotateY(Math.PI*.5).translate(b-.026,Math.cos(a)*r,Math.sin(a)*r);
   put('wheels','seamDark',recess);
  }
 }else{
 const nSpokes=w.type==='10 twin spoke'?20:w.type==='7 twin spoke'?14:w.type==='6 twin spoke'?12:['5 twin spoke','5 split spoke narrow slot','5 split spoke flared Y','5 swept turbine spokes'].includes(w.type)?10:w.type==='9-spoke'?9:w.type==='3-spoke sweep'?3:w.type==='4-spoke'?4:w.type==='6-spoke'?6:['5-spoke','5 sculpted broad spokes'].includes(w.type)?5:w.type==='15-spoke'?15:w.type==='10-spoke'?10:w.type==='8-spoke'?8:w.type==='7-spoke'?7:low?8:12;
 for(let k=0;k<nSpokes;k++)put('wheels','wheel',spoke(rim,face,dish,k,nSpokes,w.type,w.depth,low||nSpokes>7&&!detail));
  }
 if(!low&&!cover&&w.type!=='wire cross-laced')for(let k=0;k<5;k++)put('wheels','trim',boltSocket(hub+.0042,rim*.134,k));
 const disk=Math.max(.053,rim*.743),rotorX=Math.min(-.004,face-dish-.026),panel=.027+clamp(tireWidth-.225,-.045,.07)*.14;
 const rotorProfile=[
  [disk*.433,rotorX-panel*.44],[disk*.970,rotorX-panel*.44],[disk,rotorX-panel*.34],
  [disk,rotorX+panel*.39],[disk*.975,rotorX+panel*.48],[disk*.433,rotorX+panel*.48],
  [disk*.417,rotorX+panel*.28],[0,rotorX+panel*.28]
 ];
 const rotor=lathe(compact?rotorProfile.filter((p,i)=>[1,2,3,6,7].includes(i)):rotorProfile,innerN);
 put('wheels',g.body.periodBrakeDrums?'barrel':'rotor',radial(rotor,disk));
 if(g.body.periodBrakeDrums){
  const drum=[[disk*.98,rotorX-.012],[disk*.98,rotorX+.007],[disk*.92,rotorX+.019],[disk*.29,rotorX+.025],[0,rotorX+.026]];
  put('wheels','barrel',lathe(drum,innerN));return out;
 }
 const cal=caliper(disk,Math.min(c*1.02,panel*3.12),low);cal.translate(rotorX+.008,0,0);
 put('wheels','caliper',cal);
 return out;
}
