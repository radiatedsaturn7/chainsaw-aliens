import {GRAVEYARD_UPPER_SPACES} from './FrozenCoreGraveyardUpper.js';
import {ICE_DEPTH_SPACES} from './FrozenCoreIceDepths.js';
import {SNOWBOUND_TRANSIT_SPACES} from './FrozenCoreSnowboundTransit.js';
import {MACHINE_DEPTH_SPACES} from './FrozenCoreMachineDepths.js';
import {MACHINE_NEXUS_SPACES} from './FrozenCoreMachineNexus.js';
import {GRAVEYARD_FAMILY_SPACES} from './FrozenCoreGraveyardFamilies.js';
import {STERILE_WORKS_SPACES} from './FrozenCoreSterileWorks.js';
import {TOWER_VAULT_SPACES} from './FrozenCoreTowerVault.js';
import {OFFICE_CLUSTER_SPACES} from './FrozenCoreOfficeCluster.js';
import {SUBGLACIAL_SEA_SPACES} from './FrozenCoreSubglacialSea.js';
import {GLACIAL_FAULT_SPACES} from './FrozenCoreGlacialFault.js';
import {GRAVEYARD_SPACES} from './FrozenCoreDigitalGraveyard.js';
import {OFFICE_MAIL_SPACES} from './FrozenCoreOfficeArchives.js';
import {OFFICE_EVAC_SPACES} from './FrozenCoreOfficeArchives.js';
import {MACHINE_CORE_SPACES} from './FrozenCoreMachineCore.js';
import {UNDERCROFT_SPACES} from './FrozenCoreUndercroft.js';
import {DEEPWORKS_SPACES} from './FrozenCoreDeepworks.js';
import {EAST_WORKS_SPACES} from './FrozenCoreEastWorks.js';
import {GEOTHERMAL_WORKS_SPACES} from './FrozenCoreGeothermalWorks.js';
import {FROZEN_DESERT_SPACES} from './FrozenCoreFrozenDesert.js';
import {ICE_LENS_SPACES} from './FrozenCoreIceLenses.js';
import {RETURN_SPACES} from './FrozenCoreReturn.js';
import {TOWER_FOUNDATION_SPACES} from './FrozenCoreTowerFoundations.js';
import {RESEARCH_LAB_SPACES} from './FrozenCoreResearchLabs.js';
import {VIADUCT_SPACES} from './FrozenCoreViaduct.js';
const spaceDefinitions=[GRAVEYARD_UPPER_SPACES,ICE_DEPTH_SPACES,SNOWBOUND_TRANSIT_SPACES,MACHINE_DEPTH_SPACES,MACHINE_NEXUS_SPACES,GRAVEYARD_FAMILY_SPACES,STERILE_WORKS_SPACES,TOWER_VAULT_SPACES,OFFICE_CLUSTER_SPACES,SUBGLACIAL_SEA_SPACES,GLACIAL_FAULT_SPACES,GRAVEYARD_SPACES,OFFICE_MAIL_SPACES,OFFICE_EVAC_SPACES,MACHINE_CORE_SPACES,UNDERCROFT_SPACES,DEEPWORKS_SPACES,EAST_WORKS_SPACES,GEOTHERMAL_WORKS_SPACES,FROZEN_DESERT_SPACES,ICE_LENS_SPACES,RETURN_SPACES,TOWER_FOUNDATION_SPACES,RESEARCH_LAB_SPACES,VIADUCT_SPACES];
// Room-specific authoring pass using the existing native tile/decal formats.
// Preserve fixed story, checkpoint, door and shaft coordinates. The new
// floor objects are physical one-tile obstacles, not background decoration.
const NATIVE_PROP='Dark Props — ';
const FLOOR=new Set(['#','I','F','R','E','Q','J','G','V','<','>']);
const DOOR=new Set(['D','U','W','X','N','B','C','P']);
const ROLE_RULES=[
 [/\b(ward|hospital|first aid|shelter|refuge|clinic|recovery|isolation|medical)\b/i,'medical','Hospital bed',2],
 [/\b(farewell|waiting|families|lounge|canteen|reception|lobby|enrollment|registration)\b/i,'public','Waiting bench',2],
 [/\b(office|payroll|archive|records|files|document|observation|control|terminal|consent|messages|display)\b/i,'administrative','Desk and terminal',2],
 [/\b(freight|supply|storage|dispatch|loading|garage|workshop|maintenance|depot|equipment|warehouse|cargo|service)\b/i,'industrial','Cargo crate',2],
 [/\b(pump|reactor|coolant|treatment|reclamation|separator|turbine|exchanger|generator|effluent|thermal|chemical|bioreactor|works|machine)\b/i,'utility','Industrial barrel',1],
 [/\b(transit|metro|station|platform|bus|tram|rail)\b/i,'transit','Waiting bench',2],
];
const NO_PROP=/\b(shaft|lift|stair|riser|gate|lock|airlock|hatch|breach|boost|pressure|sacrifice|bridge|trench|drain|flood|water|acid|fault|abyss|sea|caves?|dunes?|desert|wasteland|interstate|tower|boss|arena|finale|intake|exit)\b/i;
const roomPurpose=r=>r.name.split(' — ').slice(-1)[0];
const reservedNames=/Ancient Ice Arch|Final Messages Archive|Last Connection Ward|Pressure Relief|Machine Core — (Control|Final|Relay|Core)|Executive Reception|Core Discard|Gas Station|Radio Tower|Thermal Research Lab/i;
const key=(x,y)=>x+','+y;
const get=(g,x,y)=>g[y]?.[x];
const clear=(c)=>c==='.';
function roleFor(r){return ROLE_RULES.find(([re])=>re.test(roomPurpose(r)));}
function tryExpandRoom(grid,r,level){
 let [x,y,w,h]=r.rect;
 if(h<5||h>25||reservedNames.test(r.name)||/shaft|lift|riser|gate|lock|pressure|boost|sacrifice|breach|chasm/i.test(roomPurpose(r)))return null;
 if(w>=12&&h>=10)return null;
 const before=[x,y,w,h];
 // Widen only into unused solid envelopes; preserve a full wall and roof
 // around the enlarged footprint and do not shift any existing coordinates.
 const side=(dir)=>{
  let added=0;
  while(w<12){
   const col=dir<0?x-1:x+w,outer=col+dir;
   if(outer<1||outer>=level.width-1)break;
   if(y+h>=84&&[89,176,343,489,549,603,688].includes(col))break;
   let ok=true;
   for(let yy=y-1;yy<=y+h;yy++){
    if(get(grid,outer,yy)!=='#'||get(grid,col,yy)!=='#'){ok=false;break;}
   }
   if(!ok)break;
   for(let yy=y;yy<y+h;yy++)grid[yy][col]='.';
   if(dir<0)x--;w++;added++;
  }
  return added;
 };
 side(-1);side(1);
 // The compact occupied rooms may grow upward into solid overburden
 // (never into another room, a hatch or a stair). Keep authored floor and
 // doors fixed; both corner walls must remain solid.
 if(h<10&&/Eternity Reception|Farewell Lounge|Consent & Enrollment|Unclaimed Bodies|Cold Storage Service|Rime Overhang|Narrow Drift|Blue Ice Overhang|Sorting Tunnel|Staff Shelter/i.test(r.name)){
  while(h<10&&y>2){
   if(!grid[y-1].slice(x-1,x+w+1).every(c=>c==='#')||!grid[y-2].slice(x-1,x+w+1).every(c=>c==='#'))break;
   for(let xx=x;xx<x+w;xx++)grid[y-1][xx]='.';
   y--;h++;
  }
 }
 if(w===before[2]&&h===before[3])return null;
 r.rect=[x,y,w,h];
 const size=level.tileSize;
 const zones=level.frozenCoreCampaign.rooms.filter(a=>a.name===r.name&&a.minX===before[0]*size&&a.maxX===(before[0]+before[2])*size);
 for(const z of zones){z.minX=x*size;z.maxX=(x+w)*size;if(Number.isFinite(z.minY))z.minY=y*size;}
 return {id:r.id,from:before,to:r.rect.slice()};
}
function sideDoorConflicts(grid){
 const result=[];
 for(let y=1;y<grid.length-1;y++)for(let x=1;x<grid[y].length-1;x++){
  if(get(grid,x,y)!=='D'||get(grid,x,y-1)==='D'||get(grid,x-1,y)==='D'||get(grid,x+1,y)==='D')continue;
  let bottom=y;while(get(grid,x,bottom+1)==='D')bottom++;
  if(bottom-y<2)continue;
  for(const dx of [-1,1])for(let k=1;k<=2;k++)for(let yy=bottom-1;yy<=bottom;yy++){
   const xx=x+dx*k;
   if(get(grid,xx,yy)==='='&&(FLOOR.has(get(grid,xx,bottom+1))||get(grid,xx,bottom+1)==='='))
    result.push({doorX:x,doorY:y,x:xx,y:yy,bottom,dx});
  }
 }
 return result;
}
function protectedCells(level){
 const s=new Set();const conf=level.frozenCoreCampaign;
 const marker=(v)=>{
  if(!v||typeof v!=='object')return;
  if(Number.isFinite(v.x)&&Number.isFinite(v.y)){
   const {x,y}=v;
   if(x<level.width&&y<level.height)for(let j=-3;j<=3;j++)for(let i=-4;i<=4;i++)s.add(key(Math.floor(x+i),Math.floor(y+j)));
  }
  for(const nested of Object.values(v))if(nested&&typeof nested==='object')marker(nested);
 };
 for(const defs of spaceDefinitions)for(const d of defs){const v=d.witness||d[3];if(Array.isArray(v)&&v.length===2&&v.every(Number.isFinite))s.add(key(...v));}
 marker(conf.points);marker(conf.gates);marker(conf.towerGuard);marker(conf.sacrificeGate);marker(conf.pressureGates);marker(conf.waves);marker(level.spawn);for(const e of level.enemies||[])for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)s.add(key(e.x+i,e.y+j));
 return s;
}

