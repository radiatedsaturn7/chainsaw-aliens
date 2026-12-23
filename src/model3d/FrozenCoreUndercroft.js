// An optional thermal-power return loop underneath the opening biomes.
// Native grates, frost tiles, doors, water, electricity and save points only.
// Fixed door thresholds preserve camera partitions after a gate is cleared.
export const UNDERCROFT_SPACES=Object.freeze([
 ['tower-shaft','Tower Service Shaft',[29,27,9,16],[33,42],'high-rises'],
 ['transformer','Transformer Gallery',[38,32,16,11],[45,42],'high-rises'],
 ['relay-shop','Relay Workshop',[54,32,10,11],[59,40],'high-rises'],
 ['archive','Flooded Records Archive',[64,32,18,13],[74,41],'offices'],
 ['mailroom','Pneumatic Mail Exchange',[82,32,17,11],[92,42],'offices'],
 ['sterilization','Sterilization Gallery',[99,32,17,12],[108,39],'labs'],
 ['freight','Discard Freight Depot',[116,32,14,11],[123,42],'labs'],
 ['cold-lock','Cold Air Lock',[130,32,11,11],[135,42],'labs'],
 ['snow-shaft','Snowfield Maintenance Shaft',[141,27,10,16],[147,42],'tundra']
]);

