import {addFrozenCoreArenaEncounters} from './FrozenCoreArenaLayout.js';
import {polishFrozenCoreRoomDesign} from './FrozenCoreRoomDesign.js';
import {polishFrozenCoreTransitions} from './FrozenCoreTransitionArt.js';
import {addFrozenCoreGeothermalWorks} from './FrozenCoreGeothermalWorks.js';
import {addFrozenCoreSnowboundTransit} from './FrozenCoreSnowboundTransit.js';
import {addFrozenCoreSterileWorks} from './FrozenCoreSterileWorks.js';
import {addFrozenCoreResearchLabs} from './FrozenCoreResearchLabs.js';
import {addFrozenCoreOfficeArchives} from './FrozenCoreOfficeArchives.js';
import {addFrozenCoreTowerFoundations} from './FrozenCoreTowerFoundations.js';
import {addFrozenCoreIceLenses} from './FrozenCoreIceLenses.js';
import {addFrozenCoreSubglacialSea} from './FrozenCoreSubglacialSea.js';
import {addFrozenCoreGlacialFault} from './FrozenCoreGlacialFault.js';
import {addFrozenCoreIceDepths} from './FrozenCoreIceDepths.js';
import {addGraveyardUpper,GRAVEYARD_UPPER_SCENERY} from './FrozenCoreGraveyardUpper.js';
import {addGraveyardFamilies,GRAVEYARD_FAMILY_SCENERY} from './FrozenCoreGraveyardFamilies.js';
import {addFrozenCoreMachineNexus} from './FrozenCoreMachineNexus.js';
import {addFrozenCoreMachineDepths} from './FrozenCoreMachineDepths.js';
import {addFrozenCoreMachineCore} from './FrozenCoreMachineCore.js';
import {addFrozenCoreOfficeCluster} from './FrozenCoreOfficeCluster.js';
import {addFrozenCoreFrozenDesert} from './FrozenCoreFrozenDesert.js';
import {addFrozenCoreTowerVault} from './FrozenCoreTowerVault.js';
import {addFrozenCoreBoostRoom} from './FrozenCoreBoostRoom.js';
import {addFrozenCoreSacrificeRoom} from './FrozenCoreSacrificeRoom.js';
import {addFrozenCoreDeepworks} from './FrozenCoreDeepworks.js';
import {addDigitalGraveyard,DIGITAL_GRAVEYARD_SCENERY} from './FrozenCoreDigitalGraveyard.js';
import {normalizeFrozenCorePropScales} from './FrozenCorePropScale.js';
import {addFrozenCoreUndercroft} from './FrozenCoreUndercroft.js';
import {addFrozenCoreReturn} from './FrozenCoreReturn.js';
import {addFrozenCoreViaduct} from './FrozenCoreViaduct.js';
import {addFrozenCoreEastWorks} from './FrozenCoreEastWorks.js';

