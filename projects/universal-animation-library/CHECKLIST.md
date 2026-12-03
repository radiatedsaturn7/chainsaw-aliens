# Animation project — persistent checklist

All items initially unchecked: existing code is not yet validated against this project. Status values: pending / in-progress / partial / blocked / done. Keep stable IDs, add rows for new slices, link evidence. Only one bounded pair per project session; advance when safe and prioritize P0. A pair is done only when both deliverables pass the README definition of done. Split a pair if necessary, retaining its partial status.

## Next work

**P0-01** — inspect existing idle/gait implementation and ModelRig, register a usable neutral idle in a real consumer without replacing the existing animation path. If idle already meets acceptance criteria, record evidence and choose P0-02. Audit 2D skeletal code separately; no assumption it exists.

## Delivery queue

| Done | ID | Foundation | Usable animation | Status | Evidence / blocker |
|---|---|---|---|---|---|
| [ ] | P0-01 | Audit rig and existing gait/idle; establish registry | Neutral idle | pending | — |
| [ ] | P0-02 | Versioned clip metadata and registration | Forward walk | pending | — |
| [ ] | P0-03 | Deterministic clock and loop tests | Forward run | pending | — |
| [ ] | P0-04 | Crossfade and phase matching | Walk/run transition | pending | — |
| [ ] | P0-05 | Root motion policy | Start/stop walking | pending | — |
| [ ] | P0-06 | Semantic rig mapping and retargeting | 90-degree turn | pending | — |
| [ ] | P0-07 | Seat anchor and seated pose contract | Seated idle | pending | — |
| [ ] | P0-08 | Audit and test existing 3D IK solver | Steering wheel grip | pending | — |
| [ ] | P0-09 | Limb constraints and pole targets | Steering turn | pending | — |
| [ ] | P0-10 | Vehicle telemetry adapter | Gear shift / pedal action | pending | — |
| [ ] | P0-11 | Contact transitions | Vehicle entry or exit | pending | — |
| [ ] | P0-12 | Bone masks and additive blending | Talking gesture | pending | — |
| [ ] | P0-13 | Facial control hooks | Speech preview | pending | — |
| [ ] | P1-01 | Foot locking and terrain targets | Uneven ground walk | pending | — |
| [ ] | P1-02 | Prop anchors | Pick up object | pending | — |
| [ ] | P1-03 | Gameplay state adapter | Combat ready stance | pending | — |
| [ ] | P1-04 | Directional reactions | Hit reaction | pending | — |
| [ ] | P1-05 | Dialogue director | Listening nod | pending | — |
| [ ] | P1-06 | Timeline/cue track | Dramatic turn | pending | — |
| [ ] | P1-07 | Export/import validation | Crouch idle | pending | — |
| [ ] | P2-01 | Beat/event clock | Rhythmic sway | pending | — |
| [ ] | P2-02 | Instrument contact targets | Drum snare hit | pending | — |
| [ ] | P2-03 | MIDI note mapping | Keyboard chord | pending | — |
| [ ] | P2-04 | Style and intensity presets | Cartoon wave | pending | — |
| [ ] | P2-05 | Paired anchor constraints | High-five | pending | — |
| [ ] | P2-06 | Crowd phase offsets and LOD | Audience clap | pending | — |
| [ ] | P2-07 | Non-humanoid rig adapter | Creature crawl | pending | — |
| [ ] | P2-08 | Secondary motion | Skateboard push | pending | — |

## Catalog family coverage

Each family remains open until its explicit child clip IDs are recorded and accepted. Expand incrementally from the README catalog; do not bulk-create empty assets.

- [ ] Locomotion
- [ ] Everyday activities
- [ ] Conversation and gestures
- [ ] Facial expressions and speech
- [ ] Combat and survival
- [ ] Horror and creatures
- [ ] Driving and motorsport
- [ ] Cinematic acting
- [ ] Children's and education
- [ ] Music and stage performance
- [ ] Social and paired interactions
- [ ] Sports and physical activities

## Individual clip ledger

| Clip ID | Family | Rig | Consumer | Status | Source/license | Tests and visual evidence | Revision |
|---|---|---|---|---|---|---|---|

No verified library clips recorded yet. Add a row for each delivered clip; count only verified rows, not planned families or procedural combinations.

## Session history (append only)

### 2026-12-03 — Project initialization
- Inspected staging AGENTS.md, ModelRig.js, pixel-editor/animation.js, idle-pose.js and gait-verification.json through GitHub. Existing IK entry point and gait artifacts identified; no runtime validation performed.
- Created specification and checklist; no implementation or clip completion claimed.
- Next: P0-01.

### Session template
- Date / branch / commit or PR:
- Selected pair and acceptance criteria:
- Foundation delivered / clip ID / real consumer:
- Tests run and results (or not run, with reason):
- Rendered motion evidence and limitations:
- Checklist status / blockers:
- Next bounded pair:
