# Editable horror scenery

Open **3D Modeller → File → Open → Models**. The same names appear under **Level Editor → Graphics → Add 3D Background / Add 3D Foreground**. All 24 entries contain editable mesh faces, UV coordinates, normals, and individual materials. They are bundled templates, not screenshots or flattened background images.

## Library

- **Blue Lab:** Reactor core, Robot scrap mound, Wall bay, Foreground pipe, Solid tile, Ramp up, Ramp down.
- **Dark Scenery:** Loading dock (roller shutter, bollards, cargo, light), Office (blinds, terminal desk, chair, filing cabinet, noticeboard), Hospital ward (beds, curtain, service outlets, IV stand, trolley), Radio tower (tapered lattice, bracing, ladder, antenna dishes, beacon, guy wires).
- **Dark Props:** Office chair, Desk and terminal, Waiting bench, Locker bank, Filing cabinet, Cargo crate, Wooden pallet, Industrial barrel, Hospital bed, IV stand, Medical trolley, Caged wall lamp, Hanging cables.

The rooms use subdued green/blue paint, dark recesses, worn metal, concrete, and restrained lights. These are a first reusable environment-art pass; geometry provides the slats, seams, vents, structural braces and other surface details. Furniture is built in meter-scale proportions with its floor at Y=0. The room models embed the same prop recipes as the standalone furniture.

## Editing and placement

Open a model, edit its geometry or materials, and save. **Save As** makes a separate variant; saving under the built-in name overrides that template in your project. Runtime loading now honors those saved overrides, including compressed model archives. Opening a template does not modify the bundled source.

In the level editor, place either a background or foreground model, select it, and use **3D Placement** for size and depth. Negative depth puts it behind the gameplay plane; positive depth puts it in front. Reuse the same chair or crate on either plane. Keep foreground pieces clear of important action and paths. The room backdrops include a floor strip so their furnishings sit together; align that strip with the level's floor.

These are decorative model placements. Tile collision remains authoritative. The blue solid/ramp model entries are editable standalone versions; editing them does not replace the procedural tile renderer. Paint the corresponding ramp tiles to make a walkable slope. Models do not automatically become arbitrary collision meshes.

## Checks

`node --test tests/unit/sceneryCatalog.test.js tests/unit/labEnvironment.test.js tests/unit/levelScene3D.test.js` — 26 tests passed, including catalog availability, editable geometry, template isolation, saved material overrides, archive loading, cache reuse, ramp motion, and level serialization.

`node tools/combat/review-scenery-catalog.mjs` opens all models through the modeller's document-loading path and renders a contact sheet to `artifacts/scenery-catalog/catalog.png` using its renderer.
