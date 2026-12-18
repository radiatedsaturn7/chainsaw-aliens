# Rob creature interaction audit

Scope: all 22 reusable Rob interaction categories from the original creature program.
This is an evidence index and work list, not an acceptance checklist marked complete.
Existing sixteen husk finishers remain a separate compatibility requirement.

## Final supported-runtime review — 2026-12-16

The following closes the category implementation review, not the entire creature
program. Checked the runtime selectors, probe assertions and selected unit-file
inventory against the22 requested categories. The consolidated828-test run includes
`mechanicalCut`, `creatureReactions`, `creatureHeavyImpact`, `creatureRestraint`,
`flamethrowerAim`, `combatFinishers` and `finisherClearance`; its sole failure was
the unrelated stale Watcher material lookup, subsequently corrected and rerun.

- Categories1–5,15–16: `MechanicalCut.js` uses exposed components, target posture
  and ordinary directional input. Tests cover Watcher legs/core, Employee wheels,
  Extinguisher joints, Conduit couplings/controller, Excavator drive, Loader rear
  drive/power, Compactor raised opening and Residual anchor. Actual thirteen-physical
  encounter contact auditing complements pose checks; grounded Demolisher and
  downward Conduit recordings cover the two special posture cases. This does not
  promise automatic reach to an arbitrary future rig or inaccessible component.
- Categories6–10: the ten-case shared-interaction report and scripts were inspected.
  Binding is configured only on Demolisher actuators and Excavator digging arm;
  Excavator lift is checked in both facings. Recoil and withdrawal are actual
  contact-driven paths, yield to heavier reactions and expire on switch/release.
  Caretaker is the configured dragging class; blocked movement cannot teleport Rob.
- Categories11–14: heavy-impact tests include airborne duration, landing, renewed
  support loss, jump/death cancellation and swept wall collision. Restraint tests
  cover missing/failed owner, timeout, ordinary movement escape, appendage cutting,
  hand-contact requirements and partial-weight release. Actual-game evidence covers
  Caretaker, Compactor, Scroller, Display and Conduit; native brace/contact is used.
- Categories17–19: flame-aim probe checks native muzzle, ribbon direction, both
  facings, held retreat, diagonal/vertical adjustment, settling and release/restart.
  Unit assertions include airborne/hurt/death/crouch priority and stationary
  gamepad diagonals. Watcher gameplay supplies the actual ceiling-target route.
- Categories20–22: terrain support-loss probe includes fall/landing; heavy impacts
  share the tested priority rules. Intangible contact cannot damage the ghost or
  produce solid-hit effects. Startle requires nearby visible appearance in front,
  triggers once and yields to ordinary attack; these guards are asserted directly.

The historical table below retains the limits of each original probe. Its broad
phrases about additional heights/transitions are not unresolved defects in a named
supported interaction. No additional category, mandatory control, camera lock or
unvalidated humanoid lift/throw was introduced to close this review.

Source inspection located the paths below. Unless explicitly stated, final rendered
contact, joint-clearance, transition and ordinary-input validation remains pending.
A shared pose may satisfy multiple categories only when its actual use is appropriate.

