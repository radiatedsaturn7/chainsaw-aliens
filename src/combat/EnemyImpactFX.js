// Gameplay impacts describe the struck body, never an abstract damage cross.
export function enemyImpactKind(enemy){
 if(enemy?.creatureState?.physical===false)return null;
 const id=enemy?.creatureId,anatomy=enemy?.creatureDefinition?.anatomy;
 const ref=enemy?.currentState?.animation?.model?.ref||enemy?.modelRef||enemy?.type||'';
 if(anatomy==='machine'||id==='display'||/couchrobot|robot/.test(ref))return 'metal-sparks';
 return 'green-blood';
}
export function spawnEnemyImpact(game,enemy,{damage,death=false}={}){
 const type=enemyImpactKind(enemy);if(!type||damage===0)return false;
 if(death){if(enemy.impactDeathPlayed)return false;enemy.impactDeathPlayed=true;
  if(type==='metal-sparks')game.spawnEffect?.('robot-breakdown',enemy.x,enemy.y,{owner:enemy,onBurst:()=>game.audio?.creatureCue?.(enemy.creatureId||'couchrobot','robot-burst',{gain:.5,pan:Math.max(-1,Math.min(1,(enemy.x-(game.player?.x??enemy.x))/450))})});
  if(type==='metal-sparks'&&!enemy.creatureState)game.audio?.creatureCue?.('couchrobot','defeated',{gain:.65});
 }
 const point=enemy.lastDamagePoint||enemy;
 game.spawnEffect?.(type,point.x,point.y,{death,direction:Math.sign(enemy.x-(game.player?.x??enemy.x))||1});
 return true;
}
