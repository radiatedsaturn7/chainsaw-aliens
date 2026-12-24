// A vertical, two-tier return route beneath the original opening. The two
// descents connect established rooms instead of extending the map east.
export const DEEPWORKS_SPACES=Object.freeze([
 ['transformer-descent','Transformer Deep Shaft',[45,44,10,36],[50,57]],
 ['pump-mezzanine','Pump Mezzanine',[56,53,13,11],[63,63]],
 ['coolant-reservoir','Subsurface Coolant Reservoir',[56,69,20,11],[65,79]],
 ['pressure-control','Pressure Control Room',[77,69,18,11],[85,79]],
 ['deep-distribution','Deep Distribution Gallery',[96,69,20,11],[106,79]],
 ['freight-rise','Freight Lift Shaft',[117,44,10,36],[122,57]],
 ['relay-mezzanine','Relay Mezzanine',[103,54,13,10],[109,63]]
]);
export function addFrozenCoreDeepworks(level) {
 const {tileSize:n,width}=level,height=84;
 const tiles=level.tiles.map(row=>[...row]);
 while(tiles.length<height)tiles.push(Array(width).fill('#'));
 const fill=(a,b,c,d,t='#')=>{for(let y=c;y<d;y++)for(let x=a;x<b;x++)tiles[y][x]=t;};
 const line=(a,b,y,t)=>fill(a,b,y,y+1,t);
 // Preserve all existing room bounds. The only changes above the new tier
 // are permanently partitioned horizontal doors inside the thawed Undercroft.
 line(46,51,43,'D');line(119,124,43,'D');
 fill(45,55,44,80,'.');fill(117,127,44,80,'.');
 fill(56,116,69,80,'.');fill(56,69,53,64,'.');fill(103,116,54,64,'.');
 for(const x of [76,95])fill(x,x+1,69,76);
 for(const x of [55,76,95,116])fill(x,x+1,76,80,'D');
 fill(55,56,60,64,'D');fill(116,117,60,64,'D');
 // Climbable alternating decks have at least two columns of shared reach.
 // Down + Jump drops one tier at a time, protecting against long falls.
 for(const [left,right] of [[45,55],[117,127]]) {
  let i=0;
  for(let y=46;y<=76;y+=3){
   const a=i++%2?left+3:left,b=a+7;
   line(a,b,y,'=');
  }
 }
 // Level platforms at the two mid-shaft side hatch thresholds.
 line(45,55,64,'.');line(48,55,64,'=');
 // Raised dry service walkway, shallow coolant pocket and native checkpoints.
 fill(62,69,80,82,'~');line(62,69,78,'=');
 tiles[63][63]='S';tiles[79][85]='S';tiles[63][108]='S';
 level.enemies.push({type:'husk',x:72,y:78,respawnOnRoomEntry:false},
  {type:'husk',x:105,y:78,respawnOnRoomEntry:false});
 const assets={gantry:'Frozen Core — Service gantry',relay:'Frozen Core — Copper relay stack',
  wall:'Blue Lab — Wall bay',vault:'Frozen Core — Ribbed switchgear bay',
  pipe:'Blue Lab — Foreground pipe',cables:'Dark Props — Hanging cables',
  lamp:'Dark Props — Caged wall lamp',box:'Dark Props — Emergency call box',
  dock:'Dark Scenery — Loading dock',lab:'Frozen Core — Thermal research lab',
  bench:'Dark Props — Waiting bench',crate:'Dark Props — Cargo crate'};
 const art=(id,asset,x,w,h,f,depth=-130)=>{
  const ref=assets[asset];level.decals.push({id:'deepworks-'+id,name:ref,model:{ref},
   x:x*n,y:(f-h)*n,w:w*n,h:h*n,baseW:w*n,baseH:h*n,depth,rotation:0,anchor:'bottom',labTheme:true});
 };
 for(const [i,x] of [45,117].entries()){
  for(const floor of [56,68,80]){
   art('shaft-wall-'+i+'-'+floor,'wall',x,10,12,floor,-172);
   art('shaft-rails-'+i+'-'+floor,'gantry',x+.1,9.8,12,floor,-110);
   art('shaft-cable-'+i+'-'+floor,'cables',x+4,.9,10,floor,-65);
  }
  for(const floor of [49,58,67,76])art('shaft-lamp-'+i+'-'+floor,'lamp',x+1.0,1,1.4,floor-1,-50);
 }
 art('pump-wall','vault',56,13,11,64,-160);art('pump','relay',58,5,7,64,-60);
 art('pump-beacon','box',63,1,1.6,63,-35);
 art('reservoir-wall','lab',56,20,11,80,-160);art('reservoir-pipe','pipe',58,17,1.5,73,-70);
 art('reservoir-gantry','gantry',62,7,7,80,-95);
 art('control-wall','vault',77,18,11,80,-160);art('control-relays','relay',78,6,8,80,-60);
 art('control-save','box',85,1.3,2,79,-30);
 art('distribution-wall','dock',96,20,11,80,-160);art('distribution-relays','relay',106,5,7,80,-70);
 art('distribution-crate','crate',99,2,2,80,-55);
 art('mezz-wall','vault',103,13,10,64,-160);art('mezz-relay','relay',104,5,7,64,-65);art('mezz-bench','bench',110,4,3,64,-50);
 for(const [x,f] of [[58,69],[72,69],[81,69],[92,69],[99,69],[112,69],[68,53],[104,54]])
  art('lamp-'+x+'-'+f,'lamp',x,1.1,1.7,f+3,-48);
 for(const [id,name,rect] of DEEPWORKS_SPACES)level.regions.push({id:'frozen-deepworks-'+id,name,rect,color:'#465a68'});
 return {...level,height,tiles:tiles.map(row=>row.join(''))};
}
