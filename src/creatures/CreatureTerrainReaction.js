import {beginCreatureReaction} from '../characters/CreatureReactions.js';
// React to the supporting surface disappearing, not to cosmetic debris nearby.
// Gravity, landing and player input remain owned by the ordinary player update.
export function reactToCreatureFloorLoss(game,removed){
 const p=game.player,w=game.world;
 if(!p||!p.onGround||p.dead||p.combatAnimation||p.creatureRestraint||p.creatureReaction||!Array.isArray(removed)||!removed.length)return false;
 const size=w?.tileSize,half=(p.width||22)/2,feet=p.y+(p.height||34)/2;
 if(!Number.isFinite(size)||size<=0||!Number.isFinite(feet))return false;
 const left=p.x-half+.01,right=p.x+half-.01;
 if(!removed.some(t=>Math.abs(t.y*size-feet)<=3&&left<(t.x+1)*size&&right>t.x*size))return false;
 if(typeof w.isSolid!=='function')return false;
 // Any surviving tile beneath the collision footprint still supports Rob.
 const row=Math.floor((feet+2)/size);
 for(let x=Math.floor(left/size);x<=Math.floor(right/size);x++)if(w.isSolid(x,row,game.abilities||{}, {ignoreOneWay:false}))return false;
 beginCreatureReaction(p,'impact');p.creatureReaction.cause='floor-loss';return true;
}
