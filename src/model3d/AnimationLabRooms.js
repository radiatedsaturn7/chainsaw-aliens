import {LAB_SCENERY} from './LabSceneryModels.js';
import {ENVIRONMENT_SCENERY as ASSETS} from './EnvironmentSceneryModels.js';

const expedition=[
  ['ice-cave','Ice cave','Expedition — Ice cave','#8fe4fa'],
  ['destroyed-city','Destroyed city','Expedition — Destroyed city','#ff995c'],
  ['interstate','Interstate','Expedition — Interstate','#f7ca66'],
  ['rooftop-skyline','Rooftop skyline','Expedition — Rooftop skyline','#c0a8ff'],
  ['tundra','Tundra','Expedition — Tundra','#7ce3cd']
 ];
function vista(room,ref,size){
 const inset=size*2.5,w=room.maxX-room.minX-inset*2,h=w*.40;
 return {id:'lab-expedition-'+room.id,name:ref,model:{ref},x:room.minX+inset,
  y:room.floorY-h,w,h,baseW:w,baseH:h,depth:-55,rotation:0,anchor:'bottom',labTheme:true};
}
function upgradeGeneratedVistas(level,size){
 for(const [id,,ref] of expedition){
  const room=level.combatTest.rooms.find(r=>r.id===id);if(!room)continue;
  const w=(room.maxX-room.minX)/2,h=w*.60;
  const indices=[0,1].map(copy=>level.decals.findIndex(p=>
   p.id==='lab-expedition-'+id+'-'+copy&&p.name===ref&&p.model?.ref===ref&&
   p.x===room.minX+copy*w&&p.y===room.floorY-h&&p.w===w&&p.h===h&&p.baseW===w&&p.baseH===h&&
   p.depth===-140&&p.rotation===0&&p.anchor==='bottom'&&p.labTheme===true&&
   !p.model.clip&&(!p.model.position||p.model.position.every(x=>x===0))&&
   (!p.model.rotation||p.model.rotation.every(x=>x===0))&&(!p.model.scale||p.model.scale.every(x=>x===1))
  ));
  // Keep either half if the author edited or deleted a stock placement.
  if(indices.some(i=>i<0))continue;
  const [first,last]=indices.sort((a,b)=>a-b);
  level.decals.splice(last,1);level.decals.splice(first,1,vista(room,ref,size));
 }
 return level;
}


// These are gameplay tiles, not 3D scenery placed behind the playable
// plane. The renderer and movement use the same ^ / v tile profile.
const TOWER_RAMP_OFFSET=21,TOWER_RAMP_PROFILE='^###v';
function paintTowerRamp(rows,room,size){
 const x=room.minX/size+TOWER_RAMP_OFFSET,y=room.floorY/size-1;
 if(!Number.isInteger(x)||!Number.isInteger(y)||!rows[y-2]||!rows[y+1])return false;
 for(let i=x-1;i<=x+TOWER_RAMP_PROFILE.length;i++){
  if(rows[y-2][i]!=='.'||rows[y-1][i]!=='.'||rows[y][i]!=='.'||rows[y+1][i]!=='#')return false;
 }
 for(let i=0;i<TOWER_RAMP_PROFILE.length;i++)rows[y][x+i]=TOWER_RAMP_PROFILE[i];
 return true;
}
function upgradeGeneratedTowerRamp(level,size){
 const room=level.combatTest?.rooms?.find(r=>r.id==='tower');
 if(!room||!level.tiles||!level.decals)return;
 const props=[['rampUp',685],['tile',745],['rampDown',805]];
 const indices=props.map(([key,offset])=>level.decals.findIndex(p=>
  p.id==='lab-room-tower-'+key+'-'+offset&&p.name===ASSETS[key]&&p.model?.ref===ASSETS[key]&&
  p.x===room.minX+offset&&p.y===room.floorY-65&&p.w===65&&p.h===65&&p.baseW===65&&p.baseH===65&&
  p.depth===-50&&p.rotation===0&&p.anchor==='bottom'&&p.labTheme===true&&
  !p.model.clip&&(!p.model.position||p.model.position.every(x=>x===0))&&
  (!p.model.rotation||p.model.rotation.every(x=>x===0))&&(!p.model.scale||p.model.scale.every(x=>x===1))));
 // Leave custom tiles and changed/missing display props alone.
 if(indices.some(i=>i<0))return;
 const rows=level.tiles.map(row=>[...row]);
 if(!paintTowerRamp(rows,room,size))return;
 for(const i of indices.sort((a,b)=>b-a))level.decals.splice(i,1);
 level.tiles=rows.map(row=>row.join(''));
}

