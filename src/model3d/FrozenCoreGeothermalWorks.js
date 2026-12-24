// Final thermal works beneath the Boiler Hoist. Two dry floor hatches
// return into the same old room; the lower route opens a counterweight
// shortcut and an arms-only link to the neighboring snowbound transit.
export const GEOTHERMAL_WORKS_SPACES=Object.freeze([
 ['intake','Boiler Service Lift',[670,56,9,25],[674,80]],
 ['return','Exhaust Return Lift',[681,56,7,66],[684,121]],
 ['distribution','Heat Distribution Gallery',[646,60,23,21],[656,80]],
 ['turbine','Geothermal Turbine Hall',[604,60,41,21],[623,80]],
 ['condenser','Condenser Descent',[604,83,13,39],[610,121]],
 ['effluent','Thermal Effluent Cistern',[618,85,26,37],[621,121]],
 ['pump','Recirculation Pump Gallery',[645,84,23,15],[655,98]],
 ['transformer','Emergency Power Vault',[645,101,35,21],[661,121]],
 ['bypass','Boiler Bypass Chamber',[669,83,11,16],[674,98]]
]);
export function addFrozenCoreGeothermalWorks(level){
 const n=level.tileSize,tiles=level.tiles.map(r=>[...r]);
 const fill=(a,b,c,d,t='.')=>{for(let y=c;y<d;y++)for(let x=a;x<b;x++)tiles[y][x]=t;};
 for(const [,,[x,y,w,h]] of GEOTHERMAL_WORKS_SPACES)fill(x,x+w,y,y+h);
 fill(672,676,55,56,'D');fill(683,687,55,56,'D');
 for(const [x,f] of [[669,81],[668,99],[680,99],[617,122],[680,122]])fill(x,x+1,f-4,f,'D');
 const hatch=(a,b,f)=>{fill(a,b,f,f+2,'D');fill(a,b,f-1,f,'.');fill(a,b,f+2,f+3,'.');};
 hatch(608,612,81);hatch(672,676,81);hatch(654,658,99);
 for(const [a,b,top,bottom,land] of [[670,679,58,81,[]],[681,688,58,122,[99]],[604,617,85,122,[]]]){
  for(let y=top;y<bottom;y+=3)fill(a+1,b-1,y,y+1,'=');
  for(const f of land){fill(a,b,f-1,f,'.');fill(a,b,f+1,f+2,'.');fill(a,b,f,f+1,'=');}
 }
 fill(604,617,121,122,'.');fill(681,688,121,122,'.');
 for(const [a,b,f] of [[608,612,81],[672,676,81],[654,658,99]]){
  fill(a,b,f-1,f,'.');fill(a,b,f+2,f+3,'.');fill(a,b,f+3,f+4,'=');
 }
 // Upper counterweight is reached via the deeper path from the far side.
 fill(645,646,60,77,'#');fill(645,646,77,81,'U');tiles[80][641]='T';
 // Coolant frozen against the emergency bulkhead; flame is required to
 // open it. The intake/return lifts provide an independent escape route.
 fill(644,645,101,118,'#');fill(644,645,118,122,'N');
 // Long heat exchanger hall with staggered service catwalks and a hot
 // effluent pit below. Ceiling recesses give each machinery bay depth.
 for(const [a,b,c,d] of [[604,610,60,63],[614,619,60,62],[632,637,60,62],[640,645,60,64],[646,651,60,62],[663,669,60,64],[618,623,85,89],[638,644,85,88],[645,652,101,105],[676,680,101,106]])fill(a,b,c,d,'#');
 for(const [a,b,y] of [[616,628,75],[629,641,71],[650,661,75],[620,630,95],[629,642,101],[621,634,106],[630,643,111],[622,634,115],[648,659,93],[663,674,108],[652,666,112],[661,677,116]])fill(a,b,y,y+1,'=');
 fill(625,638,122,124,'A');fill(624,639,120,121,'=');
 // The thermal-west hatch connects already-visited late regions only
 // after the actual reinforced-arms upgrade, never an early shortcut.
 fill(603,604,118,122,'D');
 level.frozenCoreCampaign.pressureGates.push({
  id:'thermal-transit-return',requiresReinforcedArms:true,dir:1,
  gate:{x:603,y:118,w:1,h:4},station:{x:602.05,floorY:122},
  use:{x:601.2,y:121},release:{x:607,y:121},rect:[604,83,13,39]
 });
 for(const [x,y] of [[655,80],[627,80],[655,98],[661,121],[620,121]])tiles[y][x]='S';
 const art=(id,ref,x,w,h,f,depth=-145)=>level.decals.push({id:'geothermal-'+id,name:ref,model:{ref},x:x*n,y:(f-h)*n,w:w*n,h:h*n,baseW:w*n,baseH:h*n,depth,rotation:0,anchor:'bottom',labTheme:true});
 for(const [id,name,rect] of GEOTHERMAL_WORKS_SPACES){
  const [x,y,w,h]=rect;level.regions.push({id:'frozen-geothermal-'+id,name:'Geothermal Works — '+name,rect:[...rect],color:'#967255'});
  level.frozenCoreCampaign.rooms.push({id:'industrial-lab',section:'geothermal-'+id,name:'Geothermal Works — '+name,biome:'thermal-works',minX:x*n,maxX:(x+w)*n,minY:y*n,maxY:(y+h)*n,floorY:(y+h)*n});
 }
 for(const [a,b,fs] of [[670,679,[68,81]],[681,688,[68,81,99,110,122]],[604,617,[96,109,122]]])for(const f of fs){
  art('lift-'+a+'-'+f,'Frozen Core — Service gantry',a,b-a,14,f,-137);
  art('lift-lamp-'+a+'-'+f,'Dark Props — Caged wall lamp',a+1,1,1.6,f-4,-42);
 }
 for(const [a,b,f] of [[604,624,81],[625,645,81],[646,669,81],[618,644,122],[645,668,99],[645,680,122],[669,680,99]]){
  art('wall-'+a+'-'+f,'Frozen Core — Ribbed switchgear bay',a,b-a,12,f,-170);
  art('upper-'+a+'-'+f,'Frozen Core — Service gantry',a,b-a,10,f-9,-176);
 }
 art('turbine-west','Frozen Core — Geothermal turbine assembly',605,19,9,81,-78);
 art('turbine-east','Frozen Core — Geothermal turbine assembly',625,19,9,81,-78);
 art('heat-manifold','Frozen Core — Thermal exchanger bank',646,23,12,81,-81);
 art('effluent-banks','Frozen Core — Thermal exchanger bank',618,26,16,122,-110);
 art('effluent-upper','Frozen Core — Service gantry',618,26,18,106,-158);
 art('pump-bank','Frozen Core — Geothermal turbine assembly',646,20,9,99,-83);
 art('power-vault-a','Frozen Core — Copper relay stack',650,8,10,122,-82);
 art('power-vault-b','Frozen Core — Copper relay stack',668,8,10,122,-82);
 art('vault-mid','Frozen Core — Ribbed switchgear bay',655,13,11,122,-100);
 art('bypass-valve','Frozen Core — Thermal exchanger bank',669,11,12,99,-81);
 for(const [id,x,f] of [['heat',652,81],['turbine',635,81],['pump',655,99],['refuge',661,122],['intake',673,81]])art('console-'+id,'Dark Props — Desk and terminal',x,2,1.7,f,-45);
 for(const [x,y] of [[635,80],[656,80],[621,121],[655,98],[662,121],[676,121]])level.enemies.push({type:'husk',x,y,respawnOnRoomEntry:false});
 return {...level,tiles:tiles.map(r=>r.join(''))};
}
