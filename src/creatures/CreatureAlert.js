// Authored calls alert existing creatures; they neither spawn enemies nor grant
// knowledge of the player's position. Investigation uses normal terrain movement.
export function alertNearbyCreatures(source,enemies,range,context={}){
 if(source.dead||source.creatureState?.neutralized||![source.x,source.y,range].every(Number.isFinite)||range<=0)return 0;
 let alerted=0;
 for(const enemy of enemies||[]){
  const state=enemy.creatureState;
  if(enemy===source||enemy.dead||!state?.physical||state.neutralized||Math.hypot(enemy.x-source.x,enemy.y-source.y)>range)continue;
  const end=context.clipCreatureBeam?.({x:source.x,y:source.y},{x:enemy.x,y:enemy.y});
  if(end&&Math.hypot(end.x-enemy.x,end.y-enemy.y)>.1)continue;
  enemy.disturbance=Math.max(enemy.disturbance||0,1);
  state.noiseMemory=Math.max(state.noiseMemory||0,3);state.noisePosition={x:source.x,y:source.y};alerted++;
 }
 return alerted;
}
