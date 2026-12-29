export const EQUIPMENT_SOCKETS=['wrist_R','wrist_L','spine03','root'];
export const WEAPON_MODES=['chainsaw','flamethrower','ignitir'];
const vector=(v,f)=>f.map((n,i)=>Number.isFinite(Number(v?.[i]))?Number(v[i]):n);
export function normalizeHeldItem(value){
 if(!value)return null;
 return {family:['flame-saw','ignitir','custom'].includes(value.family)?value.family:'custom',modes:[...new Set((value.modes||[]).filter(m=>WEAPON_MODES.includes(m)))],
  grip:vector(value.grip,[0,0,0]),rotation:vector(value.rotation,[0,0,0]),muzzle:vector(value.muzzle,[0,0,.65])};
}
export function normalizeActorEquipment(value){
 return (Array.isArray(value)?value:[]).filter(v=>typeof v?.itemRef==='string'&&v.itemRef.trim()).map((v,i)=>({id:String(v.id||'held-'+i),itemRef:v.itemRef.trim(),socket:EQUIPMENT_SOCKETS.includes(v.socket)?v.socket:'wrist_R',position:vector(v.position,[0,0,0]),rotation:vector(v.rotation,[0,0,0]),scale:vector(v.scale,[1,1,1]).map(n=>Math.max(.01,Math.min(10,n))),modes:[...new Set((v.modes||WEAPON_MODES).filter(m=>WEAPON_MODES.includes(m)))]}));
}
export const DEFAULT_ACTOR_EQUIPMENT=Object.freeze([
 {id:'flame-saw',itemRef:'Flame Saw',socket:'wrist_R',position:[0,0,0],rotation:[0,0,0],scale:[1,1,1],modes:['chainsaw','flamethrower']},
 {id:'ignitir',itemRef:'Ignitir',socket:'wrist_R',position:[0,0,0],rotation:[0,0,0],scale:[1,1,1],modes:['ignitir']}
]);
