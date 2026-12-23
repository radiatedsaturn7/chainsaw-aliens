# Frozen Core: world scale and visual target

**Size benchmark:** the original SNES Super Metroid. **Art benchmark:** the PS2 version of BlowOut. This is an original map and original or existing project art, not a recreation of either game.

## Room and lock counts

Count a room once when it is a bounded, playable space separated from its neighbors by a doorway, traversable threshold, shaft, or comparable connection. Count a long room that occupies several map squares as one. Don't count void above scenery, labeled backgrounds, or repeated decoration. Count a gate once per requirement at one crossing in our game; record boss and story gates, equipment gates, and local encounter locks separately. An optional cache door is not a required progression gate.

The reference census below counts non-debug NTSC room headers and authored door lock objects, not mandatory challenges. A representative connection between rooms can have different locks at each end or across state variants. The count intentionally does not add wall passages, heat barriers, environmental blocks, or decorations to the door tally. The distinct-room totals come from the [original room bank disassembly](https://github.com/InsaneFirebat/sm_disassembly/blob/7af131ebc328359e852e923603163a329c7aa7af/src/bank_8F.asm), cross-checked with the [room data project](https://github.com/vg-json-data/sm-json-data). The [Nintendo SNES manual](https://www.nintendo.com/es-es/games/oms/snes-classic/manuals/super-metroid/manual.pdf#page=7) explains the main hatch requirements. Ceres contributes six additional prologue rooms but no entries in these five lock categories.

| Zebes reference area | Rooms | Red | Green | Yellow | Grey | Eye | Our world target, not built count |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Crateria | 34 | 3 | 2 | 6 | 20 | 0 | Frozen outskirts and entry works, about 34 |
| Brinstar | 54 | 10 | 11 | 4 | 15 | 1 | Urban infrastructure and service works, about 54 |
| Norfair | 76 | 7 | 6 | 3 | 7 | 1 | Industrial core and thermal plants, about 76 |
| Wrecked Ship | 16 | 1 | 1 | 0 | 9 | 1 | Isolated high-rise complex, about 16 |
| Maridia | 56 | 7 | 5 | 0 | 7 | 1 | Submerged tunnels, caves and spillways, about 56 |
| Tourian | 19 | 2 | 0 | 0 | 10 | 1 | Late-game machine complex, about 19 |
| Zebes subtotal | 255 | 30 | 25 | 13 | 68 | 5 | About 255 regional rooms |
| With prologue | 261 | 30 | 25 | 13 | 68 | 5 | About 260 including opening rooms |

Room-header dimensions also give a size proxy separately from the number of rooms. Sum each room's width × height in SNES screens, excluding the same debug and unused headers; this is **rectangular footprint**, not discovered squares or navigable area. Use relative area sizes and long-versus-small room mix rather than copying pixel dimensions into a different camera.

| Area | Header footprint (screens) |
| --- | ---: |
| Crateria | 320 |
| Brinstar | 410 |
| Norfair | 502 |
| Wrecked Ship | 107 |
| Maridia | 328 |
| Tourian | 78 |
| Zebes total | 1,745 |
| Ceres prologue | 12 |

The **68 equipment-colored door objects** set a scale marker for access checks, not a quota to reproduce literally. The **68 grey objects and five eye-door entries** are conditional locks and authored variants, not 73 separate bosses. Early new abilities should first open a legible main connection and change access to at least one previously seen space. Reward rescans and alternate paths; don't require the same barrier interaction repeatedly in the same corridor. Region plans should show ordinary links and use counterweights, destructible terrain, water, one-ways, elevators, native doors and encounters before requesting a new editor tool.

## Currently built

The Frozen Core opening now has nine separately witnessed native rooms: roofed interior and cave spaces plus individually bounded outdoor areas. The additional thermal-vault, road and cave thresholds divide formerly shared components without adding a story gate. East Works adds ten actual distinct, playable native room IDs, verified with the World room partitioner. It has one permanent equipment gate (the meltable snow plug) and one local mechanism (the counterweight), an upper and a lower route, and a high lookout linking to the next wing. The original story seals and gas-station fight are retained.

Urban Viaduct adds nine separately verified native rooms adjoining the urban infrastructure path. The upper route reuses one equipment gate: snow that can be melted, not cut. The lower route bypasses that gate and can access a boarded recovery niche (one optional tool gate) before rejoining. An electrical trench and shallow drain are terrain, not counted as locks. Headed stone arches, setback rail equipment and a suspended signal gantry distinguish the art from East Works. Count the nine playable witness positions, not backdrop sections or unused collision islands. East Works and Urban Viaduct have 19 verified room witnesses together; this is progress toward the area targets, not a full 19-room count for the opening.

| Built wing | Verified rooms | Required equipment gates | Alternate-route equipment gates | Local mechanisms | Optional reward gates |
| --- | ---: | ---: | ---: | ---: | ---: |
| Opening | 9 | 1 | 0 | 0 | 0 |
| East Works | 10 | 1 | 0 | 1 | 0 |
| Urban Viaduct | 9 | 0 | 1 | 0 | 1 |
| Boiler Return Loop | 6 | 0 | 0 | 1 | 0 |
| Opening Undercroft | 9 | 0 | 2 | 0 | 0 |
| Digital Graveyard | 8 | 0 | 1 | 1 | 0 |
| Deepworks | 7 | 0 | 0 | 0 | 0 |
| Total witnessed opening-state rooms | 58 | 2 | 4 | 3 | 1 |

The Undercroft reconnects the high-rise tower approach to the frozen wasteland underneath the offices and industrial core. Both access grates are visible earlier, but each has a melt-only frost plug; neither can bypass the scripted opening. A permanent doorway beside each plug preserves the room boundary even if the native room cache is rebuilt after melting. The new wing includes a flooded archive, electrical service channel, three native enemies and a session checkpoint. It occupies existing width/height rather than extending the map. The Digital Graveyard adds an eight-room public upload campus loop, requiring the flamethrower at the public entrance and a local switch for the returning maintenance shortcut. The seven-room Deepworks connects two existing Undercroft rooms by tall shafts, optional mid-level checkpoint landings, and a lower service tier. The horizontal span stays 786 tiles and height expands from 58 to 84; all 51 existing witness room bounds are unchanged. The 58-room count is an authored opening-state witness census, not the full 261-room goal.

## Art acceptance

Review actual Playtest camera views for each room, not just isolated asset closeups. Every main route room needs a recognizable silhouette, a clear gameplay plane and a legible source of light. Use concrete depth, metal panels, contrast through recesses, grated floors or service catwalks where appropriate, and a few larger structural forms before adding trim. Check a clean opening shot, a moving floor or doorway shot, and one close-up of the signature feature. Preserve stock controller/editor workflow. Existing stock model placements and new editable art are allowed; avoid changing editor features to build content.

Build and verify a connected wing at a time from the shared run. Preserve the user's earlier staged checkpoint and compare end-to-end gameplay when room links or ability gates change. The room-count target is not met by naming empty rooms.

## Companion-based progression and master floor plan

The target is the checked-in [world blueprint](frozen-core-world-plan.png) and
[machine-readable room/door manifest](frozen-core-world-plan.json), regenerated
with `python tools/build_frozen_core_world_plan.py`. Its IDs are stable design
identities, not current camera room numbers or actual editor coordinates.
The existing corridor and Deepworks prototype are a source of reusable
scenery and traversal geometry, not the final spatial arrangement. Do not
extend the corridor simply to meet the room count.

The plan contains 261 rooms, 336 connections (169 vertical, 167 horizontal),
and eight biomes. The graph verifies reachable-room totals by milestone:
18 initially; 100 with chainsaw; 178 after battery/story breach; 212 with
Cait; 243 with flame; 261 with reinforced arms. These totals include optional
exploration rather than a mandatory route through every room. The starting
chamber's only first exit is west toward offices, and returning the battery
triggers the east breach. The required upgrade path explicitly checks for
chainsaw, Cait boost, flamethrower, Cait hold-open and reinforced arms without
an alternate bypass. This is a topology check, not a claim that 261 rooms
already exist or are playable.

- **Cait Boost:** recruited, available and alive, with grounded Rob; hold Up
  for three seconds to call her, brace and launch. Author high landing
  geometry above the solo jump limit with a clear landing and return.
  Preserve the normal single jump; the reflow must make all pre-recruitment
  rooms traversable without air jumps. F16 to F15 is the first required boost
  route into the flame vault; C21/C24, T05/T09 and I24/I36 are optional return
  routes.
- **Cait Hold:** use contextual interact (R / Xbox attack mapping / Enter
  keyboard) near a heavy pressure door. Cait physically holds it while Rob
  goes alone; she cannot boost or follow while stationed. A far-side relief
  control lets her rejoin, and the approach side allows cancellation.
  D19 to D16 is the required pressure hatch in the Digital Graveyard and
  optional branches use F23/F28 and D22/D29. Check both directions, death
  recovery, room transitions, and the no-companion period before committing
  these to a full layout.
- **Reinforced arms (later upgrade):** recover a reinforced industrial arm
  assembly in the Last Connection Ward after the hold-open route and reunion.
  This allows permanent destruction of reinforced pressure doors, including
  those previously held open, and opens the two Machine Core entrances.
  The ordinary steel breach after the gas-station boss remains distinct.
  The ward acquisition and permanent opening of remaining pressure hatches are implemented in the local 77-room candidate. The two Machine Core entrances remain planned.

For each authored room, record its blueprint ID, a native room witness,
allowed entry/exit directions, required ability, usable geometry, scenery
and actual playtest trace. Preserve existing editor-native walls, floor
hatches, one-way decks and collision behavior. The master blueprint does
not prescribe that every room use the same dimensions or puzzle.


### Recovered vertical expansion
The 17-room expansion adds five upper-office rooms, six glacial-desert rooms beneath the wasteland/interstate, and six radio-tower service-vault rooms. The layout uses native doors, grates, checkpoints and an optional water pocket. Existing 60 room witnesses plus 17 new witnesses are distinct. The ice desert is deliberately all ice; the editable dune and irregular twin arch models use ice textures, smooth normals and bounded terrain overlays that do not replace the highway above. Both desert ascents, two tower vault ascents and two office climbs were tested with native single-jump Player physics in an isolated harness; doorway exit checks use the native GameCore method. Native stock Level Editor Playtest completed the glacial loop from west to east and back, 2,375 simulation frames, both surface exits and editor return verified. Finished at 4/5 health after returning west. Full opening story replay and independent matched-X control from exact base remain pending.


### Required companion progression (local 77-room candidate)
The flamethrower rack now requires a six-tile Cait boost. The upper Digital Graveyard approach has a westbound pressure hatch at x758; Cait holds it while Rob reaches the Last Connection Ward. The far-side relief console frees her to rejoin, after which the industrial arm rack grants reinforced arms. The arm upgrade permanently opens remaining pressure hatches; it does not yet unlock authored Machine Core rooms. The west alternate route remains locked until its far-side switch is used. A native scoped Playtest from the ward approach verified holding, crossing without premature acquisition, relief, reunion and pickup at full health. The previous Deepworks example remains optional. 77 focused tests pass; full opening-to-end replay remains outstanding.

The local Machine Core prototype now implements the first five rooms and two reinforced hatches, including a vertical cooling shaft with a return shortcut to the Digital Graveyard. The gate denies manual pressure hold even with Cait recruited, before reinforced arms. The room count is now 82 of the planned 261; full blueprint implementation and end-to-end campaign testing remain outstanding.

The second Machine Core circuit adds 5 lower rooms without increasing the world width; the two descents and the native switch-operated shortcut provide optional exploration and a working save point. This brings the verified authored room topology to 87 of 261.

The local Machine Core now reaches its planned 18 room witnesses in three interconnected circuits, bringing the entire authored level to 95/261. The remaining work is to expand and interconnect the other biomes, improve visual variety, and replay the entire story without seeded progress.

The Digital Graveyard family district adds nine rooms beneath the original eight, bringing this biome to 17/31 and the whole campaign to 104/261. It preserves the required ward/reunion progression; the new shortcut connects only the lower service and farewell route.

The upper Digital Graveyard district now reaches its planned 31 native room identities, with the mandatory Cait pressure gate intact and 14 administrative rooms above the existing ward side. Total local authored room witnesses: 118 of 261.

The Ice Depths expansion adds nine rooms beneath the original flooded cave tunnel without widening the map. It uses natural icy rock shapes, ordinary single-jump and water traversal and an explicitly optional late flamethrower cache. Total local authored room witnesses: 127 of 261.

### Authored map milestone
All 261 distinct native room witnesses are now authored and have passed the cumulative World room partition test, with 262 region labels (authored room witnesses are the counted metric), width 916 × height 126 tiles. The supplemental Geothermal Works completes the planned footprint, with a late reinforced-arm hatch joining the neighboring Snowbound Transit branch. The actual level is the authoring source of truth, not a geometrically exact reproduction of the earlier 336-connection planning diagram. The original objective sequence, gated unlocks and unseeded gameplay acceptance remain the next verification step; do not equate the map count with story completion.
