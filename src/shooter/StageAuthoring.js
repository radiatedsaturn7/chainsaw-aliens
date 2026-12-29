import {STAGE_PALETTE} from './StagePalette.js';
import {ACTORS,SHIPS,normalizeShooterActor,normalizeShip,clamp} from './shooterData.js';
import {shipModel} from './ShipGeometry.js';

import {STAGE_SCENERY} from './StageScenery.js';
export const STAGE_CATEGORIES=['Enemies','Bosses','Pickups','Scenery','Events'];
export function stagePalette(){return structuredClone(STAGE_PALETTE);}
export function stageActor(event,lookup=()=>null){const raw=lookup('actors',event.actorRef);const a=raw?.data||raw||ACTORS.find(a=>a.name===event.actorRef);return a?normalizeShooterActor((a.actor||a).shooter):null;}
export function stageModel(event,lookup=()=>null){
  if(event.type==='scenery'){const raw=lookup('models',event.sceneryRef);return raw?.data||raw||STAGE_SCENERY[event.sceneryRef]||null;}
  if(event.type!=='enemy')return null;
  const actor=stageActor(event,lookup);if(!actor)return null;
  const raw=lookup('spaceships',actor.shipRef),ship=raw?.data||raw||SHIPS.find(s=>s.name===actor.shipRef);
  return ship?shipModel(normalizeShip(ship)):null;
}
export function stageCategory(event,lookup){return ['travel','control'].includes(event.type)?'Events':event.type==='enemy'?(stageActor(event,lookup)?.boss?'Bosses':'Enemies'):['health','powerup'].includes(event.type)?'Pickups':'Scenery';}
export function stageLabel(event){return event.type==='control'?(event.control?.action==='finish'?'Complete mission':event.control?.action==='rail-speed'?`Scroll: ${event.control.value}`:`Speed: ${event.control?.value??1}×`):event.type==='travel'?(event.destination?.type==='continue'?'Cutscene':'Transition'):event.type==='enemy'?event.actorRef:event.type==='scenery'?event.sceneryRef:event.type==='health'?'Repair':event.type==='powerup'?'Power capsule':'Asteroid';}
export function stageTimeAt(point,plot){return Math.round(clamp((point.x-plot.x)/plot.w*plot.duration,0,600)*10)/10;}
export function stagePositionAt(point,bounds){return {x:Math.round(clamp((point.x-bounds.x)/bounds.w*12-6,-6,6)*10)/10,y:Math.round(clamp((point.y-bounds.y)/bounds.h*8-4,-4,4)*10)/10};}
export function stagePoint(event,bounds){return {x:bounds.x+(event.x+6)/12*bounds.w,y:bounds.y+(event.y+4)/8*bounds.h};}
export function createStageEvent(asset,time,position={x:0,y:0}){return {...asset.event,...position,id:globalThis.crypto?.randomUUID?.()||`event-${Date.now()}-${Math.random().toString(36).slice(2)}`,time:clamp(time,0,600)};}

// Small mesh thumbnails use the same native geometry without creating a WebGL
// context per card. Painter ordering and face shading preserve the silhouette.
const meshes=new WeakMap();
export function drawStageModel(ctx,model,b){
  let faces=meshes.get(model);
  if(!faces){
    const vertices=new Map(model.vertices.map(v=>{const [x,y,z]=v.position;return [v.id,{x:x*.94+z*.34,y:-y*.94+z*.28,depth:z*.88+y*.3-x*.3}];}));
    const points=[...vertices.values()];if(!points.length)return;
    const minX=Math.min(...points.map(p=>p.x)),maxX=Math.max(...points.map(p=>p.x)),minY=Math.min(...points.map(p=>p.y)),maxY=Math.max(...points.map(p=>p.y));
    faces=model.faces.map(f=>({points:f.vertices.map(id=>vertices.get(id)).filter(Boolean),color:model.materials.find(m=>m.id===f.material)?.color||'#a6bed0'})).filter(f=>f.points.length>=3);
    faces.sort((a,b)=>b.points.reduce((s,p)=>s+p.depth,0)/b.points.length-a.points.reduce((s,p)=>s+p.depth,0)/a.points.length);
    faces={faces,cx:(minX+maxX)/2,cy:(minY+maxY)/2,w:Math.max(.1,maxX-minX),h:Math.max(.1,maxY-minY)};meshes.set(model,faces);
  }
  const scale=Math.min(b.w/faces.w,b.h/faces.h)*.88;
  ctx.save();ctx.translate(b.x+b.w/2,b.y+b.h/2);ctx.scale(scale,scale);ctx.translate(-faces.cx,-faces.cy);ctx.lineWidth=.6/scale;
  for(const f of faces.faces){ctx.beginPath();f.points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fillStyle=f.color;ctx.fill();ctx.strokeStyle='#17263688';ctx.stroke();}ctx.restore();
}
export function drawStageIcon(ctx,event,b,model){
  if(model){drawStageModel(ctx,model,b);return;}
  const x=b.x+b.w/2,y=b.y+b.h/2,r=Math.min(b.w,b.h)*.32;
  ctx.save();ctx.lineWidth=2;ctx.strokeStyle='#d5e7ed';
  if(['travel','control'].includes(event.type)){ctx.strokeStyle='#71e7ff';ctx.strokeRect(x-r,y-r,r*2,r*2);ctx.font=`bold ${Math.max(10,r)}px sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#71e7ff';ctx.fillText(event.type==='travel'?'→':event.control?.action==='finish'?'✓':'»',x,y);}
  else if(event.type==='health'){ctx.fillStyle='#63e3bd';ctx.fillRect(x-r,y-r*.35,r*2,r*.7);ctx.fillRect(x-r*.35,y-r,r*.7,r*2);}
  else if(event.type==='powerup'){ctx.fillStyle='#ffb951';ctx.beginPath();ctx.roundRect(x-r,y-r*.6,r*2,r*1.2,r*.5);ctx.fill();ctx.stroke();ctx.fillStyle='#5b3d20';ctx.font=`bold ${Math.max(10,r)}px sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('P',x,y);}
  else {ctx.fillStyle=event.type==='asteroid'?'#a88a78':'#c497ca';ctx.beginPath();for(let i=0;i<7;i++){const a=i*Math.PI*2/7,px=x+Math.cos(a)*r,py=y+Math.sin(a)*r*.8;i?ctx.lineTo(px,py):ctx.moveTo(px,py);}ctx.closePath();ctx.fill();ctx.stroke();}
  ctx.restore();
}
