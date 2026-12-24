# Reprojected development surfaces

Run `node tools/creatures/bake-packed-surfaces.mjs` to reproject the current
procedural surface materials onto each LOD0 paint-kit mesh's unique UVs.

Each creature has 512px base color, tangent normal, roughness, metallic and
emissive PNG maps, with two-pixel dilation. Base color/emission use sRGB;
normal/roughness/metallic are linear data. Material color and scalar factors
are baked once, so the exported textured mesh uses neutral material factors.
Original opacity and alpha mode remain material properties.

Reprojection uses `face.sourceUV`. The chart packer only applies positive,
axis-aligned scales/translations, preserving the tangent orientation. The
baker refuses rotated/mirrored charts; those require tangent-frame conversion.
Normals are interpolated and renormalized without flipping green. Color
filtering and material tint multiplication happen in linear light.

`bake.json` fingerprints both packed geometry/UVs and source material data.
The exporter includes maps only when both match, and supplies
`textured-mesh.json` alongside the neutral `mesh.json`. The textured variant
also binds the matching geometry AO bake. Neither is installed over runtime
assets by this pipeline.

These maps reproduce existing development detail. They do not create final
unique painting, sculpt-derived folds, damage-state art or finished geometry.
Those production requirements and mobile acceptance remain unfinished.
