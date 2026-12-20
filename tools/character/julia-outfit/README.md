# Cait: Julia reference outfit

Based on the supplied `julia.webp` image, preserved at `src/ui/characterStudio/references/julia.webp`. Select **Julia · cropped leather & denim** in Cait's wardrobe. Cait's default selection and existing outfits are retained.

The outfit combines a cropped, laced brown leather top with olive binding; a frayed denim skirt; a leather belt with a turquoise/silver medallion; tall western boots with stitched scrolls and tassels; gray ribbed socks; a turquoise pendant; one right-hand fingerless glove; an upper-arm patterned band; and left-wrist bracelets.

The top and skirt reuse the shared garment clipping and attachment helpers. Boots use the existing continuous sole-to-cuff builder, fitted to the calves with a western V-shaped opening. Garments and accessories retain Cait's 163-bone skeleton; this is skeletal clothing, without cloth simulation.

Rebuild and test:

```sh
node tools/character/julia-outfit/build.mjs
node --test tests/unit/characterJuliaOutfit.test.js tests/unit/characterSoccerOutfit.test.js tests/unit/characterWinterOutfit.test.js tests/unit/characterCasualSurfaces.test.js
```

With the local server at port 8000 and a Chrome CDP tab available:

```sh
CDP_URL=http://127.0.0.1:9231 DIALOGUE_TARGET=<tab-id> node tools/character/julia-outfit/review.mjs final
CDP_URL=http://127.0.0.1:9231 DIALOGUE_TARGET=<tab-id> node tools/character/julia-outfit/check-preview.mjs
```

The review captures sixteen views in idle and walk. The animation check exercises every animation mode at three times and verifies outfit isolation. `preview.html` is a lightweight fit viewer with simplified materials; use the designer for the final material and animation review.
