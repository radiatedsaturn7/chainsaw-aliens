# Frozen Core

A standalone editable story chapter for Chainsaw Aliens. From the Level Editor, load **Frozen Core**, then choose **Playtest**. To interact with the operating table (after finding the battery), checkpoints and marked switches, press **Enter** on keyboard, **R** on the on-screen pad, or **B / RT** on Xbox. R, B and RT attack when there is nothing to use; on-screen G and Xbox A always jump (Down + Jump drops through one-way platforms). Pickups collect on approach. There is no flamethrower at the start, including with the editor's “Start with Everything” option. The base Animation Lab, campaign maps and player saves are not replaced.

## Authored route

- **Core:** Rob starts among discarded robots. The operating table and Cait are on the right, with a sealed exit beyond them. The only way forward is west.
- **Old offices and high-rise:** collect the chainsaw past the old office desks, then jump up the radio tower catwalks for the battery. The thermal lab's steel barrier is visible west of the tower but cannot be opened yet.
- **Core, on return:** interact at the table to power the male robot, setting off the wrench scene and Cait's escape. The breach opens east into the tundra.
- **Tundra:** cross snow drifts, a broken interstate and ice caves, with occasional glimpses of Cait. Take the dry cave or drop through the grated platforms with Down + Jump to wade the flooded maintenance tunnel. The tunnel climbs back out to the dry route before the gas station, and both grates work in both directions.
- **Gas station:** Cait is behind the table. Survive three waves; then Cait joins and the return gates reopen. Defeat restarts the encounter at the station, rather than replaying the opening.
- **Thermal lab:** return west with Cait. She breaks the steel seal. Drop down into decontamination, cross the acid on the existing one-way platforms, and climb back up the far side to pick up the flamethrower.

## Opening camera rooms

The Old Office Towers, Core Discard Chamber, and Snowbound Gas Station use native solid ceilings and doorway tiles to give the camera separate bounds. The radio tower, wasteland and interstate stay open above for outdoor framing. The native doors are in addition to the scripted steel, breach, and horde gates and do not replace them.

## East Works

The flamethrower finishes the opening chapter, not the whole run. Use the right-side ledges to climb out of the decontamination vault, retrace the route east through the station, then melt the packed-snow plug just beyond the station. The chainsaw cannot open it.

In the Freight Concourse, the upper route crosses the Busbar Gantry and Switchgear Gallery. Down + Jump through the grate takes you into the Coolant Pump Hall and Filter Tunnels, then up the Spillway Riser. Both lanes join at Relay Control. Approach the counterweight control and use Interact to lift the heavy debris from the East Lookout passage. From the lookout, the masonry doorway leads into the next urban wing. See [campaign scale and design targets](frozen-core-campaign-plan.md).

## Urban Viaduct

Past East Lookout, enter through the soot-brick portal and choose the upper tramway or the lower service branch. The upper way climbs the ramp and reuses the flamethrower on a packed-snow drift. For the lower route, press Down + Jump on the Transfer Hall grate. Cross the cable trench on its dry grating, pass through the brake house and storm drain, then climb the one-way platforms at the signal tower to rejoin the upper route. In the brake house, an optional board-covered niche hides a full-heal session checkpoint. Cut or burn the boards and use Interact beside the checkpoint. The signal tower also has an ordinary checkpoint.

Courier Vestibule leads into the Boiler Return Loop; it is not the full-map finale. The original ending banner at the flamethrower still marks the end of the opening chapter.

## Boiler Return Loop

Continue east from Courier Vestibule, through the low-roofed Dispatch Gallery and down the grated Boiler Hoist. The grates are one-way platforms: stand on one and use Down + Jump if it catches your descent. At the bottom, turn west through the condenser and control rooms to the Counterweight Vault. Stand beside the marked switch pad and interact. The shutter opens a two-way route into the Storm Drain, where you can climb out through the return grates. You can find that hatch from the Storm Drain before the shutter opens, but the switch is on the boiler side. The shortcut and the checkpoint in Return Control are optional for the main story.

## Opening Undercroft

After finding the flamethrower, revisit the high-rise tower approach or the snowfield just east of the Core. Drop through either floor grate to reach a thaw-locked maintenance shaft. Melt the frost plugs to open an optional two-way route under the tower, offices, industrial labs and tundra. The archive has a shallow flooded trench, the sterilization gallery has an electrical service channel with a dry grate above it, and the Mail Exchange has a session checkpoint. Both ends can be climbed using the staggered platforms. Permanent stock doors preserve the camera-room boundaries rather than relying on the snow plugs as partitions.

## Digital Graveyard

