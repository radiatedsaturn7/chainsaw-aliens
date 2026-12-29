// Use the same inset body bounds for movement and saved-position validation.
export function creaturePositionClear(world,abilities,enemy,x,y){
 const size=world?.tileSize,w=enemy.width,h=enemy.height;
 if(![size,w,h,x,y].every(Number.isFinite)||size<=0||w<=0||h<=0)return false;
 const left=x-w/2+Math.min(1,w/4),right=x+w/2-Math.min(1,w/4),top=y-h/2+Math.min(1,h/4),bottom=y+h/2-Math.min(1,h/4);
 if(left<0||top<0||right>=world.width*size||bottom>=world.height*size)return false;
 for(let tx=Math.floor(left/size);tx<=Math.floor(right/size);tx++)for(let ty=Math.floor(top/size);ty<=Math.floor(bottom/size);ty++)if(world.isEnemySolid(tx,ty,abilities))return false;
 return true;
}
export function validateRestoredCreaturePlacement(world,abilities,enemy,spawnX,spawnY){
 if(!enemy.creatureState?.placement)return true;
 if(creaturePositionClear(world,abilities,enemy,enemy.x,enemy.y))return true;
 enemy.x=spawnX;enemy.y=spawnY;delete enemy.creatureState.placement;
 return false;
}