export function addFrozenCoreUndercroft(level){
 const n=level.tileSize,tiles=level.tiles.map(row=>[...row]);
 const fill=(a,b,c,d,t='#')=>{for(let y=c;y<d;y++)for(let x=a;x<b;x++)tiles[y][x]=t;};
 const line=(a,b,y,t)=>fill(a,b,y,y+1,t);
 const door=(x,top,floor)=>{fill(x,x+1,top,floor-3);fill(x,x+1,floor-3,floor,'D');};
 // Entire loop is beneath the old solid floors; both surface approaches
 // retain a walkable grate. The pre-Cait story exits cannot be bypassed:
 // both access gates require the flamethrower obtained after recruitment.
 fill(29,37,27,43,'.');line(29,37,27,'=');
 fill(143,151,27,43,'.');line(143,151,27,'=');
 fill(37,143,32,43,'.');
 for(const [a,b,y] of [
  [29,34,30],[32,37,33],[29,34,36],[32,37,39],[29,34,41],
  [146,151,30],[143,148,33],[146,151,36],[143,148,39],[146,151,41]
 ])line(a,b,y,'=');
 for(const x of [39,54,64,82,99,116,130,140])door(x,32,43);
 for(const x of [37,142]){fill(x,x+1,32,39);fill(x,x+1,39,43,'N');}
 // Tall transformer cabinets, a bench-height workshop walk, an actual
 // water-filled trench and an isolated electrical service channel.
 line(43,48,38,'=');line(48,51,40,'=');
 line(56,63,41,'=');
 fill(68,78,43,45,'.');fill(68,78,43,45,'~');
 line(69,75,40,'=');line(73,79,42,'=');
 line(87,94,39,'=');line(94,97,41,'=');
 line(104,111,43,'e');line(103,112,41,'=');
 line(119,125,38,'=');line(125,128,40,'=');
 // Optional equipment rooms are destinations, not mandatory filler gates:
 // one central session checkpoint, plus enemies guarding two large rooms.
 tiles[42][94]='S';
 level.enemies.push({type:'husk',x:48,y:41,respawnOnRoomEntry:false},
  {type:'husk',x:88,y:41,respawnOnRoomEntry:false},
  {type:'husk',x:124,y:41,respawnOnRoomEntry:false});
 const assets={
  gantry:'Frozen Core — Service gantry',relay:'Frozen Core — Copper relay stack',
  vault:'Frozen Core — Ribbed switchgear bay',brick:'Frozen Core — Soot-brick viaduct portal',
  dock:'Dark Scenery — Loading dock',wall:'Blue Lab — Wall bay',lamp:'Dark Props — Caged wall lamp',
  cables:'Dark Props — Hanging cables',pipe:'Blue Lab — Foreground pipe',
  office:'Dark Scenery — Office',desk:'Dark Props — Desk and terminal',lockers:'Dark Props — Locker bank',
  crate:'Dark Props — Cargo crate',bench:'Dark Props — Waiting bench',lab:'Frozen Core — Thermal research lab',
  ice:'Expedition — Ice cave',box:'Dark Props — Emergency call box'
 };
 const pieces=[
  ['tower-upper-wall','wall',29,8,8,35,-160],['tower-lower-wall','wall',29,8,8,43,-160],
  ['tower-structure','gantry',29.5,7,15,43,-118],['tower-cable','cables',32,2.4,9,38,-45],
  ['transformer-wall','vault',39,14,10.5,43,-145],['transformer-rails','gantry',41,11,7.5,39,-85],
  ['transformer-stack','relay',40.5,5,8,43,-52],['transformer-stack2','relay',48.5,4,6.8,43,-56],
  ['workshop-wall','wall',55,8,10.5,43,-146],['workshop-desk','desk',56,4.8,3.5,43,-50],
  ['workshop-crates','crate',60,2.4,2.2,43,-55],
  ['archive-wall','office',65,16,10.4,43,-146],['archive-lockers-a','lockers',65.8,3.2,5,43,-50],
  ['archive-lockers-b','lockers',78.2,3.2,5,43,-58],['archive-water-pipe','pipe',68,10,1.25,40,-62],
  ['mail-wall','office',83,15,10.5,43,-150],['mail-bench','bench',84,5,3,43,-58],
  ['mail-sorting','desk',90,4.6,4.1,43,-65],['mail-beacon','box',94,1.3,2.3,42,-38],
  ['sterilization-wall','lab',100,15,10.5,43,-153],['sterilization-copper','relay',106,4.5,7.4,43,-67],
  ['sterilization-pipe','pipe',104,7,1.4,41.2,-20],
  ['freight-wall','dock',117,12,10.5,43,-150],['freight-crate','crate',118,3.1,3,43,-54],
  ['freight-cables','cables',123.5,2.5,8.4,41,-68],
  ['coldlock-vault','vault',131,9,10.5,43,-130],['coldlock-controls','relay',132,4,7,43,-55],
  ['snowshaft-cliff','ice',143,8,16,43,-140],['snowshaft-brick','brick',143.5,7,9,43,-89]
 ];
 // A visible structural deck beneath each one-way collision strip.
 for(const [a,b,y] of [
  [29,34,30],[32,37,33],[29,34,36],[32,37,39],[29,34,41],
  [146,151,30],[143,148,33],[146,151,36],[143,148,39],[146,151,41]
 ])pieces.push(['deck-'+a+'-'+y,'pipe',a,b-a,.8,y+.65,-12]);
 for(const [x,f] of [[32,33],[34,40],[44,40],[59,39],[67,39],[79,39],[89,38],[101,39],[112,39],[120,41],[135,41],[147,38]]){
  pieces.push(['lamp-'+x,'lamp',x,1.1,1.9,f,-38]);
 }
 for(const [id,key,x,w,h,f,depth] of pieces){
  const ref=assets[key];
  level.decals.push({id:'undercroft-'+id,name:ref,model:{ref},x:x*n,y:(f-h)*n,w:w*n,h:h*n,
   baseW:w*n,baseH:h*n,depth,rotation:0,anchor:'bottom',labTheme:true});
 }
 for(const [id,name,rect,,biome] of UNDERCROFT_SPACES){
  level.regions.push({id:'frozen-undercroft-'+id,name,rect,color:biome==='offices'?'#53605c':biome==='tundra'?'#365a70':'#594d3f'});
 }
 return {...level,tiles:tiles.map(row=>row.join(''))};
}
