# Creature concept sheets — production references

Produced with the built-in image generation tool through the imagegen skill.
These images are original visual development references, not finished game meshes,
UV layouts, textures, or evidence of implemented attacks. The human silhouette in
these sheets is a generic scale reference; the lab's optional Rob reference uses
the actual existing Rob Lab Coat asset.

| Asset | Built-in output filename |
| --- | --- |
| demolisher-v1.png | exec-c88d94e8-9b2f-4e9f-9f58-f972c1a460c1.png |
| watcher-v1.png | exec-5592a513-8b6b-44f4-980c-d5381a02cd2d.png |
| residual-v1.png | exec-f551028d-ab90-40b9-8246-7afe941c67c3.png |

The original outputs are retained in the Codex generated_images session directory
`01a25879-350c-79f2-a187-a9fe16716983`; project copies are beside this file.

## Brief summaries (not verbatim tool prompts)

- Demolisher: original articulated industrial construction biped, counterweighted
  pelvis, hydraulic legs, open suspension tower with a wrecking-ball head.
  Front, rear, side and three-quarter reference views; material and damaged-leg
  studies; human scale comparison. No borrowed franchise vehicle silhouette.
- Watcher: spiderlike ceiling surveillance machine, multiple articulated legs,
  camera cluster, vulnerable optics and exposed mechanical joints. Orthographic
  and three-quarter references, scale comparison, optical heat/descent study.
- Residual: restrained fragmented translucent human consciousness, subtle temporal
  corruption, ordinary physical anchor, manifestation/fading states. Multiple
  views and material/anchor studies; avoid portraying ordinary weapon damage as
  a solution to the intangible figure.

All fifteen requested creatures (C02–C16) now have concept sheets. C01 remains
excluded. These references do not mark their game models complete. Remaining
production requirements are tracked in specs/005-horror-creatures.

## Additional reference sheets (2026-12-11)

| Asset | Built-in output filename |
| --- | --- |
| caretaker-v1.png | exec-fffefa33-adc0-4d3e-91d8-a3ec034edebb.png |
| employee-v1.png | exec-b14b565a-074b-494d-9c1d-15e5979e100c.png |
| excavator-v1.png | exec-be5b4f2f-513a-4caa-8dcf-823ea1524772.png |

These sheets were visually inspected for four views, core anatomy, articulation,
material separation and human scale. They are accessible through Open concept
sheet in the laboratory. Exact prompts are in production-prompts-v2.txt.

Reconciliation notes for model production:
- Caretaker: preserve the existing two functional appendage groups (restraint
  and treatment). Match the cradle, mask, service loops and visibly distinct
  skin/fabric/plastic surfaces. The concept is approximately 2.2m; runtime scale
  remains 2.1m until mesh fitting is reviewed.
- Employee: the current prototype has four simplified wheels; this reference
  uses a recognizable five-caster office-chair base. Rebuild the chair and
  integrated clothed body rather than declaring the current mesh finished.
  The generated sheet's 'non-aggressive' idle annotation applies only to its
  working/rest pose. The canonical catalog still requires charge, lash, spin
  and electrical attacks; image text does not override those requirements.
- Excavator: match the four load-bearing legs, functional bucket hinges and
  hydraulic routing. Scale marks are concept guidance, not an instruction to
  change game collision or Rob. Final articulation needs 3D clearance review.

No concept sheet is a UV layout, PBR map, final rig or accepted game mesh.


## Remaining roster reference pass (2026-12-11)

Exact prompts: production-prompts-v3.txt. Built-in imagegen, no external artwork.

| Asset | Built-in output filename |
| --- | --- |
| assembler-v1.png | exec-8b2c53e1-b20a-4379-96ce-a9c63fbfb174.png |
| broadcaster-v1.png | exec-652a0f21-fef8-406b-a3b8-e10806d38002.png |
| compactor-v1.png | exec-32be2c04-d127-46f0-8d82-664c6a3db17b.png |
| conduit-v1.png | exec-288807a7-519c-476d-8ac4-697ce996f783.png |
| display-v1.png | exec-0dd94e48-c198-4640-bce1-8136e8fab01d.png |
| extinguisher-v1.png | exec-737fd29d-695d-432f-94fb-b1a6eb0309ad.png |
| loader-v1.png | exec-9bb1d028-50df-4a3f-acc6-94b5a17bf1fb.png |
| scroller-v1.png | exec-0bd630c1-88b8-47bf-af72-10092e98c81b.png |
| unfinished-v1.png | exec-88f0ce4a-f36c-4afe-9560-8cb08d260b1b.png |

All nine sheets were visually reviewed for recognizable anatomy, four views,
component separation and material distinctions. Their text, dimensions and
articulation diagrams are visual guidance, not replacements for the catalog or
validated joint constraints. Human silhouettes are generic scale references;
actual Rob remains unchanged.

Model reconciliation still required:
- Loader: real mast/carriage linkage, fork clearance and rear-drive detail.
- Scroller: replace the generic screen-headed silhouette with integrated
  hooked neck, face/hand/device connection, clothing and differentiated skin.
- Compactor: build a genuinely deep chamber and collector hinges; validate
  plate travel and contact against the animation, not just the concept image.
- Display: rigid polymer panel seams, joint stops and exposed internal damage.
- Conduit: seven coherent modules with deformable bellows and routed connectors;
  avoid using the rendered lettering as topology or texture.
- Broadcaster: meaningful separate speaker banks, amplifier and organic cable
  mass; articulated supports need a proper shuffling locomotion rig.
- Extinguisher: two real tank mounts, pressure routing and nozzle clearance.
- Assembler: differentiated grasping/fabrication tools and assembly chamber;
  left/right labels and components must follow the runtime skeleton convention.
- Unfinished: controlled fragments and translucency at the mobile draw budget;
  references reveal no anchor, core or ordinary weapon solution.

The sheets are not UV atlases or PBR maps. Material swatches must not be treated
as automatically baked, seam-correct textures. Final meshes and animations must
be reviewed against the references in 3D and in gameplay before acceptance.
