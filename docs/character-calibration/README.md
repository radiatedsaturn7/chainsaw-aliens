# Character calibration review

This is a reference-fitting iteration on the staging branch, not a claim that the Cait benchmark has reached reference fidelity. The original screenshots in `src/ui/characterStudio/references/` remain the visual targets.

## Reproduce and recover

The supported preset is `src/ui/characterStudio/benchmark/candidate.json`; `presets/cait.json` carries the same definition. Open the Character Designer and use the bundled Cait preset. Geometry changes are serialized sculpt fields, hair guides, panel boundaries, fabric regions and attachment settings. There are no new hidden Cait vertex corrections.

The original preset, 18 camera-standardized renders, camera positions, source revision and a source/export archive are saved in `artifacts/character-calibration/baseline/`. The archive is a recovery copy; extract into a separate directory when reviewing it, rather than overwriting unrelated working changes.

Run `tools/character/calibration-render.mjs final` with `PLAYWRIGHT_MODULE`, `CDP_URL` and `CHARACTER_URL` pointing to a running Chromium and the development server. It captures actual WebGL renders with fixed camera, lighting, resolution and neutral pose. `calibration-export.mjs` exports the live compiled character to native GLB and the bundled engine GLB, checks classic/casual rigs and clips, and captures the annotated reference overlay. These scripts require a browser; they do not generate substitute images.

## Pipeline findings

The live rebuild starts from immutable source geometry, applies reconstruction and supported sculpt fields, then cloth clearance/folds, fitted attachments, garment panels, scalp/hair layers and eye margins before creating the skinned character. The offline generator `profile` alone does not rebuild installed geometry; calibration therefore uses live designer fields and serialized construction settings. The previous bundled GLB was a frozen export and did not automatically follow draft changes. This pass explicitly regenerated it and added identity checks.

## Changes

- Lid-contour pigment replaces diffuse shading as the main eyeliner treatment. Upper/lower width, corners, pigment, opacity, softness and smoky falloff are independent controls. Pigment is baked in skin UVs and rebuilt after eyelid geometry changes.
- Existing facial sculpt fields adjust eye aperture, upper lip volume, lower cheeks and chin. Nose shadow recovery and oral pigmentation remain separate material controls. Muted green irises, corneal materials and freckles remain.
- Hair retains scalp, support, crown, fringe, primary, secondary and detail layers. Guides have smaller overlapping groups, irregular offsets, curved tips, more lower-side volume and additional parting locks.
- Corset boundary curves move inward at the straps; leather central warmth, side-panel tint and edge wear remain independently authored. Shoulder clearance and shell thickness were adjusted.
- Trouser clearance now interpolates independently through hips, thighs, knees, calves and ankles. Finite, irregular compression ridges are localized near knees/boot openings. Existing pockets and seams remain. Plaid repairs use fitted meshes with backing, boundary stitching and interpolated skin weights.
- The belt is a closed centripetal spline with a stable cross-section, continuous edges, thickness and separate loops. Height, width, thickness, radii, fore/aft position, front drop and buckle dimensions are exposed in the garment controls.
- Toe-cap clearance and metallic response were adjusted; boot and wrist leather retain existing layered geometry with revised roughness/tint. Skin regional variation adds restrained pigmentation and roughness without directional lighting.
- Reference image scale/translation moves annotations with the image. Existing camera fitting, landmarks, silhouette bounds, component isolation and gray diagnostics remain. A saved viewport/current viewport comparison is available in the reference inspector.

## Visual iteration decisions

The `face-pass`, `hair-pass`, `wardrobe-pass`, `refined`, `cloth-refined`, `acceptance` and `patch-check` directories retain intermediate rendered evidence. Broad root-adherence hair changes were rejected. The first restored patch meshes clipped through the cloth; denser attachment tessellation and directional fitting resolved the holes in the inspected neutral knee view. The first belt fit was too wide and obscured the buckle; its radii and buckle placement were corrected.

## Remaining visual limits

The face is still an approximation: mouth aperture shading and nose anatomy need further likeness work. The hair still exposes broad card/support surfaces and an artificial parting from overhead; taper and added locks do not fully resolve that construction problem. The corset shoulder joins still need more tailoring, and its grain is too directional at close range. Knee compression is more localized but does not yet match every reference fold. Patch edge stitches and pocket construction need more detail. Boots and wrist guards remain close to their existing construction.

UV skinning preserves eyeliner attachment, but no dedicated blink/expression sequence has been visually certified in this pass. Standard body animation checks cannot establish that. Reference landmarks are approximate manual annotations and camera matching is not a likeness score. The engine export still uses the existing corneal fallback and does not preserve hair anisotropy.

Local rendered inspection uses Chromium software rendering on Termux. GitHub Playwright remains the authoritative merge gate; no merge is performed here.

## Captures and verification

[Open the 18-view before/after viewer](../../artifacts/character-calibration/index.html), [reference-aligned overlay](../../artifacts/character-calibration/final/reference-overlay.png), [landmark measurements](../../artifacts/character-calibration/final/reference-measurements.json), and [production-import render](../../artifacts/character-calibration/final/production-idle.png). These generated artifacts are local and ignored by Git; the capture scripts and preset are retained in the repository.

The baseline has 88,350 vertices / 130,133 triangles; this preset has 129,899 vertices / 200,114 triangles. Cloth subdivision and patch fitting increase the rendering cost. Both wardrobes retain 163 bones and idle, walk, wave and static T-pose clips. Native and engine GLBs were generated from the same snapshot; their preset/source SHA-256 provenance is verified against the bundled preset and unchanged source mesh.

Production import completed with 122,158 compacted vertices, 200,114 triangles and 28 materials. Its 215 transform records include scene/component nodes; the GLB skin still has 163 joints. Idle, walk, wave and T-pose were rendered after import. The native GLB is in the final artifact directory; the refreshed engine GLB is bundled in `src/ui/characterStudio/benchmark/`.

Fifteen focused unit/integration checks pass, including exact preset/export identity. This is separate from visual acceptance: the limitations above remain visible in the delivered captures.

Portrait screenshots and control bounds are saved alongside the render set. Menu and zoom respond, history slots stay visible when disabled, and the Face shortcut now targets Skin & makeup rather than accidentally matching the word “surfaces”.

No hardware frame-rate benchmark or exhaustive expression/garment collision sweep was completed. The added tessellation is a measurable cost, not a verified real-time performance improvement.
