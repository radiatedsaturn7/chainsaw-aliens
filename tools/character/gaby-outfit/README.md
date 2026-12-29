# Gaby outfit

Reference: `src/ui/characterStudio/references/gaby.jpg`.

Rebuild with `node tools/character/gaby-outfit/build.mjs`. This replaces only Gaby geometry and updates the two bundled Cait definitions. Cait’s default outfit and original rig remain intact.

The black long-sleeved blouse includes a keyhole neckline, neckband, tied fabric ends, cuffs and button placket. Dark fitted trousers sit inside tan knee-high leather boots, with a watch on the left wrist. Materials reuse the local cloth, denim and leather rendering system.

Run `node --test tests/unit/characterGabyOutfit.test.js` for geometry, wardrobe isolation and material validation. With the local designer server and a CDP browser running, `review.mjs` captures idle and walk from 16 angles; `check-preview.mjs` validates 42 poses. Set `CDP_URL` and optionally `DIALOGUE_TARGET` for the browser.

Boot refinement: rounded toes, smooth calf profiles, rolled cuffs at 435 mm (about 47 mm below Cait's knee joint), dark soles and cylindrical leather UVs. `../leather-grain.mjs` generates the leather height and color maps; height relief is baked to normal maps by the shared export pipeline. The trousers extend inside the lowered cuffs, and seam weights follow the boot surfaces.
