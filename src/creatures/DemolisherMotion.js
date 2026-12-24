export const demolisherGroundContactFraction=id=>id==='overhead-impact'?.8:id==='stomp'?.65:null;
// Authored mechanical poses: counterweight compression, suspended-ball travel
// and the lifted stomp foot. Times are tied to the combat window boundaries.
export function demolisherAttackKnots(attack){
 const a=attack.anticipation,b=a+attack.active,d=b+attack.recovery;
 // [time, compression, pendulum pitch, pendulum roll, right-foot lift]
 if(attack.id==='stomp')return [[0,0,0,0,0],[a*.7,0,.06,0,.48],[a,0,.08,0,.48],[a+attack.active*.65,.65,-.08,0,0],[b,.35,.04,0,0],[b+attack.recovery*.35,.1,-.03,0,0],[d,0,0,0,0]];
 if(attack.id==='overhead-impact')return [[0,0,0,0,0],[a*.7,0,1.15,0,0],[a,0,1.2,0,0],[a+attack.active*.8,1,-1.3,0,0],[b,.97,-1.22,0,0],[b+attack.recovery*.28,.72,-.55,0,0],[b+attack.recovery*.72,.12,.12,0,0],[d,0,0,0,0]];
 if(attack.id==='pendulum')return [[0,0,0,0,0],[a*.8,0,.95,0,0],[a,.16,.65,0,0],[a+attack.active*.42,1,-1.35,0,0],[b,.7,-.7,0,0],[b+attack.recovery*.32,.35,.38,0,0],[b+attack.recovery*.7,.08,-.16,0,0],[d,0,0,0,0]];
 return [[0,0,0,0,0],[a*.75,0,.54,-.6,0],[a,0,0,-.45,0],[a+attack.active*.5,1,-1.35,.16,0],[b,.65,-.88,.62,0],[b+attack.recovery*.4,.25,.18,-.12,0],[d,0,0,0,0]];
}
export function sampleDemolisherAttack(attack,time){
 const knots=demolisherAttackKnots(attack),t=Math.max(0,Math.min(knots.at(-1)[0],time));
 const i=Math.max(1,knots.findIndex(k=>k[0]>=t)),a=knots[i-1],b=knots[i],u=(t-a[0])/(b[0]-a[0]),ease=u*u*(3-2*u);
 const values=a.slice(1).map((v,j)=>v+(b[j+1]-v)*ease),stomp=attack.id==='stomp';
 return {bodyPitch:values[0]*(stomp?.12:1.3),drop:stomp?values[0]*.05:values[0],ballPitch:values[1],ballRoll:values[2],footLift:values[3]};
}
