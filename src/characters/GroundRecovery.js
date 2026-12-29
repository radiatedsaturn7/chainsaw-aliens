export const GROUND_RECOVERY_DURATION=1.1;
const knots=[
 // progress, pelvis height above floor, body pitch, left foot Z, right foot Z,
 // carrying wrist height/Z, supporting wrist height/Z.
 [0,.90,0,.23,-.23,.97,.22,1.1,.3],
 [.18,.23,-1.3,.65,.80,.36,.43,.10,-.28],
 [.40,.20,-.70,.48,.65,.48,.50,.10,-.40],
 [.65,.59,.28,.38,-.25,.68,.48,.34,.22],
 [.85,.82,.12,.23,-.23,.88,.30,.83,.32],
 [1,.90,0,.23,-.23,.97,.22,1.1,.3]
];
export function sampleGroundRecovery(progress){
 const t=Math.max(0,Math.min(1,Number(progress)||0)),index=Math.max(1,knots.findIndex(k=>k[0]>=t)),a=knots[index-1],b=knots[index],u=(t-a[0])/(b[0]-a[0]),w=u*u*(3-2*u),v=a.slice(1).map((value,i)=>value+(b[i+1]-value)*w);
 return {hip:v[0],pitch:v[1],leftFoot:v[2],rightFoot:v[3],rightHandY:v[4],rightHandZ:v[5],leftHandY:v[6],leftHandZ:v[7]};
}
