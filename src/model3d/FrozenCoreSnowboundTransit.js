// Abandoned snowbound transit complex beneath the old brake house.
// Two dry access hatches enter/leave the same existing room; caves and
// railway service rooms are staggered at different elevations.
export const SNOWBOUND_TRANSIT_SPACES=Object.freeze([
 ['west-lift','Intake Stair',[550,42,9,32],[554,73]],
 ['east-lift','Return Stair',[569,42,7,15],[572,56]],
 ['shelter','Brake House Refuge',[560,44,8,13],[564,56]],
 ['depot','Buried Bus Depot',[577,44,7,13],[580,56]],
 ['controls','Signal Cabinet',[585,44,6,13],[588,56]],
 ['office','Transit Control',[592,44,11,13],[598,56]],
 ['wind','Windcut Concourse',[560,59,20,15],[568,73]],
 ['shelf','Ice Shelf',[581,59,10,15],[585,73]],
 ['drift','Drift Stair',[592,59,11,41],[597,99]],
 ['ravine','Buried Escarpment',[550,76,14,24],[555,99]],
 ['cathedral','Ice-Walled Terminal',[565,77,14,21],[570,97]],
 ['station','Shattered Platform',[580,77,11,14],[585,90]],
 ['collapse','Collapsed Track Bed',[580,93,11,7],[584,99]],
 ['bedrock','Wind-scoured Bedrock',[550,102,13,20],[555,121]],
 ['cistern','Frozen Storm Cistern',[564,103,14,19],[565,121]],
 ['maintenance','Maintenance Shelter',[579,103,12,10],[584,112]],
 ['refuge','Last Transit Refuge',[579,115,12,7],[584,121]],
 ['vent','Ventilation Bore',[592,102,11,20],[597,121]]
]);
export function addFrozenCoreSnowboundTransit(level){
 const n=level.tileSize,tiles=level.tiles.map(r=>[...r]);
 const fill=(a,b,c,d,t='.')=>{for(let y=c;y<d;y++)for(let x=a;x<b;x++)tiles[y][x]=t;};
 for(const [,,[x,y,w,h]] of SNOWBOUND_TRANSIT_SPACES)fill(x,x+w,y,y+h);
 fill(555,559,41,42,'D');fill(570,574,41,42,'D');
 // Horizontal portals across compact concrete service areas and large
 // vaulted ice rooms. Offset floors have native approach ledges.
 for(const [x,f] of [[559,57],[568,57],[576,57],[591,57],[559,74],[580,74],[591,74],[564,98],[579,91],[591,91],[579,98],[591,100],[563,122],[591,113],[591,122]])fill(x,x+1,f-4,f,'D');
 const hatch=(a,b,f)=>{fill(a,b,f,f+2,'D');fill(a,b,f-1,f,'.');fill(a,b,f+2,f+3,'.');};
 hatch(570,574,57);hatch(595,599,57);hatch(554,558,74);hatch(583,587,91);hatch(554,558,100);hatch(595,599,100);hatch(583,587,113);
 // Staggered shelves are deliberately separated from door lips so that
 // floor hatches accept both drop-through and ordinary upward jumps.
 for(const [a,b,top,bottom,land] of [
 [550,559,44,74,[57]],[569,576,44,57,[]],[592,603,61,100,[74,91]],
 [550,564,78,100,[98]],[550,563,104,122,[]],[592,603,104,122,[113]]
 ]){
  for(let y=top;y<bottom;y+=3)fill(a+1,b-1,y,y+1,'=');
  for(const f of land){fill(a,b,f-1,f,'.');fill(a,b,f+1,f+2,'.');fill(a,b,f,f+1,'=');}
 }
 // Clear top and bottom of each vertical door after laying the shelves.
 for(const [a,b,f] of [[570,574,57],[595,599,57],[554,558,74],[583,587,91],[554,558,100],[595,599,100],[583,587,113]]){
  fill(a,b,f-1,f,'.');fill(a,b,f+2,f+3,'.');fill(a,b,f+3,f+4,'=');
 }
 // The old signal cabinet shutter opens only from its east control side.
 fill(584,585,44,53,'#');fill(584,585,53,57,'U');tiles[56][588]='T';
 // An optional lateral thaw shortcut in the deepest shelter; the vent
 // route is available without this lock, so progression cannot deadlock.
 fill(578,579,115,118,'#');fill(578,579,118,122,'N');
 // Rock/ice shoulders and irregular cavern roofs distinguish the natural
 // regions from the upper urban service chambers.
 for(const [a,b,c,d] of [[560,564,59,62],[564,566,59,60],[577,580,59,64],[581,584,59,62],[588,591,59,63],[565,568,77,80],[568,571,77,78],[575,579,77,82],[580,583,77,80],[588,591,77,81],[550,554,102,107],[559,563,102,105],[564,567,103,108],[575,578,103,106]])fill(a,b,c,d,'#');
 for(const [a,b,y] of [[563,571,67],[570,577,70],[582,587,68],[567,575,88],[573,579,91],[581,590,98],[551,562,98],[581,587,108],[564,569,113]])fill(a,b,y,y+1,'=');
 // Broad walkable bridge over a shallow subzero stormwater pocket.
 fill(568,575,122,124,'~');fill(567,576,120,121,'=');
 // Native save points and original campaign enemies, with no new ability.
 for(const [x,y] of [[564,56],[598,56],[567,73],[570,97],[584,112],[582,121]])tiles[y][x]='S';
 const art=(id,ref,x,w,h,f,depth=-145)=>level.decals.push({id:'snowbound-transit-'+id,name:ref,model:{ref},x:x*n,y:(f-h)*n,w:w*n,h:h*n,baseW:w*n,baseH:h*n,depth,rotation:0,anchor:'bottom',labTheme:true});
 for(const [id,name,rect] of SNOWBOUND_TRANSIT_SPACES){
  const [x,y,w,h]=rect;level.regions.push({id:'frozen-snowbound-transit-'+id,name:'Snowbound Transit — '+name,rect:[...rect],color:'#567f95'});
  level.frozenCoreCampaign.rooms.push({id:'ice-cave',section:'snowbound-transit-'+id,name:'Snowbound Transit — '+name,biome:'tundra',minX:x*n,maxX:(x+w)*n,minY:y*n,maxY:(y+h)*n,floorY:(y+h)*n});
 }
 for(const [id,ref,x,w,h,f] of [
 ['refuge-up','Frozen Core — Human-scale office backdrop',560,8,13,57],
 ['bus','Frozen Core — Parking garage bay',577,7,13,57],
 ['signal','Frozen Core — Ribbed switchgear bay',585,6,13,57],
 ['control','Frozen Core — Metro service platform',592,11,13,57],
 ['wind','Expedition — Glacial dune fields',560,20,15,74],
 ['shelf','Expedition — Subglacial rib arch',581,10,15,74],
 ['cathedral','Expedition — Tall glacial vault',565,14,21,98],
 ['station','Frozen Core — Metro service platform',580,11,14,91],
 ['collapse','Expedition — Ice needle chamber',580,11,7,100],
 ['cistern','Expedition — Frozen cascade',564,14,19,122],
 ['maintenance','Frozen Core — Human-scale loading dock',579,12,10,113],
 ['last-refuge','Frozen Core — Human-scale office backdrop',579,12,7,122]
 ])art(id,ref,x,w,h,f,-140);
 for(const [x,w,fs] of [[550,9,[57,74]],[569,7,[57]],[592,11,[74,91,100,113,122]],[550,14,[88,100]],[550,13,[112,122]]])for(const f of fs)art('ice-stair-'+x+'-'+f,'Expedition — Layered ice fissure',x,w,14,f,-140);
 art('wind-vault','Expedition — Tall glacial vault',560,20,15,74,-180);
 art('shelf-vault','Expedition — Tall glacial vault',581,10,15,74,-173);
 art('terminal-arch','Expedition — Subglacial rib arch',565,14,15,98,-100);
 // Frozen overburden behind the high ceilings softens the boundary
 // between artificial transit architecture and the enclosing ice.
 for(const [x,w] of [[560,8],[577,7],[585,6],[592,11]])
  art('transit-overburden-'+x,'Expedition — Layered ice fissure',x,w,10,53,-158);
 art('depot-tram','Frozen Core — Snowbound tram carriage',577,7,3.3,57,-56);
 art('station-tram','Frozen Core — Snowbound tram carriage',581,9,4.2,91,-64);
 art('terminal-frozen-platform','Frozen Core — Metro service platform',565,14,7,98,-52);
 art('shelter-desk','Dark Props — Desk and terminal',562,1.8,1.45,57,-40);
 art('control-locker','Dark Props — Filing cabinet',600,1.1,1.8,57,-40);
 art('refuge-locker','Dark Props — Locker bank',589,1.6,2.0,122,-40);
 art('refuge-bed','Dark Props — Hospital bed',583,2.3,1.2,122,-40);
 for(const [x,y] of [[581,56],[569,73],[585,90],[570,97],[555,121],[587,121]])level.enemies.push({type:'husk',x,y,respawnOnRoomEntry:false});
 return {...level,tiles:tiles.map(r=>r.join(''))};
}
