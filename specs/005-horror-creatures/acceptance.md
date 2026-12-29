# Creature program acceptance audit

Audit completed 2026-12-16 for the requested playable roster, with the user's
art/material-polish and performance-optimization deferrals retained. C01 remains the existing Couch
Robot. C02–C16 are included. Art/material perfection and performance optimization
are deferred by the user's later instructions; asset existence, working gameplay,
readable feedback and mobile controls remain required.

## Requirement map

| Original section | Required outcome | Implementation and evidence | Audit state |
|---|---|---|---|
| 1 Controls | Directional input, A jump, B attack, Select instantaneous two-weapon switch, Start pause; no added mandatory buttons/QTE | `GameplayWeapons.js`, GameCore input adapters; `embedded-mobile-animation-all-controls-game.json` covers actual touch in portrait/landscape; ranged-jump review uses ordinary jump | Verified touch/control evidence and selected regression |
| 2 Horror design | Distinct anatomy, movement, cues, telegraphs, reactions, weaknesses and environment use; no score/style system | `CreatureCatalog.js`, anatomy-specific rigs/motion, `CreatureSound.js`, component combat and environment adapters; 45 authored attack pose reviews plus 15 recorded encounter routes | Verified catalog, attack/event tests and recorded routes; mapping below |
| 3 Roster | All requested C02–C16, existing couch preserved | All 15 catalog entries, lab placement and runtime adapters; full recorded roster report plus targeted Scroller/Display refresh after cut integration | Gameplay routes passed; no new couch replacement |
| 4 Assets | Concept/reference views, Rob scale/rest pose, mesh/rig/UV, PBR/AO/emission, damage variants, collision/sockets and LODs | `assets/creatures/concepts`, packed paint-kit archives, mesh/surface maps; `CreatureModels.js`, viewer Rob reference, `CreatureDamageVisuals.js`; source/archive identity audit | Current-source asset audit passed all15; polish deferred |
| 5 Animations | Anatomy-appropriate idle/activation/motion/turn/attack/reaction/failure/defeat states with timed events | `CreatureModels.js`, anatomy motion modules, `CreatureBehavior.js`, contact/failure overlays; attack clips and runtime event windows share catalog timing; pose sheets cover all45 attacks | Rig/motion/event tests passed; all15 recorded overviews reviewed |
| 6 Rob compatibility | Preserve16 husk attacks, physical eligibility,22 reusable interaction categories, contact alignment and prompt release | `CombatRuntime.js`, `FinisherEligibility.js`, `MechanicalCut.js`, binding/restraint/reaction modules; `rob-interaction-audit.md` indexes each of22 categories; 75 focused finisher/clearance tests and paired browser checks | All22 category paths reviewed; selected interaction/eligibility tests passed |
| 7 Architecture | Separate intent/selection, configurable component/anatomy/resistance properties, eligible anti-repetition | `AttackIntent.js`, `CreatureCatalog.js`, `CreatureCombat.js`, `FinisherEligibility.js`; no lifting/throwing machines; grounded boot/cut only on validated new humanoid rigs | Intent, selection, eligibility and clearance regression passed |
| 8 Weapon interaction | Exposure, heat/cut combinations, limb failure, anchor revelation, illumination, authored ignition/destruction, distinct fire responses | Component dependencies/resistances; heat response/spray suppression; Residual anchors; designated structure/cargo adapters; all13 physical defeat routes and manifestation routes | Recorded routes passed; effect refresh passed |
| 9 Persistence/behavior | Noise investigation, authored encounters, component-altered behavior, disabled/destroyed persistence, inter-creature and machinery interactions | `CreatureAlert`, `CreatureProgress`, `CreatureEnvironment`, `CreatureRepair`, `CreatureSpray`, `CreatureMachinery`, `UnfinishedHistory`; persistence, encounter presets and ordinary-input routes | Persistence, authored-level, repair and encounter regression passed |
| 10 Lab | Selection, rotation, materials, rig/sockets, clips/speed, telegraphs, component health/weakness, weapon/AI/damage/multi-enemy/mobile testing, metrics/reset | `tools/creature-lab/index.html` and `play.html`; combined Rob animation level retains infinite zombies plus15 creature bays; existing control/overlay/preset/touch checks | Implemented and browser checked; performance capture exists, optimization deferred |
| 11 Acceptance | Working model/rig/AI/attack/collision/reactions/weakness/neutralization/weapon/audio/mobile, compatible synchronized interactions, screenshots/video | Per-creature recorded gameplay routes; shared interaction report; effect report; contact audit; native boot/cut checks; unit and asset reports | Playable-roster acceptance verified; production polish/certification deferred |
| 12 Order/documentation | Reuse current architecture, validate major anatomical categories before expansion, preserve controls/weapons/campaign, document limitations/results | Dated `implementation.md` records inspection, vertical slices, expansion and fixes. Shared runtime remains in existing GameCore/ModelRig/audio/editor systems | History documented; no campaign replacement |

