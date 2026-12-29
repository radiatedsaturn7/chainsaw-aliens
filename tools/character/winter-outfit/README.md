# Cait: Winter expedition

A separate selectable wardrobe in Cait’s character designer. The existing five outfits and default selection are retained. The jacket is a single connected lined mesh; each boot has a continuous sole-to-cuff surface. Clothing follows Cait’s existing 163-bone skeleton and animation library.

References under `data/server-storage/files/cutscenes/`:

- `r1-boston-exit/assets/boston-music-shop.png`: seated reference for charcoal cargo trousers, taller strapped boots and brass buckles.
- `r1-garage-m3/assets/garage-map.png`: red jacket, cream shoulder panels, dark lower sleeves, fingerless gloves and scarf.
- `r1-blue-hills-exit/assets/blue-hills-cait-close.png` and `r1-ri116-exit/assets/ri116-cait-close.png`: scarf, fur collar and jacket details.
- `r1-blue-hills-exit/assets/blue-hills-summit.png`: seated jacket length.

The standing Providence image (`r1-providence-exit/assets/providence-lab.png`) is explicitly excluded: the user identified it as a different alternative outfit.

Rebuild native skinned geometry and preset material declarations:

```sh
python tools/character/winter-outfit/build.py
node --test tests/unit/characterWinterOutfit.test.js
```

With the local server and Chrome CDP running, capture sixteen views in idle and walk:

```sh
DIALOGUE_TARGET=<designer-tab-id> node tools/character/winter-outfit/review.mjs after
```

Images are written to `artifacts/cait-winter/after`. Clothing uses skeletal deformation rather than cloth simulation.

After capture, `node tools/character/winter-outfit/check-preview.mjs` checks all 14 animation modes at three times each, verifies outfit isolation, and restores the interactive preview.

`refit.py` fits the winter garments and is called by the build script; it can also run independently without rebuilding the head.

The revised fit uses `assets/generated/winter-classic-trousers.json`, captured from the installed Classic trousers after its final fitting adjustments. Winter keeps those positions unchanged. Boot shafts and their hardware expand around that shape, while the coat's lined lower section and zipper tracks narrow around the hips/rear. `winter-fit-base.json` keeps these edits deterministic across rebuilds.
