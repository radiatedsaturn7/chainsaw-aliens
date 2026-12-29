// Level data only: the native Level Editor can paint every tile in this wing.
// x/y room rects use tiles; placed assets use existing Model Editor references.
export const EAST_WORKS_SPACES=Object.freeze([
 {id:'thaw-lock',name:'Thaw Lock',x:317,y:1,w:26,h:26,style:'tundra',floor:27},
 {id:'freight-concourse',name:'Freight Concourse',x:343,y:1,w:27,h:27,style:'industrial-lab',floor:27},
 {id:'gantry-crossing',name:'Busbar Gantry',x:370,y:1,w:26,h:27,style:'industrial-lab',floor:27},
 {id:'switchgear-gallery',name:'Switchgear Gallery',x:396,y:1,w:26,h:27,style:'industrial-lab',floor:27},
 {id:'coolant-pump',name:'Coolant Pump Hall',x:355,y:30,w:35,h:11,style:'industrial-lab',floor:41},
 {id:'filter-tunnels',name:'Filter Tunnels',x:390,y:30,w:32,h:11,style:'industrial-lab',floor:41},
 {id:'spillway-riser',name:'Spillway Riser',x:422,y:1,w:9,h:40,style:'industrial-lab',floor:27},
 {id:'relay-control',name:'Relay Control',x:431,y:1,w:19,h:26,style:'industrial-lab',floor:27},
 {id:'counterweight-yard',name:'Counterweight Yard',x:450,y:1,w:20,h:26,style:'industrial-lab',floor:27},
 {id:'east-lookout',name:'East Lookout',x:470,y:1,w:23,h:26,style:'rooftop-skyline',floor:27}
]);
const AR=Object.freeze({
 wall:'Blue Lab — Wall bay',pipe:'Blue Lab — Foreground pipe',core:'Blue Lab — Reactor core',bay:'Blue Lab — Maintenance bay',
 cargo:'Dark Scenery — Loading dock',desk:'Dark Props — Desk and terminal',locker:'Dark Props — Locker bank',barrel:'Dark Props — Industrial barrel',
 pallet:'Dark Props — Wooden pallet',lamp:'Dark Props — Caged wall lamp',call:'Dark Props — Emergency call box',crate:'Dark Props — Cargo crate',
 ice:'Expedition — Ice cave',snow:'Expedition — Tundra',city:'Expedition — Destroyed city',sky:'Expedition — Rooftop skyline',
 cable:'Dark Props — Hanging cables', regulator:'Frozen Core — Copper relay stack', bulkhead:'Frozen Core — Ribbed switchgear bay'
});
export function addFrozenCoreEastWorks(level){
 const oldWidth=level.width,width=494,height=level.height,size=level.tileSize;
 const tiles=level.tiles.map((row,y)=>[...row+Array.from({length:width-oldWidth},(_,i)=>y===0||y>=27||i===width-oldWidth-1?'#':'.').join('')]);
 const paint=(xa,xb,ya,yb,c='#')=>{for(let y=ya;y<yb;y++)for(let x=xa;x<xb;x++)tiles[y][x]=c;};
 const row=(a,b,y,c='#')=>paint(a,b,y,y+1,c);
 const opening=(x,floor,material='D')=>{
  const bottom=floor-2;paint(x,x+1,1,bottom,'#');paint(x,x+1,bottom,floor,material);
 };
 // Previously a solid world border. Stock compacted snow is meltable by the
 // ordinary flamethrower; an ordinary chainsaw cannot substitute.
 paint(317,318,1,23,'#');paint(317,318,23,27,'N');
 opening(343,27);opening(370,27);opening(396,27);opening(422,27);
 opening(431,27);opening(450,27);
 // Enclosed freight service branch. The top remains a continuous path; the
 // one-way entry is an explicit optional decision, not a gate on the chapter.
 paint(355,431,30,41,'.');
 paint(355,360,27,30,'.');row(355,360,27,'=');
 paint(423,431,27,30,'.');row(423,431,27,'=');
 paint(390,391,30,39,'#');paint(390,391,39,41,'D');
 paint(422,423,30,38,'#');paint(422,423,38,41,'D');
 // Upper catwalks and conveyor deck; lower platforms are native one-way
 // planks. Coolant has the standard water physics and no hazard damage.
 row(360,366,24,'=');row(377,384,24,'=');row(386,391,23,'=');
 row(398,410,27,'>');row(410,415,26,'#'); // raised maintenance landing
 tiles[26][409]='^';tiles[26][415]='v';
 row(404,408,23,'=');row(415,420,23,'=');
 paint(360,376,39,41,'~');
 row(359,364,38,'=');row(372,377,38,'=');row(377,382,37,'=');
 row(393,399,38,'=');row(401,407,36,'=');row(409,414,37,'=');
 row(424,429,39,'=');row(426,431,37,'=');row(424,429,35,'=');
 row(426,431,33,'=');row(424,429,31,'=');row(426,431,29,'=');
 // Existing counterweight switch: interact within six tiles of heavy debris.
 // No new lock type, no trigger code, and no runtime alteration.
 paint(470,471,1,23,'#');paint(470,471,23,27,'U');tiles[26][466]='T';
 row(435,440,24,'=');row(441,447,23,'=');row(478,484,24,'=');
 const decal=(id,ref,x,w,h,base=27,depth=-120,opts={})=>{
  level.decals.push({id:'east-works-'+id,name:ref,model:{ref},x:x*size,y:(base-h)*size,w:w*size,h:h*size,
   baseW:w*size,baseH:h*size,depth,rotation:0,anchor:'bottom',labTheme:true,...opts});
 };
 const decorate=(id,ref,from,to,h,floor=27,depth=-150)=>decal(id,ref,from,to-from,h,floor,depth);
 // One large silhouette per room first; retain play-plane contrast.
 decorate('thaw-shell',AR.snow,318,342,18,27,-225);
 decal('thaw-frame',AR.cargo,318,14,14,27,-100);
 decal('thaw-spill',AR.ice,318,13,15,27,-65);
 decorate('concourse-wall',AR.cargo,344,369,18,27,-152);
 decorate('gantry-wall',AR.bay,371,396,17,27,-159);
 decorate('switchgear-wall',AR.bulkhead,396,422,19,27,-163);
 decorate('pump-shell',AR.bay,356,383,10,41,-147);
 decorate('pump-return',AR.wall,382,390,9,41,-130);
 decorate('filter-west',AR.bulkhead,390,408,11,41,-149);
 decorate('filter-east',AR.wall,406,422,13,41,-151);
 decorate('riser-wall',AR.bay,423,431,25,41,-154);
 decorate('control-wall',AR.bulkhead,431,449,17,27,-154);
 decorate('yard-shell',AR.cargo,451,470,16,27,-180);
 decorate('lookout-sky',AR.sky,471,493,21,27,-275);
 decorate('lookout-city',AR.city,472,490,13,27,-225);

 const equipment=[
  ['concourse-bulkhead',AR.wall,345,8,10,27,-80],['concourse-stack',AR.crate,365.5,4.5,3.6,27,-60],
  ['concourse-marker',AR.call,353,1.1,2.4,24.8,-54],['concourse-pallet',AR.pallet,351,2.8,.8,27,-44],
  ['gantry-harness',AR.cable,374,4,7,22.1,-69],['gantry-rail',AR.pipe,376,15,2.5,21,-90],
  ['gantry-panel',AR.locker,387,4,6,27,-67],['switchgear-coil',AR.core,402,9.8,10.1,27,-60],
  ['switchgear-feed',AR.pipe,407,13.2,2.8,21.2,-90],['switchgear-bench',AR.desk,414,4.5,3.9,27,-70],
  ['pump-main',AR.regulator,367,8.5,8,41,-78],['pump-pipe',AR.pipe,362,20,2.4,34,-66],
  ['pump-rib',AR.wall,383,6.5,7.6,41,-83],['pump-control',AR.call,379,1.1,2,36.7,-60],
  ['filter-assembly',AR.core,398,8.5,8,41,-95],['filter-exhaust',AR.pipe,395,18,2.6,32.8,-61],
  ['filter-grate',AR.wall,414,6.1,8,41,-83],['riser-cabling',AR.cable,426.5,3.3,10.7,38,-72],
  ['relay-core',AR.regulator,438,10.8,11.6,27,-65],['relay-console',AR.desk,434,5,4.8,27,-55],
  ['relay-exhaust',AR.pipe,432,13.7,2.4,22,-99],['relay-locker',AR.locker,447,3.2,4.8,27,-55],
  ['counterweight-pulley',AR.pipe,457,12,2.7,19.4,-76],['switch-conduit',AR.cable,463,3,6,23,-87],
  ['counterweight-controls',AR.call,466,1.3,2.5,25,-50],['lookout-vantage',AR.pallet,477,4,1.2,27,-43],
  ['lookout-lockers',AR.locker,488,4,6,27,-75],
 ];
 for(const p of equipment)decal(...p);
 for(const [i,x,y] of [[0,325,22],[1,340,22],[2,346,22],[3,366,22],[4,372,22],[5,390,22],
  [6,400,22],[7,417,22],[8,358,36],[9,384,37],[10,393,35],[11,416,35],[12,423,33],
  [13,429,24],[14,434,21],[15,447,21],[16,454,22],[17,463,22]])
  decal('practical-'+i,AR.lamp,x,1.2,2.4,y,-55);
 for(const space of EAST_WORKS_SPACES){
  level.regions.push({id:'east-works-'+space.id,name:space.name,rect:[space.x,space.y,space.w,space.h],color:'#253c46'});
  if(space.y===1)level.frozenCoreCampaign.rooms.push({id:space.style,section:space.id,name:space.name,biome:'east-works',
   minX:space.x*size,maxX:(space.x+space.w)*size,floorY:space.floor*size});
 }
 level.enemies.push(...[[332,25,'husk'],[361,25,'husk'],[382,25,'husk-fast'],[408,25,'husk'],
  [383,38,'husk'],[414,39,'husk-fast'],[442,25,'husk'],[460,25,'husk']].map(([x,y,type])=>({type,x,y,respawnOnRoomEntry:false})));
 level.width=width;level.tiles=tiles.map(row=>row.join(''));return level;
}
