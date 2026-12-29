import {FINISHERS} from '../combat/CombatChoreography.js';
export const GAMEPLAY_CLIPS=Object.freeze({...Object.fromEntries(FINISHERS.map(f=>['finisher-'+f.id,{duration:f.duration,loop:false}])),backpedal:{duration:.8,loop:true},dragged:{duration:1.1,loop:true},idle:{duration:3,loop:true},walk:{duration:1.6,loop:true},run:{duration:.36,loop:true},dragRun:{duration:.36/.7,loop:true},jump:{duration:.4,loop:false},somersault:{duration:.6,loop:false},fall:{duration:1,loop:true},land:{duration:.24,loop:false},landRun:{duration:.42,loop:false},landBrace:{duration:.56,loop:false},crouch:{duration:2,loop:true},crouchWalk:{duration:.9,loop:true},brake:{duration:.26,loop:false},dash:{duration:.58,loop:false},chainsaw:{duration:.8,loop:true},flamethrower:{duration:1,loop:true},ignitir:{duration:.9,loop:false},hurt:{duration:.32,loop:false},dead:{duration:1,loop:false}});
export const GAMEPLAY_CHARACTERS=Object.freeze({
 'Rob Lab Coat':{url:new URL('../ui/characterStudio/characters/self-portrait/lab-coat.glb',import.meta.url),actor:'player'},
 'Cait Winter':{url:new URL('../ui/characterStudio/benchmark/cait-winter.glb?v=complete-head-2',import.meta.url),actor:'companion'},
 'Cait Classic':{url:new URL('../ui/characterStudio/benchmark/cait-benchmark-chainsaw.glb',import.meta.url),actor:'companion'}
});
const descriptors=new Map(Object.entries(GAMEPLAY_CHARACTERS).map(([name,asset])=>[name,{kind:'rtg-native-character',name,...asset,animations:Object.entries(GAMEPLAY_CLIPS).map(([id,clip])=>({id,name:id,...clip}))}]));
export const nativeCharacterDescriptor=ref=>descriptors.get(ref)||null;
export function gameplayLocomotion(entity){
 if(entity.dead)return 'dead';
 // Injury is a visual overlay, not a change in physical air/ground state.
 if(entity.hurtTimer>0)return entity.onGround===false?(entity.vy<0?'jump':'fall'):'hurt';
 if(entity.dashTimer>0||entity.state==='dash'||entity.attackLungeTimer>0&&entity.onGround!==false)return 'dash';
 if(entity.onGround!==false&&(entity.ducking||['duck','crouch'].includes(entity.state)))return Math.abs(entity.vx||0)>5?'crouchWalk':'crouch';
 if(entity.state==='jump'&&entity.onGround!==true||entity.onGround===false&&entity.vy<0)return 'jump';
 if(entity.state==='fall'&&entity.onGround!==true||entity.onGround===false&&entity.vy>0)return 'fall';
 if(entity.creatureRestraint&&entity.onGround!==false&&Math.abs(entity.creatureDragVelocity||0)>1)return 'dragged';
 if(entity.justLanded)return 'land';
 if(entity.flameRetreating&&entity.onGround!==false&&(entity.vx||0)*(entity.facing||1)<-5)return 'backpedal';
 // Machine support can resolve after the player's airborne state update.
 if(entity.onGround===true&&['jump','fall'].includes(entity.state))return Math.abs(entity.vx||0)>5?'run':'idle';
 if(['run','walk','dragRun'].includes(entity.state))return entity.state;
 return 'idle';
}
export function gameplayAction(entity){
 if(entity.dead||entity.hurtTimer>0)return null;
 if(entity.ignitirFiring)return 'ignitir';
 if(entity.flamethrowerFiring)return 'flamethrower';
 if(entity.attackTimer>0||entity.revving||entity.chainsawHeld)return 'chainsaw';
 return null;
}
export function gameplayVisualState(entity){const motion=gameplayLocomotion(entity);if(!entity.dead&&entity.hurtTimer>0)return 'hurt';return gameplayAction(entity)||(motion==='crouchWalk'?'crouch':motion);}

// Choose once per takeoff, then retain the choice through ascent and descent.
export function updateJumpVariant(tracker,{locomotion,time,interrupted=false}){
 const airborne=locomotion==='jump'||locomotion==='fall';
 if(time<(tracker.lastTime??0)){tracker.airborne=false;tracker.active=false;}
 if(locomotion==='jump'&&!tracker.airborne&&!interrupted){tracker.count=(tracker.count||0)+1;tracker.start=time;tracker.active=tracker.count%3===0;}
 if(!airborne||interrupted)tracker.active=false;
 tracker.airborne=airborne;tracker.lastTime=time;
 return tracker.active&&time-tracker.start<GAMEPLAY_CLIPS.somersault.duration?time-tracker.start:null;
}
