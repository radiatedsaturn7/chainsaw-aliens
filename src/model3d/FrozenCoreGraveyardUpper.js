// The upper administrative district is reachable only after entering the
// west side of the Last Connection Ward. It never opens into Upload Theatre
// or the lower public floor, so the required Cait pressure gate cannot be
// skipped by a roof route. Three tiers and two shafts contain fourteen rooms.
export const GRAVEYARD_UPPER_SCENERY=Object.freeze({
 uploadClinicIcon:'Digital Graveyard — Clinic wayfinding icon',
 uploadBadgeReturn:'Digital Graveyard — Visitor badge return',
 uploadStatus:'Digital Graveyard — Transfer complete status board',
});
export const GRAVEYARD_UPPER_SPACES=Object.freeze([
 ['west-shaft','Digital Graveyard — Staff Stairwell',[691,1,10,27],[696,24]],
 ['east-shaft','Digital Graveyard — Memorial Lift',[747,1,11,27],[753,24]],
 ['registration','Digital Graveyard — Donor Registration',[702,1,10,8],[706,8]],
 ['quiet','Digital Graveyard — Quiet Room',[713,1,10,8],[717,8]],
 ['recording','Digital Graveyard — Final Recording Booths',[724,1,10,8],[728,8]],
 ['status','Digital Graveyard — Transfer Status',[735,1,11,8],[740,8]],
 ['badges','Digital Graveyard — Visitor Badge Return',[702,10,10,9],[706,18]],
 ['waiting','Digital Graveyard — Family Waiting',[713,10,10,9],[717,18]],
 ['personal','Digital Graveyard — Personal Archive',[724,10,10,9],[729,18]],
 ['priority','Digital Graveyard — Priority Processing',[735,10,11,9],[740,18]],
 ['intake','Digital Graveyard — Records Intake',[702,20,10,8],[706,27]],
 ['identity','Digital Graveyard — Identity Vault',[713,20,10,8],[717,27]],
 ['telemetry','Digital Graveyard — Cold Telemetry',[724,20,10,8],[729,27]],
 ['observation','Digital Graveyard — Last Observation',[735,20,11,8],[740,27]],
]);
export function addGraveyardUpper(level){
 const n=level.tileSize,tiles=level.tiles.map(r=>[...r]);
 const fill=(a,b,c,d,t='.')=>{for(let y=c;y<d;y++)for(let x=a;x<b;x++)tiles[y][x]=t;};
 for(const [,,[x,y,w,h]] of GRAVEYARD_UPPER_SPACES)fill(x,x+w,y,y+h);
 // Above the original ward and maintenance hall, never beside the theatre.
 for(const [a,b] of [[694,699],[751,756]]){
  fill(a,b,28,29,'D');
  fill(a,b,31,32,'=');fill(a,b,35,36,'=');
 }
 for(const f of [9,19,28]){
  for(const x of [701,712,723,734,746])fill(x,x+1,f-4,f,'D');
 }
 fill(723,724,5,9,'U');tiles[8][729]='T';
 fill(734,735,24,28,'U');tiles[27][740]='T';
 // Mid-route vertical hatches encourage alternate paths and return loops.
 fill(739,743,9,10,'D');fill(739,743,12,13,'=');fill(739,743,15,16,'=');
 fill(715,719,19,20,'D');fill(715,719,22,23,'=');fill(715,719,25,26,'=');
 for(const y of [4,7,9,12,15,18,19,22,25]){
  fill(y===9||y===19?691:693,y===7?700:701,y,y+1,'=');
  fill(y===9||y===19?747:750,757,y,y+1,'=');
 }
 tiles[8][707]='S';tiles[18][729]='S';tiles[27][718]='S';
 const art=(id,ref,x,w,h,f,depth=-145)=>level.decals.push({id:'graveyard-upper-'+id,name:ref,model:{ref},x:x*n,y:(f-h)*n,w:w*n,h:h*n,baseW:w*n,baseH:h*n,depth,rotation:0,anchor:'bottom',labTheme:true});
 const S=GRAVEYARD_UPPER_SCENERY;
 for(const [id,name,rect] of GRAVEYARD_UPPER_SPACES){
  const [x,y,w,h]=rect;level.regions.push({id:'frozen-graveyard-upper-'+id,name,rect:[...rect],color:'#677d8b'});
  level.frozenCoreCampaign.rooms.push({id:'digital-graveyard-upper',section:'graveyard-upper-'+id,name,biome:'digital-graveyard',minX:x*n,maxX:(x+w)*n,minY:y*n,maxY:(y+h)*n,floorY:(y+h)*n});
 }
 for(const [x,w] of [[691,10],[747,11]])for(const f of [10,19,28]){
  art('shaft-wall-'+x+'-'+f,'Blue Lab — Wall bay',x,w,9,f,-170);
  art('shaft-cables-'+x+'-'+f,'Dark Props — Hanging cables',x+.8,1.2,7,f,-60);
  art('shaft-light-'+x+'-'+f,'Dark Props — Caged wall lamp',x+3,1,1.6,f-3,-48);
 }
 const backs=[
 ['registration','Digital Graveyard — Eternity reception',702,10,8,9],['quiet','Dark Scenery — Office',713,10,8,9],
 ['recording','Digital Graveyard — Archive rack',724,10,8,9],['status','Digital Graveyard — Eternity reception',735,11,8,9],
 ['badges','Digital Graveyard — Eternity reception',702,10,9,19],['waiting','Dark Scenery — Office',713,10,9,19],
 ['personal','Digital Graveyard — Archive rack',724,10,9,19],['priority','Dark Scenery — Hospital ward',735,11,9,19],
 ['intake','Dark Scenery — Office',702,10,8,28],['identity','Digital Graveyard — Archive rack',713,10,8,28],
 ['telemetry','Frozen Core — Ribbed switchgear bay',724,10,8,28],['observation','Dark Scenery — Hospital ward',735,11,8,28]
 ];
 for(const [id,ref,x,w,h,f] of backs)art(id+'-wall',ref,x,w,h,f,-175);
 // The small cloth-and-glass portrait prop and retained luggage tell the
 // story more quietly than another giant marketing billboard.
 art('clinic-public-approach',S.uploadClinicIcon,685,3.2,1.5,51,-42);
 art('clinic-approach',S.uploadClinicIcon,750,3.2,1.5,34,-45);
 art('clinic-registration',S.uploadClinicIcon,703,2.4,1.65,5,-48);
 art('registration-desk','Dark Props — Desk and terminal',704,3,2,9,-45);
 art('registration-save','Dark Props — Emergency call box',707,1,1.5,9,-35);
 art('quiet-bench','Dark Props — Waiting bench',714,2.5,1.4,9,-42);
 art('quiet-portraits','Digital Graveyard — Unclaimed family portraits',716,3.8,2.6,6,-65);
 art('quiet-bag','Digital Graveyard — Abandoned luggage',719,1.5,1.25,9,-35);
 art('recording-desk','Dark Props — Desk and terminal',725,3,2,9,-48);
 art('recording-switch','Dark Props — Emergency call box',729,1,1.8,9,-35);
 art('status-board',S.uploadStatus,735.2,10.1,2.3,5,-45);
 art('status-chair','Digital Graveyard — Last connection chair (resting)',738,3,2.6,9,-40);
 art('badge-counter',S.uploadBadgeReturn,703,4,2.8,19,-45);
 art('badge-clinic',S.uploadClinicIcon,707.5,2.1,1.65,14,-45);
 art('badge-bag','Digital Graveyard — Abandoned luggage',708,1.65,1.25,19,-32);
 art('family-bench','Dark Props — Waiting bench',713.7,2,1.3,19,-45);
 art('family-portraits','Digital Graveyard — Unclaimed family portraits',719,3,2.3,16,-55);
 art('personal-save','Dark Props — Emergency call box',729,1.1,1.7,19,-35);
 art('priority-chair','Digital Graveyard — Last connection chair (forward)',735.5,3,2.6,19,-44);
 art('priority-luggage','Digital Graveyard — Abandoned luggage',744,1.5,1.25,19,-35);
 art('intake-desk','Dark Props — Desk and terminal',703,3,2,28,-42);
 art('intake-files','Dark Props — Filing cabinet',709,1.5,1.8,28,-50);
 art('identity-save','Dark Props — Emergency call box',717,1.2,1.7,28,-35);
 art('telemetry-relay','Frozen Core — Copper relay stack',725,4,5.5,28,-57);
 art('observation-chair','Digital Graveyard — Last connection chair',736,3,2.6,28,-40);
 art('observation-switch','Dark Props — Emergency call box',740,1.1,1.7,28,-35);
 for(const [x,f] of [[707,9],[718,9],[730,9],[742,9],[710,19],[722,19],[728,19],[745,19],[708,28],[722,28],[732,28],[743,28]])art('lamp-'+x+'-'+f,'Dark Props — Caged wall lamp',x,1,1.4,f-3,-42);
 for(const [x,y] of [[717,7],[729,7],[731,17],[704,26],[729,26],[744,26]])level.enemies.push({type:'husk',x,y,respawnOnRoomEntry:false});
 return {...level,tiles:tiles.map(r=>r.join(''))};
}