// Give the stock enclosed rooms a full wall instead of an isolated diorama.
function fitStockIndustrialWalls(level){
 for(const room of level.combatTest?.rooms??[]){
  if(!['dock','office','hospital'].includes(room.id))continue;
  const ref=ASSETS[room.id],id='lab-room-'+room.id+'-'+room.id+'-62';
  const original=level.decals?.find(p=>p.id===id&&p.name===ref&&p.model?.ref===ref&&
   p.x===room.minX+62&&p.y===room.floorY-560&&p.w===900&&p.h===560&&p.baseW===900&&p.baseH===560&&
   p.depth===-140&&p.rotation===0&&p.anchor==='bottom'&&p.labTheme===true&&
   !p.model.clip&&(!p.model.position||p.model.position.every(x=>x===0))&&
   (!p.model.rotation||p.model.rotation.every(x=>x===0))&&(!p.model.scale||p.model.scale.every(x=>x===1)));
  if(original){original.x=room.minX+31;original.y=room.floorY-620;original.w=original.baseW=962;original.h=original.baseH=620;}
 }
}
// Preserve edited/deleted stock props while filling the original outdoor
// radio yard with an editable distant background. A migration marker permits
// a deliberate deletion to remain deleted on reopen.
function fitStockServiceYard(level){
 if(level.combatTest?.serviceYardDressed)return;
 const room=level.combatTest?.rooms?.find(r=>r.id==='tower');if(!room||!level.decals)return;
 const tower=level.decals.find(p=>p.id==='lab-room-tower-tower-220'&&p.model?.ref===ASSETS.tower&&
  p.x===room.minX+220&&p.w===480&&p.h===580&&p.y===room.floorY-580&&p.depth===-210&&p.rotation===0);
 if(!tower)return;
 if(level.decals.some(p=>p.x>=room.minX&&p.x<room.maxX&&!p.id?.startsWith('lab-room-tower-')))return;
 level.decals.push({id:'lab-room-tower-yard',name:ASSETS.yard,model:{ref:ASSETS.yard},
  x:room.minX+32,y:room.floorY-330,w:960,h:330,baseW:960,baseH:330,depth:-290,rotation:0,anchor:'bottom',labTheme:true});
 level.combatTest.serviceYardDressed=true;
}
// The outdoor yard has no overhead harness. Retire only the old untouched
// placeholder, leaving placed or customized cable meshes completely alone.
function retireStockTowerCable(level){
 const room=level.combatTest?.rooms?.find(r=>r.id==='tower');if(!room||!level.decals)return;
 const index=level.decals.findIndex(p=>p.id==='lab-room-tower-cables-830'&&p.labTheme===true&&p.name===ASSETS.cables&&
  p.x===room.minX+830&&p.y===100&&p.w===130&&p.h===220&&p.baseW===130&&p.baseH===220&&p.depth===-90&&p.rotation===0&&
  p.anchor==='bottom'&&p.model?.ref===ASSETS.cables&&!p.model.clip&&
  !(p.model.position?.some(v=>v!==0)||p.model.rotation?.some(v=>v!==0)||p.model.scale?.some(v=>v!==1))&&
  (p.alpha===undefined||p.alpha===1));
 if(index!==-1)level.decals.splice(index,1);
}
// Dress only the original, otherwise bare creature gallery. A save with
// custom art in this range is left alone; edited or removed new modules stay
// the way the author saved them. No tiles, encounters or zones are added.
function fitStockCreatureGallery(level,size){
 const lab=level.combatTest,rooms=lab?.rooms??[];
 const reactor=rooms.find(r=>r.id==='reactor'),dock=rooms.find(r=>r.id==='dock');
 if(size!==32||lab?.creatureGalleryDressed||lab?.enabled!==true||level.creatureLab?.enabled!==true||
    reactor?.maxX!==48*size||dock?.minX!==435*size||dock?.floorY!==21*size||
    !Array.isArray(level.decals))return;
 const start=60*size,end=dock.minX-3*size;
 if(level.decals.some(p=>p.x+p.w>start&&p.x<end))return;
 const types=['containment','transfer','maintenance','containment','maintenance','transfer',
  'containment','maintenance','transfer','containment','transfer','maintenance'];
 const h=(end-start)/types.length*5.2/8,y=dock.floorY-h;
 for(const [i,key] of types.entries()){
  const x=start+(end-start)*i/types.length,w=(end-start)/types.length,ref=LAB_SCENERY[key];
  level.decals.push({id:'lab-gallery-'+i,name:ref,model:{ref},x,y,w,h,baseW:w,baseH:h,
   depth:-150,rotation:0,anchor:'bottom',labTheme:true});
 }
 lab.creatureGalleryDressed=true;
}
// Append scenery rooms beyond the established creature bays. Existing encounter
// coordinates, destructible terrain, and the flat finisher arena stay intact.
export function addAnimationLabRooms(level) {
 const size=level.tileSize||32;
 upgradeGeneratedTowerRamp(level,size);
 fitStockIndustrialWalls(level);
 fitStockServiceYard(level);
 retireStockTowerCable(level);
 if(level.combatTest?.rooms?.some(r=>r.id==='tundra')){fitStockCreatureGallery(level,size);return upgradeGeneratedVistas(level,size);}
 const existing=level.combatTest?.rooms?.some(r=>r.id==='dock');
 const originalStops=existing?0:4;
 const start=level.width-1,roomWidth=32;

 const rows=level.tiles.map(row=>[...row]);
 level.width=start+roomWidth*(originalStops+expedition.length*2)+1;
 for(let y=0;y<level.height;y++){
  for(let x=start;x<level.width;x++)rows[y][x]=y===0||y>=21||x===level.width-1?'#':'.';
 }
 if(!existing){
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
 place(dock,'callBox',192,32,51,-62,475);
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
 place(tower,'locker',90,100,160);
 paintTowerRamp(rows,tower,size);
 place(tower,'crate',925,85,85,100,714);
 }
 // The expedition keeps all existing bays in place. Each stop is two
 // standard bays wide, with continuous floor and a door at its entrance.
 for(const [i,[id,name,ref,accent]] of expedition.entries()){
  const tile=start+(originalStops+2*i)*roomWidth, floorY=21*size;
  const room={id,name,minX:tile*size,maxX:(tile+2*roomWidth)*size,visitX:(tile+roomWidth)*size,floorY};
  level.combatTest.rooms.push(room);
  for(let y=1;y<17;y++)rows[y][tile]='#';
  level.regions.push({id:'animation-'+id,name,rect:[tile,1,2*roomWidth-1,20],color:'#18313d',
   labDoor:{accent,openSeconds:.32,closeSeconds:.46,sensorTiles:5,...level.combatTest.doorOverrides?.[id]}});
  // Keep the vista behind the gameplay plane and within its own bulkheads.
  level.decals.push(vista(room,ref,size));
 }
 level.tiles=rows.map(row=>row.join(''));
 fitStockIndustrialWalls(level);
 fitStockServiceYard(level);
 fitStockCreatureGallery(level,size);
 return level;
}
