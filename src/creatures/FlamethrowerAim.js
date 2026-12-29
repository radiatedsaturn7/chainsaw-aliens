// Held fire retains its horizontal facing when movement reverses. Releasing B
// clears the previous aim in GameCore, so a new burst can face either direction.
export function resolveFlamethrowerAim({previous=null,x=1,y=0,facing=1,moveX=0,vertical=0,directionalAim=false}={}){
 const sign=n=>n<0?-1:n>0?1:0;
 const priorFacing=previous?.facing||sign(previous?.x)||sign(facing)||1;
 const retreating=!!previous&&sign(moveX)===-priorFacing;
 const aimFacing=retreating?priorFacing:sign(x)||sign(facing)||priorFacing;
 const aimY=vertical?sign(vertical):sign(y);
 const aimX=aimY?(moveX||directionalAim&&sign(x)?aimFacing:0):aimFacing;
 return {x:aimX,y:aimY,facing:aimFacing,retreating};
}
