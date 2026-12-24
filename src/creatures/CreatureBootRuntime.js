import {getBuiltInActorBodyPoint} from '../entities/BuiltInActorVisuals.js';
import {creatureSocketPoint} from './CreatureContacts.js';
import {planCreatureBootContact,creatureBootWorldPathClear} from './CreatureBootContact.js';
const impactPlayer=p=>Object.assign(Object.create(Object.getPrototypeOf(p)),p,{combatAnimation:{id:'boot',time:.23}});
export function planGroundedCreatureBoot(game,enemy){
 if(!['scroller','display'].includes(enemy?.creatureId)||!enemy.inspectionModel?.validatedFinishers?.includes('boot'))return null;
 // Recovery retains the preceding attack id until it ends; its damage window is closed.
 const p=game.player;if(enemy.facing!==-p.facing||(enemy.creatureState.attack&&enemy.creatureState.phase!=='recovery')||!['idle','recovery','stagger'].includes(enemy.creatureState.phase))return null;
 const abdomen=creatureSocketPoint(enemy.inspectionModel,enemy.getModelSceneVisual(),enemy.interactionSockets.abdomen);
 const foot=getBuiltInActorBodyPoint(impactPlayer(p),'foot_R');
 const plan=planCreatureBootContact({foot,abdomen,facing:p.facing});
 return plan&&creatureBootWorldPathClear(plan,game)?{...plan,enemyX:enemy.x,enemyY:enemy.y}:null;
}
export function groundedCreatureBootContact(game,enemy){
 const foot=getBuiltInActorBodyPoint(impactPlayer(game.player),'foot_R'),abdomen=creatureSocketPoint(enemy.inspectionModel,enemy.getModelSceneVisual(),enemy.interactionSockets.abdomen);
 return !!foot&&!!abdomen&&Math.hypot(foot.x-abdomen.x,foot.y-abdomen.y)<=3;
}
// Grounded kick impulse: stop on any obstruction, never tunnel through a wall.
// The existing collapse supplies vertical body motion and the settled pose.
export function beginCreatureBootKnockback(enemy,direction){
 if(['scroller','display'].includes(enemy.creatureId)&&enemy.dead&&enemy.creatureState.neutralized&&Number.isFinite(direction)&&direction!==0)enemy.creatureBootKnockback={velocity:Math.sign(direction)*140};
}
export function tickCreatureBootKnockback(enemy,dt,context){
 const motion=enemy.creatureBootKnockback;if(!motion||!Number.isFinite(dt)||dt<=0)return;
 if(typeof context?.creaturePositionClear!=='function'){delete enemy.creatureBootKnockback;return;}
 const time=Math.min(dt,.1),decay=Math.exp(-5*time),distance=motion.velocity*(1-decay)/5,steps=Math.max(1,Math.ceil(Math.abs(distance))),dx=distance/steps;
 for(let i=0;i<steps;i++){
  if(!context.creaturePositionClear(enemy,enemy.x+dx,enemy.y)||context.creaturePositionClear(enemy,enemy.x+dx,enemy.y+2)){delete enemy.creatureBootKnockback;enemy.persist?.();return;}
  enemy.x+=dx;
 }
 motion.velocity*=decay;
 if(Math.abs(motion.velocity)<1){delete enemy.creatureBootKnockback;enemy.persist?.();}
}
