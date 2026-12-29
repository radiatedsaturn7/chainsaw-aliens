import {creatureLevelConfig} from './CreatureLevelConfig.js';
import {beginCreatureReaction} from '../characters/CreatureReactions.js';
import {rectsOverlap} from './CreatureContacts.js';
// Explicit lab cargo only; ordinary campaign boxes retain existing behavior.
export function tagCreatureCargo(world,boxes){
 const size=world.tileSize;
 for(const box of boxes){const entry=creatureLevelConfig(world.data)?.cargo?.find(c=>typeof c.id==='string'&&box.x===(c.x+.5)*size&&box.y===(c.y+.5)*size);if(entry)box.creatureCargoId=entry.id;}
}
export function moveLoaderCargo(source,dx,{boxes=[],boxRect,boxPositionClear,commitBoxPosition,player,playerPositionClear,creatureCue}={}){
 if(source.creatureId!=='loader'||!dx)return true;
 const direction=Math.sign(dx),forks=source.componentRects().filter(r=>r.component==='lift');
 if(!forks.length)return true;
 const hits=[];
 for(const box of boxes){const rect=boxRect(box);if((rect.x+rect.w/2-source.x)*direction<=0)continue;
  const contacts=forks.filter(r=>rectsOverlap({x:r.x+Math.min(0,dx),y:r.y,w:r.w+Math.abs(dx),h:r.h},rect));if(!contacts.length)continue;
  const edge=direction>0?Math.max(...contacts.map(r=>r.x+r.w)):Math.min(...contacts.map(r=>r.x));
  const distance=direction>0?edge+dx-rect.x:rect.x+rect.w-(edge+dx);if(distance>0)hits.push({box,rect,distance});
 }
 if(!hits.length)return true;
 const state=source.creatureState;
 if(state.phase!=='active'||!['charge','push'].includes(state.attack)||state.components.lift.failed||hits.some(h=>!h.box.creatureCargoId))return false;
 // Validate all translations before committing, so one blocked crate stops
 // the entire movement step without partially pushing another crate.
 for(const hit of hits){const steps=Math.max(1,Math.ceil(hit.distance/2));for(let i=1;i<=steps;i++)if(boxPositionClear(hit.box,hit.box.x+direction*hit.distance*i/steps,hit.box.y)===false)return false;}
 // Plan Rob's displacement only after all cargo terrain checks pass.
 // Nothing moves unless the complete crate/player step is clear.
 let playerDistance=0;
 if(player&&!player.dead){
  const body=player.rect;
  for(const hit of hits){
   const swept={...hit.rect,x:hit.rect.x+Math.min(0,direction*hit.distance),w:hit.rect.w+hit.distance};
   if(!rectsOverlap(swept,body))continue;
   if((player.x-hit.box.x)*direction<=0)return false;
   const distance=direction>0?hit.rect.x+hit.rect.w+hit.distance-body.x:body.x+body.w-(hit.rect.x-hit.distance);
   playerDistance=Math.max(playerDistance,distance);
  }
  if(playerDistance>0){
   const steps=Math.max(1,Math.ceil(playerDistance/2));
   let blocked=false;
   for(let i=1;i<=steps;i++){
    const offset=direction*playerDistance*i/steps,bodyAt={...body,x:body.x+offset};
    if(playerPositionClear?.(player.x+offset,player.y)===false||boxes.some(b=>!hits.some(h=>h.box===b)&&rectsOverlap(bodyAt,boxRect(b)))){blocked=true;break;}
   }
   const window=source.window;
   if(blocked){
    if(window&&!window.crushed){window.crushed=true;beginCreatureReaction(player,'impact');player.takeDamage?.((window.damage||1)+1);creatureCue?.('loader','crush-contact',source.x);}
    return false;
   }
   if(window&&!window.cargoHit){window.cargoHit=true;beginCreatureReaction(player,'impact');player.takeDamage?.(window.damage||1);}
  }
 }
 for(const hit of hits){const oldX=hit.box.x;hit.box.x+=direction*hit.distance;commitBoxPosition?.(hit.box,oldX);}
 if(playerDistance>0)player.x+=direction*playerDistance;
 return true;
}

// Turning never pushes cargo. Sample the complete articulated sweep and allow
// an existing overlap to separate, but never deepen or pass through a box.
export function loaderTurnClear(source,angle,{boxes=[],boxRect=box=>box,player}={}){
 if(source.creatureId!=='loader'||!source.pivotTurn)return true;
 const turn=source.pivotTurn,start=turn.angle;
 if(turn.progress===0)angle=(turn.to-turn.from)*Math.PI/2;
 const obstacles=boxes.map(boxRect);if(player&&!player.dead)obstacles.push(player.rect||{x:player.x-11,y:player.y-17,w:22,h:34});
 if(!obstacles.length)return true;
 const overlap=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
 const parts=source.componentRects(),before=obstacles.map(o=>parts.reduce((sum,r)=>sum+overlap(r,o),0));
 const steps=Math.max(1,Math.ceil(Math.abs(angle-start)/.04));
 for(let i=1;i<=steps;i++){
  const candidate=Object.create(source);candidate.pivotTurn={...turn,angle:start+(angle-start)*i/steps};
  const shapes=candidate.componentRects();
  if(obstacles.some((o,index)=>shapes.reduce((sum,r)=>sum+overlap(r,o),0)>before[index]+1e-6))return false;
 }
 return true;
}
