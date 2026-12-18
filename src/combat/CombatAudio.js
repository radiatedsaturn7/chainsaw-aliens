import {combatEnemyKind,finisherById} from './CombatChoreography.js';
const voices=new WeakMap();
export function tickZombieVoice(game,enemy,dt,random=Math.random){
 const kind=enemy.combatDeath?.kind||combatEnemyKind(enemy);
 if(kind!=='husk'&&kind!=='husk-fast')return;
 let state=voices.get(enemy);
 if(!state){state={wait:.6+random()*3,dead:false};voices.set(enemy,state);}
 const dx=enemy.x-game.player.x,dy=enemy.y-game.player.y,distance=Math.hypot(dx,dy);
 const options={gain:Math.max(0,1-distance/700)**2,pan:Math.max(-1,Math.min(1,dx/450))};
 if(enemy.dead){
  if(!state.dead&&distance<700)game.audio?.zombieMoan?.({...options,death:true});
  state.dead=true;return;
 }
 if(state.dead){state.dead=false;state.wait=1+random()*3;}
 state.wait-=Math.max(0,dt);
 if(state.wait<=0){
  state.wait=4+random()*5;
  if(distance<700&&!enemy.finisherLocked)game.audio?.zombieMoan?.(options);
 }
}
// Keep the engine alive throughout choreography, including follow-through after
// the victim's death. Cutting pressure modulates RPM without restarting the loop.
const cuttingStarts={'gut-rise':.28,'impale-snap-boot':.3,'own-arm':.42,'sweep-impale':1.86,'rising-uppercut':.24,carry:.35,'slow-split':.18,'chin-stomp':1.4,'shoulder-throw':.16,'punch-decap':1.22,'diagonal-split':.45,'vertical-split':.5,'lift-split':.35,'overhead-slash':.45,'stuck-boot':.4,'eye-poke':2.2,'throw-kick-retrieve':.38};
export function finisherSawIntensity(finisher){
 if(!finisher)return null;
 const clip=finisherById(finisher.id),t=finisher.time,start=cuttingStarts[finisher.id];
 if(!clip||t>=clip.duration)return null;
 if(finisher.id==='rock-paper-scissors'&&t>=.72&&t<4.05)return 0;
 return start!==undefined&&t>=start&&t<=(['carry','slow-split','chin-stomp','punch-decap','diagonal-split','vertical-split','lift-split','overhead-slash','eye-poke','throw-kick-retrieve'].includes(finisher.id)?clip.releaseAt:clip.impact+.18) ? .88+.1*Math.sin(t*23) : .28;
}
