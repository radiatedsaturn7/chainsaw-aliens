// Fascia apertures and optical parts share an exact parameter-space rim.
// Surface coordinates: u increases chassis X, v goes from hood to road.
import {getSideSettings} from './genome.mjs';
import {compileFormula} from './formula9.mjs';
import * as T from '../../vendorBridge/three.js';

const tau=2*Math.PI;
const sat=(x)=>Math.max(0,Math.min(1,x));
const signed=x=>Math.max(-1,Math.min(1,x));
const num=(x,d)=>Number.isFinite(x)?x:d;
const mix=(a,b,t)=>a+(b-a)*t;
const pairs=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/n,i));
const profiles={
 'upright-wrap':[[-1,-.54],[-.68,-.65],[.36,-.93],[.68,-.98],[.94,-.70],[1,-.18],[.95,.53],[.75,.80],[.12,.89],[-.70,.85],[-.96,.60]],
 // Tall near the deck shutline, progressively lower toward the forward tip.
 'notchback-quarter':[[-1,.69],[-.91,.07],[-.76,-.57],[-.61,-.89],[-.37,-1],[.01,-.79],[.48,-.25],[.85,.35],[1,.61],[.67,.84],[-.13,1],[-.81,.92]],
 rectangle:[[-1,-1],[1,-1],[1,1],[-1,1]],
 'round-rect':[[-.84,-1],[.84,-1],[1,-.73],[1,.73],[.84,1],[-.84,1],[-1,.73],[-1,-.73]],
 // A rounded wedge with a low inboard tip and high outboard shoulder.
 // The aperture transforms this outline by signed chassis side.
 // A late-2000s coupe lens extends up the hood rail, but its lower
 // outboard edge is relatively horizontal. The inset tip narrows sharply.
 'ascending coupe lens':[[-1,.89],[-.87,.43],[-.58,-.03],[-.13,-.51],[.35,-.89],[.69,-1],[.92,-.65],[1,-.13],[.96,.39],[.76,.55],[.29,.64],[-.49,.82]],
 // Broad inner reflector stack with the dark turn chamber tapering
 // outward into the side. Match a high hood lip without a hook-shaped tip.
 'swept three-bowl':[[-1,-.50],[-.83,-.79],[-.12,-.94],[.59,-1],[.86,-.78],[1,-.48],
  [.79,.04],[.56,.34],[.10,.70],[-.47,.96],[-.88,.88],[-1,.55]],
 'high-outer wedge':[[-1,.30],[-.43,-.09],[.22,-.69],[.68,-1],[.93,-.64],[1,.42],[.83,.79],[.42,1],[-.47,.90],[-.87,.73]],
 'low-taper':[[-.94,-1],[.94,-1],[1,-.55],[.80,1],[-.80,1],[-1,-.55]],
 trapezoid:[[-.72,-1],[.72,-1],[1,1],[-1,1]],
 'tapered hexagon':[[-.79,-1],[.79,-1],[1,-.40],[.63,1],[-.63,1],[-1,-.40]],
 angular:[[-.92,-.63],[-.48,-1],[.7,-1],[1,-.43],[.81,.68],[.38,1],[-.78,.85],[-1,.22]],
 swept:[[-1,-.41],[-.64,-.78],[.84,-1],[1,-.68],[.81,.28],[.49,.98],[-.8,1],[-1,.41]],
 wrap:[[-1,-.31],[-.88,-.72],[.43,-1],[.94,-.88],[1,-.45],[.8,.28],[.41,.84],[-.69,1],[-1,.70]],
 // Round-ended two-reflector envelope: broad inner shoulder, deeper outer
 // bowl, and a higher outer tip where the lens meets the front fender.
 'round-twin':[[-1,-.47],[-.71,-.72],[-.25,-.82],[.23,-1],[.75,-.99],[.98,-.61],
  [1,-.25],[.95,.39],[.70,.83],[.34,1],[-.08,.91],[-.38,.79],[-.72,.86],[-.94,.62],[-1,.22]],
 // Wide upper lip, shoulder tips and a tapered but blunt lower web.
 winged:[[-1,-.93],[-.63,-.83],[-.23,-.69],[.23,-.69],[.63,-.83],[1,-.93],[.89,-.15],[.55,.68],[.28,1],[-.28,1],[-.55,.68],[-.89,-.15]],
 shield:[[-.91,-.78],[-.54,-1],[.54,-1],[.91,-.78],[.75,-.19],[.43,.48],[.11,.96],[0,1],[-.11,.96],[-.43,.48],[-.75,-.19]],
 compound:[[-1,-.36],[-.79,-.77],[-.29,-.99],[.24,-.87],[.83,-.98],[1,-.69],[.95,.33],[.72,.89],[.27,.82],[-.36,1],[-.82,.78],[-1,.31]]
};
export const HOUSING_FAMILIES=['round-rect','circle','oval','rectangle','trapezoid','low-taper','tapered hexagon','winged','shield','angular','high-outer wedge','ascending coupe lens','swept three-bowl','swept','wrap','upright-wrap','notchback-quarter','compound','round-twin','dual-round','dual-trapezoid','stacked-round'];
const layouts=new Set(['projector','twin','led','mixed','factory-split','round-stack']);
function curvePolygon(points,r,n){
 const controls=(p,q,t)=>p.map((x,i)=>mix(x,q[i],t));
 const list=[];
 for(let i=0;i<points.length;i++){
  const p=points[i],a=controls(p,points[(i+points.length-1)%points.length],r),b=controls(p,points[(i+1)%points.length],r);
  list.push(...pairs(6,t=>controls(controls(a,p,t),controls(p,b,t),t)),b);
 }
 const sums=[0];for(let i=0;i<list.length;i++){const a=list[i],b=list[(i+1)%list.length];sums.push(sums.at(-1)+Math.hypot(b[0]-a[0],b[1]-a[1]));}
 return pairs(n,t=>{const target=t*sums.at(-1);let i=0;while(sums[i+1]<target)i++;return controls(list[i],list[(i+1)%list.length],(target-sums[i])/(sums[i+1]-sums[i]||1));});
}
function shape(type,{corner=.5,angle=0,sweep=.5,outline=[],segments=32,formula='',formulaSide=1}={}){
 const p=type==='circle'||type==='oval'?pairs(segments,t=>[Math.cos(t*tau),Math.sin(t*tau)]):curvePolygon(profiles[type]??profiles['round-rect'],mix(.025,.38,corner),segments);
 const custom=compileFormula(formula);
 const q=p.map(([x,y])=>{
  const a=(Math.atan2(y,x)/tau+1)%1*8,i=Math.floor(a),j=(i+1)%8;
  const t=a-i,theta=Math.atan2(y,x),u=(theta/tau+1)%1;
  const offset=.12*signed(custom({u,t:u,x,y,v:y,theta,side:formulaSide}));
  const scale=1+.13*mix(signed(num(outline[i],0)),signed(num(outline[j],0)),t*t*(3-2*t))+offset;
  return [x*scale,y*scale+x*angle*.29+(sweep-.5)*.32*x*x];
 });
 const xMax=Math.max(...q.map(p=>Math.abs(p[0]))),yMax=Math.max(...q.map(p=>Math.abs(p[1])));
 return q.map(([x,y])=>[x/xMax,y/yMax]);
}
function aperture({id,component,housing,cx,cy,width,height,side=1,opt={},kind='lamp',style,segments=32}){
 const base=shape(housing,{...opt,segments});
 const outline=base.map(([x,y])=>[cx+side*(x*width/2+(x<0?x*(num(opt.inboardReach,.5)-.5)*.15:0)),cy+y*height/2]);
 return {id,component,outline,kind,opt,center:[cx,cy],width,height,side,style};
}
// Physical outlet positions are mapped into the same face chart as the
// central pocket. The rolled opening, capped heat shield and pipe axes
// therefore travel together as the fascia or exhaust parameters change.
export function exhaustMountOpenings(g,face,existing){
 const halfTrack=g.dimensions.width*.5;
 const bound=(x,a,b)=>Math.min(b,Math.max(a,x));
 const inverse=(x,v)=>{
  let a=0,b=1;
  for(let i=0;i<24;i++){const t=(a+b)*.5;if(face(t,v)[0]>x)b=t;else a=t;}
  return (a+b)*.5;
 };
 const bands=existing.map(o=>{
  const xs=o.outline.map(p=>p[0]),ys=o.outline.map(p=>p[1]);
  return [Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)];
 });
 const pockets=[];
 for(const q of g.construction.exhaust){
  if(!q.fasciaHeight)continue;
  const gx=bound(q.x,-halfTrack,halfTrack);
  const sx=q.shape==='oval'?1.22:1;
  const rx=q.diameter*.5*sx;
  const spacing=bound(q.spacing,q.diameter*.85,.28);
  for(const sign of q.mirror&&Math.abs(gx)>.002?[1,-1]:[1]){
   const span=(q.count-1)*spacing*.5+rx+.035,x=gx*sign;
   const v=mix(.83,.235,q.fasciaHeight);
   const mid=inverse(x,v), localH=Math.hypot(...face(mid,v+.02).map((c,k)=>c-face(mid,v-.02)[k]))/.04;
   const dy=bound((q.diameter*.5+.025)/Math.max(.21,localH),.048,.19);
   const low=v-dy,high=v+dy;
   if(low<.034||high>.963)continue;
   const u0=Math.min(...[low,v,high].map(t=>inverse(x-span,t)));
   const u1=Math.max(...[low,v,high].map(t=>inverse(x+span,t)));
   if(u0<.035||u1>.965||bands.some(([a,b,c,d])=>u0<b+.010&&u1>a-.010&&low<d+.012&&high>c-.012))continue;
   const o=aperture({id:'raised-exhaust-'+q.id+(sign<0?'-mirror':''),kind:'exhaust-pocket',component:'exhaust',
    housing:'trapezoid',cx:(u0+u1)*.5,cy:v,width:u1-u0,height:dy*2,segments:12,opt:{corner:.44,outlet:q.id,sign}});
   pockets.push(o);bands.push([u0,u1,low,high]);
  }
 }
 return pockets;
}
// A real recess in the shell with a separate sculpted bridge inside it.
// Clearance is fitted against existing optical/plate/exhaust openings.
export function rearSculptOpening(g,openings){
 const f=g.fascia.rear;
 if(!f.rearSculptDepth)return null;
 const limits=openings.map(o=>{
  const x=o.outline.map(p=>p[0]),y=o.outline.map(p=>p[1]);
  return {left:Math.min(...x)-.018,right:Math.max(...x)+.018,top:Math.min(...y),bottom:Math.max(...y)};
 });
 const x=[.058,.091,.145,.21,.292,.37,.445,.5,.555,.63,.708,.79,.855,.909,.942];
 const top=[],bottom=[];
 for(const u of x){
  const q=Math.abs(2*u-1),rise=f.rearSculptSweep;
  let v=.47-rise*(q**1.63)+.018*Math.exp(-((q-.37)**2)/.026);
  for(const l of limits)if(u>=l.left&&u<=l.right&&v<l.bottom+.085&&v>l.top-.060)v=Math.max(v,l.bottom+.023);
  const thickness=f.rearSculptWidth*mix(.68,1,Math.sin(Math.PI*(u-.058)/.884)**.55);
  top.push([u,v]);bottom.push([u,v+thickness]);
 }
 for(let i=1;i<x.length;i++){
  const lo=Math.min(top[i][1],top[i-1][1]),hi=Math.max(bottom[i][1],bottom[i-1][1]);
  if(hi>.795||limits.some(l=>x[i]>l.left&&x[i-1]<l.right&&lo<l.bottom+.009&&hi>l.top-.009))return null;
 }
 return {id:'swept-rear-bridge',kind:'sculpted-trim',component:'rearBumper',
  outline:[...top,...bottom.slice().reverse()],center:[.5,.495],opt:{depth:f.rearSculptDepth,top,bottom}};
}
// Solve the projected XY circle on the full curved fascia. UV circles
// alone become tall slots where the corner compresses the horizontal axis.
function projectRoundLamp(opening,face,diameter,lift,aspect=1,maxStation=.645){
 const [u,v0]=opening.center;
 const attempt=(v,scale)=>{
  const [X,Y]=face(u,v),radius=diameter*.5*scale;
  let valid=true;
  const outline=opening.outline.map((_,i,points)=>{
   const t=i/points.length*tau,tx=X+radius*Math.cos(t),ty=Y+radius*aspect*Math.sin(t);
   let x=u,y=v;
   for(let k=0;k<9;k++){
    const [px,py]=face(x,y),ex=tx-px,ey=ty-py;
    if(Math.hypot(ex,ey)<1e-5)break;
    const h=.00045,A=face(x+h,y),B=face(x,y+h),
     ax=(A[0]-px)/h,ay=(A[1]-py)/h,bx=(B[0]-px)/h,by=(B[1]-py)/h,det=ax*by-ay*bx;
    if(Math.abs(det)<1e-7){valid=false;break;}
    x=sat(x+Math.max(-.14,Math.min(.14,(ex*by-ey*bx)/det)));
    y=sat(y+Math.max(-.14,Math.min(.14,(ey*ax-ex*ay)/det)));
   }
   const [px,py]=face(x,y);
   if(Math.hypot(tx-px,ty-py)>.0005||x<=.03||x>=.97||y<=.036||y>=maxStation||(u<.5?x>=.435:x<=.565))valid=false;
   return [x,y];
  });
  if(!valid)return false;
  opening.center=[u,v];opening.outline=outline;
  opening.width=2*Math.max(...outline.map(p=>Math.abs(p[0]-u)));
  opening.height=2*Math.max(...outline.map(p=>Math.abs(p[1]-v)));
  return true;
 };
 for(let i=0;i<8;i++)if(attempt(Math.max(.10,v0-lift*(1-i*.10)),1-i*.065))return;
}
export function makeOpenings({end,g,segments=32,face=null}){
 const front=end==='front',c=g.components??{},legacy=c[front?'headlights':'tails']??{},base=g.optics?.[end]??{},group=front?'headlights':'taillights';
 const fascia=g.fascia?.[end]??{},mode=fascia.intakes??'single',out=[];
 for(const s of [-1,1]){
 const raw=getSideSettings(g,group,s>0?'R':'L',base);
 const housing=HOUSING_FAMILIES.includes(raw.housing)?raw.housing:
  (legacy.type==='round'?'circle':legacy.type==='rectangular'||legacy.type==='strip'?'round-rect':front?'swept':'trapezoid');
 const opt={housing,wideWarmLens:front&&housing==='circle'&&raw.wideWarmLens===1,layout:layouts.has(raw.layout)&&(!front||raw.layout!=='round-stack')?raw.layout:(legacy.type==='strip'?'led':front?'twin':'mixed'),
   width:sat(num(raw.width,.5)),height:sat(num(raw.height,.5)),corner:sat(num(raw.corner,.5)),
   angle:signed(num(raw.angle,(legacy.angle||0)/18)),sweep:sat(num(raw.sweep,.5)),
   curvature:sat(num(raw.curvature,.5)),recess:sat(num(raw.recess,.5)),convexity:sat(num(raw.convexity,.5)),
   frontBentGuide:front?sat(num(raw.frontBentGuide,0)):0,rearGlassGuide:!front&&raw.rearGlassGuide===1,rearUpperSplitBulbs:!front&&raw.rearUpperSplitBulbs===1,rearCornerHook:!front&&raw.rearCornerHook===1,rearSplitHook:!front&&raw.rearSplitHook===1,rearInboardStrip:!front&&raw.rearInboardStrip===1,rearRoundClearStack:!front&&raw.rearRoundClearStack===1,rearClearNotchSplit:!front&&raw.rearClearNotchSplit===1,rearLowRedTurn:!front&&raw.rearLowRedTurn===1,rearRoundTriplet:num(raw.rearRoundTriplet,0)===1,rearDeckReverse:sat(num(raw.rearDeckReverse,0)),rearLiftgateRedQuarter:!front&&raw.rearLiftgateRedQuarter===1,rearLiftgateSplit:sat(num(raw.rearLiftgateSplit,0)),rearLiftgateLower:raw.rearLiftgateLower===1,rearRoundReverse:sat(num(raw.rearRoundReverse,0)),sideWrap:sat(num(raw.sideWrap,0)),silverFront:sat(num(raw.silverFront,0)),silverUpper:sat(num(raw.silverUpper,0)),silverUpperSplit:Math.max(-.08,Math.min(.20,num(raw.silverUpperSplit,-.018))),tripleBowls:sat(num(raw.tripleBowls,0)),rearLightBlades:Math.max(0,Math.min(27,Math.round(num(raw.rearLightBlades,0)))),rearCells:sat(num(raw.rearCells,0)),rearClearNotch:sat(num(raw.rearClearNotch,0)),splitInnerRounds:sat(num(raw.splitInnerRounds,0)),headlampBrow:Math.max(0,Math.min(.36,num(raw.headlampBrow,0))),rearTriBars:Math.max(0,Math.min(2,num(raw.rearTriBars,0))),roundBowls:sat(num(raw.roundBowls,0)),flutedBowls:sat(num(raw.flutedBowls,0)),position:sat(num(raw.position,.5)),protrusion:sat(num(raw.protrusion,0)),formula:raw.formula??'',modules:Math.max(0,Math.min(8,Math.round(raw.modules??0))),spacing:sat(num(raw.spacing,.5)),inboardReach:sat(num(raw.inboardReach,.5)),formulaSide:g.construction?.symmetry?.[group]==='linked'?s:1,outline:Array.isArray(raw.outline)?raw.outline:[]};

 // The bands are deliberately disjoint even at all slider extremes:
 // lamp inside <= .366; center grille starts >= .388; lower intakes start >= .31.
 const sideBase=front?mix(.189,.231,opt.position):mix(.196,.229,opt.position);
 const sideX=sideBase-(num(raw.outboard,.5)-.5)*.092;
 const h0=mix(.129,front?.347:.295,housing==='circle'?opt.height*.58+opt.width*.42:opt.height);
 const w=Math.min(housing==='circle'?h0*.46:mix(.132,.308,opt.width),2*(sideX-.025));
 const parked=front&&g.construction?.hood?.lampLids==='flush'&&g.construction.hood.parkedPopups;
 if(parked){
  // This prototype keeps the rectangular upper lids closed at rest and
  // does not animate them. Reuse the active optics as lower bank lamps.
  const cy=.728-Math.max(0,Math.min(.24,num(g.construction.hood.parkedLampRaise,0)));
  out.push(aperture({id:'head'+(s>0?'-l':'-r'),component:'headlights',
   housing:'round-rect',cx:s>0?1-sideX:sideX,cy,width:Math.min(.154,w*.64),height:.088,
   side:s,opt:{...opt,angle:0,sweep:.5,sideWrap:0,silverFront:0},segments}));
  continue;
 }
 const hBase=(housing==='oval'?h0*.85:h0)*(front?1:1+Math.max(0,Math.min((housing==='upright-wrap'||housing==='notchback-quarter')?.88:.42,num(raw.tallHousing,0))));
 const cyBase=Math.max(.022+hBase/2,Math.min(front?mix(.127,.408,opt.position):mix(.176,.462,opt.position),1-hBase*.5-.045));
 // Make the headlight body taller without moving the fitted hood edge.
 // Keep a solid band to the tallest possible fog cover underneath.
 const reach=front?Math.min(.11,Math.max(0,num(raw.lowerLensReach,0)),Math.max(0,.585-(cyBase+hBase/2))):0;
 const h=hBase+reach,cy=cyBase+reach/2;
 if(front&&housing==='stacked-round'){
  const hw=.033+.011*opt.width,hh=.074+.020*opt.height;
  const x=Math.max(.079,Math.min(.216,sideX-.055)),y=.388+(.5-opt.position)*.16;
  for(let i=0;i<2;i++){
   const cx=s>0?1-x:x,cy=y+(i?1:-1)*(hh+.014);
   const roundOpt={...opt,angle:0,sweep:.5,inboardReach:.5,outline:[],formula:'',layout:'projector',sideWrap:0,secondaryLamp:i>0};
   const opening=aperture({id:'head-'+(s>0?'l':'r')+(i?'-lower':''),component:'headlights',
    housing:'circle',cx,cy,width:hw*2,height:hh*2,side:s,opt:roundOpt,segments});
   if(face&&raw.physicalDiameter>0)projectRoundLamp(opening,face,Math.min(raw.physicalDiameter,g.dimensions.width*hw*1.65),0);
   out.push(opening);
  }
  continue;
 }
 if(front&&(housing==='dual-round'||housing==='dual-trapezoid')){
  const angled=housing==='dual-trapezoid',aspect=num(raw.pairedOvalAspect,1);
  // A pair of physically separate front projector recesses, with a painted
  // web between them. Keep both in the existing side tiles and end the
  // circles above the lowest available bumper intake station.
  const ratio=num(raw.innerRoundRatio,0),fitInner=ratio?Math.max(.42,ratio):.88;
  // Unequal round pairs: use the same editable aperture and keep a painted
  // ligament between a larger main lamp and separate inboard driving lamp.
  const hw=(ratio?.047:.032)+.014*opt.width,hh=angled?.074+.046*opt.height:(ratio?.090:.077)+.056*opt.height;
  const wide=num(raw.periodRoundSpread,0);
  const outer=wide?mix(.111,.152,wide):Math.max(.097,Math.min(.175,sideX-(hw+.005)));
  const inner=wide?mix(.238,.323,wide):outer+hw*(ratio?1+fitInner:2)+.020;
  const y=Math.max(.130+hh,Math.min(.402,cyBase+.034));
  for(let i=0;i<2;i++){
   const cx=s>0?1-(i?inner:outer):(i?inner:outer),cy=y+(i?.018:0);
   const fit=i?fitInner:1, roundOpt={...opt,angle:angled?(i?.04:.15):0,sweep:angled?.65:.5,inboardReach:.5,outline:[],formula:'',layout:'projector',sideWrap:0,secondaryLamp:i>0};
   const portMode=num(raw.roundInnerPort,0);
   const activeInlet=i>0&&(portMode===2||portMode===1&&s===(g.construction?.cabin?.driverSide==='right'?1:-1));
   const opening=aperture({id:'head-'+(s>0?'l':'r')+(i?'-inner':''),component:'headlights',
    kind:activeInlet?'air-port':'lamp',housing:angled?'trapezoid':'circle',cx,cy,width:hw*2*fit,height:hh*2*fit,side:s,opt:roundOpt,segments});
   if(!angled&&face&&raw.physicalDiameter>0)projectRoundLamp(opening,face,Math.min(raw.physicalDiameter,g.dimensions.width*hw*(wide?2.62:1.7))*fit,wide?num(raw.circleLift,0):aspect===1?0:num(raw.circleLift,0),aspect);
   out.push(opening);
  }
  continue;
 }
 if(!front&&housing==='dual-round'){
  // Two independent recesses per side. Keep a physical painted land between
  // lenses and reserve the middle third for a plate, handle or deck badge.
  const halfWidth=Math.min(.069,.029+opt.width*.035);
  const halfHeight=Math.min(.108,.046+opt.height*.062);
  const primaryX=Math.max(.115,Math.min(.276,sideX-(halfWidth+.010)));
  const centers=[Math.max(.038+halfWidth,primaryX),Math.min(.423-halfWidth,primaryX+2*halfWidth+.028)];
  const y=Math.max(.115+halfHeight,Math.min(.51,cyBase));
  for(let i=0;i<centers.length;i++){
   const cx=s>0?1-centers[i]:centers[i],cy=y+(i?opt.angle*.018:0);
   const roundOpt={...opt,angle:0,sweep:.5,inboardReach:.5,outline:[],formula:'',layout:'round-stack',sideWrap:0,secondaryLamp:i>0};
   const opening=aperture({id:'tail-'+(s>0?'l':'r')+(i?'-inner':''),
    component:'tails',housing:'circle',cx,cy,width:halfWidth*2,height:halfHeight*2,side:s,opt:roundOpt,segments});
   // Spacing remains authoritative: an oversize physical diameter is capped
   // to the available pair envelope before attempting true projected circles.
   if(face&&raw.physicalDiameter>0)projectRoundLamp(opening,face,Math.min(raw.physicalDiameter,g.dimensions.width*halfWidth*1.80),0);
   out.push(opening);
  }
  continue;
 }
 if(!front&&housing==='stacked-round'){
  // Independent US-spec round rear chambers. Keep a real body ligament
  // between the red stop/turn lens and the clear lower backup lens.
  const hw=mix(.039,.073,opt.width),hh=mix(.065,.099,opt.height);
  const outer=.140-(sat(num(raw.outboard,.5))-.5)*.104;
  const stop=.139+opt.position*.144;
  for(let i=0;i<2;i++){
   const u=outer+(i?.007:0),cx=s>0?1-u:u,cy=stop+i*(hh*2+.029);
   out.push(aperture({id:'tail-'+(s>0?'l':'r')+(i?'-lower':''),component:'tails',
    housing:'circle',cx,cy,width:2*hw*(i?.91:1),height:2*hh*(i?.94:1),side:s,segments,
    opt:{...opt,angle:0,sideWrap:opt.sideWrap*.32,outline:[],layout:'round-stack',
     rearStacked:true,secondaryLamp:i>0}}));
  }
  continue;
 }
 if(!front&&fascia.connectedTailGuide===1){
  const top=mix(.097,.208,opt.position),bot=top+mix(.157,.238,opt.height),
    outer=mix(.058,.029,sat(num(raw.outboard,.5))),inner=outer+mix(.146,.245,opt.width);
  const u=x=>s<0?x:1-x;
  const outline=[[outer+.012,top],[inner-.009,top],[inner,top+.015],
   [inner,bot-.014],[inner-.008,bot],[outer+.010,bot],[outer,bot-.016],[outer,top+.021]]
   .map(([x,y])=>[u(x),y]);
  out.push({id:'tail-'+(s>0?'l':'r'),component:'tails',kind:'lamp',side:s,outline,
   center:[u((outer+inner)/2),(top+bot)/2],width:inner-outer,height:bot-top,
   opt:{...opt,rearLiftgateSplit:0,rearDeckReverse:0,rearCornerHook:0,connectedGuide:true}});
  continue;
 }
 const opening=aperture({id:(front?'head':'tail')+(s>0?'-l':'-r'),
  component:front?'headlights':'tails',housing,cx:s>0?1-sideX:sideX,cy,width:w,height:h,side:s,opt,segments});
 if(opt.rearCornerHook&&opt.layout==='factory-split'){
  // Sculpt the red hooked quarter and separate clear hatch wedge in a
  // shared chart. Their inward half overlaps in x, not on the sheet metal.
  const mid=opening.center[0],u=(x,y)=>[mid+s*w*x,cy+h*y];
  opening.outline=[[-.54,-.33],[-.29,-.47],[.26,-.49],[.48,-.38],[.50,-.20],
   [.48,.26],[.39,.43],[.22,.45],[-.47,.19],[-.57,.075],[-.33,.015],[-.30,-.14],[-.54,-.18]].map(([x,y])=>u(x,y));
  opening.center=u(.17,-.020);
  const outline=[[-.72,.24],[-.47,.285],[-.19,.345],[-.11,.43],[-.24,.555],[-.49,.555],[-.66,.437]].map(([x,y])=>u(x,y));
  if(separateContours(opening.outline,outline))out.push({id:'hatch-clear-wedge-'+(s>0?'l':'r'),component:'tails',kind:'liftgate-lens',
   side:s,outline,center:u(-.43,.408),width:w*.61,height:h*.315,opt:{clearWedge:true}});
 }
 if((!front||raw.frontPhysicalCircle===1)&&face&&housing==='circle'&&raw.physicalDiameter>0&&!raw.sideWrap)projectRoundLamp(opening,face,raw.physicalDiameter,raw.circleLift);
 out.push(opening);
 }
 if(!front){
  // Divide one continuous rear-lens silhouette with the liftgate shut
  // line. Both halves are real shell apertures; only the inboard half
  // carries the reverse bulb. The stock mount still comes from the quarter.
  for(const lamp of out.filter(o=>o.kind==='lamp'&&o.opt.rearLiftgateSplit>0&&!o.opt.rearCornerHook&&o.opt.layout==='factory-split'&&!o.opt.secondaryLamp)){
   const {side:s,opt}=lamp,rank=([u])=>(u-.5)*s;
   const inner=Math.min(...lamp.outline.map(rank)),outer=Math.max(...lamp.outline.map(rank)),span=outer-inner;
   const extend=Math.min(inner-.074,span*mix(.38,.85,opt.rearLiftgateSplit));
   if(extend<.025)continue;
   const outerStop=inner+.022,innerStop=outerStop-(opt.rearSplitHook?.005:.009);
   const whole=lamp.outline.map(([u,v])=>[u-s*extend*(1-(rank([u])-inner)/span),v]);
   const half=(stop,retain)=>whole.flatMap((a,i)=>{
    const b=whole[(i+1)%whole.length];
    const cut=p=>rank(p)-stop+.032*(p[1]-.17);
    const qa=cut(a),qb=cut(b);
    const x=qa*retain>=0,y=qb*retain>=0;
    return [...(x?[a]:[]),...(x===y?[]:[a.map((p,k)=>mix(p,b[k],qa/(qa-qb)))])];
   });
   const bounds=outline=>{
    const [xs,ys]=[0,1].map(i=>outline.map(q=>q[i]));
    return {outline,center:[xs,ys].map(p=>p.reduce((a,b)=>a+b,0)/p.length),width:Math.max(...xs)-Math.min(...xs),height:Math.max(...ys)-Math.min(...ys)};
   };
   const quarter=half(outerStop,1),hatch=half(innerStop,-1).map(([u,v])=>[u,mix(lamp.center[1],v,.93)+.002]);
   if(quarter.length<3||hatch.length<3)continue;
   Object.assign(lamp,bounds(quarter));
   out.push({id:'liftgate-lens-'+(s<0?'l':'r'),component:'tails',kind:'liftgate-lens',side:s,opt:{...(opt.rearLiftgateLower?{lower:true}:{}),...(opt.rearSplitHook?{hook:true}:{})},...bounds(hatch)});
  }
  // Some notchbacks put the reverse bulb in a separate deck-lid unit,
  // leaving the quarter lens to carry red stop/tail and the amber turn.
  for(const lamp of out.filter(o=>o.kind==='lamp'&&o.opt.rearDeckReverse>0&&!o.opt.rearLiftgateSplit&&!o.opt.rearCornerHook&&!o.opt.secondaryLamp&&o.opt.layout==='factory-split')){
   const {side:s,opt,center:[,y]}=lamp;
   const reach=Math.min(...lamp.outline.map(([x])=>(x-.5)*s));
   const w=Math.min(mix(.048,.082,opt.rearDeckReverse),reach-.040);
   if(w<.025)continue;
   const cx=.5+s*(reach-w/2-.016),cy=Math.min(.451,y+.063),height=mix(.112,.185,opt.rearDeckReverse);
   const disc=aperture({id:'deck-reverse-'+(s<0?'l':'r'),component:'tails',kind:'deck-reverse',housing:'circle',cx,cy,width:w,height,side:s,opt:{corner:.5},segments});
   if(face){
    const px=face(cx,cy),edge=face(cx-w*.38,cy);
    projectRoundLamp(disc,face,Math.min(.148,2*Math.abs(px[0]-edge[0])),0,1.10);
    // Keep a real deck-to-quarter ligament even when the housing is edited.
    if(disc.outline.some(([u])=>(u-.5)*s>=reach-.006))continue;
   }
   out.push(disc);
  }
 }
 if(front){
  if(g.construction?.cabin.cabForwardFace){
   // High amber turn indicators on the cab-over front corners. Keep an
   // intact panel between both trims and the independently cut main beam.
   for(const side of [-1,1]){
    const lamp=out.find(o=>o.kind==='lamp'&&o.side===side);
    const eyeTop=lamp?Math.min(...lamp.outline.map(p=>p[1])):.30;
    const height=.072,cy=Math.min(.12,eyeTop-.030-height/2);
    if(cy>height/2+.02)out.push(aperture({id:'high-signal-'+side,component:'fogs',
     housing:'round-rect',cx:.5+side*.361,cy,width:.092,height,
     kind:'signal',segments:Math.min(12,segments),side,opt:{corner:.28}}));
   }
  }
  const gr=c.grille??{},fog=c.fogs??{};
  const spine=gr.type==='spined chrome bars',satinBars=gr.type==='satin horizontal frame',singleBlade=gr.type==='single satin blade mesh'||gr.type==='satin shield mesh',broadBars=gr.type==='broad chrome bars'||spine||satinBars,shallow=gr.type==='shallow mesh frame';
  if(fascia.rallySingleMouth===1){
   const outline=[[.289,.192],[.379,.183],[.621,.183],[.711,.192],[.772,.317],[.751,.442],
    [.669,.734],[.615,.764],[.385,.764],[.331,.734],[.249,.442],[.228,.317]];
   out.push({id:'upper-grille',component:'grille',kind:'duct',style:'mesh',outline,center:[.5,.474],width:.544,height:.581,
    opt:{bezel:.09,throatDepth:.027,matte:.7}});
   for(const side of [-1,1]){
    const p=(x,y)=>[.5+side*x,y];
    out.push({id:'rally-corner-pocket-'+side,component:'frontBumper',kind:'rally-corner-pocket',
     outline:[p(.358,.536),p(.390,.480),p(.416,.499),p(.449,.792),p(.435,.860),p(.334,.817),p(.345,.705)],
     center:p(.396,.690),width:.115,height:.38,opt:{}});
   }
  }else if(gr.type==='compact swept mesh'){
   const cy=mix(.415,.580,num(fascia.grilleHeightPosition,.5));
   const h=mix(.13,.23,num(fascia.grilleHeight,.5));
   const max=mix(.38,.57,num(fascia.grilleWidth,.5));
   const poly=w=>[[-.50,-.43],[0,-.31],[.50,-.43],[.475,-.06],
    [.365,.33],[.205,.50],[-.205,.50],[-.365,.33],[-.475,-.06]].map(([x,y])=>[.5+w*x,cy+h*y]);
   const lamps=out.filter(o=>o.kind==='lamp').map(o=>o.outline.map(([u,v])=>[
    o.center[0]+(u-o.center[0])*1.08,o.center[1]+(v-o.center[1])*1.11]));
   let lo=0,hi=max;
   for(let i=0;i<12;i++){const m=(lo+hi)/2;if(lamps.every(a=>separateContours(a,poly(m))))lo=m;else hi=m;}
   if(lo>.11)out.push({id:'upper-grille',component:'grille',kind:'duct',style:'woven black mesh',
    outline:poly(lo),center:[.5,cy],width:lo,height:h,opt:{bezel:0,throatDepth:.020,matte:.80}});
  }else if(fascia.rectangularGrilleFrame===1&&gr.type!=='closed'){
   // The upper edge stays nearly level. The cheeks taper underneath the
   // lamp tips. Fit the opening with a clearance margin in both directions.
   const target=mix(.40,.64,num(fascia.grilleWidth,.5)),cy=mix(.318,.473,num(fascia.grilleHeightPosition,.5));
   const h=mix(.174,.361,num(fascia.grilleHeight,.5));
   const lamps=out.filter(o=>o.kind==='lamp').map(o=>o.outline.map(([u,v])=>[
    o.center[0]+(u-o.center[0])*1.10,o.center[1]+(v-o.center[1])*1.12]));
   const poly=w=>[[-.471,-.50],[.471,-.50],[.50,-.39],[.459,.34],[.383,.50],
    [-.383,.50],[-.459,.34],[-.50,-.39]].map(([x,y])=>[.5+w*x,cy+h*y]);
   let lo=0,hi=target;
   for(let i=0;i<12;i++){const m=(lo+hi)/2;if(lamps.every(a=>separateContours(a,poly(m))))lo=m;else hi=m;}
   if(lo>.15)out.push({id:'upper-grille',component:'grille',kind:'duct',style:'woven black mesh',
    outline:poly(lo),center:[.5,cy],width:lo,height:h,opt:{bezel:num(fascia.grilleBezel,0),throatDepth:.024,matte:.79}});
  }else if(fascia.wideHexGrille===1&&gr.type!=='closed'){
   // Broad level header and chamfered corners below the narrow lamp tips.
   // Fit the complete polygon against both lamp contours plus clearance.
   const target=mix(.425,.675,num(fascia.grilleWidth,.5));
   const cy=mix(.355,.514,num(fascia.grilleHeightPosition,.5));
   const h=mix(.218,.453,num(fascia.grilleHeight,.5));
   const lamps=out.filter(o=>o.kind==='lamp').map(o=>o.outline.map(([u,v])=>[u+Math.sign(.5-o.center[0])*.013,v+.013]));
   const make=w=>[[-.306,-.50],[.306,-.50],[.50,.025],[.445,.28],[.357,.50],[-.357,.50],[-.445,.28],[-.50,.025]].map(([x,y])=>[.5+w*x,cy+h*y]);
   let low=.16,high=target;
   for(let i=0;i<12;i++){const mid=(low+high)/2;if(lamps.every(a=>separateContours(a,make(mid))))low=mid;else high=mid;}
   if(lamps.every(a=>separateContours(a,make(low))))out.push({id:'upper-grille',component:'grille',kind:'duct',
    outline:make(low),center:[.5,cy],width:low,height:h,style:gr.type==='short black slats'?'short-black-slats':'woven black mesh',
    opt:{bezel:num(fascia.grilleBezel,0),throatDepth:.025,matte:.71}});
  }else if(gr.type==='contoured chrome bars'){
   // Period grilles widen below the inboard lamp tips. Fit the tapered
   // hollow opening against the actual lens contours, not their full
   // bounding boxes. This maintains a painted web between all three holes.
   const cy=.30+num(fascia.grilleHeightPosition,.5)*.24;
   const h=Math.min(mix(.24,.55,num(fascia.grilleHeight,.5)),2*(cy-.08),2*(.655-cy));
   const lamps=out.map(({center,outline})=>outline.map(([u,v])=>[u+Math.sign(.5-center[0])*.013,v]));
   const grille=(w)=>aperture({id:'upper-grille',component:'grille',housing:fascia.grilleShape??'tapered hexagon',
    cx:.5,cy,width:w,height:h,kind:'duct',segments,style:'broad-bars',
    opt:{corner:.39,bezel:num(fascia.grilleBezel,0),throatDepth:num(fascia.lowerIntakeDepth,0)}});
   let low=0,high=mix(.24,.59,num(fascia.grilleWidth,.5));
   for(let i=0;i<11;i++){
    const w=(low+high)*.5,patch=grille(w);
    if(lamps.every(l=>separateContours(patch.outline,l)))low=w;else high=w;
   }
   if(low>.075)out.push(grille(low));
  }else if(shallow||gr.type==='deep mesh frame'||gr.type==='deep vertical frame'||broadBars||singleBlade){
   const winged=fascia.grilleShape==='winged';
   const cy=shallow?.312+num(fascia.grilleHeightPosition,.5)*.12:(broadBars||singleBlade)?.243+num(fascia.grilleHeightPosition,.5)*.27:winged?.25+num(fascia.grilleHeightPosition,.5)*.26:.479+(num(fascia.grilleHeightPosition,.5)-.5)*.27;
   const h=Math.min(shallow?mix(.080,.230,num(fascia.grilleHeight,.5)):mix((broadBars||singleBlade)?.21:winged?.26:.360,(broadBars||singleBlade)?.54:winged?.49:.681,num(fascia.grilleHeight,.5)),2*(cy-.096),2*(.933-cy));
   const free=Math.min(.49-Math.max(...out.filter(o=>o.center[0]<.5).flatMap(o=>o.outline.map(p=>p[0]))),
    Math.min(...out.filter(o=>o.center[0]>.5).flatMap(o=>o.outline.map(p=>p[0])))-.51);
   const w=Math.min(mix(.234,(broadBars||singleBlade)?.545:.475,num(fascia.grilleWidth,.5)),2*free);
   if(w>.075)out.push(aperture({id:'upper-grille',component:'grille',kind:'duct',
    housing:fascia.grilleShape??'trapezoid',cx:.5,cy,width:w,height:h,
    opt:{corner:.58,bezel:num(fascia.grilleBezel,0),throatDepth:num(fascia.lowerIntakeDepth,0),bladeRaise:num(fascia.grilleBladeRaise,0)},segments,style:singleBlade?(gr.type==='satin shield mesh'?'satin-shield':'single-satin-blade'):spine?'spined-bars':satinBars?'satin-bars':broadBars?'broad-bars':gr.type==='deep vertical frame'?'vertical':'mesh'}));
  }else if(gr.type==='twin deep mesh'){
   const cy=.488+(num(fascia.grilleHeightPosition,.5)-.5)*.32;
   const h=mix(.16,.44,num(fascia.grilleHeight,.5))*num(gr.depth,1);
   const free=Math.min(.200,.475-Math.max(...out.filter(o=>o.kind==='lamp'&&o.center[0]<.5).flatMap(o=>o.outline.map(p=>p[0]))),
    Math.min(...out.filter(o=>o.kind==='lamp'&&o.center[0]>.5).flatMap(o=>o.outline.map(p=>p[0])))-.525);
   const w=Math.min(free,.088+.12*num(fascia.grilleWidth,.5));
   if(w>.04)for(const side of [-1,1])out.push(aperture({id:'upper-grille-'+(side<0?'r':'l'),component:'grille',kind:'duct',
    housing:fascia.grilleShape??'round-rect',cx:.5+side*(.026+w/2),cy,width:w,height:Math.min(h,1.9*Math.min(cy-.03,.965-cy)),side,segments,
    opt:{corner:.68,angle:.13,sweep:.59,bezel:num(fascia.grilleBezel,0)},style:'mesh'}));
  }else if(['paired bright swept slats','paired dark kidney slats','paired upright slats','paired closed satin shields'].includes(gr.type)){
   const sealed=gr.type==='paired closed satin shields',dark=gr.type==='paired dark kidney slats'||sealed,upright=gr.type==='paired upright slats';
   const target=mix(.112,upright?.239:dark?.227:.229,num(fascia.grilleWidth,.5));
   const cy=mix(.300,.515,num(fascia.grilleHeightPosition,.5)),height=mix(.145,upright?.425:dark?.351:.314,num(fascia.grilleHeight,.5));
   const gap=dark?.012:.014;
   for(const side of [-1,1]){
    const lens=out.find(o=>o.kind==='lamp'&&o.side===side);
    const keep=lens?.outline.map(([u,v])=>[lens.center[0]+(u-lens.center[0])*1.08,lens.center[1]+(v-lens.center[1])*1.09]);
    const contour=w=>(upright?[[.01,-.34],[.10,-.46],[.69,-.49],[.93,-.38],[1,-.22],[.98,.26],[.89,.42],[.65,.50],[.17,.48],[.043,.34],[0,.18]]:dark?[[0,-.35],[.10,-.46],[.67,-.48],[.92,-.39],[1,-.23],
      [.92,.22],[.75,.42],[.44,.5],[.19,.42],[.04,.27]]:[[0,-.34],[.13,-.50],[.69,-.43],[.93,-.28],[1,-.11],
      [.91,.195],[.70,.409],[.36,.5],[.105,.40],[.005,.255]]).map(([x,y])=>[.5+side*(gap+w*x),cy+height*y]);
    let a=0,b=target;
    for(let j=0;j<12;j++){const w=(a+b)*.5;if(!keep||separateContours(keep,contour(w)))a=w;else b=w;}
    if(a>.065)out.push({id:'upper-grille-'+(side<0?'r':'l'),component:'grille',kind:'duct',style:sealed?'sealed-shield':'vertical',
     center:[.5+side*(gap+a*.465),cy],width:a,height,side,outline:contour(a),
     opt:{pairedBezel:!dark||fascia.grilleBezel>0,darkSlats:dark,bezel:dark?num(fascia.grilleBezel,0):.66,throatDepth:dark?.027:.018,matte:dark?.99:.68}});
   }
  }else if(gr.type==='twin vertical slats'||gr.type==='twin mesh'){
   const mesh=gr.type==='twin mesh';
   // Keep a painted center ligament and derive both recesses from the
   // lamp apertures so changing headlamp width cannot create an overlap.
   const free=Math.min(.140,.48-Math.max(...out.filter(o=>o.center[0]<.5).flatMap(o=>o.outline.map(p=>p[0]))),
    Math.min(...out.filter(o=>o.center[0]>.5).flatMap(o=>o.outline.map(p=>p[0])))-.52);
   const w=Math.min(free,.077+.061*num(fascia.grilleWidth,.5)),h=mesh?(.043+.092*num(fascia.grilleHeight,.5))*num(gr.depth,1):(.10+.133*num(fascia.grilleHeight,.5))*num(gr.depth,1);
   if(w>.025)for(const side of [-1,1])out.push(aperture({id:'upper-grille-'+(side<0?'r':'l'),component:'grille',
    housing:mesh?(fascia.grilleShape??'round-rect'):'round-rect',cx:.5+side*((mesh?.019:.012)+w/2),cy:.415+(num(fascia.grilleHeightPosition,.5)-.5)*.43,width:mesh?Math.max(.025,w-.014):w,height:h,...(mesh?{side}:{}),
    opt:mesh?{corner:.64,angle:.42,sweep:.67}:{corner:.74},kind:'duct',segments,style:mesh?'mesh':'vertical'}));
  }else if(gr.type!=='closed')out.push(aperture({id:'upper-grille',component:'grille',housing:fascia.grilleShape??'trapezoid',cx:.5,cy:.415+(num(fascia.grilleHeightPosition,.5)-.5)*.43,
   width:Math.min(mix(.155,.256,sat((num(gr.size,1)-.68)/.60))*(.56+.88*num(fascia.grilleWidth,.5))*(1+.87*num(fascia.wideTruckGrille,0)),2*(.49-Math.max(...out.filter(o=>o.center[0]<.5).flatMap(o=>o.outline.map(p=>p[0])))),2*(Math.min(...out.filter(o=>o.center[0]>.5).flatMap(o=>o.outline.map(p=>p[0])))-.51)),height:mix(.13,(gr.type==='vertical slats'||gr.type==='seven-slot'||gr.type==='five-slot')?.35:.238,sat((num(gr.depth,1)-.68)/.60))*(.58+.84*num(fascia.grilleHeight,.5)),
   kind:'duct',segments,opt:{bezel:num(fascia.grilleBezel,0),lampPair:num(fascia.grilleLampPair,0)},style:gr.type==='short black slats'?'short-black-slats':gr.type==='crosshair'?'crosshair':gr.type==='seven-slot'?'seven-slot':gr.type==='five-slot'?'five-slot':gr.type==='vertical slats'?'vertical':gr.type==='bars'?'bars':gr.type==='painted mesh'?'painted mesh':'mesh'}));
  for(const s of [-1,1]){
   const sideFog=getSideSettings(g,'fogs',s>0?'R':'L',fog);
   if(sideFog.type==='off'||sideFog.type==='duct-integrated round')continue;
   if(sideFog.type==='chevron LED guide'){
    // A separate, recessed light guide. Fit in the land below the main
    // lens and outside the central mouth, using the same fascia chart.
    const eye=out.find(o=>o.kind==='lamp'&&Math.sign(o.center[0]-.5)===s);
    if(!eye)continue;
    const bottom=Math.max(...eye.outline.map(q=>q[1]));
    const knee=Math.max(.565,bottom+.106),guide=.045+.032*sat(num(sideFog.size,1)*.5);
    if(knee>.74)continue;
    const station=(x,y)=>[.5+s*x,y],t=.016+.008*sat(num(sideFog.depth,1)*.5);
    const center=station(.305,knee-.010);
    const outline=[station(.246,knee-.039),station(.303,knee-.017),station(.303+guide,knee-.096),
     station(.303+guide,knee-.072),station(.307,knee+t*.42),station(.246,knee-.018)];
    const bounds=poly=>[0,1].map(d=>[Math.min(...poly.map(q=>q[d])),Math.max(...poly.map(q=>q[d]))]);
    const span=bounds(outline);
    if(out.some(a=>bounds(a.outline).every(([lo,hi],d)=>lo<span[d][1]+.003&&hi>span[d][0]-.003)))continue;
    out.push({id:'front-chevron-guide-'+(s<0?'r':'l'),component:'fogs',kind:'front-guide',side:s,
     center,outline,width:.13,height:.13,opt:{passive:true}});
    continue;
   }
   if(sideFog.type==='vertical LED strip'){
    // A separate fascia DRL below each main housing, with dark housing
    // returns and a clear strip. Track the lamp edge to prevent overlap.
    const eyes=out.filter(o=>o.kind==='lamp'&&Math.sign(o.center[0]-.5)===s);
    if(!eyes.length)continue;
    const edge=Math.max(...eyes.flatMap(o=>o.outline.map(q=>q[1])));
    const bottom=.84, top=Math.max(.53,edge+.022);
    if(bottom-top>.049){
     const outer=Math.max(...eyes.flatMap(o=>o.outline.map(q=>(q[0]-.5)*s)));
     out.push(aperture({id:'front-vertical-led-'+(s<0?'r':'l'),component:'fogs',housing:'round-rect',
      kind:'front-guide',cx:.5+s*Math.min(.386,outer-.009),cy:(top+bottom)*.5,
      width:.024,height:bottom-top,segments:Math.min(12,segments),side:s,opt:{corner:.62,angle:-.10,sweep:.55}}));
    }
    continue;
   }
   if(sideFog.type==='amber strip'){
    // This low-voltage indicator keeps its own recessed fascia opening
    // when the main beam moves to a fender pod or configurable hood chart.
    const broad=num(fascia.wideBumperSignal,0);
    out.push(aperture({id:'signal'+(s>0?'-l':'-r'),component:'fogs',housing:'round-rect',
     cx:.5+s*mix(.319,.347,broad),cy:.47+.127*broad,width:.085*num(sideFog.size,1)+.049*broad,height:.065*num(sideFog.depth,1)+.010*broad,
     kind:'signal',segments:Math.min(12,segments),side:s,opt:{corner:.31}}));
    continue;
   }
   if(sideFog.type==='raked black duct'){
    // An unlit upper-outboard diagonal vent, separate from the lower
    // mouth. Shape each rim in the fascia chart, not as a clipped decal.
    const cx=.5+s*.346,box=.08;
    const lowerEdge=Math.max(.49,...out.flatMap(o=>{
     const x=o.outline.map(p=>p[0]),y=o.outline.map(p=>p[1]);
     return Math.max(...x)>cx-box&&Math.min(...x)<cx+box?[Math.max(...y)]:[];
    }));
    const height=Math.min(mix(.19,.30,sat(num(sideFog.depth,1)*.53)),.923-lowerEdge-.024);
    if(height>.08){
     const cy=Math.max(.686,lowerEdge+.016+height/2);
     const duct=aperture({id:'raked-corner-duct-'+(s<0?'r':'l'),component:'fogs',housing:'angular',
      cx,cy,width:mix(.068,.125,sat(num(sideFog.size,1)*.52)),height,kind:'duct',style:'mesh',segments:Math.min(12,segments),side:s,
      opt:{angle:-.33,corner:.68,throatDepth:.026,matte:.88}});
     out.push(duct);
    }
    continue;
   }
   const blank=sideFog.type==='blank'||sideFog.type==='black blank';
   const trueRound=sideFog.type==='round'&&fascia.roundFogDiameter>0;
   const opening=aperture({id:'fog'+(s>0?'-l':'-r'),component:'fogs',
   housing:trueRound?'circle':blank&&fascia.lowerTriptych?'oval':sideFog.type==='strip'||blank?'round-rect':'oval',
   cx:.5+s*(trueRound?.353:blank&&fascia.lowerTriptych?.369:.277),cy:blank&&fascia.lowerTriptych?.717:.765-(trueRound?(fascia.roundFogLift??0):0),
   width:mix(.065,.151,sat(num(sideFog.size,1)*.53)),height:sideFog.type==='strip'?.070:mix(.107,.174,sat(num(sideFog.depth,1)*.52))*(blank?mix(.60,1.75,num(fascia.fogCoverHeight,.5))/1.175:1),
   kind:blank?'blank':'fog',segments,side:s,opt:{layout:'projector',protrusion:0,fogCoverStamp:fascia.fogCoverStamp,blackFogCover:sideFog.type==='black blank'}});
   if(trueRound&&face)projectRoundLamp(opening,face,fascia.roundFogDiameter,0,1,.96);
   out.push(opening);
  }
  // A blank-cover sport bumper may have dedicated smaller breaths just
  // below each cover. Derive space from that side's actual aperture so
  // alternate cover sizes can neither overlap it nor cut the lower rim.
  const bypass=num(fascia.fogBypass,0);
  if(bypass>0)for(const cover of out.filter(x=>x.kind==='blank')){
   const bottom=Math.max(...cover.outline.map(p=>p[1]));
   const height=Math.min(.063*bypass,.966-bottom-.017);
   if(height<.018)continue;
   const side=cover.side,cx=cover.center[0]+side*.018;
   out.push(aperture({id:'lower-corner-bypass-'+(side<0?'r':'l'),component:'frontBumper',kind:'bypass',
    housing:'angular',cx,cy:bottom+.014+height/2,width:.083+.024*bypass,height,segments:Math.min(8,segments),
    opt:{angle:.16*side,corner:.63}}));
  }
 }
 if(!front&&fascia.lowerCornerReflectors===1){
  for(const side of [-1,1]){
   const u=(x,y)=>[.5+side*x,y];
   const shallow=fascia.mirroredTrim===1;
   const outline=shallow?[u(.281,.845),u(.403,.842),u(.417,.852),u(.404,.876),u(.300,.879),u(.284,.871)]:[u(.333,.827),u(.438,.841),u(.430,.898),u(.409,.926),u(.354,.918)];
   if(out.every(o=>separateContours(o.outline,outline)))out.push({id:'bumper-reflector-'+(side<0?'r':'l'),
    component:'rearBumper',kind:'bumper-reflector',side,outline,center:shallow?u(.352,.859):u(.391,.875),width:shallow?.136:.105,height:shallow?.037:.10,opt:{shallow}});
  }
 }
 if(!front&&fascia.bumperReversePair===1){
  for(const side of [-1,1]){
   const lamp=aperture({id:'low-clear-reverse-'+(side<0?'l':'r'),component:'rearBumper',kind:'bumper-lamp',housing:'trapezoid',
    cx:.5+side*.323,cy:.765,width:.123,height:.112,side,segments,opt:{corner:.56,angle:.13,reverse:true,reverseInset:true}});
   if(out.every(o=>separateContours(o.outline,lamp.outline)))out.push(lamp);
  }
 }else if(!front&&fascia.bumperReverseSide){
  // Paired lower tower garnishes: a red fog housing and one clear,
  // independently powered reversing lamp on the specified chassis side.
  for(const side of [-1,1])out.push(aperture({
   id:'lower-rear-lamp-'+(side<0?'l':'r'),component:'rearBumper',kind:'bumper-lamp',
   housing:'round-rect',cx:.5+side*.374,cy:.726,width:.046,height:.184,side,segments,
   opt:{corner:.74,angle:-.15,reverse:side===-Math.sign(fascia.bumperReverseSide)}
  }));
 }
 if(!front&&fascia.tailBridge>0&&fascia.connectedTailGuide===1){
  const lamps=out.filter(o=>o.opt.connectedGuide);
  if(lamps.length===2){
   const inner=Math.min(...lamps.find(o=>o.side>0).outline.map(q=>q[0]))-.5;
   const reach=(inner-.005)*fascia.tailBridge;
   const cy=lamps.reduce((sum,o)=>sum+o.center[1]+o.height*.235,0)*.5;
   const h=Math.min(fascia.tailBridgeHeight||.032,...lamps.map(o=>o.height*.231));
   if(reach>.024){
    // Twice sampled ladder edges let the clear channel follow the curved
    // fascia instead of spanning a long chord behind the painted rim.
    const count=segments<16?9:17;
    const edge=Array.from({length:count},(_,i)=>{
     const t=i/(count-1);return [.5+mix(-reach,reach,t),h*.5*(.76+.24*Math.min(1,12*Math.min(t,1-t)))];
    });
    out.push({id:'rear-running-bridge',component:'tails',kind:'light-guide',
     center:[.5,cy],width:2*reach,height:h,opt:{connectedBridge:true},
     outline:[...edge.map(([u,d])=>[u,cy-d]),...edge.map(([u,d])=>[u,cy+d]).reverse()]});
   }
  }
 }else if(!front&&fascia.tailBridge>0&&!(g.construction?.cabin.rearHatchFold&&g.construction?.cabin.hatchEdgeLamps)){
  const halves=out.filter(o=>o.kind==='liftgate-lens'),split=fascia.tailBridgeBetweenHalves===1&&halves.length===2;
  const lamps=split?halves:out.filter(o=>o.kind==='lamp');
  // One slim running section between the actual inner liftgate lights.
  // Bound the entire bridge height by the tightest inward lamp extent.
  const low=Math.max(...lamps.filter(o=>o.center[0]<.5).flatMap(o=>o.outline.map(p=>p[0])));
  const high=Math.min(...lamps.filter(o=>o.center[0]>.5).flatMap(o=>o.outline.map(p=>p[0])));
  const reach=(Math.min(.5-low,high-.5)-(split?.007:.014))*fascia.tailBridge;
  const section=fascia.tailBridgeHeight||0;
  const y=Math.max(.09,Math.min(.32,lamps.reduce((sum,o)=>sum+o.center[1],0)/lamps.length-(split?.019:section?0:.031)));
  if(reach>.028)out.push(aperture({id:'rear-running-bridge',component:'tails',housing:'round-rect',
   cx:.5,cy:y,width:2*reach,height:section||.020,kind:'light-guide',segments:8}));
 }
 if(!front&&g.construction&&fascia.rearTrayDepth>0){
  const width=fascia.rearTrayWidth;
  const top=Math.max(fascia.rearTrayHeight,...out.filter(o=>o.kind==='lamp').flatMap(o=>o.outline.map(p=>p[1]+.055)));
  if(top<.79){
   const l=.5-width/2,r=1-l,b=.985,d=.035;
   // The painted bumper surrounds one physical opening. Plate mount and
   // side vents are carried inside it, not separate coplanar cutouts.
   const outline=[[l+d,top+.05],[l+d+.028,top+.009],[.5,top],[r-d-.028,top+.009],[r-d,top+.05],
    [r,b-.025],[r-.028,b],[l+.028,b],[l,b-.025]];
   out.push({id:'rear-recessed-valance',component:'rearBumper',kind:'valance',outline,
    center:[.5,(b+top)/2],width,height:b-top,opt:{depth:fascia.rearTrayDepth}});
  }
 }else if(!front&&g.construction){
  const height=(.125+(num(fascia.plateHeight,.5)-.5)*.214)*(1+num(fascia.plateOpeningStretch,0));
  const guideFloor=fascia.connectedTailGuide===1?
   Math.max(.18,...out.filter(o=>o.opt.connectedBridge).flatMap(o=>o.outline.map(([,v])=>v+.017))):.18;
  const y=Math.max(guideFloor+height/2,Math.min(num(fascia.platePosition,.615),.955-height/2));
  const plate=aperture({id:'rear-plate-recess',component:'rearBumper',housing:'round-rect',cx:.5,cy:y,
   width:mix(.155,.291,num(fascia.plateWidth,.5)),height,kind:'plate',opt:{mount:num(fascia.plateMount,0),painted:num(fascia.paintedPocket,0),corner:num(fascia.plateMount,0)>0?.23:.5},segments});
  if(fascia.mirroredTrim===1){
   // A center-mounted recess needs a truly symmetric perimeter, not arc
   // samples picked from an arbitrary start on a pieced-together curve.
   plate.outline=pairs(Math.max(12,4*Math.floor(segments/4)),t=>{
    const a=t*tau,x=Math.cos(a),v=Math.sin(a),round=x=>Math.abs(x)<1e-10?0:Math.sign(x)*Math.abs(x)**.49;
    return [.5+round(x)*plate.width*.53*(1+.19*v),y+round(v)*height*.5];
   });
  }
  out.push(plate);
 }
 if(!front&&(fascia.deckPanel??0)>0){
  const plate=out.find(o=>o.kind==='plate');
  const hi=Math.min(.483,plate?Math.min(...plate.outline.map(p=>p[1]))-.02:.483);
  const top=.026,bottom=Math.min(hi,mix(.28,.495,num(fascia.deckHeight,.5)));
  const width=mix(.16,.34,num(fascia.deckWidth,.5));
  if(bottom-top>.10){
   const lamps=out.filter(o=>o.kind==='lamp'||o.kind==='deck-reverse'||o.kind==='liftgate-lens');
   // Clip against the inwardmost part of each lamp over the neighboring
   // station interval, not only at the sample. Joining segments therefore
   // cannot cut through a shallow or steeply sloped light outline.
   const count=24, step=(bottom-top)/count;
   function outer(y){
    const lo=y-step-.001,hi=y+step+.001;
    let reach=width*(1-.18*((y-top)/(bottom-top))**1.33);
    for(const o of lamps){
     for(let k=0;k<o.outline.length;k++){
      const a=o.outline[k],b=o.outline[(k+1)%o.outline.length];
      if(Math.max(a[1],b[1])<lo||Math.min(a[1],b[1])>hi)continue;
      const f=v=>Math.abs(b[1]-a[1])>1e-10?mix(a[0],b[0],sat((v-a[1])/(b[1]-a[1]))):a[0];
      const v=[f(lo),f(hi),...(a[1]>=lo&&a[1]<=hi?[a[0]]:[]),...(b[1]>=lo&&b[1]<=hi?[b[0]]:[])];
      reach=Math.min(reach,...v.map(x=>Math.abs(.5-x)-.012));
     }
    }
    return Math.max(.047,reach);
   }
   // Use straight draft rails across the whole drop. A footprint can
   // never follow the light's scallops and double back through itself.
   const bound=Array.from({length:count+1},(_,i)=>outer(mix(top,bottom,i/count)));
   const drafting=t=>(1-t)**(1+2.2*num(fascia.deckRailCurve,0));
   const lower=Math.min(...bound)*.978;
   const upper=Math.min(width,...bound.slice(0,-1).map((q,i)=>{
    const a=drafting(i/count);return lower+(q-lower)/a;
   }));
   const side=sign=>Array.from({length:count+1},(_,i)=>{
    const t=i/count,y=mix(top,bottom,t);
    const radius=num(fascia.deckLowerRoll,0);
    const tip=t>.76?(t-.76)/.24:0;
    const bevel=(i===0||i===count?.965:1)*(1-.13*radius*tip**2);
    return [.5+sign*mix(lower,upper,drafting(t))*bevel,y];
   });
   out.push({id:'rear-deck-insert',component:'trunk',kind:'deck',outline:[...side(1),...side(-1).reverse()],center:[.5,(top+bottom)/2],opt:{depth:fascia.deckPanel,soft:fascia.deckSurfaceBlend,repair:g.body?.rearDeckRepair===1}});
  }
 }
 if(!front&&fascia.rearTowerPlacement===2&&g.construction?.cabin.functionalTailTowers&&
    g.construction.cabin.wagonTallTail>.18&&g.construction.cabin.rearHatchUpright>0&&!g.construction.cabin.rearHatchFold&&c.roof?.type!=='roadster open'){
  for(const side of [-1,1]){
   const cx=.5+side*.371, cy=.254, width=.102, height=.482;
   const rows=[
    [.017,.24,-.10],[.042,.43,-.06],[.106,.50,-.015],[.423,.49,.045],
    [.478,.43,.02],[.498,.29,-.015],
   ];
   const rail=sign=>rows.map(([v,w,b])=>[cx+(side*b+sign*w)*width,v]);
   const tower={id:'stock-fascia-tower-'+(side<0?'r':'l'),component:'tails',kind:'stock-fascia-tower',
    center:[cx,cy],width,height,side,outline:[...rail(-1),...rail(1).reverse()],opt:{}};
   if(out.every(o=>o.kind==='lamp'||separateContours(tower.outline,o.outline)))out.push(tower);
  }
 }
 if(!front&&fascia.centerStopRecess===1){
  const stop=aperture({id:'upper-center-stop',component:'trunk',kind:'center-stop',housing:'trapezoid',
   cx:.5,cy:.107,width:.198,height:.046,segments:Math.min(12,segments),opt:{corner:.68}});
  if(out.every(o=>separateContours(stop.outline,o.outline)))out.push(stop);
 }
 if(!front&&fascia.centerFogTriangle===1){
  const outline=[[.461,.807],[.539,.807],[.524,.859],[.506,.898],[.494,.898],[.476,.859]];
  out.push({id:'center-low-fog',component:'rearBumper',kind:'center-low-fog',center:[.5,.847],outline,width:.078,height:.091,opt:{}});
 }
 if(front&&fascia.cornerFogPockets===1&&c.fogs?.type==='duct-integrated round'){
  // Corner pockets follow the returning bumper blade. Their lens sits low
  // and outboard; the separate central radiator opening remains adjustable.
  for(const s of [-1,1]){
   const point=(x,y)=>[.5+s*x,y];
   const outline=[[.302,.773],[.383,.751],[.408,.707],[.428,.627],[.457,.753],[.447,.862],[.416,.923],[.353,.894]].map(([x,y])=>point(x,y));
   const duct={id:'hooked-fog-'+(s<0?'r':'l'),component:'fogs',kind:'duct',style:'mesh',side:s,
    outline,center:point(.392,.804),width:.155,height:.296,opt:{matte:.98,throatDepth:.012,integratedFog:true,cornerFog:true}};
   if(out.every(o=>separateContours(o.outline,outline)))out.push(duct);
  }
 }
 if(front&&fascia.lowerTriptych===1&&!fascia.rallySingleMouth){
  const edge=Math.min(.855,Math.max(.440,...out.filter(o=>o.id==='upper-grille'||o.kind==='lamp').flatMap(o=>o.outline.map(([,v])=>v+.026))));
  const lift=(x,v)=>[x,mix(edge,.947,v)];
  const mouth=[[-.123,.05],[-.077,.025],[.077,.025],[.123,.05],[.177,.86],[.158,.977],[-.158,.977],[-.177,.86]].map(([x,v])=>lift(.5+x,v));
  const duct=(id,outline,center,width,height)=>({id,component:'frontBumper',kind:'duct',style:'mesh',outline,center,width,height,
   opt:{throatDepth:.019,matte:.9}});
  const cut=[];cut.push(duct('lower-duct',mouth,lift(.5,.54),.355,.947-edge));
  for(const s of [-1,1]){
   const v=(x,y)=>lift(.5+s*x,y);
   const side=[v(.163,.147),v(.212,.383),v(.294,.800),v(.307,.896),v(.286,.931),v(.197,.912),v(.183,.824)];
   cut.push(duct('lower-triangle-'+(s<0?'r':'l'),side,v(.224,.682),.141,.80*(.947-edge)));
  }
  for(const o of cut)if(out.every(p=>separateContours(p.outline,o.outline)))out.push(o);
 }
 if(mode!=='closed'&&!(front&&(fascia.rallySingleMouth===1||fascia.lowerTriptych===1))&&(front||!fascia.rearTrayDepth)){
  const grp=front?'frontBumper':'rearBumper',triple=front&&mode==='triple',iMode=mode==='split'?'split':'single';
  const integratedFog=front&&iMode==='split'&&!fascia.cornerFogPockets&&c.fogs?.type==='duct-integrated round';
  const wideDucts=front&&(c.fogs?.type==='off'||integratedFog);
  const pair=wideDucts?[.285,.715]:[.395,.605];
  // A full-height hexagonal grille occupies the center lower opening.
  const deepFrame=front&&['deep mesh frame','deep vertical frame','satin horizontal frame'].includes(c.grille?.type);
  const centralWinged=deepFrame&&fascia.grilleShape==='winged';
  for(const k of deepFrame&&!centralWinged?(mode==='triple'||mode==='split'?[.183,.817]:[]):triple?[.5,.183,.817]:iMode==='split'?pair:[.5]){
   let cy=(front?.789:.78)+(num(fascia.intakeHeightPosition,.5)-.5)*.29;
   let height=(front?(wideDucts&&iMode==='split'?.23:.19):.14)*(.57+.86*num(fascia.intakeHeight,.5));
   if(!front)cy=Math.max(cy,.685+height*.5);
   cy=Math.min(cy,.975-height*.5);
   const lowerRise=front&&iMode==='single'?num(fascia.lowerIntakeRise,0):0;
   if(lowerRise>0){
    const upper=out.find(o=>o.id==='upper-grille');
    const stop=Math.max(.07,upper?Math.max(...upper.outline.map(p=>p[1]))+.032:0);
    const rise=Math.min(lowerRise,Math.max(0,cy-height/2-stop));
    // Shift only the upper edge. Retain the original chin rail and the
    // width-clearance checks against fog covers/lamp apertures.
    height+=rise;cy-=rise*.5;
   }
   if(triple&&k!==.5){height*=.84;cy=Math.min(.96-height/2,cy+.023);}
   let width=triple?(k===.5?.329:.202)*(.63+.74*num(fascia.intakeWidth,.5)):(iMode==='split'?(wideDucts?.24:.17):.365)*(.63+.74*num(fascia.intakeWidth,.5));
   if(iMode==='split')width=Math.min(width,pair[1]-pair[0]-.014);
   if(front&&k===.5&&iMode==='single'&&fascia.bodyColorDuctCap===1)width*=1.12;
   const originalHeight=height, originalCenter=cy;
   const cornerRise=front&&k!==.5&&(iMode==='split'||triple)?num(fascia.cornerIntakeRise,0):0;
   if(cornerRise>0){
    // Lift the outer intake upper edge, not the undertray. Do not
    // approach any of the already-fit openings inside this lateral span.
    let stop=.35;
    for(const a of out){
     const xs=a.outline.map(pt=>pt[0]),ys=a.outline.map(pt=>pt[1]);
     if(Math.max(...xs)<k-width/2-.006||Math.min(...xs)>k+width/2+.006||Math.min(...ys)>cy)continue;
     stop=Math.max(stop,Math.max(...ys)+.012);
    }
    const rise=Math.min(cornerRise,Math.max(0,cy-height/2-stop));
    height+=rise;cy-=rise*.5;
   }
   for(const aperture of out){
    const ys=aperture.outline.map(p=>p[1]);if(Math.max(...ys)+.007<cy-height/2||Math.min(...ys)-.007>cy+height/2)continue;
    const xs=aperture.outline.map(p=>p[0]);
    if(aperture.center[0]<k)width=Math.min(width,2*(k-Math.max(...xs)-.008));
    else if(aperture.center[0]>k)width=Math.min(width,2*(Math.min(...xs)-k-.008));
    else if(aperture.style==='vertical')width=0; // Centered tall grille already occupies this portion of fascia.
   }
   if(width<.032)continue;
   const duct=aperture({id:(front?'lower-':'rear-')+'duct'+(k<.48?'-r':k>.52?'-l':''),component:grp,
    housing:fascia.intakeShape??(front?'angular':'trapezoid'),cx:k,cy,width,height,kind:'duct',segments,style:fascia.ductStyle??'mesh',side:integratedFog&&k<.5?-1:1,opt:{integratedFog:integratedFog&&k!==.5,angle:integratedFog?-.58:0,throatDepth:front?num(fascia.lowerIntakeDepth,0):0,upperBar:front&&iMode==='single'?num(fascia.lowerDuctCap,0):0,matte:num(fascia.lowerDuctMatte,0),paintedCap:front&&iMode==='single'&&fascia.bodyColorDuctCap===1}});
   if(cornerRise>0&&height>originalHeight){
    // Angular profiles need not fill their entire authoring boxes.
    // Keep the actual contour lip (not merely its box) fixed.
    const lo=Math.min(...duct.outline.map(p=>p[1])),hi=Math.max(...duct.outline.map(p=>p[1]));
    const oldLip=originalCenter+(hi-cy)*originalHeight/height;
    const remap=y=>mix(lo,oldLip,(y-lo)/(hi-lo));
    duct.outline=duct.outline.map(([x,y])=>[x,remap(y)]);
    duct.center[1]=remap(cy);
    duct.height*=Math.abs((oldLip-lo)/(hi-lo));
   }
   out.push(duct);
  }
 }
 return out;
}
function separateContours(a,b){
 const extent=p=>[0,1].map(i=>[Math.min(...p.map(x=>x[i])),Math.max(...p.map(x=>x[i]))]);
 const B=extent(b);if(extent(a).some(([l,r],i)=>r<B[i][0]||l>B[i][1]))return true;
 if(contains(a,...b[0])||contains(b,...a[0]))return false;
 const ab=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 return a.every((p,i)=>b.every((q,j)=>{
  const u=a[(i+1)%a.length],v=b[(j+1)%b.length];
  return ab(p,u,q)*ab(p,u,v)>=0||ab(q,v,p)*ab(q,v,u)>=0;
 }));
}
function spanAt(outline,y){
 const x=[];for(let k=0;k<outline.length;k++){const a=outline[k],b=outline[(k+1)%outline.length];
  if((a[1]<=y&&b[1]>y)||(b[1]<=y&&a[1]>y))x.push(mix(a[0],b[0],(y-a[1])/(b[1]-a[1])));
 }
 return [Math.min(...x),Math.max(...x)];
}
function contains(poly,x,y){
 let inside=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const [a,b]=poly[i],[c,d]=poly[j];
  if((b>y)!=(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside;
 }
 return inside;
}
function together(geos){
 if(geos.length<2)return geos[0];
 const A=['position','normal','uv'],data=Object.fromEntries(A.map(k=>[k,[]])),ndx=[];
 let off=0;
 for(const g of geos){
  for(const k of A)data[k].push(...g.attributes[k].array);
  for(const q of g.index.array)ndx.push(q+off);
  off+=g.attributes.position.count;g.dispose();
 }
 const out=new T.BufferGeometry();
 for(const k of A)out.setAttribute(k,new T.Float32BufferAttribute(data[k],k==='uv'?2:3));
 out.setIndex(ndx);return out;
}
function point3(p){return Array.isArray(p)?p:[p.x,p.y,p.z];}
function makeMesh(rows,sign,{disk=null}={}){
 const p=rows.flat();const pos=p.flatMap(v=>v.pos),uv=p.flatMap(v=>v.uv);const fs=[];
 const add=(a,b,c)=>{
  const [A,B,C]=[p[a].pos,p[b].pos,p[c].pos], U=B.map((x,k)=>x-A[k]),V=C.map((x,k)=>x-A[k]);
  const x=U[1]*V[2]-U[2]*V[1], y=U[2]*V[0]-U[0]*V[2],z=U[0]*V[1]-U[1]*V[0];
  if(Math.hypot(x,y,z)<1e-11)return;
  const out=p[a].out??p[b].out??p[c].out;
  if(out?x*out[0]+y*out[1]+z*out[2]>=0:z*sign>=0)fs.push(a,b,c);else fs.push(a,c,b);
 };
 const n=rows[0].length;
 for(let j=0;j<rows.length-1;j++)for(let i=0;i<n;i++){
   const a=j*n+i,b=j*n+(i+1)%n,c=n+a,d=n+b;add(a,b,d);add(a,d,c);
 }
 if(disk){
  const s=p.length,b=p.length-n;p.push(disk);pos.push(...disk.pos);uv.push(...disk.uv);
  for(let i=0;i<n;i++)add(b+i,b+(i+1)%n,s);
 }
 if(!fs.length)return null;
 const geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geom.setIndex(fs);geom.computeVertexNormals();return geom;
}
export function emitOpenings({end,openings,surface,put,lod=false,compact=0,spatialDepth=false,shellMaterial='paint',suppressHeadlamps=false}){
 const front=end==='front',sign=front?1:-1,mounts={},issues=[],batches=new Map();
 for(const a of openings){
  const {outline,center:[cx,cy],opt,kind,width:w,height:h,side}=a;
  const pt=(x,y,d)=>{
   const p=point3(surface(x,y)),uv=[x,1-y];
   if(!spatialDepth)return {pos:[p[0],p[1],p[2]-sign*d],uv};
   const a=new T.Vector3(...surface(Math.min(1,x+.0006),y)).sub(new T.Vector3(...surface(Math.max(0,x-.0006),y)));
   const b=new T.Vector3(...surface(x,Math.min(1,y+.0006))).sub(new T.Vector3(...surface(x,Math.max(0,y-.0006))));
   const out=b.cross(a).normalize().multiplyScalar(sign).toArray();
   return {pos:p.map((k,i)=>k-out[i]*d),out,uv};
  };
  const mount=(layout,d)=>{
   const x=cx+(layout==='twin'||layout==='factory-split'&&front?-.19:layout==='mixed'?-.14:0)*side*w;
   if(!opt.secondaryLamp)mounts[(front?'HeadlightMount_':'TaillightMount_')+(side>0?'L':'R')]=pt(x,cy,d*.47).pos;
  };
  if(front&&kind==='lamp'&&suppressHeadlamps){
   mount(opt.layout,mix(.044,.084,num(opt.recess,.5)));continue;
  }
  const ring=(k,d,poly=outline,x=cx,y=cy)=>poly.map(([u,v])=>pt(mix(x,u,k),mix(y,v,k),d));
  const putGeo=(m,rows,disk=null)=>{
   const q=makeMesh(rows,sign,{disk});
   if(!q)return;
   if(m==='opticCover')return put(a.component,m,q);
   // Painted aperture returns continue the fascia insert on the same
   // atlas as the shell. Only this material uses top-to-bottom chart UV.
   if(m==='paint'&&shellMaterial!=='paint'){
    m=shellMaterial;const uv=q.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setY(i,1-uv.getY(i));
   }
   const key=a.component+' '+m;
   if(!batches.has(key))batches.set(key,{component:a.component,material:m,geos:[]});
   batches.get(key).geos.push(q);
  };
  if(kind==='sculpted-trim'){
   const {top,bottom,depth}=opt;
   // Loft strips independently over the exact same rim stations used to
   // cut the face, so a thin deep bridge cannot float over a flat bumper.
   const uvAt=(i,t)=>top[i].map((v,k)=>mix(v,bottom[i][k],t));
   const section=(i,t,z)=>pt(...uvAt(i,t),z);
   const strip=(ma,a,b,za,zb)=>{
    const geos=[];
    for(let i=0;i<top.length-1;i++){
     const [A,B,C,D]=[section(i,a,za),section(i+1,a,za),section(i+1,b,zb),section(i,b,zb)];
     const center={pos:A.pos.map((x,k)=>(x+B.pos[k]+C.pos[k]+D.pos[k])*.25),
      uv:A.uv.map((x,k)=>(x+B.uv[k]+C.uv[k]+D.uv[k])*.25),out:A.out};
     geos.push(makeMesh([[A,B,C,D]],sign,{disk:center}));
    }
    const key='rearBumper '+ma;
    if(!batches.has(key))batches.set(key,{component:'rearBumper',material:ma,geos:[]});
    batches.get(key).geos.push(...geos.filter(Boolean));
   };
   strip('seamDark',0,.19,0,.020);
   strip('heatShield',.19,.53,.020,-depth*.72);
   strip('heatShield',.53,.84,-depth*.72,-depth*.20);
   strip('trim',.84,1,-depth*.20,0);
   // End caps cover the small open sections at both tips.
   for(const i of [0,top.length-1]){
    const wall=[section(i,0,0),section(i,.19,.020),section(i,.53,-depth*.72),
     section(i,.84,-depth*.20),section(i,1,0)];
    const c=section(i,.50,.009);putGeo('trim',[wall],c);
   }
   continue;
  }
  if(kind==='exhaust-pocket'){
   putGeo('paint',[ring(1,0),ring(.955,.006)]);
   putGeo('heatShield',[ring(.955,.006),ring(.88,.018)]);
   putGeo('seamDark',[ring(.88,.018),ring(.82,.049),ring(.72,.061)],pt(cx,cy,.062));
   continue;
  }
  if(kind==='light-guide'){
   if(opt.connectedBridge){
    const count=outline.length/2,nodes=outline.slice(0,count);
    const station=(i,level,inset,depth)=>{
     const [x,v]=nodes[i];
     return pt(mix(cx,x,inset),cy+level*(cy-v)*inset,depth);
    };
    putGeo('trim',[ring(1,0),ring(.967,.008)]);
    for(let i=0;i<count-1;i++){
     const strip=(level,inset,depth)=>station(i,level,inset,depth);
     const next=(level,inset,depth)=>station(i+1,level,inset,depth);
     const quad=(material,span,scale,z)=>putGeo(material,[
      [strip(-span,scale,z),next(-span,scale,z),next(span,scale,z),strip(span,scale,z)]],
      pt(mix(cx,(nodes[i][0]+nodes[i+1][0])*.5,scale),cy,z));
     quad('seamDark',1,.967,.011);
     quad('runningRed',.86,.963,.004);
    }
    continue;
   }
   putGeo('seamDark',[ring(1,0),ring(.93,.004)]);
   putGeo('runningRed',[ring(.93,.004),ring(.78,.002)],pt(cx,cy,.002));
   continue;
  }
  if(kind==='valance'){
   const d=Math.max(.026,opt.depth), face=ring(.924,d);
   putGeo('paint',[ring(1,0),ring(.976,.008)]);
   putGeo('trim',[ring(.976,.008),ring(.947,d*.57),face],pt(cx,cy,d));
   const plateW=w*.143,plateH=h*.23;
   const yPanel=cy-.013;
   const rect=[[cx-plateW,yPanel-plateH],[cx+plateW,yPanel-plateH],
    [cx+plateW,yPanel+plateH],[cx-plateW,yPanel+plateH]];
   putGeo('seamDark',[ring(1,d-.008,rect,cx,yPanel),ring(.955,d-.018,rect,cx,yPanel)]);
   putGeo('heatShield',[ring(.955,d-.018,rect,cx,yPanel)],pt(cx,yPanel,d-.018));
   for(const k of [-1,1]){
    const x=cx+k*w*.312,y=cy+.025,r=w*.058,v=h*.33;
    const p=[[x-r*.78,y-v],[x+r*.76,y-v*.91],[x+r*1.06,y+v],[x-r,y+v*.91]];
    putGeo('seamDark',[ring(1,d-.010,p,x,y),ring(.83,d-.012,p,x,y)],pt(x,y,d-.011));
    for(const t of [.18,.43,.68]){
     const b=y-v+2*v*t,l=x-r*.69,p0=x+r*.69;
     const bars=[[l,b],[p0,b],[p0,b+.006],[l,b+.006]];
     putGeo('trim',[bars.map(([u,v])=>pt(u,v,d-.016))],pt(x,b+.003,d-.016));
    }
    const a=cx+k*w*.392,s=.009,t=h*.28;
    const reflector=[[a-k*s,y-t],[a+k*s,y-t],[a+k*s*1.44,y+t],[a-k*s*.58,y+t]];
    putGeo('opticRed',[reflector.map(([u,v])=>pt(u,v,d-.016))],pt(a,y,d-.016));
   }
   continue;
  }
  if(kind==='deck'){
   // Closed return under the panel: a physical narrow seam, never a slit through the car.
   const soft=num(opt.soft,0),d=mix(.002,.009,num(opt.depth,0));
   const wall=mix(.997,.993,soft),gap=mix(.980,.986,soft),back=mix(.970,.978,soft),panel=mix(.967,.975,soft);
   putGeo('paint',[ring(1,0),ring(wall,.001)]);
   putGeo('seamDark',[ring(wall,.001),ring(gap,d+.002),ring(back,d+.002)]);
   putGeo(opt.repair?'roofPaint':'paint',[ring(back,d+.002),ring(panel,d),ring(.72,d),ring(.44,d),ring(.18,d)],pt(cx,cy,d));
   continue;
  }
  if(kind==='bypass'){
   const rim=ring(1,0),ledge=ring(.90,.004),back=ring(.77,.027);
   putGeo('paint',[rim,ledge]);putGeo('seamDark',[ledge,back],pt(cx,cy,.029));continue;
  }
  const mouth=ring(1,0); const lip=ring(.965,.005), seat=ring(.912,.015);
  // Shared rim exactly duplicated at d=0 (no opening exists behind a closed slab).
  const grilleBezel=a.id==='upper-grille'||opt.pairedBezel?sat(num(opt.bezel,0)):0;
  if(grilleBezel>0){
   const outer=ring(.986,.0018),inner=ring(mix(.967,.931,grilleBezel),.0068);
   putGeo('paint',[mouth,outer]);putGeo('chrome',[outer,inner]);putGeo('trim',[inner,seat]);
  }else{putGeo('paint',[mouth,lip]);putGeo('trim',[lip,seat]);}
  if(kind==='rally-corner-pocket'){
   putGeo('seamDark',[seat,ring(.81,.028),ring(.65,.047)],pt(cx,cy,.055));continue;
  }
  if(kind==='lamp'&&opt.rearStacked){
   putGeo('trim',[seat,ring(.87,.021)]);
   if(opt.secondaryLamp){
    putGeo('tail',[ring(.87,.021),ring(.70,.018),ring(.61,.021)]);
    putGeo('opticClear',[ring(.57,.018),ring(.42,.014)],pt(cx,cy,.014));
   }else{
    putGeo('runningRed',[ring(.87,.021),ring(.70,.018),ring(.63,.019)]);
    // The real lamp shares a bulb. Model separate red sectors beneath
    // the same cover so the stock game signals can light independently.
    const sector=(mat,start,end)=>{
     const n=compact?6:12,pol=Array.from({length:n},(_,i)=>{
      const t=mix(start,end,i/(n-1));return [cx+Math.cos(t)*w*.288,cy+Math.sin(t)*h*.288];
     });
     putGeo(mat,[pol.map(([u,v])=>pt(u,v,.018))],pt(cx,cy,.016));
    };
    sector('opticRed',.079,Math.PI-.079);
    sector(side>0?'rearSignalR':'rearSignalL',Math.PI+.079,tau-.079);
   }
   putGeo('opticCover',[ring(.93,.006),ring(.62,.003)],pt(cx,cy,.003));
   mount('projector',.028);continue;
  }
  if(kind==='lamp'&&opt.connectedGuide){
   // The black center does not emit. The three molded red sections form
   // a C around independently lit stop, direction and backup chambers.
   putGeo('seamDark',[seat,ring(.88,.031)],pt(cx,cy,.032));
   const mat=(part,x0,x1,y0,y1,dep)=>{
    const q=(u,v)=>pt(cx+side*w*u,cy+h*v,dep);
    putGeo(part,[[q(x0,y0),q(x1,y0),q(x1,y1),q(x0,y1)]],q((x0+x1)/2,(y0+y1)/2));
   };
   mat('runningRed',-.33,.36,-.39,-.23,.012);
   mat('runningRed',.277,.432,-.275,.245,.010);
   mat('runningRed',-.471,.385,.145,.325,.010);
   mat('opticRed',-.16,.219,-.20,-.093,.016);
   mat(side>0?'rearSignalR':'rearSignalL',-.18,.23,-.058,.018,.016);
   mat('opticClear',-.152,.195,.044,.107,.017);
   putGeo('opticCover',[ring(.915,.007),ring(.64,.004)],pt(cx,cy,.004));
   mount('projector',.020);continue;
  }
  if(kind==='lamp'&&opt.wideWarmLens){
   // Simple sealed beam uses the real cut circular outline and a full
   // warm prismatic optical field, unlike a small inset projector pupil.
   const flange=ring(.889,.011),corner=ring(.860,.008);
   putGeo('trim',[seat,flange,corner]);
   putGeo('head',[corner,ring(.62,.004)],pt(cx,cy,.002));
   mount('projector',.016);continue;
  }
  if(kind==='stock-fascia-tower'){
   // A single body aperture and socket; the lens bands share exact rails.
   const lens=outline.map(([x,y])=>[mix(cx,x,.90),mix(cy,y,.91)]);
   putGeo('seamDark',[seat,lens.map(p=>pt(...p,.011))]);
   const levels=[.072,.181,.275,.381,.408];
   levels[0]=Math.min(...lens.map(p=>p[1]))+1e-7;
   levels[4]=Math.max(...lens.map(p=>p[1]))-1e-7;
   const zone=[['opticRed',0,1],['runningRed',1,2],[side>0?'signalR':'signalL',2,3],['opticClear',3,4]];
   for(const [mat,a,b] of zone){
    const lo=levels[a],hi=levels[b];
    const ys=[lo,...new Set(lens.map(p=>p[1]).filter(y=>y>lo&&y<hi).sort((a,b)=>a-b)),hi];
    const rails=ys.map(y=>spanAt(lens,y));
    const pan=[...ys.map((y,i)=>[rails[i][0],y]),...ys.map((y,i)=>[rails[i][1],y]).reverse()];
    putGeo(mat,[pan.map(p=>pt(...p,.011))],pt(cx,(lo+hi)/2,.009));
   }
   mount('projector',.016);continue;
  }
  if(kind==='center-stop'){
   putGeo('trim',[seat,ring(.84,.018)],pt(cx,cy,.021));
   putGeo('opticRed',[ring(.83,.014),ring(.72,.010)],pt(cx,cy,.011));
   continue;
  }
  if(kind==='center-low-fog'){
   // No rear-fog signal exists in the driving contract. This visibly
   // distinct red housing is deliberately not connected to the brakes.
   putGeo('seamDark',[seat,ring(.80,.022)]);
   putGeo('tail',[ring(.80,.020),ring(.62,.018)],pt(cx,cy,.017));continue;
  }
  if(kind==='air-port'){
   // Dry central airway: lit perimeter, no opaque projector or lens.
   const trim=ring(.675,.023), inlet=ring(.620,.043), rear=ring(.550,.086);
   putGeo('trim',[seat,ring(.882,.008)]);
   putGeo('head',[ring(.882,.008),ring(.802,.011)]);
   putGeo('seamDark',[ring(.802,.011),trim,inlet,rear],pt(cx,cy,.092));
   continue;
  }
  if(kind==='front-guide'){
   putGeo('seamDark',[seat,ring(.85,.021)],pt(cx,cy,.021));
   if(opt.passive)putGeo('guideMilk',[ring(.78,.009)],pt(cx,cy,.009));
   else putGeo('head',[ring(.74,.012),ring(.58,.009)],pt(cx,cy,.009));
   putGeo('opticCover',[ring(.88,.006)],pt(cx,cy,.005));
   continue;
  }
  if(kind==='bumper-lamp'){
   putGeo('trim',[seat,ring(.88,.017),ring(.82,.017)]);
   if(opt.reverseInset){
    putGeo('tail',[ring(.80,.016),ring(.41,.015)]);
    putGeo('opticClear',[ring(.40,.014),ring(.33,.012)],pt(cx,cy,.011));
   }else putGeo(opt.reverse?'opticClear':'tail',[ring(.80,.016),ring(.63,.012)],pt(cx,cy,.011));
   putGeo('opticCover',[ring(.838,.010),ring(.53,.007)],pt(cx,cy,.006));
   continue;
  }
  if(kind==='bumper-reflector'){
   if(opt.shallow){
    putGeo('seamDark',[seat,ring(.88,.0045)]);
    putGeo('tail',[ring(.88,.0045),ring(.76,.0028)],pt(cx,cy,.0025));continue;
   }
   putGeo('trim',[seat,ring(.84,.016)]);
   putGeo('opticCover',[ring(.83,.009),ring(.62,.007)],pt(cx,cy,.007));
   putGeo('tail',[ring(.81,.014),ring(.68,.017)],pt(cx,cy,.017));
   continue;
  }
  if(kind==='liftgate-lens'&&opt.clearWedge){
   putGeo('trim',[seat,ring(.89,.017)]);
   putGeo('opticClear',[ring(.85,.015),ring(.70,.012)],pt(cx,cy,.011));
   putGeo('opticCover',[ring(.90,.008),ring(.64,.006)],pt(cx,cy,.006));
   continue;
  }
  if(kind==='liftgate-lens'){
   if(opt.hook){
    // The hatch piece contains the dedicated reversing optic. Keep the
    // narrow red garnish visually aligned across the real hatch gap.
    putGeo('seamDark',[seat,ring(.86,.022)],pt(cx,cy,.023));
    for(const [mat,sy,ry] of [['opticRed',.27,.073],['opticClear',-.01,.127]]){
     let x=cx+side*w*.078,y=cy+sy*h,scale=1,path;
     for(let i=0;i<12;i++){
      path=pairs(compact?9:13,t=>[x+w*.31*scale*Math.cos(t*tau),y+h*ry*scale*Math.sin(t*tau)]);
      if(path.every(([u,v])=>contains(outline,u,v)))break;
      x=mix(cx,x,.9);y=mix(cy,y,.9);scale*=.86;
     }
     if(path.every(([u,v])=>contains(outline,u,v)))putGeo(mat,[ring(1,.014,path,x,y),ring(.83,.010,path,x,y)],pt(x,y,.010));
    }
    putGeo('opticCover',[ring(.90,.008),ring(.59,.007)],pt(cx,cy,.006));
    continue;
   }
   const y=cy+h*(opt.lower?.153:-.153);
   let scale=1,strip;
   for(let i=0;i<11;i++){
    strip=pairs(compact?9:14,t=>[cx+scale*w*.292*Math.cos(t*tau),y+scale*h*.091*Math.sin(t*tau)]);
    if(strip.every(([x,y])=>contains(outline,x,y)))break;
    scale*=.84;
   }
   putGeo('tail',[seat,ring(.91,.013)]);
   putGeo('runningRed',[ring(.86,.013),ring(.81,.022)],pt(cx,cy,.021));
   const row=(k,depth)=>ring(k,depth,strip,cx,y);
   putGeo('opticClear',[row(1,.012),row(.80,.010)],pt(cx,y,.009));
   putGeo('opticCover',[ring(.907,.008),ring(.56,.006)],pt(cx,cy,.006));
   continue;
  }
  if(kind==='deck-reverse'){
   putGeo('tail',[seat,ring(.775,.015),ring(.706,.018)]);
   putGeo('opticClear',[ring(.697,.016),ring(.545,.012),ring(.243,.010)],pt(cx,cy,.010));
   putGeo('opticCover',[ring(.852,.009),ring(.49,.006)],pt(cx,cy,.005));
   continue;
  }
  if(kind==='signal'){
   putGeo('reflector',[seat,ring(.86,.023)],pt(cx,cy,.023));
   putGeo(side>0?'signalR':'signalL',[ring(.895,.012),ring(.78,.009)],pt(cx,cy,.009));
   continue;
  }
  if(kind==='blank'){
   const stamp=sat(num(opt.fogCoverStamp,0));
   // Retain existing loops; the opposing return slope catches highlights
   // at the rim of the pressed insert instead of adding a coplanar decal.
   putGeo(opt.blackFogCover?'trim':'paint',[seat,ring(mix(.88,.84,stamp),mix(.013,.026,stamp)),
    ring(mix(.84,.74,stamp),mix(.010,.021,stamp))],pt(cx,cy,mix(.009,.016,stamp)));continue;
  }
  if(kind==='plate'){
   const show=num(opt.mount,0);
   if(show>0){
    const D=.022+show*.015,innerW=.34*w,innerH=.365*h;
    const rect=[[cx-innerW,cy-innerH],[cx+innerW,cy-innerH],[cx+innerW,cy+innerH],[cx-innerW,cy+innerH]];
    putGeo('paint',[seat,ring(.87,.014),ring(.82,D)],pt(cx,cy,D+.001));
    if(!opt.painted){
     putGeo('trim',[ring(1,D-.002,rect),ring(.95,D-.007,rect)],pt(cx,cy,D-.007));
     putGeo('floor',[ring(.90,D-.008,rect)],pt(cx,cy,D-.008));
    }
    for(const k of [-1,1]){const x=cx+k*innerW*.74,y=cy-innerH*.73,vs=pairs(8,t=>[x+w*.018*Math.cos(t*tau),y+h*.024*Math.sin(t*tau)]);
     putGeo('chrome',[ring(1,D-.010,vs,x,y)],pt(x,y,D-.011));
    }
    continue;
   }
   putGeo('trim',[seat,ring(.87,.020),ring(.82,.031)],pt(cx,cy,.032));
   putGeo('seamDark',[ring(.78,.024),ring(.75,.022)],pt(cx,cy,.021));continue;
  }
  if(kind==='duct'){
   if(a.style==='sealed-shield'){
    putGeo('chrome',[seat,ring(.88,.006),ring(.81,.014)]);
    putGeo('trim',[ring(.81,.014),ring(.70,.016)],pt(cx,cy,.016));
    continue;
   }
   const extra=Math.min(.055,Math.max(0,num(opt.throatDepth,0)));
   const d=.047+extra, back=ring(mix(.79,.88,extra/.055),d);
   const ductMaterial=opt.matte?'ductMatte':opt.upperBar?'seamDark':'trim';
   putGeo(ductMaterial,[seat,ring(mix(.857,.90,extra/.055),.028+extra*.36),back],pt(cx,cy,d-.002));
   const spined=a.style==='spined-bars',satin=a.style==='satin-bars',broad=a.style==='broad-bars'||spined||satin;
   const shortBlack=a.style==='short-black-slats';
   const n=shortBlack?5:satin?6:broad?3:compact?(a.style==='bars'?3:4):a.style==='bars'?4:7, inset=outline.map(([x,y])=>[mix(cx,x,broad||shortBlack?.86:.74),mix(cy,y,broad||shortBlack?.83:.73)]);
   // Join a recessed inlet cap to the inner outline, not over the rim.
   // Matching widths at the top/bottom keep the bar inside rounded corners.
   if(opt.upperBar||opt.paintedCap){
    const top=cy-h*(opt.paintedCap?.31:.315),bottom=opt.paintedCap?cy+h*.044:top+h*(.060+.145*opt.upperBar);
    const [tl,tr]=spanAt(inset,top),[bl,br]=spanAt(inset,bottom);
    if(tr>tl&&br>bl){
     const path=[[tl,top],[tr,top],[br,bottom],[bl,bottom]],depth=.018;
     putGeo(opt.paintedCap?'paint':opt.matte?'ductMatte':'seamDark',[path.map(([x,y])=>pt(x,y,depth)),path.map(([x,y])=>pt(x,y,depth+.006))],
      pt(cx,(top+bottom)*.5,depth));
    }
   }
   if(opt.integratedFog){
    const f=side===1?1:-1;
    const x0=cx+f*w*(opt.cornerFog?.048:.226),y0=cy+.011;
    let scale=1,path;
    for(let i=0;i<9;i++){
     path=pairs(compact?12:18,t=>[x0+w*(opt.cornerFog?.201:.103)*scale*Math.cos(t*tau),y0+h*(opt.cornerFog?.155:.184)*scale*Math.sin(t*tau)]);
     if(path.every(([x,y])=>contains(inset,x,y)))break;
     scale*=.88;
    }
    if(scale>.38&&path.every(([x,y])=>contains(inset,x,y))){
     const fog=(k,z)=>ring(k,z,path,x0,y0);
     putGeo('trim',[fog(1,.021),fog(.87,.030)]);
     putGeo('reflector',[fog(.87,.030),fog(.68,.036)]);
     putGeo('head',[fog(.68,.036),fog(.57,.033)],pt(x0,y0,.033));
    }
    continue;
   }
   if(a.style==='painted mesh'||a.style==='woven black mesh'){
    // Shallow interlaced rods in the cut grille, with dark radiator backing.
    // Work in normalized aperture coordinates so the grid follows any valid
    // trapezoid edit; sample spans at both strip edges before building faces.
    for(const hand of [-1,1]){
     const axis=([x,y])=>[(y-cy)/h,(x-cx)/w-hand*(y-cy)/h*.49];
     const poly=inset.map(axis),point=(u,v,d)=>pt(cx+w*(u+hand*v*.49),cy+h*v,d);
     const count=compact?13:20,half=compact?.012:.008;
     const d=hand<0?.024:.028;
     for(let k=0;k<count;k++){
      const u=(k+.5)/count*.92-.46;
      const [a0,a1]=spanAt(poly,u-half),[b0,b1]=spanAt(poly,u+half);
      const hi=Math.min(a1,b1),lo=Math.max(a0,b0);
      if(!(hi>lo))continue;
      const q=[[u-half,lo],[u+half,lo],[u+half,hi],[u-half,hi]];
      putGeo(a.style==='woven black mesh'?'trim':'reflectorFluted',[q.map(([x,y])=>point(x,y,d)),q.map(([x,y])=>point(x,y,d+.002))],point(u,(lo+hi)/2,d-.001));
     }
    }
    continue;
   }
   if(a.style==='satin-shield'){
    // A broad, unbadged satin panel occupies the upper cell. Meet each
    // shoulder at the machined contour and leave the lower opening dark.
    const top=cy-h*.344,low=cy+h*.061,mid=cy+h*.126;
    const [tl,tr]=spanAt(inset,top),[bl,br]=spanAt(inset,low);
    if(tr>tl&&br>bl){
     const q=[[tl,top],[tr,top],[mix(cx,br,.93),low],[cx,mid],[mix(cx,bl,.93),low]];
     const z=.019+extra*.38;
     putGeo('opticSilver',[q.map(([x,y])=>pt(x,y,z)),q.map(([x,y])=>pt(x,y,z+.008))],pt(cx,cy-h*.076,z-.001));
    }
    continue;
   }
   if(a.style==='single-satin-blade'){
    // Use a single stamped blade and keep its ridge behind the perimeter.
    // The surrounding real duct keeps the black backing, without a badge.
    const bladeY=cy-h*.29*sat(num(opt.bladeRaise,0));
    const top=bladeY-h*.065,bottom=bladeY+h*.043;
    const [l,r]=spanAt(inset,top),[b,v]=spanAt(inset,bottom);
    const lo=Math.max(l,b),hi=Math.min(r,v);
    if(hi>lo){
     const path=[[lo,top],[hi,top],[hi,bottom],[lo,bottom]];
     putGeo('opticSilver',[path.map(([x,y])=>pt(x,y,.017)),path.map(([x,y])=>pt(x,y,.024))],pt(cx,bladeY,.016));
    }
    // The raised blade leaves a dark vent below it. Cut the ends of
    // each radiator louver to the same inset on both sides.
    if(opt.bladeRaise>0){
     const depth=.031+extra*.19;
     for(const v of [-.086,.038,.162,.263]){
      const y0=cy+h*(v-.023),y1=cy+h*(v+.023);
      const [l0,r0]=spanAt(inset,y0),[l1,r1]=spanAt(inset,y1);
      if(y0<bottom+h*.032||l0>=r0||l1>=r1)continue;
      const q=[[l0,y0],[r0,y0],[r1,y1],[l1,y1]];
      putGeo('seamDark',[q.map(([x,y])=>pt(x,y,depth)),q.map(([x,y])=>pt(x,y,depth+.004))],pt(cx,(y0+y1)/2,depth-.001));
     }
    }
    continue;
   }
   if(a.style==='crosshair'){
    // Disjoint center post and two arms in the real inlet. Trim is
    // restricted to the inset polygon; the mesh behind remains solid.
    const X=w*.048,Y=h*.055;
    const rx=[...spanAt(inset,cy-Y),...spanAt(inset,cy+Y)];
    const rotated=inset.map(([x,y])=>[y,x]);
    const ry=[...spanAt(rotated,cx-X),...spanAt(rotated,cx+X)];
    const L=Math.max(rx[0],rx[2]),R=Math.min(rx[1],rx[3]),B=Math.max(ry[0],ry[2]),U=Math.min(ry[1],ry[3]);
    for(const [x0,y0,x1,y1] of [[cx-X,B,cx+X,U],[L,cy-Y,cx-X,cy+Y],[cx+X,cy-Y,R,cy+Y]]){
     if(!(x1>x0&&y1>y0))continue;
     const q=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
     putGeo('chrome',[q.map(([x,y])=>pt(x,y,.017)),q.map(([x,y])=>pt(x,y,.025))],pt((x0+x1)/2,(y0+y1)/2,.016));
    }
    continue;
   }
   if(a.id==='upper-grille'&&opt.lampPair>0&&!spined)for(const s of [-1,1]){
    const x=cx+s*w*.245,y=cy,r=w*(.068+.041*opt.lampPair),v=h*(.15+.21*opt.lampPair);
    const chart=(n)=>pairs(compact?10:16,t=>[x+r*n*Math.cos(t*tau),y+v*n*Math.sin(t*tau)]);
    let size=1,p=chart(size);
    for(let i=0;i<6&&!p.every(([u,v])=>contains(inset,u,v));i++)p=chart(size*=.88);
    if(p.every(([u,v])=>contains(inset,u,v))){
     putGeo('trim',[ring(1,.023,p,x,y),ring(.9,.010,p,x,y)]);
     putGeo('chrome',[ring(.9,.010,p,x,y),ring(.76,.008,p,x,y)]);
     putGeo('head',[ring(.76,.008,p,x,y),ring(.57,.007,p,x,y)],pt(x,y,.006));
    }
   }
   if(a.style==='vertical'||a.style==='seven-slot'||a.style==='five-slot'){
    const inner=outline.map(([x,y])=>[mix(cy,y,.86),mix(cx,x,.91)]);
    const jeep=a.style==='seven-slot',five=a.style==='five-slot',slots=jeep||five,slats=jeep?6:five?4:compact?9:11;
    for(let j=0;j<slats;j++){
     const x=cx+w*(slots?.78:.82)*((j+.5)/slats-.5),r=w*(slots?.035:.012);
     const [low,high]=spanAt(inner,x-r),[low2,high2]=spanAt(inner,x+r);
     const lo=Math.max(low,low2),hi=Math.min(high,high2);
     if(hi<=lo)continue;
     const blade=[[x-r,lo],[x+r,lo],[x+r,hi],[x-r,hi]];
     const bladeDepth=v=>blade.map(([u,y])=>pt(u,y,v));
     putGeo(jeep?'paint':five||opt.darkSlats?'trim':'chrome',[bladeDepth(slots?.027:.029),bladeDepth(.035)],pt(x,(lo+hi)/2,.028));
    }
    continue;
   }
   if(spined){
    // Fitted five-bar manufacturer-neutral grilles with a tapering central
    // rib. All solid details are behind the lip and in front of the solid
    // duct back, with bars cut at the rib rather than intersecting it.
    const rise=h*.355,centerAt=y=>w*mix(.056,.017,(y-(cy-rise))/(2*rise));
    const depth=.021+extra*.39, point=(x,y,z=0)=>pt(x,y,depth+z);
    function blade(q){
     putGeo('chrome',[q.map(([x,y])=>point(x,y)),q.map(([x,y])=>point(x,y,.006))],
      point(q.reduce((t,p)=>t+p[0],0)*.25,q.reduce((t,p)=>t+p[1],0)*.25,-.001));
    }
    const upper=cy-rise,lower=cy+rise;
    blade([[cx-centerAt(upper),upper],[cx+centerAt(upper),upper],[cx+centerAt(lower),lower],[cx-centerAt(lower),lower]]);
    for(let j=0;j<5;j++){
     const y=cy+h*.62*((j+.5)/5-.5),r=h*.020,T=y-r,B=y+r;
     const [l,u]=spanAt(inset,T),[b,v]=spanAt(inset,B),lo=Math.max(l,b),hi=Math.min(u,v);
     const top=centerAt(T),bottom=centerAt(B);
     if(lo<cx-Math.max(top,bottom))blade([[lo,T],[cx-top,T],[cx-bottom,B],[lo,B]]);
     if(hi>cx+Math.max(top,bottom))blade([[cx+top,T],[hi,T],[hi,B],[cx+bottom,B]]);
    }
    continue;
   }
   for(let j=0;j<n;j++){
    const y=cy+h*(shortBlack?.81:satin?.74:broad?.67:.52)*((j+.5)/n-.5),r=h*(shortBlack?.030:satin?.026:broad?.074:a.style==='bars'?.025:.014);
    const spanInset=(broad||shortBlack)?1:.6;
    const [l,rr]=spanAt(inset,y-r*spanInset),[l2,r2]=spanAt(inset,y+r*spanInset);
    const lo=Math.max(l,l2),hi=Math.min(rr,r2);
    if(!(hi>lo))continue;
    const bars=[[lo,y-r],[hi,y-r],[hi,y+r],[lo,y+r]];
    putGeo(shortBlack?'trim':satin?'opticSilver':a.style==='bars'||broad?'chrome':ductMaterial,[bars.map(([x,v])=>pt(x,v,.034+extra*.91)),bars.map(([x,v])=>pt(x,v,.038+extra*.91))],pt((lo+hi)/2,y,.033+extra*.91));
   }
   continue;
  }
  const d=mix(.044,.084,num(opt.recess,.5)), maxProtrusion=num(opt.protrusion,0);
  const bowl=ring(.843,d*.89);
  const silverBack=front&&kind==='lamp'&&opt.silverFront;
  putGeo('trim',[seat,ring(.873,d*.59),bowl],silverBack?null:pt(cx,cy,d));
  // The real assembly reads as one lens: a continuous bright interior
  // behind the separate bowls, with a dark gasket around the outside.
  if(silverBack)putGeo('opticSilver',[bowl],pt(cx,cy,d));
  // A reflector subassembly never breaches the physical setback or housing.
  const oLayout=kind==='fog'?'projector':opt.layout;
  const ellipse=(x,y,rx,ry,n=18)=>pairs(n,t=>[x+rx*Math.cos(t*tau),y+ry*Math.sin(t*tau)]);
  const allowed=outline.map(([u,v])=>[mix(cx,u,.88),mix(cy,v,.88)]);
  function fitted(x,y,rx,ry,n){
   let p;
   for(let i=0;i<8;i++){
    p=ellipse(x,y,rx,ry,n);
    if(p.every(([u,v])=>contains(allowed,u,v)))break;
    x=mix(cx,x,.84);y=mix(cy,y,.76);rx*=.88;ry*=.88;
   }
   return {x,y,p};
  }
  const proj=(offset,rx,ry,bright=true)=>{
   let x0=cx+side*offset*w,y0=cy+.015*h;
   const round=front?num(opt.roundBowls,0):0,flute=front?num(opt.flutedBowls,0):0;
   if(round){
    const probe=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
    const dx=probe(surface(x0+.002,y0),surface(x0-.002,y0)),dy=probe(surface(x0,y0+.002),surface(x0,y0-.002));
    const auto=Math.max(ry*.75,Math.min(.50,rx*w*dx/(Math.max(1e-7,dy)*h)));
    ry=mix(ry,auto,round);rx*=mix(1,1.08,round);y0+=h*.015*round;
   }
   const {x,y,p}=fitted(x0,y0,w*rx,h*ry,compact?9:lod?12:18);
   const rr=(k,depth)=>ring(k,depth,p,x,y).map((q,i)=>{
    if(!flute)return q;
    const a=2*Math.PI*i/p.length;q.uv=[.5+.49*k*Math.cos(a),.5+.49*k*Math.sin(a)];return q;
   });
   if(flute){
    const fg=flute*.12;
    putGeo('reflectorFluted',[rr(1,d*.42),...(compact?[rr(.76,d*(.54+fg)),rr(.39,d*(.77+fg))]:[rr(.92,d*.43),rr(.79,d*(.54+fg)),rr(.58,d*(.68+fg)),rr(.39,d*(.77+fg))])]);
    putGeo('trim',[rr(.54,d*.65),rr(.47,d*.59),rr(.39,d*.60)]);
    putGeo('projector',[rr(.40,d*.581),rr(.29,d*.535),rr(.13,d*.506)],pt(x,y,d*.502));
   }else{
    putGeo('reflector',[rr(1,d*.65),rr(.82,d*.73),rr(.47,d*.80)],pt(x,y,d*.81));
    putGeo(front?'projector':'opticRed',[rr(.51,bright?d*.60:d*.64),rr(.29,d*.55)],pt(x,y,d*.53));
   }
  };
  if(!front&&opt.splitInnerRounds&&opt.housing==='dual-round'&&oLayout==='round-stack'){
   if(opt.secondaryLamp){
    // Inner lamp has an amber upper semicircle and a clear lower half.
    // Cut the passive optical lens and live masks on the same fitted rim.
    const inset=outline.map(([u,v])=>[mix(cx,u,.86),mix(cy,v,.86)]);
    for(const [keep,mat] of [[-1,side>0?'signalR':'signalL'],[1,'opticClear']]){
     const part=[],cut=cy+keep*.0018;
     for(let i=0;i<inset.length;i++){
      const a=inset[i],b=inset[(i+1)%inset.length],da=a[1]-cut,db=b[1]-cut;
      if(da*keep>=0)part.push(a);
      if((da*keep>=0)!==(db*keep>=0))part.push([mix(a[0],b[0],da/(da-db)),cut]);
     }
     if(part.length>=3)putGeo(mat,[ring(1,d*.44,part)],pt(cx,cy+keep*.11*h,d*.433));
    }
   }else{
    // Outboard bowl is a red brake field with an independent red running lip.
    putGeo('runningRed',[ring(.853,d*.44),ring(.72,d*.414),ring(.62,d*.432)]);
    putGeo('opticRed',[ring(.61,d*.479),ring(.39,d*.458)],pt(cx,cy,d*.454));
   }
  }else if(!front&&!opt.rearTriBars&&oLayout==='round-stack'){
   // A broad brake optic and independent red running ring sit behind
   // the outer glass. The small reverse/turn elements remain functional.
   putGeo('runningRed',[ring(.855,d*.425),ring(.705,d*.392),ring(.625,d*.41)]);
   putGeo('opticRed',[ring(.61,d*.49),ring(.48,d*.443),ring(.20,d*.456)],pt(cx,cy,d*.47));
   for(const [mat,sy] of [['opticClear',.264],[side>0?'signalR':'signalL',-.264]]){
    const e=fitted(cx,cy+sy*h,w*.067,h*.047,lod?8:10);
    putGeo(mat,[ring(1,d*.40,e.p,e.x,e.y)],pt(e.x,e.y,d*.395));
   }
  }
  const triBars=!front&&opt.rearTriBars>0;
  if(triBars){
   // Three individually molded red lenses in the factory recess. Leave
   // a lower strip for discreet independent reverse and turn optics.
   const arrow=opt.rearTriBars>1;
   const poly=(x,y,rx,ry)=>arrow?[[x+side*rx,y],[x-side*rx*.72,y-ry],[x-side*rx*.95,y-ry*.53],
    [x+side*rx*.002,y],[x-side*rx*.95,y+ry*.53],[x-side*rx*.72,y+ry]]:
    [[x-rx*.76,y-ry],[x+rx*.76,y-ry],[x+rx,y-ry*.84],[x+rx,y+ry*.84],
    [x+rx*.76,y+ry],[x-rx*.76,y+ry],[x-rx,y+ry*.84],[x-rx,y-ry*.84]];
   for(const n of [-1,0,1]){
    const x=cx+n*w*.247,y=cy-.048*h;
    let scale=1,q=poly(x,y,w*.103,h*.279);
    for(let i=0;i<8&&!q.every(([u,v])=>contains(outline,u,v));i++){
     scale*=.85;q=poly(x,y,w*.103*scale,h*.279*scale);
    }
    if(!q.every(([u,v])=>contains(outline,u,v)))continue;
    putGeo('trim',[ring(1,d*.58,q,arrow?x+side*w*.103*scale*.32:x,y),ring(.866,d*.51,q,arrow?x+side*w*.103*scale*.32:x,y)]);
    const px=arrow?x+side*w*.103*scale*.32:x;
    putGeo('runningRed',[ring(.866,d*.51,q,px,y),ring(.79,d*.417,q,px,y)]);
    putGeo('opticRed',[ring(.79,d*.417,q,px,y),ring(.64,d*.385,q,px,y)],pt(px,y,d*.375));
   }
   for(const [m,s] of [['opticClear',-1],[side>0?'signalR':'signalL',1]]){
    const p=fitted(cx+s*w*.18,cy+h*.33,w*.058,h*.042,8);
    putGeo(m,[ring(1,d*.52,p.p,p.x,p.y)],pt(p.x,p.y,d*.51));
   }
  }
  const bladeCount=!front&&oLayout==='factory-split'&&!triBars?opt.rearLightBlades||0:0;
  if(bladeCount){
   // An exposed light-bar array replaces the common outer lens. Every
   // upright bar is fitted inside the curvature-defined pocket; compact
   // models keep alternate lenses instead of baking directional glows.
   const count=compact?Math.min(13,bladeCount):bladeCount;
   const chart=outline.map(([x,y])=>[y,x]);
   for(let i=0;i<count;i++){
    const x=cx+side*w*(.65*((i+.5)/count-.5));
    const [low,high]=spanAt(chart,x);
    const height=Math.min(h*.400,(high-low)*.55);
    const half=w*.205/count;
    if(!Number.isFinite(height)||height<.014)continue;
    const y=mix(low,high,.49);
    const shape=(a,b)=>[[x-half,y+a*height],[x+half,y+a*height],[x+half,y+b*height],[x-half,y+b*height]];
    const run=shape(-.5,-.01),stop=shape(.015,.5);
    if(![...run,...stop].every(([a,b])=>contains(outline,a,b)))continue;
    putGeo('runningRed',[ring(1,d*.215,run,x,y)],pt(x,y-.255*height,d*.164));
    putGeo('opticRed',[ring(1,d*.215,stop,x,y)],pt(x,y+.254*height,d*.164));
   }
   for(const [i,m] of [['inner','opticClear'],['outer',side>0?'signalR':'signalL']]){
    const p=fitted(cx+side*w*(i==='inner'?-.24:.24),cy+h*.32,w*.041,h*.056,8);
    putGeo(m,[ring(1,d*.46,p.p,p.x,p.y)],pt(p.x,p.y,d*.45));
   }
  }
  if(oLayout==='factory-split'&&!triBars&&!bladeCount){
   // Inside the sealed housing, divide the lens into two shallow molded
   // sections, independently of its external profile and cavity.
   const clip=(pol,line,keep)=>{
    const out=[];
    for(let i=0;i<pol.length;i++){
     const a=pol[i],b=pol[(i+1)%pol.length],y=line(a),z=line(b),ai=y*keep>=0,bi=z*keep>=0;
     if(ai)out.push(a);
     if(ai!==bi){const t=y/(y-z);out.push(a.map((q,k)=>mix(q,b[k],t)));}
    }
    return out;
   };
   const plate=(poly,m,depth)=>{
    if(poly.length<3)return;
    const x=poly.reduce((p,q)=>p+q[0],0)/poly.length,y=poly.reduce((p,q)=>p+q[1],0)/poly.length;
    putGeo(m,[ring(1,depth+.004,poly,x,y),ring(.94,depth,poly,x,y)],pt(x,y,depth-.002));
   };
   const line=front?([x,y])=>(y-cy)+.20*(x-cx)*side+h*.17:([x,y])=>y-cy+(x-cx)*side*.13+h*(opt.silverUpper>0?opt.silverUpperSplit:.13);
   const zones=outline.map(([x,y])=>[mix(cx,x,.89),mix(cy,y,.88)]);
   if(front){
    const guide=num(opt.frontBentGuide,0);
    const outer=clip(zones,([x])=>(x-cx)*side+w*(guide?-.26:.12),1);
    plate(clip(outer,line,-1),side>0?'signalR':'signalL',d*.60);
    if(guide){
     // Trace the upper edge of the molded lens, folding down at the
     // inner tip. Keep the amber chamber independent of this insert.
     const sweep=zones.map(([x,y])=>[y,(x-cx)*side]);
     const [a,b]=sweep.reduce(([lo,hi],q)=>[Math.min(lo,q[1]),Math.max(hi,q[1])],[Infinity,-Infinity]);
     const n=compact?6:10,cols=Array.from({length:n},(_,i)=>{
      const t=i/(n-1),r=mix(a,b,mix(.12,.69,t)),[top,base]=spanAt(sweep,r),x=cx+side*r;
      const bend=.40*(1-t)**5,lower=edge=>mix(top,base,Math.min(.86,bend+edge));
      return [[x,lower(.116)],[x,lower(.116+.126*guide)]];
     });
     if(cols.flat().every(([x,y])=>Number.isFinite(x)&&Number.isFinite(y)&&contains(outline,x,y))){
      const dep=d*.287;
      for(let j=0;j<cols.length-1;j++){
       const [a,b]=cols[j],[c,e]=cols[j+1],path=[a,c,e,b];
       const center=path.reduce(([u,v],[x,y])=>[u+x*.25,v+y*.25],[0,0]);
       putGeo('guideMilk',[path.map(([x,y])=>pt(x,y,dep))],pt(...center,dep));
      }
     }
    }
    if(opt.tripleBowls){proj(-.30,.124,.36);proj(-.011,.124,.35,false);proj(.264,.114,.335,false);}
    else if(opt.flutedBowls){proj(-.34,.200,.38);proj(.072,.177,.358,false);}
    else{proj(-.21,.164,.315);proj(.165,.154,.29,false);}
   }else if(opt.rearGlassGuide){
    // Project a three-sided red running guide onto the same lens chart.
    // The tailgate carries no active reverse geometry with this layout.
    const n=compact?8:12,axis=zones.map(([x,y])=>[y,(x-cx)*side]);
    const [left,right]=axis.reduce(([lo,hi],[,x])=>[Math.min(lo,x),Math.max(hi,x)],[Infinity,-Infinity]);
    const cols=Array.from({length:n},(_,i)=>{
     const t=i/(n-1),r=mix(left,right,mix(.15,.86,t)),x=cx+side*r;
     const [upper,lower]=spanAt(axis,r),edge=Math.abs(2*t-1)**4;
     const y=mix(upper,lower,.755-edge*.526), thick=(lower-upper)*.085;
     return [[x,y-thick],[x,y+thick]];
    });
    plate(zones,'seamDark',d*.70);
    if(cols.flat().every(([x,y])=>Number.isFinite(x)&&Number.isFinite(y)&&contains(outline,x,y)))for(let j=0;j<cols.length-1;j++){
     const [a,b]=cols[j],[e,f]=cols[j+1],poly=[a,e,f,b];
     const mid=poly.reduce(([x,y],[u,v])=>[x+u*.25,y+v*.25],[0,0]);
     putGeo('runningRed',[poly.map(([x,y])=>pt(x,y,d*.305))],pt(...mid,d*.302));
    }
    for(const [mat,off] of [['opticRed',-.11],[side>0?'signalR':'signalL',.16]]){
     const q=fitted(cx+side*w*off,cy-h*.103,w*.114,h*.050,compact?8:12);
     putGeo(mat,[ring(1,d*.34,q.p,q.x,q.y)],pt(q.x,q.y,d*.336));
    }
   }else if(opt.rearUpperSplitBulbs){
    // One sealed quarter housing with a red stop/tail chamber below two
    // independent bulb chambers. Inboard backup and outboard direction
    // are recessed behind one clear cover; do not place another opaque
    // plate in front of either active chamber.
    const seam=([x,y])=>y-cy+(x-cx)*side*.064+h*.074;
    const divide=([x,y])=>(x-cx)*side+w*.054+(y-cy)*.052;
    const upper=clip(zones,q=>seam(q)+h*.012,-1);
    const lower=clip(zones,q=>seam(q)-h*.012,1);
    plate(lower,'opticRed',d*.58);
    const running=clip(lower,q=>seam(q)-h*.131,1);
    plate(running.map(([x,y])=>[mix(cx,x,.86),mix(cy+h*.24,y,.70)]),'runningRed',d*.455);
    plate(clip(upper,q=>divide(q)+w*.014,-1),'opticClear',d*.465);
    plate(clip(upper,q=>divide(q)-w*.014,1),side>0?'signalR':'signalL',d*.465);
   }else if(opt.rearCornerHook){
    const split=([x,y])=>y-cy+h*.017-(x-cx)*side*.06;
    const red=clip(zones,split,-1),clear=clip(zones,split,1);
    plate(red,'opticRed',d*.50);
    plate(clear,'opticSilver',d*.56);
    const belt=clip(clip(red,([x])=>(x-cx)*side-w*.128,1),([,y])=>y-cy+h*.26,1);
    plate(belt,'runningRed',d*.42);
    const t=fitted(cx+side*w*.195,cy+h*.17,w*.078,h*.068,compact?9:13);
    putGeo(side>0?'signalR':'signalL',[ring(1,d*.38,t.p,t.x,t.y),ring(.68,d*.34,t.p,t.x,t.y)],pt(t.x,t.y,d*.332));
   }else if(opt.rearSplitHook&&opt.rearLiftgateSplit){
    // Brake-only red cap, clear amber turn chamber, and a hooked red
    // guide sharing the running and stop states. Reverse is on the hatch.
    const x=([u])=>(u-cx)*side/w,y=([,v])=>(v-cy)/h;
    plate(clip(zones,q=>y(q)+.265+.27*x(q),-1),'opticRed',d*.49);
    const foot=clip(zones,q=>y(q)-.165+.16*x(q),1);
    const outer=clip(clip(zones,q=>x(q)+.40*y(q)-.155,1),q=>y(q)+.235+.27*x(q),1);
    plate(foot,'runningRed',d*.41);plate(clip(outer,q=>y(q)-.153+.16*x(q),-1),'runningRed',d*.41);
    const turn=clip(clip(clip(zones,q=>x(q)+.40*y(q)-.106,-1),q=>y(q)+.203+.24*x(q),1),q=>y(q)-.110+.16*x(q),-1);
    plate(turn,'opticSilver',d*.55);
    plate(turn.map(([u,v])=>[mix(cx-side*w*.14,u,.37),mix(cy,v,.50)]),side>0?'signalR':'signalL',d*.43);
   }else if(opt.rearInboardStrip){
    // The clear inboard return is part of the same quarter-lamp cutout.
    // It narrows toward the upper edge, separate from the red stop/tail.
    const edge=([x,y])=>(x-cx)*side+w*.205+(y-cy)*.032;
    const inner=clip(zones,edge,-1);
    const above=([,y])=>y-cy+h*.28,below=([,y])=>y-cy-h*.31;
    const clear=clip(clip(inner,above,1),below,-1);
    const gap=([,y])=>y-cy+h*.015;
    plate(clip(zones,edge,1),'opticRed',d*.49);
    plate(clip(inner,above,-1),'opticRed',d*.49);
    plate(clip(inner,below,1),'opticRed',d*.49);
    plate(clear,'opticSilver',d*.56);
    plate(clip(clear,q=>gap(q)+h*.055,-1),'opticClear',d*.39);
    plate(clip(clear,q=>gap(q)-h*.055,1),side>0?'signalR':'signalL',d*.39);
    const tail=fitted(cx+side*w*.075,cy+h*.087,w*.18,h*.213,compact?10:16);
    putGeo('runningRed',[ring(1,d*.43,tail.p,tail.x,tail.y),ring(.78,d*.38,tail.p,tail.x,tail.y)],pt(tail.x,tail.y,d*.37));
   }else if(opt.rearRoundClearStack){
    // The US lens uses red running fill at the trunk end, a red stop/tail
    // bowl at the outside and vertically stacked clear bulbs between them.
    const boundary=([x,y])=>(x-cx)*side+.074*(y-cy);
    const inner=clip(zones,q=>boundary(q)+w*.173,-1);
    const outer=clip(zones,q=>boundary(q)-w*.191,1);
    const silver=clip(clip(zones,q=>boundary(q)+w*.169,1),q=>boundary(q)-w*.188,-1);
    plate(inner,'runningRed',d*.52);
    plate(outer,'tail',d*.52);
    plate(silver,'opticSilver',d*.54);
    const optic=(xoff,yoff,rx,ry,colors)=>{
     const p=fitted(cx+side*w*xoff,cy+h*yoff,w*rx,h*ry,compact?10:16);
     const r=(k,dep)=>ring(k,dep,p.p,p.x,p.y);
     if(colors[1]){
      putGeo(colors[0],[r(1,d*.421),r(.79,d*.383),r(.65,d*.397)]);
      putGeo(colors[1],[r(.65,d*.397),r(.42,d*.369)],pt(p.x,p.y,d*.361));
     }else putGeo(colors[0],[r(1,d*.42),r(.77,d*.388)],pt(p.x,p.y,d*.374));
    };
    optic(.241,.018,.180,.32,['runningRed','opticRed']);
    optic(-.281,.071,.089,.187,['runningRed']);
    optic(-.026,-.138,.113,.102,['opticClear']);
    optic(-.021,.152,.117,.103,[side>0?'signalR':'signalL']);
   }else if(opt.rearLiftgateSplit&&opt.rearLiftgateRedQuarter){
    // Clear bulb behind the red quarter lens. The white backup stays
    // on the separate hatch aperture, not in the outer red assembly.
    plate(zones,'opticRed',d*.53);
    const turn=fitted(cx-side*w*.146,cy+h*.012,w*.205,h*.130,compact?10:15);
    const run=fitted(cx+side*w*.142,cy+h*.136,w*.214,h*.090,compact?10:15);
    const band=(p,mat)=>putGeo(mat,[ring(1,d*.42,p.p,p.x,p.y),
     ring(.74,d*.39,p.p,p.x,p.y)],pt(p.x,p.y,d*.385));
    band(turn,side>0?'rearSignalR':'rearSignalL');
    band(run,'runningRed');
   }else if(opt.rearLiftgateSplit){
    const level=opt.rearLiftgateLower?-1:1;
    const split=([x,y])=>(y-cy+(x-cx)*side*.085)*level+h*.105;
    plate(clip(zones,split,1),'opticRed',d*.53);
    const clear=clip(zones,split,-1);
    plate(clear,'opticSilver',d*.57);
    const t=fitted(cx-side*w*.165,cy-level*h*.224,w*.215,h*.097,compact?10:15);
    putGeo(side>0?'signalR':'signalL',[ring(1,d*.38,t.p,t.x,t.y),ring(.72,d*.34,t.p,t.x,t.y)],pt(t.x,t.y,d*.334));
   }else if(opt.rearDeckReverse){
    plate(zones,'opticRed',d*.56);
    const turn=fitted(cx-side*w*.245,cy+h*.137,w*.123,h*.217,compact?10:16);
    const red=fitted(cx+side*w*.153,cy-h*.024,w*.195,h*.292,compact?12:18);
    const rr=(k,dep)=>ring(k,dep,red.p,red.x,red.y);
    putGeo('runningRed',[rr(1,d*.44),rr(.74,d*.40),rr(.60,d*.417)]);
    const tt=(k,dep)=>ring(k,dep,turn.p,turn.x,turn.y);
    putGeo('reflector',[tt(1,d*.38),tt(.88,d*.36)]);
    putGeo(side>0?'signalR':'signalL',[tt(.87,d*.35),tt(.47,d*.31)],pt(turn.x,turn.y,d*.30));
   }else if(opt.rearRoundTriplet){
    // Three separately molded round chambers climb toward the outside.
    // The shared upper clear chamber is cut from the same outline, with
    // no painted or red plate behind it to occlude its function.
    const clear=([x,y])=>y-cy+h*.22+(x-cx)*side*.12;
    plate(clip(zones,clear,-1),'opticSilver',d*.57);
    for(const [off,mat] of [[-.12,'opticClear'],[.21,side>0?'signalR':'signalL']]){
     const p=fitted(cx+side*w*off,cy-h*.28,w*.11,h*.064,compact?9:14);
     putGeo(mat,[ring(1,d*.31,p.p,p.x,p.y)],pt(p.x,p.y,d*.303));
    }
    plate(clip(zones,clear,1),'seamDark',d*.66);
    for(const [xoff,yoff,rad] of [[.247,.009,.213],[-.013,.091,.178],[-.211,.231,.111]]){
     const delta=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
     const x=cx+side*w*xoff,y=cy+h*yoff,dx=delta(surface(x+.002,y),surface(x-.002,y)),dy=delta(surface(x,y+.002),surface(x,y-.002));
     const rx=Math.min(w*.154,w*rad*.78),ry=Math.min(h*.27,rx*dx/Math.max(1e-6,dy));
     const p=fitted(x,y,rx,ry,compact?11:17);
     const rr=(k,dep)=>ring(k,dep,p.p,p.x,p.y);
     putGeo('opticRed',[rr(1,d*.435),rr(.82,d*.341),rr(.65,d*.358)]);
     putGeo('runningRed',[rr(.65,d*.358),rr(.39,d*.368)],pt(p.x,p.y,d*.364));
    }
   }else{
    const redZone=clip(zones,q=>line(q)-.0009,1);
    if(opt.rearRoundReverse){
     // Period strip optics: a red base with a distinct inboard reverse
     // lens and amber outboard chamber fitted inside the shared aperture.
     plate(zones,'opticRed',d*.53);
     const amber=clip(zones,([x])=>(x-cx)*side-w*.284,1);
     plate(amber,side>0?'signalR':'signalL',d*.405);
     const r=fitted(cx-side*w*.32,cy+h*.010,w*mix(.063,.092,opt.rearRoundReverse),h*mix(.19,.30,opt.rearRoundReverse),compact?10:16);
     putGeo('opticClear',[ring(1,d*.335,r.p,r.x,r.y),ring(.84,d*.31,r.p,r.x,r.y)],pt(r.x,r.y,d*.306));
    }else if(opt.rearClearNotch){
     // A continuous red outer surround with a central clear strip that
     // terminates inside the lens. Use the same fitted shell; electrical
     // channels remain the separate original overlays.
     const splitX=([x])=>(x-cx)*side-w*mix(.09,.26,opt.rearClearNotch);
     const low=opt.rearLowRedTurn&&opt.rearClearNotchSplit;
     const splitY=([x,y])=>(y-cy)+(x-cx)*side*.08-(low?.235*h:0);
     const span=h*mix(low?.043:.087,low?.102:.218,opt.rearClearNotch);
     const inner=clip(zones,q=>splitX(q)+.0005,-1);
     const notch=clip(clip(inner,q=>splitY(q)+span,1),q=>splitY(q)-span,-1);
     plate(clip(zones,q=>splitX(q)-.0005,1),'opticRed',d*.46);
     plate(clip(inner,q=>splitY(q)+span+.0008,-1),'opticRed',d*.46);
     plate(clip(inner,q=>splitY(q)-span-.0008,1),'opticRed',d*.46);
     if(opt.rearClearNotchSplit&&notch.length>=3){
      const ranks=notch.map(([x])=>(x-cx)*side);
      const limit=mix(Math.min(...ranks),Math.max(...ranks),low?.30:.56);
      const divide=([x,y])=>(x-cx)*side-limit+.050*(y-cy);
      plate(clip(notch,q=>divide(q)+.0014,-1),'opticClear',d*.46);
      const turn=low?(side>0?'rearSignalR':'rearSignalL'):(side>0?'signalR':'signalL');
      plate(clip(notch,q=>divide(q)-.0014,1),turn,d*.46);
     }else plate(notch,'opticClear',d*.46);
    }else{
     plate(redZone,'opticRed',d*.46);
     plate(clip(zones,q=>line(q)+.0009,-1),opt.silverUpper>0?'opticSilver':'opticClear',d*.46);
    }
    if(opt.silverUpper>0&&!opt.rearClearNotch&&!opt.rearRoundReverse){
     const lens=fitted(cx-side*w*.09,cy-h*.225,w*.060,h*.066,lod?10:14),lr=(k,dep)=>ring(k,dep,lens.p,lens.x,lens.y);
     putGeo('opticClear',[lr(1,d*.414),lr(.77,d*.392)],pt(lens.x,lens.y,d*.389));
    }
    if(opt.rearCells&&redZone.length>2){
     const center=redZone.reduce(([x,y],p)=>[x+p[0]/redZone.length,y+p[1]/redZone.length],[0,0]);
     const rx0=w*.139,ry0=h*.16;
     for(const slot of [-1,1]){
      // Lens ribs stay inside the red chamber even on extreme swept housings.
      // Both optical functions remain behind the common transparent cover.
      let x=center[0]+side*w*slot*.157,y=center[1]+h*.025,rx=rx0,ry=ry0,poly;
      for(let i=0;i<9;i++){
       poly=ellipse(x,y,rx,ry,compact?10:lod?14:22);
       if(poly.every(p=>contains(redZone,p[0],p[1])))break;
       rx*=.86;ry*=.86;x=mix(center[0],x,.91);y=mix(center[1],y,.93);
      }
      if(rx<rx0*.39||!poly.every(p=>contains(redZone,p[0],p[1])))continue;
      const rr=(k,dep)=>ring(k,dep,poly,x,y);
      putGeo('opticRed',[rr(1,d*.413),rr(.79,d*.306),rr(.57,d*.327)]);
      putGeo('runningRed',[rr(.57,d*.327),rr(.44,d*.343)],pt(x,y,d*.378));
     }
    }else{
     const t=fitted(cx+side*w*.12,cy+h*.19,w*.24,h*.106,lod?12:16);
     putGeo('runningRed',[ring(1,d*.40,t.p,t.x,t.y),ring(.87,d*.36,t.p,t.x,t.y)],pt(t.x,t.y,d*.35));
    }
   }
  }
  if(!triBars&&oLayout==='projector')proj(0,.23,.29);
  if(!triBars&&oLayout==='twin'){proj(-.19,.159,front?.289:.255);proj(.17,.135,front?.268:.227,false);}
  if(!triBars&&oLayout==='mixed')proj(-.14,.16,.227);
  if(!triBars&&oLayout!=='round-stack'&&(oLayout==='led'||oLayout==='mixed'||opt.modules>0)){
   const count=opt.modules||5,spacing=(.42+.26*(opt.spacing??.5))/Math.max(count-1,1);
   for(let i=0;i<count;i++){
    const along=count===1?0:(i-(count-1)*.5)*spacing;
    const {x,y,p:poly}=fitted(cx+side*w*(oLayout==='mixed'?(.13+along*.48):along),cy+(oLayout==='mixed'?.02:-.015)*h,w*Math.min(.037,.19/count),h*.105,lod?6:8);
    putGeo(front?'head':'opticRed',[ring(1,d*.66,poly,x,y),ring(.72,d*.50,poly,x,y)],pt(x,y,d*.48));
   }
  }
  if(!triBars&&kind==='lamp'&&oLayout!=='factory-split'&&oLayout!=='round-stack'){
   const {x,y,p}=fitted(cx+side*w*(oLayout==='twin'?.34:.303),cy+h*.223,w*.058,h*.058,10);
   putGeo(front?(side>0?'signalR':'signalL'):'opticClear',[ring(1,d*.68,p,x,y),ring(.78,d*.54,p,x,y)],pt(x,y,d*.52));
   if(!front){
    const m=fitted(cx-side*w*.23,cy-h*.25,w*.086,h*.072,10);
    putGeo(side>0?'signalR':'signalL',[ring(1,d*.60,m.p,m.x,m.y),ring(.74,d*.48,m.p,m.x,m.y)],pt(m.x,m.y,d*.48));
   }
  }
  // Convex lens follows parametric fascia wrap, with independent radial
  // center curvature; default is recessed and never a solid white face.
  if(!triBars&&!front&&oLayout!=='factory-split'&&oLayout!=='round-stack'){
   const strip=fitted(cx,cy+h*.24,w*.31,h*.072,lod?10:14);
   putGeo('runningRed',[ring(1,d*.37,strip.p,strip.x,strip.y),ring(.87,d*.34,strip.p,strip.x,strip.y)],pt(strip.x,strip.y,d*.34));
  }
  if(front&&kind==='lamp'&&opt.headlampBrow>0&&opt.housing==='dual-round'){
   // A closed-position cosmetic eyelid shares the actual aperture rim.
   // An inward gap stays visible above the glass; no covering the beam
   // anchor or altering the electrical roles of either bowl.
   const low=Math.min(...outline.map(q=>q[1])),high=Math.max(...outline.map(q=>q[1]));
   const y0=low+opt.headlampBrow*(high-low),poly=[];
   for(let i=0;i<outline.length;i++){
    const a=outline[i],b=outline[(i+1)%outline.length];
    if(a[1]<=y0)poly.push(a);
    if((a[1]<y0)!==(b[1]<y0))poly.push([mix(a[0],b[0],(y0-a[1])/(b[1]-a[1])),y0]);
   }
   if(poly.length>=3){
    const x=poly.reduce((v,q)=>v+q[0],0)/poly.length,y=poly.reduce((v,q)=>v+q[1],0)/poly.length;
    const brow=makeMesh([ring(.982,.0018,poly,x,y),ring(.94,.0004,poly,x,y)],sign,{disk:pt(x,y,.0004)});
    if(brow)put(a.component,'paint',brow);
   }
  }
  const coverOuter=mix(.010,.017,num(opt.curvature,.5))-maxProtrusion*.010;
  const convex=mix(.002,.012,num(opt.convexity,.5));
  const coverCenter=coverOuter-convex;
  if(!bladeCount)putGeo('opticCover',[ring(.925,coverOuter),...(compact?[ring(.48,coverOuter-convex*.76)]:[ring(.68,coverOuter-convex*.53),ring(.31,coverOuter-convex*.89)])],pt(cx,cy,coverCenter));
  if(kind==='lamp')mount(oLayout,d);
 }
 for(const {component,material,geos} of batches.values())put(component,material,together(geos));
 return {mounts,issues};
}