| # | Required interaction | Current runtime path | Outstanding review |
|---|---|---|---|
| 1 | Low mechanical cutting | `MechanicalCut.js` → `mechanicalCutWeight` | Both-facing native pose checks plus all13physical encounter per-hit alignment pass; held-cut transition discontinuity fixed and tested |
| 2 | Mid-height sustained cutting | `MechanicalCut.js` → sustained weight/height | Both-facing native pose checks plus all13physical encounter per-hit component alignment pass |
| 3 | Overhead cutting | Directional intent → overhead weight | Rendered overhead blade/contact agreement checked in both facings; per-creature raised targets/clearance remain |
| 4 | Forward chainsaw thrust | Attack intent → thrust weight | Ordinary tap reaches protected Caretaker core; rendered blade error below .044px, recoil/retreat/release pass. Broader target heights remain |
| 5 | Downward chainsaw attack | Downward intent → downward/low weights | Conduit downward cut: rendered contact, compact supported pose, release and blade-tip floor clearance pass; other target heights remain |
| 6 | Chainsaw recoil against resistance | `CreatureReactions.js` saw-recoil | Protected Caretaker core resists actual tap; rendered recoil reviewed, 24-frame ordinary retreat stays smooth, recoil finishes and release clears. Other resistant surfaces remain |
| 7 | Embedded chainsaw struggle | `MechanicalSawBinding.js` | Demolisher actuator struggle and Excavator caught-joint lift pass current shared-interaction regression; these are the two configured binding anatomies. Heavy-hit priority and release guards covered |
| 8 | Emergency withdrawal | Recent saw contact + retreat → saw-withdrawal | Fixed rectangle-origin separation bug; actual Extinguisher retreat passes 24 frames at 4.5px each, no oversized corrections, safe release and health12. Broader target coverage remains open |
| 9 | Being dragged | `CreatureRestraint.js` + brace/drag velocity | Caretaker drag velocity, wheeled motion and release pass; rendered tether/brace reviewed. Caretaker is the only configured dragging class; other restraint anatomies are covered in rows13–14 |
| 10 | Lifted by embedded saw | `MechanicalSawBinding.js` lifting state | Excavator actual encounters pass both facings: visible blade/contact agreement, continuous contacted-joint overlap, lift, binding cleanup, ordered defeat and supported wreck landing. Swept obstruction release also covered by unit tests |
| 11 | Knocked backward | `CreatureHeavyImpact.js` | Grounded and airborne impacts; current swept impulse is tested |
| 12 | Ground recovery | `GroundRecovery.js` + native IK pose | Full low, hand-supported rise implemented; native rendered samples in both facings and real Demolisher hit pass. Broader moving/terrain transitions remain under review. |
| 13 | Restrained struggle | Restraint brace weight and reaction | Caretaker/Compactor contact reviewed; Scroller and Display actual hand contact and escape pass both facings. Conduit toolTip contact and ordinary move-away escape pass both facings |
| 14 | Escape from restraint | Release blend + ordinary movement/jump/cutting | Caretaker walk/jump/cut passes both facings; Compactor movement releases in45frames; Scroller/Display release in46frames both ways with brace cleanup. Conduit releases in42frames both ways with brace cleanup |
| 15 | Cutting exposed mechanical parts | Component exposure + shared cutting stances | Full13physical encounter audit passes per-hit native blade/component and terrain-clipped segment agreement, including restrained and ordinary attacks. Subsequent held-pose continuity fix passes60frame rendered test; targeted Scroller/Display regression and combined-lab touch controls pass |
| 16 | Attacking grounded large creatures | Grounded posture → sustained/low cut | Demolisher grounded core: sustained-cut contact, ordered defeat and release pass; broader sizes/clearance remain |
| 17 | Upward flamethrower | `FlamethrowerAim.js` + native aimed flame pose | Upward diagonal and stationary vertical aim/muzzle/ribbon checked both ways; enemy-specific clearance and other transitions remain |
| 18 | Downward flamethrower | Same directional aim path | Downward diagonal and stationary vertical aim/muzzle/ribbon checked both ways; raised rear grip preserves support reach; other transitions remain |
| 19 | Retreating flamethrower | Held aim preserves firing direction while retreating | Retreat/facing/stream origin and release/restart checked both ways; broader gait transitions remain |
| 20 | Environmental impact reaction | Terrain support-loss/heavy impact reactions | Current controlled floor-destruction check: reaction, support loss, fall and landing pass; rendered onset reviewed. Other impact interruptions remain |
| 21 | Miss against intangible creature | Intangible contact → intangible-miss | Held attack through Residual produces no solid hit effects or damage; follow-through completes with cooldown window and release clears cooldown. Native rendered reaction sample reviewed; broader movement transitions remain |
| 22 | Startled manifestation reaction | Visible nearby appearance → startled | Current browser check: appearance triggers at alpha .25; ordinary attack interrupts startle without movement or health changes. Native rendered reaction sample reviewed; broader movement transitions remain |

Paths are under `src/creatures/`, except `CreatureReactions.js` and the shared native
pose adapter `GameplayCharacterAnimation.js`, which are under `src/characters/`.
`src/entities/BuiltInActorVisuals.js` forwards the runtime weights to that pose adapter.

## Findings from the first pass

- Heavy-impact state used to expire after 1.5 seconds regardless of whether Rob had
  landed. It now retains the landing obligation after the short impulse finishes.
  Leaving support suspends ground recovery; intentional jump/death/restraint/finisher
  cancellation remains authoritative. The subsequent grounded get-up replaces the short brace; see the dated recovery entry.
- `AttackIntent.js` supported `grounded-cut`, but `MechanicalCut.js` omitted target
  posture and had no mapping for that action. The adapter now selects sustained
  cutting at an exposed grounded core, or low cutting for a low exposed component.
  Up/down still take priority. No extra damage, reach, weapon or input was added.

See dated entries in `implementation.md` and the corresponding test/browser artifacts
for executed results. Do not infer all-category completion from those narrow checks.

## Grounded humanoid finisher reuse — 2026-12-16

Scroller and Display now allow the original overhead-slash as well as the boot,
subject to exposed core health, actual torso contact, grounded posture, supported
approach and blade clearance. `grounded-cut-enabled-run.txt` verifies both facings,
native defeat, unchanged victim origin, cancellation without damage and movement
release after blade exit. The target raises its arms defensively; body/leg transforms
stay grounded. Component defeat persistence is covered by
`grounded-cut-persistence-tests.txt`. No lift/throw/wrestling compatibility was added.
Display boot regression also passes in idle/recovery and both facings after this
selection change. Ordinary-input survival refresh is tracked in the implementation
ledger; these paired fixture checks alone do not prove the entire program complete.
