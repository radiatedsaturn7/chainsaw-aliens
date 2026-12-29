# Purple reference outfit

Source: ~/downloads/purple.png, copied unchanged to artifacts/purple-outfit/reference.png.

Fitted plum corset with gold closures, boning and scroll embroidery; rounded cups, straps, briefs and garters; sheer lace stockings, fitted lace-up boots, arm cuffs and bracers, long purple lace drapes, choker and amethyst jewelry. Rear decoration is inferred from the front reference. Cait's existing face and hair are retained.

The builder reads an immutable snapshot of the latest installed Cait package. It appends only new Purple primitives/materials/textures to the existing skinned mesh. No existing face, hair, outfit, bone or animation track is edited. Cloth is double-sided and transparent, with depth writes disabled. Lower skin surfaces are retained above the closed boot shells rather than intersecting their interiors.

`add-secondary-motion.mjs` adds two baked morph clips: a quiet resting drape and a short movement-driven sway for the loose hair cards and lace drapes. The game selects the movement clip only while Cait walks or runs, then returns to the resting clip. Scalp roots remain fixed, and no continuous wind animation or runtime cloth solver is used.

Run build.mjs, then validate.mjs with Node. Validation proves the original binary prefix, materials, textures, primitives, nodes, rig and animation data are preserved; new skin weights and geometry are checked for finite, valid values.

prepare-game.py stages selector/cache updates from the latest game.js without changing its animation logic. It records source hashes and backups. serve.py 8138 artifacts/purple-outfit/purple.glb previews the candidate without modifying the live game. review.mjs checks front/back/side posed views and face-material isolation.

install.py prepares the merged manifest. install.py --install requires write access to the external Cait's Escape directory, verifies source hashes again to avoid overwriting concurrent animation work, stages and hashes the new files, installs them, then verifies output hashes.