// These hero backdrops are intentionally assigned to specific rooms, not
// selected randomly from biome palettes. A reception has glazing, an archive
// has file racks, and a stairwell exposes the vertical service structure.
const UNIQUE_SET_VARIANTS={
 'frozen-office-records':'Frozen Core — Archive shelving wall',
 'frozen-office-reception':'Frozen Core — Corporate glass atrium',
 'frozen-office-archive':'Frozen Core — Archive shelving wall',
 'frozen-office-elevation':'Frozen Core — Elevator cable wall',
 'deepworks-pump-wall':'Blue Lab — Maintenance bay',
 'deepworks-control-wall':'Frozen Core — Observation laboratory',
 'deepworks-mezz-wall':'Frozen Core — Thermal exchanger bank',
 'machine-nexus-security-wall':'Blue Lab — Transfer bay',
 'sterile-works-upper-0-2-55':'Frozen Core — Archive shelving wall',
 'sterile-works-upper-1-1-71':'Frozen Core — Medical imaging station',
 'sterile-works-upper-2-0-87':'Frozen Core — Containment tank wall',
 'sterile-works-upper-2-1-87':'Frozen Core — Observation laboratory',
 'sterile-works-upper-3-0-103':'Frozen Core — Human-scale loading dock',
 'sterile-works-upper-4-0-117':'Frozen Core — Human-scale office backdrop'
};
function applyRoomSetVariants(level){
 for(const d of level.decals){
  const ref=UNIQUE_SET_VARIANTS[d.id];
  if(ref){d.name=ref;d.model={...d.model,ref};}
 }
}

