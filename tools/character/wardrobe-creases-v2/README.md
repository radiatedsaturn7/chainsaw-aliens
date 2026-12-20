# Fitted wardrobe creases, revision 2

This pass replaces the previous added folds, while retaining authored normal detail. Run `prepare.mjs`, `bake.mjs`, `bake-atlas.mjs`, `bake-classic.mjs`, and `bake-julia.mjs` in order. Outputs go to `artifacts/wardrobe-creases-v2`. Preparation uses the immutable pre-wardrobe bake and clears the earlier Soccer crease layer; it snapshots the currently installed asset separately for guarded installation.

`curves.mjs` defines straighter chest and near-horizontal spine folds, tightly spaced front pelvic fans, subtle seat/hip folds, varied heavier rear-thigh folds, heavier below-knee denim folds, shallow skirt folds, and ankle/knee sock folds. Socks only receive folds where their geometry exists. Whole dresses and robe skirts remain excluded. No triangles or geometry displacement are added.

Denim pocket relief is traced from the original atlas's actual pocket borders, sampled in unchanged UV0, then converted from UV derivatives into world-space surface gradients. Existing separately modeled pockets retain their geometry and authored surface relief. Do not derive height from general color texture luminance.

Overlapping/out-of-range color UVs require secondary normal UVs: five jackets/blouses use isolated triangle charts, Classic and the three denim-skirt variants use continuous front/back panels. Original color UVs, positions, rig and per-triangle attributes are retained. Existing normal details are transformed from their original tangent frame. Julia's original normal-map UV scale is baked into the result.

Nevan complexion: `apply-complexion.mjs` installs the separately prepared skin-only texture and a small isolated body/leg tint lift. It asserts that all protected eye/brow/lip pixels match the previously installed face texture exactly. No other face material changes. The texture was prepared using imagegen, then composited at 35% with protected makeup regions.

Validate with `node .../test-png.mjs`, `python artifacts/wardrobe-creases-v2/validate.py`, and the browser review script. The installer checks the original installed hashes, creates backups, and updates the game cache token. Installing into the external game directory requires filesystem approval.
