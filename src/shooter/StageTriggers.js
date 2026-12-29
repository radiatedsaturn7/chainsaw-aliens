// Runtime controls never change the saved mission or carry into a new mission.
export function normalizeStageControl(value={}){
 const action=['time-scale','rail-speed','finish'].includes(value.action)?value.action:'time-scale';
 const number=Number(value.value),fallback=action==='rail-speed'?24:1;
 return {action,value:Number.isFinite(number)?Math.max(action==='rail-speed'?1:.1,Math.min(action==='rail-speed'?160:4,number)):fallback};
}
export function applyStageControl(sim,value){
 const control=normalizeStageControl(value);
 if(control.action==='finish')sim.status='won';
 else if(control.action==='rail-speed')sim.railSpeed=control.value;
 else sim.timeScale=control.value;
}
