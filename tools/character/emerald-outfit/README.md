# Emerald reference outfit

Reference: `artifacts/emerald-outfit/reference.png`, copied from the new Dec 9 download. This is a reference-inspired modeled outfit, not an imported mesh. Includes fitted emerald corset and thigh-slit gown, gold vine embroidery and edging, sheer draped sleeves, thigh-high stockings with lace cuffs, strapped sandals, emerald jewelry, and a dedicated auburn swept updo with bun, loose curls and jeweled headband. Back details are inferred from the front reference.

Run `surface-maps.mjs`, then `build.mjs`, then `validate.mjs`. The immutable `before.glb` snapshot contains all previously installed crease and Nevan fixes. New parts are appended; every existing primitive, material, texture, face variant, bone and animation is retained. New parts use the existing skeleton. Procedural hair normals describe strand relief only.

`prepare-game.py` snapshots and patches game selection: Emerald hides the three shared original hair materials, and switching away restores them. New material wardrobe tags control Emerald parts. Character scaling excludes new outfit geometry so the taller bun does not shrink any existing outfit. Browser checks cover idle/walking views, outfit/hair restoration, Nevan face isolation and persisted outfit selection.

After validation and visual review, `install.py` prepares the metadata; `install.py --install` checks source hashes, installs the asset and selector updates, and verifies output hashes. The external game directory requires filesystem approval. Backups and validation records are in the artifact directory.
