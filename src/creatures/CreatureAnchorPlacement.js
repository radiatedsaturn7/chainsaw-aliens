import {creaturePositionClear} from './CreaturePlacement.js';
// Settle a physical terminal onto nearby authored terrain without moving its echo.
export function placeCreatureAnchor(world,abilities,anchor){
 const size=world?.tileSize;if(!Number.isFinite(size)||size<=0)return false;
 const first=Math.floor((anchor.y+anchor.height/2)/size),last=Math.min(world.height-1,first+4);
 for(let ty=first;ty<=last;ty++){
  if(!world.isEnemySolid(Math.floor(anchor.x/size),ty,abilities))continue;
  const y=ty*size-anchor.height/2;
  if(!creaturePositionClear(world,abilities,anchor,anchor.x,y))return false;
  anchor.y=y;anchor.owner.anchorY=y;return true;
 }
 return false;
}
