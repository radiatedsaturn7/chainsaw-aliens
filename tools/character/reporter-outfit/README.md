# Reporter outfit

Reference: `src/ui/characterStudio/references/reporter.png`.

Run `node tools/character/reporter-outfit/build.mjs` to regenerate Reporter geometry and update Cait’s two bundled definitions. The default outfit and other wardrobe meshes are preserved.

The sleeveless blouse uses a repeating charcoal, rust and cream stripe texture with chevron UVs on both sides, brown shoulder inserts, a waist sash and matching tied ends. Navy trousers and nude pumps include exposed insteps and slim raised heels on the original foot rig.

`node --test tests/unit/characterReporterOutfit.test.js` checks wardrobe isolation, definition validity, geometry, skinning and silhouette. With the designer server and CDP browser available, `review.mjs` captures 32 idle/walk views and `check-preview.mjs` checks 42 poses. Set `CDP_URL` and optionally `DIALOGUE_TARGET`.
