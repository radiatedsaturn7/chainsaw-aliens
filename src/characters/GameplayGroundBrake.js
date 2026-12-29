// Ground motion only: a planted braking beat is not an indefinite
// animation state. Preserve the stop-to-idle behavior, but let a slower
// sustained run/walk resume its real stride instead of sliding on fixed feet.
const brakeFrom=['run','dragRun','dash'];
const brakeGround=['idle','walk','run','dragRun'];
export const BRAKE_BEAT_SECONDS=.26;
export const BRAKE_SETTLED_SECONDS=.12;
const clear=()=>({braking:false,brakeUntil:0,brakeLastSlowAt:null});
export function stepGroundBrake(previous,locomotion,speed,time,lastTime){
 const priorSpeed=Number(previous.lastSpeed)||0;
 if(!brakeGround.includes(locomotion)||speed>priorSpeed+8)return clear();
 const dt=Number.isFinite(lastTime)&&time>lastTime?Math.min(.1,time-lastTime):1/60;
 // Roughly 100 screen units/second² rather than an arbitrary two-unit
 // difference between frames. Ignore tiny numerical speed fluctuations.
 const slowing=priorSpeed-speed>Math.max(.75,100*dt);
 let braking=previous.braking===true,brakeUntil=previous.brakeUntil||0,
  brakeLastSlowAt=previous.brakeLastSlowAt??time;
 const starts=brakeFrom.includes(previous.lastLocomotion)&&((priorSpeed>100&&slowing)||locomotion==='idle');
 if(starts&&!braking){braking=true;brakeUntil=time+BRAKE_BEAT_SECONDS;brakeLastSlowAt=time;}
 if(braking&&slowing)brakeLastSlowAt=time;
 if(braking&&time>=brakeUntil&&(locomotion==='idle'||time-brakeLastSlowAt>=BRAKE_SETTLED_SECONDS))return clear();
 return {braking,brakeUntil,brakeLastSlowAt};
}
