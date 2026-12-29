# Horror creature production program

Scope correction: C01 Couch Potato is excluded. Preserve its existing model,
behavior and combat. C02–C16 remain requested. Establish the first vertical slices
with Demolisher, Residual and Watcher, then expand only after validation.

## Current implementation status (2026-12-13)

The dated entries below are the implementation history; early unchecked items
and limitations are not a current status summary. C02–C16 are now selectable in
the lab and ordinary level placement: thirteen physical creatures and two
manifestations. Existing Couch Robot remains separate. Models, rigs, component
combat, AI, audio, persistence, laboratory controls and per-creature gameplay
routes have been implemented and tested incrementally; this is not a claim that
every original acceptance item is complete.

User priorities now defer art/material perfection and performance work. Remaining
functional audit items include transitions between locomotion, idle and turns;
final review of all22 Rob interaction categories;
and complete visual/contact/recording evidence across each attack and interaction.
Campaign placement awaits the saved-level choice requested earlier; shared runtime
and ordinary editor placement already work independently of that choice. A fresh
fifteen-route gameplay regression passed on the current shared runtime on December13;
remaining runtime fixes still need their applicable regression checks.
Production readiness remains unclaimed until the remaining audit is satisfied.

## Repository findings (2026-12-11)

- Runtime: GameCore owns input, damage, terrain, enemy spawning and persistence;
  ScriptedActor owns configurable actor states. Preserve these integration points.
- Rendering: ModelDocument / ModelRig / ModelSprites / LevelScene3D provide indexed
  meshes, UVs, joint animation, surface maps and scene rendering. Native Rob uses
  GLB rigs, contact IK and joint/leg collision constraints.
- CombatRuntime and CombatChoreography contain 16 finishers, authored hit/release
  times, paired sockets and obstacle checks. Generic executeEnemy also has a
  direct-death fallback: compatibility must protect that path, not only selection.
- Existing assets cover husks, couch and boss head, not the requested new roster.
  Existing primitive-based machine construction is NOT an acceptable final-asset
  shortcut under this request. Blender is not installed in this environment.
- Audio supports procedural Web Audio and authored SFX documents. Zombie voices
  cannot stand in for all machine/manifestation voices.
- The audited legacy controls included Ignitir/empty slots and hidden mobile
  flame toggles. The implementation now exposes only chainsaw/flamethrower with
  Select switching, A jump, B attack and Start pause. Legacy save indices migrate.
- Existing animation lab is a preview, not the requested full creature laboratory.
  Numerical pose checks do not replace visual inspection or mobile performance.

## Provisional production budgets (must validate on target mobile hardware)

Rob remains unchanged. Per visible creature: LOD0 <= 30k triangles, LOD1 <= 12k,
LOD2 <= 4k; <= 64 deform joints; <= 4 opaque draw materials; one 1024 atlas set
per small creature, up to two for large creatures. Separate non-overlapping UVs
for independently damaged surfaces. Mirroring must be deliberate and tagged.
Normal/roughness/AO are linear; base color is sRGB. Emission is reserved for
functional cues. One controlled translucent material maximum per manifestation.
Collision uses simplified authored shapes, never render triangles. Keep gameplay
sockets stable across LODs. Target a 16.7 ms frame budget; measure CPU/GPU cost
and memory with Rob plus one large creature, then three complementary creatures.
These are budgets, not measured performance claims.

## Architecture decisions

CreatureCatalog is immutable design/configuration data for C02–C16. No entry is
production-ready until art, rig, AI, attacks, audio, mobile and recorded acceptance
checks pass. CreatureCombat stores per-instance component state and serializable
persistence. Intent selection is pure and independent from animation playback.
Eligibility excludes incompatible anatomy, mass, size, posture and missing sockets
before anti-repetition is considered. Legacy husks retain their 16 clips and
legacy couch stays on its existing path. New creatures must opt into compatibility;
a model reference alone is insufficient proof of humanoid anatomy.

No new gameplay button. Weak points and anchors must be reachable using movement,
jump, directional attack and weapon switch. No button-mashing escape/QTEs.
Environment mutations must name designated targets; never destroy arbitrary level
geometry. Intangible forms cannot lose health to ordinary weapon damage.

## Initial completion ledger (2026-12-11; historical)

- [x] Repository and asset audit; scope excludes Couch Potato.
- [x] Provisional budgets documented before new asset production.
- [x] Shared component rules, pure attack intent, physical finisher eligibility
      and anti-repetition, with focused regression coverage. Intent categories
      still require binding to all requested Rob interaction animations.
- [x] WIP first-three runtime contacts and in-level encounter state restoration.
- [ ] Cross-session campaign persistence and the remaining runtime adapters.
- [x] Two-weapon migration and control regression tests.
- [ ] End-to-end physical mobile device combat acceptance.
- [ ] Laboratory integrated with existing development tools.
- [ ] Demolisher complete art, rig, AI, attacks, audio, interactions and evidence.
- [ ] Residual complete art, rig, AI, anchor interaction, audio and evidence.
- [ ] Watcher complete art, rig, AI, heat/drop interaction, audio and evidence.
- [ ] Validate all three vertical slices before roster expansion.
- [ ] Excavator, Caretaker, Employee, Loader, Scroller, Compactor, Display,
      Conduit, Broadcaster, Extinguisher, Assembler, Unfinished production.
- [ ] All 22 requested Rob interaction categories implemented/reuse validated.
- [ ] Screenshots, gameplay recordings, mobile controls, clipping and performance.

No new creature is declared complete or installed as a final enemy yet.

## Implemented WIP and evidence (2026-12-11 01:47 UTC)

- `CreatureCatalog` contains C02–C16 design/configuration only. Couch remains on
  its original code path. Existing 16 husk finishers are preserved; incompatible
  machines/manifestations fail both selection and direct-execution paths.
- Demolisher, Watcher and Residual have contour-based inspection meshes, three
  LODs, named rigs, provisional linear surface maps, timing clips and synthetic
  audio cues. The first three concept sheets are in assets/creatures/concepts.
  Repeated 256px surface tiles are NOT final unique UV atlases or baked mesh maps.
- Every articulated collision proxy belongs to a single joint. Contact transforms
  match LevelScene3D centering, fit, yaw and animation. Geometry tests compare
  against the actual deformed render mesh in both directions. Flame segments
  must touch a component, not just the broad enemy radius. Overlapping proxies
  prioritize an exposed, functioning component within the contacted region.
- Mechanical joint stops replace unrestricted rotations. Disabling locomotion
  or overheating Watcher optics cancels the current attack. Broken Demolisher
  suspension removes ball attacks; collapsed legs prevent further attacks.
- Components and linked-anchor destruction survive unloading/recreating their
  encounter within the current level. Stable spawn identity prevents duplicated
  moved actors. This state resets with world reset; disk saves and cross-region
  campaign persistence are NOT connected yet.
- Defeat cues drain after killing hits. Component creatures use their own death
  path instead of accidentally receiving humanoid death/ragdoll logic.
- Level editor file list contains `Creature Laboratory — WIP vertical slices`.
  `/tools/creature-lab/index.html` is the rules/mesh bench; `play.html` opens the
  actual game level with development-only bay travel, reset, contact-box and
  invulnerability controls. Gameplay controls stay in the game frame.
- The inspection bench can load the existing Rob Lab Coat model as a 1.8 m scale
  reference. Rob's source asset is unchanged.

Local evidence is stored in artifacts/creature-lab: rules desktop/portrait
screenshots, a gameplay screenshot and short WebM, and JSON smoke results.
These are prototype evidence, not a certification of completed creatures.
Local browser smoke uses headless Chromium through CDP on Termux. Playwright
specifications have been added, but GitHub Docker Playwright has NOT run and
remains the authoritative merge gate. No merge performed.

## Remaining acceptance work

Demolisher attacks now use animated ball/foot volumes and a lowered striking pose
with baked mechanical leg IK; full visual clipping/weight acceptance and designated
structural impacts remain pending. Watcher now uses authored ceiling paths, physical drop/body and leg contacts.
Traversal polish, beam occlusion and wider environment validation remain pending.
Residual's anchor now has a WIP textured terminal mesh. Damage-state surface variants,
unique UV inspection, production-quality deformation and textures, mechanical
weight/inertia, environment adapters, collision clipping sweeps, complete audio,
and hardware performance measurements remain unfinished. The lab does not yet
provide all material debug views or authored multi-creature encounter controls.

The other twelve creatures have catalog/component/behavior rules, not finished
models, runtime actors, animations or audio. All 22 Rob interaction categories
are not implemented merely because an intent string exists. Do not install any
of these as final campaign assets or describe the roster as complete.

Additional contact fixes: resisted contacts wake dormant machines; attack facing
locks toward the approaching player; movement selects locomotion/damaged locomotion.
Demolisher ball/foot volumes replace its broad attack rectangle, with one hit per
window. Heavy attacks lower the head into the existing player collision height;
sagittal mechanical leg IK is baked at 60 Hz, with floor-clearance checks across
30/60/144 Hz playback. The inspection bench now includes a pose-time scrubber.
The gameplay wrapper explicitly waits for Rob's native asset in the game iframe.

Validation log: an integrated 173-test run passed before the final strike-pose
refinement; the added runtime/pose regressions are checked separately and the final
combined run is recorded below. Sixteen race-travel tests pass with the two-weapon
snapshot expectation updated. The headless software renderer measured only 7–8 FPS
in the gameplay screenshot: this is not target-device mobile performance acceptance.

Final local regression run for this pass: **193 tests passed, zero failures**.
Command: `node --test` with creatureCombat, creatureBehavior, creatureModels,
creatureRuntime, creatureContacts, horrorControls, mobileControlsLayout,
editorInputActions, combatFinishers, gameplayCharacters, legCollision, combatAudio,
and raceTravel under tests/unit. `git diff --check` passed for the affected paths.

Gameplay preview checks additionally exercise native Rob loading, all three bay
navigation buttons and Android user-agent/touch mode. The contact overlay now runs
inside the existing world pass, inheriting handheld clipping/scaling instead of
drawing over A/B/Select/Start. Desktop and portrait evidence are separate images.

## Follow-up pass — 2026-12-11 04:15 UTC

- Started the requested development server on port **8000**. The game is at `/`;
  the playable laboratory is `/tools/creature-lab/play.html`.
- Watcher attaches upside down to an authored ceiling path, moves only within
  its bounds, respects ceiling gaps and solid terrain, commits to a telegraphed
  vertical drop, then returns. Overheated optics cancel the return and release
  the mount permanently for the encounter. Grounded leg strikes use animated
  link/pad contact volumes. Alarm cooldown prevents continuous alarm cycling;
  alerts wake existing nearby component creatures without spawning enemies.
- Surveillance beam is a visible tracking cue, not an unexplained damage laser.
  Beam occlusion against terrain remains to be added; damage does not depend on it.
- Per-instance component shading darkens failed surfaces and disables failed
  optical emission. This layer is reversible and does not mutate shared assets.
  It is not a substitute for the requested final damage texture sets.
- The existing GPU skinning path now handles prototype creatures in LevelScene3D.
  Tests compare GPU bone deformation against authoring poses for all three.
  No target-device FPS improvement is claimed from the manual smoke simulation.
- Residual anchor has a four-material contoured terminal mesh with a recessed
  screen, keypad, vents and enclosure. It remains WIP. Apparition visibility now
  fades through appearance, withdrawal and anchor neutralization.
- Activation animation clocks reset on state transitions, including late waking.
- Actual GameCore browser integration verified upward flame overheating optics,
  ceiling release and ground arrival; flame revelation and chainsaw destruction
  of the anchor; three active GPU actor rigs; no captured browser errors.
  JSON/screenshots: watcher-interaction.json, watcher-overheated.png,
  anchor-interaction.json and residual-terminal.png in artifacts/creature-lab.
- **205 unit tests passed**, including ten new motion/visual tests and two new
  manifestation/activation tests. GitHub Docker Playwright has not run.

The first three creatures are still not production-complete. The other twelve
remain definitions/rules rather than finished actors. Final unique UV atlases,
production animation polish, all required Rob interactions, audio completion,
campaign persistence, environmental interactions and target mobile acceptance
remain required. C01 is unchanged and excluded.

## Roster expansion — 2026-12-11 04:38 UTC

The user confirmed C01 is already the existing Couch Robot and asked to continue
with every other creature. C01 remains untouched. **All fifteen C02–C16 now have
laboratory runtime prototypes. None is certified production-complete.** Earlier
statements above that twelve entries are definitions-only describe the prior pass.

- Added individual contour-based silhouette studies and articulated rigs for
  Excavator, Caretaker, Employee, Loader, Scroller, Compactor, Display, Conduit,
  Broadcaster, Extinguisher, Assembler and Unfinished. Shared provisional surface
  tiles, three detail levels, component tags, joint-local contact volumes and
  timing clips are present. These are early authored geometry studies, not the
  requested final production art. No final concept sheets/unique atlases were
  produced for these twelve. Human anatomy/flesh surfacing needs substantial work.
- Expanded the existing laboratory to fifteen spaced bays and its bay selector
  to every requested creature. Spawn coordinates must be integer tile positions:
  fractional Y values prevented the new actors entering the room spawn index;
  the actual browser check caught and verified this fix.
- Added swept charge/root movement, grounded locomotion, attack contact sets by
  anatomical appendage, component failure interruption, Display dormancy and
  Unfinished manifestation/withdrawal. Charges stop at level solids and recover;
  they never reposition Rob into a paired animation. Humanoid finishers remain
  blocked on Scroller/Display until actual paired socket compatibility is approved.
- Added differentiated synthetic cue profiles. These are temporary sound design,
  not recorded voices, medical prompts or Broadcaster mimicry.
- Wired Assembler repair attempts to nearby disabled machine components. Repair
  restores partial component health and usable locomotion, never a destroyed core.
  Extinguisher suppression clears nearby flame-impact fields and component heat,
  and briefly shields neighboring creature actors from flame contacts.
- The lab's development-only partner picker moves one existing ground creature
  beside the selected subject. It creates no extra spawns; Reset restores bays.
  Ceiling creatures/manifestations are excluded from the partner picker because
  they require authored mount/encounter locations. This is not a gameplay control.
- New bodies fit their physical collider height, preventing a width-limited fit
  from leaving feet/wheels floating. Unseen laboratory rigs skip render updates
  with a body-sized appendage margin; ordinary characters and paired poses retain
  the original renderer behavior. No hardware performance claim is implied.

Validation: all fifteen load in the actual GameCore renderer with zero captured
browser errors. Screenshots are `artifacts/creature-lab/roster-<id>.png`, with
`roster-smoke.json` recording state and mesh counts. The bay/partner controls and
Android touch layout are locally exercised; the two gameplay weapons remain
unchanged. Manual-stepping FPS HUD values are not performance measurements.
GitHub Docker Playwright and physical-device acceptance have not run.

Still unfinished: production concepts/reference sheets, unique UV atlases and
material refinement, polished creature-specific animation and weight, all Rob
interaction bindings, actual restraint/dragging/escape choreography, debris
projectiles (ranged effects currently use a telegraphed contact strip), destructible
terrain and duct traversal, manifestation machinery/campaign narrative adapters,
full audio, cross-session campaign persistence, validated synchronized finishers,
and target-device frame/memory budgets. These prototypes are laboratory-only;
they are not silently installed as finished campaign creatures. The broader
creature development program remains open.

Final regression run for this expansion: **252 tests passed, zero failures**.
The command extends the prior integrated suite with creatureRoster coverage and
all-roster CPU/GPU pose agreement. `git diff --check` passed for affected paths.

Recorded preview: `artifacts/creature-lab/roster-wip.webm` cycles through all
fifteen prototypes beside Rob, using manual 50 ms simulation steps in the local
software renderer. This demonstrates prototype motion, not real-time device
performance or completed combat acceptance. Updated stills wait for surface-map
loading before capture. Final weapon-adapter smoke again confirms Watcher heat
release and Residual anchor destruction with no captured errors.

## Physical interactions — 2026-12-11 14:48 UTC

- Contacting Caretaker, Compactor, Conduit, Scroller and Display grab attacks can
  apply a brief restraint. Ordinary movement/jump/weapon input remains available;
  moving away pulls free, cutting the grabbing appendage releases immediately,
  and a 2.2-second maximum prevents permanent locks. There is no QTE or new button.
  A cooldown prevents immediate re-grabbing. Owner removal/death clears the hold.
- Caretaker dragging moves both actors slowly only through clear terrain. Rob
  uses a small additive bracing pose before hand IK and joint limits, with a short
  release blend. Foot planting and finite weapon grips have regression coverage.
  This is a reusable prototype reaction, not all 22 final Rob interactions.
- Scroller no longer tracks/turns toward a distant player after losing its screen;
  close contact remains detectable. Display now activates on close approach.
- Added two explicitly tagged laboratory barriers. Demolisher/Excavator contact
  volumes can break only their permitted tiles during eligible attack windows.
  Each structure takes at most one hit per window. Unrelated terrain and tiles
  whose content no longer matches the authored tag are not changed. Campaign
  demolition, debris physics, floor emergence and duct traversal remain unfinished.
- New-creature attacks use a narrow rendered-height body column for Rob. His
  smaller traversal collider and legacy combat collision remain unchanged.
- Live testing exposed legacy rev damage running while the flamethrower was
  selected. Rev proximity damage is now chainsaw-only; component creatures use
  the existing forward/downward attack paths with actual component intersection.
  New component creatures also no longer receive legacy rev-pushing, which could
  lift a heavy machine above the floor while Rob overlapped its base.
- **Correction to prior evidence:** the older anchor smoke called the crate-only
  `applyChainsawBoxDamage` helper and could pass because flame input also triggered
  the legacy rev-damage path. The corrected smoke explicitly asserts the anchor
  remains alive after flame revelation, then uses actual `handleAttack` chainsaw
  input handling to destroy it. Both phases now pass independently.

Validation: **266 tests passed, zero failures** in the integrated suite. Actual
GameCore contact grabbed Rob; holding B cut the Caretaker restraint arm in 47
simulation frames (~0.78 s) and released him. A Demolisher's animated ball broke
both tagged support tiles while the floor remained intact. Watcher upward flame
release still passes. Local browser reports contain no captured errors.
Evidence: `behavior-smoke.json`, `caretaker-restraint.png`,
`demolisher-support.png`, and updated `anchor-interaction.json` under
`artifacts/creature-lab`. These are manually stepped integration checks, not
hardware-performance measurements. GitHub Docker Playwright has not run.

The preceding roster-completion limitations remain in force. Final restraint
alignment, animation polish, production-quality assets, authored voice work,
remaining environment behavior, campaign persistence and physical mobile-device
acceptance are not complete. The existing Couch Robot and 16 husk finishers are
preserved.

### Interruptible fabrication and sound investigation — 2026-12-11 15:36 UTC

Assembler repair now commits to the original target and completes after the full
1.2-second anticipation and 2-second fabrication motion. The live adapter still
requires the target to exist within 150 pixels. Completion grants one repair; it
cannot repair multiple components with the same event. Cutting a fabrication arm
before completion cancels the attempt. This replaces the previous immediate
repair at the beginning of the active animation.

Ground creatures now consume chainsaw-noise investigation events using swept
movement against level collision. They remember the last heard location for
three seconds, stop near it, and do not attack a hidden player. Turning toward
Rob requires visibility; silent movement behind a wall no longer updates the
investigation destination. This is local investigation, not cross-room routing
or a full acoustic propagation system. Watcher ceiling motion remains separate.

Validation: 270 integrated unit tests pass, including timed repair, interruption,
one-repair consumption, noise memory expiry and obstacle blocking. The local
GameCore browser smoke also exercises fabrication completion and interruption,
alongside existing physical restraint escape and tagged support demolition.
Results are recorded in artifacts/creature-lab/behavior-smoke.json. This is not a
GitHub Playwright result or mobile hardware acceptance. All creatures remain
laboratory WIP; the production and campaign limitations above remain open.

### Physical scrap attacks — 2026-12-11 15:59 UTC

Compactor eject and Assembler launch-scrap now release a single ballistic
projectile from their animated chamber/fabrication-arm contact geometry after
the existing anticipation. They no longer apply instantaneous strip damage.
Shots commit to aim at release, arc under gravity, spin visibly, expire, and
collide with terrain before damaging Rob. Radius-aware collision uses steps
of at most three pixels to prevent tunneling. Only creature scrap uses this
new collision path; existing electrical drops and other projectiles retain
their previous behavior. A failed Assembler launcher removes scrap attacks;
failure of both arms also removes arm-strike.

Validation: 282 integrated unit tests pass, including release timing, one shot
per event, no instant damage, cover, dodging, expiry, disabled launcher, and
trajectory agreement at 30/60/144 FPS. Local GameCore checks for both creatures
confirm one released shot and no damage at release, followed by contact after
travel (frames 18 and 22 respectively in the deterministic check). Screenshots
were visually inspected after removing the development loading overlay. See
artifacts/creature-lab/{assembler-scrap.png,compactor-scrap.png,ranged-smoke.json}.
The screenshot FPS counter is from manually stepped capture and is not a
performance measurement. GitHub Docker Playwright remains unrun.

The roster is still WIP. Sonic/disorientation effects, further environmental
interactions, campaign persistence, final art/audio/animation and all other
previously listed acceptance gaps remain open. These projectile changes do not
constitute acceptance of either creature as production-complete.

### Sensory attacks — 2026-12-11 16:03 UTC

Broadcaster sonic-pulse is now an expanding radial contact wave rather than an
instant forward damage strip. Scroller disorient uses a forward cone. Both
require line of sight and produce a 1.2-second fading screen-edge disturbance
with distinct synthetic anticipation/contact cues. Movement, attacks, weapon
switching and jump input remain unchanged. The centre of the view stays clear;
there is no strobe or control inversion. A three-second sensory cooldown keeps
repeated attacks from indefinitely renewing the disturbance (ordinary attack
damage still follows the existing damage/invulnerability rules).

One failed Broadcaster speaker reduces pulse range/strength and halves its
call propagation radius; two failed speakers silence its attacks. A failed
Scroller screen removes disorient from selection. Calls still alert existing
nearby laboratory creatures only: cross-room recruitment and authored voice
mimicry remain unfinished. These changes do not supply the remaining Rob sonic
stagger animation or final creature animation/art.

Validation: 289 integrated tests pass, including wave travel, single contact,
cover, cone direction, speaker/screen failure, effect expiry, cooldown and
distinct bounded audio samples. Local GameCore smoke verifies both effects and
movement during each disturbance, with no captured errors. Visually inspected
broadcaster-sensory.png and scroller-sensory.png plus sensory-smoke.json are in
artifacts/creature-lab. Captures use manual stepping; their FPS readout is not
hardware performance evidence. GitHub Docker Playwright has not run. The full
production-completion goal remains open.

### Authored manifestation machinery — 2026-12-11 16:06 UTC

Connected Residual/Unfinished machine-interference events to explicitly linked
elevators. Each manifestation bay now has an authored lift and short path.
On withdrawal, an eligible nearby manifestation stalls its linked lift for
2.5 seconds; the existing platform indicator changes to amber. Movement resumes
on the same path without teleporting or removing collision. Existing rider
support still runs while movement is stalled. A ten-second cooldown prevents
repeated stalls; neutralizing the source releases the lift immediately.

Targeting requires a matching creature allowlist, range, elevator kind and
existing platform at the authored origin. Stable origin coordinates survive
platform movement. Transient timers live outside level data and are cleared
on reset. Unlinked campaign machinery is unaffected. This implements local
encounter machinery interference, not campaign following, arbitrary machine
control, or cross-room persistence. The Unfinished's nature remains unrevealed.

Validation: 295 integrated unit tests pass, including authorization, missing
platforms, range, cooldown, expiration, neutralization, reset, unchanged authored
data, live event delivery and GameCore rider support/resumption. Local browser
checks verify moving/stalled/resumed states for both manifestation bays with
no captured errors. Inspected screenshots residual-machine.png and
unfinished-machine.png and machinery-smoke.json are in artifacts/creature-lab.
Manual-step FPS readouts are not performance evidence. GitHub Docker Playwright
has not run; full-roster production acceptance remains open.

### Scoped encounter persistence — 2026-12-11 16:10 UTC

Added optional top-level creatureProgressScope to level data, preserved by
buildWorldData/applyWorldData. Gameplay area changes archive component/anchor
state and authored destructible structure state under that explicit scope and
restore them on return. Existing CampaignSaves slots now capture and restore
the archive. New/legacy slots start with an empty archive; switching slots
replaces rather than merges it. Invalid entries and unsupported versions are
discarded, and restored creatures cannot resume partial grabs or attacks.

Destroyed structure restore matches authored IDs and expected tile values; it
does not overwrite subsequently replaced terrain. Runtime machinery timers are
now actually reset in refreshWorldCaches (the earlier insertion had missed the
optional-chaining clear call). Progress does not serialize those temporary
interference timers. Scope-less levels, including the ordinary fresh laboratory,
retain their reset behavior and do not write creature encounters to slots.

This is persistence infrastructure, not campaign installation: campaign maps
still need authored scopes/encounters after asset acceptance. Editor cache
refresh/playtest reset remains distinct from gameplay area travel and clears
local encounter state. The browser test explicitly uses the gameplay
applyWorldData/resetRun path rather than treating an editor reset as travel.

Validation: 320 integrated unit tests pass, including campaign slot isolation,
legacy/corrupt snapshot handling, component preservation and selective barrier
restoration. Actual GameCore A-to-B-to-A travel, with JSON serialization between
visits, retains a disabled Employee wheel and demolished support while leaving
area B untouched. Evidence: artifacts/creature-lab/persistence-smoke.json.
GitHub Docker Playwright has not run. Production assets, campaign encounter
authoring and remaining acceptance requirements remain unfinished.

### Additional production references and cleanup — 2026-12-11

Generated, visually inspected and saved four-view concept sheets for Excavator,
Caretaker and Employee using the built-in imagegen tool. The laboratory concept
button now opens them. Six of fifteen creatures have reference artwork; nine
still need it. Exact prompts and model-reconciliation notes are in
assets/creatures/concepts. These sheets do not replace the prototype models or
satisfy final mesh, material, rig or performance acceptance.

At the user's cleanup request, removed 28 temporary creature-work log files
(216,623 bytes) from Termux tmp and a duplicate persistence-smoke console print.
Retained the latest integrated result, screenshots, recordings and structured
smoke reports as acceptance evidence. No unrelated project/storage files were
removed.

### Complete roster concept-reference pass — 2026-12-11 17:54 UTC

Added built-in imagegen reference sheets for Loader, Scroller, Compactor,
Display, Conduit, Broadcaster, Extinguisher, Assembler and Unfinished. Together
with the previous six, all C02–C16 now have locally saved four-view concept
sheets with material and articulation studies. Visually reviewed each output;
kept explicit model-reconciliation notes where the existing prototype is too
simple or differs from the reference. The Unfinished sheet preserves mystery:
no anchor, core or ordinary weapon solution is introduced.

Catalog concept links now cover every requested creature. Verified all fifteen
files are valid high-resolution PNGs and all fifteen URLs return successfully
from the port-8000 server. Existing production.ready remains false throughout.
No gameplay or mesh changes were made in this reference-only pass, so the
320-test integrated result is not represented as a fresh runtime test run.

Prompts, source filenames and limitations are recorded in
assets/creatures/concepts/production-prompts-v3.txt and README.md. No temporary
logs were added. Final models, UVs, PBR/damage maps, rig polish, animation work,
remaining behaviors, campaign placement and mobile acceptance remain open.

### Development paint-kit pipeline — 2026-12-11 17:59 UTC

The runtime sculpt sweeps reuse full-tile UVs. Added stable island tags and a
separate packed-UV export rather than mislabeling that tiled layout as a unique
unwrap. The exporter packs authored sweep charts with area/aspect weighting,
no chart rotation and four-pixel gutters at 1024px. Source UVs remain per-face
for future reprojection. Geometry, corner normals, weights, rig and clips are
preserved. Old maps are removed from the exported mesh so tiled textures cannot
silently be used against its new UVs.

Generated fifteen ZIP kits under assets/creatures/paint-kits using
node tools/creatures/export-paint-kits.mjs. Each contains a matching mesh.json,
transparent UV guide, island-numbered reference, binary SVG component/material
masks, manifest and limitations. Added a Download LOD0 paint kit link to the
existing laboratory. Only these development exports use the new UVs; runtime
appearance is unchanged. Kits are explicitly not completed production assets.

Validation: 54 focused model, UV packing, component-contact and GPU deformation
tests pass. All chart rectangles have reserved gutters and no mutual overlap;
all coordinates remain in bounds. Browser smoke verifies all fifteen download
links; ZIP integrity checks pass for all fifteen archives. Captured and inspected
Caretaker island layout. Evidence: paint-kit-smoke.json and
caretaker-uv-islands.png in artifacts/creature-lab. This does not prove distortion,
texel-density consistency or final mesh quality. AO/curvature/PBR baking remains
unfinished; chart padding must be dilated in actual baked maps. No claim that
all 337 tests ran together: prior integrated suite was 320; this pass ran the
54 relevant tests, including 17 new paint-kit cases.

### Surface separation and Watcher cover — 2026-12-11 18:12 UTC

Caretaker, Employee and Scroller human surfaces now distinguish skin and cloth
from hoses; Display uses pale plastic for its mannequin exterior. A 512px
skin/fabric/plastic/rubber atlas retains the four-material ceiling across LODs.
Surface classes have separate base color, roughness and restrained normal detail.
These are procedural development tiles, not sculpt-baked final materials or
unique AO. Prototype geometry remains visibly unfinished.

Face surface tags survive the material merge. Paint kits now include surface
masks and normalize atlas subregions before packing charts, preserving sourceUV
for later reprojection. Regenerated all fifteen kits; browser download and ZIP
integrity checks pass for all fifteen. Surface browser smoke verifies four
materials and the 512px atlas for each affected creature; captured images in
artifacts/creature-lab/surface-*.png.

Watcher tracking/alarm beams now stop at the first solid tile boundary and
respect catalog range. Exact grid traversal handles reverse rays, corners and
occupied origins; one-way platforms remain transparent, matching visibility.
The beam remains a tracking telegraph, not a newly invented damage attack.

Validation: 66 focused model, surface, paint-kit, visual-deformation, Watcher
and beam tests pass together. This is not a fresh full integrated-suite run
or a mobile performance acceptance. Production models/rigs/maps, remaining
AI/environment work, Rob interaction animations, campaign encounters and
full acceptance remain unfinished.

Live GameCore browser check also passed: the Watcher beam stopped at wall
x=1472 and reached Rob at x=1604 after that tile was removed, with no browser
errors. Evidence: artifacts/creature-lab/beam-smoke.json.

### Excavator authored barrier pursuit — 2026-12-11 18:17 UTC

Excavator now selects still-matching tagged barriers between itself and a
seen/heard disturbance. It approaches within bucket contact reach, telegraphs
an arm sweep/overhead strike and uses the existing animated contact volumes
to destroy the support. It then traverses the opened passage. No arbitrary
wall deletion, teleportation, or damage based only on attack range was added.
A failed digging arm cannot select a terrain attack; replaced or untagged
terrain is excluded. The approach margin accommodates the existing six-pixel
wall probe while remaining inside the animated bucket reach.

Live testing exposed that noise investigation used the legacy rev flag alone.
GameCore now supplies noise from the active chainsaw and held ordinary B
attack (or existing rev input), independent of rendering and excluding the
flamethrower. This preserves the two-button gameplay scheme.

Validation: 56 focused environment, behavior, roster and persistence tests
pass. Live GameCore smoke: Excavator moved from x=2896, broke the barrier at
x=3008 after anticipation and contact, then reached x=3126.5; the ordinary
floor tile stayed intact and no browser errors occurred. See
artifacts/creature-lab/excavator-dig-smoke.json and excavator-dig.png.
This completes the authored wall-passage behavior only. Designated floor
burrowing/emergence, debris displacement, final model/rig/material production
and the full roster acceptance criteria remain unfinished.

### Reachable creature attack repertoire — 2026-12-11 18:21 UTC

The old chooser selected the first attack different from the last one, so
three-or-more eligible attacks degenerated into an endless first/second pair.
The shared creature chooser now selects the least recently used eligible
attack, varying equally fresh candidates after the authored opening move.
Range, posture, component, repair-target and cooldown checks still run first.
History cannot make an invalid action eligible; a single surviving move can
repeat. Selection remains separate from animation and adds no gameplay input.

Tests exercise every physical creature through complete anticipation, active
and recovery cycles and verify every eligible catalog attack is reached.
Watcher ceiling and grounded pools are checked separately. Damaged suspension
still restricts Demolisher to stomp. Different tie-break samples verify variety
without starving eligible attacks or relying on a lucky random run.

Fresh integrated regression: 356 tests passed, zero failed, covering creature
models/UV/materials, AI, contacts, combat, persistence, controls, existing Rob
finishers/animation limits, audio, campaign saves and race-travel compatibility.
Output: artifacts/creature-lab/unit-tests.txt. Live behavior smoke also passed
Caretaker restraint/cutting escape, Demolisher authored support destruction,
and completed/interrupted Assembler repairs. This is local unit/CDP evidence,
not GitHub Playwright or final mobile acceptance. Newly reachable attacks still
need production animation/art and encounter tuning; the roster remains WIP.

### Loader physical contact response — 2026-12-11 18:24 UTC

Loader lifting forks previously inflicted damage without lifting the player.
A contacting lift now applies one upward impulse, then uses ordinary player
gravity/collision for flight and landing. A nearby ceiling blocks the impulse;
a failed lift mechanism, dead target or missed hit cannot launch Rob. No
restraint, control lock or socket teleport is introduced.

Charge/push/crush contacts now displace the player in the committed forward
direction with two-pixel collision steps. A wall pin stops the Loader in
recovery and emits at most one crushing hit per attack window, subject to
normal player invulnerability. Rear contact cannot pull Rob through its
chassis. Contact damage still runs through the existing actual attack boxes.

Validation: 47 focused contact, impact, roster and restraint tests passed.
Live GameCore smoke verifies a roughly 29px fork launch and wall-limited push
followed by recovery, with controls unlocked and no browser errors. Captured
and inspected loader-lift.png / loader-push.png; numeric evidence is in
artifacts/creature-lab/loader-impact-smoke.json. Start-with-everything armor
absorbs the smoke-test damage, so numeric crushing damage is verified by the
unit test, not the HUD health screenshot. Screenshot FPS is not a performance
measurement. Dedicated Rob mechanical impact poses, cargo displacement, final
Loader model/rig and production acceptance remain unfinished. The previous
356-test integrated pass predates this change; this pass ran 47 focused tests.

### Rob mechanical reaction poses — 2026-12-11 18:27 UTC

Added reusable short lifted/impact reactions to the existing native gameplay
rig, triggered by Loader contact. The lifted pose tucks the legs and recoils
the torso; the impact pose lowers the weapon and opens the support arm. Both
use smooth envelopes and existing limb IK/joint constraints. World motion
remains in gameplay physics. They do not change controls or weapon ownership,
and death/synchronized finishers override and cancel the reaction. The native
weapon-muzzle path receives the same reaction data as the renderer.

The existing animated feedback page now includes Mechanical lift reaction and
Heavy mechanical impact under Actions, with scrubbing and ordinary feedback
storage. This is a pair of reusable reactions, not completion of all 22
requested Rob interaction categories. Dedicated dragged/restraint/core-cutting
poses, contact alignment and other animation work remain open.

Validation: 63 focused reaction, physical-impact and existing gameplay animation
tests pass. Additional sampled checks verify leg clearance in both facings and
finite transforms throughout the new poses. The existing finisher pose is
unchanged when reaction data is present. Browser preview passes with no errors;
captured and inspected creature-lifted-preview.png and
creature-impact-preview.png. Live Loader smoke verifies lifted/impact reaction
state reaches gameplay while the existing physical responses remain intact.
Evidence: reaction-preview-smoke.json and loader-impact-smoke.json under
artifacts/creature-lab. This is local evidence, not production acceptance.

### Extinguisher directed spray — 2026-12-11 18:31 UTC

Replaced the Extinguisher's instant broad hit strip and radial through-wall
suppression with a propagating forward spray. It begins at an authored
nozzle-tip socket evaluated with the same joint matrices and scene fit as
rendered geometry. A dedicated nozzle firing pose avoids the generic attack
raise that previously aimed above Rob. Both facings are supported.

Cone/range and terrain ray checks govern contacts, cooling and the visible
fan. Only reached heat fields are removed, and only contacted component heat
is reset. Contacted enemies retain the existing temporary suppressant coating.
A broken nozzle cancels emission. Pressure contact damages once and pushes
with collision checks while invoking Rob's mechanical-impact reaction.
Input and ordinary invulnerability remain unchanged. The effect is still a
development fan visualization, not final particle/audio presentation.

Validation: 57 focused AI/roster/beam/spray tests passed before the nozzle-pose
refinement; 42 model/contact/GPU/spray tests passed afterward. The final six
spray cases, including the additional socket/facing test, pass separately.
Live GameCore smoke confirms 15px open-space displacement and no hit or
displacement behind solid cover; all displayed ray endpoints stop at the wall.
Captured and inspected extinguisher-pressure.png and extinguisher-cover.png.
Evidence: artifacts/creature-lab/spray-smoke.json. No claim of a fresh complete
integrated or mobile acceptance run. Final assets, effect polish, flame-source
AI prioritization and the broader roster requirements remain unfinished.

### Extinguisher thermal pursuit — 2026-12-11 18:35 UTC

Extinguisher target selection now considers active flamethrower use, hot
impact fields and heated creature components independently of seeing Rob.
It selects a nearby visible thermal source, turns toward it, approaches until
in spray range and telegraphs suppression. This allows a burning machine to
distract it from Rob and makes its protection of other creatures observable.
Solid cover, a broken nozzle, cold machinery and unreachable vertical sources
are excluded. The current nozzle remains horizontally directed; targeting
across floors or aiming at arbitrary-height flames is not implemented.

Thermal candidates use inexpensive heat/distance rejection before evaluating
animated component geometry. Suppression similarly rejects distant creatures
before contact evaluation; this reduces unnecessary work but is not mobile
performance acceptance.

Validation: 57 focused spray, roster and behavior tests passed. Final nine
spray/thermal tests pass after the broad-phase checks. Live GameCore smoke
places Rob to the left and a heated Scroller to the right: Extinguisher turns
right, approaches, selects suppression, coats the target and clears both
component heat values. No browser errors. Evidence: thermal-target-smoke.json
and extinguisher-thermal-target.png in artifacts/creature-lab. All production
model/rig/material and remaining ecosystem acceptance work remains open.

### Geometry AO/curvature production tooling — 2026-12-11 18:44 UTC

Added a deterministic CPU mesh-map baker with triangle BVH traversal and
cosine-weighted hemisphere rays. It rasterizes the unique paint-kit UVs and
bakes actual neutral-pose occlusion, rather than painting arbitrary darkness
into repeating material tiles. Signed normal variation supplies a curvature
authoring map. A same-island normal/contrast filter reduces AO noise; one-pixel
dilation expands maps into the reserved gutters while coverage stays undilated.

Produced 256px AO, curvature and coverage PNGs plus bake metadata for all fifteen
LOD0 meshes under assets/creatures/mesh-maps. These are sixteen-ray development
bakes, not final-resolution production textures or high-poly sculpt detail.
They cannot invent folds/seams absent from the current geometry. They match
packed paint-kit UVs only; runtime tiled materials remain unchanged.

The paint-kit exporter now embeds matching maps and excludes stale ones using
a SHA-256 fingerprint of geometry, normals and UVs. The fingerprint ignores
editor IDs/materials and quantizes at 1e-8 to tolerate measured cross-engine
trigonometric differences around 1e-16. Existing bake identities were verified
before migrating the metadata; actual geometry/UV changes still invalidate it.
All fifteen ZIPs were regenerated with matching bakes.

Added Geometry AO bake / Curvature bake inspection to the laboratory. These
views use a packed LOD0 mesh, validate its fingerprint before displaying maps,
and keep runtime materials independently selectable. Captured and inspected
Loader AO and curvature on the mesh, not only the flat atlas.

Validation: 22 bake/UV tests passed together. Analytic cases cover open and
occluded planes, radius limits, signed convex/concave curvature, deterministic
results, real gutter dilation and fingerprint sensitivity. All fifteen archive
downloads and ZIP integrity checks passed; independently verified every PNG's
CRC/dimensions and nonempty UV coverage. Evidence: mesh-bake-archives.json,
mesh-bake-smoke.json, loader-baked-ao.png and loader-baked-curvature.png in
artifacts/creature-lab. Production mesh quality, unwrap distortion/texel-density
review, final unique PBR/damage maps, animation work and full gameplay/mobile
acceptance remain open. This tooling pass does not mark any creature ready.

### Packed surface reprojection — 2026-12-11 18:51 UTC

Added lossless PNG decoding/encoding and a UV-space surface reprojector.
Existing base color, tangent normals, roughness, metallic and emission are
sampled through face.sourceUV into 512px packed atlases for all fifteen LOD0
meshes. Color filtering/tint multiplication use linear light; data maps stay
linear. Normals are renormalized and retain +Y. Positive unrotated chart scales
preserve tangent orientation; rotated/mirrored charts are explicitly rejected
until a tangent-frame conversion exists. Maps have two-pixel dilation.

Paint kits now include surfaces/*.png, material-source fingerprints and
textured-mesh.json in addition to the neutral mesh.json. The textured variant
binds the matching geometry AO, resets baked scalar factors to avoid applying
them twice, and preserves original material opacity. The exporter refuses
stale geometry or source-material bakes. Original runtime assets are not
replaced by these authoring exports. Existing four-or-fewer material slots
remain; atlas material consolidation/GPU memory validation is still needed
before promoting this pipeline to mobile runtime assets.

Added Packed painted mesh inspection to the laboratory. All fifteen meshes
loaded with matching geometry/material fingerprints and no browser errors.
Captured all fifteen and visually inspected Loader, Caretaker and Residual,
including separated skin/fabric and retained manifestation transparency.
The images still show plainly unfinished prototype geometry; no production
quality or final unique painting claim is made. Reprojection preserves current
tile detail and does not invent seams, folds, damage art or sculpt detail.

Validation: 27 focused UV, geometry-bake and surface-bake tests pass together.
Tests cover PNG round trips, UV orientation, linear-light color filtering,
nonmetallic skin, normal orientation/unit length, opacity and rotated-chart
rejection. Independently verified all fifteen ZIPs preserve vertices, faces,
UVs, rig and animation data exactly and bind the expected map sizes. Evidence:
surface-bake-archives.json, mesh-bake-smoke.json and *-baked-painted.png under
artifacts/creature-lab. Final creature production, authored interactions and
full gameplay/mobile acceptance remain unfinished.

### Residual civilian silhouette study — 2026-12-11 19:03 UTC

Replaced the featureless manifestation study with a layered open overshirt,
undershirt, shaped trouser legs and shoes, palms/fingers, close hair and continuous
facial relief. Added optional open sweep arcs and pre-normal surface deformation
to EnemySculpt. Fixed an exponentiation syntax error in the unfinished sculpt.
Preserved all twelve manifestation joints and existing behavior; the three LODs
contain 3294 / 2571 / 1850 triangles with two material slots.

Rebaked Residual geometry AO/curvature and packed PBR maps, then regenerated
paint-kit archives. All fourteen other creature geometry/UV/normal hashes match
their previous bakes exactly. Model/deformation tests: 33 passed; open-surface
and relief tests: 2 passed; combat and paint-kit tests: 31 passed. Captured front,
side and three-quarter views under artifacts/creature-lab/residual-civilian-*.png.
The rendered silhouette remains an unfinished procedural study: transparency,
clothing fit, facial anatomy, skinning and authored animation need further work.
No creature is promoted to production-ready by this change.

### Resistant-component chainsaw recoil — 2026-12-11 19:09 UTC

Bind protected/fully resistant physical chainsaw contacts to a 0.28-second Rob
recoil. Both hands withdraw with the saw; the torso gives slightly. A 0.55-second
cooldown prevents repeated contact from restarting the reaction. Existing heavy
impacts, death and synchronized finishers take priority. Weapon switching removes
the saw overlay immediately. No movement/input lock or additional button exists.
Fire, intangible misses, empty contact and zero-power hits do not trigger it.

Added Chainsaw resistant-surface recoil to the existing animation feedback page.
Validation: 76 focused reaction/runtime/actual-rig/movement/leg tests passed.
Three reaction previews loaded without browser errors; inspected the new recoil
capture. Evidence: artifacts/creature-lab/saw-recoil-tests.txt,
reaction-preview-smoke.json and creature-saw-recoil-preview.png. The contact test
uses the lower actuator surface: the full leg rectangle also intersects another
exposed component and therefore does not establish protected-only contact.
This implements one reusable mechanical response; the remaining directional
cutting, embedded-saw and large-creature interactions are still unfinished.

### Employee electrical contact — 2026-12-11 19:11 UTC

Replace the broad 48px discharge strip with a monitor-socket electrical ray.
The drawn arc and four-pixel contact core share animated endpoints; solid grid
cover clips both. A second visibility check prevents contact-radius expansion
from leaking around the blocked endpoint. Both facings work; jumping above or
passing below avoids contact. One hit per active window triggers Rob's impact
response. Destroyed cables/power cancel the path; existing behavior gates also
prevent selecting discharge after cable failure. No input/weapon changes.

Exported the Employee monitor emission socket in the paint kit. Geometry and
texture maps were unchanged. Validation: 44 focused electricity, runtime,
behavior and beam tests passed. Actual game smoke produced contact plus Rob
impact in the open, and no contact behind cover with the ray ending exactly at
the wall. Captured both situations and inspected the contact image. Evidence:
artifacts/creature-lab/electricity-tests.txt, electricity-smoke.json and
employee-electricity-*.png. Development ray styling and generic impact remain;
this does not establish finished animation/audio/art or mobile acceptance.

### Low mechanical cutting — 2026-12-11 19:14 UTC

Holding Down + ordinary attack near a physical machine blends into a low
two-handed saw stance over 0.12 seconds. It retains crouch movement, prevents
the attack lunge, and clears on release, airborne state, death or a synchronized
finisher. No additional gameplay input. Added Low mechanical cutting to the
existing animation feedback page and instructions on the inspection bench.

For this stance only, mechanical damage intersects the current posed Flame Saw
bar segment with individual component boxes, clipped by world cover. The query
uses the same rig/held-item transforms as weapon rendering; custom replacement
items without the known bar layout fail closed rather than inventing contacts.
Ordinary attacks retain their existing collision path. Height-aware sustained,
overhead and grounded-large-creature cuts remain unfinished.

Validation: 74 low-cut/runtime/actual-rig tests and 57 control/finisher/leg tests
passed. Actual game Down+B smoke disabled Employee locomotion (including the
chair support), damaged contacted cables and left the higher power assembly
undamaged. Four animation/reaction preview entries loaded without errors.
Evidence: low-cut-tests.txt, low-cut-controls-tests.txt, low-cut-smoke.json,
low-cut-contact.png and mechanical-low-cut-preview.png in artifacts/creature-lab.
Visual evidence is development smoke, not mobile performance or final contact
acceptance for every machine, posture and custom equipment variant.

### Sustained and upward mechanical cutting — 2026-12-11 19:18 UTC

Bind the shared attack-intent selector to two additional mechanical stances:
held B selects sustained mid-height cutting after 0.3 seconds; Up+B selects
upward cutting. Direction changes crossfade over 0.12 seconds between low, mid
and upper grips, with stable foot plants and the existing arm/joint constraints.
Near-machine attacks retain normal movement and omit automatic attack lunges.
The same posed Flame Saw bar/component intersection and world-cover clipping
used by low cutting now applies to all three stances. No extra controls or
weapon changes. Added both actions to the existing animation preview page.

Validation: 79 focused pose/runtime/intent/control tests passed; after connecting
the shared intent resolver, 17 intent/combat tests passed. Six reaction/cutting
previews loaded without errors; inspected the overhead pose. Actual-game tests
held B and Up+B against an Employee with disabled wheels: sustained cutting
reduced exposed power from 4 to 3.25, upward cutting to 2.5, with full pose weight
and finite matching blade segments. Captured both interactions. The first smoke
ran beyond defeat and correctly observed the stance fade away; shortened capture
to inspect contact while the target remains alive.
Evidence: mechanical-cut-tests.txt, mechanical-sustained-smoke.json,
mechanical-overhead-smoke.json and matching contact/preview PNGs under
artifacts/creature-lab. Full per-creature/contact-clearance review, custom-item
bar metadata, embedded-saw interactions and grounded-large-enemy cutting remain
unfinished. These actions do not establish complete roster acceptance.

### Distinct Demolisher heavy attacks — 2026-12-11 19:20 UTC

Replace the shared ball-attack weight curve with authored sweep, overhead-impact
and pendulum profiles. Sweep winds laterally and crosses the body; overhead
raises the suspended ball before rapid compression; pendulum follows through
with a damped return. Smooth phase curves retain original combat timing and
exposed-leg recovery windows. Sample exact authored boundaries alongside 60 Hz
keys; retain planted-foot mechanical IK. Stomp lifts the right foot through
anticipation, plants during the active window, and uses only that foot for
damage instead of also damaging through the stationary support foot.

Validation: 38 motion/model/contact/runtime tests pass, including foot clearance
at 30/60/144 Hz, exact contact-window events, distinct ball windups, grounded
support foot, and return to rest. Re-exported paint kits with revised clips.
Recorded all four attacks and captured twelve windup/strike/recovery images;
inspected overhead strike and stomp windup. Evidence under artifacts/creature-lab:
demolisher-motion-tests.txt, demolisher-attacks.webm and demolisher-*-*.png.
This is animation refinement on the existing WIP mesh. Final suspension/cable
deformation, self-collision review, damage-state locomotion, authored audio and
complete encounter/mobile acceptance remain unfinished.

### Demolisher actuator-specific locomotion — 2026-12-11 19:30 UTC

Replace the sinusoidal walk with 60 Hz two-link mechanical IK loops. A planted
foot travels backward relative to the chassis at locomotion speed; its forward
return lifts clear of the floor. Separate left/right actuator-damage loops use
longer support time, near-floor clearance on the failed side, and an asymmetric
compression of the counterweight. Runtime clip selection follows the actual
failed component. Both disabled actuators still use the existing grounded
collapse/core exposure. Route normal Demolisher approach movement through the
shared collision-stepped path, so it stops moving/playing its gait at a wall.

Validation: 42 focused gait, heavy-attack, model, contact and runtime tests pass.
Coverage includes loop closure, floor clearance at 144 Hz, stance travel speed,
left/right failed-foot clearance, live entity clip selection and blocked/free
approach movement. Foot-plant events are authored in the clips; dedicated
footfall audio consumption remains unfinished. Exported updated animation data
without changing geometry or baked surfaces. Final physical self-collision,
suspension deformation, full encounter and mobile acceptance remain open.

Visual validation completed: recorded healthy, left-damaged and right-damaged
walks over two cycles each in demolisher-gaits.webm, with nine phase captures.
Inspected the left-damaged pose. The recording process completed successfully;
these captures are inspection evidence, not a mobile performance measurement.

### Watcher tripod travel and heat release — 2026-12-11 19:43 UTC

Replace socket-only leg oscillation with a 60 Hz six-leg IK walk using alternating
tripods. At least three pads remain attached throughout the cycle. Stance
velocity accounts for runtime model fit and the 34 px/s ceiling travel speed.
Pads counter-rotate toward a level contact surface; the lifted tripod moves
forward while the attached tripod moves backward relative to the hub.

Overheated optics now play a brief tuck/unfold tied to the ceiling mount's
existing 0.4-second release rotation. Grounding clears the moving flag and
returns to the established grounded vulnerable state. Exported revised clips
without changing the mesh or baked maps.

Validation: 43 focused gait/motion/model/contact/runtime tests pass, including
sub-2mm target error at 120 Hz, pad orientation, tripod support, cycle closure,
world-speed stance cancellation and heat-release clip selection. Actual-game
upward flamethrower smoke still destroys optics, cancels the ceiling mount and
lands the GPU-skinned Watcher; no browser errors. The same run revalidated
Residual flame-anchor reveal and neutralization. Evidence: watcher-gait-tests.txt,
watcher-interaction.json and watcher-overheated.png under artifacts/creature-lab.
Footfall audio, cable suspension during dives, animation entry/exit blending,
final visual quality and mobile performance remain unfinished.

Recorded watcher-gait-and-release.webm and six gait/release phase captures;
inspected the heat-release tuck. These are animation inspection captures,
not a substitute for final ceiling-contact or mobile gameplay acceptance.

### Loader designated cargo interaction — 2026-12-11 19:50 UTC

Add an explicitly tagged cargo crate in the Loader laboratory bay. Animated
fork/lift component boxes sweep against existing crates during collision-stepped
movement. Committed charge/push attacks translate tagged cargo only enough to
clear contact. Existing world/box collision plus player-body checks validate
every two-pixel cargo step before committing it. Ordinary crates, disabled lift
assemblies, blocked cargo and non-attacking approach cannot push cargo; the
existing charge interruption enters recovery. No new gameplay input. Normal
campaign boxes are not automatically designated as creature cargo.

Validation: 54 focused cargo/runtime/roster/environment tests pass. Tests cover
both facings, height/direction misses, explicit tagging, disabled forks,
blocked/untagged cargo and charge recovery. Actual game smoke pushed cargo
86.99px on clear floor; with an authored wall it moved 39.11px, remained outside
the wall, and stopped the Loader in recovery. No browser errors. Captured and
inspected the wall-blocked case. Evidence: loader-cargo-tests.txt,
loader-cargo-smoke.json and loader-cargo-*.png under artifacts/creature-lab.
Cargo reset/save/revisit behavior follows the existing laboratory box setup;
full campaign persistence, cargo-mediated crushing, final assets/audio and
mobile validation remain unfinished.


## Designated cargo persistence — 2026-12-11 19:56 UTC

Scoped creature encounters now retain authored cargo position, health and destruction in the optional version-1 campaign payload. Stable cargo IDs survive movement and allow destruction to remove the matching world entry. Saves reject unknown cargo, invalid coordinates, solid terrain and crate overlaps. Unscoped labs still reset fresh. Save replacement reconstructs authored cargo before applying the selected slot, so destruction in one slot cannot leak into another.

Actual-game testing found that resetRun rebuilt world boxes after restoration; reapply encounter progress immediately after world reset, before enemy and cargo spawning. Validation: 36 focused cargo/progress/campaign-save tests pass. cargo-persistence-smoke.mjs passes all seven real-game scenarios (scope isolation, revisit, destroyed revisit, alive-slot restoration, destroyed-slot restoration, legacy reset and unscoped lab reset) with no browser errors. Evidence: artifacts/creature-lab/cargo-persistence-smoke.json. Final roster assets, cargo-mediated crushing, audio and mobile acceptance remain unfinished.


## Loader cargo contact and pinning — 2026-12-11 20:01 UTC

Committed Loader cargo pushes now sweep into Rob and transfer only the minimum displacement needed to keep crate/player bounds separate. All cargo translations validate before moving anything; player travel is checked in <=2px steps against existing terrain collision and other crates. A pinned player stops the drive in recovery and receives a single crushing damage attempt, respecting ordinary armor/invulnerability. Open pushes attempt damage once per attack and trigger the existing impact reaction. Airborne misses and mirrored facing are covered; controls remain unlocked.

Validation: 30 focused cargo, Loader impact and runtime tests pass. Actual-game loader-cargo-crush-smoke.mjs passes clear-floor and wall-pin scenarios with no browser errors. Clear-floor displacement: 86.49px, health 12 to 10. Wall contact: 20.61px displacement and Loader recovery, using the existing 2px player collider inset. Crate and player retain 24px center separation (their combined half-widths). Screenshots captured; inspected wall-pin render. Evidence: artifacts/creature-lab/loader-cargo-crush-smoke.json and loader-cargo-crush-{contact,cover}.png. Cargo art is still the existing placeholder crate; final creature art, dedicated audio, broader synchronized animation validation and mobile acceptance remain unfinished.


## Excavator designated floor breach — 2026-12-11 20:05 UTC

Add an explicitly designated floor and lower chamber to the Excavator laboratory bay. A lower seen/heard disturbance selects floor digging only within bucket contact reach; it commits the existing telegraphed overhead attack. Rework that clip to raise then lower the digging boom/bucket with planted struts. Animated component contact destroys only the designated structure, using existing destruction persistence. Ordinary terrain stays intact. Use full spatial target distance for Excavator attack selection so it advances over the opening instead of attacking from a different floor. Existing gravity performs the descent; no teleport or collision bypass.

Validation: 30 environment/runtime/progress tests pass, including actual posed bucket floor contact and vertical separation. Actual-game floor smoke verifies anticipation, breach and 191.67px descent to the lower chamber with its base intact. Existing wall-breach smoke still passes. No browser errors in either. Screenshot of lower-chamber result inspected. Paint-kit exports refreshed to include the revised overhead animation; geometry/surface bakes remain unchanged. Evidence: artifacts/creature-lab/excavator-floor-dig-smoke.json and excavator-floor-dig.png. Upward emergence, purpose-built descent/landing motion, final creature mesh/materials, dedicated debris/audio and full mobile acceptance remain unfinished.


## Excavator descent and landing recovery — 2026-12-11 20:07 UTC

Cancel Excavator attacks/windows when unsupported downward velocity exceeds the small spawn-settling threshold. A significant descent ends in a .55-second landing recovery, with a single ground-impact cue through the existing audio integration, before ordinary AI resumes. The terrain solver still owns movement. Dead/neutralized actors take precedence; no player controls change. Add falling and landing clips, four non-skinned foot target joints, and IK strut compression with planted foot targets. Explicit initial keys prevent first-frame interpolation from drifting the feet.

Validation: 29 focused landing/environment/runtime tests pass. Planted foot targets remain within .006 model units vertically across 120Hz landing samples. Actual-game floor-breach smoke enters both falling and landing with zero attack windows during either, then resumes ordinary attacks. No browser errors. Refresh paint-kit rig/animation exports; surface geometry hashes remain accepted. Evidence: artifacts/creature-lab/excavator-floor-dig-smoke.json. Foot-target checks do not prove complete skinned self-collision acceptance. Upward emergence, final assets, dedicated audio and mobile validation remain unfinished.


## Creature terrain impact fragments — 2026-12-11 20:11 UTC

Destruction callbacks now receive only actual still-matching destroyed tiles, after tile removal. Demolisher/Excavator terrain strikes emit deterministic cosmetic fragments through the existing effects lifecycle. Short swept steps prevent wall tunneling, fragments bounce and settle against remaining geometry, and they fade/expire at 2.4 seconds. Limit each break to eight tiles/24 fragments and four active effects; unrelated effects are preserved. Chips do not damage Rob or alter traversal collision. This is visual debris displacement, not persistent physics rubble.

Validation: 14 focused terrain/debris tests pass, including expiry, bounds, fast wall collision, destruction event deduplication and active-effect cap. Actual-game terrain-debris-smoke.mjs confirms one 21-fragment effect from the seven-tile Excavator floor and no browser errors. Screenshot inspected: fragments visibly occupy the broken floor span. Evidence: artifacts/creature-lab/terrain-debris-smoke.json and terrain-debris.png. Dedicated material-specific destruction audio, full creature art and mobile performance acceptance remain unfinished.


## Rob restraint struggle and release — 2026-12-11 20:15 UTC

Expand the existing restraint brace into a pulsing torso pull with a free support hand raised toward the shoulder and the weapon held lower by the primary hand. Attacks override the free-hand struggle and restore weapon grip; jump/fall, death and paired finishers retain priority. Existing move/jump/weapon escape controls remain unchanged. Early release now fades from the actual current brace weight, avoiding a snap to full strength. Add Restrained struggle and release to the existing animation feedback page.

Validation: 70 focused character/creature-restraint tests pass before a final free-hand height adjustment; all three relevant restraint/rig tests pass after that adjustment. Seven reaction/mechanical previews load with no browser errors; restraint screenshot inspected and revised for clearer hand separation. Evidence: artifacts/creature-lab/reaction-preview-smoke.json and creature-restraint-struggle-preview.png. This is a reusable additive reaction, not yet final socket-aligned choreography for every grabbing enemy. Dedicated drag footwork, final creature assets, audio and full mobile acceptance remain unfinished.


## Rob dragged locomotion — 2026-12-11 20:17 UTC

Caretaker movement now reports actual drag velocity only after both creature/player collision checks pass. Grounded restrained Rob selects a resisting, bent-knee heel-skid cycle with alternating near-floor feet; mirrored facing follows the pull direction. Blocking the pull or releasing clears that velocity, while jumping/hurt/death keep priority. Weapon use remains available. Add Dragged by a creature to the native animation catalog and feedback page.

Validation: 73 focused character/creature-restraint tests pass, including low foot clearance, mirrored finite poses, blocked pulls, release and jump priority. Eight preview entries render without errors. Actual-game caretaker-drag-smoke.mjs explicitly establishes a restraint fixture, then exercises normal game updates: six-pixel drag, -18px/s reported velocity, dragged locomotion, and idle/zero brace after release. This fixture does not replace contact-based grab tests. Preview and actual-game captures inspected. Evidence: artifacts/creature-lab/caretaker-drag-smoke.json, caretaker-drag.png and creature-dragged-preview.png. Final paired socket alignment, creature art/audio, upward Excavator emergence and mobile acceptance remain unfinished.


## Harmless Residual encounters — 2026-12-11 20:19 UTC

Wire authored harmless Residual configuration through lab encounter coordinates into entity construction and initial encounter persistence. The harmless variant observes, slowly approaches a visible player between 120 and 260 pixels during part of its manifestation, and fades at close range; it never emits machinery interference or attack windows. Ordinary manifestations keep existing machinery behavior. Approach uses collision-checked movement, not arbitrary wall phasing. Add a harmless checkbox to the rules bench and playable laboratory reset configuration.

Validation: 23 focused harmless/runtime/progress tests pass, covering approach rate, blocked motion, close fade, no attack/interference, ordinary interference and save-state round trip. Actual playable-lab checkbox/reset smoke confirms harmless observing state and persisted encounter identity. Evidence: artifacts/creature-lab/harmless-residual-smoke.json. Campaign placement, designated barrier phasing, final assets/audio and mobile acceptance remain unfinished.


## Intangible chainsaw follow-through — 2026-12-11 20:21 UTC

Visible intangible contact now triggers a .36-second two-handed forward/downward follow-through instead of a resistant-surface recoil. Require positive chainsaw contact overlapping a visible manifestation; hidden targets, missed rectangles and flame contacts do not trigger it. A .7-second cooldown prevents held attacks restarting the reaction. Existing impacts and paired finishers retain priority, weapon switching clears the visual overlay, and movement/input remain unchanged. Add the action to the animation feedback page.

Validation: 66 focused character/reaction tests pass. Nine reaction previews render without browser errors; new pose capture inspected. Actual-game intangible-miss-smoke.mjs uses the normal attack input/damage path and observes the miss reaction while the Residual remains unneutralized and its anchor stays at 3 HP. Evidence: artifacts/creature-lab/intangible-miss-smoke.json and creature-intangible-miss-preview.png. Final creature assets/audio, remaining interaction animations and mobile acceptance remain unfinished.


## Suppress false solid impacts on manifestations — 2026-12-11 20:22 UTC

After intangible damage dispatch, skip generic chainsaw impact sounds, hit/oil particles, hit counters and slowing in forward/downward and legacy anchor contact paths. Companion assist feedback also excludes intangible creatures. Keep the contact-driven miss reaction. Physical targets retain their normal hit feedback and slowing; the physical Residual anchor can still produce impact feedback.

Validation: runtime/reaction checks cover intangible non-slowing and ordinary physical impact feedback. Actual-game intangible-miss smoke isolates the manifestation by moving its physical anchor out of attack range: zero impact sounds, no hit/oil/splat effects at the ghost, zero slow timer, miss reaction present, and anchor health unchanged. No browser errors. Evidence: artifacts/creature-lab/intangible-miss-smoke.json. This corrects generic hit feedback; full creature art, remaining behaviors and mobile acceptance remain unfinished.


## Sudden manifestation startle — 2026-12-11 20:28 UTC

Add a .32-second free-hand protective startle when a manifestation crosses 25% visibility within 180px, in front of Rob and with clear visibility. Do not trigger while attacking, hurt, already reacting, dead or in paired combat; a four-second cooldown prevents repeated restarts. Attack input immediately cancels the reaction, including its rendered overlay. No input lock, world displacement or health effect. Add the action to the animation feedback page.

Validation: 68 character/reaction tests pass before the final same-frame render-priority guard; three targeted manifestation/startle tests pass afterward, including raised hand and immediate weapon-grip restoration. Ten reaction previews load with no browser errors; startled capture inspected. Actual-game manifestation-startle-smoke.mjs verifies the reaction starts at alpha .25 and ordinary attack cancels it with position and health unchanged. Evidence: artifacts/creature-lab/manifestation-startle-smoke.json and creature-startled-preview.png. Full creature production, remaining traversal/interaction work, final audio and mobile acceptance remain unfinished.


## Caretaker patient anatomy refinement — 2026-12-11 20:30 UTC

Replace the featureless patient head with continuous facial relief (nose, brows, recessed eyes and cheeks), closed lids, ears, mouth recess and medical tubing. Add gown sleeves, human forearms, hands/fingers and wrist restraints distinct from the treatment machinery. Preserve the existing core component and patient head pivot; other creature and Rob/Cait geometry is unchanged. This remains an unfinished model study, not a production-ready asset.

Validation: 52 model/material/runtime/restraint tests pass. LOD triangle counts 3872/2968/2116, 11 joints, 4 materials. Regenerate Caretaker geometry AO/curvature and packed base-color/normal/roughness/metallic/emissive maps against the updated UV layout; paint-kit exports complete with matching fingerprints. Capture front, side, rear and three-quarter views; front and three-quarter renders inspected. Evidence: artifacts/creature-lab/caretaker-patient-*.png and surface-smoke.json. Final sculpt/material quality, detailed treatment-arm mechanics and animations, audio and mobile acceptance remain unfinished.


## Caretaker distinct arm attacks — 2026-12-11 20:34 UTC

Replace shared whole-arm attack motion with separate restraint, drag, injection and sweep profiles. Keep the chassis and inactive arm still. Bake smooth timing at 60Hz with exact anticipation/contact/recovery boundaries. Injection holds its wind-up then thrusts quickly; restraint/drag reach the cuff forward with sustained tension. Use IK contact targets to preserve body-height needle and cuff paths. Render inspection caught an initial overhead injection arc; corrected before acceptance. Restrict injection damage to a .05 x .05 x .27 local needle box, excluding the upper arm.

Validation: 35 focused Caretaker motion/restraint/runtime tests pass, including live posed needle contact, upper-arm miss, disabled-arm suppression, 120Hz needle-height sampling and cuff reach. Capture all four attacks at anticipation/contact (eight images); corrected injection/restraint captures inspected. Refresh paint-kit rig/animation exports; surface geometry is unchanged. Evidence: artifacts/creature-lab/caretaker-{restrain,drag,injection,arm-sweep}-{anticipation,contact}.png. Final paired contact across Rob poses, machinery-detail art, audio and mobile acceptance remain unfinished.


## Caretaker arm failure pose — 2026-12-11 20:39 UTC

Blend failed treatment/restraint arms into lowered poses over 0.3 seconds, retaining the surviving arm animation. Saved failures load already lowered; repaired arms blend back. Rendering, component contacts and lab skeleton/socket inspection share the resolved pose. Attack selection excludes actions requiring a disabled arm. Preserve damage inspection when scrubbing or rotating the model.

Validation: 27 focused damage-pose, Caretaker-motion and runtime tests pass. Four lab captures show healthy, individual-arm and both-arm failure states. A GameCore smoke sets treatment-arm failure, advances simulation and confirms the fully lowered pose and moved contact bounds without browser errors; actual-game screenshot inspected. This fixture verifies failure response, not a complete player-driven defeat encounter. Evidence: artifacts/creature-lab/caretaker-failure-*.png and caretaker-failure-{smoke,game}.json. Final art, full encounter recordings and mobile acceptance remain unfinished.


## Caretaker planted shutdown — 2026-12-11 20:41 UTC

Replace the generic chassis collapse (which drove wheels below the floor) with a Caretaker-specific defeat and post-defeat clip. Keep the wheeled base planted, hold both disabled arms down, and settle the patient head over 0.9 seconds. The post-defeat pose exactly matches the defeat endpoint. Share lowered arm targets with runtime component-failure poses. Refresh exported paint-kit animation data without rebaking unchanged geometry.

Validation: 28 focused animation/damage/runtime tests pass, including 120Hz wheel transforms through shutdown and exact held-pose equality. GameCore fixture applies contact damage to both arms and then the exposed core, verifies death, cleared attack window, and dead snapshot restoration. Capture start, slump and settled states; settled gameplay capture inspected. Evidence: artifacts/creature-lab/caretaker-shutdown-{start,slump,settled}.png and caretaker-shutdown-game.json. Contact is fixture-directed, not a mobile player-input acceptance run. Final art/audio, paired encounters and performance acceptance remain unfinished.


## Caretaker rolling locomotion — 2026-12-11 20:43 UTC

Replace walking-style treatment-arm swings in rolling/damaged locomotion with controlled stationary arms and a restrained patient sway. Export a continuous wheel reference cycle; gameplay overrides wheel angle using accepted world travel and the actual model fit/radius. Record successful movement substeps and accepted reverse-drag movement only. Wheel angle persists across attack/idle changes, stops at walls and reverses during dragging. Rendering and contact proxies consume the same resolved pose. Other creatures retain their current locomotion.

Validation: 53 focused motion, damage, roster and restraint cases pass across initial and corrected reruns. A minimal headless restraint fixture exposed missing-model handling; visual wheel accumulation now skips entities without an inspection model. Wheel tests cover partial movement before obstruction, reverse direction, clip transitions, planted link centers and seamless reference-cycle endpoints. Actual GameCore drag travels 6px at -18px/s with wheel angle -0.77121 rad and returns Rob to idle after release; no browser errors. Refresh paint-kit animation exports. This is not full mobile performance or finished creature acceptance.


## Caretaker heat escalation — 2026-12-11 20:52 UTC

Connect the documented aggressive treatment response to gameplay. A configurable .45 heat threshold on a surviving component enables 1.4x pursuit; cooling below .15 ends it. Hysteresis prevents repeated threshold alarms. Disable the response when its heated components fail or the creature is neutralized; preserve state across reload without replaying the warning. Keep attack selection, anticipation, contact and recovery durations unchanged. Add a distinct synthetic alternating warning pulse and lab state readout. Other creature heat behavior is unchanged.

Validation: 66 focused combat, behavior, roster and heat cases pass across corrected reruns. Fix deterministic random selection in the timing-comparison test. Actual GameCore flame-contact fixture confirms heat activation and 12.1333px heated travel versus 8.6667px normal travel over equal intervals (1.4x), with no browser errors. Initial fixture was already in attack anticipation and correctly did not move; rerun from an explicit idle setup. Evidence: artifacts/creature-lab/caretaker-heat.png and caretaker-heat-smoke.json. Warning waveform is bounded and distinct in automated checks, not final authored medical voice audio. Full creature art, mobile acceptance and campaign encounters remain unfinished.


## Employee articulated cable lash — 2026-12-11 20:59 UTC

Replace the three rigid trailing cables with continuous swept meshes assigned to three articulated sections each. Add a rear coil, forward sweep through the active window, distal follow-through and full recovery. Keep the chair/workstation planted; component contact proxies follow each articulated cable section. Cable failure still cancels lash/discharge eligibility and contact damage. Correct the recovery path after sampled skin geometry exposed floor penetration.

Validation: 34 focused Employee motion, electricity and roster tests plus 38 model, bake and paint-kit tests pass. Sample cable floor clearance at 120Hz, verify forward reach and exact recovery, stationary wheel/workstation transforms, live entity cable contact (one hit) and disabled-cable suppression. Capture and inspect anticipation/contact renders in the lab. Rebuild Employee geometry AO/curvature, packed surface maps and paint-kit rig/animation exports. Evidence: artifacts/creature-lab/employee-cable-lash-{anticipation,contact}.png. This pass does not complete chair-charge/spin animation refinement, final character art/audio, mobile playtesting or the roster.


## Employee spinning collision — 2026-12-11 21:03 UTC

Replace the partial generic body twist with a .9-second wind-up, one continuous active revolution over .6 seconds, and a settled recovery. Lift trailing cables slightly while keeping wheel centers at floor height. Permit the Employee body swivel to use YXZ rotation decomposition; its pitch/roll limits remain .65/.4 radians and every other joint retains the default rotation order. This avoids rear-facing yaw being decomposed as an invalid pitch/roll flip.

Validation: 71 distinct focused Employee and existing Rob/Cait gameplay/leg-clearance tests pass across runs. Sample full-turn orientation and continuity at 240Hz, wheel height, cable floor clearance, and retained mechanical pitch/roll stops. Live entity contact checks distinguish the rotated workstation from its initial pose and enforce one hit per active window. Five lab captures cover wind-up, quarter/half/three-quarter rotation and recovery; quarter/half views inspected. Refresh paint-kit animation exports; geometry and texture bakes unchanged. Evidence: artifacts/creature-lab/employee-spin-*.png. This does not complete chair-charge refinement, final character art, audio, mobile encounters or full roster acceptance.


## Employee chair charge and rolling — 2026-12-11 21:06 UTC

Replace the generic rocking charge and walking-arm locomotion with a planted chair, a small screen/head and arm brace, and controlled trailing cables. Share accepted-distance wheel rotation between Employee and Caretaker using each model's authored wheel radius and render fit. Preserve wheel orientation across charge/idle transitions; blocked steps do not rotate it. Export reference wheel motion for locomotion and charge, with runtime travel supplying the actual rotation.

Validation: 49 distinct focused Employee, Caretaker-wheel, restraint and roster tests pass across runs. Charge tests verify planted wheel centers, committed facing despite a player behind it, collision stop, and preserved wheel angle. GameCore fixture confirms zero movement/rotation during anticipation and 77px travel with changed wheel angle during the active charge; no browser errors. Inspect the charge lab pose and gameplay screenshot. Refresh paint-kit animation exports. Evidence: artifacts/creature-lab/employee-chair-charge-{anticipation,contact}.png and employee-charge-game.{png,json}. Full player-input encounter testing, final art/audio and mobile acceptance remain unfinished.


## Employee cable tracking impairment — 2026-12-11 21:08 UTC

Connect cable heat to perception: surviving cables above .4 heat reduce sight to 70px until heat drops below .12; destroyed cables retain the same reduced sight after reload. Other component heat does not trigger the short. Nearby visual detection, chainsaw-noise investigation and committed attack direction remain available. Reuse configurable heat-response hysteresis with a component filter and a distinct synthetic tracking-short cue; the lab shows the correct response label instead of calling every heat effect faster pursuit. Centralize the existing Scroller screen-damage range and ordinary 450px vision range in the same helper.

Validation: 48 distinct focused heat, tracking, restraint and roster tests pass across runs, including cooling, silent restoration, failed-cable persistence, noise investigation, committed charge direction and bounded distinct warning samples. GameCore flame-contact fixture moves 14px toward a silent distant player before heating and 0px over the matching heated interval; cable heat .71, no browser errors. Evidence: artifacts/creature-lab/employee-tracking-smoke.json and employee-tracking.png. No geometry changes or texture rebakes required. Final medical/office voice audio, art, authored campaign encounters and mobile acceptance remain unfinished.


## Employee planted shutdown — 2026-12-11 21:10 UTC

Replace the shared chassis collapse with a planted shutdown: monitor/head settle toward the desk over .8 seconds, the assimilated hands remain on the keyboard and cables stay at rest. Hold an identical stationary post-defeat pose instead of the old idle oscillation. Existing component damage turns off the failed power assembly's emission.

Validation: 18 focused Employee motion, electricity and tracking tests pass. Verify wheel transforms throughout defeat, exact held-pose equality, ending active attacks on wheel/power destruction, and dead snapshot restoration. GameCore directed-contact fixture destroys wheels then exposed power, captures start/slump/settled phases and restores the dead state without errors. Inspect lab and actual-game settled captures. Refresh exported animations without changing geometry maps. Evidence: artifacts/creature-lab/employee-shutdown-*.png, employee-shutdown-game.json and employee-defeat-contact.png. The fixture is not a full mobile player-input encounter. Final art, voice audio, campaign placement and overall creature acceptance remain unfinished.


## Loader level fork lift — 2026-12-11 21:13 UTC

Give the lift attack its own level carriage motion: hold during anticipation, raise .85 model units during the active window, hold briefly, then lower through recovery. Keep the chassis and wheels planted. Limit lift contact to the two horizontal fork tines rather than the whole upright carriage. Preserve ordinary player gravity/collision, a single launch impulse, existing damage/invulnerability, and control availability.

Validation: 35 focused Loader motion, impact and roster tests pass. Verify level forks, planted wheels, anticipation timing, complete lowering, tine contact versus upright/empty-space misses, failed-lift suppression and existing ceiling protection. GameCore fixture confirms a -320px/s upward impulse and one two-point hit (12 to 10); the initial health check was masked by test-level armor/cheat settings, which are explicitly disabled in the damage fixture. Inspect the raised-fork lab capture. Refresh paint-kit rig/animation/collision data without changing geometry maps. Evidence: artifacts/creature-lab/loader-lift-{anticipation,contact}.png and loader-lift-game.{png,json}. Final machinery detail, audio, mobile encounter acceptance and full roster completion remain unfinished.


## Loader drive/crush and combined animation laboratory — 2026-12-11 21:19 UTC

Loader charge and push now keep the chassis planted; wheel motion follows accepted travel. Crush raises the carriage during anticipation and presses level tines during contact. 22 focused tests pass; GameCore crush confirms one two-point hit, and cargo checks confirm free pushing and wall-blocked recovery. Refresh exported animation data. Evidence: loader-crush-game.json and Loader drive/cargo captures under artifacts/creature-lab.

The generated Rob Chainsaw Animation Lab now includes all fifteen creature prototypes to the right of its established finisher area. Reuse CreatureLabLevel rather than duplicate encounter definitions; offset enemy, structure, elevator, cargo, encounter and ceiling-path coordinates together. Keep a continuous floor. Restrict automatic health/fuel replenishment and target spawning to the left finisher bay. Saved user-authored levels are not overwritten.

The playable wrapper at /tools/creature-lab/play.html?animationLab=1 builds the current combined level directly and offers sixteen destinations (Rob finishers plus fifteen creature bays). Link it from the existing animation feedback site. Reload latest build explicitly reloads current served code; this is not hot module replacement during a fight. 52 finisher regression tests and two combined-level coordinate/refill tests pass. All fifteen creatures remain WIP; this does not satisfy final model, audio, campaign or mobile performance acceptance.

Browser validation: combined-lab-smoke.mjs loads the actual playable wrapper, confirms all fifteen creature instances and sixteen destinations, and successfully visits every creature bay. Inspect combined-animation-lab.png; results saved in combined-animation-lab.json. This desktop smoke is not mobile performance acceptance.


## Loader planted hydraulic shutdown — 2026-12-11 21:20 UTC

Replace the shared body tilt/drop with stationary chassis and wheel centers. Lower level forks .1 model units over 1.2 seconds to represent pressure loss, preserving ground clearance. Hold an identical post-defeat pose. Runtime wheels retain their accumulated angle instead of resetting.

Validation: 23 focused Loader motion, contact, cargo and wheel tests pass. Check planted wheel transforms, monotonic fork lowering, skinned geometry above floor, identical settled/post-defeat transforms and stationary runtime death. GameCore directed-contact fixture disables rear drive during recovery, destroys exposed power, confirms attack window cleared and restores the dead snapshot. Inspect loader-shutdown-settled.png; captures and loader-shutdown-game.json are under artifacts/creature-lab. Refresh all paint-kit exports so Loader rig/animation data matches. No mesh change or geometry-map rebake required. This is a directed-contact desktop fixture, not complete mobile combat acceptance. Final assets, audio, campaign encounters and full roster acceptance remain unfinished.


## Loader persistent hydraulic failure — 2026-12-11 21:22 UTC

Capture the current carriage transform before applying damaging hits. On lift failure or neutralization, lower from that exact height to the grounded shutdown height over 1.2 seconds. Compose this pose with the existing wheel pose so renderer and component contact geometry agree. Failure survives subsequent clips and reconstructs the settled position from saved component state. Power loss during an existing hydraulic failure does not restart the transition. No extra gameplay input or control lock.

Validation: 26 distinct focused tests across Loader motion, contact, cargo and shared wheel runs pass. An initial strict restored-height comparison exposed floating-point endpoint drift; explicitly use the final target at completion. GameCore fixture breaks raised forks during recovery, samples monotonic lowering for 90 frames, then disables rear drive and power, checks attack cancellation and restores defeat without browser errors. Evidence: loader-hydraulics-game.json and loader-hydraulics-*.png in artifacts/creature-lab. This changes runtime pose composition; exported authored clips/geometry are unchanged. Final art/audio, full mobile encounters, campaign integration and overall roster acceptance remain unfinished.


## Scroller distance-driven pursuit gait — 2026-12-11 21:25 UTC

Replace generic leg swinging in locomotion/damaged-locomotion with an analytic two-link gait. Author a 60-percent grounded stance moving backward relative to the body and a lifted forward return. Add ankle joints and move the existing foot geometry onto those joints without changing neutral surfaces. Keep feet level, bend knees only in the anatomical direction, retain bent-neck posture and add restrained arm movement. Calculate reference duration from model fit and pursuit speed; live playback uses accepted forward travel, so obstacles stop phase advancement and movement-rate changes retain foot contact.

Validation: 46 focused model/roster/gait tests pass, including every sampled foot target, skinned ground clearance, knee direction, exact loop closure, world-space stance and blocked phase. GameCore pursuit fixture advances 27px over 30 moving frames with equal recorded travel and no browser errors. Inspect scroller-gait-game.png and the inspection captures. Refresh paint-kit rigs and animation tracks; neutral geometry/UV hashes still match existing mesh/surface bakes, so rebaking is unnecessary. Evidence under artifacts/creature-lab/scroller-*. The segmented WIP limbs still need final continuous skin/surface work, and dedicated lunge/grab motion remains outstanding. No claim of final art, mobile performance, campaign or full roster acceptance.


## Scroller dedicated lunge and grab — 2026-12-11 21:27 UTC

Replace shared arm/body attack swinging with two authored motions. Both crouch and draw hands toward the facial screen before reaching forward during the existing damage window. Lunge separates the feet and briefly raises them through committed movement; grab stays grounded during its reach. Recovery steps return to the starting posture without geometry dropping below floor. Reuse the analytic leg solver from pursuit, constrain shoulders/elbows separately, and retain existing attack events, swept movement, damage and restraint rules.

Validation: 59 focused Scroller/model/roster/restraint tests pass. Sample both attacks at 120Hz for floor clearance, flat feet, grounded anticipation, contact-phase reach and exact start/end recovery. Inspect six lab captures of wind-up/contact/recovery. GameCore lunge fixture confirms a single one-point hit (12 to 11) in active phase with no browser errors. Evidence: scroller-attack-*.png and scroller-lunge-game.json under artifacts/creature-lab. Refresh all paint-kit exports; neutral geometry and surface bakes remain valid. Segmented WIP limb surfaces, final art/audio, remaining creature-specific motion and full mobile/campaign acceptance still require work.


## Scroller screen presentation and interruption — 2026-12-11 21:29 UTC

Author a dedicated disorient animation: straighten the screen toward the target while crouching slightly and keeping both feet planted, then return through recovery. Add a gradual forward warning arc during anticipation, followed by the existing expanding pulse. No flashing, control inversion or extra input. Breaking the screen now cancels disorient anticipation/active state via the existing attack-window-end event; ordinary lunges remain possible. Existing damaged tracking and future pulse eligibility are preserved.

Validation: 27 focused sensory/combat/Scroller-motion tests pass. Check planted feet, screen presentation, interrupting both anticipation and active windows, and preservation of lunge behavior. GameCore fixture confirms an intact screen affects Rob, then breaking it cancels a second wind-up and produces no subsequent sensory effect. No browser errors. Inspect scroller-attack-disorient-contact.png; evidence also includes scroller-screen-game.json. Refresh paint-kit animation data without neutral geometry changes. Final continuous character surfaces, unique audio, mobile playability/performance, campaign encounters and full roster acceptance remain unfinished.


## Scroller fire panic — 2026-12-11 21:30 UTC

Connect the declared panicked fire response to the existing configurable heat system. Heat >= .4 in a surviving component triggers a 1.55 pursuit multiplier and distinct synthetic heat-panic cue; heat below .12 clears it. Failed parts cannot sustain panic. After screen loss, heated exposed body can still panic, but sight remains restricted to 55px. Preserve attack anticipation/execution/recovery timing, wall collision and distance-driven gait. Silent save restoration prevents replaying the cue.

Validation: 19 focused heat, sensory and Scroller-motion tests pass, covering cooling, failure, restoration, sight impairment, unchanged attack timing, blocked movement and bounded distinct audio samples. Actual GameCore flame-contact fixture travels 18px before heating and 27.9px over the same interval after heating; screen heat .66, no browser errors. Evidence: artifacts/creature-lab/scroller-heat-smoke.json and scroller-heat.png. No geometry, texture or authored-animation export changes required. Final vocal/audio production, continuous model surfaces, campaign encounters and mobile/full roster acceptance remain unfinished.


## Scroller continuous limb deformation — 2026-12-11 21:32 UTC

Replace detached upper/lower limb sweeps and mechanical hoses with one connected tapered surface per Scroller limb. Nine cross-sections blend weights across elbows/knees while retaining arm fabric-to-skin boundaries. Other creatures are unchanged. Preserve existing ankle joints and attack/gait timing.

Validation: 31 distinct model/motion/topology/surface/contact regression tests pass across runs. New topology checks require one connected surface per limb and normalized weights. Existing motion checks retain floor clearance and planted stance. Inspect six renewed lunge/grab poses; knee and elbow gaps are closed in the contact capture. Rebuild Scroller AO/curvature and reprojected surface maps, then refresh paint kits. Packed islands fall from 19 to 11. Evidence: artifacts/creature-lab/scroller-attack-*.png and assets/creatures mesh-maps, surface-maps and paint-kits. Final face/hands, unique material work, seamless torso attachments, audio, campaign and mobile/full roster acceptance remain unfinished.


## Scroller articulated hands — 2026-12-11 21:38 UTC

Add tapered palms and individual fingers/thumbs attached to the existing forearms with blended wrist rings. Each digit has a constrained flexion joint, with stronger curl during grab contact and milder curl during lunges. Restore opening through recovery. Keep all other creature models unchanged and remain within existing rig/mesh limits.

Validation: 23 distinct model and Scroller motion/topology checks pass across runs, including parent hierarchy, skinned digit geometry, one-way flexion, release, LOD reductions, finite poses and existing foot/limb checks. Inspect renewed grab contact capture showing both hands. Rebuild Scroller AO/curvature and reprojected surface maps, then refresh paint kits. Evidence: artifacts/creature-lab/scroller-attack-grab-contact.png and matching assets/creatures maps/exports. This improves the WIP model; final face, unique surface detail, torso seams, audio, campaign and mobile/full roster acceptance remain unfinished.


## Scroller hand-contact restraint — 2026-12-11 21:48 UTC

Narrow Scroller grab collision to its articulated palms/fingers/thumbs. Preserve whole-body committed lunge contact. Record the actual contacting joint on restraint creation and draw the tether from that joint instead of the screen weak point. Keep the screen as the release/disable condition, and preserve the shared escape controls, timeout and cooldown. Other direct restraint callers remain compatible without a contact argument.

Validation: 20 focused restraint/Scroller-motion tests pass, including shoulder-only miss, hand-contact success, immediate screen-cut release and existing ordinary-movement escape behavior. Actual GameCore grab makes one hit (12 to 11) through armRFinger0, enters restraint without browser errors, and uses standard player hurtboxes. Evidence: artifacts/creature-lab/scroller-grab-game.json and screenshot. Refresh paint-kit collision metadata; no geometry or surface bake changes. Final creature art/audio, broader synchronized-interaction validation, campaign/mobile acceptance and full roster completion remain outstanding.


## Creature animation constant-key packing — 2026-12-11 21:50 UTC

Compact only generated creature tracks after baking. Remove an interior key only when its position, quaternion and scale exactly match both adjacent keys. Keep interval endpoints, changing transforms, clip durations and attack events. No changes to the shared animation sampler, editor behavior or Rob/Cait assets.

Measured across all fifteen neutral LOD0 models: keys 111650 to 56988; serialized animation JSON 13392896 to 7681939 bytes. Source measurements are in artifacts/creature-lab/animation-packing.json. This measures serialized data, not heap usage or mobile FPS; generation still creates the original dense keys before packing.

Validation: 35 distinct packing/model/Scroller/Loader cases pass across runs. Compare sampled positions, rotations and scales at 60Hz plus attack boundaries within 1e-12, preserve events, and reconstruct packed counts from artificially dense constant intervals. An initial percentage assertion on that synthetic fixture was replaced by exact expected packed-count verification because it was not an authentic compression-ratio fixture. Original dense measurements were captured separately before integrating packing. All paint-kit exports refreshed; surface bakes unchanged. Mobile performance, final assets, audio, campaign integration and full roster completion remain unverified or unfinished.

Post-packing GameCore smoke: Scroller grab still contacts through armRFinger0, deals exactly one hit (12 to 11), and reports no browser errors. Evidence: scroller-grab-game.json.


## Compactor sliding crush and internal weak point — 2026-12-11 21:58 UTC

Correct lower teeth to point toward upper teeth. Replace the small generic jaw rotation with a .62-unit vertical compression during the active window, reopening by recovery. Chassis/wheel centers stay planted. Add a distinct articulated internal assembly and a resistant shell component, so casing hits no longer damage the chamber core. Recovery remains the core vulnerability window. Existing component defeat and persistence rules are retained.

Validation: 59 focused model/combat/roster/Compactor tests pass across runs; verify teeth closing/opening, planted chassis, floor clearance, both-weapon casing resistance and phase-dependent internal damage. GameCore directed-contact fixture destroys the chamber during recovery, clears attacks and restores dead state without browser errors. Inspect wind-up/contact/recovery captures. Rebuild Compactor geometry AO/curvature and packed surfaces, then refresh exports. Evidence: compactor-attack-crush-*.png and compactor-core-game.json under artifacts/creature-lab. This is not full player-input or mobile acceptance. Dedicated defeat and remaining machine motion, final model detail/audio, campaign and full roster acceptance remain unfinished.


## Compactor drive and ram — 2026-12-11 22:00 UTC

Author planted pursuit/damaged-pursuit and ram motion. Collection arms brace outward and the jaw closes during preparation/ram, reopening before recovery so the core vulnerability remains visible. Reference wheel spin matches configured travel; runtime uses the shared accepted-distance wheel accumulator with the Compactor radius .26. Obstruction and clip transitions cannot keep rotating/reset wheels.

Validation: 33 focused Compactor, shared-wheel and roster tests pass across runs, including chassis height, chamber opening, reversing/stopping and cross-clip continuity. GameCore pursuit travels 10px over 30 moving frames with .6765 radians of wheel rotation and no browser errors. Inspect ram contact and recovery captures; actual-game evidence is compactor-gait-game.json. Refresh rig/animation exports; no geometry rebake needed. Remaining collection/ejection/defeat motion, final model/audio, campaign and mobile/full roster acceptance remain unfinished.


## Bounded creature inspection grid — 2026-12-11 22:02 UTC

Investigate the large gray triangles across Compactor inspection captures. A paired browser probe with the same model/pose and grid enabled/disabled isolates the artifact to the fixed 20-unit GridHelper rather than the creature mesh. Add an optional gridSize to ModelCanvasRenderer, defaulting to the existing 20 units. The creature viewer uses 1.5 times the framing extent, keeping the grid within the close inspection view. Recreate/dispose grid geometry and material only when its requested size changes.

Rendered validation: renewed compactor-attack-crush-recovery.png retains the floor grid without the stray triangles. grid-probe.mjs and grid/no-grid captures preserve the investigation. No creature geometry, materials, animation or exports changed. This is a lab display fix, not mobile gameplay performance or full creature acceptance.

Six focused renderer regression tests pass: optional sizing, default fallback, grid reuse/replacement/disposal, authored object materials and transmissive optics.


## Compactor collection reach — 2026-12-11 22:04 UTC

Add claw endpoint joints to the existing collection arms without changing neutral geometry. Solve constrained arm poses for a spread wind-up and a forward/inward contact reach, then recover with planted chassis and open jaw. Restrict collect collision to claw surfaces; wheels and upper arms can no longer initiate a collection hold. The shared restraint records the actual contacting claw and preserves ordinary escape/appendage-cut behavior.

Validation: 17 focused Compactor/restraint tests pass, including claw-only collision, reach displacement, floor clearance and existing release conditions. Inspect wind-up/contact/recovery captures. Actual GameCore fixture grabs through collector1Claw and deals one hit (12 to 11), with no browser errors. Evidence: compactor-grab-game.json and compactor-attack-collect-*.png under artifacts/creature-lab. Refresh rig/animation/collision exports; neutral geometry hashes still match current bakes. Final collection-claw sculpting, ejection/defeat motion, audio, campaign and mobile/full roster acceptance remain unfinished.


## Compactor mouth-aligned ejection — 2026-12-11 22:05 UTC

Add an authored scrap-outlet socket in front of the open mouth. Projectile release uses that transformed socket rather than the edge of the internal component bounds, mirrored with actor facing. Preserve the existing fallback for other launchers. Author compression during wind-up, jaw opening before release, internal piston advance at the release event, planted chassis and reset through recovery.

Validation: 13 focused Compactor/ranged tests pass, including outlet origins in both facings, one-shot release, committed trajectories, cover, jump avoidance and disabled launchers. Inspect wind-up/release/recovery captures. GameCore projectile smoke confirms Compactor debris deals no instant hit, then contacts Rob at frame 22 for one damage; Assembler regression also passes. Evidence: ranged-smoke results and compactor-attack-eject-*.png under artifacts/creature-lab. Refresh socket/animation exports; neutral geometry and surface bakes unchanged. Final mechanical sculpting/audio, dedicated defeat behavior, campaign/mobile acceptance and full roster completion remain unfinished.


## Compactor grounded shutdown — 2026-12-11 22:09 UTC

Replace the generic full-body tilt/drop with a planted shutdown. Collection arms settle downward through constrained poses over 1.2 seconds and the internal assembly drops slightly while the jaw stays open. Hold an identical stationary post-defeat pose. Runtime wheel angles retain the accepted-travel pose.

Validation: 19 focused Compactor/restraint tests pass, including sampled skinned floor clearance, unchanged wheel transforms, lowered claws and exact post-defeat hold. Actual GameCore chamber destruction clears attack windows and restores the defeated state without browser errors. Inspect compactor-defeat-recovery.png and renewed compactor-core-settled.png; JSON evidence in compactor-core-game.json. Refresh animation exports without changing geometry maps. Final machine detailing, damage-state production materials/audio, campaign encounters, mobile performance and full roster acceptance remain unfinished.


## Display concealed-frame reveal — 2026-12-11 22:14 UTC

Add a mechanical spine, crossmembers, pelvis, head core and articulated limb supports beneath the Display shell. Tag the leg/foot exterior consistently with the torso/arm shell. A model-authored damage layer hides failed exterior faces using per-instance vertex alpha, leaving the joint frame visible. Preserve base transparency/depth-write values and restore them when resetting; hidden surfaces do not write depth. Other creatures retain existing damage shading.

Validation: 48 distinct model/combat/GPU-skin/visual tests pass across runs. Verify shell-only alpha removal, visible inner frame, reset and instance isolation. Browser lab fixture burns exterior with four flame hits, captures intact/exposed states, and confirms failure. Inspect display-exposed.png showing the articulated frame. Rebuild Display geometry AO/curvature and packed surfaces; refresh exports. Evidence: display-reveal-smoke.mjs, artifacts/creature-lab/display-intact.png and display-exposed.png. The new frame remains WIP and requires final mechanical detailing; dedicated Display motion/audio, campaign/mobile acceptance and full roster completion remain unfinished.


## Display dormant pose and activation — 2026-12-11 22:19 UTC

Replace dormant arm/head oscillation with a fixed asymmetric mannequin pose. Do not turn a dormant Display toward distant visible players. Keep existing close-approach/noise/disturbance activation rules; activation aligns the head before raising the arms, finishes at .6 seconds and matches the idle pose. No attack-window or control changes.

Validation: 36 focused Display/behavior/restraint tests pass. Compare every dormant joint matrix across time, maintain facing for passersby on either side, verify close approach activation and exact final idle transforms. Explicitly clamp the final arm weight to avoid floating-point endpoint drift. GameCore fixture stays dormant facing away at 200px, then activates and turns at 40px with no damage window or browser errors. Inspect display-activation-contact.png; evidence in display-activation-game.json. Refresh animation exports, with unchanged geometry maps. Dedicated pursuit/attacks/defeat, final model/audio, campaign/mobile and full roster acceptance remain unfinished.


## Display grounded pursuit — 2026-12-11 22:33 UTC

Replace generic pursuit with short rigid steps. Share the analytical humanoid leg solver with Scroller, add constrained Display ankles, and bind both outer feet and concealed frame feet to those ankles. Drive gait phase from accepted travel so blocked movement cannot continue stepping. Both locomotion clips preserve level feet and close their loop.

Validation: 13 distinct combined-lab, Display and Scroller tests pass across runs, including sampled floor clearance, ankle targets, loop closure and world-space stance planting. GameCore pursuit advances 16 pixels over 30 moving frames with matching gait travel and no browser errors (display-gait-game.json). Inspect display-locomotion-contact.png. Refresh all paint-kit exports; neutral surface bakes remain valid. Production model refinement, dedicated attacks/defeat/audio, campaign and mobile acceptance remain unfinished; no creature is claimed fully accepted.


## Display grab and lunge motion — 2026-12-11 22:34 UTC

Author a mechanical draw-back, rapid forward reach during the active window and controlled withdrawal. Keep anticipation feet planted; lunge uses a short lifted split stance and recovery steps. Constrain shoulder/elbow rotation, using the same grounded leg solver as pursuit. Replace the entire-arm grab collision with small wrist-end contacts. Existing exterior-failure restraint release remains unchanged.

Validation: 19 distinct Display/restraint tests pass across runs, including sampled floor clearance, planted anticipation, forward reach and live entity hit/miss restraint checks at the animated wrist versus torso. Capture and inspect attack-grab/contact and lunge phases through display-attacks-inspection.mjs; refresh exports. This does not prove full player-input/game or mobile acceptance. Model is visibly WIP, including unfinished hands and mechanical anatomy; production detailing, defeat/audio, campaign and full roster acceptance remain open.


## Display articulated hands — 2026-12-11 22:36 UTC

Add segmented plastic palms, four fingers and a thumb on each side, with separate steel palm and digit supports attached to the same pivots. Reuse finger curl timing for grabs/lunges; restrict each digit to positive curl. Replace temporary wrist-end grab proxies with the actual palm/finger component bounds. Exterior removal preserves the articulated supports.

Validation: 41 distinct model/Display/GPU-visual tests pass across runs. Check digit parenting, separate shell/frame faces, constrained curl and release, plus existing grounded gait/attack and contact checks. Browser captures verify intact attack hands and exposed supports after four flame hits. Rebuild Display AO/curvature and packed surface maps; refresh all exports. Evidence: display-attack-grab-contact.png and display-exposed.png under artifacts/creature-lab. This remains a 6,136-triangle, 25-joint WIP silhouette model; final anatomy/detail/material work, full game interaction/mobile checks and roster acceptance remain open.


## Display grounded defeat — 2026-12-11 22:38 UTC

Replace generic torso tilt with a brief knee buckle and backward fall onto the floor, followed by an identical stationary post-defeat pose. Bake vertical placement from skinned surface clearance and keep limb hinges constrained. Allow sufficient body pitch for the fall without changing limb limits.

Validation: 35 Display/combat/restraint tests pass across runs; sample floor clearance at 120 Hz and compare every final/held joint transform. GameCore fixture burns exterior, cuts exposed joints, verifies death and cleared attack windows, and restores the defeated snapshot with no browser errors. This fixture uses directed component contacts rather than full player-input combat. Inspect display-defeat-recovery.png and display-core-settled.png; evidence in display-core-game.json. Refresh exports; neutral geometry maps unchanged. Final mesh/material refinement, audio, campaign/mobile validation and full roster acceptance remain unfinished.


## Conduit articulated rolling pursuit — 2026-12-11 22:44 UTC

Add fourteen articulated rollers with visible hub bars and six flexible rubber couplings weighted between adjoining body segments. Restrict coupling axes to yaw. Author a low, level traveling wave, a reduced-flex damaged variant and stationary idle/dormant poses. Drive both roller rotation and locomotion phase from accepted movement, preserving roller orientation across attack changes.

Validation: 19 focused model/Conduit tests pass, including level rollers, sampled floor clearance, loop closure, coupling blend weights, damaged amplitude and blocked/reversed travel. Actual GameCore pursuit covers 19 pixels over 30 moving frames with matching travel and no browser errors. Inspect conduit-locomotion-contact.png; evidence in conduit-gait-game.json. Rebuild geometry AO/curvature and packed surface maps, then refresh exports. Repeated module forms remain WIP; final mechanical detailing, unique attacks/defeat/audio, campaign/mobile validation and full roster acceptance remain unfinished.


## Conduit attack articulation and front contact — 2026-12-11 22:55 UTC

Author separate sweep wind-up/reversal, constriction curve, lunge coil/release and emergence tool lift/strike. Keep rollers level and return exactly to the stationary rest pose after recovery. Use front-link geometry excluding wheels for emergence, constriction and lunging contact. Disable those attack choices after front-link failure; rear contact cannot create restraint.

Validation: 40 distinct Conduit/behavior/restraint cases pass across runs after correcting a test to compare tool and segment motion together (emergence and lunge intentionally both straighten during contact). Sample skinned floor clearance, verify event timing and recovery transforms, simulate repeated damaged attack selection, and exercise actual entity front-hit/rear-miss restraint paths. Inspect twelve authored attack-phase captures from conduit-attacks-inspection.mjs. Refresh exports with unchanged neutral geometry maps. These checks do not replace full game/mobile encounter acceptance; final model/detail/audio, defeat, authored traversal and roster completion remain unfinished.


## Conduit damage pulses and shutdown — 2026-12-11 23:01 UTC

Replace generic tilting reactions with grounded pulses through segment yaw joints. Add a temporary additive live-contact pose for chainsaw/flame/component failure that preserves attack timing and roller rotation; sustained contact can retrigger after the preceding pulse. Defeat damps an initial jolt into a stationary curved rest pose with a lowered tool. Post-defeat exactly matches the final pose.

Also fix entity damage normalization: both legacy `fire` and explicit `flamethrower` now use fire resistance/heat instead of interpreting the latter as a chainsaw hit. Regression verifies one flame hit damages Display exterior by one versus .05 for a chainsaw.

Validation: 44 focused Conduit/Display/combat/restraint cases pass across runs. Check all reaction/shutdown floor clearances, unchanged roller height, post-defeat transforms and additive live-hit timing. GameCore directed-contact fixture disables both links then the core, clears attack windows, preserves death on snapshot restoration and reports no browser errors. Inspect conduit-defeat-recovery.png and conduit-core-settled.png; evidence in conduit-core-game.json. Refresh exports with unchanged neutral maps. Full player-input/mobile/campaign acceptance, final model/audio and roster completion remain unfinished.


## Broadcaster aiming and diaphragm motion — 2026-12-11 23:06 UTC

Add rigged rubber speaker diaphragms, aimed sound wind-ups and vibration restricted to the emission windows. Keep idle/travel chassis level and use accepted-travel wheel rotation. A rendered inspection exposed twisted horn mouths where the swept profile reverses: allow explicitly authored sweep tangents and fix the horn/cone ring orientation, preserving all existing default sweep behavior. Mouths now visibly open onto the cones.

Validation: 27 distinct Broadcaster/model/sensory cases pass across runs, including floor clearance, wheel continuity, emission timing and triangles not bridging opposite sides of a horn opening. GameCore sensory fixture confirms Broadcaster pulse and Scroller disorientation occur while movement remains available and no browser errors are reported. Inspect renewed broadcaster-attack-sonic-pulse-contact.png. Rebuild matching AO/curvature and packed surfaces after the orientation fix and refresh exports. Damaged-speaker posing, defeat, assimilated human anatomy/final materials/audio, campaign/mobile validation and full roster completion remain unfinished.


## Broadcaster independent speaker failure — 2026-12-11 23:09 UTC

Extend shared component damage posing to the Broadcaster. A failed horn blends into a downward/outward rest angle over .3 seconds and its diaphragm returns to its bind position. Healthy speakers retain the underlying attack motion. Restore saved failures already settled; allow repair to blend back. Use the same pose in runtime contacts and the inspection viewer. Blend speaker cable weights between horn and amplifier so cable bases stay attached during the droop.

Validation: 17 distinct Broadcaster/shared damage/sensory cases pass across runs, including independent diaphragm suppression, repair/restoration and anchored cable bases. GameCore directed-contact fixture destroys the left speaker and verifies it remains failed while the surviving speaker resumes a call; no browser errors. Inspection fixture burns the selected speaker, stops at its first failure and captures broadcaster-failed.png. Refresh rig exports; neutral maps remain valid. The Broadcaster remains a 1,912-triangle WIP; defeat, final assimilated human anatomy/materials/audio, campaign/mobile acceptance and full roster completion remain unfinished.


## Broadcaster grounded power-off — 2026-12-11 23:10 UTC

Replace the generic full-body defeat tilt with the existing failed-speaker rest pose on a planted wheeled base. Both horns must already be disabled before the amplifier becomes vulnerable; amplifier destruction now holds that pose without restarting diaphragm motion or shifting the chassis. The inspection defeat/post-defeat clips match the live failed-speaker pose exactly. Correct accidental non-CSS style properties in three development capture scripts.

Validation: 24 focused Broadcaster/damage/combat cases pass, including all-joint continuity from disabled speakers to shutdown and floor clearance. GameCore directed-contact fixture disables both speakers then destroys the amplifier; attack windows remain cleared, saved restoration remains dead and no browser errors occur. Inspect broadcaster-shutdown-settled.png and broadcaster-shutdown-game.json. Refresh exports; neutral maps unchanged. Final model/anatomy/material/audio, authored campaign encounters, full player-input/mobile validation and roster acceptance remain unfinished.


## Extinguisher bracing, recoil and hose articulation — 2026-12-11 23:11 UTC

Author grounded travel and distinct suppression, pressure recoil and arm-strike motions. Counter-rotate the nozzle wrist so its barrel stays horizontal, matching the existing spray cone. Add accepted-travel wheel rotation and blend the supply hose between chassis and nozzle tip. Restrict arm-strike contact to the distal nozzle assembly.

Validation: 12 distinct Extinguisher/spray tests pass across runs: floor clearance, level barrel, moving arm, socket emission in both facings, supply-hose anchoring, cone/cover behavior and contact filtering. GameCore spray fixture confirms pressure moves an exposed Rob and is blocked by a solid wall, without browser errors. Inspect nine attack-phase captures, especially extinguisher-attack-pressure-blast-contact.png; spray-smoke evidence refreshed. Export updated rig/animations; neutral maps unchanged. Final tracked locomotion/model/material/audio, failure/defeat refinement, campaign/mobile acceptance and full roster completion remain unfinished.


## Extinguisher outlet, failure and shutdown — 2026-12-11 23:13 UTC

Replace the capped nozzle rod with a hollow steel outlet using a fixed sweep axis through its inner wall. Extend shared component failure posing to lower the disabled nozzle and preserve that state on restoration. Remove arm-strike eligibility along with suppression/pressure attacks after nozzle failure, since the disabled arm is no longer performing those motions. Author a grounded shutdown that lowers the arm and holds its final pose.

Validation: 18 focused Extinguisher/shared damage/spray cases pass, including disabled attack selection, saved failure weights, floor clearance and exact final pose hold. GameCore directed-contact fixture disables nozzle and drive joints, destroys the core, clears attacks and restores defeat without browser errors. Inspect extinguisher-defeat-recovery.png and extinguisher-shutdown-settled.png; evidence in extinguisher-shutdown-game.json. Rebuild outlet geometry AO/curvature and packed surface maps; refresh exports. Final mechanical model/detail/material/audio, campaign/mobile and full roster acceptance remain unfinished.


## Assembler attack articulation and tool contacts — 2026-12-11 23:15 UTC

Author distinct fabrication-arm strike, right-tool scrap launch and alternating assembly motion on a planted chassis. Use actual-travel wheel rotation. Add an authored right-tool projectile socket and restrict arm-strike damage to two small prong-end proxies rather than full forearms. Preserve attack events and projectile trajectories.

Validation: 11 distinct Assembler/ranged cases pass across runs, including sampled floor clearance, planted wheels, emission timing, mirrored tool-socket release and tool-hit/shoulder-miss contact. GameCore ranged fixture confirms one Assembler projectile hit after 18 frames and no instant release damage; Compactor regression also passes. Inspect nine attack-phase captures, including assembler-attack-arm-strike-contact.png; ranged-smoke evidence refreshed. Refresh exports after contact refinement; neutral maps unchanged. Final model/assembly-work contact alignment, failure/defeat/audio, campaign/mobile validation and full roster acceptance remain unfinished.


## Assembler arm failure and grounded shutdown — 2026-12-11 23:16 UTC

Extend shared failure posing to both fabrication arms. Each arm settles independently over .3 seconds and stops following attack motion; preserve the healthy arm. Restore saved failures already settled. Both arms must already be disabled to expose the core, so final shutdown holds that failure pose on a stationary wheel base instead of applying the generic chassis tilt.

Validation: 31 distinct focused Assembler/shared damage/behavior tests pass. The first rendered pose folded the tools into the chassis; turn the failed arms outward and add an explicit tool-side clearance regression. Measure lowering at the actual tool geometry, verify independent arms and saved weights, and compare all shutdown transforms with the settled failure pose. GameCore directed-contact fixture disables both arms then the core, verifies cleared attack windows and restored defeat, and reports no browser errors. Inspect assembler-defeat-recovery.png and assembler-shutdown-settled.png; evidence in assembler-shutdown-game.json. Refresh exports; neutral maps unchanged. Final model/material/audio, repair-work alignment, authored campaign/mobile validation and full roster acceptance remain unfinished.


## Assembler physical repair contact — 2026-12-11 23:21 UTC

Replace distance-only GameCore repair completion with tool-to-component contact and solid-cover checks. Select failed non-core components at reachable heights, approach until tools touch, and allow repair intent independently of Rob's distance/visibility. Commit the chosen component, require .75 seconds of continuous active contact, reset work on separation, and recheck contact/cover at completion. Draw a short welding connection only while tools remain in reach. Preserve existing repair health and no-resurrection rules.

Validation: 25 repair/behavior cases pass, covering walls, vertical reach, dead targets, approach, committed component selection and interrupted work. Initial GameCore test found the old 12px start tolerance lost contact during fabrication; tighten start tolerance to 1px while retaining 12px working tolerance. Retest with two real Assembler actors: worker advances 24.2px, sustains 2 seconds contact and repairs the failed arm, with no browser errors. Evidence: assembler-repair-game.json/png. No mesh/export changes. This supports reachable same-floor components, not general navigation or IK to arbitrary heights; those limitations, final asset/audio/mobile/campaign production and full roster acceptance remain open.


## Unfinished manifestation motion and encounter memory — 2026-12-11 23:23 UTC

Author restrained emergence, observation and departure poses and route runtime fading to the appropriate clip. Start observation time after emergence to avoid an idle-phase jump. Persist an armed flag and observation count for the Unfinished; after appearing it does not repeat while Rob remains nearby or merely reloads. Rearm only after the active encounter observes Rob farther than 600px. Preserve Residual repetition, intangible weapon immunity and no attack windows.

Validation: 37 distinct Unfinished/behavior/combat cases pass across runs, covering persistent one-appearance behavior, departure, rearming, pose continuity and immunity/eligibility regressions. GameCore fixture appears with activation/alpha .56, then stays fully absent for eleven seconds after Rob approaches; no damage window or browser errors. Inspect unfinished-manifest-game.png and emergence/departure captures. Refresh animation exports; neutral maps unchanged. This is local encounter memory, not completed cross-region campaign progression. Final visual identity/mesh/material/audio, authored campaign behavior, mobile acceptance and full roster completion remain unfinished.


## Broadcaster assimilated vocal assembly — 2026-12-11 23:32 UTC

Add an authored folded skin surface and asymmetric tissue straps between amplifier ports and a slotted microphone crown, following the existing concept reference. Add rear cable routing, a hanging microphone with separate grille bands, and amplifier cooling ribs. Register the existing skin PBR material for this creature; the first validation caught its missing material reference and that was corrected. The WIP mesh is now 4,888 triangles and retains the ten-joint rig and existing component tags.

Validation: six Broadcaster animation/contact/failure regressions pass. Rendered failure inspection confirms the tissue is visible and the failed horn continues to droop independently. Rebuild AO/curvature and packed surface reprojection and refresh exports/captures. This is an intermediate identity/detail pass, not a finished production model: proper shuffling supports, richer speaker banks, final materials, vocal articulation/audio and campaign/mobile acceptance remain open.

GameCore shutdown regression also passes after the geometry update: both speakers and amplifier fail, attack windows clear, saved restoration remains dead, and the browser reports no errors. Evidence: broadcaster-shutdown-game.json and refreshed attack/failure captures. This fixture uses directed component hits, not full player-input acceptance.


## Broadcaster vocal tissue articulation — 2026-12-11 23:33 UTC

Add a dedicated vocal-fold joint with smooth weights across the throat and adjacent tissue straps. Keep the crown and amplifier attachments fixed. Sound attacks tension the throat during anticipation and apply an enveloped forward flutter during the existing emission window; idle, dormant and shutdown remain still. Shared component posing settles the vocal tissue when both banks fail, preserving motion when one bank survives. Neutral geometry/UVs are unchanged, so existing mesh-map bakes remain applicable; refresh rig and animation exports.

Validation: eleven Broadcaster/shared damage-pose tests pass, including fixed skin anchors, emission timing, surviving-bank motion, full-bank silence and unchanged grounded shutdown. This does not complete the final mechanical supports, materials, audio, campaign or mobile acceptance.

After export, neutral geometry/UV hash matches the existing bake. GameCore directed-contact shutdown/restoration check passes with no browser errors; refreshed all six attack-phase captures for rendered review.


## Broadcaster audio identity and emission timing — 2026-12-11 23:36 UTC

Add original nonverbal formant synthesis through a damaged-PA treatment: segmented vocal call, rising feedback anticipation, short sonic emission, torn-speaker failure and falling shutdown. Call/sonic anticipation durations match their 1.5s/1s animation windows. Preserve existing spatial playback and cache. Intelligible familiar-voice mimicry is NOT delivered by this nonverbal synthesis.

Fix pulse audio previously gated on hitting Rob: emit it once when the attack window begins and remove the duplicated player-contact cue. Scroller contact behavior remains unchanged. Thirty-one audio/behavior/sensory tests pass at several frame/sample rates, including miss emission, quiet endpoints, bounded levels and no double contact cue. Listening on target mobile hardware and final audio acceptance remain outstanding; mathematical waveform checks do not establish perceived quality.

GameCore sensory smoke now records actual Audio.creatureCue invocations: exactly one Broadcaster sonic emission during a successful hit, ordinary Scroller contact audio retained, movement available, no browser errors. Evidence in sensory-smoke.json and refreshed screenshots. This validates invocation/timing, not a human listening review.


## Bounded creature audio playback — 2026-12-11 23:38 UTC

Cap concurrent creature cues at eight voices. Prioritize anticipation/activation/manifestation warnings over contact, component failure and ambient cues; a newly admitted cue replaces the oldest lowest-priority eligible voice. Skip zero/nonfinite gain before context initialization or sample synthesis. Keep 64 recently used buffers, release source/gain/panner nodes on completion or replacement, and clear old-context resources after audio context replacement. Preserve spatial pan and existing effects routing.

Validation: six playback/Broadcaster audio tests pass, covering priority replacement, inaudible work avoidance, bounded cache, node cleanup, context replacement and cue synthesis. The cap is a provisional encounter mix budget, not mobile performance certification or final listening acceptance.

Chromium OfflineAudioContext check passes using real browser source/gain/panner nodes: eight warning sources admitted, ambient overflow rejected, all voices released after rendering, finite stereo output with rightward spatialization and peak 0.809 at the tested gain. Evidence: audio-playback-smoke.json. This is offline audio rendering, not target-device latency, whole-game mixing or listening validation.


## Extinguisher pressure-vessel assembly — 2026-12-11 23:39 UTC

Replace the two simplified tank surfaces with authored round pressure-vessel profiles, rounded shoulders/necks, rubber-lined retaining straps and fasteners, shutoff valves, upper manifold, lower pickup pipes and rear pressure-gauge assembly. Preserve the existing core/component semantics and discharge arm rig. Inspect rear, rear-quarter and side captures against the concept; this improves the machine identity but does not finish the reference silhouette, tracked locomotion or final materials.

Validation: five Extinguisher motion/contact/failure/shutdown tests pass. Rebuild matching AO/curvature and packed surface maps and export the revised meshes. Rendered evidence: extinguisher-tanks-rear.png, extinguisher-tanks-rear-quarter.png and extinguisher-tanks-side.png. Full production asset/audio/campaign/mobile acceptance remains unfinished.

GameCore directed-component shutdown regression also passes: nozzle/joints/core fail, attack windows clear, saved state restores dead and no browser errors occur. Evidence: extinguisher-shutdown-game.json. This is not a full player-input acceptance run.


## Extinguisher articulated tracks — 2026-12-11 23:42 UTC

Replace the exposed four-wheel silhouette with two 24-shoe articulated track loops around retained drive/idler wheels. Runtime shoes and wheels follow accepted movement, including reverse travel, and preserve phase across attacks; no motion is accumulated against obstacles. Bottom shoes travel backward relative to forward chassis motion. Bake a matching four-second inspection locomotion loop. Neutral tank/nozzle rig semantics stay intact.

Validation: seven track/Extinguisher tests pass. Sampling the complete loop exposed 1.6mm floor penetration at wheel tangencies; reduce shoe thickness and retest floor clearance. Verify fixed track phase across attacks, reversed movement and grounded shutdown. Rebuild AO/curvature and packed surface maps and export all LODs. Extinguisher now has 56 joints and 9,156/7,052/5,542 triangles across LOD0/1/2. These counts need real mobile profiling; they do not certify a finished mobile budget. Remaining production work includes final shield/nozzle detail/materials, sound, campaign encounters and full acceptance.

Rendered side/rear inspection confirms the new tracked silhouette. GameCore directed component shutdown/restoration also passes with no browser errors (extinguisher-shutdown-game.json). Full moving-gameplay capture and mobile performance remain to be validated.


## Extinguisher gameplay travel verification — 2026-12-11 23:43 UTC

Add a GameCore pursuit fixture with actual Rob, level collision and creature rendering. Over sixty simulated frames, Extinguisher advances 34px and track phase changes from 0 to .685 model units. Moving Rob to the opposite side reverses pursuit/facing; another thirty frames move the machine back 17px while local track circulation continues forward. A separate adapter-blocked movement call preserves position and track phase. No browser errors.

Inspect four gameplay screenshots and save a two-second canvas recording of pursuit with a direction change. The fixture advances the game explicitly; HUD FPS is not a performance measurement. Blocking assertion uses the real movement helper with a rejecting collision adapter, not an authored wall encounter. Target mobile performance, smooth turn articulation, damage locomotion refinement and overall creature acceptance remain unfinished.

Recording completed: artifacts/creature-lab/extinguisher-travel-game.webm. Runtime trace is extinguisher-travel-game.json; the repeated run passed the pursuit, phase, blocked-motion and browser-error assertions.


## Extinguisher damaged drive and belt tension — 2026-12-11 23:45 UTC

Partial drive-joint damage now proportionally reduces travel speed down to 55% before complete failure immobilizes the machine. Reduce upper-span track tension with damage; shoe positions and slopes follow the sag without changing wheel wrapping or ground contact. Runtime pose uses actual component health; the inspection damaged-locomotion clip demonstrates 80% wear. Saved failed drive state remains immobilized.

Validation: 22 focused track/motion/combat tests pass, including full-loop floor clearance and damage-state restoration. In GameCore, an actual directed chainsaw component hit leaves 2.5/4 drive health and lowers thirty-frame travel from 17px to 14.13px with damaged-locomotion selected. No browser errors; refreshed extinguisher-travel-game.json/webm includes damaged pursuit. Neutral geometry/UV hash still matches mesh-map bakes; refresh animation exports. This is directed component testing, not a complete player-input encounter. Smooth turn articulation, final materials/audio, campaign/mobile and full roster acceptance remain open.


## Extinguisher intact-nozzle defeat transition — 2026-12-11 23:46 UTC

Core exposure requires drive failure, not nozzle failure. Preserve that available defeat route and capture the actual arm pose before lethal core damage. Blend the nozzle and wrist to their lowered shutdown pose over .8s, including when the arm is mid-attack or only partly settled from appendage failure. Keep track state and chassis pose unchanged; saved defeated instances load at the settled pose.

Validation: nine Extinguisher/track tests pass, with exact initial arm rotation continuity and settled-vs-restored transform comparisons for both intact and failing nozzles. No mesh, UV or exported animation changes; this is the runtime transition into the authored shutdown. Full roster acceptance remains unfinished.

GameCore intact-nozzle fixture passes: destroy drive then core, leave nozzle healthy, clear attack windows and restore saved defeat with no browser errors. Inspect extinguisher-shutdown-intact-nozzle-{start,slump,settled}.png and corresponding game JSON. Directed component hits are used; this is not full player-input acceptance.


## Assembler differentiated fabrication tools — 2026-12-11 23:48 UTC

Replace matching prongs with an articulated three-finger scrap claw and a tapered welding/feed tool. Add upper-arm wire reel and a weighted service cable to the right wrist. Fit the tools to the existing tool contact volumes and scrap-launch socket. Animate claw closure during fabrication/strikes, return to its open rest pose, and stop finger motion when the left arm fails. Keep the existing two-arm repair requirement and shared component damage rules.

Validation: eleven Assembler motion/contact/repair cases pass, including gripper articulation, failure/rest continuity, socket positioning, tool contact and sustained repair eligibility. Rebuild mesh maps and packed surfaces, refresh exported LODs/animations and render attack-phase captures. The chassis, assembly chamber, final materials/audio and campaign/mobile acceptance still need production work; these tools do not complete the creature.

Rendered attack poses show distinct claw/feed-tool silhouettes. GameCore repair fixture passes with the revised tools: approaches 28.6px, sustains two seconds of contact and repairs the committed component with no browser errors. Evidence: assembler-repair-game.json/png and refreshed attack-phase captures.


## Assembler recessed assembly chamber — 2026-12-11 23:50 UTC

Replace the solid front casing with a framed, recessed bay: back wall, side supports, floor fixture, spindle, routed hoses and indicator row. Add two sliding shutters. Fabrication opens/closes them with anticipation/recovery; both failed fabrication arms release the shutters permanently, matching the existing core exposure rule. Preserve the open chamber in shutdown and restored failed-arm poses.

Validation: twelve Assembler motion/contact/repair cases pass, including two-arm versus single-arm shutter release and fabrication/rest continuity. Rebuild AO/curvature and packed surfaces and export updated geometry, rig and animations. This is an intermediate model pass; final surface detailing/audio, campaign/mobile and full creature acceptance remain unfinished.

Rendered fabrication capture confirms a visible recessed spindle and open shutters. GameCore directed-component defeat check passes: both arms and core fail, attack windows clear, saved restoration stays defeated, and no browser errors occur. Evidence: assembler-attack-assemble-contact.png and assembler-shutdown-game.json.


## Assembler interrupted shutter continuity — 2026-12-11 23:52 UTC

Track runtime chamber openness independently of animation selection. Follow authored fabrication timing normally, but rate-limit changes so arm damage/interruption cannot snap open shutters closed in one frame. Both failed arms still command permanent opening, including after restoration and defeat. Apply the same runtime pose to render and component-contact queries. No mesh or exported clip changes are needed.

Validation: thirteen Assembler/repair tests pass. The interruption case destroys an arm during fabrication, checks exact first-pose continuity, observes intermediate closure, verifies rest, then disables both arms and compares saved restoration. Core exposure rules are unchanged. Full asset/audio/campaign/mobile acceptance remains unfinished.

GameCore repair regression also passes: worker advances 28.6px, maintains two seconds of tool contact and repairs the target with no browser errors. Evidence refreshed in assembler-repair-game.json/png.


## Assembler lost-target repair withdrawal — 2026-12-11 23:53 UTC

Stop fabrication after .25s of persistent missing committed tool contact. Clear progress and target/component commitment, close the attack window and enter authored recovery. Short losses reset sustained work but allow reacquisition; a different target cannot silently replace the committed one. Run the existing shutter recovery pose while withdrawing. A missing development adapter does not forcibly abort standalone rules inspection.

Validation: 35 behavior/animation/repair tests pass, including varied frame rates, one cancellation event, no ghost repair, temporary contact recovery and return to idle. Normal GameCore repair still approaches 28.6px, holds two seconds of contact and completes without browser errors. No asset exports changed. Full production audio/campaign/mobile and creature acceptance remain unfinished.

GameCore moved-target fixture passes: move target away after .117s contact, observe withdrawal within sixteen frames, zero retained progress, null commitment, no repaired component and no browser errors. Evidence: assembler-repair-interrupt-game.json/png. The fixture deliberately repositions a target to exercise interruption; it is not a full authored encounter.


## Employee powered office chair — 2026-12-11 23:55 UTC

Replace four unsupported wheels and flat chair blocks with a five-spoke load-bearing base, five paired caster assemblies, gas column, shaped seat/back upholstery, armrests and a separately readable rear electrical pack. Keep caster radius .12 and all wheels on the existing accepted-travel system. Retain existing wheel/power component semantics and cable attacks.

Validation: fifteen distinct Employee motion/tracking tests pass across runs, including five radial caster pivots, tire floor clearance through a full revolution, charge/spin/contact, saved shutdown and heat-impaired tracking. Inspect rear/rear-quarter/side chair captures. Rebuild AO/curvature and packed surface maps and refresh model exports. The human torso/head/hands/legs, workstation details, final materials/audio and campaign/mobile acceptance still need production work.

GameCore charge regression passes after the chair rebuild: zero travel/rotation during anticipation, 77px accepted travel with wheel rotation during active charge, and no browser errors. Evidence: employee-charge-game.json and capture.


## Employee seated lower body — 2026-12-11 23:56 UTC

Add continuous trousered thigh/knee/calf surfaces with blended seated-leg joints, shaped shoes/soles/laces, retention straps and a workstation foot support above the caster sweep. Keep feet permanently supported rather than applying walking animations to this chair-bound anatomy. All geometry remains part of the existing power/body component and preserves the caster locomotion rig.

Validation: fifteen Employee motion/tracking cases pass. Rebuild matching AO/curvature and packed surface maps, export revised LODs/rig and refresh chair views. This lower-body pass does not complete the human face, hands, hunched torso, workstation details or final materials/audio/campaign/mobile acceptance.

Rendered side view confirms the seated knee bend and feet supported above the caster sweep. GameCore charge regression remains stable: stationary anticipation, 77px active travel with rolling wheels, no browser errors. The existing unsupported monitor and simplified neck/torso remain visibly unfinished and require the next modeling pass.


## Employee monitor mounting and neck connection — 2026-12-11 23:58 UTC

Replace the head-bound floating monitor with a desk-mounted monitor/stand, vented rear casing, power lead and keyboard. Orient its screen toward the seated worker rather than away from them. Bridge collar to head with a blended skin surface so nodding/shutdown does not detach the neck. Preserve desktop/component placement and existing interaction rules.

Validation: sixteen distinct Employee motion/tracking tests pass across runs, including a new monitor world-position invariant during shutdown and mixed neck influences. Rebuild matching mesh maps/packed surfaces and refresh model exports and inspection captures. Final face/hair/hands/torso detailing, materials/audio and campaign/mobile acceptance remain unfinished.

GameCore directed shutdown fixture passes after workstation changes: wheel and power failure, cleared attack windows, saved defeat restoration and no browser errors. Refreshed side/rear views and employee-shutdown-game.json provide rendered/runtime evidence.


## Employee facial anatomy and hair surface — 2026-12-12 00:01 UTC

Replace the blank tapered head with continuous facial relief for chin/jaw, nose, recessed eyes and brows, plus ears, eyelid creases and a lip surface. Add a separate rough, nonmetallic hair surface with an asymmetric hairline and geometric strand relief. Preserve the existing head pivot and weighted neck connection. The hair currently uses authored geometry and a rough material, not a finished strand texture set.

Validation: sixteen Employee motion/tracking tests pass. Rebuild matching AO/curvature/packed surfaces and export revised LODs; refresh inspection views. Face/hair detailing remains an intermediate asset pass, and hands, torso, final material/audio/campaign/mobile acceptance remain open.

Rendered side inspection now reads as a human profile with fitted scalp coverage. GameCore directed shutdown/restoration remains successful with cleared attack windows and no browser errors (employee-shutdown-game.json). Hair still needs strand/material refinement rather than being treated as final.


## Employee hands and habitual typing — 2026-12-12 00:04 UTC

Add palms, thumbs and eight independently rigged fingers. Refit forearms/wrists to the keyboard and align key rows under the fingers. Idle typing lifts and returns staggered fingers while wrists stay fixed; dormant hands remain still. Correct the electrical-emission socket to the fixed monitor casing after the prior desk-mount change.

Validation: 21 distinct motion/tracking/electricity tests pass across runs. Verify seamless typing-loop transforms, independently timed fingers, stationary wrists and finger geometry above the key surface, plus both-facing electrical emission and cover. Initial independence assertion sampled a moment when both tested fingers were resting; move it to a known active interval. Rebuild mesh maps/packed surfaces and export revised rig/animations. Human torso/clothing refinement, final materials/audio, campaign/mobile and full creature acceptance remain open.

Rendered side view confirms wrists and fingers aligned above the keyboard. GameCore electricity fixture passes from the revised monitor socket: unobstructed discharge hits and causes impact reaction, solid cover truncates the bolt and prevents contact, with no browser errors. Evidence: electricity-smoke.json and refreshed chair captures.


## Employee seated hand clearance and discharge bracing — 2026-12-12 00:06 UTC

Audit all exported Employee clips in body-local coordinates. The generic electrical attack put hand geometry about 4.5cm below the key surface; several generic reactions also grazed the keys. Keep wrists fixed for seated reactions and add a dedicated grounded electrical-discharge pose with restrained head recoil and rising cable tension. Preserve the separately authored charge brace. Extend habitual finger motion to alternate idle with a distinct rhythm.

Validation: seventeen motion/electricity cases pass, including hand clearance sampled through every clip, stationary caster centers during discharge, typing loop continuity and electrical cover/direction/contact rules. Refresh animation exports; geometry and UV maps are unchanged. Full production asset/audio/campaign/mobile acceptance remains unfinished.

GameCore electricity check passes with the revised planted pose: visible monitor-origin discharge hits unobstructed Rob, cover truncates the bolt and prevents damage, and there are no browser errors. Refreshed employee-electricity-contact/cover.png and electricity-smoke.json.


## Employee seated shirt and chair interfaces — 2026-12-12 00:07 UTC

Replace the generic upright torso with a seated waist/chest/shoulder profile rising into the existing forward neck. Add compressed waist folds, collar leaves, placket/buttons and a breast pocket. Rear fixation pads and routed service lines connect the clothed body to the chair. Preserve shoulder/head pivots and component semantics. Cloth trim uses a separate nonmetallic rough material; final garment texture/weathering remains production work.

Rebuild matching mesh maps/packed surfaces and refresh model exports/inspection views. This improves the assimilated office-worker identity without claiming final materials, audio, campaign/mobile or roster acceptance.

Validation: seventeen Employee motion/electricity tests pass after torso changes, including all-clip sampled hand clearance and grounded discharge. Refreshed spin-phase and chair views. Current LOD counts are 17,940/13,268/9,364 triangles, 35 joints and six materials; these are asset counts, not mobile performance certification. Lower-LOD optimization and target-device profiling remain required.


## Employee lower-LOD hardware reduction — 2026-12-12 00:10 UTC

Simplify small rod/housing bevel geometry only in Employee LOD1/2. At LOD2, replace individual key tops with row geometry and omit small vent/lace/button/tread-strip details. Preserve the human mesh, hands, five caster assemblies, rig hierarchy and interaction sockets. Keep eight-sided caster tires so their neutral geometry reaches the ground and rotating them cannot dip below it. LOD0 stays unchanged.

Triangle counts change from 17,940/13,268/9,364 to 17,940/9,012/5,436, reducing LOD1 by 32% and LOD2 by 42%. These are geometry savings, not demonstrated frame-rate or memory gains. Two LOD tests validate document structure, named rig hierarchy, component/socket retention and tire clearance through charge. Joint IDs are allocation-based per mesh, so hierarchy comparison uses names rather than assuming identical numeric IDs. Refresh exports; LOD0 maps remain valid. Automatic runtime LOD policy and target-mobile performance validation remain unfinished.

Rendered LOD2 side/rear inspection preserves the seated worker, fingers, monitor, chair and five-caster silhouette with visibly simpler small hardware. Evidence: employee-lod2-{rear,rear-quarter,side}.png. Export completed without stale LOD0 bake warnings.


## Employee distinct attack audio — 2026-12-12 00:14 UTC

Add original synthesized warning/execution pairs for chair charge, cable lash, spinning collision and electrical discharge. Match warning and execution durations to current attack windows. Charge warning accelerates keyboard clicks above motor hum; spin uses caster squeal, lash uses cable tension/air movement, and discharge rises into a short electrical crack. Component failure sputters and defeat winds down. Preserve the separate cable tracking-short cue. Emit execution once at the active boundary even when the attack misses. Give execution cues priority over ambient sounds while retaining warning priority.

Validation: twelve audio/playback/tracking tests pass, including three sample rates, three simulation frame rates, quiet endpoints, distinct warning/execution waveforms and bounded voice replacement. Actual GameCore fixture routes one execution per attack through its spatial audio adapter. Browser OfflineAudioContext renders all four paired cues with finite nonzero output and releases all sources; no browser errors. Evidence: artifacts/creature-lab/employee-audio-game.json and tools/creature-lab/employee-audio-smoke.mjs. The game fixture captures adapter calls, while the browser render separately exercises Web Audio; these checks do not prove speaker/headphone quality, target-mobile latency or finished audio direction. Full creature acceptance remains unfinished.


## Runtime creature LOD selection — 2026-12-12 00:17 UTC

Previously gameplay registered only LOD0 even though lower meshes were exported. Select render detail by projected pixel height (initial thresholds 96/180px), with hysteresis to prevent threshold jitter. Resolve variants lazily for visible scene actors. Remap explicit runtime poses by joint name because geometry allocation changes numeric IDs; reject incompatible hierarchy/bind positions. Keep full-detail inspection models, collision, attack contacts and interaction sockets unchanged. Preserve full-model framing in scene and sprite rendering so changing detail cannot resize or recenter the actor. Scene culling remains ahead of variant creation.

Validation: five LOD tests pass, covering all fifteen creatures' named joint transforms, collision invariance, Employee triangle reduction/tire clearance, and live wheel/track/failed-arm/chamber poses. Browser GameCore fixture renders Employee at LOD2, 5,436 versus 17,940 full-detail triangles, without errors. Nearby Loader is also visible and gets a variant; unseen bays do not. Reviewed employee-runtime-lod.png. Existing actual-game Employee charge regression passes: stationary anticipation, 77px accepted charge with rotating wheels, no browser errors. Evidence: creature-render-lod-game.json and employee-charge-game.json.

This proves reduced render geometry, not target-device FPS, memory or battery savings. Full-detail contact geometry stays resident; first-use variant construction and render-object switches still need profiling. Authoring/inspection models remain full-detail unless explicitly selected in their existing controls. Final art, audio, campaign integration and full roster acceptance remain unfinished.


## Creature render cost and resource audit — 2026-12-12 00:20 UTC

Add a reproducible browser profile for all fifteen creatures at three LODs: 640x360 orthographic isolated scenes, eight warmed CPU submission samples, first-draw wall time, actual renderer triangles/draw calls, GPU rig use and geometry/texture counters after removal. All 45 configurations use GPU skinning; all fifteen removals return geometry and texture counts to zero. These measurements are not GPU elapsed time, complete-game FPS or mobile acceptance.

The first run found approximately 66–413ms first-use lower-detail draws. Move immutable LOD generation/registration into creature construction, shared across instances, rather than performing it in active draws. This supersedes the preceding lazy-visible-only asset preparation: render objects still remain view-culled, but each encountered creature type prepares its two lower-detail documents during setup. Four tests pass, including no asset revision changes during repeated LOD selection or constructing another instance. Actual GameCore render regression also passes.

Preserve the before/after evidence in render-performance-before-preparation.json and render-performance.json. Follow-up first-use lower-detail draws still cost about 60–212ms; setup includes document preparation and costs up to about 886ms for Employee in this run. Measurements vary, and some creatures did not improve first draw. Asset generation no longer occurs in draw, but render-object construction, texture upload/shader work and synchronous encounter setup still require improvement; do not claim the hitch is solved. The inspection page can prewarm some source models, so entity setup timings are not uniform cold-start measurements. Full production art/audio/campaign/mobile acceptance remains unfinished.


## Repeated LOD render reuse — 2026-12-12 00:23 UTC

Retain a globally bounded four-entry cache of inactive creature render objects when a visible actor changes LOD. Reuse only the same actor/model pair; active pose, damage, alpha and transforms continue updating normally. Restrict reuse to the same creature reference family. Evict oldest inactive objects beyond the global cap. Leaving view, removing an actor or disposing the scene releases all its active/cached objects, including GPU skeletons, geometry and material textures. Other model/native-character replacement behavior stays unchanged.

Validation: three unit cases pass for identity reuse, final release, global eviction, actor isolation and scene disposal with detached variants. Extend browser profiling with nine repeated LOD switches per creature. All 135 switches reuse the matching root object, preserve expected rendered triangle counts, and keep geometry/texture counts stable. Every creature returns both resource counts to zero on removal. Median switch CPU submission is 0.2ms and maximum 6.5ms in this isolated run; these are not GPU timings or complete-game FPS. Full GameCore LOD smoke check also passes. Evidence: artifacts/creature-lab/render-performance.json and creature-render-lod-game.json.

Tradeoff: up to four inactive GPU models remain resident while their owners stay visible. Evicted variants and an actor's first appearance still require render construction/upload; the cold-start hitch remains open. This does not complete mobile performance validation or the creature roster's remaining art, animation, audio and campaign requirements.


## Demolisher warnings and timed impact audio — 2026-12-12 00:28 UTC

Replace generic attack tones with original synthesized hydraulic intake, suspension tension/ratchet, pendulum creak and stomp pressure warnings. Add execution movement sounds, component-failure resonance and defeat decay. Derive warning/execution duration from combat definitions. Ground-impact sound is a separate .55-second resonant cue emitted at the authored overhead/stomp contact fraction, rather than an unconditional delayed sound baked into the swing. Interrupting an attack before contact prevents that impact cue. Sweep/pendulum movement does not invent ground impacts on misses.

Validation: thirteen focused audio/playback/motion tests pass. Verify finite quiet endpoints and window durations at three sample rates; one execution per attack at three simulation rates; impact event timing against the authored maximum-compression knot; no impact after interruption. A sample-count test initially assumed decimal .55 times 48000 rounded exactly; match the generator's ceil convention (26401 samples) rather than changing synthesis. GameCore routes one execution for each attack, one contact for overhead/stomp and no ground contact for sweep/pendulum. Browser Web Audio renders warning, execution and contact sequences with finite output and releases every source. No browser errors. Evidence: artifacts/creature-lab/demolisher-audio-game.json and tools/creature-lab/demolisher-audio-smoke.mjs.

These are procedural audio assets with timing/integration validation, not a completed listening/mixing review or mobile latency certification. Locomotion/activation audio refinement and the remaining production art, campaign and full creature acceptance requirements remain open.


## Confirmed terrain destruction feedback — 2026-12-12 00:30 UTC

Audit the actual environment path: terrain is already intersected with animated contact volumes during attack windows. Remove the unused behavior-layer terrain-impact event that fired at active-window start; it had no runtime consumer and should not imply early destruction. Add an original synthesized crack/rumble/chip-decay cue to the existing confirmed-destruction callback alongside debris. Spatialize from the destroyed tiles' centroid rather than the creature body and attenuate against Rob's position. Prioritize collapse as an impact cue. Ordinary terrain permissions are unchanged.

Validation: 38 distinct focused cases pass across environment, debris, AI and synthesis suites. Verify misses/nonlethal structure damage emit no collapse, destruction emits once, replaced tiles remain intact, and an actual Demolisher suspension failure clears terrain contact and suppresses its later ground-contact sound. Browser GameCore Excavator fixture hears chainsaw input, approaches, telegraphs and breaks designated flooring; exactly one spatial collapse cue and one bounded 21-fragment effect are produced. The lower ordinary floor stays intact and no browser errors occur. Reviewed refreshed terrain-debris.png; evidence in terrain-debris-smoke.json. Its displayed FPS is an artifact of manual simulation and must not be treated as performance validation.

Audio listening/mix review, finished creature art and broader campaign/mobile acceptance remain unfinished. This change adds confirmed environmental feedback, not a claim that all encounter production requirements are satisfied.


## Watcher surveillance audio — 2026-12-12 00:33 UTC

Add original procedural warning/execution cues for all four Watcher attacks: ascending gated alarm chirps, pulsed tracking-servo ticks, falling-pitch descent drive and leg-strike ratchet. Derive durations from combat definitions and emit execution once at active-window entry. Translate optics component failure into one distinctive crack/servo-decay cue in both normal and death-event flushing, rather than layering it over the generic failure sound. Preserve existing heat release, alert cooldown and ceiling-motion rules.

Validation: 34 audio/playback/AI/Watcher-motion tests pass. Check sample rate/duration/endpoints, single execution at varied frame rates and optics failure during anticipation through both flush paths. Actual GameCore routes each execution once; directed flame damage to optics yields grounded posture, exactly one optics-failed cue and no pending alarm execution. Browser Web Audio renders each warning/execution sequence with finite nonzero output and no remaining sources. No browser errors. Evidence: watcher-audio-game.json and tools/creature-lab/watcher-audio-smoke.mjs.

The browser failure check applies directed component damage; it is not a full mobile aiming/weapon-input acceptance test. Existing warning buffers already playing are not forcibly stopped by this change; pending execution is cancelled. Final listening/mixing, locomotion audio, art, campaign and mobile acceptance remain unfinished.


## Per-creature attack audio cancellation — 2026-12-12 00:38 UTC

Carry a stable session creature-instance owner string through Entity, GameCore and Audio into each active cue voice. On attack-window end, defeat or anchor neutralization, stop/disconnect only that owner's anticipation and execution voices. Preserve other owners, unowned environmental audio, physical contact tails and failure/defeat sounds. Use the same event handling for normal updates and death cue flushing. Buffer cache remains keyed by cue/kind so instances share immutable sample data. This supersedes the preceding Watcher limitation where already-playing warnings could continue after optics failure.

Validation: nine focused playback/Watcher audio cases pass, including ownership isolation, idempotent cancellation and failure-tail preservation. Browser Web Audio plays two spatially separated warnings, cancels the first at .2s, verifies nonzero sound before cancellation and effectively zero left-channel energy afterward while the second warning continues. All voices release. GameCore Watcher optics failure carries and cancels the matching owner, emits one failure sound and suppresses pending alarm execution without browser errors. Evidence: audio-playback-smoke.json and watcher-audio-game.json. These validate source lifecycle and integration, not finished listening/mixing or target-device latency. Remaining art, campaign, animation and full mobile acceptance work is still open.


## Residual discovery and release feedback — 2026-12-12 00:41 UTC

Add original synthesized manifestation breath, terminal discovery resonance and fading release. Emit anchor-revealed only when transitioning from hidden to revealed; continuous flame still refreshes the four-second reveal timer. Saved revealed anchors restore without a new event, and discovery may sound again after a genuine expiry/reveal cycle. Route reveal/release cues from the anchor world X rather than the apparition, preserving per-creature ownership and spatial attenuation. Discovery receives warning priority in the bounded voice pool.

Validation: seventeen focused combat/audio cases pass, including sustained flame, expiry/reveal, zero-power rejection, silent restoration, anchor position and neutralized silence. Actual GameCore interaction fixture holds flame attack on the terminal, then uses the chainsaw attack adapter: one discovery, manifestation still intact after flame, one release after anchor destruction, and cue pan matching terminal position in both cases. The same fixture confirms upward flame still grounds the Watcher. No browser errors. Evidence: anchor-interaction.json, watcher-interaction.json and refreshed screenshots. The unit run reports an existing multiple-Three-import warning; no test fails.

These are gameplay adapter and synthesis checks, not full touchscreen input, final listening/mix or production-asset acceptance. The roster's remaining model/material, animation, authored campaign and mobile requirements remain unfinished.


## Residual terminal visual states — 2026-12-12 00:43 UTC

Replace whole-cabinet reveal tint with a screen-only emission pulse. Fade the added emission during the final .8s of revelation, return to the ordinary dim screen when hidden and force zero screen emission after destruction. Advance a local visual clock without changing reveal timers or vulnerability. Share this screen treatment between LevelScene3D and the sprite renderer. Forward anchor visual state into fallback rendering and apply per-component damage there; previously anchor fallback omitted that state. The existing scene damage layer still chars the destroyed cabinet.

Validation: four anchor visual/audio tests pass, including unchanged cabinet materials, fade/restoration and extinguishing after damage. Browser renders hidden/revealed/destroyed terminals through both actual rendering paths, including reuse of the sprite root across states. Both report emission 0.3/1.575/0. Reviewed anchor-visual-states.png: dim ordinary screen, conspicuously brighter revealed screen and black destroyed screen are readable in both paths. Evidence: anchor-visual-states.json and tools/creature-lab/anchor-visual-smoke.mjs.

The comparison uses enlarged isolated models to inspect materials; it does not establish mobile-scale readability or complete production art acceptance. Final damage texture sets, campaign/mobile validation and the remaining creature requirements remain unfinished.


## Sprite fallback fade, damage isolation and GPU rig — 2026-12-12 00:45 UTC

Apply visual alpha during sprite composition with context save/restore; the fallback previously ignored manifestation fade strength. Reset prior component damage when a shared model root is rendered without damage state. Include opacity in shared frame keys and bypass shared frame caching for explicit per-instance poses or component damage. Extend the existing gameplay GPU-skinning selector to creature model names; authoring renderers remain on their existing path.

Validation: eight render/LOD/anchor cases pass. Browser renders every roster member through ModelSpriteRenderer and confirms all fifteen GPU rigs. It then alternates intact/destroyed/intact Display states on the shared root, verifies damage changes and complete color-buffer restoration, and measures Residual alpha at full/.25/zero/full: 1,256,597 / 315,400 / 0 / 1,256,597 summed alpha bytes. No browser errors. Reviewed sprite-state-check.png, which shows exposed Display internals and restored exterior plus the graded Residual fade. Evidence: sprite-state-check.json and tools/creature-lab/sprite-state-smoke.mjs.

This validates fallback correctness and GPU-rig activation, not an FPS improvement or target-device performance budget. Models/materials remain work in progress, and final production/campaign/mobile acceptance remains open.


## Mobile control scheme integration check — 2026-12-12 00:53 UTC

Add a real browser touch-event fixture for the creature lab at 390x844 portrait and 844x390 landscape, with mobile UA metadata and multi-touch emulation. Exercise the game's canvas touch listeners rather than directly setting virtual actions: hold right and B, add/release/re-add Select while the first two fingers remain down, release all inputs, test left/up/down, jump from settled ground and pause/resume via Start. Assert exactly the existing attack/jump/select/start buttons and chainsaw/flamethrower slots. No gameplay control implementation changed.

Initial harness runs exposed two test setup errors: touch viewport alone left Chromium's desktop UA metadata active; and CDP touchEnd takes the fingers being lifted, not the surviving touch list. A minimal browser event trace confirmed the latter. Correct the harness to lift only Select, and verify movement/attack remain held after that release. Do not report these as game defects.

Validation: all integration checks pass in both orientations; repeated Select returns to chainsaw without extra switches while held, A produces upward velocity -645 from ground, Start transitions pause then playing, and releasing fingers clears attack/movement. Six existing mobile layout tests pass. Reviewed mobile-controls-portrait.png and mobile-controls-landscape.png; all standard controls are visible. Detailed evidence: mobile-controls-game.json and tools/creature-lab/mobile-controls-smoke.mjs.

This establishes emulated touch input routing and control availability, not physical-phone ergonomics, sustained performance or combat completion against every creature. Screenshot FPS is not authoritative because simulation is manually advanced. Full production art, campaign encounters and per-creature mobile acceptance remain open.


## Watcher recessed optical bank — 2026-12-12 00:55 UTC

Replace the three simple camera boxes/solid luminous discs with one tapered molded bank, recessed front plate and three unequal annular lens barrels. Add dark coated glass behind the rims, separate small status emitters and LOD-dependent focus bands. Keep all camera-bank surfaces on the existing optics joint/component; preserve the lower stalk camera, ceiling rig and heat vulnerability. Use explicit sweep tangents for folded annular profiles.

Validation: nine Watcher geometry/motion/gait tests pass on the final geometry. Check glass recession, component/joint attachment, collision shape presence and strictly decreasing LOD triangle counts below 12,000 each. Reviewed front/quarter/side captures, including watcher-optics-front-quarter.png. Actual GameCore upward-flame interaction still overheats optics, releases the ceiling mount and grounds the Watcher with GPU rendering and no browser errors. Mesh AO/curvature and packed surface maps rebuilt; full paint-kit/model export completed without stale-bake warnings.

This is an intermediate asset improvement. Final chassis/leg detailing, unique weathering/damage materials, broader encounter work and full mobile/performance acceptance remain unfinished. Evidence: watcher-interaction.json, watcher-optics view captures and refreshed assets/creatures exports.


## Watcher contact shoe modeling — 2026-12-12 00:58 UTC

Replace each block pad with a continuous shaped rubber shoe, inset sole, two exposed steel contact rails and an upper retaining collar. Preserve the six existing pad joints and the .01 authored contact plane. No new controls, locomotion states or rig joints are introduced. The magnetic shoe is a visual explanation for its established authored ceiling attachment, not permission to traverse arbitrary ceilings.

Validation: ten distinct Watcher geometry/gait/motion tests pass. Sample shoe contact rails across locomotion at all three LODs, keeping planted minima within .004 model units of the contact plane and every rail above .006. Existing tripod support, foot leveling, release and collision checks pass. Reviewed underside and locomotion captures; refreshed watcher-gait-and-release.webm plus six animation-phase images. AO/curvature, packed surface maps and full model/paint-kit exports completed without stale-bake warnings.

This is still an intermediate model pass. Leg/chassis production detailing, final damage materials and campaign/mobile acceptance remain unfinished. Evidence: watcher-feet-underside.png, watcher-feet views and refreshed gait captures.


## Watcher joint housings and leg guard refinement — 2026-12-12 01:01 UTC

Replace simple link tapers and axle cylinders with narrower exposed ends, broadened guard shoulders, inset middles and stepped rotary bearing housings with dark separation bands. Keep each bearing on its existing hinge and retain service hoses within their corresponding segment, avoiding rigid pieces bridging independently moving joints. Preserve all pivot locations and the contact shoes.

An initial geometry pass exceeded the 12,000-triangle Watcher ceiling. Reduce small bearing cross-sections and cap guard cross-sections, preserving profile rings. Final counts: 11,544 / 9,280 / 6,078 triangles. Ten final geometry/gait/contact/heat-release tests pass. Reviewed front-quarter and underside views; refreshed gait/release recording and phase captures. Geometry AO/curvature, packed surfaces and full exports completed without stale-bake warnings.

These remain development assets. Chassis detailing, unique finished materials and damage textures, complete authored encounters and target-device acceptance remain unfinished. Evidence: refreshed watcher-feet view captures, watcher-gait-and-release.webm and exported Watcher assets.


## Watcher chassis closure and rear service grille — 2026-12-12 01:06 UTC

Cover the large open ends of the central housing using folded top and bottom profile rings while preserving the existing hub pivot and leg attachment perimeter. Replace the five independent front housing blocks with a recessed rear service grille and three slats. The tiny sweep endpoint rings are not a claim of topological watertightness. Core vulnerability rules remain unchanged; this does not yet provide a distinct opening mechanism for exposed-core presentation.

Validation: eleven focused Watcher tests pass, including ray coverage through the former upper/lower openings at every LOD, magnetic rail contact through the full gait, tripod support and heat release. Reviewed rear and underside captures; extended the inspection tool to retain the rear view. Triangle counts are 11,160 / 9,000 / 5,892. Mesh AO/curvature and packed surfaces rebuilt; all model/paint-kit exports completed without stale-bake warnings. These counts satisfy the existing Watcher test ceiling but still exceed the provisional 4k LOD2 target, which remains unresolved.

Final damage materials, exposed-core presentation, campaign encounters and target-device acceptance remain open. Evidence: watcher-feet-rear.png, watcher-feet-underside.png and refreshed Watcher exported assets.

Post-export GameCore interaction check also passes: held upward flame fails the optics, releases the ceiling mount and grounds the Watcher; GPU rendering remains active and no browser errors occur. Residual anchor reveal/release regression also passes. This is a gameplay-adapter fixture, not physical-mobile combat certification.


## Watcher distant geometry budget — 2026-12-12 01:08 UTC

Reduce LOD2 from 5,892 to 3,660 triangles (about 38%) by removing intermediate guard/bearing profile steps, small service hoses and shoe collars, and reducing rubber shoe profile rings. Preserve every joint, all six contact rail pairs, camera glass/rims, hub closures and the broad guard/shoe contours. LOD0 and LOD1 remain 11,160 and 9,000 triangles. The previously unresolved Watcher 4k LOD2 geometry target is now met; this is not a measured frame-time claim.

Validation: fifteen focused tests pass, including the tightened LOD2 budget, all Watcher gait/contact/ceiling tests and roster-wide render LOD joint/pose/full-detail collision preservation. Reviewed front-quarter and underside LOD2 captures with recognizably intact lenses, six articulated legs and rail soles. The inspection script now accepts WATCHER_LOD=2 and writes separate captures so full-detail evidence is preserved.

This changes distant geometry only; LOD0 mesh maps remain current. Final damage materials and exposed-core presentation, remaining roster budgets, authored encounters and physical-device performance/acceptance are still unfinished.

All model/paint-kit exports completed after the LOD revision without stale-bake warnings.


## Watcher exposed-core cover — 2026-12-12 01:11 UTC

Split the upper housing into a hinged cover and add an internal power assembly. Reuse the component-failure pose system: leg failure opens the cover over .3 seconds, saved failures restore open, repair closes it, and core failure extinguishes the shared emission. Preserve existing component vulnerability requirements. The added coreHatch joint has a restricted one-axis range and is retained across LODs. Counts: 11,496 / 9,224 / 3,786 triangles, maintaining the distant 4k ceiling.

Fix inspection viewer damage integration: it previously applied damage before draw, then ModelCanvasRenderer cleared that shading when no visual state was supplied. Pass component damage in the draw options so rendering and pose use the same state.

Validation: twenty-one distinct focused tests pass across housing/optics/contact, core exposure, damage poses, render LOD compatibility and Watcher gait/motion. Rays show the core covered while intact and unobstructed from above after failure at every LOD. Browser renders intact/exposed/defeated/restored states through the entity pose and shared renderer; open weights are 0/1/1/0, emission becomes zero on defeat and restores afterward. Reviewed comparison and actual inspection-lab captures. AO/curvature and packed surface maps rebuilt; all exports complete without stale-bake warnings.

Evidence: watcher-core-states.json, watcher-core-{intact,exposed,defeated,restored,lab}.png and watcher-core-inspection.mjs. The fixture sets component state directly, so it is not a complete player-input kill sequence or physical-mobile readability certification. Shared optical material emission still averages across failed optical/core faces; per-component emission isolation remains a presentation limitation. Finished damage textures, broader encounter acceptance and target-device performance remain unfinished.


## Independent component emission — 2026-12-12 01:12 UTC

Replace material-wide failure averaging with a per-vertex emission mask derived from each face's component. Compose the mask into the existing standard-material shader after emissive texture evaluation, preserving prior shader hooks and using a distinct program cache key. Keep the original material emission intensity, geometry groups and draw count. Failed component vertices receive zero emission; healthy and restored vertices receive one. Both shared render paths already call this damage helper.

Two focused unit cases pass for independent failure/restoration, shader wiring, unchanged material/draw structure and Residual anchor emission regression. Refreshed browser Watcher state captures verify dark failed optics alongside a lit core, then a dark core after defeat, and restoration. Reviewed exposed/defeated captures. This resolves the shared optical emission averaging limitation recorded in the preceding entry. Evidence: watcher-core-states.json and watcher-core state PNGs. No mesh or texture bake changes are required.

Final art/damage textures, campaign encounters and physical-device performance/acceptance remain unfinished.

Browser sprite regression also passes: all fifteen creatures render with GPU rigs, Display damage changes and fully restores shared color buffers, and Residual opacity remains correct at full/.25/zero/full. No browser errors. Evidence: sprite-state-check.json. This is rendering correctness, not a target-device frame-time result.


## Watcher combat reach and automatic low stance — 2026-12-12 01:17 UTC

Add a complete GameCore weapon-input fixture for the Watcher. Initial runs exposed a contact limitation: an ordinary sustained cut landed one hit but then missed the low legs once solid-body separation moved Rob outward. Approaching again did not overcome that separation. Explicit down-plus-attack successfully disabled the legs and then ordinary attack destroyed the core; this established a reachable authored stance rather than justification to enlarge hitboxes.

Give Watcher legs an authored cutHeight hint and let mechanical attack intent select its existing low stance when that component is exposed and intact. After leg failure, ordinary sustained cutting resumes for the core. Up/down input still overrides automatic height. Other creature components without a hint retain their existing stance selection. Preserve physical contact checks, collision, weapon power and component prerequisites.

Four focused mechanical-cut tests pass, including explicit direction blending, segment intersection, automatic leg selection and transition to core height. An initial optional-chain error when no machine was active was caught by the existing inactive-input cases and corrected before final validation. A browser process which had already loaded that old module failed as expected; the final fresh-browser rerun uses the corrected file.

The fixture grants invulnerability and positions Rob for each weapon phase, then uses attack/directional input through GameCore; it does not set component health or directly call damage. It therefore tests outgoing combat/contact transitions, not encounter difficulty, physical touch controls or full campaign acceptance.

Final fresh-browser run passes with no manual down input in the chainsaw phase: legs fail at frame 68 while core health remains 4, subsequent contact destroys the core, the hatch is fully open, and no browser errors occur. Reviewed watcher-defeated-game.png; detailed evidence is watcher-defeat-game.json and watcher-defeat-smoke.mjs. Full creature art, audiovisual polish, authored encounters and target-device acceptance remain unfinished.


## Watcher shutdown and supported resting pose — 2026-12-12 01:20 UTC

Replace generic body tilt and continued optical sway in defeat/post-defeat with a baked IK collapse. Lower the chassis .25 model units over .6 seconds, include a small .018 settling rebound and finish at one second. Keep all six feet on the same support plane while the leg linkages fold; level the pad rotations and hold a stationary final pose. Preserve the existing failure-driven core cover. The runtime plays baked tracks and does not run additional leg IK per frame.

A rendered review found the hanging stalk penetrating the floor despite the contact rails passing. Add .20 upward stalk retraction into the lowered housing and strengthen the shutdown test to require every vertex above the floor at 55 sampled frames for all LODs. Rail points also remain within .006–.014 of the authored plane. Confirm stable final/post-defeat transforms and unchanged exposed-core behavior. Thirteen distinct focused Watcher geometry, gait, motion, exposure and shutdown cases pass; the strengthened shutdown case passes on the final corrected pose.

Recorded watcher-shutdown.webm and six phase captures, then refreshed them after the stalk correction. Reviewed final recovery capture. These are inspection-animation captures, not complete gameplay or physical-phone acceptance recordings. Mesh/UV geometry is unchanged so existing surface bakes remain valid. Finished materials, campaign encounters and broader target-device acceptance remain open.

Final animation-bearing model/paint-kit exports completed after the stalk correction, without stale-bake warnings.


## Demolisher supported collapse and playback — 2026-12-12 01:23 UTC

Audit found the generic collapse pushed the lowest vertices from .02 to -1.77 model units and continued idle-like motion after defeat. Runtime additionally sampled the final 1.8-second frame immediately whenever the machine became grounded. Replace the clip with baked analytic leg folding: chassis lowers 1.10 units with a modest pitch/settle, feet remain planted, and the pendulum settles without continued rest-state sway. The collapse stays inside existing drive/knee/sole rotation limits.

Use a dedicated collapse clock so actuator failure plays the fall, phase changes do not reset it, and core destruction during collapse continues rather than restarting. Saved grounded machines restore at the settled pose. No component vulnerability, damage power or player controls change. This does not yet blend from an arbitrary interrupted attack pose; that transition still needs broader encounter review.

Thirteen distinct focused tests pass for gait, heavy attacks, articulated contact bounds, collapse and playback. The shutdown case samples every vertex and both sole contacts at 109 frames at all LODs, checks hinge limits and final/rest pose agreement. Runtime test applies actual actuator component hits, checks progressive visual time, destroys the exposed core through Entity.damage and verifies saved-state restoration. Correct an old movement fixture which placed its supposedly visible target at 500 outside the current 450 vision range: explicitly assert no movement there, then exercise blocked/clear movement at 350.

Recorded demolisher-shutdown.webm and six inspection phase captures; reviewed folded recovery pose. All animation-bearing model/paint-kit exports completed without stale-bake warnings. Surface bakes remain valid because geometry/UVs are unchanged. These are inspection recordings and targeted runtime tests, not full player-input/mobile acceptance. Core-exposure presentation, final materials, complete encounter validation and target-device performance remain open.


## Demolisher recessed core and hinged shields — 2026-12-12 01:27 UTC

Replace the stacked central housing blocks with a continuous cast counterweight, recessed perimeter, protected power cartridge, conductor ribs and two shield leaves. Add left/right shield pivots with restricted one-axis motion. Reuse failure weights to open both shields only after both support actuators fail; a single failed leg keeps the core covered. Existing vulnerability requirements and per-component emission failure remain authoritative.

Fifteen distinct focused cases pass across core exposure, damage poses, collapse, contact bounds and roster-wide LOD transform compatibility. Ray checks confirm painted shielding for intact/one-leg-failed states and visible cartridge emission surface with both legs failed, at every LOD. An initial helper argument misplaced a rib segment count into the bone argument; validation caught the missing joint binding and the call was corrected before the final passes.

Initial LOD2 reached 4,124 triangles. Reduce distant counterweight/bay cross-sections and omit the tiny conductor ribs, retaining doors, cartridge and pivots. Final counts: 8,080 / 5,912 / 3,968. Tighten the core test to enforce the 4k distant ceiling; final exposure/collapse tests pass. Reviewed full-detail and LOD2 collapsed exposure captures, and refreshed both shutdown recordings. Rebuilt Demolisher AO/curvature and packed maps; final exports completed without stale-bake warnings after the distant-detail change.

Evidence: demolisher-defeat-recovery.png, demolisher-lod2-defeat-recovery.png and both shutdown WebM captures. These are inspection-state checks, not complete weapon-input/mobile acceptance. Final unique materials/damage textures, arbitrary interrupted-pose blending, authored campaign encounters and target-device validation remain unfinished.


## Demolisher complete outgoing-combat sequence — 2026-12-12 01:35 UTC

Add demolisher-defeat-smoke.mjs using GameCore held attack and approach input. It starts from the lab's intact dormant machine, waits for its attacks, damages the actuators during recovery, follows the collapse and destroys the core. The fixture never directly changes component health or calls damage; a wrapper records changes made by the normal attack path. Assert every damaging actuator hit occurs during recovery and core hits begin only after both actuator failures.

An initial synchronous simulation advanced before the asynchronously loaded saw attachment supplied a contact segment. Correct the harness to wait for a real native saw segment before simulation. This was a fixture setup failure, not evidence that ordinary runtime combat cannot damage the machine. Final normal and recorded runs both pass: fourteen .75-damage actuator contacts (seven per side, with final clamping), then eight core contacts, settled collapseTime 1.8, no browser errors.

RECORD_CREATURE=1 produces a silent gameplay WebM using explicit canvas frame requests. Initial seeking over the local server returned repeated early frames, so the preview alone could not establish whether recording or seeking was faulty. Add inspect-recording.mjs: load the complete WebM into a blob, display/play it, inspect decoded video frame timestamps and require different hashes near the beginning/end. Final recording is 1100x750, 66.48 seconds; verified distinct decoded frames at 1.238 and 66.121 seconds and reviewed the final collapsed machine in-game. The earlier claim of a frozen capture was too strong: the local HTTP seeking path itself reproduced the repeated-frame problem.

Evidence: demolisher-defeat-game.json, demolisher-defeat-game.webm, demolisher-defeated-game.png, demolisher-defeat-game-recording.json and decoded frame PNGs. Rob is invulnerable and initially positioned beside the machine. The simulation is manually stepped, capture is software-rendered and silent; neither displayed FPS nor video wall time establishes game speed, target-device performance, audio quality or encounter difficulty. Full mobile/campaign acceptance and production art remain unfinished.


## Facing-aware mechanical stance selection — 2026-12-12 01:37 UTC

Replace first-match enemy-list selection with the nearest eligible forward machine surface. Ignore dead, neutralized, intangible, out-of-range and fully-behind machines; retain machines whose physical bounds straddle Rob. Rank surface distance with center distance as a tie-breaker, without mutating the enemy list. Existing directional overrides and authored contact-height hints remain unchanged. This changes stance choice, not damage reach or hitbox size.

Six focused mechanical-cut tests pass. Exercise reversed list order, facing changes, wide chassis surface reach, behind-only groups, invalid targets and a grounded Watcher behind Rob while another machine stands ahead. Existing directional crossfade, contact-segment and exposed-leg/core transition cases pass. This is not a line-of-sight selector: obstacle rejection remains in the actual weapon contact path.


## Weapon contact and mixed-encounter regression — 2026-12-12 01:41 UTC

Strengthen watcher-defeat-smoke.mjs to wait for the asynchronously loaded native chainsaw attachment and observe actual damage calls without injecting damage. The GameCore held-input run passes: six low-cut leg contacts, then six sustained-height core contacts; every core contact follows leg failure. Flame overload still grounds the Watcher, the hatch opens, the creature is neutralized, and browser errors remain empty. Evidence: watcher-defeat-game.json and watcher-defeated-game.png.

Add mixed-stance-smoke.mjs to exercise GameCore input routing with a grounded Watcher behind Rob and an Employee ahead. Both enemy insertion orders and both facing directions pass: sustained cut toward Employee, low cut toward Watcher. Six focused unit cases also pass. Evidence: mixed-stance-game.json. The mixed fixture freezes enemy AI and disables their solid bodies to isolate input/stance routing; it does not prove encounter difficulty, collision clearance or full mixed AI behavior. The Watcher defeat fixture retains ordinary collision and attack damage but uses invulnerable Rob. These are desktop CDP checks, not physical mobile acceptance.


## Demolisher interrupted-pose collapse — 2026-12-12 01:45 UTC

Capture the current visual pose before the second actuator failure cancels the attack, then blend into the collapse over its .9-second falling phase. Preserve the independently blended core shields. Evaluate only authored sole geometry during interpolation and lift the chassis when necessary to prevent a foot corner penetrating the floor. Core destruction does not restart the transition; returning to an ungrounded state clears the capture for a later failure. Saved grounded creatures retain the settled pose. This runtime transition requires no mesh or texture re-export.

An initial .3-second blend passed floor checks but visual inspection showed the machine standing up between a deep overhead bow and its collapse. Extend the blend to the full falling phase and recapture. Reviewed demolisher-collapse-transition.png (before failure, 0, .15, .3, .9 and 1.8 seconds). Three shutdown cases pass, including twelve interrupted source poses across locomotion, damaged locomotion and every attack, full-mesh floor checks through transition, source rotation continuity, repair/restart behavior, actual damage-path capture and existing all-LOD final-collapse hinge/contact tests. Full GameCore held-input defeat regression passes again: fourteen actuator hits during recovery followed by eight core hits, no browser errors.

The contact sheet is a controlled inspection fixture, not campaign gameplay or target-device performance proof. Transition foot correction is upward-only; horizontal foot slide and physical momentum fidelity still need further animation review. No roster completion claim.


## Employee accessible wheel cutting — 2026-12-12 01:47 UTC

Add employee-defeat-smoke.mjs using real GameCore held attack and approach input with native saw attachment readiness. Initial run exposed a reach problem: a single incidental wheel hit followed by no further damage despite continued contact attempts. The default sustained cutting stance stayed too high. Author a .35 contact-height hint on intact Employee wheels, using the existing automatic mechanical intent selection. Wheel failure returns ordinary held attack to sustained power-assembly height; explicit up/down remain available. Damage volumes and health are unchanged.

Seven mechanical-cut tests pass. Actual game regression now yields four low wheel contacts, then six sustained power contacts, ending neutralized with no browser errors. Evidence: employee-defeat-game.json and employee-defeated-game.png. Change the mixed-stance fixture from Employee to Loader as the forward machine, because Employee now correctly also requests low cutting while its wheels remain intact. All four facing/order combinations pass. This preserves the regression distinction between low and sustained targets instead of keeping an obsolete Employee expectation.

The full-combat fixture uses invulnerable Rob and initial positioning; it proves weapon contact and defeat order, not encounter balance, mobile performance or production art completion.

Recorded Employee defeat also passes. employee-defeat-game.webm is silent 1100x750, duration 18.37 seconds. inspect-recording.mjs loads the complete video into a blob and verifies different decoded frames at 1.337 and 17.899 seconds; evidence in employee-defeat-game-recording.json and its frame PNGs. Capture wall-time and displayed FPS do not measure simulation speed or device performance.


## Settled creature placement persistence — 2026-12-12 01:51 UTC

Persist finite position and facing for grounded or neutralized physical creatures. Restore that placement before ceiling-path setup, so an overheated Watcher does not return to its authored mount on reload. Active enemies keep authored spawn placement; repaired actors do not carry stale placement into a later snapshot. Old saves lacking placement remain compatible. Snapshot restoration rejects non-finite or excessive coordinates.

Capture live actor snapshots when archiving an area/save, because a component-damage callback can run before gravity finishes the fall. Stamp spawned actors with their progress scope and refresh only actors belonging to the outgoing scope; old actors surviving successive applyWorldData calls cannot overwrite the incoming area. Preserve existing scoped component, cargo and structure storage. Correct saved neutralized manifestations so grounded status cannot accidentally enable gravity or solidity for them.

Twenty focused tests pass across progress, actor restoration, cargo and damage poses. GameCore area-away/back regression passes: Watcher at (1424, 652.1333), facing -1, returns at identical coordinates/facing with optics disabled and hang=0; the other area has intact optics and browser errors are empty. Evidence: creature-placement-persistence.json, produced by placement-persistence-smoke.mjs. This fixture applies optics damage programmatically, then uses ordinary game gravity and real applyWorldData/resetRun transitions; it is persistence evidence, not another weapon-combat acceptance run. Arbitrary active enemy migration, authored campaign encounter coverage and target-mobile acceptance remain unfinished.


## Restored placement against current terrain — 2026-12-12 01:53 UTC

Extract creaturePositionClear into CreaturePlacement.js and share its one-pixel-inset body check between ordinary creature movement and saved-position validation. Reject non-finite dimensions/coordinates, positions outside world bounds and current enemy-solid tiles. If a saved placement is blocked, return to the authored spawn and discard that placement without restoring health, limbs or a ceiling attachment. Ordinary unsaved spawns retain existing behavior.

Eleven placement/progress tests pass, including floor tolerance, walls, bounds, damage retention and scope isolation. Extend placement-persistence-smoke.mjs to reload the same area after inserting a wall at the saved Watcher position. Normal reload keeps (1424, 652.1333); changed-terrain reload falls back to authored (1424, 464), optics remain failed, stale placement is removed, browser errors remain empty. Syntax check passes. Evidence: creature-placement-persistence.json. The fallback does not search for an alternate navigable location; authored spawn validity remains a level-authoring responsibility.


## Extinguisher reachable drive cutting — 2026-12-12 01:54 UTC

Add extinguisher-defeat-smoke.mjs using native attachment readiness, real held attack and approach input, and observed damage events. Initial run hit the drive once, severed the nozzle, then could not continue damaging the lower joints from the ordinary sustained stance. Add a .35 cut-height hint to intact drive joints, using the established intent path; explicit upward/downward input remains authoritative. Once joints fail, return to sustained-height cutting for the nozzle/core. No health, resistance or collision-volume changes.

Eight mechanical-cut cases pass, including intact/failed nozzle states, explicit upward override and joint-to-core transition. Actual GameCore regression passes with six low-cut joint contacts, six sustained nozzle contacts and seven sustained core contacts, neutralized end state and no browser errors. Core damage follows joint failure. Evidence: extinguisher-defeat-game.json and extinguisher-defeated-game.png. Reviewed the final game image. Invulnerability, initial positioning and held approach are fixture conveniences; this does not establish encounter difficulty, damage-to-player balance, all alternate routes, physical mobile performance or production art acceptance.

Recorded run also passes. extinguisher-defeat-game.webm is silent 1100x750, 25.21 seconds; blob-loaded decoded frames at 1.353 and 24.907 seconds have distinct hashes (extinguisher-defeat-game-recording.json). Recording wall time and displayed FPS are not device-performance or simulation-speed measurements.


## Conduit coupling reach and contextual downward cut — 2026-12-12 02:00 UTC

Add Conduit combat regression using ordinary attack/movement/jump inputs and native saw contact. A straight approach with the prior sustained stance made one incidental front-link hit, then missed. Add low contact-height hints for both links and the protected control assembly. Move fixture starting position outside the full body bounds. Low cutting then severs the front link, but the test must reposition to the rear; it now jumps around the segmented body using existing jump input.

The next real gap appeared after both links failed: standing on the body left the low cut pointing forward over its core. Add a blended mechanicalDownwardWeight for a grounded player above the selected machine, using the existing low-cut stance with a downward saw pitch. Propagate the weight through native visual and contact-sampling paths so rendered saw and damaging segment agree. Explicit upward aim overrides the context. Preserve ordinary low stance when standing beside the machine; no new button, input combination or hitbox enlargement.

Ten mechanical-cut cases and four relevant rig cases pass (fourteen distinct focused cases), covering both facings, smooth wrist movement, planted feet, input override and reset. Recorded full game sequence passes with four front-link hits, four rear-link hits, seven control hits, and control damage after both link failures. Final driver changes orientation through movement input; it does not teleport between components or set facing mid-fight. Invulnerable Rob and initial placement remain fixture conveniences.

Evidence: conduit-defeat-game.json, conduit-defeated-game.png and silent conduit-defeat-game.webm. Expanded recording inspection to capture quarter/mid/three-quarter frames in addition to start/end. Blob decoding verifies changing frames: duration20.69s, 1100x750; reviewed mid-jump and downward cutting frames. Wall time and displayed FPS are not performance or simulation-speed measurements. This verifies one playable defeat route, not encounter balance, all alternate approaches, target-mobile acceptance or final creature artwork.


## Display weapon sequence and proximity activation — 2026-12-12 02:03 UTC

Add display-combat-smoke.mjs as an outgoing weapon-input check, separate from the older direct-damage shutdown fixture. Begin outside the full body bounds, hold flamethrower attack, issue one nextWeapon/Select input after exterior failure, approach with held chainsaw and observe actual component damage. Normal and recorded runs pass: four flame contacts remove exterior, then six saw contacts destroy joints. Core contacts occur only after shell failure. Carry, DDT, shoulder throw and lift-split are rejected with cannot-lift; no incompatible finisher plays.

Fix quiet Display ambush activation: proximity previously compared only horizontal distance and ignored visibility, waking it through walls or from another floor. Require visible contact within 65 pixels in two dimensions. Chainsaw noise and direct disturbance still activate through their separate paths. Two focused tests cover occlusion, vertical separation, near visible approach and preserved noise/damage wakeup. Existing actual GameCore activation check passes: far stays dormant without turning, near enters activation with no attack window.

Evidence: display-combat-defeat-game.json, display-combat-defeated-game.png, display-activation-game.json and silent display-combat-defeat-game.webm. Blob decode verifies 7.73s, 1100x750, different start/end and three intermediate frames. Reviewed flame contact, chainsaw contact and final collapsed frame. Recording precedes the quiet-proximity-only correction; final activation regression validates that correction. Rob is invulnerable and initially positioned by the fixture. These results do not establish encounter difficulty, all finisher variants, target-device performance or final production art acceptance.


## Scroller outgoing combat and damaged tracking audit — 2026-12-12 02:05 UTC

Add scroller-combat-smoke.mjs using held flame, one nextWeapon/Select press and held saw with approach input from outside the body bounds. Normal run passes: five flame contacts disable the screen, then six chainsaw contacts destroy the body, with no browser errors. No gameplay correction was needed for this route. Add scrollerTracking.test.js: screen failure reduces vision range from450 to55, cancels an active disorientation pulse and prevents renewed screen attacks while retaining close lunge/grab and noise investigation. Both cases pass.

The same audit identifies a substantive unfinished requirement: Scroller compatible humanoid finishers are not yet available. Runtime eligibility reports missing-socket for carry/DDT/shoulder-throw/lift-split. CreatureModels currently provides component sockets rather than authored humanoid interaction bindings; combatEnemyKind only recognizes legacy husk/husk-fast/couchrobot references; tryFinisher requires health<=1 while creature live health currently has a minimum2. Paired reaction/death clip adaptation and damage persistence also need a creature-aware path. Merely adding socket names or aliasing the Scroller to a husk would not satisfy compatibility and would risk replacing its mesh/death behavior. Keep fail-closed behavior until these adapters and paired poses are implemented and visually validated.

This is evidence of a working basic defeat route and an explicit integration gap, not completed Scroller acceptance.

Recorded Scroller run confirms one Select switch and tracking450→55. Silent scroller-combat-defeat-game.webm decodes at1100x750, duration10.17s, with five distinct inspected frames. Evidence: scroller-combat-defeat-game.json, scroller-combat-defeat-game-recording.json and frame PNGs. Invulnerability and initial positioning are fixture conveniences; video wall time and HUD FPS are not performance measurements.


## Creature-aware finisher impact foundation — 2026-12-12 02:08 UTC

Add CreatureFinisherImpact.js for the component-state side of paired combat. Read actual exposed humanoid core health rather than the generic live-enemy health floor. Require an explicit per-rig validatedFinishers allowlist, normal physical eligibility, a single exposed core at <=1 health, cuttable resistance and a core contact volume. Apply the final hit through CreatureEntity.damage so component failure, restraint release, neutralization, visual state and persistence use the existing creature path. Do not create a legacy husk replacement/death mesh.

Wire the helper into CombatRuntime impact handling with exactly-once rewards and rejection/cancellation when the creature impact is no longer valid. Selection reads creature core health; FinisherEligibility additionally requires validated choreography after socket checks. Legacy husk and couch paths remain on their existing death behavior. Scroller production rigs declare no validated clips yet, so this change deliberately does not enable new finishers: rig/socket binding, model-kind adaptation, paired reaction clips, launch/death motion and visual clearance validation remain required.

Seventy tests pass across combatFinishers, creatureCombat and creatureFinisherImpact. Include all sixteen legacy moves at30/60/144Hz, synthetic validated-creature impact, exactly one reward, original model retention, saved core defeat, repeated-hit rejection, missing/unsupported sockets/choreography, healthy/protected targets and invalid impact cancellation. Synthetic socket/allowlist declarations in tests are adapter fixtures and are not evidence of authored or validated Scroller art. No new in-game finisher visual acceptance claimed.


## Scroller anatomical interaction bindings — 2026-12-12 02:11 UTC

Add ScrollerSockets.js with authored head, neck, chest, abdomen, pelvis, primary shoulder and left/right shoulder contacts. Convert model-space sculpt locations into actual joint-local bindings. Head/neck follow the head articulation; torso contacts follow the body; shoulders follow their arm pivots. Preserve existing screen/body component sockets and keep validatedFinishers empty: anatomical contact locations alone do not certify paired choreography.

Two focused tests pass across every LOD and idle/locomotion/grab/screen-attack samples, checking finite transforms, contact points inside corresponding body proxies, matching animated positions across detail levels, head/torso motion separation and continued unsupported-choreography rejection. Captured front, quarter and side lab rig inspections through scroller-sockets-inspection.mjs; reviewed quarter view. Socket markers follow anatomy, although coincident shoulder alias labels overlap in the existing generic inspector.

Re-exported development paint kits without stale-map warnings. Opened scroller-lod0.zip and verified both mesh.json and textured-mesh.json contain all anatomical sockets and an empty validatedFinishers array. Geometry and UVs were unchanged, so no mesh-map rebake was required. Evidence: scroller-sockets-front/quarter/side.png and the updated Scroller paint kit. Paired reactions, contact clearance, launch/death adaptation and live finisher enabling remain unfinished.


## Native boot contact audit and grounded approach planner — 2026-12-12 02:16 UTC

Extract a shared current-pose native contact rig from weapon muzzle sampling and add nativeBodyPoint/getBuiltInActorBodyPoint. Body contacts use the loaded real Rob skeleton and the same world-pixel convention as native weapon contacts. Missing bones/assets, malformed local points or invalid visual dimensions return null; no estimated contact fallback. Existing Employee full weapon defeat regression still passes after the shared sampler change.

Add scroller-boot-contact-smoke.mjs. Applying the legacy boot target trajectory to the Scroller yields an84.94px foot-joint/abdomen gap at .23s, because the legacy target has already risen69.7px. A grounded Scroller abdomen differs in height by only.404px. Add CreatureBootContact.js to plan a bounded horizontal Rob approach (max24px, max3px vertical mismatch) without moving/lifting the target. The caller must still validate obstacle clearance. Smooth approach rejects behind, distant, wrong-height and invalid points.

Two planner tests pass. Actual native-rig browser audit verifies both facings, knee-lift-to-extension movement, mirrored contact coordinates, null invalid contacts and grounded impact alignment. An11.724px approach gives.4035px residual point distance for both facings, with target Y unchanged. Evidence: scroller-boot-contact-audit.json. These are contact-point measurements, not full sole-surface, body-clearance or synchronized-animation acceptance. The planner is not yet wired to live Scroller finisher selection; paired reaction, release/launch, path clearance and rendered inspection remain required. Production validatedFinishers stays empty.


## Boot approach world clearance — 2026-12-12 02:43 UTC

Complete the pending path validator and add creatureBootWorldPathClear, a GameCore-shaped adapter using the real World.isSolid semantics. Sample at most one pixel apart throughout the bounded approach. Check every overlapped body tile, rather than only four corners, and reject world boundaries, hazards, crates and living solid enemies. Require static floor support across the inset footprint at every sample; one-way floors provide support but do not obstruct the body. Dynamic platforms without tile support conservatively reject until a moving-platform trajectory is implemented. Neither actor is repositioned by validation.

Six focused Node tests pass: both facings, smooth bounded approach, invalid input, narrow intermediate obstacles/support gaps, actual World tile collision including a mid-body wall missed by corner-only checks, one-way floor, hazardous floor, ledge, crate, solid enemy, absent static support and bounds. The initial World test used the wrong named import; corrected to its default export and reran successfully. CDP9235 is unavailable this turn, so no browser visual or physical-device validation is claimed. The server was restarted on8000 and HTTP checked separately.

This helper is not yet connected to live finisher selection. Scroller paired reaction, grounded contact/release trajectory, launch/death behavior and rendered clearance validation remain required; validatedFinishers remains empty. No asset production completion claimed.


## Scroller full collapse — 2026-12-12 02:46 UTC

Inspection found that the initial generic animation pass targets absent joint names, but animateRoster subsequently binds the actual Scroller body/limbs. Therefore the problem was not a completely unbound defeat clip: it was a shallow generic lean/drop and continued sinusoidal head/limb movement in post-defeat. Replace both with ScrollerDefeat.js: knee buckle, backward rotation, asymmetric bent knees, restrained arm spread, head settling and a stable horizontal resting pose. Correct the body height from skinned vertex floor bounds at each baked sample. Extend the Scroller whole-body pivot backward limit to the same -1.65 radians as Display; this rotates the entire skeleton for a fall and does not loosen knee or elbow hinges.

Ten focused Node tests pass across scrollerDefeat, scrollerSockets and creatureBootContact. Sample the fall at121 times per LOD including interpolated times, ensure finite vertices and floor tolerance, compare settled defeat to post-defeat at multiple times, verify ordinary component damage enters the clip and saved neutralized actors resume at1.8 seconds with solidity off. Initial tests exposed the restrictive body pivot and an incorrectly passed constructor fixture; corrected both and reran. Anatomical sockets and existing boot path checks remain passing.

No live Scroller paired finisher enabled. Entry from an interrupted attack may still snap into the authored fall start; capture/blending and visual validation remain required. No browser screenshot, mobile validation or performance result claimed this turn. Geometry and UV layout are unchanged; animation exports are being refreshed without rebaking maps.

Export completed for all15 development paint kits without stale-map warnings. Opened Scroller ZIP and checked mesh.json and textured-mesh.json: defeat final body quaternion/position match post-defeat, with the horizontal -90-degree fall present and validatedFinishers still empty. The animation lab endpoint responds HTTP200; this is availability evidence, not rendered inspection.


## Scroller lethal interruption transition — 2026-12-12 02:48 UTC

Add ScrollerCollapsePose.js and connect it to CreatureEntity damage/rendering. Capture the actual pre-hit pose before core damage resets the attack state, but retain it only when the creature is neutralized. At time zero preserve that pose exactly; blend all joint transforms toward the running authored collapse over .9 seconds. Correct intermediate skinned mesh floor penetration by lifting the body pivot. Cache that result per animation time so component queries and rendering do not repeat full mesh evaluation at the same instant. After the blend use the normal defeat animation. Do not serialize transient captured poses; saved corpses still load at the final settled1.8-second pose.

Twelve focused tests pass across scrollerCollapsePose, scrollerDefeat, creatureFinisherImpact, scrollerSockets and scrollerTracking. Exercise idle, two lunge phases, grab and screen-attack interruptions; compare impact pose exactly, sample each transition at60Hz for floor penetration and frame displacement under.12 model units, verify stable final pose and unchanged actor coordinates. Check nonlethal damage does not start the transition, same-time pose cache reuse, saved corpse restoration, component-aware exactly-once finisher damage, socket placement and disabled-screen tracking. These numerical checks establish continuity and floor behavior, not visual acceptance or target-device performance.

Runtime-only change; previous authored animation/paint-kit exports remain current. Full-mesh correction costs during the first.9 seconds need measurement on target mobile hardware; no performance claim. Browser visual review remains outstanding, as do kick-specific reaction/launch integration and the empty validatedFinishers allowlist. All15 creature production acceptance remains incomplete.


## Scroller rendered collapse inspection — 2026-12-12 02:52 UTC

Restored local CDP9235 using the existing ticklemonster Alpine browser root, with all browser profile/tmp writes bound to the writable Termux temp directory. SwiftShader could not create WebGL; stopped that specific browser and used Xvfb99/Mesa with ANGLE GL, which renders the lab successfully. Added scroller-collapse-inspection.mjs, capturing start, buckle, mid-fall, side resting and quarter resting views through the actual lab renderer.

Reviewed the first side and mid-fall captures. Found both forearms remained raised after landing, an issue not detected by previous floor tests. Updated ScrollerDefeat to relax the upper arms and elbow hinges over the latter part of the fall and spread shoulders outward. Reviewed regenerated side and quarter resting views: hands now rest beside the torso, without the previous upright-arm silhouette. Retained floor correction. Added hand-height and lateral-position assertions at every LOD. Four defeat/transition tests pass after this correction.

Artifacts: scroller-collapse-start.png, -buckle.png, -fall.png, -settled-side.png, -settled-quarter.png. These establish rendered pose inspection, not a finished material/art review, synchronized kick interaction, physical-mobile acceptance, or real-time performance. Starting full input-driven combat recording and animation export refresh separately.

Full input-driven scroller-combat-smoke completed after the visual fix: five flame contacts disabled the screen, one Select switch, six chainsaw body contacts defeated it, tracking changed450→55, no paired finishers selected, browser errors empty. Captured a silent31.986-second1100x750 WebM; decoded five distinct frames using the blob video inspector, including start1.147 and final31.986. Reviewed final gameplay screenshot and late recording frame; corpse lies on the floor with arms down. Fixture uses invulnerable Rob and manually stepped updates, so HUD FPS and recording duration are not real-time performance or difficulty evidence. Files: scroller-combat-defeat-game.webm/json, scroller-combat-defeated-game.png and decoded recording frames/report.

All15 paint-kit exports completed without stale-map warnings. Opened both Scroller mesh exports and verified the updated relaxed elbow track; validatedFinishers remains empty. No geometry/map rebake was needed.


## Scroller paired grounded boot — 2026-12-12 02:59 UTC

Connect CreatureBootRuntime to CombatRuntime and CreatureEntity. Use native Rob foot sampling at the exact .23-second event and the actual Scroller abdomen socket to plan a bounded, supported approach. Recheck clearance before each pre-impact tick, retain the target position/pose until impact, and require <=3px actual point separation before component-aware lethal damage. Preserve the creature model and collapse. Add a140px/s exponentially decaying grounded knockback with <=1px path steps, stopping on walls or absent floor support; persist its settled position. No airborne launch or ledge fall is claimed.

Select the creature path separately from legacy model kinds and custom death handling, restricting it to Scroller boot. GameCore attack candidate selection now reads actual exposed creature core health rather than the generic minimum live health2. Require a facing opponent, no active creature attack, idle/recovery/stagger state, normal anatomy/socket eligibility, exposed core <=1health and supported clearance. Other15 Rob finishers remain unapproved for this rig; all16 existing legacy finishers remain intact.

61 focused tests pass: all legacy finisher timing/rewards/releases at30/60/144Hz, creature impact/persistence, sockets, and grounded knockback direction/deceleration, wall/ledge stops, missing context and unvalidated-rig rejection. Added scroller-boot-paired-smoke.mjs and inspected actual-renderer impact screenshots for both directions. Both starts succeed, preserve target X/Y until contact, kill at impact and settle after27.791px signed knockback. Approach±11.724px, vertical point error.404px, browser errors empty. Initial fixture copied the inspection model and caused duplicate LOD registration; corrected the fixture to use its existing model. After initial review, enabled only boot in production validatedFinishers and reran the paired fixture against that production approval successfully.

Exported all15 paint kits without stale-map warnings. Runtime/animation validation does not complete Scroller art, audio, mobile or campaign acceptance. Full normal-input combat regression is running separately. Evidence: scroller-boot-paired-audit.json and scroller-boot-paired-{facing}-{20,23,110}.png. Initial screenshots sampled manually stepped paired combat, not real-time performance or physical-mobile input.

Normal held-input flame→Select→chainsaw regression completed with both components destroyed, one switch, tracking450→55 and no browser errors. It selected ordinary chainsaw hits rather than boot at the encounter's closer spacing; rejecting an unreachable contact is expected. This unrecorded rerun updates the JSON/screenshot; the previously recorded WebM predates boot enabling. Verified both exported Scroller mesh documents now approve exactly ['boot']. A final paired fixture pass uses GameCore.handleAttack, rather than directly invoking tryFinisher, to verify attack routing at the validated spacing.
The final GameCore.handleAttack fixture passed in both facings with the same contact, grounded hold, lethal damage and27.791px settling results; browser errors remained empty. No fixture-local model approval override remains.


## Excavator mechanical shutdown — 2026-12-12 03:04 UTC

Replace generic tilted defeat/post-defeat poses with ExcavatorShutdown.js. Lower the level chassis .14 model units through the four articulated struts. Solve foot targets against actual pad-surface height rather than assuming the foot joint is the contact plane; lower the boom until the bucket reaches the floor. Blend the boom descent through1.4 seconds and retain an identical still resting pose in post-defeat. Existing landing clips remain separate.

Six distinct focused checks pass across excavatorLanding and excavatorShutdown, including121 times across all three LODs, finite supported pad heights, full-mesh floor clearance, settled bucket contact, final-pose stability, landing behavior, component defeat and saved neutralized wreck restoration. Generation plus tests takes roughly16–19 seconds in this environment; this is not gameplay frame timing, and model/animation preparation cost remains a performance issue to measure and optimize before mobile acceptance.

Added excavator-shutdown-inspection.mjs and captured five stages/views through the actual lab renderer. Reviewed side start and quarter settled images: machine lowers without rolling the chassis, bucket teeth settle at the grid and pads remain supported. These are animation inspections, not final art acceptance; industrial geometry/material polish and full combat validation remain unfinished. No geometry or UV changes; exporting refreshed animation tracks. Started excavator-defeat-smoke.mjs to probe the normal chainsaw route separately.

All15 development paint-kit exports completed without stale-map warnings. First normal-input Excavator probe disabled only the arm; added drive cutHeight .35 so recovery exposes a reachable low cut. Eleven mechanical-cut tests pass, including the new drive-failure transition back to sustained cutting. Second probe disabled drive and arm in the proper vulnerable phases but could not reach the core from the bucket side (no browser errors). Updated the fixture to use ordinary jump/right inputs to mount the disabled chassis for a downward cut; this traversal probe is still running. No whole-body hit-radius enlargement or collision bypass was introduced.
The traversal probe passed: seven drive hits, seven total arm hits, then seven core hits after both prerequisite failures; final state defeated/grounded and browser errors empty. Jump/right inputs reached the exposed core using the existing downward stance. Captured excavator-defeated-game.png and events in excavator-defeat-game.json. This fixture grants Rob invulnerability and manually steps time; it verifies reachability and component ordering, not combat balance or real-time performance. No new gameplay button was added. Recording this full route remains outstanding.
Reviewed the final gameplay screenshot: Rob overlaps the chassis after the wreck becomes non-solid and he drops to ground level. This is a remaining post-defeat collision/clearance issue, not accepted presentation. Preserve it as an outstanding fix before Excavator completion; the successful damage route alone does not establish correct wreck interaction.


## Excavator persistent wreck collision — 2026-12-12 03:08 UTC

Add CreatureWreckCollision.js with an explicit Excavator-only solid core policy. CreatureEntity exposes isDeadCollidable and collision-zone queries to the existing GameCore swept-zone solver. Core collision follows the shutdown pose, including chassis descent. Do not reuse the entire living actor bounds (which encompass the boom and empty leg gaps). No wreck damage zones, revival, new player control or collision rewrite. Other creatures return no new solid zones. Saved neutralized Excavators derive the same solid core at their settled pose.

Two focused tests pass: animated core collider drops with the chassis, bounds are narrower than living actor bounds, queried damage/hurt zones remain empty, saved/restored core solids match, and live/unsupported/intangible actors remain unaffected. Full unrecorded normal-input defeat regression passes with21 component contacts in the established prerequisite order and no browser errors. Final Rob Y is586.770 instead of the previous ground-level654.6; reviewed screenshot now shows Rob supported on top of the chassis rather than intersecting it.

Extended excavator-defeat-smoke to assert nonoverlap, grounded state and feet within2px of the wreck top. A recorded run with those stronger assertions is in progress. Runtime-only collision change; prior mesh/map exports remain current. No mobile, balance or performance acceptance claimed.

The recorded run completed the kill and captured nonoverlapping support, but its stronger grounded assertion failed: player feet were.833px above the unpadded core and onGround was false. Existing zone padding/separation can leave a resting gap on alternating frames. Added maintainCreatureWreckSupport after dead-zone collision resolution: recognize <=1.5px of supported gap with horizontal overlap and nonnegative vertical velocity, set grounded and clear downward velocity; upward jumps and genuinely unsupported feet remain unaffected. Three focused wreck tests pass, including boundary gaps, jump exclusion and absent support. A new unrecorded full combat run is verifying the corrected grounded flag. The recorded WebM predates this final support-state correction and must not be described as evidence for that flag.
Final unrecorded full combat run passed all strengthened assertions: core destroyed only after drive and arm; nonoverlap false flag remains false, playerFeet603.770 versus core top604.604, onGround true, browser errors empty. The corrected runtime therefore preserves both visual support and the grounded control state. Refreshed screenshot/JSON reflect this final pass; a new recording and physical-device verification remain outstanding.


## Excavator wreck traversal — 2026-12-12 03:12 UTC

Added excavator-wreck-traversal-smoke.mjs against actual GameCore. This is a traversal fixture: directly defeat an Excavator, place Rob above its solid core once at the beginning of each case, and then use normal jump/left/right input with game updates. Test fresh and saved/restored wrecks in both exit directions. Do not reposition Rob during the jump, landing or walk-off sequence.

All four browser cases pass: initial support true, jump rise144.083px, landing height within.417px of starting support, successful walk-off, grounded feet671.704 near floor672 and no chassis overlap. Browser errors empty. Evidence: artifacts/creature-lab/excavator-wreck-traversal.json. This verifies the grounded-state fix supports actual traversal, including save restoration; it is not a weapon kill test, real-time performance test or physical-mobile validation. No additional gameplay change was needed after the previous support-state correction. Updated recording, final art/materials and broader creature acceptance remain outstanding.

## Caretaker restraint reach and normal-input routes — 2026-12-12 03:21 UTC

The full held-input defeat fixture reaches the raised treatment arm with ordinary Up aiming after cutting the restraint arm, then destroys the exposed core. Existing caretaker-defeat-game.json records the successful prerequisite order and no browser errors. This fixture uses invulnerability and manual stepping; it is not balance, performance, or physical-mobile acceptance.

The new caretaker-escape-input smoke initially failed all six cases: Rob was 75px from the Caretaker, outside the animated cuff. Measured rendered contact extents plus Rob's actual narrow body column: restrain reaches approximately56px, drag54px, injection70px, sweep65px. Catalog initiation ranges previously allowed75/95/65/100px respectively. Set them to52/50/65/60px, preserving visible articulation, collision volumes, telegraphs and control scheme. The Caretaker now approaches before committing to unreachable grabs or sweeps. Eight caretakerMotion unit tests pass, including actual animated contact at every configured attack initiation distance in both directions.

Browser fixture stages an authored restrain anticipation at50px, waits for GameCore contact (never calls beginCreatureRestraint), then uses movement, movement with Jump held, or held chainsaw attack. First post-fix run obtained cuff contact at.917s in all six cases: movement released at.75s, held-Jump assisted escape at.45s, and cutting disabled the restraint arm at.783s. Walk's early distance-based release is correctly classified as released rather than pulled-free. Strengthened the fixture to verify the actual release distance exceeds tether length+65 and elapsed time is below timeout. Final assertion rerun pending at time of this entry. Jump-held cases exercise the escape modifier, not a jump press/airborne traversal. All sampled browser errors empty. Final creature art, audio, recordings and mobile/performance acceptance remain unfinished.

Final browser rerun passed all six assertions: walk release distance148.775px exceeds hold length78.561+65px; held-Jump cases pulled free; chainsaw cases disabled the contacting arm. No browser errors. Sixteen additional restraint/wheel regression tests pass (24 focused unit tests total). This is a runtime catalog change; model geometry, animation clips and texture exports are unchanged.

## Caretaker recorded defeat and damage readability — 2026-12-12 03:30 UTC

Recorded the full normal-input Caretaker route after the attack-reach correction. Both arms fail before core damage; core reaches zero, entity remains defeated, browser errors empty. Saved caretaker-defeat-game.webm is a silent1100x750 recording, decoded duration28.932s. inspect-recording extracted five changing frames; inspected the overhead treatment cut and later core cut frames. Manual simulation stepping and capture walltime are not real-time animation/performance measurements. Recording predates the following tint change.

The defeated gameplay screenshot exposed an abrupt near-black material multiplier applied to every failed component, regardless of damage source. CreatureDamageVisuals now preserves the terminal wear color (.45/.35/.30 multipliers) at failure instead of jumping to .16/.12/.10; component emission still switches off and authored hide-on-failure layers still work. This improves visibility of mechanical and patient surfaces without changing textures or adding draws. Added a terminal-wear continuity/reset regression. The old creatureVisuals test expected shared optical-material emission to become zero, inconsistent with the existing per-component emission-mask system; updated it to inspect each vertex's mask and retain shared material intensity. All four affected material/emission/reset/hide tests pass. The initial broader run also passed all15 GPU skinning comparisons and the anchor mesh test; no need to repeat those unchanged checks. Updated live shutdown screenshots are being captured separately from the earlier recording.

Updated shutdown browser capture passed: actual component damage, settled defeat pose at1.85s, no active attack window, restored entity remains dead, and no browser errors. Reviewed caretaker-shutdown-settled.png: patient/chair and hanging arms remain discernible after failure, wheels remain at floor level. This is a direct-damage visual fixture, separate from the recorded held-input fight. No production-complete, no-clipping-across-all-poses, audio or mobile-performance claim.

## Loader full-input route — 2026-12-12 03:28 UTC

Added loader-defeat-smoke.mjs against actual GameCore/native Rob and weapon attachments. Isolated a Loader on lab floor, started Rob outside its bounds, and used ordinary movement/jump/held attack through normal AI. No scripted component hits, enemy phase forcing or collision bypass. Invulnerability remains enabled for reach debugging, so this is not a balance/survival test. Initial controller stopped near the actor center and stranded Rob atop the machine; revised its movement target toward the rear. Both initial runs disabled the lift but failed to damage rear-drive or power; preserved failure output, no success claim.

Drive wheel surfaces sit below the sustained-cut blade. Added cutHeight .35 to the recovery-only rear-drive component, using the existing intent resolver and low-cut stance. It does not expose the component outside recovery, increase blade reach, change the hitboxes or require a new button. A focused regression verifies protected anticipation does not select low cutting, recovery does, drive failure transitions to sustained power cutting, and Up still overrides it. All12 mechanicalCut tests pass. A fresh browser run with the new catalog is in progress; previous page had loaded the prior catalog and cannot verify the change. Full defeat, recorded visual review and survival validation remain pending.

The fresh low-cut run disabled rear-drive in seven recovery contacts, then damaged power six times to0.5HP. It stalled after the immobilized Loader automatically flipped its whole chassis toward Rob, relocating the exposed rear assembly. Fixed CreatureEntity idle/activation facing updates for Loader only: a failed rear-drive prevents chassis pivoting. Existing lift articulation remains independent. Focused live-entity update test passes across120 updates with Rob behind it; facing and root position remain fixed. Another full-input run is underway after this second gameplay fix. The previous failed run is evidence of reach improvement and the pivot bug, not a completed kill.

Final full-input run passed after the pivot correction: seven recovery-only drive contacts, followed by seven power contacts, dead/neutralized true, surviving lift health4, no browser errors. Reviewed loader-defeated-game.png. Killing the Loader does not require disabling its optional lift; the intended drive-to-power route now works. Artifact loader-defeat-game.json contains the sequence and input jump events. No recording yet, and invulnerability means charge evasion/survival still needs separate validation. Thirteen focused unit checks passed for targeting and disabled-drive facing. Production roster remains incomplete.

## Loader survival check — 2026-12-12 03:31 UTC

Added loader-survival-smoke.mjs using the same real-input encounter controller with armor0, cheat.ignore=false and no invulnerability resets. Wrapped actual takeDamage solely to record health changes. Start health12; one active charge contact inflicted2 damage; Rob survived at10 health and destroyed drive then power in the expected seven-plus-seven contact sequence. Browser errors empty. This proves a survivable normal-input route with the lab's available equipment, not a damage-free dodge or campaign balance acceptance. The input timing still takes the first charge hit and needs improvement before claiming clean evasion. Kept the prior god-mode fixture/artifacts separate. No runtime gameplay change was needed in this pass.

Prepared broadcaster-defeat-smoke.mjs to exercise upward attacks on both speaker banks and then sustained amplifier cutting in actual GameCore. That independent browser run is pending; no Broadcaster full-route success claimed yet.

Broadcaster full-input run passed: four contacts per speaker bank, followed by six amplifier contacts only after both banks fail; dead true, no browser errors. Held Up+attack reaches the higher speaker assemblies, releasing Up selects sustained cutting on the exposed amplifier. Reviewed the final gameplay screenshot. The current run uses invulnerability to isolate weapon reach and prerequisite order; it does not validate pulse avoidance, recruitment encounters or physical-mobile performance. Art, audio and complete acceptance remain unfinished.

## Assembler full-input route and Compactor contact investigation — 2026-12-12 03:34 UTC

Added actual GameCore/native weapon full-fight fixtures for Assembler and Compactor, based on the existing held-input checks. Assembler passes: ordinary movement plus Up+attack disables both fabrication arms, releasing Up reaches the exposed core, and core damage begins only after both arm failures. Dead true, all three required components failed, browser errors empty. Reviewed assembler-defeated-game.png. This is an invulnerable reach/eligibility fixture, not survival, repair-interruption or performance acceptance.

Compactor baseline disabled collector with six contacts but could not reach chamber during30 simulated seconds. Its existing scripted core smoke did not establish normal weapon reach. Measured chamber proxy at center-relative y-25..-1 while grounded Rob's ordinary horizontal cut appears lower; updated fixture to try normal Up aiming after collector failure. No chamber geometry, hitbox or exposure-rule changes made. Follow-up browser run pending. No full Compactor defeat claimed.

Compactor Up-aim follow-up also failed to contact chamber (collector failed, chamber remained7HP). Added bounded recovery-frame diagnostics to its full-input fixture: record actual native blade segment and projected chamber proxies, plus actor positions. Limit diagnostic run to600 frames. It is currently running; need its geometry evidence before choosing contact-alignment work. Do not treat protected-state tests or direct damage as proof that this creature is playable to completion.

Diagnostic run is terminal and confirms a physical miss: representative upward blade starts(6998.24,598.77), ends(7020.19,560.49), radius3; chamber spans x7032.70..7052.03 and y596.36..620.24. Rob is stopped at6989 while machine is7056. Upward aim lifts the tip away from the chamber and ends12.5px short horizontally even before testing vertical overlap. Need a forward contact-height/thrust solution using actual weapon/arm pose, or legitimate approach clearance, rather than enlarging collision. Current diagnostic artifact reflects a failed fight. No live sessions remain for these two tests.

## Compactor physical blade alignment — 2026-12-12 03:37 UTC

Added optional authored cutGripHeight to exposed machine components and a smoothly blended mechanicalSustainedHeight in the existing MechanicalCut adapter. Compactor chamber uses1.3 versus default1.02, bounded to1.02..1.4. Only sustained cutting of the exposed component uses the raised target; directional Up/Down override it and other machines retain their default grip. Forwarded the height through BuiltInActorVisuals to both native render and native contact rigs, then used it in the existing two-hand IK targets. Blade pitch, length, collision volumes, player movement and enemy exposure windows remain unchanged. This is a real arm/weapon pose correction, not a contact-distance fudge.

Five focused rig/intent tests pass: low, sustained/overhead and downward poses remain valid; raised sustained grip lifts both actual wrists in both directions, preserves feet and pitch, and keeps finite transforms; recovery height blends and Up returns to default. Full mechanicalCut regression is pending separately.

The actual GameCore held-input Compactor fight now passes with ordinary Attack+movement (no Up required): six collector contacts then ten chamber contacts, every chamber contact during recovery; shell remains intact at12HP, chamber reaches zero, dead true, browser errors empty. Representative actual horizontal blade(6919.65,611.09)→(6963.78,611.09), radius3, overlaps chamber x6945.70..6965.03/y596.36..620.24. Reviewed final screenshot after allowing300ms for resources and redrawing; the surface maps are visible. Older fixtures that capture immediately may show incompletely loaded surface maps and should not be treated as final material evidence. Invulnerability remains enabled for this reach test; survival, recording, physical-mobile/performance and final production acceptance remain outstanding.

All13 mechanicalCut regressions pass after the grip-height addition. Together with the four actual-rig tests,17 distinct focused checks pass. No model geometry/map rebake required for this runtime pose change.

## Compactor survival and existing concept audit — 2026-12-12 03:39 UTC

Added compactor-survival-smoke.mjs with actual GameCore/native blade contact, armor0, cheat.ignore=false, no invulnerability resets, and health-change logging. Start12HP, one active ram hit inflicted2HP, finish10HP alive with chamber destroyed. All chamber damage remained recovery-only; browser errors empty. This verifies a survivable lab route with its available equipment, not damage-free avoidance or campaign balance. The prior invulnerable fixture/artifacts remain separate.

Inspected assets/creatures/concepts/README.md and demolisher-v1.png before generating additional art. All15 concept sheets already exist, so no duplicate image was generated. Demolisher sheet has front/rear/side/three-quarter views and material/actuator/core studies; its human scale silhouette is generic, not the actual Rob model. Compared against demolisher-baked-painted.png: existing mesh preserves the main arch, suspended ball, hydraulic legs and split core, but visible mechanical detail and surface finish remain below the concept. Do not mark model production complete from the reference sheet. Next production work should improve the actual model/materials under established LOD budgets rather than replace this existing artwork.

## Demolisher bearing detail — 2026-12-12 03:41 UTC

Compared existing concept with the actual model and replaced simple hip/knee/ankle axle ends in LOD0/1 with authored stepped flanges, recessed painted caps and machined steel rims. Six fasteners per bearing appear only at LOD0. Each bearing remains weighted entirely to its existing articulated link and retains the existing component tag; no new joint, material, gameplay socket or attack animation. LOD2 keeps the former silhouette-level axles to stay within its budget.

Counts: LOD0 10,816 triangles, LOD1 6,800, LOD2 3,968 (limits30k/12k/4k). Focused tests pass for budgets, valid bone references, finite skinned vertices and floor clearance across idle/healthy gait/both damaged gaits/defeat samples. Existing shield-occlusion test also passes at allLODs. Captured four viewer angles with demolisher-bearings-inspection.mjs; reviewed side and three-quarter images, which show the new recessed caps and flange rims. This is one production-detail pass, not a completed model claim.

Rebaked Demolisher packed AO/curvature/coverage (43,735 covered texels) and packed surface maps (175,584 texels); full paint-kit export refresh is in progress. Other model geometry was not edited. Physical-mobile GPU timing, final surface detail and complete creature acceptance remain outstanding.

All15 paint-kit export entries were refreshed without stale-map warnings; the Demolisher archive now contains102 packed islands and is4,578,955 bytes. Export process completion checked separately from intermediate output. No production-ready flag changed.


## Demolisher revised-model combat check — 2026-12-12 03:43 UTC

Added demolisher-survival-smoke.mjs: actual GameCore/native blade, armor0, cheat.ignore=false, no invulnerability resets, health-change logging. The revised bearing geometry passes the full drive-to-core fight with ordinary held attack/movement. Rob starts12HP and finishes10HP after one active ball-sweep contact. Both actuators fail from recovery-only contacts; core damage follows both failures; dead true, collapse settles at1.8s, browser errors empty. This is a survivable lab route, not clean evasion or campaign balance acceptance. Recorded invulnerable regression is separately in progress; do not claim its new video has been checked yet.

Recorded revised-model fight completed successfully:22 component contacts, actuators only hit during recovery, core only after both fail, dead true, no browser errors. Decoded updated demolisher-defeat-game.webm:1100x750,88.316s silent capture with five distinct sampled frames. Reviewed the leg-cut frame and final collapsed frame; refreshed bearing geometry and settled chassis are visible. Capture duration reflects manually stepped frames plus rendering/recording delay, not real-time simulation speed or mobile performance. New recording replaces prior same-named evidence for this creature; survival evidence remains separate. Full creature production acceptance remains open.


## Unfinished cross-area observation history — 2026-12-12 03:47 UTC

Added UnfinishedHistory.js to derive prior observations from existing scoped creature save records. Exclude the current encounter and archived duplicate of the active scope; ignore other creature types, clamp counts, and return zero in unscoped labs. GameCore supplies that history when spawning an authored Unfinished. No automatic spawn, actor transfer, campaign-map edit, new save version or global counter. This connects authored appearances in different areas without changing their placement.

Behavior now progresses from the existing6s/90px watch/vanish thresholds for observations1–3, to8s/70px for4–6, to10s/50px for7+. Early encounters remain unchanged; later ones linger and allow closer approach. Existing600px rearm distance, intangible weapon immunity, absence of attack windows and local observation save state remain. Residual timing is unchanged. This is gradual observation behavior, not a reveal of the creature’s nature or proof of an authored campaign sequence.

Twelve focused history, manifestation and persistence tests pass. New unfinished-history-smoke.mjs uses actual GameCore with an authored Unfinished-only lab fixture: trigger three natural appearances via player-distance changes, load a second scoped area, verify it remains after7s and at80px, vanishes at60px, serialize/restore progress, and reload. Result: firstCount3, prior3, longer/closer observe, departed vanish, restoredPrior3, restoredCount1, restoredPhase idle, no attack window or browser errors. It does not immediately reappear beside the player after reload. No state counters were manually advanced in the browser fixture. Evidence: artifacts/creature-lab/unfinished-history-game.json. Full campaign encounter authoring, visual/audio production and physical-mobile acceptance remain unfinished.


### 2026-12-12T04:59:57+00:00 — Conduit authored duct traversal

Added explicit horizontal maintenance-duct routes with a 0.9-second audio warning, terrain-checked movement, distance-driven existing locomotion, and gravity restored on exit. One failed coupling slows traversal; both stop it. Room snapshots preserve in-progress/completed route placement, validated against current terrain before restoration. The route adapter continues heat decay and flushes damage audio while ordinary pursuit is suspended. The lab now includes a clear low passage in the Conduit bay; no arbitrary solid walls are bypassed.

Validation: 15 Conduit duct/motion unit checks pass, covering forward/reverse travel, obstacles, damage, restore, invalid paths, rig movement, contact and shutdown. Actual GameCore fixture tools/creature-lab/conduit-duct-smoke.mjs passes: x8720 to8976 through the passage at y654.75, followed by ordinary combat motion; no runtime errors. Evidence: artifacts/creature-lab/conduit-duct-game.json. Initial fixture stood 426px away and correctly did not activate the 420px trigger; adjusted approach to356px.

Remaining: rendered passage inspection, campaign placement, vertical/turning duct paths, final model/material/audio acceptance, physical mobile/performance validation and full creature acceptance. This does not mark C12 or the roster production-complete.


### 2026-12-12T05:05:13+00:00 — Conduit passage inspection, survival and wreck support

Extended the actual GameCore duct fixture with four rendered captures and an attack-resumption assertion. Reviewed conduit-duct-240.png and conduit-duct-760.png: the low chassis clears the roof/floor, exits into the bay, then uses body-sweep and lunge. New conduit-duct-restore-smoke.mjs serializes scoped progress and reloads the actual room while moving and after completion: x8837.1667 resumes at8837.8, then completes/restores at8976; no restart or runtime errors. Evidence in conduit-duct-game.json and conduit-duct-restore-game.json.

The existing defeat controller started behind the new passage and defeated the creature using airborne core contacts, failing its downward-cut-specific assertion. Updated the fixture to approach from the exit, wait for emergence, and target the front/rear components according to facing. It now demonstrates link failure before exposed control damage, including downward cutting; no runtime attack eligibility or damage rules were loosened. Scoped the fixture to the authored Conduit to avoid unrelated model initialization.

Rendered defeat inspection exposed Rob overlapping the nonsolid wreck. CreatureWreckCollision now retains the seven articulated Conduit hulls using existing animated component proxies, excluding tool, rollers and neighboring coupling-only proxies. Existing Excavator behavior is preserved. Four wreck tests pass, including exact restored Conduit solids and support padding. New conduit-survival-smoke.mjs uses ordinary movement/jump/attack with armor0, cheat.ignore=false and no invulnerability resets during the fight. Final rerun: Rob12 to10health from two body-sweeps; all three components disabled in required order; dead creature; seven wreck solids; Rob grounded without overlap; no browser errors. Reviewed updated conduit-survival-game.png, where Rob stands above the chassis. Evidence JSON is conduit-survival-game.json.

Limits: manually stepped local desktop fixture, not physical mobile or real-time performance evidence; no new gameplay recording captured this turn. Final art/audio, campaign placement and full roster acceptance remain unfinished.


### 2026-12-12T05:12:46+00:00 — Assembler fire interruption and cross-creature repair

Found that the authored Assembler burning response (interrupt exposed assembly work) was not implemented: only component failure or lost tool contact stopped fabrication. A damaging flamethrower contact during assembly anticipation/active now cancels the committed target/component, clears repair readiness, closes the attack window and enters the existing stagger. Arm destruction is not required. Protected/zero-damage hits, ordinary small chainsaw contacts and other Assembler attacks retain their previous behavior. No new player controls, weapon slots or animations.

Seven repair tests and fourteen combat/eligibility tests pass. New assembler-loader-repair-smoke.mjs uses actual GameCore, a Loader with its lift disabled during its valid recovery window, and ordinary Assembler AI. It approaches36.67px and maintains2s tool contact, restoring the lift. Fixture asserts the component was actually failed before starting. This extends existing same-creature repair evidence to a different machine anatomy.

New assembler-flame-interrupt-smoke.mjs begins from sustained repair contact, prepares the native flamethrower attachment, then uses Attack+Up+Right to aim diagonally from Rob toward the working arms. Actual flame stream contact interrupts after one hit: left-arm health4 to3.65, both arms intact, phase stagger, attack/target cleared, repairReadyfalse, Loader lift still failed, no runtime errors. Earlier fixture Up-only attempts aimed vertically and did not validate flame interruption; those were corrected to the existing directional control scheme without changing hit volumes. Artifacts: assembler-loader-repair-game.json/png and assembler-flame-interrupt-game.json/png.

Limitations: scoped manual-step desktop fixtures with invulnerable Rob during interruption setup; not survival/mobile/performance evidence. Production art/audio, campaign authoring and overall roster acceptance remain incomplete.

Visual follow-up from the interruption capture: Rob’s rendered weapon remains angled low while the sampled flame trajectory rises diagonally. This capture proves contact/repair interruption, not correct muzzle/pose alignment; investigate the native weapon pose and fixture weapon-switch synchronization before visual acceptance.


### 2026-12-12T05:15:32+00:00 — Active flame aim overrides carry/airborne arm poses

Reproduced the Assembler interruption screenshot mismatch on the actual Rob GLB rig: an upward diagonal flame aim during jump returned a downward weapon pitch0.7303 instead of-0.7854. GameplayCharacterAnimation applied the generic heavy-weapon airborne/landing/drag carry orientation after aim selection. Active flamethrower (including generic attack-state fallback) now retains directional pitch with zero carry yaw/roll, uses a coordinated support grip while moving, and keeps the established stationary braced grip. The nonfiring jump/fall/landing and chainsaw carry behavior remains covered by existing tests. No changes to player buttons, weapons, flame damage reach or creature collision volumes.

New rig regression samples jump, fall, landing brace, running landing, crouch walk, run, dash and drag-run at upward/level/downward aim. All66 gameplayCharacters tests pass. The full run caught and corrected an initial stationary underside support-grip regression; existing assertions were retained. Re-ran actual assembler-flame-interrupt-smoke.mjs: native flame contacts arm-left, interrupts fabrication with arm health3.65 and both arms intact, Loader remains unrepaired, no runtime errors. Updated screenshot reviewed: raised weapon now follows the rising flame direction instead of pointing down. This is local desktop/manual-step visual evidence, not physical mobile performance or complete roster acceptance.


### 2026-12-12T05:18:29+00:00 — Extinguisher protection follows sprayed components

Found inconsistent suppression scope: CreatureSpray cooled only component proxies touched by its cone, but CreatureEntity rejected all incoming flames for the entire creature. Replaced whole-body suppression with transient per-component0.75s timers. Only coated components are removed from the flame-contact candidates; other parts retain ordinary vulnerability/resistance rules. Live updates expire timers, including during Conduit duct travel. Heat removal, wall/cone occlusion, nozzle-failure handling and the player control scheme are unchanged.

All37 creatureSpray/creatureRoster tests pass. Added a regression with a sprayed wheel proxy and a cable proxy behind cover: only the sprayed part rejects flames; both accept geometric contact after expiry. Updated the previous whole-body timer test to coat each component explicitly.

New actual GameCore mixed fixture extinguisher-protection-smoke.mjs authors an Extinguisher beside an Employee, disables the Employee wheels through the damage adapter, then heats the exposed power assembly with a valid flame damage contact. Natural thermal targeting starts suppression after51frames. Power heat0.2625 becomes0; its coat lasts0.7333s at observation; power-specific flame contact is rejected while wheels/cables remain geometrically targetable. After disabling the Extinguisher nozzle through its damage adapter and advancing2s, protection expires and power accepts flame damage again (health3.7375 to3.5625). No runtime errors. Evidence: extinguisher-protection-game.json/png. Reviewed the mixed encounter capture; the animated nozzle cone reaches the Employee assembly.

Scope of evidence: actual AI/spray/weapon-contact adapters and rendered creatures, with damage-adapter setup rather than a full player-input fight. This is not final survival/mobile/performance evidence. Production assets/audio, campaign encounters and overall creature acceptance remain incomplete.


### 2026-12-12T05:20:23+00:00 — Calls provide an investigation location

The GameCore alert adapter previously set only disturbance, which could awaken dormant listeners but gave unseen listeners no destination. Added CreatureAlert.js and connected existing Broadcaster/Watcher alert events to existing noise-memory investigation: three-second caller-position memory, ordinary activation/movement, no player-position revelation and no spawning. Range, physical/live state and existing tile-beam visibility gate the alert. Solid room dividers block calls until a clear opening exists; this is an authored direct-path rule, not full acoustic navigation. Existing speaker-strength range scaling is retained.

Four alert tests plus eight sensory tests pass, covering source-memory copies/expiry, dormant activation, invalid/dead/intangible recipients, range, actual tile-divider opening and current speaker-failure behavior. Actual GameCore broadcaster-alert-smoke.mjs uses two authored actors. The Employee heard the call at frame90, remembered the Broadcaster at x9552, and approached from x9744 to9639. Enemy count remained2. After both speakers were disabled through damage adapters, no call was observed over the next300frames. No runtime errors. Evidence: broadcaster-alert-game.json/png.

Limits: local manual-step mixed encounter and adapter-driven speaker damage, not a full player-input fight, final audio acceptance, mobile validation or campaign navigation. Overall roster production completion remains open.


### 2026-12-12T05:23:42+00:00 — Playable mixed-encounter presets

Added CreatureLabEncounters.js with development-only authored pairs: Broadcaster/Employee, Assembler/disabled-lift Loader, and Extinguisher/Employee with disabled wheels and heated exposed power. Fixture damage uses normal component damage adapters; no campaign spawning or player-control changes. The existing play.html development rail now offers Encounter/Load encounter, and Reset reconstructs the selected pair and starting damage. All creature bays and the combined Rob/Couch Robot animation lab remain selectable via the existing all-bays mode. Query links ?encounter=call, repair or suppression open a preset directly.

Browser encounter-presets-smoke.mjs loaded each through the actual page controls, observed its call/repair/suppression interaction through GameCore updates, deliberately changed source health, and verified Reset reproduces its initial two-actor/component state. All three retain exactly chainsaw/flamethrower weapon slots. Initial fractional Loader placement was discarded by the level loader; corrected to integer tile placement before passing. Artifacts: encounter-presets.json, encounter-presets.png, encounter-presets-portrait.png. Inspected390x844 compact wrapper layout: encounter/load/reset controls remain visible below the game. This is desktop-browser viewport evidence only; touchscreen gameplay/physical mobile validation remains open.

The preset rail extends the existing development harness rather than changing an editor workspace or gameplay HUD. Creature production-quality art/audio, campaign integration, performance and full acceptance remain incomplete.


### 2026-12-12T05:27:13+00:00 — Embedded lab touch controls

Added embedded-mobile-controls-smoke.mjs to exercise the actual play.html iframe with CDP touch input, Android UA and390x844/844x390 viewports. The original root-page test missed short iframe geometry: at240px game height Select lay within the thumbstick margin and Start within the attack circle. Thumbstick-first handling stole the movement pointer on Select; attack-first handling swallowed Start. MobileControls now handles explicit nonattack button hits before the attack circle and expanded thumbstick margin, and an active stick cannot be reassigned by a second finger. No control additions or changes to the shared portrait/landscape layout helpers. Eight layout/input unit tests pass, including both short-height regressions.

The development wrapper now has a Lab controls disclosure; short landscape viewports start collapsed and hide the verbose status panel, leaving346px of game space in844x390. Opening the panel retains a scrollable development rail. Portrait retains expanded lab controls by default. Reviewed final landscape capture: Select/Start are separate from the D-pad and A/B.

Embedded browser touch checks pass in both orientations: all directions, simultaneous right+attack, Select switches once while held and switches back on a new press without dropping movement/attack, release clears inputs, A jumps(vy-645), Start pauses/resumes. Exactly two weapons and four gameplay action buttons remain. Evidence: embedded-mobile-controls-game.json and portrait/landscape PNGs. This is emulated browser testing, not physical Android gameplay/performance acceptance. Roster production acceptance remains incomplete.


### 2026-12-12T05:30:04+00:00 — Grounded Residual anchor and ordinary weapon encounter

Added residual-weapon-encounter-smoke.mjs using actual attack/nextWeapon inputs: hidden anchor resists chainsaw; Select switches to flame, which reveals without damage; Select returns to chainsaw, which neutralizes the anchor; scoped progress serialization and room reload preserve both neutralized echo and destroyed terminal. No direct component damage was used to complete this encounter.

The first rendered capture showed the terminal floating about29px above the floor. CreatureAnchorPlacement now checks nearby solid terrain (up to four tile rows below its initial footprint) and validates body clearance before grounding the terminal. The echo position remains unchanged, and identical placement runs for restored destroyed anchors. MechanicalCut recognizes revealed, non-neutralized anchors and selects the existing low stance; hidden terminals and intangible echoes do not become physical machine targets.

Sixteen placement/mechanical-cut tests pass. Final actual-game run: anchor bottom672 before and after reload; hidden/flame health3; reveal3.85s; three chainsaw contacts during low-cut weights0.139,0.278,1; health0 and persisted neutralization; no runtime errors. Updated residual-weapon-encounter.png/json captured. Local manual-step desktop evidence only, not final mobile/performance/art/audio acceptance. Remaining roster requirements stay open.


### 2026-12-12T05:32:48+00:00 — Blocked charge recovery alignment

RosterMotion previously entered recovery and opened component vulnerability when movement hit terrain/cargo, but left attackClock in the active charge clip. On blocked committed movement it now advances the clip clock to anticipation+active, resets animationClock, clears the damage window and stops owner-scoped attack cues. Recovery phaseTime starts at0, preserving the full authored vulnerability duration. Attack selection and damage thresholds are unchanged.

Twenty-four behavior/recovery tests plus nine cargo tests pass. New tests verify Loader rear drive, Excavator drive and Compactor chamber become vulnerable at impact, retain the full recovery window, then close; no extra attack event is emitted. Existing cargo-pinning and displacement tests remain green. Actual GameCore loader-wall-recovery-smoke.mjs lets the Loader start its ordinary charge, then inserts a nearby solid test barrier: clock1.0 active becomes1.8 recovery, phaseTime0, damage window null, x5395 to5404 before stopping, no runtime errors. Evidence: loader-wall-recovery-game.json. Barrier insertion is a collision fixture, not a new campaign event. Animation-clock alignment is verified; detailed rendered impact/blend review remains separate. Full creature production acceptance remains incomplete.


### 2026-12-12T12:57:21+00:00 — Interrupted charge articulation continuity

Browser-side skinning of the actual Loader, Excavator and Compactor rigs found immediate model-space vertex jumps of 0, 0.369 and 0.500 units when an early blocked charge advanced to recovery. CreatureChargeRecovery now snapshots the interrupted pose and blends into the recovery articulation over 0.18 seconds. Rendering and component collision use the same blended pose. Damage cancels immediately; the full recovery timer and vulnerability rules remain unchanged. Leaving recovery discards the transient blend.

34 focused behavior, cargo and recovery tests pass, including quaternion interpolation, midpoint articulation, blend completion and interruption by stagger. charge-continuity-smoke.mjs runs the actual creature models in Chromium and verifies zero immediate vertex displacement for all three, blend release at 0.18 seconds, recovery state retained and no damage window. Evidence: artifacts/creature-lab/charge-continuity-game.json. This is a manually driven rig/transition check, not a gameplay recording or physical-mobile performance validation. Production roster acceptance remains incomplete.


### 2026-12-12T13:22:57+00:00 — Living creature body separation and accessible repair approaches

GameCore creature movement now checks neighboring living physical creature torsos/chassis in addition to terrain. CreatureSeparation projects existing component geometry on body/chassis joints for core/armor components (Conduit uses segment joints), excluding reaching arms, cables, forks and suspended weapons. Small contact tolerance remains; existing overlap may separate but cannot deepen through movement. Intangible, defeated and vertically separated actors do not create living-body blockers. Existing swept root movement prevents tunneling and turns blocked charges into recovery. This is torso/chassis separation, not full articulated limb-versus-limb collision or crowd navigation.

The mixed repair fixture exposed an old dependence on chassis penetration: its Loader faced away, putting the failed mast beyond its solid body. The authored repair preset now faces the mast toward the Assembler. General repair selection rejects approaches whose swept path crosses terrain or another chassis, rather than driving through it or indefinitely selecting unreachable work. Accessible sustained-contact repairs remain required; no distance-only repair or increased contact tolerance was added.

15 focused separation, charge-recovery and repair tests pass. All three actual lab-page encounter presets (call, repair, suppression) still perform their intended interaction and reset correctly after the final changes. Updated broadcaster-alert-smoke measures maximum torso overlap 0.403px over 540 simulation frames, with ordinary investigation, two disabled speakers and no later call; screenshot reviewed with bodies beside each other. assembler-blocked-repair-smoke keeps the far-side mast failed while the Assembler returns to launch-scrap combat; contact remains null. Evidence: broadcaster-alert-game.json/png, encounter-presets.json/png, assembler-blocked-repair-game.json, separation-tests.txt. Browser fixtures use manual updates; these are not physical-mobile or production performance acceptance. No roster completion flags were changed.


### 2026-12-12T13:27:13+00:00 — Watcher unprotected encounter and wider regression audit

Added watcher-survival-smoke.mjs: one authored Watcher bay, ordinary attack/up/movement inputs and nextWeapon press events, no invulnerability refresh, armor zero and cheat.ignore false. Starting under the ceiling mount, Rob heats the optics, switches weapons, steps left to clear the falling body, faces back toward it and cuts legs then core. No injected creature damage, enemy-state mutation or mid-fight repositioning is used. The initial harness incorrectly simulated Select as held input (the game consumes wasPressed); corrected the fixture and added an equipped-weapon assertion. Standing directly inside the fallen target also left the saw beyond the core, so the controller now physically steps aside and re-approaches. No gameplay weakening was made to pass this test.

Final recording run: 184 simulation frames to defeat, health12 to12, no player hits, optics3 to0 through three flame contacts; legs and core each disabled through six real saw contacts. Low cutting reaches legs and sustained cutting reaches core only after leg failure. No runtime errors. Evidence: watcher-survival-game.json, watcher-survived-game.png, watcher-survival-game.webm and decoded frame/recording JSON artifacts. Chromium decoded a changing 1100x750 recording, duration13.724s; sampled flame, descent/low cut and core cut images reviewed. Recording is silent and manually stepped; wall-clock recording length and HUD FPS do not establish performance or normal game speed. This favorable encounter does not prove every attack/damage reaction or encounter balance.

The complete creature*.test.js regression run finished: 334 tests, 330 pass, four failures. Three CreatureModels assertions and the Employee surface-atlas assertion reject material counts above the provisional four-material limit on Employee, Watcher and Broadcaster. These are open asset-budget defects, not waived checks. Employee added separate hair/cloth trim; Watcher added camera glass; Broadcaster retains a separate skin material beside the other four. Consolidation must preserve surface appearance and refresh affected bake/export identities. Full roster production acceptance remains incomplete.


### 2026-12-12T13:30:16+00:00 — Broadcaster material consolidation

Broadcaster now uses the existing mixed-surface atlas for skin and rubber, retaining distinct surface tags/paint masks and the atlas color, roughness, metalness, AO and tangent-normal regions. Removed the remapped standalone skin material; preserved unrelated material slots. LOD0/1/2 each have four declared materials and three used materials, with 4888/3448/2472 triangles and11 joints. Five focused model/atlas/paint-kit tests pass. Six attack inspection captures regenerated; call-contact image reviewed with flesh visibly separate from rubber and metal.

Rebaked Broadcaster geometry maps and packed PBR surfaces, then completed the full paint-kit exporter with no stale bake warnings. Verified the Broadcaster ZIP contains four materials, separate skin/rubber masks, five surface maps, AO/curvature and textured-mesh.json. Other creature material handling is preserved. Evidence: material-budget-audit.json, broadcaster-material-bake.txt, material-paint-kit-refresh.txt and updated broadcaster attack captures.

Employee and Watcher material overruns remain open (six and five materials respectively). The expanded numeric audit also found Employee LOD2 at5436 triangles, above the provisional4000-triangle budget; the prior decreasing-LOD test did not enforce that limit. These require genuine asset consolidation/LOD work, not relaxed acceptance thresholds. No production-ready flags changed.


### 2026-12-12T13:32:53+00:00 — Watcher optical material consolidation

Added deterministic bake-watcher-optics.mjs and a128px atlas for the former indicator and recessed camera-glass materials. Base color, roughness, metalness and linear-light emissive strength preserve the authored uniform values in separate padded regions; neutral normals and white AO complete the map set. WatcherOpticsAtlas remaps these surfaces to one optic material while retaining separate surface tags/masks. All three LODs now use four materials. Geometry/rig and triangle counts are unchanged:11496/9224/3786 triangles,23 joints.

Watcher model validation passes. Seven optics/surface-bake tests pass, including retained recessed lenses/attachment across LODs, padded UV regions and distinct emission values; the existing shutdown rail/floor test also passes. Three optical inspection views refreshed and front-quarter render reviewed: recessed lenses remain dark and the indicator bright. Rebaked Watcher geometry maps and packed surfaces, then ran the complete exporter with no stale warnings. ZIP inspection verifies four materials, separate camera-glass/optic masks, five surface maps, AO and textured mesh. Evidence: watcher-optics-bake.txt, watcher-optics-export.txt, watcher-optics-validation.txt, material-budget-audit.json and watcher-optics-*.png.

Employee remains over its material and lowest-detail triangle budgets. Final production art, campaign/audio coverage, physical-device performance and the broader acceptance requirements remain unfinished; no production-ready flags changed.


### 2026-12-12T13:39:25+00:00 — Employee material and LOD budgets

EmployeeSurfaceAtlas folds the separate hair and shirt-trim materials into a1024px nonmetallic atlas. The original512px mixed atlas is copied pixel-for-pixel into its upper-left quarter, preserving skin/fabric/plastic/rubber detail; separate padded256px regions preserve hair RGB52/43/37 roughness.92 and trim RGB119/113/106 roughness.94. Surface tags/masks remain separate. All three LODs now use four materials.

Employee LOD2 uses reduced small sweep cross-sections while preserving eight-sided wheel and rectangular housing profiles. Tiny metal hub caps are omitted only at LOD2. The first3926-triangle trial distorted the monitor casing; rendered review rejected that shape, restored its outline and moved the savings to hub caps. Final triangles17940/9012/3998,35 joints at every level. No LOD0/1 geometry changes. EmployeeLod now enforces absolute30000/12000/4000 budgets as well as rig/socket identity, five casters and grounded tire clearance during charge.

Eight shared surface tests passed after atlas integration. Final Employee model/atlas tests pass (2), and final LOD/surface tests pass (4), including exact preservation of every original atlas texel. The broader28-test model/atlas run passed27 before catching the intermediate over-budget housing-restoration revision; its failing LOD case was fixed and rerun successfully. Full-detail and final LOD2 side views reviewed after six inspection captures refreshed. Rebuilt Employee geometry maps and packed surfaces; full paint-kit export completed without stale warnings. ZIP check verifies four materials, separate skin/fabric/hair/trim masks, five surface maps, AO and textured mesh. Evidence: employee-lod-validation.txt, employee-surface-bake.txt, employee-surface-export.txt, material-budget-audit.json and employee-chair/employee-lod2 capture sets.

The previously identified Employee/Watcher/Broadcaster material overruns and Employee LOD2 overrun are resolved by asset changes, not relaxed thresholds. The broader creature production acceptance requirements remain open, including final unique assets/damage variants, campaign/audio coverage and physical-mobile performance. No production-ready flags changed.


### 2026-12-12T13:42:06+00:00 — Employee hit/recovery survival and complete numeric budget audit

Added employee-survival-smoke.mjs using a scoped authored Employee bay with normal attack and left/right inputs, armor0, cheat.ignore false and no invulnerability refresh. It waits for a natural chair-charge hit, then re-approaches after recoil and uses ordinary held chainsaw contact. No direct creature damage or mid-fight root placement. Final recorded result: charge hits after75 simulation frames, health12 to11, four low wheel cuts during recovery, then six sustained power cuts after wheel failure; creature defeated, Rob alive, cables remain intact, no runtime errors. Existing protection-order assertions verify power damage follows wheel failure. This is one encounter route, not every attack or campaign balance acceptance.

Recorded employee-survival-game.webm (silent manually stepped1100x750,24.690s wall-clock playback); Chromium decoded distinct frames across approach, recovery/low cut, core cut and aftermath, which were reviewed. JSON and screenshot/decoded frame evidence live beside the recording. HUD FPS and recording duration are not performance or simulation-speed evidence.

Added tools/creatures/audit-budgets.mjs to check all15 creatures/45 LODs against provisional30000/12000/4000 triangles,64 joints and4 materials. It writes production-budget-audit.json and exits nonzero for real violations; it explicitly does not assert production/mobile readiness. Current audit finds exactly two remaining numeric violations: Extinguisher LOD2 at5542 triangles and Assembler LOD2 at4280. All other checked counts meet those limits. These are the next geometry fixes; no limits or readiness flags were relaxed.


### 2026-12-12T13:44:19+00:00 — Remaining mechanical LOD budget fixes

Extinguisher LOD2 now omits small tank-strap bolt geometry and reduces each tread shoe from four bevel rings to two profile rings. All48 independent track joints, wheel hardware, tanks, straps, nozzle and hoses remain. Assembler LOD2 omits the tiny hinge pins/pads on its three grasping fingers while retaining the fingers themselves, tool rig, working chamber and chassis. Full/medium detail geometry is unchanged. Final Extinguisher counts9156/7052/3910 triangles,56 joints; Assembler8456/6136/3920 triangles,15 joints. Both retain four material slots. No LOD0 paint-kit or bake changes are needed.

New mechanicalCreatureLod tests enforce absolute budgets and rig/socket-key compatibility. A full healthy/damaged track revolution initially detected a0.00196 model-unit floor penetration from the simplified shoes; reducing their end thickness to the original end-ring thickness corrected it without relaxing the tolerance.21 focused LOD, track, Assembler and Extinguisher motion tests now pass. Refreshed rear/quarter/side LOD2 renders for both creatures and reviewed the silhouettes; final Extinguisher side view also reviewed after thickness correction. Evidence: mechanical-lod-tests.txt and assembler/extinguisher-lod2-*.png.

The complete numeric audit now reports15 creatures,45 LODs, zero triangle/joint/material-count violations (production-budget-audit.json). Numeric counts do not prove frame time, memory use, mobile playability, final art/audio or complete creature acceptance. Those requirements remain open and no readiness flags changed.


### 2026-12-12T13:49:01+00:00 — Shared creature textures with bounded ownership

LevelScene3D now owns a ModelTexturePool used only for studio-session creature roots. Materials remain separate per actor/LOD so damage, color, opacity and emission masks remain independent. Immutable encoded PNG maps share by image contents, dimensions and linear/sRGB sampling. Editable pixel maps are not pooled. Each model root holds one lease per shared image even when multiple material slots use it; disposal releases the final GPU texture only after its last root owner leaves, including parked LODs. Other model/editor render paths keep their existing private ownership.

Updated render-performance-smoke.mjs supports selected creature IDs and an explicit report path. Before/after Employee browser runs at all three LODs retained identical17940/9012/3998 triangle counts and reused cached roots on repeated switches. Cached GPU texture count across the three levels fell48 to17; both runs released all textures/geometries. This is an object-count reduction, not measured VRAM bytes or a whole-game FPS improvement. CPU submission timings varied and first-draw cost remains substantial; no speedup claim is made from these isolated eight-sample runs. Reports: texture-sharing-before.json and texture-sharing-after.json.

texture-sharing-smoke.mjs verifies two real Employee roots at different LODs share maps but have separate materials, removal of one does not dispose the survivor map, final removal disposes it once and empties the pool, and a subsequent spawn loads a fresh map. GPU memory counts16 textures with both,15 with survivor,0 after all release and after reload/release. Survivor screenshot reviewed with intact surfaces; no browser errors.17 pooling, cache, GPU-render and fidelity tests pass after updating the old sprite-cache canvas mock to supply existing save/restore methods. Evidence: texture-sharing-multi-actor.json, texture-sharing-survivor.png, texture-sharing-render-tests.txt.

Physical-device performance, broader encounter validation and remaining production requirements stay open. No readiness flags changed.


### 2026-12-12T13:58:18+00:00 — Reuse full-detail animation bakes across creature LODs

Lower detail models now deep-copy the full-detail authored clips, remapping track IDs by joint name. Unique joint IDs/names, parent structure, bind transforms and rotation limits must match exactly; incompatible rigs fall back to their own bake. Keys and events remain separately editable. Runtime lower-detail poses already follow the full-detail rig; standalone previews now use those same clips. Geometry and initial full-detail construction still run synchronously.

Single-process local cold construction across all three LODs: demolisher: 1550 to 655 ms; caretaker: 1315 to 680 ms; scroller: 3466 to 1232 ms; employee: 2686 to 999 ms. These single-run timings are not browser load time, physical-device frame rate or a general speedup guarantee. Evidence: model-startup-before.json and model-startup-after.json. Production readiness remains false.

Validation: seven animation-copy and runtime LOD tests pass, covering all 15 creatures at both lower detail levels, exact clips/events, independent editing, incompatible-rig rejection, live transforms, collision preservation and cached variant reuse. Evidence: lod-animation-reuse-tests.txt.


### 2026-12-12T14:06:45+00:00 — Loader attack audio identity

Added original Loader synthesis for loaded drive motor, mast-chain chatter, hydraulic pressure, contact impacts, component failure and power-down. Charge/push use drive signatures; lift/crush use different chain-rate/hydraulic signatures. Warning and execution lengths derive from catalog attack timing. Loader now emits execution cues at the active boundary, using existing spatialization, owner cancellation and bounded voice/buffer pools. An activation alarm is available where activation is invoked; normal Loader behavior is not changed to add a dormant phase.

Thirty sound, playback and behavior tests pass across 8/22.05/48 kHz synthesis and 30/60/144 Hz behavior. Browser GameCore fixture observed one execution cue for each of all four attacks, with owner/pan/gain, and rendered warning/execution pairs through OfflineAudioContext without nonfinite samples, clipping or retained voices. Evidence: loader-audio-tests.txt, loader-audio-game.json, tools/creature-lab/loader-audio-smoke.mjs. This is original synthesized audio integration, not final subjective listening approval, physical-device testing or completed roster audio acceptance. No production readiness flags changed.


### 2026-12-12T14:19:34+00:00 — Caretaker mechanical audio telegraphs

Added original synthesized restraint ratchets, dragging drive motors, injection pump priming/release, arm-sweep servo/air movement, component failure and decaying shutdown. Warning/execution durations follow the attack catalog. Caretaker emits execution cues once on entering the active phase. Contact cues now require articulated hurtbox overlap during a damaging window and emit once per window with actor ownership; misses and repeated overlap stay silent. Spoken reassuring/broken medical prompts remain unimplemented and this work does not satisfy that identity requirement.

44 focused synthesis, audio playback, creature behavior and restraint tests pass, including 8/22.05/48 kHz, 30/60/144 Hz attack boundaries, actual entity hit/miss contact gating and owner identity. Browser GameCore fixture observed all four execution cues once with spatial gain/pan/owner; OfflineAudioContext rendered all warning/execution pairs with finite nonclipping output and released all voices. Evidence: caretaker-audio-tests.txt and caretaker-audio-game.json. Browser fixture is manual-step, not physical-mobile or subjective sound-quality acceptance. No readiness flags changed.


### 2026-12-12T14:22:56+00:00 — Excavator audio and unsupported-attack cancellation

Added original synthesized underground scraping/rising hydraulics for emergence, overhead hydraulic tension, sweeping bucket teeth, drive vibration, landing impact, component failure and shutdown. Warning/execution durations use catalog attack phases. All four attacks now emit execution cues at the active boundary. Existing terrain-collapse audio remains separate.

The first browser audio fixture failed because the authored Excavator bay could lose support and cancel a staged attack. Inspection exposed a real audio-lifecycle gap: falling canceled the attack but did not stop its playing cues or discard queued warning/execution events. ExcavatorLanding now cancels only that actor's attack voices and removes those queued cues while preserving terrain-collapse/impact tails. Repeated falling ticks do not repeat cancellation.

36 synthesis/playback/behavior/landing tests pass, including loss of support, retained impact events, planted landing feet, multirate samples and attack timing. Revised browser fixture isolates each attack on clear existing lab floor and observes exactly one execution cue per attack via GameCore; all four warning/execution pairs render finite nonclipping audio and release their voices. Evidence: excavator-audio-tests.txt and excavator-audio-game.json. Terrain interaction and sound quality are not established by that isolated playback fixture; subjective and physical-device acceptance remain open. No readiness flags changed.


### 2026-12-12T14:25:48+00:00 — Compactor audio and restraint release cancellation

Added original collection-pawl clacks, loading screw motor, compressed-scrap noise, ram drive and pressure-release ejection cues, plus component failure/shutdown. Warning/execution durations follow the catalog; execution emits at the active boundary used by the existing debris launch event. ReleaseCreatureRestraint now stops the owner's attack voices and discards queued anticipation/execution sounds, preserving component failure and other impact tails. It tolerates lightweight owners with no event queue.

44 sound/playback/behavior/restraint tests pass, including all four attack cues at multiple sample/frame rates, no repeated release cancellation, preserved damage events, and existing physical escape/drag behavior. Browser GameCore playback observed one execution cue per Compactor attack with spatial gain/pan and ownership. OfflineAudioContext rendered each warning/execution pair with finite nonclipping samples and no retained voices. Evidence: compactor-audio-tests.txt and compactor-audio-game.json. This is integration evidence, not subjective audio approval or physical-device acceptance. Production readiness remains false.


### 2026-12-12T14:28:11+00:00 — Extinguisher pressure and spray audio

Added original valve squeal, sustained suppression hiss, short pressure-blast release, tank-rattle arm strike and failure/shutdown synthesis. Catalog anticipation/active durations define cue lengths; suppression maintains noise energy across the active window rather than decaying like an impact. All three attacks emit execution cues at the active boundary. Existing component-failure cancellation is verified for the nozzle: owned attack voices stop before the failure cue and do not cancel repeatedly.

42 synthesis/playback/behavior/spray tests pass, including multirate samples, attack event timing, sustained hiss, live nozzle failure, wall shielding, and component suppression expiry. Browser GameCore fixture observed one execution per attack with spatial gain/pan/owner; offline audio rendering produced finite nonclipping output with all voices released. Evidence: extinguisher-audio-tests.txt and extinguisher-audio-game.json. Subjective audio approval, physical mobile validation and full creature production acceptance remain open. No readiness flags changed.


### 2026-12-12T15:37:34+00:00 — Assembler fabrication audio

Added original sorting clacks, tool-servo tension, scrap-launch release, sustained arc crackle, component failure and decaying shutdown synthesis. Catalog anticipation and active durations define cue lengths. All three actions emit execution cues at the active boundary. Welding follows the active repair attempt and its existing 0.25-second lost-contact tolerance; it is canceled when contact loss forces recovery or flame interrupts fabrication.

40 synthesis/playback/behavior/repair tests pass, including multi-rate attack timing, sustained two-second work sound, actor-owned cancellation after heat/contact interruption, and existing contact/repair constraints. Browser GameCore fixture observes each execution once with ownership/spatial gain/pan; four-second OfflineAudioContext captures include the complete 1.2-second warning plus two-second work sound and release all voices. Evidence: assembler-audio-tests.txt and assembler-audio-game.json. The isolated playback fixture is not proof of successful repairs; repair behavior remains covered by separate tests/encounter evidence. Subjective audio and physical-device approval remain open. No production readiness flags changed.


### 2026-12-12T16:59:46+00:00 — Conduit attack and duct-warning audio

Added original sequential roller clacks, resonant duct panels, constriction tension, sweep/lunge signatures and component failure/shutdown synthesis. Four attacks emit execution cues at the active boundary. Tunnel transit now uses a dedicated 0.9-second duct-anticipation cue instead of the one-second emergence attack warning, with actor ownership. Disabling both locomotion links stops that actor's warning once before the duct state completes.

39 synthesis/playback/behavior/duct tests pass, including multi-rate timing, separate tunnel duration, owned cancellation, disabled-link mobility, collision and persistence. Browser GameCore fixture isolates combat from authored duct transit and observes each of four execution cues once; offline rendering is finite/nonclipping with no retained voices. Evidence: conduit-audio-tests.txt and conduit-audio-game.json. These checks do not establish subjective sound quality or physical-mobile acceptance. No production readiness flags changed.


### 2026-12-12T20:20:29+00:00 — Display and Scroller sound identities

Display now uses original hollow joint clicks, stressed plastic creaks, an activation creak and rigid failure/shutdown sounds. Scroller uses authored two-tone notification warnings for lunges, filtered breath/glass friction for grabs, screen interference for disorientation, screen fracture and an exhaled shutdown. Existing heat-panic behavior retains its previous cue. All five attacks emit execution cues at catalog active boundaries; no existing device notification was sampled.

35 synthesis/playback/behavior tests pass across sample/frame rates, including silent Display dormancy with a single activation cue and Scroller screen failure canceling the owned disorientation warning before failure audio. Separate browser GameCore fixtures observe all five attack execution cues once with spatial ownership; OfflineAudioContext outputs are finite/nonclipping and release all voices. Evidence: humanoid-audio-tests.txt, display-audio-game.json, scroller-audio-game.json. Subjective identity/readability and physical-device acceptance remain open. No readiness flags changed.


### 2026-12-12T20:29:34+00:00 — Unfinished encounter audio

Added original low structural stress, interrupted resonance, delayed impact and electrical machinery-interference sounds for the Unfinished. The brief silent gap is local to its manifestation cue and never mutes player warnings or other buses. Existing authored encounter behavior, harmless/no-damage-window rules and weapon intangibility are unchanged.

30 sound/playback/behavior tests pass across sample rates, including the local gap, distinction from the Residual, one manifestation/interference event and no ordinary weapon neutralization. Browser GameCore fixture triggered one real appearance and one successful machinery-interference cue, returned to dormant with no damage window, and rendered both cues through OfflineAudioContext with finite nonclipping audio and released voices. Evidence: unfinished-audio-tests.txt and unfinished-audio-game.json. Subjective identity/readability and full campaign/mobile acceptance remain open. No readiness flags changed.

Cross-creature regression: 45 tests covering the ten recently added sound modules plus shared playback/cancellation and terrain-collapse audio pass (roster-audio-regression-tests.txt). This is not a listening-quality acceptance test.


### 2026-12-12T23:28:36+00:00 — Creature laboratory sound preview

Added a cue selector and explicit Play/Stop controls to the existing development bench. Options follow the selected creature's catalog attacks and relevant manifestation, failure, terrain and special cues. Previews use the runtime sound generator at fixed modest gain and normal speed, independent of simulation/animation playback. No AudioContext is created before a user presses Play. Replaying replaces the previous preview; cue/creature changes, reset, hiding the document and page exit stop it. An async resume guard prevents a canceled pending preview from restarting. This is a localized addition to the existing scrolling debug bench, not a new portrait editor or altered gameplay controls.

CDP browser interaction checks pass for initial silence, single-voice replay, stop, creature switch, reset and natural completion. Controls fit within 390px mobile and 1100px desktop viewports with at least 44px targets. Reviewed the rendered 390px capture; controls are visible and separated from the sticky bench actions. Evidence: audio-controls.json and audio-controls-390/1100.png. This is browser emulation, not physical-device or subjective sound-quality acceptance. Production readiness unchanged.


### 2026-12-12T23:29:12+00:00 — User acceptance priority update

User clarified that art and materials do not need to be perfect. Further work prioritizes playable encounters, correct movement/contact/weapon rules, audio integration and mobile performance over cosmetic perfection. Distinct silhouettes/readable materials and obvious clipping or broken textures remain relevant; no additional art-polish gate should delay functional completion. This does not waive roster behavior, controls, persistence, compatibility, test-level availability or validation requirements.


### 2026-12-12T23:30:31+00:00 — Display and Scroller normal-controls survival routes

Added scoped GameCore encounters driven by movement, attack and Select weapon switching. Rob uses the existing Lab Coat model, armor zero, cheat.ignore false and no refreshed invulnerability. Neither fixture directly damages an enemy, changes combat phases, teleports during combat or disables enemy attacks. Flame removes the vulnerable exterior/screen, then ordinary Select switches to chainsaw for the exposed internal target. Initial placement and a single-creature lab bay are test setup.

Display: four exterior flame contacts followed by six joint cuts, 109 simulation frames to defeat. Its lunge lands once, reducing Rob from12 to11 health; Rob survives. Scroller: five screen flame contacts followed by six body cuts, 122 simulation frames to defeat; Rob remains12/12 health. Both enforce damage order and report no browser errors. Each was rerun with a silent manual-step WebM capture plus final screenshot. These prove two basic weapon-combination routes, not all attacks, tactics, encounter balance, synchronized finishers or physical-device performance. Evidence: display/scroller-survival-game.json and .webm, display/scroller-survived-game.png.

Visual evidence follow-up: reviewed Display decoded flame/contact frames and its final grounded corpse screenshot. Scroller video capture proved unreliable: one capture froze during contact, and a serial rerun produced only2.565 seconds of decoded content rather than the complete aftermath. Do not count that WebM as complete death-animation evidence. Added an in-page canvas export to the Scroller fixture and reran the normal-controls encounter; scroller-survival-canvas.png shows Rob alive and the corpse grounded after defeat. Reviewed that image. Full Scroller recording remains outstanding.

inspect-recording.mjs now uses paused seek completion instead of requesting a future video frame after playback near the tail, samples proportional times for short clips, and writes diagnostic output before assertions. This avoids a decoder-callback timeout and invalid absolute-time assumption; visual review is still required to reject frozen/incomplete recordings. Manual-step recordings and their FPS overlays do not establish real-time or mobile performance.


### 2026-12-12T23:35:42+00:00 — Extinguisher normal-controls survival route

Added a single-creature GameCore survival fixture with armor zero, no cheat.ignore and no invulnerability refresh. Initial placement starts Rob100px away. Suppression connects after51 frames, reducing health12 to11. Ordinary attack/movement then produce six low drive-joint cuts followed by seven sustained core cuts; core damage only begins after joint failure. Rob survives and the machine is grounded/defeated; nozzle remains intact, demonstrating one valid drive/core defeat route rather than a mandatory nozzle sequence. No direct damage calls or forced combat phases are used. No browser errors.

Recorded and decoded a28.498-second silent manual-step WebM; reviewed early low-cut and late shutdown frames plus the final canvas image. Added a separate2D recording canvas to this fixture and the Scroller fixture to copy the completed game frame before requesting capture, including a final-frame flush. Evidence: extinguisher-survival-game.json/.webm, extinguisher-survival-canvas.png, decoded frame PNGs and recording JSON. This proves a basic survival route, not every attack, nozzle-disabling tactic or physical-device frame time.

Integration gap confirmed in current GameCore: creature-prototype spawns are gated by world.data.creatureLab.enabled. Author-controlled placement outside lab-enabled levels remains required; no readiness flags changed.

Scroller capture follow-up: with the separate recording canvas, reran the same normal-controls route and decoded17.297 seconds of silent manual-step footage. Reviewed the late frame: the Scroller now visibly falls backward after the screen/body sequence, rather than remaining frozen upright during contact. This replaces the earlier incomplete WebM. The in-page final canvas still supplies the grounded aftermath image. Evidence: scroller-survival-game.webm, updated recording JSON/frame PNGs and survival JSON. No real-time FPS claim.

### 2026-12-13T01:51:16Z — Authored creature placement outside the laboratory

Added all 15 C02–C16 creatures to the existing Level Editor NPC picker using stable `creature:<id>` placement types. Normal levels can spawn these without enabling laboratory mode or granting test equipment. Existing `creature-prototype:<id>` laboratory files retain their enabled-mode requirement. New authored placements generate a persistent `creatureProgressScope` once, preserving existing campaign scopes.

Optional level metadata now lives in `creatureEncounters`, with the existing encounter, structure, machine, cargo, duct-path and ceiling-path schemas. The authored object takes precedence over legacy `creatureLab` metadata and does not require an enabled flag. Export/import retains this data. Shared environment, machinery, cargo and progress readers use the same configuration accessor; saved component state accepts both placement prefixes with matching creature identities. This adds placement capability; it does not author campaign encounters or automatically supply suitable ceilings, ducts, anchors or machinery for every placement.

Validation: 53 focused unit tests pass (authored-level-tests.txt). Browser editor fixture selects and places all 15 through the existing NPC picker actions, exports/reloads the level, and spawns all 15 with preserved identities and no room-entry respawn (authored-editor.json). This checks the editor data/action path, not rendered mobile layout. An ordinary-level Extinguisher encounter using movement and attack survives with health12→11, defeats joints/core, and retains defeat/component state after export plus progress restoration (authored-extinguisher-survival-game.json). No lab metadata or direct enemy damage calls are used. Physical-device performance, wider survival routes and campaign encounter authoring remain outstanding. No production readiness flags changed.

### 2026-12-13T01:53:09Z — Caretaker normal-controls restraint and defeat

Added caretaker-survival-smoke.mjs with a scoped naturally running encounter, armor zero, cheat.ignore false and no refreshed invulnerability. Initial placement is50px from the creature; no combat phases are forced and no direct enemy damage calls are made. Its AI selects restraint, contacts Rob after57 frames and reduces health12→11. Holding ordinary attack disables the restraint arm in four contacts and releases the tether at combat frame46 with appendage-disabled. Up plus attack then disables the treatment arm in four contacts; six ordinary sustained cuts defeat the exposed core. Core damage begins only after both appendages fail. Rob survives, and no browser errors occur.

29 restraint, Caretaker motion/wheel and sound tests pass (caretaker-survival-tests.txt). Recorded37.302 seconds of silent manual-step footage and reviewed sampled restraint/cutting/aftermath frames plus the final canvas: the wheeled chassis stays planted with its patient and arms in the stopped pose. Evidence: caretaker-survival-game.json/.webm, caretaker-survival-canvas.png and decoded frame/recording artifacts. This establishes one normal-control survival/escape route, not every attack, flame strategy, encounter balance or physical-device performance. No production readiness flags changed.

### 2026-12-13T01:55:47Z — Excavator normal-controls survival and wreck traversal

Added excavator-survival-smoke.mjs using a scoped naturally running encounter, ordinary movement/attack/jump input, zero armor, cheat.ignore false and no invulnerability refresh. No direct enemy damage or forced phases. The charge hits once, reducing Rob12→11. Seven drive contacts and seven digging-arm contacts disable the mechanisms; every hydraulic damage event occurs during recovery or after grounded collapse. Seven subsequent core cuts defeat it. Rob jumps toward the exposed core and remains supported by the wreck after shutdown without overlapping its settled solid collision rectangle. No browser errors.

10 Excavator landing, shutdown and sound tests pass (excavator-survival-tests.txt). Recorded62.608 seconds of silent manual-step footage; reviewed sampled cutting and aftermath frames and final canvas, showing the collapsed planted chassis and Rob supported above it. Evidence: excavator-survival-game.json/.webm, excavator-survival-canvas.png and decoded frame/recording artifacts. This proves one survival route and wreck traversal, not every terrain-emergence configuration, attack, flame tactic or physical-device performance. Production readiness remains unchanged.

### 2026-12-13T01:58:13Z — Broadcaster normal-controls survival

Added broadcaster-survival-smoke.mjs with a scoped naturally running encounter, zero armor, cheat.ignore false and no invulnerability refresh. Its sonic pulse hits after63 frames, reducing Rob12→11. Ordinary up/attack disables each speaker in four contacts; six subsequent sustained cuts defeat the amplifier. No direct damage calls or forced phases; amplifier damage follows both speaker failures and Rob survives. No browser errors. Recorded36.153 seconds of silent manual-step footage and reviewed sampled upward cutting/pulse and stopped aftermath frames (broadcaster-survival-game.json/.webm and decoded artifacts).

The motion regression exposed an outdated test assumption: it selected vocal flesh using material==='skin', but atlas packing preserves surface==='skin' while consolidating material slots. Updated the selector to the persistent surface tag; the existing assertions now verify50 fully anchored tissue vertices plus moving vocal-fold weights, fixed anchors during emission and silence after both speakers fail. All9 Broadcaster sound/motion tests pass (broadcaster-survival-tests.txt). No gameplay behavior was changed to pass this check. This validates one defeat route, not enemy-attraction encounters, subjective audio quality or physical-device performance.

### 2026-12-13T01:59:16Z — Assembler normal-controls survival

Added assembler-survival-smoke.mjs with a scoped naturally running encounter, zero armor, cheat.ignore false and no invulnerability refresh. A real arm strike connects after53 frames, reducing Rob12→11. Ordinary up/attack disables both fabrication arms in six contacts each; seven sustained core contacts then defeat the machine. Core damage follows both arm failures. No direct enemy damage calls, forced combat phases or browser errors. This is a single-enemy fight and does not exercise rebuilding a partner.

14 Assembler sound/motion tests pass (assembler-survival-tests.txt). Recorded37.437 seconds of silent manual-step footage and reviewed sampled upward cutting/aftermath frames and final canvas: failed arms settle while wheels stay planted. Evidence: assembler-survival-game.json/.webm, assembler-survival-canvas.png and decoded artifacts. Together with earlier scoped survival fixtures, all13 physical C02–C16 creatures now have a basic normal-controls defeat route. This does not complete the roster acceptance audit: mixed-creature encounters, broader tactics/attack coverage, authored manifestation progression and mobile performance remain outstanding. No readiness flags changed.

### 2026-12-13T02:00:44Z — Authored Assembler/Loader repair and flame interruption

Added authored-repair-input-smoke.mjs comparing two ordinary-level encounters using creature:assembler and creature:loader placements and creatureEncounters metadata, without creatureLab. The existing development fixture establishes a disabled Loader lift before simulation; no damage calls or phase changes occur afterward. This is an explicit damaged-machine starting condition, not proof that Rob inflicted that initial damage. Both runs use zero armor, cheat.ignore false and no invulnerability refresh.

Left alone, the Assembler reaches the Loader and repairs its lift after approximately2 seconds of physical tool contact. In the interruption run, normal Select switches to flamethrower, then movement/attack produces real fire contacts during active assembly. A damaging contact changes assembly to stagger, clears its repair target/readiness, and leaves the lift failed. Rob remains12/12 in both runs; no browser errors. Initial instrumentation missed the runtime weapon adapter's 'fire' alias; corrected the observation hook to recognize both fire/flamethrower and reran, without changing gameplay logic.

8 shared repair tests pass (authored-repair-tests.txt). Evidence: authored-repair-input.json and completed/interrupted PNGs, visually inspected. These demonstrate repair and player interruption outside laboratory mode; they do not establish full mixed-encounter balance, video coverage or physical-device performance. Production readiness unchanged.

### 2026-12-13T02:03:41Z — Authored Extinguisher/Employee suppression and nozzle cutting

Added authored-suppression-input-smoke.mjs using ordinary creature: placements and creatureEncounters metadata with no laboratory mode. The existing fixture supplies an initially damaged Employee with a hot exposed power assembly before simulation; this is an explicit starting condition. No direct damage or forced phases are used thereafter. Rob has zero armor, cheat.ignore false and no invulnerability refresh.

After79 frames the Extinguisher's natural suppression cools the Employee power assembly from0.2625 to0 and coats that component. Rob then approaches and uses ordinary up/attack, landing six nozzle cuts. Nozzle failure stops protection; after two seconds all coating timers have expired. Both enemies remain alive with Extinguisher joints/core intact. Rob survived at9/12 in the initial run and10/12 in the recorded rerun; attack selection varies. Both runs report no browser errors.

10 shared spray tests pass, including per-component flame blocking/expiry, wall shielding, thermal pursuit and nozzle failure (authored-suppression-tests.txt). Recorded62.625 seconds of silent manual-step footage and reviewed sampled approach/upward cutting/aftermath frames plus final canvas. Evidence: authored-suppression-input-game.json/.webm, authored-suppression-input-canvas.png and decoded artifacts. This verifies a support-creature counter in a two-enemy encounter, not complete encounter balance, all firing angles or mobile performance. No production readiness flags changed.

### 2026-12-13T02:05:39Z — Unfinished authored-area history with ordinary movement

Added authored-unfinished-history-smoke.mjs using creature:unfinished placements and creatureEncounters metadata outside laboratory mode. Each area load supplies an initial player position; subsequent approaches/retreats use left/right input without teleportation, forced manifestation phases or invulnerability. Rob remains12/12 throughout. Three appearances in area A inform the next area's behavior: its manifestation remains watching beyond6 seconds (6.567 observed), permits an80px approach and vanishes at60px. Area transitions are invoked directly by the fixture, not by authored campaign doors.

Serialized progress restores prior observations3 and current-area observations1. Reloading nearby does not replay that appearance; walking beyond600px and returning triggers exactly one new observation, raising current count to2. No attack window or browser errors. The initial adaptation of the old teleport-based test waited too long because travel also advances encounter time; corrected its measurement without changing runtime behavior.

7 Unfinished history/motion/sound tests pass (authored-unfinished-tests.txt). Evidence: authored-unfinished-history.json and rendered PNG. This validates ordinary-level placement, movement-triggered behavior and save history, not a finished campaign sequence, authored machinery puzzles or physical-device performance. No readiness flags changed.

### 2026-12-13T02:07:09Z — Residual authored-level anchor route and persistence

Added authored-residual-input-smoke.mjs using creature:residual placement and creatureEncounters metadata with no lab mode. Initial placement puts Rob45px from the anchor; subsequent interaction uses ordinary attack, movement and Select weapon switching, with zero armor, cheat.ignore false and no invulnerability refresh. Hidden anchor health stays3 under chainsaw contact. Select equips flame; flame reveals the anchor without reducing health. Switching back enables three actual low-cut contacts, reducing health3→0 and neutralizing the manifestation. Rob remains12/12; no browser errors.

Serialized progress survives level reload: the Residual stays neutralized, its anchor stays dead, and both initial/restored anchor bottoms remain on the floor at672px. Six anchor placement/visual/audio tests pass (authored-residual-tests.txt). Evidence: authored-residual-input.json and reviewed reveal screenshot. This establishes a normal-control neutralization route and ordinary-level persistence, not every harmless variant, authored campaign puzzle, video coverage or mobile performance. No readiness flags changed.

### 2026-12-13T02:08:55Z — Playable single-creature encounter selection

Added Selected creature only to the existing gameplay laboratory Encounter selector. Loading/resetting this option keeps only the chosen bay's creature while preserving its authored environment, ceiling paths, ducts and harmless-Residual setting. The full roster, Rob/Couch Robot arena and three fixed pairs remain available. Invalid/non-creature selections report a descriptive error before replacing the current world. No gameplay controls or portrait editor layouts changed.

Checked level generation for all15 creature IDs, invalid IDs and the existing repair pair. Browser interaction checks load/reset Watcher, harmless Residual and Conduit in isolation, retain exactly the two weapons, preserve ceiling/duct data, then switch successfully to the Assembler/Loader pair. The wrapper fits390px without horizontal overflow; captured and inspected the portrait wrapper. Evidence: single-encounter.json and single-encounter-portrait.png. This is browser emulation, not physical-mobile performance approval. Direct entry: /tools/creature-lab/play.html?encounter=single; choose Bay, then Load encounter.

### 2026-12-13T02:10:54Z — Handheld lab controls and HUD viewport correction

Extended embedded-mobile-controls-smoke.mjs to select a validated encounter parameter and save separate per-encounter evidence. Ran the new single-creature mode with Android user-agent/touch emulation at390×844 and844×390. Real dispatched multi-touch input verifies movement+attack, Select switching while both remain held, no repeated switching while held, release, all directional inputs, jump, Start pause and resume. Exactly A/B/Select/Start and the two weapons remain. Unlike the previous width-only wrapper capture, these runs activate the actual handheld shell.

Rendered portrait review exposed a shared HUD bug: weapon labels centered using the physical canvas width while handheld rendering uses a wider logical viewport. GameCore now passes renderWidth into HUD.draw; HUD centers labels in that viewport, retaining its canvas fallback for other callers. Reviewed updated portrait/landscape captures: weapon labels clear the health panel and minimap. Touch checks pass again after the fix.

Three focused HUD tests pass, including the new logical-viewport regression. The broader gameplayHudCleanup suite has15 passes and2 failures in unrelated source-string expectations for spawn upgrade audio and portrait music/trigger guidance; these were not changed or reported green. Evidence: handheld-hud-tests.txt, handheld-hud-focused-tests.txt and embedded-mobile-single-controls-game.json/portrait/landscape PNGs. Manual-step emulation does not validate real-device frame times or touchscreen hardware. No production readiness flags changed.

### 2026-12-13T02:12:35Z — Finisher clearance between authored poses

Review found that legacy finisher selection checked only authored keyframe positions for Rob and his target. An obstacle between those positions could be missed. Added FinisherClearance.js and wired it into CombatRuntime's existing eligible-pool filter. It samples the runtime choreography (including procedural offsets) at30Hz and sweeps each sampled displacement in steps no larger than4px. Creature-specific grounded boot contact planning remains authoritative for those interactions. Anatomy, sockets, mass, posture and validated-choreography restrictions are unchanged; no new creature finisher is enabled by this change.

74 combat, eligibility, impact and clearance tests pass (finisher-clearance-tests.txt). Regression places an obstacle at60px between the eye-poke chase's authored travel keys, proves the old key-only test misses it, verifies rejection in both facings, and checks runtime selection falls back to another clear action. Independent target-motion coverage and all16 existing finisher paths on clear ground also pass. This is preflight positional clearance, not proof of every skinned-limb contact, moving-obstacle behavior or mobile frame cost. No production readiness flags changed.

### 2026-12-13T02:14:03Z — Finisher clearance geometry reuse

Measured the preceding clearance implementation and removed repeated choreography sampling. FinisherClearance now caches only local sampled/swept paths, invalidating them when duration or frames change. Every attempt still queries current player/enemy origins and current obstacle callbacks; no terrain-clearance result persists across attempts. Identical consecutive positions avoid duplicate collision queries.

76 combat/eligibility/impact/clearance tests pass, including newly blocked terrain after a cached clear path, moving the origin and editing travel after caching. A local Node benchmark of100 all16-finisher batches with trivial clear callbacks changed from1225ms/2768 queries per batch to63ms/1079 queries per batch. This is a single-run CPU microbenchmark including cold path construction, not game frame time, mobile GPU performance or physical-device approval. Evidence: finisher-clearance-tests.txt and finisher-clearance-cost.json. No readiness flags changed.

### 2026-12-13T02:15:26Z — Persistence identity for all world-authoring paths

Moved authored-creature progress-scope creation from LevelEditorCore's click-placement wrapper into World.setEnemy, covering direct placement and history replay. World.applyData also assigns an identity when importing an authored creature level without one. Existing scopes are preserved; prototype-only laboratory levels and ordinary non-creature levels do not gain one. Reset uses the stored world data and keeps the identity. Export/save must retain the generated scope for an originally unscoped import to keep progress across independent sessions; importing the original unsaved file again creates a new identity.

20 authored-level, progress and cargo tests pass (world-creature-scope-tests.txt), including direct placement, imported levels, reset, JSON export/reload and existing campaign scope preservation. Reran the browser editor path: all15 selected creatures place, export, reload and spawn with stable type identities (authored-editor.json; world-creature-scope-editor.txt). No production readiness flags changed.

### 2026-12-13T02:18:07Z — Partner placement in isolated encounters

Fixed the gameplay laboratory's Place partner action: it previously required the chosen partner to already exist, making it a no-op after loading a single creature. It now creates a missing live partner through the existing spawn adapter, reuses an existing live partner on repeated clicks, and assigns a unique transient encounter key so a defeated prior partner does not get returned as the new spawn. Placement searches near either side of the subject using actual body dimensions, checks terrain and avoids overlapping living enemies. If no position is clear, it removes the unplaced new actor and displays feedback. This remains a development control; no campaign spawn pools or gameplay buttons changed.

Browser checks pass for adding Employee beside isolated Broadcaster, no duplicate on repeated clicks, separated bodies, creating a replacement after the prior partner is marked dead, rejecting placement when all terrain checks are blocked, and reset removing transient partners. Existing Watcher/harmless Residual/Conduit isolation and the repair pair continue to pass. Evidence: single-encounter.json and partner-placement-run.txt. The dead-partner and blocked-terrain conditions are explicit test setup, not simulated combat/terrain destruction. No readiness flags changed.

### 2026-12-13T02:19:45Z — Authored Broadcaster recruitment and silencing

Added authored-broadcaster-call-smoke.mjs using ordinary creature: Broadcaster/Employee placements and creatureEncounters metadata without lab mode. Rob starts350px from the Broadcaster with zero armor, cheat.ignore false and no invulnerability refresh. Natural AI emits a400px call after91 frames. The Employee receives the Broadcaster's position (not Rob's), gains3 seconds of noise memory and moves42.7px toward that location over the next second. Enemy count stays2 throughout; no spawning occurs.

Ordinary movement/up/attack then disables both speakers in four contacts each while leaving the amplifier intact. Six seconds after speaker failure, no further calls have occurred. Rob remains12/12, both enemies remain alive, and no browser errors occur. No direct damage calls or forced phases are used. Four shared alert tests pass, including room-divider occlusion (authored-broadcaster-call-tests.txt). Evidence: authored-broadcaster-call-game.json, run log and reviewed final canvas. This demonstrates one recruitment/counter route, not every room connection, complete encounter balance or mobile performance. No readiness flags changed.

### 2026-12-13T02:22:57Z — Contact-driven mechanical withdrawal

Acceptance review confirmed that generic reaction and intent categories alone do not complete all22 requested Rob interactions. Added a reusable0.38-second two-handed saw-withdrawal reaction: after actual damaging chainsaw contact with a physical machine, ordinary movement away can trigger a brief arm draw-back and torso recoil. It does not lock input, move either participant, grant invulnerability or add a control. Contact expires after0.2 seconds, weapon switching clears it, and a0.6-second cooldown prevents repetition. Impacts/finishers take priority. Raw damage calls without a confirmed contact cannot manufacture the reaction.

22 reaction/mechanical-cut tests pass, covering both facings, contact gating, stale contact, movement toward the machine, weapon switching, cooldown and unchanged actor position/velocity. Browser fixture lands a low joint cut against Extinguisher, backs away using ordinary movement, observes the withdrawal while Rob moves, then confirms release and12/12 health without errors. Reviewed the native Rob rig pose capture (mechanical-withdrawal-game.json and mechanical-withdrawal-canvas.png). This provides mechanical disengagement feedback; it is not a physically embedded blade/tether simulation and does not complete embedded struggle or being lifted by an embedded saw. Those requested interactions remain open. No readiness flags changed.

### 2026-12-13T02:24:22Z — Active finisher terrain revalidation

Added a per-step swept clearance check before committing active legacy finisher motion. Terrain can change after preflight; blocked movement now cancels choreography before either participant is repositioned and releases the lock. After impact, only Rob's recovery path is checked because the existing death-motion system owns the target. Creature-specific grounded boot planning remains unchanged. Target ground-plane treatment matches preflight, preserving authored ground-contact poses; this is not skinned-body collision.

64 finisher/clearance/creature-impact tests pass (dynamic-finisher-clearance-tests.txt), including new obstacles blocking Rob or the target after a finisher starts, unchanged last valid positions, no premature kill/reward, and interruption after impact retaining death and exactly one reward. Existing16 impact/release checks at30/60/144Hz remain passing. This does not replace rendered contact inspection or physical-device performance validation. No readiness flags changed.

### 2026-12-13T02:27:57Z — Functional priority and real-floor clearance evidence

User clarified that art and materials do not need to be perfect. Prioritize functional creature behavior, readable attacks, correct contact, controls, defeat conditions and performance over cosmetic polish. Keep obvious visual defects that impair readability in scope; this clarification does not waive unfinished gameplay requirements or make the roster complete.

The browser finisher-floor fixture exercises all16 existing finishers in both directions using actual GameCore terrain collision queries. All32 requested actions reached impact and released their target locks on a clear floor. Adding a solid tile after eye-poke starts cancels before participant movement, leaves both actors at their last valid positions, releases the lock and does not kill the target. Rechecked saved result assertions. Evidence: tools/creature-lab/finisher-floor-smoke.mjs and artifacts/creature-lab/finisher-floor-game.json. This directly steps the combat runtime with fixture actors; it is not a normal-input full-loop, rendered limb-contact or physical-mobile performance acceptance test.

### 2026-12-13T02:31:07Z — Contact-driven Demolisher actuator struggle

Added configurable sawBinding on Demolisher actuators and a shared MechanicalSawBinding runtime. Two confirmed damaging contacts into the same live assembly within the contact window start a brief two-hand struggle. Protected armor, failed parts, raw damage and stale contacts cannot create it. The existing blade collision and component damage remain authoritative. Small grip/body pulses use the native Rob pose, capped at0.7seconds with a cooldown. Attack release, retreat, airborne state, weapon switch, participant death/removal, component failure, lost contact, restraint and finisher takeover release it. Retreat can use the existing withdrawal reaction. No new control, input lock, forced world position, damage immunity or creature finisher eligibility was added.

26 contact/reaction/cutting tests and66 existing native gameplay-character tests pass. Browser mechanical-binding-smoke uses ordinary held attack through actual GameCore updates against a live Demolisher, with zero armor and cheats disabled:73 struggle frames across the fight,22 component damage events, Rob12→10health, both actuators disabled during recovery, then core defeated, no browser errors. Reviewed mechanical-binding-struggle.png for native pose/contact placement. Evidence: mechanical-binding-game.json, mechanical-binding-tests.txt, mechanical-binding-rig-tests.txt. This is manually stepped browser gameplay, not physical-device performance or a complete motion recording. The short contact-driven animation does not implement a blade-tip constraint that carries Rob with a moving socket; being lifted by an embedded saw remains unfinished. No production readiness flags changed.

### 2026-12-13T02:37:33Z — Embedded-saw lift through the Excavator boom

Extended the shared binding with an optional articulated contact socket. Excavator digging-arm catches now produce a short hydraulic upward resistance response. Rob follows the contacted joint displacement after normal player/enemy updates, retaining his initial contact offset rather than snapping onto the joint. Every displacement is swept in2px steps through existing terrain clearance. Lowering motion, excessive/teleported movement, component failure, death, lost contact, timeout and existing release inputs break the catch. The carry is bounded to55px and0.7seconds, introduces no extra control or invulnerability, and returns to normal gravity. Native Rob holds the two-hand cutting grip with bent hanging legs instead of the free-fall arms. Hydraulic response settles independently after release; failed mechanisms stop raising and blend out over0.2seconds.

The first full encounter check correctly failed its lift assertion: the preexisting recovery animation did not raise the contacted part. Added the explicit boom resistance motion rather than weakening that assertion. The subsequent ordinary-input GameCore encounter passes:39 lifted frames, Rob12→11health, Excavator defeated through normal component cuts, no browser errors. Reviewed the maximum-lift image and a later defeat frame. Saved a71.410second silent manually stepped recording; decoded multiple changing frames. Evidence: mechanical-lift-game.json/.webm, mechanical-lift-pose.png and mechanical-lift-game-recording.json. Recording timing/FPS is not physical-mobile performance evidence.

Validation:95 reaction/cutting/native-animation tests passed before the final two focused cases;15 overlapping binding/Excavator articulation, landing and shutdown tests passed; dedicated two-hand hanging-grip and failed-mechanism settling regressions also passed. Final binding rerun passed8 cases before adding the separately passing failure case. Swept ceiling rejection, both facings, real joint upward movement, release without changing jump velocity and no snap on mechanism teleport are covered. The stored contact uses the component joint center plus initial relative offset, not a full rotating blade-tip IK constraint. Detailed rotating-surface contact, physical-device performance and remaining roster acceptance remain open. No production readiness flags changed.

### 2026-12-13T02:41:52Z — Forward mechanical thrust and contextual tap contact

Bound forward-thrust intent to a native two-hand mechanical pose. Short forward holds extend the saw; continued holding crossfades to sustained cutting. Release retains a short recovery. GameCore sets the contact pose before the existing tap damage query, and mechanicalCutActive routes that query through the actual rig blade segment instead of the broad generic rectangle or automatic lunge. Both native render and collision-pose adapters carry the new weight. Low, overhead and sustained cuts retain priority; airborne/dead/finisher/reaction states cannot commit the forward thrust. No actor repositioning or additional gameplay input.

Nearby physical machine targets now take contextual priority over the legacy anchor shot when releasing B. Outside this context, existing anchor behavior is preserved. The initial pose test exposed insufficient support-hand extension; modest shared spine lean now permits both grips to advance within the existing rig constraints.101 cutting, binding, reaction and native-rig tests pass, including both facings, recovery, sustained transition and unchanged root position.

Actual GameCore Caretaker full-fight rerun passes with zero armor/cheats:12→11health, both arms/core disabled, creature defeated, no browser errors. The separate press/release fixture enables the anchor ability, taps B for six frames, observes real blade contact with the protected core at full thrust weight, verifies recoil without protected-core damage, no anchor activation, retreat movement and reaction release. An earlier version of that fixture incorrectly expected exposed-arm damage from this initial position; its assertion failed and contact inspection showed protected-core contact, so the fixture now explicitly validates the protected interaction rather than asserting a damage bypass. Reviewed the contact pose screenshot. Evidence: mechanical-thrust-final-tests.txt, mechanical-thrust-game.json, mechanical-thrust-contact.png, mechanical-thrust-tap-run.txt and mechanical-thrust-caretaker-survival.txt. These checks do not establish every creature interaction, complete22-category coverage or physical-mobile performance. No readiness flags changed.

### 2026-12-13T02:46:00Z — Local creature contact reactions

Added CreatureContactReaction as a short additive response at the damaged component joint. Saw and flame contacts use distinct pulses; larger individual damage yields a stronger recoil, scaled by creature stagger resistance. Only actual positive, non-failing damage starts a response. At most four joints react concurrently; continuous damage does not reset an in-progress pulse every frame. Poses stay inside the joint rotation limits and expire after0.38seconds. Existing attack clocks, AI windows, failure/defeat motion and Conduit contact animation retain ownership. Support links and any ancestor that would displace their planted feet are excluded. This provides local hit feedback, not a universal attack interruption or a replacement for anatomy-specific reactions.

34 focused contact, rig collision, cutting and binding tests pass. A separate roster test verifies a visibly responding non-support surface on every physical roster rig except Conduit, which retains its specialized segment reaction; intangible forms are excluded. The Caretaker browser fight records66 reaction frames across treatment/restraint arms, still connects a natural grab, permits cutting free, defeats through component rules, and leaves Rob at11/12health with no browser errors. Reviewed a clean post-hurt contact pose capture. The Excavator browser regression also passes with39 carried frames, Rob11/12health and normal defeat; the contact overlay does not break the caught-saw lift.

Evidence: contact-reaction-final-tests.txt, contact-reaction-roster-tests.txt, contact-reaction-game.json, contact-reaction-pose.png and contact-reaction-lift-regression.txt. Browser encounters are manually stepped. Roster joint checks prove bounded local movement, not complete visual acceptance of every attack/contact at every frame or device performance. No production readiness flags changed.

### 2026-12-13T02:50:18Z — Flamethrower retreat facing, aim and gait

The existing flame simulation preserved its old direction during reverse movement, but Player facing and the native weapon could turn away, and the preserved aim also froze vertical changes. Added a shared pure aim resolver and synchronized body facing/aim before reading the actual weapon muzzle. Held B retains horizontal facing when movement reverses; up/down can still steer while retreating. Releasing B or switching away clears held aim, so the next burst can face the new movement direction. Legacy stationary gamepad aiming preserves diagonals. Grounded downward firing uses the existing crouched stance. No new input or movement-speed change.

Added a native backpedal loop and direction-aware crouch stepping. The rearward-moving foot lifts; the forward-moving foot stays down relative to the retreating body. Death, hurt, air movement and landing retain pose priority.73 aim/native-character tests pass, including both facings, vertical changes, release/restart, gamepad diagonals, grip preservation and loop continuity.

Browser fixture uses normal movement/B through actual GameCore updates against Scroller in both directions: Rob moves54px backward while facing/fire direction remain toward the target,13 real flame-contact checks succeed in each case, up/down diagonals adjust during retreat, release clears aim and a new burst turns around. Current-pose muzzle and stream origin match exactly, health stays12, no browser errors. Initial screenshot exposed an attachment-loading issue in the manually stepped fixture; it now waits for the real weapon attachment before firing, and both resulting screenshots were reviewed. Evidence: flame-retreat-tests.txt, flame-retreat-game.json, flame-retreat--1.png, flame-retreat-1.png. These are short controlled-input interaction checks, not a complete creature defeat, all-device input acceptance or physical-mobile performance measurement. No readiness flags changed.

### 2026-12-13T02:55:42Z — Heavy creature knockback and grounded recovery

Connected successful, nonlethal heavy contacts from designated Demolisher, Excavator, Loader, Compactor and Assembler attacks to a short shared knockback/recovery. Ordinary invulnerability/armor and damage remain authoritative; blocked damage does not restart a reaction. The decaying impulse integrates consistently across frame rates, sweeps in2px steps against terrain and stops at walls. Loader retains its existing push without a second impulse. Recovery waits for grounded state and reuses native landBrace; death, finisher takeover, restraint or a jump cancels it. No new button, movement lock, weapon restriction or invulnerability. This is a grounded brace recovery, not a new prone ragdoll get-up sequence.

Pose review/tests caught two issues in the initial reuse: a stance-height pop at the end and low-cut crouching stacked on top of the brace. Recovery now blends both skeleton and weapon orientation against the underlying current pose; brace suppresses competing cutting weights during its peak. Per-rig snapshot storage is reused.83 impact, reaction and native-character tests pass, covering both directions,30/60/144Hz displacement, walls, airborne landing, jump/death cancellation, no duplicate Loader shove, planted feet, end stance and no double crouch.

Actual GameCore Demolisher fight passes after the pose fixes: Rob12→10health, 39 recovery frames, both actuators/core defeated normally, no browser errors. Reviewed updated recovery capture. Evidence: heavy-impact-final-tests.txt, heavy-impact-game.json, heavy-impact-recovery.png and heavy-impact-run.txt. This manually stepped single-creature fight is not all-heavy-attack visual acceptance, all22 interaction-category completion or physical-mobile performance evidence. No readiness flags changed.

### 2026-12-13T03:01:03Z — Full roster gameplay regression and accurate lab eligibility

Added a sequential roster-gameplay-regression runner that preserves each existing encounter fixture’s assertions, stores individual logs, records per-case runtime source fingerprints, and reports failures rather than stopping at the first one. All15 routes pass against one unchanged set of runtime sources:13 physical-creature survival/defeat routes, Residual anchor reveal/neutralization with restoration, and Unfinished observation/history behavior. Evidence: artifacts/creature-lab/roster-regression/report.json and per-creature logs. Each physical route tests one authored approach with ordinary weapon/input adapters and survival, not every attack or strategy. Manifestation checks use explicit encounter/area setup. This is manually stepped browser regression, not a production-readiness certificate or real-device performance measurement.

Fixed laboratory eligibility reporting, which previously passed only component state and therefore omitted actual model sockets and validated choreography. The bench now reports rule eligibility against the real rig and includes per-finisher results in diagnostics, explicitly reserving health/contact/reach/terrain checks for gameplay. Removed stale claims that no models or sockets exist. A390px browser check exposed a small overflow in the existing controls/table; wrapping labels, bounded selects and table text now keep it within the viewport. Two unit tests plus browser button interactions pass, and the portrait result was reviewed. Evidence: lab-eligibility-tests.txt, lab-eligibility-browser.json and lab-eligibility-portrait.png.

This audit also corrects an assumption: only Scroller currently supplies the validated boot choreography and anatomy sockets. Display remains blocked by missing sockets (and lift actions are intentionally disallowed). The initial test incorrectly expected a Display boot; inspected runtime metadata and changed the test to verify that real restriction, without enabling unvalidated gameplay. Display-compatible finisher socket/choreography integration remains a concrete next gap. Art/material perfection is not a blocker under the user’s revised priority, but remaining interaction coverage, authored campaign integration and target-device performance still require work. No readiness flags changed.

### 2026-12-13T03:07:42Z — Display grounded boot integration

Bound Display anatomy sockets to its exposed steel frame (joints component), including abdomen contact on the lower rib. Socket containment and pose/LOD consistency checks pass. Enabled only the grounded boot; lifting, throwing and wrestling remain ineligible. Shared boot approach/knockback now accepts Display with the same vulnerability, health, actual foot contact, facing and swept terrain checks as Scroller. The target stays stationary until impact and retains its own component failure, defeat model and saved neutralization.

Reviewed contact and fallen-frame screenshots in both directions. Real GameCore handleAttack/tickFinisher paired fixture passes with production approval metadata, without overriding that metadata: 7.82px approach, .893px contact height error, target unchanged before impact, 27.79px grounded knockback, native defeat, no browser errors. The fixture explicitly sets exposed shell/low core health; it does not establish a complete normal-input burn/cut/boot route. Seventeen focused unit tests pass, including saved Display defeat and refusal of incompatible finishers. Lab browser checks correctly show boot rule eligibility after shell failure and no overflow at390px. Evidence: display-boot-paired-audit.json and screenshots, display-approval-tests.txt, lab-eligibility-browser.json. Updated lab expectations supersede the previous missing-socket restriction.

User clarified that art/materials need not be perfect. Prioritize functional completion and readable encounters; cosmetic perfection is not an acceptance blocker. Remaining campaign integration, wider synchronized-animation/attack coverage and real-device performance validation remain open. No roster readiness flags changed.

### 2026-12-13T03:14:44Z — Display normal-input finisher route and recovery availability

Full-fight testing found two real integration gaps beyond the earlier paired pose fixture. Boot planning rejected recovery because the preceding attack id remains recorded until recovery ends. Recovery now permits a boot while anticipation and active phases remain rejected. Separately, a short B release with the anchor unlocked selected the anchor before checking finishers. Extracted the existing nearest-eligible finisher selection into GameCore.tryNearbyFinisher and invoke it before the optional anchor/obstacle fallback on release, retaining all health, anatomy, visibility, contact and clearance checks. Held attacks use the same selector. No additional controls.

New display-boot-fight-smoke drives only B, Select and horizontal movement after initial lab/player placement. It earns shell failure and core damage, backs away from a lunge, and taps B during recovery with valid reach. No health/AI/contact overrides after setup. Its automated controller reads contact availability to time the tap; this is not a human difficulty assessment. Final recorded run: boot starts, zero anchor shots, Rob12→12, exposed joints fail through normal chainsaw damage, no browser errors. Evidence: display-boot-fight-game.json/.webm/.png and run.txt. The recording is manually stepped; its FPS display is not real-device performance evidence.

Paired browser fixture now covers idle and recovery in both directions, explicitly rejects anticipation/active planning, and passes all four cases with unchanged target position before impact and grounded collapse. Reviewed recovery contact and final fight screenshots. Both browser tools disable HTTP cache and bypass service workers to load current sources.74 combat/clearance/component regression tests pass, including the16 existing finishers. Evidence: display-boot-paired-audit.json, phase-labelled screenshots, display-input-regression-tests.txt. Full roster/campaign integration and broader acceptance remain incomplete; no readiness flags changed.

### 2026-12-13T03:27:00Z — Shared component collision bounds optimization

Replaced eight-corner vector transforms for each creature component with affine center/half-extent projection. Collision boxes, socket locations, pose sampling and damage routing retain the same semantics; no broader boxes or simplified collision meshes were substituted. The reference enumerates corners independently, covering all15 rigs, attack/locomotion/defeat clips, both facings, explicit poses, translated bindings, nonuniform reflected scales and zero-size sockets.32 focused tests pass, including rendered surface containment and boot clearance.

Local Node CPU microbenchmark alternates seven batches of200 queries after warmup. Median speedup across the15 per-creature results is1.19x. Watcher initially measured0.87x during concurrent work; a separate follow-up measured1.15x. These noisy local CPU timings are not whole-game FPS, GPU measurements or target-mobile acceptance. Evidence: contact-bounds-final-tests.txt, contact-bounds-benchmark.json and contact-bounds-benchmark-watcher.json. Full roster gameplay regression is running; final result follows below.

Inspected ordinary encounter spawning, room identity and area-scoped persistence before considering campaign placement. Asked which existing saved level should receive encounters (Game/level0/level01/level1); no campaign level was modified pending that choice. Shared implementation work continues independently.

Validation completed 2026-12-13T03:46:27Z: all15 gameplay routes passed against one unchanged runtime fingerprint (13 physical survival/defeat routes, Residual anchor neutralization/restoration, Unfinished observation/history). Report: artifacts/creature-lab/roster-regression/report.json; contact-bounds-roster-run.txt. This proves those routes still work after the shared collision change, not every attack/contact configuration or production/mobile acceptance. Goal remains open.

### 2026-12-13T04:08:31Z — Rob reaction to destroyed floor support

Connected confirmed creature terrain destruction to a short native balance/impact reaction when removed tiles were directly under grounded Rob and no surviving tile supports his collision footprint. Nearby rubble, airborne/dead players, existing reactions, finishers and restraints do not trigger it. The reaction does not change health, position, velocity, grounded state, movement controls or gravity. Existing fall and landing animation/physics complete the response. Cosmetic debris remains harmless.

16 terrain/reaction tests pass. A controlled browser strike fixture invokes the real designated-terrain destruction callback with a supplied contact box, then runs ordinary player physics: floor-loss cause observed, Rob falls from y654.83 to836.08, lands, remains12/12health, no errors. Reviewed terrain-reaction.png. This fixture isolates the destruction-to-player response; it is not a claim that the Excavator naturally attacks flooring toward a player standing above it. The first autonomous same-height trial correctly did not destroy the floor because downward digging seeks a disturbance below. Retained that behavior. Separately reran the existing autonomous Excavator lower-disturbance scenario: designated floor breaks, machine falls/lands, zero attacks while unsupported, no errors. Evidence: terrain-reaction-tests.txt, terrain-reaction-game.json/.png, terrain-reaction-excavator-regression.txt. Manually stepped captures are not mobile FPS evidence. Full program remains active.

### 2026-12-13T04:11:49Z — Visual component and weak-point inspection

Added an optional Component bounds / weak points overlay to the existing inspection bench. It projects the actual articulated collision shapes using the selected clip/pose and highlights the component selected in the contact controls. Exposed, protected and disabled states come from the same component rules as gameplay; selected state is labelled in the canvas and an accessible text status. Dashed outlines distinguish protected/disabled boxes. Preview pose and behavior-simulation exposure are explicitly described as separate sources. Intangible rigs retain their absence of damageable body colliders; no weak points are invented, and only Residual shows the anchor-inspection hint.

Three focused tests cover recovery-only exposure, progressive core unlock, component failure, moving articulated bounds, source immutability and intangible rigs. Browser interaction confirms Display shell/frame protection→exposure→disabled status, Residual guidance, no renderer error and no horizontal overflow at390px. Reviewed component-overlay-portrait.png. Evidence: component-overlay-tests.txt, component-overlay-browser.json and component-overlay-run.txt. This adds the missing visual component/weak-point mapping; it is not an additional gameplay control or a production acceptance claim.

### 2026-12-13T04:14:08Z — Individual material-map inspection

Added raw base-color, normal, roughness, metallic and emissive atlas views to the inspection bench Surface selector. These display the matching packed LOD0 image directly, without model lighting or material shading. The existing packed-map loader verifies mesh and surface hashes and reports stale/missing bakes; inspection does not substitute a different map. Pose/rotation/rig/Rob/component controls are disabled for flat atlas views and restored on return to the 3D runtime material view. Canvas image-smoothing state is restored after drawing.

Browser checks pass for all five map choices, nonempty image output and control restoration; all15 creature packed map sets load with current identity checks. Portrait remains within390px. Reviewed raw normal and roughness captures. Evidence: atlas-inspection-browser.json, atlas-inspection-run.txt, atlas-map-*.png and atlas-runtime.png. This completes separate inspection access for these stored maps, not a claim of final material artistry or whole-roster production acceptance.

### 2026-12-13T04:18:04Z — Live gameplay performance capture

Added a15-second performance capture and JSON export to the existing playable laboratory debug controls. Capture wraps actual game.update/draw only for its duration and samples the game frame window requestAnimationFrame cadence, with update/draw counts and bounded sample storage. Reports frame p50/p95/max, average sampled FPS, synchronous update CPU and draw-submission CPU, slow-frame count, renderer resource counts/draw counters, canvas/DPR/user agent and WebGL renderer identity. No GPU elapsed-time claim or automatic readiness verdict. Hidden, paused, timeout, cancelled and no-sample cases remain distinguishable; reset/visit/partner changes cancel capture. Methods, frame callbacks, timers and listeners are restored on completion/cancellation.

Three focused lifecycle/statistics tests pass. Real-time browser UI capture/export completes, preserves portrait width390px and produces a report; screenshot reviewed. This environment reported 4.16FPS for the single Demolisher encounter with Rob at1100px canvas width. Renderer is ANGLE (Mesa, llvmpipe (LLVM 20.1.8 128 bits), OpenGL 4.5). This is software-rendered local browser evidence, not phone GPU performance or satisfaction of the16.7ms target. It exposes poor frame pacing here and makes the same measurement available on target hardware. Evidence: live-performance-tests.txt, live-performance-local-browser.json, live-performance-run.txt and live-performance-portrait.png. Real target-device one-large/three-complementary encounter validation remains outstanding.

### 2026-12-13T04:21:40Z — Shared melee volume and attack-phase inspection

Extracted the existing CreatureEntity melee-box calculation into CreatureAttackBoxes and use it unchanged for runtime damage and laboratory diagnostics. Failed appendages remain excluded; spray/electrical/projectile/sensory effects retain their separate contact systems instead of acquiring rectangular melee damage. The playable lab Contact boxes / attack phases option now labels anticipation/active/recovery and distinguishes a live damage window from spent or inactive contact. Each component name is drawn once rather than repeated for every shape.

39 focused tests pass, covering actual articulated boxes, failed components, live/spent/recovery windows, ranged exclusions, existing combat and contact behavior. Browser inspection drives a real Demolisher ball-sweep through all three phases, verifies labels and toggle-off behavior, and captures each stage. Reviewed active contact capture. This manually stepped inspection uses player invulnerability to observe a full cycle; it is not survival or FPS evidence. Artifacts: attack-box-tests.txt, attack-overlay-browser.json, attack-overlay-*.png and attack-overlay-run.txt.

Animation audit remains open: generated turn/alternate-idle clips exist, but CreatureEntity currently assigns facing directly during idle/activation and specialized motion may also change it. Clip existence alone does not demonstrate a believable runtime turning transition; this is a concrete remaining animation integration item. No roster completion flags changed.

### 2026-12-13T04:26:40Z — Tracked turning integration and revised priorities

Extinguisher now performs a continuous tracked turn before choosing its next attack. The chassis and contact geometry share the same yaw, wheels and belts counter-rotate, and belt phase persists after the turn. Conservative sweep clearance pauses turning near terrain or Rob; failed locomotion prevents starting a turn. Noise-investigation movement requests also use this transition. This integration currently applies only to Extinguisher; other creature anatomies still require their own runtime turning review.

22 focused turning, tracks, spray and Extinguisher motion regression tests pass. The existing actual-game survival route also passes: Rob survives12→11, joints and exposed core are disabled through normal damage, native defeat occurs, no browser errors. Evidence: tracked-turn-regression-tests.txt and tracked-turn-survival-run.txt. Dedicated visual review of the turn remains pending; these results do not imply whole-roster animation completion.

User reports performance has been fine in their tests and explicitly asks not to prioritize it yet. Defer performance optimization and additional performance validation; do not treat missing target-device measurements as a blocker for current playable-roster work. Preserve existing instrumentation for later use. Art/material perfection likewise remains deferred. Current priority is functional creature behavior, animation correctness, contact alignment and playable integration. This supersedes earlier notes treating performance validation as a current completion priority; it does not fabricate measured device results.

### 2026-12-13T04:27:57Z — Tracked turn runtime inspection

Added a dedicated actual-game Extinguisher turning fixture. Both directions complete in48 updates at60Hz (.8seconds), maximum yaw increment .09812radians, zero attacks during turning and zero browser errors. Captured midpoint and endpoint for both directions; reviewed the midpoint image with chassis and tracks remaining above the floor. Fixture explicitly positions Rob and initializes idle/facing to exercise both turns; it is manually stepped, not performance evidence. Evidence: extinguisher-turn-browser.json, extinguisher-turn-run.txt and extinguisher-turn-*-middle/end.png.

Added regression coverage for a turn paused by newly obstructed clearance, preserving track phase and yaw, then resuming without snapping; stagger also retains partial yaw until idle resumes. All4 focused turning tests pass (tracked-turn-interruption-tests.txt). This closes the pending dedicated Extinguisher turn inspection, not the broader roster animation audit. Performance remains deferred per user direction.

### 2026-12-13T04:28:47Z — Keep passive behavior running during turns

Runtime review found the committed-turn early return also skipped cooling, attack cooldown expiry and noise-memory updates. Added a suspendActions observation to the shared behavior update after its passive status/hearing work, before phase progression and action selection. Turning now invokes this path, including when sweep clearance is obstructed. It does not attack or advance activation while turning, but heat and timers continue and nearby chainsaws refresh hearing normally.

29 focused combat, spray and turning tests pass. New actual-entity regression holds clearance blocked for60 updates: heat1→.88, cooldown2→1, noise memory2→1, then revving refreshes memory to3 and updates its position. No turn progress or attacks occur while obstructed. Evidence: turn-passive-status-tests.txt. Broader anatomy-specific turning integration remains open; this fixes passive simulation continuity in the implemented tracked turn.

### 2026-12-13T04:44:43Z — Employee caster pivot and shared turn integration

Generalized the tracked turning module as CreaturePivotTurn and added Employee chair pivots. It turns through a continuous .65second yaw before movement/attack selection, uses the existing sweep clearance, stops when wheels fail, and preserves passive cooling/cooldown/hearing updates. Sound investigation requests the same turn. Extinguisher retains its .8second tracked transition and independent track travel. Charges and spinning attacks remain committed rather than steering toward Rob mid-attack.

Added5 caster fork joints to all Employee LOD rigs. Each paired tire is a child of its fork, with the fork hardware bound to its swivel and the chair spokes remaining fixed. During a pivot the casters steer toward their circular travel direction and roll by projected travel; steering eases back to straight at completion while rolling offsets persist. Neutral geometry and UVs remain compatible with stored map hashes. Refreshed the Employee paint-kit export with the new rig; added optional creature IDs to the export tool so unrelated kits remain untouched and the15-entry index is retained. Verified the archive includes all5 forks and matching geometry/surface maps.

Actual-game browser fixture completes both turns in39 updates at60Hz, maximum yaw step .120804radians, no attack during the turn and no errors. Reviewed midpoint screenshot: chair and tires remain grounded. Existing full survival route passes after the change: Rob12→11, wheel cuts expose power, native power shutdown defeats the Employee, no errors. Captures are manually stepped, not performance measurements. Evidence: employee-turn-browser.json, employee-turn-*-middle/end.png, employee-turn-survival-run.txt, employee-turn-export.txt.

Initial rig/motion/LOD/tracked regression20tests pass; new chair-turn/tracking tests8pass. Updated the sound investigation expectation to allow pivoting before translation, retaining eventual pursuit and no distant visual tracking while shorted. Surface tests pass. Full combined regression result follows. Broader creature turning/interaction audit remains open; no roster completion flags changed.

Combined validation completed: ℹ tests 30; zero failures. Evidence: employee-pivot-regression-tests.txt.

### 2026-12-13T14:00:01Z — Powered wheel turning, clearance and Caretaker treatment approach

Added grounded powered-base pivots for Caretaker(.9seconds), Broadcaster(1.1seconds) and Assembler(1.2seconds) using the shared turn/clearance/passive-update path. Left/right wheel rotation is derived from each wheel lateral offset and radius, accumulates across turns and remains continuous when attacking or moving again. Attack selection waits for the pivot. Existing grab/repair/attack articulation is preserved. No rig or texture changes for these3 creatures.

Close-range fight validation exposed a real deadlock: the conservative turn sweep could overlap Rob before the turn began. All supported pivot bases now move slowly away to gain clearance, using ordinary swept terrain/cargo collision and damage-scaled mobility. A partially completed turn pauses instead of translating through Rob. Tests cover the close approach→clearance→turn sequence and a blocking wall.

After gaining turn clearance, Caretaker exposed a second issue: range-filtered selection repeatedly chose injection and never approached for shorter restraint attacks. It now selects and retains an eligible treatment intention, moves into its range, then begins the normal telegraph. Failed appendages invalidate the intention; losing visibility abandons it. History still controls variety. The initial failing fight was useful evidence and was not fixed by moving the test player or bypassing contact checks.

Validation:25 pivot/rig/motion tests and16 Assembler/Broadcaster attack tests passed before the clearance follow-up;15 focused clearance/turn tests and31 behavior/approach tests pass afterward. Real rendered turns pass in both directions for all3, with no attacks during pivots and no browser errors. Reviewed midpoint captures for all3. Full unchanged survival fixtures pass after the approach fix: each ends with Rob12→11 and the creature defeated through its component sequence. Caretaker naturally restrains at194frames and ordinary saw input cuts free after46furtherframes. Assembler repair regression also passes, physically contacting and restoring a disabled Loader. Evidence: powered-pivot-regression-tests.txt, powered-pivot-attack-tests.txt, pivot-clearance-tests.txt, caretaker-approach-tests.txt, {caretaker,broadcaster,assembler}-turn-browser.json and turn screenshots, {caretaker,broadcaster,assembler}-pivot-survival-run.txt, assembler-pivot-repair-run.txt. These are manually stepped gameplay checks, not performance acceptance.

The review browser and server were absent during final validation (CDP connection refused, no processes); restarted existing start-review-browser.sh and tools/dev_server.py8000, confirmed HTTP200 and CDP Chrome142, then completed the fight checks. Server remains on8000. Remaining anatomy-specific turning, wider interactions and completion audit remain open. No completion/readiness flags changed.

### 2026-12-13T14:05:21Z — Functional alternate idles and Watcher perception

Audit found alternate-idle clips were mostly copies and runtime never selected them. Added distinct non-support-joint gestures for12physical creatures: suspended-ball settling, optics scan, bucket/tool checks, patient/head motion, fork-carriage check, chamber-jaw check, speaker-bank movement, nozzle check and fabrication-grip movement. Employee retains its authored slower typing variant. Bakes start/end at the corresponding normal idle pose and preserve support transforms. No additional geometry or texture work. Regenerated all13 physical creature paint kits; verified distinct alternate tracks and matching geometry/surface-map metadata in every archive.

Runtime tracks uninterrupted calm idle time and selects a2second alternate after6seconds, repeating on a14second cycle. Normal idle and alternate use the same phase clock for matched boundaries. Movement, attack phases, restraints, pivots, injury/heat, dormant states and manifestations do not receive these calm gestures. Existing damage overlays remain authoritative.

The browser check uncovered that Watcher ceiling locomotion followed live player position despite failed visibility. It now follows only a visible player or its last heard disturbance, keeping hearing investigation while removing silent through-wall tracking. Tests cover unseen stationary behavior and following an old sound position when the silent player moves elsewhere. Its actual flame→grounding→chainsaw survival route still passes: Rob12→12, optics then legs then exposed core disabled, no errors.

21 idle/damage/perception tests pass and21 Watcher/Employee motion regressions pass. Browser fixture renders all13 physical creatures in alternate-idle after390entity updates with no errors, using actual game renderer. It isolates calm entity ticks from full physics; Display is explicitly activated and Conduit explicitly inspected after its duct traversal, with waiting-duct dormancy checked first. This is animation/render evidence, not an autonomous encounter or FPS claim. Reviewed Watcher and Display captures. Evidence: idle-variation-final-tests.txt, idle-watcher-motion-tests.txt, idle-variation-browser.json, idle-variation-*.png, idle-variation-exports.txt, idle-watcher-survival-run.txt. Other roster animation/interaction work remains open; no completion flags changed.

### 2026-12-13T14:08:41Z — Component-attached retained-heat feedback

Added visible retained-heat feedback driven by existing component heat rather than a new damage system. Confirmed flame contacts remember their articulated joint; sources follow its live component bounds during attacks. Machinery smokes, Employee cables spark, and susceptible Scroller body/Display exterior show small flames. Extinguisher and manifestations do not acquire burning effects. Sources fade with cooling and disappear on suppression, component failure or defeat. At most4 hottest components emit; upward effects are bounded by the existing world beam clip and canvas clipping. No passive damage, new controls or changes to fire resistance.

20 focused heat/contact/spray tests pass. Controlled browser fixture uses actual flame-contact and damage adapters, then the game renderer: Employee cable sparks, Caretaker arm smoke, Display exterior flames, no Extinguisher burning, suppression removes all sources, no errors. Reviewed Employee and Display screenshots. This fixture isolates contact feedback rather than claiming a full player-input fight. Evidence: heat-visual-final-tests.txt, heat-visual-browser.json, heat-visual-run.txt and heat-visual-*.png. Broad creature completion remains open.

### 2026-12-13T14:13:34Z — Complete Scroller recording and current audit summary

Resolved the previously documented incomplete/frozen Scroller recording. Added a development-only deterministic frame recorder: VP8 WebCodecs encodes each sampled canvas frame with simulation timestamps, then writes WebM with keyframe clusters, duration, cues and seek index. No runtime dependency or gameplay controls added. Recording is silent, like the previous canvas-only capture; audio integration remains separately tested. Sources/format reference is recorded in frame-recorder.js.

Updated the Scroller survival fixture to use this recorder, bypass stale browser cache, fix its boot-overlay style typo and maintain a stable review camera. Normal attack/weapon-switch input still earns screen failure, body damage and native grounded defeat. Final result Rob12→12, no browser errors.82encoded frames at20fps cover4.1seconds, including the full fight and2seconds of aftermath. Encoder output count equals captured count.

Independent browser playback verifies a synthetic3second red/green/blue recording with correct seek colors across keyframe clusters. Scroller output decodes at1100x750 with exact4.1second duration, four distinct sampled frames, and final-frame mean absolute pixel error2.069/255 against the captured defeat PNG. Reviewed decoded combat/aftermath frames. Evidence: frame-recorder-browser.json, scroller-frame-recording-run.txt, scroller-survival-game.webm, scroller-video-verification.json and scroller-decoded-*.png. This closes the specific Scroller recording gap; it does not prove all roster attack recordings or live frame rate.

Added a current status summary near the top of this ledger and labelled the initial2026-12-11 checklist historical. Original scope remains intact; art/performance priorities are deferred by user direction, eight physical anatomies still need runtime turn review, and all22 Rob interaction categories still require their final audit. Goal remains active.

### 2026-12-13T14:23:12+00:00 — Compactor turning and player clearance

Added Compactor's 1.4-second powered-base pivot with grounded wheel counter-rotation and attack suspension during turning. Player clearance now samples actual chassis collision rectangles instead of reserving empty appendage space. When blocked, a small swept clearance step is allowed even partway through a turn, only if it does not increase overlap with Rob. This supersedes the earlier partially-completed-turn freeze described above; world and cargo obstruction remain enforced.

18 focused turn/clearance tests pass. Rendered Compactor pivots pass in both directions without attacks during turning or browser errors. Caretaker, Employee, Extinguisher, Broadcaster and Assembler survival regressions all pass on the final shared clearance implementation. The Compactor fixture now backs away during its pivot and re-engages using ordinary movement/attack inputs; it does not inject damage or bypass recovery. Final recorded fight ends with Rob alive at11/12health, Compactor defeated, no errors.

Migrated Compactor capture to the deterministic review recorder.195 frames at20fps produce9.75seconds at1100x750. Independent playback confirms duration, four distinct seek samples, and final-frame mean absolute pixel error2.077/255 against the source PNG. Reviewed the decoded final frame. Evidence: pivot-body-clearance-final-tests.txt, compactor-turn-browser.json, the five *-body-turn-regression.txt logs, compactor-survival-game.json/.webm and compactor-video-verification.json. These checks do not establish live performance.

User reconfirmed performance tuning is deferred because their tests run fine. Art/material perfection also remains deferred. Seven physical anatomy turn reviews and the remaining interaction/completion audit stay open; no readiness or completion flags changed.

### 2026-12-13T14:24:56+00:00 — Watcher physical housing separation

Anatomy inspection found Watcher returned zero blocking body rectangles: the shared body filter recognized body/chassis joints but omitted its hub. Added hub to the central-housing filter while retaining core/armor component restrictions. Legs, optics and hatch appendages are not promoted to full body blockers. This repairs creature-to-creature separation; it does not claim completed Watcher turning or player contact review.

Added actual shipped-rig tests for ceiling-mounted and grounded Watcher housing, both approach directions, safe retreat, and neutralized pass-through. Added a roster-wide check that all13physical anatomies provide finite positive torso/chassis bounds.10 separation/Watcher motion tests pass (watcher-housing-tests.txt). Existing actual-game Watcher survival route passes after the change: ordinary Select/flame grounds it, saw disables legs and core, Rob12→12, creature defeated, no browser errors (watcher-housing-survival-run.txt). The single-enemy survival fixture is a combat regression, not mixed-encounter collision proof; housing collision coverage is provided by the actual-rig unit tests. Remaining turn and interaction audit stays open.

### 2026-12-13T14:26:23+00:00 — Watcher accepted-travel gait

Watcher locomotion previously sampled elapsed animation time, so blocked intervals advanced the next foot placement. Its ceiling movement also discarded partial accepted movement when a later sweep segment was obstructed. Movement now records actual accepted distance and the locomotion pose samples travel/34; stationary obstruction adds no gait travel, and a partial successful sweep remains a moving pose. Direction still follows the existing facing convention; anatomy-specific body turning and idle/locomotion transition blending remain open, not claimed fixed by this change.

9 Watcher gait/motion tests pass, including a partial blocked step, a fully blocked interval, resumed travel independent of elapsed animation time, reverse traversal, tripod support, level pads, loop closure and heat-release behavior (watcher-travel-tests.txt). Updated the browser survival fixture to disable caching and bypass service workers, then reran: ordinary flame→ground→saw route passes, Rob12→12, defeated Watcher, no errors (watcher-travel-survival-run.txt). No art or performance tuning.

### 2026-12-13T14:29:47+00:00 — Watcher alternating-tripod turn

Implemented a1.82second anatomical turn for Watcher using twelve15degree body steps and a final support-tripod catch-up. Three legs swing while three retain their projected world contact positions; inverse kinematics respects the existing articulated rig. Ceiling inversion reverses the local yaw correction. Root/contact yaw remains shared with rendering. The world sweep and player housing checks pause obstructed turns; unlike wheeled bases, Watcher does not take unanimated clearance steps. Attacks wait until turning completes. Heat-release rotation remains authoritative while detaching, and failed locomotion stops turn progression. No asset or control changes.

The first survival regression found turn pose composition suppressing the failed-leg core-hatch opening, leaving the core protected. Preserved the component-driven hatch transform and added a regression for an interrupted turn with failed legs. The unchanged ordinary-input fight now passes: Rob12→12, optics then legs then core destroyed,184fight updates, no errors.

15 Watcher turn/gait/motion tests pass, covering both turn directions on floor and ceiling, three planted pads per step with less than.015pixel projected drift, continuous yaw, blocked terrain, attack suspension and failed-leg hatch exposure.18 shared wheel/track/Employee turn regressions pass. Actual game renderer checks both directions in110updates each, maximum per-frame yaw change.04651radians, no attacks during turning and no browser errors. Reviewed the midpoint ceiling render. Evidence: watcher-turn-tests.txt, watcher-shared-turn-regression.txt, watcher-turn-browser.json, watcher-turn-*.png and watcher-stepping-survival-run.txt. The browser turn fixture isolates direction changes; the survival fixture exercises real weapon adapters.

Six remaining physical anatomies need turning review. Broader locomotion-to-idle/turn transition blending and contact/Rob interaction audits remain open. This does not establish final roster completion or live performance.

### 2026-12-13T14:46:42+00:00 — Loader robotic steering and fork sweep clearance

Added four steering joints to the autonomous Loader chassis, retaining wheel centers, original silhouette, component assignment and existing drive/lift behavior. Its1.8second direction change aligns all four wheel planes tangentially while stationary, rolls through the pivot, then straightens before resuming motion. Individual wheel travel follows each wheel radius about the body and retains phase through attacks. The same named steering hierarchy and rest transforms exist in all3LODs (LOD joint IDs differ by design and are mapped by name).

Loader turn clearance now includes loose crates and Rob, in addition to the shared world/chassis checks. The complete articulated sweep is sampled before starting and incrementally during the turn. Turning never pushes cargo; an existing overlap may separate but cannot deepen. A blocked turn waits, and failed rear drive prevents turning. GameCore supplies ordinary box and player bounds through a shared optional turn-clearance callback.

32 steering, Loader motion, cargo and shared powered-pivot tests pass. Checks cover both turn directions, tangent wheel planes, support height, wheel continuity, failed drive, terrain obstruction, an initially clear region swept by forks, no crate displacement and LOD hierarchy. Rendered turns pass both directions in108updates each, maximum yaw step.06232radians, no attacks during turns and no errors; reviewed midpoint screenshot. The unchanged ordinary-input Loader fight passes: Rob12→10 from a real charge, rear drive disabled during recovery, power destroyed, no errors. Assembler→Loader repair regression passes with193work frames and valid physical contact.

Exported loader-lod0.zip with4steering joints; matching geometry/surface maps and textured mesh are retained. Evidence: loader-steering-tests.txt, loader-turn-browser.json and screenshots, loader-steering-survival-run.txt, loader-steering-repair-run.txt, loader-steering-export.txt. Browser and HTTP server were both found unavailable during initial checks (terminal scripts, refused connections); restarted the existing review browser and server8000 and reran interrupted checks successfully. No performance claim is made. Five physical anatomies still need turning review; remaining transitions, Rob interaction audit and full roster acceptance remain open.

### 2026-12-13T14:52:36+00:00 — Excavator braced four-leg turn

Added a3.6second turn that lowers the chassis into a braced stance, advances one foot at a time with three supporting feet, then rises. Initial IK probes exposed insufficient reach from the nearly extended rest struts; bracing plus explicit mechanical strut limits resolves the tested targets without changing humanoid limits. Foot-pad geometry now binds to the existing foot joints so turn pads remain level. Shutdown pad selection and its vertex-based tests were updated to those bindings, preserving real floor checks instead of testing empty vertex sets.

The long boom offsets the mesh-bounds center from the chassis origin. Incremental actor placement compensation now follows that offset during the turn, keeping projected supporting-foot contacts stationary while using the normal world clearance check. Tests verify projected contact drift below.25pixel and local target error below.004model units; they do not establish a general3D support/physics solver. Obstructed turns wait rather than sliding the unanimated struts away. Falling and landing retain priority over turning.

10 turn/landing/shutdown tests pass. Both rendered turns complete without attacks or errors:229updates for the first including initial settling,216for the second, maximum yaw increment.02901radians. The direction-change fixture explicitly clears the Excavator bay structures; the original terrain encounter is separately tested. Reviewed midpoint capture. Ordinary combat survival passes: Rob12→10, creature defeated, no errors. Floor-digging regression destroys the authored floor, descends into the lower space, plays falling and landing, then resumes attacks, with zero unsupported attacks and no errors.

Regenerated excavator-lod0.zip; matching geometry and surface maps remain included. Evidence: excavator-turn-tests.txt, excavator-turn-browser.json and screenshots, excavator-turn-survival-run.txt, excavator-turn-floor-dig-run.txt, excavator-turn-export.txt. Four remaining physical anatomies need turning review: Demolisher, Scroller, Display and Conduit. Broader transition/contact/Rob interaction and roster acceptance audits remain open. No performance or complete-roster claim.

### 2026-12-13T14:55:55+00:00 — Conduit steered rollers and duct travel

Added14steering joints to Conduit roller modules, with matching named parentage/rest positions in all3LODs. Its2.4second post-duct turn aligns wheels, rolls the linked body through the pivot, then straightens. Existing coupling limits, contact reactions, locomotion wave and component damage behavior remain. Failed links slow/stop turning through existing mobility rules; blocked turns wait and do not slide sideways. The renderer test explicitly starts after duct traversal, which is validated separately.

Promoted LoaderSteering.js to shared CreatureSteering.js and renamed its API/state fields. Wheel tangent directions and travel now derive from bind matrices relative to the actual mesh-bounds pivot. This corrects the Loader chassis-origin assumption and handles nested Conduit segment offsets. Added quantitative zero-lateral-roll checks against that pivot in both directions for both creatures.

Duct travel now accumulates roller rotation from accepted travel, including reverse paths, and obstruction stops the rollers. Authored waiting placement faces down the duct before activation; completed saved encounters retain their persisted facing.

25 turn/steering/duct/motion/LOD tests pass;8duct tests rerun successfully after the entrance-facing adjustment. Rendered Conduit turns pass both directions in145updates each, max yaw step.04675radians, zero attacks during turning and no errors. Reviewed midpoint render. Full ordinary-input Conduit survival passes Rob12→10 and defeat with no errors. Saved duct travel resumes in place, reaches the exit, and restores completed without replay; no errors. Loader full combat regression also passes Rob12→10 and defeat after its pivot-center correction.

Exported Conduit and Loader paint kits; confirmed14and4steering joints respectively and retained matching geometry/surface maps. Evidence: conduit-turn-tests.txt, conduit-steering-duct-tests.txt, conduit-turn-browser.json/screenshots, conduit-turn-survival-run.txt, conduit-steering-duct-restore-run.txt, loader-pivot-center-survival-run.txt and conduit-steering-exports.txt. Three remaining physical anatomies need turning review: Demolisher, Scroller and Display. Remaining transition/contact/Rob interaction audits and final roster acceptance are still open.

### 2026-12-13T14:58:16+00:00 — Demolisher accepted-travel gait and projected stride

Review preceding its anatomical turn found elapsed-time gait sampling advanced foot phase through blocked intervals. Demolisher now accumulates gait cycle only from accepted swept movement, normalized for healthy/limping speed and clip duration. A partial sweep remains a walking pose even when a later movement segment is blocked. The gait cycle is retained when a leg fails, rather than being reset by attack/idle animation clocks. Existing facing changes remain; this is not completion of its turn.

Baked strides now use actual model-fit scale and the rendered side-view yaw instead of assuming46pixels per model unit. Healthy and both damaged stances cancel projected root travel. Six gait tests pass, covering closure/floor clearance, stance/swing direction, either leg failure, blocked and partial movement, phase continuity after damage, and rendered supporting-foot drift below.15pixel in both facings. Full ordinary-input combat survival passes Rob12→10 and defeated Demolisher with no errors.

Regenerated Demolisher paint kit with the corrected clips and confirmed matching geometry maps, surface maps and textured mesh remain included. Evidence: demolisher-travel-tests.txt, demolisher-travel-survival-run.txt and demolisher-travel-export.txt. Demolisher, Scroller and Display turning plus broader transition/contact/Rob interaction audits remain open.

### 2026-12-13T15:02:45+00:00 — Demolisher braced stepping turn

Added a3.2second alternating-foot turn with chassis compression, planted support targets and flat soles. Original actuator knee stops remain unchanged. Initial IK seeds tried to bend a straight knee the forbidden way; a forward-bent brace seed scaled with square-root compression converges to the reachable targets without relaxing those limits. A failed actuator receives reduced swing clearance and slows the turn through existing mobility rules; both failed actuators stop progression and preserve the ordinary collapse/core sequence.

Generalized the Excavator projected placement compensation as leggedTurnCenterShift for the Demolisher mesh-bounds offset. Routed Demolisher pursuit and noise investigation through shared roster movement so they request turns rather than assigning an immediate facing flip. Accepted-travel gait behavior remains intact. Turn pose is runtime-only; no rig or texture change/export needed in this entry.

16 combined Demolisher turn/gait and Excavator turn regressions passed; after adding the sound-investigation regression, all8focused Demolisher turn tests pass. Tests cover both facings, healthy and either failed actuator, local foot error below.001model units, projected support drift below.03pixel, preserved knee limits, world obstruction, damage speed/stopping and sound-driven turn requests. Rendered clear-bay turns complete in192updates each direction, max yaw increment.03316radians, no attacks during turns and no errors; reviewed midpoint capture. Full ordinary-input combat passes Rob12→10 from an actual ball sweep, both legs then core disabled, settled collapse and defeat, no errors.

Evidence: demolisher-turn-tests.txt, demolisher-turn-final-tests.txt, demolisher-turn-browser.json/screenshots and demolisher-turn-survival-run.txt. These establish authored pose/contact behavior, not a mass/inertia physics simulation. Scroller and Display still need turning review; broader transitions, Rob interactions and final roster acceptance remain open.

### 2026-12-13T15:06:34+00:00 — Scroller and Display stepping turns

Added shared humanoid creature stepping turns: Scroller1.6seconds, Display2seconds. Six30degree body steps plus final foot placement use a light brace, forward-bent knees and planted supporting-foot targets. Hip and ankle side/yaw motion are limited to.35radians; knee limits remain0..1.8radians with no reverse bend. Placement compensation follows the mesh-bounds offset. Attacks wait until completion; blocked turns wait instead of sliding the feet. Display remains still while dormant and completes its activation before turning. Updated its older activation test that explicitly expected an instant facing flip.

25 combined turn/activation/movement/tracking tests pass. Five focused contact tests then pass with added leg-envelope separation checks in both directions for both rigs: local target error below.001model units, projected support drift below.03pixel, knees/ankles within limits, separated ankles and thigh/calf center samples beyond.20units (with bounded sampling margin above the.17combined thigh diameter). These test the authored turn, not every possible locomotion/attack transition.

Rendered turns pass both directions: Scroller97updates, Display121updates, maximum yaw steps.07098/.05717radians, no attacks during turning and no errors. Reviewed Display midpoint. Both ordinary-input survival routes pass Rob12→12 and creature defeat with existing finisher interactions, no errors. Re-exported both paint kits with updated joint limits; matching geometry and surface maps remain included. Evidence: humanoid-turn-tests.txt, humanoid-turn-contact-tests.txt, {scroller,display}-turn-browser.json/screenshots, {scroller,display}-turn-survival-run.txt and humanoid-turn-exports.txt.

This finishes the initial anatomy-specific runtime turn pass across the thirteen physical creatures. Remaining work is broader transitions/contact/recordings, explicit22-category Rob review, and a fresh final whole-roster regression. Completion/readiness remains unclaimed.

### 2026-12-13T15:09:47+00:00 — Rob interaction audit: recovery lifecycle and grounded cutting

Created rob-interaction-audit.md covering all22 originally requested Rob categories, their located runtime paths and explicit outstanding review. It does not mark source presence as acceptance. Full grounded get-up remains incomplete; the current pose still reuses a short landBrace.

Fixed heavy-impact lifecycle: the short horizontal impulse still integrates to its original distance and stops after.18seconds, but its pending landing recovery no longer expires after1.5seconds in the air. Losing ground support suspends the brace until the next landing. Intentional jump, death, restraint and finisher cancellation remain.17 reaction/impact/terrain tests pass, including a4second airborne wait, no extra displacement, support loss and cancellation. Existing actual-game heavy-impact fight passes with39ground-recovery frames, Rob12→10, enemy defeated and no errors. That game fixture proves ordinary contact recovery, while long-fall coverage is unit-level.

Found the grounded-cut intent was unreachable from MechanicalCut: target posture was not forwarded and the action lacked a pose mapping. Wired posture through and mapped grounded cuts to the existing sustained core-cut stance or a low stance for a low exposed component. Up/down input retains priority; no damage/reach/control changes.18 mechanical-cut tests pass. Fresh actual-game Demolisher fight passes after the wiring: Rob12→10, both actuators then core destroyed, no errors.

Evidence: rob-recovery-lifecycle-tests.txt, rob-recovery-lifecycle-game-run.txt, grounded-cut-audit-tests.txt and grounded-cut-audit-game-run.txt. Continue with the missing full ground-recovery pose and final rendered interaction/transition reviews; broad roster completion remains unproven.

### 2026-12-13T15:29:10+00:00 — Rob grounded recovery and native rendering verification

Replaced the reused landing brace with a1.1second grounded get-up: a backward drop into a low pose, open supporting hand, bent knees, then a rise into the underlying movement/weapon stance. Existing IK, forward-knee limits and limb clearance constraints apply; foot world orientation is retained and the carrying hand remains closed. No new control or movement lock. Existing long-fall, support-loss and jump/death/finisher cancellation behavior remains.

86 native gameplay pose, heavy-impact and creature-reaction tests pass. New checks cover ground reach, hand support, floor clearance, knee direction and return to the base stance. Updated lifecycle tests for the longer duration. The first screenshot fixture froze world time and therefore froze the renderer blend; corrected it to advance the rendering clock and added assertions on the actual rendered rig pelvis, so standing snapshots cannot falsely pass.12samples across both facings now pass: pelvis drops from approximately.85–.86to.297and returns within.15of its initial height. Reviewed drop, support and rise screenshots; weapon remains above the floor.

Actual Demolisher encounter passes with Rob12→10,66ground-recovery frames, completed recovery state, both actuators/core disabled, creature defeated and no browser errors. The fixture now draws each recovery frame and asserts cleanup, and the actual-hit support screenshot was reviewed. These are screenshots/state and native-pose checks, not a completed video or proof of every moving/terrain interaction.

Evidence: rob-getup-final-tests.txt, rob-getup-browser-run.txt, rob-getup-browser.json, rob-getup-*.png, rob-getup-impact-run.txt, heavy-impact-game.json and heavy-impact-recovery.png. Remaining work includes other Rob contact categories, transitions and final whole-roster acceptance. Art polish and performance remain deferred per user preference.

### 2026-12-13T16:18:58+00:00 — Mechanical blade contact matches the visible attachment

The Rob interaction review found two independent mismatches. Current-pose damage queries bypassed the renderer’s extra exponential skeletal blend, so visible hands/blade lagged cutting contact even though the mechanical weights already interpolate in simulation. Mechanical cutting now uses its simulation blend without that second delay, and both contact/render poses use the absolute pose clock during cutting. Ordinary locomotion smoothing remains. A native-rig regression reproduced the old discrepancy (approximately.098model units at the supporting hand on the first low-cut frame) and now checks both hands and blade pitch throughout low, overhead, sustained and thrust stance changes.

Rendered attachment measurement then found a persistent blade-tip offset of approximately7.4pixels: nativeWeaponMuzzle omitted scale inherited from hand bones. Contact now composes the same mount matrix as the rendered weapon, including bone scale, slot transform and neutral grip orientation. No enlarged collision radius or fabricated contact point. This shared transform also affects the flamethrower muzzle.

95 gameplay pose, mechanical-cut and flamethrower-aim tests pass. Cache-bypassed actual-game cutting fixture now measures both rendered blade endpoints against the queried damage segment during32frames for each low/sustained/overhead stance in both facings. All six cases pass; maximum error.022514pixels. Sustained/overhead cases still damage the exposed Employee power component. These initialized component states isolate pose/contact behavior; they are not full Employee defeat routes. Reviewed overhead screenshot.

Actual Demolisher contact/recovery/defeat regression passes with both actuators/core destroyed, Rob alive and recovery finished, no errors. Cache-bypassed flame retreat/directional/release regression passes both facings. Browser was confirmed stopped by ECONNREFUSED9235 and restarted; server8000 remained healthy.

Evidence: mechanical-render-contact-before.txt, mechanical-render-contact-tests.txt, mechanical-contact-audit-run.txt, mechanical-{low,sustained,overhead}[-left]-smoke.json/screenshots, contact-transform-demolisher-run.txt and contact-transform-flame-run.txt. Contact checks cover these stationary cutting sequences, not all moving/airborne/reaction/finisher transitions or every creature component. Those remain in the interaction audit; no roster-completion claim.

### 2026-12-13T16:37:13+00:00 — Firing flamethrower pose and attached ribbon

Extended the contact audit to the actual rendered flamethrower muzzle during retreat, upward/downward diagonal aim and release/restart. A new native-rig test reproduced approximately.118model units of supporting-hand disagreement on starting fire. Firing now uses the same absolute pose clock as contact and avoids the extra renderer-only skeletal/weapon lag. Non-firing locomotion still blends normally. This aligns immediate input-driven firing aim; it does not add a delayed aim control.

Screenshot inspection exposed a separate visual mismatch that comparing muzzle/debug-origin values had missed: the main flame ribbon was emitted only every.05seconds and retained its old origin/path when aim changed. Added updatePlayerFlameStream in Effect.js and wired GameCore to maintain one attached ribbon from the current damage path each simulation update. Free flame particles, heat/impact emission cadence and damage rules remain independent. The ribbon expires through the existing effect lifetime after release. Unit coverage checks repeated aim changes, a single attached ribbon, independent free particles, expiration and restart.

97 gameplay pose, mechanical cut, aim and effect tests pass. Cache-bypassed game fixture passes both facings: all16sampled firing/retreat/aim/restart updates have an attached ribbon exactly matching the debug damage path, with maximum rendered-muzzle/origin errors.479/.419pixels. Retreat direction, facing hold, up/down inputs, release/restart and actual enemy flame contacts pass; Rob remains12health. Captured and inspected upward/downward screenshots: ribbon follows the aimed weapon while previously emitted particles remain free. This covers diagonal aim while retreating; stationary vertical, other terrain/airborne transitions and complete enemy interaction acceptance remain open.

An initial browser attempt failed game initialization; subsequent connection-refused check confirmed server8000 had stopped. Restarted the existing development server and reloaded the in-progress fixture page; later complete run passes. Browser was not restarted for this initialization failure. Evidence: flame-pose-contact-before.txt, flame-visible-contact-tests.txt, flame-visible-muzzle-run.txt, flame-retreat-game.json, flame-retreat-*.png and flame-aim-*-{up,down}.png. Art polish/performance remain deferred.

### 2026-12-13T16:43:38+00:00 — Vertical flamethrower direction and support grip

Straight-up/down flame input previously produced a vertical damage path but capped the held weapon at the older -1.45/+1.15radian pitch range. Firing now uses the exact aim angle, including ±pi/2vertical directions. This changes weapon orientation, not joint limits. Existing limb IK and joint constraints remain.

A grip check exposed insufficient support-arm reach in the low downward hold. Angled firing now uses the shared aimed grip, with rear-grip height rising by up to.45model units as the weapon points down; the support grip remains reachable below it. Kept the established forward stationary firing stance after the broader regression caught its unintended replacement. New two-facing vertical grip checks sample three times and require support-wrist error below.06model units relative to the carrying hand and authored grip offset. This is skeletal grip evidence, not a universal mesh/body-collision proof.

98 native gameplay pose, mechanical cut, flame aim and stream tests pass. Expanded direction tests include stationary, jump/fall, landing, crouch/run/dash/drag locomotion with both vertical directions. Cache-bypassed rendered fixture passes diagonal retreat, stationary vertical up/down, release and restart in both facings; it checks the actual attached weapon axis against firing input, actual muzzle against stream origin, and attached ribbon against the damage path. Reviewed vertical-up/down captures. Enemy flame contact and Rob survival still pass.

Evidence: flame-vertical-before.txt, flame-vertical-grip-tests.txt, flame-vertical-tests.txt, flame-vertical-browser-run.txt, flame-retreat-game.json and flame-aim-*-vertical-{up,down}.png. Per-creature target clearance, broader reaction/terrain transitions and final roster acceptance remain open; art/performance remain deferred.

### 2026-12-13T16:48:11+00:00 — Embedded lift respects recovery and actual blade contact

Instrumented the actual Excavator catch encounter to check blade overlap with the specific contacted joint on every binding frame. The prior fixture had passed merely because Rob moved upward. The new evidence showed a catch starting during ground recovery and then lifting despite blade separation.

MechanicalSawBinding now prevents catches during heavy-impact tracking or stronger reactions and releases an existing catch if either takes priority. The follow stage checks the priority again after enemy/player updates, preserving the stronger reaction. Before carrying Rob, GameCore supplies his actual current blade segment and the follow stage verifies it will still touch the caught joint at the proposed swept position. A separated or missing blade releases instead of pulling Rob. No larger contact radius, actor snapping, invulnerability or new input. Socket displacement tracking remains a short authored catch, not a full rotational blade-lock solver.

17 binding/heavy-impact tests pass, including no catch during recovery, interruption preserving the stronger reaction and separated-blade release without moving Rob. Updated the ordinary-input Excavator route to release attack during heavy-hit recovery, then resume attack/movement/jump; no HP/AI bypass. Cache-bypassed full encounter now passes46binding frames,38lifted frames, zero contacted-joint separations, correct saw-lifted reaction throughout carrying, Rob12→9, arm/drive/core disabled and creature defeated. Rob remains supported on the settled wreck without overlap. Reviewed suspended pose screenshot. Fresh withdrawal encounter also passes retreat movement, withdrawal reaction, cleanup and player survival without browser errors.

Evidence: mechanical-binding-audit-tests.txt, mechanical-lift-contact-audit.txt, mechanical-lift-game.json, mechanical-lift-pose.png, mechanical-withdrawal-audit-run.txt and mechanical-withdrawal-game.json. This validates the Excavator lift path and existing withdrawal route; other mechanism poses, full reaction/terrain transitions and final roster acceptance remain open.

### 2026-12-13T17:17:51+00:00 — Fresh whole-roster gameplay regression in progress

Started roster-gameplay-regression.mjs for all13physical defeat routes and both manifestation interaction routes. Added cache/service-worker bypass to remaining route fixtures. The runner now fingerprints Effect.js and the model3d modules as well as existing character/combat/creature runtime files, and requires one identical runtime source hash across all cases before the report can pass. Runtime code remains unchanged during this run.

At this checkpoint Demolisher, Watcher, Excavator, Caretaker, Employee and Loader have passed; Scroller is running. The live aggregate report is artifacts/creature-lab/roster-regression/report.json and the console log is roster-regression-current-run.txt. This is an interim checkpoint, not a complete-suite or acceptance result.

Separately migrated the already-tested Demolisher capture path to the deterministic review recorder and added metadata/final source-canvas output. Syntax check passes; recorded playback verification is still pending. This tool-only change does not alter the runtime fingerprint or the running encounter cases. Art/performance remain deferred.

### 2026-12-13T17:20:39+00:00 — All fifteen gameplay routes pass on the current shared runtime

Completed the fresh cache-bypassed roster regression: Demolisher, Watcher, Excavator, Caretaker, Employee, Loader, Scroller, Compactor, Display, Conduit, Broadcaster, Extinguisher and Assembler defeat routes all pass, as do Residual anchor neutralization and Unfinished authored history/encounter progression. Aggregate passed=true and singleSourceVersion=true; all cases completed against one unchanged runtime hash. This proves those encounter routes and their existing assertions, not every attack/animation/contact state or complete production acceptance.

Migrated the remaining physical-creature capture fixtures from MediaRecorder scheduling to the deterministic frame recorder; all13fixture syntax checks pass. Each now saves recording metadata and a final source-canvas PNG. Added --record to roster-gameplay-regression.mjs: physical cases capture and then run independent decode/seek/final-frame verification; a verification failure fails the case. Recording-mode reports are separate from ordinary reports. Source fingerprints now also include the capture fixtures and frame recorder for future runs. Manifestation routes are still gameplay-only in this recording mode and need their own recording evidence.

Started the first migrated recorded case, Demolisher; capture/playback verification remains pending at this checkpoint. Evidence for the completed fifteen-case gameplay run: artifacts/creature-lab/roster-regression/report.json and per-creature logs, with roster-regression-current-run.txt as the aggregate log. The remaining Rob interaction/transition reviews and finished recording evidence remain open; art/performance remain deferred.

### 2026-12-13T17:26:08+00:00 — Demolisher review recording verified; remaining physical recordings running

The migrated Demolisher recording route passes gameplay and independent playback validation:233frames,11.65seconds,1100x750at20fps, four distinct seek samples, final decoded/source mean absolute pixel error2.035/255. Reviewed the decoded final frame. Rob remains alive at10/12and both actuators/core are disabled. Evidence: demolisher-survival-game.webm/.json, demolisher-survival-canvas.png, demolisher-video-verification.json, demolisher-decoded-3.png and roster-regression/report-recorded-demolisher.json.

Playback verification now bypasses cache/service workers. Added the verifier itself to future recording-run fingerprints and allowed900seconds per recorded encounter (ordinary checks retain300seconds); this is a capture-tool allowance, not a gameplay performance target. Started --record for the other twelve physical creatures in one frozen-source batch. Aggregate progress: remaining-roster-recordings-run.txt and the corresponding report-recorded-watcher-…-assembler.json. Those recordings are pending at this checkpoint. Manifestation recording evidence and remaining animation/contact/transition review remain open.

### 2026-12-13T17:37:05+00:00 — Watcher recording verified; manifestation capture tools prepared

Watcher recorded route and independent playback verification pass:103frames,5.15seconds,1100x750at20fps, four distinct seeks, final decoded/source mean absolute error2.033/255. Reviewed middle and final decoded frames. Its flame-grounding and chainsaw defeat assertions remain intact, with Rob alive. Excavator is the next active case in the twelve-creature physical recording batch; that batch remains unfinished.

Added separate residual-review-recording.mjs and unfinished-review-recording.mjs so the currently fingerprinted ordinary-input fixtures remain unchanged during the active batch. These preserve the authored encounter assertions, sample every third simulation step with encoder backpressure, and save standardized video/metadata/final-canvas artifacts. Residual records weapon switching, flame revelation and anchor cutting before its existing persistence check. Unfinished records normal approach/retreat and repeated observation across the two authored test areas; this remains area-load coverage, not a campaign-door traversal claim.

Both new capture scripts pass syntax checks; recorded gameplay/playback validation is pending. Future --record runs select them for the two manifestations and apply the same decoder/seek/final-frame verifier. No gameplay code changed. Evidence for Watcher: watcher-survival-game.webm/.json, watcher-video-verification.json and watcher-decoded-{1,3}.png. Remaining recordings and animation/contact acceptance stay open.

### 2026-12-13T17:47:28+00:00 — Recording wait and additional thrust-contact instrumentation

The physical recording batch remains live in the Excavator case. Read-only browser inspection confirmed simulation progress (world time8.7167, Rob12health, active anticipation, drive damaged, no browser errors); no restart or runtime change. The long software-capture duration prompted a one-hour per-recorded-case allowance for future runner invocations. The already-running batch retains its original900second deadline; ordinary gameplay checks retain300seconds. This is test-tool scheduling, not game-performance tuning.

Added cache bypass and rendered-blade endpoint measurements to mechanical-thrust-smoke.mjs. The existing ordinary tap/protected-core/recoil/retreat assertions remain, and the probe now requires a nonempty set of thrust frames with visible blade/contact-segment error below.5pixel. Syntax check passes; browser execution is queued behind the active capture batch. Manifestation capture scripts likewise remain prepared but unvalidated. No additional creature or interaction is marked complete at this checkpoint.

### 2026-12-13T18:00:51+00:00 — Thrust and manifestation reaction checks pass

The actual-game tap-thrust probe passes: protected Caretaker core contact, visible blade/contact endpoint error at most .0431pixel, no anchor projectile, recoil, retreat and reaction release. Rob remains alive and browser errors are empty. Evidence: mechanical-thrust-contact-audit.txt and mechanical-thrust-game.json.

Added cache/service-worker bypass to both manifestation reaction fixtures and extended intangible-miss observation through follow-through, cooldown and release. Both browser runs pass: no solid-impact sounds/effects, no manifestation or anchor damage, recovery leaves a cooldown window, and release clears the reaction/cooldown. Startle begins at visible alpha .25 and ordinary attack interrupts it without changing health or position. These fixtures initialize manifestation state; they do not replace authored encounter-route evidence or rendered pose review. Evidence: intangible-miss-contact-audit.txt, intangible-miss-smoke.json and manifestation-startle-contact-audit.txt.

The physical recording process remains live; Excavator, Caretaker and Employee have now passed gameplay and independent playback verification after Watcher. Loader is active. Started the separate Residual/Unfinished recording batch with the prepared capture scripts; those results remain pending. Runtime files remain unchanged during both captures. Art polish and performance tuning remain deferred.

### 2026-12-13T18:03:26+00:00 — Restraint review and moving-turn discontinuity found

Cache-bypassed Caretaker drag and ordinary-input escape checks pass. The drag fixture initializes restraint, then confirms grounded -18 velocity, wheel travel, dragged locomotion and complete brace/velocity cleanup; reviewed caretaker-drag.png. The authored restraint attack connects in both facings, and walking, jumping and cutting each release before timeout in all six cases. Cutting destroys the contacting arm. These are focused restraint fixtures, not a whole-encounter claim. Evidence: caretaker-drag-contact-audit.txt and caretaker-escape-contact-audit.txt.

Moving-to-turn source/pose inspection found an outstanding functional defect: turn pose construction switches immediately to its neutral base rather than settling the outgoing gait. A 30frame approach followed by target reversal produces maximum model-local joint steps of .1865 for Scroller, .0996 for Display, .7898 for Demolisher and .3188 for Excavator. Added locomotion-turn-audit.mjs to reproduce and retain measurements. This is not repaired yet; the next runtime change must preserve contact/collision agreement while settling the moving pose into the turn. Existing stationary-turn checks did not cover this boundary.

Both recording jobs remain confirmed live. Loader and Scroller physical captures and the Residual anchor capture now pass; Compactor and Unfinished are the active cases. Runtime source remains unchanged while collecting this baseline evidence.

### 2026-12-13T21:31:38+00:00 — Moving-turn entry repaired and regression started

Added CreatureTurnEntry.js and wired it into CreatureEntity/CreaturePivotTurn. Scroller, Display and Demolisher retain the outgoing locomotion pose through their existing first10percent weight-transfer interval; Excavator uses its existing first8percent interval. Quaternion/position/scale blending is applied to the shared visual pose used by contact/collision geometry, before the existing mechanical reaction overlays. Stationary turns retain their existing IK path, duration and damage gating. Watcher is intentionally excluded: its tripod turn starts stepping immediately and requires a different transition treatment if a moving-entry defect is reproduced there.

Initial model-local joint displacement falls from .1865 to .0054 for Scroller, .0996 to .0019 for Display and .7898 to .0059 for Demolisher. The first Excavator measurement fell from .3188 to .0021 with a10percent interval; the final implementation correctly uses its8percent pre-yaw interval and is covered by the .015 entry-step regression threshold. All20 new/existing turn tests pass, including existing planted-foot, knee and leg-clearance cases. Those existing support checks cover the articulated turn, not every interpolated moving-entry foot path.

Added MOVING_TURN=1 to the existing browser fixture. Demolisher and Scroller approach then reverse in both facings, complete their turns without attack selection or browser errors, and pass yaw-continuity assertions. Reviewed entry screenshots for both. Evidence: turn-entry-tests.txt, locomotion-turn-fixed.txt, demolisher-moving-turn-run.txt, scroller-moving-turn-run.txt and the associated approach/entry/middle/end PNGs. Started current-runtime defeat-route regression for all four affected creatures; results pending.

Both previous recording batches are terminal. Physical captures through Conduit pass individually; Broadcaster/Extinguisher/Assembler failed game initialization and have been retried on the settled runtime. Residual and Unfinished gameplay/capture/playback checks pass individually, but their aggregate correctly reports singleSourceVersion=false because this runtime fix overlapped capture. The physical aggregate likewise cannot certify one source version. Treat these as baseline visual evidence, not a current-source whole-roster pass. The three failed recording retries and four affected gameplay regressions are currently running.

### 2026-12-13T21:32:34+00:00 — Post-turn-fix encounter regression passes

The four affected encounter routes (Demolisher, Excavator, Scroller and Display) all pass on the updated runtime; the aggregate process completed successfully. Report: roster-regression/report-demolisher-scroller-display-excavator.json. Display moving-start turns also pass both facings with no attacks during turning and no browser errors. Excavator rendered moving-turn check remains active; recording retry batch remains separate. This closes the targeted encounter regression for the turn-entry change, not the remaining interaction/transition audit.

### 2026-12-13T21:36:47+00:00 — Recording retries complete; downward/grounded contact review exposes stance issue

Broadcaster, Extinguisher and Assembler recording retries all pass gameplay and independent playback verification on one source version. Each of the fifteen creatures now has individually verified recording evidence, spanning baseline revisions; do not claim a single-current-source full recording batch. Excavator moving-turn browser check also passes both facings.

Extended Conduit defeat fixture with downward rendered blade measurements, release assertion and a contact screenshot. It passes79downward frames, maximum visible/contact error .0456pixel, ordered link/control destruction, no wreck overlap and complete pose release. The lowest sampled blade endpoint reaches675.16against the672floor, so floor-tip clearance needs follow-up. This fixture uses invulnerability to isolate contacts and is not a survival claim.

Extended Demolisher defeat fixture:176grounded-cut frames agree with the blade/contact segment to floating-point precision; all core damage uses sustained cutting after both actuator failures; release clears cutting weights. A further capture after .9seconds of collapse is running.

The Conduit screenshot reveals an awkward wide-legged stance. A new native-rig moving-low-cut regression fails before the fix; reduced stride/lift/forward lean while low cutting now passes it and all94gameplay-character/mechanical-cut tests. However, the repeated in-game screenshot still shows the original awkward pose, so this is only a partial correction. Added movement-state/velocity diagnostics to the browser fixture and started another run to identify the actual active locomotion at the contact frame. Do not mark downward pose review complete. Evidence: conduit-downward-contact-run.txt, conduit-downward-fixed-run.txt, moving-low-cut-before.txt, moving-low-cut-tests.txt, demolisher-grounded-contact-run.txt.

### 2026-12-13T21:38:47+00:00 — Installed missing creature bays in the saved animation level

User reported missing creatures in the infinite-zombie level. The authoritative saved levels/Rob Chainsaw Animation Lab/document.json was the old48x18zombie-only arena with zero authored enemies and no creatureLab. projectFiles correctly prefers saved content over the updated built-in factory, explaining why factory-only validation did not fix the user-facing saved level. Saved the current combined436tile-wide level through saveProjectFileAndConfirm with version creation, then re-read the server document:15creatures and combatTest.enabled=true. Existing infinite husk/Couch Robot spawns remain in the left bay. Evidence: installed-animation-level.json, install-combined-animation-lab.txt, combined-lab-missing-roster-check.txt.

Also fixed a missed coordinate translation in the combined factory: Conduit duct start/end now shift with the48tile arena prefix, matching its bay and ceiling. Both combined-level unit checks pass, including duct coordinates. User must reload/reopen the level to replace an already loaded old world. Direct current-build wrapper remains /tools/creature-lab/play.html?animationLab=1.

Pending prior pose finding: diagnostic Conduit contact frame157 reports state=fall, locomotion=fall, onGround=true, vy=0 and vx=-270. The wide legs are therefore a stale airborne visual state while supported by the machine, not just the compact-running-stride issue. GameplayCharacterCatalog currently trusts explicit fall/jump ahead of supported state. This still needs a grounded-priority correction and regression/rendered verification; do not claim the downward-pose defect fixed.

### 2026-12-13T21:41:29+00:00 — Machine support now overrides stale airborne locomotion

Fixed GameplayCharacterCatalog gameplayLocomotion: an explicit onGround=true no longer allows a stale jump/fall state to select airborne visuals. Supported actors resolve landing, restraint, retreat and other priority states first, then run/idle according to actual horizontal velocity. Real airborne actors and explicit preview clips without physics retain jump/fall behavior. This addresses the measured Conduit frame where state=fall but onGround=true and vy=0.

Added regression coverage for stationary/moving support, landing, hurt/death priority, real airborne motion and preview clips. All95gameplay-character/mechanical-cut tests pass. Added an ordinary-game assertion that supported downward-cut samples cannot use jump/fall locomotion. The detailed Conduit rendered-contact rerun and a fresh fifteen-route gameplay regression are running; no rendered-fix or full-roster pass is claimed yet. Evidence: supported-cut-tests.txt, conduit-supported-cut-run.txt and supported-cut-roster-run.txt.

Follow-up: Conduit rendered rerun completed successfully. All90downward samples match visible/contact blade endpoints to floating-point precision; no supported sample selects jump/fall, ordered component defeat and release still pass. Reviewed the new screenshot: legs remain compact beneath Rob rather than the prior horizontal split. Blade-tip floor clearance remains a small measured3.16pixel overlap requiring follow-up; do not claim that edge case solved.

### 2026-12-13T21:43:39+00:00 — Compactor escape and floor-collapse review pass

Extended compactor-grab-game-smoke with cache bypass, held-pose capture and ordinary move-away input after actual collector contact. Passes: collector1Claw contact, exactly1damage, release in45frames, brace returns to0, owner enters recovery and no browser errors. Reviewed held screenshot. The fixture starts the authored attack directly; it tests contact/release rather than AI attack selection.

Current terrain-reaction-smoke also passes: designated floor destruction triggers reaction, Rob loses support, falls and lands safely in the lower area. Reviewed rendered reaction onset. This fixture directly invokes the destruction callback; the enemy-driven route remains covered separately. Evidence: compactor-release-current-audit.txt, compactor-grab-held.png, terrain-reaction-current-audit.txt and terrain-reaction.png.

Updated combat-animation-lab.md to describe the installed combined level, fifteen creature bays,16finishers and the current two-weapon Select/A/B/Start controls. Removed stale three-slot keyboard instructions. The whole-roster regression remains live, with the first seven routes passed and Compactor active at this checkpoint. Downward blade-tip clearance remains open; no runtime modification was made during this frozen-source run.

### 2026-12-13T21:45:02+00:00 — Humanoid restraint contact/release matrix started

Added humanoid-restraint-smoke.mjs, parameterized for Scroller/Display and both facings. It starts the authored grab anticipation, allows actual collision/damage to establish restraint, records the contacting hand joint and held screenshot, then uses ordinary movement away until release and verifies brace cleanup. It preserves the one-damage and hand/finger-contact assertions from the Scroller fixture. The fixture selects the attack directly, so it does not establish AI selection behavior. Syntax passes; Display facing+1 and Scroller facing-1 are running, with opposite facings still to run.

Fresh whole-roster gameplay regression is still live and unchanged-source: the first eleven routes through Broadcaster have passed; Extinguisher is active. No runtime edit or test restart during this interval. Small downward tip clearance and remaining interaction/transition reviews remain open.

### 2026-12-13T21:47:13+00:00 — Whole roster passes; humanoid escapes and downward clearance verified

The fresh15route gameplay regression completed passed=true and singleSourceVersion=true (finished2026-12-13T21:45:34.526Z), covering all13physical defeat routes plus both manifestation interactions after supported-locomotion and turn-entry fixes. Evidence: roster-regression/report.json and supported-cut-roster-run.txt.

All four Scroller/Display restraint cases pass across both facings: actual armRFinger0 contact, exactly1damage, ordinary movement releases in46frames, brace reaches0, recovery and no browser errors. Reviewed Display held screenshot. These begin authored attack anticipation directly rather than proving AI selection.

After the full run finished, raised the downward low-cut grip by .14model units at full downward weight, preserving horizontal low cutting and moving both rendered/contact poses together. All95character/mechanical-cut tests pass. Current Conduit rendered route passes90downward samples, max visible/contact error below4e-12pixel, lowest sampled blade endpoint668.98against floor672, compact supported pose, ordered component defeat and clean release. Reviewed contact screenshot. A targeted real-survival Conduit rerun is active after this small pose change; the prior full-roster report predates only this grip adjustment.

Prepared conduit-restraint-smoke.mjs for the remaining restraining anatomy; syntax passes and right-facing actual-contact/escape run is active. Opposite facing remains pending. Evidence: downward-clearance-tests.txt, conduit-clearance-run.txt, conduit-downward-contact.png, display-restraint-{left,right}-run.txt and scroller-restraint-{left,right}-run.txt.

### 2026-12-13T21:49:12+00:00 — All restraint anatomies exercised; manifestation poses reviewed

Conduit constriction fixture passes both facings: toolTip contact, exactly1damage, ordinary move-away release in42frames, zero remaining brace and no browser errors. Reviewed held screenshot. The fixture starts outside the duct at its authored exit and selects constrict anticipation; it does not claim natural AI selection or duct-emergence coverage. Together with prior Caretaker, Compactor, Scroller and Display checks, each configured restraint anatomy now has actual collision/release evidence.

Post-grip-adjustment Conduit real-survival regression passes (report-conduit.json;16.412seconds). All95focused tests had already passed.

Added native character preparation and rendered reaction captures to intangible-miss-smoke and manifestation-startle-smoke. Both pass their existing no-damage/cooldown/release and visible-threshold/attack-interruption assertions. Reviewed both generated poses. These initialize the manifestation state; authored interaction routes remain separately validated. Evidence: intangible-miss-rendered-audit.txt, manifestation-startle-rendered-audit.txt and the corresponding *-smoke-pose.png files.

Extended embedded mobile-controls probe with ANIMATION_LAB=1 and cache bypass. It now checks15unique creatures and infinite-arena configuration before exercising actual touch controls in390x844and844x390. The combined-level mobile run is currently active; results pending.

Follow-up: combined-level mobile probe completed successfully in both orientations.15creatures and infinite-spawn configuration are present; movement plus attack, instant Select switching and return switching, held-input release, four directions, jump, Start pause/resume all pass through actual touch events. Reviewed landscape screenshot. Evidence: combined-lab-mobile-current-run.txt and embedded-mobile-animation-all-controls-game.json/PNGs.

### 2026-12-13T21:51:41+00:00 — Extended withdrawal check exposes retreat correction defect

Expanded mechanical-withdrawal-smoke from8to24retreat frames and now draws each frame, records blade-tip and player movement, and asserts no oversized position step. The longer check fails: frames3,9,17and23 contain25–29pixel corrections while normal retreat steps are4.5pixels; net retreat is undone. Health stays12and the withdrawal reaction ends normally, so the prior short reaction-only check was insufficient. This is an unresolved functional defect, not a passing acceptance case.

Added a development-only player-x setter trace to the fixture to identify the exact correction caller. The trace rerun is active; runtime code has not been changed on speculation. Evidence: withdrawal-transition-audit.txt; pending withdrawal-collision-trace.txt.

### 2026-12-13T21:54:51+00:00 — Correct enemy separation during withdrawal

The x-setter trace identified GameCore.resolvePlayerEnemyOverlap. It compared rectangle origins, which pushes a smaller player through a wider enemy when their left edges no longer identify the nearest exit. Separation now compares rectangle centers on both axes. Three regression cases cover both sides of a wide enemy and upward separation from a tall enemy; all 16 separation, death-collision and wreck-collision tests pass. The actual Extinguisher withdrawal rerun passes: all 24 retreat steps are 4.5 pixels, no oversized corrections, withdrawal releases, and health remains 12. Evidence: separation-before.txt and withdrawal-separation-fixed.txt. Broader interaction acceptance remains open.

### 2026-12-13T21:56:29+00:00 — Resistance recoil through ordinary retreat

Extended the actual Caretaker protected-core tap fixture to 24 retreat frames, drawing each frame and recording reaction age and movement. It passes protected-core resistance, native blade/contact alignment, continuous ordinary retreat with no oversized corrections, developed recoil and its completion, input release and player survival. Reviewed mechanical-recoil-contact.png. Evidence: resistance-recoil-retreat-run.txt and mechanical-thrust-game.json. This covers the Caretaker resistant core, not every target anatomy. Full fifteen-route regression after the shared separation fix is running.

### 2026-12-13T21:58:06+00:00 — Separation fix passes all fifteen encounter routes

Full roster regression completed: all thirteen physical defeat routes and both manifestation routes pass on one source fingerprint. Evidence: separation-roster-run.txt and roster-regression/report.json. The focused Excavator embedded-saw lift rerun also passes: 46 binding frames, 38 lifted frames, continuous blade/joint contact, real damage taken (12 to 9 health), ordered component/core defeat and supported wreck landing without overlap; no browser errors. Evidence: lift-after-separation-run.txt. Expanded separation/death/wreck unit regression passes all18tests including downward separation and blocked exit. This validates the shared collision fix without claiming every remaining animation/contact review is complete.

### 2026-12-13T22:01:41+00:00 — Embedded-saw lift in both facings

Parameterized the actual Excavator encounter probe with FACING=-1 and separate evidence outputs; controller movement and grounded-core approach mirror with the player. Added binding cleanup and per-frame native rendered blade/contact agreement assertions. Both complete routes pass, including actual damage, continuous component contact, lift reaction priority, ordered defeat and supported wreck landing. Reviewed the left-side lift image. Current measurements: [{"facing": 1, "bindingFrames": 46, "liftedFrames": 38, "maxBladeError": 0.0043045147941093735, "released": true, "survived": true}, {"facing": -1, "bindingFrames": 12, "liftedFrames": 10, "maxBladeError": 1.016845989170083e-12, "released": true, "survived": true}]. Evidence: mechanical-lift-left-alignment-run.txt, mechanical-lift-right-alignment-run.txt and mechanical-lift[-left]-game.json. No production runtime changes were needed for this audit.

### 2026-12-16T15:09:32+00:00 — Per-component rendered contact audit in progress

Added a shared browser diagnostic to the Demolisher, Watcher and Employee survival routes. It records the rendered blade before damage reactions, the specific component damaged, stance and contact agreement. Initial diagnostic had two issues: normal damage calls use the default chainsaw weapon argument, and collision segments may be clipped by solid tiles whereas the visible blade is full length. Corrected default weapon classification and separately compare the raw blade and terrain-clipped contact path. No runtime behavior has been changed based on these diagnostic failures. Prior browser port9235 is gone; port9237 was verified live and new isolated tabs are used. Restarted dev server8000 and verified the lab HTTP200. Current rerun: component-contact-restored-run.txt (pending).

### 2026-12-16T15:12:06+00:00 — Fix stale animation clock in physical weapon contacts

Further tracing proved a runtime bug, not terrain clipping: GameCore assigned player.visualTime only in draw(), so combat sampled the previous rendered animation time while the next draw used current worldTime. This produced up to5.25pixel endpoint disagreement in the audited routes. GameCore now synchronizes player and companion visualTime immediately after advancing worldTime, before simulation contact checks. The Employee route passes all10component hits with visible blade/contact agreement after the change, including the first hurt-state cut and low-to-sustained transition. Added the shared diagnostic to all13physical survival routes, checking both full native blade and terrain-clipped segment against actual damage; the complete15route run is pending in component-contact-roster-run.txt. Evidence before/after: component-contact-state-trace.txt and component-contact-clock-run.txt.

### 2026-12-16T15:14:41+00:00 — Roster contact audit finds legacy rectangle hits

The post-clock-fix Demolisher and Watcher routes pass every component-contact assertion. All34focused mechanical cutting/binding and flame aim/stream unit tests pass. The full roster run remains live. Excavator and Caretaker fail the new diagnostic on one hit each: Excavator core5to4.25 and Caretaker restraint-arm3to2.25 bypass canReceiveSawSegment entirely. All other sampled hits in those routes agree. GameCore.canPlayerDamageEnemyByZones uses actual blade contact only when mechanicalCutActive is true, otherwise falling back to canReceiveContact(rect). Investigate the zero-weight transition/legacy bite path before changing it; the same helper is also used by remote saw-anchor attacks, which must retain projectile-origin contact. Do not label these failures fixed or weaken the assertions. Evidence: component-contact-roster-run.txt, corresponding survival-game.json and roster-regression logs.

### 2026-12-16T15:16:06+00:00 — Caretaker legacy-contact trace

Added caretaker-fallback-trace.mjs to reproduce the failed diagnostic and capture the fallback call stack. The unmatched hit happens while Rob is restrained, all three sampled cut weights zero, through handleAttack -> canPlayerDamageEnemyByZones -> canReceiveContact. The pose-derived blade segment does intersect the restraint arm in that frame, so this trace does not prove a phantom hit; it proves that damage currently uses the broad rectangle instead of the blade path. Scroller body hits likewise bypass blade-segment confirmation. Keep remote anchor attacks distinct when repairing handheld routing. Trace is terminal with the expected contact-audit assertion failure; artifacts/caretaker-fallback-game.json and caretaker-fallback-trace.txt retain the evidence. Full roster audit remains active (56596), now through Compactor; do not restart it.

### 2026-12-16T15:20:03+00:00 — Route all handheld creature hits through the blade

The completed clock-only audit passed10/15routes and failed component contact on Excavator, Caretaker, Scroller, Display and Conduit. Added an explicit handheldSaw context to the forward/down bite calls; articulated physical creatures now require a native blade segment regardless of mechanical stance weights. Missing native geometry rejects the hit instead of expanding to a rectangle. Remote saw-anchor calls retain their own rectangular origin, while intangible manifestations retain the harmless miss-contact path. A contact-frame flag makes the native display and contact rig use the same state and absolute pose clock, bypassing render-only locomotion overrides/lag for those frames; it resets on the next update. Tests first reproduced the broad fallback and remote-origin regression, then20routing/runtime tests passed after the change. Evidence: handheld-routing-before.txt, handheld-routing-tests.txt. The five previously failing encounter routes are running unchanged-source in handheld-contact-routes.txt (session18433); not yet accepted.

### 2026-12-16T15:24:19+00:00 — Handheld routing verification and Conduit controller correction

Excavator, Caretaker, Scroller and Display now pass per-hit rendered blade/component checks, ordered defeat and survival. Caretaker escape fixture passes all6walk/jump/cut cases across both facings, including appendage-disabled release from cutting. Conduit still failed: no damage, then death and auto-respawn during the scripted route. Added immediate death detection so the fixture cannot report survival after respawn. Diagnostic stanceSamples show Rob at a fixed outer waypoint, repeatedly facing away; cut weight remains .1389 rather than settling. The old broad rectangle hid this controller error. Replaced its actor-width-plus25 waypoint with the current target component bounds center, so ordinary movement approaches the front link, rear link, then control assembly. No Conduit runtime geometry or reach was changed. Rerun pending in conduit-component-approach-run.txt (session44146); prior evidence conduit-handheld-target-trace.txt.

Conduit component-approach rerun passes:15confirmed blade hits across front link, rear link and control, maximum native endpoint error below2e-12pixels, ordered defeat, Rob alive at11health with no death observed and no wreck overlap. All five previously failing routes now have passing targeted results. Started fresh full15route regression on the final handheld-contact runtime: handheld-full-roster-run.txt, session72331.

### 2026-12-16T15:28:43+00:00 — Continuous humanoid saw pose audit

Added held-saw-transition-smoke.mjs: a controlled exposed Scroller encounter rendered every frame, recording blade tip in player-relative coordinates across60held-attack frames, followed by ordinary input release. Initial run reveals a10.58pixel tip step at settled frame24when creatureSawContactPose turns on for one damage frame, then off on the next update. Impact accuracy is correct, but alternating absolute contact time and normal render-time blending produces a visible discontinuity. Added an8pixel settled-step guard plus release cleanup assertion; red rerun active (30786). Fix should retain contact pose across continuous held B and clear on release/weapon switch/death/finisher, rather than reset on every worldTime advance. The full roster regression is still active (72331), with first four routes passing; preserve its source snapshot until terminal before runtime changes.

### 2026-12-16T15:35:54+00:00 — Handheld full-roster acceptance run passes

handheld-full-roster-run.txt and roster-regression/report.json confirm all15routes pass on a single source version. All13physical routes now assert actual native blade/component agreement for every chainsaw damage event; manifestation routes also pass. The held-pose transition regression remains red and is the next runtime fix.

### 2026-12-16T15:36:41+00:00 — Held-contact transition fix passes rendered regression

Moved contact-pose lifetime from unconditional worldTime reset to tickMechanicalCut: retain through continuous held chainsaw input, clear on release, weapon switch, death, finisher or saw deployment. All29pose/routing/cutting unit tests pass. The60frame native Scroller transition probe now passes: settled blade step falls from10.58pixels to2.15850609550637pixels, only one contact-pose entry instead of repeated per-hit toggles, and ordinary release clears the flag. Initial setup/landing frames are explicitly excluded from this settled-motion assertion. Evidence: held-saw-pose-tests.txt, held-saw-transition-before.txt, held-saw-transition-fixed.txt and held-saw-transition.json. Targeted Scroller/Display survival/contact routes (5628) and combined-lab mobile controls (84129) are active; pending results.

### 2026-12-16T15:43:00+00:00 — Post-transition checks and asset consistency

Targeted Scroller/Display routes pass after held-pose lifetime fix, both on one source fingerprint; combined animation lab passes real touch inputs in390x844and844x390 with all15creatures. Evidence: held-pose-humanoid-routes.txt, held-pose-mobile-run.txt. Added read-only tools/creatures/audit-asset-freshness.mjs; all15current packed mesh identities, geometry bakes and surface source identities match and required concept/kit/map files exist. Extended the audit to inspect ZIP mesh identity and compare embedded PNG bytes with current map files; archive audit is active (58216). Added recorded-lethal-hit guards to every physical survival fixture, so automatic respawn cannot satisfy survival. Started full15recorded regression (53014), final-contact-recorded-roster-run.txt, to refresh gameplay demonstrations and independently decode/seek each video on the corrected contact runtime. This run remains pending. Art/material polish and performance work remain explicitly deferred.

Archive follow-up: asset-freshness-archives-run.txt and asset-freshness.json pass all15creatures. Each downloadable ZIP contains matching packed geometry and byte-identical current AO/curvature/coverage and five surface maps. No missing artifacts or stale map identities found.

### 2026-12-16T15:45:43+00:00 — Shared interaction and finisher scope review

Started shared-interaction-regression.mjs (37391), preserving existing fixture assertions with runtime fingerprints, for binding, withdrawal, thrust/recoil, both lift orientations, flame aim/retreat, heavy impact, terrain loss, intangible miss and startle. Binding and withdrawal have passed; the rest remain active. Updated old binding/heavy-impact probes to bypass browser cache/service workers. Full recorded roster (53014) remains active; Demolisher capture and independent playback verification pass. Also started current legacy finisher/eligibility/clearance tests (44302). Source review confirms new Scroller/Display rigs only whitelist boot; CombatRuntime additionally hard-gates creature finishers to boot and its paired contact planner. Existing16husk finishers are preserved, but additional new-humanoid pairings are not implemented/validated and must not be implied by anatomy sockets alone. This is a concrete limitation to resolve against the requested compatible-animation reuse, separate from art/performance deferrals. No unsupported pairing has been enabled.

Finisher test follow-up: all67legacy finisher, new-creature eligibility/impact and clearance tests pass (finisher-compatibility-current.txt). This proves preserved current compatibility rules, including the boot-only limitation on new humanoids; it does not validate additional choreography.

### 2026-12-16T15:48:12+00:00 — New humanoid cutting-pair survey

Inspected CombatRuntime paired paths and CreatureBootRuntime: current new-creature finisher placement, approach and contact validation are boot-specific. Added humanoid-cut-contact-survey.mjs to measure native blade contact at the existing impact times for overhead-slash, diagonal-split, vertical-split and slow-split against stationary Scroller/Display core geometry in both facings over30–100pixel spacing. This is a diagnostic only; it neither enables pairings nor substitutes static overlap for choreography/path/response validation. Survey active. Reviewed refreshed Demolisher and Watcher middle decoded frames; recordings pass independent decode/seek validation. Shared binding, withdrawal, thrust/recoil, both lifts and flame aiming pass; heavy-impact and remaining reactions are still running.

### 2026-12-16T15:49:33+00:00 — Grounded cut survey result

Static native blade survey completes for both new humanoids and both facings. Overhead-slash intersects the torso body joint at30–60pixel gaps on both Scroller and Display; slow/diagonal/vertical cuts intersect torso only at tighter30–40/50pixel gaps and often reach legs at ordinary spacing. This supports overhead-slash as the next grounded pairing to implement and validate, not approval of all surveyed moves. Preserve existing Rob choreography, use a short supported approach (at most24pixels) and no target relocation/lift; validate torso blade contact, full weapon/body clearance, native victim brace/collapse and release before whitelisting. Existing boot-only gates remain unchanged while recordings and shared interactions finish. Survey evidence: humanoid-cut-contact-survey.json and -run.txt.

### 2026-12-16T15:52:59+00:00 — Shared interactions pass; grounded-cut planner remains isolated

All10shared-interaction cases pass on one runtime fingerprint (shared-interactions/report.json): binding, withdrawal, thrust/recoil, both lift facings, flame aim/retreat, heavy recovery, terrain loss, intangible miss and startle. Added isolated tools/creature-lab/grounded-cut-planner.js and5passing unit tests covering minimal mirrored approaches, unsupported/unreachable contacts, intermediate weapon-sweep obstructions and follow-through clearance. Actual-rig preview at70pixel initial spacing found clear9pixel Scroller and7pixel Display advances, but visual review showed the coarse body proxy admits a low-edge cut. Tightened the preview to6pixel regions around actual abdomen/chest sockets at60pixel initial spacing; socket preview pending (46673). Gameplay still has boot-only eligibility. No provisional pairing is presented as completed.

### 2026-12-16 — grounded humanoid cut integration and refreshed roster recordings

The recorded full-roster runner completed successfully: `artifacts/creature-lab/roster-regression/report-recorded.json` reports all 15 cases passed and a single source version (finished 16:28:38Z). This validates the held-contact-pose baseline, before the subsequent cut integration below; it is not performance evidence.

Added a grounded overhead-slash planner with native blade samples through the complete clip, interpolated terrain sweep, supported player approach limited to 24 pixels, and contact against 6-pixel regions around the authored abdomen/chest sockets. Native preview passed Scroller/Display in both facings (13px/11px approach respectively at initial 60px separation). Reviewed socket-based impact images. Added a defensive head/arm brace that preserves the torso and planted-leg transforms, respects joint limits, and yields to native death. Eight focused planner/reaction tests pass.

Integrated the candidate pairing into CombatRuntime selection, approach, contact validation, cancellation and normal creature component damage. The enemy is not translated to meet the weapon and never receives a legacy death model. Existing boot and legacy finisher tests plus the focused tests: 68 passed (`grounded-cut-runtime-tests.txt`). Production model whitelist remains boot-only pending paired browser checks. Browser9237 stopped (connection refused and no live process); isolated replacement9239 started and verified, with paired check pending in `grounded-cut-paired-run.txt`. No claim of gameplay approval yet.

The paired browser check now passes with production eligibility enabled for Scroller and Display: both facings, grounded contact, native defeat, unchanged enemy position, normal animation completion, and input release at1.27s. Movement of the target, missing support or player death cancel without applying damage. `grounded-cut-enabled-run.txt` contains four successful pairings and eight cancellation/release cases. Reviewed Scroller impact and mirrored Display collapse frames. Initial fixture failure was missing native weapon preparation; the diagnostic now explicitly prepares it and reports readiness. Runtime still fails closed when that data is absent.

Enabled `overhead-slash` alongside `boot` on those two rigs. The enabled unit suite passed75 checks; seven component-impact tests (including two new persistent cut-defeat cases) pass. No other humanoid pairing or machine finisher was enabled. Boot pairing diagnostics now explicitly request boot: normal anti-repetition selection legitimately chose the newly eligible cut in the old recovery fixture. Boot-specific rerun and ordinary Scroller/Display survival input routes are pending (`display-boot-after-cut-run.txt`, `humanoid-cut-survival-run.txt`).

Display boot rerun passed all four idle/recovery × facing fixtures with original grounded contact and approximately27.79px knockback. Survival refresh remains live; runtime source is held fixed for that runner. Current browser9239 and game server8000 are available.

### 2026-12-16 — ordinary-input cut regression complete; roster attack review

The Scroller/Display ordinary gameplay refresh passed both cases on one source version (`roster-regression/report-scroller-display.json`, `humanoid-cut-survival-run.txt`). This closes the pending regression from grounded-cut integration.

Added `roster-attack-inspection.mjs`, which derives all attack IDs and phase times from the current catalog and captures windup/strike/recovery sheets through the existing model viewer. This replaces ad hoc selected-attack sampling for the visual review inventory. The capture does not prove runtime contact or AI selection; those remain separate evidence. Full capture/review is in progress under `artifacts/creature-lab/attack-review/`.

All13physical creature pose sheets regenerated after fixing asynchronous texture readiness in the capture (wait for the renderer loading manager, then redraw). Reviewed all45catalog attacks across three authored phases, including Demolisher ball/stomp, Excavator bucket, Caretaker treatment arms, Employee chair/cable, Loader forks, Watcher legs, Scroller/Display reaches, Conduit coil, Compactor chamber, Broadcaster horns, Extinguisher nozzle and Assembler tools. Sheets are available at `artifacts/creature-lab/attack-review/index.html`; manifest records exact sample times and animation events. These static sheets omit runtime root travel and effects, so do not prove charge distance, ceiling descent, spray, pulse or projectile timing. Separate recorded encounters remain the source for those behaviors.

The review audit found zero-damage Watcher alarm/tracking actions receiving fallback melee rectangles, and Assembler assembly also exposing a misleading melee overlay. `CreatureAttackBoxes.js` now returns no melee volume for a catalog action with zero damage. Four focused attack-box tests pass, including these three utility actions and existing damaging/ranged paths (`attack-volume-review-tests.txt`). No attack timing, damage or authored damaging volumes changed.

### 2026-12-16 — runtime ranged/effect acceptance pass

Added `ranged-contact-review.mjs`: actual GameCore projectile release for both Assembler and Compactor, both facings, stationary contact, solid cover, committed-flight evasion and disabled launcher. The first fixture exposed test setup armor/cheat protection rather than a projectile failure; disabled those fixture protections and preserved the real takeDamage method. All16cases then passed: exactly one delayed shot/hit and actual health12→11 on contact, no cover/evasion damage, no shot from a disabled launcher, fixed horizontal velocity through flight. Reviewed mirrored Assembler flight screenshot. Evidence: `ranged-contact-review.json` and `ranged-contact-review-run.txt`.

The evasion case is now strengthened to ordinary jump input rather than target repositioning. Focused four-case jump run remains pending (`ranged-jump-review-run.txt`); the earlier16case evidence proves committed trajectories, not ordinary-input jump evasion.

Thirty unit tests for ranged, spray, electricity and sensory effects pass (`runtime-effects-review-tests.txt`), covering swept projectile contact, beam cover and mirror directions, component failure, sensory expiration/control preservation and single-hit behavior. Added cache/service-worker bypass to existing effect browser probes and a source-fingerprinted sequential runner. Spray contact/pressure and wall-cover probes pass on current runtime; reviewed the cover frame with the visible cone terminating at the wall. Electricity and sensory refresh are still running (`effect-interaction-regression-run.txt`). These are controlled attack fixtures, complementary to natural AI/survival routes.

Focused ordinary-jump evasion now passes for both scrap creatures in both facings (`ranged-jump-review.json`): the normal jump input moved Rob upward, took no damage, and neither projectile changed horizontal aim. This supersedes reposition-only evidence for jump accessibility.

The effect browser runner completed all three suites on one unchanged source fingerprint (`effect-interactions/report.json`, passed:true): pressure spray contact/cover, Employee electrical contact/cover and impact reaction, and Broadcaster/Scroller sensory disturbances with ordinary movement still available. Broadcaster emits one contact cue, not duplicate audio on player hit. Reviewed the electrical wall-cover and Broadcaster sensory frames: visible beam ends at cover; disturbance leaves the world center and HUD readable. These controlled fixtures complement the already-passing natural encounter recordings. No runtime defect was identified by this effect pass; changes were diagnostic readiness, real-damage measurement, stronger jump coverage and current-source evidence.

### 2026-12-16 — recording overview and consolidated regression results

Completed the remaining recorded encounter overviews; all15 are indexed with sampling windows and limits in `recording-review.md`. No audio listening claim is made and sparse sampling is not full collision proof. The consolidated unit suite completed828 tests:827 passed and one failed because the Watcher damage-visual test searched for an obsolete material display name and hardcoded the pre-atlas emission intensity. Confirmed `WatcherOpticsAtlas.js` intentionally changes both. The test now locates the stable optic material through authored face IDs and checks initial emission is preserved, with existing per-component masking, isolation, restoration and asset-immutability assertions retained. The entire affected test file reran successfully18/18. No runtime change or skipped assertion was used to hide a rendering issue. Logs: `acceptance-unit-run.txt`, `acceptance-visuals-rerun.txt`. Overall acceptance remains open for the final requirement-by-requirement evidence audit.

### 2026-12-16 — explicit final acceptance map and recording review

Created `acceptance.md`, mapping all12original program sections and all15requested creatures to current implementation/evidence, retaining the user's art/performance deferrals. Started the consolidated selected unit suite (`acceptance-unit-run.txt`, exact selected files in `acceptance-unit-files.json`); still live at this checkpoint with no observed failing cases. Current archive-inclusive asset audit completed successfully for all15creatures (`asset-freshness.json`).

Used Video Understanding to inspect the actual WebM captures, not just exported contact sheets: Excavator full overview plus dense17.4–19.4s final contact/release window, Watcher full5.15s overview, and Caretaker full6.85s overview. Findings and precise review scope are in `recording-review.md`. Recordings have no audio track; no listening claim is made. Twelve existing recorded routes remain for the bounded final visual overview; no need to regenerate successful recordings merely for this review. Overall goal remains active.

### 2026-12-16 — playable roster acceptance closed

Completed the original12-section acceptance reconciliation in `acceptance.md`, including the22 shared Rob categories, current asset identity and archive-byte checks, full eligible attack-cycle coverage, authored-level integration/persistence, audio playback ownership and actual lab control handlers. The current combined-lab browser rerun passed all15 creature placements and visits,16 bay options, and the existing repeating-zombie combat area; reviewed its rendered screenshot. Evidence: `final-combined-lab-run.txt`, `combined-animation-lab.json/.png`.

The consolidated suite completed828 tests with one stale Watcher material-name lookup failure. Its corrected complete test file passed18/18 without runtime changes or skipped assertions; the original failed log remains. All15 recorded encounter overviews and all45 attack sheets have been reviewed with their sampling limits documented. No known gameplay acceptance blocker remains in the requested C02–C16 scope. Existing Couch Robot is preserved. Art/material refinement and further performance optimization/certification remain explicitly deferred by the user; conservative model production/WIP flags remain and are not represented as final art certification.

### 2026-12-17 — resistant chainsaw contact feedback

Replaced false damage feedback on zero-damage physical creature contacts with a stronger two-handed saw recoil and a short synthesized metal clunk. Creature damage returns its result to handheld and deployed-saw hit adapters, which suppress the X, oil, ordinary hit audio and slowing when no damage occurs. Successful damage and legacy undefined-return damage adapters retain their effects. Protected, fully resistant and already-disabled solid components can trigger the handheld bounce; intangible misses, flames, deployed saws and heavier reactions do not receive the handheld recoil. The existing0.55s admission cooldown also gates the clunk so continuous contact cannot reset or spam it.

Validation:29 focused audio/runtime/reaction tests and the native two-hand recoil pose test pass. Actual GameCore tap against the Caretaker protected core produces exactly one clunk and no hit/oil markers, no damage, smooth ordinary retreat, completed recoil and zero browser errors (`saw-recoil-browser-run.txt`). Reviewed `mechanical-recoil-contact.png`. The later addition of spent-component feedback has its own focused regression and uses the same reaction/audio path.

### 2026-12-17 — anatomy-specific impacts, animation telegraphs and robot defeat mix

Replaced enemy hit crosses/oil pairs across handheld, deployed saw, assistance and finisher paths with shared anatomy-specific effects: green ballistic droplets for husks/organic bodies; bright short-lived metal sparks for machines, Couch Robot and artificial Display. Contacts use the last damaged component point where available; death bursts are larger and deduplicated. Physical creature defeat events emit the same material effect, including flame defeats. The existing zero-damage guards continue suppressing success particles and preserve recoil/clunk. Removed the always-on yellow anticipation semicircle; catalog anticipation duration, baked windup animations and attack audio remain intact, with optional development overlays unchanged.

Robot defeated cues now mix a chassis impact, metallic clatter, electrical crackle and decelerating motor with their existing anatomy-specific shutdown audio. Defeat priority is above attack warnings so busy encounter audio does not discard the death cue. Attack cancellation still preserves the death tail. Legacy Couch Robot gains this cue through its death feedback path.

Validation:107 impact/runtime/audio-ownership/finisher/behavior tests and39 anatomy audio tests passed. Existing attack-cycle tests retain all windup and recovery timing guarantees. Actual GameCore protected Caretaker core test passed unchanged health, one recoil clunk, no X/oil, smooth retreat/release and no browser errors (`material-fx-blocked-contact-run.txt`). Reviewed actual Effect renderer contact/death previews (`material-impact-preview.png`); these are particle-rendering previews, not encounter recordings or listening acceptance. Browser launch was restarted after confirmed connection refusal; the first preview diagnostic used an incorrect default CDP port, then passed after explicitly configuring9239.

### 2026-12-17 — robot breakdown explosions and continuous shutdown

Robot death feedback now creates a finite attached breakdown sequence with four bursts at0,.24,.57 and.92seconds, each with a brief fiery flash, expanding smoke and sparks, plus a synthesized blast cue. The sequence expires at1.8seconds, is deduplicated with death feedback, follows the actor position when each burst starts, and contains no damage/hurtbox path. It applies to mechanical creatures, artificial Display and legacy Couch Robot; organic husks and intangible manifestations do not explode. Existing creature death sound and anatomy-specific collapse/wreck behavior remain active.

Assembler, Compactor, Broadcaster and Employee now blend from the actual final contact pose into their existing shutdown animation over0.8seconds, preserving clip transforms beneath partial overlays. This removes abrupt snapping and lets arms/mechanisms visibly fall. The larger/specialized Demolisher, Excavator, Watcher and Conduit retain their existing collapse/support logic. Saved wrecks do not replay an explosion sequence.

Validation:35 breakdown, effects, runtime and audio tests passed;10 settled-persistence, wreck-collision and damage-pose tests passed. The actual-game Assembler fixture captured four sequential bursts and the settled arm-drop wreck, one defeat cue plus four blast cues, effects cleanup and no browser errors. Images: `robot-breakdown-{1,17,38,62,115}.png`. An additional final run disables player armor, invulnerability and ignore-damage cheats to verify unchanged health directly; result is in `robot-breakdown-browser-run.txt` and `robot-breakdown-game.json`.

### 2026-12-17 — Winter companion in the animation lab
Added the existing friendly companion beside Rob in the combined lab, using the installed Cait Winter export. A per-spawn modelRef selects her native animated model without changing global companion or player assets. The winter export reuses Cait Classic’s compatible walk clip (no clothing-specific tracks). Saved lab installation merges only the companion entry and creates a version backup. Browser verification: preserved all other level data, loaded 163 rig bones and walk animation, correct saved and runtime model reference, zero page errors. Capture: artifacts/creature-lab/winter-companion.png.

### 2026-12-17 — Animation lab damage
Removed unconditional per-frame health restoration from the repeating-husk bay. Rob now keeps damage and can die under normal rules; fuel refill and the optional inspection-page Invulnerable checkbox remain available. Regression coverage exercises real Player.takeDamage across arena ticks, lethal damage, armor consumption and explicit invulnerability. Existing saved labs inherit this runtime fix without regeneration.

### 2026-12-17 — Complete winter companion and revised robot explosions
The prior winter asset was an outfit-only export and omitted the shared head. Replaced it with a compact extraction of the installed complete character, retaining winter clothing plus all 33 shared head/hair primitives. Verified their geometry/material fingerprint is unchanged; remapped morph target accessors during extraction. The model now carries its own walk clip. Added a versioned asset URL and an asset regression test for face, hair, outfit, animation and morph references.
Robot blasts now use short ignition flashes, irregular independently timed flame pockets, rising soot lobes, varied ballistic spark trails and spinning metal fragments. Four-burst timing, collapse behavior and cosmetic-only damage semantics are preserved. Five focused tests pass; actual browser checks report zero errors for both companion and robot death. Reviewed winter-companion.png and robot-breakdown-17.png in artifacts/creature-lab.

### 2026-12-17 — Saved damage cheat isolation and robot corpse cleanup
Live robot testing exposed a second damage blocker: persistent item progress had cheat.ignore enabled. Employee and Caretaker attacks contacted Rob but Player.takeDamage rejected every hit. Lab reset now marks Rob to ignore that saved cheat, without mutating campaign inventory/preferences. Temporary invulnerability (including the lab checkbox) still works. Live checks with the saved cheat present now show Employee health 12→6 and Caretaker 12→8.
Non-solid machine/Display corpses now fade during the final second of their existing death timer and disappear, including after room restoration. Excavator and Conduit retain visible solid wrecks for traversal. Nineteen focused tests pass. Actual Assembler breakdown still emits four bursts and collapses, then is invisible by five seconds with zero browser errors; capture robot-breakdown-300.png.

### 2026-12-17 — Eight additional zombie finishers
Added gut-rise (stomach-up torso split with an intact lower-body joint), impale-snap-boot, own-arm (source-mesh severed arm attached to Rob's free hand), sweep-impale, rock-paper-scissors (paper beats rock; saw parked, silenced, then retrieved), cait-vault, cait-handoff-punch and cait-handoff-snap. Original sixteen IDs/order remain intact; total is 24. All eight additions are zombie-only, excluding the Couch Robot and unvalidated creature rigs. Shared events time contact sounds and cutting particles; damage/reward remains once at the authored fatal event.
Team choreography requires a living, grounded, unrestrained companion 18–145px behind Rob with clear terrain. Companion AI/equipment are temporarily suspended; shared-time poses and hand contacts drive both actors. Losing the companion or obstructing her path safely cancels and releases locks. Essential landing, blade withdrawal and saw pickup precede movement release. Existing mobile controls are unchanged.
Animation feedback page includes all additions, actual winter Cait, scrubbing and local notes. Preview captures: artifacts/combat-extended (24 sampled frames, no browser errors). Corrected initial prop origin and double-lowered fallen victim after inspecting renders. The complete live GameCore smoke exercised every requested move and confirmed the selected ID, one dead victim, expected death mode, released actors and finite positions; zero page errors. 87 unit regressions pass, including 30/60/144 FPS timings, team eligibility/cancellation, lower-body attachment, real severed-arm mesh, audio and old finishers. These are procedural first-pass choreography and remain available for timestamped user feedback, not motion-captured sequences.

### 2026-12-18 — Cait's six stylized handoff finishers

Added separate chest-through punch, chest grab/pull, head pull/toss, boot-braced two-arm pull, two-arm head crush, and turning side kick. All six reuse the existing Rob-to-Cait handoff and companion admission rules (living, grounded, behind Rob, clear choreography path); they require a compatible vulnerable husk and never select against mechanical enemies. Existing attacks remain available, bringing the roster to 30.

Presentation stays at the normal camera distance: a small faceted red pulse for the chest moves, existing exterior head/arm geometry for detached props, brief flashes and green particles. No anatomical interior meshes or close-up camera cuts. Hand/foot contact uses the existing joint constraints. Removed parts remain hidden in the corpse reaction; temporary render objects are disposed with the actor.

The tossed head and kicked body sweep actual level collision in short increments. A blocked flight triggers one green burst and an impact sound; an unobstructed flight does not invent a wall impact. The animation feedback page includes explicitly labelled preview walls for these two endings. Gameplay uses level geometry, not the preview wall positions. Side-kick recovery ducks Rob under the departing enemy. Companion equipment and movement unlock through the existing cancellation/recovery path.

Validation: focused unit checks cover eligibility, companion cancellation, sorted frame timing, corpse part visibility, detached geometry, upright handoff poses, thin-wall collision, one-shot bursts, and open-space behavior. Browser captures and live GameCore results are under `artifacts/cait-finishers-final`, `artifacts/cait-review-final-log.txt`, and `artifacts/cait-runtime-final-log.txt`. These are procedural animation implementations, with normal-camera visual review; they are not hand-authored mocap or close-up anatomical simulations.

### 2026-12-18 — Cait overhead split and knee-stomp follow-up

Added `cait-overhead-split` and `cait-knee-stomp` to the shared handoff roster and animation feedback page (32 finishers total). The confirmed target is a zombie, not a robot. Overhead eligibility requires lift compatibility and checks the raised victim's path against ceiling geometry. Cait lifts the victim horizontally, splits its exterior mesh at the waist, and discards the two halves in opposite screen directions. The split props retain original textures and omit interior cut faces. The intact mesh stays hidden after the split.

The knee kick lands at 1.88 seconds, the zombie collapses to the floor over the next 0.65 seconds, and Cait raises her boot before the head stomp at 3.05 seconds. Contact corrections use the existing constrained hand and foot solvers. Head removal is represented with the same brief stylized flash as her earlier finishes; no detailed anatomy is added.

Validation: 120 focused tests passed, including low-ceiling rejection, non-liftable target rejection, split geometry, persistent corpse visibility, and the separate knee-collapse/stomp phases. Live GameCore execution completed both new moves and released both participants without browser errors. Rendered contact captures: `artifacts/cait-lift-stomp/` and the corrected outward discard captures in `artifacts/cait-lift-final/`. The discarded halves are cosmetic render props; they do not become damaging projectiles or persistent terrain objects.

### 2026-12-18 — Cait two-handed chest split

Added `cait-chest-split`: two-hand chest contact at 1.95 seconds, a short resistance hold, vertical separation at 2.6 seconds, and release into two falling exterior-mesh halves. This is a separate move from the chest punch and overhead waist split. The normal camera stays in place and the halves contain no anatomical interior surfaces. Existing companion, humanoid vulnerability, terrain clearance, cancellation, and recovery rules remain active. The roster now contains 33 finishers.

Validation: 124 focused tests passed, including contact-before-separation timing, intact-body visibility, textured vertical half geometry, companion eligibility/cancellation, and the existing combat regressions. Live GameCore selected the new move, killed the target, and released both participants without errors. Preview captures are in `artifacts/cait-chest-split/` and the final contact-spacing check in `artifacts/cait-chest-split-final/`.

### 2026-12-18 — Cait high head kick and flying mount

Added `cait-high-head-kick` and `cait-flying-mount` (35 finishers total). The high side kick chambers the knee, reaches head height, and launches a detached exterior head prop forward using swept projectile collision. The flying kick uses an authored leap, a floor collapse, and a mounted stance followed by five alternating punches. The final punch uses a short stylized flash and head hide, without anatomical interior detail. Cait finishes rising before recovery can be interrupted.

Hand/foot contacts use the constrained solvers. The mounted stance lowers the pelvis without lowering its foot targets beneath the floor. Eligibility, companion path clearance, cancellation, and movement unlock use the existing handoff system; these moves do not apply to robots. The camera stays at normal gameplay distance.

Validation: 132 focused tests passed, including forward projectile motion in both facing directions, kick/landing/punch sequencing, persistent head visibility before the final punch, and recovery timing. Both new finishers completed in live GameCore and released the participants. Rendered captures: `artifacts/cait-high-mount-final/` and the final flying-kick contact check in `artifacts/cait-mount-contact/`. Detached parts remain cosmetic rather than additional damaging projectiles.

### 2026-12-18 — Unarmed Cait locomotion

Cait's built-in companion equipment is now empty, including when merging older saved actor definitions containing the Flame Saw. The native renderer also treats Cait companion descriptors as unarmed, so a preview or stale equipment payload cannot silently restore a default weapon. Weapon muzzle queries return no weapon origin for Cait; body-contact queries still use her current unarmed pose. Rob retains his equipment.

Added a relaxed upright idle, independent walk arm swings, bent running arms, a more upright running torso, and a shorter unarmed rear stride. Cait's handoff finishers retain their separate authored poses. The animation feedback page now has a Cait movement group with idle, walk, run, dash, jump, fall, landing, and crouch-walk previews. Model meshes and outfit textures were not modified.

Validation: 129 gameplay/finisher tests passed, including legacy equipment merging, free-hand movement, and recovery. The broader animation suite exposed two stale finisher-variable references in ground recovery; these were removed and recovery tests now pass. Browser captures under `artifacts/cait-unarmed/` verify zero attached weapons, finite poses, and no errors through idle, walk, run, jump, and landing; the same browser check verifies Rob still renders his weapon.

### 2026-12-18 — Cait contact and prop timing revisions
- Arm removal now braces the foot through two separated pushes, with the victim giving slightly under pressure; detachment waits for the second push.
- Chest-through punch rises into contact, holds the simple pulsing prop beyond the torso, withdraws before the victim falls, and drops the prop. Chest pull also holds, pulses and drops its prop. Both props settle on the floor and hands open at release.
- Removed the body-joint half-turn from the older Rob-to-Cait punch and neck-snap handoffs: it exceeded joint rotation limits and tipped the victim sideways during transport.
- Validation: 208 existing focused unit checks passed; the expanded Cait suite passed all 15 checks (including four new regressions). Browser captures confirmed finite poses/no errors for the three revised Cait clips and two older handoffs. Actual GameCore simulation passed all eleven Cait finishes, with both actors released and no runtime errors. Inspected rendered chest contact, floor drop and second bracing push. Captures and logs: `artifacts/cait-revisions*`.
- Scope: the sideways-transport correction targets the two older Rob-to-Cait handoffs; the original standalone shoulder toss was not altered in this revision.

### 2026-12-18 — Cait high-kick boot direction and staging delivery
- Reduced hip twist in the high head kick and aligned the kicking boot with raised toes/leading heel during extension, head contact and recovery. The post-contact IK pass reapplies ankle alignment within the existing joint limits.
- Added native-rig regression coverage for both facing directions. All 134 focused animation tests passed; rendered before/after frames were inspected at wind-up, contact and recovery.
- Validated all eleven Cait finishers in a separate snapshot of the staging index: deaths and player/companion release completed with finite transforms and no browser errors.
- Staging delivery includes the previously uncommitted combat/creature systems, assets, laboratory and their integration dependencies. Unrelated racing, shooter, cinematic/editor changes and generated server-storage files remain local. Updated legacy test expectations for the companion in the laboratory roster and the layered robot defeat cue's existing amplitude bound.
- The staging-wide checks also caught an existing Residual anchor constructor crash caused by reading machine-only properties on the anchor. Anchors now retain their neutralized state without applying robot corpse cleanup; the existing anchor neutralization/reload regression tests cover this path.
- Staging validation: 151 test files ran 1,036 checks. The initial run had seven failures; all passed targeted rechecks after adding the omitted campaign-save, bundled-lab and held-item integration, fixing the anchor constructor, and refreshing stale roster/audio/control-label expectations. The existing G/R touch labels remain unchanged. No Playwright or main-branch merge was performed.
