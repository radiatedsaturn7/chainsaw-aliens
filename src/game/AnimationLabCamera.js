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
