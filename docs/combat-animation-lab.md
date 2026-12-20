# Rob chainsaw animation lab

Open [Rob + all enemies](http://localhost:8000/tools/creature-lab/play.html?animationLab=1), or choose **Level Editor → File → Open → Rob Chainsaw Animation Lab**, then **Playtest**. Reload/reopen the level after an update; an already running world retains its loaded data.

The left bay continuously spawns blue/gold husks and a Couch Robot every fifth spawn, with at most three live targets. Health and oil refill only in that bay. Hold **B / Attack** with the chainsaw near a weak target to cycle eligible finishers. **Select** instantly switches between the chainsaw and flamethrower; **A** jumps and **Start** pauses.

All fifteen new creatures occupy separate bays to the right. On the linked page, choose a creature in **Bay** and press **Visit bay**. **Reset level** restores the encounters; the new creatures do not respawn as a horde. The existing Couch Robot stays in the repeating finisher area.

The sixteen finishers are rising uppercut, lethal boot, impale/carry, slow center cut, chin kick/ground cut, running DDT, shoulder throw, punch/decapitation, diagonal split, vertical split, horizontal lift/cut, overhead slash, stuck-saw boot release, eye poke/chase/rear cut, roundhouse, and saw throw/flying kick/retrieval. Only physically compatible targets qualify.

Outside the arena, grounded chainsaw attacks and rev executions select a varied finisher against a vulnerable target with **1 health or less**. Stronger targets receive ordinary attacks. Moves require clear space and a target in front; the couch robot excludes head-lock and humanoid-ground-wrestling sequences. Custom artist-bound models and authored boss death states remain authoritative.

Timing is shared between gameplay and the two rigs. Damage/rewards occur once at the impact marker; the victim is reserved during the sequence. Split meshes interpolate the source UVs/normals and retain materials, with capped cut contours. These are procedural skeletal animations; the native character clip picker also exposes the `finisher-*` clips for individual preview.

Validation: `node --test tests/unit/combatFinishers.test.js tests/unit/enemyDeathCollision.test.js tests/unit/enemyModels.test.js tests/unit/gameplayCharacters.test.js`. Local CDP review scripts are under `tools/combat/`, with reports and rendered contact sheets under `artifacts/combat-finishers/`.

## Blue laboratory environment

Reopen **Rob Chainsaw Animation Lab** to load the blue metallic 3D floor, background reactor, wall bays, a mound of nine disabled humanoid robots, and foreground pipework. A raised service platform with ramps sits to the right of the flat finisher area. The creature bays and repeating target spawner remain in place.

In the level editor's **Graphics** menu:

- **Use Blue Lab 3D Tiles** gives solid blocks and ramp tiles extruded, beveled surfaces. Gameplay remains on the existing side-scrolling plane.
- **Paint Ramp Up /** and **Paint Ramp Down \\** select the existing slope tiles and return to painting. Join their high and low ends to the corresponding floor heights.
- **Add Reactor Core**, **Add Robot Scrap Mound**, **Add Lab Wall Bay**, and **Add Foreground Pipe** create movable scenery. Select a piece and use **3D Placement** to change its size and depth: negative depth is behind the actors; positive is in front.
- **Add 3D Background / Foreground** supports other model assets. **3D Scene Settings** controls surface style, extrusion depth, perspective, lighting, and authored colors. The lab opts out of the default sepia filter without changing other levels.

Scenery is decorative; collision still comes from level tiles. The built-in lab models are editable geometry, available in the model asset picker; save an edited copy under a new name. The robot mound uses baked poses from the existing Display creature. This is an initial lab art pass, not a full environment kit. Smooth slope collision applies to Rob and the Player-based companion; large-enemy navigation has not been redesigned for ramps.

Validation: 25 focused unit tests pass, including walking both ramp directions at 30/60/144 FPS, jumping, terrain edits, serialization, scene history, enemy separation, and ragdolls. `tools/combat/review-lab-environment.mjs` checks the live scene, scenery undo/redo and save/reload, plus desktop, portrait, and landscape editor layouts. Captures are written to `artifacts/lab-environment/`.

Ramp collision follow-up: descending movement now sweeps the feet across the diagonal surface before resolving body collision. This prevents a moving landing from embedding Rob's feet in a slope and blocking further climbing. Six normal-input regressions cover both directions at 30/60/144 FPS; the focused suite now has 31 passing tests. `tools/combat/review-ramp-gameplay.mjs` also checks grounded traversal and moving landings through the full live game update loop.

## Connected scenery rooms

The installed animation lab now uses all 24 scenery-library models. Beyond the existing creature bays, walk right through open bulkhead passages to the **Loading dock**, **Abandoned office**, **Hospital ward**, and **Radio tower service yard**. The original reactor / finisher room remains at the left. Each new room has a background scene and separate background/foreground props, with a clear central walking lane.

On the gameplay lab page, select **Room: …** in **Bay**, then **Visit bay** to jump directly there with Cait. The room shortcuts are development controls only. All existing enemy-bay shortcuts remain available. Open **Rob Chainsaw Animation Lab** in the level editor to move scenery or alter the rooms; it has been saved with version history enabled.

Room metadata lives under `combatTest.rooms`, which survives the normal level save path. New regions identify the four room areas. Existing encounter coordinates and destructible terrain are unchanged; no additional enemies are spawned in the scenery rooms. Props remain decorative. The three standalone tile/ramp meshes in the service yard are display pieces; walkable ramps use tile collision.

Validation: 22 focused tests pass, including all-assets coverage, room-region lookup, serialization, and walking through every bulkhead in both directions. Live room captures and installation report are in `artifacts/lab-environment/room-*.png` and `installed-rooms.json`. `tools/combat/review-lab-room-shortcuts.mjs` exercises the page's actual room selector and Visit button.

## Independent Cait handoffs

Rob regains movement and attacks once the zombie reaches Cait (1.8 seconds for the original punch/neck-snap handoffs; 1.5 seconds for the other throws). Cait retains her own sequence and reserved target, so Rob can start another finisher without moving her victim or interrupting her animation. The shoulder vault remains synchronized. Reset, player death, loss of Cait, or removal of the victim clears the appropriate locks.

`tests/unit/companionHandoff.test.js` covers every handoff, concurrent attacks, cancellation, and 30/60/144 FPS timing. `node tools/combat/runtime-companion-handoff.mjs` checks movement, target protection, and two simultaneous kills through the live game update loop (server on 8000; CDP defaults to 9239).
