// Crop the render view only. Keep movement, directional aim, world timing,
// room camera bounds and the separately drawn HUD/control deck unchanged.
export function animationLabCamera(camera, player, enabled = false) {
  if (!enabled || !player) return camera;
  const zoom = Math.max(1, Math.min(1.52, camera.width / 450, camera.height / 360));
  if (zoom === 1) return camera;
  const width = camera.width / zoom, height = camera.height / zoom;
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  // Start from the existing eased follow. Limit the crop during a fast move
  // or jump so the actor and the ground at their feet remain in-frame.
  const feet = player.y + player.height / 2;
  const x = clamp(camera.x + (camera.width - width) * .5,
    player.x - width * .78, player.x - width * .22);
  const y = clamp(camera.y + (camera.height - height) * .87,
    feet - height * .91, feet - height * .36);
  return {x, y, width, height, opticalZoom:zoom};
}

export function cameraWorldToScreen(camera, x, y) {
  const zoom = camera.opticalZoom || 1;
  return {x:(x - camera.x) * zoom, y:(y - camera.y) * zoom};
}

// Keep the operating table, Rob and Cait at readable character scale during
// the authored scene, then pan to the breach. The dialogue panel begins below
// the actors rather than covering their heads or taking up their floor.
export function frozenCoreCinematicCamera(camera, chapter, world) {
  const size=world.tileSize, table=chapter.config.points.table;
  const cait=chapter.config.points.cait, exit=chapter.config.gates.exit;
  const smooth=(from,to)=>{
    const k=Math.max(0,Math.min(1,(chapter.scene-from)/(to-from)));
    return k*k*(3-2*k);
  };
  const late=smooth(9,12),attention=smooth(6.3,8.5);
  const actionCenter=((table.x+2)*(1-attention)+(cait.x+.5)*attention)*size;
  const breachCenter=(exit.x+exit.w)*size;
  const cinematicCenter=(1-late)*actionCenter+late*breachCenter;
  const zoom=Math.max(1,Math.min(1.8,camera.width/380,camera.height/300));
  const width=camera.width/zoom,height=camera.height/zoom;
  const clamp=(value,limit)=>Math.max(0,Math.min(Math.max(0,limit),value));
  return {x:clamp(cinematicCenter-width*.5,world.width*size-width),
    y:clamp((table.y+2)*size-height*.63,world.height*size-height),width,height,opticalZoom:zoom};
}


// A room is the complete traversable presentation group, not the tiny
// flood-fill fragment between two drop-through ledges. Crop toward the
// room's actual visible envelope. Tall shafts deliberately retain dark
// structural side margins rather than zooming the player to giant scale.
export function frozenCoreRoomCamera(camera, player, room, baseView=camera){
 if(!player||!room?.rooms?.has(room.id))return baseView;
 const group=room.rooms.get(room.id),n=room.world.tileSize||32;
 const native=room.nativeId!=null?room.world.getRoomBounds?.(room.nativeId):null;
 // A shaft linked through drop-through floors can share a group with a
 // much wider gallery above. Frame the shaft's local cross-section, not
 // the gallery's width, without treating its platform decks as separate roofs.
 const localWidth=native&&native.maxX-native.minX+1>=3&&
   native.maxX-native.minX+1<(group.maxX-group.minX+1)*.68;
 const bounds=localWidth?{...group,minX:native.minX,maxX:native.maxX}:group;
 const left=Math.max(0,(bounds.minX-1)*n),right=Math.min(room.world.width*n,(bounds.maxX+2)*n);
 const top=Math.max(0,(bounds.minY-1)*n),bottom=Math.min(room.world.height*n,(bounds.maxY+2)*n);
 const rw=right-left,rh=bottom-top;
 const base=baseView.opticalZoom||1;
 // Fit short, conventional rooms to the complete display. Constrain narrow
 // vertical access shafts to a sensible character-scale rather than filling
 // a wide screen with only a single character-width passage.
 const required=Math.max(camera.width/rw,camera.height/rh,base);
 const narrow=rw < 8*n && rh > rw*1.45;
 const normalCap=Math.max(2.5,Math.min(4.5,camera.height/160));
 const shaftCap=Math.max(2.2,Math.min(3.0,camera.height/320));
 const zoom=Math.max(base,Math.min(narrow?shaftCap:normalCap,required));
 const width=camera.width/zoom,height=camera.height/zoom;
 const clamp=(v,lo,hi)=>hi<lo?(lo+hi)/2:Math.min(hi,Math.max(lo,v));
 const feet=player.y+(player.height||34)/2;
 const preferredX=baseView.x+baseView.width*.5-width*.5;
 const preferredY=baseView.y+baseView.height*.72-height*.72;
 const x=clamp(clamp(preferredX,player.x-width*.78,player.x-width*.22),left,right-width);
 const y=clamp(clamp(preferredY,feet-height*.92,feet-height*.35),top,bottom-height);
 return {x,y,width,height,opticalZoom:zoom};
}
