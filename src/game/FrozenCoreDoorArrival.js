// Select a standing-body-sized arrival at a native door. The old generic
// transition picked a tile center even when a platform or floor intersected
// the player's collider. Keep the destination room and primary direction.
export function frozenDoorArrival(world,player,target,exitDir,abilities={}){
 const n=world.tileSize,hw=(player.width||22)*.5,hh=(player.height||34)*.5;
 const cx=(target.x+.5)*n,cy=(target.y+.5)*n;
 const dest=world.roomAtTile(target.x,target.y);
 if(dest==null)return null;
 const clear=(x,y)=>{
  if(world.roomAtTile(Math.floor(x/n),Math.floor(y/n))!==dest)return false;
  for(let ty=Math.floor((y-hh+.01)/n);ty<=Math.floor((y+hh-.01)/n);ty++)
   for(let tx=Math.floor((x-hw+.01)/n);tx<=Math.floor((x+hw-.01)/n);tx++){
    if(tx<0||ty<0||tx>=world.width||ty>=world.height)return false;
    if(world.getTile(tx,ty)==='D')continue; // shutter remains open during the crossing
    if(world.isSolid(tx,ty,abilities))return false;
   }
  return true;
 };
 const offsets=[0,-1.1,1.1,-4,4,-8,8,-12,12,-16,16,-24,24];
 if(exitDir.dx){
  const y=Math.max(target.y*n+1,Math.min((target.y+1)*n-1,player.y));
  // Preserve actual feet-aligned height whenever possible, instead of
  // snapping the character one pixel into a landing platform.
  for(const py of [y,...offsets.map(o=>cy+o)])if(clear(cx,py))return {x:cx,y:py};
 }else{
  const x=Math.max(target.x*n+hw,Math.min((target.x+1)*n-hw,player.x));
  for(const py of [cy,...offsets.map(o=>cy+o)])for(const px of [x,cx])if(clear(px,py))return {x:px,y:py};
 }
 return null;
}

// When a drop-through platform or a low ledge blocks the exact tile that
// was touched, try the nearest clear aperture in the same native shutter.
// Never use the reverse exit (which made some entries appear to bounce).
export function findFrozenDoorPassage(world,player,cluster,entry,primaryDir,sourceRoom,abilities={}){
 if(!cluster?.tiles?.length)return null;
 const n=world.tileSize,dx=cluster.horizontal?0:1,dy=1-dx;
 const preferred=Math.sign(dx*(primaryDir?.dx||0)+dy*(primaryDir?.dy||0));
 const options=[];
 for(const sign of [-1,1]){
  for(const {x,y} of cluster.tiles){
   let tx=x+dx*sign,ty=y+dy*sign;
   while(tx>=0&&ty>=0&&tx<world.width&&ty<world.height&&world.getTile(tx,ty)==='D'){tx+=dx*sign;ty+=dy*sign;}
   if(tx<0||ty<0||tx>=world.width||ty>=world.height)continue;
   const room=world.roomAtTile(tx,ty);
   if(room==null||(sourceRoom!=null&&room===sourceRoom))continue;
   const exitDir={dx:dx*sign,dy:dy*sign},target={x:tx,y:ty};
   const position=frozenDoorArrival(world,player,target,exitDir,abilities);
   if(!position)continue;
   const axisDistance=Math.abs(x-entry.x)+Math.abs(y-entry.y);
   options.push({target,position,exitDir,score:axisDistance*10+(preferred&&sign!==preferred?100:0),
    deferredAlignment:axisDistance>0});
  }
 }
 options.sort((a,b)=>a.score-b.score);
 return options[0]??null;
}
