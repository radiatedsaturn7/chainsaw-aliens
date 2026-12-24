// Reconstructed from the saved native Playtest floorplan. Coordinates are tile units.
// Only native door, platform, solid and save tiles; no new editor mechanics.
export const OFFICE_CLUSTER_SPACES=Object.freeze([
 [
  "records-stair",
  "Records Stairwell",
  [
   64,
   1,
   8,
   15
  ],
  [
   68,
   15
  ]
 ],
 [
  "reception",
  "Executive Reception",
  [
   73,
   1,
   8,
   7
  ],
  [
   77,
   7
  ]
 ],
 [
  "personnel-archive",
  "Personnel Archive",
  [
   73,
   9,
   8,
   7
  ],
  [
   79,
   15
  ]
 ],
 [
  "service-elevation",
  "Service Elevation",
  [
   82,
   1,
   8,
   15
  ],
  [
   86,
   15
  ]
 ],
 [
  "rooftop-stair",
  "Rooftop Utility Stair",
  [
   91,
   1,
   8,
   15
  ],
  [
   96,
   14
  ]
 ]
]);
const PATCHES=Object.freeze([[72,1,"#"],[81,1,"#"],[90,1,"#"],[72,2,"#"],[81,2,"#"],[90,2,"#"],[72,3,"#"],[81,3,"#"],[90,3,"#"],[72,4,"D"],[81,4,"D"],[90,4,"#"],[72,5,"D"],[81,5,"D"],[90,5,"#"],[72,6,"D"],[81,6,"D"],[90,6,"#"],[72,7,"D"],[77,7,"S"],[81,7,"D"],[90,7,"#"],[94,7,"===="],[66,8,"======##########======"],[90,8,"#"],[72,9,"#"],[81,9,"#"],[90,9,"#"],[67,10,"=====#"],[81,10,"#"],[85,10,"=====#====="],[72,11,"#"],[81,11,"#"],[90,11,"#"],[72,12,"D"],[81,12,"#"],[90,12,"D"],[65,13,"====="],[72,13,"D"],[74,13,"======"],[81,13,"#"],[84,13,"======D"],[92,13,"======="],[72,14,"D"],[81,14,"#"],[90,14,"D"],[72,15,"D"],[81,15,"#"],[90,15,"D"],[92,15,"======"],[74,16,"DDD"],[93,16,"DDD"],[73,19,"======"],[91,19,"======="],[76,21,"==="],[93,22,"====="],[76,24,"==="]]);
const ART=Object.freeze([
 [
  "records",
  "Dark Scenery \u2014 Office",
  64,
  8,
  15,
  16,
  -155
 ],
 [
  "reception",
  "Dark Scenery \u2014 Office",
  73,
  8,
  7,
  8,
  -155
 ],
 [
  "archive",
  "Dark Scenery \u2014 Office",
  73,
  8,
  7,
  16,
  -155
 ],
 [
  "elevation",
  "Frozen Core \u2014 Service gantry",
  82,
  8,
  15,
  16,
  -115
 ],
 [
  "roof-stair",
  "Frozen Core \u2014 Service gantry",
  91,
  8,
  15,
  16,
  -115
 ],
 [
  "desk",
  "Dark Props \u2014 Desk and terminal",
  74,
  3,
  3,
  8,
  -64
 ],
 [
  "archive-locker",
  "Dark Props \u2014 Locker bank",
  75,
  3,
  4,
  16,
  -65
 ],
 [
  "reception-bench",
  "Dark Props \u2014 Waiting bench",
  78,
  2,
  2,
  8,
  -65
 ],
 [
  "roof-crate",
  "Dark Props \u2014 Cargo crate",
  95,
  2,
  2,
  16,
  -60
 ]
]);
export function addFrozenCoreOfficeCluster(level){
 const tiles=level.tiles.map(r=>[...r]),n=level.tileSize;
 for(const [x,y,row] of PATCHES) for(let i=0;i<row.length;i++)tiles[y][x+i]=row[i];
 // The roof hatch needs a clear exit on both sides, not a one-way deck directly above it.
 for(let x=93;x<96;x++)tiles[15][x]='.';
 for(const [id,name,rect,witness] of OFFICE_CLUSTER_SPACES){
   const [x,y,w,h]=rect;
   level.regions.push({id:'frozen-office-'+id,name,rect:[...rect],color:'#53615b'});
   level.frozenCoreCampaign.rooms.push({id:'office-interior',section:'frozen-office-'+id,name,biome:'offices',minX:x*n,maxX:(x+w)*n,minY:y*n,maxY:(y+h)*n,floorY:(y+h)*n});
 }
 for(const [id,ref,x,w,h,f,depth] of [...ART,["saw-storage","Dark Props — Cargo crate",78.1,1.8,1.4,8,-48]]) level.decals.push({id:'frozen-office-'+id,name:ref,model:{ref},x:x*n,y:(f-h)*n,w:w*n,h:h*n,baseW:w*n,baseH:h*n,depth,rotation:0,anchor:'bottom',labTheme:true});
 for(const [x,y] of [[68, 15], [79, 15], [86, 15], [96, 14]]) level.enemies.push({type:'husk',x,y,respawnOnRoomEntry:false});
 return {...level,tiles:tiles.map(r=>r.join(''))};
}
