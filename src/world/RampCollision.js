export const isRamp=tile=>tile==='^'||tile==='v';
export function rampSurface(tile,x,y,worldX,size){const u=Math.max(0,Math.min(1,(worldX-x*size)/size));return (y+(tile==='^'?1-u:u))*size;}
// Local swept collision only near authored ramps; ordinary rooms keep their
// established movement behavior. Used by both Rob and the Player-based companion.
export function moveAcrossRamps(actor,dt,world,abilities={}){
 const size=world.tileSize,w=actor.width,h=actor.height,dx=actor.vx*dt,dy=actor.vy*dt;
 const minX=Math.floor((Math.min(actor.x,actor.x+dx)-w/2)/size)-1,maxX=Math.floor((Math.max(actor.x,actor.x+dx)+w/2)/size)+1;
 const minY=Math.floor((Math.min(actor.y,actor.y+dy)-h/2)/size)-1,maxY=Math.floor((Math.max(actor.y,actor.y+dy)+h/2)/size)+1;
 let nearby=false;for(let y=minY;y<=maxY&&!nearby;y++)for(let x=minX;x<=maxX;x++)if(isRamp(world.getTile(x,y))){nearby=true;break;}if(!nearby)return false;
 const solid=(x,y,ignoreOneWay=true)=>{const tx=Math.floor(x/size),ty=Math.floor(y/size),tile=world.getTile(tx,ty);return isRamp(tile)?y>rampSurface(tile,tx,ty,x,size)+.05:world.isSolid(tx,ty,abilities,{ignoreOneWay:ignoreOneWay||actor.dropTimer>0});};
 const bodyBlocked=(x,y)=>[-w/2+1,w/2-1].some(ox=>[-h/2+1,0,h/2-5].some(oy=>solid(x+ox,y+oy)));
 const floor=(x,feet,up,down)=>{
  let best=null;
  for(const sx of [x-w/2+5,x,x+w/2-5])for(let ty=Math.floor((feet-up)/size)-1;ty<=Math.floor((feet+down)/size)+1;ty++){
   const tx=Math.floor(sx/size),tile=world.getTile(tx,ty);let surface;
   if(isRamp(tile))surface=rampSurface(tile,tx,ty,sx,size);
   else if(world.isSolid(tx,ty,abilities,{ignoreOneWay:actor.dropTimer>0})&&!world.isSolid(tx,ty-1,abilities,{ignoreOneWay:true}))surface=ty*size;
   else continue;
   if(surface>=feet-up-.01&&surface<=feet+down+.01&&(best===null||surface<best))best=surface;
  }return best;
 };
 const steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/4)),step=dt/steps;actor.onWall=0;
 for(let i=0;i<steps;i++){
  const grounded=actor.onGround&&actor.vy>=0,feet=actor.y+h/2,nextX=actor.x+actor.vx*step;
  let nextY=actor.y,support=null;
  // Sweep the feet along the diagonal motion before testing the body. Landing
  // from the air can cross a rising surface horizontally as well as vertically;
  // testing the side first leaves the feet embedded and turns the slope into a wall.
  if(actor.vy>=0){
   const travel=Math.abs(actor.vx*step);
   support=floor(nextX,feet,travel+(grounded?2:.25),grounded?travel+3:actor.vy*step+.25);
   if(support!==null)nextY=support-h/2;
  }
  if(bodyBlocked(nextX,nextY+Math.min(0,actor.vy*step))){actor.onWall=Math.sign(actor.vx);actor.vx=0;support=null;}else{actor.x=nextX;actor.y=nextY;}
  const oldFeet=actor.y+h/2,vertical=actor.vy*step;actor.onGround=false;
  if(actor.vy>=0){const landed=floor(actor.x,oldFeet,.15,Math.max(0,vertical)+.25);if(landed!==null){actor.y=landed-h/2;actor.vy=0;actor.onGround=true;}else actor.y+=vertical;}
  else if(bodyBlocked(actor.x,actor.y+vertical))actor.vy=0;else actor.y+=vertical;
 }
 return true;
}
