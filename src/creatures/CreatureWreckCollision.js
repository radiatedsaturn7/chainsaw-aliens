// Only explicitly reviewed wreck structures remain solid. Never reuse a living
// actor's full bounds: the Excavator boom and space between its legs are empty.
export function hasCreatureWreckCollision(entity){
 return ['excavator','conduit'].includes(entity.creatureId)&&entity.dead&&entity.creatureState?.neutralized&&entity.creatureState.physical;
}
export function creatureWreckCollisionRects(entity,types=null){
 if(!hasCreatureWreckCollision(entity)||(types&&!types.includes('solid')))return [];
 // The Conduit's seven armored modules remain obstacles; its thin tool and
 // separate rollers must not create invisible ledges beyond the chassis.
 const segments=entity.creatureId==='conduit'?new Map(entity.inspectionModel.joints.filter(j=>/^segment[0-6]$/.test(j.name)).map(j=>{const n=Number(j.name.slice(7));return [j.id,n<2?'rear-link':n>4?'front-link':'control'];})):null;
 return entity.componentRects().filter(r=>segments?segments.get(r.joint)===r.component:r.component==='core').map(r=>({...r,type:'solid'}));
}

// The shared solid-zone resolver adds .75px padding and a .5px separation.
// Recognize that resting gap so gravity does not toggle grounded state each frame.
export function maintainCreatureWreckSupport(entity,player){
 if(!hasCreatureWreckCollision(entity)||!player||player.vy<0)return false;
 const feet=player.y+player.height/2,left=player.x-player.width/2,right=player.x+player.width/2;
 if(!entity.getCollisionZoneRects(['solid']).some(r=>right>r.x&&left<r.x+r.w&&feet<=r.y&&r.y-feet<=1.5))return false;
 player.onGround=true;player.vy=0;return true;
}
