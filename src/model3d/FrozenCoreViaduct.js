// Authored content only. All paths, hazards, reward and barriers use stock
// Level Editor tiles and existing Model Editor placements.
export const VIADUCT_SPACES=Object.freeze([
 {id:'masonry-threshold',name:'Masonry Threshold',rect:[493,1,23,26],floor:27,witness:[505,25]},
 {id:'transfer-hall',name:'Snowed-in Transfer Hall',rect:[516,1,30,26],floor:27,witness:[535,25]},
 {id:'tram-incline',name:'Tram Incline',rect:[546,1,28,26],floor:24,witness:[558,22]},
 {id:'viaduct-walk',name:'Viaduct Streetwalk',rect:[574,1,32,23],floor:24,witness:[589,22]},
 {id:'signal-tower',name:'Signal Tower Junction',rect:[606,1,17,40],floor:24,witness:[612,22]},
 {id:'courier-vestibule',name:'Courier Vestibule',rect:[623,1,23,23],floor:24,witness:[637,22]},
 {id:'live-trench',name:'Live Cable Trench',rect:[524,30,28,11],floor:41,witness:[537,39]},
 {id:'brake-house',name:'Brake House',rect:[552,30,23,11],floor:41,witness:[560,39]},
 {id:'storm-drain',name:'Storm Drain',rect:[575,30,41,11],floor:41,witness:[590,39]}
]);
const M={
 portal:'Frozen Core — Soot-brick viaduct portal',signal:'Frozen Core — Iron signal gantry',
 city:'Expedition — Destroyed city',roof:'Expedition — Rooftop skyline',road:'Expedition — Interstate',
 office:'Dark Scenery — Office',lockers:'Dark Props — Locker bank',desk:'Dark Props — Desk and terminal',
 cable:'Dark Props — Hanging cables',lamp:'Dark Props — Caged wall lamp',box:'Dark Props — Emergency call box',
 crate:'Dark Props — Cargo crate',pipe:'Blue Lab — Foreground pipe',dock:'Dark Scenery — Loading dock',
 barrel:'Dark Props — Industrial barrel',rail:'Frozen Core — Service gantry',bench:'Dark Props — Waiting bench'
};
export function addFrozenCoreViaduct(level){
 const start=level.width-1,width=647,height=level.height,n=level.tileSize;
 const tiles=level.tiles.map((row,y)=>[...row+Array.from({length:width-level.width},(_,i)=>
  y===0||y>=27||i===width-level.width-1?'#':'.').join('')]);
 const patch=(x0,x1,y0,y1,t='#')=>{
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)tiles[y][x]=t;
 };
 const row=(x0,x1,y,t)=>patch(x0,x1,y,y+1,t);
 const door=(x,floor)=>{
  patch(x,x+1,1,floor-2);
  patch(x,x+1,floor-2,floor,'D');
 };
 // Existing lookout is unchanged except for the new opening at its east wall.
 door(start,27);door(516,27);door(546,27);
 // Ascend three real roadbed ramps to the elevated tram line. Run both
 // directions on the same geometry; there are no collisionless prop ramps.
 tiles[26][550]='^';patch(551,556,26,27);
 tiles[25][555]='^';patch(556,561,25,27);
 tiles[24][560]='^';patch(561,646,24,27);
 door(574,24);door(606,24);door(623,24);
 // One early crossing of the same stock packed snow the player just melted.
 patch(576,577,1,21);patch(576,577,21,24,'N');
 row(585,593,24,'<');row(598,603,21,'=');
 // Lower service route from the concourse grating to the signal tower.
 patch(524,623,30,41,'.');patch(524,529,27,30,'.');
 row(524,529,27,'=');patch(616,623,24,30,'.');row(616,623,24,'=');
 for(const x of [552,575]){
  patch(x,x+1,30,39);
  patch(x,x+1,39,41,'D');
 }
 // Junction shares a continuous vertical shaft with its upper room. A
 // deliberate step-off from either terminus returns to the regular route.
 patch(615,616,30,38,'#');patch(615,616,38,41,'D');
 for(const [a,b,y] of [[616,622,39],[618,623,37],[616,622,35],
  [618,623,33],[616,622,31],[618,623,29],[616,622,27]])row(a,b,y,'=');
 // Walk the live trench using dry grating. Native wire contact is optional
 // damage, never a requirement to reach the recovery point.
 row(538,546,40,'e');row(536,541,38,'=');row(541,547,38,'=');
 row(548,551,39,'=');
 // Side stash in the brake house. Saw the planks and hop off the floor into
 // it for a native checkpoint and full-health recovery; the lane stays open.
 patch(561,562,30,34);patch(561,562,34,37,'W');
 patch(570,571,30,38);row(561,571,37,'#');tiles[36][566]='S';tiles[23][613]='S';
 // A shallower outlet here uses the same native wading physics as the cave,
 // but trades the long swim for a short hop over half-submerged storm grates.
 patch(589,601,39,41,'~');row(586,591,38,'=');row(595,598,38,'=');row(601,606,38,'=');
 const add=(id,ref,x,w,h,floor,z=-140)=>level.decals.push({
  id:'viaduct-'+id,name:ref,model:{ref},x:x*n,y:(floor-h)*n,w:w*n,h:h*n,
  baseW:w*n,baseH:h*n,depth:z,rotation:0,anchor:'bottom',labTheme:true
 });
 // Distinct silhouettes from the adjoining steel wing: street retaining
 // arches, an exposed gantry, and a narrower brick-lined service trench.
 for(const p of [
  ['threshold-city',M.city,494,22,17,27,-235],
  ['threshold-portal',M.portal,494,21,18,27,-43],
  ['transfer-back',M.office,517,28,16,27,-166],
  ['transfer-arch-west',M.portal,517.5,12,12,27,-68],
  ['transfer-arch-east',M.portal,530,14.5,13.5,27,-78],
  ['tram-footing',M.road,547,27,20,27,-230],
  ['tram-gantry',M.signal,550,22,18,24,-87],
  ['street-sky',M.city,575,29,19,24,-240],
  ['street-arch',M.portal,577,14,15,24,-79],
  ['street-gantry',M.signal,593,12,12,24,-69],
  ['signal-back',M.roof,607,16,21,24,-205],
  ['signal-gantry',M.signal,607,15,21,24,-66],
  ['vestibule-wall',M.portal,624,21,17,24,-82],
  ['vestibule-sky',M.roof,624,21,18,24,-220],
  ['trench-arch-west',M.portal,525,12,10,41,-123],
  ['trench-arch-east',M.portal,538,13,10,41,-130],
  ['brake-shell',M.dock,553,22,10,41,-158],
  ['brake-gantry',M.signal,556,14,10,41,-80],
  ['drain-far-wall-west','Frozen Core — Ribbed switchgear bay',575,22,11.5,41,-230],
  ['drain-far-wall-east','Frozen Core — Ribbed switchgear bay',596.5,22,11.5,41,-230],
  ['drain-arch-west',M.portal,575.5,16,10,41,-84],
  ['drain-arch-east',M.portal,591.5,16,10,41,-82],
  ['drain-outlet',M.portal,607.5,14,10,41,-78],
  ['riser-iron',M.rail,616,6.5,16,41,-90],
  ['transfer-bench',M.bench,532,4,2.3,27,-30],
  ['transfer-board',M.box,534,1.2,2.1,24,-45],
  ['tram-cable',M.cable,557,3.3,6,22,-72],
  ['street-crate',M.crate,597,2.2,2,24,-72],
  ['tower-panel',M.box,611,1.25,2,22,-70],
  ['outer-desk',M.desk,635,4.9,4,24,-65],
  ['outer-lockers',M.lockers,641,3.4,5,24,-56],
  ['trench-pipe',M.pipe,527,22,2.3,36,-68],
  ['brake-console',M.box,560,1,2.3,37,-48],
  ['brake-crates',M.crate,567.5,1.8,1.8,37,-58],
  ['drain-pipe',M.pipe,579,25,2.1,35.8,-63],
  ['drain-stanchion',M.barrel,605,1.4,2,41,-62]
 ])add(...p);
 for(const space of VIADUCT_SPACES){
  level.regions.push({id:'viaduct-'+space.id,name:space.name,rect:space.rect,color:'#433a33'});
  if(space.rect[1]===1)level.frozenCoreCampaign.rooms.push({
   id:space.id==='viaduct-walk'?'rooftop-skyline':'office-interior',section:space.id,name:space.name,
   biome:'urban-infrastructure',minX:space.rect[0]*n,maxX:(space.rect[0]+space.rect[2])*n,floorY:space.floor*n
  });
 }
 for(const [x,y,type] of [[510,25,'husk'],[539,25,'husk'],[564,22,'husk-fast'],
  [583,22,'husk'],[611,22,'husk-fast'],[548,39,'husk'],[573,39,'husk'],[608,39,'husk-fast']])
  level.enemies.push({type,x,y,respawnOnRoomEntry:false});
 level.width=width;level.tiles=tiles.map(row=>row.join(''));return level;
}
