# Cait volume and assembly iteration

Implemented on staging. This is a reproducible construction improvement, **not full
visual acceptance of the Cait likeness**. The comparison gallery is
`/artifacts/volume-pass/index.html`; it contains 30 before/after pairs and seven
construction diagnostics. Cameras, lighting and neutral pose are held constant.
The baseline preset, native/engine GLBs, renders and complete source archive are in
`artifacts/volume-pass/baseline`. The saved result is `final/preset.json`, also
installed as `presets/cait.json` and `benchmark/candidate.json`.

## Defects corrected

- **Hair representation:** the previous low-opacity foundation and excessive
  strips exposed scalp. A reusable continuous crown/bob volume now supports the
  spline locks and limited flyaways. Volume-only views demonstrate coverage without
  wisps. Roots project to anatomy; wider card surfaces fit the volume. Applying
  the legacy scalp/ear correction after this fit caused angular side kinks; those
  competing corrections are now mutually exclusive. Strand-aligned textures,
  irregular root fading and darker scalp detail replace flat, bright plates.
- **Shoulders and underarms:** continuous body skin already existed. Pale shoulder
  defects were skin breaking through leather because garment weights excluded
  upper-arm influences. Upper panels now transfer complete local skin weights,
  with torso attachment retained lower down. Explicit U-shaped armhole curves
  preserve front/rear attachments and leave room for the moving upper arm.
  Raising the whole side wall was rejected after pose checks found 5.9 mm penetration.
- **Waist and pockets:** a continuous waistband inherited disconnected atlas UVs,
  sampling white unused regions at the rear. Continuous mapping and a separate
  canvas tile eliminate that defect. Geometric pockets use their own continuous
  mapping instead of duplicating painted pocket outlines. Narrower facing and
  waistband-derived belt contact improve the layer stack.
- **Materials:** coordinated leather color/relief/roughness add panel variation,
  grain and local wear. Canvas has a separate weave tile, seams and worn pigment;
  existing pockets, plaid patches and stitching remain. Accessory leather has
  grain and a less polished belt finish. Skin detail and freckles remain intact.
- **Face controls:** the chin/jaw/lower-cheek falloffs previously missed much of
  the visible surface. Shared control regions now reach it, with a regression
  proving that they leave torso and skeleton unchanged. The preset calibrates
  those controls, lips, nose, brows and charcoal eyeliner; it contains no hidden
  character-specific vertex edits or baked facial expression.

## Verification evidence

The final directory contains 37 standardized views plus posed torso and portrait
captures. Hair-root sampling reports 396 root vertices at 1.3 mm scalp clearance.
Upper-garment checks sample 8,594 points in each of neutral, idle, walk and wave:
no negative signed contact samples; minimum clearance is 0.082 mm. These are
sampled pose checks, not a proof against every possible animation intersection.
Belt contact uses 66 samples per pose, with maximum separation 1.086 mm and minimum
signed clearance 0.345 mm across the tested poses.

Mesh integrity: 163 bones, 143,843 vertices, 236,003 triangles; no nonfinite vertices,
invalid normals, invalid weights or degenerate triangles in the generated merged
mesh. Classic and casual wardrobe animation checks exercise all four clips.
Portrait controls remain reachable; Menu, zoom, isolation, root and attachment
inspection respond. Detailed JSON records accompany the renders.

All 32 character regression tests pass, including exported preset provenance and
material alpha-cutoff checks. Results are in `final/unit-tests.txt`. Export
verification records are saved alongside the final assets.
The independent GLTF viewer and production importer are separate from the designer.
Both GLBs reopened with 163 skin bones and all four clips. Production import
also completed and animated all clips; its 226 joint/scene entries include the
runtime node representation. See `final/production-import.json` and production
pose captures. The native and engine GLBs retain the existing export pipeline.

## Remaining visual limitations

Close-up renders still expose some broad card edges and abrupt hair tips, especially
at the crown. Coverage is fixed, but the hair is not yet convincingly natural at
that magnification. The crown flow and fringe asymmetry need further art direction.
The face remains an approximation of Cait: eye shape, nose/mouth relationship and
neutral mouth opening still differ. Leather and canvas read more clearly, but
some surface detail and folds remain procedural; rear pocket edges and the
waistband seam need more subtle integration. The upper opening is clean but still
needs closer reference tailoring. Do not interpret passing checks as satisfying
all likeness/material acceptance criteria.

## Iteration and reproducibility

Rejected and intermediate renders remain in sibling directories (`coverage`,
`assembly`, `volume`, `fit`, `contact`, `current`, `refinement`, `candidate`,
`contactHair`, and `armhole*`). The final result was rebuilt from the saved preset,
not exported from a hot-patched preview. Capture scripts disable HTTP cache and
service-worker interception to avoid mixing new presets with old modules.

Generation also exposed an exhaustive per-stitch triangle scan. Shared spatial
surface queries and memoized attachment coordinates replace it. Texture raster
bounds/configuration are computed outside pixel loops, preserving map resolution.
The implementation keeps the existing rig, editor, wardrobe and material system.
