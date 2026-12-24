# Cait trouser texture-authoring kit

A unified 2048 × 2048, single-material atlas for the current classic trousers, pockets, asymmetric plaid patches, waistband, binding and belt loops. The separate leather belt and metal buckle are excluded. This is UV reconstruction and an alignment bake, **not new artistic texture work**.

The exported garment is ready for painting. Its UVs differ from the live character's original material layout: use the supplied OBJ/GLB with these maps, not the old mesh. The live character has not been switched to the new atlas. Importing returned artwork must use this mesh/UV revision. The approved face and other outfits are unrelated to this kit.

## Files and artist workflow

- `trousers_mesh.glb`: skinned garment, one material, 163 bones. Includes the alignment base color and AO. Open this in a glTF-compatible DCC/viewer.
- `trousers_mesh.obj` / `.mtl`: identical bind-pose geometry and UVs for painting; OBJ cannot contain skeletal animation.
- `trousers_uv_wireframe_2048.png`: exact triangle UV edges.
- `trousers_uv_island_ids_2048.png`: numbered islands; full names and placements are in `trousers_material_mapping.json`.
- `trousers_uv_mask_2048.png`: occupied UV pixels on transparent background.
- `trousers_uv_semantic_regions_2048.png`: blue front legs, ochre rear legs, green pockets, purple patches, red waistband, cyan loops, olive binding/edges, brown fly. Crotch inserts inherit front/rear colors.
- `trousers_uv_checker_2048.png`: numbered 32 × 32 test squares with V arrows.
- `trousers_baked_original_basecolor_2048.png`: existing material appearance resampled into the new atlas. The legacy pocket-detail suppression also covers the residual source high-pass pass, preventing a second painted pocket boundary beneath the separate pocket surface.
- `trousers_baked_ambient_occlusion_2048.png`: geometric six-ray AO with a 35 mm radius, not directional lighting.
- `baseline_*.png` and `checker_*.png`: six matching orthographic views each: front, rear, left, right, front three-quarter and rear three-quarter.
- `glb_reimport.png`: actual exported GLB reloaded and rendered in a fresh scene.
- `before_*.png`: previous unwrap for comparison.
- JSON reports contain coverage, UV-overlap checks, distortion, source/UV hashes and GLB round-trip results.

Paint complete replacement maps without moving islands or changing image dimensions. Return 2048-square base color (sRGB) and, as desired, tangent-space normal (+Y/OpenGL), roughness, metallic and AO maps (non-color data). Canvas is nonmetallic: use zero metallic. Regenerate tangents against these new UVs when importing authored normal maps; do not reuse tangents from the old atlas. The GLB does not include an authored normal map yet. Keep the mapping JSON with returned artwork.

Units are metres; +Y is up, +Z is front. Geometry is in neutral bind pose.

## Layout, mirroring and shared regions

Four principal islands cover left/right front legs and left/right rear legs, including their associated hip and seat surfaces. Four additional crotch islands avoid foldovers on the curved central surface. Their flattening uses least-squares conformal mapping; small boundary inversions are corrected in UV space only. Patches also receive conformal UVs rather than inheriting folded source coordinates.

Left and right visible regions are independently paintable. **No visible left/right islands share UV space.** Front and backing triangles are identified from the generator's actual solidified vertex blocks, not from UV winding. Backings have separate islands. A negative winding in the audit describes orientation; it does not mean that two islands share coordinates.

The two main front islands are rotated 180° for nesting. Main rear islands remain upright. Grain remains longitudinal. Some small islands are rotated 90° during packing; `packingQuarterTurn` records this. The main leg charts use an area-preserving 0.90 horizontal / 1.111 vertical aspect adjustment; measured stretching below includes it. Concealed backing/thickness uses 70% of visible linear texel density. Follow the checker arrows and mapping metadata when aligning fabric patterns.

Only concealed internal thickness walls share UV coordinates within their own component. The overlap report explicitly lists these charts. Do not place asymmetric visible artwork on those strips. All visible faces and separate islands pass the pixel-centre overlap audit. Existing binding is 76 separate segments, retained as small islands; no stitch geometry was added. There are 117 islands in total.

## Measurements and remaining limitations

- New occupied atlas coverage: **71.99%**, measured at 2048 × 2048. Previous candidate: **63.86%**. Original trouser shell used **22.68%** of its shared source texture; this last number excludes its separate detail materials and is not directly equivalent to total atlas coverage.
- Visible nominal density: **1,918 texels/metre**; concealed backing/thickness: approximately 1,343 texels/metre. Eight-pixel packing gutters and four-pixel color dilation protect island edges.
- Trouser-shell stretch ratio: median **1.215**, 95th percentile **1.462**, where 1.0 is isotropic. Previous candidate: median 1.17, 95th percentile 1.72. Per-component measurements are in the mapping JSON.
- **The requested 75% coverage target remains unmet.** A 75.2% experiment was rejected because circular crotch islands visibly stretched the checker. This lower-distortion candidate is retained instead.
- No detected visible UV self-overlap, inter-island overlap or out-of-bounds UV vertices at the audit resolution. Concealed thickness overlaps remain intentionally identified. This is a pixel-centre audit, not a proof against subpixel overlap.
- Front/rear seam paths follow existing mesh edges using a minimum-cut continuity cost. They are substantially less jagged, but cannot become perfectly straight physical seams without changing the fixed topology. Crotch seam edges retain some irregularity.
- Existing patch folds, waistband shape and underlying garment wrinkles remain as supplied. UV reconstruction does not repair those geometry features. Thickness strips can have high distortion and are unsuitable for detailed artwork.
- One material, 13 garment meshes, **54,898 triangles** including pockets/backings/loops; the shell contains 36,018 triangles. GLB round-trip: one material, 163 bones, no attribute mismatches at 1e-6 tolerance.

## Provenance and reproducibility

Source repository commit: `96f1663bca5b834623a6d2f4154619b4c197496d`, plus the current working-tree character changes. The source capture follows the separately requested leg refinement; this UV assignment itself preserves source positions, normals, oriented triangles and skin weights exactly, allowing only seam-vertex duplication and index reordering. Source and UV SHA-256 hashes are in the mapping JSON. The archived `source-meshes.json.gz` captures the actual geometry, so the commit ID alone is not used as proof of identity.

From the repository root:

1. `python tools/character/rebuild-trouser-atlas.py` reconstructs the atlas from the archived source. It writes the intermediate `atlas-data.json` (not included in the artist ZIP).
2. `node tools/character/prepare-trouser-kit.mjs` bakes maps and captures views through the matching character designer over CDP on port 9227, with the repository served on port 8000.
3. `node tools/character/verify-trouser-kit.mjs` reloads the GLB, compares attributes and renders a new scene.
4. `python tools/character/finalize-trouser-kit.py` verifies immutable geometry/weights and writes the OBJ, mapping and hash report.

The browser bake requires the matching approved character working tree and its existing materials; the archived geometry and delivered GLB are the authoritative authoring surfaces. Do not bake against another character revision with the same mesh names.
