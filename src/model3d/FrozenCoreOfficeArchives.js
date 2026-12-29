// Old Office Towers: a compact mail basement and an evacuated archive
// deep below the distribution gallery. Both circuits rejoin their
// original same-side rooms; none bypasses the flame or Cait story gates.
export const OFFICE_MAIL_SPACES=Object.freeze([
 ['west','Office Archives — Records Basement Stair',[79,44,3,8],[80,51]],
 ['film','Office Archives — Microfilm Vault',[64,46,14,6],[70,51]],
 ['sort','Office Archives — Sorting Tunnel',[83,46,8,6],[86,51]],
 ['east','Office Archives — Mail Lift',[92,44,7,8],[95,51]]
]);
export const OFFICE_EVAC_SPACES=Object.freeze([
 ['west','Office Evacuation — Records Lift',[96,81,8,41],[99,121]],
 ['east','Office Evacuation — Service Lift',[109,81,7,41],[112,121]],
 ['payroll','Office Evacuation — Payroll Vault',[90,86,5,10],[92,95]],
 ['files','Office Evacuation — Paper Files',[90,100,5,10],[92,109]],
 ['shelter','Office Evacuation — Staff Shelter',[90,113,5,9],[92,121]],
 ['cabinet','Office Evacuation — Control Cabinet',[105,86,3,11],[106,96]],
 ['stairs','Office Evacuation — Emergency Stair',[105,100,3,22],[106,121]],
 ['atrium','Office Evacuation — Glass Atrium',[117,83,20,25],[125,107]],
 ['vent','Office Evacuation — East Stairs',[138,83,10,39],[142,121]],
 ['reception','Office Evacuation — Reception Hall',[149,83,27,11],[162,93]],
 ['break','Office Evacuation — Staff Canteen',[149,96,11,12],[154,107]],
 ['firstaid','Office Evacuation — First Aid',[161,96,15,12],[169,107]],
 ['data','Office Evacuation — Archive Data Hall',[117,110,20,12],[125,121]],
 ['store','Office Evacuation — Sealed Documents',[149,110,11,12],[154,121]],
 ['family','Office Evacuation — Waiting Families',[161,110,15,12],[173,121]]
]);
export function addFrozenCoreOfficeArchives(level){
 const n=level.tileSize,tiles=level.tiles.map(r=>[...r]);
 const fill=(a,b,c,d,t='.')=>{for(let y=c;y<d;y++)for(let x=a;x<b;x++)tiles[y][x]=t;};
 for(const [,,[x,y,w,h]] of [...OFFICE_MAIL_SPACES,...OFFICE_EVAC_SPACES])fill(x,x+w,y,y+h);
 // Mail basement: the two new hatches are dry and both below the same
 // undercroft section. Row52 remains a solid roof above the old annex.
 fill(79,82,43,44,'D');fill(93,97,43,44,'D');
 for(const x of [78,82,91])fill(x,x+1,48,52,'D');
 for(const y of [46,49]){fill(79,82,y,y+1,'=');fill(93,97,y,y+1,'=');}
 tiles[51][70]='S';
 // Two hatches into one existing Deep Distribution Gallery. No change
 // to its x95/x116 doors, pressure controls, or any other old room.
 fill(98,102,80,81,'D');fill(111,115,80,81,'D');
 for(const [x,f] of [[95,96],[95,110],[95,122],[104,97],[108,97],[104,122],[108,122],
  [116,94],[116,108],[137,94],[137,108],[148,94],[148,108],[160,108],
  [116,122],[137,122],[148,122],[160,122]])fill(x,x+1,f-4,f,'D');
 for(const [a,b,start,levels] of [[96,104,83,[96,97,110]],[109,116,83,[94,97,108]],[138,148,86,[94,108]]]){
  for(let y=start;y<122;y+=3)fill(a+1,b-1,y,y+1,'=');
  for(const f of levels)fill(a,b,f,f+1,'=');
 }
 // Large atrium with two traversable galleries; unbroken vertical
 // sightline through the middle, glass wall and distinct art behind it.
 fill(117,137,94,95,'=');fill(120,127,97,98,'=');fill(127,134,100,101,'=');fill(120,128,103,104,'=');
 // Short inner stair, floor hatch for first-aid overflow, and a locked
 // records threshold whose release is on the families side.
 for(const y of [103,106,109,112,115,118])fill(105,108,y,y+1,'=');
 fill(168,172,108,110,'D');for(const y of [112,115,118,121])fill(168,172,y,y+1,'=');
 fill(163,164,110,118,'#');fill(163,164,118,122,'U');tiles[121][166]='T';
 // Flooded archive hall includes a shallow pit beneath a traversable
 // native bridge; queue canteen has a shallow raised platform.
 fill(124,131,122,124,'~');fill(123,132,120,121,'=');fill(152,157,105,106,'=');
 for(const [x,y] of [[92,95],[92,121],[125,107],[162,93],[154,121],[154,107]])tiles[y][x]='S';
 const art=(id,ref,x,w,h,f,depth=-145)=>level.decals.push({id:'office-archive-'+id,name:ref,model:{ref},x:x*n,y:(f-h)*n,w:w*n,h:h*n,baseW:w*n,baseH:h*n,depth,rotation:0,anchor:'bottom',labTheme:true});
 for(const [id,name,rect] of [...OFFICE_MAIL_SPACES,...OFFICE_EVAC_SPACES]){
  const group=OFFICE_MAIL_SPACES.some(s=>s[0]===id&&s[1]===name)?'mail':'evac', [x,y,w,h]=rect;
  level.regions.push({id:'frozen-office-'+group+'-'+id,name,rect:[...rect],color:'#777a73'});
  level.frozenCoreCampaign.rooms.push({id:'office-interior',section:'office-'+group+'-'+id,name,biome:'offices',minX:x*n,maxX:(x+w)*n,minY:y*n,maxY:(y+h)*n,floorY:(y+h)*n});
 }
 for(const [x,w] of [[79,3],[92,7]])art('mail-shaft-'+x,'Frozen Core — Elevator cable wall',x,w,8,52,-125);
 art('film','Frozen Core — Archive shelving wall',64,14,6,52,-132);
 art('sort','Frozen Core — Human-scale office backdrop',83,8,6,52,-130);
 for(const [x,w] of [[96,8],[109,7],[138,10]])for(const f of [94,108,122]){
  art('shaft-'+x+'-'+f,'Frozen Core — Elevator cable wall',x,w,14,f,-135);
  art('shaft-lamp-'+x+'-'+f,'Dark Props — Caged wall lamp',x+.5,1,1.5,f-3,-43);
 }
 for(const [id,ref,x,w,h,f] of [
 ['payroll','Frozen Core — Archive shelving wall',90,5,10,96],['files','Frozen Core — Archive shelving wall',90,5,10,110],['shelter','Frozen Core — Human-scale hospital backdrop',90,5,9,122],
 ['cabinet','Frozen Core — Copper relay stack',105,3,10,97],['stairs','Frozen Core — Elevator cable wall',105,3,22,122],
 ['atrium','Frozen Core — Corporate glass atrium',117,20,14,108],['atrium-upper','Frozen Core — Corporate glass atrium',117,20,14,94],['reception','Frozen Core — Human-scale office backdrop',149,27,11,94],
 ['break','Frozen Core — Human-scale office backdrop',149,11,12,108],['aid','Frozen Core — Human-scale hospital backdrop',161,15,12,108],
 ['data','Frozen Core — Archive shelving wall',117,20,12,122],['store','Frozen Core — Archive shelving wall',149,11,12,122],['family','Frozen Core — Human-scale office backdrop',164,12,12,122]
 ])art(id,ref,x,w,h,f,-140);
 // Props remain scaled to the standing character, not the backdrop.
 for(const [id,ref,x,w,h,f] of [
 ['film-desk','Dark Props — Desk and terminal',68,2.1,1.75,52],['sorting-locker','Dark Props — Locker bank',86,1.8,2.65,52],
 ['atrium-bench','Dark Props — Waiting bench',122,2.4,1.1,108],['reception-desk','Dark Props — Desk and terminal',159,2.4,1.8,94],
 ['register','Frozen Core — Evacuation register',162,3.5,2.0,94],['canteen-bench','Dark Props — Waiting bench',152,2.2,1.1,108],
 ['aid-bed','Dark Props — Hospital bed',165,2.4,1.3,108],['storage-crate','Dark Props — Cargo crate',153,1.9,1.5,122],
 ['family-register','Frozen Core — Evacuation register',171,3.4,2.0,122],['family-bench','Dark Props — Waiting bench',166,2.0,1.1,122],
 ['staff-bed','Dark Props — Hospital bed',90,2.2,1.25,122]
 ])art(id,ref,x,w,h,f,-38);
 for(const [x,y] of [[69,51],[129,107],[159,93],[126,121],[154,121]])level.enemies.push({type:'husk',x,y,respawnOnRoomEntry:false});
 return {...level,tiles:tiles.map(r=>r.join(''))};
}
