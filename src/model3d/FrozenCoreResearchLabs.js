// Deep research/medical complex. Both native entrances belong to the
// existing Coolant Pump Hall, so the original story and gate order remains.
export const RESEARCH_LAB_SPACES=Object.freeze([
 ['west','Research Labs — Intake Elevator',[355,42,11,60],[360,100]],
 ['return','Research Labs — Return Lift',[380,42,10,80],[384,121]],
 ['containment','Research Labs — Containment Shaft',[420,44,11,78],[425,121]],
 ['distal','Research Labs — Exhaust Riser',[478,44,11,78],[483,121]],
 ['airlock','Research Labs — Intake Airlock',[344,46,10,15],[349,60]],
 ['decon','Research Labs — Decontamination',[367,46,12,15],[373,60]],
 ['observation','Research Labs — Observation Hall',[391,45,28,16],[405,60]],
 ['reactor','Research Labs — Bioreactor Gallery',[432,46,19,15],[441,60]],
 ['supply','Research Labs — Medical Supply',[452,46,25,15],[457,60]],
 ['samples','Research Labs — Sample Preparation',[344,64,10,18],[349,81]],
 ['cold','Research Labs — Cold Storage',[367,64,12,18],[373,81]],
 ['atrium','Research Labs — Containment Atrium',[391,64,28,38],[405,101]],
 ['ward','Research Labs — Research Ward',[432,64,19,18],[441,81]],
 ['isolation','Research Labs — Isolation Chamber',[452,64,25,18],[465,81]],
 ['analysis','Research Labs — Waste Analysis',[344,85,10,17],[349,101]],
 ['separator','Research Labs — Chemical Separator',[367,85,12,17],[373,101]],
 ['effluent','Research Labs — Effluent Hall',[432,85,19,17],[441,101]],
 ['reclaim','Research Labs — Waste Reclamation',[452,85,25,17],[458,101]],
 ['drain','Research Labs — Lower Drain',[391,104,28,18],[405,121]],
 ['disposal','Research Labs — Disposal Control',[432,105,45,17],[440,121]]
]);
export function addFrozenCoreResearchLabs(level){
 const n=level.tileSize,tiles=level.tiles.map(r=>[...r]);
 const fill=(a,b,c,d,t='.')=>{for(let y=c;y<d;y++)for(let x=a;x<b;x++)tiles[y][x]=t;};
 for(const [,,[x,y,w,h]] of RESEARCH_LAB_SPACES)fill(x,x+w,y,y+h);
 // Dry opposite ends of the exact existing coolant hall, water intact.
 fill(355,359,41,42,'D');fill(383,387,41,42,'D');
 for(const f of [61,82,102])for(const x of [354,366,379,390,419,431,451,477])if(!(f===102&&x===419))fill(x,x+1,f-4,f,'D');
 // Containment atrium also has a lower exit into the far shaft.
 fill(419,420,98,102,'D');
 for(const x of [390,419,431,477])fill(x,x+1,118,122,'D');
 for(const [a,b,first,end,landings] of [[355,366,44,102,[61,82]],[380,390,44,122,[61,82,102]],[420,431,47,122,[61,82,102]],[478,489,47,122,[61,82,102]]]){
  for(let y=first;y<end;y+=3)fill(a+1,b-1,y,y+1,'=');
  for(const f of landings){for(const y of [f-1,f+1])fill(a,b,y,y+1,'.');fill(a,b,f,f+1,'=');}
 }
 // Upper supply shutter opens east-side from an independent route.
 fill(462,463,46,57,'#');fill(462,463,57,61,'U');tiles[60][465]='T';
 // Tall containment hall spans two tiers and has an actual optical deck
 // with alternate descending platforms rather than separate empty boxes.
 fill(391,419,82,83,'=');for(const [a,b,y] of [[394,405,86],[404,416,89],[395,409,92],[403,416,95],[395,407,98]])fill(a,b,y,y+1,'=');
 // Distinct hazards sit beneath native bridge shelves. Both shallow acid
 // pockets can be crossed without damage via ordinary single jumps.
 fill(437,444,102,104,'A');fill(436,445,100,101,'=');
 fill(401,409,122,124,'A');fill(400,410,120,121,'=');
 fill(369,375,82,84,'~');fill(368,376,80,81,'=');
 fill(456,464,82,84,'~');fill(455,465,80,81,'=');
 // Optional internal floor hatch down from the waste reclamation hall
 // reaches the far side of the disposal shutter; local switch is in range.
 fill(461,465,102,105,'D');for(const y of [106,109,112,115,118,121])fill(461,465,y,y+1,'=');
 fill(450,451,105,118,'#');fill(450,451,118,122,'U');tiles[121][454]='T';
 // Workshop ledges and safe checkpoint alcoves.
 for(const [a,b,y] of [[347,351,57],[369,375,77],[434,446,77],[456,469,77],[397,413,55],[438,445,56]])fill(a,b,y,y+1,'=');
 for(const [x,y] of [[349,60],[405,60],[441,81],[373,101],[396,121],[440,121],[469,121]])tiles[y][x]='S';
 const art=(id,ref,x,w,h,f,depth=-145)=>level.decals.push({id:'research-labs-'+id,name:ref,model:{ref},x:x*n,y:(f-h)*n,w:w*n,h:h*n,baseW:w*n,baseH:h*n,depth,rotation:0,anchor:'bottom',labTheme:true});
 for(const [id,name,rect] of RESEARCH_LAB_SPACES){
  const [x,y,w,h]=rect;level.regions.push({id:'frozen-research-labs-'+id,name,rect:[...rect],color:'#5a7779'});
  level.frozenCoreCampaign.rooms.push({id:'industrial-lab',section:'research-labs-'+id,name,biome:'labs',minX:x*n,maxX:(x+w)*n,minY:y*n,maxY:(y+h)*n,floorY:(y+h)*n});
 }
 for(const [x,w,fs] of [[355,11,[61,82,102]],[380,10,[61,82,102,122]],[420,11,[61,82,102,122]],[478,11,[61,82,102,122]]])for(const f of fs){
  art('shaft-'+x+'-'+f,'Frozen Core — Service gantry',x,w,20,f,-140);
  art('shaft-light-'+x+'-'+f,'Dark Props — Caged wall lamp',x+1,1,1.6,f-4,-42);
 }
 for(const [id,ref,x,w,h,f] of [
 ['airlock','Frozen Core — Decontamination bay',344,10,15,61],['decon','Frozen Core — Decontamination bay',367,12,15,61],
 ['obs','Frozen Core — Observation laboratory',391,28,16,61],['reactor','Frozen Core — Containment tank wall',432,19,15,61],['supply','Frozen Core — Human-scale hospital backdrop',452,25,15,61],
 ['samples','Frozen Core — Observation laboratory',344,10,18,82],['cold','Frozen Core — Containment tank wall',367,12,18,82],
 ['atrium-upper','Frozen Core — Containment tank wall',391,28,18,82],['atrium-lower','Frozen Core — Containment tank wall',391,28,20,102],['ward','Frozen Core — Human-scale hospital backdrop',432,19,18,82],['isolation','Frozen Core — Observation laboratory',452,25,18,82],
 ['analysis','Frozen Core — Observation laboratory',344,10,17,102],['separator','Frozen Core — Containment tank wall',367,12,17,102],['effluent','Frozen Core — Ribbed switchgear bay',432,19,17,102],['reclaim','Frozen Core — Decontamination bay',452,25,17,102],
 ['drain','Frozen Core — Ribbed switchgear bay',391,28,18,122],['disposal-west','Frozen Core — Decontamination bay',432,18,18,122],['disposal-east','Frozen Core — Observation laboratory',451,26,18,122]
 ])art(id,ref,x,w,h,f,-140);
 for(const [id,ref,x,w,h,f] of [
 ['obs-desk','Dark Props — Desk and terminal',401,2.1,1.8,61],['air-call','Dark Props — Emergency call box',349,1.1,1.6,61],
 ['decon-cabinet','Dark Props — Filing cabinet',375,1.2,2.1,61],['supply-bed','Dark Props — Hospital bed',456,2.4,1.25,61],
 ['ward-bed','Dark Props — Hospital bed',436,2.4,1.3,82],['ward-iv','Dark Props — IV stand',439,.8,2.0,82],
 ['isolation-table','Frozen Core — Operating table',470,2.5,1.5,82],['analysis-desk','Dark Props — Desk and terminal',348,2.2,1.8,102],
 ['reclaim-crate','Dark Props — Cargo crate',469,1.9,1.5,102],['drain-pipe','Blue Lab — Foreground pipe',393,23,1.2,112],
 ['disposal-console','Dark Props — Desk and terminal',456,2.2,1.8,122]
 ])art(id,ref,x,w,h,f,-40);
 for(const [x,y] of [[373,60],[405,60],[440,60],[456,81],[373,101],[468,101],[395,121],[470,121]])level.enemies.push({type:'husk',x,y,respawnOnRoomEntry:false});
 return {...level,tiles:tiles.map(r=>r.join(''))};
}
