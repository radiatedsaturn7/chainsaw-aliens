// Shared, data-only catalog for canvas thumbnails and controller/menu commands.
export const STAGE_PALETTE=[
  ...['Vespid Scout','Vespid Striker','Vespid Roller','Vespid Pincer','Vespid Sentinel','Obsidian Warden','Bastion Turret'].map(name=>({key:name,label:name,category:name==='Obsidian Warden'?'Bosses':'Enemies',event:{type:'enemy',actorRef:name}})),
  {key:'powerup',label:'Power capsule',category:'Pickups',event:{type:'powerup'}},
  {key:'health',label:'Repair',category:'Pickups',event:{type:'health'}},
  {key:'asteroid',label:'Asteroid hazard',category:'Scenery',event:{type:'asteroid'}},
  {key:'landing',label:'Transition',category:'Events',event:{type:'travel',destination:{type:'race'}}},
  ...['Beacon','Rock formation','Gate'].map(name=>({key:name,label:name,category:'Scenery',event:{type:'scenery',sceneryRef:name}})),
  ...[['slow','Slow motion',.5],['normal','Normal speed',1],['fast','Speed up',2]].map(([key,label,value])=>({key,label,category:'Events',event:{type:'control',control:{action:'time-scale',value}}})),
  {key:'scroll-speed',label:'Scroll speed',category:'Events',event:{type:'control',control:{action:'rail-speed',value:24}}},
  {key:'finish',label:'Complete mission',category:'Events',event:{type:'control',control:{action:'finish',value:1}}},
  {key:'cutscene',label:'Play cutscene',category:'Events',event:{type:'travel',destination:{type:'continue'}}}
].map((asset,index)=>({...asset,actionId:`stage-asset-${index}`}));
