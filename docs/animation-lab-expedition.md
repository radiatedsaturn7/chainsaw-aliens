# Animation Lab expedition
Five double-width stops follow the original reactor, creature bays, and scenery
rooms. Open **Rob Chainsaw Animation Lab** from the Level Editor's Load Level menu.
The scenery uses editable model placements on a separate render depth. All
expedition stops share the normal 21-tile floor; doors are not teleport tiles.
The five expedition rooms choose textured terrain materials by room bounds.
Ice cave and tundra bulkheads have rocky cliff relief above the entrance;
terrain and ramp collision are still defined by the painted tile profile.

Doors are 3D when a 3D scene is enabled. Their full-size leaves slide into
the upper bulkhead and floor; the housing follows the configured tile depth.
The original flat drawing remains available when the 3D renderer is off.

## Door overrides
Each expedition entrance uses a sliding door linked to the stop's region. Saved
level JSON can override appearance or timing with a `labDoor` object on that
region. Example: set the ice-cave door's accent and hold it open:
`"labDoor":{"accent":"#79e8f2","normallyOpen":true}`.

Other settings: `openSeconds` (0.12–2), `closeSeconds` (0.16–3), and
`sensorTiles` (4–10). Limits are enforced when a level loads. Generated lab
config can provide per-stop defaults via `combatTest.doorOverrides` keyed by
stop ID, e.g. `ice-cave`. In the Level Editor, use **Graphics → Expedition Doors** to select the entrance, then edit its accent, opening and closing times, sensor distance or always-open behavior. Save the level to retain the overrides.