// Editable stock Level Editor document. Scene markers and tile rectangles are
// in tile units; decal dimensions and runtime-independent bounds are pixels.
export const FROZEN_CORE_NAME='Frozen Core';
export const FROZEN_CORE_SCENERY=Object.freeze({
 core:'Frozen Core — Discard chamber', heap:'Frozen Core — Discarded robots',
 table:'Frozen Core — Operating table', station:'Frozen Core — Snowbound service station',
 annex:'Frozen Core — Thermal research lab', gantry:'Frozen Core — Service gantry', regulator:'Frozen Core — Copper relay stack', bulkhead:'Frozen Core — Ribbed switchgear bay',shaftEnvelope:'Frozen Core — Continuous service shaft',glacialLining:'Frozen Core — Glacial shaft lining',tableAndroid:'Frozen Core — Operating android',tableAndroidSeated:'Frozen Core — Operating android (seated)',tableAndroidSpent:'Frozen Core — Operating android (damaged)',clinicThreshold:'Frozen Core — Eternity clinic entrance',machineThreshold:'Frozen Core — Machine core entrance',thermalThreshold:'Frozen Core — Heat works entrance',descentThreshold:'Frozen Core — Ice descent entrance',
 geothermalTurbine:'Frozen Core — Geothermal turbine assembly',thermalExchanger:'Frozen Core — Thermal exchanger bank',snowboundTram:'Frozen Core — Snowbound tram carriage',sterileImager:'Frozen Core — Medical imaging station',decontaminationBay:'Frozen Core — Decontamination bay',observationLab:'Frozen Core — Observation laboratory',containmentTankWall:'Frozen Core — Containment tank wall',archiveShelving:'Frozen Core — Archive shelving wall',corporateAtrium:'Frozen Core — Corporate glass atrium',evacRegister:'Frozen Core — Evacuation register',elevatorCableWall:'Frozen Core — Elevator cable wall',parkingGarageBay:'Frozen Core — Parking garage bay',metroServicePlatform:'Frozen Core — Metro service platform',viaductPortal:'Frozen Core — Soot-brick viaduct portal', signalGantry:'Frozen Core — Iron signal gantry', ...DIGITAL_GRAVEYARD_SCENERY, ...GRAVEYARD_FAMILY_SCENERY, ...GRAVEYARD_UPPER_SCENERY
});
export const FROZEN_CORE_REGIONS=Object.freeze([
 {id:'thermal-lab',name:'Thermal Research Lab',biome:'labs',terrain:'industrial-lab',from:1,to:27, floor:27},
 {id:'radio-tower',name:'High-Rise Radio Tower',biome:'high-rises',terrain:'rooftop-skyline',from:27,to:63,floor:27},
 {id:'offices',name:'Old Office Towers',biome:'offices',terrain:'office-interior',from:63,to:99,floor:27},
 {id:'core',name:'Core Discard Chamber',biome:'labs',terrain:'industrial-lab',from:99,to:137,floor:27},
 {id:'snowfield',name:'Frozen Wasteland',biome:'tundra',terrain:'tundra',from:137,to:177,floor:27},
 {id:'interstate',name:'Abandoned Interstate',biome:'tundra',terrain:'interstate',from:177,to:224,floor:26},
 {id:'ice-cave',name:'Ice Caves',biome:'tundra',terrain:'ice-cave',from:224,to:278,floor:29},
 {id:'gas-station',name:'Snowbound Gas Station',biome:'tundra',terrain:'interstate',from:278,to:317,floor:27}
]);

