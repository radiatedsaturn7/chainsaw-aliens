import {CREATURE_CATALOG} from './CreatureCatalog.js';
export const CREATURE_LAB_NAME='Creature Laboratory — WIP vertical slices';
export function createCreatureLabLevel({harmlessResidual=false}={}){
 const width=388,height=28,tileSize=32;
 const tiles=Array.from({length:height},(_,y)=>Array.from({length:width},(_,x)=>y===0||y>=21||x===0||x===width-1?'#':'.'));
 // Separate authored bays, without respawning crowds or modifying campaign maps.
 for(let x=38;x<=49;x++)tiles[13][x]='#';
 const structures=[{id:'demolisher-support',creatures:['demolisher'],health:1,tiles:[{x:23,y:19,tile:'#'},{x:23,y:20,tile:'#'}]},{id:'excavator-barrier',creatures:['excavator'],health:1,tiles:[{x:94,y:19,tile:'#'},{x:94,y:20,tile:'#'}]}];
 structures.push({id:'excavator-floor',kind:'floor',creatures:['excavator'],health:1,tiles:Array.from({length:7},(_,i)=>({x:96+i,y:21,tile:'#'}))});
 for(let y=22;y<27;y++)for(let x=95;x<=104;x++)tiles[y][x]='.';
 for(const structure of structures)for(const t of structure.tiles)tiles[t.y][t.x]=t.tile;
 // A low, clear maintenance passage; the Conduit leaves its roof before attacking.
 for(let x=269;x<=276;x++)tiles[18][x]='#';
 const ductPaths=[{id:'conduit-maintenance-duct',startX:272.5*32,endX:280.5*32,y:21*32-.75*46/2}];
 const cargo=[{id:'loader-cargo',x:174,y:20}];for(const box of cargo)tiles[box.y][box.x]='K';
 const machines=[{id:'residual-lift',kind:'elevator',x:64,y:19,creatures:['residual']},{id:'unfinished-lift',kind:'elevator',x:380,y:19,creatures:['unfinished']}];
 const elevators=machines.map(({x,y})=>({x,y})),elevatorPaths=machines.flatMap(({x})=>[16,17,18].map(y=>({x,y})));
 const additional=Object.values(CREATURE_CATALOG).filter(d=>!['demolisher','watcher','residual'].includes(d.id)).map((d,i)=>({type:'creature-prototype:'+d.id,x:90+i*26,y:d.id==='conduit'?20:Math.floor((21*32-d.size[1]*46/2-2)/32-.5),respawnOnRoomEntry:false}));
 return {schemaVersion:1,tileSize,width,height,spawn:{x:7,y:19},tiles:tiles.map(r=>r.join('')),regions:[],enemies:[{type:'creature-prototype:demolisher',x:20,y:17,respawnOnRoomEntry:false},{type:'creature-prototype:watcher',x:44,y:14,respawnOnRoomEntry:false},{type:'creature-prototype:residual',x:60,y:18,respawnOnRoomEntry:false},...additional],decals:[],triggers:[],elevators,elevatorPaths,musicZones:[],midiTracks:[],pixelArt:{tiles:{}},radioEnabled:false,scene3d:{enabled:true,showTiles:true,perspective:false,light:1,background:'#172333'},creatureLab:{enabled:true,encounters:harmlessResidual?[{creature:'residual',x:60,y:18,harmless:true}]:[],structures,machines,cargo,ductPaths,ceilingPaths:[{id:'watcher-bay',minX:40*32,maxX:48*32,y:14*32}],productionReady:false,description:'All fifteen requested creatures have WIP laboratory prototypes; the existing Couch Robot is unchanged. No production or performance acceptance yet.'}};
}
