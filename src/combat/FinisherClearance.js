import {sampleFinisher} from './CombatChoreography.js';
const paths=new WeakMap();
function pathFor(clip){
 // Editor changes invalidate geometry; obstacle results are never cached.
 const signature=JSON.stringify([clip.duration,clip.frames]);
 const cached=paths.get(clip);if(cached?.signature===signature)return cached.points;
 const pointAt=time=>{const pose=sampleFinisher(clip.id,time),px=pose.travel*85;return [px,px+pose.enemy[0]*85,-Math.max(0,pose.enemy[1])*85];};
 let previous=pointAt(0);const points=[previous],samples=Math.ceil(clip.duration*30);
 for(let i=1;i<=samples;i++){
  const next=pointAt(clip.duration*i/samples),steps=Math.max(1,Math.ceil(Math.max(Math.abs(next[0]-previous[0]),Math.hypot(next[1]-previous[1],next[2]-previous[2]))/4));
  for(let j=1;j<=steps;j++){
   const t=j/steps,point=previous.map((v,k)=>v+(next[k]-v)*t),last=points.at(-1);
   if(point.some((v,k)=>v!==last[k]))points.push(point);
  }
  previous=next;
 }
 paths.set(clip,{signature,points});return points;
}
// Sample actual runtime motion and sweep displacements at no more than4px.
export function finisherPathClear(game,enemy,clip){
 const p=game.player;let lastPX,lastEX,lastEY;
 for(const [playerX,enemyX,enemyY]of pathFor(clip)){
  const px=p.x+p.facing*playerX,ex=p.x+p.facing*enemyX,ey=enemy.y+enemyY;
  if(px!==lastPX&&game.isPlayerPositionClear?.(px,p.y)===false)return false;
  if((ex!==lastEX||ey!==lastEY)&&game.isEnemyPositionClear?.(enemy,ex,ey)===false)return false;
  lastPX=px;lastEX=ex;lastEY=ey;
 }
 return true;
}
// Recheck current terrain for the displacement about to be committed. Death
// motion owns the target after impact, so only Rob is checked during recovery.
export function finisherStepClear(game,enemy,to,{checkEnemy=true,floorY=enemy.y}={}){
 const p=game.player,from={px:p.x,py:p.y,ex:enemy.x,ey:Math.min(enemy.y,floorY)};
 const next={...to,ey:Math.min(to.ey,floorY)};
 const distance=Math.max(Math.hypot(next.px-from.px,next.py-from.py),checkEnemy?Math.hypot(next.ex-from.ex,next.ey-from.ey):0),steps=Math.max(1,Math.ceil(distance/4));
 for(let i=0;i<=steps;i++){
  const t=i/steps;
  if(game.isPlayerPositionClear?.(from.px+(next.px-from.px)*t,from.py+(next.py-from.py)*t)===false)return false;
  if(checkEnemy&&game.isEnemyPositionClear?.(enemy,from.ex+(next.ex-from.ex)*t,from.ey+(next.ey-from.ey)*t)===false)return false;
 }
 return true;
}
