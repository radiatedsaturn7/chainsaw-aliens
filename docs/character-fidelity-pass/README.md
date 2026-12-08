# Cait construction and fidelity pass

Implementation and evidence are saved on staging. The construction checks pass; artistic acceptance remains incomplete as detailed below.

## Recoverable baseline

`artifacts/fidelity-pass/baseline/` preserves the previous generated GLBs, supported preset, camera definitions and actual WebGL renders. `designer-source.tar.gz` preserves the previous generator and presets; its assets/vendor/references dependencies are unchanged. The source character is unchanged (SHA256 `6d75a31bd37f271e506807ba4818c356ff90e9818d67616d45e48353591e1d18`). No rig reconstruction was performed.

## Construction defects found

- Hair roots beyond the former 25 mm projection limit were silently left unprojected. The centerline could be fitted while the visible root-strip edges remained detached. In addition, hair was generated before the final facial sculpt, so its fitting target differed from the rendered scalp. Root projection now covers the rendered strip, uses a bounded 50 mm search, locks the initial spline interval to the scalp and runs after anatomical construction. Root texture opacity no longer fades completely to transparent. The controls remain serialized in the hairstyle.
- The body-coverage mask removed torso skin up to a fixed 1.18 m height, independently of the edited garment boundaries. Restoring the anatomical body behind these openings corrected the void; no separate skin patch was added.
- Restoring skin exposed a second defect at the waist: the original trouser cut edge did not provide a continuous waistband under the corset hem. A reusable, closed canvas waistband now bridges that edge, using trouser support, anatomical clearance, transferred UVs and skinning, and consistent thickness. The belt and loops fit this actual waistband. The corset's existing lower design curve now overlaps it.
- A rejected waistband experiment exposed a ray-selection error: an outermost anatomical ray could select a hand, dramatically stretching the band. Anatomical waist support now selects the nearest surface and excludes arm/hand influences. The cloth envelope still supports outermost queries. A regression test exercises both behaviors.
- Pocket and patch seams were predominantly painted. Small closed thread segments now follow their fitted mesh boundaries and interpolate the garment's skinning. Boundary detection welds coincident UV-seam vertices so internal triangle edges do not receive stitches. The patch plaid uses continuous garment-space projection instead of stretching the source's disconnected atlas islands. Canvas cross sections bridge leg depressions, with localized knee/seat compression independent of texture generation.

## Surface and preset changes

The layered hairstyle remains spline-authored. Large guides have smaller overlapping siblings, thinner curved cards, stronger root coverage and tapered strand alpha; the supported preset contains every guide. Leather now has finer grain and coordinated roughness/height detail, with panel stitching at the texture's resolution. Canvas has position-aligned weave and restrained discoloration; recovered painted shading contributes less. Skin gains restrained pore normals and regional roughness/pigmentation while preserving freckles.

Facial calibration uses the existing eye aperture, cheek, jaw, chin and upper-lip controls, plus the existing eyelid-contour makeup and brow systems. Anatomy remains independent of expression, and these controls do not move skeleton bones. The earlier garment-only test freezing every facial parameter was removed because this iteration explicitly requests facial calibration; geometry, rig, provenance and animation checks remain required.

## Iteration evidence

`assembly/` records initial root/body restoration; `detail/` is a rejected waistband pass with visible spikes; `assembly-verified/` records the corrected waist support and exact 1.3 mm root clearance. These intermediate results are retained rather than presented as accepted final comparisons.

The denser contact audit checks every outer corset vertex in the upper-torso height region (2,192 samples in the rejected configuration; 2,158 after reshaping the armhole), including the exact neutral evaluation pose. It exposed an underarm penetration that the older every-seventh-vertex sampling missed. Centroid collision correction could move a neighboring vertex back inside the body. The fitter now finishes with contact on welded vertices without averaging that constraint away, and the editable armhole curve is lowered locally to leave room for the arm. An 8 mm side-clearance experiment was rejected because it pushed the leather into the inner arm; it is preserved in `clearance-review/`. The initial rejected measurements are retained in `contact-review/`. The thin pointed marks on the corset were a separate detail-construction defect: Catmull–Rom stitching paths could overshoot between fitted samples. Their continuous centerlines now query the actual leather surface before tube generation.

Hair-root diagnostics now render sampled **skinned** root positions on top of the scalp instead of plotting unposed points that could be obscured by opaque surfaces. The raw contact measurements remain rest-surface distances and are labeled accordingly.

## Current validation measurements