At the bottom of the Boiler Hoist, continue east through the frozen public entrance to the abandoned Eternity upload center. Use the flamethrower on the ice plug. The eight-room loop passes the reception, farewell lounge, enrollment terminals and the tall Upload Theatre, then climbs into the Last Connection Ward. The bodies in the remaining terminal chairs, surviving connection lights and cheerful upload adverts tell the story of the facility. Continue west through the archive and relay rooms; the marked switch in Maintenance Return opens a shortcut back to the Boiler Hoist. Two session checkpoints are available inside the facility.

## Deepworks

The Transformer Gallery and Discard Freight Depot have new floor hatches into a two-tier industrial service loop, accessible from the thawed Undercroft. To stay on the original Undercroft route, jump across each open floor hatch. To explore below, enter a hatch and descend the tall shafts using the existing one-way grates (Down + Jump). Midway down, the Pump Mezzanine and Relay Mezzanine contain optional recovery checkpoints. The lowest deck connects the Coolant Reservoir, Pressure Control and Deep Distribution Gallery. Climb the opposite shaft to return to the recognizable Undercroft, or reverse the route. The new wing extends the map downward, not eastward.

## Presentation and room continuity

Native door tiles now render as full-depth pressure hatches with animated leaves and cyan/red status lighting. They remain the same collision and room-partition tiles; crossing a Frozen Core doorway pans toward the destination camera clamp without a full-screen black wipe. Jump-through grates have visible thin metal geometry aligned to the one-way collision plane and retain the same jump/drop behavior.

Indoor passages use physical ceilings. Outdoor rooms keep a high, solid sky boundary so the open-air art remains readable. Road gantries and rock silhouettes foreshadow changing biomes from the approach side. Office, hospital and depot furniture is scaled against the standing character and retains its original floor anchor. The operating-table scene pauses briefly if the native actors are still loading, then uses staged, readable dialogue and movement with a bounded fallback rather than trapping the player.

## Editing and testing

The level is generated as a native v1 Level Editor document, including regular terrain, regions, enemies and model decals. The six new art modules show up in the Model Editor through the stock scenery catalog. The authored quantities and pacing are in `src/model3d/FrozenCoreCampaign.js`. The `frozenCoreCampaign` field is preserved on editor save; it separately tracks tile-coordinate story points, gates and wave spawn positions. If moving rooms far enough to change their beats, update those coordinates too. Use native Playtest to check the dry and flooded routes, the acid crossing, and both return gates; playtest starts the chapter over and does not write story progress to the ordinary campaign.

Scoped tests: `node --test tests/unit/frozenCore*.test.js`. No external art or music files are needed. The current build is the opening chapter and the East Works, Urban Viaduct, Boiler Return Loop, Opening Undercroft, Digital Graveyard, and Deepworks wings, not the completed full campaign.

### Cait pressure-hatch hold (local Deepworks proof)

The Pressure Relief Annex adds one native chamber off the Pump Mezzanine,
without changing the existing descent, return-shaft, or service-gallery route.
A failed hydraulic hatch initially stays locked. Approach the hatch with Cait
recruited and nearby on the same floor, then press Enter / touch R / Xbox B or RT.
Cait walks up to the manual actuator, braces both hands and holds the opening
while Rob can cross. She does not follow through doors or provide a boost while
assigned to the hold. The same interaction from the approach cancels the
assignment. The console inside the annex releases the pressure permanently
for this run, freeing Cait to rejoin through the opening. Returning to a
checkpoint outside before releasing resets the exercise; an inside checkpoint
cannot lock the only exit. The stock level's original 58 room bounds are
preserved. The annex and its optional pressure-hold mechanic are the 59th room
of this vertical prototype, not a finished 261-room campaign.

Later stronger actuator/arm hardware should be a distinct earned ability
required by tougher steel doors. This annex grants no arm upgrade.

### Cait boost (companion-traversal prototype)

Frozen Core opts out of Rob's normal free mid-air jump. Other stock levels
retain their original jump behavior, and Cait retains her follower movement.
After the gas-station recruitment, while Rob is standing on a dry, clear
landing, hold Up for three seconds. Cait approaches on the same walkable
floor, crouches to brace, then launches Rob using ordinary gravity and
collision; he can land on one-way grates. Release Up before requesting
another boost. Moving, jumping, an interruption, damage or a companion
stationed at a pressure door prevent the action. The Deepworks shaft
provides a post-flame boost test from row 80 to the deck at row 70.
The future blueprint places a required boost ahead of the flamethrower
vault; this prototype does not claim that the full reflow has been built.

High Service Access is a distinct small room adjoining the Pressure Relief
Annex. Its landing is six tiles above the annex floor, with a one-way grated
deck and a real side-entry D door. A single ground jump cannot reach it;
Cait's boost can. The return drops safely to the annex. A checkpoint is placed
in the upper room, not a premature arm-strength unlock. Together with Deepworks
and the annex this brings the local prototype to 60 verified playable room
identities (51 on staging before the new vertical work).
