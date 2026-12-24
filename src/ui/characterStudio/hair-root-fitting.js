import {nearestSurface} from './surface-fitting.js';
// Fits authored roots to the current scalp without replacing their downstream shape.
export function fitHairRoots(guides,anatomy,{clearance=.0018,transition=.4,radius=.04}={}){
 if(!Number.isFinite(clearance)||clearance<0||clearance>.01||!Number.isFinite(transition)||transition<=0||transition>1)throw Error('Invalid root fitting clearance / transition');
 const query=nearestSurface(anatomy);let fitted=0,maxMove=0;
 for(const guide of guides){const old=guide.controlPoints[0],hit=query(old,radius);if(!hit)continue;const delta=hit.point.map((v,k)=>v+hit.normal[k]*clearance-old[k]);maxMove=Math.max(maxMove,Math.hypot(...delta));
  guide.controlPoints=guide.controlPoints.map((p,i)=>{const t=Math.min(1,i/(guide.controlPoints.length-1)/transition),w=1-t*t*(3-2*t);return p.map((v,k)=>v+delta[k]*w);});
  const tangent=guide.rootTangent,length=Math.hypot(...tangent),dot=tangent.reduce((s,v,k)=>s+v*hit.normal[k],0),flat=tangent.map((v,k)=>v-dot*hit.normal[k]),norm=Math.hypot(...flat);
  if(norm>1e-8)guide.rootTangent=flat.map(v=>v/norm*length);
  guide.rootOrientation=hit.normal.slice();guide.root=guide.controlPoints[0].slice();fitted++;
 }
 return {fitted,maxMoveMm:maxMove*1000};
}
