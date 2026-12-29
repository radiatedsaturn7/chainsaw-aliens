export const isSensoryAttack=attack=>attack==='sonic-pulse'||attack==='disorient';
export function sensoryStrength(entity){
 const parts=entity.creatureState.components;
 if(entity.creatureId==='scroller')return parts.screen.failed?0:1;
 if(entity.creatureId==='broadcaster')return (Number(!parts['speaker-left'].failed)+Number(!parts['speaker-right'].failed))/2;
 return 0;
}
export function tickSensoryAttack(entity,window,dt,player,context={}){
 const strength=sensoryStrength(entity);if(!strength)return;
 const radius=window.range*(.4+.6*strength),elapsed=Math.min(window.duration,(window.elapsed||0)+Math.max(0,dt));window.elapsed=elapsed;
 window.pulseRadius=radius*Math.min(1,elapsed/Math.max(.01,window.duration));
 if(window.hit)return;
 const box=context.playerCreatureHurtbox?.()||player.rect||{x:player.x-11,y:player.y-17,w:22,h:34};
 const x=Math.max(box.x,Math.min(box.x+box.w,entity.x)),y=Math.max(box.y,Math.min(box.y+box.h,entity.y));
 if(Math.hypot(x-entity.x,y-entity.y)>window.pulseRadius||context.canSeePlayer?.(entity,radius)===false)return;
 if(window.attack==='disorient'){
  const dx=(player.x-entity.x)*entity.facing,dy=Math.abs(box.y+box.h/2-entity.y);
  if(dx<0||dy>dx*.8+24)return;
 }
 window.hit=true;
 if(window.damage>0)player.takeDamage?.(window.damage);
 if(!(player.creatureSensoryCooldown>0)){
  player.creatureSensory={kind:window.attack,remaining:1.2,duration:1.2,strength};player.creatureSensoryCooldown=3;
  if(entity.creatureId!=='broadcaster')context.creatureCue?.(entity.creatureId,window.attack+'-contact',entity.x);
 }
}
export function tickPlayerSensory(player,dt){
 const step=Math.max(0,Number.isFinite(dt)?dt:0);player.creatureSensoryCooldown=Math.max(0,(player.creatureSensoryCooldown||0)-step);
 if(player.creatureSensory){player.creatureSensory.remaining=Math.max(0,player.creatureSensory.remaining-step);if(!player.creatureSensory.remaining||player.dead)player.creatureSensory=null;}
}
// A fading edge disturbance leaves the world centre, HUD and mobile controls
// readable. No flashing, input inversion, forced movement or animation lock.
export function drawPlayerSensory(ctx,player,width,height){
 const effect=player.creatureSensory;if(!effect)return;
 const fade=Math.sin(Math.PI*Math.min(1,effect.remaining/effect.duration))*effect.strength;
 ctx.save();const edge=ctx.createRadialGradient(width/2,height/2,Math.min(width,height)*.22,width/2,height/2,Math.max(width,height)*.65);
 edge.addColorStop(0,'rgba(0,0,0,0)');edge.addColorStop(1,`rgba(36,61,67,${.32*fade})`);ctx.fillStyle=edge;ctx.fillRect(0,0,width,height);
 ctx.strokeStyle=`rgba(143,181,176,${.18*fade})`;ctx.lineWidth=1;
 for(let i=0;i<5;i++){const y=height*(.12+i*.18)+Math.sin(effect.remaining*3+i)*6;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(width*.08,y+3);ctx.moveTo(width*.92,y-3);ctx.lineTo(width,y);ctx.stroke();}ctx.restore();
}
export function drawSensoryPulse(ctx,entity){
 const state=entity.creatureState;
 if(entity.creatureId==='scroller'&&state.phase==='anticipation'&&state.attack==='disorient'&&sensoryStrength(entity)){
  const attack=entity.creatureDefinition.attacks.find(a=>a.id==='disorient'),progress=Math.max(0,Math.min(1,state.phaseTime/attack.anticipation)),angle=entity.facing<0?Math.PI:0;
  ctx.save();ctx.strokeStyle='#9ac9c9';ctx.globalAlpha=.10+.16*progress;ctx.lineWidth=1;ctx.beginPath();
  ctx.arc(entity.x,entity.y,24+progress*32,angle-.65,angle+.65);ctx.stroke();ctx.restore();
 }
 const window=entity.window;if(!window||!isSensoryAttack(window.attack)||!sensoryStrength(entity))return;
 ctx.save();ctx.strokeStyle=window.attack==='disorient'?'#9ac9c9':'#c5b6a4';ctx.globalAlpha=.45;ctx.lineWidth=2;
 const radius=Math.max(1,window.pulseRadius||0);ctx.beginPath();
 if(window.attack==='disorient'){const angle=entity.facing<0?Math.PI:0;ctx.arc(entity.x,entity.y,radius,angle-.65,angle+.65);}else ctx.arc(entity.x,entity.y,radius,0,Math.PI*2);
 ctx.stroke();ctx.restore();
}
