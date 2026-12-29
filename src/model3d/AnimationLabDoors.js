// Door definitions live on editable regions (stable IDs); run state is held
// on the World, never on the saved level. All distances are in world pixels.
export function labDoorSpecs(regions, tileSize) {
 return (regions||[]).filter(r=>r.labDoor&&Array.isArray(r.rect)).map(r=>{
  const d=r.labDoor, [x,y,,h]=r.rect, bounded=(v,f,min,max)=>Number.isFinite(v)?Math.max(min,Math.min(max,v)):f;
  return {id:r.id,x,y:y+h-4,h:4,accent:/^#[0-9a-f]{6}$/i.test(d.accent)?d.accent:'#68d9fa',
   openSeconds:bounded(d.openSeconds,.32,.12,2), closeSeconds:bounded(d.closeSeconds,.46,.16,3),
   sensor:bounded(d.sensorTiles,5,4,10)*tileSize, normallyOpen:d.normallyOpen===true};
 }).filter(d=>Number.isInteger(d.x)&&Number.isInteger(d.y));
}
export function tickLabDoors(world, player, dt) {
 if(!player||!world?.labDoors?.length)return;
 for(const d of world.labDoors){
  const size=world.tileSize, center=(d.x+.5)*size, bottom=(d.y+d.h)*size;
  const nearby=Math.abs(player.x-center)<=d.sensor &&
   player.y>=(d.y-2)*size && player.y<=bottom+size;
  const target=d.normallyOpen||nearby?1:0;
  const seconds=target?d.openSeconds:d.closeSeconds;
  d.progress=Math.min(1,Math.max(0,d.progress+(target?1:-1)*Math.max(0,dt)/seconds));
 }
}
export function labDoorBlocks(doors,x,y) {
 return !!doors?.some(d=>d.x===x&&y>=d.y&&y<d.y+d.h&&d.progress<.9);
}
export function drawLabDoors(ctx,world,minTileX,maxTileX) {
 for(const d of world.labDoors||[]){
  if(d.x<minTileX||d.x>maxTileX)continue;
  const t=world.tileSize,x=d.x*t,y=d.y*t,h=d.h*t;
  const p=d.progress*d.progress*(3-2*d.progress);
  ctx.save();
  const rect=(fill,l,top,w,ht)=>{ctx.fillStyle=fill;ctx.fillRect(l,top,w,ht);};
  rect('#263543',x-7,y-12,t+14,15);
  rect('#617783',x-5,y-12,t+10,3);
  rect('#253644',x-6,y,6,h);rect('#253644',x+t,y,6,h);
  rect(d.accent,x-4,y+6,2,h-13);rect(d.accent,x+t+2,y+6,2,h-13);
  ctx.beginPath();ctx.rect(x,y,t,h);ctx.clip();
  for(const [base,dir] of [[y, -1],[y+h,1]]){
   const ht=h/2, top=base+(dir<0?0:-ht)+dir*ht*p;
   rect('#192733',x,top,t,ht);rect('#405764',x+3,top+3,t-6,ht-6);
   const lip=dir<0?top+ht-5:top;
   rect('#10202b',x,lip,t,5);rect(d.accent,x+4,lip+1,t-8,2);
   for(let k=8;k<ht-8;k+=10)rect('#283a45',x+5,top+k,t-10,2);
  }
  ctx.restore();
 }
}