The accepted upper-garment audit samples all 2,158 outer vertices within the specified upper-torso height region in each of four poses. Minimum signed nearest-surface distance is +0.226 mm in the neutral evaluation pose, −0.708 mm in idle, −0.788 mm in walking, and +0.759 mm in wave. No sampled penetration exceeds the 1 mm gate. This is a sampled vertex/pose audit, not exhaustive continuous collision detection; tiny negative distances are still present.

The belt audit samples 66 inner-edge points per pose. Maximum waistband distance is 1.115 mm, with positive minimum signed clearance in all tested poses. Root-strip measurements cover 1,422 vertices, each at 1.3 mm from the final rest scalp. Mesh integrity: 153,118 vertices, 243,636 triangles, 163 bones; zero nonfinite positions, invalid normals, invalid skin weights or degenerate triangles.

## Remaining visual limitations

This remains an **unapproved reconstruction candidate**, not a claim that all artistic acceptance criteria are met. Hair attachment is corrected, but the overhead lock arrangement still looks too regular and some side/back groups remain visibly card-based. The neutral face still reads more generic than the original Cait reference; the narrow-eye/liner/lip calibration is modest. Fine longitudinal seam geometry can still become partially buried at grazing views. Leather has clearer grain and wear but remains too uniform compared with the reference's complex aging. Trouser seat shading and calf silhouette still warrant further tailoring. Boots and wrist guards were preserved rather than substantially redesigned in this pass.

The preserved native export retains physical hair/cornea properties that the existing production importer only approximates. Engine export deliberately uses its existing UV-baked alpha-mask and transparent-cornea compatibility profiles; it does not add anisotropy support to the game renderer. The independent engine view also retains visible fine-tip alpha aliasing/stray pixels that are present in the baseline export and less noticeable in the native model.

The higher-resolution materials and extra garment/hair detail increase artifact size. Geometry grows by 13.3% in vertices and 12.8% in triangles over this pass's baseline; this is not a mobile performance benchmark.


## Deliverables and reproduction

- Comparison page: `http://localhost:8000/artifacts/fidelity-pass/` (served by the existing server).
- Supported preset: `src/ui/characterStudio/presets/cait.json`, identical to `benchmark/candidate.json` and the exported/captured snapshots.
- Native GLB: `artifacts/fidelity-pass/final/cait-native.glb`.
- Production GLB: `src/ui/characterStudio/benchmark/cait-benchmark-chainsaw.glb`.
- Actual renders, root/contact measurements, mesh checks and animation checks: `artifacts/fidelity-pass/final/`.
- Rejected intermediate passes and the source/archive baseline: `artifacts/fidelity-pass/`.

The 27 character unit/integration tests pass. Use `tools/character/calibration-render.mjs` with `CHARACTER_CAPTURE_ROOT=artifacts/fidelity-pass`, `CHECK_HAIR_ROOTS=1`, `CHECK_POSE_SURFACES=1` and `EXPORT_AFTER_CAPTURE=1` to reproduce the standard capture/export sequence. The scripts require the project's CDP browser setup; they are local visual checks, not a substitute for the GitHub merge-gating Playwright job.

The final manifest is generated after exporting, so the native GLB's embedded build label refers to the manifest loaded before export. Exact preset and immutable source SHA256 values in both exports are authoritative and checked separately; the refreshed build/component manifests fingerprint the delivered files.

The archived baseline confirms the root defect quantitatively: maximum root-strip separation was 29.56 mm (1,188 samples), compared with 1.30 mm in the updated candidate (1,422 samples). These are actual generated vertices, not guide-control-point distances.

Independent GLTFLoader inspection completed for the native export, production export and archived baseline. The comparison page contains 35 paired views (33 standard cameras plus isolated cards and side belt contact). Exact preset/source hashes, all 163 bone names/order, and all four clips agree across the supported preset and exports. Native export: 87,692,112 bytes; engine export: 54,570,028 bytes.

The production importer successfully loads the model and plays idle, walk, wave and tpose, with differing sampled poses for each clip. Its 227 “joint” entries include every imported scene node (the baseline has 220); the GLB skin itself retains exactly the original 163 bones. Production screenshots and importer results are saved beside the independent-viewer captures. Portrait controls also pass the 390 × 844 layout/interaction smoke check.

Final production-render inspection shows sparse front/crown coverage. Direct comparison with the saved designer and native-viewer front renders confirms that this is also present in the authored candidate, rather than establishing a new importer regression. Root contact is improved, but root contact alone does not establish adequate hairstyle coverage or reference fidelity. The sparse fringe and crown arrangement remain unresolved artistic/construction limitations and prevent declaring the candidate complete.
