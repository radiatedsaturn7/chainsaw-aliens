// Authored ceiling paths only. No arbitrary wall crawling or teleporting through
// terrain; heat permanently releases the mount for this encounter.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function createWatcherMotion(entity,path){
 const valid=path&&[path.minX,path.maxX,path.y].every(Number.isFinite)&&path.maxX>path.minX;
 return {path:valid?{...path}:null,homeY:valid?path.y+entity.height/2:entity.y,hang:entity.creatureState.posture==='grounded'?0:1,travel:0,dive:null,beam:null};
}
function moveTo(e,x,y,context){
 const dx=x-e.x,dy=y-e.y,steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/6)),start={x:e.x,y:e.y};
 for(let i=1;i<=steps;i++){
  const nx=start.x+dx*i/steps,ny=start.y+dy*i/steps;
  if(context.creaturePositionClear?.(e,nx,ny)===false)return false;
  e.x=nx;e.y=ny;
 }
 return true;
}
export function tickWatcherMotion(e,dt,player,context={},visible=true){
 const m=e.watcherMotion,s=e.creatureState;if(!m)return;e.moving=false;
 dt=clamp(Number.isFinite(dt)?dt:0,0,.25);
 if(s.posture==='grounded'){
  m.hang=Math.max(0,m.hang-dt*2.5);m.dive=null;m.beam=null;e.gravity=true;return;
 }
 e.gravity=false;e.solid=false;
 if(s.attack==='descend'){
  if(!m.dive)m.dive={x:e.x,y:e.y,targetY:Math.max(e.y,Math.min(e.y+220,player.y)),bottomY:e.y};
  if(s.phase==='active'){
   const t=clamp(s.phaseTime/.4,0,1);moveTo(e,m.dive.x,m.dive.y+(m.dive.targetY-m.dive.y)*t*t,context);m.dive.bottomY=e.y;
  }else if(s.phase==='recovery'){
   const t=clamp(s.phaseTime/1,0,1),ease=t*t*(3-2*t);moveTo(e,m.dive.x,m.dive.bottomY+(m.homeY-m.dive.bottomY)*ease,context);
  }
 }else{
  // A completed return finishes at the attachment, never in midair.
  if(m.dive){moveTo(e,m.dive.x,m.homeY,context);m.dive=null;}
  const target=visible?player:s.noiseMemory>0?s.noisePosition:null;
  if(s.phase==='idle'&&m.path&&target&&Math.abs(target.x-e.x)>26){
   const dir=Math.sign(target.x-e.x),x=clamp(e.x+dir*34*dt,m.path.minX,m.path.maxX);
   const previousX=e.x;
   if(context.hasCeilingAt?.(x,m.path.y)!==false)moveTo(e,x,m.homeY,context);
   const accepted=e.x-previousX;
   e.moving=Math.abs(accepted)>.001;
   if(e.moving){e.facing=dir;m.travel+=Math.abs(accepted);}
  }
 }
 if(['track-beam','alarm'].includes(s.attack)&&['anticipation','active'].includes(s.phase)){
  const range=e.creatureDefinition.attacks.find(a=>a.id===s.attack)?.range||220;
  const dx=player.x-e.x,dy=player.y-e.y,fraction=Math.min(1,range/Math.max(.001,Math.hypot(dx,dy)));
  const target={x:e.x+dx*fraction,y:e.y+dy*fraction};
  m.beam=context.clipCreatureBeam?.({x:e.x,y:e.y},target)||target;
 }else m.beam=null;
}
