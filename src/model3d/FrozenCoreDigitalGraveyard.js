import {addShaftEnvelope} from './FrozenCoreShaftEnvelope.js';
// Native tile layout: the public upload facility is a ruined commercial
// campus adjoining the Boiler Hoist. Its upper maintenance corridor loops
// back to the same shaft. Nothing here replaces existing gates or story data.
export const DIGITAL_GRAVEYARD_SCENERY=Object.freeze({
 uploadBooth:'Digital Graveyard — Last connection chair',
 uploadBoothB:'Digital Graveyard — Last connection chair (forward)',
 uploadBoothC:'Digital Graveyard — Last connection chair (resting)',
 uploadLobby:'Digital Graveyard — Eternity reception',
 uploadBank:'Digital Graveyard — Archive rack',
 uploadAd:'Digital Graveyard — Upload today billboard',
 uploadFarewell:'Digital Graveyard — A LIFE WITHOUT END',
 uploadGoodbye:'Digital Graveyard — No more goodbyes',
});
export const GRAVEYARD_SPACES=Object.freeze([
 ['reception','Eternity Reception',[689,48,21,7],[700,54],55],
 ['farewell','Farewell Lounge',[711,48,23,7],[720,54],55],
 ['enrollment','Consent & Enrollment',[735,48,23,7],[746,54],55],
 ['theatre','Upload Theatre',[759,29,26,26],[773,54],55],
 ['last-connection','Last Connection Ward',[743,29,15,9],[750,37],38],
 ['archive','Cold Archive',[726,29,16,9],[733,37],38],
 ['relay','Relay Control',[709,29,16,9],[716,37],38],
 ['return','Maintenance Return',[689,29,19,9],[700,37],38],
]);
export function addDigitalGraveyard(level){
 const {tileSize:n,height}=level,width=786;
 const tiles=level.tiles.map(row=>[...row,...Array(width-level.width).fill('#')]);
 const fill=(a,b,c,d,t='#')=>{for(let y=c;y<d;y++)for(let x=a;x<b;x++)tiles[y][x]=t;};
 const door=(x,top,floor)=>{fill(x,x+1,top,floor-4);fill(x,x+1,floor-4,floor,'D');};
 // Lower public floor and upper maintenance loop use separate physical ceilings.
 fill(689,785,48,55,'.');fill(689,785,29,38,'.');fill(759,785,29,55,'.');
 for(const x of [710,734,758])door(x,48,55);
 for(const x of [708,725,742,758])door(x,29,38);
 // The other upper exit is behind its one-sided U shutter. There is no
 // route from the public floor to the ward except through this east hatch.
 // Cait stands on the theatre's upper deck facing west; relief is in the ward.
 level.frozenCoreCampaign.pressureGates=[{
  id:'last-connection-pressure',dir:-1,gate:{x:758,y:34,w:1,h:4},
  station:{x:759.55,floorY:38},use:{x:760.2,y:37},release:{x:753,y:37},rect:[743,29,15,9],
  approach:{rect:[759,29,26,26],laneX:773.5,floorY:38,waitX:760.4}
 }];
 level.frozenCoreCampaign.points.reinforcedArms={x:749,y:37};

 // Permanent doorway remains after thaw, with one clear cell on either side.
 door(688,48,55);fill(690,691,51,55,'N');fill(690,691,48,51);
 // Hoist floor y38 has a native grate to its left; give the hatch a short
 // solid landing at x687. Switch cannot be reached from the old shaft.
 door(688,29,38);tiles[38][687]='#';fill(690,691,34,38,'U');
 fill(690,691,29,34);tiles[37][694]='T';
 // Climbable theatre balcony levels, with a common continuous climb lane
 // at x773–774 for the AI companion; the shorter steps stranded Cait on
 // the middle balcony during a genuine story run. No gate is bypassed.
 for(const [a,b,y] of [[768,778,52],[772,783,49],[766,776,46],[760,776,43],[768,777,40],[759,777,38]])
  fill(a,b,y,y+1,'=');
 tiles[54][702]='S';tiles[37][734]='S';
 // Fallen partitions can be cut or crossed on the raised grate.
 fill(728,730,54,55,'W');fill(727,732,52,53,'=');
 // Full-height airlock and two-tile landing clear on both sides.
 fill(734,735,51,55,'D');
 const S=DIGITAL_GRAVEYARD_SCENERY;
 const art=(id,ref,x,w,h,f,z=-95)=>{
  level.decals.push({id:'graveyard-'+id,name:ref,model:{ref},x:x*n,y:(f-h)*n,w:w*n,h:h*n,baseW:w*n,baseH:h*n,depth:z,rotation:0,anchor:'bottom',labTheme:true});
 };
 for(const [id,name,rect,,floor] of GRAVEYARD_SPACES){
  level.regions.push({id:'frozen-graveyard-'+id,name,rect,color:'#5e6573'});
  // Upper/lower overlap in x: assign one common muted interior terrain palette.
  if(floor===55)level.frozenCoreCampaign.rooms.push({id:'digital-graveyard',section:'graveyard-'+id,name,biome:'digital-graveyard',minX:rect[0]*n,maxX:(rect[0]+rect[2])*n,floorY:floor*n,style:'digital-graveyard'});
 }
 art('lead-in',S.uploadAd,683,5,1.0,51,-42);
 art('welcome',S.uploadLobby,691,18,7,55,-165);
 art('today',S.uploadAd,698,7,2.0,52,-48);
 art('farewell-back','Dark Scenery — Office',711,23,7,55,-172);
 art('promise',S.uploadFarewell,715,14,2.0,51,-50);
 art('no-goodbyes',S.uploadGoodbye,713,8,1.3,54,-58);
 art('waiting','Dark Props — Waiting bench',714,4,3,55,-44);
 art('waiting2','Dark Props — Waiting bench',729,4,3,55,-45);
 art('enroll-back',S.uploadLobby,735,22,7,55,-165);
 for(const [i,x] of [738,745,753].entries())art('terminal-'+x,[S.uploadBooth,S.uploadBoothB,S.uploadBoothC][i],x,3.2,2.7,55,-37);
 addShaftEnvelope(level,'graveyard-theatre-envelope',755,34,34,59,-230);
 for(const y of [55,46,38])art('theatre-'+y,S.uploadBank,760,24,6.5,y,-165);
 for(const [i,[x,f]] of [[763,55],[777,55],[771,46],[779,40]].entries())art('theatre-chair-'+x,[S.uploadBoothC,S.uploadBoothB,S.uploadBooth][i%3],x,3.2,2.7,f,-36);
 art('ward-wall',S.uploadLobby,743,15,8,38,-164);
 for(const [i,x] of [744,749,754].entries())art('ward-chair-'+x,[S.uploadBoothB,S.uploadBoothC,S.uploadBooth][i],x,3.2,2.7,38,-36);
 for(const [id,x,w] of [['archive',726,15],['relay',709,15],['maintenance',691,16]])art(id,S.uploadBank,x,w,7,38,-145);
 art('return-switch','Dark Props — Emergency call box',694,1,2,38,-28);
 art('ward-pressure-relief','Dark Props — Emergency call box',752.65,1.2,1.9,38,-28);
 art('ward-actuator','Frozen Core — Copper relay stack',759,3,4.8,38,-54);
 art('reinforced-arm-rack','Dark Props — Cargo crate',748.5,1.4,1.2,38,-35);
 art('relay-go','Frozen Core — Copper relay stack',716,5,6,38,-55);
 for(const [i,x,f] of [[0,696,55],[1,721,55],[2,747,55],[3,773,55],[4,749,38],[5,733,38],[6,714,38],[7,699,38]])art('lamp-'+i,'Dark Props — Caged wall lamp',x,1,2,f-4,-42);
 level.enemies.push({type:'husk',x:724,y:53,respawnOnRoomEntry:false},{type:'husk',x:750,y:53,respawnOnRoomEntry:false},{type:'husk',x:770,y:53,respawnOnRoomEntry:false},{type:'husk',x:732,y:36,respawnOnRoomEntry:false});
 return {...level,width,tiles:tiles.map(row=>row.join(''))};
}
