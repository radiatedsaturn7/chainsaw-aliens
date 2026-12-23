// Deep subglacial sea. Extends only the lower solid bedrock; previous
// campaign heights and collision floors stay as authored except dry shafts.
export const SUBGLACIAL_SEA_SPACES=Object.freeze([
 ['west','Subglacial Sea — Western Descent',[222,81,11,41],[227,121]],
 ['middle','Subglacial Sea — Crevasse Spine',[284,85,10,37],[288,120]],
 ['east','Subglacial Sea — Eastern Bore',[332,81,11,41],[337,121]],
 ['rime','Subglacial Sea — Rime Overhang',[234,85,17,9],[241,93]],
 ['crawl','Subglacial Sea — Narrow Drift',[252,88,12,6],[257,93]],
 ['arch','Subglacial Sea — Ancient Ice Arch',[265,85,18,9],[273,93]],
 ['cathedral','Subglacial Sea — Ice Cathedral',[234,96,17,26],[240,121]],
 ['balcony','Subglacial Sea — Glacier Balcony',[252,96,12,13],[258,108]],
 ['lower','Subglacial Sea — Buried Bedrock',[252,111,12,11],[257,121]],
 ['strata','Subglacial Sea — Split Strata',[265,96,18,26],[273,121]],
 ['shelf','Subglacial Sea — Tide Shelf',[295,86,17,15],[304,100]],
 ['vent','Subglacial Sea — Thaw Passage',[313,85,18,16],[320,100]],
 ['sea','Subglacial Sea — Black Ice Sea',[295,103,19,19],[304,121]],
 ['spring','Subglacial Sea — Mineral Spring',[315,103,16,19],[322,121]],
]);
export function addFrozenCoreSubglacialSea(level){
 const n=level.tileSize,tiles=level.tiles.map(r=>[...r]),height=126;
 if(level.height!==84||tiles.length!==84)throw Error('subglacial base height changed');
 while(tiles.length<height)tiles.push(Array(level.width).fill('#'));
 const fill=(a,b,c,d,t='.')=>{for(let y=c;y<d;y++)for(let x=a;x<b;x++)tiles[y][x]=t;};
 for(const [,,[x,y,w,h]] of SUBGLACIAL_SEA_SPACES)fill(x,x+w,y,y+h);
 // Two dry existing shaft bottoms; water recesses and prior cache walls
 // untouched. The east bore is reachable only through a late thaw throat.
 fill(222,226,80,81,'D');fill(339,343,80,81,'D');
 for(const [x,f] of [[233,94],[251,94],[264,94],[283,94],[251,109],[264,109],[233,122],[251,122],[264,122],[283,122],[294,101],[312,101],[331,101],[294,122],[314,122]])fill(x,x+1,f-4,f,'D');
 fill(326,327,97,101,'N');fill(326,327,85,97,'#');
 // Main climbing rails, with broad landings at every connection.
 for(const [a,b,top,landings] of [[222,233,84,[94,109,122]],[284,294,88,[94,101,109,122]],[332,343,84,[101,122]]]){
  for(let y=top;y<122;y+=3)fill(a+2,b-2,y,y+1,'=');
  for(const f of landings)if(f<122){for(let y=f-2;y<f+2;y++)if(y!==f)fill(a,b,y,y+1,'.');fill(a,b,f,f+1,'=');}
 }
 // Explicit final ledges ensure all shaft steps are <=4 tiles.
 fill(224,231,83,84,'=');fill(334,341,83,84,'=');
 // Tall cathedral and split-strata rooms have intermediate balcony
 // access and an open edge to descend; central hatches are optional.
 fill(234,251,109,110,'=');fill(265,283,109,110,'=');
 for(const y of [99,102,105,112,115,118]){fill(237,243,y,y+1,'=');fill(268,274,y,y+1,'=');}
 fill(256,260,109,111,'D');for(const y of [113,116,119])fill(256,260,y,y+1,'=');
 fill(317,321,101,103,'D');for(const y of [105,108,111,114,117,120])fill(317,321,y,y+1,'=');
 // Uneven natural ceilings and terraced shoulders are actual collision.
 for(const [a,b,c,d] of [
 [234,237,85,88],[237,239,85,86],[248,251,85,88],
 [252,254,88,89],[261,264,88,90],[265,268,85,88],[280,283,85,89],
 [234,238,96,100],[238,240,96,98],[247,251,96,101],
 [252,254,96,99],[262,264,96,100],[252,255,111,114],[262,264,111,113],
 [265,269,96,99],[269,271,96,97],[279,283,96,101],
 [295,299,86,89],[309,312,86,91],[313,316,85,89],[328,331,85,91],
 [295,299,103,108],[311,314,103,106],[315,318,103,107],[327,331,103,109]
 ])fill(a,b,c,d,'#');
 // Water under bridge shelves. Pools are optional but traversable; solid
 // bedrock beyond water is at most two tiles above native water floor.
 for(const [a,b] of [[242,249],[270,278],[300,310],[322,329]]){
  fill(a,b,122,124,'~');fill(a-1,b+1,120,121,'=');
 }
 for(const [x,y] of [[241,93],[258,108],[273,121],[304,100],[304,121],[322,121]])tiles[y][x]='S';
 const art=(id,ref,x,w,h,f,depth=-145)=>level.decals.push({id:'subglacial-'+id,name:ref,model:{ref},x:x*n,y:(f-h)*n,w:w*n,h:h*n,baseW:w*n,baseH:h*n,depth,rotation:0,anchor:'bottom',labTheme:true});
 for(const [id,name,rect] of SUBGLACIAL_SEA_SPACES){
  const [x,y,w,h]=rect;level.regions.push({id:'frozen-subglacial-'+id,name,rect:[...rect],color:'#426b88'});
  level.frozenCoreCampaign.rooms.push({id:'ice-cave',section:'subglacial-'+id,name,biome:'ice-cave',minX:x*n,maxX:(x+w)*n,minY:y*n,maxY:(y+h)*n,floorY:(y+h)*n});
 }
 for(const [x,w] of [[222,11],[284,10],[332,11]])for(const f of [94,108,122]){
  art('shaft-'+x+'-'+f,'Expedition — Layered ice fissure',x,w,14,f,-133);
  art('rope-'+x+'-'+f,'Dark Props — Hanging cables',x+1,.8,9,f,-60);
 }
 for(const [id,ref,x,w,h,f] of [
 ['rime','Expedition — Frozen cascade',234,17,9,94],['drift','Expedition — Layered ice fissure',252,12,6,94],['arch','Expedition — Subglacial rib arch',265,18,9,94],
 ['cathedral','Expedition — Tall glacial vault',234,17,26,122],['balcony','Expedition — Ice needle chamber',252,12,13,109],['bedrock','Expedition — Layered ice fissure',252,12,11,122],
 ['strata','Expedition — Tall glacial vault',265,18,26,122],['tide','Expedition — Frozen cascade',295,17,15,101],
 ['vent','Expedition — Layered ice fissure',313,18,16,101],['sea','Expedition — Tall glacial vault',295,19,19,122],['spring','Expedition — Frozen cascade',315,16,19,122]
 ])art(id,ref,x,w,h,f,-135);
 art('cathedral-arch','Expedition — Subglacial rib arch',235,15,18,122,-100);
 art('strata-ribbon','Expedition — Frozen cascade',268,10,19,122,-110);
 art('sea-arch','Expedition — Subglacial rib arch',298,14,16,122,-105);
 for(const [x,y] of [[241,92],[258,107],[270,120],[306,119],[320,119]])level.enemies.push({type:'husk',x,y,respawnOnRoomEntry:false});
 return {...level,height,tiles:tiles.map(r=>r.join(''))};
}
