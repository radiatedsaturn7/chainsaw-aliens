# Animation Lab: PS2-era art benchmark

Rob selected **BlowOut (Terminal Reality, PS2, 2003)** as the visual and
animation quality target. This is an art-direction reference, not a request
to reproduce proprietary models, textures, characters or level layouts.
Keep Last on the Grid's setting, game feel, characters and existing tooling.

## Reference observations

- [Original-console footage](https://www.youtube.com/watch?v=0uLZ4e7zL3U):
  the gameplay reference for motion timing and screen-scale readability.
- [PS2 screenshot 05](https://gamefabrique.com/storage/screenshots/ps2/blowout-05.png):
  recognizable dark, layered industrial floors, recessed wall panels and
  embedded warm ceiling lights, rather than uniform grid tiles.
- [PS2 screenshot 07](https://gamefabrique.com/storage/screenshots/ps2/blowout-07.png):
  controlled warm accents, contrast against dark desaturated metal, visual
  depth from panel borders and inset components.
- [PS2 screenshot 02](https://gamefabrique.com/storage/screenshots/ps2/blowout-02.png):
  pipes in near depth, warning bands, strong foreground/midground separation.
- [Original game description](https://www.mobygames.com/game/26662/blowout/):
  mechanically a side-scroller, visually a polygonal 3D environment.

## Acceptance

1. At actual play scale, materials are identifiable before lighting or color:
   concrete, oxidized metal, glass, cloth, wood, snow, ice and asphalt.
   Use textured relief and structural forms, not a single repeated grain.
2. Large masses are shaped in depth; visible seams, vents, edge trim, pipes,
   varied bay lengths and localized lights communicate their construction.
3. Ground silhouettes and collision remain identical. Show ramps as real
   sloped tile terrain and doors as full-size moving leaves set into walls.
4. Environments have distinct foreground, midground and background. Preserve
   walkability, character visibility, readable doors, existing payload IDs
   and authored placements; do not force overdraw/occlusion onto every level.
5. Character motion has appropriate weight transfer, foot contacts,
   anticipation, follow-through and settle; action timing, hitboxes,
   paired contacts and independent character rigs must remain intact.
6. Review real renderer captures from the original lab plus all five
   expedition environments, and verify gameplay movement/door collision.
   Favor restrained, purposeful detail at PS2-like play scale over raw
   triangle count; avoid giant texture payloads and unnecessary draw calls.
