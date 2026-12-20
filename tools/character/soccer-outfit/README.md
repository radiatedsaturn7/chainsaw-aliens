# Cait soccer kit

Reference: `src/ui/characterStudio/references/soccer.webp`, copied from the supplied Downloads image. Select **Soccer · green & white kit** in Cait's wardrobe. The existing default and outfits are retained.

The kit uses a green V-neck jersey with white collar, cuffs and shoulder stripes, black training shorts with white binding and side stripes, green socks with three white bands, and black football boots with pale stripes and studs. Clothing is skinned to Cait's existing 163-bone rig. The shared triangle clipping helper interpolates normals, UVs and bone weights at the garment cuts. This is skeletal clothing, without cloth simulation.

Rebuild and validate:

```sh
node tools/character/soccer-outfit/build.mjs
node --test tests/unit/characterSoccerOutfit.test.js tests/unit/characterWinterOutfit.test.js
```

With the local server at port 8000 and a Chrome CDP target available:

```sh
CDP_URL=http://127.0.0.1:9230 DIALOGUE_TARGET=<tab-id> node tools/character/soccer-outfit/review.mjs after
```

The review captures sixteen views each in idle and walk under `artifacts/cait-soccer/after`.

`check-preview.mjs` checks every animation mode at three times, verifies outfit isolation, then restores the interactive preview. `preview.html` provides a lightweight fit preview using simplified materials; use the designer for final face, hair and animation review.
