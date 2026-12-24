// A high maintenance access door above the pressure annex. This is a real
// traversal test of Cait boost, not a progression flag or a duplicate pickup.
// The six-tile rise exceeds Rob's unaided jump and the annex's other platforms.
export const BOOST_ROOM=Object.freeze({
 id:'upper-service-access',rect:[90,53,12,5],witness:[96,57],
 gate:{x:89,y:54,w:1,h:4},ledge:{x:84,y:58,w:5},floor:64
});
export function addFrozenCoreBoostRoom(level){
 const r=BOOST_ROOM,n=level.tileSize,tiles=level.tiles.map(row=>row.split(''));
 const fill=(x,y,w,h,c)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)tiles[j][i]=c;};
 fill(...r.rect,'.');fill(r.gate.x,r.gate.y,r.gate.w,r.gate.h,'D');
 fill(r.ledge.x,r.ledge.y,r.ledge.w,1,'=');
 tiles[57][97]='S';
 const art=(id,ref,x,w,h,floor,depth)=>level.decals.push({id:'cait-boost-'+id,name:ref,model:{ref},x:x*n,y:(floor-h)*n,w:w*n,h:h*n,baseW:w*n,baseH:h*n,depth,rotation:0,anchor:'bottom',labTheme:true});
 art('upper-vault','Blue Lab — Wall bay',90,12,5,58,-154);
 art('upper-cable','Dark Props — Hanging cables',90.6,1.5,3,57,-70);
 art('upper-relay','Frozen Core — Copper relay stack',92,3,4.5,58,-70);
 art('upper-checkpoint','Dark Props — Emergency call box',96.55,1.2,1.9,58,-35);
 art('upper-lamp','Dark Props — Caged wall lamp',99,1.2,1.4,55.5,-49);
 level.regions.push({id:'frozen-deepworks-'+r.id,name:'High Service Access',rect:[...r.rect],color:'#465a68'});
 return {...level,tiles:tiles.map(row=>row.join(''))};
}
