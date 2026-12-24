# Character Designer integration

Graphics → Character Designer opens the local designer. The installed Cait benchmark is preserved, including its current anatomical controls, authored hair guides, garment panels, generated textures and four skeletal clips. No external service is required.

## Shared workflow

- File → Save to project / Save As exports the current wardrobe to the native `models` folder. The native model includes `characterPreset`: independent JSON authoring data with embedded texture overrides. Save separate names for classic and casual variants.
- File → Open reopens that preset for procedural editing. The shipped `Cait Benchmark` model appears in the common model picker before the first save.
- File → Edit exported model saves, then opens the actual native mesh, materials, joints and animation clips in 3D Object Editor.
- 3D Object Editor → Mesh → Character Edit reopens its **source preset**. Mesh edits made in the object editor do not reverse-engineer procedural parameters. Keep the modified native model as a separate asset if both versions are needed.
- Actor Editor → state → Use 3D Model / Model Animation selects the shared model and clip. Actors placed in the level use that binding.
- Level Editor's existing 3D model placement also accepts the model directly.
- Cutscene Editor uses saved actor states, including their model binding. Change Animation selects actor states; playback honors speed, start offset and looping. Author an actor state for each required character clip.
- Menu Editor → Insert → Animated 3D model → Properties selects model, clip, speed and transform. It is drawn by the same runtime renderer during preview and menu playback.
- Character Designer → File → Apply Pixel Editor texture selects a material and saved artwork. The first frame is embedded in the preset and baked into subsequent GLB/native exports. 3D Object Editor → Texture → Texture Project applies saved artwork to the selected native material.
- JSON preset and GLB exports remain available. Shared project saving requires the existing storage server, just like the other editors; browser-local draft saving and file exports remain available without it.

## Architecture and preservation

The source designer is vendored under `src/ui/characterStudio`, with scoped Three.js dependencies and their license. It remains isolated from the game's Three.js version. The state adapter explicitly imports its compatibility GLB through the engine importer; it does not assume the two Three.js object graphs are interchangeable. The original local studio is untouched.

The common `models` library is the exchange format. Large editable models are streamed into a lossless `rtg-model-archive` (gzip/base64) when saved, and decoded by the shared library and Object Editor. The archive retains all native geometry, UVs, normal data, skin weights, animations and authoring metadata. This avoids repeated giant JSON strings during project saves. Authoring definitions are cloned across boundaries; assets and animation instances do not share mutable authoring state. The bundled GLB remains byte-for-byte identical to the pre-integration export. Native textures use lossless embedded PNGs, decoded lazily for rendering and painting. Imported inverse bind matrices are shared in a validated document table rather than repeated at every vertex. Engine-only changes are indexed triangle import, preservation of skinned corner normals, model menu widgets, cutscene actor-model rendering and shared artwork conversion.

## UI contract

Character is registered in shared menu specifications. The DOM workbench uses shared viewport mode selection, theme tokens, portrait action ordering and thumbstick sizing. The phone workspace stays visible above the Menu / Undo / Redo / Play rail, contextual tools and zoom. Properties open above these controls. Desktop uses File/Edit/View and a persistent inspector; landscape uses a left action rail and right inspector. Keyboard focus and gamepad navigation remain available. A DOM adapter is used because the existing spline manipulator owns WebGL pointer input; the shared canvas shell would otherwise compete for the same gestures.

## Limits

- The benchmark is 130,133 triangles, 163 skin joints and roughly 46 MB as a compatibility GLB. Native conversion uses 211 transform nodes including mesh containers. This is a heavy editing asset, not a mobile gameplay LOD. Conversion and native JSON saving can take time; no geometry reduction was applied.
- Corneal transmission uses the existing compatibility alpha fallback. Hair anisotropy is not preserved by the native material schema. These pre-existing export limitations remain explicit.
- Existing crown, garment and likeness defects remain; this integration does not claim another likeness correction.
- Current character topology and wardrobe assets retain the original designer's limitations. It is not an arbitrary mesh-to-procedural-character converter.
- Shared actor rendering uses the existing CPU skinning pipeline; dense animated characters have a substantially higher frame cost than sprites. GPU skinning and LOD authoring remain separate work.

## Validation evidence

The current benchmark was converted through the production importer, saved to the storage server as a 58,094,487-byte archive, then reopened in a fresh browser context and rendered waving. The reopened model has 80,610 native vertices and 130,133 triangles; idle, walk, wave and T-pose survived. The cache returns the retained model instead of reparsing it per frame.

![Desktop designer inside the game](character-studio/desktop.png)
![Portrait workbench](character-studio/portrait.png)
![Saved model reopened in the production renderer, waving](character-studio/reopened-wave.png)

`tools/character/*.mjs` can repeat local inspection through an existing Chromium CDP session. Set `PLAYWRIGHT_MODULE` if Playwright is installed elsewhere, `CDP_URL` to the browser endpoint, and `CHARACTER_URL` to the local game server. `storage.mjs` writes a validation model; `reopen.mjs` reads it. The GitHub Character Studio integration workflow runs unit tests and real browser checks for staging changes.
