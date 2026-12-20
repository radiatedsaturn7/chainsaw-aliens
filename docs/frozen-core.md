# Frozen Core

A standalone editable story chapter for Chainsaw Aliens. From the Level Editor, load **Frozen Core**, then choose **Playtest**. Use the usual controls. Use **Interact** at the operating table after finding the battery; pickups collect on approach. There is no flamethrower at the start, including with the editor's “Start with Everything” option. The base Animation Lab, campaign maps and player saves are not replaced.

## Authored route

- **Core:** Rob starts among discarded robots. The operating table and Cait are on the right, with a sealed exit beyond them. The only way forward is west.
- **Old offices and high-rise:** collect the chainsaw past the old office desks, then jump up the radio tower catwalks for the battery. The thermal lab's steel barrier is visible west of the tower but cannot be opened yet.
- **Core, on return:** interact at the table to power the male robot, setting off the wrench scene and Cait's escape. The breach opens east into the tundra.
- **Tundra:** cross snow drifts, a broken interstate and ice caves, with occasional glimpses of Cait. Take the dry cave or drop through the grated platforms with Down + Jump to wade the flooded maintenance tunnel. The tunnel climbs back out to the dry route before the gas station, and both grates work in both directions.
- **Gas station:** Cait is behind the table. Survive three waves; then Cait joins and the return gates reopen. Defeat restarts the encounter at the station, rather than replaying the opening.
- **Thermal lab:** return west with Cait. She breaks the steel seal. Drop down into decontamination, cross the acid on the existing one-way platforms, and climb back up the far side to pick up the flamethrower.

## Editing and testing

The level is generated as a native v1 Level Editor document, including regular terrain, regions, enemies and model decals. The six new art modules show up in the Model Editor through the stock scenery catalog. The authored quantities and pacing are in `src/model3d/FrozenCoreCampaign.js`. The `frozenCoreCampaign` field is preserved on editor save; it separately tracks tile-coordinate story points, gates and wave spawn positions. If moving rooms far enough to change their beats, update those coordinates too. Use native Playtest to check the dry and flooded routes, the acid crossing, and both return gates; playtest starts the chapter over and does not write story progress to the ordinary campaign.

Scoped tests: `node --test tests/unit/frozenCore*.test.js`. No external art or music files are needed. The current build is a first chapter through the flamethrower, not a full commercial-length campaign.
