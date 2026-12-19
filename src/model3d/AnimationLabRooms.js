import {ENVIRONMENT_SCENERY as ASSETS} from './EnvironmentSceneryModels.js';

// Append scenery rooms beyond the established creature bays. Existing encounter
// coordinates, destructible terrain, and the flat finisher arena stay intact.
export function addAnimationLabRooms(level) {
 if(level.combatTest?.rooms?.some(r=>r.id==='dock'))return level;
 const start=level.width-1,roomWidth=32,count=4,size=level.tileSize||32;
 const rows=level.tiles.map(row=>[...row]);
 level.width=start+roomWidth*count+1;
 for(let y=0;y<level.height;y++){
  for(let x=start;x<level.width;x++)rows[y][x]=y===0||y>=21||x===level.width-1?'#':'.';
 }
 const themes=[['dock','Loading dock'],['office','Abandoned office'],['hospital','Hospital ward'],['tower','Radio tower service yard']];
 const rooms=themes.map(([id,name],i)=>({id,name,minX:(start+i*roomWidth)*size,maxX:(start+(i+1)*roomWidth)*size,visitX:(start+i*roomWidth+16)*size,floorY:21*size}));
 level.combatTest.rooms=[{id:'reactor',name:'Reactor / finisher lab',minX:0,maxX:48*size,visitX:14.5*size,floorY:21*size},...rooms];
 const place=(room,key,offset,w,h,depth=-80,bottom=21*size)=>{
  const x=room.minX+offset;
  level.decals.push({id:`lab-room-${room.id}-${key}-${offset}`,name:ASSETS[key],model:{ref:ASSETS[key]},x,y:bottom-h,w,h,baseW:w,baseH:h,depth,rotation:0,anchor:'bottom',labTheme:true});
 };
 for(const room of rooms){
  const tile=room.minX/size;
  // Wide open passage beneath a bulkhead, so rooms remain walkable without
  // extra controls or a door interaction. Each room also has an editable region.
  for(let y=1;y<17;y++)rows[y][tile]='#';
  level.regions.push({id:'animation-'+room.id,name:room.name,rect:[tile,1,roomWidth-1,19],color:'#18313d'});
  if(room.id!=='tower')place(room,room.id,62,900,560,-140);
 }
 const [dock,office,hospital,tower]=rooms;
 place(dock,'pallet',100,130,24);place(dock,'crate',110,110,100,-65,648);
 place(dock,'crate',810,100,90);place(dock,'barrel',730,66,100);
 place(dock,'cables',390,160,230,-65,290);place(dock,'lamp',42,30,65,-30,430);
 // Foreground dressing stays near the room edges rather than hiding the player.
 place(dock,'barrel',900,65,95,100,716);
 place(office,'desk',110,175,145);place(office,'chair',290,70,105);
 place(office,'cabinet',785,60,135);place(office,'bench',600,170,100);
 place(office,'chair',925,65,95,100,720);
 place(hospital,'bed',90,180,120);place(hospital,'iv',285,55,185);
 place(hospital,'trolley',710,95,120);place(hospital,'locker',810,125,195);
 place(hospital,'lamp',470,35,70,-70,405);
 place(hospital,'trolley',935,80,100,100,720);
 place(tower,'tower',220,480,580,-210);
 place(tower,'locker',90,100,160);place(tower,'cables',830,130,220,-90,320);
 place(tower,'tile',745,65,65,-50);place(tower,'rampUp',685,65,65,-50);place(tower,'rampDown',805,65,65,-50);
 place(tower,'crate',925,85,85,100,714);
 level.tiles=rows.map(row=>row.join(''));
 return level;
}
