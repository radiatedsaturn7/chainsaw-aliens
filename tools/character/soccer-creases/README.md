# Soccer fabric crease bake

Run `node tools/character/soccer-creases/bake.mjs` from the repository root. The first run snapshots the installed full-detail game model to `artifacts/soccer-creases-v2/before.glb`; subsequent runs consistently use that snapshot. Outputs are height previews, glTF tangent-space normal maps, and `soccer-creases.glb` in that directory. Installation is a separate guarded operation.

Curved, tapered raised height folds are defined in cylindrical garment coordinates and baked through the existing UV triangles. Explicit garment tangents and the normal bake use the same interpolated frame, including mirrored UV handedness; the normal maps use glTF's positive-Y convention and linear sampling. Island borders receive eight pixels of padding. Original positions, normals, UVs, color, rig, animations, and other outfits are untouched; only the soccer jersey and shorts gain tangent attributes. No new triangles are introduced.

The jersey receives three broad chest folds, three on either waist side, one curved diagonal stomach fold, and three continuous diagonal folds across the spine. The shorts receive four hip-to-low-pelvis folds per side and two continuous diagonal folds across the center seat. Heights are approximately 4.6–6 mm before profile scaling. Cylindrical distances wrap across the back seam so center folds remain continuous. Folds are surface detail, so they do not change silhouettes or cast geometric shadows.

Validation and guarded installation scripts, source backup, reports, and opposing-light full-material/clay screenshots are stored in `artifacts/soccer-creases-v2/`.
