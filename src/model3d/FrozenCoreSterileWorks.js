// Sterile Works: a self-contained return loop from the Masonry Threshold.
// The long lifts are divided by actual pressure hatches, not merely labels.
const TIERS=[
 [44,60,['Receiving Lock','Sterile Supply','Pharmacy'],['Decontamination bay','Human-scale hospital backdrop','Observation laboratory']],
 [64,76,['Instrument Cleaning','Imaging Suite','Recovery Ward'],['Decontamination bay','Observation laboratory','Human-scale hospital backdrop']],
 [80,92,['Culture Store','Surgical Theatre','Air Scrubber'],['Containment tank wall','Human-scale hospital backdrop','Ribbed switchgear bay']],
 [96,108,['Contaminated Laundry','Waste Treatment','Effluent Control'],['Human-scale loading dock','Containment tank wall','Ribbed switchgear bay']],
 [112,122,['Emergency Refuge','Quarantine Control','Exhaust Monitor'],['Human-scale office backdrop','Decontamination bay','Observation laboratory']]
];
const COLUMNS=[[501,509],[520,530],[531,541]];
const SHAFTS=[[490,500,28],[510,519,28],[542,549,44]];
export const STERILE_WORKS_SPACES=Object.freeze([
 ['access','Access Vestibule',[501,28,8,15],[504,42]],
 ...SHAFTS.flatMap(([a,b,top],i)=>[[top,61],[62,93],[94,122]].map(([y,f],j)=>['lift-'+i+'-'+j,['Intake Lift','Transfer Lift','Exhaust Lift'][i]+' — '+['Upper','Central','Lower'][j],[a,y,b-a,f-y],[a+Math.floor((b-a)/2),f===122?121:f-2]])),
 ...TIERS.flatMap(([y,f,names],i)=>COLUMNS.map(([a,b],j)=>['tier-'+i+'-'+j,names[j],[a,y,b-a,f-y],[a+2,f-1]]))
]);
export function addFrozenCoreSterileWorks(level){
 const n=level.tileSize,tiles=level.tiles.map(r=>[...r]);
 const fill=(a,b,c,d,t='.')=>{for(let y=c;y<d;y++)for(let x=a;x<b;x++)tiles[y][x]=t;};
 for(const [,,[x,y,w,h]] of STERILE_WORKS_SPACES)fill(x,x+w,y,y+h);
 // Both entrances share the same existing room; no story gate bypass.
 fill(496,500,27,28,'D');fill(510,513,27,28,'D');
 for(const x of [500,509])fill(x,x+1,39,43,'D');
 for(const [,f] of TIERS)for(const x of [500,509,519,530,541])fill(x,x+1,f-4,f,'D');
 for(const [a,b,top] of SHAFTS){
  for(let y=top+2;y<122;y+=3)if(![61,93].includes(y))fill(a+1,b-1,y,y+1,'=');
  for(const f of [43,60,76,92,108])if(f>top+3){
   fill(a,b,f-1,f,'.');fill(a,b,f+1,f+2,'.');fill(a,b,f,f+1,'=');
  }
  fill(a,b,121,122,'.');
  for(const f of [61,93]){
   // The door floor is separate from the landing above; keep the
   // shaft's center route clear and an ordinary jump shelf below it.
   fill(a,b,f,f+1,'#');fill(a+2,a+6,f,f+1,'D');fill(a+2,a+6,f-1,f,'.');
   fill(a,b,f+1,f+2,'.');fill(a,b,f+2,f+3,'=');
  }
 }
 // Two actual local switches are deliberately on the far side of shutters.
 fill(530,531,44,56,'#');fill(530,531,56,60,'U');tiles[59][534]='T';
 fill(530,531,112,118,'#');fill(530,531,118,122,'U');tiles[121][534]='T';
 // A raised dry bridge over each shallow contaminated basin.
 fill(522,528,108,110,'A');fill(521,529,106,107,'=');
 fill(533,539,76,78,'~');fill(532,540,74,75,'=');
 for(const [x,y] of [[504,42],[503,59],[524,75],[535,91],[504,107],[524,121]])tiles[y][x]='S';
 const art=(id,ref,x,w,h,f,depth=-145)=>level.decals.push({id:'sterile-works-'+id,name:ref,model:{ref},x:x*n,y:(f-h)*n,w:w*n,h:h*n,baseW:w*n,baseH:h*n,depth,rotation:0,anchor:'bottom',labTheme:true});
 for(const [id,name,rect] of STERILE_WORKS_SPACES){
  const [x,y,w,h]=rect;level.regions.push({id:'frozen-sterile-works-'+id,name:'Sterile Works — '+name,rect:[...rect],color:'#607e80'});
  level.frozenCoreCampaign.rooms.push({id:'industrial-lab',section:'sterile-works-'+id,name:'Sterile Works — '+name,biome:'labs',minX:x*n,maxX:(x+w)*n,minY:y*n,maxY:(y+h)*n,floorY:(y+h)*n});
 }
 art('entry','Frozen Core — Decontamination bay',501,8,15,43);
 for(const [a,b,top] of SHAFTS)for(const f of [43,...TIERS.map(t=>t[1])])if(f>top+3){
  art('lift-'+a+'-'+f,'Frozen Core — Elevator cable wall',a,b-a,16,f,-140);
  art('light-'+a+'-'+f,'Dark Props — Caged wall lamp',a+1,.95,1.6,f-4,-42);
 }
 for(const [i,[y,f,names,models]] of TIERS.entries())for(const [j,[a,b]] of COLUMNS.entries()){
  art('tier-'+i+'-'+j,'Frozen Core — '+models[j],a,b-a,f-y,f,-140);
  // Native wall assets use aspect-preserving fit; stack upper service
  // panels rather than stretching equipment to three times its size.
  for(let top=f-5;top>y+1;top-=5)art('upper-'+i+'-'+j+'-'+top,'Frozen Core — Ribbed switchgear bay',a,b-a,5,top,-155);
 }
 for(const [id,ref,x,w,h,f] of [
 ['supply-desk','Dark Props — Desk and terminal',522,2.2,1.7,60],
 ['pharmacy-cabinet','Dark Props — Filing cabinet',536,1.2,2.1,60],
 ['recovery-bed','Dark Props — Hospital bed',535,2.3,1.3,76],
 ['imager','Frozen Core — Medical imaging station',522,5.0,4.1,76],
 ['surgery-table','Frozen Core — Operating table',524,2.5,1.5,92],
 ['culture-cabinet','Dark Props — Filing cabinet',503,1.2,2.1,92],
 ['waste-pipe','Blue Lab — Foreground pipe',520,10,1.1,101],
 ['refuge-locker','Dark Props — Locker bank',503,1.7,2.2,122],
 ['quarantine-desk','Dark Props — Desk and terminal',523,2.2,1.7,122]
 ])art(id,ref,x,w,h,f,-40);
 for(const [x,y] of [[524,59],[503,75],[535,91],[504,107],[536,121]])level.enemies.push({type:'husk',x,y,respawnOnRoomEntry:false});
 return {...level,tiles:tiles.map(r=>r.join(''))};
}