export function polishFrozenCoreRoomDesign(level){
 applyRoomSetVariants(level);
 const grid=level.tiles.map(r=>[...r]),n=level.tileSize;
 const report={rooms:[],expanded:[],doorPlatforms:[],foregroundProps:[]};
 // Avoid changing the scripted opening: its authored collision has been
 // extensively played through. In optional/repeated annexes remove only
 // ledges within standing-body clearance with a real landing below.
 for(const c of sideDoorConflicts(grid)){
  if(c.x<318&&c.y<44)continue;
  if(get(grid,c.x,c.y)!=='=')continue;
  grid[c.y][c.x]='.';
  report.doorPlatforms.push(c);
 }
 const reserved=protectedCells(level);
 for(const [index,r] of level.regions.entries()){
  if(index>=10){
   const expanded=tryExpandRoom(grid,r,level);
   if(expanded)report.expanded.push(expanded);
  }
  const [x,y,w,h]=r.rect;
  const purpose=roomPurpose(r),roomCells=grid.slice(y,y+h).map(row=>row.slice(x,x+w)).flat();
  const plain=roomCells.filter(c=>'=^v~A#RNIWU'.includes(c)).length<=2;
  let rule=roleFor(r);
  if(!rule&&plain){
   if(/medical|research labs|sterile works/i.test(r.name))rule=[null,'medical',/laundry|culture|supply|pharmacy/i.test(purpose)?'Cargo crate':'Medical trolley',1];
   else if(/graveyard/i.test(r.name))rule=[null,'public',/effects|bodies|telemetry|storage|badges/i.test(purpose)?'Cargo crate':'Waiting bench',2];
   else if(/office|foundations|transit/i.test(r.name))rule=[null,'administrative',/sorting|vault|files|depot/i.test(purpose)?'Cargo crate':'Filing cabinet',1];
   else if(/machine|deepworks|thermal|gallery|generator/i.test(r.name))rule=[null,'utility','Industrial barrel',1];
  }
  const incline=/\bice\b|glacial|fissure|snow|drift|bedrock|incline|stair|ascent|streetwalk|concourse|atrium|gallery|corridor|vestibule|dune|arch|basin/i.test(purpose)&&!/shaft|lift|riser|bridge|flood|thaw|gate|lock|pressure|final|ancient|dark|intake/i.test(purpose);
  const entry={id:r.id,name:r.name,rect:r.rect.slice(),role:rule?.[1]||'traversal',props:0};
  report.rooms.push(entry);
  if(index<10||(!rule&&!incline)||w<8||h<7||reservedNames.test(r.name))continue;
  const ramp=incline&&(!rule||/incline|stair|\bice\b|snow|drift|bedrock/i.test(purpose));
  if(!ramp&&NO_PROP.test(purpose)&&!(plain&&/service cache|pressure control room|reception|high service access|lift motor gallery|signal cabinet/i.test(purpose)))continue;
  let [,,ref,span]=rule||[null,null,'Cargo crate',2];
  if(ramp)span=3;
  // Use actual named furniture already in the room as the primary cue.
  const backdrop=level.decals.filter(d=>d.x>=x*n&&d.x<(x+w)*n&&d.y+d.h>y*n&&d.y+d.h<=(y+h+1)*n);
  const furniture=backdrop.find(d=>/Hospital bed|Waiting bench|Desk and terminal|Cargo crate|Industrial barrel/.test(d.model?.ref||''));
  if(furniture&&!ramp){ref=furniture.model.ref.slice(NATIVE_PROP.length);span=ref==='Industrial barrel'?1:2;}
  const floor=y+h,yy=floor-1;
  // A floor obstacle must have three free rows above it and two clear
  // approach tiles on either side. Never occupy a door sweep or a marker.
  const options=[];
  for(let a=x+2;a+span<=x+w-2;a++){
   let valid=true;
   for(let xx=a-2;xx<a+span+2&&valid;xx++){
    if(!FLOOR.has(get(grid,xx,floor)))valid=false;
    for(let py=yy-3;py<=yy;py++){
     const onObject=xx>=a&&xx<a+span;
     if(!(clear(get(grid,xx,py))||(!onObject&&'ST'.includes(get(grid,xx,py)||'_')))||(onObject&&reserved.has(key(xx,py))))valid=false;
     if(onObject)for(let dx=-2;dx<=2;dx++)if(DOOR.has(get(grid,xx+dx,py)))valid=false;
    }
   }
   if(valid)options.push(a);
  }
  if(!options.length)continue;
  // Different authored purposes and room footprints distribute the objects
  // asymmetrically rather than repeating a centered obstacle in each room.
  const hash=[...r.id].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,0);
  const a=options[hash%options.length];
  if(ramp){grid[yy][a]='^';grid[yy][a+1]=/\bice\b|snow|glacial|bedrock|drift|dune/i.test(purpose)?'R':'#';grid[yy][a+2]='v';entry.role='incline';entry.ramps=1;continue;}
  for(let xx=a;xx<a+span;xx++)grid[yy][xx]='#';
  const decal={id:'frozen-foreground-'+r.id,name:NATIVE_PROP+ref,ref:NATIVE_PROP+ref,
   model:{ref:NATIVE_PROP+ref},x:a*n,y:yy*n,w:span*n,h:n,baseW:span*n,baseH:n,
   rotation:0,depth:8,anchor:'bottom',labTheme:true};
  level.decals.push(decal);report.foregroundProps.push(decal);entry.props++;
 }
 level.tiles=grid.map(row=>row.join(''));
 level.frozenCoreCampaign.foregroundProps=report.foregroundProps;
 level.frozenCoreCampaign.roomDesignVersion=1;
 return report;
}
