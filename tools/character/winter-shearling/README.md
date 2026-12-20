# Winter shearling outfit

Reference: `src/ui/characterStudio/references/winter-shearling.jpg`.

Run `node tools/character/winter-shearling/build.mjs` to rebuild this separate `winter2` outfit. It preserves Winter expedition and all previous outfits. The cream suede coat has a zipped front, waist belt, flap pockets, fur collar and hem, charcoal cowl, dark trousers, knit socks and fitted boots.

Boots are fitted to local anatomy cross sections from the photo’s proportions. They do not use Gaby boot geometry. `review-fit.mjs` updates the loaded runtime from saved geometry and checks 42 poses plus eight views. The shared wardrobe head restoration keeps Cait’s original sculpted face.

December 7 fit revision: increased torso lining allowance from 18 to 35 mm and reduced inward shaping from 68% to 25%, moving attached pockets, zipper, belt and trim with the coat. This restores room for winter layers without changing Cait's body.

Follow-up fit revision: supersedes the loose fit above. Coat shaping follows the existing Classic corset with 12 mm lining clearance across the torso, fading into shoulders and hips. The fur collar is raised 55 mm and its horizontal dimensions reduced to 70%. Boots now use the rounded boot builder with a 430 mm cuff, leather height relief baked to a glTF normal map, dark soles and straps weighted to the boot surface.
