# Rob chainsaw animation lab

Open [Rob + all enemies](http://localhost:8000/tools/creature-lab/play.html?animationLab=1), or choose **Level Editor → File → Open → Rob Chainsaw Animation Lab**, then **Playtest**. Reload/reopen the level after an update; an already running world retains its loaded data.

The left bay continuously spawns blue/gold husks and a Couch Robot every fifth spawn, with at most three live targets. Health and oil refill only in that bay. Hold **B / Attack** with the chainsaw near a weak target to cycle eligible finishers. **Select** instantly switches between the chainsaw and flamethrower; **A** jumps and **Start** pauses.

All fifteen new creatures occupy separate bays to the right. On the linked page, choose a creature in **Bay** and press **Visit bay**. **Reset level** restores the encounters; the new creatures do not respawn as a horde. The existing Couch Robot stays in the repeating finisher area.

The sixteen finishers are rising uppercut, lethal boot, impale/carry, slow center cut, chin kick/ground cut, running DDT, shoulder throw, punch/decapitation, diagonal split, vertical split, horizontal lift/cut, overhead slash, stuck-saw boot release, eye poke/chase/rear cut, roundhouse, and saw throw/flying kick/retrieval. Only physically compatible targets qualify.

Outside the arena, grounded chainsaw attacks and rev executions select a varied finisher against a vulnerable target with **1 health or less**. Stronger targets receive ordinary attacks. Moves require clear space and a target in front; the couch robot excludes head-lock and humanoid-ground-wrestling sequences. Custom artist-bound models and authored boss death states remain authoritative.

Timing is shared between gameplay and the two rigs. Damage/rewards occur once at the impact marker; the victim is reserved during the sequence. Split meshes interpolate the source UVs/normals and retain materials, with capped cut contours. These are procedural skeletal animations; the native character clip picker also exposes the `finisher-*` clips for individual preview.

Validation: `node --test tests/unit/combatFinishers.test.js tests/unit/enemyDeathCollision.test.js tests/unit/enemyModels.test.js tests/unit/gameplayCharacters.test.js`. Local CDP review scripts are under `tools/combat/`, with reports and rendered contact sheets under `artifacts/combat-finishers/`.
