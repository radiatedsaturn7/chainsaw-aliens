// A short authored approach moves Rob toward a grounded target. Never lift or
// drag the target to hide a kick-height mismatch. The caller checks path clearance.
export function planCreatureBootContact({foot,abdomen,facing=1,maxAdvance=24,maxHeightError=3}={}){
 if(!foot||!abdomen||![foot.x,foot.y,abdomen.x,abdomen.y,maxAdvance,maxHeightError].every(Number.isFinite)||maxAdvance<0||maxHeightError<0)return null;
 const direction=facing<0?-1:1,advance=(abdomen.x-foot.x)*direction,heightError=Math.abs(abdomen.y-foot.y);
 if(advance<0||advance>maxAdvance||heightError>maxHeightError)return null;
 return {advance:advance*direction,heightError};
}
export function creatureBootApproach(plan,time,impact=.23){
 if(!plan||!Number.isFinite(time)||!(impact>0))return 0;
 const u=Math.max(0,Math.min(1,time/impact));return u===0?0:plan.advance*u*u*(3-2*u);
}

// Check the whole short approach, not only its endpoint. Both callbacks are
// required so unsupported/unknown terrain never silently approves a paired move.
export function creatureBootPathClear(plan,player,{positionClear,supportedAt}={}){
 if(!plan||!player?.onGround||![plan.advance,player.x,player.y].every(Number.isFinite)||Math.abs(plan.advance)>24||typeof positionClear!=='function'||typeof supportedAt!=='function')return false;
 const steps=Math.max(1,Math.ceil(Math.abs(plan.advance)));
 for(let i=0;i<=steps;i++){
  const x=player.x+plan.advance*i/steps;
  if(positionClear(x,player.y)!==true||supportedAt(x,player.y)!==true)return false;
 }
 return true;
}

// Static floor support only: moving-platform approaches need a separately
// validated trajectory. Inspect every body tile, including tiles between corners.
export function creatureBootWorldPathClear(plan,game){
 const p=game?.player,w=game?.world,size=w?.tileSize;
 if(!p||![size,w?.width,w?.height,p.width,p.height].every(n=>Number.isFinite(n)&&n>0)||typeof w.isSolid!=='function')return false;
 const inset=Math.min(1,p.width/4,p.height/4);
 const bounds=(x,y)=>({left:x-p.width/2+inset,right:x+p.width/2-inset,top:y-p.height/2+inset,bottom:y+p.height/2-inset});
 const overlaps=(b,r)=>r&&b.left<r.x+r.w&&b.right>r.x&&b.top<r.y+r.h&&b.bottom>r.y;
 return creatureBootPathClear(plan,p,{
  positionClear(x,y){
   const b=bounds(x,y);
   if(b.left<0||b.top<0||b.right>=w.width*size||b.bottom>=w.height*size)return false;
   for(let tx=Math.floor(b.left/size);tx<=Math.floor(b.right/size);tx++)for(let ty=Math.floor(b.top/size);ty<=Math.floor(b.bottom/size);ty++){
    if(w.isSolid(tx,ty,game.abilities,{ignoreOneWay:true})||w.isHazard?.(tx,ty))return false;
   }
   for(const box of game.boxes||[]){if(typeof game.getBoxRect!=='function'||overlaps(b,game.getBoxRect(box)))return false;}
   for(const e of game.enemies||[])if(e.solid&&!e.dead&&overlaps(b,{x:e.x-e.width/2,y:e.y-e.height/2,w:e.width,h:e.height}))return false;
   return true;
  },
  supportedAt(x,y){
   const b=bounds(x,y),ty=Math.floor((y+p.height/2+.5)/size);
   if(ty<0||ty>=w.height)return false;
   for(let tx=Math.floor(b.left/size);tx<=Math.floor(b.right/size);tx++){
    if(!w.isSolid(tx,ty,game.abilities,{ignoreOneWay:false})||w.isHazard?.(tx,ty))return false;
   }
   return true;
  }
 });
}
