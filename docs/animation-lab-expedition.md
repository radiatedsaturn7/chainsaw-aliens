# Animation Lab expedition
Five double-width stops follow the original reactor, creature bays, and scenery
rooms. The scenery uses editable model placements on a separate render depth.
All expedition stops share the normal 21-tile floor; doors are not teleport tiles.

## Door overrides
Each expedition entrance uses a sliding door linked to the stop's region. Saved
level JSON can override appearance or timing with a `labDoor` object on that
region. Example: set the ice-cave door's accent and hold it open:
`"labDoor":{"accent":"#79e8f2","normallyOpen":true}`.

Other settings: `openSeconds` (0.12–2), `closeSeconds` (0.16–3), and
`sensorTiles` (4–10). Limits are enforced when a level loads. Generated lab
config can provide per-stop defaults via `combatTest.doorOverrides` keyed by
stop ID, e.g. `ice-cave`. The region editor can keep those fields as authored
metadata; this pass does not add an override dialog.
