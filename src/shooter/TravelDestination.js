// Shared serializable destinations for mixed-mode adventures.
export const TRAVEL_TYPES=['continue','return-to-origin','return-to-ship','shooter','race','level','menu'];
export function normalizeTravelDestination(value={}){
  const s=value&&typeof value==='object'?value:{};
  const ref=key=>typeof s[key]==='string'?s[key].trim().slice(0,160):'';
  const coordinate=key=>s[key]!==null&&s[key]!==''&&Number.isFinite(Number(s[key]))?Math.floor(Number(s[key])):null;
  return {type:TRAVEL_TYPES.includes(s.type)?s.type:'return-to-origin',targetShooter:ref('targetShooter'),targetRace:ref('targetRace'),targetLevel:ref('targetLevel'),menuRef:ref('menuRef'),menuScreen:ref('menuScreen')||'world-map',cutsceneRef:ref('cutsceneRef'),carRef:ref('carRef'),spawnX:coordinate('spawnX'),spawnY:coordinate('spawnY')};
}
export function captureFlightEquipment(sim){return {shipRef:sim.level.shipRef,health:sim.player.health,upgrades:structuredClone(sim.ship.upgrades),power:structuredClone(sim.power),score:sim.score};}
export function restoreFlightEquipment(sim,equipment){
  if(!equipment||equipment.shipRef!==sim.level.shipRef)return false;
  sim.player.health=Math.min(sim.ship.health,Math.max(1,equipment.health));sim.ship.upgrades=structuredClone(equipment.upgrades);
  sim.power=structuredClone(equipment.power);sim.power.history=[];sim.power.drones=[];sim.score=equipment.score;return true;
}

export function normalizeShooterEnvironment(value={}){
  return {type:['level','race'].includes(value?.type)?value.type:'preset',ref:typeof value?.ref==='string'?value.ref.trim():'',scale:Math.max(.1,Math.min(4,Number(value?.scale)||1))};
}
