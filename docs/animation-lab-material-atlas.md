# Authored Animation Lab material atlas

This is original, generated project artwork, **not** texture files taken from
BlowOut or another game. The 3×3 source atlas was commissioned as nine
front-facing, evenly lit industrial-horror material swatches: worn blue-gray
painted steel; rusty iron; stained concrete; distressed green enamel; peeling
hospital plaster; scratched dark rubber; stratified slate; snow-crusted ice;
salt-worn asphalt. The prompt requested no labels, logos, objects, frames,
perspective, shadows, or directional lighting. The source image is retained
separately from the game pack.

All nine swatches were cropped to original cell boundaries, downsampled to
128×128, normalized for neutral lighting and the existing model tint, blended
only at the outer six texels, and quantized to 128 RGB colors/cell. The
palette indices live in `src/model3d/AuthoredSceneryAtlas.js`: roughly 205 KiB
of packed data, with no new runtime dependency/network request or oversized
bitmap. Use `tools/scenery/pack-material-atlas.py` to reproduce this packed
data from the original source. Python development tooling is optional.
The decoded textures remain editable model pixels; a gentle snow variant and
64×64 correlated relief normals are derived deterministically. Those normal
maps are an inferred surface relief, not measured displacement. Structural
materials use mipmaps and repeat UVs at play scale; scenery UVs and collision
remain separate. Preserve custom saved models and original authored character
and robot maps. Palette-based terrain spans four tiles to avoid visibly
repeating the same scratch at each collision tile.
