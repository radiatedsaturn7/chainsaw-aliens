# Self portrait character

Independent adult male character, built from the user's five local December 3 reference photographs. Photos remain outside the repository. This is a reference-informed reconstruction, not a photogrammetric scan.

- Physical height: 1.905 m (6 ft 3 in), applied at the character root.
- Shared 163-bone MakeHuman hierarchy and the existing runtime animation library.
- Classic outfit: plain blue T-shirt, relaxed straight-cut black cargo trousers with low-profile thigh pockets, black footwear, black short sides with muted blue solid spiky crown hair.
- Lab outfit: open white lab coat with connected lapels and long sleeves, blue undershirt, black jeans and boots, blue-and-brass goggles resting above the forehead, and blonde solid spiky crown hair with dark sides.
- Facial base color generated from the supplied face references. Face UV correspondence is calibrated separately from Cait's.
- Cotton, canvas, hair and skin relief is authored independently of base color; dark beard pigmentation is not interpreted as height.
- Editable source: `src/ui/characterStudio/characters/self-portrait/character.json`.
- Preset: `src/ui/characterStudio/presets/self-portrait.json`.
- Standalone maps: `characters/self-portrait/textures/` (relative to characterStudio).

## Reproduction

1. `python tools/character/self-portrait/build.py` rebuilds the male mesh, fitted garments and inherited weights.
2. Serve the repository on port 8000, open `tools/character/self-portrait/materials.html` in the capture browser, then run `save-materials.mjs` (it locates or opens its authoring tab on CDP port 9227).
3. Open `src/ui/characterStudio/designer.html?character=self-portrait`.
4. Run `node tools/character/self-portrait/export.mjs` to export both `self-portrait.glb` and `lab-coat.glb`.
5. Run `node tools/character/self-portrait/validate-wardrobe.mjs` to load both exports independently and sample all 14 clips.

## Source attribution

