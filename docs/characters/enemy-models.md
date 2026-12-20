# Enemy model replacements

The blue Husk, gold Husk Fast, CouchRobot, and Head now receive native rigged 3D models when their existing actor definitions are normalized. Existing level placements need no migration. The geometry is authored in `src/characters/EnemyModels.js`, `HuskModel.js`, `BossHeadSculpt.js`, and `EnemySculpt.js`; `EnemyModelCatalog.js` maps existing state IDs to clips. These are stylized polygonal interpretations of the original sprites.

Original sprite frames were extracted and visually reviewed with `tools/enemies/review_frames.py`. The sheets in `artifacts/enemy-models/*-source.png` contain every frame, with rows in actor state order. Blue is `Husk1.json`; gold is `Husk2.json`.

| Actor | Original motions retained |
| --- | --- |
| Both husks | Idle sway; articulated pursuit gait; shoulder-led swat, two-handed grab, open-jaw bite |
| CouchRobot | Idle occupant motion; alternating four-legged walk; short head/chest shooting recoil |
| Head | Idle/Wait; red laser eye; opening jaw for FireBreath and Roar; gray, open-jawed Death/Dead |

Clip durations match the original frame totals. Couch and boss transitions, projectiles, beam effects, death particles, and music retain their existing actor logic. Native husks now chase to melee range and complete a 1.2-second swat, 1.05-second grab, and 0.9-second bite when the player stays in reach. Extended melee reach damages only during active strike windows. Direct body contact also deals the authored contact damage in every living state, including wind-up and recovery; normal player invulnerability still applies. Leaving range returns them to pursuit. Their visible height is approximately 85 world units, matching the built-in character scale, with feet aligned to their original collision body. The boss's one-frame death artwork becomes a held gray pose; its existing two-second particle sequence still runs.

Explicit custom model bindings take precedence. Actor Editor's **Use 2D Animation** opts out of the replacement. No server-storage documents are rewritten.

## Editable assets

`assets/enemies/*.model.json` are lossless native model archives containing geometry, materials, joints, and all animation clips. Import them through the 3D Model Editor. Regenerate them after changing the authoring source:

```sh
node tools/enemies/export-models.mjs
```

## Verification

```sh
node --test tests/unit/enemyModels.test.js tests/unit/model3dActors.test.js tests/unit/model3dAssets.test.js tests/unit/model3dLevel.test.js
```

`tools/enemies/render-review.mjs` connects to a running Chromium CDP endpoint (`ENEMY_REVIEW_CDP`) and a local repository server on port 8099. It captures all state poses through `ScriptedActor.draw`, both facings, front/side/three-quarter views, and all four actors in `LevelScene3D`. Output is under `artifacts/enemy-models/`. These local rendered checks are not a full campaign playthrough or the GitHub merge-gating Playwright run.

## Runtime performance

Enemy runtime meshes now use GPU skeletal deformation. Only bone transforms change each frame; geometry, authored normals, and vertex buffers remain static. Model Editor previews keep their CPU deformation path. Tests compare GPU vertex positions against the original CPU result across every enemy clip, including placement transforms.

The 2D game pipeline shares rendered enemy animation poses at up to 24 visual frames per second. Cache keys include clip, cyclic phase, transform, dimensions, texture revision, and source model identity. Facing, damage tint, actor motion, and attack timers remain independent. The cache is bounded to 64 MiB of RGBA pixels and 512 entries, with least-recently-used eviction. First appearances still have mesh/shader setup and cache-fill costs; repeated enemies and animation cycles reuse the images.

`tools/enemies/profile-rendering.mjs` measures 1/2/4/8 independently phased husks over 72 frames. On the local software-rendered Chromium run, eight husks previously required 576 WebGL renders per pass. The optimized first pass required 28 (after its initial setup image), and the repeated pass required zero. In the optimized run, CPU pose evaluation took 5.26 ms versus 0.023 ms for updating GPU bones in the isolated pose benchmark. These are synthetic rendering measurements, not full-game FPS or a hardware performance guarantee. Reports are `artifacts/enemy-models/performance-before.json` and `performance-after.json`.

Additional regression coverage:

```sh
node --test tests/unit/enemyRenderPerformance.test.js
```

## Surface revision

Connected tapered meshes replace the husks’ stacked primitives. Elbows, knees, fingers, and jaw have separate articulation. The couch reuses the sculpted upper body with rounded upholstered cushions and fused tissue; the boss has an open crown and winding brain folds. `material-atlas.png` is an imagegen-created material source, baked into four 256px texture tiles by `tools/enemies/bake-materials.mjs`. GPU skinning and shared sprite caching remain enabled.
