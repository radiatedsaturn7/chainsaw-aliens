import * as T from '../vendorBridge/three.js';
export const TRACK_RADIUS=.22,TRACK_STRAIGHT=.8,TRACK_LENGTH=2*TRACK_STRAIGHT+2*Math.PI*TRACK_RADIUS,TRACK_LINKS=24;
export function trackPoint(distance){
 let d=((distance%TRACK_LENGTH)+TRACK_LENGTH)%TRACK_LENGTH;
 if(d<TRACK_STRAIGHT)return {y:.25+TRACK_RADIUS,z:-.4+d,angle:0};d-=TRACK_STRAIGHT;
 if(d<Math.PI*TRACK_RADIUS){const a=d/TRACK_RADIUS;return {y:.25+TRACK_RADIUS*Math.cos(a),z:.4+TRACK_RADIUS*Math.sin(a),angle:a};}d-=Math.PI*TRACK_RADIUS;
 if(d<TRACK_STRAIGHT)return {y:.25-TRACK_RADIUS,z:.4-d,angle:Math.PI};d-=TRACK_STRAIGHT;
 const a=Math.PI+d/TRACK_RADIUS;return {y:.25+TRACK_RADIUS*Math.cos(a),z:-.4+TRACK_RADIUS*Math.sin(a),angle:a};
}
// Loss of tension affects the unsupported upper span, not floor contact or
// wheel wrap. The slope rotates each shoe to follow the sagging belt.
export function damagedTrackPoint(distance,damage=0){
 const p=trackPoint(distance),wear=Math.max(0,Math.min(1,damage));
 if(p.angle===0&&Math.abs(p.z)<.34){
  const u=(p.z+.34)/.68,depth=.045*wear;
  return {...p,y:p.y-depth*Math.sin(Math.PI*u)**2,angle:Math.atan(depth*Math.PI/.68*Math.sin(2*Math.PI*u))};
 }
 return p;
}
export function sculptExtinguisherTracks({joint,sweep,section:S,rod:R,detail}){
 for(const side of [-1,1]){
  for(let n=0;n<2;n++){
   const name='wheel'+(side<0?'L':'R')+n,z=n?.4:-.4; joint(name,[side*.55,.25,z],'body');
   R([side*.55-.10,.25,z],[side*.55+.10,.25,z],.21,'rubber',name,'joints');
   R([side*.55-.115,.25,z],[side*.55+.115,.25,z],.10,'steel',name,'joints');
  }
  for(let i=0;i<TRACK_LINKS;i++){
   const p=trackPoint(i*TRACK_LENGTH/TRACK_LINKS),name='tread'+(side<0?'L':'R')+i,x=side*.55;joint(name,[x,p.y,p.z],'body');
   const length=TRACK_LENGTH/TRACK_LINKS*.90;
   const ring=(z,w,h)=>({...S([x,p.y-Math.sin(p.angle)*z,p.z+Math.cos(p.angle)*z],[w,h],.35),tangent:[0,-Math.sin(p.angle),Math.cos(p.angle)]});
   // Distant shoes keep the same belt path and individual joints,
   // but omit the narrow bevel rings.
   const rings=detail<=6?[ring(-length/2,.14,.021),ring(length/2,.14,.021)]:[ring(-length/2,.12,.021),ring(-length*.35,.14,.027),ring(length*.35,.14,.027),ring(length/2,.12,.021)];
   sweep('steel',rings,name,'joints',6);
  }
 }
}
export function applyCreatureTrackPose(model,result,distance,damage=0,turnDistance=0){
 for(const joint of model.joints){
  const match=/^tread([LR])(\d+)$/.exec(joint.name);if(!match)continue;
  const index=Number(match[2]),sideDistance=distance+(match[1]==='L'?-turnDistance:turnDistance),before=trackPoint(index*TRACK_LENGTH/TRACK_LINKS),after=damagedTrackPoint(index*TRACK_LENGTH/TRACK_LINKS+sideDistance,damage);
  result[joint.id]={...result[joint.id],position:[joint.position[0],joint.position[1]+after.y-before.y,joint.position[2]+after.z-before.z],rotation:new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),after.angle-before.angle).toArray()};
 }
 return result;
}