The base mesh, skeleton, weights, clothing and eye proxy sources originate from the [MakeHuman community](https://github.com/makehumancommunity/makehuman). System assets are CC0; their original source headers are retained. The male target is `makehuman/data/targets/macrodetails/caucasian-male-young.target`; that upstream filename is an asset identifier, not a demographic classification of the subject. The other target is `universal-male-young-averagemuscle-averageweight.target`.

The classic shirt is plain blue; it has no wordmark or emblem.

## Current validation and limitations

The GLB was exported and loaded through an independent GLTFLoader preview, without the generator. It contains 163 joints, 14 animation clips, outfit-specific materials and embedded images. Unit checks cover finite geometry, normalized skin weights, material/preset validation and bounded hair colors. The focused character suite passes 29 tests, including connected coat topology and closed hair geometry.

Actual exported renders and a three-frame-per-clip finite-transform report are in `artifacts/self-portrait/`. This is a first playable likeness candidate. Remaining artistic limitations: side facial projection is less accurate than the frontal view; shirt neckline and shoulder contact need further pose-specific fitting; some inherited hand gestures need male-proportion retargeting. These are not claimed as visually finished.

The classic GLB is approximately 45 MiB and the lab GLB is 47 MiB; its texture set currently favors editing and close inspection, not a final mobile shipping budget. The preview uses at most 1.5x display pixel ratio. Do not run multiple software-rendered studio tabs unnecessarily on the phone.

## Wardrobe authoring

`wardrobe.py` gives the cargo shell modest ease and builds the outfit accessories. `garments.py` welds the fitted shirt topology, extends its hem and sleeve boundaries, cuts the front opening and folds connected lapels. The coat is one connected skinned mesh, including shoulders, sleeves, lapels and tails. It is skinned clothing, not cloth simulation. `hair.py` clips a smooth hairline from the actual head surface and sculpts irregular tufts into one continuous closed shell. Both outfits use that topology with independent crown colors. The goggle strap follows cross sections of the finished hair. Ribbon guides and the old coarse scalp cap are removed. Unit tests check coat and hair connectivity, closed hair topology, and head-width bounds.

The stable outfit IDs are `casual` (Classic) and `classic` (Lab coat). The preset supplies their displayed labels and the lab outfit's blonde hair material override. These existing IDs preserve the shared editor/export pipeline; Cait's labels and materials are unchanged. Vest hardware is generated only when a source actually contains a vest.

Run `node tools/character/self-portrait/review-wardrobe.mjs` for full-body, three-quarter, walking and head renders of both outfits. It uses the existing CDP capture browser and writes to `artifacts/self-portrait/wardrobe/`.

## Nine-view head audit

Run `node tools/character/self-portrait/review-head.mjs after` for eight 45-degree views and one overhead view of both outfits. Each set includes nine full-resolution PNGs and a labeled contact sheet under `artifacts/self-portrait/head-after/`. The `head-before/` captures document the old floating, grid-arranged spikes and jagged scalp border.

## Sixteen-view coat audit

`node tools/character/self-portrait/review-coat.mjs before` (or `after`) captures the lab outfit at 22.5-degree intervals, in both idle and walking poses. Each set has 16 full-size views and a contact sheet under `artifacts/self-portrait/coat-before/` or `coat-after/`.

The audit exposed trouser clipping at the left hip, excessive thigh-driven tail motion, overlapping lapels, and a tight/lumpy back. The coat now has added hip clearance, mostly pelvis-bound tails with capped thigh influence, a connected collar, surface-fitted lapels, and a closed 1.2 mm lining around its cuffs, hem and opening. The covered undershirt surfaces are omitted to avoid armpit intersections. Tests cover connected/closed garment topology and tail weight limits. Clothing remains skinned rather than simulated.

The Character Editor preset also stores a movement recipe for `Classic_lab_coat` (Rob's lab outfit only). `add-labcoat-motion.mjs` adds a subtle resting drape and eight baked movement shapes to the coat tails; gameplay selects the movement clip while Rob moves and the resting clip when he stops. No wind loop or runtime cloth solver is used. Run `node tools/character/self-portrait/validate-labcoat-motion.mjs` to verify the 16 clips and confirm other outfit parts have zero motion deltas.

## Sixteen-view goggles and boots audit

`node tools/character/self-portrait/review-accessories.mjs before` (or `after`) captures 16 angles each of the goggles, standing boots and walking boots under `artifacts/self-portrait/accessories-{stage}/`. The original cuffs were separate cylinders above shoes/sock inserts, with visible ankle gaps. `boots.py` now discards the sock inserts, welds shoe seams, and extends each actual ankle boundary into a continuous shaped shaft with an inner cuff. Both boots share one skinned mesh, with exactly two connected components (one per foot). The subsequent straight-leg revision replaces the tuck: both outfits carry a constant knee-to-hem section, with the hems outside the footwear and shared ankle articulation. Leather normal strength is reduced to avoid an exaggerated woven appearance.

Goggle frames, glass, bridge and rivets are scaled together to 76% of their former size and seated closer to the forehead. The fitted band is matte navy blue, with shared-edge extensions attaching it to the smaller frames. Tests cover sole-to-cuff connectivity, cuff-only open boundaries, goggle width and band material. The retained shoe upper has a visible stitched-panel silhouette at the ankle; it is connected topology, not an overlapping shaft object.

## Straight-cut pants

`straight_legs` in `wardrobe.py` shapes both outfits below the knee with a consistent section instead of tapered calves or tucked cuffs. Cargo legs have 5% extra ease; lab jeans fall over the boot shafts. Existing upper-leg fit, cargo pockets, shoes and continuous boot topology remain. `review-pants.mjs after` captures 16 standing and 16 walking angles per outfit under `artifacts/self-portrait/straight-pants-after/`. Tests check knee-to-hem dimensions and clearance outside the boot shafts.
