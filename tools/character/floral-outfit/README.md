# Floral blazer outfit

Based on the December 7 Downloads reference `file_00000000e3a881f6a6fb9a94230afd6f.jpg`: black open blazer, red floral camisole, dark jeans and brown lace-up boots. Outfit ID: `floral`.

Run `node tools/character/floral-outfit/print.mjs` once to create the procedural floral fabric, then `node tools/character/floral-outfit/build.mjs` builds clothing on Cait's existing anatomy and skeleton. The head is shared; the game merge excludes the exported body-face surface and retains the installed face, hair and animations byte-for-byte.

Export with `tools/character/export-game-fit.mjs floral winter2 nightgown night3`, then run `merge-wardrobe-dec7.py`, `serve-wardrobe-dec7.py`, and `review-wardrobe-dec7.mjs`. Inspect the rendered views before `install-wardrobe-dec7.py`. The installer requires unchanged source/candidate hashes, saves a model backup and updates the game outfit picker and cache versions.

Denim refinement: the jeans now inherit the shared jeans atlas and normal map, with a blue-gray tint instead of a flat dark material.
