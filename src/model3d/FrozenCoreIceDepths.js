// A glacial reservoir below the original flooded tunnel. Three terraces
// between two ice fissures; a sealed eastern cache is an optional late
// flamethrower return. Organic stepped rock edges are actual native solids.
export const ICE_DEPTH_SPACES=Object.freeze([
 ['west','Ice Depths — Western Fissure',[222,42,11,38],[227,77]],
 ['east','Ice Depths — Eastern Fissure',[259,42,11,38],[265,77]],
 ['grove','Ice Depths — Ice Needle Grotto',[234,42,11,11],[238,52]],
 ['meltwater','Ice Depths — Meltwater Shelf',[246,42,12,11],[251,52]],
 ['blue','Ice Depths — Blue Wall Gallery',[234,55,11,11],[238,65]],
 ['falls','Ice Depths — Frozen Cascade',[246,55,12,11],[251,65]],
 ['lake','Ice Depths — Subglacial Lake',[234,68,11,12],[238,79]],
 ['drain','Ice Depths — Drainage Cavern',[246,68,12,12],[251,79]],
 ['cache','Ice Depths — Sealed Research Cache',[271,68,10,12],[276,79]],
]);
export function addFrozenCoreIceDepths(level){
 const n=level.tileSize,tiles=level.tiles.map(row=>[...row]);
 const fill=(a,b,c,d,t='.')=>{for(let y=c;y<d;y++)for(let x=a;x<b;x++)tiles[y][x]=t;};
 for(const [,,[x,y,w,h]] of ICE_DEPTH_SPACES)fill(x,x+w,y,y+h);
 // Dry positions at both ends of the original flooded tunnel.
 for(const [a,b] of [[224,228],[264,268]])fill(a,b,41,42,'D');
 for(const [x,f] of [[233,53],[245,53],[258,53],[233,66],[245,66],[258,66],[233,80],[245,80],[258,80]])fill(x,x+1,f-4,f,'D');
 // A native D plus adjacent frozen throat preserves the camera boundary
 // when the optional meltable ice clears. This is never on the main loop.
 fill(270,271,76,80,'D');fill(274,275,76,80,'N');fill(274,275,68,76,'#');
 // Actual stepped cave contours at the ceiling and lower edges. Leave
 // the door clearances and central single-jump path open.
 for(const [a,b,c,d] of [
  [234,236,42,45],[236,238,42,43],[243,245,42,44],
  [246,248,42,44],[256,258,42,45],[254,256,42,43],
  [234,235,55,57],[235,237,55,56],[243,245,55,58],
  [246,248,55,57],[256,258,55,58],
  [234,237,68,71],[237,239,68,69],[244,245,68,70],
  [246,249,68,70],[256,258,68,71],[279,281,68,71]
 ])fill(a,b,c,d,'#');
 // Wide continuous grate landings at each door threshold; open side allows
 // a controlled fall except at the thresholds, where down+jump works.
 for(const [a,b] of [[222,233],[259,270]])for(const y of [44,47,50,53,56,59,62,66,69,72,76]){
  const full=y===53||y===66;fill(full?a:a+2,full?b:b-2,y,y+1,'=');
 }
 // Two narrow vertical passages are optional shortcuts, not necessary to
 // use the two main shafts. Their landing stairs use native one-way grates.
 fill(237,241,53,55,'D');fill(237,241,57,58,'=');fill(237,241,60,61,'=');fill(237,241,63,64,'=');
 fill(250,254,66,68,'D');fill(250,254,70,71,'=');fill(250,254,73,74,'=');fill(250,254,76,77,'=');
 // Native water recesses with a dry bridge and a two-tile bottom. No new
 // swimming mechanic; Rob can jump from each recess to the adjacent rock.
 fill(235,243,51,52,'=');
 fill(237,242,80,82,'~');fill(236,243,78,79,'=');
 fill(250,255,80,82,'~');fill(249,256,78,79,'=');
 tiles[52][248]='S';tiles[65][238]='S';tiles[79][255]='S';tiles[79][276]='S';
 const art=(id,ref,x,w,h,f,depth=-145)=>level.decals.push({id:'ice-depth-'+id,name:ref,model:{ref},x:x*n,y:(f-h)*n,w:w*n,h:h*n,baseW:w*n,baseH:h*n,depth,rotation:0,anchor:'bottom',labTheme:true});
 for(const [id,name,rect] of ICE_DEPTH_SPACES){
  const [x,y,w,h]=rect;level.regions.push({id:'frozen-ice-depth-'+id,name,rect:[...rect],color:'#6489a4'});
  level.frozenCoreCampaign.rooms.push({id:'ice-cave',section:'ice-depth-'+id,name,biome:'ice-cave',minX:x*n,maxX:(x+w)*n,minY:y*n,maxY:(y+h)*n,floorY:(y+h)*n});
 }
 for(const [x,w] of [[222,11],[259,11]])for(const f of [54,67,80]){
  art('fissure-'+x+'-'+f,'Expedition — Layered ice fissure',x,w,13,f,-130);
  art('rope-'+x+'-'+f,'Dark Props — Hanging cables',x+.5,.8,9,f,-65);
  art('lamp-'+x+'-'+f,'Dark Props — Caged wall lamp',x+2,1,1.6,f-3,-42);
 }
 const caves=[
 ['grove','Expedition — Ice needle chamber',234,11,11,53],
 ['shelf','Expedition — Tall glacial vault',246,12,11,53],
 ['blue','Expedition — Layered ice fissure',234,11,11,66],
 ['falls','Expedition — Frozen cascade',246,12,11,66],
 ['lake','Expedition — Ice needle chamber',234,11,12,80],
 ['drain','Expedition — Tall glacial vault',246,12,12,80],
 ['cache','Expedition — Frozen cascade',271,10,12,80]
 ];
 for(const [id,ref,x,w,h,f] of caves)art(id+'-vault',ref,x,w,h,f,-130);
 art('meltwater-save','Dark Props — Emergency call box',248,1.2,1.8,53,-37);
 art('supply-case','Dark Props — Cargo crate',239,1.8,1.5,66,-43);
 art('lake-lamp','Dark Props — Caged wall lamp',235,1.1,1.6,75,-45);
 art('drain-pipe','Blue Lab — Foreground pipe',247,10,1.2,71,-75);
 art('drain-save','Dark Props — Emergency call box',255,1,1.7,80,-35);
 art('research-bay','Frozen Core — Thermal research lab',273,8,6,80,-120);
 art('research-relay','Frozen Core — Copper relay stack',274,3,4,80,-45);
 art('cache-save','Dark Props — Emergency call box',276,1,1.7,80,-35);
 // Cave-like silhouettes, not another row of industrial props.
 for(const [x,y] of [[227,78],[240,64],[252,78],[263,78]])level.enemies.push({type:'husk',x,y,respawnOnRoomEntry:false});
 return {...level,tiles:tiles.map(r=>r.join(''))};
}
