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
