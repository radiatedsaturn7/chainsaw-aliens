# Shared character workflow

Save the character in Character Designer. In Actor Editor, choose **Visuals → Link Character**, choose the saved character, and map actor states to its animation clips. Save the actor normally. Its state bindings reference the shared model asset; they contain no copied mesh or animation data.

Reopen that character with Character Designer’s **Open**, change its appearance or animation settings, and **Save to project**. The workspace Save button does the same thing. Normal Save updates the original project asset; Save As creates another asset. Geometry, materials, animation clips and the editable character preset are saved together, and the model cache adopts the new revision. Existing actors resolve the updated asset without import or reassignment. Unsaved edits stay in the editor until Save.

The save operation builds runtime mesh data internally. This is a derived representation within the same project asset, not a user-managed exported file. The editable source remains attached as `characterPreset`. The 3D Model Editor can edit the shared model’s geometry and clips directly, but rebuilding it from Character Designer replaces those derived mesh edits with the preset-generated result.

Animation selections use unique clip names so rebuilding the rig and generating new internal IDs does not break actor bindings. Renaming or deleting a referenced clip requires updating that state’s selection. New behavior states are not inferred from new clips. Missing matching clips are displayed as Bind pose during initial mapping.

The existing Rob/Cait gameplay rig shortcut and procedural enemy references are retained for compatibility. They do not become saved-character links automatically; use Link Character to select an editable project character. This change does not convert the code-generated husk meshes into Character Designer presets.

The command additions use existing shared menus, file picker, and property form. The persistent portrait workspace, thumbstick, action rail, hotbar and zoom surface remain intact. Unit tests cover same-reference revision updates, clip regeneration, save cancellation/failure, and Save As. The Playwright host test exercises portrait save routing with the expensive geometry builder stubbed; the GitHub Docker run remains authoritative.