All artifact names in this document are under `artifacts/creature-lab/` unless a
source or asset directory is specified. Static pose sheets do not prove runtime
travel or effects. Controlled contact fixtures do not prove natural AI selection;
recorded survival/manifestation routes supply that complementary evidence.

## Per-creature behavior and defeat evidence

| Creature | Distinct implemented mechanics to verify | Authoritative gameplay evidence |
|---|---|---|
| C02 Demolisher | Ball attacks/stomp, hydraulic recovery windows, failed legs/collapse/core, structural impacts and saw binding | `demolisher-survival-game.json/.webm`, mechanical-binding and heavy-impact probes |
| C03 Residual | Intermittent intangible/harmless forms, misleading cues, revealed physical anchor, machine interference and persistence | `residual-survival-game.webm`, authored Residual input route, machinery/anchor tests |
| C04 Excavator | Quadruped digging/emergence, designated terrain, arm/drive/core failure, embedded saw lifting and landing | `excavator-survival-game.json/.webm`, both-facing lift and terrain reaction probes |
| C05 Caretaker | Treatment/restraint arms, injection, drag, ordinary-input escape, exposed core | `caretaker-survival-game.json/.webm`, restraint and thrust/recoil probes |
| C06 Employee | Chair charge/spin, cable lash, electrical discharge, damaged wheels/cables/power | `employee-survival-game.json/.webm`, electrical cover and wheel/turn tests |
| C07 Loader | Committed charge, lifting/pushing/crushing, rear/hoist vulnerabilities, cargo displacement | `loader-survival-game.json/.webm`, cargo persistence and hydraulic contact tests |
| C08 Watcher | Ceiling gait, alarm/tracking, descent/leg strike, flame grounding, exposed core | `watcher-survival-game.json/.webm`, ceiling gait/core/feet tests |
| C09 Scroller | Lunge/grab, sensory screen, damaged tracking, hand-contact escape and grounded humanoid finishers | `scroller-survival-game.json/.webm`, sensory and grounded-cut/boot probes |
| C10 Compactor | Collection/crushing chamber, ram, physical debris, internal vulnerability and escape | `compactor-survival-game.json/.webm`, restraint and ranged contact/jump review |
| C11 Display | Dormant mannequin activation, rigid reach/lunge, burnable exterior/joints, grounded finishers | `display-survival-game.json/.webm`, activation/hand contact and boot/cut checks |
| C12 Conduit | Authored duct traversal/emergence, segmented sweep/constriction, link damage and controller exposure | `conduit-survival-game.json/.webm`, both-facing restraint, duct and downward-contact checks |
| C13 Broadcaster | Voice/call cues, alerts existing enemies, sonic pulse, speaker failure and amplifier core | `broadcaster-survival-game.json/.webm`, sensory/alert/audio tests and encounter preset |
| C14 Extinguisher | Fire-source pursuit, visible suppression/pressure cone, support of nearby enemies, nozzle/joint failure | `extinguisher-survival-game.json/.webm`, spray cover and withdrawal probes |
| C15 Assembler | Fabrication arms, committed scrap projectile, interrupted repairs, exposed chamber/core | `assembler-survival-game.json/.webm`, repair preset and ranged contact/jump review |
| C16 Unfinished | Rare authorized appearances, observation/history, avoidance/vanishing, machine interference, no weapon kill | `unfinished-survival-game.webm`, authored history route and manifestation tests |

## Current final checks

