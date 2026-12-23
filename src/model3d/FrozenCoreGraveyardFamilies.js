// Beneath the public upload centre: belongings, last farewells and records.
// Native door clusters and a one-sided service switch make the district a
// loop, while the upper mandatory Cait pressure gate remains independent.
export const GRAVEYARD_FAMILY_SCENERY=Object.freeze({
 uploadLastCall:'Digital Graveyard — Final call sign',
 uploadEffects:'Digital Graveyard — Personal effects sign',
 uploadRelease:'Digital Graveyard — Body release pending sign',
 uploadLuggage:'Digital Graveyard — Abandoned luggage',
 uploadMemorial:'Digital Graveyard — Unclaimed family portraits',
});
export const GRAVEYARD_FAMILY_SPACES=Object.freeze([
 ['arrival','Digital Graveyard — Service Descent',[691,56,10,24],[696,78]],
 ['effects','Digital Graveyard — Personal Effects',[702,56,18,8],[710,63]],
 ['viewing','Digital Graveyard — Family Viewing Room',[721,56,21,8],[731,63]],
 ['transfer','Digital Graveyard — Transfer Lift',[743,56,12,24],[749,78]],
 ['triage','Digital Graveyard — Discharge Records',[756,56,15,8],[763,63]],
 ['return','Digital Graveyard — Records Shaft',[772,56,13,24],[779,78]],
 ['processing','Digital Graveyard — Unclaimed Bodies',[702,72,18,8],[712,79]],
 ['archive','Digital Graveyard — Final Messages Archive',[721,72,21,8],[731,79]],
 ['maintenance','Digital Graveyard — Cold Storage Service',[756,72,15,8],[764,79]],
]);
export function addGraveyardFamilies(level){
 const n=level.tileSize,tiles=level.tiles.map(row=>[...row]);
 const fill=(a,b,c,d,t='.')=>{for(let y=c;y<d;y++)for(let x=a;x<b;x++)tiles[y][x]=t;};
 for(const [,,[x,y,w,h]] of GRAVEYARD_FAMILY_SPACES)fill(x,x+w,y,y+h);
 for(const [a,b] of [[695,699],[777,781]])fill(a,b,55,56,'D');
 for(const x of [701,720,742,755,771])fill(x,x+1,76,80,'D');
 for(const x of [701,720,755,771])fill(x,x+1,60,64,'D');
 // Open only from the Transfer Lift control, six tiles away. The
 // pressure gate in the Last Connection Ward (row 37) is unaffected.
 fill(742,743,60,64,'U');tiles[63][748]='T';
 for(const y of [58,61,64,67,70,73,76]){
  fill(y===64?691:694,701,y,y+1,'=');
  fill(y===64?743:745,755,y,y+1,'=');
  fill(y===64?772:776,783,y,y+1,'=');
 }
 // Give each shaft a clear fall side; the central bridge can be dropped
 // through instead of forcing every player to cross the upper switch.
 tiles[63][710]='S';tiles[79][731]='S';
 // The native water recess is a small alternate path under a dry catwalk,
 // not a forced damage corridor. All floors retain solid support below.
 fill(761,766,80,82,'~');fill(760,768,78,79,'=');
 const art=(id,ref,x,w,h,f,depth=-145)=>level.decals.push({id:'graveyard-family-'+id,name:ref,model:{ref},x:x*n,y:(f-h)*n,w:w*n,h:h*n,baseW:w*n,baseH:h*n,depth,rotation:0,anchor:'bottom',labTheme:true});
 const S=GRAVEYARD_FAMILY_SCENERY;
 for(const [id,name,rect] of GRAVEYARD_FAMILY_SPACES){
  const [x,y,w,h]=rect;
  level.regions.push({id:'frozen-graveyard-family-'+id,name,rect:[...rect],color:'#526f79'});
  level.frozenCoreCampaign.rooms.push({id:'digital-graveyard-families',section:'graveyard-family-'+id,name,biome:'digital-graveyard',minX:x*n,maxX:(x+w)*n,minY:y*n,maxY:(y+h)*n,floorY:(y+h)*n});
 }
 for(const [x,w] of [[691,10],[743,12],[772,13]]){
  for(const f of [64,72,80]){
   art('shaft-wall-'+x+'-'+f,'Blue Lab — Wall bay',x,w,8,f,-170);
   art('shaft-cables-'+x+'-'+f,'Dark Props — Hanging cables',x+.7,1,6,f,-65);
   art('shaft-lamp-'+x+'-'+f,'Dark Props — Caged wall lamp',x+2,1,1.5,f-3,-45);
  }
 }
 art('effects-wall','Digital Graveyard — Eternity reception',702,18,8,64,-160);
 art('effects-sign',S.uploadEffects,705,12,1.5,59,-62);
 for(const x of [704,711,716]){art('locker-'+x,'Dark Props — Locker bank',x,1.8,2.7,64,-48);art('luggage-'+x,S.uploadLuggage,x+1.2,1.9,1.6,64,-38);}
 art('effects-save','Dark Props — Emergency call box',710,1,1.5,64,-32);
 art('viewing-wall','Digital Graveyard — Eternity reception',721,21,8,64,-170);
 art('viewing-sign',S.uploadLastCall,723,17,1.5,59,-50);
 for(const x of [723,729,735]){art('viewing-bench-'+x,'Dark Props — Waiting bench',x,2.5,1.4,64,-40);art('viewing-portrait-'+x,S.uploadMemorial,x+.2,3.6,2.4,61,-54);}
 art('transfer-switch','Dark Props — Emergency call box',748,1,1.8,64,-36);
 art('discharge-wall','Dark Scenery — Office',756,15,8,64,-150);
 art('discharge-sign',S.uploadRelease,756.8,13.2,1.5,59,-46);
 art('casework','Dark Props — Desk and terminal',758,3,2,64,-45);
 art('discharge-files','Dark Props — Filing cabinet',767,2,2.2,64,-48);
 art('unclaimed-wall','Dark Scenery — Hospital ward',702,18,8,80,-155);
 for(const [i,x] of [704,710,716].entries())art('connection-'+x,['Digital Graveyard — Last connection chair','Digital Graveyard — Last connection chair (forward)','Digital Graveyard — Last connection chair (resting)'][i],x,3,2.6,80,-50);
 art('unclaimed-luggage',S.uploadLuggage,713.7,1.6,1.35,80,-38);
 art('messages-wall','Digital Graveyard — Archive rack',721,21,8,80,-160);
 art('messages-portrait',S.uploadMemorial,726,6.4,3.2,77,-55);
 art('messages-ad','Digital Graveyard — A LIFE WITHOUT END',729,12,1.4,75,-45);
 art('archive-save','Dark Props — Emergency call box',731,1.15,1.7,80,-36);
 art('cold-wall','Frozen Core — Thermal research lab',756,15,8,80,-160);
 art('cold-pipe','Blue Lab — Foreground pipe',757,12,1.2,74,-70);
 art('cold-relay','Frozen Core — Copper relay stack',765,4,5,80,-55);
 for(const [x,f] of [[706,64],[734,64],[760,64],[706,80],[736,80],[761,80]])art('lamp-'+x+'-'+f,'Dark Props — Caged wall lamp',x,1,1.4,f-3,-40);
 for(const [x,y] of [[697,78],[728,78],[764,78],[751,78]])level.enemies.push({type:'husk',x,y,respawnOnRoomEntry:false});
 return {...level,tiles:tiles.map(row=>row.join(''))};
}
