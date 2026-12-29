// Coordinates use simulation right/down; models use world left/up.
export const SURFACE_MOUNTS=['air','ground','ceiling','left-wall','right-wall'];
export const surfaceMount=e=>e.surface??e.actor?.surface??'air';
export const isSurfaceEnemy=e=>!!e.actor&&surfaceMount(e)!=='air';
export const surfaceRoll=e=>({'ground':0,'ceiling':Math.PI,'left-wall':Math.PI/2,'right-wall':-Math.PI/2}[surfaceMount(e)]||0);
export function placeSurfaceEnemy(e){
 const mount=surfaceMount(e),stand=.7*(e.actor.boss?1.8:e.actor.size??1.05);
 if(mount==='ground'||mount==='ceiling'){e.x=Math.max(-4.8,Math.min(4.8,e.baseX));e.y=(mount==='ground'?1:-1)*(6-stand);}
 else{e.x=(mount==='left-wall'?-1:1)*(8-stand);e.y=Math.max(-2.8,Math.min(2.8,e.baseY));}
 e.rearEntry=false;e.entryComplete=true;e.hasAimed=true;
}