- The22-category shared Rob interaction implementation audit is closed for the
  supported roster; see the dated review in `rob-interaction-audit.md`. This is
  based on selectors, actual probe assertions and the consolidated unit inventory,
  not merely the presence of named animation weights.
- Inspected encounter preset setup and recorded results: Broadcaster/Employee
  call, Assembler/damaged Loader repair, and Extinguisher/heated Employee suppression
  are authored fixtures using the normal runtime, with reset restoring their setup.
  `machinery-smoke.json` records interruption and resumption for both manifestations.
  `authored-unfinished-history.json` records ordinary-input observation, approach
  withdrawal, rearming, region/history changes and unchanged player health.

- Consolidated selected unit suite completed: 828 tests, 827 passed, one stale
  optical-material lookup failed (`acceptance-unit-run.txt`; exact file inventory
  `acceptance-unit-files.json`). Watcher's authored optical atlas now uses a new
  display name and emission intensity; the test now locates faces by stable
  `optic` material ID and verifies that damage preserves the initial intensity,
  isolates instances, masks failed components and restores colors. The complete
  affected file rerun passed18/18 (`acceptance-visuals-rerun.txt`). Runtime code
  was unchanged by this correction; the original failed report is preserved.
- Current exported mesh/UV/material archive audit: passed all15, log
  `acceptance-asset-run.txt` and `asset-freshness.json`.
- Fifteen recorded routes: passed with one source version before grounded-cut
  addition. Scroller/Display ordinary-input refresh passed afterward. Subsequent
  utility hitbox correction only removes zero-damage melee overlays and has its
  own focused tests.
- See `recording-review.md` for all15 completed visual overviews and their limits.
  Shared22-category interaction evidence and per-creature recordings have been
  reviewed against the requirements above. Broad phrases such as
  “other heights remain” in historical notes are not standalone new requirements;
  any remaining defect must identify the affected supported interaction and the
  missing or contradictory evidence.
- Model `production.ready:false` and WIP art labels remain conservative: they
  do not claim final art polish or target-device certification. Gameplay acceptance
  is recorded here rather than converting those flags into an unsupported broader
  production claim. The failed original test log is preserved; no tests were skipped.

## Final evidence reconciliation

- Assets: inspected the archive audit implementation as well as its results. It
  compares current mesh/UV and material identities and exact archived map bytes,
  rather than merely checking filenames. All15 pass. Concept sheets include
  the requested view studies; the lab uses the actual Rob asset for scale.
  Model/LOD tests validate skinned geometry, map presence, finite poses, component
  collision and sockets; surface tests distinguish skin/fabric/plastic/rubber
  and metal properties. Dedicated anatomy modules replace generic attack motion.
- Animation behavior: the roster tests require timed open/close events for each
  attack; behavior tests exercise every eligible attack over full cycles, then
  exclude attacks whose components fail. Contact reactions and failure overlays
  supplement clips without moving planted supports. Reviewed all45 attack sheets
  and all15 gameplay recordings, with supported synchronized contacts tested
  separately. These checks do not promise that no future player finds a defect.
- Audio: actual playback evidence checks finite output, spatial channel energy,
  cancellation by owner and cleanup. Per-creature sound tests cover attack/contact
  windows and component failure. Silent gameplay recordings are not listening
  evidence.
- Integration: authored-level tests verify `creature:` actors work without lab
  mode, save scope and damage survive export/revisit, and machinery, cargo and
  terrain use normal game adapters. The developer lab is not the only spawn path.
- Lab: inspected controls and their handlers for model rotation, selected clips,
  scrub/playback speed, materials/maps, rig/sockets, Rob scale, component/weak-point
  overlays, both weapons, AI, damage and reset. Browser evidence covers raw atlas
  selection, component exposure, attack phases and multi-creature presets. Current
  combined-lab rerun passes all15 actors and bay visits, with16 bay options and
  the repeating-zombie combat area enabled (`final-combined-lab-run.txt`). Current
  portrait/landscape touch evidence covers movement, weapon switch, jump, pause
  and resume; gameplay still has only chainsaw/flamethrower.

No known gameplay implementation or acceptance blocker remains within the
requested roster scope. Deferred work is visual/material refinement and further
performance optimization/certification, as explicitly requested by the user.
The existing Couch Robot, Rob, two weapons and campaign architecture are preserved.
