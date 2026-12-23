// High-rise foundations: two old tower-vault access hatches and three
// vertical lift cores. The eastern utility core is a service loop, not
// a new story gate. All connected rooms use the existing editor primitives.
export const TOWER_FOUNDATION_SPACES=Object.freeze([
 ['west','Tower Foundations — West Elevator Core',[11,81,10,41],[15,121]],
 ['east','Tower Foundations — East Elevator Core',[36,81,9,41],[40,121]],
 ['vent','Tower Foundations — Ventilation Stack',[64,84,11,38],[69,121]],
 ['security','Tower Foundations — Security Turnstiles',[2,83,8,11],[5,93]],
 ['motor','Tower Foundations — Lift Motor Gallery',[22,83,13,11],[28,93]],
 ['concourse','Tower Foundations — Service Concourse',[46,84,17,10],[50,93]],
 ['lobby','Tower Foundations — Staff Cable Lobby',[2,96,8,12],[5,107]],
 ['pit','Tower Foundations — Elevator Pit',[22,96,13,12],[28,107]],
 ['dispatch','Tower Foundations — Freight Dispatch',[46,96,17,12],[54,107]],
 ['parking','Tower Foundations — Parking Control',[2,110,8,12],[5,121]],
 ['metro','Tower Foundations — Abandoned Metro Platform',[22,110,13,12],[28,121]],
 ['garage','Tower Foundations — Flooded Garage',[46,110,17,12],[53,121]],
 ['pump','Tower Foundations — Foundation Pump Room',[76,108,13,14],[82,121]]
]);
export function addFrozenCoreTowerFoundations(level){
 const n=level.tileSize,tiles=level.tiles.map(r=>[...r]);
 const fill=(a,b,c,d,t='.')=>{for(let y=c;y<d;y++)for(let x=a;x<b;x++)tiles[y][x]=t;};
 for(const [,,[x,y,w,h]] of TOWER_FOUNDATION_SPACES)fill(x,x+w,y,y+h);
 // Dry off-center entrances remain in the old Flooded Exchange and
 // Battery Store; no access to the original thermal rack or offices.
 fill(11,15,80,81,'D');fill(41,44,80,81,'D');
 for(const f of [94,108,122])for(const x of [10,21,35,45,63])fill(x,x+1,f-4,f,'D');
 fill(75,76,118,122,'D');
 for(const [a,b,first] of [[11,21,83],[36,45,83],[64,75,87]]){
  for(let y=first;y<122;y+=3)fill(a+1,b-1,y,y+1,'=');
  for(const f of [94,108]){for(const y of [f-1,f+1])fill(a,b,y,y+1,'.');fill(a,b,f,f+1,'=');}
 }
 // A switch on the east side unlocks the upper concourse shortcut.
 // West half remains accessible from the west and the lower floor.
 fill(55,56,84,90,'#');fill(55,56,90,94,'U');tiles[93][59]='T';
 // Native internal floor hatch and workshop platforms make an alternate
 // route down into the dispatch hall, avoiding the upper shutter.
 fill(49,53,94,96,'D');for(const y of [98,101,104,107])fill(49,53,y,y+1,'=');
 // The middle elevator pit is tall enough to see its overhead machinery.
 for(const [a,b,y] of [[24,31,100],[25,33,104],[48,54,102],[55,61,105],[78,85,114]])fill(a,b,y,y+1,'=');
 // Native water basin below walkable garage gratings. Electrical hazard
 // is kept off mandatory path at the pump collection spur.
 fill(51,59,122,124,'~');fill(50,60,120,121,'=');fill(80,83,122,124,'~');fill(79,84,120,121,'=');
 tiles[93][28]='S';tiles[107][5]='S';tiles[121][82]='S';tiles[121][5]='S';
 const art=(id,ref,x,w,h,f,depth=-145)=>level.decals.push({id:'tower-foundation-'+id,name:ref,model:{ref},x:x*n,y:(f-h)*n,w:w*n,h:h*n,baseW:w*n,baseH:h*n,depth,rotation:0,anchor:'bottom',labTheme:true});
 for(const [id,name,rect] of TOWER_FOUNDATION_SPACES){
  const [x,y,w,h]=rect;level.regions.push({id:'frozen-tower-foundation-'+id,name,rect:[...rect],color:'#536b76'});
  level.frozenCoreCampaign.rooms.push({id:'industrial-lab',section:'tower-foundation-'+id,name,biome:'high-rises',minX:x*n,maxX:(x+w)*n,minY:y*n,maxY:(y+h)*n,floorY:(y+h)*n});
 }
 for(const [x,w] of [[11,10],[36,9],[64,11]])for(const f of [94,108,122]){
  art('shaft-'+x+'-'+f,'Frozen Core — Elevator cable wall',x,w,14,f,-140);
  art('shaft-light-'+x+'-'+f,'Dark Props — Caged wall lamp',x+1,1,1.6,f-4,-40);
 }
 for(const [id,ref,x,w,h,f] of [
 ['security','Frozen Core — Human-scale office backdrop',2,8,11,94],['motor','Frozen Core — Elevator cable wall',22,13,11,94],['concourse','Frozen Core — Parking garage bay',46,17,10,94],
 ['lobby','Frozen Core — Human-scale office backdrop',2,8,12,108],['pit','Frozen Core — Elevator cable wall',22,13,12,108],['dispatch','Frozen Core — Human-scale loading dock',46,17,12,108],
 ['parking','Frozen Core — Parking garage bay',2,8,12,122],['metro','Frozen Core — Metro service platform',22,13,12,122],['garage','Frozen Core — Parking garage bay',46,17,12,122],['pump','Frozen Core — Ribbed switchgear bay',76,13,14,122]
 ])art(id,ref,x,w,h,f,-135);
 art('security-desk','Dark Props — Desk and terminal',3,2.1,1.75,94,-35);
 art('motor-relay','Frozen Core — Copper relay stack',27,3.3,5.8,94,-55);
 art('staff-lockers','Dark Props — Locker bank',3,3,2.8,108,-45);
 art('dispatch-crates','Dark Props — Cargo crate',56,2.2,1.6,108,-35);
 art('pump-pipes','Blue Lab — Foreground pipe',76,12,1.2,115,-54);
 art('parking-call','Dark Props — Emergency call box',5,1.1,1.8,122,-35);
 art('pump-call','Dark Props — Emergency call box',82,1.1,1.8,122,-35);
 for(const [x,y] of [[30,93],[57,107],[53,121],[79,121]])level.enemies.push({type:'husk',x,y,respawnOnRoomEntry:false});
 return {...level,tiles:tiles.map(r=>r.join(''))};
}