export function createFrozenCoreCampaign(){
 const tileSize=32,width=318,height=44;
 const grid=Array.from({length:height},(_,y)=>Array.from({length:width},(_,x)=>
  y===0||y>=27||x===0||x===width-1?'#':'.'));
 const fill=(x0,x1,y0,y1,c='#')=>{
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)grid[y][x]=c;
 };
 const shelf=(a,b,y)=>fill(a,b,y,y+1);
 const underpin=(a,b,y)=>fill(a,b,y,height);
 // The two bulkheads cannot be jumped over. Runtime owns their bottom four rows.
 for(const x of [26,136])fill(x,x+1,1,23);
 // Office mezzanine, broken desks, garage crawl space and rooftop stair run.
 shelf(69,76,22);shelf(79,91,23);
 shelf(92,97,25);fill(64,66,26,27);
 grid[26][66]='v';
 // Switchback tower catwalks. Each upward leap is at most three tiles.
 shelf(52,59,24);shelf(45,52,21);shelf(39,45,18);
 shelf(45,52,15);shelf(33,42,13); // broad radio mast security deck, reachable from existing stairs
 // The heap is a walkable hump, not a foreground collisionless prop.
 grid[26][124]='^';shelf(125,130,26);grid[26][130]='v';
 // A broken fence and a snow drift, then an exposed raised road deck.
 grid[26][154]='^';shelf(155,162,26);grid[26][162]='v';
 grid[26][176]='^';underpin(177,220,26);grid[25][193]='^';
 shelf(194,200,25);grid[25][200]='v';grid[26][220]='v';
 // Below the overpass, the cave floor descends two ramps and climbs out again.
 fill(226,271,27,height,'.');underpin(226,227,28);underpin(227,270,29);underpin(270,271,28);
 grid[27][226]='v';grid[28][227]='v';grid[28][269]='^';grid[27][270]='^';
 fill(229,238,7,15);fill(238,246,7,13);fill(246,260,7,16);fill(260,271,7,12);
 shelf(239,245,25);shelf(250,257,24);shelf(259,265,26);
 fill(278,281,10,20);fill(283,314,9,12);
 // Service-station gates cannot be bypassed above the arena.
 for(const x of [284,313])fill(x,x+1,1,23);
 // Existing Level Editor tiles only. Down+Jump drops through either grate;
 // the bank ladders are one-way step tiles, not a new traversal mechanic.
 fill(222,226,27,41,'.');fill(264,269,29,41,'.');
 fill(222,269,30,41,'.');
 fill(222,226,27,28,'=');fill(264,269,29,30,'=');
 fill(229,262,38,41,'~');
 for(const [x0,x1,y] of [[222,225,38],[223,227,36],[222,226,34],[224,228,32],[222,225,30],
   [264,268,38],[266,269,36],[264,268,34],[265,269,32]])fill(x0,x1,y,y+1,'=');
 // Top ledge drops into the decontamination vault. The solid baffle forces
 // traversal under it rather than a direct jump into the reward alcove.
 fill(1,26,27,40,'.');fill(13,16,1,32,'#');
 fill(24,26,27,36,'#');
 fill(20,26,36,40,'#');
 fill(1,7,35,40,'#');
 fill(7,20,38,40,'A');
 fill(16,19,36,37,'=');fill(11,14,36,37,'=');fill(7,10,35,36,'=');
 // The flame rack is deliberately six tiles above the dry landing. No
 // intermediate grates: ordinary solo jump cannot reach the rack; Cait's
 // hold-UP boost can cross the existing one-way deck without a scripted gate.
 fill(2,9,29,30,'=');
 // The reward is now mid-campaign; climb back out with the new weapon.
 fill(20,24,33,34,'=');fill(19,23,30,31,'=');
 // Camera rooms follow enclosed tile space, not the named region overlays.
 // Use stock ceiling blocks and doors; don't touch story gates or open rooftops.
 const enclose=(left,right,ceiling)=>{
  shelf(left,right+1,ceiling);
  for(const x of [left,right]){
   fill(x,x+1,ceiling+1,23);
   fill(x,x+1,23,27,'D');
  }
 };
 enclose(63,99,16); // offices
 fill(64,67,26,27,'.'); // clear the threshold's exit tile in both directions
 enclose(99,137,16); // discard chamber, east door beyond the scripted breach
 enclose(281,315,16); // station, outside both scripted arena gates
 // The tower's upper sky remains visible; the world top is its solid sky limit.
 // Partition the thermal vault from the tower after the removable steel seal,
 // and use roadway structures and a rock threshold to separate outdoor rooms.
 const threshold=(x,floor,top=1)=>{
  fill(x,x+1,top,floor-4,'#');fill(x,x+1,floor-4,floor,'D');
 };
 threshold(27,27);threshold(177,26);threshold(222,27);
 for(const x of [63,99,137,281,315])fill(x,x+1,1,16);
 // The ice cavern now has a continuous real roof, joining the higher approach
 // rock shoulder to the recessed vault and the station's lower ceiling.
 shelf(222,282,12);fill(224,229,13,16,'R');fill(271,278,13,16,'R');
 // Taper the approach above the road: solid, non-playable overburden is well
 // above the walking line, giving the next room a recognizable silhouette.
 fill(215,222,10,12,'R');fill(219,222,12,15,'R');
 const S=FROZEN_CORE_SCENERY,decals=[];
 const place=(id,ref,x,w,h,{floor=27,depth=-150}={})=>{
  const W=w*tileSize,H=h*tileSize;
  decals.push({id:'frozen-core-'+id,name:ref,model:{ref},x:x*tileSize,y:floor*tileSize-H,
   w:W,h:H,baseW:W,baseH:H,depth,rotation:0,anchor:'bottom',labTheme:true});
 };
 place('thermal-lab',S.annex,1.4,24,13,{floor:38});
 place('decon-catwalk-west','Dark Props — Caged wall lamp',5.3,1,2,{floor:28,depth:-42});
 place('decon-catwalk-east','Dark Props — Caged wall lamp',21.4,1,2,{floor:33,depth:-42});
 place('decon-rail','Dark Props — Hanging cables',15.3,2.6,6,{floor:34,depth:-58});
 place('decon-pump','Dark Props — Cargo crate',21.8,2.4,1.8,{floor:36,depth:-61});
 place('core',S.core,99,37,20);
 place('robot-heap',S.heap,123,8,2,{depth:-43});
 place('operating-table',S.table,117.6,3.8,2.25,{depth:-50});
 place('core-utility-cabinet','Dark Props — Emergency call box',116.3,1,1.9,{floor:25.7,depth:-85});
 place('lab-cage-lamp','Dark Props — Caged wall lamp',9,1,1.8,{floor:22,depth:-62});
 place('tower-backdrop','Expedition — Rooftop skyline',27,36,17,{depth:-210});
 place('radio-mast','Dark Scenery — Radio tower',38,18,17,{depth:-104});
 place('service-gantry',S.gantry,36,24,14,{depth:-78});
 place('utility-yard','Dark Scenery — Snowbound service yard',29,33,8,{depth:-180});
 place('back-up-power','Dark Props — Cargo crate',33.2,2,1.65,{floor:13,depth:-55});
 place('tower-warden-relay',S.regulator,37,5,5.2,{floor:13,depth:-110});
 place('offices-west','Dark Scenery — Office',63,18,14,{depth:-130});
 place('offices-east','Dark Scenery — Office',81,18,17,{depth:-153});
 place('office-desk','Dark Props — Desk and terminal',75,4.5,3,{depth:-80});
 place('office-chair','Dark Props — Office chair',79,1.8,2.15,{depth:-70});
 place('office-lockers','Dark Props — Locker bank',92,4,5.2,{depth:-65});
 place('snow-shelf','Expedition — Tundra',137,40,17,{depth:-155});
 place('road','Expedition — Interstate',176,48,21,{floor:26,depth:-180});
 place('roadside-rubble','Expedition — Destroyed city',186,26,14,{floor:26,depth:-350});
 // Lead-in silhouettes deliberately straddle the theme boundary at x224.
 place('cave-approach','Expedition — Ice cave',208,21,17,{floor:27,depth:-104});
 place('cave-entry-portal',S.viaductPortal,216,13,9,{floor:27,depth:-61});
 place('cave','Expedition — Ice cave',224,54,24,{floor:29,depth:-110});
 place('cave-exit-foreshadow','Expedition — Interstate',265,18,12,{floor:27,depth:-208});
 place('cave-exit-portal',S.viaductPortal,273,9,9,{floor:27,depth:-65});
 place('road-transition-gantry',S.signalGantry,170,13,11,{floor:26,depth:-64});
 place('tower-office-threshold',S.viaductPortal,58,11,10,{floor:27,depth:-75});
 place('office-tower-foreshadow','Expedition — Rooftop skyline',58,12,12,{floor:27,depth:-240});
 place('core-snow-threshold','Expedition — Tundra',132,14,10,{floor:27,depth:-230});
 place('flooded-passage','Expedition — Ice cave',222,47,11,{floor:41,depth:-125});
 place('flooded-waterline-west','Dark Props — Caged wall lamp',226,1,1.5,{floor:37,depth:-64});
 place('flooded-waterline-east','Dark Props — Caged wall lamp',263,1,1.5,{floor:37,depth:-64});
 place('gas-station',S.station,279,36,16,{depth:-105});
 place('gas-counter',S.table,300.3,4.2,2.4,{depth:-17});
 place('gas-fixture','Dark Props — Caged wall lamp',294,1,2,{floor:21,depth:-50});
 const markers={
  chainsaw:{x:79,y:7},battery:{x:34,y:12},table:{x:119,y:25},cait:{x:125,y:24},
  sightings:[{x:160,y:24},{x:213,y:23},{x:259,y:26}],gas:{x:298,y:25},
  hide:{x:302,y:25},gasCheckpoint:{x:296,y:25},flamethrower:{x:5,y:28}
 };
 const gates={exit:{x:136,y:23,w:1,h:4},steel:{x:26,y:23,w:1,h:4},
  arenaWest:{x:284,y:23,w:1,h:4},arenaEast:{x:313,y:23,w:1,h:4}};
 const wave=(...xs)=>xs.map(x=>({x,y:25,type:'husk'}));
 const level=addFrozenCoreUndercroft(addFrozenCoreReturn(addFrozenCoreViaduct(addFrozenCoreEastWorks({
  schemaVersion:1,tileSize,width,height,spawn:{x:115,y:25},tiles:grid.map(row=>row.join('')),
  regions:[
   ...FROZEN_CORE_REGIONS.map(({id,name,from,to})=>({id:'frozen-region-'+id,name,rect:[from,1,to-from,26],color:'#264450'})),
   {id:'frozen-region-flooded-caves',name:'Flooded Maintenance Tunnel',rect:[222,30,47,11],color:'#1f455a'},
   {id:'frozen-region-thermal-vault',name:'Thermal Decontamination Vault',rect:[1,27,25,13],color:'#534359'}
  ],
  decals,triggers:[],elevators:[],elevatorPaths:[],musicZones:[],midiTracks:[],pixelArt:{tiles:{}},radioEnabled:false,
  enemies:[{type:'husk',x:74,y:25,respawnOnRoomEntry:false},{type:'husk',x:170,y:25,respawnOnRoomEntry:false},
   {type:'husk',x:210,y:24,respawnOnRoomEntry:false},{type:'husk',x:273,y:25,respawnOnRoomEntry:false}],
  scene3d:{enabled:true,fullColor:true,showTiles:true,perspective:true,tileStyle:'lab-blue',tileDepth:160,light:.88,background:'#0b1928'},
  frozenCoreCampaign:{
   version:1,caitBoostReplacesAirJump:true,points:markers,gates,
   towerGuard:{spawn:{x:38,y:12},checkpoint:{x:41,y:12},deck:{minX:33,maxX:42,floorY:13}},waves:[wave(290,306),wave(290,303,307),wave(289,293,304,307)],
   rooms:FROZEN_CORE_REGIONS.map(({id,name,biome,terrain,from,to,floor})=>({
    id:terrain,section:id,name,biome,minX:from*tileSize,maxX:to*tileSize,floorY:floor*tileSize
   }))
  }
 }))));
 // Every enclosed upper service hall gets a low, physical ceiling, rather
 // than sharing the old sky-high world boundary. Leave outdoor vistas and
 // the tall junction/hoist shafts on their existing high solid sky bound.
 const finished=level.tiles.map(row=>[...row]);
 for(const [a,b,y] of [[343,422,16],[431,470,16],[493,546,14],[623,646,14]]){
  for(let x=a;x<=b;x++)if(finished[y][x]==='.')finished[y][x]='#';
 }
 level.tiles=finished.map(row=>row.join(''));
 const expanded=addFrozenCoreSacrificeRoom(addFrozenCoreDeepworks(addDigitalGraveyard(level)));
 const finishedBoost=addFrozenCoreBoostRoom(expanded);
 const expandedWorld=addFrozenCoreGeothermalWorks(addFrozenCoreSnowboundTransit(addFrozenCoreSterileWorks(addFrozenCoreResearchLabs(addFrozenCoreOfficeArchives(addFrozenCoreTowerFoundations(addFrozenCoreIceLenses(addFrozenCoreSubglacialSea(addFrozenCoreGlacialFault(addFrozenCoreIceDepths(addGraveyardUpper(addGraveyardFamilies(addFrozenCoreMachineNexus(addFrozenCoreMachineDepths(addFrozenCoreMachineCore(addFrozenCoreTowerVault(addFrozenCoreFrozenDesert(addFrozenCoreOfficeCluster(finishedBoost))))))))))))))))));
 addFrozenCoreArenaEncounters(expandedWorld);
 polishFrozenCoreTransitions(expandedWorld);
 normalizeFrozenCorePropScales(expandedWorld.decals);
 polishFrozenCoreRoomDesign(expandedWorld);
 return expandedWorld;
}
