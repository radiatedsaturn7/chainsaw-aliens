import {addShaftEnvelope} from './FrozenCoreShaftEnvelope.js';
// First Machine Core circuit: the public upload centre feeds a lower
// power transfer hall, a tall cooling shaft and an upper return gallery.
// Native editor geometry only; the two reinforced doors reuse pressure logic.
export const MACHINE_CORE_SPACES=Object.freeze([
 ['intake','Machine Core — Intake Lock',[786,46,17,9],[795,54]],
 ['transfer','Machine Core — Power Transfer',[804,46,20,9],[813,54]],
 ['cooling','Machine Core — Cooling Shaft',[825,29,19,26],[834,53]],
 ['bus','Machine Core — Memory Bus',[804,29,20,9],[814,37]],
 ['return','Machine Core — Return Gallery',[786,29,17,9],[795,37]],
]);
export function addFrozenCoreMachineCore(level){
 const width=845,n=level.tileSize;
 const tiles=level.tiles.map(row=>[...row,...Array(width-level.width).fill('#')]);
 const fill=(x0,x1,y0,y1,t='.')=>{for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)tiles[y][x]=t;};
 for(const [, , [x,y,w,h]] of MACHINE_CORE_SPACES)fill(x,x+w,y,y+h);
 for(const [x,floor] of [[785,55],[803,55],[824,55],[824,38],[803,38],[785,38]])fill(x,x+1,floor-4,floor,'D');
 // The upper return hatch lands on a real deck matching the theatre balcony.
 fill(779,785,38,39,'=');
 // Continuous three-tile rise steps; the middle deck can be dropped through.
 for(const [a,b,y] of [[829,841,52],[828,840,49],[831,843,46],[828,839,43],[829,842,40],[825,837,38]])fill(a,b,y,y+1,'=');
 tiles[54][792]='S';tiles[37][813]='S';
 level.frozenCoreCampaign.pressureGates.push(
  {id:'machine-intake',requiresReinforcedArms:true,dir:1,gate:{x:785,y:51,w:1,h:4},station:{x:784.05,floorY:55},use:{x:783.2,y:54},release:{x:789,y:54},rect:[786,46,58,9],approach:{rect:[759,29,26,26],laneX:783.5,floorY:55,waitX:783.5}},
  {id:'machine-return',requiresReinforcedArms:true,dir:-1,gate:{x:785,y:34,w:1,h:4},station:{x:786.55,floorY:38},use:{x:787.2,y:37},release:{x:782,y:37},rect:[759,29,26,9]}
 );
 const art=(id,ref,x,w,h,f,depth=-145)=>level.decals.push({id:'machine-'+id,name:ref,model:{ref},x:x*n,y:(f-h)*n,w:w*n,h:h*n,baseW:w*n,baseH:h*n,depth,rotation:0,anchor:'bottom',labTheme:true});
 for(const [id,name,rect] of MACHINE_CORE_SPACES){
  const [x,y,w,h]=rect;
  level.regions.push({id:'frozen-machine-'+id,name,rect:[...rect],color:'#7d5261'});
  level.frozenCoreCampaign.rooms.push({id:'machine-core',section:'machine-'+id,name,biome:'machine-core',minX:x*n,maxX:(x+w)*n,minY:y*n,maxY:(y+h)*n,floorY:(y+h)*n});
 }
 art('intake-wall','Frozen Core — Ribbed switchgear bay',786,17,9,55);
 art('transfer-wall','Frozen Core — Thermal research lab',804,20,9,55);
 art('relay-a','Frozen Core — Copper relay stack',808,5,6,55,-55);
 art('relay-b','Frozen Core — Copper relay stack',817,5,6,55,-60);
 addShaftEnvelope(level,'machine-shaft-envelope',822,25,34,59,-250);
 for(const f of [55,46,38])art('shaft-back-'+f,'Frozen Core — Ribbed switchgear bay',825,19,9,f,-220);
 art('shaft','Frozen Core — Service gantry',825,19,26,55,-115);
 for(const [x,f] of [[829,55],[835,46],[829,38]])art('shaft-relay-'+f,'Frozen Core — Copper relay stack',x,4,5,f,-68);
 art('bus-wall','Digital Graveyard — Archive rack',804,20,9,38);
 art('return-wall','Frozen Core — Ribbed switchgear bay',786,17,9,38);
 for(const [x,f] of [[790,55],[818,55],[832,49],[840,40],[814,38],[794,38]]) art('lamp-'+x+'-'+f,'Dark Props — Caged wall lamp',x,1,1.8,f-4,-42);
 art('foreshadow','Frozen Core — Copper relay stack',780,4,5,55,-75);
 level.enemies.push({type:'husk',x:814,y:53,respawnOnRoomEntry:false},{type:'husk',x:831,y:53,respawnOnRoomEntry:false},{type:'husk',x:807,y:36,respawnOnRoomEntry:false});
 return {...level,width,tiles:tiles.map(row=>row.join(''))};
}
