// Optional battles are deliberately located in distinct, wide native rooms.
// A player is never trapped here while following the primary story route.
// Authored coordinates are in tile units; spawn positions are walkable.
export const FROZEN_CORE_ARENAS=Object.freeze([
 Object.freeze({id:'icebreaker',name:'ICEBREAKER',section:'subglacial-arch',minX:265,maxX:283,minY:85,floorY:94,spawnX:277,consoleX:269,consoleY:93,requires:'saw',
  challenge:'Glacial excavation machine. Jump its charge; strike during recovery.',
  victory:'ICEBREAKER disabled. The ancient excavation site is safe.'}),
 Object.freeze({id:'archivist',name:'THE ARCHIVIST',section:'graveyard-family-archive',minX:721,maxX:742,minY:72,floorY:80,spawnX:737,consoleX:725,consoleY:79,requires:'flame',
  challenge:'Archive security has mistaken you for a data thief. Dodge marked pulse columns, then strike.',
  victory:'ARCHIVIST disabled. The last recordings of the departed are safe.'})
]);

export function addFrozenCoreArenaEncounters(level){
 const n=level.tileSize;
 level.frozenCoreCampaign.optionalBosses=FROZEN_CORE_ARENAS.map(c=>({...c}));
 for(const c of FROZEN_CORE_ARENAS){
  const ref='Dark Props — Desk and terminal';
  level.decals.push({id:'frozen-arena-console-'+c.id,name:ref,model:{ref},x:(c.consoleX-.45)*n,y:(c.floorY-1.85)*n,w:1.9*n,h:1.85*n,baseW:1.9*n,baseH:1.85*n,depth:-38,anchor:'bottom',rotation:0,labTheme:true});
 }
 return level;
}
