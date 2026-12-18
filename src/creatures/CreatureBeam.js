// Grid traversal returns the first solid boundary, including thin corner
// crossings that fixed-distance ray samples can skip. One-way platforms do
// not occlude light, matching enemy visibility rules.
export function clipCreatureBeam(world,abilities,start,target){
 const size=world.tileSize,dx=target.x-start.x,dy=target.y-start.y;
 let x=Math.floor(start.x/size),y=Math.floor(start.y/size);
 const solid=(x,y)=>world.isEnemySolid(x,y,abilities,{ignoreOneWay:true});
 const point=t=>({x:start.x+dx*t,y:start.y+dy*t});
 if(solid(x,y))return {...start};
 const sx=Math.sign(dx),sy=Math.sign(dy),stepX=dx?size/Math.abs(dx):Infinity,stepY=dy?size/Math.abs(dy):Infinity;
 let tx=dx?((x+(sx>0?1:0))*size-start.x)/dx:Infinity;
 let ty=dy?((y+(sy>0?1:0))*size-start.y)/dy:Infinity;
 while(Math.min(tx,ty)<=1){
  const t=Math.min(tx,ty);
  if(Math.abs(tx-ty)<1e-10){
   // A ray exactly along the junction cannot leak between touching walls.
   if(solid(x+sx,y)||solid(x,y+sy))return point(t);
   x+=sx;y+=sy;tx+=stepX;ty+=stepY;
  }else if(tx<ty){x+=sx;tx+=stepX;}else{y+=sy;ty+=stepY;}
  if(solid(x,y))return point(t);
 }
 return {...target};
}
