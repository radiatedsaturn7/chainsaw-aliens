// Connected post-flame fault system. The original cache and independent
// eastern thaw throat protect both entrances; no pre-gas shortcut.
export const GLACIAL_FAULT_SPACES=Object.freeze([
 ['west','Glacial Fault — Research Descent',[282,33,11,47],[287,79]],
 ['east','Glacial Fault — Ice Chimney',[331,28,12,52],[337,79]],
 ['neck','Glacial Fault — Thaw Vent',[319,28,11,4],[322,31]],
 ['ribbon','Glacial Fault — Ribbon Ice',[294,33,12,13],[300,45]],
 ['bridge','Glacial Fault — Ice Bridge',[307,33,11,13],[312,45]],
 ['crown','Glacial Fault — Crystal Crown',[319,33,11,13],[324,45]],
 ['shelves','Glacial Fault — Fractured Shelves',[294,48,12,13],[300,60]],
 ['reeds','Glacial Fault — Frozen Reeds',[307,48,11,13],[312,60]],
 ['spill','Glacial Fault — Spillway',[319,48,11,13],[324,60]],
 ['basin','Glacial Fault — Blackwater Basin',[294,63,12,17],[300,79]],
 ['fossil','Glacial Fault — Fossil Gallery',[307,63,11,17],[312,79]],
 ['spring','Glacial Fault — Buried Spring',[319,63,11,17],[324,79]],
]);
export function addFrozenCoreGlacialFault(level){
 const n=level.tileSize,tiles=level.tiles.map(r=>[...r]);
 const fill=(a,b,c,d,t='.')=>{for(let y=c;y<d;y++)for(let x=a;x<b;x++)tiles[y][x]=t;};
 for(const [,,[x,y,w,h]] of GLACIAL_FAULT_SPACES)fill(x,x+w,y,y+h);
 // Original research cache eastern wall; the cache's existing N remains.
 fill(281,282,76,80,'D');
 // Exit strictly east of original post-gas thaw lock. Three tiles of
 // approach prevent the door camera from crossing still-solid ice.
 fill(320,324,27,28,'D'); fill(330,331,28,32,'D');fill(326,327,28,32,'N');
 for(const f of [46,61,80])for(const x of [293,306,318,330])fill(x,x+1,f-4,f,'D');
 for(const [a,b] of [[282,293],[331,343]])for(const y of [31,34,37,40,43,46,49,52,55,58,61,64,67,70,73,76]){
  if(a===282&&y<34)continue;
  const full=y===46||y===61;fill(full?a:a+2,full?b:b-2,y,y+1,'=');
 }
 // East chimney needs a full landing to the vent. Room N is independent.
 fill(331,343,32,33,'=');fill(331,343,31,32,'.');
 // Irregular vaulted roof edges leaving all gate openings and walking
 // channels clear, and rough stone steps at selected pool bottoms.
 for(const [a,b,c,d] of [
 [294,297,33,36],[297,299,33,34],[304,306,33,37],
 [307,309,33,35],[315,318,33,37],[319,322,33,35],[327,330,33,36],
 [294,296,48,52],[296,298,48,49],[303,306,48,51],
 [307,310,48,50],[316,318,48,52],[319,321,48,51],[328,330,48,53],
 [294,297,63,67],[297,299,63,64],[303,306,63,66],
 [307,309,63,65],[314,318,63,67],[319,322,63,66],[327,330,63,68]
 ])fill(a,b,c,d,'#');
 // A descending inner shortcut and ice bridge are optional, not a trap.
 fill(300,304,46,48,'D');for(const y of [50,53,56,59])fill(300,304,y,y+1,'=');
 fill(311,315,61,63,'D');for(const y of [65,68,71,74,77])fill(311,315,y,y+1,'=');
 fill(297,304,80,82,'~');fill(296,305,78,79,'=');
 fill(322,328,80,82,'~');fill(321,329,78,79,'=');
 // Upper ice bridge and ledges can be traversed with single jumps.
 fill(308,316,44,45,'=');fill(320,328,58,59,'=');
 for(const [x,y] of [[312,45],[299,60],[324,79],[322,31]])tiles[y][x]='S';
 const art=(id,ref,x,w,h,f,depth=-145)=>level.decals.push({id:'glacial-fault-'+id,name:ref,model:{ref},x:x*n,y:(f-h)*n,w:w*n,h:h*n,baseW:w*n,baseH:h*n,depth,rotation:0,anchor:'bottom',labTheme:true});
 for(const [id,name,rect] of GLACIAL_FAULT_SPACES){
  const [x,y,w,h]=rect;level.regions.push({id:'frozen-glacial-fault-'+id,name,rect:[...rect],color:'#547c9c'});
  level.frozenCoreCampaign.rooms.push({id:'ice-cave',section:'glacial-fault-'+id,name,biome:'ice-cave',minX:x*n,maxX:(x+w)*n,minY:y*n,maxY:(y+h)*n,floorY:(y+h)*n});
 }
 for(const [x,w] of [[282,11],[331,12]])for(const f of [46,61,80]){
  art('shaft-'+x+'-'+f,'Expedition — Layered ice fissure',x,w,15,f,-130);
  art('shaft-lights-'+x+'-'+f,'Dark Props — Caged wall lamp',x+2,1,1.6,f-3,-39);
 }
 for(const [id,ref,x,w,h,f] of [
 ['ribbon','Expedition — Frozen cascade',294,12,13,46],['bridge','Expedition — Tall glacial vault',307,11,13,46],['crown','Expedition — Ice needle chamber',319,11,13,46],
 ['shelf','Expedition — Layered ice fissure',294,12,13,61],['reeds','Expedition — Ice needle chamber',307,11,13,61],['spill','Expedition — Frozen cascade',319,11,13,61],
 ['basin','Expedition — Tall glacial vault',294,12,17,80],['fossil','Expedition — Ice needle chamber',307,11,17,80],['spring','Expedition — Frozen cascade',319,11,17,80]
 ])art(id,ref,x,w,h,f,-135);
 art('vent','Frozen Core — Thermal research lab',319,7,4,32,-100);
 art('spring-pipe','Blue Lab — Foreground pipe',320,8,1.1,70,-60);
 art('fossil-light','Dark Props — Caged wall lamp',310,1,1.5,76,-40);
 art('blackwater','Dark Props — Hanging cables',295,.7,8,77,-70);
 art('spring-save','Dark Props — Emergency call box',324,1,1.7,80,-35);
 art('shelves-save','Dark Props — Emergency call box',299,1,1.7,61,-35);
 for(const [x,y] of [[302,78],[314,59],[322,44],[334,78]])level.enemies.push({type:'husk',x,y,respawnOnRoomEntry:false});
 return {...level,tiles:tiles.map(r=>r.join(''))};
}
