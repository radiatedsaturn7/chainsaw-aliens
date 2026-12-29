import {addShaftEnvelope} from './FrozenCoreShaftEnvelope.js';
// Third Machine Core circuit: a signal spine links the underground cache,
// processor gallery and an upper memory archive. The tall containment
// chamber connects all three elevations; neither shaft is a dead-end.
export const MACHINE_NEXUS_SPACES=Object.freeze([
 ['security','Machine Core — Security Intake',[845,46,18,9],[854,54]],
 ['overlook','Machine Core — Network Overlook',[845,29,18,9],[852,37]],
 ['spine','Machine Core — Signal Spine',[864,29,14,42],[869,52]],
 ['archive','Machine Core — Memory Archive',[879,29,21,9],[885,37]],
 ['processor','Machine Core — Processor Gallery',[879,46,21,9],[889,54]],
 ['containment','Machine Core — Containment Well',[901,29,14,51],[908,52]],
 ['data','Machine Core — Data Vault',[845,72,28,8],[859,79]],
 ['thermal','Machine Core — Thermal Control',[874,72,26,8],[888,79]],
]);
export function addFrozenCoreMachineNexus(level){
 const n=level.tileSize,width=916;
 const tiles=level.tiles.map(row=>[...row,...Array(width-level.width).fill('#')]);
 const fill=(a,b,c,d,t='.')=>{for(let y=c;y<d;y++)for(let x=a;x<b;x++)tiles[y][x]=t;};
 for(const [,,[x,y,w,h]] of MACHINE_NEXUS_SPACES)fill(x,x+w,y,y+h);
 for(const [x,f] of [[844,55],[844,80],[863,55],[863,38],[878,55],[878,38],[900,55],[900,38],[873,80],[900,80]])fill(x,x+1,f-4,f,'D');
 fill(867,872,71,72,'D');
 // The signal spine supports every side-door threshold. The open outer
 // edge gives an alternate controlled descent without repeated down-jump.
 for(const y of [32,35,38,41,44,47,50,53,55,58,61,64,67,69]){
  fill(y===38||y===55?864:866,y===38||y===55?878:875,y,y+1,'=');
 }
 // Keep the doorway floor solid connection in the right well. A 3-tile
 // ascent lane and wider platforms allow ordinary single jumps both ways.
 for(const y of [32,35,38,41,44,47,50,53,55,58,61,64,67,70,73,76]){
  fill(y===38||y===55?901:904,y===38||y===55?913:912,y,y+1,'=');
 }
 tiles[37][851]='S';tiles[54][890]='S';tiles[79][887]='S';
 level.frozenCoreCampaign.points.finalRelay={x:895,y:37};
 // A native switch controls the thermal control shortcut, not any story
 // gate. The switch lies just to the west of the shutter.
 fill(895,896,76,80,'U');tiles[79][890]='T';
 // Raised platform across the data vault's equipment bay; a compact coolant
 // recess can be crossed on the grate or left by ordinary water jumping.
 fill(855,860,80,82,'~');fill(854,862,78,79,'=');
 const art=(id,ref,x,w,h,f,depth=-145)=>level.decals.push({id:'machine-nexus-'+id,name:ref,model:{ref},x:x*n,y:(f-h)*n,w:w*n,h:h*n,baseW:w*n,baseH:h*n,depth,rotation:0,anchor:'bottom',labTheme:true});
 for(const [id,name,rect] of MACHINE_NEXUS_SPACES){
  const [x,y,w,h]=rect;
  level.regions.push({id:'frozen-machine-nexus-'+id,name,rect:[...rect],color:'#7b668f'});
  level.frozenCoreCampaign.rooms.push({id:'machine-core-nexus',section:'machine-nexus-'+id,name,biome:'machine-core',minX:x*n,maxX:(x+w)*n,minY:y*n,maxY:(y+h)*n,floorY:(y+h)*n});
 }
 art('security-wall','Frozen Core — Ribbed switchgear bay',845,18,9,55);
 art('security-entry','Frozen Core — Copper relay stack',846,4,5.7,55,-55);
 art('overlook-wall','Blue Lab — Containment bay',845,18,9,38,-165);
 art('overlook-core','Blue Lab — Reactor core',852,8,7.5,38,-55);
 art('overlook-save','Dark Props — Emergency call box',851,1.2,1.8,38,-35);
 addShaftEnvelope(level,'machine-nexus-spine-envelope',861,20,48,74,-250);
 for(const f of [38,49,60,71]){
  art('spine-wall-'+f,'Digital Graveyard — Archive rack',864,14,10,f,-220);
  art('spine-gantry-'+f,'Frozen Core — Service gantry',864,14,10,f,-115);
  art('spine-cables-'+f,'Dark Props — Hanging cables',865,1.5,9,f,-75);
 }
 art('archive-wall','Digital Graveyard — Archive rack',879,21,9,38,-170);
 art('final-relay-console','Dark Props — Desk and terminal',894.4,2.4,1.8,38,-35);
 for(const x of [880,892])art('archive-relay-'+x,'Frozen Core — Copper relay stack',x,4,5,38,-55);
 art('processor-wall','Blue Lab — Transfer bay',879,21,9,55,-170);
 art('processor-core','Blue Lab — Reactor core',883,12,8,55,-85);
 art('processor-save','Dark Props — Emergency call box',890,1.2,1.8,55,-30);
 addShaftEnvelope(level,'machine-nexus-well-envelope',898,18,58,84,-250);
 for(const f of [39,52,66,80]){
  art('well-wall-'+f,'Blue Lab — Containment bay',901,14,13,f,-210);
  art('well-gantry-'+f,'Frozen Core — Service gantry',901,14,13,f,-125);
  art('well-pipe-'+f,'Blue Lab — Foreground pipe',902,11,1.2,f-3,-60);
 }
 art('data-wall','Digital Graveyard — Archive rack',845,28,8,80,-165);
 for(const x of [846,864])art('data-relay-'+x,'Frozen Core — Copper relay stack',x,5,5.5,80,-78);
 art('thermal-wall','Frozen Core — Thermal research lab',874,26,8,80,-170);
 art('thermal-core','Blue Lab — Reactor core',876,10,7,80,-75);
 art('thermal-console','Dark Props — Emergency call box',890,1.25,1.8,80,-35);
 for(const [x,f] of [[850,55],[854,38],[869,38],[869,55],[869,71],[888,38],[895,55],[907,38],[909,55],[908,80],[859,80],[879,80],[898,80]])art('lamp-'+x+'-'+f,'Dark Props — Caged wall lamp',x,1,1.5,f-3,-45);
 for(const [x,y] of [[857,53],[872,53],[885,36],[897,53],[908,78],[861,78],[890,78]])level.enemies.push({type:'husk',x,y,respawnOnRoomEntry:false});
 return {...level,width,tiles:tiles.map(row=>row.join(''))};
}
