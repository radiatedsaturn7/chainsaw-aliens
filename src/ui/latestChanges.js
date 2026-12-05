export const LATEST_MAJOR_WORK = {
  inProgress: [
    'Build race simulator validation tools: skidpad, acceleration/braking, quarter-mile, slalom, jump analysis, ghost comparison, and AI consistency laps so physics changes can be tested instead of judged only by feel.',
    'Finish shared desktop editor chrome across all editors: horizontal top menus, click-away dropdown drawers, and persistent left-side tool/context panels.',
    'Rework desktop editor menu information architecture: keep dropdowns usable while selecting commands, move common edit commands into one Edit area, and make left panels contextual instead of duplicating top drawers.',
    'Audit every editor menu so File, Edit, View, Tools, and editor-specific drawers contain real commands instead of duplicate navigation rows.',
    'Preserve the working portrait flows while tightening only obvious overlap, start-screen, and bottom-menu problems.',
    'Bring mobile landscape and gamepad onto the same shared layout rules: landscape keeps left root/right submenu, gamepad replaces the left root with a slide-out submenu.',
    'Reduce per-editor UI drift by moving repeated canvas and DOM chrome into shared RTG Studio helpers and CSS tokens.'
  ],
  currentStatus: [
    '2026-11-07 02:36 UTC - Keep swap boost instruments and thermal load consistent with the installed engine; verify saved failures, editor chassis controls and delivered tire/driveline forces.',
    '2026-11-07 02:31 UTC - Audit all upgrade inputs, give ECU/gearing/suspension tiers installed calibrations, add tire-width and driveline kits, and expose cooling controls in the mechanical editor.',
    '2026-11-07 02:27 UTC - Add chassis reinforcement, ballast placement and cooling upgrades with suspension compliance, CG/inertia and thermal effects; expose rigidity and mass settings in the car editor.',
    '2026-11-07 02:23 UTC - Add reversible engine and FWD/RWD/AWD conversions with real torque curves, driven-wheel changes, mass, inertia, shift limits and gauge ranges across transmission variants.',
    '2026-11-07 02:21 UTC - Mark installed upgrades with green outlines, shorten category names, and add functional Street/Sport/Race flywheel and clutch upgrades with simulator regression coverage.',
    '2026-11-07 02:04 UTC - Organize upgrades into eight populated categories on one page, splitting intake/exhaust and aero into their own sections; share category defaults with the part editor.',
    '2026-11-07 01:17 UTC - Add eight driving setups and priced matching upgrade packages under Tires & Setups, with owned-part reuse, atomic purchases and specialist components; connect ride height and travel to physical suspension.',
    '2026-11-07 00:56 UTC - Complete all 15 upgrade families with Street/Sport/Race progression, named engine components and specialist tires; retain free Stock restoration and unlock every supported tuning field through available parts.',
    '2026-11-07 00:51 UTC - Add Street, Sport and Race brake upgrades; Sport and Race brakes unlock brake balance and pressure tuning, including older cars using default brake settings.',
    '2026-11-06 13:05 UTC - Share an optimized outside-apex-outside racing line between the 3D guide and AI, plan braking from its actual curvature, show upcoming turns instead of pedal banners, and correct pace-note direction against the race camera.',
    '2026-11-02 11:27 UTC - Detailed recordings now break down tire-event construction, duplicate checks and queue insertion, retaining bounded slow samples and collection sizes.',
    '2026-11-02 11:22 UTC - Skip invisible race-scene rendering during the fully black reset hold; preserve pause overlays, display filters and visible fades.',
    '2026-11-02 04:12 UTC - Spread player reset settling across frames while holding the black fade and race clock; preserve upright, four-wheel road validation and cancel unfinished searches on exit.',
    '2026-11-02 03:27 UTC - Preserve wheel-cylinder and static-collider timing breakdowns in detailed player and AI performance recordings.',
    '2026-11-02 03:22 UTC - Include safe-road-history rejection reasons, traffic exclusions and failed reset support iterations in performance recordings.',
    '2026-11-02 02:53 UTC - Reuse identical wheel poses within active collision sweeps; keep smooth-road sweeps free of pose-cache allocation and refresh poses between physics steps.',
    '2026-11-02 00:01 UTC - Separate general wheel surface lookup, baked sampling and track-condition timing from physical tire solving in detailed captures.',
    '2026-11-01 22:41 UTC - Prevent collision penetration results from leaking between separate terrain query frames with matching sequence numbers.',
    '2026-11-01 22:36 UTC - Record diagnostics setup and frame-finalization time separately from game CPU to investigate recorder-related stalls.',
    '2026-11-01 22:32 UTC - Reuse exact body-support selections during translation-only collision corrections; preserve terrain queries and validate complete penetration-report parity.',
    '2026-11-01 22:20 UTC - Preserve AI tire terrain samples in their requested buffers so later wheel/body queries cannot overwrite retained contact data.',
    '2026-11-01 22:15 UTC - Revalidate saved road reset placement after each settling step instead of requiring full force equilibrium; retain upright and four-road-wheel checks.',
    '2026-11-01 22:11 UTC - Reduce unchanged scenery validation overhead without skipping placement or asset checks; verify invalidation and benchmark 18,000 placements.',
    '2026-11-01 22:09 UTC - Skip unused tilt and shadow projections for cached AI artwork while retaining exact anchors, light emission and terrain occlusion.',
    '2026-11-01 21:45 UTC - Advance directly to the next recorded road pose after reset validation fails; clear transient reset errors after successful placement.',
    '2026-11-01 21:20 UTC - Split car-sprite clearing, artwork and layer timings; record why cached car images repaint to diagnose camera-turn stalls without changing visuals.',
    '2026-11-01 21:13 UTC - Reduce tire-contact accumulation cost with direct physical-total updates; preserve exact event, replay and 30-car mountain state results.',
    '2026-11-01 21:10 UTC - Skip unused AI tire-event receipts and repeated wheel-list construction while preserving exact road mutations; validate against ordered contact-event references.',
    '2026-11-01 20:12 UTC - Share road-profile preparation across each AI wheel-contact batch; verify exact saved-mountain state parity and separate profiler overhead from race costs.',
    '2026-11-01 19:22 UTC - Prepare exact weather profiles ahead in bounded spare-time slices without creating cells or changing runoff; isolate the preparation cache and capture its work counters.',
    '2026-11-01 19:10 UTC - Avoid duplicate collision energy checks and full-state copies; expand player/AI cost attribution and record CPU placement in load-test reports.',
    '2026-11-01 18:58 UTC - Reduce repeated tire/contact record copying without changing thermal equations or physics rates; verify replay and saved-mountain state parity.',
    '2026-11-01 18:55 UTC - Reuse local terrain contact queries in worker physics, correct hillside height bounds, and split chassis cost diagnostics to locate remaining simulation bottlenecks.',
    '2026-11-01 18:50 UTC - Investigate frame scheduling and real mountain worker limits; avoid idle qualification work, synchronize worker pause and clocks, and share immutable collision preparation.',
    '2026-11-01 18:31 UTC - Add bounded race catch-up, a rendering-reserved preparation queue, loading-time road surface warmup, and frame-budget diagnostics; reduce weather-cell insertion allocations.',
    '2026-11-01 18:04 UTC - Reduce terrain-query cache allocation, retain exact contacts across steps, share bounded terrain edge preparation, and measure the changes with 200 detailed AI cars.',
    '2026-11-01 17:36 UTC - Add and run a 200-opponent detailed-physics Mount Washington stress benchmark with per-car costs, terrain counters, memory probes and CPU profiles.',
    '2026-11-01 16:51 UTC - Fix repeated slope resets and suspension release, stagger inverted AI recovery, bound checkpoint queue scans, and retain terrain/car graphics caches to reduce hitching.',
    '2026-11-01 16:19 UTC - Allow bounded settling of saved road reset poses, use verified road history for AI recovery, capture AI reset failures, and retain up to 1 GiB of performance reports.',
    '2026-11-01 13:07 UTC - Spread road-weather visuals across frames, keep exact weather replay caches across appended history, reuse detailed AI wheel scratch, and expose surface/AI environment timing stages.',
    '2026-10-31 18:05 UTC - Reduce long-history weather catch-up and adaptive contact allocations; detailed recordings now separate WebGL uploads/compilation and tire setup stages without changing physics rates.',
    '2026-10-31 15:32 UTC - Reduce car sprite texture resize churn and drawing allocations; compact recordings pack frame totals, retain slow-call identities and continue after trace capacity fills. Stop redundant terrain neighbor checks after the contact budget fills.',
    '2026-10-31 14:24 UTC - Performance uploads now include optional JS heap trends and recorder, renderer, car-art and Track State resource counts, sampled twice per second without forcing garbage collection.',
    '2026-10-31 14:14 UTC - Reuse visual road/weather query buffers; detailed recordings now include AI contact, tire-force and powertrain breakdowns with per-car physics counters. Vehicle physics rates and forces remain unchanged.',
    '2026-10-31 12:43 UTC - Spread AI advisory jobs across updates, reuse scenery and profiler buffers, reduce surface-event/checkpoint allocations, and retain compact detailed traces without lowering vehicle physics rates.',
    '2026-10-31 12:13 UTC - Spatially index destructible scenery and pickups during loading; detailed recordings now separate AI tiers and individual cars, scenery collisions, route work, tire particles, damage and audio updates.',
    '2026-10-31 11:46 UTC - Reserve detailed AI physics for the three nearest opponents; stagger speed lookahead and lightweight traffic-following decisions while retaining live steering and movement collision checks.',
    '2026-10-31 11:05 UTC - Limit surface visual sampling before building records, reuse weather overlay mesh buffers, and record contact batch sizes and enqueue timings to investigate remaining stalls.',
    '2026-10-31 10:48 UTC - Added sharper cached cars at 30–50 metres, live detail within 30 metres, bounded distant stuck-AI recovery, and separated checkpoint phases to reduce burst work.',
    '2026-10-31 03:36 UTC - Fixed large-race startup collision preparation bypassing geometry caches, and excluded loading preparation from the first-frame presentation timeout.',
    '2026-10-31 03:27 UTC - Main-thread races reserve full vehicle physics for the four nearest opponents; the rest use staggered road-following with cheaper forces and collision yielding. Performance captures include full, cheap and held AI counts.',
    '2026-10-26 14:37 UTC - Added physics-driven phone/controller driving vibration with independent road, skid, ABS and impact strength controls, a test sequence and automatic stop outside active racing.',
    '2026-10-26 05:05 UTC - Menu screens prepare artwork, fonts and exterior car frames before reveal; showroom loading excludes dashboard/gauge assets and avoids synchronous storage reads.',
    '2026-10-26 04:36 UTC - Race travel preserves asynchronous fallback startup sessions and reports validation failures; unchanged menu buttons cache artwork, outlined text and dimming instead of repeating rasterization.',
    '2026-10-26 04:19 UTC - Car Editor gauge and interior previews now render at gameplay viewport dimensions and scale uniformly into the editor, keeping dashboard alignment, text and placement handles consistent across device layouts.',
    '2026-10-26 02:49 UTC - Decoration gauges automatically display entered label text, fixing saved labels such as gearlabel hidden by the new-decoration Show value default.',
    '2026-10-26 00:58 UTC - Speed gauges now show only the number by default; add MPH or km/h explicitly in a text template while retaining the selected unit conversion.',
    '2026-10-26 00:36 UTC - Pixel Editor auto-crop ignores nearly invisible alpha-1 export noise by default, with an exact-alpha toggle; verified greenGauge crops from 438×408 to 267×59 and preserves layer settings.',
    '2026-10-26 00:30 UTC - Separated car redline start, engine rev limiter and tachometer display maximum; both gauge editors show all three RPM values and follow the independent display scale.',
    '2026-10-26 00:24 UTC - Race Progress gauges now have separate Lap text and Progress text templates in both interior and exterior layouts, with total-lap placeholders and preserved existing custom text.',
    '2026-10-23 00:48 EDT - Verified a full 15.7 km P2 lap with 11 AI and complete route coverage; profiling still identifies AI CPU cost and checkpoint backlog as remaining bottlenecks.',
    '2026-10-22 22:53 EDT - Added p2loadtest, a 15.7 km mixed-surface loop with 11 AI racers; indexed network queries and shared dry-cell weather initialization reduce repeated work.',
    '2026-10-22 21:52 EDT - Reduced late-race surface overlay work with nearby-cell lookup, cached terrain heights and bounded visual refreshes; tire-mark cleanup now updates only affected grid cells.',
    '2026-10-22 21:35 EDT - Race nodes can have multiple finishes with independent saved variables and destination overrides; the crossed exit controls progression.',
    '2026-10-22 20:08 EDT - Renamed Skybox in shared menus and added independent width/height scaling with live preview and reset.',
    '2026-10-22 19:58 EDT - Stabilized race sky artwork scale and subpixel scrolling; tire slip no longer shifts distant scenery.',
    '2026-10-22 19:49 EDT - Road and margin mipmap distance multipliers delay distant texture softening independently of anisotropy and repeat size.',
    '2026-10-22 19:35 EDT - Road and margin textures have separate filtering, distance mipmaps and angled-distance detail controls in Road Textures.',
    '2026-10-22 19:28 EDT - Browser test-server listings use metadata instead of decompressing the whole asset collection.',
    '2026-10-22 19:12 EDT - Missing project files no longer trigger a full static-storage fallback while importing radio music.',
    '2026-10-22 19:07 EDT - Custom road textures automatically hide generated lane markings; road and margin repeat width remain independently adjustable.',
    '2026-10-22 18:50 EDT - Reused parsed car payloads during file listing and updated garage/radio browser coverage for the current controls.',
    '2026-10-22 18:39 EDT - Actor animation art loads asynchronously during rendering; release browser fixtures now use explicit tracks and wait for menu transitions.',
    '2026-10-22 18:22 EDT - Added independent centered road/margin repeat widths and refreshed release test fixtures for start-only roads and disabled-control navigation.',
    '2026-10-22 17:40 EDT - Fixed owned spare upgrades being disabled by purchase-only unlock requirements; they remain available to install without extra scrap.',
    '2026-10-22 17:31 EDT - Disabled Upgrade/Tuning controls are skipped by navigation, hover and touch; disabled menu button taps no longer fall through to screen actions.',
    '2026-10-22 17:26 EDT - World-map navigation follows node positions in all four directions and skips disabled/locked races for controller, keyboard and touch.',
    '2026-10-22 17:02 EDT - Menu Editor now opens the configured game menu on first entry, preserves ongoing edits, and supports direct node dragging over actual map artwork.',
    '2026-10-22 16:56 EDT - Restored ordinary world-map widget selection with explicit Edit nodes, preserved screen artwork, and added optional widget background artwork.',
    '2026-10-22 16:50 EDT - Made world-map editing handles and lines readable on light/dark artwork, removed floating labels, and opened selected node/connection Properties directly.',
    '2026-10-22 16:16 EDT - Added direct world-map node editing, race/junction placement, explicit connections, per-state node icons, line styling and configurable node cursors.',
    '2026-10-22 16:03 EDT - Restored the world-map description to its black panel and fitted complete race text before typing, preventing sentence truncation and map overlap.',
    '2026-10-22 15:58 EDT - Enabled matching typewriter animation on world-map race descriptions, with punctuation pauses and stable wrapping.',
    '2026-10-22 14:49 EDT - Clarified interior position controls and moved all four steering wheels to one-third across the screen, with the hub at the bottom edge.',
    '2026-10-22 14:45 EDT - Added editable steering-wheel rotation centers; corrected all four wheel hubs, halved wheel size and lowered dashboards for more road visibility.',
    '2026-10-22 14:37 EDT - Fixed prepared-only dashboard/steering overrides and live preview synchronization; matched all four saved cars to their interior artwork and shared steering wheel.',
    '2026-10-22 13:14 EDT - Added Race Settings Road Textures: separate road/margin artwork repeating along curves, repeat lengths, and optional built-in lane markings.',
    '2026-10-22 12:59 EDT - Restored third-person skybox scale and scroll speed in first person while retaining chassis tilt and rollover rotation.',
    '2026-10-22 12:49 EDT - First-person camera follows chassis lean, pitch and full rollovers, with cabin-relative head look and a rotating sky.',
    '2026-10-22 08:29 EDT - Shifted the Garage callout up/right, renamed Play to Drive, and added highlight-driven Drive/Tune/Upgrade dialogue with mouse and controller support.',
    '2026-10-21 23:54 EDT - Dimmed Tuning/Upgrade text with its panels and added configurable Typewriter text animation with punctuation pauses, enabled for garage dialogue.',
    '2026-10-21 23:16 EDT - Enlarged dialogue fonts and bottom panels, verified all supplied lines using the uploaded font, and retired the Tire Pressure Kit while retaining free pressure tuning for every car.',
    '2026-10-21 23:07 EDT - Added supplied Garage dialogue to highlight-driven Tuning/Upgrade text panels, contextual purchase lines, occasional stories, mouse hover, and authorable race-completion dialogue.',
    '2026-10-21 22:42 EDT - Enlarged Tuning/Upgrade panel backgrounds, trimmed transparent artwork padding at render time, and widened/lowered their bottom description panels.',
    '2026-10-21 22:18 EDT - Made every Tuning Panel match Upgrade tile dimensions, including individual settings and minus/plus/Set/Cancel controls; added four-column settings navigation.',
    '2026-10-21 22:15 EDT - Fixed clipped world-map node circles by keeping nodes and selection rings inside the map bounds, with matching touch targets.',
    '2026-10-21 22:13 EDT - Removed Garage-family selection borders and increased unselected-control dimming to 55 percent brightness.',
    '2026-10-21 22:05 EDT - Standardized Tuning/Upgrade tile geometry, dimmed unselected controls and greyed unavailable panels. Added editable disabled controls with input blocking.',
    '2026-10-21 21:43 EDT - Applied saved panel artwork to Upgrade and Tuning tiles and buttons, preserving labels, selection outlines and locked-state dimming.',
    '2026-10-21 21:22 EDT - Renamed visible currency to Scrap across balances, upgrades, shops and cheat messages without changing saved credits or prices.',
    '2026-10-21 20:07 EDT - Increased the Garage, Tuning and Upgrade credits panel height and removed transient menu/tuning Loading messages.',
    '2026-10-21 19:41 EDT - Removed Upgrade headings, navigation footer and Exit button while retaining category context, controller Back and directional paging.',
    '2026-10-21 19:40 EDT - Removed the Tuning title, controller hints and category/list exit buttons; retained standard Back input and removed the hidden exit navigation stop.',
    '2026-10-21 19:39 EDT - Garage, Tuning and Upgrades now switch instantly and retain the selected car behind their controls. Screen Properties exposes instant transition groups.',
    '2026-10-21 19:37 EDT - Consolidated None / Stock and Stock tires into one free Stock choice, made Stock tires the gameplay baseline, and shared the Garage background with Tuning and Upgrades.',
    '2026-10-21 19:08 EDT - Added editable artwork backgrounds for menu buttons and applied the saved button graphic to Garage Play, Tune and Upgrade, keeping cursor selection.',
    '2026-10-13 15:35 EDT - Added the Menu Editor under Graphics with saved screens, layout editing, animations, backgrounds and media, configuration-bound controls, spinning car previews, statistics and power curves, ordered Grand Prix schedules, and a selectable Main Play menu. Menu navigation, movie transitions, persisted runtime settings and configuration forwarding are under desktop and portrait browser validation.',
    '2026-10-13 15:20 EDT - Fixed player artwork selection during turns: body frames, saved per-angle offsets and tire scales, procedural layer visibility, and front-wheel steering now use the displayed vehicle pose consistently. Added regression coverage across all eight frame boundaries in both turning directions without modifying saved car settings.',
    '2026-08-25 19:54 EDT - Simplified the Race Editor portrait navigation by removing the redundant Track root and its Add-only sheet. Track is now the first choice in the Ground mode picker and returns directly to the track workspace, where Add, Move, and the existing selection-contextual node and edge controls remain together; desktop and landscape navigation are unchanged.',
    '2026-08-21 21:25 EDT - Rebuilt VehicleValidationHarness around a coherent authoritative initialization and production-control transaction without changing vehicle physics or calibration. Above-zero-speed cases now atomically synchronize chassis velocity, wheel speed, gearing, shafts, clutch/converter, differential, static suspension/contact state, tire condition, and reset generation; validation rejects initial slip, pending shifts, recovery, backlog, or mixed generations. Manual shifts are adjacent edge-triggered transactions, analog maneuvers traverse the gamepad input path, braking begins at the exact brake-onset pose, acceleration begins at delivered drive torque, and traces use velocity-derived acceleration, effective pressure, physical rack/wheel angles, assist intervention, shift state, and phase markers. Seven exact self-checks gate measured CI shards, targetless required failures render honestly in the report, the bank-transition maneuver starts on a solvable flat approach, missing values/references fail enforcement, GitHub remains baseline-only pending reviewed trace approval, and a separate Chromium Physics Surface benchmark now measures actual browser drawing.',
    '2026-08-21 16:56 EDT - Made the Studio Sprint 2 CI performance gate authoritative for deterministic runtime integrity without mislabeling variable GitHub-hosted runners as the designated desktop reference machine. Hosted CI still records complete timing percentiles and now fails on any growing fixed-step backlog or ordinary-driving recovery; strict p50/p95/p99 enforcement remains available through --enforce-budgets for controlled target-phone and designated-desktop measurements.',
    '2026-08-21 16:43 EDT - Corrected the initial vehicle-validation CI gate after its first authoritative GitHub run. Measured WRX2, BRZ, and Civic jobs now generate complete baseline reports and fail on recovery or growing backlog without prematurely enforcing unapproved manufacturer/calibration discrepancies during the baseline phase. Focused high-energy and collision-risk jobs select exact 300 mph wall/impact, boundary classification, smooth seam, kinetic scrape, delayed static capture, bounded-manifold, and zero-time-progress cases instead of accidentally rerunning complete legacy collision matrices with known baseline discrepancies. The clean-checkout performance runner now creates its requested report directory; the separately sharded full determinism workflow remains unchanged.',
    '2026-08-21 16:28 EDT - Restored upright Select-hold recovery inside the Car Editor Studio Sprint preview. The preview is intentionally excluded from the ordinary live-race input loop, which previously processed Select against the empty outer editor session and cleared the hold every frame; a narrow preview input bridge now forwards physical Select into the bound preview session without interfering with its demo driver. Manual holds and stationary upside-down detection both reuse the existing fade, route-center placement, and atomic authoritative full-body/four-wheel reset transaction. Exact Car Editor preview and ordinary Race Editor physical Select regressions pass sequentially under the 192 MB Termux limit.',
    '2026-08-21 15:49 EDT - Kept authored 2D tire overrides attached to the canonical car body through tilt, rollover, and inversion without changing vehicle physics. Fixed-rear wheel projections are now converted into the rear-axle body rig, constrained and cached as body-local screen offsets, then transformed exactly once by the current body rotation; retained wheels therefore follow every new body pose instead of preserving stale absolute screen positions. Tire artwork and authored wheel offsets use the same rotation while terrain shadows remain ground-aligned. Exact 90-degree rig rotation, tire-art rotation, projection-gap retention, fixed-rear alignment, and canonical body-anchor regressions pass sequentially under the 192 MB Termux limit.',
    '2026-08-21 12:04 EDT - Eliminated high-speed visual wheel lag and snapping without changing vehicle physics. Canonical VehicleRenderState capture no longer converts cached tire-substep world hubs against a newer post-integration chassis pose; all four hubs, mounts, and suspension axes are now rebuilt from the current suspension coordinate and authored body-local WRX geometry, while world contact points remain diagnostic-only. Body and tire overlays therefore advance as one rigid timestamped transaction through inline and worker presentation. Exact high-speed stale-contact, hill-pitch attachment, and worker interpolation regressions pass sequentially under the 192 MB Termux limit.',
    '2026-08-21 01:57 EDT - Made every manual and automatic race-car reset enforce a right-side-up canonical pose without changing vehicle physics. The authoritative runner now rejects inverted requested and route-recovery orientations, preserves a valid terrain-aligned reset pitch and roll when available, and refuses to install any static-support result that converged inverted. Worker resets apply the same rule to the immediate complete four-wheel provisional state, preventing an upside-down frame while awaiting the authoritative reset snapshot. Exact authoritative, worker provisional, Select-hold, and automatic stationary-upside-down reset regressions pass sequentially under the 192 MB Termux limit.',
    '2026-08-20 19:44 EDT - Fixed the Car Editor demo driver so the production WRX completes the full 740 m Studio Sprint instead of steering itself off the opening section and stopping sideways. The preview controller now respects the physical steering-versus-world-yaw sign convention, combines bounded heading and centerline feedback, anticipates route curvature, and regulates preview-only throttle/brake speed before bends without changing vehicle physics or tuning. The former regression had teleported the car to ten metres before the finish; it now starts at zero, drives the complete production terrain/tire/powertrain path, reaches the finish in 56.55 simulated seconds, and exits through the normal preview completion lifecycle.',
    '2026-08-20 16:46 EDT - Restored Select-hold race recovery and added automatic upside-down recovery without changing vehicle physics. Race playtest now consumes the input system public held/pressed gamepad APIs and recognizes Select-only controller state instead of clearing the hold every frame; a one-second hold uses the existing black fade to atomically install a stopped, terrain-aligned, route-center body and all four wheels without changing camera. Canonical body-up, linear velocity, angular velocity, body support, and wheel support now arm the same transaction only after the vehicle remains clearly inverted and nearly motionless for two seconds, while active rollovers, airborne motion, and roof slides continue physically. Reset reason and generation remain coherent through inline and worker acknowledgements. Exact physical Select, stationary inversion, moving inversion, worker bridge, and worker protocol checks pass sequentially under 192 MB.',
    '2026-08-20 10:21 EDT - Added the mandatory vehicle-dynamics baseline and parity gate without changing vehicle tuning: a dedicated GitHub workflow shards the guarded authoritative determinism/replay matrix across four jobs, runs focused WRX2/BRZ/Civic Type R measurements plus high-energy collision, collision-material, replay, and Studio Sprint 2 performance checks, and exposes one stable required-gate check with a unified downloadable report. The production-path VehicleValidationHarness runs 16 instrumented cases with aids on/off, captures complete trace envelopes, consumes the existing stock performance targets as executable acceptance criteria including WRX transmission-specific ranges, and records calibration/source/uncertainty ownership. Eight compound profiles receive non-invasive production thermal lifecycle audits, desktop and external Android performance authority are kept distinct, and exact low-memory smoke tests remain the only local Termux validation path.',
    '2026-08-20 09:00 EDT - Eliminated the remaining WRX2 outside-hill collision weld in the Studio Sprint 2 square-right bend without changing tire, suspension, steering, grip, or vehicle tuning. Smooth body contacts sharing support with loaded wheels now remain kinetic scrapes even when the exposed piece is a bumper rather than an underfloor feature. The stuck detector preserves distinct manifold normals instead of averaging them into cancellation, projects reverse and steering-away intent into their feasible tangent/separating space, accepts bounded moderate smooth-terrain overlap, removes only inward velocity, and records the selected constraint set without invoking route recovery. Exact real-track outside-bend slide, multi-normal escape, supported scrape, prior apron landing, shallow wall escape, and hard glancing-wall regressions pass sequentially under 192 MB.',
    '2026-08-19 22:34 EDT - Fixed the rare WRX2 Studio Sprint 2 lawn-dart pause and center recovery when an angled hill landing straddles road, apron, and ground. Connected support families are now computed once for the complete prepared mesh during baking and transferred in typed arrays, so their identity and driveability cannot change with the vehicle query-frame bounds. Tire contact retains that family across smooth seam crossings, body manifolds cluster it once, and a bounded driveable correction failure discards only its current-substep validation correction while retaining physical velocity instead of restoring an older chassis pose. Existing catastrophic limits remain active for genuinely deep, unavailable, or non-finite terrain; sharp dihedrals, height discontinuities, non-manifold seams, curbs, corridor sides, and barriers remain hard constraints. Exact global-topology, current-substep rollback, persistent-manifold, centered landing, mirrored one-metre-offset angled landing, packed-transfer, and triangle-45278 regressions pass under 192 MB without vehicle-tuning changes.',
    '2026-08-19 13:02 EDT - Fixed the Studio Sprint 2 first-jump landing abruptly stopping the WRX2. The production path reproduced a healthy 16.8 m/s landing followed by a coupled validation correction that was incorrectly classified as catastrophic, rewound the car about 13 m, and explicitly zeroed all motion. Finite terrain contacts that exceed the coupled correction budget now discard the failed correction, atomically restore the recent coherent body/wheel pose, retain collision-resolved tangent and angular velocity, and rebuild contacts instead of route-recovering. New terrain-manifold events are independent of rebound bookkeeping, bounded, generation-aware, worker-safe, and apply the existing panel damage once for the actual recovered hill strike. Exact moving-landing, recorded triangle 45278, manifold ownership, protocol, bridge, and damage-deduplication tests pass under the 192 MB Termux limit without changing vehicle tuning.',
    '2026-08-18 22:30 EDT - Eliminated the WRX2 bounce after the third Studio Sprint 2 hill without changing authored handling or suspension/tire coefficients. Unsupported wheels now continue a bounded implicit unsprung spring/damper solve instead of freezing a loaded state, while the total-vehicle chassis receives only the external tire-support force. The coupled vertical solve is incident-gated with deterministic settle hysteresis, preserving established flat-road tire-load behavior while retaining physical landing support. Collision contact rebuilds preserve wheel coordinates but recompute tire force from the corrected pose and closing velocity, preventing static-load fallback during a landing. Static reset convergence now requires two consecutive production contact fixed-point passes, and contact patches retain their exact terrain sample height, normal, and query position so immutable holds validate terrain against terrain rather than tire deflection. Exact asphalt/dirt handling, stock dirt wheelspin, first-jump, third-trough, bumpy reset-hold, and incline reset/wake regressions pass sequentially under the 192 MB Termux limit.',
    '2026-08-18 15:56 EDT - Tested the stationary-on-bumps hypothesis with the real WRX2 configuration, ContactPatchTireModel, 360 Hz tire path, multi-sample footprints, and a packed 512-triangle road whose four wheel regions differ by more than 15 mm in height and carry distinct normals. The converged immutable hold remains bit-exact for five seconds with zero body, angular, unsprung, compression, and damper velocity; after removing the hold, the ordinary dynamic solver also remains below 2 mm height drift and 0.03 m/s or rad/s body/wheel motion for another five seconds without impact, recovery, or contact-validity changes. Fixed the flat-terrain symmetry incident trigger so legitimate asymmetric loads on bumpy non-coplanar support are not misclassified as a flat-road suspension failure.',
    '2026-08-18 15:44 EDT - Restored visible, stable race-car reset behavior without retuning physics: the immutable stationary hold had thrown away the two valid support confirmations already produced by the converged static iteration and mandatory final contact rebuild, so the first intentional post-reset command appeared ignored. Grounded converged resets now retain those confirmations while still requiring verified support, allowing the next fixed step to perform the existing zero-throttle wake transition. A production Studio Sprint 2 lifecycle regression drives the real delayed reset command from an off-road, inverted, moving WRX2 and proves it visibly returns to packed road geometry on flat, maximum-uphill, and downhill sections, retains at least three-wheel support, and remains position/orientation exact with zero chassis and unsprung velocity for five seconds without impact or route recovery.',
    '2026-08-18 14:48 EDT - Corrected WRX2 left/right wheel alignment without retuning suspension or tires: documented the chassis +X-right convention where negative axle camber leans both wheel tops inward and positive toe-in points both wheels toward the centreline, then introduced one shared axle-to-wheel sign resolver used by suspension geometry, tire contact, and canonical render fallback. Static camber, camber gain, authored toe, and bump steer now mirror on right wheels; physical Ackermann steering remains a separate angle and is no longer serialized as toe-combined steering that the renderer would add toe to twice. Camber thrust consumes the signed physical wheel camber. Exact WRX2 tests verify authored alignment signs, renderer/physics agreement, independent Ackermann, and paired centerline-mirrored zero-steer behavior while settled, coasting, accelerating, braking, and holding 30/60 mph, including lateral/yaw bias, axle loads, wheel-hop symmetry, and mirrored tire forces.',
    '2026-08-18 14:39 EDT - Eliminated stationary-reset wheel oscillation without changing WRX2 tuning: every converged reset now creates a deeply immutable StaticVehicleSupportState containing the body, four suspensions, loads, hubs, mounts, contact planes/triangles, footprint data, validity, terrain revision, and reset generation. Parked steps project that exact transaction with zero wheel dynamics instead of running and copying the ordinary tire solver; lightweight terrain/revision/penetration validation schedules an atomic fresh-frame static rebuild when support genuinely changes, while wake restores the immutable transaction, suppresses throttle for the transition step, and uses a 0.25 mm continuous-plane target deadband. Static equilibrium moment correction now transforms world residuals into body axes, removing yaw-dependent left/right support bias. The real WRX2 packed-terrain regression passes both coplanar diagonal splits at 0/90/180/270 degrees and 120/240/360 Hz through five parked seconds and a 20% throttle wake; exact hold, wake, and mutable sample-ownership tests also pass under 192 MB.',
    '2026-08-18 13:22 EDT - Replaced dense body/static probe constraints with bounded persistent manifolds while retaining the full candidate and CCD detection pass: contacts are clustered by collider/surface, physical feature, connected compound piece, and normal direction, then reduced to the deepest and tangent-extreme representatives with at most four constraints per cluster. Restitution is calculated once from the new cluster pre-impact normal velocity and suppressed for preceding-step persistence, resting/slow contact, and suspension-supported underbody contact; friction now accumulates against the cluster representatives normal impulse rather than probe count. Static CCD detects recurring zero-time manifold signatures, removes only inward velocity, preserves tangent travel, and terminates the remainder cleanly instead of replaying sixteen impacts. Multi-normal static overlap uses bounded minimum-translation/minimum-rotation constraint projection instead of chasing one deepest normal, and a deterministic shallow-contact stuck detector schedules a coherent 2 mm separating rebuild under reverse/steering input without route recovery. Focused dense-face, low-speed bumper, head-on/glancing wall, persistent reverse, wall/floor corner, tunnelling, and exact 300 mph robustness checks pass.',
    '2026-08-18 13:07 EDT - Made each collision substep commit one coherent chassis, suspension, wheel, and tread-contact transaction without changing handling: body or static correction above 1 mm or 0.05 degrees invalidates the initial tire result, algebraically rebuilds all four suspension coordinates, axes, hubs, footprints, loads, forces, support validity, and tire contacts from the corrected pose, then revalidates collision for at most three coupled passes against the same prepared chassis-step query frame. Every committed body, suspension, and contact record carries one contactTransactionGeneration; the former compression-only projection repair is removed. Transaction telemetry separates kinetic and mechanical energy around collision, correction, rebuild, and final commit, while non-swept cumulative correction above 6 cm is classified as catastrophic solver failure instead of silently translating a live vehicle. A focused correction regression verifies complete wheel rebuilding, generation coherence, energy-neutral pose correction, and no gameplay reset.',
    '2026-08-18 12:38 EDT - Replaced the post-crash dt=0 dynamic tire loop with an explicit deterministic static vehicle-support solve using the real WRX2 suspension geometry, tire stiffness, bump/hard stops, body clearance, and prepared terrain. Each candidate now rebuilds algebraic wheel compression from its current body pose, balances complete world force and CG moment residuals through damped heave/pitch/roll corrections, and performs a final full contact rebuild before commit; failed candidates are rejected in favor of backward route recovery candidates, with an explicit stopped hard failure if none converge. Reset holds are created only from converged ground support, accept stable three- or two-wheel support, bound contact confirmation time, and never suppress throttle indefinitely. A bounded incident record retains crash/request/installed poses, every equilibrium iteration, residuals, wheel state, and the first 60 fixed steps; exact flat, 10%/20% slope, bank, crest, three-wheel, impact/rollover/jump, and recorded Studio Sprint 2 crash regressions use the real ContactPatchTireModel under the Termux memory cap.',
    '2026-08-18 10:58 EDT - Fixed route-center reset unexpectedly returning from race playtest to the level editor: the completed authoritative reset transaction was scoped inside its try block, then referenced outside it, raising a ReferenceError that the race safety handler correctly treated as a simulation failure and used to tear down playtest. The reset result now remains in scope for atomic render-state installation; an exact regression verifies playtest stays running, the same authoritative runner remains active, and its yaw matches the track pose through two parked seconds and staged wake.',
    '2026-08-18 10:29 EDT - Eliminated reset-to-driving suspension and collision energy discontinuities without retuning vehicle physics: authoritative reset now runs a deterministic bounded static-equilibrium loop over contact geometry, suspension/tire compression, wheel loads, body height, support normal, bump state, and underbody clearance, with explicit convergence/failure diagnostics. The settled state clears every velocity, slip, queued impulse, impact, and recovery source; StationaryResetHold retains complete valid contacts and refreshes them when terrain changes. Wake now requires two consecutive valid contact confirmations, releases the pose constraint on a zero-throttle transition step, then preserves the same springs, loads, and patches for powered integration. A bounded first-60-step record captures generation, body/suspension motion, loads, impulses, corrections, energy, events, and presentation-source labels, while worker reset acknowledgements carry the matching equilibrium result. Exact flat, 10%/20% slope, uneven, post-crash, rollover, and jump reset timelines pass with no held drift, impact, recovery, or load discontinuity.',
    '2026-08-18 08:46 EDT - Made authoritative vehicle resets atomic full-body-and-wheel presentation transactions without changing physics tuning: every reset now advances one vehicleResetGeneration shared by physics state, canonical VehicleRenderState, all four wheel records, worker snapshots, provisional presentation, debug rigs, contact annotations, and reset acknowledgement. Inline reset installs the returned canonical state immediately; worker reset retains a coherent four-wheel provisional state, rejects older generations, and installs a complete compact reset snapshot before clearing pending reset state. Missing or unsupported contacts no longer remove wheel geometry, and Physics Vehicle Rig always draws four finite attached cylinders/hubs/axes with green supported, yellow proximity, red unsupported, or grey terrain-unavailable state. Focused authoritative reset, VehicleRenderState, protocol, delayed snapshot ordering, worker acknowledgement, and bridge transaction tests pass under the Termux memory cap.',
    '2026-08-17 23:19 EDT - Hardened VehicleDynamicsWorker presentation against slow render and debug frames without changing physics: SharedArrayBuffer snapshot slots now use atomic publication sequence counters and latest-wins overwrite semantics, while the render client rejects overtaken or torn slot notifications and retains a bounded four-snapshot ordered history. Presentation timing uses a smoothed measured worker interval, caps coherent body/angular-velocity extrapolation at 33 ms, holds the complete reconstructed vehicle after that cap, and follows angular velocity through quaternion sign changes and rotations beyond 180 degrees. Delivery telemetry now includes latest and displayed sequences, age, interval, drops, overwrites, interpolation delay, extrapolation duration, and buffer starvation; focused 16/33/100/250 ms stall regressions cover ring wraparound, bounded storage, attached wheels, and forward rotation.',
    '2026-08-17 23:14 EDT - Finished worker-authoritative Track State debug synchronization and camera-safe Physics Surface compositing: bounded 10 Hz deltas now carry step, visual revision, event sequence, dirty atlas tiles, and compact visual cells, with atomic cache replacement at migration, worker fallback, reset, and route recovery. Debug lines and triangles transform to camera space, reject or clip against the near plane before positive-depth projection, then clip to the playtest viewport; mobile rendering keeps camera-region distance/triangle/collider budgets and no longer draws a complete terrain wireframe. The compositor now draws Track State colours, terrain/contact lines, the transparent Three.js physics rig pass, then screen-space legend/telemetry, while the HUD separately reports sync, atlas, culling, clipping, projection, path, and canvas p95 costs.',
    '2026-08-17 23:03 EDT - Completed the canonical VehicleRenderState boundary and restored a true Three.js physics vehicle rig without changing handling: render-thread, worker, player, AI, camera, and debug consumers now share body-local hubs, mounts, suspension axes, compression, physical steering, wrapped spin, camber, toe, contact flags, and debug world contacts through worker protocol v4. Physics Surface and Physics Vehicle Rig modes hide the authored sprite and render the compound collider, four wheel cylinders, mounts, axes, hubs, tread contacts, normals, CG, and colored body axes under the authoritative body quaternion rather than billboarding toward the camera. Focused hill, bank, compression, collision correction, CCD rollback, recovery, spin-wrap, protocol, bridge, and sub-centimeter hill-handoff regressions pass under the Termux memory cap.',
    '2026-08-17 22:39 EDT - Restored the inline race-feel diagnostic boundary after canonical VehicleRenderState adoption: render-facing vehicle3d wheels remain schema-identical to worker snapshots, while active render-thread physics keeps its richer contact diagnostics in the dedicated wheelContacts3d compatibility channel. Authoritative physics consumers again prefer the live non-dormant runner, preserving friction-circle and load-sensitivity reporting without changing tire forces or grip; the exact 1200 HP AWD and AWD/RWD/FWD dirt regressions pass.',
    '2026-08-17 20:37 EDT - Synchronized worker-owned Dynamic Track State presentation through bounded, revisioned visual-cell deltas at the 10 Hz Track State boundary, so migration no longer leaves the render thread displaying its dormant dirt, snow, water, or rubber state. Physics Surface debugging now clips world lines and polygons against the camera near plane before projection, clips drawing to the playtest viewport, rejects behind-camera and non-finite geometry, and renders world surface, contacts, vehicle, then screen-space legend in explicit layers. Mobile debug rendering uses camera-region caches, a 120 m distance limit, frustum culling, bounded triangles/colliders, batched body edges, and reusable atlas/canvas pixel storage; the performance HUD reports separate atlas, culling, projection, path, and canvas p95 costs.',
    '2026-08-17 17:05 EDT - Unified render-thread and worker vehicle presentation behind one versioned VehicleRenderState built only after the authoritative fixed step completes collision correction and recovery: body pose and motion now carry four body-local hubs, suspension mounts/axes, compression, physical steering, continuous wheel spin, contact/load flags, and debug-only world contact geometry through the same schema. Interpolation delays presentation behind a four-snapshot history, reconstructs wheel world poses from the interpolated chassis instead of blending independent world wheels, preserves spin direction across angle wrapping, and caps optional velocity extrapolation at 33 ms. Shared-buffer latest-state delivery keeps publishing through render stalls, with a bounded transferable fallback; handoff marks old runners dormant and exposes snapshot age/interval/drop, interpolation/extrapolation, body-angle, and per-wheel local-offset diagnostics. Automatic worker migration is temporarily blocked on mobile unless explicitly forced for debugging.',
    '2026-08-17 14:39 EDT - Revalidated and activated the dedicated VehicleDynamicsRunner worker boundary without using it to mask slow physics: normal races now first collect a live single-thread qualification window, and migrate automatically only when measured throughput exceeds 120 steps/s, p95 stays within the 8.33 ms fixed-step budget, and backlog never grows; missing or failing evidence retains render-thread authority, while forced development activation also fails closed without an explicit passing qualification. The worker owns player/active-AI clocks, collision, tire/suspension state, replay inputs, packed terrain, and deterministic Track State mutation; render exchange remains bounded to compact transferable control/environment/reset buffers and two recycled 548-byte authoritative snapshots with interpolation and independent worker/render p50/p95/p99 metrics. The current post-rollover Android capture measures 338.59 steps/s with 2.18/5.45/8.55 ms step p50/p95/p99 and zero backlog; ownership/protocol/migration tests and the isolated 80-collider responsiveness run sustain 120 Hz with zero terminal backlog.',
    '2026-08-13 13:08 EDT - Reverted the premature default vehicle-worker rollout after live play exposed the exact presentation regressions its opt-in gate was intended to prevent: flipped cars could display wheel snapshots that did not rotate coherently with the body, and asynchronous reset presentation could reintroduce a visible jump. Normal races again keep the proven render-thread authority that publishes chassis and all four authoritative hubs in one synchronization boundary; the worker remains available only through explicit forced testing until equivalent live crash/reset parity is demonstrated. The independent 100 ms Track State workload cap and stale-input reset fix remain active, and default-authority, explicit worker, inverted-hub, reset, and migration regressions pass.',
    '2026-08-13 13:01 EDT - Reproduced and fixed the WRX2 / Studio Sprint 2 post-crash reset corruption and late-race hitching with the exact saved car and 56,448-triangle race: a six-impact first-hill crash left a full-throttle render sample 0.2 nanoseconds beyond the fixed-step reset timestamp, so the first zero-input frame interpolated toward stale crash throttle, released incline parking, and restarted the body/suspension collision oscillator. Authoritative reset now discards all reset-time/future controls before inserting its neutral sample, retains only true thermal/wear/damage tire state instead of crash-frame hub/contact geometry, ignores zero-magnitude collision impulses, and keeps parking through any verified reset-pose recovery. Dynamic Track State background evolution is capped at 64 exact-on-access cells per 100 ms boundary, cutting the measured periodic surcharge from 4.3 ms to 1.6 ms. The exact 100-second render-authority capture holds 408 cells/713 events with a 16.9 ms final-window p95 instead of progressively degrading; exact crash/reset, passive jump, incline, maximum-grade, Track State, worker reset/protocol, and migration regressions pass.',
    '2026-08-12 20:09 EDT - Fixed the remaining one-wheel offset visible immediately after a worker-owned hill reset: RaceEditor moved route/body fields and submitted the asynchronous worker reset while the previous worker presentation snapshot stayed visible until a later update, so Physics Debug could briefly combine the reset context with old wheel geometry. Reset submission now immediately rigid-transforms the complete displayed chassis, four hubs, mounts, axes, contacts, and normals into the new pose and clears the stale presentation; the worker contact rebuild replaces that provisional assembly atomically. A body-local offset regression proves no individual wheel can shift before acceleration, while the exact Studio Sprint 2 jump and six-second maximum-grade launch remain stable.',
    '2026-08-12 19:22 EDT - Removed the hacky post-integration low-speed chassis/wheel velocity scaling that made WRX2 road motion feel disconnected and could increase driving bounce. The underlying stiff tire/unsprung oscillator now dissipates energy inside its force solve through a smooth amplitude-sensitive damping curve: ordinary and hard-impact response retains the authored 1,750 Ns/m tire damping, while only the small-amplitude wheel-hop mode approaches its required damping continuously, with no timer, state threshold, or direct velocity rewrite. Exact first-jump impact behavior, six-second maximum-grade acceleration/braking, 5–20% terrain, rollover hub coherence, worker parity, and suspension-frequency regressions all pass.',
    '2026-08-12 18:19 EDT - Fixed the visible body/wheel disconnect during drift, impacts, and inversion: render-thread synchronization had updated the authoritative chassis every step without copying its four current wheel hubs, mounts, or suspension axes, while the renderer ignored available non-worker hubs and rebuilt contacting wheel centers from ground contact plus surface normal. All authority modes now copy one coherent chassis/wheel snapshot and render the authoritative hub directly, with contact reconstruction retained only for legacy states lacking hub data. Drift/inversion, two-frame 180-degree rollover, worker snapshot, rigid-body, suspension, and exact Studio Sprint 2 regressions verify wheels remain attached without changing physics forces.',
    '2026-08-12 17:29 EDT - Corrected automatic gearing around WRX2 resets and low-speed hill recovery: every automatic route-center reset now selects first gear consistently in RaceEditor, the authoritative runner, and rebuilt powertrain target state instead of retaining the pre-reset high gear, while automatic coasting/downshift logic can continue below 0.5 m/s until first rather than becoming stranded in second or higher at rest. Brake-to-reverse behavior remains intentional and unchanged; focused regressions cover reset from fifth to first, fifth-to-fourth braking, and third-to-first coasting at rest.',
    '2026-08-12 16:46 EDT - Fixed the WRX2 suspension bounce that returned two to three seconds after accelerating from a Studio Sprint 2 maximum-grade respawn: the real RaceEditor 60 FPS path at 35% throttle on the 12.23-degree 220 m grade now runs for six seconds and separately checks sustained acceleration plus braking-to-rest. The expired temporary launch window reproduced renewed 0.114 rad/s rocking; it has been removed and replaced with speed-faded damping of the physically supported chassis pitch/roll and unsprung modes below 8 m/s, keeping all wheels supported during acceleration and settling after braking without changing airborne or higher-speed suspension behavior.',
    '2026-08-12 09:39 EDT - Fixed the remaining WRX2 respawn rocking on Studio Sprint 2 maximum grades: an exact-route scan found the 220 m reset point at 12.23 degrees, where a 6% analog trigger-noise sample previously released parking and reproduced 0.096 rad/s body rocking, 0.238 m/s unsprung motion, and 4.11 m/s downhill drift after six seconds. Reset parking now ignores analog throttle noise through 15% while intentional input releases immediately; exact 4-degree released-settle and 12.23-degree noise-held unit regressions cover both behaviors without changing driving suspension calibration.',
    '2026-08-11 15:42 EDT - Fixed the remaining WRX2 reset oscillation on inclined Studio Sprint 2 terrain: the low-speed suspension-mode detector now recognizes the bounded wheel, heave, pitch, and roll motion produced after an incline-aligned reset wakes, then settles chassis and unsprung velocities together after a sustained quiet-input window without changing normal driving suspension rates. A deterministic exact-car/exact-track unit regression reproduces the prior five-second 0.050 rad/s body rocking and 0.243 m/s wheel motion at the 110 m incline before verifying no late body rocking, wheel oscillation, or contact chatter.',
    '2026-08-11 15:34 EDT - Stopped WRX2 suspension motion from persisting after hard impacts and route-center resets without changing its springs, dampers, anti-roll rates, travel, or tire grip: reset hold now snapshots and restores all four equilibrium suspension/contact states instead of advancing hidden wheel oscillators, temporary support changes cannot release a parked reset, low-energy near-stationary heave/pitch/roll and unsprung motion settle atomically, explicit attitude damping is applied in body rather than world axes, and the exact Studio Sprint 2 first-jump regression now injects stale crash impulses before proving three seconds of motionless post-impact reset.',
    '2026-08-10 19:56 EDT - Removed the remaining late-race Dynamic Track State checkpoint spike while preserving snapshot version 1 and exact legacy checksum bytes: automatic checkpoints now pre-copy cells with mutation invalidation, freeze only at deterministic advance boundaries, capture later mutations through copy-on-write, assemble canonical cell arrays in bounded slices, and feed the existing FNV checksum through a resumable canonical JSON stream instead of cloning, canonicalizing, stringifying, and hashing the entire state in one frame. The 8,192-event limit is now a soft cap until a checkpoint commits, runtime diagnostics expose checkpoint phase/backlog/hash progress/overage/slice cost, weather transitions persistently wake every historical cell across bounded steps, and weather history prunes only through the oldest captured cell update. Exact hashing, soft-cap completion, weather wake, replay, sync, render-partition, hitch, restore, and one-hour 20-car regressions cover the new path.',
    '2026-08-10 18:30 EDT - Removed the recurring Dynamic Track State weather hitch without changing its 100 ms numerical integration or snapshot/checksum format: dry tire contacts no longer create three empty neighbor cells, deterministic environmental-active queues retire settled cells instead of rescanning every historical sample, conservative water flow reuses persistent sorted source/delta/key buffers, and bounded per-frame maintenance slices rebuild derived activity outside physics commits. Runtime diagnostics now expose total versus environmental-active cells, receiver allocations, flow-buffer high-water, and prepared-cell counts; focused determinism, render-partition, restore, sparse-world, and allocation regressions cover the change.',
    '2026-08-10 17:30 EDT - Fixed the worker-era body/wheel disconnect regression and gated automatic migration until browser crash parity is proven: normal races again keep render-thread vehicle authority by default, while explicit forced-worker testing now uses a versioned coherent presentation snapshot with body pose and motion, authoritative wheel hubs, suspension/contact geometry, loads, temperatures, gear, and RPM. Rolled and inverted wheels no longer derive their centers from contact point plus world-up radius; rendering, race compatibility consumers, AI, and Physics Debug select the same worker presentation state without mutating or reading the dormant runner. Focused rollover, bridge, protocol, migration, and authority regressions cover the corrected handoff.',
    '2026-08-10 17:03 EDT - Fixed the passive post-jump energy leak and moved normal race authority off the render thread without lowering fidelity: body manifolds now use accumulated projected normal and friction constraints so restitution is not reapplied on every solver iteration, suspension bump and droop stops discard velocity directed farther into the hard limit, and the exact zero-input Studio Sprint2 / WRX2 landing drops from eight repeated impacts to two with every impact losing energy. Module-worker authority now defaults to automatic, pre-copies the packed race surface during countdown, uses a drift-corrected 120 Hz clock, falls back cleanly if initialization fails, and caches expensive Physics Performance summaries. The current Android 60 FPS capture measures 6.90 ms fixed-step p95, about 312 steps/s, and zero backlog; 67 focused contact, landing, worker, protocol, and accounting tests pass.',
    '2026-08-10 15:43 EDT - Fixed Select-hold race resets so the authoritative car remains parked at its validated route-center pose until meaningful forward or reverse drive input arrives: the deterministic runner now holds chassis and wheel motion while continuing contact evaluation, releases for drive, collision, recovery, or lost support, preserves the state through snapshots and replay, and carries the flag through the compact worker reset command. Focused sync-reset, worker authority, and protocol regressions cover idle holding, steering/brake/handbrake non-release, reverse wake-up, snapshot restoration, and transfer-buffer parity.',
    '2026-08-09 20:20 EDT - Made designated VehicleDynamicsRunner worker qualification fail closed: the performance runner now requires a stable reference-machine ID when marking a capture designated and offers an enforcement mode that still writes diagnostics but exits unsuccessfully unless measured fixed-step p95, throughput, and backlog all pass. Portable captures and incomplete designation attempts are verified rejection paths; the 44-test focused suite remains green, while activation still awaits the external controlled-machine artifact.',
    '2026-08-09 20:18 EDT - Reduced qualification observer effect without weakening the physics workload: fixed-step cost records now retain exact elapsed time and backlog while full subsystem timings and counters remain on frame records, avoiding duplicate per-step diagnostic graphs. The exact Studio Sprint2 checksum and zero backlog remain unchanged; the latest full local Android run measured 245.49 steps/s and 8.429 ms p95 against the 8.333 ms budget, so the worker gate remains closed. The focused worker and performance suite passes 44 tests.',
    '2026-08-09 20:16 EDT - Hardened the staged VehicleDynamicsRunner worker qualification evidence: designated reports must contain measured fixed-step p95 samples and can no longer qualify from the legacy render-frame-divided estimate; performance regressions now validate the realtime 120 Hz and high-fidelity 360 Hz captures as separate deterministic contracts instead of making false before/after reduction claims across incomparable workloads. The combined worker, parity, collision, metrics, and performance suite passes 43 focused tests; no new designated-reference-machine artifact is present, so activation remains gated.',
    '2026-08-09 15:10 EDT - Closed mutable-environment parity for the staged VehicleDynamicsRunner worker: a 96-byte transferable update carries live weather forcing plus player aero, powertrain, brake, and tire damage without terrain or telemetry; the worker evaluates deterministic gusts at its own fixed-step time, applies weather to worker-owned Track State, derives live wake sources from the previous authoritative states of player and active AI, isolates each AI environment while sharing immutable packed terrain, and advances the render event sequence for authoritative collision impacts. An exact 120-step regression now matches complete runner state across a mid-run storm and damage transition, and the focused worker/ownership suite passes 39 tests.',
    '2026-08-09 15:02 EDT - Staged the dedicated VehicleDynamicsRunner worker migration behind a mandatory designated-host single-thread qualification gate: the module worker owns its 120 Hz clock, player and dynamically active AI runners, live wake sources, collision world, replay input timelines, tire and suspension state, and deterministic Track State mutations; handoff waits until live Track State exists; one-time packed terrain and static-collider definitions transfer into worker-owned indexes; 64-byte control buffers and 184-byte render snapshots avoid telemetry and geometry churn; presentation interpolates only the newest two snapshots; wheel spin advances at authoritative fixed-step boundaries; recycled buffers bound allocation; and cached live Physics Performance reports independent worker/render p50/p95/p99 plus backlog without sorting full sample windows every render frame. The 80-collider worker stress run explicitly sustains at least 120 authoritative steps per real second, drains scheduler backlog to zero, and keeps the render heartbeat responsive. The acceptance gate consumes actual fixed-step samples; dry Track State flow skips needless graph construction and nested cost timers reuse allocation-free tokens with exact checksums preserved. Post-optimization local Android captures reached 8.37 ms p95 and 253.99 steps/s, but a thermally noisy repeat measured 13.18 ms, so worker activation remains intentionally disabled pending a controlled passing designated-reference-machine report.',
    '2026-08-07 08:51 EDT - Replaced render-frame road-edge correction with authoritative fixed-step static-collider CCD: a cached deterministic broadphase now prepares planes, oriented boxes, convex hulls, and triangle meshes for road walls, barriers, buildings, scenery, and test obstacles; the compound vehicle sweeps translation and rotation to the earliest TOI, expands simultaneous face contacts into an ordered manifold, applies friction and restitution at physical points, uses position-only split correction, and resweeps the remaining substep without queuing or resetting; solid scenery damage now follows the same fixed-step contact history; Physics Performance exposes static candidates, narrowphase tests, contacts, and CCD cost; and the complete exact-134.112-m/s suite passes all 30 floor/wall render-rate, 120/240/360 Hz, and 250 ms hitch matrices with zero tunnelling or gameplay recovery.',
    '2026-08-06 16:03 EDT - Added full-runtime WRX2 high-energy collision regressions without changing collision behavior: exact 300 mph (134.112 m/s) plus 30, 60, and 100 m/s impacts now exercise the real VehicleDynamicsRunner, ContactPatchTireModel, compound body, wheels, suspension, prepared-surface triangles, and normal Race surface-query path across six floor geometries, six wall approaches, four wall thicknesses, five render rates, 120/240/360 Hz contact rates, and a 250 ms pre-impact render hitch; assertions cover swept TOI, penetration, complete obstacle crossing, finite state and damage, catastrophic recovery, route resets, energy, and replay checksums. All 24 floor catalog cases and all 24 high-energy floor matrix checks pass; the deliberately red baseline exposes 72 of 96 canonical wall cases plus the 45-degree and spinning 0.05 m wall matrices as current deep-penetration/catastrophic-recovery failures, preserving the defects for the subsequent collision fix.',
    '2026-08-06 14:39 EDT - Finished the production terrain-query optimization audit without reducing physics fidelity: adaptive body-support entries now return to reusable pools instead of being deleted and recreated, prepared body contacts are built in allocation-light scalar loops, lower-hull CCD checks exact local triangle continuity before activating the full compound envelope, and wheel-cylinder height/sweep work runs only for actual discontinuities, impending support loss, or full-bump geometry; granular counters now separate support-entry, batch-target, point-buffer, and buffer-growth allocations; and the regenerated exact Studio Sprint2 / WRX2 acceptance report preserves all five locked checksums with zero backlog, out-of-frame queries, or recovery while reducing full geometry calls by 98.9-99.0%, prepared-triangle visits by 91.5-92.3%, and temporary objects by 85.5-87.7% versus the committed baseline.',
    '2026-08-06 13:51 EDT - Replaced repeated authoritative terrain work with one revision-aware PhysicsTerrainQueryFrame per 360 Hz vehicle-contact substep: wheel centers, true packed-batch footprints, iterative tread projection, body broadphase/support/CCD, wheel-cylinder activation/sweep, and penetration validation now share revision-cached local triangle indices, copy-free triangle views, typed query/result buffers, exact clipped height bounds, material/projection caches, and deterministic statistics; body collision now selects swept-AABB, lower-hull, or full adaptive compound support by clearance, attitude, and terrain continuity while wheel-cylinder CCD activates only for real discontinuity/leading-contact risks; the exact twelve-second Studio Sprint2 / WRX2 acceptance capture preserves all five locked physics checksums with zero backlog, out-of-frame queries, or recovery recalculations while reducing full geometry queries by at least 98.8%, fully accounted prepared-triangle visits by 90.6%, and practical temporary objects by 85.1% versus the committed baseline; and the report explicitly separates portable operation budgets from the designated-host 8 ms p95 measurement.',
    '2026-08-06 08:14 EDT - Separated ordinary authoritative contact stabilization from visible gameplay recovery without retuning tires, suspension, geometry, or physics rates: residual body overlap through 30 mm now remains manifold and split-position settling with only inward normal velocity removed; moderate overlap uses the current or immediately previous non-penetrating local CCD frame, preserves route distance and terrain-tangent motion, and immediately rebuilds tread, suspension, body, and sidewall contacts without entering recovery history; historical or route recovery now requires body/CG/lower-support submersion, a non-finite state, or at least 250 ms of unavailable authoritative terrain; transient terrain gaps retain the last valid local collision normal and suppress unsupported tire force; telemetry separately counts ordinary corrections, local rollbacks, catastrophic historical recovery, catastrophic route recovery, and gameplay resets; and regressions cover ten-second scrapes, persistent overlaps, bottom-out, transient terrain gaps, 100 mm TOI rollback, 400 mm submersion, non-finite state, and a thirty-second Studio Sprint 2 hill replay.',
    '2026-08-05 23:10 EDT - Added opt-in production physics cost accounting without changing solver inputs or outcomes: nested inclusive/exclusive timers now cover Race authority, environment, wheel and footprint queries, iterative tire contact, route and baked sampling, body broadphase/support/sweep/manifold, wheel-cylinder activation/triangle/height sweeps, penetration, recovery rebuilds, Track State, and telemetry; per-frame and per-step counters expose geometry, projection, triangle, support, CCD, recovery, backlog, and practical temporary-object volume; the Race Debug menu now includes a Physics Performance HUD with FPS, p50/p95/p99, backlog, top-five subsystems, queries, CCD rates, and recovery state; and a committed 56,448-triangle Studio Sprint 2 / WRX2 baseline runs flat road, hill, crest, loose terrain, jump, and scrape sections for twelve seconds at 30, 60, 90, 120, and 144 FPS with incident and surface debugging disabled. The baseline identifies wheel-cylinder height sweep as the largest inclusive cost, followed by penetration/body sweep work and roughly 1.5-2.0 million route/baked queries per run, with zero recoveries.',
    '2026-08-05 20:32 EDT - Added deterministic finite-width wheel-cylinder sweep collision at the authoritative 360 Hz contact boundary: every wheel now sweeps leading tread and both sidewall faces from its previous to proposed hub pose against the same prepared terrain triangles and explicit surface samples used by chassis collision; curb, step, sharp-ramp, diagonal, partial-width, and narrow-crest impacts resolve at their physical time and point through normal and friction impulses without powered sidewall traction, artificial climbing force, or body split-impulse lift; a local tangent-plane broadphase keeps ordinary smooth grades on the tire and suspension path instead of invoking the expensive collision manifold continuously; and WRX2 curb outcomes match at 5, 15, and 30 m/s across 30, 60, 90, 120, and 144 FPS.',
    '2026-08-05 18:31 EDT - Demoted penetration recovery to a non-recursive catastrophic fallback after ordinary full-bump, manifold, rollback, iterative-constraint, and split-impulse contact resolution: shallow residuals now require stalled progress across multiple complete 120 Hz chassis steps; stable incident IDs combine quantized route/world regions, prepared triangles, body features, terrain sources, and body profile; every historical or route source remains blacklisted until the car has stayed clear and travelled away; one historical retry escalates once to a verified terrain-aligned backward route search and then to a stopped hard failure; recovery removes velocity into the blocking normal, caps safe tangent speed, clears pitch/roll rate, and never invents route distance zero; and the exact Studio Sprint 2 hill now runs ten deterministic seconds at every render rate without invoking catastrophic recovery.',
    '2026-08-05 16:48 EDT - Made rising terrain physically load-bearing through full suspension bump instead of deleting wheel support: authoritative SurfaceSample records now preserve valid height, normal, region, source, triangle, query position, and invalid reasons without coercing missing terrain to sea level; wheel contact explicitly separates no terrain, droop loss, airborne proximity, ordinary support, full-bump support, sidewall geometry, wrong-side support, and body occlusion; upper overtravel clamps hub travel while tire compliance, progressive bump stops, and hard stops apply force and moment at the tread; three-pass prepared-surface projection converges wheel height and normal; and the underbody split constraint now rotates as well as translates without adding rebound energy, allowing the exact Studio Sprint 2 WRX2 hill capture to clear at 10-60 mph, every render rate, and 120/240/360 Hz without emergency recovery.',
    '2026-08-05 15:40 EDT - Replaced the flat, empty-tire Studio Sprint 2 recovery placeholder with an automatically captured five-second authoritative physics incident: a deterministic fixed-step recorder now retains two seconds of control, chassis, wheel, suspension, tread-validity, body-contact, exact tire/body surface-query, prepared-triangle, route, and recovery history; exports compact checksummed JSON with the saved race and WRX2 identities plus the exact swept prepared-world triangles; and a full ContactPatchTireModel replay at 30, 60, 90, 120, and 144 FPS reproduces the current 275-279 mm front compression request against 150 mm travel, four-wheel reach loss, body-below-terrain recovery, and repeated recovery region. The no-failure acceptance remains explicitly marked expected-failing for the subsequent physics-fix milestone.',
    '2026-08-05 10:17 EDT - Fixed the Studio Sprint 2 body-dip, distant-reset, and hitch-driven frame-collapse regressions without retuning the WRX2: body collision now rolls every ordinary contact back to the latest non-penetrating swept pose before publishing it; emergency recovery selects only recent, reachable, verified poses from a bounded deterministic path history and otherwise projects the failed world position onto the nearby route instead of falling back to race start; Race caps each render frame to eight authoritative catch-up steps while preserving the remaining deterministic backlog; tire centers share the footprint terrain batch; adaptive compound refinement is explicitly bounded; and Physics Surface debug streams a camera-local terrain neighborhood instead of rendering all 56,448 triangles twice.',
    '2026-08-05 00:28 EDT - Finished atomic authoritative collision recovery and the Studio Sprint 2 terrain regression boundary: emergency depenetration now discards the failed manifold, suspension correction, body contacts, and sidewall contacts before restoring and immediately rebuilding orientation, velocity semantics, suspension geometry, wheel kinematics, tread validity, and clean compound contacts; repeated safe-state failures select older verified path states and escalate directly to local route recovery when no safe rewind exists; custom convex bodies now contribute interpolated edge and face support, prepared varying terrain tiles adaptively refine compound support without increasing flat-terrain cost, and tread support revalidates the complete suspension-mount-to-contact path after final hub compression; a source-hashed serialized Studio Sprint 2 fixture now locks recovery neighborhoods, baked-versus-analytical heights, penetration tolerance, and exact 30/60/90/120/144 FPS outcomes.',
    '2026-08-04 17:34 EDT - Calibrated the complete WRX2 controller-to-rack path for dirt response: removed the compounded gamepad target-plus-wheel filtering in favor of one data-driven response stage with visible first-frame motion, approximately 100 ms half response, and approximately 330 ms ninety-percent response at 30 mph; retained progressive digital steering and direct simulation-wheel input; carried intent, target, filtered output, rack limits, independent wheel angles, front loads, grip, utilization, slip, lateral force, aquaplaning support, yaw, body slip, turn radius, and throttle friction use through replayable fixed-step telemetry with explicit failure classification; and changed the browser feel fixture to drive the real gamepad-axis path instead of assigning both internal steering states.',
    '2026-08-04 16:44 EDT - Replaced the generic sedan probe cage with saved, replayable compound Physics Body profiles for car, SUV, pickup, and custom vehicles: authoritative terrain collision now samples solid lower-body, hood, cabin, trunk, cab, bed, or editor-authored pieces through dense deterministic face/edge/corner support features and a conservative broadphase; wheel cylinders submit non-powered sidewall collision separately from tread propulsion and physical suspension reach; WRX2 carries explicit production body dimensions while retaining its calibrated CG and inertia; legacy road cars migrate safely by vehicle class; Car Editor exposes preset, dimensions, clearance, overhangs, profile measurements, CG, friction, restitution, reset, and custom-box controls; and Race Physics Surface draws the compound pieces, wheel hubs, suspension axes, tread points, body/sidewall contacts, normals, penetration, broadphase, and invalid tread-contact reasons.',
    '2026-08-04 14:40 EDT - Hardened authoritative terrain contact against submersion and wrong-side tire support: every wheel now separates geometric proximity from valid tread support using physical suspension reach, support-axis alignment, tread-normal compatibility, and body occlusion, so inverted or side-resting cars can spin unsupported wheels without tire propulsion; chassis body probes sweep translation and rotation to the earliest terrain crossing before resolving the remaining 360 Hz substep; strict post-solve penetration checks retain a replayable last non-penetrating pose and deterministically recover stalled, deeply submerged, invalid-envelope, or fully buried states with bounded velocity and explicit telemetry; and fixed-step diagnostics compare baked and physics terrain heights beneath CG, hull, and wheel samples with discrepancies over two centimeters flagged without affecting simulation state.',
    '2026-08-04 08:06 EDT - Validated physical jump takeoff and airborne attitude without auto-leveling: the authoritative 360 Hz runner now records front/rear wheel release times, each axle\'s preceding suspension impulse, underbody crest contacts, final-contact pitch rate, full in-flight pitch history, and landing quaternion; wheel angular acceleration applies an equal-and-opposite inertia-derived impulse to the chassis for airborne throttle and braking while steering contributes no unsupported yaw moment; and replayable Studio Sprint 2 crest fixtures at 40, 60, and 80 mph remain exact across 30, 60, 90, 120, and 144 FPS while clearing the underbody and preserving torque-free attitude.',
    '2026-08-04 07:30 EDT - Unified authoritative impact integration at the 360 Hz contact boundary: every tire, suspension, aerodynamic, gravity, and angular impulse now advances one temporary chassis state before body contacts solve against that same updated pose; body penetration uses bounded split positional correction with no rebound velocity, while physical closing speed alone drives restitution and friction; tire and suspension support are no longer double-applied at the 120 Hz public boundary; and deterministic impact telemetry records kinetic energy, per-wheel suspension and vertical-tire impulse, body normal/friction/restitution contributions, zero penetration-bias impulse, positional correction, and successive rebound apexes across flat, pitched, one-wheel, nose, side, and Studio Sprint 2 jump fixtures.',
    '2026-08-03 19:50 EDT - Corrected WRX2 loose-surface steering and authoritative handbrake control: Sport and Accessible retain speed-, contact-, and aquaplaning-safe rack limits without deleting steering from current grip or friction-circle utilization, fixed-step telemetry exposes requested/permitted/actual rack and front contact state, replayable double-tap R pulses now use one deterministic 360 ms command for physics and visuals, and handbrake operation cuts combustion torque, opens AWD center coupling, suppresses TC/ESC through rear-slip recovery, and leaves rear mechanical lock outside ABS without adding yaw impulses.',
    '2026-08-03 18:09 EDT - Added active collidable doodads to the Race Physics Surface debug view as translucent terrain-conformed collision cylinders built from each doodad\'s authoritative hitbox width and height; removed and flattened doodads are excluded so the overlay shows the collision volumes the car can currently hit without changing simulation state.',
    '2026-08-03 16:11 EDT - Completed final authoritative vehicle-interaction hardening: road-edge impacts now submit deterministic contact geometry to VehicleDynamicsRunner, which resolves authoritative world-velocity impulses, friction, penetration correction, application-point moments, and replay history without external pose mutation; Sport and Accessible rack limits now come from supported front contact loads, local friction, tire utilization, aquaplaning, speed, and contact count while Simulation remains direct; yaw stability is one capacity-aware understeer, oversteer, and countersteer ESC brake controller with no competing body-yaw moment; physical sleep requires balanced force and moment plus sufficient static friction and cannot hold a steep low-grip slope; automatic forward shifts use fixed-step RPM, driven-wheel speed, pedals, projected ratios, and hysteresis; and physics damage variation is deterministic by race, vehicle, event, and sequence.',
    '2026-08-03 14:16 EDT - Removed remaining vehicle-authority leaks: legacy brakeBalance now maps exactly into the unified per-wheel brake pipeline, persistent wheel-specific brake damage and stability demand are applied before ABS and grip limiting, disabling stability suppresses every selective brake and body-moment intervention, normal tire wear is owned only by fixed-step accumulated tire work, route progress follows authoritative world velocity along the road during large slides, controller return uses front contact-patch aligning torque and physical trail while simulation wheels receive no hidden correction, safety and collision paths use explicit ground/body speed semantics, and pitch/yaw/roll rate fallbacks map to the correct world axes.',
    '2026-08-03 08:43 EDT - Completed authoritative wheel-torque and tire-energy integration: the fixed-step runner now owns RPM-dependent engine torque, clutch and converter coupling, interrupted shifts, rev limiting, engine braking, drivetrain losses and damage, front/rear-biased per-wheel brakes, ABS, traction, launch, and stability interventions; exposes ground, body-longitudinal, body-lateral, and signed travel speeds; uses total ground speed for controller steering safety; carries continuous C1 brush-to-sliding tire forces with relaxation and breakaway recovery state; accumulates every tire substep\'s friction, flex, load, conduction, and water-cooling work into temperature, pressure, wear, and Track State mutation; and applies roll assistance with roll-axis inertia.',
    '2026-08-03 07:44 EDT - Fixed the shared virtual gamepad Select control in Race, Level, and Car playtests: touch-down now enters the same frame-partition-independent one-second hold path as a physical controller, matching-pointer release preserves short-tap camera switching, completed holds reset without switching views, and countdown, pause, touch-cancel, and playtest cleanup clear the held state safely.',
    '2026-08-02 21:17 EDT - Stabilized authoritative driven-wheel inertia at the static-contact boundary: sub-limit launch torque now resolves the tire\'s elastic equilibrium slip instead of allowing the explicit 360 Hz reaction torque to overshoot repeatedly through rolling speed, eliminating false stock-car wheelspin without suppressing real over-capacity burnouts, locked wheels, or post-peak slip.',
    '2026-08-02 16:04 EDT - Added gamepad Select hold recovery across Race, Level, and Car playtests: holding Select for one second after GO shows bounded HUD progress, captures current race progress, fades to an upright authoritative route-center reset with chassis motion cleared, and suppresses camera switching; short Select presses still change camera on release while automatic edge recovery retains its momentum-preserving behavior.',
    '2026-08-02 12:30 EDT - Stabilized the authoritative WRX2 over Studio Sprint 2 terrain without retuning its physical profile: suspension damping now uses signed sprung-to-unsprung motion and a continuous digressive high-speed slope instead of multiplying sharp-bump forces into the six-times-load cap, first contact initializes hub travel geometrically, gravel is selected once by the tire compound while Track State contributes only local and snow-condition scaling for player and AI, and Physics Surface debug now reports composite conditions such as GRAVEL + SNOW with bounded traction ticks, wrapped condition keys, and compact per-wheel readouts.',
    '2026-08-02 10:36 EDT - Corrected the mid-race WRX2 traction and stability regressions on Studio Sprint 2: geometry-batched tire footprints once again provide full multi-sample support instead of silently falling back to one point, saved WRX2/SPT playtests rehydrate the calibrated inertia, suspension, anti-roll, tire, steering, and aero profile, Track State conditions now enter tire friction once with continuous wet/snow/ice compound blending instead of a 2 mm snow grip cliff, and Physics Surface debug colors authoritative surface traction while labeling each wheel\'s actual grip, load, support, steering angle, and aquaplaning state.',
    '2026-08-02 08:30 EDT - Restored single-car authoritative physics throughput without lowering the WRX2 120 Hz chassis or 360 Hz tire/contact rates: wheel footprints now use exact geometry-only batches instead of repeating Track State and material work, body contacts use a conservative prepared-surface elevation broadphase before the unchanged manifold solver, route projection uses an exact bounded spatial index, hard-corridor contact samples skip unused raw-terrain normals, and the Track State overlay no longer builds an unused atlas every frame.',
    '2026-08-02 02:47 EDT - Recovered race physics frame time after the authoritative vehicle rollout: the player keeps 120 Hz chassis and 360 Hz contact fidelity while AI uses the same force laws at 120 Hz; the runner now avoids JSON deep-copy churn inside contact substeps, supports transient/latest/disabled telemetry retention without changing replay-safe history mode, removes duplicate AI contact queries, reuses one wake snapshot per frame, and exposes non-checksummed operation counters for performance regression coverage.',
    '2026-08-01 13:03 EDT - Replaced centered speed-squared vehicle drag with fixed-step physical aerodynamics: relative airflow now combines chassis velocity, authored atmospheric wind, deterministic gusts, crosswind, yaw, and elevation/temperature air density; data-driven maps resolve drag, front/rear downforce, center of pressure, ride height, rake, ground effect, floor stall, diffuser response, active aero, extreme-yaw lift, and panel-damage imbalance at physical application points; and bounded deterministic wakes from every active player/AI car now combine drafting, dirty-air downforce loss, turbulence, crosswind movement, distance decay, and overlaps while AI telemetry identifies slipstream, braking, cornering, overtaking, and crosswind risk.',
    '2026-08-01 12:24 EDT - Added physical suspension geometry and unsprung contact dynamics to the authoritative 360 Hz wheel loop: parameterized MacPherson, double-wishbone, multilink, trailing-arm, and solid-axle definitions now resolve camber gain, toe and bump steer, caster, kingpin inclination, scrub radius, trail, roll center, motion ratio, anti-dive, anti-squat, and wheel rate; wheel/hub mass, tire vertical compliance, progressive springs, velocity-sensitive damping, top-out, and bump stops persist per wheel; and bounded four-to-eight-sample tire footprints provide partial curb support, banked normals, seam stability, and large-gap rejection for player and visible AI cars.',
    '2026-08-01 09:11 EDT - Coupled authoritative tire contacts to Dynamic Track State: each wheel now advances independent tread, carcass, and internal-air temperatures with friction, flex, load, surface conduction, airflow, water, snow, and ice heat transfer plus temperature-driven pressure; standing water now creates tire-, load-, speed-, slip-, tread-, pressure-, and patch-dependent evacuation and hydrodynamic lift before longitudinal, lateral, and aligning forces; the same contact work drives water displacement, drying lines, rubber, loose-material sweep, and carry; and a bounded streamed visual atlas/layer exposes dampness, puddles, rubber, marbles, dirt, mud, oil, debris, snow, and ice without entering deterministic simulation state.',
    '2026-07-31 15:14 EDT - Corrected authoritative WRX GT/SPT body motion and asphalt power delivery: VehicleDynamicsRunner now consumes the saved 58/42 weight balance and independent front/rear spring, bump, rebound, travel, anti-roll, and track geometry; full-quaternion wheel attachments make physical suspension forces restore pitch and roll without soft hidden chassis springs; selected gear, final drive, engine torque, efficiency, and redline now bound driven-wheel energy so tires cannot remain artificially saturated or accelerate the car after throttle release; clutch-disengaged countdown revs cannot create tire torque; stationary engine braking no longer invents motion; and the Three.js car preserves the runner pitch convention so acceleration and hills raise rather than dip the nose.',
    '2026-07-31 15:04 EDT - Applied the selected global Color, Sepia, or Night Vision display mode to live Race and Car playtest viewports, including their HUD and pause surface, while leaving editor chrome, handheld controls, and passive Car previews unfiltered.',
    '2026-07-31 13:23 EDT - Fixed authoritative cars launching or floating after hills and respawns: known terrain geometry now unloads suspension and tire forces beyond physical droop instead of restoring fake static load, airborne steering/braking assists are contact-scaled to zero with visible suppression telemetry, hard landings use a bounded non-energizing suspension constraint, formation velocity no longer cancels gravity, and route-center reset places the fixed-step chassis at sampled surface height plus CG while clearing stale motion and impulses.',
    '2026-07-31 13:16 EDT - Made the simulated Race and Car playtest G/R buttons act as Select/Back while paused, including submenu toggles and navigation, without leaking throttle, brake, handbrake, or held-pointer state into the race.',
    '2026-07-31 12:47 EDT - Made VehicleDynamicsRunner the shared authoritative Race, Level, Car, and visible-AI chassis: one 120 Hz rigid body now owns 3D pose, velocity, wheel, suspension, tire, and powertrain compatibility state while four independent tire patches, fixed-substep terrain and Track State contacts, suspension forces and application-point moments, gravity, aero, engine braking, explicit HandlingAssist interventions, and collision impulses produce the trajectory without the legacy planar follower. Corrected yaw-oriented initial velocity and steering coordinates, added telemetry-visible Sport handbrake rotation, made visible AI resample each wheel inside tire substeps, and bounded live telemetry and control histories independently from replay records.',
    '2026-07-31 08:22 EDT - Replaced the Vehicle Dynamics shadow force clamp with an independent four-contact-patch brush tire model featuring Ackermann steering, signed longitudinal and lateral slip, wheel angular dynamics, combined-slip saturation and post-peak sliding, pneumatic trail and aligning torque, banked-surface world forces with physical application points, and existing compound, pressure, size, temperature, wear, damage, load-sensitivity, and local Track State inputs.',
    '2026-07-31 01:10 EDT - Added the deterministic 120 Hz Vehicle Dynamics shadow runner with independently configurable 360 Hz tire/contact substeps, timestamped interpolated controls, replayable snapshots and telemetry, bounded hitch recovery diagnostics, legacy-state difference recording, and twelve render-partition-invariant validation fixtures without gameplay write-back.',
    '2026-07-31 00:09 EDT - Hardened Dynamic Track State tire mutation around accumulated physical work totals, zero-translation burnout and locked-wheel heat/rubber/smoke, render-partition determinism, and catch-up-safe checkpoint rotation with exact replay.',
    '2026-07-30 17:09 EDT - Fixed Level Editor playtests restoring stale pre-editor world data by committing the live authored snapshot before reset, made Level-to-Race browser coverage seed exact portable Studio Sprint2 and WRX2 fixtures, and shortened merge validation with balanced per-test Playwright shards, no duplicate physics browser run, and automatic cancellation of superseded workflows.',
    '2026-07-30 13:57 EDT - Replaced the visible third-person snow box with a terrain-aware streamed world field: deterministic thirty-two-meter cells now cover the weather-visible environment in one cached depth-tested Three.js point draw, while a softly faded near layer preserves large flakes and speed streaks without recurring full-field terrain scans.',
    '2026-07-30 13:11 EDT - Scaled authored race weather to full visual intensity without changing its existing traction limits: 100% snow, rain, and storms now use dense nonlinear precipitation, distance-based world haze down to twenty-meter visibility, camera-frustum world snowfall, deterministic gusts, and storm-only lightning with panned procedural thunder.',
    '2026-07-30 10:41 EDT - Let drivers free-rev to each car’s real redline with limiter bounce during standing and rolling countdowns while drivetrain torque remains staged until GO, and replaced screen-space snow with a deterministic 96-flake world-space field whose falling, wind, perspective growth, and camera-relative streaks occupy the live 3D race camera volume.',
    '2026-07-30 02:59 EDT - Made race countdowns live instead of frozen: a separate scene clock keeps snow and rain moving, staged throttle now revs engine audio up to each car’s launch RPM, standing cars and AI remain locked without tire or Track State mutation, and rolling formations hold their authored speed until race timing and drivetrain control engage at GO.',
    '2026-07-30 00:48 EDT - Repaired the Race, Level, and Car Editor race-start regressions by resolving the newest exact saved or live car document before worker preparation, streaming required artwork incrementally with explicit failure and presentation timeouts, keeping pause and editor input responsive until the first frame, and removing the obsolete synthetic Car preview while invalidating its real-track vehicle snapshot for every visual or tuning edit.',
    '2026-07-29 22:59 EDT - Replaced the regressed monolithic race-art startup barrier with explicit core and critical-art readiness, bounded incremental art transfer, deferred scenery streaming, first-frame simulation gating, reusable runtime packages, and a real-track-only Car Editor preview whose tuning changes no longer rebake Studio Sprint.',
    '2026-07-29 22:16 EDT - Eliminated the post-100% Studio Sprint2 startup freeze across Level triggers and Race/Car Editor by routing every browser playtest through worker-prepared terrain, physics, final-scale UVs, and artwork; removed synchronous playtest prewarm and SFX seeding, made the Car Editor live preview load behind a responsive fallback, and added first-frame render failure recovery.',
    '2026-07-29 21:29 EDT - Removed the LevelA-to-Studio Sprint2 99% cold-start freeze by packing race and WRX artwork plus CPU texture mips in the race worker, transferring prepared RGBA buffers into runtime caches, eliminating synchronous artwork/SFX storage reads, and delaying engine audio until the first playable race frame.',
    '2026-07-29 00:47 EDT - Exposed Trigger in the Race Editor portrait Ground hot menu with contextual effect, target, place/select, and delete controls, including marker-first map selection.',
    '2026-07-29 00:44 EDT - Added speed-responsive perspective depth to snow, rain, and storms using monotonic accumulated vehicle travel, so precipitation grows toward the camera while continuing downward and cannot jump backward during braking or reverse driving.',
    '2026-07-28 23:55 EDT - Added Race Editor ground triggers for sprite/animation, doodad, and weather effects, plus saved MIDI music, 3-2-1-GO countdown, and configurable rolling-start options.',
    '2026-07-28 23:32 EDT - Fixed jump-to-jump sky launches by replacing unbounded sampled-height velocity injection with settled-contact surface-normal following, bounded vertical correction, and a final velocity safety clamp; the 3D vehicle now remains the sole vertical authority while active.',
    '2026-07-28 23:29 EDT - Replaced car-centered radial snowfall with downward screen-space flakes whose positions cannot reverse under acceleration or braking, and aligned rain and storm streaks with their actual downward wind-driven motion.',
    '2026-07-28 14:02 EDT - Restored visible persistent tire marks in Level-triggered, Race Editor, and Car Editor playtests by winding tread ribbons upward for single-sided Three.js rendering, rejecting degenerate faces, and retaining the software fallback when no valid GPU chunk is available.',
    '2026-07-28 13:06 EDT - Matched Level-triggered race rendering and contact physics to Race/Car Editor by rebuilding packed terrain UVs after hydrated artwork reveals its true pixel dimensions and preserving Float64 surface positions, bounds, and normals across the worker boundary.',
    '2026-07-28 00:01 EDT - Restored exact Level-triggered race terrain parity by preserving every authored terrain cell through worker loading while retaining packed render and physics buffers, eliminating texture loss and multi-meter road-profile divergence from Race Editor playtests.',
    '2026-07-27 17:22 EDT - Unified Level-triggered and editor race startup around exact saved-car documents, session-owned runtime car snapshots, complete surface-cache invalidation, and prepared-terrain installation before suspension initialization so authored graphics, camera, tuning, and contact physics remain identical.',
    '2026-07-27 13:13 EDT - Fixed Level Editor playtest freezing on its first active frame by replacing an undefined FPS clamp call with an inline bounded calculation, with regression coverage that proves the game loop continues for both high and low frame intervals.',
    '2026-07-27 08:59 EDT - Fixed levelA startup playtest stalls by yielding to a cancellable race-loading screen before hydration and transferring Studio Sprint terrain and physics as compact worker-built buffers, eliminating 52,992 main-thread terrain objects while preserving the authored On Level Start race action.',
    '2026-07-26 20:50 EDT - Stopped new and art-free levels from inheriting global black tile art, restored built-in gray solids by default, preserved explicit custom art with the blue collision outline, and moved cold level-to-race terrain preparation into a cancellable streaming worker so playtest remains responsive.',
    '2026-07-26 19:55 EDT - Made dark solid blocks visible through an editor-only collision silhouette and changed normal Level Editor playtest to reset once without hidden golden-path validation, preventing On Level Start race travel from firing twice and freezing the transition.',
    '2026-07-26 19:18 EDT - Added bidirectional race and level travel: Level triggers can launch a chosen race and car, race completion can return to the exact departure point, chain into another race with the same car, or load a level at an authored preview-selected tile while preserving player progression.',
    '2026-07-26 15:14 EDT - Simplified Race Editor Track authoring to one persistent Add command across shared menu surfaces, made existing nodes directly draggable even while adding, moved node and edge operations into selection context, and restored Smooth, Tight, and exact Hard node corner styles.',
    '2026-07-26 04:42 EDT - Corrected reverse steering so signed physical tire forces, bicycle yaw, velocity heading, breakaway yaw, countersteer, banking, and drift direction agree while leaving forward grip and steering coefficients unchanged.',
    '2026-07-26 04:10 EDT - Removed end-of-race reversal stalls by moving persistent tire tracks from per-frame CPU projection into incrementally updated, frustum-culled Three.js chunks, with bounded direction-aware software fallback rendering.',
    '2026-07-26 03:02 EDT - Made kicked-up tire FX select and tint itself from the rendered road or painted tile beneath each physical contact, including custom particle art, and added active-camera near-plane clipping plus a close-camera fade for stable tread ribbons.',
    '2026-07-26 02:12 EDT - Corrected tire smoke and tread-mark projection so physical wheel-contact world coordinates use the same active Three.js camera as the rendered car and terrain instead of the legacy software camera.',
    '2026-07-26 01:37 EDT - Made newly emitted tire smoke render at its exact physics contact before drifting and above authored cars, added playtest-persistent surface-conforming asphalt skid ribbons and visual dirt/gravel/snow ruts with bounded spatial culling, and replaced flat procedural shadows with five-centimeter-lifted conforming patches.',
    '2026-07-26 01:04 EDT - Anchored dirt, gravel, smoke, and skid FX to each tire physics contact patch, standardized a three-centimeter render lift for authored and procedural car shadows, and changed hill-crest camera safety to preserve the ten-meter chase distance by anticipating and smoothing elevation before using a smooth emergency pull-in.',
    '2026-07-25 21:09 EDT - Made Fixed Rear an exact rear-axle chase mode without yaw or lateral drift lag, and added a rear-locked 2D tire rig that preserves physical suspension and terrain motion vertically without letting turns or body roll slide authored wheels sideways.',
    '2026-07-25 17:50 EDT - Corrected overridden car body, brake-light, and add-on artwork to use the physical rear-axle midpoint exactly half the authored wheelbase behind the chassis center, removing the former half-body-length and rear-overhang placement.',
    '2026-07-25 17:34 EDT - Moved overridden car body, brake-light, and add-on billboards from the chassis-center projection to the pitch-aware physical rear-bumper midpoint, while preserving physical wheel centers, ground shadows, collision, geometric chassis placement, and the existing artwork pivot and offsets.',
    '2026-07-25 15:16 EDT - Replaced the Car Editor Art direct-to-Body jump with shared Exterior, Interior, and Camera Settings categories; added independent dashboard and rotating steering-wheel overrides with procedural fallbacks, plus a saved per-car Fixed Rear chase-camera mode with temporary manual look.',
    '2026-07-25 14:50 EDT - Added lower-right Reset Size controls for Car Editor body, tires, brakes, and shadow, restoring each active layer to 1.00x scale and zero position while preserving its selected artwork and visibility.',
    '2026-07-25 14:32 EDT - Made overridden car bodies and their authored shadow, add-on, brake, and tire-offset layers scale from live physical-width camera projection, keeping them synchronized with tire billboards during terrain-safe chase-camera dolly.',
    '2026-07-25 12:29 EDT - Routed the simulated Race and Car playtest D-pad through pause-menu navigation and setting adjustment while paused, with touch-direction edge tracking that prevents held-pointer jitter from skipping rows.',
    '2026-07-25 12:11 EDT - Unified Level, Race, and Car playtest pause presentation through one scaled in-game text-menu renderer, preserving Race/Car Settings and Debug while removing the blue editor-button chrome that was painted over their pause rows.',
    '2026-07-25 12:07 EDT - Anchored overridden tire graphics to absolute projected physics wheel centers, gave each tire billboard physical-radius perspective sizing and depth ordering, and retained saved tire offsets as a single final adjustment.',
    '2026-07-25 11:51 EDT - Moved the shared third-person race and Car Editor camera seven meters farther back to a ten-meter total chase distance, while keeping it three meters above the live physics body.',
    '2026-07-25 11:27 EDT - Moved the shared third-person race and Car Editor camera to an absolute three meters behind and three meters above the live physics body, while retaining terrain clearance and the existing chase-direction smoothing.',
    '2026-07-25 08:32 EDT - Aligned the Car Editor live Geom overlay and authored body, tire, and shadow graphics with the active Three camera projection of the physics body, wheel centers, and ground contact, and removed the duplicate editor-only Geom pass.',
    '2026-07-25 08:14 EDT - Replaced race terrain stitching with a canonical road-origin indexed mesh: the road, apron, shoulder, and outward-grown terrain now share exact boundary vertices, rendering and physics consume the same upward-wound triangles, and the former seam underlap geometry is no longer emitted.',
    '2026-07-25 07:38 EDT - Aligned the normal third-person player car with the Physics Surface reference by restoring the dynamic Three car at the authoritative live world position and rigid-body height, while preserving authored body, tire, and shadow layer overrides.',
    '2026-07-24 23:47 EDT - Fixed Car Editor freezing on entry by removing an out-of-scope terrain-stat variable reference and skipping editor-only full-mesh diagnostics while its embedded Studio Sprint preview builds the same rendered and physical race world.',
    '2026-07-24 23:21 EDT - Added a Race Editor and pause-menu Physics Surface debug view that renders the exact collision sampler triangles and live wheel contacts, and moved large painted terrain maps to a road-aligned transition join so bend seams no longer inherit saw-tooth height-grid slivers.',
    '2026-07-24 20:31 EDT - Fixed the post-jump throttle and brake lockout by replacing the permanent one-frame rollover latch with sustained support-aware detection, automatic upright recovery, reset cleanup, and consistent forward/reverse control gating.',
    '2026-07-24 19:38 EDT - Restored responsive race steering after the contact and tire-physics changes by retuning analog/digital input buildup, using the full control range proportionally, and removing duplicate powered-corner steering penalties while preserving real friction-circle and front-contact limits.',
    '2026-07-24 18:56 EDT - Fixed random race power loss by replacing demand-derived wheelspin with persistent measured driven-wheel rotation and slip, making traction control respond to actual contact slip, stabilizing contact loads, and preventing unloaded or backward automatic upshifts.',
    '2026-07-24 17:47 EDT - Removed physical terrain spikes at road seams by welding nearby clipped boundary vertices, discarding boundary-only sliver faces, stabilizing bend-side transition ownership, and slope-limiting only the transition mesh while keeping the rendered and collision surfaces identical.',
    '2026-07-24 17:15 EDT - Removed needle-like terrain seam triangles by turning the clipped seam edges into continuous chains and collapsing only sub-five-centimeter fragments before building the buried underlap.',
    '2026-07-24 16:55 EDT - Removed the remaining jagged terrain seam spike by revalidating inherited clipping vertices against the canonical road boundary instead of trusting stale exact-seam elevations.',
    '2026-07-24 16:22 EDT - Closed the terrain-side underlap misses by deriving its buried geometry from every actual clipped road-facing terrain edge instead of approximating the terrain boundary from road sections.',
    '2026-07-24 15:59 EDT - Replaced the tiny one-sided apron seam skirt with opposing one-meter underlaps that sink three meters beneath the road and terrain, creating a buried criss-cross join while leaving the visible driving surface and collision bake unchanged.',
    '2026-07-24 15:41 EDT - Closed the final apron-to-terrain hairline with a shallow render-only seam skirt, and removed recurring playtest stalls by caching the physical top-speed solve, retaining ghost sample storage, and reusing the full static Three road/overlay world.',
    '2026-07-24 14:47 EDT - Replaced the flawed adaptive terrain subtraction with a uniform ten-meter conforming mesh, densely sampled visual road extensions, true polygon-intersection gating, strict seam validation, and shared-edge triangulation; the saved Studio Sprint bake now has zero internal openings, non-manifold edges, seam mismatches, or magenta diagnostics.',
    '2026-07-24 11:35 EDT - Replaced stretched corridor guard sheets with the painted five-meter heightmap grid on terrain-rich races, welded that grid to the canonical road apron transition, and routed runtime ground height and normals through the exact unlifted rendered triangles.',
    '2026-07-24 10:59 EDT - Corrected the hidden Studio Sprint gravel-hill collision profile so terrain support cannot create an oscillating, steeper-than-visible roadbed, and made tire friction heat surface-aware while preserving contact gating for player and AI cars.',
    '2026-07-24 09:18 EDT - Fixed the Studio Sprint gravel-hill stall by preserving usable torque when an AWD axle or FWD/RWD drive wheel partially unloads, while separating airborne free-spin from contact slip so unloaded tires do not generate friction heat, wear, sound, or particles.',
    '2026-07-24 02:26 EDT - Fixed the local Playwright static server project-file endpoint to decode compact gzip-backed documents before returning them, so Studio Sprint opens as its saved race document instead of an empty compression envelope.',
    '2026-07-24 02:08 EDT - Added road grade and grade-force readouts to the race debug HUD so manual hill-climb and downhill-brake validation can verify the corrected road-angle gravity model while driving instead of relying only on unit-test margins.',
    '2026-07-24 02:00 EDT - Tightened another render-position mismatch from the physics audit: projected AI/other-car sprites now carry their actual world pose into custom art shadows and geometric debug overlays, reducing cases where rendered cars can look disconnected from their simulated position.',
    '2026-07-24 01:52 EDT - Current completion estimate is roughly 98%. We are not done because the remaining proof is still a supported browser run plus manual driving feel validation, especially third-person drift camera feel, high-power dirt/gravel throttle behavior, hill/crest transitions, and whether the telemetry matches what is seen while driving. The work is taking time because camera, tire friction, drivetrain force, grade force, wheel contact, suspension, and AI/player parity all feed back into the same feel problems, so each change needs focused regressions before the next tuning decision is trustworthy. Estimated time remaining is still about 45 to 90 minutes if the supported browser/manual pass only finds minor issues; longer if it exposes a deeper mismatch.',
    '2026-07-24 01:44 EDT - Fixed jump/landing diagnostics so landing impact is preserved before vertical velocity is settled to zero, making the physics telemetry more trustworthy when tuning crest, jump, suspension, and camera-bump behavior.',
    '2026-07-24 01:36 EDT - Added another camera-feel pass toward the remaining 3rd-person issue: the playtest camera yaw now has bounded smoothing during drift/power-spin direction changes, so it can follow travel direction without snapping the chase rig around the car in a way that reads like pivoting.',
    '2026-07-24 01:28 EDT - Current completion estimate remains roughly 97%. The hold-up is validation, not feature discovery: the latest code has focused fixes and regressions for the reported camera, rendering, drivetrain, traction, airborne, AI contact, and telemetry issues, but it still has to survive a supported browser Playwright run and a hands-on race feel pass before the physics audit should be called done.',
    '2026-07-24 01:12 EDT - Race physics audit is roughly 97% complete: third-person drift camera tracking, mid-track live world-position rendering, bounded chase-anchor lag, live 3D contact/body sync, 1200 HP dirt/gravel traction saturation, stock-versus-overpowered dirt behavior, AWD/RWD/FWD high-power regressions, tire load sensitivity, anti-roll load transfer, hill/brake/grade coverage, airborne momentum/contact, respawn height, reverse-speed behavior, automatic shifting, WRX summary/top-speed targets, AI/player bumpy-load parity, AI airborne fallback contact, and telemetry for wheel surface, terrain region, tire limits, load sensitivity, friction-circle use, contact state, and force rejection are in place.',
    'Why this is taking longer: the bugs overlap in the same systems. Camera anchoring, drawn car position, 3D wheel contact sync, terrain height, load transfer, drivetrain force limiting, tire saturation, automatic shifting, and AI/player parity all affect the same race feel, so each fix needs regression coverage before more tuning is trusted.',
    'Why this is not done yet: the remaining risk is real browser and hands-on feel validation, not a known local syntax issue. The local Android/Termux environment cannot execute Playwright browsers because playwright-core reports Unsupported platform: android, so the app-path regression is only syntax-checked locally and still needs a supported GitHub/Docker browser run. Manual checks also need another pass on camera feel, pavement boundaries, hills, reverse, and 1200 HP dirt/gravel steering with the latest AI/contact and force-loss telemetry available.',
    'Estimated remaining work: about 45 to 90 minutes if the supported browser run passes and manual playtest only finds minor tuning issues; longer if the browser gate exposes a deeper camera or traction mismatch. Next steps are to run the supported-platform Playwright spec, manually drive the updated build on http://127.0.0.1:8000, tune any remaining feel outlier, then decide whether the physics audit can be called complete.'
  ],
  recentMajorChanges: [
    '2026-07-24 20:31 EDT - Added rollover candidate/recovery timers, load-bearing support checks, control-lock telemetry, reverse contact gating, and regressions for transient landing spikes, sustained rollover, upright recovery, route reset, and full throttle/brake restoration after genuine airtime.',
    '2026-07-24 19:38 EDT - Added a proportional grip-limited steering envelope, quicker balanced input response, low-speed lateral response, contact-load authority saturation, faster tire-angle relaxation, powered-gravel steering coverage, and steering telemetry for input mode, usable angle, load authority, and remaining grip.',
    '2026-07-24 18:56 EDT - Added per-wheel angular speed and load-bearing contact state for AWD/FWD/RWD, retained usable post-peak loose-surface thrust, reset slip while airborne, exposed measured-slip and torque-cut telemetry, and covered the Studio Sprint stop-wait-restart hill plus wheel contact/free-spin behavior.',
    '2026-07-24 17:47 EDT - Made constrained terrain a single-valued surface at the road edge, removed non-surface seam curtains, smoothed skinny transition triangles against their local chords, and added validation for conflicting seam heights and near-vertical physical faces; Studio Sprint remains at zero holes, non-manifold edges, and magenta diagnostics.',
    '2026-07-24 17:15 EDT - Simplified Studio Sprint’s 896 raw terrain seam edges into 885 stable underlap spans, merging 11 micro-fragments with none omitted; the minimum emitted span increased from 2.27 mm to 6.28 cm while terrain validation stayed clean.',
    '2026-07-24 16:55 EDT - Corrected the two endpoints of Studio Sprint’s stale seam sliver, eliminated its 19 cm rise across 0.49 mm, left legitimate clipped terrain untouched, and kept validation at zero open, non-manifold, degenerate, and magenta errors.',
    '2026-07-24 16:22 EDT - Added cached terrain boundary-edge extraction with adjacent terrain materials and per-endpoint inward projection; Studio Sprint now produces exactly 899 unique, valid terrain underlaps for its 899 real road seam edges while excluding the map perimeter.',
    '2026-07-24 15:59 EDT - Extended the outermost visible road, apron, or shoulder one meter beneath terrain and extended terrain one meter beneath that track edge, dropped both buried endpoints three meters, preserved their explicit render elevations, and added visibility-mode and non-mutation regressions.',
    '2026-07-24 15:41 EDT - Added an 8 cm outward, 4 cm downward apron/shoulder seam skirt without changing collision; cached stable top-speed physics inputs, stopped per-sample ghost array copies, moved route paint and furniture into the revision-keyed static track bundle, and limited wet-weather rebuilds to actual effective-material changes.',
    '2026-07-24 14:47 EDT - Eliminated false terrain cuts from bounding-box-only road overlap, stopped internal road-triangle diagonals from becoming seams, removed the permissive connected-seam validator, and skipped discarded full-terrain visibility scans in static Three playtests to prevent periodic driving hitches.',
    '2026-07-24 11:35 EDT - Added a revision-keyed baked-surface spatial sampler, restored five-point road-to-terrain transitions, and made dense painted terrain render from its actual heightmap cells instead of kilometer-wide interpolated rails.',
    '2026-07-24 10:59 EDT - Replaced sequential roadbed curvature mutation with a bounded symmetric solver, added asphalt/wet/gravel/dirt/snow friction-heat scaling for player and AI tires, and added a stop-wait-restart Studio Sprint terrain-hill regression.',
    '2026-07-24 09:18 EDT - Added a shared capacity-safe differential resolver for AWD center and FWD/RWD axle differentials, contact-gated player and AI tire behavior, a drivetrain unload matrix, and a real Studio Sprint WRX/WRX2 gravel-hill regression.',
    '2026-07-24 02:26 EDT - Decoded compact project documents in the local static storage server and added direct regression coverage for compressed Studio Sprint-style payloads.',
    '2026-07-24 02:08 EDT - Exposed live grade percent and grade-force pounds in the Race Editor debug HUD, making steep hill and downhill validation easier to compare against the corrected grade-force physics.',
    '2026-07-24 02:00 EDT - Forwarded projected AI car world coordinates, elevation, and segment into custom art shadows and geometric debug overlays, with regression coverage proving AI sprites no longer fall back to origin-like pose data.',
    '2026-07-24 01:52 EDT - Refreshed the Latest Changes status with why the physics audit is not finished, what is taking the time, the current 98% estimate, and the remaining 45 to 90 minute validation window.',
    '2026-07-24 01:51 EDT - Corrected player and AI hill grade force to use the gravitational component along the road angle instead of treating rise/run grade as sine, slightly reducing unrealistic harshness on steep hill climb and downhill brake tests.',
    '2026-07-24 01:44 EDT - Stored landing impact at touchdown and taught race diagnostics to use that preserved value, preventing hard landings from being reported as stable just because vertical velocity was already zeroed.',
    '2026-07-24 01:36 EDT - Bounded third-person playtest camera-yaw changes with a drift-aware smoother and added a regression proving sudden drift direction changes cannot snap the camera around the car before converging back to travel yaw.',
    '2026-07-24 01:28 EDT - Updated Latest Changes with a clearer completion note explaining why the physics audit is not done, what is taking the time, the current 97% estimate, and the 45 to 90 minute remaining validation window.',
    '2026-07-24 01:27 EDT - Consolidated race tire load-sensitivity math so the Race Editor force model and 3D vehicle chassis use the same loose-surface curve instead of separate near-match formulas.',
    '2026-07-24 01:20 EDT - Mirrored the 1200 HP dirt drive-force rejection proof into the browser Playwright race-feel spec, so the supported-platform app-path gate checks demanded force, applied force, rejected force, and applied-to-demanded ratio.',
    '2026-07-24 01:12 EDT - Strengthened the dedicated race-physics feel suite so 1200 HP dirt cases must prove large absolute drive-force rejection and a low applied-to-demanded force ratio, not just high traction demand ratios.',
    '2026-07-24 01:04 EDT - Fixed AI airborne fallback physics so AI cars explicitly marked airborne but missing initialized 3D wheel contacts cannot drive or brake against static fallback tire loads before contact telemetry catches up.',
    '2026-07-24 00:56 EDT - Routed AI longitudinal, brake, and lateral tire limits through the same deterministic bump normal-load scaling as player cars, with coverage proving bumpy gravel varies per-wheel load without adding net tire load.',
    '2026-07-24 00:47 EDT - Added live drive-force demand/applied/loss telemetry to the Race Editor debug HUD, making 1200 HP dirt runs show how much engine force is being rejected by tire saturation and combined-slip limits.',
    '2026-07-24 00:39 EDT - Added live contact telemetry to the Race Editor debug HUD, showing tire contact, driven-wheel load, and front/rear axle contact percentages so hill crests, jumps, and partial-unload bouncy behavior can be diagnosed while driving.',
    '2026-07-24 00:31 EDT - Cleared third-person camera anchor, placement, chase-distance, and smoothing history during route-center respawn so stale camera state cannot survive a reset and make the car appear to pivot around an old chase point.',
    '2026-07-24 00:22 EDT - Added third-person chase-distance telemetry and a camera jitter regression that alternates terrain safety pull-ins with recovery frames, proving hill and bump avoidance does not snap the chase camera back out abruptly.',
    '2026-07-24 00:13 EDT - Added brake/ABS diagnostics to race playtest telemetry, showing requested brake force, combined applied brake force, ABS intervention, and max wheel lock so loose-surface braking and trail-braking can be diagnosed while driving.',
    '2026-07-24 00:06 EDT - Added automatic-shift diagnostics to player drivetrain telemetry and race-feel coverage, exposing upshift/downshift thresholds plus shift torque cut so 1200 HP dirt validation can prove shifting is not hiding tire saturation.',
    '2026-07-24 00:02 EDT - Smoothed the engine drive-force transition from low-speed torque-limited launch to power-limited acceleration, added continuity coverage around the old 8 m/s threshold, and exposed the power-limit blend in drivetrain telemetry.',
    '2026-07-23 23:58 EDT - Added drivetrain-softening diagnostics to race telemetry and regressions, exposing applied drive demand, traction-control cut, and drivetrain unload so 1200 HP dirt tests prove torque is not silently being tamed before tire saturation.',
    '2026-07-23 23:52 EDT - Exposed load-sensitive effective tire friction coefficients in playtest telemetry and race-feel regressions, so dirt/gravel 1200 HP validation now proves the car is using a loose-surface mu envelope instead of hidden asphalt-like grip.',
    '2026-07-23 23:47 EDT - Added live third-person camera diagnostics to the race playtest telemetry HUD, showing chase-anchor lag, body/world mismatch, and screen projection error so mid-track pivoting can be diagnosed while driving.',
    '2026-07-23 23:45 EDT - Updated the Latest Changes status header with why the physics audit is not finished, the current completion estimate, the remaining validation risk, and the expected time left before the audit can be called complete.',
    '2026-07-23 23:42 EDT - Tightened the third-person drift camera anchor so high-slip dirt slides keep a small bounded lateral lag for drift readability without letting the car swing multiple meters around an external chase point mid-track.',
    '2026-07-23 23:38 EDT - Added third-person car render-position diagnostics and tightened the mid-track stale-body regression so the race playtest proves the drawn car follows live worldX/worldZ anywhere on the route, not only at the starting line.',
    '2026-07-23 23:35 EDT - Extended the browser race-physics Playwright spec to cover the live update-loop 3D contact sync, proving updatePlaytest keeps body, vehicle3d position, and wheel contacts attached to live worldX/worldZ after stale body coordinates are injected.',
    '2026-07-23 23:31 EDT - Fixed the 3D vehicle contact update order by syncing vehicle3d planar position to live worldX/worldZ before stepping wheel contacts, so stale body coordinates cannot make the solver sample tires behind the actual car before the post-movement render sync.',
    '2026-07-23 23:26 EDT - Refined the 3D tire-envelope regressions to prove the stock AWD dirt partial-throttle case stays under driven-wheel longitudinal capacity while 1200 HP dirt builds exceed drive and 3D chassis limits; lateral tire saturation on dirt remains allowed while turning.',
    '2026-07-23 23:22 EDT - Extended the browser third-person render-position Playwright coverage to assert 3D wheel contact points translate with the live worldX/worldZ body sync, so app-path tire art and geometric overlays cannot lag behind the corrected car position.',
    '2026-07-23 23:19 EDT - Tightened the third-person render-position fix by translating 3D wheel contact points whenever the live planar body position is resynced to worldX/worldZ, preventing tire art and geometric overlays from lagging behind the corrected car body.',
    '2026-07-23 23:15 EDT - Added browser Playwright coverage for the third-person render-position fix: the app-path test now forces stale bodyX/bodyZ and proves the drawn car center follows live worldX/worldZ, matching the local start-line and mid-track render regressions.',
    '2026-07-23 23:12 EDT - Mirrored the 3D friction-circle saturation proof into the browser race-physics Playwright spec, so the supported-platform app-path gate now checks 1200 HP dirt traction against aggregate drive demand, driven-wheel usage, and 3D chassis tire-envelope telemetry.',
    '2026-07-23 23:10 EDT - Tightened the 3D chassis tire envelope for the race physics audit: combined over-limit wheel usage now reduces the 3D friction-circle force scale, and the 1200 HP dirt regressions prove the chassis solver reports tire saturation instead of only aggregate drive over-demand.',
    '2026-07-23 23:07 EDT - Fixed third-person car render position drift by making rendered car and camera anchors use live worldX/worldZ instead of stale bodyX/bodyZ, while keeping 3D body height/pitch/roll; start-line and mid-track regressions now prove the third-person car matches actual session position.',
    '2026-07-23 22:59 EDT - Completed a wheel-level telemetry wiring pass for the race physics audit: player engine-drive diagnostics now include per-wheel longitudinal usage, lateral usage, friction usage, and remaining lateral limit, with fast and browser race-feel regressions asserting driven tires exceed the force envelope in 1200 HP dirt cases.',
    '2026-07-23 22:56 EDT - Expanded race physics feel coverage across AWD, RWD, and FWD 1200 HP dirt cases, proving each drivetrain remains traction-saturated with severe loose-surface power overuse while the third-person camera stays travel-yaw aligned.',
    '2026-07-23 22:43 EDT - Tightened the race physics feel regressions so both the fast local suite and browser Playwright spec prove the projected third-person chase camera is placed behind travel/camera yaw, not body yaw, once a 1200 HP dirt slide is developed.',
    '2026-07-23 22:40 EDT - Added explicit merge-workflow gates for race physics feel validation: the unit job now runs npm run test:race-physics-feel, and a Playwright Docker job runs npm run test:race-physics-feel:browser on a supported platform.',
    '2026-07-23 22:37 EDT - Added npm run test:race-physics-feel:browser as the narrow supported-platform Playwright command for the app-path race physics feel proof; it remains blocked locally on Android by Playwright Unsupported platform: android while the fast local suite passes.',
    '2026-07-23 22:35 EDT - Added npm run test:race-physics-feel as a fast local validation command for the 1200 HP dirt traction, stock comparison, and projected third-person drift-camera regressions; the script passed locally in about 40 seconds.',
    '2026-07-23 22:33 EDT - Aligned the browser-level Playwright race-physics feel regression with the fast local suite by adding projected third-person camera-anchor checks plus drive-demand and post-peak traction assertions for the 1200 HP dirt cases.',
    '2026-07-23 22:30 EDT - Verified the browser-level race physics feel regression is blocked locally by Playwright Unsupported platform: android, then re-ran the fast local feel suite as fallback proof: all three 1200 HP dirt/camera/stock-comparison regressions passed in about 40 seconds.',
    '2026-07-23 22:26 EDT - Strengthened the fast race-physics feel regression with a projected third-person camera-anchor check, proving live 1200 HP dirt drift lags laterally instead of rendering as a body-locked orbit while camera yaw stays near travel direction.',
    '2026-07-23 22:23 EDT - Strengthened the fast race-physics feel regression with a stock-versus-1200 HP AWD dirt comparison, proving the stock car stays under tire capacity while the overpowered partial-throttle build still saturates wheelspin and slides.',
    '2026-07-23 22:21 EDT - Added a fast dedicated race-physics feel regression proving a 1200 HP AWD dirt steering case stays massively traction-limited, rotates hard, barely accelerates versus asphalt, and keeps third-person camera yaw close to travel direction.',
    '2026-07-23 22:17 EDT - Continued the race physics audit by exposing 3D tire-limit, load-sensitivity, and friction-circle telemetry in the normal playtest HUD so high-power dirt slides can be diagnosed from visible tire capacity rather than feel alone.',
    '2026-07-23 22:13 EDT - Continued the race physics audit by adding load-sensitive tire force envelopes to the 3D chassis solver, so outside tires under anti-roll or cornering load do not keep a linear normal-load-to-grip advantage.',
    '2026-07-23 22:08 EDT - Continued the race physics audit by making 3D anti-roll tuning transfer normal load across each axle before tire force limits are calculated, while capping transfer by available inside-wheel load so total chassis support stays stable.',
    '2026-07-23 22:01 EDT - Continued the race physics/camera audit by smoothing third-person chase-distance recovery after terrain safety pull-ins, keeping immediate terrain avoidance while reducing hill and bump zoom jitter.',
    '2026-07-23 21:25 EDT - Added adaptive AWD center-differential coupling so torque can shift toward the axle with available grip, exposed center diff lock in Race and Car Editor tuning, and retuned tarmac tires to lose a little more grip on gravel/wet gravel while preserving matched dirt-tire hill climbs.',
    '2026-07-23 21:13 EDT - Continued the tire/surface physics audit by fixing the Car Editor default tire label to follow the selected setup compound and adding a snow-condition ordering regression so ice, slush, deeper snow, and dusting keep the expected relative grip.',
    '2026-07-23 21:10 EDT - Added wheel terrain-region codes to the Race Editor telemetry HUD alongside surface codes, making it visible when a tire is on road, margin, transition, or off-road while diagnosing tarmac-versus-edge spin reports.',
    '2026-07-23 21:07 EDT - Expanded race physics regression coverage with a physical-gamepad full-trigger 8 MPH tarmac no-donut test and added the moving 1200 HP AWD dirt-slide camera case to the browser-level Playwright spec.',
    '2026-07-23 21:02 EDT - Tightened third-person camera yaw during moving 1200 HP AWD dirt slides so severe medium-speed body-vs-travel drift stays visually anchored near actual travel direction instead of feeling like the car pivots around the camera.',
    '2026-07-23 20:57 EDT - Tightened the low-speed tarmac steering fix by keeping AWD/FWD rear breakaway suppressed on high-grip pavement, added a mobile full-lock throttle regression that must understeer before leaving the road, and kept the WRX top-speed target in the real 143-146 mph manual band.',
    '2026-07-23 20:40 EDT - Fixed low-speed tarmac steering feel by delaying full yaw authority until tire lateral force has enough speed to match it, added an 8 MPH no-donut regression, and split WRX stock acceleration targets by transmission so the default SPT automatic is not judged against the quicker manual band.',
    '2026-07-23 16:22 EDT - Added a browser-level Playwright race physics feel regression for the loaded app path and verified the local static server responds at http://127.0.0.1:4173 for manual playtesting.',
    '2026-07-23 16:19 EDT - Checked third-person camera anchor lag during a live 1200 HP RWD dirt steering spin; anchor offset stayed under roughly 0.16 m while camera yaw stayed near travel direction, confirming the remaining pivot fix belonged in yaw/traction rather than placement.',
    '2026-07-23 16:16 EDT - Added live analog-throttle dirt coverage showing a stock AWD car remains usable with partial throttle while a 1200 HP AWD tune stays traction-limited, spins hard, and keeps the third-person camera close to travel yaw.',
    '2026-07-23 16:07 EDT - Trimmed redundant dynamic hill and downhill brake test cases while preserving all-surface static margins and live snow, gravel, asphalt, and downhill edge-case coverage, cutting the focused grade/brake runtime to about 49 seconds.',
    '2026-07-23 16:01 EDT - Continued the race physics/camera audit by adding a live 1200 HP RWD dirt steering-spin regression that keeps third-person camera yaw close to travel direction while wheelspin and yaw instability stay high.',
    '2026-07-23 15:56 EDT - Continued the race physics/camera audit by making severe low-speed power spins pull the third-person camera toward actual travel yaw, preventing high-power loose-surface burnouts from feeling body-locked.',
    '2026-07-23 16:06 EDT - Updated Car Editor Load Preset into a real E through A class by Race, Rally, Offroad, and Drift preset matrix, and capped automatic brake-to-reverse behavior so reverse stays a crawl instead of outrunning forward launch.',
    '2026-07-23 15:33 EDT - Added force-balance coverage for 1, 5, 10, and 15 degree hill climbs and downhill braking across asphalt, dirt, gravel, and snow tire/surface pairings.',
    '2026-07-23 15:24 EDT - Continued the race physics audit by treating unknown tire temperature as ambient instead of 0F, restoring live stock asphalt grip and bringing WRX playtest braking close to documented real-world stopping targets.',
    '2026-07-23 15:16 EDT - Continued the race physics audit by removing hidden straight-line scrub braking from rear breakaway memory, lowering the low-friction tire floor, and keeping top-speed caps from acting as brakes while coasting or stopping.',
    '2026-07-23 15:09 EDT - Split MIDI Record tuning into its own dedicated Tuning panel and added adjacent Tuning controls in both portrait and landscape so Record Settings stays compact.',
    '2026-07-23 15:08 EDT - Continued the race physics audit by making modified-car top-speed estimates and runtime caps respect driven-tire traction on loose surfaces, so overpowered RWD dirt builds no longer report asphalt-like reachable speeds.',
    '2026-07-23 14:56 EDT - Continued the race physics audit by making stock Car Editor Summary Sheet lateral grip and braking rows derive from documented real-world targets on clear asphalt, while keeping modified and loose-surface builds on the physics estimator.',
    '2026-07-23 14:47 EDT - Continued the race physics audit by making automatic player and AI gearboxes upshift out of stale over-revving low gears during braking or coasting, preventing unrealistic engine-braking spikes when speed state is high.',
    '2026-07-23 14:39 EDT - Continued the race physics audit by making Summary Sheet braking distances integrate tire-limited brake force with aero drag and rolling resistance instead of using a constant brake-only deceleration estimate.',
    '2026-07-23 14:32 EDT - Added OK and Cancel dismissal actions to MIDI landscape Record Virtual/Settings panels and consolidated the better per-string tuning picker into Record Settings.',
    '2026-07-23 14:31 EDT - Continued the race physics audit by making loose dirt and gravel road surfaces increase rolling resistance for player, AI, and shared resistance calculations instead of behaving like asphalt unless the car left the road.',
    '2026-07-23 14:23 EDT - Continued the race physics audit by routing AI target speeds and longitudinal speed caps through the same stock-governor versus physical power/drag/gearing top-speed limits as player playtest cars.',
    '2026-07-23 14:14 EDT - Continued the race physics audit by separating real stock top-speed governors from physical power/drag/gearing limits, so modified high-power builds are no longer capped by inherited stock WRX top-speed values in Summary Sheet or playtest telemetry.',
    '2026-07-23 13:55 EDT - Restored the MIDI Song screen landscape zoom slider in the shared lower-right zoom slot beneath the song mode rail.',
    '2026-07-23 14:02 EDT - Continued the race physics audit by correcting the default 2022 WRX Summary Sheet top speed to real transmission-specific targets: 134 mph for the default SPT automatic and about 145 mph for the manual instead of the old 160 mph value.',
    '2026-07-23 13:48 EDT - Continued the race physics audit by making unpainted dirt and gravel shoulders/transitions inherit the authored road surface, so Studio Sprint loose-surface tire telemetry does not silently become asphalt near the road edge.',
    '2026-07-23 13:36 EDT - Continued the race physics audit by checking Studio Sprint and built-in loose-surface route grades, then strengthening dirt tire loose-surface grip so the default 271 hp WRX can keep climbing steep dirt and gravel grades on the correct tires.',
    '2026-07-23 13:27 EDT - Continued the race physics audit by normalizing procedural bump normal-load scales so rough loose surfaces vary individual wheel grip without adding net tire load and phantom traction.',
    '2026-07-23 13:24 EDT - Continued the race physics audit by adding yaw acceleration from actual left-right longitudinal tire-force imbalance, so locked diffs and split-grip throttle rotate the car from drivetrain force instead of only generic surface pull.',
    '2026-07-23 13:21 EDT - Continued the race physics audit by making traction control commit its torque cut from the final load-transfer traction limit instead of the preliminary estimate, keeping high-power dirt launches tied to the actual available driven grip.',
    '2026-07-23 13:17 EDT - Continued the race physics audit by normalizing saved car tuning so rev limits cannot remain below redline, keeping automatic transmission shift thresholds stable for older or imported cars after redline edits.',
    '2026-07-23 13:10 EDT - Continued the race physics audit by applying terrain grip scale to fallback wheel-surface friction, preventing off-road fallback contact from reporting asphalt-like average surface grip when no full surface-model sample is present.',
    '2026-07-23 13:07 EDT - Continued the race physics audit by making the 3D chassis contact solver reduce wheel force envelopes when per-wheel tire usage is post-peak, so overloaded tires no longer shake the body with peak grip after gameplay traction has fallen away.',
    '2026-07-23 13:04 EDT - Continued the race physics audit by making live tire wear use each wheel\'s own compound wear rate instead of a car-wide average, so mixed-compound setups damage the tire that is actually fitted and slipping.',
    '2026-07-23 13:01 EDT - Continued the race physics audit by carrying car-level traction-control tuning into playtest sessions, so TC-off high-power dirt builds are not silently re-enabled by the runtime input defaults.',
    '2026-07-23 12:57 EDT - Continued the race physics audit by reducing low-speed yaw spin recovery while active high-power dirt wheelspin is overloading the driven tires, preserving recovery after lift-off without hidden stability-control damping under throttle.',
    '2026-07-23 12:52 EDT - Continued the race physics/camera audit by making third-person camera yaw blend toward travel direction during low-speed high-slip dirt launches, reducing the body-locked pivot feel when overpowered cars spin the tires.',
    '2026-07-23 12:49 EDT - Continued the race physics audit by making Car Editor Summary Sheet acceleration, braking, lateral grip, and top-speed estimates accept surface/weather context, so high-power dirt setups show loose-surface traction loss instead of asphalt-only performance.',
    '2026-07-23 12:45 EDT - Continued the race physics audit by treating stale automatic downshift RPMs as invalid after redline/rev-limit edits, keeping edited-redline upshifts from landing below the downshift point and hunting gears.',
    '2026-07-23 12:37 EDT - Continued the race physics audit by making Summary Sheet braking distances use the same tire-limited brake force and load-transfer model as runtime, so extra brake pressure cannot report impossible stopping distances once tires are saturated.',
    '2026-07-23 12:33 EDT - Continued the race physics audit by aligning AI tire heat telemetry with the same per-wheel temperatures used for traction and rolling resistance in that physics step, while carrying the heat update into the next step.',
    '2026-07-23 12:29 EDT - Continued the race physics/camera audit by adding a third-person chase anchor that follows forward motion quickly but lets lateral drift lag visibly, reducing the body-locked pivot/orbit feel during slides.',
    '2026-07-23 12:18 EDT - Continued the race physics audit by giving AI cars live per-wheel tire temperature and hot-pressure grip loss, so sustained high-power dirt wheelspin degrades AI rear traction like the player car.',
    '2026-07-23 12:04 EDT - Continued the race physics audit by deriving automatic upshift and downshift thresholds from the tuned redline and rev limit, preventing stale preset shift RPMs after transmission tuning changes.',
    '2026-07-23 11:57 EDT - Continued the race physics audit by sending combined-slip-reduced brake and drive force maps into player and AI 3D chassis physics, so trail braking while cornering cannot still shake the body with raw over-limit tire force.',
    '2026-07-23 11:47 EDT - Continued the race physics audit by capping partial limited-slip differential axle traction to the force that its actual split-grip torque share can support, preventing the weaker driven tire from being overdriven.',
    '2026-07-23 11:38 EDT - Continued the race physics audit by making player and AI lateral grip use each wheel\'s remaining friction-circle capacity after longitudinal load, so 1200 HP RWD dirt throttle consumes rear cornering grip instead of retaining axle-average grip.',
    '2026-07-23 11:29 EDT - Continued the race physics audit by constraining 3D chassis per-wheel longitudinal and lateral tire forces to the same friction circle, preventing combined throttle-and-cornering loads from exceeding available grip.',
    '2026-07-23 11:24 EDT - Continued the race physics/camera audit by smoothing third-person camera vertical-velocity cues separately from terrain slope, reducing bump and hill jitter without losing road-elevation anticipation.',
    '2026-07-23 11:15 EDT - Continued the race physics audit by calibrating the stock Civic Type R tire grip against documented acceleration targets and removing the Summary Sheet acceleration estimator floor that made powerless cars creep forward.',
    '2026-07-23 10:59 EDT - Continued the race physics audit by separating engine torque command from driven-wheel contact load, so partial or zero driven contact no longer hides throttle demand before traction, wheelspin, and telemetry are calculated.',
    '2026-07-23 10:51 EDT - Continued the race physics audit by preserving frame-start road distance for crest detection and zeroing stale wheel-contact loads on same-frame lift-off, so steering, brake, and drive forces cannot get an extra grounded frame after a sharp drop.',
    '2026-07-23 10:45 EDT - Continued the race physics/camera audit by smoothing third-person camera road elevation, horizon, hill pitch, and near-plane boost across bump frames while still snapping on resets and large terrain discontinuities.',
    '2026-07-23 10:39 EDT - Continued the race physics audit by preserving signed AI curve acceleration through load transfer and 3D lateral tire forces, so left and right turns mirror physically instead of always loading the same side.',
    '2026-07-23 10:33 EDT - Continued the race physics audit by feeding player and AI engine-braking tire force into the 3D chassis contact solver, so lift-off/coast deceleration affects suspension pitch and wheel forces instead of only speed telemetry.',
    '2026-07-23 10:29 EDT - Continued the race physics audit by routing player and AI engine braking through differential decel force sharing, so lift-off/coast behavior can use decel lock settings instead of reusing throttle-side accel sharing.',
    '2026-07-23 10:11 EDT - Continued the race physics audit by syncing brake balance tuning with the runtime front brake bias value, so the brake screen shows the same front/rear split that the tire-limited braking model actually uses.',
    '2026-07-23 10:01 EDT - Continued the race physics audit by reducing direct upward terrain-follow velocity in the 3D suspension model, so small fast dirt bumps are damped by the springs instead of launching the chassis into repeated bounce.',
    '2026-07-23 09:53 EDT - Continued the race physics audit by reducing bicycle-model yaw correction during large high-speed body-vs-travel slides, so loose-surface steering no longer regains artificial pivot authority while the car is still sideways.',
    '2026-07-23 09:42 EDT - Continued the race physics audit by charging tire slip wear to the wheel that is actually slipping, so rear-drive 1200 HP dirt burnouts destroy rear tires without falsely wearing the non-driven fronts.',
    '2026-07-23 09:29 EDT - Continued the race physics audit by removing hidden traction-control grip from post-peak tire efficiency, so TC helps by cutting torque while sustained 1200 HP dirt pulls still overload the tires and show residual wheelspin.',
    '2026-07-23 09:19 EDT - Added delayed route-center respawn coverage so airborne cars with stale high chassis height are reset back to realistic ride height with rebuilt suspension load instead of reappearing above the track.',
    '2026-07-23 11:04 EDT - Continued the race physics audit by reducing how much aero downforce becomes usable tire load on loose surfaces, keeping physical downforce telemetry while preventing high-speed dirt and gravel from feeling artificially planted.',
    '2026-07-23 10:56 EDT - Continued the race physics/camera audit by making large body-vs-travel slip angles reduce hidden velocity alignment and yaw assist, so sustained dirt slides keep drift separation instead of snapping travel yaw back to the car body.',
    '2026-07-23 10:48 EDT - Continued the race physics audit by removing the hidden drive-traction boost from locked differentials and centered AWD, leaving traction gains to the actual per-axle differential limit model instead of adding extra fantasy grip.',
    '2026-07-23 10:40 EDT - Continued the race physics audit by steepening tire load sensitivity, especially on loose surfaces, so weight transfer and aero load no longer grant overly efficient grip to overloaded tires during high-power launches.',
    '2026-07-23 10:32 EDT - Continued the race physics/camera audit by keeping third-person chase camera placement tied to sampled ground elevation instead of chassis body height, reducing hill/airborne zoom and pivot artifacts during drift.',
    '2026-07-23 10:24 EDT - Continued the race physics audit by initializing 3D vehicle wheel compression and normal load directly from spawn/respawn geometry, preventing reset states from starting with contact-marked wheels that still have zero suspension load.',
    '2026-07-23 10:16 EDT - Continued the race physics audit by making non-ABS locked braking fall below peak tire force on loose surfaces, with per-wheel sliding-efficiency telemetry so lockup no longer preserves ideal threshold braking force.',
    '2026-07-23 10:08 EDT - Continued the race physics audit by preventing combined-slip longitudinal loss from double-counting pure straight-line wheelspin, so post-peak drive traction handles launches while combined-slip loss is reserved for meaningful lateral tire usage.',
    '2026-07-23 10:00 EDT - Continued the race physics audit by making the Car Editor Summary Sheet acceleration estimator use the same post-peak traction helper as runtime playtest physics, removing a stale private residual-grip shortcut for high-power launches.',
    '2026-07-23 09:52 EDT - Continued the race physics audit by lowering residual post-peak longitudinal grip during severe loose-surface wheelspin, so full-throttle 1200 HP dirt launches lose more usable drive force instead of retaining asphalt-like traction authority.',
    '2026-07-23 09:44 EDT - Continued the race physics/camera audit by reducing bicycle-model yaw correction and passive yaw damping during severe loose-surface power overuse, so 1200 HP dirt launches slide and rotate instead of being held by hidden pivot assist.',
    '2026-07-23 09:36 EDT - Continued the race physics audit by feeding AI per-wheel drive, brake, longitudinal-slip, and lateral-slip telemetry into the 3D chassis contact solver so AI suspension/contact behavior reflects the same tire forces used by gameplay physics.',
    '2026-07-23 09:28 EDT - Continued the race physics/camera audit by making third-person camera yaw lean harder toward velocity yaw during high-slip drift, keeping the chase view behind actual travel instead of retaining body-yaw orbit bias.',
    '2026-07-23 09:20 EDT - Updated the Car Editor tuning Weight screen so the former weight-balance action opens a Weight panel with both vehicle-mass and front-balance sliders wired into race tuning.',
    '2026-07-23 09:12 EDT - Continued the race physics audit by converting normalized ride-height and suspension-travel tuning into realistic physical meters, fixing WRX defaults that displayed near 20 inches high and preventing route-center respawns from preserving stale high body height.',
    '2026-07-23 09:04 EDT - Continued the race physics audit by giving AI cars persistent longitudinal wheelspin relaxation, so high-power loose-surface AI traction builds and recovers over time like the player instead of snapping to an instant algebraic grip cap.',
    '2026-07-23 08:56 EDT - Continued the race physics/camera audit by removing lagged third-person chase placement yaw, keeping the chase camera directly behind live travel camera yaw during drifts instead of sliding beside the car.',
    '2026-07-23 08:48 EDT - Continued the race physics audit by exposing tire contact scale in live playtest slip telemetry and adding uphill, downhill, and airborne grade-force coverage so hill gravity cannot affect a fully airborne car.',
    '2026-07-23 08:40 EDT - Continued the race physics audit by increasing baseline loose-surface bump chatter and low-speed normal-load variation, so dirt and gravel traction is no longer unrealistically smooth when no explicit segment bumpiness is authored.',
    '2026-07-23 08:32 EDT - Continued the race physics audit by sharpening tire compound mismatch on loose surfaces, so tarmac/rain/drift tires lose much more dirt, gravel, mud, snow, and slush grip while rally/offroad/snow compounds keep their intended advantage.',
    '2026-07-23 08:24 EDT - Continued the race physics audit by reducing how much aero downforce becomes usable tire load on loose surfaces, so high-speed dirt and gravel cars do not become asphalt-planted while drag and physical downforce telemetry remain intact.',
    '2026-07-23 08:16 EDT - Continued the race physics audit by carrying wheelspin drivetrain unload through throttle lift-off, so high-power dirt wheelspin recovers with engine/driveline inertia instead of instantly snapping back to road-coupled RPM.',
    '2026-07-23 08:08 EDT - Continued the race physics audit by reducing grounded yaw-rate correction and passive yaw damping when tires are overloaded, so high-power dirt slides are not pulled back into a hidden bicycle-model pivot.',
    '2026-07-23 08:00 EDT - Continued the race physics audit by gating 3D vehicle yaw control to wheel contact, so fully airborne cars preserve yaw angular momentum instead of blending toward a grounded control yaw.',
    '2026-07-23 07:52 EDT - Continued the race physics audit by letting severe throttle wheelspin break out of launch steering alignment, so overpowered dirt launches can yaw and drift even while the car is still crawling behind the start line.',
    '2026-07-23 07:44 EDT - Continued the race physics audit by letting live tire temperature raise effective tire pressure per wheel, so sustained wheelspin narrows grip through hot pressure while also increasing heat and wear telemetry.',
    '2026-07-23 07:36 EDT - Continued the race physics audit by gating effective handbrake slip to rear-axle contact, so rear-lock yaw and grip loss do not persist when rear wheels are unloaded over crests.',
    '2026-07-23 07:28 EDT - Continued the race physics audit by letting locked/LSD drivetrain force sharing route zero tire force to unloaded driven wheels, keeping per-wheel telemetry aligned with actual tire capacity over crests.',
    '2026-07-23 07:20 EDT - Continued the race physics audit by making ABS less perfect on loose surfaces, targeting a lower effective brake cap with more pulse leak so snow and dirt braking do not behave like ideal threshold braking.',
    '2026-07-23 07:12 EDT - Continued the race physics audit by making live traction-control torque cuts respond over time instead of applying a perfect one-frame clamp, with telemetry for target versus applied TC intervention.',
    '2026-07-23 07:04 EDT - Continued the race physics audit by reducing travel/body velocity alignment when tires are over the friction circle, so overpowered dirt slides keep more drift separation instead of being artificially pulled back into a pivot.',
    '2026-07-23 06:56 EDT - Continued the race physics audit by allowing analytic lateral load transfer to fully unload inside tires without phantom minimum grip while preserving total axle load.',
    '2026-07-23 06:48 EDT - Continued the race physics audit by sharpening loose-surface post-peak tire falloff and lowering residual driven traction when overpowered cars exceed the friction circle without traction control.',
    '2026-07-23 06:40 EDT - Continued the race physics audit by gating 3D suspension pitch/roll correction to actual wheel contact, so airborne cars preserve pitch and roll angular momentum instead of self-leveling or tilting from tire-control forces in mid-air.',
    '2026-07-23 06:32 EDT - Continued the race physics audit by making AI lateral combined-slip usage use dynamic transferred wheel loads, and added a crest lift-off regression so airborne cars preserve turn yaw momentum without adding steering yaw after the wheels unload.',
    '2026-07-23 06:24 EDT - Continued the race physics/camera audit by separating live third-person camera yaw from a smoothed chase-placement yaw, reducing orbit-like camera snaps during drift while keeping the view aligned to travel direction.',
    '2026-07-23 06:16 EDT - Continued the race physics audit by making dynamic player tire loads use tire-force longitudinal acceleration instead of raw pre-combined acceleration, preventing raw engine demand from inflating cornering load on overpowered dirt launches.',
    '2026-07-23 06:08 EDT - Continued the race physics audit by giving AI braking the same preliminary tire-limited load-transfer pass as the player, with brake-state telemetry for loose-surface parity checks.',
    '2026-07-23 06:00 EDT - Continued the race physics audit by basing player brake load transfer on preliminary tire-limited braking force instead of pedal demand, so loose-surface braking only shifts weight from deceleration the tires can actually generate.',
    '2026-07-23 05:52 EDT - Continued the race physics audit by basing player and AI drive load transfer on a preliminary tire-limited applied force instead of raw engine demand, so overpowered dirt launches cannot gain fantasy rear load from throttle alone.',
    '2026-07-23 05:44 EDT - Continued the race physics audit by making player longitudinal speed integrate the combined-slip-applied tire force directly, matching AI instead of applying raw force plus a separate post-correction.',
    '2026-07-23 05:36 EDT - Continued the race physics audit by adding aerodynamic downforce back onto known 3D contacted wheel loads for player and AI tire capacity while keeping airborne wheels unloaded.',
    '2026-07-23 05:28 EDT - Continued the race physics audit by correcting road-car frontal-area and rolling-resistance estimates, keeping untouched stock top-speed summaries on documented targets while modified power curves use physical drag-limited top speed.',
    '2026-07-23 05:20 EDT - Continued the race physics audit by making AI combined-slip and lateral telemetry honor resolved wheel contact loads, so partially airborne AI cars no longer treat unloaded wheels as available lateral grip.',
    '2026-07-23 05:12 EDT - Continued the race physics audit by making player and AI drive force plus engine braking use driven-wheel load scale instead of total wheel contact count, so loaded driven tires keep drivetrain authority over crests.',
    '2026-07-23 05:04 EDT - Continued the race physics audit by removing an extra contact-count brake-force scale after per-wheel normal-load limits are applied, so partially airborne braking uses the loaded tires instead of being double-penalized.',
    '2026-07-23 04:56 EDT - Continued the race physics audit by separating lateral tire speed buildup from aggregate wheel-count contact scaling, so partially loaded axles use their actual normal loads instead of an extra arbitrary contact penalty.',
    '2026-07-23 04:48 EDT - Continued the race physics audit by making playtest lateral state come from the car world-position route projection instead of a tiny synthetic drift accumulator, so road view, hazards, and fallback car placement track real slide offset.',
    '2026-07-23 04:40 EDT - Continued the race physics audit by making zero-load wheels contribute zero tire capacity/usage and gating direct steering yaw authority to front-axle contact, so cresting rear-only contact cannot steer the car in mid-air.',
    '2026-07-23 04:32 EDT - Continued the race physics audit by making driven traction limits differential-aware, so open diffs are limited by the low-grip drive wheel while locked diffs can use the grippier tire.',
    '2026-07-23 04:24 EDT - Continued the race physics audit by aligning the acceleration estimator with runtime launch RPM and drive calibration, then retuning stock WRX/BRZ/Civic values against documented acceleration and trap-speed ranges.',
    '2026-07-23 04:16 EDT - Continued the race physics audit by correcting the stock WRX drag coefficient from an unrealistic 0.08 to a road-car value and adding runtime aero-resistance coverage.',
    '2026-07-23 04:08 EDT - Continued the race physics audit by making AI longitudinal tire grip use the same per-wheel compound, pressure, weather, terrain, and damage resolver as player tire grip.',
    '2026-07-23 04:00 EDT - Continued the race physics audit by separating actual 3D wheel loads from analytic reference loads so player and AI tire load sensitivity stays active while contact loads remain authoritative.',
    '2026-07-23 03:52 EDT - Continued the race physics audit by making AI longitudinal traction, braking, grade, and rolling resistance honor known 3D wheel contact loads instead of analytic fallback grip.',
    '2026-07-23 03:44 EDT - Continued the race physics audit by making the 3D suspension body follow rising terrain contact planes so uphill wheel contact does not let the chassis sink through the sampled road height.',
    '2026-07-23 03:36 EDT - Continued the race physics audit by making known 3D wheel normal loads authoritative for player tire capacity, so cresting or zero-load wheels no longer keep static fallback grip.',
    '2026-07-23 03:28 EDT - Continued the race physics audit by exposing ABS requested/applied brake force, tire limit, and per-wheel intervention telemetry without hiding raw brake demand.',
    '2026-07-23 03:20 EDT - Continued the race physics audit by feeding raw steering geometry into the live tire solver before applying the current grip cap, avoiding a duplicate fixed-g steering limit.',
    '2026-07-23 03:12 EDT - Continued the race physics audit by removing duplicate tire-damage grip scaling so tire wear affects the damaged wheel through per-wheel grip instead of also lowering global grip.',
    '2026-07-23 03:04 EDT - Continued the race physics audit by removing duplicate tire-temperature grip scaling so heat affects each wheel once through per-wheel grip, with resolved grip telemetry.',
    '2026-07-23 02:56 EDT - Continued the race physics audit by replacing the Summary Sheet acceleration estimator fixed traction shortcut with driven-wheel load-sensitive traction and post-peak drive falloff.',
    '2026-07-23 02:48 EDT - Continued the race physics audit by applying combined-slip longitudinal force correction and telemetry to AI cars, so AI throttle and braking share tire grip with curve demand like the player.',
    '2026-07-23 02:39 EDT - Continued the race physics audit by exposing combined-slip longitudinal applied force telemetry and covering dirt trail braking so braking and cornering share finite tire grip.',
    '2026-07-23 02:31 EDT - Continued the race physics audit by feeding longitudinal wheelspin back into drivetrain RPM, so high-power loose-surface launches flare toward redline instead of staying road-speed coupled.',
    '2026-07-23 02:22 EDT - Continued the race physics audit by making combined tire slip reduce longitudinal drive/brake force too, so cornering and throttle share the same finite tire grip instead of only reducing lateral force.',
    '2026-07-23 02:14 EDT - Continued the race physics audit by preserving airborne yaw momentum and travel direction, gating tire yaw damping, spin recovery, velocity alignment, and scrub to actual wheel contact.',
    '2026-07-23 02:06 EDT - Continued the race physics audit by making manual shifts temporarily clutch-disengage engine RPM from wheel RPM, with shift clutch and torque-cut telemetry during gear changes.',
    '2026-07-23 01:58 EDT - Added RWD/AWD/FWD drivetrain buttons to the Car Editor Transmission tuning screen so drivetrain can be changed alongside Manual/Auto and gearing controls.',
    '2026-07-23 01:51 EDT - Continued the race physics audit by centralizing longitudinal aero drag and rolling resistance so player, AI, and acceleration estimates use physical frontal-area speed-squared drag instead of diverging force shortcuts.',
    '2026-07-23 01:42 EDT - Continued the race physics audit by adding tire self-aligning steering correction so released steering unwinds from front slip angle instead of relying only on controller recentering.',
    '2026-07-23 01:34 EDT - Continued the race physics audit by adding longitudinal wheelspin relaxation so loose-surface tire spin builds and decays over time instead of snapping directly to each frame of drive demand.',
    '2026-07-23 01:26 EDT - Continued the race physics audit by placing the third-person chase camera behind the live travel/camera yaw during drifts instead of behind body yaw while looking along velocity yaw.',
    '2026-07-23 01:19 EDT - Continued the race physics audit by separating raw engine drive demand from traction-control-cut and final applied tire force, so overpowered dirt launches still expose demand, TC intervention, residual wheelspin, and applied-force telemetry.',
    '2026-07-23 01:11 EDT - Continued the race physics audit by letting lateral tire force rotate the car travel vector before residual grip alignment, reducing pivot-like steering feel and exposing velocity-yaw force telemetry.',
    '2026-07-23 01:03 EDT - Continued the race physics audit by wiring normalized Car Editor spring, bump, rebound, and anti-roll tuning into the live 3D wheel-contact solver, preserving explicit physical spring/damper rates, and exposing resolved suspension rates on wheel telemetry.',
    '2026-07-23 00:55 EDT - Continued the race physics audit by replacing fixed tire-pressure penalties with compound/surface pressure targets, tire-size grip effects, pressure-driven rolling resistance, heat, wear, and live pressure telemetry.',
    '2026-07-23 00:48 EDT - Continued the race physics audit by adding driven-wheel engine braking for player and AI cars, so lift-off coasting in gear decelerates through drivetrain drag and consumes tire capacity instead of behaving like neutral rolling drag.',
    '2026-07-23 00:41 EDT - Continued the race physics audit by adding yaw inertia and front/rear lateral-force yaw moments, so steering and drift rotation are influenced by car mass distribution instead of only chasing a target bicycle yaw rate.',
    '2026-07-23 00:34 EDT - Continued the race physics audit by adding tire load sensitivity to player and AI drive, brake, and lateral tire limits, so weight transfer increases absolute tire capacity without unrealistically preserving the same grip coefficient under heavy load.',
    '2026-07-23 00:27 EDT - Continued the race physics audit by adding front/rear tire slip-angle relaxation, making lateral force build over tire travel distance instead of snapping instantly to steering input, while widening longitudinal tire over-demand telemetry so 1200 HP loose-surface launches still drive the post-peak tire curve hard.',
    '2026-07-23 00:19 EDT - Continued the race physics audit by applying acceleration load transfer before player and AI drive traction is capped, so hard throttle unloads front tires, loads rear tires, affects per-wheel torque share, and shows drive normal loads in telemetry.',
    '2026-07-23 00:12 EDT - Fixed Car Editor power-curve dragging after the tuning-panel move by clearing stale tuning hit regions on redraw and making the active power-curve graph win pointer input before old slider regions can steal it.',
    '2026-07-23 00:08 EDT - Continued the race physics audit by turning authored segment bumpiness into deterministic per-wheel normal-load variation at speed, feeding rough-road load pulses into drive, brake, and lateral traction, and exposing bump load scales in telemetry.',
    '2026-07-23 00:04 EDT - Continued the race physics audit by adding an explicit slide recovery yaw moment when steering input is correcting rotation, exposing countersteer recovery telemetry, and covering recovery steering against steering that feeds the spin.',
    '2026-07-22 23:56 EDT - Continued the race physics audit by applying forward braking load transfer before tire-limited brake force is capped, exposing brake normal loads in telemetry, and covering front capacity/rear unload behavior in focused braking tests.',
    '2026-07-22 23:52 EDT - Continued the race physics audit by making the stock acceleration estimator report quarter-mile time and trap speed through the shared torque/power force model, adding drivetrain-specific launch and high-speed losses, and replacing the slow full-editor stock simulator test with a deterministic sub-second validation.',
    '2026-07-22 23:46 EDT - Continued the race physics audit by constraining AI acceleration with the same engine, gearing, wheel-load, aero drag, grade, and post-peak traction limits as player cars, and expanded telemetry HUD readouts for drive demand, tire health, aero load, power-yaw instability, and AI traction demand.',
    '2026-07-22 23:36 EDT - Continued the race physics audit by distinguishing uninitialized 3D wheel normal loads from real zero-load contacts, preserving launch drivetrain coupling while still letting genuinely unloaded wheels free-rev.',
    '2026-07-22 23:31 EDT - Continued the race physics audit by factoring engine drive force into torque-limited and power-limited components, exposing engine-drive telemetry for limiter/shift/traction cuts, and testing high-speed acceleration as power-limited.',
    '2026-07-22 23:29 EDT - Continued the race physics audit by feeding live tire temperature into wear, exposing tire health in telemetry, and covering high-power dirt wheelspin heating and degrading rear tires over sustained abuse.',
    '2026-07-22 23:26 EDT - Continued the race physics audit by making driven-wheel load coupling use actual 3D suspension normal force, so zero-load contacted wheels free-rev instead of receiving static fallback grip while loaded wheels stay road-coupled.',
    '2026-07-22 23:24 EDT - Continued the race physics audit by making drivetrain differential tuning bias live drive force toward higher-capacity wheels on split grip and making ABS brake-lock telemetry reflect modulated brake force instead of uncapped pedal request.',
    '2026-07-22 23:20 EDT - Continued the race physics audit by moving Car Editor aero from a hidden grip multiplier into speed-squared front/rear downforce added to wheel normal loads, with live telemetry for aero load and per-wheel normal force.',
    '2026-07-22 23:15 EDT - Continued the race physics audit by adding a surface-aware post-peak tire load curve so combined throttle/brake/steering demand rolls off usable lateral grip earlier on loose surfaces, with telemetry for front and rear post-peak grip.',
    '2026-07-22 23:12 EDT - Tightened the Car Editor power-curve fix by allowing padded graph hits after the tuning-screen move and resetting the preview restart debounce timer on each tuning input so the preview reloads only after three idle seconds.',
    '2026-07-22 23:09 EDT - Continued the race physics audit by adding deterministic torque-overload yaw instability for overpowered loose-surface launches and routing live drive force through drivetrain and center-differential per-wheel torque shares instead of equal AWD force.',
    '2026-07-22 22:58 EDT - Started the race physics realism audit by making third-person camera yaw follow vehicle travel direction during slides, lowering loose-surface grip, removing duplicate tire-grip multiplication from drive limits, and adding post-peak wheelspin traction falloff for high-power dirt launches.',
    '2026-07-22 22:45 EDT - Fixed Car Editor Tune > Power Curve graph dragging after the menu move, and debounced Car Editor preview restarts so tuning changes reload the preview only after input has been idle for three seconds.',
    '2026-07-22 22:33 EDT - Moved Car Editor Summary Sheet under Tools, kept Power Curve under Tune, made Tools a summary-only drawer, refreshed preview sessions when tuning changes, kept preview resets from reopening menus, and made Summary Sheet acceleration use edited HP/torque curves.',
    '2026-07-22 22:15 EDT - Made Car Editor Summary Sheet acceleration respond to edited power/torque curves, expanded performance estimates so every performance tuning control has a measurable effect, added Drift tires, and added File > Load Preset for Race, Rally, Offroad, and Drift full-car tune bundles.',
    '2026-07-22 21:57 EDT - Changed Car Editor gear-ratio overflow to gesture scrolling instead of Up/Down buttons, converted tire size controls to snapping sliders, moved Final Drive/redline/rev-limit controls into Transmission, renamed the Tune menu item to Transmission, and added a Summary Sheet stats panel.',
    '2026-07-22 21:41 EDT - Made low-RPM Car Editor power-curve points easier to select, moved the RPM x1000 axis label to the left edge, removed power-curve edit-mode status text, rebuilt Tires into Tire Type and Tire Size sections with validated size choices, and matched Car Editor aero/suspension units to Race Editor tuning.',
    '2026-07-22 21:13 EDT - Added horizontal breathing room to the Car Editor power-curve graph by starting the RPM axis at zero and extending slightly past max rev so edge points are easier to edit.',
    '2026-07-22 21:12 EDT - Split Car Editor Final Drive redline and rev-limit tuning, extended the power curve graph to max rev with a dotted redline marker, updated the tach red band from tuned redline/rev limit, and added scroll controls for long gear-ratio lists.',
    '2026-07-22 21:01 EDT - Kept Car Editor portrait Menu on Tune after selecting a tuning item, and removed the remaining Tune panel title/helper copy so tuning controls start at the top.',
    '2026-07-22 21:00 EDT - Removed the focused Tune panel header and Menu > Tune helper sentence from Car Editor tuning screens, moving controls up into the freed space.',
    '2026-07-22 20:56 EDT - Removed the Tune Setup heading and background tuning summary copy from Car Editor Tune panels so only the selected tuning controls are visible.',
    '2026-07-22 20:42 EDT - Removed the Drive Setup heading and drivetrain/power/weight summary copy from the Car Editor Drive power-curve panel so the screen focuses on the curve controls.',
    '2026-07-22 19:39 EDT - Cleaned up Car Editor Tune menu labels, moved tire-size presets into Tires, and added a Gearing panel with per-gear ratio sliders for the selected transmission.',
    '2026-07-22 19:01 EDT - Fixed Car Editor Tune panel input so Manual/Auto and other focused Tune buttons respond to pointer taps, and prevented embedded preview sessions from stealing portrait menu input.',
    '2026-07-22 18:51 EDT - Changed Car Editor Tune panels to stay focused on the selected Menu > Tune item, hiding the all-tuning tab strip and making Transmission Type show selectable Manual/Auto buttons.',
    '2026-07-22 18:45 EDT - Fixed Car Editor portrait Tune submenu taps so Transmission Type closes the menu sheet and reveals the drive tuning controls instead of leaving the menu over the panel.',
    '2026-07-22 18:33 EDT - Rebuilt the Car Editor Tune panel with drivetrain buttons, per-wheel tire picks and tarmac reset, pressure/brake/gearing/diff/alignment/aero/suspension sliders, tire-size presets, redline and gear-count controls, ride-height/travel tuning, and engine SFX loudness.',
    '2026-07-22 18:17 EDT - Retuned picked engine SFX playback to follow the procedural rev curve across the full RPM range and regenerated built-in engine SFX loops as seamless versioned samples to avoid end-click crackle.',
    '2026-07-22 18:06 EDT - Fixed Race and Car Editor engine SFX loops to clean up by race-engine key, update loop pitch from live RPM, and moved transmission, drivetrain, engine SFX, and weight-balance controls into the Car Editor Tune menu so the power-curve panel has more graph room.',
    '2026-07-22 17:45 EDT - Changed Car Editor Open SFX to pick project SFX files as engine sounds, seeded editable SFX documents for the built-in engine profiles, and kept car engineProfile settings as playback fallbacks.',
    '2026-07-22 17:36 EDT - Kept the Car Editor power-curve edit row to exactly TQ, HP, Add, and Del while preserving the uppercase TQ/HP labels through the shared button renderer.',
    '2026-07-22 17:05 EDT - Simplified the Car Editor power-curve controls to TQ, HP, Add, and Del, with a fixed 1200 max graph scale and guarded point deletion.',
    '2026-07-22 16:47 EDT - Updated the Car Editor power-curve graph with shared HP/ft-lb hundreds labels on the left and RPM x1000 labels along the bottom.',
    '2026-07-22 15:31 EDT - Changed the Car Editor Drive root to jump straight to the power-curve editing screen with drivetrain buttons, weight-balance slider, engine sound controls, SFX editor access, torque/HP edit modes, add-point, and draggable curve points.',
    '2026-07-22 15:18 EDT - Changed the Car Editor Art root menu to jump straight to the body art canvas state while keeping body-panel controls available for art, reset, geom overlay, and turn-frame picks.',
    '2026-07-22 13:18 EDT - Kept the Race Editor third-person chase camera from going underground by shortening the chase distance near raised terrain and guarding the resolved camera height above local ground.',
    '2026-07-22 13:10 EDT - Made the Race Editor Skybox settings editable with project art selection, north/vertical offset sliders, reset controls, and an in-game skyline preview that uses the same skybox render path as playtest.',
    '2026-07-22 12:55 EDT - Shifted Race Editor art skyboxes upward by anchoring the source horizon in the middle third of the image, exposing more lower-ground detail during hill climbs and descents.',
    '2026-07-22 12:51 EDT - Moved the Race and Car Editor third-person chase camera farther rearward so the full car body and shadow fit more comfortably in playtest framing.',
    '2026-07-22 12:46 EDT - Restored the destination completion percentage under the Race Editor playtest time while keeping the minimap percentage and tach progress bars removed.',
    '2026-07-22 12:27 EDT - Cleaned up the Race Editor playtest HUD by changing the minimap player marker to a dot, removing completion percentages and progress bars, showing reverse speed as a positive mph value, removing tach RED/bar clutter, and moving FPS/draw-call stats behind a pause-menu Debug HUD toggle.',
    '2026-07-22 11:44 EDT - Stopped Race and Car Editor playtest Start and Select hitboxes from repainting blue editor buttons over the Level-style handheld pills, leaving the visible controls entirely owned by the shared MobileControls renderer.',
    '2026-07-22 11:37 EDT - Matched Race and Car Editor mobile playtest gamepad presentation to the Level Editor standard by always drawing the shared handheld shell and virtual D-pad, R/G, Start, and Select controls in portrait and landscape, even when a physical gamepad is connected.',
    '2026-07-22 10:36 EDT - Kept saved Race Editor playtest cars distinct by file name when duplicate car document ids exist, fixed player custom car billboards to use stable third-person chase sizing, and drew the Geom overlay even when the Three procedural car already rendered.',
    '2026-07-21 23:54 EDT - Routed projected in-game car sprites through the shared Car Editor billboard renderer, grounded default shadows to sampled terrain height, and rendered the Geom debug overlay in-game when enabled on a car.',
    '2026-07-21 23:37 EDT - Kept overridden Car Editor body art flat on the center billboard anchor over hills and forced the built-in default shadow under custom body art when no custom shadow asset is selected.',
    '2026-07-21 23:13 EDT - Placed the Car Editor Geom overlay toggle in Art -> Body next to Reset, keeping it visible on narrow panels while overlaying projected physics body and wheel geometry over custom art.',
    '2026-07-21 22:35 EDT - Fixed geometric car body pitch conversion so uphill physics pitch renders front-up in both Three and 2D procedural third-person car bodies.',
    '2026-07-21 22:24 EDT - Kept override car body graphics as upright billboards anchored to the rear of the physical car while leaving tire graphics tied to physical wheel projections.',
    '2026-07-21 22:12 EDT - Corrected Three procedural car hill pitch handling for the white reference body and stopped Car Editor preview engine/tire audio when the preview is reset or the editor exits.',
    '2026-07-21 22:03 EDT - Moved the shared Race and Car Editor third-person chase camera rearward so the full procedural vehicle geometry stays visible, and scaled override body billboards from the live projected vehicle depth.',
    '2026-07-21 21:51 EDT - Let Doodad Editor plant offsets scale to one full doodad height instead of a fixed 20m cap, with Race Editor placement and doodad document normalization honoring the deeper proportional values.',
    '2026-07-21 21:39 EDT - Restored Race Editor third-person playtest cars to use the geometric/procedural reference body and wheel placement, while keeping Car Editor artwork overrides on the compact billboard sizing path.',
    '2026-07-21 21:36 EDT - Raised Doodad Editor visual and hitbox size limits to 500m through shared doodad size constants so large scenery-scale doodads survive editing, saving, loading, and Race Editor placement.',
    '2026-07-21 20:36 EDT - Fixed in-game projected race car sprites to use the same Car Editor billboard width basis instead of widening side-angle cars from vehicle length until they could span the road.',
    '2026-07-21 20:35 EDT - Consolidated portrait editor button chrome so canvas and DOM editor controls share the same rounded RTG Studio radius, accent strip, gradient fill, and focus outline instead of drifting between square and rounded treatments.',
    '2026-07-21 20:31 EDT - Aligned race doodad planting by sampling doodad art and hitbox footprints from the same RaceSurfaceModel terrain points and forcing cached Three doodads to rebuild when the road or terrain surface revision changes.',
    '2026-07-21 19:42 EDT - Optimized the Race Editor top-down road and terrain placement preview by using the lightweight canonical surface bake instead of the heavy terrain debug bake and capping long-route section drawing for smoother load and panning.',
    '2026-07-21 19:33 EDT - Added a default Race Editor top-down road and terrain surface preview from the same canonical surface bake used by playtest so doodad and tree placement can be judged against the real road corridor.',
    '2026-07-21 19:10 EDT - Fixed race playtest drivetrain RPM coupling so airborne driven wheels unload the engine and let it free-rev in gear while tire drive and brake forces remain disabled off the ground.',
    '2026-07-21 10:02 EDT - Improved race doodad rendering performance by caching normalized doodad documents, reusing unchanged Three doodad mesh groups between frames, and avoiding repeated texture upload flags for cached doodad materials.',
    '2026-07-21 09:53 EDT - Fixed MIDI Record touch landscape popups so Settings draws as a visible landscape overlay and Virtual opens in a full record overlay instead of being clipped inside the piano.',
    '2026-07-21 09:46 EDT - Raised the MIDI Record touch landscape pedal strip so it no longer overlaps the virtual instrument and moved record-mode virtual instrument popup buttons onto the shared blue editor chrome.',
    '2026-07-21 09:41 EDT - Fixed MIDI Record touch landscape so the More popup draws and handles taps above the piano, and removed the Pedal Board title from record-mode pedal strips in portrait and landscape.',
    '2026-07-21 09:36 EDT - Removed the old Quant/Count In/Click settings rail and note preview from MIDI Record touch landscape, leaving the lower virtual instrument at half-screen height with the pedal strip above it.',
    '2026-07-21 09:27 EDT - Reworked MIDI Record touch landscape as a unique screen with a horizontal top Menu/Undo/Redo/Play/More bar, a More dropdown for Virtual/Settings/Record, no right-side menu, and the pedal board above the lower virtual instrument.',
    '2026-07-21 09:19 EDT - Made the MIDI Song touch landscape More menu scrollable like the Pixel landscape More menu, with bounded visible rows, drag-safe row activation, wheel scrolling, and scroll hints.',
    '2026-07-21 09:14 EDT - Standardized touch landscape right-menu widths against the Pixel Editor by removing wider MIDI/Cutscene and narrow Actor/SFX right-rail overrides so shared editors use one right drawer size.',
    '2026-07-21 09:09 EDT - Corrected MIDI Song touch landscape so the Song mode selector lives in the right rail while the left rail stays on the standard Menu, Undo, Redo, and Play hotbar.',
    '2026-07-21 09:02 EDT - Reworked MIDI Song touch landscape so the left hotbar shows the active Music/Edit/Tools/Vol/Pan mode with a More menu for all modes, removes the bottom mode-tab row, and suppresses the duplicate landscape zoom slider.',
    '2026-07-21 08:56 EDT - Fixed MIDI touch landscape hotbars so Grid shows Track, BPM, Repeat, and Note instead of the duplicate Menu rail, Song no longer paints the generic bottom menu, and Record landscape reserves a compact pedal strip below the shorter piano surface.',
    '2026-07-21 08:48 EDT - Fixed MIDI touch landscape grid/song by treating the empty right menu as a MIDI exception, restoring the bottom hotbar path, keeping zoom in a lower-right bottom slot, and making landscape Song/Grid root taps close the drawer after switching.',
    '2026-07-21 08:41 EDT - Fixed SFX touch landscape left menu interactions so compact rail actions skip document-history snapshots and root drawer selections close the drawer after switching panels.',
    '2026-07-21 08:35 EDT - Standardized touch landscape shell zoom placement so shared editors use the Pixel-style right submenu rail with a separate bottom-right zoom slot, Tile/Cutscene/Level reserve that right rail consistently outside gamepad slide-out mode, SFX/Race draw functional zoom sliders in that slot, and MIDI grid/song landscape keeps its bottom hotbar plus the lower-right zoom slider.',
    '2026-07-21 08:27 EDT - Fixed MIDI Composer mobile landscape rendering by resolving the viewport mode inside drawMobileLayout before the landscape branch reads it.',
    '2026-07-21 08:21 EDT - Tile Editor landscape Menu now uses the same touch root list as portrait, including Exit, and MIDI landscape root drawer taps now activate the visible menu buttons instead of closing the drawer immediately.',
    '2026-07-21 00:09 EDT - SFX Editor landscape Menu now draws its portrait-derived root buttons inside the same readable RTG Studio panel chrome as the Pixel-reference landscape menu drawer.',
    '2026-07-20 23:55 EDT - Touch editor root menus now derive landscape drawers from the same portrait root buttons, append the short Exit button to portrait roots, and align compact landscape context/play buttons with their portrait counterparts.',
    '2026-07-20 22:15 EDT - Actor Editor DOM buttons now paint the same top-half overlay over the dark blue button fill as canvas editors, fixing the visual mismatch where Actor buttons lacked the light-blue top half.',
    '2026-07-20 21:56 EDT - Portrait editor buttons now share one exported square chrome source for canvas and DOM editors, removing per-editor opacity and inline Actor style copies while preserving the shared 4px accent strip and active gradient.',
    '2026-07-20 21:09 EDT - Actor Editor portrait settings now use Pixel-style square panel/button/toggle chrome with shared gradients, 4px accent strips, hover/focus states, transparent main surface, and opaque dark settings panels.',
    '2026-07-20 16:36 EDT - Level Tile Editor portrait menus now draw above the bottom action rail so open tile/menu sheets no longer appear underneath Menu, Undo, Redo, or Play buttons.',
    '2026-07-20 16:28 EDT - Portrait File menus now use one Pixel-style sheet border by suppressing nested File drawer panels inside portrait sheets, including Level, Pixel, and MIDI.',
    '2026-07-20 16:25 EDT - Portrait editor menu typography now stays on the shared 12px menu size, including MIDI buttons and Pixel portrait action rails that previously scaled larger.',
    '2026-07-20 16:22 EDT - Actor Editor portrait sheets now match the shared portrait editor style with an opaque bottom sheet, transparent inner rails, and rounded RTG Studio menu buttons instead of square black DOM-only controls.',
    '2026-07-20 15:26 EDT - Portrait File menus now consistently use two-column command grids with a full-width sticky Exit footer, including SFX canvas drawers and Actor DOM file rails.',
    '2026-07-20 14:16 EDT - MIDI Editor portrait File now groups JSON, MIDI, MIDI ZIP, and WAV exports behind a single Export submenu and no longer draws the horizontal zoom slider over the File sheet.',
    '2026-07-19 13:49 EDT - Tile Editor portrait menu sheets now draw above the tile list and block underlying list drag hits, so File and Properties menu buttons stay visually and interactively on top.',
    '2026-07-19 13:45 EDT - Tile Editor portrait now has a live thumbstick, Menu, Undo, Redo, and Tile context rail; Menu opens the File sheet and the Tile context button opens the Properties sheet.',
    '2026-07-19 13:22 EDT - Actor Editor portrait settings now keeps the bottom thumbstick/Menu/Undo/Redo/Actor rail hit areas local to the visible rail and prevents shared button styling from stretching those controls over each other.',
    '2026-07-19 12:48 EDT - Shared sticky File drawer exits now defensively compact legacy Exit to Main Menu labels to Exit while preserving editor-return labels, keeping portrait editor exit buttons standardized.',
    '2026-07-19 12:36 EDT - Actor Editor portrait Menu now opens the File sheet as a clean File-only state, with File tab and controller File entry no longer leaving the Actor context sheet marked open.',
    '2026-07-19 00:24 EDT - Tile Editor portrait now uses the shared mobile portrait mode flag instead of falling through to landscape chrome, and Actor portrait now matches the Pixel-style thumbstick, Menu, Undo, Redo, Context rail with File opening first.',
    '2026-07-19 00:17 EDT - Portrait editors now start with their menu sheets closed while defaulting the first opened menu to File, keeping each File drawer on the shared sticky Exit footer geometry.',
    '2026-07-19 00:08 EDT - Portrait File menus now share the same full-width sticky Exit footer geometry across canvas and DOM editors, including SFX, Cutscene, Race, Car, Doodad, and Actor.',
    '2026-07-18 21:38 EDT - Portrait editor rails now use Pixel-style icon labels consistently across Race, Car, and Doodad, and shared editor File exits now use the compact big Exit label instead of Exit to Main Menu.',
    '2026-07-18 04:37 EDT - Shared mobile File drawer sticky exits now use the compact Exit label that Pixel landscape established, while desktop File dropdowns keep the full Exit to Main Menu footer label.',
    '2026-07-18 04:32 EDT - Doodad Editor portrait File sheet now uses the same shared getDoodadFileMenuItems source as landscape and desktop, keeping Export and Import available consistently.',
    '2026-07-18 04:30 EDT - Doodad Editor menu rows now rely on shared editor spec action labels, with broad coverage requiring every shared editor command declared in the spec to provide a non-empty label.',
    '2026-07-18 04:27 EDT - Doodad Editor buttons now draw with the shared RTG Studio menu button chrome and label helpers instead of hand-rolled fill, stroke, and text styling.',
    '2026-07-18 04:24 EDT - Doodad Editor File drawers now use buildSharedEditorFileMenu for the standard New, Save, Save As, Open, Export, Import, and Exit command order.',
    '2026-07-18 04:21 EDT - Broad gamepad resolver coverage now rejects ignored mode/rootOpen/submenuOpen/focusedItemId inputs and requires viewport, mobile, connection, and active menu state across shared editors.',
    '2026-07-18 04:20 EDT - Doodad Editor gamepad landscape now passes viewport, mobile, and active menu inputs into the shared gamepad resolver so it actually enters the shared slide-out path.',
    '2026-07-18 04:17 EDT - Doodad Editor tests now exercise the real gamepad landscape draw path for focused root and submenu rows so the shared focus-ring behavior is covered at runtime.',
    '2026-07-18 04:16 EDT - Doodad Editor gamepad slide-out root and submenu rows now honor the shared planned focus state and draw the shared focus ring while keeping touch landscape rows unchanged.',
    '2026-07-18 04:13 EDT - Doodad Editor gamepad landscape now draws the shared RTG Studio gamepad hint bar with the shared editor prompt labels, matching the Pixel-style gamepad chrome.',
    '2026-07-18 04:11 EDT - Doodad Editor portrait menu roots now come from the shared editor spec, replacing the local art id with the shared artwork root while keeping the artwork hot-panel behavior.',
    '2026-07-18 04:08 EDT - Broad desktop dropdown coverage now includes Doodad Editor for live command actions, drag-safe scroll regions, mobile close clearing, click-away closure, and active-panel-open prevention.',
    '2026-07-18 04:05 EDT - Doodad Editor desktop dropdown commands now use the shared pending-hit release activation flow and close through resolveClosedDesktopDropdownState after activation.',
    '2026-07-18 04:02 EDT - Doodad Editor desktop dropdown wheel scrolling now uses the shared applyDesktopDropdownWheelScrollState path and open-root keyed dropdownScroll like the other canvas editors.',
    '2026-07-18 04:00 EDT - Doodad Editor desktop dropdowns now render through drawSharedDesktopDropdown directly, replacing the remaining local dropdown panel/row drawing while keeping shared command hit metadata.',
    '2026-07-18 03:57 EDT - Broad desktop chrome coverage now includes Doodad Editor for the shared top menu, ribbon, context panel, and dropdown drawer contracts.',
    '2026-07-18 03:56 EDT - Broad desktop hover-switch coverage now includes Doodad Editor so its top menu drawers stay on the same shared resolveDesktopDropdownHoverSwitch path as the other canvas editors.',
    '2026-07-18 03:54 EDT - Broad landscape menu coverage now requires every shared editor to opt into the Pixel-style capped right submenu and verifies the shared shell caps submenu height to the compact left rail.',
    '2026-07-18 03:52 EDT - MIDI Editor landscape touch now opts into the shared Pixel-style capped right utility drawer while keeping its grid/song bottom rail, right-drawer tab gating, and gamepad slide-out behavior unchanged.',
    '2026-07-18 03:51 EDT - Cutscene Editor landscape touch now opts into the shared Pixel-style capped right submenu while preserving its left root drawer, bottom rail, stage, and timeline layout.',
    '2026-07-18 03:49 EDT - SFX Editor landscape touch now opts into the shared Pixel-style capped right submenu so the waveform keeps more usable vertical space while the bottom transport rail and gamepad slide-out behavior stay unchanged.',
    '2026-07-18 03:47 EDT - Doodad Editor desktop top menus now use the shared hover-switch helper so open dropdown drawers can move between roots like the Pixel, Level, SFX, Cutscene, Actor, MIDI, and Race editors.',
    '2026-07-18 03:43 EDT - Doodad Editor desktop dropdowns now use the shared open/closed root state so click-away closure stays closed across redraws and root clicks follow the shared top-menu behavior.',
    '2026-07-18 03:42 EDT - Race and Car desktop left inspectors now use the shared desktop context/action split so workflow quick controls stay in a defined lower inspector region beneath the persistent context summary.',
    '2026-07-18 03:39 EDT - Actor Editor landscape touch now opts into the shared Pixel-style capped right submenu while preserving its scrollable submenu content and bottom rail controls.',
    '2026-07-18 03:38 EDT - Race, Car, and Doodad landscape touch now opt into the shared Pixel-style capped right submenu while keeping their bottom rail controls and portrait flows unchanged.',
    '2026-07-18 03:35 EDT - Doodad Editor desktop left inspector now uses the shared desktop ribbon and context panel chrome while preserving its direct artwork, size, hitbox, and collision controls.',
    '2026-07-18 03:28 EDT - Level Editor landscape now opts into the shared Pixel-style right submenu cap and uses the shared zoom surface so zoom moves below the right drawer while the bottom rail remains available for tools.',
    '2026-07-18 03:24 EDT - Shared landscape touch editor layout can now cap Pixel-style right submenus to the compact left rail and place zoom below them, keeping Pixel landscape behavior in the shared shell without changing portrait flows.',
    '2026-07-17 01:29 EDT - Pixel Editor desktop left color dock now stacks the Palette button below the brush settings chip instead of placing them side by side.',
    '2026-07-17 01:25 EDT - Pixel Editor desktop Frames keeps the header add/delete controls, removes the lower thumbnail reorder arrows, and keeps the Palette button after the brush settings chip in the left color dock.',
    '2026-07-17 01:18 EDT - Pixel Editor desktop left palette now uses a 3x3 eraser-first swatch grid, desktop Draw/Select tools return to two columns, and layer rows now keep visibility and opacity inline.',
    '2026-07-17 01:05 EDT - Pixel Editor desktop now removes the duplicate bottom palette rail, keeps brush sizing out of the left panel, and reserves a full-width bottom frame strip so side panels stop above the animation controls.',
    '2026-07-17 00:46 EDT - Pixel Editor desktop now removes Draw and Select from the top menu, groups Select and Draw tools into two-column left-panel sections, and pins recent swatches, brush, and Palette controls at the bottom of the desktop left panel.',
    '2026-07-17 00:30 EDT - Pixel Editor desktop tool grid now uses the existing compact tool label map instead of an undefined label constant, restoring desktop render startup.',
    '2026-07-17 00:15 EDT - Pixel Editor landscape root menu now shortens the main-menu exit label to Exit while preserving return-to-editor labels.',
    '2026-07-17 00:13 EDT - Pixel Editor portrait and landscape popup menus, sheets, and modals now use opaque Pixel panel fills instead of translucent menu surfaces.',
    '2026-07-16 23:45 EDT - Pixel Editor landscape Pose now keeps a More button directly under the timeline so the full pose actions remain reachable after moving Set/Delete Key out of the rail.',
    '2026-07-16 23:42 EDT - Pixel Editor landscape Pose now starts its right rail with the pose timeline and timeline zoom instead of Set/Delete Key buttons, portrait Pose removes duplicate Copy/Paste buttons, and landscape Tools shows Frames directly below Bake.',
    '2026-07-16 23:25 EDT - Pixel Editor color adjustment rails now keep Apply and Reset side by side, landscape Rigging mode now shows Build Add/Remove/More, Rig Assign/Unassign/More, and Tools Bake/More summaries, and portrait Pose actions follow the requested key/reset/clipboard/target order.',
    '2026-07-16 22:55 EDT - Pixel Editor landscape Rigging right rail now focuses on Assign, Remove, and More, with More opening the full bind menu, and the portrait Rigging bind sheet is taller so Clear fits.',
    '2026-07-16 22:52 EDT - Pixel Editor rigging bind mode now ignores stale canvas-sized UI hit boxes before routing canvas taps, so portrait and landscape rig pixel selections start normally while real rigging controls still capture touches.',
    '2026-07-16 22:49 EDT - Pixel Editor landscape Layers now opens Manage and Order as centered action modals while keeping the layer list on the right rail, and the landscape Frames rail now matches portrait with a Play button instead of Order.',
    '2026-07-16 22:42 EDT - Pixel Editor landscape Canvas menu now keeps View, Background, and Transform on the right rail, moves the selected group options into the bottom rail, and removes redundant Export and Back actions from that landscape flow.',
    '2026-07-16 22:40 EDT - Pixel Editor color adjustments are split into separate Hue, Saturation, Brightness, and Contrast tools, each with a single left-side gradient slider and right-side Apply/Reset controls in portrait and landscape rails.',
    '2026-07-16 22:27 EDT - Pixel Editor landscape File menu now keeps New, Save, Save As, and Open on the right rail, moves Import and Export into the bottom rail, and puts Exit to Main Menu at the end of the left root drawer.',
    '2026-07-16 22:20 EDT - Pixel Editor landscape bottom rail now shows contextual Canvas, Layers, Frames, and Rigging groups instead of swatches on those screens, while the zoom slider remains in the lower-right landscape slot and portrait behavior stays unchanged.',
    '2026-07-16 22:08 EDT - Pixel Editor landscape zoom slider is restored below the right submenu, with the right submenu capped to the left menu rail height and the bottom rail returned to palette-only controls.',
    '2026-07-16 21:54 EDT - Pixel Editor landscape Draw, Select, and Tools submenus now share the active item, More, and Tool Options layout, with the lower-right zoom slider restored for those tool menus.',
    '2026-07-16 21:48 EDT - Pixel Editor landscape Draw submenu now starts with the active tool, More, and Tool Options buttons; More opens the right-side tool picker and Tool Options opens the active tool controls without changing portrait or desktop flows.',
    '2026-07-16 20:57 EDT - Pixel Editor landscape bottom rail now returns to the portrait-like swatch and palette workflow instead of replacing it with active tool buttons.',
    '2026-07-16 20:26 EDT - Pixel Editor landscape now keeps the right submenu open persistently, collapses the left root drawer back to that submenu, removes the old tool-list brush settings block, and uses the bottom rail for active tool controls.',
    '2026-07-16 20:08 EDT - Pixel Editor landscape canvas taps now keep the right submenu open, so drawing on the canvas no longer dismisses the active Draw/Select menu.',
    '2026-07-16 19:59 EDT - Pixel Editor landscape right-menu actions such as Draw > Line now close only the left root drawer and keep the Draw submenu open for continued tool work.',
    '2026-07-16 19:48 EDT - Pixel Editor desktop left context panel now opens with useful draw/select tools and active tool controls first, leaving document/status details as a compact footer so desktop controls do not collide.',
    '2026-07-16 19:34 EDT - Pixel Editor landscape now uses the same eight root menu buttons as portrait and closes the landscape drawer after right-submenu commands run.',
    '2026-07-16 19:15 EDT - Landscape touch editors now keep virtual thumbsticks south of the compact left menu rail by using the shared shell thumbstick slot in Pixel, Tile Picker, Race/Car, and Doodad instead of placing the stick inside the work surface.',
    '2026-07-16 18:24 EDT - Tile Editor desktop File drawer rows now route to existing tile reset, autosave, Save As/Open, export, import, and Exit handlers instead of rendering as disabled placeholders.',
    '2026-07-16 18:23 EDT - Race and Car Editor desktop left panels now expose direct Route Tools and Car Tools controls while keeping random race generation in the File dropdown.',
    '2026-07-16 18:22 EDT - MIDI, SFX, and Cutscene desktop root menus no longer expose empty Settings drawers; their portrait Settings panels remain dynamic, and Cutscene controller System Tools now opens Stage settings instead.',
    '2026-07-16 18:21 EDT - SFX Editor desktop Import commands now route through a guarded import picker helper so File and direct desktop Import rows remain safe even if the hidden file input is unavailable.',
    '2026-07-16 18:20 EDT - Cutscene Editor desktop dropdown coverage now audits every visible menu id against the shared button router so File, Edit, View, Add, Timeline, Clips, Keyframes, Audio, and Stage rows stay live.',
    '2026-07-16 18:19 EDT - Pixel Editor landscape touch now keeps the left root drawer and right submenu inside one live drawer hit area and renders the shared lower-left thumbstick from the landscape work surface instead of clearing it.',
    '2026-07-16 18:16 EDT - Actor Editor desktop File menu now keeps Export and Import live by routing them through Save As and Open instead of disabling shared File rows.',
    '2026-07-16 18:16 EDT - MIDI Editor File menu extras now carry direct handlers for rescue save, MIDI/WAV exports, Save and Paint, RobterSession playback, theme generation, sample loading, and Exit so shared desktop and drawer surfaces use the same live actions.',
    '2026-07-16 18:08 EDT - Doodad Editor desktop File menu now wires Export to Save As and Import to Open so every shared desktop File row has a live action.',
    '2026-07-16 18:07 EDT - Race and Car Editor desktop menus now enable live File export/import, Edit undo/redo plus segment copy/paste/delete, and Race view toggles instead of leaving advertised rows inert.',
    '2026-07-16 18:00 EDT - Cutscene Editor desktop left panel now keeps Stage Settings controls for snap, timeline fit, and grid size visible while leaving Add commands in the top dropdown drawer.',
    '2026-07-16 17:58 EDT - SFX Editor desktop left panel now keeps generator waveform, duration, and frequency controls visible as direct settings while preserving top dropdowns for command actions.',
    '2026-07-16 17:56 EDT - Race Editor mobile playtest controls now render and register hit boxes from the same MobileControls handheld gamepad layout used by level playtest, keeping portrait and landscape simulated gamepad screen/button geometry in lockstep.',
    '2026-07-16 17:56 EDT - MIDI Editor desktop left panel now includes direct tempo stepper controls beside the existing note length and loop bar tools, keeping common song timing settings visible without opening a top drawer.',
    '2026-07-16 17:49 EDT - Doodad Editor desktop mode now uses the shared editor top-menu/dropdown shell, keeps artwork/size/hitbox/collision settings in the persistent left panel, and exposes File/Edit/View/Artwork/Size/Hitbox/Collision/Preview commands through shared desktop menu metadata.',
    '2026-07-16 17:42 EDT - Race, Car, and Doodad Editor landscape touch now render the shared lower-left virtual thumbstick and route it through existing pan/preview controls while keeping the north Menu/Undo/Redo/context rail and menu drawer behavior intact.',
    '2026-07-16 15:36 EDT - Added Playwright coverage for Pixel Editor desktop direct controls, landscape contextual rail behavior, and gamepad Context root activation so CI can validate the new editor UI contract surfaces.',
    '2026-07-16 15:33 EDT - Pixel Editor gamepad root slide-out now includes a runtime Context action row that mirrors the landscape contextual command and returns controller focus to the canvas after activation.',
    '2026-07-16 15:31 EDT - Pixel Editor landscape command rail now uses a contextual fourth action for selection clear, clone source picking, animation/bone playback, or brush settings while preserving the shared Menu/Undo/Redo rail.',
    '2026-07-16 15:29 EDT - Pixel Editor desktop context panel now exposes direct active-tool options for shape fill, fill tolerance, magic threshold, dither, gradient, scope, and clone setup so desktop editing needs fewer menu trips.',
    '2026-07-16 15:26 EDT - Pixel Editor desktop left context panel now includes a direct compact tool grid backed by the shared tool registry, making tool switching feel like a graphics editor while leaving portrait rails unchanged.',
    '2026-07-16 15:22 EDT - Pixel Editor desktop frame strip now has direct left/right frame reorder controls on each thumbnail, making animation sequencing editable in the desktop workspace while preserving portrait frame workflows.',
    '2026-07-16 15:19 EDT - Pixel Editor desktop Layers rail now has direct per-layer visibility and lock controls on each row, making common graphics-editor layer changes available without opening a menu while preserving portrait layer workflows.',
    '2026-07-16 15:16 EDT - Pixel Editor desktop palette strip now clips palette preset rows inside the bottom artist palette area and supports wheel/drag scrolling there, preventing long preset lists from spilling over the workspace while leaving mobile portrait unchanged.',
    '2026-07-16 15:11 EDT - Pixel Editor desktop canvas now draws artboard rulers plus a size/zoom chip around the work surface, improving transparent-pixel and coordinate readability without changing portrait, landscape, or gamepad chrome.',
    '2026-07-16 15:08 EDT - Pixel Editor landscape animation mode now keeps frame transport beside the palette and zoom rail on wide landscape surfaces, improving mobile landscape/gamepad animation editing without changing portrait.',
    '2026-07-16 15:06 EDT - Pixel Editor desktop frame strip now includes a loop toggle and quick active-frame delay slider, keeping common animation timing edits in the desktop workspace instead of forcing a menu prompt.',
    '2026-07-16 15:04 EDT - Pixel Editor desktop Layers rail now includes an active-layer opacity slider, giving desktop art editing a direct layer property control without changing portrait layer workflows.',
    '2026-07-16 15:02 EDT - Pixel Editor desktop left inspector now exposes contextual brush size, opacity, and hardness sliders for brush-based tools, making desktop drawing adjustments feel more like a graphics editor while leaving portrait workflows unchanged.',
    '2026-07-16 14:58 EDT - Pixel Editor desktop and controller polish now keeps full-window canvas sizing, persistent desktop palette context, landscape palette rails, gamepad root menus, and mobile zoom/thumbstick fallbacks aligned across real editor instances and focused unit tests.',
    '2026-07-16 14:51 EDT - Pixel Editor desktop palette strip now shows brush preview, active color registers, palette name, and brush size/shape beside the scrollable swatches so the desktop workspace reads more like a graphics tool.',
    '2026-07-16 14:50 EDT - Pixel Editor gamepad slide-out menus now render the real root menu when no submenu is active, keeping focused root rows visible instead of showing an empty controller panel.',
    '2026-07-16 14:48 EDT - Pixel Editor landscape now keeps the bottom rail as persistent palette and zoom controls even when Layers or Frames are active, leaving management commands in the right drawer so touch landscape stays artist-focused.',
    '2026-07-16 14:42 EDT - Pixel Editor desktop now keeps an always-visible palette strip under the canvas workspace and enriches the left inspector with active color and zoom context, making desktop behave more like an artist tool while preserving portrait rails.',
    '2026-07-16 14:27 EDT - Desktop canvas layout now fills the browser viewport directly instead of keeping a fixed-size centered canvas, giving all desktop editors full-window workspace.',
    '2026-07-16 11:59 EDT - Doodad Editor preview hitboxes now render through RaceEditor as actual 3D/WebGL world-space collision cylinders centered on the doodad base instead of screen overlays.',
    '2026-07-16 11:42 EDT - Doodad Editor Studio Sprint hitbox overlays now use the actual embedded playtest doodad placements and RaceEditor camera projection, with preview trees placed closer to the road so all samples remain visible.',
    '2026-07-16 11:30 EDT - Doodad Editor now separates hitbox sizing into its own portrait hot-menu tab, keeps collision behavior controls uncluttered, and aligns red hitbox previews with planted doodad art offsets.',
    '2026-07-16 11:06 EDT - Doodad Editor now saves a Plant offset slider for sinking transparent-bottom artwork into the terrain, and Race Editor applies that offset consistently in 3D/WebGL/fallback rendering while collision uses hitbox width.',
    '2026-07-16 10:55 EDT - Race doodad mesh UVs now map artwork upright, and doodad WebGL clipping now renders any polygon portion that remains in front instead of culling by center depth.',
    '2026-07-16 10:43 EDT - Race doodad close-range rendering now keeps billboard meshes visible until their placed center passes the camera, and Doodad Editor collision controls now expose hitbox width/height with red collision previews.',
    '2026-07-16 01:30 EDT - Race doodad 3D geometry now samples terrain under both bottom corners and uses custom Three/WebGL quads with clamped non-mipmapped art textures, reducing floating on slopes and improving distant tree readability.',
    '2026-07-16 01:20 EDT - Race doodad WebGL/fallback world geometry now converts doodad height from meters into race elevation units, keeping vertical planes rooted to the terrain instead of floating far above the track.',
    '2026-07-16 01:10 EDT - Race doodads now enter the depth-tested 3D world as textured vertical planes in both Three terrain and WebGL-track rendering, with the old 2D overlay skipped when the 3D renderer owns doodad geometry.',
    '2026-07-16 01:00 EDT - Race doodads now store fixed world orientation/projection metadata when painted and render with their own yaw as 3D vertical rectangles instead of rotating to face the playtest camera.',
    '2026-07-16 00:50 EDT - Race Editor doodads now render as world-projected 2D billboards by projecting their fixed ground anchor, side anchors, and top anchor before drawing, preventing playtest camera rotation from making placed doodads drift like screen overlays.',
    '2026-07-16 00:40 EDT - Race Editor doodad billboards now draw from their actual projected ground point instead of a clamped viewport Y position, so painted doodads stay visually rooted to their fixed world location.',
    '2026-07-16 00:30 EDT - Race Editor Ground Doodad painting now bypasses the old sprite-definition requirement, keeps Ground mode active after placement, and forces doodad painting to a single 1x1 brush.',
    '2026-07-16 00:20 EDT - Doodad Editor Studio Sprint preview now uses the in-memory doodad draft for temporary preview billboards, so width and height slider edits resize the in-game preview immediately before saving.',
    '2026-07-16 00:10 EDT - Doodad Editor Studio Sprint preview now renders through the embedded Race playtest path with temporary doodad scenery, and Race Editor Ground Doodad mode makes the second hot button open the Doodads picker directly.',
    '2026-07-16 00:00 EDT - Doodad Editor portrait now requests the real Studio Sprint preview road before drawing billboard samples, Save As uses the Project Browser Doodads flow with confirmed persistence, and the Menu Art root acts as a direct jump to the Artwork hot tab instead of opening an empty submenu.',
    '2026-07-15 10:14 EDT - Added first-class Race Doodads: a new Game-folder Doodad Editor saves reusable billboard collision objects, project/server storage now includes doodads, Race Editor Ground mode can pick and paint saved doodads, and legacy race scenery definitions auto-migrate to doodad files.',
    '2026-07-15 01:47 EDT - Car files are now registered as a first-class server-storage folder so Car Editor saves can persist to the dev server, and Race Editor Play opens the Project Browser filtered to saved Cars before starting a playtest.',
    '2026-07-15 01:33 EDT - Car Editor portrait Menu now keeps the File/Art/Drive/Tune root rail open when Art has no submenu actions, resetting stale Body/Tires/Shadow roots back to Art without drawing the large blank submenu box.',
    '2026-07-15 01:25 EDT - Car Editor playtest now keeps the currently edited in-memory car instead of rehydrating stale saved car data, Race Editor pre-race car selection lists saved car files instead of hardcoded car buttons, and stale empty portrait Art menu roots close instead of drawing a blank panel after preview loops.',
    '2026-07-15 00:22 EDT - Car Editor embedded Studio Sprint preview loops now preserve the active art/menu UI instead of closing into an empty art menu, Body art overrides keep the default ground shadow, and custom Shadow art replaces that shadow while staying anchored to the ground.',
    '2026-07-14 23:42 EDT - Pixel Studio flattened art export now preserves per-pixel alpha with 8-digit hex instead of turning faint transparent pixels opaque, and Race Editor art sprite caches now refresh when a same-named art file such as rtg-001 is re-saved.',
    '2026-07-14 23:00 EDT - Pixel Studio crop now treats an active selection as the only retained canvas content, discarding selected-out pixels during crop, and art document serialization clamps layer data to the current canvas bounds so stale off-canvas pixels cannot be saved.',
    '2026-07-14 22:04 EDT - Pixel Studio Crop now defaults to the active selection or visible opaque artwork bounds and supports independent left/top/right/bottom trims, which fixes cases where saved art such as rtg-001 retained hidden bottom pixels after an attempted crop.',
    '2026-07-14 21:31 EDT - Authored race car body art now uses the billboard shadow layer instead of the procedural Three ground shadow, so the Car Editor Shadow tab and reset state control the visible shadow under graphics such as rtg-001.',
    '2026-07-14 21:23 EDT - Race playtest car damage HUD is taller with a longer vehicle diagram, a thinner/longer transmission shape, and a more engine-like damage block while keeping the compact no-label lower-left status panel.',
    '2026-07-14 21:21 EDT - Race Editor File menu no longer exposes hardcoded built-in track load buttons; generated race creation and normal Open file loading remain available, while built-in track loaders stay internal for regressions.',
    '2026-07-14 21:07 EDT - Project Browser art picking now avoids synchronous first-load behavior and throttles art preview hydration through a two-at-a-time queue, reducing stalls when selecting large car body/tire art such as rtg-001 and tire graphics.',
    '2026-07-14 18:40 EDT - Focused the authored tire-art slowdown path: tire tread scrolling now caches quantized wheel-sized scroll frames so all four wheels reuse prepared tire canvases instead of reslicing the source every draw, the Car Editor Art panel now has a Reset button for clearing Body, Tires, Brakes, or Shadow overrides independently, and the dev-server large-art response cache is guarded for concurrent storage requests.',
    '2026-07-14 18:25 EDT - Dev server storage now caches decoded `/__storage/file` responses by document timestamp/size, reducing repeat stalls when large authored car art such as rtg-001 and tire graphics are reloaded during Car Editor and Race Editor testing.',
    '2026-07-14 18:25 EDT - Fixed another authored car-art slowdown source: the Three playtest car now reuses its dynamic body/wheel/light/shadow meshes across frames and only updates transforms/materials, instead of disposing and rebuilding the procedural car group during Race Editor playtest and the embedded Car Editor Studio Sprint preview.',
    '2026-07-14 18:10 EDT - Race playtest prewarm now binds WebGL mesh textures only for terrain/render texture art, while keeping authored car body/tire/shadow/brake/add-on art as sprite-only preload; diagnostics now report sprite refs, mesh texture refs, and skipped car-only texture refs.',
    '2026-07-14 17:25 EDT - Tightened authored car-art performance: race playtest now preloads tireTreads, brake, shadow, add-on, spoiler, and shell-frame art; car-only art no longer builds terrain texture samplers; projected car sprites draw body/add-ons from scaled cached layers; and the billboard layer cache now evicts oldest entries instead of clearing everything.',
    '2026-07-14 17:11 EDT - Fixed the WRX authored tire/body slowdown path: large tire override art is now scaled into wheel-sized cached canvases before tread scrolling in both the shared billboard renderer and projected car sprites, with a regression covering oversized tire art.',
    '2026-07-14 16:52 EDT - Added a Car Editor performance regression for overridden body/tire/shadow/brake graphics: 120 UI preview frames must reuse the cached Studio Sprint playtest frame and perform no more than 35 expensive embedded race renders.',
    '2026-07-14 16:44 EDT - Authored car tire art now uses per-wheel suspension travel for visible Y bounce while keeping default X slots, and the billboard overlay no longer draws the extra round oval shadow when the real Three car shadow is already rendered.',
    '2026-07-14 16:15 EDT - Car Editor Studio Sprint preview now renders through a capped offscreen frame cache and reuses that frame between refreshes, cutting the expensive embedded race playtest draw from every UI frame while invalidating immediately on car art and scale/offset edits.',
    '2026-07-14 15:59 EDT - Car Editor embedded Studio Sprint preview resets now clear transient menu/pending-hit state and briefly guard Art picker buttons, preventing the project art menu from opening when the AI preview reaches the finish and restarts.',
    '2026-07-14 15:52 EDT - Authored tire artwork now keeps the default billboard X slots while receiving constrained per-wheel Y travel from the physical wheel projection, so replaced tires still bounce with suspension without spreading apart or dropping too low.',
    '2026-07-14 15:44 EDT - Car tire artwork overrides now use the same local billboard tire slots as the default visual tires instead of projected 3D wheel deltas, so overriding tread art no longer spreads the tires farther apart or pushes them lower on the car.',
    '2026-07-14 15:36 EDT - Race playtest tire overrides now hide the default Three procedural wheel boxes while keeping the authored tire art locked to the exact projected physical wheel centers, eliminating the duplicate eight-tire render.',
    '2026-07-14 14:56 EDT - Car Editor and Race playtest tire artwork now skins the existing physical wheel anchors: explicit wheel deltas no longer receive an extra steering translation, preview anchors no longer pre-subtract steering, and the Three procedural wheel rig remains active when tire art is overridden.',
    '2026-07-14 15:07 EDT - Car Editor tire art now anchors to the exact projected wheel centers instead of compressing tire positions, Body X and Body Y scaling are independent, Tires uses Hidden/Front/Rear/Visible visibility modes, and dynamic empty Art root selections close menu state instead of leaving blank menus after preview resets.',
    '2026-07-14 14:47 EDT - Car Editor Visual Components now uses top-row Visible/Art controls, full-width sliders, and a bottom Body/Tires/Brakes/Shadow hot menu; body/tire/brake/shadow scaling can reach 12x, offsets reach +/-4, and body-art vertical rendering no longer clamps height near the default car size.',
    '2026-07-14 14:28 EDT - Car Editor Visual Components preview is shorter to leave room for controls, Body/Tires/Brakes/Shadow tabs now include direct Art buttons with wider scale/offset ranges, and embedded preview restarts preserve menu/dropdown state so empty menus do not appear.',
    '2026-07-14 14:05 EDT - Car Body art no longer hides or replaces default in-game tires: Three playtest now keeps procedural wheel meshes when only Body is overridden, and Car Editor Visual Components now uses Body, Tires, Brakes, and Shadow tabs with per-component visibility plus scale/offset controls.',
    '2026-07-14 13:44 EDT - Race playtest car rendering now treats Body and Treads overrides independently: Body-only artwork keeps the default procedural wheels, while authored Treads intentionally switch the wheel visuals to billboard art.',
    '2026-07-14 13:25 EDT - Car Editor Studio Sprint preview now caches the saved Studio Sprint document by storage timestamp instead of serializing the whole race every frame, loads authored terrain/texture data into the embedded playtest, and uses stronger route-following steering/braking for the preview driver.',
    '2026-07-14 13:05 EDT - Car Editor preview now creates an embedded Studio Sprint playtest session with the selected car, advances it with throttle and steering assist, renders through the actual Race Editor playtest screen, and restarts the preview when it reaches the route end.',
    '2026-07-14 12:43 EDT - Car Editor now shows an explicit save status in its work panel and its car-art review background samples the Studio Sprint route instead of the old straight-highway mock so preview driving starts in a visible bend.',
    '2026-07-14 12:31 EDT - Car Editor save status now reports Saving... immediately and only changes to Saved after the server persistence promise confirms, with failed server syncs shown as save failures instead of false success.',
    '2026-07-14 12:20 EDT - Car Editor Art now includes a Shadow art slot; Race Editor and Car Editor shared billboard rendering draws custom or default shadows behind all car artwork, keeps brake-light override support, and authored tire sprites no longer rotate visually when steering.',
    '2026-07-14 03:46 EDT - Authored car billboard rendering now caches body, tire, brake-light, and add-on layers at their actual draw sizes, avoiding per-frame resampling of large project-art canvases while keeping the Car Editor preview and Race Editor playtest on the same shared layer renderer.',
    '2026-07-14 03:29 EDT - Race playtest authored-car tires now keep the same visual width as the Car Editor preview by using deterministic X anchors and only taking vertical wheel bounce from physics; Car Editor saves now report confirmed server persistence and use a longer server-save timeout for car documents.',
    '2026-07-14 03:12 EDT - Car Editor Art now includes Brake Lights project art plus brake-light scale/position sliders; authored tire sprites no longer visually rotate when steering and instead translate left/right while the underlying tire physics remain unchanged.',
    '2026-07-14 02:57 EDT - Car Editor preview now renders authored car graphics through the same shared race billboard layer helper used by Race Editor third-person playtest, so body, tread scrolling, layer visibility, tire offsets, brake lights, and body/tire scaling match the in-game authored-car overlay.',
    '2026-07-14 02:42 EDT - Authored Car Editor body art now renders as an upright race billboard without procedural body underneath; body scale no longer moves tire anchors, front/rear tire and body offsets are persisted as visual-only controls, tire tread art scrolls in preview/playtest, and the Car Editor preview now simulates driving, steering, bumps, and jumps.',
    '2026-07-14 02:23 EDT - Car Editor graphics controls now include Body, Front, and Rear visibility toggles plus persisted Body/Tire X/Y scale values; authored Body art replaces the procedural body instead of drawing over it, and authored tire tread art scrolls while driving in Race Editor playtest.',
    '2026-07-14 02:05 EDT - Car Editor saved car files now hydrate matching built-in race cars before playtest so authored WRX/BRZ/Civic Body and Treads art appears in Race Editor; Save replaces the active in-memory car with the serialized document, the Car Editor preview now uses a behind-the-car straight-track view, and Body/Tire X/Y sliders tune the in-game billboard scale.',
    '2026-07-14 01:26 EDT - Car Editor Art now exposes Body, Treads, and Add-ons instead of shell-frame controls; Body art writes the canonical car body graphic used in Race Editor playtest, authored treads render with body art, and Car File no longer shows hardcoded Load WRX/BRZ/Civic buttons.',
    '2026-07-13 21:29 EDT - Daytona automatic WRX playtest now uses signed bank physics instead of absolute bank assist, holds the SPT simulated ratios under full throttle instead of short-shifting into the tall 8th step at 150 mph, and adds an automatic WRX steered-lap regression requiring 160 mph before completing Daytona.',
    '2026-07-13 12:19 EDT - Daytona banked-corner physics now feeds banking support into lateral tire load, scrub, and over-limit breakaway so a manual WRX can reach 160 mph on a steered Daytona lap without suspension damage while hard over-driving the bank moves toward tire breakaway instead of artificial speed bleed.',
    '2026-07-13 11:17 EDT - WRX Daytona speed verification now uses cumulative lap distance instead of wrapped circuit progress; WRX 6MT and SPT automatic gear data is tightened to real/simulated ratios, and the WRX high-speed drag calibration lets both manual and automatic reach 160 mph before completing the first Daytona lap in focused probes.',
    '2026-07-13 02:04 EDT - Daytona Tri-Oval road width is now a four-lane 14.4m racing surface instead of the old 24m width, reducing cross-bank elevation swings while preserving the WRX 160 mph-before-one-lap target and zero suspension damage in focused playtest probes.',
    '2026-07-13 00:18 EDT - Added built-in car spec regressions for horsepower, torque, drivetrain, manual/automatic gear counts, and calibrated performance target bands; direct playtest probes now show WRX, BRZ, and Civic Type R acceleration and quarter-mile behavior inside their configured targets.',
    '2026-07-13 00:13 EDT - Audited the three built-in race cars against current reference specs and playtest probes: WRX, BRZ, and Civic Type R now have calibrated acceleration settings that keep straight-line 0-60 and quarter-mile behavior inside target bands while preserving the WRX Daytona 160 mph-before-one-lap requirement.',
    '2026-07-12 22:52 EDT - WRX Daytona calibration now reaches roughly 160 mph on an ideal Daytona line with zero suspension damage in the focused runtime probe; 3D vehicle suspension fallback damping is firmer and Daytona banking transitions blend more gradually to reduce bouncing.',
    '2026-07-12 22:04 EDT - Daytona no longer loads legacy route-relative scenery as a tree at world origin; WRX high-speed tuning now targets the requested 161 mph Daytona calibration with a lower high-speed drag clamp, bank-entry smoothing is more gradual, and legacy suspension bottom-out damage is suppressed while the 3D wheel-contact vehicle model is active.',
    '2026-07-12 18:53 EDT - Daytona procedural car body roll now uses the corrected physical vehicle roll sign instead of the stale visual inversion, so the car body and tires both lean toward the high side of the bank.',
    '2026-07-12 18:48 EDT - Fixed race vehicle wheel handedness so physics wheel labels match canonical track lateral direction; Daytona left wheels now sit on the high bank side and fresh vehicle contact points initialize at each actual wheel instead of the car center.',
    '2026-07-12 18:25 EDT - Daytona procedural tire meshes now apply a separate local-axis roll correction so the wheels visually bank with the road while the underlying player and AI physics roll/contact signs remain unchanged.',
    '2026-07-12 17:39 EDT - Race procedural car wheels now bank with the car body on Daytona, and AI racers now maintain a deterministic 3D vehicle state with wheel contacts, suspension, pitch, roll, banking, and surface friction sampled from the same canonical race surface as the player.',
    '2026-07-12 17:23 EDT - Daytona banking transitions now ease across segment boundaries instead of snapping, the Three.js procedural car roll is corrected to match the road bank visually, and AI racers now sample canonical wheel-contact banking/friction before choosing pace.',
    '2026-07-12 17:06 EDT - Daytona banking now raises the outside edge instead of the inside edge, and corridor-first terrain seams now use the banked road/margin boundary height so banked terrain joins match the road without changing flat-road behavior.',
    '2026-07-12 15:51 EDT - Daytona Tri-Oval now has focused regression coverage for canonical road banking, efficient corridor terrain bake density, and WRX highway-speed acceleration; the race surface model now applies authored banking consistently to road mesh and wheel-contact samples.',
    '2026-07-12 15:30 EDT - Built-in race templates are now seeded as editable race project files for WeatherTech, Nurburgring, Col de Turini, Ouninpohja, and Daytona, and all generated/test tracks inherit Studio Sprint WebGL Track graphic settings by default.',
    '2026-07-12 15:23 EDT - Race playtest now draws custom skybox art farther below the horizon and keeps destination/open-track road sampling extended to draw distance past the finish so unlooped tracks no longer visually stop near the camera.',
    '2026-07-11 16:05 EDT - Race WebGL Track/Three playtest now aligns Three projection to the canonical horizon, keeps signed destination-route start/finish visual extensions in terrain clipping and world bake, widens cut/fill transitions by side slope, welds terrain seam points, caches static Three geometry between frames, and expands magenta coverage regressions for start/progress/finish runtime frames.',
    '2026-07-11 14:54 EDT - Race playtest terrain coverage now keeps a mandatory coarse base mesh separate from optional refinement, budgets terrain by triangles, reports base/refinement drop counters, lets Three render triangle terrain cells, clips large terrain pieces against local corridor samples, and solves road grades symmetrically so magenta coverage diagnostics target real holes instead of dropped base terrain.',
    '2026-07-11 12:24 EDT - Race surface generation has been split out of RaceEditor into focused racing modules for road-deck profiles, corridor baking, terrain clipping, mesh validation, material batching, and vehicle surface contact; Studio Sprint WebGL Track now reuses baked visible terrain and packed vertex buffers so the terrain+texture FPS regression stays above 45 FPS.',
    '2026-07-11 11:54 EDT - Race playtest now maintains a deterministic 3D-contact vehicle physics state under the existing billboard visuals: four canonical-surface wheel contacts drive suspension compression, contact loss, pitch/roll, body height, and camera/body anchoring while preserving current drivetrain, transmission, brake, tire slip, and control mappings.',
    '2026-07-11 11:24 EDT - Race authoring now has a canonical surface preview/debug path that reuses the playtest world bake revision, shows road/margin/shoulder/transition bands plus validation counters, and adds a browser regression for a synthetic ridge-crossing road.',
    '2026-07-11 10:57 EDT - Race material-band semantics are now shared across rendering, wheel physics, and tire FX: margin stays apron/road-deck, shoulder uses adjacent terrain material and friction, and transition starts exactly at the shoulder outer edge.',
    '2026-07-11 10:48 EDT - Race world terrain bake now splits raw terrain triangles against the canonical transition-outer corridor instead of dropping or keeping whole quads by center/corner heuristics, and retained terrain vertices snap to canonical seam points.',
    '2026-07-11 10:40 EDT - Race rendering and wheel-surface physics now share a canonical RaceSurfaceModel with a robust centerline deck profile, explicit surface-geometry revision key, raw terrain outside transitions, and regression coverage proving road/shoulder render and wheel-contact elevations agree.',
    '2026-07-11 08:38 EDT - Race WebGL Track now uses magenta as the default uncovered-background sentinel again, widens the Studio Sprint world terrain bake, raises the visible terrain budget, and adds route-sampled tests proving camera-visible terrain chunks are baked and not budget-dropped.',
    '2026-07-11 07:42 EDT - Superseded diagnostic-only attempt: baked terrain visibility started scanning every visible cell before applying the budget, but the magenta behavior was corrected at 08:38 to stay default-on.',
    '2026-07-11 01:06 EDT - Race magenta diagnostics now drive Studio Sprint forward and backward through dense route samples, checking the full rendered canvas for any visible magenta pixel and attaching only failing diagnostic frames.',
    '2026-07-11 00:56 EDT - Race WebGL Track now keeps baked terrain cell objects stable across frames so cached world vertices and UVs persist, the prewarm bake uses the same terrain sizing as the renderer, Studio Sprint has a shoulder-to-shoulder weave no-damage regression, and the terrain+texture FPS benchmark is back above 45 FPS.',
    '2026-07-11 00:46 EDT - Car Editor now opens on a real car work surface instead of the race road preview, saves schema-v2 car art with 8-way shell frames, reverse frames, tire tread slots, add-ons, tire size, default tire compounds, and physics-backed engine torque curves.',
    '2026-07-11 00:20 EDT - Race magenta diagnostics now use a real Playwright frame/pixel test: Studio Sprint frames render with the skybox visible, transparent WebGL/Three world compositing, and a magenta underlay that fails only when terrain or road holes are actually visible.',
    '2026-07-11 00:02 EDT - Superseded diagnostic step: Race playtest stopped painting the whole viewport magenta, but the empty-clear approach was replaced by the 00:20 frame/pixel coverage test.',
    '2026-07-10 23:51 EDT - Race playtest now uses magenta as the uncovered viewport sentinel, with Studio Sprint render coverage tests proving center, road-edge, and shoulder-edge driving frames cover it; shoulder-edge 30 MPH no-damage finish regressions now cover both sides.',
    '2026-07-10 23:30 EDT - Race roadside terrain now keeps a 0.5m road-height terrain join before easing back to the painted heightmap over roughly 4m, and Studio Sprint now has left-edge and right-edge 30 MPH no-damage finish regressions with only one wheel pair on the road.',
    '2026-07-10 23:08 EDT - Studio Sprint is now normalized as a hazardless road-validation race, hidden shoulders can still define collision while staying visually hidden, and regressions now verify centerline completion at 40 MPH, precise route projection, static baked terrain meshes, and the 45 FPS terrain+texture benchmark.',
    '2026-07-10 22:22 EDT - Race terrain seam blending now stays narrow when margin/shoulder are off or hidden so terrain joins flush to the road or visible margin instead of reading as a second terrain strip; Studio Sprint now has a centerline 30 MPH no-damage finish regression.',
    '2026-07-10 22:07 EDT - Race terrain seams now join to the outermost visible road layer: road when margin/shoulder are off or hidden, margin when only margin is visible, and shoulder when shoulder is visible; saving margin settings also invalidates cached road/terrain geometry.',
    '2026-07-10 21:48 EDT - Race WebGL Track now cuts terrain only under the hard road/margin/shoulder corridor, keeps the road-to-terrain transition on terrain material without green shoulder tint, and speeds the textured terrain mesh builder with typed-array batching so Studio Sprint still clears the 45 FPS terrain+texture benchmark.',
    '2026-07-10 21:25 EDT - Race margin/shoulder rendering now keeps drivable surface layers at the same geometry height, uses render order instead of vertical lifts for road/margin/shoulder visibility, and makes the road-to-terrain transition sample the actual terrain tile material instead of asphalt shoulder green.',
    '2026-07-10 20:59 EDT - Race WebGL Track playtest now precomputes a reusable world terrain bake before driving, carries margin and transition seam vertices through stable road sections, renders road/margin/shoulder/terrain-transition strips as contiguous shared-vertex bands, and keeps Studio Sprint covered by seam-gap plus 45 FPS regression tests.',
    '2026-07-10 20:40 EDT - Race WebGL Track road/terrain rendering now uses one composited track-corridor surface sampler: road, margin, shoulder, and transition strips share baked roadbed vertices, terrain cutouts are center-based so nearby terrain is not over-deleted, and Studio Sprint regressions verify seam sharing plus the 45 FPS terrain+texture benchmark.',
    '2026-07-10 20:00 EDT - Race WebGL Track now separates heightmap terrain from the baked road surface: generic terrain chunks stay raw, road/shoulder/transition geometry comes from a cached surface bake, and Studio Sprint regression coverage verifies the seam plus 45 FPS terrain+texture benchmark.',
    '2026-07-10 19:28 EDT - Race WebGL Track road/terrain ownership now cuts square terrain out of the road, shoulder, and roadside blend corridor, fills the seam with road-owned terrain strips that share exact shoulder vertices with the stable road bands, and uses cached corridor distance so the Studio Sprint terrain+texture benchmark still clears 45 FPS.',
    '2026-07-10 19:00 EDT - Race WebGL Track now builds road, shoulder, margin, marker, and paint geometry from stable route-distance sections instead of camera-adaptive projection bands, and each cross-section resolves one authoritative deck height above terrain before rendering.',
    '2026-07-10 18:09 EDT - Race WebGL Track terrain selection now gives visible off-road/default ground a fair priority against distant road-corridor chunks and raises the coarse terrain budget again, so far terrain should fill in instead of disappearing around the horizon.',
    '2026-07-10 15:18 EDT - Race WebGL Track terrain now renders default ground chunks even when painted terrain exists elsewhere, extends coarse terrain coverage farther toward the horizon, and raises the terrain-cell budget so nearby stitched road terrain no longer starves distant visible terrain.',
    '2026-07-10 15:01 EDT - Race terrain stitching now keeps road-corridor terrain quads instead of deleting them, stamps nearby terrain to the smoothed roadbed so voids do not appear under the road, and adds a chase-camera scale regression that verifies the procedural car still fits on a one-lane road.',
    '2026-07-10 14:49 EDT - Race rendering now uses a cached smoothed roadbed profile built from route plus terrain support, cuts terrain microquads out of the road/margin/shoulder corridor so coarse terrain cannot wash over the road, and adds Studio Sprint regressions for smooth roadbed support, corridor cutouts, and the 45 FPS terrain+texture benchmark.',
    '2026-07-10 13:58 EDT - Race road elevation now builds a smoothed deck from center, left-edge, and right-edge terrain support before stitching the corridor, road/profile caches use quarter-meter precision to reduce height stepping, playtest/preview startup now initializes at the road deck height, and third-person fallback car rendering uses road contact elevation instead of chassis height so the car sits on the road.',
    '2026-07-10 13:23 EDT - Race road placement now uses a corridor-first roadbed model: road height follows a smoothed centerline profile instead of max side terrain, terrain inside the road/margin/shoulder corridor is stamped to the roadbed, and route projection precision was tightened so road edges and terrain stitching line up through curves.',
    '2026-07-10 11:52 EDT - Race road/terrain elevation now uses a smoothed shared height model: raw tile heights remain available for diagnostics, road decks sample a smoothed terrain profile, grade physics uses the same road profile, and per-wheel contact feeds suspension travel, pitch, roll, and bottom-out damage.',
    '2026-07-10 11:10 EDT - Race terrain elevation authoring now supports a wider +/-1.0 range, road decks sample the terrain footprint and stay painted above high terrain, and regression coverage now checks a deterministic random terrain route for road/terrain intersections.',
    '2026-07-10 10:25 EDT - Race WebGL Track Studio Sprint FPS coverage now benchmarks Terrain On and Textures On with deterministic seeded ground art, and the textured terrain diagnostic path uses a lower slice budget so the benchmark must stay above 45 FPS.',
    '2026-07-10 03:37 EDT - Added a Studio Sprint WebGL Track FPS unit test that times repeated terrain-off frames and fails below 30 FPS; the no-terrain/no-texture Track diagnostic path now caps to 36 third-person / 44 first-person Mode 7 slices after the new test initially caught the renderer at 18.2 FPS.',
    '2026-07-10 03:18 EDT - Race WebGL Track debug-simple rendering now skips terrain setup when Terrain is Off, skips surface art lookup when Textures is Off, gates Three-only paint mesh work behind the terrain-enabled Three path, and batches native opaque track meshes into one upload pass so Terrain Off / Textures Off isolates the real remaining road renderer cost.',
    '2026-07-10 01:58 EDT - Race WebGL Track now uses the native WebGL terrain path by default when Terrain is On, with Three.js moved behind an explicit debug toggle; native road/shoulder/margin meshes now resample stitched terrain before projection so the road follows elevation instead of cutting through terrain.',
    '2026-07-10 01:40 EDT - Race Three.js batching now groups by texture/lift instead of color so per-vertex sun/terrain colors do not explode Studio Sprint into dozens of draw calls; default Terrain On budget was lowered again to prioritize nearby road-corridor terrain.',
    '2026-07-10 01:26 EDT - Race Three.js terrain now uses a stronger vertical elevation scale, road/shoulder/paint vertices resample stitched terrain before their small visual lift, Three materials are reused, and native WebGL fallback setup is skipped on successful Three frames.',
    '2026-07-09 23:35 EDT - Race WebGL Track now keeps Three.js road, shoulder, margin, furniture, and paint layers ordered above terrain, extends Studio Sprint/circuit lookahead past one lap, caps Three pixel ratio, and lowers the normal terrain-cell budget so Terrain On is less likely to spend thousands of polygons on non-road ground.',
    '2026-07-09 22:58 EDT - Race WebGL Track restored the fast Terrain Off path, narrowed Three.js race FOV, and raised margin/boundary layers above the road so terrain-enabled rendering keeps aprons and margins visible.',
    '2026-07-09 22:36 EDT - Race WebGL Track now renders terrain, shoulders, road, margins, lane paint, checkers, and quarter-mile posts in one Three.js world scene so the road sits directly on top of the heightmap terrain instead of floating above a separately projected ground layer.',
    '2026-07-09 22:08 EDT - Race WebGL Track terrain now uses a locally vendored Three.js world renderer for heightmap geometry, keeping project-art ground on stable Three BufferGeometry while the native terrain shader remains fallback only.',
    '2026-07-09 21:31 EDT - Superseded native attempt: Race WebGL Track briefly used a custom world-space terrain shader, but that path was replaced by the Three.js renderer after close textures and geometry remained unstable.',
    '2026-07-09 21:23 EDT - Race WebGL Track keeps project-art terrain on the 3D heightmap mesh path while stabilizing close textured ground: mesh shaders now use high precision UV interpolation and textured meshes use tile-aligned local UV origins so tiny texture scales do not feed huge absolute UVs into the shader.',
    '2026-07-09 21:08 EDT - Race WebGL Track terrain textures are back on the real 3D heightmap mesh path; the screen-space stable texture layer is no longer used to replace textured terrain geometry.',
    '2026-07-09 20:57 EDT - Superseded experiment: Race WebGL Track briefly used a screen-space project-art ground layer, but that approach was backed out because it replaced the real 3D heightmap terrain mesh.',
    '2026-07-09 20:04 EDT - Race WebGL textured terrain LOD is now camera-stable around Studio Sprint turns, and slow-camera regression coverage verifies a baked subquad keeps identical vertices and UVs while moving through the node-4 bend.',
    '2026-07-09 19:10 EDT - Race WebGL near-plane clipping now uses one explicit world-space intersection helper, and Studio Sprint bend tests verify terrain UVs stay bounded through raw, normal, and screen-clipped optimization paths without mutating source vertices.',
    '2026-07-09 18:51 EDT - Race WebGL terrain screen-edge clipping now preserves perspective-correct world coordinates and UVs, with regression tests proving textured terrain UVs stay fixed across camera movement and clipped polygons no longer rescale near the camera.',
    '2026-07-09 18:38 EDT - Race Tire FX now has a separate grey Gravel Smoke slot for gravel and wet gravel, and Race WebGL terrain has regression coverage that verifies camera projection never mutates baked terrain vertices or breaks world-anchored UVs.',
    '2026-07-09 17:55 EDT - Race tire FX now treats asphalt smoke as burnout/lockup-only, uses sparse asphalt skid marks for hard cornering, kicks up dirt/gravel dust from normal loose-surface speed, preloads Tire FX art, and prewarms terrain along the route corridor to reduce mid-race hitches.',
    '2026-07-09 17:42 EDT - Race WebGL textured meshes now keep UVs anchored to clipped world polygons instead of centroid-generated triangles, tire temperature now affects per-wheel grip aggressively, and Settings includes Tire FX art overrides for skid smoke, dust, snow dust, grass dust, and wet spray.',
    '2026-07-09 17:17 EDT - Race playtest startup no longer has a launch projection hold or stabilization blend; the third-person camera now renders behind the live car pose immediately so nothing should strafe or reframe during the first seconds of Studio Sprint.',
    '2026-07-09 17:00 EDT - Race reset-to-center now fades fully to black, holds black for 250ms, recenters only while hidden, and preserves vehicle speed so the car keeps moving instead of stopping dead.',
    '2026-07-09 16:54 EDT - Race launch rendering now keeps the camera behind the turning car during startup while still anchoring launch position to the route centerline, so the simulated joystick no longer causes lateral camera drift or a pinned non-following camera.',
    '2026-07-09 16:42 EDT - Race launch rendering now keeps the startup camera on the route centerline even when simulated joystick steering offsets the live car, fixing the remaining first-seconds left/right strafe caused by zero-coordinate fallback during launch.',
    '2026-07-09 16:35 EDT - Race playtest launch projection now keeps the simulated D-pad camera view centered through the startup blend, so steering can still work while the camera no longer strafes left/right during the first seconds of a race.',
    '2026-07-09 16:15 EDT - Race playtest now blocks held left-thumbstick steering while the car is staged behind the starting line, preventing the camera/road view from strafing at race startup; reset-to-center collision effects now fade fully out before moving the car back to the route center.',
    '2026-07-09 16:05 EDT - Race look-around is now physical-gamepad-only: simulated/mobile controls cannot drive camera look, right thumbstick controls look only when a real gamepad is connected, and third-person car rendering still hides while looking away.',
    '2026-07-09 15:54 EDT - Race margin settings now separate margin and shoulder display states (On, Hidden, Off), collision edge selection (road, margin, shoulder), and collision effect (collide or reset-to-center fade) instead of using the temporary hidden-shoulder collision mode.',
    '2026-07-09 15:40 EDT - Race playtest now blends launch projection over the first 18 meters instead of snapping from a 120ms hold, treats under-near-plane geometry as invisible unless explicitly clipped, and adds a margin collision mode that keeps shoulders visible while ignoring shoulder width for solid edge contact.',
    '2026-07-09 15:15 EDT - Race playtest now holds the launch camera projection through the first start-line transition frame and near-clips WebGL terrain/road meshes through one shared camera-space path so close textures and geometry stay stable instead of scaling or popping.',
    '2026-07-09 14:56 EDT - Race procedural car steering visuals now turn the front tires with the same sign convention as the physics, and race scenery plus solid edge collisions now use body and wheel footprint probes instead of center-only contact checks.',
    '2026-07-09 14:49 EDT - Race third-person road sampling now includes a rear span matching the chase camera distance, so moving the camera back no longer leaves the near-camera road unrendered.',
    '2026-07-09 14:39 EDT - Race third-person chase camera now sits farther behind the car using a car-dimension-based distance, so the flat procedural car footprint and tires fit in view instead of clipping off the bottom of the screen.',
    '2026-07-09 14:28 EDT - Race WebGL Track Raw terrain now rejects near-plane-straddling quads that caused close-range texture scaling, and procedural fallback race cars now render as flat road-plane footprints with tires placed from wheelbase/track data.',
    '2026-07-09 14:14 EDT - Race WebGL Track mesh textures now use perspective-correct UV packing in the shared mesh shader, so close-range painted terrain should stay anchored instead of scaling or swimming as it approaches the camera.',
    '2026-07-09 13:55 EDT - Race Texture Scale now has a Raw terrain polygon debug switch that disables terrain vertex clipping/rebuilding for WebGL Track terrain only, so triangle pop-in can be isolated while road, marker, and normal terrain rendering keep the standard optimized path.',
    '2026-07-09 13:27 EDT - Race WebGL Track mile markers now render as short tapered roadside ticks with road-furniture depth priority, so distant markers no longer tower over the track or disappear behind the road.',
    '2026-07-09 13:12 EDT - Race WebGL Track quarter-mile posts now use small cone-sized elevation units and normal mesh depth so they no longer render as giant towers or hide behind the road.',
    '2026-07-09 12:59 EDT - Race WebGL Track now renders quarter-mile markers as real upright WebGL roadside posts and start/finish checkers as world-space road meshes, while removing texture-specific terrain LOD boosts that caused close painted ground to zoom around bends.',
    '2026-07-09 12:44 EDT - Race WebGL Track backed out the overbroad high-detail terrain LOD rule that made close textures zoom worse, and quarter-mile side markers now render as upright post-style overlay ticks after the WebGL track instead of flat apron paint.',
    '2026-07-09 12:20 EDT - Race WebGL Track now keeps textured road-corridor terrain at stable high-detail LOD through bends and draws lane dashes, quarter-mile margin markers, and checker stripes as a final depth-overlay pass so they remain visible above road/apron geometry.',
    '2026-07-09 11:59 EDT - Race WebGL Track now renders road surface textures, lane dashes, margin markers, and start/finish checker stripes through the same depth-tested mesh pass as the road so markers stay narrow and stripes stay on the road instead of drifting under textured aprons.',
    '2026-07-09 11:47 EDT - Race playtest now resets and holds WebGL Track dynamic render scale during launch/pre-start, prewarms terrain from the actual behind-start visual camera distance, and keeps texture preview camera view aligned with the selected playtest view to prevent start zoom/shift snaps.',
    '2026-07-09 11:28 EDT - Race playtest now preserves the negative pre-start visual projection on Studio Sprint and other circuit races until the car actually reaches the start line, preventing the first-frame camera/projection snap.',
    '2026-07-09 11:13 EDT - Race playtest launch now holds the initial camera yaw during the launch lock, and start/finish checker stripes plus distance markers prefer the road renderer projection slices so overlays stay aligned with the road at distance.',
    '2026-07-09 10:51 EDT - Race third-person camera now rides higher while the rendered chase car stays anchored to a compensated road-contact point, so the scene gets more vertical visibility without making the car float off the road.',
    '2026-07-09 09:15 EDT - Car Editor now shows a layered geometric car preview that swaps in authored shell, tire, spoiler, and turn-frame art as each slot is assigned, and its menu rows now expose only real editable car fields instead of planned/no-op layer buttons.',
    '2026-07-09 00:32 EDT - Race playtest now keeps third-person road rendering anchored to stable car travel instead of chase-camera route projection, projects quarter-mile/edge markers onto the apron/margin, fixes reverse yaw to use signed physical speed, and adds direct WRX/BRZ/Civic load actions to Car Editor File.',
    '2026-07-08 23:34 EDT - Race playtest now samples destination road mesh before the start line, keeps checker stripes fixed to true endpoints, prewarms WebGL/art/terrain resources at drive start, and disables the live chase-camera terrain safety clamp to stop mesh-avoidance jumps.',
    '2026-07-08 23:15 EDT - Race WebGL Track now binds selected margin/boundary textures per mesh group, keeps long-distance markers projected between road edges, and adds regression coverage that Car Editor artwork replaces procedural race car sprites.',
    '2026-07-08 22:20 EDT - Race playtest now projects lane markers and start/finish checker cells from world-space road sections to reduce long-distance drift, draws WebGL margin strips after the road so close-camera boundaries remain visible, preloads selected/AI car art, and lets Car Editor shell/turn-frame art replace procedural race cars.',
    '2026-07-08 21:35 EDT - Race playtest now clamps the camera above the highest nearby raw/stitched terrain footprint, carries depth through interpolated mile marker slices, near-clips checker stripes, extends point-to-point start/finish stripes farther, and preloads selected race art refs before driving to reduce first-frame asset hitching.',
    '2026-07-08 21:18 EDT - Race Texture Scale now defaults Detail to Off, Car Editor mode can save/open stock cars as first-class car project files in the Project Browser, and automatic brake-to-reverse gets a regression check so backing up from rest moves opposite the car heading.',
    '2026-07-08 21:07 EDT - Race Texture Scale now includes WebGL Track optimization switches for terrain culling, terrain LOD, terrain budget limiting, and distant road thinning so rendering artifacts can be isolated from the settings preview and saved race debug settings.',
    '2026-07-08 20:44 EDT - Race WebGL Track terrain rendering now stops hard-clipping terrain mesh against the lowered horizon floor, keeps accepted terrain chunks from losing individual subquads, falls back to low-detail chunks at the mesh budget boundary, and splits projection-skip diagnostics into near/offscreen/floor/degenerate counters.',
    '2026-07-08 18:58 EDT - Race WebGL Track terrain culling now uses full chunk/subquad camera bounds instead of center-point tests, adds painted-terrain top-down coverage helpers/tests, and reports terrain coverage misses separately so optimization-related triangle pop-in is easier to diagnose.',
    '2026-07-08 15:20 EDT - Race WebGL Track now forces uniform high-detail LOD for the visible road corridor and side terrain near Studio Sprint, adds terrain projection-skip diagnostics to the playtest polygon counter, and tests that left/right road-adjacent chunks no longer mix incompatible subdivision levels.',
    '2026-07-08 14:43 EDT - Race WebGL Track now samples all tile-map cells covered by a terrain chunk instead of only the center, prioritizes road-corridor terrain before background chunks, keeps road-adjacent terrain LOD compatible, and reports terrain budget/pre-cull drops under the playtest polygon counter to diagnose Studio Sprint triangle popping.',
    '2026-07-08 14:29 EDT - Race WebGL Track now avoids a separate projected-screen terrain cull before mesh generation, reports skipped degenerate triangles, removes the visible sun disc while keeping sun-based terrain shading, and reorganizes the Race Editor portrait ground row into Mode, Paint, Intensity, and Brush controls.',
    '2026-07-08 14:11 EDT - Race WebGL Track now renders destination races with a short visual road extension before the start and beyond the finish, and clipped WebGL terrain polygons use stable deduped centroid triangulation so near-plane/horizon triangles are less likely to flicker or disappear.',
    '2026-07-08 13:53 EDT - Race Texture Scale now defaults to 32px = 1m and 3200% resolution, allows 6400% resolution, removes the stale Camera Angle slider, and clamps extreme WebGL Track render targets to GPU limits while preserving aspect ratio so road overlays stay aligned.',
    '2026-07-08 13:46 EDT - Race Texture Scale resolution now reaches 3200%, WebGL Track can allocate up to a 16384x9216 offscreen buffer, and terrain-map culling now keeps a wider screen margin with a larger terrain-cell budget to reduce missing terrain triangles.',
    '2026-07-08 13:37 EDT - Race Texture Scale resolution now reaches 1600%, WebGL Track can allocate a larger offscreen buffer, and terrain-map rendering searches farther/wider with a larger mesh budget so visible painted terrain polygons are less likely to drop out.',
    '2026-07-08 13:32 EDT - Race Texture Scale resolution now goes up to 800%, and WebGL Track raises its offscreen render buffer cap so settings above 400% can visibly affect the preview/playtest instead of flattening at the old limit.',
    '2026-07-08 13:29 EDT - Race Texture Scale now allows Near Quality up to 32x, WebGL Track resolution above 100% actually increases the offscreen render scale, and custom skybox art scrolls by yaw turns instead of raw radians so it no longer races or appears reversed.',
    '2026-07-08 13:17 EDT - Race Texture Scale now separates Texture Scale from Near Quality: Near Quality no longer changes terrain UV/world scale, WebGL Track adds Crisp/Balanced/Smooth filtering with anisotropic sampling when available, and preview diagnostics report filter/quality instead of implying extra source resolution.',
    '2026-07-08 13:00 EDT - Race Texture Scale now keeps OK/Cancel inside the visible viewport, adds a WebGL Track Near Detail slider, and applies distance-faded close terrain texture density so nearby painted ground can be sharpened without forcing high detail far away.',
    '2026-07-08 12:48 EDT - Race WebGL Track now bakes terrain chunks per route/tile revision and uses adaptive terrain LOD, keeping high subdivision near the road/camera or rough elevation while dropping far and road-distant terrain to cheaper meshes.',
    '2026-07-08 12:08 EDT - Race Texture Scale diagnostics now split terrain, textures, lighting, and detail into separate toggles, make lighting visibly affect textured terrain, avoid texture sampling for untextured WebGL meshes, and show terrain subdivision, texture upload, and WebGL timing counters in the live preview.',
    '2026-07-08 11:31 EDT - Race WebGL Track now caches painted tile-map stats by revision so Studio Sprint no longer scans 22,540 terrain cells every frame, skips sun-shadow tint work for textured ground, and reports visible terrain cells/candidates under the FPS counter.',
    '2026-07-08 12:09 EDT - Race playtest now shows live WebGL polygon and draw-call counts under FPS, culls terrain before tile-map lookup, and budgets Studio Sprint terrain by nearest visible cells first to reduce huge painted-map render cost.',
    '2026-07-08 11:52 EDT - Studio Sprint investigation found the saved track has 22,540 painted 5m cells using providenceGround; Race WebGL Track now samples tile art by each terrain quad world center, uses smaller textured terrain cells, and enables mipmaps for power-of-two project ground art.',
    '2026-07-08 11:35 EDT - Race WebGL Track now adaptively subdivides near-camera textured terrain cells so project-art ground does not intermittently smear across oversized perspective quads while far terrain stays coarse for performance.',
    '2026-07-08 11:22 EDT - Race WebGL Track now batches terrain, shoulder, boundary, and road mesh quads into grouped WebGL uploads instead of issuing a buffer upload and draw call for each tiny road band.',
    '2026-07-08 11:08 EDT - Race playtest performance now caps WebGL Track render resolution, dynamically lowers the offscreen buffer scale under load, avoids scanning every painted terrain cell each frame, and uses wall-clock FPS instead of the capped simulation dt.',
    '2026-07-08 10:49 EDT - Race playtest now uses adaptive Mode 7 road slice counts, coarser non-road WebGL terrain cells, and throttled far shoulder/boundary mesh drawing to improve FPS without removing road smoothing.',
    '2026-07-08 10:34 EDT - Level Editor and Race Editor playtests now show a smoothed FPS readout next to the top pause/stop control so performance is visible while testing.',
    '2026-07-08 10:24 EDT - Race skybox rendering now uses the actual projection horizon instead of the lowered terrain-fill top, and custom skybox art no longer overdraws as far below the horizon after the terrain-distance fixes.',
    '2026-07-08 10:15 EDT - Race WebGL road and shoulder depth bias now operates directly in clip-depth space instead of being diluted across the camera far plane, reducing flat-ground z-fighting where the road appeared to clip into terrain.',
    '2026-07-08 10:05 EDT - Race WebGL terrain now expands its forward mesh distance from the actual farthest road band instead of a fixed 6-8 cell grid, so distant roads should no longer continue past the terrain and appear to float into the sky.',
    '2026-07-08 09:58 EDT - Race playtest now projects road cross-sections at the same elevation as the stitched terrain instead of lifting road geometry upward; WebGL depth bias still keeps the road visible, and a flat straight-road regression test now verifies the centerline stays aligned instead of bending sideways.',
    '2026-07-08 09:22 EDT - Race playtest now clips start/finish checker stripes plus continuous lane and edge markers to the same terrain-top projection boundary as the WebGL ground, and forward road sampling no longer injects a behind-camera near sample unless the camera is side-on or facing backward.',
    '2026-07-08 09:13 EDT - Race WebGL Track now clips road, shoulder, and margin mesh to the same terrain-top boundary used by the ground/sky transition, and removes projection-time road elevation lifts so flat roads no longer render into the sky band above flat terrain.',
    '2026-07-08 09:05 EDT - Race playtest now treats the road as the authoritative elevation surface: heightmap terrain no longer modifies route samples or road cross-sections, and WebGL terrain is carved flat under the road then smoothly stitched back to painted terrain through the shoulder.',
    '2026-07-08 08:58 EDT - Race playtest now keeps road elevation tied to centerline terrain instead of shoulder/edge height samples, caps lane/edge marker drawing to five marker intervals near the car, and skips markers above the horizon or behind the near plane so quarter-mile posts stop showing through hills.',
    '2026-07-08 08:42 EDT - Race playtest now draws a shorter far-road span, bases third-person camera height on local camera/car terrain instead of upcoming route hills, reduces hill-driven near-plane jumps, and increases road/margin render clearance over coarse terrain to cut sky-road and ground-clipping artifacts.',
    '2026-07-08 08:27 EDT - Race playtest now clips WebGL road, shoulder, and margin polygons to the horizon line instead of letting straddling quads reach into the sky, lifts/depth-biases track mesh above terrain, and changes solid edge contact to a velocity reflection with yaw damping to reduce wall traps and infinite spins.',
    '2026-07-08 08:01 EDT - Race playtest top pause icon now exits the drive and returns directly to the Race Editor, while controller/start pause still opens the in-race pause menu.',
    '2026-07-08 01:32 EDT - Race WebGL Track now culls road, shoulder, and margin mesh quads that project entirely above the horizon so far track no longer appears in the sky, and reduces non-road terrain mesh density while keeping the road bands smooth.',
    '2026-07-08 01:23 EDT - Race WebGL Track now suppresses the old green ground prefill when the WebGL terrain renderer is active, lets painted terrain remove the default grass fill, applies sun-direction slope lighting to road and shoulder mesh quads as well as terrain, and culls terrain cells in camera space before elevation/projection work to improve playtest performance.',
    '2026-07-07 23:27 EDT - Race Editor coordinate handedness is now consistent across top-down authoring, minimap, road projection, wheel surface sampling, AI offsets, decals, and steering physics: when traveling south, right steering turns west; WebGL Track also stays in the depth-tested terrain mesh even without project ground art to avoid green fallback rectangles over hills.',
    '2026-07-07 23:00 EDT - Race playtest minimap now uses the same vertical orientation as the Race Editor top-down map, and the minimap car direction marker follows that same map handedness so an L-shaped route no longer appears upside down while racing.',
    '2026-07-07 22:45 EDT - Race Editor WebGL Track now renders road margins/boundaries inside the depth-tested mesh pass, removes car/tree shadow overlays, lifts road and shoulder cross-sections above raised painted terrain only when needed, and strengthens sun-direction terrain shading so hill faces read bright or dark without object shadows.',
    '2026-07-07 22:27 EDT - Race Editor WebGL Track now requests a real depth buffer, sends per-vertex camera depth into the mesh shader, depth-tests terrain/shoulder/road polygons so roads do not simply paint through nearer terrain, and tints terrain mesh cells from Settings > Sun direction so hills have visible light and shadow.',
    '2026-07-07 22:19 EDT - Race Editor WebGL Track now clips mesh polygons against the camera near plane before projection, pre-culls and depth-sorts visible terrain cells, avoids double-projecting culled terrain, extends custom skyboxes farther below the horizon, and strengthens the horizon haze blend.',
    '2026-07-07 21:56 EDT - Race Editor now defaults new tracks to the WebGL Track renderer, adds Settings > Sun for direction/brightness, centers the playtest pause icon in the same top position as Level Editor, culls fully offscreen WebGL mesh polygons, and extends the skybox with a light horizon haze to hide green horizon gaps.',
    '2026-07-07 21:33 EDT - Race Editor WebGL Track now projects a real world-space terrain grid with texture UVs anchored to meters, samples height-map elevation per grid corner, and draws road/shoulder strips as WebGL mesh geometry so the car drives over fixed terrain instead of a separately scrolling screen-space plane.',
    '2026-07-07 21:21 EDT - Race Editor Texture Scale now has a third WebGL Track renderer mode that draws project-art terrain, shoulders, and road surface into one WebGL buffer from the same projected Mode 7 road bands, reducing ground-versus-road scroll drift.',
    '2026-07-07 20:29 EDT - Race Editor WebGL ground projection now removes its independent depth tuning and uses the exact road projection exponent, so project-art terrain scrolls at the same speed as the Mode 7 road bands.',
    '2026-07-07 20:16 EDT - Race Editor WebGL ground now uses the same Mode 7 depth curve and lateral scale as the road renderer so terrain scrolls with the track, Texture Scale Angle no longer moves the horizon, and custom skybox art suppresses fallback mountain/cardinal geometry.',
    '2026-07-07 19:16 EDT - Race Editor WebGL ground projection now maps bottom screen rows to near ground and upper rows toward the horizon, fixing the backwards underwater-feeling plane movement.',
    '2026-07-07 19:10 EDT - Race Editor WebGL ground plane now reverses the longitudinal texture coordinate so driving forward pulls terrain toward the camera, and WebGL no longer applies the hidden software Rows setting to its render height.',
    '2026-07-07 19:06 EDT - Race Editor WebGL ground rendering now flips uploaded project art to match the editor/software orientation, and Texture Scale now hides software-only mip/row controls when WebGL Plane is selected while keeping texture scale, resolution, and camera angle visible.',
    '2026-07-07 18:50 EDT - Race Editor Texture Scale renderer toggle now handles pointer clicks inside the settings dialog, so pressing Renderer switches between Software and WebGL Plane before saving.',
    '2026-07-07 18:39 EDT - Race Editor Texture Scale now has a Renderer toggle for Software versus WebGL Plane ground rendering; the WebGL path uses a native WebGL textured horizontal plane with nearest filtering and falls back to the software renderer if WebGL is unavailable.',
    '2026-07-07 18:16 EDT - Race Editor render tuning now extends projected-ground Render up to 400%, supports Rows below 1x as vertical supersampling, and adds a saved Camera Angle slider that adjusts the playtest projection horizon in the live preview and while driving.',
    '2026-07-07 18:04 EDT - Race Editor Texture Scale now exposes live projected-ground scanline controls: Render adjusts internal ground-buffer width and Rows adjusts vertical sample reuse, with both controls applied to the preview and saved for playtest so terrain projection quality can be tuned in-game.',
    '2026-07-07 17:55 EDT - Race Editor projected ground now renders into a full-height ground buffer instead of stretching one sampled scanline across multiple rows, improving vertical resolution so project-art terrain pixels stay parallel to the ground projection instead of smearing toward the camera.',
    '2026-07-07 17:35 EDT - Race Editor terrain sampling now uses nearest-neighbor reads for projected ground art instead of bilinear blending, preserving crisp software-rendered pixels while keeping mip averaging available only for far-distance shimmer control.',
    '2026-07-07 17:27 EDT - Race Editor ground art now treats large project artwork as a cleaned 64px-chunk atlas instead of collapsing it into one 64px image, and the top-down editor draws cropped world-space art so changing the texture scale also changes the visible tile-map scale before playtesting.',
    '2026-07-07 17:18 EDT - Race Editor now automatically builds a 64px terrain-clean sampler for large/noisy project ground art, using block averaging, posterized colors, and cached clean mip levels so 512x512 artwork such as providenceGround can be used lazily without feeding raw high-frequency noise into the Mode 7 floor.',
    '2026-07-07 17:00 EDT - Race Editor Texture Scale now includes live Mipmap Start and Amount sliders beside the starting-line preview, removes the separate Mipmaps settings row, and defaults ground art to 0.25m/px with earlier stronger mip filtering for a more F-Zero-like stable horizon.',
    '2026-07-07 16:53 EDT - Race Editor Settings now includes Mipmaps controls for projected ground art, with separate Start and Amount sliders that tune when distance mip levels kick in and how aggressively they smooth far terrain shimmer.',
    '2026-07-07 16:44 EDT - Race texture scale now reaches 0.0001m/px, and race art textures build real mip levels so distant projected ground resolves to stable lower-detail samples instead of shimmering high-frequency noise.',
    '2026-07-07 16:33 EDT - Race projected ground art has been retuned back toward crisp pixel-art: output smoothing is off again, mip averaging is limited to far rows, and the scanline path no longer performs a second world projection for every pixel.',
    '2026-07-07 16:26 EDT - Race projected ground art now renders with a higher-resolution scanline buffer and footprint-aware texture averaging so painted terrain no longer aliases as harsh 5m-looking blocks while driving.',
    '2026-07-07 16:18 EDT - Race Editor Texture Scale now uses a logarithmic 0.001m/px to 10m/px slider and shows a clipped in-game starting-line preview inside the settings dialog so ground art scale can be tuned without entering Drive.',
    '2026-07-07 16:11 EDT - Race Editor Texture Scale now edits the ground-art ratio as meters per source pixel so painted terrain can be tested at much finer scales than the original 0.5m per 32px minimum.',
    '2026-07-07 15:57 EDT - Race Editor Settings now includes a Texture Scale dialog so project ground art can be tuned live, with large artwork scaling by source dimensions instead of being squeezed into one repeated tile.',
    '2026-07-07 15:48 EDT - Race Editor now lets the skybox extend below the projection horizon and starts painted terrain lower on screen, hiding far-distance stretched ground samples; the scanline renderer also uses coarser far rows and full-detail near rows instead of splitting large project art into 32px chunks.',
    '2026-07-07 15:41 EDT - Race Editor ground texture scale now uses source art dimensions: every 32x32 pixels maps to 2.5m, so large project artwork such as 1024px terrain spans 80m instead of being squeezed into one 2.5m tile.',
    '2026-07-07 15:38 EDT - Race Editor painted terrain now uses a Mode 7-style scanline ground-plane renderer: each horizontal screen row maps back onto the flat tilemap and draws a 1-row strip, removing the vertically stretched projected-buffer look near the horizon and near camera while keeping the terrain horizon-filled.',
    '2026-07-07 15:32 EDT - Race Editor projected ground art now uses a much higher-resolution terrain buffer and a gentler mip footprint so painted project-art ground stays clearer and less muddy while preserving the horizon-filling buffered renderer.',
    '2026-07-07 15:07 EDT - Race Editor painted project-art terrain now renders through a low-resolution smoothed ground buffer that fills from horizon to screen bottom, reuses per-frame texture samplers, samples the fixed 5m tilemap in screen space, and extends the dominant painted ground art into the distance instead of leaving a green horizon rectangle.',
    '2026-07-07 14:31 EDT - Race Editor project-art ground painting now projects explicit 5m tile-map cells instead of stretching art across road-relative bands, culls far painted cells, and uses distance-based texture detail so near tiles resemble the source art while far terrain falls back to cheaper mip-style color.',
    '2026-07-07 13:12 EDT - Race Editor project-art tile cells now render as a cached flat terrain tilemap under the track instead of shoulder textures, and race art loading now caches by art name before storage reads so large painted maps do not repeatedly reload the same artwork every frame.',
    '2026-07-07 12:55 EDT - Race Editor Tile painting now writes selected project artwork into fixed terrain tile-map cells instead of creating free-positioned decals, so painted art snaps to the grid, matches cell size, remains under the track, and can be painted/erased by swiping with rectangle or oval brush footprints.',
    '2026-07-07 12:38 EDT - Race Editor tile-box painting now supports swipe/drag strokes, saves rectangle versus oval tile stamp shape from the shared brush picker, spaces repeated stamps during a stroke, and renders tile-box ground art underneath the track in both top-down editing and Mode 7 playtest.',
    '2026-07-07 12:18 EDT - Race Editor Sprites now has a stable Sprite/Decal/Tile/Paint/Brush/Erase flow: Tile paints large horizontal ground-box artwork using the shared brush controls, decals and tiles erase independently, Settings > Margin can disable shoulders, and race edge collision can target road, margin, shoulder, or stay off by default.',
    '2026-07-07 11:53 EDT - Project Browser Save As now checks typed filenames against a cached folder name set instead of rebuilding the project index on every keystroke, browser cleanup now restores page touch/scroll interaction even if overlay teardown or focus restore fails, and global Saved status overlays auto-hide defensively.',
    '2026-07-07 11:34 EDT - Race Editor File Save, Save As, and Open now persist selected tracks as first-class race documents, including route nodes, segments, terrain tile maps, margins, shoulders, surface art, scenery definitions, sprites, and decals.',
    '2026-07-07 11:12 EDT - Race Editor Settings now has a Margin dialog for enabling/disabling the road-edge margin, setting margin width, picking margin texture art, and widening/narrowing the projected shoulder terrain.',
    '2026-07-07 10:46 EDT - Race projected texture scale is now 2.5m per full art tile, and road edges now draw a road-counting boundary seam that defaults to a white line, can use the Boundary tile-art slot for F-Zero-style edge art, and can be toggled solid per track segment.',
    '2026-07-07 10:21 EDT - Race projected terrain textures now use bilinear color sampling, denser projected cells, and a 5m world tile scale so 32x32 ground art reads higher resolution and avoids disco-light shimmer while driving.',
    '2026-07-07 09:25 EDT - Race terrain tile-art overrides now render as subdivided ground-projected texture cells using world x/z coordinates, instead of clipping one screen-space image over the road and making ground art look billboarded.',
    '2026-07-07 08:59 EDT - Race Editor Settings now opens modal sliders for AI racer count, weather selection/intensity, and terrain tile-art overrides; Skybox is renamed to a direct picker, Finish Return/Road Width are removed from Settings, skybox yaw scrolls continuously across north, Sprites can pick project-art decals, and race playtest projects selected tile/decal artwork onto the road, shoulders, and ground.',
    '2026-07-07 08:21 EDT - Race art skyboxes now build a dedicated cached render canvas once per selected artwork, avoiding repeated project-art storage reads and large per-frame source scaling during playtest.',
    '2026-07-07 00:03 EDT - Race fallback skybox cardinal markers now render only when the camera is facing that direction, so facing north shows N without also showing east or west.',
    '2026-07-06 22:56 EDT - Race weather now has authoring intensity, visible rain/snow/storm FX, gradual playtest buildup, effective wet/mud/slush/snow surface conversion for rendering and per-wheel handling, and Settings > Skybox now picks Pixel Editor artwork from the project browser for the parallax background.',
    '2026-07-06 22:11 EDT - Race playtest shoulders now stay level with the road over painted height terrain, and Race Editor Settings now includes a Skybox picker for cardinal parallax backgrounds that scroll north/east/south/west with camera yaw.',
    '2026-07-06 21:45 EDT - Race Editor portrait now uses a single-row hot menu with no dead lower row, removes the top-down editor description overlay, moves the scale bar to the upper-left, centers the top Play button with level-editor-style play chrome, and changes Add Sprite into a modal settings step with width/height sliders, collision choices, OK, and Cancel.',
    '2026-07-06 21:28 EDT - Race Editor portrait cleanup fixes Ground brush slider hit priority over map zoom, keeps brush-size changes from switching elevation paint back to ground paint, replaces the brush shape toggle with selectable square/circle previews, stabilizes Track hot menus as popup windows, corrects the portrait thumbstick knob visual, and expands clipped terrain-cell drawing so edge tiles do not pop while panning.',
    '2026-07-06 20:14 EDT - Race Editor Ground mode now caches normalized 5m terrain maps by revision, invalidates road sampling once per brush stroke, uses palette/elevation/brush-stamp caches, draws zoomed-out terrain with LOD instead of every cell, and replaces the Brush popup with slider controls for size, opacity, and hardness plus a live brush preview.',
    '2026-07-06 19:12 EDT - Race Editor Ground mode now uses finer 5m terrain cells with automatic migration from old 20m cells, vertical Tile/Raise/Lower/Brush popups, selectable raise/lower amounts, repeatable elevation strokes, and brush size/shape/falloff/opacity controls that blend terrain weights for mixed grass/snow/dirt painting.',
    '2026-07-06 18:28 EDT - Race Editor Ground mode now uses a map-pinned sparse tile grid instead of circular paint patches: painting fills individual terrain cells, Brush selects 1x1 through 7x7 tile areas, elevation raises/lowers tile heights with a black-to-white heightmap overlay, road rendering stays layered above terrain, and new/default/test races initialize with tile-map terrain data.',
    '2026-07-06 18:03 EDT - Race Editor sprite authoring now creates reusable sprite definitions from Settings > Add Sprite, opens sprite settings for real width, height, and collision behavior, changes Sprites into Select/Paint/Erase, removes the old debug rectangle around art billboards, keeps close billboards height-anchored, and removes the default starting-line tree/scenery from new races.',
    '2026-07-06 17:50 EDT - Race Editor Ground mode now paints by default, changes Tile and Brush into bottom hot-menu pickers, removes the confusing Paint row, stores new ground paint in world coordinates so terrain stays locked to the road while zooming/panning, and draws painted terrain patches under the road so shoulders and surrounding terrain are easier to read.',
    '2026-07-06 17:35 EDT - Race Editor placed scenery sprites now render the actual selected Pixel Editor artwork as vertical race billboards instead of falling back to procedural tree drawings, including flat frame pixel documents and tile-backed art.',
    '2026-07-06 17:21 EDT - Race Editor now moves Generate Race and built-in test track loads under File, replaces the top-level Generate menu with Ground, caps visible AI racers at 11 from Settings, lets Add Sprite pick Pixel Editor artwork from the project browser for vertical race billboards, and makes painted terrain tiles drive shoulder surface plus smoothed road elevation while the road draws on top.',
    '2026-07-06 16:44 EDT - Race Editor portrait Track now closes the bottom menu and returns to the map, while selected edges use Surface/Width/Edit drill-down hot menus and selected nodes show only node-focused edit actions without Edge/Node descriptive text.',
    '2026-07-06 13:52 EDT - Race physics now uses real-world stock performance targets for WRX, BRZ, and the 2023 Honda Civic Type R, replaces the old Civic Si test car, adds per-car drag/acceleration calibration, and tests runtime 0-60 plus quarter-mile ET/trap against target bands.',
    '2026-07-06 10:18 EDT - Race Editor now removes the Drive root menu, keeps diagnostics and AI checks out of visible menu drawers, and exposes playtesting through a single top Play/Pause control.',
    '2026-07-06 10:00 EDT - Race Editor menus now rename Race to Track, add a Generate root for Generate Race plus all built-in track loads, remove Ground/Elevation roots while keeping their tools under Track, and filter blank File rows.',
    '2026-07-06 09:02 EDT - Race third-person rendering now samples Mode 7 road geometry from the camera route projection, clips near-plane road and shoulder polygons before projection, removes visible pause-menu row boxes, and softens left-thumbstick steering without changing D-pad tuning.',
    '2026-07-06 08:32 EDT - Race playtest now removes the synthetic immediate road patch, pulls near-road visibility from the normal Mode 7 road-band renderer, confirms B shifts up and X shifts down, and restyles pause into a level-style text menu with Settings as the dedicated ABS/traction/transmission/telemetry submenu.',
    '2026-07-06 08:10 EDT - Race playtest now validates WeatherTech WRX acceleration/braking sanity, raises uphill camera clearance, suppresses far-off-route near-road rectangles, keeps center dashes from dropping at slice edges, swaps racing X/B shifting, corrects reverse steering, adds right-stick look, and replaces the flat race pause overlay with a controller-navigable Car Settings menu.',
    '2026-07-05 23:22 EDT - Race playtest now switches to fullscreen rendering when a physical gamepad is connected, reads left-thumbstick axes through the shared gamepad input API, guards off-road projection against black near-camera planes, and keeps rear breakaway alive longer before AWD/traction recovery can settle the car.',
    '2026-07-05 23:00 EDT - Race playtest now recenters released left-thumbstick steering more aggressively, hides the simulated handheld controls while a physical gamepad is connected, unifies near-road projection math to reduce straight-road bending, and adds yaw angular velocity plus stronger handbrake rear breakaway so high-speed drift can spin the car.',
    '2026-07-05 22:17 EDT - Race playtest camera FOV now uses normal game-camera ranges instead of telephoto zoom, left-thumbstick steering ramps and decays like a virtual steering wheel, handbrake drift has stronger rear lock/breakaway, hill grades apply gravity force, and the closest road patch renders with perspective near the camera.',
    '2026-07-05 19:16 EDT - Race playtest telemetry is now hidden unless enabled from pause or running a diagnostic, and high-speed steering now uses wheelbase-based bicycle-model yaw with grip-limited front tire angle so cars no longer rotate like they are turning on a dime.',
    '2026-07-05 17:02 EDT - Race playtest now has slower analog steering response, tighter high-speed steering authority, runtime ABS and Traction Control toggles in the pause menu, traction-control launch limiting, and sustained handbrake rear-slip behavior for controller-driven 180 attempts.',
    '2026-07-05 15:47 EDT - Race playtest rendering now uses the same physical road width for mesh edges, checker stripes, lane markers, and tire terrain classification; Mode 7 road bands reject non-contiguous route slices to prevent random horizontal streaks, and random race generation falls back to a clean route if repair attempts still self-intersect.',
    '2026-07-05 15:12 EDT - Race Editor File New now supports 1-6 lane road choices using real 3.6m lanes, defaults new races to a one-lane back-country road, hides dotted center lines on one-lane roads, and scales one-lane playtest rendering to fill first-person and half-fill third-person views with car size matched to the road.',
    '2026-07-05 13:26 EDT - Race playtest and editor road scale now use real per-car dimensions for WRX, BRZ, Civic, and starter cars; authored road widths are treated as physical meters, narrow one-lane roads can be 1.25-1.5 car widths, center dashes hide below 1.9 car widths, and projection/tests now check car-to-lane proportions.',
    '2026-07-05 12:28 EDT - Race playtest now prioritizes the controller left thumbstick for analog steering, moves road scale toward real lane/car proportions, strengthens per-wheel friction-circle telemetry for BRZ drift and mixed-surface yaw, keeps Mode 7 road bands visible when facing reverse or 90 degrees across the track, and changes normal race telemetry from timing rows to live G/slip/load/temp/suspension gauges.',
    '2026-07-05 10:02 EDT - Race Editor Drive now exposes diagnostic test sessions for skidpad, 0-60, 60-0, quarter mile, slalom, jump analysis, AI consistency laps, and ghost comparison; playtests now track live lateral G, tire temperature/load, suspension travel, jump landing data, ghost deltas, and up to 12 AI racers across Easy, Medium, Hard, and Expert difficulty.',
    '2026-07-05 09:18 EDT - Race playtest now samples each tire against its own road/shoulder/off-road surface, clears controller handbrake on A release, uses friction-circle limits for brake/steer/launch slip, projects the third-person car from the physical world pose, and sanitizes closest Mode 7 road quads to reduce missing bands and ground bleed-through.',
    '2026-07-05 08:36 EDT - Race playtest now has race-specific gamepad controls, starts both first- and third-person behind the checker stripe, keeps nearest Mode 7 quads visible with near-plane clipping, makes road shoulders visibly distinct, and adds rear tire breakaway so hard high-speed steering can oversteer instead of only scrubbing speed.',
    '2026-07-04 22:50 EDT - Race physics calibration now checks stock WRX/BRZ/Civic stats, verifies every exposed tuning row changes a physics/performance output, retunes loose-surface tire grip away from ice-like behavior, logs damage sources, gates side-panel damage on actual side contact, and tightens shoulder projection so roads feel less detached from the ground.',
    '2026-07-04 19:26 EDT - Race tuning now has Forza-style tabs for tires, gearing, alignment, antiroll bars, springs, damping, aero, brakes, differential, and stats; per-gear ratios, brake pressure, drivetrain-specific diffs, suspension travel, alignment, and computed performance stats now feed the race physics, while dirt/gravel grip is retuned away from ice-like braking.',
    '2026-07-04 17:14 EDT - Race playtest now routes mobile buttons, keyboard keys, gamepad triggers, and future pedal-style inputs through smoothed throttle/brake axes, preserving analog trigger pressure while giving digital Go/Brake ramp-in and release behavior that feeds tire-limited acceleration, braking, wheelspin, and brake-lock slip.',
    '2026-07-04 16:32 EDT - Race playtest rendering now reuses cached route samples with binary distance lookup across Mode 7 depth slices, improving Daytona-style dense route performance, and highway lane dashes now project as road-aligned quads instead of screen rectangles that looked like upright markers.',
    '2026-07-04 15:23 EDT - Race playtest now draws mile markers from one continuous Mode 7 marker pass, blocks automatic downshifts that would over-rev the engine, raises crest camera clipping safety, matches checker stripes to rendered road width, and tracks ordered checkpoints for lap/finish progression.',
    '2026-07-04 15:08 EDT - Race routes now round every meaningful node bend, including shallow turns under 90 degrees and semantic square/junction turns, while route samples smooth yaw/elevation through crests, bumps, and hard turns for fewer visual edges.',
    '2026-07-04 14:43 EDT - Race playtest rendering now uses denser Mode 7 depth slices, smoother continuous marker phase, auto-rounds sparse tight node corners with more render vertices, and adjusts camera horizon from uphill/downhill pitch cues.',
    '2026-07-04 14:12 EDT - Race playtest Mode 7 rendering now uses continuous screen-depth slices with unrounded distance phase, so road markers and surface motion move smoothly like a camera-space renderer instead of stepping through discrete route samples.',
    '2026-07-04 03:30 EDT - Race node-authored tracks now generate bounded bezier-style corner vertices from sparse map points, keeping lazy five-point routes visually readable without free-spline overshoot while preserving tight explicit square/junction corners.',
    '2026-07-04 03:27 EDT - Race playtest cleanup now clips all road/parallax drawing to the handheld screen, removes automated co-driver/turn instructions from playtest, fixes the minimap orientation marker, slows road color banding to avoid backward-motion reads, preserves sharper high-speed tire scrub, improves coasting, and changes playtest pause controls to one top return button plus a Start/gamepad pause overlay.',
    '2026-07-04 00:20 EDT - Race playtest rendering now samples a local route-order window around the car, draws parallax sky/terrain reference layers, projects shoulder terrain beside the road instead of filling to the screen edge, and nudges random route generation away from self-intersecting racing lines with normal two-lane default widths.',
    '2026-07-03 23:48 EDT - Race playtest stabilization now smooths mobile D-pad steering taps, suppresses crawling-speed skid, lets skids recover when controls settle, fixes automatic Go/Reverse behavior, restores WRX top-speed calibration, and tightens road near-plane projection over elevation changes.',
    '2026-07-03 23:13 EDT - Race playtest physics now uses tire-limited braking, per-wheel grip/slip inspection, physical brake lock and wheelspin audio triggers, and a first-pass gravity/rollover state so steering, skidding, braking, and damage have a stronger simulator basis.',
    '2026-07-03 22:45 EDT - Race playtest steering now uses a physical steering-rack model: cockpit wheel rotation, front tire drawing, and yaw physics all share the same front tire angle, while tire screech audio is gated by actual slip angle, scrub, wheelspin, or brake lock instead of steering input alone.',
    '2026-07-03 18:27 EDT - Race playtest high-speed steering now uses stronger tire-limited yaw damping, a separate velocity heading for momentum, and slip-angle speed scrub so full steering at highway speed carries the car outward and slows it instead of rotating cleanly into the opposite lane.',
    '2026-07-03 17:28 EDT - Race playtest now slows active steering turn-in by 8x for finer D-pad and analog control, lets automatic transmissions downshift while coasting or braking, supports brake-to-reverse near a stop, adds visible tire-traction pull from uneven tire grip, and adapts near-road clipping over elevation changes.',
    '2026-07-03 17:09 EDT - Race playtest road rendering now anchors visual route sampling, markers, cues, and start/finish stripes to the projected route distance while keeping car physics free-moving, keeps road cross-sections planar over painted ground elevation, and restores the Race authoring menu after Drive picker/playtest exits.',
    '2026-07-03 16:55 EDT - Race playtest rendering now removes the remaining distance-sine horizon wobble, rejects invalid projected road bands before drawing, generates node-backed random routes with square/angled/junction turns, and keeps Race Editor menus reachable after Generate.',
    '2026-07-03 16:34 EDT - Added NEXT_WEEK_PROMPT.md as a pause handoff for the RTG Studio editor UI consistency work, including the current desktop/portrait/landscape/gamepad layout goal, latest race-rendering work, and next audit targets.',
    '2026-07-03 16:31 EDT - Race playtest rendering now samples segment-authored elevation as one continuous profile, raises the camera above the road surface, removes elapsed-time horizon wobble, and expands random race generation into clean oval, road-course, sprint, mixed-rally, and severe-rally archetypes.',
    '2026-07-03 16:15 EDT - Shared portrait submenu sheets now expose bottom-sheet command metadata for touch, tap-release, and gesture scrolling, reinforcing the bottom-first portrait contract across Pixel, Level, MIDI, SFX, Cutscene, Race, Car, and Tile flows.',
    '2026-07-03 16:10 EDT - Shared desktop top-menu rendering now returns surface, role, and fit metadata alongside the rendered button list, keeping top menus inspectable as first-class desktop app chrome across every editor while preserving existing button behavior.',
    '2026-07-03 16:08 EDT - Shared desktop ribbons now clip long titles and subtitles through the same RTG Studio text helper used by context panels, keeping Pixel, Tile, Level, MIDI, SFX, Cutscene, Race, and Car desktop left ribbons from overflowing on long document or selection names.',
    '2026-07-03 16:02 EDT - Desktop context panels now filter their declared content roles through one shared inspector-role list, keeping Pixel, Tile, Level, MIDI, SFX, Cutscene, Race, Car, and Actor panels aligned as persistent inspectors instead of drifting into duplicate menu command surfaces.',
    '2026-07-03 15:58 EDT - Shared desktop dropdown click-away now treats both raw bounds and registered scroll-region objects as interactive drawer space, with all canvas editors covered so dropdown rows and scroll areas do not close prematurely while testing desktop menus.',
    '2026-07-03 15:54 EDT - Race playtest road rendering now depth-sorts projected road strips and draws all side terrain before road surfaces, preventing ground from clipping over the road when the camera faces north/south differently or a compact track like WeatherTech crosses near itself.',
    '2026-07-03 15:50 EDT - Pixel bone timeline hit handles now size from the resolved active viewport mode instead of raw device mobile detection, keeping touch-capable desktop sessions on desktop-sized editor controls while portrait and landscape keep larger touch targets.',
    '2026-07-03 15:48 EDT - Race playtest now defaults cars to automatic when available, samples the route in the camera-facing direction when driving backward, and makes first-person road scale visibly wider than third-person road scale.',
    '2026-07-03 15:47 EDT - Built-in Col de Turini and Ouninpohja rally routes now use dense authoring polylines instead of 2-3 km straight chunks: Turini has repeated tight hairpins with wet/snow/ice sections, and Ouninpohja has shorter high-speed gravel sweepers, crest bumps, and jump-marked sections.',
    '2026-07-03 15:36 EDT - Race Editor portrait now routes Race/Ground/Elevation mode changes through the bottom Menu sheet, closes the sheet before canvas editing, swaps the bottom hot menu between selected edge and selected node actions, and keeps the map thumbstick panning like a camera stick.',
    '2026-07-03 15:36 EDT - Desktop dropdown click-away logic now respects registered dropdown row and scroll regions across Pixel, Level, MIDI, SFX, Cutscene, and Race editors, so moving onto or pressing menu rows does not immediately close the drawer before commands can be tested.',
    '2026-07-03 15:18 EDT - Desktop pointer policy now enables shared right-click context-menu behavior for every registered editor, including Tile, MIDI, and SFX, instead of keeping an editor-specific allowlist.',
    '2026-07-03 15:14 EDT - Race Editor selected road edges now carry per-segment width, bumpiness, and snow condition data, with Daytona widened as the wide-track template and rally stages narrowed for one-lane-style routes.',
    '2026-07-03 15:03 EDT - Race playtest now has pre-race car selection with Tuning and Start buttons, per-wheel Tarmac/Rain/Dirt/Snow tire compounds, tire pressure and setup slider rows, and physics grip/wear that reacts to tire choice, road surface, and weather.',
    '2026-07-03 15:03 EDT - Shared desktop layout contracts now normalize desktop submenu/settings surfaces to top-dropdown and validate required/suppressed/presentation surfaces against the centralized EDITOR_SURFACES registry.',
    '2026-07-03 14:52 EDT - Race/Car data now includes 2022 Subaru BRZ and 2022 Honda Civic Si test cars, and race playtest transmission choice is now a runtime pause-menu setting instead of separate manual/automatic car entries.',
    '2026-07-03 14:38 EDT - Shared editor surface ids are now centralized in EDITOR_SURFACES, and the core desktop/landscape/gamepad surface contracts plus mode required/suppressed tables consume that map instead of repeating raw strings.',
    '2026-07-03 14:34 EDT - Shared menu placement and mode-contract defaults are now deeply frozen, while each editor still receives its own cloned placement/contract maps for runtime use.',
    '2026-07-03 14:33 EDT - Shared editor menu placements are now deep-cloned per editor, so future portrait/landscape/desktop/gamepad placement tweaks cannot leak across editors or mutate the shared placement defaults.',
    '2026-07-03 14:30 EDT - Shared menu validation now rejects accidental blank portrait bottom-menu roots unless the section is explicitly registered as a dynamic runtime panel, protecting mobile portrait menus from empty buttons while preserving Level Assets and editor Settings panels.',
    '2026-07-03 14:27 EDT - Pixel/Tile, Level, Actor, MIDI, SFX, Cutscene, and Race renderer paths no longer check right-overlay root drawers in landscape; concrete renderers now use only the shared left-origin root drawer while right drawers stay submenu-only.',
    '2026-07-03 14:24 EDT - Race playtest projection now starts road samples near the camera to keep the road from clipping at the bottom, unpainted race terrain defaults to green grass, and binary D-pad steering now moves about half as fast per frame instead of snapping immediately to full lock.',
    '2026-07-03 14:21 EDT - Shared landscape shell plans now always keep root menu drawers left-origin, coercing stale right-origin requests back to the compact left rail so the right side remains reserved for active submenus.',
    '2026-07-03 14:19 EDT - The editor UI contract no longer describes LeftRail as generic mobile navigation; it now explicitly separates desktop context/inspector use, landscape compact command rail use, and portrait bottom-first navigation.',
    '2026-07-03 14:16 EDT - UISpec now matches the shared desktop drawer owners for Pixel, Actor, MIDI, Cutscene, and Race: display toggles stay in View, duplicate/destructive edits stay in Edit, Cutscene export stays in File, and Race uses Race/Ground/Elevation/Sprites/Settings/Drive instead of stale Road/Surfaces/Weather rows.',
    '2026-07-03 14:13 EDT - UISpec now matches the Tile shared menu contract: Tile Art and Reset Override stay in Edit, while the Tiles drawer owns previous/next tile navigation only.',
    '2026-07-03 14:12 EDT - Race Editor portrait menus now include a Drive tab with Play/Test Drive, restoring a reachable mobile playtest button without crowding the standard four-button bottom rail.',
    '2026-07-03 14:10 EDT - Shared menu validation now explicitly requires portrait Settings placement to stay on the bottom sheet, closing the remaining placement-contract gap between root/submenu rows and settings rows.',
    '2026-07-03 14:08 EDT - Actor desktop DOM dropdown rows now render Edit role-group separators when shared dropdown metadata marks a group start, matching the canvas top-drawer grouping treatment.',
    '2026-07-03 14:06 EDT - Actor desktop DOM ribbon titles now ellipsize like the shared canvas desktop ribbon, keeping the DOM-based editor aligned with the RTG Studio left-ribbon chrome on narrow desktop panels.',
    '2026-07-03 14:02 EDT - Shared desktop context panels now clip title, context rows, and status text through the same RTG Studio label helper used by top-menu chrome, preventing long inspector strings from overflowing differently across editors.',
    '2026-07-03 13:58 EDT - Race Editor top-down map distance overlays now use explicit left/right segment label layout and an adaptive scale bar that picks honest real-world distances instead of relying on clamped pixel widths.',
    '2026-07-03 13:55 EDT - Desktop top-menu root helper coverage now rejects the old hand-built root hit object patterns for Pixel/Tile, Level, MIDI, SFX, and Cutscene so future editor changes stay on createDesktopRootMenuHit().',
    '2026-07-03 13:53 EDT - Actor desktop DOM top-menu root buttons now use applyDesktopRootMenuDataset(), exposing the same root id, command surface, pointer type, activation, and kind metadata as shared canvas top-menu root hits.',
    '2026-07-03 13:51 EDT - Cutscene desktop top-menu root buttons now use createDesktopRootMenuHit() with the existing desktop-root prefix, bringing its canvas root hit path onto the same shared helper as Pixel/Tile, Level, MIDI, SFX, and Race.',
    '2026-07-03 13:48 EDT - Pixel/Tile, Level, and MIDI desktop top-menu root hit targets now also use createDesktopRootMenuHit(), extending shared top-menu metadata normalization across the canvas editors.',
    '2026-07-03 13:44 EDT - SFX and Race desktop top-menu root hit targets now use the shared createDesktopRootMenuHit() helper, starting the same normalization for top-menu roots that dropdown rows already use.',
    '2026-07-03 13:39 EDT - Actor desktop dropdown DOM rows now use the shared applyDesktopDropdownCommandDataset() helper, so DOM and canvas editors share the same command surface, pointer type, release activation, source-root, and Edit role metadata path.',
    '2026-07-03 13:33 EDT - Pixel and Level desktop dropdown hit targets now use the shared createDesktopDropdownCommandHit() helper, removing local command metadata fallbacks and matching MIDI/SFX/Cutscene/Race/Car canvas dropdown behavior.',
    '2026-07-03 13:29 EDT - Shared menu validation now enforces mode interaction contracts for pointer type, gesture scrolling, touch command surfaces, row activation, and gamepad persistent surfaces across every editor.',
    '2026-07-03 13:26 EDT - Shared menu validation now rejects cross-section duplicate command ownership directly, so every editor validates one top/dropdown owner per command instead of relying on a separate audit.',
    '2026-07-03 13:23 EDT - Shared editor menu specs now enforce one command owner per action across every editor; Level Assets no longer duplicates tile/actor/powerup/structure commands and Actor Preview owns only Play Scene.',
    '2026-07-03 13:19 EDT - Actor shared menus now route the compact Tools-style controls through Preview, View owns only Fit View, and stale Actor Tools menu references were removed from the shared spec.',
    '2026-07-03 13:13 EDT - Race Editor top-down map now labels each visible road segment with its length and draws an adaptive corner scale bar, making route scale easier to judge while editing.',
    '2026-07-03 13:09 EDT - Actor shared menus now use one Settings drawer for actor settings, metadata, aggression, and loot rules; the old duplicate Actor section was removed and portrait now targets the same Settings root.',
    '2026-07-03 13:05 EDT - Race Editor portrait thumbstick now behaves like a held virtual thumbstick for map panning: dragging sets knob deflection, update frames pan continuously, and release stops movement.',
    '2026-07-03 13:03 EDT - Race Editor Race menu now exposes direct load rows for WeatherTech Raceway, Nurburgring Nordschleife, Col de Turini, Ouninpohja, and Daytona Tri-Oval, selecting or inserting the built-in template from the Race button.',
    '2026-07-03 12:57 EDT - Built-in Race Editor test tracks now carry clearer reference-basis metadata, modeled road widths, Daytona backstretch banking, and direct aliases for Nordschleife/Nurburgring/Daytona loading.',
    '2026-07-03 12:54 EDT - Pixel desktop Canvas no longer duplicates View display toggles; View owns Grid, Tile Preview, and Onion Skin while Canvas focuses on document/canvas operations.',
    '2026-07-03 12:50 EDT - Cutscene desktop Stage no longer duplicates Master Volume; Stage now owns scene length, fades, and snap/grid while Audio owns volume controls.',
    '2026-07-03 12:46 EDT - Cutscene desktop Audio no longer duplicates Add Music or Add SFX; Add owns new media insertion while Audio focuses on selected audio clip edits and master volume.',
    '2026-07-03 12:43 EDT - Cutscene desktop Timeline no longer duplicates View workspace and zoom commands; Timeline now owns playback/step rows while View owns canvas/split/timeline and zoom controls.',
    '2026-07-03 12:39 EDT - Cutscene desktop Settings no longer duplicates Stage scene/snap/master controls or View workspace switches; Stage and View remain the single owners for those rows.',
    '2026-07-03 12:35 EDT - Actor desktop States no longer duplicates Duplicate State or Delete State; those state edit actions stay in Edit while States focuses on Add State and the state list.',
    '2026-07-03 12:32 EDT - Tile desktop Tiles no longer duplicates Edit Tile Art or Reset Override; those target-edit/destructive commands stay in Edit while Tiles focuses on previous/next tile navigation.',
    '2026-07-03 12:30 EDT - MIDI desktop Settings no longer duplicates Grid Quantize or View Preview/Contrast commands; those controls stay in their owning drawers and tests now keep Settings clear of repeated workflow rows.',
    '2026-07-03 12:26 EDT - SFX desktop Settings no longer duplicates the View Loop command; Loop remains in View, and coverage now keeps the Settings drawer clear of repeated playback rows.',
    '2026-07-03 12:22 EDT - Race desktop Drive is now the single shared drawer owner for Test Drive; the Race authoring drawer stays focused on route and terrain-editing commands.',
    '2026-07-03 12:19 EDT - Race shared menu specs no longer keep stale Road/Surfaces/Scenery/Weather sections after the authoring model moved to Race/Ground/Elevation/Sprites/Settings, and validation now rejects unreachable sections.',
    '2026-07-03 12:13 EDT - Level desktop Playtest is now consolidated under the Playtest drawer; File stays document-focused and View stays zoom-focused instead of duplicating Start Playtest.',
    '2026-07-03 12:08 EDT - Shared menu validation now rejects File-scoped document actions in non-File drawers, preventing save/export/exit commands from reappearing in editor-specific desktop dropdowns.',
    '2026-07-03 12:04 EDT - Cutscene desktop no longer exposes a separate Export top-level drawer; MP4 export stays under File so save/export behavior has one desktop home.',
    '2026-07-03 11:59 EDT - Cutscene desktop left panel no longer duplicates Add drawer commands; Add stays in the top dropdown while the left panel focuses on document, selection, transport, and status context.',
    '2026-07-03 11:52 EDT - Race Editor desktop, landscape, and gamepad root menus now use the same authoring model as portrait: Race, Ground, Elevation, Sprites, Settings, and Drive instead of the older Road/Surfaces/Weather split.',
    '2026-07-03 11:48 EDT - Built-in Race Editor test tracks now include structured reference facts for length, surface, elevation, signature sections, snow transitions, and Daytona banking so the templates stay anchored to real-world notes.',
    '2026-07-03 11:45 EDT - Shared menu specs now centralize gamepad placement and render surface names, making the slide-out alias explicit while keeping renderer contracts on left-slide-out-drawer.',
    '2026-07-03 11:40 EDT - Pixel and Level gamepad menu-state helpers now pass a normalized Boolean gamepadConnected value into the shared resolver, matching the other editor shells.',
    '2026-07-03 11:37 EDT - Level layout bounds now uses its centralized getGamepadMenuState() helper instead of a bad-signature direct resolveGamepadMenuState() call, keeping gamepad slide-out rail reservation consistent during layout.',
    '2026-07-03 11:34 EDT - Pixel, Level, Actor, MIDI, SFX, and Cutscene now feed the shared viewport resolver from deviceIsMobile or isMobile, matching Race/Car so mobile, landscape, and gamepad mode selection is consistent across editors.',
    '2026-07-03 11:31 EDT - Pixel and Level runtime layout paths now use the canonical landscape-touch viewport mode instead of the stale landscape alias, tightening shared landscape rail and thumbstick behavior.',
    '2026-07-03 11:27 EDT - Race and Car gamepad menus now keep root and submenu state mutually exclusive, so Menu opens only the left root rail, selecting a root replaces it with the slide-out submenu, and B returns cleanly to the root rail.',
    '2026-07-03 11:23 EDT - Race data now ships five built-in real-world-inspired test tracks: WeatherTech Raceway Laguna Seca, Nurburgring Nordschleife, Col de Turini with asphalt-to-snow transition, Ouninpohja gravel, and Daytona Tri-Oval.',
    '2026-07-03 11:14 EDT - Level top playtest visibility and SFX imports no longer depend on raw mobile portrait/landscape helpers; remaining editor code outside uiSuite now routes mode decisions through shared viewport contracts.',
    '2026-07-03 11:11 EDT - Pixel and Tile mobile layout planning now falls back through the shared viewport-mode resolver instead of raw portrait/landscape helper checks, keeping standalone layout helpers aligned with the same desktop, portrait, landscape, and gamepad contract as the editor shell.',
    '2026-07-03 11:07 EDT - MIDI File drawer coverage now locks sticky Exit behavior to activeViewportMode and rejects raw portrait/landscape layout helper drift, protecting desktop File drawers on touch-capable devices.',
    '2026-07-03 11:01 EDT - Race playtest scale now uses real 10-foot highway dashes with 30-foot gaps, side terrain banding is tied to physical road distance instead of exaggerated visual travel, the visible steering wheel maps from full 540-degree lock at rest down to roughly 20 degrees at 100 mph, and the Race editor panel shows total road length in kilometers.',
    '2026-07-03 10:56 EDT - Level Editor landscape zoom and thumbstick rail setup now uses the concrete shared shell-plan visibility helper, then draws from the computed rail bounds, so its bottom zoom rail follows the same shell decision path as the other migrated editors.',
    '2026-07-03 10:54 EDT - The embedded Tile Editor inside Pixel Studio now gates landscape and gamepad rails, root drawers, right submenus, and bottom tool rails through the shared concrete shell-plan visibility helper instead of reading raw shell surfaces or generic mode visibility directly.',
    '2026-07-03 10:50 EDT - Cutscene, Level, and Actor landscape rendering now use the shared concrete shell-plan visibility helper for left root rails, root drawers, right submenus, and bottom tool rails, extending the SFX/MIDI/Race/Car migration and reducing another set of per-editor landscape/gamepad branches.',
    '2026-07-03 10:43 EDT - Race Editor and Car Editor landscape rendering now use the shared concrete shell-plan visibility helper for bottom rail, right submenu, and root drawer surfaces, matching the SFX and MIDI migration away from local gamepad/right-rail gates.',
    '2026-07-03 10:41 EDT - MIDI landscape now uses the shared concrete shell-plan visibility helper for right drawer, root drawer, and bottom rail decisions, matching the SFX plan-surface gate and reducing another local landscape/gamepad branch.',
    '2026-07-03 10:38 EDT - Shared render gating now has getEditorPlanSurfaceVisibility/canRenderEditorPlanSurface helpers, and SFX landscape uses the concrete shell plan visibility for right drawer, root drawer, and bottom rail decisions instead of rechecking local gamepad booleans.',
    '2026-07-03 10:33 EDT - Landscape touch shell plans now expose effectiveSurfaceVisibility in addition to the canonical mode surfaceVisibility, so editors can tell when a concrete landscape helper instance intentionally omitted the right submenu rail or moved the root drawer without misreading the generic landscape contract.',
    '2026-07-03 10:30 EDT - Race Editor default authoring data now starts with exactly one locked Start tile instead of a prebuilt loop, while existing route-editing and playtest paths keep their generated/seeded geometry fallbacks for drag, terrain, and runtime coverage.',
    '2026-07-03 10:24 EDT - UISpec and shared menu validation now lock in the Race Editor route-authoring contract: portrait uses File/Race/Ground/Elevation/Sprites/Settings, route type is inferred from endpoint connection, and explicit Circuit/Destination menu toggles are rejected from the shared Race menu spec.',
    '2026-07-03 10:18 EDT - Race Editor portrait now has File, Race, Ground, Elevation, Sprites, and Settings on the bottom menu; the portrait thumbstick pans the map, a zoom slider controls map scale, File exposes New/Save/Save As, and route type is inferred from snapping the final destination node to the locked starting tile.',
    '2026-07-03 09:57 EDT - Portrait editor action rails now use one shared STANDARD_EDITOR_ACTION_RAIL_PREFIX/getStandardEditorActionRailIds contract, so Pixel, Level, Actor, MIDI, SFX, Cutscene, Race, and Car all keep Menu, Undo, Redo, and one contextual action in the same bottom-rail order instead of copying per-editor arrays.',
    '2026-07-03 09:53 EDT - Race Editor portrait authoring now uses the standard bottom rail with the shared thumbstick plus Menu, Undo, Redo, and a contextual mode action, while a compact portrait panel exposes Race, Ground, and Elevation modes for node/edge editing, terrain painting, and height brushing.',
    '2026-07-03 08:58 EDT - Landscape touch shell surfaces now come from LANDSCAPE_TOUCH_SHELL_SURFACE_CONTRACT, centralizing the fixed left compact command rail, left-origin root drawer, right submenu drawer, bottom tool/options role, suppressed desktop surfaces, and compact-rail action metadata used by shared landscape plans.',
    '2026-07-03 08:53 EDT - Desktop File drawer consistency now uses explicit DESKTOP_FILE_BASELINE_ACTION_IDS and DESKTOP_FILE_FOOTER_ACTION_ID constants, with shared menu validation and dropdown-plan tests enforcing the same New/Save/Open/Export/Import baseline and final Exit to Main Menu footer across every editor.',
    '2026-07-03 08:50 EDT - Desktop dropdown open/close state and slide-down timing are now centralized through DESKTOP_DROPDOWN_STATE_CONTRACT, so every editor has one shared source for openedAtMs preservation, start-closed behavior, click-away closed-root persistence, and drawer motion defaults.',
    '2026-07-03 08:48 EDT - Race playtest steering now uses an explicit controller-style steering profile: D-pad and keyboard steering behave as full left/right stick deflection with a much faster virtual-wheel response, analog sticks keep their own response curve, and high-speed damping stays in the tire-angle/yaw authority layer instead of making the wheel feel sluggish.',
    '2026-07-03 08:43 EDT - Desktop dropdown command rows are now centralized through DESKTOP_DROPDOWN_COMMAND_CONTRACT, so shared hit records and dropdown render-plan rows carry the same top-dropdown command surface, mouse pointer type, release activation, item kind, and desktop-dropdown membership metadata.',
    '2026-07-03 08:39 EDT - Desktop shell surfaces are now centralized through DESKTOP_SHELL_SURFACE_CONTRACT, so command surfaces, persistent top/left/work surfaces, suppressed mobile surfaces, left-panel role metadata, and desktopMobileRailsHidden all come from one shared desktop app-shell contract.',
    '2026-07-03 08:34 EDT - Gamepad slide-out behavior is now centralized through GAMEPAD_SLIDE_OUT_MENU_CONTRACT, so root rail surfaces, submenu surfaces, controls, row activation, source surfaces, and suppressed touch surfaces all come from one shared contract across editor layout plans and controller menu rows.',
    '2026-07-03 08:27 EDT - Landscape touch compact left-rail behavior is now fully constant-backed: shared plans, UISpec, the editor UI contract, and cross-editor tests use COMPACT_LANDSCAPE_COMMAND_RAIL_ACTION_LIMIT and COMPACT_LANDSCAPE_COMMAND_RAIL_WIDTH for the fixed Menu/Undo/Redo/context action rail instead of repeating raw values.',
    '2026-07-03 08:22 EDT - Portrait editor root-menu sizing is now centralized through PORTRAIT_ROOT_MAX_ITEMS, with UISpec, the editor UI contract, shared menu validation, and cross-editor portrait tests all enforcing the same eight-item bottom-rail limit so new editors consolidate overflow into submenus instead of expanding mobile roots.',
    '2026-07-03 08:16 EDT - UISpec and the editor UI contract now explicitly document the desktop File/Edit separation: File stays on document actions, Edit owns history and clipboard actions, and Edit drawer role groups follow the shared history, clipboard, selection, duplicate, targetEdit, and destructive order across every editor.',
    '2026-07-03 08:13 EDT - Race playtest D-pad and keyboard steering now ramp the virtual wheel much faster toward full-stick lock while leaving high-speed damping in the tire/yaw authority layer, so held digital input behaves like a controller stick pushed fully left or right and released input recenters predictably.',
    '2026-07-03 08:09 EDT - Shared menu spec validation now rejects stale root label override keys unless they target a real root menu or runtime alias, keeping desktop, landscape, and gamepad menu labels tied to the canonical shared roots.',
    '2026-07-03 08:06 EDT - Shared menu spec validation now rejects Undo/Redo history commands in desktop File drawers as well as clipboard actions, keeping File document-focused and Edit responsible for history and clipboard workflows across every editor.',
    '2026-07-03 08:02 EDT - Shared menu spec validation now blocks desktop-only Edit and View roots from portrait bottom menus, keeping portrait roots focused on compact workflow categories while Undo/Redo stay on the bottom action rail.',
    '2026-07-03 07:58 EDT - Shared editor menu specs now enforce desktop Edit role-group order after Undo/Redo, and MIDI Edit now groups Copy/Cut/Paste before Select All so every desktop Edit drawer follows the same history, clipboard, selection, target, and destructive command flow.',
    '2026-07-03 07:54 EDT - MIDI, SFX, and Cutscene desktop dropdowns now consume empty shared drawer-region clicks before editor work-surface handling, matching Pixel/Tile and Level so fitted top-menu panels do not fall through to grid, waveform, or timeline controls.',
    '2026-07-03 07:51 EDT - Actor desktop dropdown rows now use the same pointer-down/pointer-up release activation helpers as the canvas editors, suppressing command activation after drag movement instead of relying on DOM onclick.',
    '2026-07-03 07:48 EDT - Pixel/Tile and Level desktop dropdowns now register the shared animated drawer region and consume empty drawer clicks as UI, preventing fitted top-menu panels from falling through to canvas/editor controls while keeping row commands on release activation.',
    '2026-07-03 07:41 EDT - Shared desktop dropdown chrome now exposes its animated scroll/drag region through drawSharedDesktopDropdown, and MIDI, SFX, Cutscene, and Race/Car register those regions through their existing menuScrollRegions models so drawer gesture geometry matches the drawn slide-down panel.',
    '2026-07-03 07:34 EDT - Shared desktop dropdown render plans now always expose a drag-safe menu region, even when the drawer contents fit without scrolling, so desktop menu taps and drag gestures use the same release/suppression behavior across editors.',
    '2026-07-03 07:30 EDT - Race playtest steering now treats D-pad and keyboard steering as a full virtual analog-stick target while removing an extra stacked high-speed steering cap, so the visible wheel still moves quickly and the car gets a stronger but speed-limited tire angle at highway speeds.',
    '2026-07-03 07:26 EDT - Shared editor menu validation now rejects clipboard actions in File drawers, enforcing the desktop IA rule that File stays document-focused and clipboard/history commands live in Edit.',
    '2026-07-03 07:24 EDT - Pixel desktop File menu metadata now drops stale copy-image and paste-image actions from the canonical shared spec, keeping File to the shared document baseline while Edit remains the single clipboard command area.',
    '2026-07-03 07:21 EDT - MIDI landscape drawing now uses the resolved viewport mode for landscape branching instead of raw width > height geometry, keeping touch landscape and desktop behavior tied to the shared editor mode contract.',
    '2026-07-03 07:19 EDT - Pixel, MIDI, and Actor gamepad slide-out renderers now consume the shared plan focused row fallback, matching Level, SFX, and Cutscene so every editor shows controller focus from the same gamepad menu contract.',
    '2026-07-03 07:15 EDT - Race playtest steering now keeps D-pad and analog input responsive like a fully deflected controller stick while using a separate speed-sensitive front-tire steering angle, giving the car stronger parking/low-speed lock and a still-damped but usable high-speed turn response.',
    '2026-07-03 07:11 EDT - Level, SFX, and Cutscene gamepad slide-out row renderers now fall back to the shared plan focused row, so the default submenu focus ring from the shared gamepad contract is visible in those editors.',
    '2026-07-03 07:07 EDT - Shared gamepad slide-out menu plans now default submenu focus to the first enabled row when no focused item is supplied, so every editor shows a visible controller focus ring as soon as a submenu opens.',
    '2026-07-03 07:02 EDT - Race and Car gamepad slide-out menus now track and forward focused row state into the shared button chrome, bringing their controller menu focus rendering in line with the other editors.',
    '2026-07-03 06:58 EDT - Level top playtest button visibility now accepts the resolved viewport mode from layout/draw paths, keeping desktop and landscape chrome decisions tied to the shared mode contract instead of recomputing portrait state from raw dimensions.',
    '2026-07-03 06:55 EDT - Pixel mobile layout planning now accepts the already-resolved viewport mode from the renderer, so portrait, landscape, and gamepad shell decisions follow the shared editor mode contract instead of re-inferring orientation from raw dimensions during live drawing.',
    '2026-07-03 06:52 EDT - Pixel panel routing now uses activeViewportMode for portrait-only File, Canvas, Layers, and Frames behavior, so touch-capable desktop sessions keep desktop panel controls instead of inheriting portrait subpanels or sticky mobile File exit chrome.',
    '2026-07-03 06:48 EDT - MIDI portrait layout, touch thumbstick placement, and bottom action rail rendering now use activeViewportMode === portrait instead of raw portrait geometry checks, preventing touch-capable desktop sessions from inheriting portrait rail/thumbstick layout.',
    '2026-07-03 06:45 EDT - Race playtest D-pad steering now snaps the virtual wheel to full left/right immediately like a fully held analog stick, while the physics layer keeps a higher speed-sensitive steering authority floor so high-speed steering feels responsive without removing damping.',
    '2026-07-03 06:41 EDT - Level File drawer sticky Exit behavior now uses activeViewportMode === landscape instead of recalculating landscape from raw dimensions, keeping File drawer layout tied to the resolved editor mode.',
    '2026-07-03 06:39 EDT - Level pointer thumbstick suppression now uses activeViewportMode === landscape instead of recomputing mobile landscape from raw canvas dimensions, keeping Level touch controls tied to the shared mode contract.',
    '2026-07-03 06:37 EDT - SFX portrait draw routing now uses the resolved isMobilePortrait flag from resolveSfxViewportMode(), removing a duplicate raw portrait-layout check from the main draw path.',
    '2026-07-03 06:35 EDT - Actor desktop dropdown actions now route through the canonical shared actor menu section ordering, preventing the DOM editor from drifting away from the same File/Edit/View/States spec used by the other editors.',
    '2026-07-03 06:30 EDT - Pixel mobile drawer and clone-tool instruction paths now use activeViewportMode/isTouchViewportMode instead of raw mobile detection, keeping desktop drawers and desktop clone prompts from drifting on touch-capable hardware.',
    '2026-07-03 06:27 EDT - MIDI note placement snapping now uses activeViewportMode instead of raw isMobileLayout(), so touch-capable desktop sessions keep desktop round-to-nearest grid behavior while portrait, landscape, and gamepad keep touch-friendly floor snapping.',
    '2026-07-03 06:22 EDT - Race playtest steering now treats held D-pad as full analog-stick deflection with a faster virtual wheel response, while high-speed damping remains in the tire/yaw authority layer so the wheel feels responsive without turning like an arcade car.',
    '2026-07-03 06:19 EDT - MIDI settings-click routing and note resize handle sizing now use activeViewportMode, preventing desktop sessions on touch devices from inheriting portrait workspace hit behavior or phone-sized note handles.',
    '2026-07-03 06:16 EDT - MIDI Settings panel stacking and instrument-picker modal sizing now use activeViewportMode for portrait versus desktop behavior, preventing touch-capable desktops from getting phone-shaped modals.',
    '2026-07-03 06:13 EDT - MIDI File drawer rendering now uses activeViewportMode for desktop versus touch drawer width, sticky Exit behavior, and row sizing, keeping desktop File as a desktop drawer on touch-capable machines.',
    '2026-07-03 06:10 EDT - MIDI Song selection menus, split/shift tools, and automation handles now size from activeViewportMode, keeping desktop Song editing overlays on desktop geometry even on touch-capable devices.',
    '2026-07-03 06:08 EDT - MIDI shared button and toggle primitives now derive desktop versus touch typography from activeViewportMode, preventing touch-capable desktop sessions from inheriting mobile button label sizing.',
    '2026-07-03 06:05 EDT - Pixel and Tile controller menu state now uses resolvePixelViewportMode() before calling the shared gamepad menu helper, keeping desktop, touch landscape, portrait, and controller slide-out behavior tied to one viewport contract.',
    '2026-07-03 06:03 EDT - Level Editor minimap, top playtest button, enemy info, and tooltip draw paths now use activeViewportMode for desktop versus touch behavior, matching the shared layout contract instead of raw device mobile state.',
    '2026-07-03 06:01 EDT - MIDI transport, instrument, and track-list panels now use activeViewportMode for desktop versus touch density, removing more raw mobile-state paths that could make desktop render like a mobile layout.',
    '2026-07-03 05:57 EDT - Race playtest D-pad/keyboard steering now snaps the virtual steering wheel toward full stick lock much faster, while keeping speed-based tire authority in physics so high-speed steering remains damped.',
    '2026-07-03 05:53 EDT - MIDI tab bar and top sequencer bar now use activeViewportMode for desktop versus touch sizing, reducing another raw mobile-state path that could make desktop render like mobile.',
    '2026-07-03 05:50 EDT - MIDI mixer rows now use activeViewportMode for desktop versus touch density, aligning the mixer with the recent grid and song-tab mode-resolution cleanup.',
    '2026-07-03 05:48 EDT - MIDI Song tab now derives touch versus desktop timeline sizing from activeViewportMode, matching the grid-control cleanup and preventing raw mobile state from changing desktop song-lane density.',
    '2026-07-03 05:44 EDT - MIDI grid controls now size desktop versus touch rows from activeViewportMode instead of raw isMobileLayout(), keeping touch-capable desktop sessions on desktop control density.',
    '2026-07-03 05:42 EDT - Pixel mobile toolbar portrait branching now uses the resolved activeViewportMode instead of re-deriving portrait from raw device mobile state, preventing touch-capable desktop sessions from inheriting portrait rail behavior.',
    '2026-07-03 05:38 EDT - Pixel File no longer duplicates Copy/Paste rows; clipboard commands now stay in the Edit drawer, and the all-editor File builder guard rejects history and common clipboard command drift.',
    '2026-07-03 05:35 EDT - Shared File menus now stop carrying Undo/Redo in their baseline or per-editor File configs; history commands remain in Edit drawers, and all-editor coverage now rejects File-history drift across Pixel, Level, Actor, MIDI, SFX, Cutscene, Race, and Car.',
    '2026-07-03 05:27 EDT - Race/Car desktop playtest HUD controls now use the same release-activation path as desktop drawer commands, preventing immediate pointer-down actions from changing screens before mouse release.',
    '2026-07-03 05:25 EDT - Race playtest steering now treats D-pad/keyboard and full analog stick as full virtual wheel input, while applying speed-sensitive steering authority in the physics layer so the wheel responds quickly without removing high-speed turn damping.',
    '2026-07-03 05:18 EDT - Race/Car File menu coverage now verifies both editors use the same shared File drawer ordering, keep unsupported scaffold actions disabled, and preserve Exit to Main Menu as the final shared footer row.',
    '2026-07-03 05:17 EDT - Broad editor UI coverage now requires Pixel/Tile, Level, Actor, MIDI, SFX, Cutscene, and Race/Car to keep viewport mode resolution centralized in one local helper per editor shell, preventing scattered direct resolveEditorViewportModeFlags calls from returning.',
    '2026-07-03 05:16 EDT - Level Editor now centralizes desktop, portrait, landscape, and gamepad mode resolution in resolveLevelViewportMode(), routing layout bounds, HUD mode, and gamepad slide-out state through the same resolved isMobileViewport contract.',
    '2026-07-03 05:15 EDT - Pixel and Tile mode resolution now flows through resolvePixelViewportMode() for main draw, Tile Picker, and zoom-to-fit sizing, reducing repeated raw resolver calls while preserving Tile-specific menu contracts.',
    '2026-07-03 05:14 EDT - Race Editor and Car Editor now centralize desktop, portrait, landscape, and gamepad mode resolution in resolveRaceViewportMode(), and gamepad slide-out state uses the resolved isMobileViewport flag instead of reconstructing mobile state separately.',
    '2026-07-03 05:13 EDT - SFX Editor now resolves viewport mode through a dedicated resolveSfxViewportMode() helper and feeds gamepad slide-out state from the resolved isMobileViewport flag, aligning SFX with the shared MIDI/Cutscene/Actor mode resolver pattern.',
    '2026-07-03 05:12 EDT - Pixel bone action drawer cleanup and Level panel navigation/tooltips now use activeViewportMode-aware desktop versus touch gates, preventing touch-capable desktop sessions from inheriting mobile drawer cleanup, mobile panel extras, or suppressing desktop hover tooltip behavior.',
    '2026-07-03 05:11 EDT - Level Editor drawer opening, File menu reset/close, touch thumbstick panning, haptics, precision zoom, and context ribbon drawing now use activeViewportMode/shared surface gates instead of raw isMobileLayout(), keeping touch-capable desktop sessions on desktop behavior while preserving portrait and landscape touch workflows.',
    '2026-07-03 05:10 EDT - MIDI pedal-board desktop overview now uses activeViewportMode === desktop instead of raw isMobileLayout(), so touch-capable desktop sessions keep the full inline pedal settings overview while portrait, landscape, embedded, and compact views keep their existing mobile-friendly panels.',
    '2026-07-03 05:09 EDT - Race D-pad and keyboard steering now treat held left/right as full analog stick deflection: the speed-limited steering target is applied immediately, the visible wheel catches up faster, and release-to-center remains quick so binary controls feel responsive without removing high-speed steering limits.',
    '2026-07-03 05:05 EDT - MIDI record mode now dispatches desktop versus touch layouts through resolveMidiViewportMode(), keeping touch-capable desktop sessions on the desktop shell and using resolved mobile-landscape mode for the Now Playing preview placement instead of raw isMobileLayout().',
    '2026-07-03 05:00 EDT - Pixel Editor drawer reset, file-menu close, palette return-to-canvas, eraser return-to-canvas, and desktop selection context-menu checks now use the resolved activeViewportMode touch-vs-desktop helper instead of raw isMobileLayout(), keeping touch-capable desktop sessions on desktop menu behavior.',
    '2026-07-03 04:56 EDT - Level Editor trigger, Tile Art/pixel, and MIDI overlay panels now size and position from activeViewportMode !== desktop instead of raw isMobileLayout(), so desktop sessions on touch-capable devices keep desktop-style panel placement while portrait/landscape touch modes keep touch-friendly placement.',
    '2026-07-03 04:51 EDT - Actor collision editing now gates its DOM thumbstick through the shared touch-thumbstick surface contract as well as pointer policy, preventing desktop or controller modes from inheriting mobile collision panning chrome while preserving touch workflows.',
    '2026-07-03 04:46 EDT - Race D-pad and keyboard steering now behave like full left/right stick deflection with speed-sensitive authority instead of near-zero high-speed input; analog steering keeps the same speed cap, yaw damping retains a safer high-speed floor, and Pixel/Tile zoom-to-fit now uses the shared resolved viewport mode so desktop fit sizing does not reserve mobile rails on touch-capable devices.',
    '2026-07-03 04:37 EDT - Race playtest pass widened first-person and third-person projected roads, strengthened braking, further damped high-speed steering and camera sweep, made route closure inference road-width aware, changed visible route labels to endpoint geometry, reduced the minimap player marker into a compact directional car glyph, and made pavement/dirt tire-slide SFX trigger earlier with a rougher dirt scrape profile.',
    '2026-07-03 04:29 EDT - MIDI destructive action buttons now use shared RTG Studio danger chrome and UI_SUITE typography instead of hard-coded red fills and Courier text, keeping pedal/track Delete and Remove actions visually aligned with the editor theme.',
    '2026-07-03 04:26 EDT - Race Editor and Car Editor gamepad landscape now hide the compact touch rail whenever the controller root or submenu slide-out is open, so controller menus replace the left rail instead of leaving Menu/Undo/Redo/Play or Generate hit targets active underneath.',
    '2026-07-03 04:24 EDT - Tile Editor gamepad mode now suppresses the touch landscape bottom tool rail and lets the controller slide-out replace the left compact rail while menus are open, matching the shared gamepad contract instead of layering touch landscape chrome underneath.',
    '2026-07-03 04:21 EDT - Tile Editor portrait now uses the shared bottom action rail inside PixelStudio: Menu opens the Tile controller menu, Undo/Redo use runtime history, and the primary Art action enters active tile art editing instead of drawing a one-off Back button in the mobile middle rail.',
    '2026-07-03 04:16 EDT - Race playtest now infers circuit versus point-to-point from connected route endpoints through one helper, starts from authored node geometry facing the first real route vector, widens the projected road again, strengthens braking, lowers tire-screech activation for pavement and dirt slides, damps high-speed steering further, and renders the minimap marker as a clearer car-shaped directional glyph with wheel marks.',
    '2026-07-03 04:14 EDT - Cutscene Editor now gates desktop dropdown item hits and desktop menu panel interception behind activeViewportMode === desktop, preventing stale desktop drawer bounds from stealing touch or gamepad input in portrait, landscape, or controller modes.',
    '2026-07-03 04:12 EDT - MIDI Editor tab, File, and Settings pointer routing now chooses desktop dropdown drawers from activeViewportMode === desktop instead of raw isMobileLayout(), preserving desktop app-style menus on touch-capable devices while leaving portrait/landscape tabs on the mobile rail flow.',
    '2026-07-03 04:09 EDT - Pixel and Tile mobile drawer opening plus palette-bar drag scrolling now use activeViewportMode instead of raw isMobileLayout(), keeping desktop panel/tab changes from opening mobile drawers or touch palette scroll paths on touch-capable desktop sessions.',
    '2026-07-03 04:08 EDT - Level Editor wheel scrolling, hover bounds, gamepad hint bars, landscape bottom zoom rail, and thumbstick cleanup now key off activeViewportMode/shared surface gates instead of raw isMobileLayout(), keeping desktop app chrome from inheriting mobile rail behavior on touch-capable devices.',
    '2026-07-03 04:04 EDT - Race playtest now keeps route wrapping tied to inferred connected endpoints during runtime, removes suspension-pull steering bias from free-driving tests, widens the projected road again, strengthens braking, damps high-speed binary steering further, keeps the compact Pause/Return/Main HUD instead of the older large overlay panel, and preserves pavement/dirt tire-screech material cues.',
    '2026-07-03 03:57 EDT - Pixel and Tile pointer handling now keeps mobile drawer interception and thumbstick move updates behind activeViewportMode/shared touch-thumbstick gates, preventing stale mobile drawer or joystick state from affecting desktop pointer behavior on touch-capable devices.',
    '2026-07-03 03:55 EDT - Level Editor pointer down/move/up now derive touch-only menu, drawer, thumbstick, zoom, long-press, and editor-area guards from activeViewportMode instead of raw isMobileLayout(), keeping desktop pointer behavior desktop even on touch-capable devices while preserving portrait, landscape, and gamepad touch-mode handling.',
    '2026-07-03 03:53 EDT - Cutscene Editor thumbstick timeline panning now checks the shared active touch-thumbstick surface before applying update-time pan, matching desktop thumbstick cleanup and preventing suppressed mobile controls from continuing to move the timeline.',
    '2026-07-03 03:51 EDT - MIDI Editor joystick panning now checks the shared active touch-thumbstick surface before applying update-time pan, matching its draw-time thumbstick reset path and preventing stale mobile landscape pan behavior from surviving into desktop or controller modes.',
    '2026-07-03 03:49 EDT - Pixel and Tile touch pan/zoom helpers now rely on the shared active surface contract before allowing thumbstick panning or mobile zoom chrome, so desktop mode clears stale touch controls even when the device reports mobile/touch capability.',
    '2026-07-03 03:47 EDT - Level Editor updateLayoutBounds now resolves the shared level viewport mode before assigning editor, drawer, thumbstick, zoom-slider, and playtest-button bounds, reducing raw isMobileLayout drift that could leave desktop or gamepad using stale mobile landscape geometry.',
    '2026-07-03 03:44 EDT - Race playtest now launch-locks the car and camera to the first route vector for the first frames, clears initial lateral/view drift, widens the rendered road scale again, further lowers high-speed yaw response, and uses the active playtest route type when drawing start/finish checker stripes.',
    '2026-07-03 03:37 EDT - Pixel, Race, and SFX desktop top-menu hover switching now explicitly requires the resolved desktop viewport mode before opening or switching slide-down drawers, closing another raw isMobileLayout gap in shared desktop menu behavior while leaving mobile portrait, landscape, and gamepad menu flow untouched.',
    '2026-07-03 03:33 EDT - MIDI, SFX, and Cutscene desktop pointer handling now uses activeViewportMode === desktop for dropdown click-away, dropdown hit detection, hover drawer switching, and SFX pointer-policy selection, reducing raw isMobileLayout drift in the remaining desktop menu paths while preserving mobile portrait/landscape behavior.',
    '2026-07-03 03:25 EDT - Race playtest now advances route progress from the car heading and speed instead of nearest-route snapping, keeps nearest-route projection as a secondary HUD cue, widens the rendered road again, strengthens braking, damps high-speed steering further, guards Race/Car desktop pointer behavior through activeViewportMode, and keeps the playtest minimap/top escape controls in place for quick Return/Main Menu exits.',
    '2026-07-03 03:19 EDT - Pixel and Level pointer handlers now use activeViewportMode === desktop for desktop dropdown close/release handling and Pixel desktop canvas pan policy, tying these high-traffic pointer paths to the same shared mode selected by the renderer instead of raw isMobileLayout() checks.',
    '2026-07-03 03:16 EDT - MIDI Editor now routes landscape grid/thumbstick mode checks, gamepad menu state, draw viewport resolution, and desktop grid pointer pan policy through resolveMidiViewportMode()/activeViewportMode instead of reconstructing desktop versus mobile state from raw isMobileLayout() checks.',
    '2026-07-03 03:14 EDT - Cutscene Editor now stores the current viewport size and routes gamepad state, layout computation, and pointer interaction policy through resolveCutsceneViewportMode(), keeping desktop mouse behavior and gamepad/touch chrome tied to the same mode used for rendering.',
    '2026-07-03 03:11 EDT - Actor Editor now centralizes viewport size and shared mode resolution through getViewportSize() and resolveActorViewportMode(), removing scattered direct window width/height checks from reset, render, collision, gamepad, sidebar, and rail-button layout decisions.',
    '2026-07-03 03:07 EDT - SFX Editor timeline pan updates now also honor canRenderEditorSurface(activeViewportMode, touch-thumbstick), preventing hidden or suppressed mobile thumbstick state from continuing to scroll the timeline after switching into desktop or gamepad modes.',
    '2026-07-03 03:05 EDT - SFX Editor thumbstick rendering is now guarded inside drawMobilePanJoystick() itself, so stale mobile portrait/landscape flags cannot draw touch thumbstick chrome when the shared mode surface contract suppresses touch-thumbstick.',
    '2026-07-03 02:59 EDT - Race playtest now starts directly on the first route node facing the inferred first segment, keeps the checker stripe ahead of the car, uses a clearer directional minimap car marker, strengthens braking, widens the default road scale without making lanes absurdly broad, and further damps high-speed steering while keeping full stopped steering lock.',
    '2026-07-03 02:57 EDT - SFX Editor controller hint bars now use canRenderEditorSurface(viewportMode.mode, gamepad-hint-bar) in both portrait and landscape paths, finishing the SFX mobile/gamepad chrome guard alongside its already-guarded rails and thumbstick surfaces.',
    '2026-07-03 02:54 EDT - Race Editor and Car Editor now gate portrait action rails, landscape bottom tool options, and controller hint bars through canRenderEditorSurface(), keeping their shared Race/Car shell aligned with the same mode surface contract used by Pixel, Level, Actor, MIDI, SFX, and Cutscene.',
    '2026-07-03 02:51 EDT - Actor Editor now stores the shared resolved viewport mode and gates its landscape bottom tool rail plus controller hint bar through canRenderEditorSurface(), so controller slide-out mode can suppress touch landscape chrome while desktop remains on the app-style top-menu shell.',
    '2026-07-03 02:48 EDT - Pixel Editor now stores the shared resolved viewport mode in its main draw path and gates portrait action rail rendering, mobile zoom rail hit targets, touch thumbstick rendering/capture, tile picker thumbstick chrome, and controller hint bars through canRenderEditorSurface(), reducing stale mobile chrome and hidden touch captures in desktop/gamepad modes.',
    '2026-07-03 02:44 EDT - Level Editor now stores the shared resolved viewport mode and gates its portrait action rail, landscape zoom/tool rail, touch thumbstick rendering/hit testing, and controller hint bar through canRenderEditorSurface(), bringing Level desktop/gamepad chrome closer to the same shared surface contract already used by MIDI, SFX, and Cutscene.',
    '2026-07-03 02:38 EDT - Race playtest now keeps the car fully free-moving while projecting its world position back onto the route only for HUD progress, co-driver cues, and finish detection; open tracks only finish at the endpoint instead of looping, the minimap car marker is larger and directional, braking is stronger, roads render wider, tire slide audio triggers earlier on pavement and dirt, and high-speed steering is damped further.',
    '2026-07-03 02:32 EDT - MIDI Editor now stores the shared resolved viewport mode and gates mobile bottom rails, touch thumbstick rendering/capture, and controller hint bars through canRenderEditorSurface(), keeping desktop and gamepad modes aligned with the shared editor surface contract.',
    '2026-07-03 02:28 EDT - Cutscene Editor now stores the shared resolved viewport mode and gates its non-desktop action rail plus controller hint bar through canRenderEditorSurface(), so gamepad slide-out mode suppresses touch bottom rail chrome instead of drawing the landscape rail underneath.',
    '2026-07-03 02:25 EDT - SFX Editor now stores the shared resolved viewport mode and gates its portrait bottom action rail, landscape bottom tool rail, and touch thumbstick rendering/hit testing through canRenderEditorSurface(), preventing desktop or controller modes from inheriting mobile chrome through local SFX booleans.',
    '2026-07-03 02:21 EDT - Race playtest now spawns slightly behind the start line while facing the first real route vector, keeps Pause/Return/Main HUD controls clickable across modes, widens the road projection again, strengthens braking, lowers tire-slide audio thresholds for pavement and dirt, and further reduces high-speed steering sensitivity while preserving full stopped steering lock.',
    '2026-07-03 02:16 EDT - Shared editor layout now exposes getEditorSurfaceVisibility() and canRenderEditorSurface() so renderers can block suppressed chrome such as desktop bottom rails, touch thumbsticks, landscape drawers, and gamepad slide-outs through one mode contract instead of local booleans.',
    '2026-07-03 02:14 EDT - Shared desktop mode contracts now use the same left-context-panel surface name as the desktop shell and renderer helpers, with validation rejecting older left-panel context surfaces so every editor targets the same persistent desktop inspector area.',
    '2026-07-03 02:11 EDT - Shared portrait menu contracts now keep settings with the same bottom-sheet command surface as other submenus, and the UI spec/contract docs reserve top portrait regions for persistent context or status instead of ordinary settings command menus.',
    '2026-07-03 02:05 EDT - Race playtest tuning now starts the car on the first route pose facing the inferred route direction, keeps the start checker stripe ahead of the player, widens the projected road, strengthens braking, further damps high-speed steering response, and enlarges the minimap car marker with a clearer heading arrow while preserving inferred loop versus point-to-point routing.',
    '2026-07-03 01:59 EDT - Shared desktop layout plans now expose a leftContextPanelContract across every editor, making the desktop left inspector explicitly contextual while keeping drawer commands in top dropdowns and allowing only contextual quick actions, status, transport, and summaries in the persistent left panel.',
    '2026-07-03 01:54 EDT - Race playtest tuning pass widened the drivable road scale again, starts farther behind the line based on road width, strengthened braking, further damped high-speed binary/analog steering, enlarged the directional minimap car marker, and added regression coverage for top playtest escape controls and minimap heading rendering.',
    '2026-07-03 01:51 EDT - Shared desktop dropdown rows now carry commandSurface, pointerType, rowActivation, and sourceRootId metadata for every drawer, with Actor DOM rows and the older Pixel/Level canvas hit paths preserving those shared desktop command semantics.',
    '2026-07-03 01:48 EDT - Pixel and Level desktop dropdown hit records now preserve the same shared Edit action role and role-group metadata as the newer canvas editors, so role-grouped Edit drawers keep consistent hit/debug metadata across all main canvas editors.',
    '2026-07-03 01:45 EDT - Shared desktop Edit drawers now mark role group boundaries in the dropdown render plan, canvas dropdowns draw subtle separators at those group starts, and Actor DOM dropdown rows expose matching role-group hooks without adding extra hit-target rows.',
    '2026-07-03 01:43 EDT - Desktop dropdown render plans now attach shared Edit action role metadata to Edit drawer rows and command hit targets, and Actor DOM dropdown rows expose matching sourceRootId/editActionRole/desktopActionRole datasets so canvas and DOM editors can render grouped Edit menus consistently.',
    '2026-07-03 01:40 EDT - Shared editor menu specs now assign semantic roles to every desktop Edit action across Pixel, Level, Actor, MIDI, SFX, Cutscene, Race, Car, and Tile, and validation rejects new Edit commands that do not declare a shared role such as history, clipboard, selection, duplicate, destructive, or targetEdit.',
    '2026-07-03 01:36 EDT - Race playtest now starts farther behind a wider default road while preserving first-route heading, keeps top Pause/Return/Main controls available during playtest, strengthens braking, lowers tire-screech trigger thresholds, widens the projected road, and further damps high-speed steering for binary and analog inputs.',
    '2026-07-03 01:33 EDT - Gamepad slide-out plans now expose an explicit focusRingContract in addition to row-level focused/focusRing flags, documenting and testing that every editor shows visible focus rings on controller-focused root and submenu rows with A-button confirm activation.',
    '2026-07-03 01:31 EDT - Shared gamepad slide-out menu plans now annotate every root and submenu row with controller activation, surface, focused, and focusRing metadata, giving all editors a common source for visible focus rings and A-button row behavior.',
    '2026-07-03 01:28 EDT - Race playtest now starts from the first actual road vector, infers circuit versus point-to-point from connected endpoints, widens the rendered road, strengthens braking, damps high-speed steering while preserving full stopped lock, labels the top Main Menu escape control clearly, and makes the minimap car marker read as a directional car shape; shared editor work-surface metadata now lives in the canonical menu specs instead of a duplicate layout map.',
    '2026-07-03 01:17 EDT - Shared layout validation now checks every canonical editor has an explicit supported work-surface type, protecting desktop pointer behavior like wheel zoom, drag pan, and context-menu handling from silently falling back to canvas defaults.',
    '2026-07-03 01:14 EDT - Shared pointer policy now derives continuous pan and right-drag fallback pan from the canonical shared editor id list, and UISpec now names Tile Editor in the top-level standardization scope alongside the other editors.',
    '2026-07-03 01:12 EDT - Portrait/source model coverage now uses the canonical shared editor id list for landscape shell defaults and desktop shared-shell checks, so Race, Car, and Tile remain covered with the older editors in those cross-editor assertions.',
    '2026-07-03 01:10 EDT - Shared layout contract tests now consume the canonical shared editor id list and include Tile Editor in the desktop dropdown source coverage, keeping Tile in the same desktop top-menu/dropdown guardrails as the other editors.',
    '2026-07-03 01:08 EDT - Shared editor menu specs now expose one canonical all-editor id list and validate against it, so Pixel, Level, Actor, MIDI, SFX, Cutscene, Race, Car, and Tile stay inside the same desktop/portrait/landscape/gamepad contract checks instead of depending on per-test editor lists.',
    '2026-07-03 01:04 EDT - Race playtest tuning pass: launch now starts farther behind the checker stripe while facing the first route direction, loop inference only treats actually connected endpoints as circuits, roads render wider, high-speed steering is more damped, braking is stronger, tire screech triggers earlier on pavement/dirt slides, and the minimap car marker now shows a stronger forward direction.',
    '2026-07-03 01:01 EDT - Tile Editor gamepad cancel/back behavior now matches the shared controller menu contract: B backs from submenu to root first, then closes the Tile slide-out drawer on the next cancel.',
    '2026-07-03 00:58 EDT - Tile Editor gamepad mode now uses the shared left slide-out menu plan: Menu opens root categories on the left, choosing a root replaces it with that submenu on the left, and the touch landscape right drawer is suppressed for controller use.',
    '2026-07-03 00:52 EDT - Race playtest now uses connected endpoint geometry as the source of truth for loop versus point-to-point routing, closes the default Studio Sprint route data, fixes forward launch direction math, uses compact Pause/Return/Main playtest HUD controls in the projected-road renderer, widens the road view, strengthens braking, and further damps high-speed steering.',
    '2026-07-03 00:45 EDT - Tile Editor mobile landscape now uses the shared compact left rail, left-origin root drawer, right submenu drawer, and bottom context rail instead of the old generic full-screen list/back-button layout.',
    '2026-07-03 00:42 EDT - Tile Editor render entry now resolves and retains the shared Tile viewport mode contract/spec mode contract before branching into desktop or mobile layout, so desktop, portrait, landscape, and gamepad decisions no longer depend on Tile-only local viewport checks.',
    '2026-07-03 00:39 EDT - UISpec now names Tile Editor as a first-class shared-shell editor with File/Edit/View/Tiles/Properties roots, and the Race Editor spec now documents inferred closed-loop versus point-to-point routing instead of stale manual circuit/destination menu rows.',
    '2026-07-03 00:37 EDT - Tile Editor is now part of the shared editor UI contract: its desktop shell uses tile-specific File/Edit/View/Tiles/Properties top menus and dropdown drawers instead of borrowing Pixel Editor drawing/layer roots, while shared layout and pointer-policy coverage now treats Tile as a first-class editor.',
    '2026-07-03 00:32 EDT - Race playtest now infers circuit versus point-to-point behavior from route closure, starts facing the first route direction, exposes Pause/Return/Main controls during playtest, uses a directional minimap car marker, widens the projected road, increases braking, damps high-speed steering, and plays pavement/dirt tire screech audio on traction loss.',
    '2026-07-03 00:16 EDT - Shared compact landscape rail actions now carry slot and surface metadata, locking Menu, Undo, Redo, and quick-action buttons to the fixed left rail instead of letting renderers treat them like scrollable menu drawer rows.',
    '2026-07-03 00:16 EDT - Shared editor menu validation now requires Exit to Main Menu to remain the final File command/footer in every editor, keeping desktop File drawers predictable across Pixel, Level, Actor, MIDI, SFX, Cutscene, Race, and Car.',
    '2026-07-03 00:11 EDT - Race playtest now has regression coverage that verifies the car spawns behind the starting line, faces the first route direction, and moves forward along that route heading on launch.',
    '2026-07-03 00:09 EDT - Desktop pointer-policy coverage now distinguishes right-click context-menu editors from audio editors that use right-click as a pan fallback, while keeping browser-menu suppression and desktop thumbstick hiding consistent across all editors.',
    '2026-07-03 00:06 EDT - Shared menu spec validation now directly enforces gamepad placement: roots stay on the left slide rail, submenus/settings use the left slide-out drawer, and command rows require confirm-button activation.',
    '2026-07-03 00:04 EDT - Shared menu spec validation now directly enforces landscape touch placement: root menus stay on the left rail, submenus/settings stay on the right drawer, and persistent tool/context space stays on the bottom rail.',
    '2026-07-03 00:02 EDT - Shared menu spec validation now directly rejects portrait root or submenu placements that drift away from bottom-rail and bottom-sheet, keeping portrait editors bottom-first across future changes.',
    '2026-07-03 00:00 EDT - Shared menu spec validation now rejects desktop Settings placements that point at the left panel, locking Settings commands to dropdown drawers while preserving left panels for persistent context.',
    '2026-07-02 23:58 EDT - Desktop settings placement now resolves to the same top dropdown drawer surface as other desktop commands, while the left panel remains a persistent context inspector instead of a settings command menu.',
    '2026-07-02 23:55 EDT - Race Editor and Car Editor File drawers now use the same shared editor File menu builder as the older editors, preserving the New/Save/Save As/Open/Export/Import baseline and Exit to Main Menu row with unsupported rows disabled.',
    '2026-07-02 23:53 EDT - Race playtest no longer snaps or auto-aligns the car back to the route while driving: the car now owns a free world position and heading, starts facing the race direction, and destination finishes return directly to the editor.',
    '2026-07-02 23:48 EDT - Level Editor desktop left inspector now includes compact Assets quick switches for Tiles, Actors, Powerups, and Structures, keeping frequent asset context reachable without replacing the shared top dropdown drawers.',
    '2026-07-02 23:44 EDT - Tile Editor desktop mode now uses the shared Pixel desktop app shell with horizontal top menus, dropdown drawers, left ribbon/context inspector, and a work-surface tile list instead of the old standalone picker layout.',
    '2026-07-02 23:40 EDT - Race playtest now uses fixed start and finish checker stripes for point-to-point races, a wider first/third-person road projection, world-path yaw for steering alignment, a sampled-route minimap, and an unlabeled top-down damage diagram with inward-facing suspension markers.',
    '2026-07-02 23:40 EDT - MIDI desktop grid controls now move track-level instrument, note/chord, and bars controls into the left Track Tools panel, leaving the desktop grid header focused on keyframes while preserving the mobile control strip.',
    '2026-07-02 23:30 EDT - Cutscene desktop left context panel now exposes Add quick actions, while Clips stays clip-specific and no longer duplicates Edit clipboard/delete commands at runtime.',
    '2026-07-02 23:27 EDT - Shared menu IA cleanup moved Pixel clipboard actions out of Select, split SFX View from Timeline transport, and removed duplicate Cutscene clipboard rows from Clips so common edit actions live in Edit.',
    '2026-07-02 23:24 EDT - Pixel desktop Draw, Select, Tools, Layers, Frames, and Rigging dropdowns now stay open after command release, so choosing tools such as Draw -> Oval no longer collapses the drawer while exploring tool palettes.',
    '2026-07-02 23:22 EDT - Race playtest scale now targets roughly one car per lane, uses short world-sized highway lane markers, and makes synthesized engine RPM/rev-limit audio more audible while preserving Car Editor engine profile overrides.',
    '2026-07-02 23:18 EDT - Shared editor mode contracts now expose a surfaceVisibility map across generic, desktop, landscape, and gamepad shell plans, making required/suppressed chrome queryable from one contract object.',
    '2026-07-02 23:14 EDT - Actor desktop DOM dropdown rows now expose the same command-surface, pointer-type, and release-activation metadata as the shared desktop menu contract.',
    '2026-07-02 23:10 EDT - Editor render entry points now retain both renderer mode contracts and menu spec mode contracts, so desktop/portrait/landscape/gamepad decisions can be audited against the same shared UI rules.',
    '2026-07-02 23:05 EDT - Shared editor menu specs now carry per-mode contracts that align root/submenu/settings placements with renderer presentation and interaction semantics across desktop, portrait, landscape, and gamepad.',
    '2026-07-02 23:02 EDT - Shared menu gesture handling now treats fitting drawers and action lists as drag-safe regions, so touch/landscape/gamepad menu drags can suppress accidental taps even when no scrolling is needed.',
    '2026-07-02 22:56 EDT - Race playtest now uses tighter car-to-lane scale, world-distance road markers that advance toward the car, live RPM-based engine rev audio, and Car Editor engine sound profile data/actions.',
    '2026-07-02 22:40 EDT - Race Editor and Car Editor desktop playtest End Drive now lives in the Drive top drawer as a release-activated command instead of the persistent left context panel, keeping desktop left panels passive/contextual.',
    '2026-07-02 22:33 EDT - Pixel desktop rendering now clears stale mobile thumbstick geometry before drawing desktop chrome, and the portrait/menu model suite now guards stale thumbstick cleanup across Pixel, Level, MIDI, SFX, and Cutscene desktop paths.',
    '2026-07-02 22:26 EDT - Race Editor and Car Editor now resolve the same viewport modeContract at render dispatch as the other editors, while retaining desktop/landscape shell mode contracts and gamepad slide-out mode contracts from the shared helpers.',
    '2026-07-02 22:21 EDT - Pixel, Level, Actor, MIDI, SFX, and Cutscene render entry points now retain the shared viewport modeContract before branching into desktop, portrait, landscape, or gamepad shells, with source-level coverage and docs locking that renderer handoff.',
    '2026-07-02 22:15 EDT - resolveEditorViewportModeFlags now returns the combined modeContract alongside desktop/portrait/landscape/gamepad booleans, so renderer entry points can choose the active mode and consume the same shared contract object in one call.',
    '2026-07-02 22:10 EDT - Specialized desktop, landscape, and gamepad shell helpers now expose the same combined modeContract as the generic editor layout plan, with desktop and gamepad consuming shared presentation/interaction directly and landscape narrowing only optional right-rail/bottom-rail presentation surfaces.',
    '2026-07-02 22:04 EDT - Shared editor mode contracts now expose a combined getEditorModeContract() API, giving renderers one object for required/suppressed surfaces plus presentation and interaction semantics instead of reassembling desktop, portrait, landscape, and gamepad rules locally.',
    '2026-07-02 22:01 EDT - Rendered editor layout contract coverage now imports the shared mode presentation/interaction constants and checks actual desktop, portrait, landscape, and gamepad chrome against those contracts, tying runtime editor renders back to the same desktop top-menu, portrait bottom-rail, landscape right-drawer, and gamepad left-slide-out rules.',
    '2026-07-02 21:56 EDT - Shared presentation/interaction contracts are now centralized per mode with exported constants, a lookup helper, and a validator, so portrait touch sheets, landscape right drawers, desktop mouse dropdowns, and gamepad confirm-button slide-outs cannot silently drift from the shared editor UI contract.',
    '2026-07-02 21:50 EDT - Race playtest scale got another tuning pass: default roads now map to a narrower world width, the third-person car reads larger against the lane, highway-speed projection samples farther ahead with faster stripe motion, launch yaw stays road-aligned, and the starting grid stripe renders as a close black/white checker band.',
    '2026-07-02 21:42 EDT - Specialized desktop and landscape shell helpers now expose presentation/interaction metadata that matches the generic shared layout plan, and gamepad slide-out tests now verify controller semantics against the generic gamepad plan.',
    '2026-07-02 21:38 EDT - Generic editor menu layout plans now expose the same presentation and interaction vocabulary as the specialized shell helpers, covering desktop mouse dropdowns, portrait touch bottom sheets, landscape right drawers, and gamepad controller slide-outs before renderer-specific code runs.',
    '2026-07-02 21:34 EDT - Gamepad slide-out menu plans now expose explicit presentation and interaction metadata so controller submenus identify as left-slide-out drawers with confirm-button activation and controller-owned gesture scroll instead of inheriting desktop dropdown semantics.',
    '2026-07-02 21:31 EDT - Portrait menu models now expose the same explicit bottom-rail placement contract across Pixel, Level, Actor, MIDI, SFX, Cutscene, Race, and Car, with Race/Car promoted to first-class named portrait model builders instead of test-only shortcuts.',
    '2026-07-02 21:26 EDT - Shared desktop dropdown render plans now own filtered drawer scroll metadata after hidden/duplicate/separator rows are resolved, exposing clamped scrollIndex, maxScroll, visibleRows, scrollRegion, and mouse wheel policy for all editor drawers.',
    '2026-07-02 21:22 EDT - Shared desktop top-menu plans now expose fit metadata for every editor, including compression, hidden overflow, full root visibility, visible/total root counts, and minimum recommended width so narrow desktop shells handle crowded root menus consistently.',
    '2026-07-02 21:17 EDT - Race playtest scale tuning now uses a narrower believable road width, a larger third-person car, longer high-speed perspective sampling, a launch-visible black/white checker stripe, and regression coverage for first-gear starts and race scale.',
    '2026-07-02 21:08 EDT - Shared mode surface contracts now have a lookup helper and validator that rejects missing, duplicated, or overlapping required/suppressed surfaces, so a mode cannot accidentally require and suppress the same chrome.',
    '2026-07-02 21:04 EDT - Shared menu layout plans now expose requiredModeSurfaces for portrait, landscape, desktop, and gamepad, pairing each mode suppression list with the surfaces that must be present for every editor.',
    '2026-07-02 21:00 EDT - The generic shared menu layout plan now exposes one per-mode suppressed-surface table for portrait, landscape, desktop, and gamepad, and the desktop/landscape/gamepad specialized shell helpers derive their suppression metadata from that shared table.',
    '2026-07-02 20:56 EDT - Shared portrait menu layout plans now explicitly suppress desktop, landscape, and gamepad chrome while keeping root menus, submenus, and primary actions bottom-first across every editor.',
    '2026-07-02 20:52 EDT - Shared landscape and gamepad shell plans now explicitly declare which opposite-mode surfaces they suppress: touch landscape suppresses desktop top/dropdown/left-inspector chrome, while gamepad slide-out plans suppress the touch right submenu, root drawer, bottom tool rail, and touch thumbstick.',
    '2026-07-02 20:48 EDT - Shared desktop editor shell plans now explicitly list the mobile/controller surfaces suppressed on desktop, including bottom rails, touch thumbsticks, landscape drawers, gamepad hints, and gamepad slide-outs, with all-editor layout coverage locking the contract.',
    '2026-07-02 20:43 EDT - Race playtest scale pass: roads now project narrower in world space, high-speed perspective samples farther ahead, the third-person car is larger relative to the lane, races start in first gear with road-aligned camera yaw, and the start line renders a black/white checkered stripe on the projected road.',
    '2026-07-02 19:48 EDT - Shared editor menu specs now enforce desktop File and Edit baseline ordering at validation time: every editor File drawer must start New, Save, Save As, Open, Export, Import, and every editor Edit drawer must start Undo, Redo before editor-specific edit commands.',
    '2026-07-02 19:44 EDT - Race Editor route authoring now supports map-click node insertion in Draw Road mode, keeps node drag math shared between inserted and existing nodes, stores Tile Editor-backed paint metadata on terrain patches, and projects shoulder ground from edge heights so painted dirt/snow/asphalt terrain stays attached to elevated track geometry.',
    '2026-07-02 19:36 EDT - Desktop File drawer coverage now checks every editor dropdown plan starts with the shared New, Save, Save As, Open, Export, Import baseline, not just selected editor specs.',
    '2026-07-02 19:35 EDT - Desktop dropdown command metadata coverage now validates Actor DOM rows in the same all-editor pass as Pixel, Level, MIDI, SFX, Cutscene, Race, and Car, with Actor-specific dataset assertions kept for DOM details.',
    '2026-07-02 19:33 EDT - Desktop chrome coverage now treats Actor DOM ribbon, top menu, context panel, and dropdown styling as first-class RTG Studio shared editor chrome alongside the canvas desktop painters.',
    '2026-07-02 19:30 EDT - UISpec.md and cross-editor gamepad slide-out coverage now treat Actor as part of the shared editor UI contract instead of a still-unbridged DOM exception.',
    '2026-07-02 19:27 EDT - Actor Editor gamepad slide-out headers now consume the shared buildGamepadSlideOutMenuPlan headerHint, matching the A/B/LB/RB controller hint contract used by the canvas editors.',
    '2026-07-02 19:24 EDT - Race Editor and Car Editor desktop dropdown scroll state now follows the open top-menu drawer root like Pixel, Level, MIDI, SFX, Cutscene, and Actor, removing the last activeRootId scroll-key exception from the shared desktop shell contract.',
    '2026-07-02 19:22 EDT - Race Editor and Car Editor gamepad slide-out root and submenu states now both consume the shared header hint from buildGamepadSlideOutMenuPlan, keeping their left-slide controller menus aligned with the older editors.',
    '2026-07-02 19:19 EDT - Race Editor track authoring now persists dragged top-down nodes as editable road.nodes, playtest route sampling follows those dragged nodes, and painted Tile Editor-backed terrain patches can influence the projected race ground/shoulders.',
    '2026-07-02 19:11 EDT - Gamepad slide-out headers now get their visible A/B/LB/RB hint from the shared slide-out plan across Pixel, Level, MIDI, SFX, and Cutscene, with Race/Car inheriting the same shared default header wording.',
    '2026-07-02 19:04 EDT - Shared gamepad slide-out plans now expose focused root/submenu metadata and Cutscene gamepad drawers render focused rows, tightening controller menu consistency with the landscape-style left slide-out model.',
    '2026-07-02 19:00 EDT - UISpec.md, the editor UI contract, and layout coverage now explicitly require live openedAtMs-driven desktop drawer slide-down motion so future editor shells preserve animated top dropdowns instead of rebuilding static drawers.',
    '2026-07-02 18:57 EDT - Race Editor authoring now has an explicit Move/Paint/Edge mode strip, pulls runtime Tile Editor definitions into the race ground palette, and renders segment edge/ground tiles as attached pseudo-3D shoulder strips instead of a flat background.',
    '2026-07-02 18:48 EDT - Desktop dropdown slide-down animation is now driven by shared openedAtMs timing across Pixel, Level, MIDI, SFX, Cutscene, Race, Car, and Actor instead of being only static render metadata.',
    '2026-07-02 18:39 EDT - Actor Editor desktop DOM drawers now consume the same shared dropdown motion metadata as canvas editors and animate with the RTG Studio slide-down drawer treatment, closing another split between the DOM editor and shared canvas desktop shell.',
    '2026-07-02 18:37 EDT - Desktop dropdown drawers now have a shared slide-down motion contract in buildDesktopDropdownRenderPlan and drawSharedDesktopDropdown, so canvas editors share one top-menu drawer animation model instead of static or per-editor assumptions.',
    '2026-07-02 18:32 EDT - Race Editor top-down authoring now has direct shared-tile swatches, Paint/Edge modes, click-to-apply segment edge tiles, and ground paint elevation sampled along the track path so painted terrain follows the route height instead of floating from isolated node values.',
    '2026-07-02 18:26 EDT - The shared UI contract now explicitly says landscape root drawers keep right submenus visible, with buildEditorMenuLayoutPlan exposing modeSurfaces.rootDrawerKeepsSubmenuVisible so future editor work follows the same left-root/right-submenu rule.',
    '2026-07-02 18:23 EDT - MIDI touch landscape now keeps the active right utility drawer visible while the left root drawer is open, matching the shared landscape left-root/right-submenu model used by Level and Cutscene.',
    '2026-07-02 18:21 EDT - Level touch landscape now reserves the right submenu rail whenever the drawer is open and draws submenu content there while the left root drawer is open, matching the shared left-root/right-submenu landscape model.',
    '2026-07-02 18:17 EDT - Cutscene touch landscape now keeps the right submenu drawer reserved while the left root drawer is open, so Menu shows roots on the left and the active submenu on the right like the shared landscape model.',
    '2026-07-02 18:14 EDT - Race/Car desktop left context panels no longer duplicate builder commands: Generate/Add/Curve/Hill/Surface remain available from the top drawers, while the persistent left panel stays focused on selected race/car details and active playtest exit.',
    '2026-07-02 18:10 EDT - MIDI landscape root drawer scrolling now registers through the shared menuScrollRegions model instead of depending on MIDI-only bounds checks, keeping the touch landscape Menu drawer aligned with the shared scroll/tap contract used by the other editors.',
    '2026-07-02 17:58 EDT - Race Editor authoring now supports dragging track nodes to reshape real segment length/curve/elevation data, tile-backed ground painting with stored elevation patches, and per-segment edge tile overrides while preserving the existing generated terrain fallback for unconfigured races.',
    '2026-07-02 17:50 EDT - Pixel Editor no longer carries the old custom gamepad hint drawer or legacy GAMEPAD_HINTS import; Pixel now relies on the same shared RTG Studio gamepad hint bar contract as the other canvas editors.',
    '2026-07-02 17:47 EDT - Race playtest perspective now pushes the horizon higher at highway speed, narrows the near road, samples farther ahead, and gives destination races a clean percentage readout in the upper-right HUD instead of lap/Point text; Pixel and Cutscene gamepad surfaces also now use the shared RTG Studio hint bar contract.',
    '2026-07-02 17:37 EDT - Race playtest steering fix: touch d-pad steering now survives input polling while the pointer is held, including pointer id 0, and binary steering now reaches full wheel lock quickly when stopped while remaining speed-damped at higher speeds.',
    '2026-07-02 17:34 EDT - SFX portrait Layers now uses the shared compact context ribbon for Add, Duplicate, and Delete, keeping those layer actions out of the scroll list where they were overlapping other portrait controls; the related menu tests now expect the shared ribbon contract and the stale MIDI root-menu assertion was refreshed.',
    '2026-07-02 17:27 EDT - Race playtest steering now separates analog and binary input: analog sticks use shaped speed-sensitive steering, keyboard/mobile D-pad steering sets an assisted binary target instead of accumulating forever, the steering wheel snaps cleanly back to zero after release, RT/LT drive brake input remains supported, and A/B/X/Y-style face-button fallbacks cover go, brake, shift down, and shift up.',
    '2026-07-02 17:23 EDT - Actor, Level, MIDI, SFX, and Cutscene landscape shells now rely on the shared left-origin root drawer default instead of each restating rootDrawerOverlayOrigin: left, reducing per-editor layout drift while preserving the requested landscape left-root/right-submenu model.',
    '2026-07-02 17:20 EDT - SFX landscape now renders the left-origin root drawer and right submenu as separate shared shell surfaces: opening Menu shows roots on the left while the active SFX submenu remains on the right, matching the requested landscape model instead of reusing the right-panel renderer for root menu content.',
    '2026-07-02 17:17 EDT - Started the SFX landscape rail cleanup pass by isolating how root-drawer state affects the waveform work surface; the follow-up 17:20 entry supersedes the interim rail-reservation approach with the final left-root/right-submenu split.',
    '2026-07-02 17:13 EDT - Race playtest now separates car yaw from road yaw: steering rotates an explicit car/camera heading through the world-space road projection, so full 360-degree courses can turn like a first-person/F-Zero-style camera instead of auto-centering every segment into a straight-ish ribbon.',
    '2026-07-02 17:10 EDT - MIDI portrait/mobile tab hit registration now uses a shared-derived workspace tab set instead of repeating literal File/Settings exclusions, keeping tab hit targets aligned with the same MIDI controller root entries used by desktop, landscape, and gamepad menus.',
    '2026-07-02 17:08 EDT - MIDI landscape right-drawer routing now derives File/View/Record/Settings drawer ownership from the shared MIDI controller root entries instead of a literal runtime tab list, preserving the Record -> virtual-instruments alias across desktop, landscape, and gamepad menu paths.',
    '2026-07-02 17:05 EDT - Pixel Editor mobile drawer-opening tabs now derive from the shared Pixel left-panel/controller tab list, excluding only desktop-only Edit/View roots, so the mobile drawer, landscape roots, desktop panel tabs, and controller roots stay on the same shared menu source.',
    '2026-07-02 17:03 EDT - Level Editor now derives its persistent desktop panel tabs and mobile drawer tabs from the shared Level controller root entries, with the embedded MIDI panel appended explicitly; the desktop draw path also now defines the active panel tab before rendering the shared desktop ribbon/context shell.',
    '2026-07-02 17:00 EDT - Pixel Editor now derives its persistent left-panel and landscape root menu tabs from the shared Pixel controller root entries instead of a copied hardcoded root list, keeping File/Edit/View/Draw/Select/Tools/Canvas/Layers/Frames/Rigging aliases aligned across desktop, landscape, portrait, and gamepad paths.',
    '2026-07-02 16:57 EDT - Cutscene landscape and gamepad root menus now render from the shared cutscene controller root entries instead of a raw root-id list, so labels, source ids, and submenu routing stay aligned with the shared editor menu spec across portrait, landscape, desktop, and controller paths.',
    '2026-07-02 16:54 EDT - Race playtest road rendering now builds real world-space left/right road edges before projecting them through the camera, so sharp turns and full 360-degree routes can wrap around the car like a first-person pseudo-3D track instead of collapsing into a mostly straight screen-space ribbon.',
    '2026-07-02 16:49 EDT - Race playtest rendering now projects a world-space track path through camera yaw, so square turns and multi-turn routes can rotate the view around the car instead of offsetting a mostly straight road; canvas right-click suppression also now routes through the shared editor pointer policy.',
    '2026-07-02 16:42 EDT - Actor Editor desktop chrome now overrides its generic mobile/tool button gradients with flatter RTG Studio top-menu and dropdown styling, keeping the DOM editor visually closer to the shared canvas desktop app shell without changing portrait behavior.',
    '2026-07-02 16:35 EDT - Race playtest now treats destination races as finishable point-to-point routes instead of wrapping forever, renders road material separately from editor surface swatches, samples future track yaw so left/right turns bend the camera view, adds a compact left minimap, and brings Race portrait back to the shared Menu/Undo/Redo/Play bottom rail.',
    '2026-07-02 15:28 EDT - Race Editor and Car Editor landscape layout now uses the shared gamepad menu state to decide controller-owned right-rail reservation and slide-out rendering, rather than branching directly on raw controller connection.',
    '2026-07-02 15:26 EDT - SFX gamepad slide-out menus now suppress stale virtual thumbstick hit targets as well as the drawn thumbstick, so controller submenu interaction on the left rail cannot be intercepted by the hidden mobile pan control.',
    '2026-07-02 15:23 EDT - SFX gamepad landscape no longer reserves an invisible right submenu rail when the controller submenu slides out on the left, giving the waveform work surface the space that touch landscape reserves for its right drawer.',
    '2026-07-02 15:21 EDT - Car Editor portrait and landscape now keep Race-only builder controls out of the work surface, so the shared Race/Car shell no longer leaks Generate/Add/Curve/Hill/Surface track-authoring buttons into Car tuning views.',
    '2026-07-02 15:17 EDT - Race Editor authoring now opens on a top-down track editor instead of the pseudo-3D preview: it draws a grayscale height-map grid, surface-colored road tiles, selectable track nodes, crest/dip markers, and hard-turn markers while keeping playtest in the F1 Pole Position-style renderer.',
    '2026-07-02 15:11 EDT - Race Editor and Car Editor desktop context panels are now explicitly covered by the shared context-panel contract: their left inspector uses Active language, shows race/car-specific details, and stays distinct from duplicated desktop drawer commands.',
    '2026-07-02 15:09 EDT - Race Editor and Car Editor gamepad root drawers now use the shared gamepad slide-out header chrome instead of hand-drawing the A/B hint row, matching the controller menu header treatment used by the established editors.',
    '2026-07-02 15:07 EDT - Race Editor and Car Editor gamepad landscape submenus now render from the shared buildGamepadSlideOutMenuPlan submenu items, keeping controller root aliases and submenu contents centralized in the shared gamepad plan instead of rebuilding from local active-root state.',
    '2026-07-02 15:05 EDT - Race Editor and Car Editor desktop draw now resolve dropdown state through the shared desktop dropdown helper instead of hand-building the shell dropdown/null state, matching the lifecycle used by the older shared-shell editors.',
    '2026-07-02 15:03 EDT - Race Editor and Car Editor are now explicitly covered by the source-level desktop shared-shell invariant, proving they use the same top menu, left ribbon, left context panel, work surface, and dropdown painter contract as the established canvas editors.',
    '2026-07-02 15:01 EDT - Car Editor is now explicitly named in the broad desktop dropdown auto-open guard coverage, so the shared desktop app menu contract protects Race and Car independently even though they share the same implementation file.',
    '2026-07-02 14:59 EDT - Race physics now uses 2022 Subaru WRX-style car data and drivetrain simulation: runtime manual 6MT and automatic SPT transmission modes, AWD, 271 hp, 258 lb-ft, realistic mass, redline/rev limiter, gear ratios, shift delays, rain/snow grip multipliers, day/night race metadata, roughly 5-6 second 0-60, and about 135 mph top speed.',
    '2026-07-02 14:51 EDT - Shared desktop File/Edit menu contract coverage now includes Race Editor and Car Editor, locking their common New/Save/Save As/Open/Export/Import baseline and editor-specific Edit drawers into the same shared spec assertions as the older editors.',
    '2026-07-02 14:49 EDT - Race playtest steering now targets an F1 Pole Position-style presentation: steering builds a near-road sweep while the vanishing point stays stable, car sprite strafe is reduced, and the chase sprite reads more like a compact Formula car instead of a broad arcade car.',
    '2026-07-02 14:46 EDT - Broad portrait root menu coverage now treats Race Editor and Car Editor as first-class shared-shell editors, using the shared portrait root menu spec to keep their bottom menu roots within the eight-item contract.',
    '2026-07-02 14:44 EDT - Shared compact landscape command rail coverage now verifies disabled/onClick/primary metadata survives the helper path, protecting all editors that use the four-button landscape rail from live-looking inert buttons.',
    '2026-07-02 14:41 EDT - Race Editor and Car Editor direct portrait/landscape rails now disable unavailable Undo/Redo history commands instead of rendering them as live buttons that only produced no-op status text.',
    '2026-07-02 14:37 EDT - Race Editor and Car Editor now collapse gamepad-only menu state when the controller disconnects, preventing stale left-slide submenu flags from surviving into touch landscape mode.',
    '2026-07-02 14:35 EDT - Race Editor and Car Editor mobile layouts now clear stale desktop dropdown state through the same shared resolver as the older shared-shell editors when leaving desktop mode.',
    '2026-07-02 14:33 EDT - Race playtest now starts in Neutral, supports Reverse/Neutral/1-6 gear states, lets G rev the engine without requiring Up, treats touch pointer id 0 as a valid held G/R input, separates diagonal steering from vertical shifts, shrinks the HUD, and uses a stable Pole Position-style vanishing point instead of F-Zero-style camera yaw.',
    '2026-07-02 14:22 EDT - Race desktop left-panel commands now use release-only activation: End Drive no longer ends the session on pointer-down, drag-off cancels it, and the behavior matches the desktop dropdown release lifecycle.',
    '2026-07-02 14:19 EDT - Race desktop playtest pointer routing now preserves desktop dropdown press/release semantics: top drawers can open during playtest, drawer commands wait for pointer release, and the mobile handheld controls remain on the playtest-specific touch path.',
    '2026-07-02 14:17 EDT - Race desktop playtest no longer places End Drive over the race preview; the session control now lives in the left desktop context panel so the work surface stays clean while the exit remains visible.',
    '2026-07-02 14:15 EDT - Race Editor and Car Editor desktop work surfaces no longer duplicate route/play commands in an over-canvas builder strip; desktop commands stay in the top dropdown drawers and passive left context panels, while touch portrait/landscape keep direct Generate/Add/Curve/Hill/Surface/Play shortcuts.',
    '2026-07-02 14:13 EDT - Race Editor and Car Editor desktop top menus now have rendered coverage for normal desktop hover-switch behavior: after opening File, hovering Road or Drivetrain switches the open dropdown drawer without mutating the persistent left context panel.',
    '2026-07-02 14:11 EDT - Race Editor and Car Editor are now explicitly covered by the shared controller root/menu parity tests: their gamepad roots resolve through the same helper path as the older editors, and rendered Car gamepad landscape now verifies the submenu replaces the left rail instead of appearing on the right.',
    '2026-07-02 14:07 EDT - Race Editor and Car Editor landscape root Menus now use the same shared all-visible root drawer grid as Pixel, Level, Actor, MIDI, SFX, and Cutscene, keeping their main categories visible without unnecessary left-menu scrolling while preserving gamepad slide-out submenu behavior.',
    '2026-07-02 13:59 EDT - Race Editor playtest and authoring got a direct usability pass: route-building controls now sit on the race work surface, desktop playtest renders the live race screen, the in-race HUD is smaller, acceleration/auto-shift are less coupled to steering input, and Mode 7 speed/curve/elevation cues are stronger.',
    '2026-07-02 13:56 EDT - Removed the unused Race/Car one-off compact shell with its custom top bar, Back button, sidebar, and preview layout; Race and Car now only keep the shared desktop, portrait, landscape, gamepad, and handheld playtest render paths, with regression coverage rejecting the stale compact shell.',
    '2026-07-02 13:54 EDT - The shared desktop pointer policy now treats Pixel, Level, Actor, MIDI, SFX, Cutscene, Race, and Car as app work surfaces with wheel zoom, middle/right-drag pan, browser context-menu suppression, fallback pan, and no desktop thumbstick; coverage now loops every editor so new shared-shell editors cannot fall off the desktop mouse contract.',
    '2026-07-02 13:51 EDT - Race Editor and Car Editor desktop left panels are now passive inspectors instead of duplicated command surfaces: Generate/Add/Play remain in mobile rails and desktop top drawers, while the left column now shows selected segment/car details such as surface, length, tire grip, and final drive.',
    '2026-07-02 13:49 EDT - Race Editor portrait now puts Generate, Add, and Play directly on the bottom rail, Race landscape swaps the compact quick action to Generate, playtest throttle input now uses held/pulsed input state instead of feeling tied to d-pad presses, auto-shift assist prevents G from feeling stalled in low gears, and Mode 7 playtest motion/hill cueing is stronger while keeping the HUD compact.',
    '2026-07-02 13:46 EDT - Race Editor and Car Editor now clear stale desktop dropdown state through the shared desktop dropdown resolver, expose gamepad landscape state through the shared gamepad state object instead of a legacy wrapper, and the broad editor menu-model coverage includes Race/Car in the same shared desktop/gamepad source contracts as the other editors.',
    '2026-07-02 13:40 EDT - The broad editor UI layout contract suite is green again: Level, SFX, Pixel, and Cutscene desktop dropdown assertions now match the current shared command-hit helper path, and Race/Car desktop top-menu/context-panel coverage is included through the shared RaceEditor shell.',
    '2026-07-02 13:37 EDT - Race playtest HUD overlays are now much smaller, throttle revs the tach before road speed catches up, Mode 7 playtest motion has faster stripes/roadside markers/stronger curve and elevation cues, and Race Editor now opens on race-building controls with visible Generate/Add Segment shortcuts in portrait, landscape, and desktop context surfaces.',
    '2026-07-02 13:28 EDT - Race playtest now has a needle tachometer with a redline marker, visible pressed states for G/R controls, keyboard G/R/arrow driving support, forward-sampled Mode 7 road bands, animated braking/front-wheel steering, and a top-down per-component damage diagram for wheels, suspension, panels, engine, and transmission.',
    '2026-07-02 13:20 EDT - Desktop dropdown command metadata now has a shared createDesktopDropdownCommandHit helper, and MIDI, SFX, Cutscene, Race, and Car use it for consistent release-hit records instead of hand-building row objects.',
    '2026-07-02 13:15 EDT - Actor Editor desktop dropdown rows now expose DOM command metadata matching the canvas editors, and rendered desktop coverage now includes Actor in the File -> New release-activation contract.',
    '2026-07-02 13:13 EDT - MIDI and Cutscene desktop dropdown rows now expose the same stable command id, action, nested bounds, and desktop-dropdown metadata as the other canvas editors; unit coverage now locks this command metadata contract for Pixel, Level, MIDI, SFX, Cutscene, Race, and Car.',
    '2026-07-02 13:10 EDT - Desktop dropdown command plumbing is now more consistent: Pixel, Level, and SFX desktop drawer rows carry stable command ids/action metadata, and rendered layout coverage now verifies File -> New fires on pointer release, not pointer down, across Level, Pixel, MIDI, SFX, Cutscene, Race, and Car.',
    '2026-07-02 13:07 EDT - Race Editor now has Generate Random Race in the Race drawer, creating a point-to-point course with varied turn severity, surfaces, guaranteed crests/jumps, hazards, and co-driver calls that can immediately be playtested.',
    '2026-07-02 13:07 EDT - Race playtest now shows a racing HUD with time/lap in the upper right, tachometer/gear/progress in the lower right, and car status in the lower left; panels, engine, transmission, tires, and suspension now accumulate damage/wear that affects acceleration, grip, shift delay/gear failure, and steering pull.',
    '2026-07-02 12:59 EDT - Race Editor road tools now edit real race data: Draw Road appends/selects segments, Road controls cycle length/curve/elevation/square-turn/width, Surface controls paint the selected segment, and preview/context panels show the active segment instead of scaffold-only messaging.',
    '2026-07-02 12:59 EDT - Race playtest now uses the shared Game Boy/Game Gear shell renderers when available, drives the road from playtest distance, hides preview scaffold text and the large editor HUD on mobile, moves the car laterally, slows steering response, auto-centers released steering, and switches first/third person from Select instead of the pause menu.',
    '2026-07-02 12:52 EDT - Rendered desktop coverage now opens the real File drawer in Level, Pixel, MIDI, SFX, Cutscene, Race, Car, and Actor and verifies the shared New, Save, Save As, Open, Export, Import baseline rows appear below the top bar with no mobile rails.',
    '2026-07-02 12:50 EDT - Rendered gamepad landscape coverage now opens real controller submenus in Pixel, Level, MIDI, SFX, Cutscene, and Actor and verifies the submenu renders on the left slide-out rail instead of a right rail or desktop dropdown.',
    '2026-07-02 12:51 EDT - Shared landscape layout coverage now verifies Pixel, Level, Actor, MIDI, SFX, Cutscene, Race, and Car root drawers fit every root category in the phone-landscape left-origin drawer without forcing main-menu scrolling.',
    '2026-07-02 12:45 EDT - Race and Car now use Drive as the shared desktop/root menu id instead of the stale internal test root, while keeping the Playtest action compatible with the existing race controls.',
    '2026-07-02 12:42 EDT - RaceEditorSpec.md no longer describes the old End Test editor-preview flow; the spec now calls the current mobile playtest a handheld race surface with Drive/Playtest language.',
    '2026-07-02 12:39 EDT - UISpec.md and RaceEditorSpec.md now use Drive/Playtest language for Race and Car instead of the older Test Drive wording, matching the current handheld race playtest surface.',
    '2026-07-02 12:36 EDT - Race Editor mobile Playtest now opens as a playable handheld race surface: portrait uses the Game Boy-style frame, landscape uses the Game Gear-style frame, G accelerates, R brakes, double-tap R handbrakes, d-pad/analog steer and shift gears, and pause can switch third-person/first-person camera.',
    '2026-07-02 12:29 EDT - Race Editor and Car Editor desktop dropdown rows now use the shared pending-hit press/release lifecycle, so commands fire on release instead of pointer-down and drag-off suppresses activation.',
    '2026-07-02 12:25 EDT - Race Editor and Car Editor portrait bottom rails now use the shared portrait action rail helper, matching the established editor rail layout while preserving their four-button Menu/Undo/Redo/Test flow.',
    '2026-07-02 12:23 EDT - MIDI portrait thumbstick state now stays owned by the shared bottom action rail after draw, so the visible portrait control keeps its hit target while desktop still clears mobile thumbstick state.',
    '2026-07-02 12:21 EDT - MIDI portrait now matches the SFX/Level/Cutscene portrait rail contract: the shared bottom action rail owns the thumbstick, while the separate pan joystick is limited to mobile landscape.',
    '2026-07-02 12:18 EDT - SFX portrait now lets the shared bottom action rail own the thumbstick and action buttons, removing the duplicate portrait pan-joystick draw that could visually collide with Generate/Layers/Settings menu content.',
    '2026-07-02 12:14 EDT - Rendered mobile gamepad landscape coverage now exercises Race Editor and Car Editor slide-out behavior: root selection collapses the left root rail, submenu commands replace it on the left, and no right submenu appears.',
    '2026-07-02 12:12 EDT - Rendered mobile landscape coverage now exercises Race Editor and Car Editor menu interaction: Menu opens the left root drawer, root selection keeps it open, submenu commands appear on the right, and Test stays in the bottom rail.',
    '2026-07-02 12:10 EDT - Rendered mobile portrait layout coverage now spans Level, Pixel, MIDI, SFX, Cutscene, Race, Car, and Actor, checking bottom-first menus and rejecting desktop/gamepad chrome in portrait mode.',
    '2026-07-02 12:08 EDT - The rendered desktop-with-controller layout contract now includes Actor Editor, verifying it keeps desktop top menus and does not render gamepad slide-out, portrait sheet, or landscape right-rail chrome on desktop.',
    '2026-07-02 12:06 EDT - Race Editor and Car Editor now expose the same shared gamepad mode helper predicates as the other canvas editors, and rendered desktop-with-controller coverage now includes every canvas editor instead of only Level and MIDI.',
    '2026-07-02 12:03 EDT - Car Editor landscape touch now has explicit regression coverage matching Race Editor: root drawer remains on the left, Art submenu commands stay on the right, and Test remains in the bottom rail.',
    '2026-07-02 12:01 EDT - Race Editor and Car Editor landscape bottom rails now show persistent race/car status plus Test/End Test controls instead of duplicating the active right-rail submenu commands.',
    '2026-07-02 11:59 EDT - Race Editor and Car Editor landscape touch now keep the root drawer open on the left while the selected submenu updates on the right, matching the shared landscape contract; gamepad still replaces the left rail with the submenu.',
    '2026-07-02 11:56 EDT - Cutscene desktop top-menu active state no longer falls back to the active cutscene tab when no drawer is open; rendered desktop layout coverage now cycles every canvas editor top drawer open and closed through its registered hit target.',
    '2026-07-02 11:53 EDT - Race Editor Test Drive now starts a visible in-editor playtest HUD after the car picker: the session advances route distance and speed from selected car tuning, shows AI/hazard/co-driver state, displays next co-driver and hazard cues, and can be ended from the preview.',
    '2026-07-02 11:49 EDT - RaceEditorSpec.md now explicitly covers Race Editor playtesting with a Car Editor car picker, optional AI racers, solo runs, combat hazards, jumps, damage walls, and co-driver calls; desktop layout regression coverage now inspects every known top-menu button store and Actor click-away behavior.',
    '2026-07-02 11:46 EDT - Race Editor and Car Editor touch/gamepad menu drawers now keep overflowing root/submenu/tool rows scrollable instead of clipping hidden commands; wheel and drag scrolling update shared menu scroll state, and tap-release still activates rows only when the pointer did not move past the drag threshold.',
    '2026-07-02 11:42 EDT - UISpec.md and ui/EDITORS_UI_CONTRACT.md now document the shared desktop File drawer baseline directly: New, Save, Save As, Open, Export, Import, with unsupported baseline actions remaining visible as disabled inert rows; doc regression tests now lock that wording.',
    '2026-07-02 11:39 EDT - Race Editor and Car Editor menu rows now distinguish implemented scaffold commands from planned commands: unavailable File/road/tuning/etc. actions render disabled across desktop and touch drawers instead of acting like live no-op buttons, while implemented actions such as New, drivetrain, weather, race type, finish return, exit, and Test Drive remain clickable.',
    '2026-07-02 11:35 EDT - Shared editor File menu specs now require the same desktop baseline order across Pixel, Level, Actor, MIDI, SFX, Cutscene, Race, and Car: New, Save, Save As, Open, Export, Import, then editor-specific extras and Exit; Actor keeps unsupported Import/Export visible as disabled standard rows instead of hiding them.',
    '2026-07-02 11:32 EDT - UISpec.md and the editor UI contract now explicitly require desktop dropdown drawers to start closed, open only from top-menu interaction, and remain closed after click-away redraw; source-level tests now reject passing active panels/tabs as default open desktop roots.',
    '2026-07-02 11:28 EDT - Desktop editor menus across Pixel, Level, Actor, MIDI, SFX, Cutscene, Race, and Car now share a proper desktop-app default: top menus are visible, drawers start closed, and drawers only open from explicit top-menu interaction instead of following the active editor panel.',
    '2026-07-02 11:24 EDT - Race Editor and Car Editor desktop top menus now behave like normal desktop menus: drawers start closed, open from the top menu, hover-switch while open, and stay closed after click-away instead of forcing the File drawer back open.',
    '2026-07-02 11:21 EDT - Race Editor and Car Editor gamepad landscape now follow the shared slide-out contract: Menu opens the left root drawer, choosing a root replaces it with the selected submenu on the left, and B/cancel backs from submenu to root before closing the menu.',
    '2026-07-02 11:18 EDT - Race Editor Test Drive now opens a car picker backed by Car Editor data and creates a playtest session containing the selected car, enabled AI racers, race hazards, and co-driver calls; race data now models solo/AI/combat modes, zombie packs, jumps, damage walls, and co-driver instructions.',
    '2026-07-02 11:12 EDT - Race Editor and Car Editor compact modes now use shared portrait bottom action rails and shared landscape left-rail/right-submenu/bottom-rail surfaces instead of the original one-off mobile top-bar layout.',
    '2026-07-02 11:08 EDT - UISpec.md and the editor UI contract now list Race Editor and Car Editor as first-class shared-shell editors, with tests locking their canonical root menus and desktop contract coverage.',
    '2026-07-02 11:04 EDT - Race Editor and Car Editor now participate in the shared editor menu spec and desktop shell contract, using the common top menu, dropdown drawer, ribbon, and left context panel primitives instead of a one-off desktop bar.',
    '2026-07-02 10:59 EDT - Game menu now includes first-class Race Editor and Car Editor entries, with a shared race/car data scaffold, Mode 7-style preview surface, drivetrain/tuning defaults, and RaceEditorSpec.md documenting the staged racing engine plan.',
    '2026-07-02 10:51 EDT - Game menu now exposes Tile Editor again, and tile definitions are shared/data-driven so Tile Editor property overrides can change solidity, one-way behavior, slipperiness, conveyor speed/direction, hazards, liquids, elevator metadata, and destructible metadata in the game engine.',
    '2026-07-02 10:44 EDT - Main menu Options now opens a clean hub with separate Controls and Display submenus, keeping Songs and Latest Changes at the top-level Options screen.',
    '2026-07-02 10:37 EDT - Pixel layer and frame list labels now use shared RTG Studio text and font tokens through the fitted-label helper instead of legacy Courier typography in desktop/right-rail workflow panels.',
    '2026-07-02 10:34 EDT - Cutscene timeline horizontal and vertical scrollbars now use shared RTG Studio panel, border, and accent tokens instead of raw translucent/hand-colored scrollbar chrome.',
    '2026-07-02 10:32 EDT - SFX waveform control wells, layer/frame strips, and the custom waveform editor now use shared RTG Studio panel and border chrome instead of raw translucent hand-drawn panels.',
    '2026-07-02 10:30 EDT - Level Editor mobile/landscape drawer content and tile/prefab/enemy picker preview labels now use shared RTG Studio panelAlt, panel, border, text, and font tokens instead of hand-drawn translucent/Courier UI chrome.',
    '2026-07-02 10:27 EDT - MIDI instrument lists, instrument settings, and embedded track mixer rows now use shared RTG Studio panelAlt, panel, border, text, muted, accent, and font tokens instead of legacy black/white/Courier workflow chrome.',
    '2026-07-02 10:22 EDT - Level Editor Settings now exposes MIDI as a real shared Settings command, and both desktop/controller panel drawers and portrait/mobile drawers route it through setPanelTab("midi") so the MIDI grid opens immediately.',
    '2026-07-02 10:19 EDT - MIDI Settings and Controller Help panels now use shared RTG Studio panelAlt, border, text, muted, and font tokens instead of editor-local surface/Courier drawer chrome.',
    '2026-07-02 10:17 EDT - MIDI pedal board overview and pedal picker now use shared RTG Studio panelAlt, border, text, muted, and font tokens instead of editor-local surface/Courier chrome.',
    '2026-07-02 10:14 EDT - Pixel tool options, canvas switches, background controls, and hue/saturation rail labels now use shared RTG Studio text, muted, panelAlt, border, and font tokens instead of legacy white/Courier panel styling.',
    '2026-07-02 10:12 EDT - Pixel paste-import preview cards and layer preview panel now use shared RTG Studio panelAlt, border/accent, text, muted, and font tokens instead of hand-drawn black/Courier chrome.',
    '2026-07-02 10:11 EDT - Cutscene editor draw-recovery screen now uses the shared RTG Studio background, panelAlt, border, text, muted, and font tokens instead of hardcoded dark/Courier styling.',
    '2026-07-02 10:09 EDT - Pixel tile picker screen labels now use shared RTG Studio text, muted, and font tokens instead of legacy white/Courier styling.',
    '2026-07-02 10:07 EDT - Pixel brush picker modal now uses the shared RTG Studio panelAlt shell and font token instead of hand-drawn panel chrome and raw monospace text.',
    '2026-07-02 10:04 EDT - Level Editor HUD overlays, music/trigger labels, radial labels, preview captions, enemy info, and tooltips now use shared RTG Studio text, muted, border, and font tokens instead of legacy white/Courier styling.',
    '2026-07-02 10:01 EDT - SFX settings, envelope, and action rail labels now use shared RTG Studio muted text and font tokens instead of legacy white Courier styling.',
    '2026-07-02 09:59 EDT - MIDI portrait track picker, master volume, and record settings panels now use shared RTG Studio panelAlt and border tokens instead of legacy hardcoded dark panel fills.',
    '2026-07-02 09:56 EDT - MIDI note-length picker and tempo slider popovers now use shared RTG Studio panelAlt, border, text, and font tokens instead of old hardcoded dark/Courier chrome.',
    '2026-07-02 09:54 EDT - MIDI Settings dialog shell now uses shared RTG Studio panelAlt, border, text, and font tokens instead of the old hardcoded dark/Courier modal chrome.',
    '2026-07-02 09:52 EDT - Pixel transform and paste-import modal shells now use shared RTG Studio panelAlt, border, text, and font tokens instead of hardcoded dark/Courier chrome.',
    '2026-07-02 09:49 EDT - Level Editor random/resize level dialog now uses shared RTG Studio panel, border, text, muted, and font tokens instead of the older black/Courier modal chrome.',
    '2026-07-02 09:47 EDT - Pixel landscape zoom control now uses the shared RTG Studio panelAlt surface instead of its old hardcoded dark panel fill.',
    '2026-07-02 09:45 EDT - MIDI tab and transport rails now use shared RTG Studio panelAlt, text, accent, and font tokens instead of the older editor-shell translucent surface and Courier labels.',
    '2026-07-02 09:44 EDT - SFX waveform and timeline labels now use shared RTG Studio text, muted color, and font tokens instead of legacy Courier/white styling.',
    '2026-07-02 09:41 EDT - MIDI portrait quick controls and landscape horizontal zoom rails now use the shared RTG Studio panelAlt surface instead of the older editor-local translucent black shell color.',
    '2026-07-02 09:39 EDT - Cutscene editor shell chrome now uses shared RTG Studio background and panelAlt tokens for the canvas, timeline, and action strip instead of legacy hardcoded dark fills.',
    '2026-07-02 09:35 EDT - MIDI desktop transport chrome now uses the shared RTG Studio panelAlt token directly, with a regression check preventing the left desktop transport panel from drifting back to editor-local shell colors.',
    '2026-07-02 09:35 EDT - Level Editor Settings -> MIDI now switches the active editor mode to MIDI when the tab is selected, so the MIDI grid and controls open immediately instead of only changing the drawer label.',
    '2026-07-02 09:31 EDT - Cutscene desktop, controller, and landscape drawer labels now resolve through one shared menu-label helper instead of repeating separate raw-id fallbacks.',
    '2026-07-02 09:27 EDT - SFX desktop ribbon subtitles now use the shared root menu label map, matching the context panel instead of hand-title-casing raw tab ids.',
    '2026-07-02 09:24 EDT - Cutscene desktop ribbon subtitles now use the same human-readable desktop menu labels as the context panel instead of raw uppercase menu ids.',
    '2026-07-02 09:22 EDT - SFX desktop transport panel labels now use shared RTG Studio font and muted text tokens instead of leftover Courier styling.',
    '2026-07-02 09:19 EDT - MIDI desktop transport labels now use shared RTG Studio font and text color tokens instead of leftover Courier/white styling.',
    '2026-07-02 09:16 EDT - Pixel desktop Layers and Frames utility labels now use shared RTG Studio typography and text color tokens instead of the older white Courier styling.',
    '2026-07-02 09:14 EDT - Pixel desktop now keeps Layers persistently on the right rail while Frames stay in the bottom strip, matching the desktop app layout instead of swapping the right rail by active menu.',
    '2026-07-02 09:09 EDT - Level portrait Settings -> MIDI now registers MIDI as a real panel tab, so the submenu opens the MIDI controls instead of dropping the tap.',
    '2026-07-02 09:06 EDT - Actor landscape now splits the left-origin root drawer from the right submenu rail, so opening the main Menu no longer consumes the submenu surface.',
    '2026-07-02 09:03 EDT - Actor portrait Menu now opens the bottom root sheet even when the active Actor/Settings section has no right-rail content.',
    '2026-07-02 09:03 EDT - SFX portrait menus now clip registered hit targets to the visible sheet, remove the overlapping Layer ribbon, and move Custom waveform editing higher in Generate.',
    '2026-07-02 08:58 EDT - Pixel landscape no longer uses a work-surface root-menu exception; it now opens the main Menu from the left drawer and shows the selected submenu on the right while keeping zoom/tools in the bottom rail.',
    '2026-07-02 08:53 EDT - MIDI Record portrait exits now route File, Settings, Grid, Song, Mixer, and Pedals through mobile panel activation instead of desktop dropdowns.',
    '2026-07-02 08:51 EDT - MIDI portrait root buttons now activate mobile panels directly, restoring Grid, Song, Mixer, Record, and Pedals navigation instead of opening desktop dropdown state.',
    '2026-07-02 08:48 EDT - Cutscene static storage hydration now resolves relative image asset refs against the served storage path, so cutscenes such as c3 remain visible and openable from the Cutscene editor.',
    '2026-07-02 08:48 EDT - Cutscene portrait File menus now filter divider rows before drawing touch buttons, removing the blank button cell from the portrait menu.',
    '2026-07-02 08:44 EDT - Actor desktop shell coverage now explicitly rejects rendering the landscape bottom rail on desktop, tightening the no-mobile-rails desktop contract.',
    '2026-07-02 08:42 EDT - Actor desktop dropdown scrolling now keys off the open top-menu drawer root like the canvas editors, removing the last active-left-panel fallback from the shared desktop shell test.',
    '2026-07-02 08:40 EDT - UISpec and the editor UI contract now lock Pixel landscape zoom to the bottom control rail, with tests preventing a drift back to the separate top zoom strip.',
    '2026-07-02 08:35 EDT - Pixel landscape now keeps the four-button left rail fixed, removes the separate top zoom strip, and folds zoom into the bottom control rail so the Menu overlay, zoom, and bottom tools do not fight for space.',
    '2026-07-02 08:33 EDT - MIDI desktop Pedals view now shows each pedal knob label and value inline on the board, while compact/mobile pedal cards keep the simpler dot treatment.',
    '2026-07-02 08:30 EDT - Cutscene File menu rows now pass New/Open/Save/Save As/Import/Export handlers into the shared File model, making desktop dropdowns and touch/controller drawers agree on live commands.',
    '2026-07-02 08:28 EDT - MIDI portrait layouts now expose the same bottom-root `rootTabs` and upper-content `subRail`/`sheetContent` contract as the other editors without changing the existing portrait geometry.',
    '2026-07-02 08:25 EDT - Actor desktop dropdown styling now keeps its RTG Studio scroll containment in the main desktop dropdown rule, reducing DOM editor style drift from the shared desktop chrome.',
    '2026-07-02 08:22 EDT - Level, MIDI, SFX, and Cutscene landscape root Menus now match Pixel and Actor by rendering fixed all-visible category grids instead of scrollable root pickers.',
    '2026-07-02 08:17 EDT - Pixel landscape root navigation now opens as a left-anchored all-visible Menu panel from the four-button rail, removing the right-rail flash and root-menu scrolling.',
    '2026-07-02 08:14 EDT - Level landscape input bounds now use the same left-root/right-submenu shell surfaces as rendering, keeping drawer hit regions and zoom rails aligned with the visible layout.',
    '2026-07-02 08:11 EDT - Cutscene landscape now reserves the shared right submenu rail for clip/options panels while keeping the root Menu on the left-origin drawer and preserving gamepad slide-out behavior.',
    '2026-07-02 08:08 EDT - Actor landscape now reserves the shared right submenu rail for contextual options while keeping the root Menu on the left-origin drawer and preserving gamepad slide-out behavior.',
    '2026-07-02 08:05 EDT - Level landscape now splits root Menu and selected panel drawers across the shared shell: root categories expand from the left rail, while active panel content reserves the right submenu rail.',
    '2026-07-02 08:01 EDT - MIDI landscape right utility drawers now use the shared reserved submenu rail when active, while the root Menu remains a left-origin drawer and the grid keeps full width when no utility drawer is open.',
    '2026-07-02 07:59 EDT - Shared landscape shells can now keep the full root Menu as a left-origin overlay while reserving a real right submenu rail; SFX landscape is the first editor migrated to that stronger contract.',
    '2026-07-02 07:53 EDT - Pixel landscape Menu now opens as a stable work-surface overlay instead of a right rail, while the fixed four-button left rail and separate top zoom rail remain intact.',
    '2026-07-02 07:49 EDT - MIDI portrait grid quick controls now bottom-align inside their rail, keeping secondary portrait controls consistent with the bottom-first editor menu contract.',
    '2026-07-02 07:47 EDT - Shared desktop dropdown render plans now dedupe repeated action ids before drawing clickable rows, preventing editor-local action builders from showing duplicate desktop menu commands.',
    '2026-07-02 07:44 EDT - Cutscene desktop left context/transport panel is now named and tested as left options instead of a menu panel, matching the shared desktop app contract.',
    '2026-07-02 07:42 EDT - Cutscene landscape now clears stale portrait thumbstick state before drawing its landscape shell, preventing invisible thumbstick hit zones beside landscape drawers.',
    '2026-07-02 07:39 EDT - MIDI landscape now suppresses the touch pan thumbstick while its root drawer is open, matching the shared menu-owned rail behavior in Level and SFX.',
    '2026-07-02 07:37 EDT - Level landscape now suppresses the touch pan thumbstick while any mobile menu drawer is open, matching the SFX drawer-owned rail behavior.',
    '2026-07-02 07:33 EDT - SFX landscape now suppresses the touch pan thumbstick while the root menu drawer is open, preventing the menu surface and virtual joystick from competing for the left rail.',
    '2026-07-02 07:30 EDT - UISpec and the editor UI contract now document Pixel landscape as the deliberate right-overlay root-menu exception while preserving the shared fixed four-action left rail contract.',
    '2026-07-02 07:28 EDT - Pixel landscape keeps the compact four-button left rail fixed while the full Menu drawer opens as a right-side overlay again, avoiding the scroll-heavy left main menu.',
    '2026-07-02 07:26 EDT - Gamepad B now only backs out of active menus; after selecting a command and returning to the editor surface, it no longer reopens the root menu.',
    '2026-07-02 07:23 EDT - Actor Linked Parts desktop drawer now opens the real Link Child Actor workflow instead of generic actor settings.',
    '2026-07-02 07:19 EDT - SFX shared Generate menu spec no longer includes the duplicate Open Generate navigation row.',
    '2026-07-02 07:16 EDT - Actor desktop top-menu open and close helpers now use the stored shared dropdown snapshot.',
    '2026-07-02 07:14 EDT - Actor desktop now records and clears dropdown state through the same shared resolver as the canvas editors.',
    '2026-07-02 07:11 EDT - All editor landscape command rails now render compact portrait-style Menu, Undo, and Redo symbols while keeping full command labels for semantics.',
    '2026-07-02 07:05 EDT - Pixel landscape zoom is now hard-bound to the top zoom rail so it cannot fall back onto the bottom palette/tool rail.',
    '2026-07-02 07:00 EDT - UISpec and the editor UI contract now document the fixed 84px landscape command rail and remove stale placeholder menu rows.',
    '2026-07-02 06:58 EDT - MIDI and SFX shared menu specs no longer list stale Open-current-panel rows that runtime drawers intentionally removed.',
    '2026-07-02 06:55 EDT - MIDI portrait rail actions now use the same canonical Menu, Undo, Redo, Play ids as the other editors while preserving existing hit targets.',
    '2026-07-02 06:52 EDT - The shared four-button landscape command rail is now fixed, while full drawers and tool panels remain gesture-scrollable.',
    '2026-07-02 06:50 EDT - Shared mobile landscape shells now default to an 84px portrait-style command rail across editors instead of wide left menu rails.',
    '2026-07-02 06:47 EDT - Pixel landscape now uses a narrow portrait-style four-button command rail, while desktop dropdown release-close behavior is covered across canvas editors.',
    '2026-07-02 06:44 EDT - Shared gamepad slide-out plans now use controller root entries, so alias submenu ids match the editor controller menus.',
    '2026-07-02 06:41 EDT - Shared controller root entries now carry controller submenu ids, removing the remaining Pixel-specific Frames/Rigging mapper.',
    '2026-07-02 06:35 EDT - Editor controller root ids and root label maps now come from shared menu-spec helpers instead of repeated per-editor mapping code.',
    '2026-07-02 06:26 EDT - Level, MIDI, SFX, and Cutscene desktop dropdowns now use live controller/action menu rows only, with mobile/spec fallback rows removed.',
    '2026-07-02 06:24 EDT - Pixel, Level, MIDI, SFX, Cutscene, and Actor now inherit the shared landscape left-root-drawer default instead of passing per-editor overrides.',
    '2026-07-02 06:19 EDT - The shared landscape shell now defaults full root Menu drawers to the compact left rail, with right-overlay behavior left as an explicit opt-out.',
    '2026-07-02 06:15 EDT - All editors now have a single desktop-shell contract test that rejects falling back to mobile/landscape chrome on desktop.',
    '2026-07-02 06:13 EDT - Pixel portrait cleanup removed the unused top-tab helper so portrait tool menus stay tied to the bottom-sheet contract.',
    '2026-07-02 06:11 EDT - Level portrait asset/settings submenus now keep their secondary tabs at the bottom of the sheet instead of placing them above the content list.',
    '2026-07-02 06:07 EDT - The shared landscape mode plan now treats the main Menu drawer as a left-origin drawer by default, while keeping active submenus on the right.',
    '2026-07-02 06:04 EDT - Shared landscape shell plans now support an explicit top zoom rail so Pixel-style zoom strips are standardized instead of editor-local layout math.',
    '2026-07-02 06:00 EDT - Pixel landscape now keeps zoom in its own top strip, keeps the bottom rail clear for tools/palette, and draws the full Menu drawer as a stable left-origin scrollable surface.',
    '2026-07-02 05:55 EDT - Actor desktop top-menu focus now follows the same already-open drawer switching rule as hover instead of opening drawers just from focus.',
    '2026-07-02 05:53 EDT - The shared desktop context-panel helper now defaults to context-only panels, so transport controls appear only when an editor explicitly opts in.',
    '2026-07-02 05:49 EDT - Desktop left-panel transport placement is now explicit: Pixel and Level stay context-only, while MIDI, SFX, and Cutscene intentionally keep transport in the left desktop column.',
    '2026-07-02 05:45 EDT - MIDI and Cutscene landscape root Menus now use the shared left-origin root drawer while their submenu/context drawers stay on the right.',
    '2026-07-02 05:39 EDT - Shared landscape shell plans now distinguish root Menu drawers from generic right overlays, letting Pixel, Level, SFX, and Actor open root drawers from the compact left rail.',
    '2026-07-02 05:33 EDT - Pixel landscape Menu now opens from the compact left rail instead of appearing as a right-side drawer, and the floating zoom chip is right-aligned inside the work surface.',
    '2026-07-02 05:29 EDT - Actor desktop top menu and dropdown rows now expose DOM menu roles and stable root/action ids, matching the shared desktop menu contract more closely.',
    '2026-07-02 05:18 EDT - Pixel, Level, MIDI, SFX, and Cutscene now share one helper for scrolled landscape root-drawer grid rows.',
    '2026-07-02 05:16 EDT - MIDI, SFX, and Cutscene landscape Menu drawers now preserve root-grid scroll and clip drawer rows like Pixel and Level.',
    '2026-07-02 05:10 EDT - Level landscape Menu drawer now keeps and applies root-grid scroll offset instead of resetting to the top each frame.',
    '2026-07-02 05:07 EDT - Pixel landscape left rail now visually matches the portrait quick rail more closely, and the full Menu drawer has real clipped scroll offset behavior for short landscape screens.',
    '2026-07-02 05:03 EDT - Desktop top-menu dropdown opening now uses one shared open-state resolver across Pixel, Level, MIDI, SFX, Cutscene, and Actor.',
    '2026-07-02 04:54 EDT - Desktop dropdown wheel-scroll state now uses one shared helper across Pixel, Level, MIDI, SFX, Cutscene, and Actor.',
    '2026-07-02 04:49 EDT - SFX gamepad slide-out menus now suppress the touch virtual thumbstick while the submenu owns the left rail, and the landscape contract documents stable root drawers.',
    '2026-07-02 04:44 EDT - Level, MIDI, SFX, Cutscene, and Actor landscape Menu category picks now keep the root drawer open, matching Pixel and reducing right-rail flashing while browsing sections.',
    '2026-07-02 04:39 EDT - Pixel landscape Menu now stays open while switching categories, and the zoom slider moves to the upper-left work surface so it avoids both the drawer and bottom rail.',
    '2026-07-02 04:34 EDT - Desktop top-menu hover switching now uses one shared resolver across all editors instead of per-editor local gates.',
    '2026-07-02 04:28 EDT - Desktop top-menu hover now only switches already-open drawers across Pixel, Level, MIDI, SFX, Cutscene, and Actor.',
    '2026-07-02 04:24 EDT - Actor desktop top-menu hover now switches drawers only after a drawer is open, matching normal desktop menu behavior.',
    '2026-07-02 04:21 EDT - Actor landscape root drawer now uses the shared Menu grid helper with fixed DOM button geometry instead of CSS auto-fit drift.',
    '2026-07-02 04:18 EDT - Level and Cutscene landscape root drawers now use the shared all-visible Menu grid helper, completing the canvas-editor root-grid hookup.',
    '2026-07-02 04:14 EDT - Pixel, MIDI, and SFX landscape root drawers now share one grid-layout helper for all-visible Menu category pickers.',
    '2026-07-02 04:07 EDT - Pixel landscape now keeps the left rail to four fixed actions, uses the right drawer only as an all-visible Menu picker, and moves zoom off the bottom rail.',
    '2026-07-02 04:02 EDT - Level desktop/controller drawers no longer include duplicate Open Toolbox, Open Graphics, or Open Music navigation rows.',
    '2026-07-02 03:59 EDT - MIDI and SFX desktop drawers no longer start with duplicate Open-current-panel navigation rows.',
    '2026-07-02 03:55 EDT - Level editor menu separators and trigger value readouts no longer register empty click handlers, reducing dead-button behavior.',
    '2026-07-02 03:51 EDT - Actor landscape Menu now uses a grid-style right overlay drawer instead of a vertical scrolling root list.',
    '2026-07-02 03:50 EDT - Level landscape Menu now shows every root category in an all-visible right-drawer grid instead of a scroll list.',
    '2026-07-02 03:48 EDT - MIDI landscape Menu now uses the shared compact left rail plus all-visible right-drawer root grid pattern.',
    '2026-07-02 03:45 EDT - SFX landscape Menu now uses the same compact left rail and all-visible right-drawer root grid as Pixel and Cutscene.',
    '2026-07-02 03:43 EDT - Cutscene landscape Menu now matches Pixel with a compact left rail and all-visible right-drawer root grid.',
    '2026-07-02 03:40 EDT - Pixel landscape Menu now opens a right overlay drawer with a non-scrolling category grid instead of hiding root items in a narrow vertical list.',
    '2026-07-02 03:38 EDT - Pixel, Level, MIDI, SFX, and Cutscene desktop dropdown release handling now all use the shared pending-hit helper lifecycle.',
    '2026-07-02 03:34 EDT - Pixel, Level, and SFX desktop dropdown release handling now use shared pending-hit helpers instead of duplicated press/move/release math.',
    '2026-07-02 03:28 EDT - Actor desktop context labels now come from the shared menu root label map instead of a local duplicate map.',
    '2026-07-02 03:26 EDT - Actor landscape now uses the same shared compact rail button layout as the canvas editors.',
    '2026-07-02 03:22 EDT - Pixel, Level, MIDI, SFX, and Cutscene now share one compact landscape rail button layout for Menu, Undo, Redo, and the contextual quick action.',
    '2026-07-02 03:15 EDT - Shared layout plans now explicitly separate the landscape four-button compact rail from the full root drawer across all editors.',
    '2026-07-02 03:08 EDT - Desktop context panels now use shared menu labels instead of raw internal ids across Pixel, Level, MIDI, and SFX.',
    '2026-07-02 03:03 EDT - MIDI and SFX shared root-menu builders no longer expose an option to inject Undo and Redo into root drawers.',
    '2026-07-02 03:00 EDT - Level landscape root drawers now omit duplicate Undo and Redo rows, leaving history on the fixed compact rail.',
    '2026-07-02 02:57 EDT - Pixel landscape now keeps the left rail to Menu, Undo, Redo, and a contextual quick action while opening a scrollable full menu drawer on the right.',
    '2026-07-02 00:32 EDT - Cutscene desktop dropdowns now use the same strict actionless-row disabling as the other editors instead of registering fallback handlers.',
    '2026-07-02 00:29 EDT - Actor portrait Menu now opens the main bottom sheet instead of preselecting File, bringing it closer to the shared bottom-menu behavior.',
    '2026-07-02 00:27 EDT - SFX portrait Menu now opens the Generate/root sheet instead of toggling back to the timeline, matching the shared bottom-menu opener contract.',
    '2026-07-02 00:22 EDT - Level desktop and landscape root menus now resolve shared root aliases to the existing Level panel tabs before opening drawers.',
    '2026-07-02 00:19 EDT - MIDI desktop/gamepad mixer and record controller routing now uses the shared menu spec aliases instead of a local editor-only branch.',
    '2026-07-02 00:14 EDT - Pixel desktop Frames/Rigging routing now comes from the shared menu spec, including the controller submenu aliases used by gamepad drawers.',
    '2026-07-02 00:12 EDT - Actor desktop root-to-section routing now comes from the shared menu spec instead of a local editor-only map.',
    '2026-07-02 00:08 EDT - Shared menu spec validation now rejects portrait bottom buttons that do not resolve to a real root, section, panel, or runtime alias.',
    '2026-07-02 00:03 EDT - Shared desktop dropdown render plans can now disable actionless rows, with Pixel, Level, MIDI, SFX, and Actor opted in.',
    '2026-07-01 23:58 EDT - Pixel and Level generated menu rows now disable missing actions instead of falling back to clickable no-op handlers.',
    '2026-07-01 23:55 EDT - Pixel landscape now reads the same compact command rail surface as the other editors, completing the shared landscape rail hookup.',
    '2026-07-01 23:51 EDT - Shared landscape shell plans now separate the compact left command rail from the full root drawer, and editors read that named surface.',
    '2026-07-01 23:46 EDT - MIDI desktop dropdown commands now require the press and release to stay on the same drawer row, matching the shared desktop menu click contract.',
    '2026-07-01 23:43 EDT - Shared canvas desktop dropdown drawers now draw the same RTG Studio shadow treatment as the Actor DOM desktop dropdown.',
    '2026-07-01 23:40 EDT - Actor gamepad slide-out rendering now reads the same shared gamepad menu state object as the canvas editors instead of recomputing its own landscape condition.',
    '2026-07-01 23:36 EDT - Shared editor menu spec validation now rejects root alias drift and duplicated alias runtime ids before desktop top-menu routing can become inconsistent.',
    '2026-07-01 23:32 EDT - Shared portrait editor layouts now publish the bottom-root placement marker, bringing Level onto the same named portrait menu contract as the other editors.',
    '2026-07-01 23:29 EDT - Actor desktop top-menu drawers now clear stale closed-root state before reopening, matching the shared canvas desktop dropdown behavior.',
    '2026-07-01 23:26 EDT - Shared mobile landscape shells now keep compact left command rails tall enough for four actions even when a virtual thumbstick is still reserved.',
    '2026-07-01 23:23 EDT - Pixel mobile landscape now uses a full-height four-action left rail and moves zoom into the bottom tool rail so the menu and slider no longer compete for space.',
    '2026-07-01 23:17 EDT - Cutscene controller drawers now normalize disabled and active row state, matching the desktop/controller drawer model used by the other editors.',
    '2026-07-01 23:13 EDT - Pixel desktop/controller Edit drawer now disables selection-only Cut and Clear Selection commands when no pixel selection is active.',
    '2026-07-01 23:10 EDT - Level desktop/controller Edit drawer now disables Copy, Cut, Paste, and Delete when selection or clipboard state makes those commands unavailable.',
    '2026-07-01 23:08 EDT - Desktop left context panels now use the shared Active inspector label across canvas editors and Actor instead of the older generic Context heading.',
    '2026-07-01 23:02 EDT - Mobile landscape drawers now share an overlay surface capped above the bottom rail across Pixel, Level, MIDI, SFX, Cutscene, and Actor so zoom/ribbon/tool controls remain visible.',
    '2026-07-01 22:57 EDT - MIDI desktop Edit drawer now disables unavailable Select All, Copy, Cut, Paste, and Delete commands based on pattern selection and clipboard state.',
    '2026-07-01 22:54 EDT - SFX desktop Edit drawer now carries disabled state for unavailable layer clipboard commands so unavailable rows do not look like live buttons.',
    '2026-07-01 22:51 EDT - SFX mobile landscape transport rail no longer repeats the Menu button; root menu access stays on the compact left rail.',
    '2026-07-01 22:49 EDT - Pixel mobile landscape bottom toolbar now stays contextual by removing duplicate Menu, Undo, and Redo buttons that already live on the compact left rail.',
    '2026-07-01 22:46 EDT - Cutscene mobile landscape bottom rail now holds workspace view and timeline zoom controls instead of duplicating Undo, Redo, and Play from the compact left rail.',
    '2026-07-01 22:42 EDT - Actor mobile landscape now uses the same compact left command rail as the canvas editors and opens the full root menu as a right-side overlay drawer.',
    '2026-07-01 22:39 EDT - MIDI mobile landscape now uses the compact left command rail and opens root/utility drawers as right-side overlays so the grid width stays stable.',
    '2026-07-01 22:33 EDT - Cutscene mobile landscape now uses the shared compact left command rail, keeps the stage/timeline width stable, and opens the full root list in a scrollable right drawer.',
    '2026-07-01 22:28 EDT - SFX mobile landscape now uses the shared compact left command rail and opens the full root list inside a scrollable right drawer instead of crowding the left edge.',
    '2026-07-01 22:24 EDT - Level mobile landscape now uses the shared compact left command rail, opens the full root list in a scrollable overlay drawer, and avoids resizing the canvas when the drawer appears.',
    '2026-07-01 22:16 EDT - Pixel mobile landscape now uses a compact four-action left rail, overlays the right drawer instead of resizing the canvas, and constrains zoom controls to the work surface.',
    '2026-07-01 22:12 EDT - MIDI portrait control layout now publishes rootTabs and portraitRootPlacement bottom-rail aliases, aligning its specialized rail stack with the shared editor portrait contract.',
    '2026-07-01 22:10 EDT - Pixel portrait layout now also publishes the explicit portraitRootPlacement bottom-rail marker, making the reference editor use the same named contract as Actor, SFX, and Cutscene.',
    '2026-07-01 22:09 EDT - Actor portrait sheets now expose rootTabs/subRail and portraitRootPlacement like the other bottom-menu editors, while keeping the existing DOM layout behavior.',
    '2026-07-01 22:07 EDT - SFX portrait sheets now publish and consume explicit rootTabs/subRail bottom-menu surfaces, matching the Pixel-style bottom-root contract used by the other editors.',
    '2026-07-01 22:05 EDT - MIDI cleanup removed the stale unused controller action list that still carried Place Note and Erase Note labels, keeping desktop/gamepad menus aligned with tap-the-grid note editing.',
    '2026-07-01 22:02 EDT - SFX gamepad slide-out menus now render the live root menu with action-backed rows and open submenus from the left slide-out instead of showing an empty root panel.',
    '2026-07-01 21:58 EDT - Cutscene portrait menus now publish and consume the same bottom rootTabs/subRail surfaces as Pixel, with all editor portrait root menus explicitly tested at eight-or-fewer bottom items.',
    '2026-07-01 21:55 EDT - Actor landscape main panels now flex and scroll above the new bottom quick-action rail, preventing the rail from being pushed off-screen by tall editor content.',
    '2026-07-01 21:53 EDT - UISpec and the editor UI contract now explicitly define the landscape bottom rail as the shared persistent tool/options/zoom/ribbon surface.',
    '2026-07-01 21:51 EDT - Actor landscape now reserves the shared bottom tool-options rail and uses a dedicated quick-action strip for Undo, Redo, and Play Scene.',
    '2026-07-01 21:48 EDT - Level landscape now reserves the shared bottom tool-options rail and places its zoom slider there, matching the landscape bottom-control contract.',
    '2026-07-01 21:46 EDT - Pixel landscape now reserves the shared bottom tool-options rail and draws palette or management controls there instead of leaving landscape without a bottom tool surface.',
    '2026-07-01 21:42 EDT - Desktop dropdown commands now close their top drawer after selection across Pixel, Level, MIDI, SFX, Cutscene, and Actor, matching normal desktop application menus.',
    '2026-07-01 21:37 EDT - Level portrait root menus now use the shared Pixel-style bottom multi-row strip, keeping every editor root menu bottom-aligned and capped at eight items.',
    '2026-07-01 21:32 EDT - Pixel desktop dropdown commands now use release-only activation, completing the same desktop drawer click contract across Pixel, Level, MIDI, SFX, and Cutscene.',
    '2026-07-01 21:30 EDT - Level desktop dropdown commands now use release-only activation, keeping top drawers consistent with MIDI, SFX, and Cutscene.',
    '2026-07-01 21:26 EDT - Cutscene desktop dropdown commands now fire on pointer release only, matching the SFX and MIDI desktop drawer click contract.',
    '2026-07-01 21:24 EDT - SFX desktop dropdown commands now fire on pointer release only, matching MIDI and preventing press/release double activation through changing drawers.',
    '2026-07-01 21:20 EDT - Cutscene desktop dropdown click targets are now separate from the left context panel, enforcing the top-drawer command surface contract.',
    '2026-07-01 21:16 EDT - Cutscene portrait menus now use the shared Pixel-style bottom tab strip, keeping the root menu at the bottom and capped at eight items.',
    '2026-07-01 21:11 EDT - MIDI desktop dropdown commands now fire on pointer release only, preventing press/release double activation through menu transitions.',
    '2026-07-01 21:06 EDT - Pixel and Level desktop left panels now use the shared context/transport layout helper with transport disabled, matching the other canvas editors.',
    '2026-07-01 21:03 EDT - Actor portrait now enters the shared bottom-sheet layout through a named helper with rootRail and sheetContent surfaces.',
    '2026-07-01 21:01 EDT - Cutscene portrait layout now exposes separate bottom root and sheet-content surfaces like Pixel and SFX.',
    '2026-07-01 20:57 EDT - SFX portrait now uses a Pixel-style enlarged bottom root rail with a two-row bottom-aligned menu strip.',
    '2026-07-01 20:53 EDT - SFX and Cutscene landscape/gamepad layout now derive slide-out, right-drawer, and overlay decisions from one shared gamepad state per frame.',
    '2026-07-01 20:49 EDT - Level mobile landscape now suppresses stale right drawer layout while gamepad owns the left slide-out submenu.',
    '2026-07-01 20:46 EDT - MIDI landscape now uses shared gamepad menu state to suppress right drawers and bottom rails while gamepad owns the left rail.',
    '2026-07-01 20:44 EDT - Pixel mobile landscape now suppresses stale right-drawer reservation while the gamepad left slide-out submenu is active.',
    '2026-07-01 20:42 EDT - Actor mobile landscape now builds the shared landscape shell for both touch and gamepad, with gamepad disabling only the right rail.',
    '2026-07-01 20:40 EDT - UISpec editor root lists now include View as the shared third desktop root across Pixel, Level, Actor, MIDI, SFX, and Cutscene.',
    '2026-07-01 20:38 EDT - Shared gamepad layout plans now identify the left slide rail separately from landscape left rails and expose the submenu-replaces-root contract.',
    '2026-07-01 20:36 EDT - Actor portrait DOM menus now use bottom-menu naming and selectors, with tests rejecting the stale portrait-top path.',
    '2026-07-01 20:32 EDT - Actor desktop dropdown disabled rows no longer register click handlers, matching the shared canvas dropdown behavior.',
    '2026-07-01 20:30 EDT - GameCore now derives editor cleanup, editor-active body class, and virtual-input clearing from one shared editor-state map instead of duplicated hard-coded lists.',
    '2026-07-01 20:27 EDT - Actor Editor DOM overlay now suppresses browser context menus, matching the canvas editors desktop right-click behavior.',
    '2026-07-01 20:23 EDT - Cutscene Editor now participates in shared editor transition cleanup and clears transient menu, pointer, thumbstick, transport, and controller-menu state like the other editors.',
    '2026-07-01 20:21 EDT - Pixel, Level, MIDI, SFX, Actor, and Cutscene now close active controller menus when gamepad input disconnects, preventing stale gamepad UI from leaking into other modes.',
    '2026-07-01 20:18 EDT - The runtime stylesheet now aliases the canonical editor shell tokens to the RTG Studio theme, keeping DOM and canvas editor chrome on the same palette contract.',
    '2026-07-01 20:14 EDT - Cutscene gamepad slide-out submenus now publish scroll bounds and update controllerMenu scroll during drag like the other canvas editors.',
    '2026-07-01 20:12 EDT - Actor DOM menu rails now explicitly use contained touch scrolling, including the gamepad slide-out submenu surface.',
    '2026-07-01 20:09 EDT - MIDI gamepad slide-out submenus now capture list bounds and use the shared drag-scroll helper, while preserving tap-to-select when the gesture does not move.',
    '2026-07-01 20:04 EDT - Pixel gamepad slide-out submenus now register scroll bounds and update controllerMenu scroll during drag, matching the shared scrollable slide-out behavior.',
    '2026-07-01 20:00 EDT - Level gamepad slide-out menus now publish scroll bounds and read panel scroll state so gesture drag scrolling works like the other slide-out panels.',
    '2026-07-01 19:57 EDT - Desktop dropdown drawers now preserve shared menu dividers as inert separator rows, including Actor DOM drawers, so File menus read more like desktop application menus.',
    '2026-07-01 19:54 EDT - Shared File menu extras now normalize onClick/action aliases like standard and footer rows, so editor-specific File drawer commands use one consistent item contract.',
    '2026-07-01 19:50 EDT - Shared portrait multi-row tab strips now support bottom alignment, and Pixel/MIDI portrait root tabs use it so bottom menu rows stay pinned like the Pixel editor pattern.',
    '2026-07-01 19:46 EDT - Portrait bottom menus now come from a shared per-editor portraitRoot spec, keeping every editor capped at eight bottom items while desktop keeps the full File/Edit/View root set.',
    '2026-07-01 19:41 EDT - Shared File menu rows now expose the same action alias as footer rows, making desktop File drawers consume one consistent item shape.',
    '2026-07-01 19:38 EDT - Cutscene desktop right-click now follows the shared pointer policy and opens existing clip/track context options without starting drag edits.',
    '2026-07-01 19:34 EDT - Actor collision-zone modal now uses the shared pointer policy so desktop drops the virtual thumbstick while touch/gamepad can keep it.',
    '2026-07-01 19:31 EDT - SFX thumbstick input now follows the shared editor pointer policy, matching the Cutscene desktop/mobile thumbstick split.',
    '2026-07-01 19:27 EDT - Cutscene thumbstick input now follows the shared editor pointer policy, so desktop suppression is enforced in input handling instead of only during render reset.',
    '2026-07-01 19:24 EDT - Added cross-editor coverage that desktop top-menu hover/click opens drawers without changing the persistent left context panel.',
    '2026-07-01 19:19 EDT - Pixel, MIDI, and SFX landscape touch now render the new View root as a real submenu instead of ignoring it or treating it as desktop-only.',
    '2026-07-01 19:15 EDT - Level landscape/gamepad now treats the new View root as a real panel tab with zoom and playtest actions instead of a desktop-only dropdown.',
    '2026-07-01 19:12 EDT - Added View as a required shared desktop root after File and Edit, with live view/display actions wired across Pixel, Level, Actor, MIDI, SFX, and Cutscene.',
    '2026-07-01 19:06 EDT - Removed the stale SFX gamepad right-options panel implementation so SFX now has only the shared left slide-out gamepad submenu path.',
    '2026-07-01 19:04 EDT - SFX gamepad landscape now uses the left slide-out submenu without also drawing a right-side options panel, keeping gamepad distinct from touch landscape.',
    '2026-07-01 19:00 EDT - Added a cross-editor desktop dropdown regression so Pixel, Level, MIDI, SFX, Cutscene, and Actor stay backed by live action menus instead of inert spec rows.',
    '2026-07-01 18:58 EDT - Actor controller-menu rows now preserve active, disabled, and source ids so desktop dropdown and gamepad menu state stay aligned.',
    '2026-07-01 18:57 EDT - Pixel and MIDI desktop dropdowns now also build live controller-menu rows so mouse desktop drawers do not fall back to inert spec-only rows.',
    '2026-07-01 18:55 EDT - SFX desktop dropdowns now build current controller-menu rows directly, so desktop drawer buttons no longer depend on prior gamepad menu initialization.',
    '2026-07-01 18:53 EDT - Cutscene desktop dropdowns now use controller-menu action rows like the other desktop editor shells, while preserving disabled and active menu state.',
    '2026-07-01 18:51 EDT - Level desktop dropdowns now use the same controller-menu action source as the other desktop editors while keeping tile, actor, and structure previews.',
    '2026-07-01 18:46 EDT - Portrait editor root rails are now explicitly validated as bottom-anchored across shared canvas layouts, Pixel, MIDI, Cutscene, and Actor.',
    '2026-07-01 18:44 EDT - SFX desktop layout now explicitly clears stale mobile thumbstick state when switching into the desktop shell.',
    '2026-07-01 18:39 EDT - Level desktop custom dropdown rows now honor disabled state with muted styling and no click registration, matching the shared dropdown behavior.',
    '2026-07-01 18:37 EDT - Actor desktop dropdown disabled styling now uses RTG Studio CSS classes instead of inline opacity, matching the shared desktop chrome direction.',
    '2026-07-01 18:34 EDT - Desktop dropdown drawers now render disabled rows as muted, inert menu items instead of hiding or registering them as clickable actions.',
    '2026-07-01 18:31 EDT - Portrait root menus are now capped at eight items across editors, with Cutscene Export folded back into File and Cutscene portrait tabs moved to the bottom of the sheet.',
    '2026-07-01 18:28 EDT - Level desktop/controller drawers now pull concrete panel actions for triggers, graphics, music, settings, and content pickers, reducing dead-looking menu rows.',
    '2026-07-01 18:24 EDT - Shared menu specs now require File and Edit as the first desktop roots and validate required desktop actions across every editor.',
    '2026-07-01 18:24 EDT - Pixel, Level, Actor, MIDI, SFX, and Cutscene menu specs have been audited away from placeholder rows toward concrete runtime drawer commands.',
    '2026-07-01 17:50 EDT - UISpec and the editor UI contract now document the shared desktop command/context surface roles.',
    '2026-07-01 17:40 EDT - Desktop left panels now describe active context instead of presenting themselves as duplicate menus across the canvas editors.',
    '2026-07-01 17:34 EDT - Desktop drawer click-away close state now uses one shared resolver across Pixel, Level, MIDI, SFX, Cutscene, and Actor.',
    '2026-07-01 16:57 EDT - Canvas desktop dropdown drawers now share one RTG Studio drawer painter across Pixel, Level, MIDI, SFX, and Cutscene.',
    '2026-07-01 16:53 EDT - Canvas desktop context panels now share one RTG Studio helper across Pixel, MIDI, SFX, and Cutscene, with Level added shortly after.',
    '2026-07-01 16:41 EDT - Canvas desktop top menus now share one RTG Studio painter across Pixel, Level, MIDI, SFX, and Cutscene.',
    '2026-07-01 16:35 EDT - Gamepad hint bars and slide-out headers now share RTG Studio chrome across the canvas editors, with Actor DOM gamepad chrome moved into CSS.',
    '2026-07-01 16:15 EDT - Editors now share the RTG Studio main menu theme across canvas editors and the Actor DOM editor.'
  ]
};

export const LATEST_CHANGES = [
  {date:'2026-12-02',time:'17:06 UTC',title:'Character Designer joins Graphics',details:['Edit the Cait benchmark with reusable anatomy, hair, garment, makeup and wardrobe controls.','Save editable presets with shared animated models; select them in Actor, Level, Menu and Cutscene workflows and apply Pixel Editor artwork.','Preserve imported smooth normals during skeletal playback and remove quadratic GLB triangle validation.']},
  {"date": "2026-11-22", "time": "16:00 UTC", "title": "Keep world-map cars anchored to the road", "details": ["Allow the world car to draw into the surrounding game-screen margin rather than clamping it away from edge nodes. Fit its size only when the actual screen edge requires it; preserve road and node positions."]},
  {"date": "2026-11-22", "time": "15:52 UTC", "title": "Refine detour connections and restore world pin positions", "details": ["Connect Oak Creek\u2019s left detour to stop two. Nudge Angeles Crest\u2019s right detour three percent right and route stop four\u2019s exit rightward.", "Restore the world-map node projection; keep the car artwork inside the edge without moving roads or destinations."]},
  {"date": "2026-11-22", "time": "15:37 UTC", "title": "Keep the whole world-map car visible", "details": ["Reserve car-sized margins when projecting world-map nodes and roads, preventing Providence and other edge stops from clipping the car while preserving node spacing."]},
  {"date": "2026-11-22", "time": "15:36 UTC", "title": "Stop map cars blinking during artwork checks", "details": ["Keep previously verified car thumbnails visible while periodic unchanged-source verification runs, instead of dropping the car every five seconds.", "Match map fallback checks to the rotating atlas and retain native fallback artwork for the selected map car."]},
  {"date": "2026-11-22", "time": "15:33 UTC", "title": "Spread out the cross-country map", "details": ["Use left/right road exits throughout the world map and the same paved Bezier road treatment as regional maps.", "Space regional pins along a schematic east-to-west journey; move Los Angeles higher and east, and Oak Creek north-east."]},
  {"date": "2026-11-22", "time": "15:19 UTC", "title": "Drive between world-map regions", "details": ["Follow editable Bezier roads with the selected car and distinct directional exits on the world map. Play the selected engine while traveling on both world and regional maps.", "Swap Oak Creek stop five and its nearest detour, connect the former 1, 3, 4, 2, 5 then boss, and branch the detour from five. Reposition the first node to leave room for the roads."]},
  {"date": "2026-11-22", "time": "14:51 UTC", "title": "Space regional roads and seat the car on them", "details": ["Spread out the Data Center City detour, swap the last two Ozarks stops, and route Angeles Crest through the former 1, 2, 4, 5, 3 stops before its boss.", "Increase clearance between separate roads throughout the regional maps. Lower the regional car by a quarter of its displayed height."]},
  {"date":"2026-11-22","time":"14:43 UTC","title":"Keep region roads inside the map","details":["Clip regional roads, destinations and the traveling car to the artwork bounds, keeping bottom entrances out of the black footer strip."]},
  {"date": "2026-11-22", "time": "14:33 UTC", "title": "Clear regional map labels and crowded roads", "details": ["Remove place-name overlays from regional maps while retaining destination markers and the selected race details panel.", "Increase the route-authoring clearance around unrelated destinations and reroute all eleven regions, including the crowded Ozarks boss approach. Preserve landmark positions and the five-stop path to each boss."]},
  {"date": "2026-11-22", "time": "13:45 UTC", "title": "End regional journeys at the boss", "details": ["Route every region through five main stops before its terminal boss; preserve saved completions, landmarks and optional detours.", "Add an editable off-screen entrance at the first node: drive outward to return to the world map. Double the map car size."]},
  {"date": "2026-11-22", "time": "04:52 UTC", "title": "Restore regional map music and corner progress", "details": ["Restore the configured overview soundtrack when returning directly from a race to a regional map.", "Allow local route projection to recover across wide corner and shoulder driving lines, preventing stuck progress and stale wrong-way headings without changing vehicle physics.", "Replay Providence and New Hampshire Motor Speedway on seven lateral lines; retain crossing and reverse-progress protection."]},
  {"date":"2026-11-21","time":"21:17 UTC","title":"Follow regional campaign paths","details":["Replace each region’s category-list entrance with a connected illustrated map: five main stops, a boss and two optional branches, using existing imported races.","Main-path completions open the boss; retain all optional events in the Index. Preserve opening Tower Hill, prior completions, region victories and separate save slots.","Edit regional maps in Screens, including connected Bezier roads and draggable bend handles. Drive the selected car thumbnail between nodes; hide More Races. No race physics changes."]},
  {"date": "2026-11-20", "time": "21:50 UTC", "title": "More real circuits and nine rally destinations", "details": ["Add ten current layouts across Barcelona, Mugello, Sonoma, Long Beach, Autopolis, Goodwood and Dunsfold.", "Add Latvia, Estonia, Sardinia, Croatia, Corsica, Ypres, Central Europe, Poland and Australia, each with six distinct sections for short and full rally events.", "Retain source maps, geographic provenance and DEM terrain; label partial road recreations and coarse public traces explicitly."]},
  {"date": "2026-11-20", "time": "21:19 UTC", "title": "Current GRID circuit layouts", "details": ["Add twenty mapped current configurations across COTA, Mont-Tremblant, Jarama, Istanbul Park and Yas Marina.", "Include current NASCAR National and redesigned Yas Marina layouts; exclude historical configurations and fictional reversals.", "Reuse the circuit importer, terrain elevations, regional scenery and race index with source provenance."]},
  {"date":"2026-11-20","time":"20:58 UTC","title":"Complete the missing rally itineraries","details":["Import additional Conuco, Hafren, Baumholder, Otaga and K P Road sections with real mapped geometry and DEM terrain.","All 21 rallies now offer four stages or six distinct sections driven twice. Keep full parent roads and the original Isegami tunnel in Index.","Audit connected source edges and prevent overlap with existing parent stages; label geographic recreations separately from official historical routes."]},
  {"date": "2026-11-20", "time": "20:41 UTC", "title": "Scroll championships and stay in the active event", "details": ["Replace circuit-cup and rally pagination with a five-row moving list, Up/Down controls and keyboard/gamepad scrolling.", "Remove Resume Event. Saved and returning events reopen directly; Back asks before quitting an unfinished event.", "Keep service navigation inside the event and allow completed events to close normally."]},
  {"date": "2026-11-20", "time": "20:30 UTC", "title": "Distinct playable rally sections", "details": ["Add 104 independently selectable sections from existing imported roads, retaining parent geometry, terrain and scenery.", "Full rallies use six distinct sections twice; short rallies use four once. Preserve the original full roads in Index.", "Hide unsupported formats and explain missing road coverage instead of padding events with extra repeats."]},
  {"date": "2026-11-20", "time": "20:13 UTC", "title": "Organize championships and expand circuit cups", "details": ["Use Index and Championships on the world map, with Circuit Cups and Rally underneath.", "Expand to twelve authored circuit cups. Choose a rally by name, then four or twelve stages with estimated duration and repeat-pass disclosure.", "Preserve existing event saves, service schedules and imported road lengths."]},
  {"date": "2026-11-20", "time": "19:59 UTC", "title": "Match driving-line braking to grades and live tire support", "details": ["Use upcoming gradients, live contact grip/load, vehicle mass, brake pressure/bias and damage in the player speed guide; reserve grip for cornering and account for pedal response.", "Correct slow ABS-on brake reapplication and persistent ABS wheel lock; use the tire model's reported peak slip instead of one fixed target. Preserve throttle shaping and physical tire forces.", "Pass 108 focused tests. Compare 36 original and revised stops plus 48 slaloms; document snow stop timeouts and seven unfinished gravel slaloms instead of claiming universal calibration."]},
  {"date": "2026-11-20", "time": "12:54 UTC", "title": "Circuit championships and staged rally events", "details": ["Replace world-map collections with Race Index, Championships and Rally; retain all 346 indexed races.", "Add four three-round circuit cups with live matched-build AI, heat levels and points standings.", "Add short and full rallies with cumulative times, carried damage, scheduled service budgets and saved event progress. Imported roads repeat as named passes; rally rivals use seeded stage-time benchmarks."]},
  {"date": "2026-11-19", "time": "18:34 UTC", "title": "Fix throttle restart and backward-slide feedback", "details": ["Allow the normal assisted pedal ramp to resume from zero despite residual wheelspin; keep the existing limiter cap and immediate release.", "Measure powered slip in the engaged gear direction, so backward momentum in first gear cannot hide spinning wheels. Brake feedback continues to follow travel direction.", "Add regression coverage for reapplication, first/reverse gears, drivetrain layouts and zero-speed crossings."]},
  {"date": "2026-11-19", "time": "17:47 UTC", "title": "Stop repeated throttle cuts as wheelspin settles", "details": ["Hold delivered digital throttle when wheelspin is falling instead of repeatedly cutting power through a corner exit. The hold does not add throttle merely because slip is recovering.", "Keep rising-spin and runaway-spin relief, limiter protection, immediate release, and double-tap aggressive throttle. Add 30/60/120 Hz regression coverage."]},
  {"date": "2026-11-19", "time": "17:30 UTC", "title": "Soft RPM recovery for held digital throttle", "details": ["Use half the configured redline as a soft recovery target when normal assisted throttle has fallen low. Restore the existing pedal ramp progressively, without forcing engine RPM or changing tire grip.", "Fade recovery out as pedal demand rises, and retain severe-spin, shift and rev-limiter protection. Immediate release and double-tap aggressive throttle remain intact."]},
  {"date": "2026-11-19", "time": "14:26 UTC", "title": "Give normal digital throttle more room for wheelspin", "details": ["Move normal holds closer to aggressive double-tap throttle with a small additional slip allowance, softer ordinary relief and a smooth transition into intervention.", "Retain firmer relief for excessive spin, immediate lift, delivered-demand memory, and the existing aggressive hold. Leave braking and vehicle physics unchanged.", "Pass 91 focused tests and compare eight short launches plus twelve gravel slaloms across the corrected original cars. All slaloms complete; some rear-wheel-drive cases slide more, an explicit feel tradeoff rather than a universal handling improvement."]},
  {"date": "2026-11-19", "time": "14:01 UTC", "title": "Validate dual throttle modes with the corrected original cars", "details": ["Cover 640 quarter-mile, fixed-speed braking and level/uphill/downhill slalom scenarios across four corrected cars, all eight surfaces, both throttle gestures and paired ABS/TC on/off.", "Retain the existing throttle response after faster candidates worsened loose-surface control. Apply digital brakes smoothly in 0.2 seconds with ABS enabled; keep non-ABS response, handbrake gestures and vehicle physics unchanged.", "Dry 60–0 mph ABS stopping distances improve by 1.03–1.60 metres. Pass 98 targeted tests; retain 561 course completions and explicitly report 79 existing failures/timeouts with no new regression flags."]},
  {"date": "2026-11-19", "time": "13:15 UTC", "title": "Two digital throttle hold styles", "details": ["With throttle assist on, a normal hold eases off sustained driven-wheel spin; double-tap and hold keeps the previous aggressive response.", "First press responds immediately. Release cuts power and ends aggressive mode; brake, analog input and race staging clear the gesture.", "Use supported driven-wheel feedback, keep only delivered throttle in memory, and recover smoothly as grip returns. Preserve tire forces, ABS/TC settings and the double-brake handbrake gesture."]},
  {"date": "2026-11-19", "time": "12:15 UTC", "title": "Give original cars distinct MR2, Clio and M3 specifications", "details": ["Replace copied WRX engines, chassis dimensions, mass, drivetrains and gearboxes in CT-86, BUSE-019 and PZ-24.", "Use a 1990s MR2 GT turbo, Clio III R.S. 200 and 2008 M3 V8, with matching gearing, axle tires and fuel tanks. Preserve artwork, lights, gauges, smoke, lore and audio.", "Keep automatic shifting available on the same gearbox without hidden power or mass overrides. Record model-year assumptions and unavailable chassis measurements in the vehicle validation notes."]},
  {"date":"2026-11-19","time":"05:40 UTC","title":"Calibrate digital braking across surfaces and drivetrains","details":["Add repeatable quarter-mile, 60 mph braking and level/uphill/downhill slalom tests across all eight surfaces and four original saved cars, with explicit FWD/RWD fixtures.","Blend tire peak-slip feedback by supported wheel load so loose-surface braking responds earlier without letting an unloaded tire suppress dry-road braking. Preserve ABS, analog pedals, immediate release and the handbrake gesture.","Retain throttle calibration after alternatives regressed; leave vehicle physics, grip, gearing and saved car documents unchanged.","Pass 81 focused tests and complete 480 paired comparisons, with unchanged launch timing and ABS-on stops. No new non-completions; 68 existing benchmark failures remain documented."]},
  {date:'2026-11-19',time:'03:17 UTC',title:'More throttle control during low-speed wheelspin',details:['Slow additional digital pedal travel when sustained excessive wheelspin develops, including at low forward speed before the engine reaches its limiter.','Keep existing demand, immediate lift, decaying reapplication memory and the good-grip response; sustained holds can still reach full power when off the limiter.','Pass 73 pedal/controller/launch tests and four live low/high-grip launch comparisons with ABS/TC on and off. Low-grip launch demand settles lower without reducing measured acceleration.']},
  {date:'2026-11-19',time:'02:51 UTC',title:'Connect throttle assist to the live rev limiter',details:['Read the authoritative powertrainState limiter flag so digital throttle stops banking demand during limiter wheelspin.','Replace the incorrect test fixture and add a live production-simulator launch regression through the editor pedal path.','Pass 70 pedal/controller/launch tests and compare low/high-grip launches with ABS/TC on and off; retain existing pedal rates for the next driving trial.']},
  {date:'2026-11-19',time:'02:29 UTC',title:'Respond earlier to rear-axle brake lock',details:['Detect front/rear braking slip separately and relieve pressure earlier when both supported rear wheels approach lock, preserving load-weighted treatment of isolated wheel slip.','Keep immediate release, remembered reapplication, ABS bypass and handbrake input unchanged; record axle feedback in debug captures.','Pass 69 pedal/controller/launch tests and eight settled physics comparisons on level and 7% downhill terrain. The scripted downhill ABS-off turn avoids rear-pair lock and reduces peak sideslip, with about 9% more stopping distance.']},
  {date:'2026-11-19',time:'01:14 UTC',title:'More controllable digital braking',details:['Use load-weighted braking slip, hold pressure near lock and relieve sustained lock proportionally instead of repeatedly collapsing the whole pedal to zero.','Keep immediate release and restore decayed pressure smoothly on reapplication; leave wheel-slip regulation to ABS when enabled.','Pass 66 pedal/controller/launch tests and compare eight 60 mph physics braking runs with ABS on/off and straight/turning inputs.']},
  {date:'2026-11-18',time:'22:51 UTC',title:'Stop throttle buildup during limiter wheelspin',details:['Pause digital pedal buildup only when driven-wheel spin and rev-limiter activity occur together; sustained holds no longer override that pause.','Bridge brief limiter pulses and smoothly restore pedal travel afterward, preserving immediate lift and useful decayed-memory reapplication.','Validate pulse trains, held demand, grip recovery, analog bypass, ABS/TC settings and launch behavior.']},
  {date:'2026-11-18',time:'22:40 UTC',title:'Gentler low-speed throttle recovery',details:['Soften short remembered-pedal reapplications when driven wheels spin at low speed, while preserving fresh launch response and immediate lift.','Pause added digital pedal demand at the engine limiter; sustained holds progressively override feedback without changing tire forces, ABS or traction control.','Cover recovery, limiter windup, bypasses and authoritative feedback with pedal and launch regression tests.']},
  {date:'2026-11-18',time:'22:14 UTC',title:'Reduce recovery and tire-trail hitches',details:['Keep driving-assist and safe-recovery surface reads inside the simulation geometry cache scope, avoiding repeated serialization of imported road data.','Break tire-contact sweeps across authoritative vehicle resets on both main-thread and worker physics, preserving existing track history and normal driving trails.','Add recovery timing to detailed captures and regression coverage for cache lifetime, reset generations, and frame-budget cleanup.']},
  {date:'2026-11-18',time:'21:46 UTC',title:'Softer throttle reapplication',details:['Restore high remembered pedal positions over roughly 0.2–0.3 seconds instead of snapping back within 80ms.','Keep immediate lift, normal fresh-press buildup, and launch-control handoff. Releasing mid-restoration remembers only delivered demand.','Validate high-memory reapplication and interruption at 30, 60 and 120 Hz alongside pedal and launch regression tests.']},
  {date:'2026-11-18',time:'21:13 UTC',title:'Throttle recovery after longer lifts',details:['Blend back to normal throttle buildup after a longer release or when little pedal memory remains, preserving fine control on brief corrections.','Verify countdown handoff with launch control enabled and disabled, immediate release, and frame-rate independence.']},
  {date:'2026-11-18',time:'21:00 UTC',title:'More room for throttle corrections',details:['Extend the continuous reapplication ramp while rolling so moderate presses spend longer at useful partial throttle.','Keep immediate release, low-speed response, analog bypass and sustained full-power demand.','Validate repeated corrections at 30, 60 and 120 Hz and tag the new response in debug recordings.']},
  {date:'2026-11-18',time:'20:53 UTC',title:'Continuous throttle corrections',details:['Reapplying digital throttle now continuously adds pedal travel at a smoothly increasing rate instead of pausing for 350ms.','Preserve immediate lift, decaying pedal memory, wheelspin feedback and full power on a sustained hold.','Add regression coverage for repeated short corrections and frame-rate-independent reapplication.']},
  {date:'2026-11-18',time:'20:25 UTC',title:'Meaningful throttle corrections',details:['Brief releases now decay remembered pedal travel proportionally while cutting actual power immediately.','Rolling wheelspin gently slows added pedal travel without cutting existing demand or imposing a ceiling; sustained holds override it.','Preserve free low-speed launches and allow more slip after handbrake use. Record press rate and context in captures.']},
  {date:'2026-11-18',time:'20:14 UTC',title:'Throttle memory with immediate lift',details:['Release removes throttle demand immediately while remembered pedal travel decays separately.','A short re-press settles near the decayed position for 350ms before adding power; a fresh held press reaches full power in one second.','Keep brake cutoff, analog bypass and handbrake behavior; tag debug captures with this calibration.']},
  {date:'2026-11-18',time:'20:07 UTC',title:'Finer partial throttle',details:['Soften initial digital throttle presses to about 33 percent at 100ms and 55 percent at 200ms.','Preserve 100ms lift-off, immediate service-brake cutoff and full held demand at 650ms. Tag recordings with the new response profile.']},
  {date:'2026-11-18',time:'19:54 UTC',title:'Faster throttle lift-off',details:['Keep the digital throttle press response unchanged while shortening release to 100 milliseconds.','Brake still cuts throttle immediately; capture the response profile for repeat-corner comparisons.']},
  {date:'2026-11-18',time:'19:34 UTC',title:'Tap-cadence throttle smoothing',details:['Replace remembered throttle peaks with symmetric press/release smoothing so tap cadence controls average pedal demand.','Hold reaches full throttle in 0.65 seconds; sustained release cuts to zero within 0.3 seconds and service braking cuts immediately.','Keep the On/Off setting, analog pedal bypass and existing handbrake behavior.']},
  {date:'2026-11-18',time:'19:24 UTC',title:'Player-controlled digital throttle',details:['Replace Progressive and Adaptive throttle modes with one On/Off gesture assist, migrating existing enabled save settings.','Hold to increase throttle, lift immediately on release, and retain briefly eased pedal travel for repeated taps. Long releases reset travel.','Remove wheelspin-based throttle ceilings; preserve analog pedals, brake assistance and handbrake-only double taps.']},
  {date:'2026-11-18',time:'14:03 UTC',title:'Smoother digital throttle recovery',details:['Retain and gradually recover the learned pedal limit instead of repeatedly cutting throttle to zero and restarting the ramp.','Use continuous low-speed tread-speed feedback and fade the extra handbrake slip allowance gradually.','Validate both digital throttle modes with production-physics low-speed and handbrake recovery checks, with ABS/TC enabled and disabled.']},
  {date:'2026-11-18',time:'13:51 UTC',title:'Digital pedal feathering and handbrake turns',details:['Double-tap touch braking now holds the handbrake without also applying the service brakes.','Enabled digital throttle and brake assists feather demand using grounded-wheel slip; recent handbrake use permits extra wheelspin for deliberate slides.','Preserve analog pedal control, ABS/TC settings and tire grip. Record brake assist intervention in debug captures.']},
  {date:'2026-11-18',time:'06:52 UTC',title:'Six more rally road sections',details:['Add Spain, Wales, Germany, Aichi Japan, 100 Acre Wood and Ojibwe road sections: 45 stages across 21 rally collections.','Keep mapped roads, elevation and surface changes; label partial recreations and record missing historical geometry.','Use the existing tunnel network for Isegami with a portal-interpolated deck instead of driving over the hill.']},
  {date:'2026-11-18',time:'05:50 UTC',title:'More rover missions',details:['Add Apollo 15, Apollo 16, Curiosity, Spirit and Opportunity simulator stages to Space.','Follow continuous published rover traverses with sampled LROC/HiRISE terrain and retain ordinary car handling.','Keep source snapshots, mission selection and terrain limitations alongside the importer.']},
  {date:'2026-11-18',time:'05:11 UTC',title:'More international rally stages',details:['Add seven races across Chile, Safari Kenya, historic Hokkaido Japan and Turkey: 39 rally stages in 15 collections.','Use public stage maps, control coordinates and KML with real DEM terrain; distinguish road recreations and keep unverified variants out.','Fix fine-gravel and sand imports falling back to asphalt; rebuild the affected new tracks.']},
  {date:'2026-11-18',time:'04:46 UTC',title:'Mexico and Norway rallies',details:['Add three organizer-traced Rally of Nations Mexico stages and two Norwegian snow road recreations, bringing Rallies to 32 stages across 11 collections.','Preserve source geometry and DEM terrain; record the remaining Japan, Turkey, Chile and Kenya source gaps.']},
  {date:'2026-11-18',time:'03:55 UTC',title:'More rally roads',details:['Add nine mapped-road races across Rally Sweden, Sno*Drift and Rally New Zealand, bringing Rallies to 27 stages in nine collections.','Preserve snow conditions, real road geometry, DEM terrain and explicit partial-stage provenance.']},
  {"date": "2026-11-19", "time": "19:51 UTC", "title": "Refined digital pedals and slide recovery", "details": ["Add saved On/Off digital pedal assists, normal and double-tap aggressive throttle, immediate lift, and held double-tap handbrake.", "Preserve power as wheelspin settles; fix zero-throttle reapplication and powered-slip feedback when momentum opposes the engaged gear.", "Include calibration harness and regression tests for pedal gestures, limiter protection, ABS, drivetrain layouts and reverse motion."]},
  {date:"2026-11-13",time:"19:25 UTC",title:"Hemlock RT and Hawthorn V",details:["Add source-backed V8 wagon and sports sedan with original eight-view bodies and fitted shared-wheel cockpits.","Keep paired OEM unit discrepancies, simulation estimates and conservative differential behavior explicit."]},
  {"date": "2026-11-13", "time": "18:20 UTC", "title": "Rotarypetal and Thistle 190", "details": ["Add two distinct source-backed car-editor vehicles with original eight-view artwork and individually fitted shared-wheel cockpits.", "Keep rotary and differential abstractions, secondary Peugeot gearing and simulation estimates explicit."]},
  {date:'2026-11-13',time:'15:34 UTC',title:'Expanded campaign menu loading',details:['Preserve every campaign menu page beyond the former 100-screen cutoff.','Validate the browser build using the same pinned GitHub assets as Pages.']},
  {date:'2026-11-13',time:'15:54 UTC',title:'Solo race loading',details:['Solo races prepare the selected car without downloading and packing the entire opponent catalog.','Races with opponents or traffic retain full catalog preparation.']},
  {date:'2026-11-13',time:'16:14 UTC',title:'Prepare only visible race and showroom cars',details:['Pack opponent artwork for the exact chosen grid rather than every saved car.','Prepare showroom artwork for the visible page while preserving the full selectable catalog.']},
  {date:'2026-11-13',time:'14:12 UTC',title:'50-state road and city expansion',details:['Fill 29 state gaps with 16 mapped raceways and 13 scenic drives, and add 50 local-street city runs.','Add City Runs beneath campaign locations, with paged menus capped at eight buttons.','Record 200 landmarks with GPS positions, timed-route mileage and artwork briefs; validate every new race through native world preparation.']},
  {date:'2026-11-13',time:'03:05 UTC',title:'Route lines, downhill visibility and compact hairpins',details:['Correct the Pawtucket sprint to run southbound on mapped I-95 through Thurbers Avenue, preserving its installed art and conditions.','Audit all 110 campaign/side stages; move timing lines on 63 tracks onto existing straight sections while preserving the story opener and Mount Washington.','Keep fixed-rear yaw locked while adapting vertical framing to the road grade; require a compact reversal for hairpin calls.']},
  {date:'2026-11-13',time:'02:37 UTC',title:'Adaptive rally co-driver',details:['Replace fixed 100-meter calls with speed, braking and speaking-time anticipation; chain nearby features without reading distant corners early.','Add geometry and metadata based hazard, surface and camber notes, event-driven crash/damage chatter, a five-second spoken countdown and finish calls.','Keep road calls ahead of chatter, suppress stale speech, and retain icons until their markers are passed.']},
  {date:'2026-11-09',time:'20:28 UTC',title:'Restore new-game car choice',details:['New slots open the car showroom before saving the chosen car and launching the Tower Hill intro and race.','Continuing an existing game retains its saved car and opens the world map without repeating car selection.']},
  {date:'2026-11-09',time:'19:42 UTC',title:'Wooded homes along Tower Hill',details:['Create house1 through house4 as saved collidable doodads using the uploaded snowy artwork.','Place 18 homes with clear road setbacks, 15 in the first half and three isolated later homes; retain woods and guardrails around small clearings.','Keep house placements reproducible when rebuilding the opening stage.']},
  {date:'2026-11-09',time:'18:55 UTC',title:'Hold G to skip cutscenes',details:['Require a continuous one-second G or controller-confirm hold with visible progress; scene taps and Back no longer skip.','Keep simulated menu gamepad labels G and R in portrait and landscape, and track touch holds without changing normal button pulses.']},
  {date:'2026-11-09',time:'18:43 UTC',title:'New-game intro without a world-map flash',details:['Launch the opening race without entering the world map or starting its music.','Play the saved introtowerhill scene before Tower Hill preparation, with no menu music restart between scene and race.','Expose before/after scene references in Race Settings > Cutscenes and preserve them when saving races.']},
  {date:'2026-11-09',time:'17:08 UTC',title:'Snow clouds obscure instead of spotlighting the road',details:['Remove the 55 percent cloud lighting floor and direct lamp footprint; shade the translucent cloud artwork with scene ambient light.','Retain normal alpha occlusion, wind, camera fades and high-beam/rally opacity increases; road lighting remains unchanged.']},
  {date:'2026-11-09',time:'16:10 UTC',title:'Faster save-slot screen',details:['Store condition summaries with saves; migrate older saves once during load instead of recalculating on menu entry.','Prepare stock slot icons without garage builds or tuning calculations, and exclude smoke animation assets from menu previews.']},
  {date:'2026-11-09',time:'13:07 UTC',title:'Snow cloud camera crossing fade',details:['Dissolve snow billboards within seven meters of the camera to avoid a pale full-screen wash when passing through their planes.','Preserve distant cloud appearance, wind, lifetime fades and lamp opacity.']},
  {'date': '2026-11-09', 'time': '05:26 UTC', 'title': 'Tower Hill intro scene and MP3 playback', 'details': ['Play imported MP3 cutscene layers through the media player and hydrate audio before preview.', 'After Tower Hill fades out, play lastongridintro before revealing the world map.']},
  {date:'2026-11-09',time:'04:00 UTC',title:'Upright drifting snow sprites',details:['Preserve snow cloud artwork proportions on upright, ground-anchored billboards instead of stretching it into shallow strips.','Use randomly placed clouds ahead of the camera with wind drift, fades and bright-lamp opacity preserved.']},
  {date:'2026-11-09',time:'03:53 UTC',title:'Snow cloud glare with bright lamps',details:['Powered high beams or rally lights increase snow cloud opacity by 10 percent, taking the full-storm maximum from 30 to 33 percent.','Keep the increase non-stacking and preserve storm intensity and cloud fades.']},
  {date:'2026-11-09',time:'03:49 UTC',title:'Visible snow clouds ahead at night',details:['Spawn drifting snow clouds in the forward road corridor and recycle clouds after the camera passes them.','Give snow clouds a separate night lighting floor and fade alpha through distance fog; retain the 30 percent opacity limit.','Add a 3:22 driving regression to catch empty forward cloud fields.']},
  {date:'2026-11-09',time:'03:26 UTC',title:'Wind-driven snow ground clouds',details:['Add terrain-anchored translucent snow clouds that fade in, drift with wind and gusts, and fade out.','Scale density and peak opacity from zero at 10 percent snow intensity to 30 percent at full intensity.','Weather > Snow Clouds selects artwork and wind settings; all saved races reference snowcloud, active only in snow.']},
  {date:'2026-11-09',time:'03:09 UTC',title:'Night-time car visibility',details:['Give car artwork a 40 percent minimum lighting level so it remains visible with lamps off or a dead battery.','Keep scene darkness, weather fog and emissive lamps intact; isolate procedural car fill materials from terrain.']},
  {date:'2026-11-09',time:'01:59 UTC',title:'Rear tire smoke and spray placement',details:['Emit airborne smoke and spray only from the rear tire ground contacts, without random spawn offsets.','Anchor the animation plume origin at the contact and double cloud size; retain ground skid marks at all slipping tires.']},
  {date:'2026-11-09',time:'01:38 UTC',title:'Per-car surface smoke artwork',details:['Car Art > Smoke assigns animated artwork by surface and effect, preserving authored colors and aspect ratio.','All seven saved cars use snowsmoke, gravelsmoke, dirtsmoke, burnoutsmoke and waterspray; race settings remain the fallback for unassigned effects.','Race preparation retains animation frame timings; asphalt skid marks remain ground effects.']},
  {date:'2026-11-09',time:'01:33 UTC',title:'Animated PNG and WebP import',details:['Import APNG and animated WebP into editable frames with per-frame timing, transparency, blending and disposal.','Reuse the normal Import action and Color to Alpha filter; static PNG and WebP still import as single images.']},
  {date:'2026-11-09',time:'01:27 UTC',title:'Animated GIF import and color to alpha',details:['Import GIF frames with their timing, composited partial updates and transparency.','Canvas > Filters > Color to Alpha removes white, black or the selected drawing color across the current frame or all frames, with Undo/Redo.']},
  {date:'2026-11-08',time:'20:26 UTC',title:'Fixed rear camera for saved cars',details:['Set all seven current saved cars to Fixed Rear camera tracking.']},
  {date:'2026-11-08',time:'17:54 UTC',title:'Brighter rear lights and hidden road edging',details:['Brighten tail, brake and reverse illumination by about 30%.','Hide the painted road margin on all 39 saved races while retaining shoulder and collision settings.']},
  {date:'2026-11-08',time:'17:49 UTC',title:'Rear light glow and display-only race fade',details:['Add soft red rear illumination with lights on, brighter brake illumination and soft white reverse illumination that follow the car body and electrical power.','Keep the race exit fade inside the gamepad display, leaving the phone controls visible.']},
  {date:'2026-11-08',time:'17:39 UTC',title:'Tower Hill road-following snow texture',details:['Use the road ribbon texture pipeline, fitting snowroad once across the road so its two tread tracks follow bends.','Remove the world-space surface texture and generated lane markings.']},
  {date:'2026-11-08',time:'17:32 UTC',title:'Tower Hill snow road artwork',details:['Set Tower Hill Road road artwork to the snowroad asset reference.']},
  {date:'2026-11-08',time:'17:25 UTC',title:'Tower Hill guardrails and opening-stage exit',details:['Added editable guardrails outside six sharp bends, with approach and exit coverage.','Start at 15.3% fuel; an opening-stage distance allowance reaches the low-fuel threshold after half a mile, then resumes normal consumption.','Finish or reach 3:30 of active race time to fade out, save progress and return directly to the world map without results.']},
  {date:'2026-11-08',time:'17:04 UTC',title:'Tower Hill Road campaign opening',details:['New games launch RTG-001 straight into the GPS-imported Tower Hill Road in Cumberland; finishing unlocks all three routes.','Night stage with Providence ground artwork, 2,506 roadside trees/frozen rocks/bushes and 9% starting fuel.','Authored snow ramps from 5% to full intensity over 120 race seconds, including precipitation, accumulation and visibility.']},
  {date:'2026-11-08',time:'16:17 UTC',title:'Correct default tire cornering stiffness',details:['Identical tires now share nominal cornering stiffness instead of giving the lighter rear axle softer tires. Load-dependent grip limits remain active.','Added left/right highway steering-release and corner-braking recovery regressions, including stability control disabled; the previous model fails these checks.']},
  {date:'2026-11-08',time:'14:42 UTC',title:'Rollover contact-force and touch-input corrections',details:['Hard-stop tire grip is capped by the support force actually delivered by the coupled contact solver.','Touch/gamepad release no longer receives a tire-torque steering correction; player input retains its existing response and direction.','Handling recordings include hard-stop forces, delivered support and steering diagnostics for the Mohawk Trail investigation.']},
  {date:'2026-11-08',time:'14:21 UTC',title:'Handling evidence in debug recordings',details:['Detailed recordings now include detached 10 Hz driving-input, wheel-load, tire-slip, ABS and stability-control samples plus car calibration.','Extended the stock RTG braking audit to cover configurable speed and sustained braking; current handling calibration is unchanged.']},
  {date:'2026-11-08',time:'14:03 UTC',title:'Stock RTG corner-braking stability',details:['Removed hidden handbrake pulses from repeated service-brake taps.','Corrected stability-control brake-side selection and bounded its target turn rate by available tire grip.','Calibrated stock RTG/WRX front brake balance to 70%, with stock-tire turn-and-brake regression coverage.']},
  {date:'2026-11-08',time:'13:34 UTC',title:'Measured handling and road-surface corrections',details:['On-screen steering now supports small proportional corrections; full lock remains at the outer pad.','Roll damping follows the car orientation, and tire forces retain the underlying ground grip instead of cancelling it for matched tires.','Long imported roads use 2.5-metre driving sections while the surrounding survey terrain retains its existing grid.']},
  {date:'2026-11-08',time:'06:46 UTC',title:'Saved driving preferences and closer pace calls',details:['Driving line, pace-note mode and transmission persist per campaign slot and apply to later races.','Pace calls wait until 100 m, omit spoken distance units, and keep simultaneous icons until their individual markers are passed.']},
  {date:'2026-11-08',time:'06:32 UTC',title:'Race pause fullscreen and reset',details:['Added Full Screen to pause Settings and Reset Position to the racing pause menu, sharing the Select-hold reset behavior.']},
  {date:'2026-11-08',time:'06:23 UTC',title:'Save menu action alignment',details:['Aligned Clear, Copy and Back in the left column with CAR A/B/C.']},
  {date:'2026-11-08',time:'06:22 UTC',title:'Tighter save slot spacing',details:['Moved the slot cursor to the far left of CAR A/B/C and tightened the car icon column and adjacent spacing.']},
  {date:'2026-11-08',time:'06:19 UTC',title:'Compact save rows',details:['Save slots now use one line: CAR A, static car icon, condition percentage and play time.','Removed the splash Start button pulse animation.']},
  {date:'2026-11-08',time:'05:15 UTC',title:'Visual campaign save slots',details:['Replaced slot descriptions with static car previews, overall condition and HH:MM:SS play time.','Play time stays with each save, copies with it, and excludes paused and background time.']},
  {date:'2026-11-08',time:'05:10 UTC',title:'Campaign slot descriptions',details:['Save slots show their saved car, last finished campaign race and scrap balance in Start, Clear and Copy menus.']},
  {date:'2026-11-08',time:'04:45 UTC',title:'Start and save management menus',details:['Start opens slots A–C with confirmed Clear and Copy operations.','Save management and vibration now use shared black-and-white menu screens, fonts and controls without descriptions.']},
  {date:'2026-11-08',time:'02:15 UTC',title:'Three campaign save slots',details:['Added Continue and New Game slot pickers with cancel-first confirmation before overwriting.','Each slot keeps campaign progress, car, garage, tuning, inventory, scrap and condition. Race results autosave immediately; existing progress migrates into Slot 1.']},
  {date:'2026-11-08',time:'02:03 UTC',title:'Larger pace-note tiles and combined mode',details:['Enlarged upper-right pace-note tiles 2.5× and overlaid the fixed distance at the bottom.','Pace-note settings cycle Off, Voice, Icons, Both; Both shows icons while speaking the call.']},
  {date:'2026-11-08',time:'01:54 UTC',title:'Campaign world-bake stack fix',details:['Replaced large terrain argument lists with iterative bounds and cell-copy operations so bigger surveys load on smaller JavaScript stacks.','Added a real North 2 preparation regression and a repeatable all-campaign worker preparation/transfer check.']},
  {date:'2026-11-08',time:'01:41 UTC',title:'Finite campaign roads and compact pace notes',details:['Added an Auto road extension switch; disabled extrapolation for all 24 campaign stages and both Mt. Washington saves, with finite authored approaches, descending mountain runouts and terrain aprons.','Removed the erroneous Providence Blackstone start spur. Pace-note icons now sit in square tiles left of the time/progress HUD at matching height.']},
  {date:'2026-11-08',time:'00:50 UTC',title:'Saved tires throughout the garage',details:['Upgrade and setup packages use the eight saved tire assets; removed the Sport template from the shop and included Snow.','Road tires share Tarmac artwork; Snow and Rally share Offroad artwork while retaining their own physics. Older template references resolve to saved tires.']},
  {date:'2026-11-07',time:'21:15 UTC',title:'Color-coded pace-note icons',details:['Replaced visual pace-note banners with curve arrows colored green for gentle turns through red for sharp turns.','Added linked-turn, square, hairpin, crest and dip shapes, keeping fixed distance and safety qualifiers compact. Voice mode stays audio-only.']},
  {date:'2026-11-07',time:'21:13 UTC',title:'Simplified pace-note presentation',details:['Voice mode hides the pace-note banner; text mode keeps one fixed distance per call.','Removed Brake prefixes and repeated announcements caused by changing speed.']},
  {date:'2026-11-07',time:'20:15 UTC',title:'Swap repair shortcuts',details:['Repair All is first in the repair menu; Service occupies the final position.']},
  {date:'2026-11-07',time:'20:08 UTC',title:'Rev the engine from Setup',details:['Added a press-and-hold Rev Engine button using the built car’s engine sound, inertia and rev limit.','Release lets RPM fall; leaving or pausing stops the preview without changing saved vehicle condition.']},
  {date:'2026-11-07',time:'20:05 UTC',title:'Consolidated repair menu',details:['Moved Service first and combined Engine/Drivetrain.','Repair All now sits at the repair root and includes servicing; removed the duplicate inside Service.']},
  {date:'2026-11-07',time:'18:34 UTC',title:'Identify factory wheel sizes',details:['Stock wheel choices show the selected car’s factory dimensions and omit duplicate matching sizes.']},
  {date:'2026-11-07',time:'18:28 UTC',title:'Wheel dimensions, aero hardware and inspectable tuning locks',details:['Added rim diameter, sidewall and outward spacing choices alongside tire width, with physics effects and independent tire compounds.','Aero kits now have distinct weights, drag and adjustment limits. Locked tuning settings can be highlighted and name the required hardware; axle tire controls use Left/Right.','Added terrain-dependent tire wear and suspension overload thresholds, varied America road roughness, restored garage focus and consolidated brake/alignment hardware.']},
  {date:'2026-11-07',time:'18:04 UTC',title:'Simplified tuning controls and separate services',details:['Removed slider action buttons and the Stats Back button; use A to select/apply and B to return/cancel.','Split servicing into Fuel, Oil, Coolant, Battery and Cool Down with individual costs plus All.']},
  {date:'2026-11-07',time:'17:59 UTC',title:'Engine controls and axle tuning groups',details:['Moved ballast under Handling and grouped Geometry/Differential settings by axle.','Added ECU pedal response and adjustable turbo boost; Power Map trades output for fuel use and heat.']},
  {date:'2026-11-07',time:'17:44 UTC',title:'Repair condition summaries',details:['Repair groups show average component condition, including nested systems.','Condition colors reflect the worst part: yellow below 75%, orange below 50%, red below 25%.']},
  {date:'2026-11-07',time:'17:16 UTC',title:'Race pause settings submenus',details:['Moved Debug under Settings and grouped the first nine settings in Car Controls.','Back follows the submenu hierarchy for keyboard, controller and pointer navigation.']},
  {date:'2026-11-07',time:'16:57 UTC',title:'Installed part calibrations and dry-tarmac PI',details:['Gearboxes install ratios and final drive; suspension kits install damping and anti-roll settings.','PI now estimates driven-wheel traction, gearing, drag and dry tire grip from the current build.','Auto Upgrade selects calibrated tarmac parts and shows Stock plus the seven highest supported classes.']},
  {date:'2026-11-07',time:'16:12 UTC',title:'Tuning preset buttons and saved setups',details:['Replaced the tuning preset slider with eight buttons including Stock.','Added eight per-car Save and Load slots for upgrades and tuning, labeled with PI and tires or Empty.']},
  {date:'2026-11-07',time:'16:04 UTC',title:'Class downgrades and direct Stock reset',details:['Auto Upgrade now offers supported lower-class configurations and retains removed upgrades for reuse.','Added free Stock reset directly to Auto Upgrade and kept the current supported configuration visible.']},
  {date:'2026-11-07',time:'15:58 UTC',title:'E1 through S performance classes',details:['Set inclusive PI caps from E1 100 through S 1000 in 100-point steps, with F at 500.','Hide unsupported auto-upgrade targets and group long class lists into menus capped at eight buttons.']},
  {date:'2026-11-07',time:'15:46 UTC',title:'Setup and class auto upgrades',details:['Split Upgrade Presets into Setup packages and Auto Upgrade class targets.','Preview PI and cost for Max E through A; preserve driving hardware, reuse owned parts and validate the class cap before purchase.']},
  {date:'2026-11-07',time:'15:31 UTC',title:'Stock upgrade preset',details:['Replaced Wet Road with free Stock restoration and arranged Stock, Street, Road and Rally across the top row.','Stock clears installed upgrades and tuning together while keeping owned parts and saved car condition.']},
  {date:'2026-11-07',time:'15:25 UTC',title:'Tuning handling, tires and stats',details:['Grouped brakes under Handling and moved pressures into Tires with Front and Rear submenus.','Setup opens Stats first with current car figures beside its power curve; removed the Compound selector.']},
  {date:'2026-11-07',time:'15:15 UTC',title:'Upgrade handling and preset packages',details:['Combined suspension, alignment and brakes under Handling; moved Engine below the new Presets category.','Moved upgrade packages from Tune into eight individual Presets buttons with selected package pricing.']},
  {date:'2026-11-07',time:'15:06 UTC',title:'Factory drivetrain stock options',details:['Conversions identify each car’s factory equipment as Stock AWD, Stock FWD or Stock RWD, with free restoration.','Matching legacy conversion parts preserve original mass and drivetrain efficiency.']},
  {date:'2026-11-07',time:'14:38 UTC',title:'Repair confirmation controls',details:['Repair and Cancel are selectable independently without changing the component.','Removed duplicate repair status text from the small panel footer.']},
  {date:'2026-11-07',time:'14:27 UTC',title:'Descriptive weight upgrades',details:['Replaced weight tier names with Trim Removal, Light Panels and Stripped Cabin.','Item descriptions explain each package and its 2%, 5% or 10% total weight reduction.']},
  {date:'2026-11-07',time:'14:26 UTC',title:'Ballast weight ranges',details:['Ballast buttons show adjustable kilogram ranges instead of Street, Sport and Race.','Item descriptions explain starting weight and front/rear placement.']},
  {date:'2026-11-07',time:'14:25 UTC',title:'Clean tire choices',details:['Combined saved and built-in tire duplicates into eight ordered compound choices.','Width upgrades show +10 mm, +20 mm and +35 mm instead of tier names.']},
  {date:'2026-11-07',time:'14:23 UTC',title:'Robtergeist part descriptions',details:['The bottom commentary panel reads the highlighted item description, including editable Stock descriptions.','Saved conversational advice in the part catalog instead of hardcoding it in the UI.']},
  {date:'2026-11-07',time:'13:59 UTC',title:'Flush garage panels',details:['Expanded Tune, Repair and Upgrade buttons to meet edge to edge, sharing the same rendering and touch bounds.']},
  {date:'2026-11-07',time:'12:29 UTC',title:'Selectable healthy repairs',details:['All repair items can be selected; healthy components cost zero and consume no replacement parts.','Service and All are free when nothing needs attention.']},
  {date:'2026-11-07',time:'12:18 UTC',title:'Uniform garage buttons',details:['Matched all Upgrade and Tune grids to the main Tune button size.','Hid descriptive footer text and kept costs in the header.']},
  {date:'2026-11-07',time:'03:45 UTC',title:'Compact garage submenus',details:['Removed fixed installed-part properties from player tuning, including shift time and drivetrain efficiency; older overrides no longer change them.','Shortened upgrade buttons, moved prices into descriptions, and replaced long lists with submenus capped at eight choices.']},
  {date:'2026-11-07',time:'03:21 UTC',title:'Compact upgrades and underbody protection',details:['Shortened contextual tuning and part labels; original drivetrain remains Owned and free to restore.','Added Street, Sport and Race skid plates with extra mass and reduced underside terrain-impact damage.']},
  {date:'2026-11-06',time:'11:51 UTC',title:'True 3D driving line and rally recce notes',details:['Moved driving arrows into the Three.js scene with road-surface heights, the actual camera and depth occlusion.','Replaced peak-radius calls with a steering and speed recce: 1–6 severity, square/hairpin shapes, tightening/opening bends, linked turns, crests/dips and inside-apex doodad hazards. Regenerated America campaign notes.']},
  {date:'2026-11-06',time:'04:35 UTC',title:'Driving guide, pace notes and smoother campaign roads',details:['Added a blinking wrong-way warning and green/yellow/red road arrows with AI corner-speed and braking guidance.','Race Settings offers Driving Line and Off/Text/Voice pace notes. Saving analyzes turns; race startup refreshes notes for edited routes and solo races.','All 24 America stages use stronger elevation smoothing, gentler bumps and broader shoulder terrain transitions while retaining their GPS geometry.']},
  {date:'2026-11-05',time:'18:25 UTC',title:'Three GPS routes across America',details:['Added 24 editable real-road races: northern, middle and southern routes with eight stages each, using OpenStreetMap geometry and sampled terrain elevations.','The world map branches from Providence on the right and joins at Los Angeles on the left. Each branch unlocks independently, with narrower roads, rougher surfaces, stronger weather and night stages toward the west.']},
  {date:'2026-10-26',time:'22:18 UTC',title:'Right-aligned compact timer',details:['Right-aligned and slightly nudged RTG-001 time/progress text; enlarged its square warning icons by 20 percent.','Gauge Properties now offers left, center and right text alignment.']},
  {date:'2026-10-27',time:'03:36 UTC',title:'RTG cockpit instruments',details:['Configured a separate RTG-001 interior gauge layout with compact RPM, speed, fuel, gear and warning lamps under the steering-wheel arch; damage on the left, timing on the right and framed map at far right.','Interior instruments render after the dashboard and before the steering wheel. Nudged exterior tire and suspension icons outward.']},
  {date:'2026-10-27',time:'02:45 UTC',title:'Damage artwork colors and spacing',details:['Moved and widened RTG-001 lower-left damage panel, aligned its bottom with the speedometer, and separated tire/suspension icons.','Enabled cached teal/yellow/orange/red condition tinting for all its damage artwork, preserving transparent edges and dark details.']},
  {date:'2026-10-26',time:'22:17 UTC',title:'GO music timing and stationary burnouts',details:['Short start markers now wait until their lead-in fits the preview/countdown. The marked countdown follows playback time without seeking or restarting at GO; unmarked songs stay continuous.','Burnout smoke density follows physical wheel slip at zero road speed, and tire squeal uses tread slip speed. Surface effects and the particle cap remain in effect.']},
  {date:'2026-10-26',time:'22:06 UTC',title:'Automatic shift recovery',details:['Aligned automatic shift checks with loaded converter RPM so acceleration no longer lingers on the rev limiter.','Applied the same correction to downshift safety, preserving the shift gap and preventing gear hunting.']},
  {date:'2026-10-26',time:'22:45 UTC',title:'Handbrake spin recovery and tire feedback',details:['Automatic converter RPM now approaches the configured launch stall speed instead of sustaining an artificial high-RPM flare at low wheel speed.','Traction control distinguishes backward rolling from powered wheelspin and also handles reverse wheelspin.','Opposing tread and road motion now produces tire smoke/audio feedback even when their speed magnitudes match.']},
  {date:'2026-10-26',time:'22:25 UTC',title:'Compact RTG timer and warning lamps',details:['Halved the upper-right timer panel height and reduced its timer, progress and two rows of warning indicators.','Warning and status artwork now stays square across viewport aspect ratios in both the editor and races.']},
  {date:'2026-10-26',time:'22:10 UTC',title:'Verified fuel specifications and upgrade consumption',details:['Corrected four car fuel capacities and road-economy baselines in US units; CT-86 filler arrow now points left.','Power upgrades increase fuel burn according to their actual torque curves, with a smaller cruise penalty. Parts can also modify economy and idle consumption explicitly.']},
  {date:'2026-10-26',time:'21:19 UTC',title:'Fuel economy, race starting fuel and E/F gauges',details:['Added per-car US MPG, gallon capacity, idle consumption, fuel multiplier and filler-door side. Normal fuel burn follows distance and load independently of wear time scaling.','Race Settings → Starting fuel accepts gallons, percent or saved level. Fuel gauges support E/F dials, low-fuel arcs, pump artwork and a filler-door arrow.','Configured gameplay fuel defaults for all four cars and placed RTG-001’s fuel dial below the gear number.']},
  {date:'2026-10-26',time:'21:09 UTC',title:'Race-friendly mechanical temperatures',details:['Reduced routine heat and added real-time coolant/oil thermal inertia, thermostat regulation and adequate healthy-car cooling. Minor wear retains cooling reserve.','Warning lamps respond to actual malfunctions or unsafe readings rather than wear alone. Removed engine wear from ordinary rev-limiter operation; actual overspeed remains damaging.','Corrected RTG-001 saved heat and excess thermal piston damage from the earlier balance.']},
  {date:'2026-10-26',time:'20:43 UTC',title:'Configured mechanical warnings only',details:['Removed the automatic COOLANT HOT and other mechanical warning text banner. Warning visuals now come only from configured gauges and indicator artwork.']},
  {date:'2026-10-26',time:'20:26 UTC',title:'Indicator artwork cutouts',details:['Car Art → Indicators saves named, pixel-aligned cutouts from artwork sheets with their warning/status signals. Drag a rectangle or enter its pixel coordinates and preview the isolated icon.','Both gauge layouts offer + Indicator to place saved cutouts, preserving automatic warning visibility and flashing. Original sheets remain unchanged.']},
  {date:'2026-10-26',time:'20:08 UTC',title:'Assist and handbrake gauge indicators',details:['Added ABS Off, Traction Control Off and Handbrake / E-brake instruments to both gauge layouts.','Indicators follow actual assist settings and authoritative handbrake application, including timed pulses; they remain separate from mechanical failure warnings.']},
  {date:'2026-10-26',time:'19:41 UTC',title:'Mechanical warning gauges',details:['Added a single engine-light instrument with off, steady warning and flashing critical states driven by component faults and measured conditions.','Added oil, coolant, battery, brake, tire and transmission lamps plus per-component damage and failure readings for both gauge layouts. Custom lamp artwork flashes with its overlay.']},
  {date:'2026-10-26',time:'19:04 UTC',title:'Mechanical failures and targeted repairs',details:['Added deterministic component failures, cooling/oil cascades, electrical loads and battery drain, tire faults, brake heat and drive interruptions inside the existing physics runner.','Tuning combines tire controls and adds Repair with atomic scrap/salvage transactions and persistent car condition.','Car and Race editors expose mechanical configuration and mission faults; gauges expose measured condition and voltage affects lights/instruments.']},
  {'date': '2026-10-26', 'time': '16:06 UTC', 'title': 'Experimental steering wheel input and force feedback', 'details': ['Added separate wheel/pedal calibration and button mappings without replacing existing controls.', 'Added strict descriptor-based WebHID constant-force output, finite effects, torque caps, pause/focus/stale-data shutdown and a mock backend. Hardware compatibility remains unverified.', 'Wheel settings are available under Driving vibration and as a Menu Editor action; source attribution and compatibility documentation are included.']},
  {'date': '2026-10-26', 'time': '15:44 UTC', 'title': 'More distinct phone driving vibration', 'details': ['Separate road taps, skid double pulses, ABS chatter and impact thumps; protect stronger cues from routine road updates.', 'Respond immediately to impacts and preserve brief suspension/ABS events between output ticks. Added adjustable phone minimum pulse and expanded the vibration test.']},
  {'date': '2026-10-26', 'time': '15:34 UTC', 'title': 'Driving feedback device detection', 'details': ['Vibration settings identify Backbone and likely steering wheels, report available rumble/phone output, and explain wheel torque limitations. Unsupported advertised rumble effects fall back to phone.']},
  {date:'2026-10-26',time:'14:37 UTC',title:'Driving vibration',details:['Live tire contacts drive road/off-road texture, suspension bumps, slip, ABS and impact feedback. Phone pulse timing provides light/heavy patterns; supported controllers use dual-motor rumble.','Added persistent controls and test pulses under Studio Options and the saved game Options screen, plus a Menu Editor action.','Feedback stops on pause, loading, countdown, results, hidden pages and focus loss. True steering-wheel torque needs a native device integration and is not emulated as rumble.']},
  {date:'2026-10-26',time:'05:05 UTC',title:'Prepare complete menu screens before reveal',details:['Splash and menu transitions wait for artwork and fonts instead of displaying buttons over an unloaded background. Garage screen changes retain their no-fade behavior.','Showroom loading fetches exterior assets together, warms car frames and excludes interior/gauge graphics: 17 to 7 files for the current four cars.','Removed synchronous menu file reads and unnecessary re-parsing of fresh or cached asset payloads.']},
  {date:'2026-10-26',time:'04:36 UTC',title:'Race startup handoff and menu rendering',details:['Keep asynchronous race preparation alive during travel fallback and expose actual startup validation errors.','Cache unchanged menu buttons at display resolution, refreshing for focus, disabled state, text, artwork and font changes; animations and editor changes remain live.']},
  {date:'2026-10-26',time:'00:21 UTC',title:'RPM arc fill and transparent tick cutouts',details:['Added needle, filled-arc and combined RPM meter styles, with configurable dark color/opacity above the current RPM.','Major and minor ticks can cut through the arc to reveal the background without erasing dashboard art or labels.','Added an RPM preview slider and preserved arc artwork alignment as the meter fills.']},
  {date:'2026-10-26',time:'00:02 UTC',title:'Visible RPM settings and car limit values',details:['Moved RPM customization to the top of Properties in both gauge editors and added visible car rev-limit/redline readouts.','Added rpm.max and rpm.redline template tokens and numeric instruments, plus a shortcut from non-dial RPM gauges to the customizable dial.']},
  {date:'2026-10-25',time:'23:57 UTC',title:'Configurable car-based tachometer faces',details:['RPM dials follow the car rev limiter and redline, with optional custom ranges.','Added safe/danger arc colors and artwork, major/minor tick intervals and styling, and independently styled interval-number fonts.','Added a live preview and expandable settings; artwork and embedded fonts persist with each gauge.']},
  {date:'2026-10-25',time:'23:41 UTC',title:'Circuit map start/finish line',details:['Circuit maps use a single yellow start/finish line across the route.','Added independent circuit marker artwork, shape, color and size in Map Properties.']},
  {date:'2026-10-25',time:'23:39 UTC',title:'Race completion gauges',details:['Added Completion % and automatic laps-or-percentage instruments.','Added race.completion and race.progress template placeholders, using live route progress and finish state.']},
  {date:'2026-10-25',time:'23:26 UTC',title:'Gauge text templates',details:['Added text templates such as Lap: ${lap.time}, with live formatted values and custom prefixes/suffixes.','Templates persist per interior/exterior gauge and support Undo.']},
  {date:'2026-10-25',time:'23:12 UTC',title:'Scroll-safe sliders and quick gauge geometry',details:['Added exact numeric entry to shared sliders and horizontal-only touch adjustment so vertical swipes can scroll.','Added X, Y, Width and Height controls to the main gauge panel.']},
  {date:'2026-10-25',time:'22:44 UTC',title:'Gauge placement and size sliders',details:['Added X/Y and width/height sliders with offscreen placement and oversized artwork support.','Dragging, nudging and saved layouts preserve transparent-border alignment.']},
  {date:'2026-10-25',time:'18:18 EDT',title:'Gauge draw order and longer car test track',details:['Added backward, forward, back and front ordering for interior/exterior gauges with Undo and save support. New gauges are decorations named new.','Extended the Car Editor default Studio Sprint to 7.4 km while retaining custom authored tracks.']},
  {date:'2026-10-25',time:'17:37 EDT',title:'Keep the race view during finish-to-menu loading',details:['Retained the paused driving view until progress storage and menu loading complete, preventing a flash of the overhead race editor.','Blocked repeated finish input during the handoff; failures keep results visible for retry.']},
  {date:'2026-10-25',time:'17:08 EDT',title:'Speed streak artwork and clearer speed FX preview',details:['Added streak opacity and artwork selection with full-screen overlay or repeated horizontal streak layouts.','Darkened edges now increase smoothly with speed instead of remaining fixed.','Added moving roadside trees to the live preview and strengthened peripheral motion blur without increasing its sample count.']},
  {date:'2026-10-25',time:'16:43 EDT',title:'Visible sun glare, lens flare and live FX sliders',details:['Moved lens flare after scene rendering and added adjustable sun-facing screen washout, preserving cockpit/HUD readability.','Lighting / FX now uses sliders with live values and a sticky animated preview, Face sun, direction scrubbing and test speed.','Corrected preset color application and kept preview settings separate from saved races.']},
  {date:'2026-10-25',time:'16:28 EDT',title:'Rotating skybox preview',details:['Skybox preview completes a smooth 360-degree turn every 20 seconds with a heading readout.','Preview uses draft sun/glow/flare settings without changing saved sky offsets or gameplay camera state.']},
  {date:'2026-10-25',time:'15:57 EDT',title:'Consolidate race lighting and FX under Skybox',details:['Removed standalone Sun/FX entries and lighting controls from Weather.','Skybox Apply/Cancel now commits or discards artwork and lighting together, with one Undo step.','Weather cannot overwrite lighting; terrain sun follows the skybox position instead of competing legacy values.']},
  {date:'2026-10-25',time:'15:54 EDT',title:'Choose saved fonts directly in gauge properties',details:['Replaced manual font-family entry with a Font dropdown listing uploaded fonts and system choices.','Font changes apply with the rest of the properties and support Cancel, save/load and Undo.']},
  {date:'2026-10-25',time:'15:43 EDT',title:'Race sky/speed FX and gauge text styling',details:['Added skybox sun placement, color, glow, flare and morning/noon/evening/night presets in Race FX.','Added adjustable peripheral motion blur, speed streaks, vignette and scene tint, keeping cockpit and gauges sharp.','Configured P1 evening glow to match the painted sun and P2 load test for a rainy night.','Gauge Properties now includes bold, italic, underline, font weight and independent text color.']},
  {date:'2026-10-25',time:'14:51 EDT',title:'Reusable Fonts library and gauge font preview',details:['Added Graphics → Font Editor and a Fonts project folder with font uploads, sample text and preview sizing.','Saved menu/car fonts are recovered into the library; gauge and menu properties can reuse them.','Gauge font selection waits for loading, survives preview layout refresh and shows the active filename with a reminder to save the car.']},
  {date:'2026-10-25',time:'14:16 EDT',title:'Correct heading-up map mirroring',details:['Car-north maps now use the vehicle right vector so roads and icons appear on the correct side in flat and GPS views.','Regression coverage checks all eight headings against the driving coordinate system; fixed-north views retain their existing axes.']},
  {date:'2026-10-25',time:'14:01 EDT',title:'Simpler expandable map properties',details:['Grouped background, drawing area, GPS, roads and each icon into expandable sections.','Added a background/drawing-area preview and clearer labels for the bezel versus screen opening.','Make background 10% bigger preserves the map placement; the border preset provides a quick starting inset.']},
  {date:'2026-10-25',time:'13:48 EDT',title:'Inset map screens, opacity and GPS views',details:['Map content has independent screen bounds inside background artwork and adjustable opacity.','Heading-up follows physical car direction; local GPS perspective adds tilt and player-position controls.','Perspective clips behind-camera geometry; settings persist independently for each car gauge layout.']},
  {date:'2026-10-25',time:'12:48 EDT',title:'Map artwork and local range in one properties window',details:['Map Properties puts viewable distance and background/player/car/start/finish artwork pickers first.','Artwork picker changes remain drafts until Apply; clear buttons restore built-in icons or the background color.']},
  {date:'2026-10-25',time:'12:29 EDT',title:'Custom map gauge views and markers',details:['Map gauges support whole-route fitting or a player-following local view with configurable range.','Player, other cars, start and finish have independent artwork, shape, color and size controls.','Route stroke/outline and map frame are configurable, with saved settings and prepared preview artwork.']},
  {date:'2026-10-25',time:'12:21 EDT',title:'Continue road artwork through junctions',details:['Junction aprons now draw the selected road texture rather than a plain surface.','Texture coordinates match adjoining road mouths and preserve repeat and filtering settings.','Verified all 346 saved P1 junction triangles receive textured geometry.']},
  {date:'2026-10-25',time:'10:37 EDT',title:'FX nudge controls, clean preview and 2× zoom',details:['Added a preview D-pad for precise placement nudges with Undo and mirrored-handle support.','Guides hides placement markers; 2× zoom enlarges the car while preserving tap and drag coordinates.','Copied RTG-001 Tail Light, Headlight and Reverse FX to CT-86, PZ-24 and BUSE-019, preserving other car settings.']},
  {date:'2026-10-25',time:'10:07 EDT',title:'Preserve detailed race startup failures',details:['Garage Drive now keeps the underlying preparation, car or garage error on the menu instead of replacing it with a generic Could not start race message.','Clear the previous failure on each new launch attempt.']},
  {date:'2026-10-24',time:'21:40 EDT',title:'Precise FX placement, diagonal testing and copy removal',details:['Properties accepts fractional tap/drag coordinates without step validation errors.','Unconfigured angles show a labeled unsaved sample during Test Effect; new placements inherit artwork and sizing.','Remove Copy deletes the selected placement while preserving other copies and angles, with Undo support.']},
  {date:'2026-10-24',time:'21:33 EDT',title:'Effects picker and explicit preview testing',details:['Effects opens selection, Add and Remove in one picker; list edits are applied together and can be cancelled.','Test Effect toggles trigger-independent preview of the selected effect without changing saved settings or race behavior.']},
  {date:'2026-10-24',time:'21:24 EDT',title:'Make FX placement available from the Art panel',details:['Fixed tap placement being disabled when the FX panel was entered without the body-art action.','Added a dashed car placement guide and on-preview instructions, including missing-artwork and preparing-preview messages.']},
  {date:'2026-10-24',time:'21:14 EDT',title:'Place repeated car FX directly on the preview',details:['FX now starts with Effect, Add, Remove and Properties, followed by the standard angle selectors. Artwork selection is inside Properties; removed Next, Preview and the angle-art button.','Tap the car to place repeated copies of one effect, select and drag placement handles, and remove individual or all angle placements in Properties.','Preserves legacy placement/mirroring, supports undo and save/load, and avoids rebuilding the preview while dragging.']},
  {date:'2026-10-24',time:'20:35 EDT',title:'Night defaults and rally headlights',details:['Night defaults to 0.05 brightness; changing day/night resets unchanged brightness to the corresponding default. Custom brightness remains adjustable.','Added paired car-mounted rally beams to the 3D world renderer, based on 900m at 1 lux and a 60-degree spread, with gradual intensity falloff.','Lights follow vehicle yaw, pitch and roll, illuminate terrain and scenery, and preserve the dark sky and readable gauges.']},
  {date:'2026-10-24',time:'18:48 EDT',title:'FX artwork visibility and Reverse trigger',details:['Removed per-angle Show flags: assigned artwork follows effect triggers, including old saves with hidden flags. Remove artwork to omit an angle.','Brake FX uses player pedal input directly; Reverse activates when reverse gear is selected, including at a stop.','Preserved RTG-001 artwork and transforms while removing its obsolete visibility flag.']},
  {date:'2026-10-24',time:'18:32 EDT',title:'RTG-001 brake-light visibility',details:['Enabled the saved rear brake-light view while preserving its artwork, placement, opacity and mirrored pair.','FX Properties now puts view visibility before trigger settings, and the angle button explicitly labels hidden views.','Verified brake lights appear while braking and clear on release; rear artwork stays restricted to its authored angle.']},
  {date:'2026-10-24',time:'14:06 EDT',title:'Per-car gauges, damage FX and race lighting',details:['Added independent Exterior Gauges and Interior Gauges workspaces with drag placement, artwork layers, dial/bar/numeric formats, embedded font uploads and individual damage icons.','Race Weather now includes temperature, day/night and brightness; gauges remain readable over dark scenes.','FX can react to configurable engine, transmission, suspension, body and tire damage ranges.']},

  {"date": "2026-10-24", "time": "13:30 EDT", "title": "Car FX with triggers and per-angle mirrored pairs", "details": ["Replaced the exterior Brakes artwork tab with an FX editor supporting named effects, artwork, add/remove, size, position, rotation, opacity and preview.", "Effects react to braking, acceleration, precipitation, cold weather, night or always, with independent artwork/visibility and optional mirrored pairs for all eight views.", "Preserves authored brake art, supports eight-frame imports and undo/redo, and prepares exact frames for live previews and races."]},
  {"date": "2026-10-24", "time": "04:38 EDT", "title": "Hide editor stop control in normal gameplay", "details": ["Races launched through normal Play no longer show the top pause-shaped return-to-editor button.", "Race, level and menu editor playtests retain their top control."]},
  {"date": "2026-10-24", "time": "04:22 EDT", "title": "Closer race zoom and fence node insertion", "details": ["Raised map zoom from 3x to 20x and expanded panning at high zoom.", "Select a fence, choose Insert Node, and tap a segment to split it. Artwork and path remain intact; undo/redo and save/load are supported."]},
  {"date": "2026-10-24", "time": "04:08 EDT", "title": "Faster race editor panning with dense fences", "details": ["Reuse road points and projection transforms within each editor redraw, refreshing them on the next frame.", "Draw authored fences as connected paths instead of thousands of separate collision panels; skip off-screen doodad icons.", "P1 CPU-only redraw benchmark improved from roughly 290 ms to 14 ms for typical warmed frames."]},
  {"date": "2026-10-24", "time": "03:54 EDT", "title": "Change existing fence artwork", "details": ["Paint \u2192 Fence \u2192 Art now updates the selected fence, including all repeated panels and its saved path definition.", "Replacement preserves the path and selection tool, supports undo/redo, and survives saving and subsequent node edits. Cancelling leaves the fence unchanged."]},
  {"date": "2026-10-23", "time": "23:16 EDT", "title": "Continuous race music and silent game exit", "details": ["GO no longer seeks or rewinds playing music, including tracks whose start marker is earlier than the cinematic intro.", "Quitting menus immediately stops audio, including tracks already fading out, and cancels pending playback."]},
  {"date": "2026-10-23", "time": "23:02 EDT", "title": "Fresh menu history after races", "details": ["Race menu destinations clear the previous navigation stack, so Back cannot revisit garage or tuning screens from before the race.", "Selected car and race completion variables remain intact."]},
  {"date": "2026-10-23", "time": "22:54 EDT", "title": "Stop menu music when loading a race", "details": ["Race loading explicitly fades out menu music and cancels pending song loads.", "Race preparation keeps updating music fades so MP3 playback reaches silence and is released."]},
  {"date": "2026-10-23", "time": "22:50 EDT", "title": "Loading bar without an outline", "details": ["Removed the saved loading bar outline and made new loading screens borderless by default. Set Outline width to 0 in Properties to hide any outline."]},
  {date:'2026-10-23',time:'22:47 EDT',title:'Menu music continuity and loading bar sizing',details:['Loading bar Properties expose width and height; the saved bar is 2.3 times wider and 1.5 times taller.','Screen music can play, continue, or fade to silence. Splash and world map have separate tracks; car selection is silent and garage music continues until loading.','Removed race intro skip controls and prompt.']},
  {date:'2026-10-23',time:'22:25 EDT',title:'Loading panel placement and distant terrain layering',details:['Moved Loading and its progress bar into the lower-right black panel of the custom loading artwork.','Terrain artwork now matches the base terrain depth instead of using road-like depth bias, preventing it from painting over distant roads and bridges.']},
  {date:'2026-10-23',time:'21:57 EDT',title:'Hide the cinematic-to-driving camera handoff',details:['Initialize the car render pose from its grounded physics chassis before the intro, removing the 40 cm camera lift on the first countdown step.','The intro holds at full black until a frame has been drawn, preventing slow frames from exposing the change in camera height and FOV.','The loading screen label is now simply Loading, above the progress bar.']},
  {date:'2026-10-23',time:'21:34 EDT',title:'Cinematic sky coverage, music and loading fades',details:['Sky artwork follows cinematic pitch and extends to the display edges; rear shots keep the same camera height.','Radio fades in with the intro and aligns configured start markers to GO. Unmarked songs continue without seeking or restarting.','Loading content waits for a fully black outgoing frame; the Radio Editor can explicitly disable the start drop.']},
  {date:'2026-10-23',time:'17:10 EDT',title:'Pre-race cinematic car showcase',details:['Three moving exterior angles introduce the selected car after loading, before the countdown.','Tap, A or Enter skips; a short fade restores your driving camera. Physics, AI and the race music cue wait for the intro to finish.']},
  {date:'2026-10-23',time:'16:39 EDT',title:'Loading fades and race texture warmup',details:['Removed the loading Cancel button, moved the rotating car to the right and lowered the progress bar.','Fade out/in transitions affect the display only. The race renders behind loading for at least one second and three frames, with a bounded extra wait for deferred artwork.','The race countdown and driving simulation stay held until the loading-to-race fade finishes.']},
  {date:'2026-10-23',time:'15:24 EDT',title:'Editable race loading inside the handheld display',details:['Race loading keeps the virtual gamepad shell visible and draws inside its display. Physical controllers retain the full-screen layout.','The saved Game Menu includes a Race Loading screen using the splash artwork, a movable progress bar and a small rotating selected car. Screens can create or designate loading layouts.','Random-fact widgets support one fact per line in Properties, choose once per load and remain blank until facts are supplied. Cancellation remains available during loading.']},
  {date:'2026-10-23',time:'14:32 EDT',title:'P2 scenery stress test and fence performance',details:['P2 now has 1,898 tree/factory doodads and six perimeter fences containing 7,698 terrain-following panels. Generated solid placements stay clear of roads.','Running races cache scenery definitions and scene signatures, share artwork lookups, and spatially split fence meshes for camera culling. Solid fences no longer enter the legacy scenery trigger scan.','Road-edge intersection clearance uses a spatial index while retaining the exact collision test. Local CPU scenery checks fell from about 51 ms to 0.9 ms; broader 11-car physics remains a performance limitation.']},
  {date:'2026-10-23',time:'13:56 EDT',title:'Unified Paint tools, explicit fence nodes and terrain decals',details:['Paint combines Doodad, Fence, Decal, Tile and Billboard. The hotbar has category, tool and Art controls instead of a separate Draw Fence button.','Fence Add Node creates one point per click; Select moves points and Remove Node deletes them. Pointer movement no longer adds dense nodes.','Decals now follow terrain height throughout their footprint and render with depth testing, rather than as a flat screen overlay.']},
  {date:'2026-10-23',time:'13:24 EDT',title:'Continuous editable fence paths',details:['Tap successive points to extend fences around corners, drag nodes to reshape them, and choose New Fence to start a separate path. Older saved fences can also be edited.','Texture repeats by distance along the path. Short spans follow terrain elevation, while each fence is batched into one WebGL mesh to reduce draw calls.']},
  {date:'2026-10-23',time:'11:55 EDT',title:'Make fence drawing visible in Doodad tools',details:['Doodad mode now has a direct Draw Fence hotbar button. Select a doodad, tap Draw Fence and drag a line; no pre-existing Fence flag is required.','Drawn lines remain solid, repeating fences without changing the source doodad file.']},
  {date:'2026-10-23',time:'11:42 EDT',title:'Ground plane textures and drawn fences',details:['Race Settings can choose repeating default ground artwork; explicitly painted tiles and surfaces take priority.','Doodad Art has a Fence toggle and repeating roadside preview. Race Editor Draw Fence creates solid upright panels following a dragged path, with grouped movement, rotation, deletion and Undo.']},
  {date:'2026-10-23',time:'09:42 EDT',title:'Fix remaining P1 browser startup overflow',details:['Tile enumeration and projected-tile rendering no longer pass every painted cell as a separate function argument.','Saved P1 passes browser startup in desktop and portrait touch: travel-loading worker, artwork transfer, rendered frame and more than two seconds of simulation.']},
  {date:'2026-10-23',time:'09:00 EDT',title:'Fix P1 startup after extensive tile painting',details:['Large painted terrain meshes no longer exceed JavaScript function argument limits while combining road and terrain geometry.','Verified the saved P1 prepares its 130,606-vertex world, starts a race session and runs a physics update without changing its tiles.']},
  {date:'2026-10-23',time:'08:56 EDT',title:'Fix editor input freezing after saves',details:['Hidden save notices were still counted as open dialogs, blocking canvas input in Race and Pixel Editor.','Save notifications are now explicitly non-blocking and removed when dismissed; actual file dialogs continue to block input while open.']},
  {date:'2026-10-23',time:'08:54 EDT',title:'Keep race save errors readable',details:['Race save errors now stay visible until Dismiss or a new save attempt, with wrapping and scrolling for long messages.','Older overlay timers cannot dismiss a persistent error.']},
  {date:'2026-10-23',time:'08:42 EDT',title:'Visible race save feedback',details:['Race Save and Save As now show the same Saving / Saved overlay as Pixel Editor, including a readable minimum duration and server-confirmed success.','Serialization and server failures show Save failed instead of a success message.']},
  {date:'2026-10-23',time:'08:40 EDT',title:'Reliable race hotbar Sprite selection',details:['Fixed switching from Doodad to Sprite: the mode picker now changes the paint type instead of retaining Doodad.','Opening the mode drawer while moving a doodad no longer silently changes the tool to ground painting.']},
  {date:'2026-10-23',time:'08:37 EDT',title:'Drag to rotate race doodads',details:['Selected doodads now have a circular handle on the map. Drag it with a finger or mouse to rotate without entering numbers.','The handle has a generous touch target, follows the map orientation, preserves placement, and records one Undo step per drag.']},
  {date:'2026-10-23',time:'01:04 EDT',title:'Doodad rotation and race save protection',details:['Select a placed doodad with Select / Move, then use Rotation to set its facing in degrees. The map shows a facing marker; rotation saves and supports Undo.','Race Save waits for server confirmation and reports failed persistence. Late server responses no longer overwrite newer cached changes.','Opening races derived from Studio Sprint preserves authored hazards instead of clearing them.']},
  {date:'2026-10-23',time:'00:48 EDT',title:'P2 endurance map and race query optimizations',details:['Added p2loadtest: a 15.7 km mixed street/rally loop using P1 artwork and road width, with junctions, a tunnel, a flyover and 11 AI cars.','Indexed network projection and cached route costs reduce repeated road searches. Matching dry surface profiles share exact temperature-history initialization; old dry cells skip repeated constant-weather work while preserving per-step quantization.','Terrain collision-edge caches retain only 128 recently visited areas per car instead of growing throughout a race. Full-lap CPU testing verified all 158 route sections with 11 AI; this is not a phone/GPU FPS measurement, and AI/checkpoint costs still need work.']},
  {date:'2026-10-22',time:'16:16 EDT',title:'World map node designer',details:['Tap and drag map nodes; add race nodes and junctions, connect endpoints, and delete nodes or lines with Undo/Redo. Existing bottom drawers expose map tools without replacing the editing canvas.','Configure selected/unselected/disabled icons, state colors and brightness, connection line styles, and ring/text/artwork cursors. Junctions never launch races; disabled races remain blocked.','Legacy automatic maps retain their routes. Authored nodes, connections and styles persist with the menu.']},
  {date:'2026-10-22',time:'16:03 EDT',title:'Fit complete world-map descriptions',details:['Restored the lower-right description bounds and fitted the complete text before typewriter reveal instead of truncating it.','Verified the full first-route sentence with the uploaded font at portrait and desktop viewport sizes.']},
  {date:'2026-10-22',time:'15:58 EDT',title:'World-map description typewriter',details:['Race descriptions now support the shared Typewriter animation and restart when the displayed description changes.','Applied the same speed and punctuation pauses as Tuning/Upgrades to the saved world map; wrapping stays stable while letters appear.']},
  {date:'2026-10-22',time:'14:49 EDT',title:'Steering wheel screen placement',details:['Interior sliders now distinguish Width/Height from Position X/Y.','Placed all four steering-wheel hubs one-third across and at the bottom of the first-person viewport, leaving the upper half visible.']},
  {date:'2026-10-22',time:'14:45 EDT',title:'Steering wheel hub and cockpit sizing',details:['Interior → Steering Wheel → Center sets the rotation hub in source-image pixels, saved per car and applied immediately in preview.','Corrected the shared wheel hub for all four cars, reduced wheel width and height by half, and lowered dashboards by 7 percent of the viewport.']},
  {date:'2026-10-22',time:'14:37 EDT',title:'First-person interior artwork overrides',details:['Interior artwork now loads into prepared frames and immediately updates the preview car, including clearing and resetting overrides.','Dashboards and steering wheels preserve image proportions. Assigned matching dashboards to RTG-001, CT-86, PZ-24 and BUSE-019, with one shared steering wheel fitted to each dashboard.']},
  {date:'2026-10-22',time:'13:14 EDT',title:'Road and margin ribbon textures',details:['Choose saved road and margin artwork under Race Settings → Road Textures, with independent repeat lengths in meters. Artwork stretches across each strip and repeats along the road so center lines follow bends.','Preserves elevated road geometry, continues ordinary network joins, and offers a built-in lane-marking toggle. Settings save with the race; multi-way intersections retain their base surface.']},
  {date:'2026-10-22',time:'12:59 EDT',title:'First-person skybox scale',details:['Separated rollover coverage from viewport sizing so the first-person sky retains third-person artwork scale and yaw scroll speed while following car tilt.']},
  {date:'2026-10-22',time:'12:49 EDT',title:'First-person body-following camera',details:['Attached the first-person eye and view to the interpolated chassis orientation, including banked turns, pitches and upside-down rollovers.','Head look stays relative to the cabin; removed upright horizon correction in first person and rotated the sky with the view.']},
  {date:'2026-10-21',time:'15:28 EDT',title:'Restore network road markings',details:['Network tracks now draw dashed white center lines, left/right apron artwork strips and roadside markers along each branch. Narrow starter roads show dashes by default.','Verified saved p1 generates white dashes, right-side apron strips and marker geometry without changing its layout or artwork settings.']},
  {date:'2026-10-21',time:'15:04 EDT',title:'Drag-box race selection',details:['Drag in Multi mode to add nodes and crossing edges with a visible live selection rectangle. Dragging can start on a node or road; tapping still toggles individual selection.','Box selection preserves the existing group, leaves geometry unchanged and supports either drag direction.']},
  {date:'2026-10-21',time:'13:23 EDT',title:'Race track group editing',details:['Multi-select any number of nodes and edges, then translate, scale, rotate, widen or change their surface together. Select All and Clear Selection are available in Track/Add.','Selected groups can be dragged after Done. Curves stay connected and edits support one-step Undo/Redo and saved race geometry.']},
  {date:'2026-10-21',time:'08:50 EDT',title:'Menu and radio MP3 / MIDI music',details:['Added per-screen music selection, MP3/MIDI upload, volume, fades, looping and start position to Menu Editor.','Radio can select saved MP3/MIDI tracks. Existing radio audio now appears in Project Browser Music with shared upload, preview and file management.','Fixed runtime timing for newer 24-tick MIDI songs and kept radio MIDI audible on an independent bus.']},
  {date:'2026-10-20',time:'23:50 EDT',title:'Correct garage scenery and car placement',details:['Restored original splash artwork. Providence sits behind a fixed garage image layer; Garage background rules change the outside scenery.','Enlarged the garage car 1.5×, moved it slightly right of center and down half its previous height.']},
  {date:'2026-10-20',time:'23:25 EDT',title:'Progress-based menu backgrounds',details:['Screens → Background Rules switches artwork by last completed race or chapter, with priority and a normal-background fallback. Race menu destinations expose Chapter, and completion persists lastCompletedRace.','Assigned providenceSplashBackground to Splash, preserving snow, and fixed garage artwork to Garage.']},
  {date:'2026-10-20',time:'20:16 EDT',title:'Menu snow and rain FX',details:['Added Screens → Screen FX with weather selection, intensity and wind. Snow and rain share the level/cutscene weather renderer, behind menu text.','Enabled Snow on the saved splash screen. Particle counts and catch-up work are bounded, and paused preview time freezes the effect.']},
  {date:'2026-10-20',time:'19:42 EDT',title:'Avoid reparsing car showroom artwork',details:['Sprite loading now checks rendered frame caches before parsing large saved graphics, preventing the four car bodies and shared tire sheet from repeatedly evicting and reparsing one another.','Artwork replacement still invalidates cached frames, including saves with unchanged timestamps. Actual-artwork warm lookup benchmark: 15 lookups fell from about 3992 ms and 15 parses to 0.1 ms and zero parses; initial downloads and decoding still apply.']},
  {date:'2026-10-20',time:'19:37 EDT',title:'More readable splash menu text',details:['Increased Game Start and Option Mode font size from 26 to 32 and black border size from 1.5 to 2.','Layout & Style exposes Font size, Text border size and Text border color for each menu item.']},
  {date:'2026-10-20',time:'19:34 EDT',title:'Black outline for the uploaded menu font',details:['Applied a black outline to Game Menu items using LastOnTheGrid_Pixel.ttf, preserving the uploaded font file.','Layout & Style exposes outline thickness and color; zero disables it. Outlined text supports gradient fills, descriptions and garage widgets.']},
  {date:'2026-10-20',time:'19:23 EDT',title:'Direct TTF uploads in Menu Editor',details:['Added Upload Menu Font under Screens and Upload Item Font under Properties. Both open the device font picker directly and embed validated fonts in menu saves.','Fixed the Default Font dialog missing its file-picker callback. Uploads support cancellation and Undo/Redo.']},
  {date:'2026-10-20',time:'19:19 EDT',title:'Menu font tints and gradients',details:['Layout & Style now offers solid tint, two-color and three-color text gradients with color pickers and vertical/horizontal direction. Blue–white–blue is the default three-color gradient.','Font selection and uploaded fonts remain available per item or through Screens → Menu Default Font. Verified gradient rendering at portrait and desktop sizes and save/undo behavior.']},
  {date:'2026-10-20',time:'15:03 EDT',title:'Saved tire catalog in the garage shop',details:['Added Stock and Street templates, renamed Dirt to Rally, and specialized Tarmac for dry racing with faster wear and less wet grip.','Created saved Stock, Street, Tarmac, Rally, Offroad, Rain, Drift and Snow tires with Offroad artwork and matching purchasable shop items. Existing owned Rally tires reference the saved Rally definition.','The item catalog refreshes saved shop entries on opening. Purchased tire sets appear in Tune → Tire type.']},
  {date:'2026-10-20',time:'14:52 EDT',title:'Refresh saved tires in the picker',details:['Car and Tire Editor tire pickers refresh the server tire index when opened, so newly saved tires appear without restarting.','Refresh preserves the current selection; cached tires remain available offline. Verified Dirt, Offroad and Tarmac in the server index.']},
  {date:'2026-10-20',time:'14:26 EDT',title:'Preserve canvas dimensions during tire import',details:['Corrected opacity cleanup losing ImageData width and height because canvas dimensions are inherited getters.','Verified the saved tarmac sheet through native canvas readback, eight-frame separation, tire fitting, assignment and document round-trip.']},
  {date:'2026-10-20',time:'14:21 EDT',title:'Import nearly opaque tire artwork',details:['Fixed the tarmac sheet import: its eight frames separated correctly, but alpha 252–253 interiors failed the fully opaque tire fitting step.','Tire imports make alpha 250–254 pixels solid on a copy before fitting the tread and wheel. Transparent gaps and the original artwork stay unchanged.']},
  {date:'2026-10-20',time:'12:15 EDT',title:'Terrain colors and tile artwork priority',details:['Grass stays green and painted dirt stays brown when textures are enabled without artwork.','Tile artwork overlays only its painted cells; transparent pixels reveal the terrain color. Large network tracks preserve five-meter paint boundaries.']},
  {date:'2026-10-20',time:'10:48 EDT',title:'Direct track editing and node types',details:['Tap nodes to select, drag to move, and tap empty ground to extend the selected node without changing tools. The map stays still after edits; dragging and extending each create one Undo step.','Edit a node as Normal, Y, T or Four-way while preserving authored roads. Junction types survive save/load.','Select 2 highlights a pair on touch; Join merges and reconnects them, while Connect adds a road between them. Desktop Shift-selection is also supported.']},
  {date:'2026-10-20',time:'08:36 EDT',title:'Playtest start-only tracks',details:['Fixed Playtest on the new default track: missing Finish now means free driving, with spawn direction and route samples taken from a reachable road.','No finish marker is added and passing the road end does not finish the race. Invalid road or marker configurations report an error before session startup.']},
  {date:'2026-10-20',time:'08:29 EDT',title:'Simple new races and grouped Track tools',details:['New races start with a flat straight and a Start marker, without a Finish marker. Saved the previous branching course as Demo Track.','Portrait Track stays a mode picker. The Add drawer includes Select, Connect / extend and Delete selection, with Undo support. Finish can be left as None.']},
  {date:'2026-10-20',time:'08:12 EDT',title:'Stable portrait menu fades',details:['Fixed high-DPI snapshot cropping so the simulated gamepad does not slide into portrait menu fades.','Game Start fades the outgoing screen before preparing or rendering the next menu; a black frame covers destination setup before fading in.']},
  {date:'2026-10-20',time:'08:01 EDT',title:'Fade between menu screens',details:['Menu navigation and Back now fade out to black and fade in the next screen over 0.3 seconds, including Menu Editor previews.','Transitions briefly block selection input to prevent double activation; preview exit stays available.']},
  {date:'2026-10-20',time:'02:10 EDT',title:'MP3 volume controls and quieter music default',details:['MP3 radio and Radio Editor previews now apply master and music volume together, including before playback starts, during race fades, and when tracks change. Music sliders update both players immediately.','Music defaults to 40%; existing saved choices are preserved and loaded at startup, including when entering editors directly.']},
  {date:'2026-10-20',time:'01:56 EDT',title:'Upgrade grid and race scaling',details:['Upgrade screens now use four columns and two rows for categories, slots and parts, with controller row navigation, touch cards, paging and Exit. Updated the saved Game Menu.','Race Editor File → Scale Race resizes the layout by percentage, with optional road/scenery sizes and elevations. Painted terrain is resampled and the whole change supports Undo/Redo, including worker-loaded terrain. Save keeps the resized race.']},
  {date:'2026-10-19',time:'23:32 EDT',title:'In-game category tuning and controller sliders',details:['Adjust Tuning now has eight categories in a 4×2 grid, visible grey part locks, and an Exit button. Tire pressure is always available; tire type switches between stock and owned compatible tires.','A selects a setting, left/right fine-tunes it, holding accelerates, A saves and B cancels. No number-entry dialogs. Settings persist with game progress and reach subsequent races.','The Menu Editor Garage Tuner widget and the saved Game Menu use the new controls; previews remain isolated.']},
  {date:'2026-10-19',time:'23:18 EDT',title:'Race descriptions and transparent splash controls',details:['World Map keeps its nodes and connections while dropping the frame, heading, bottom name and Back button. Its lower-right panel displays the selected race description.','Race Editor File → Race Description edits the saved text. Menu Editor supports a Race Description widget and transparent control backgrounds.','Moved Game Start and Option Mode higher and removed their black fills in the saved Game Menu.']},
  {date:'2026-10-19',time:'23:12 EDT',title:'Splash and world-map artwork',details:['Saved Game Menu uses the new garage scene as the splash background and map artwork as the World Map background.','Removed the three green land ovals while preserving race nodes, connections and navigation. Game Menu is selected for Main Play.']},
  {date:'2026-10-19',time:'23:08 EDT',title:'SNES-style cheat codes in Options',details:['Added an editable A–Z Code Entry widget with controller, keyboard and touch input.','NOLOVE adds $1,000,000; LONELY unlocks upgrades and equips the best compatible parts; IGNORE prevents damage. Effects save with progress, while menu previews stay isolated.']},
  {date:'2026-10-19',time:'22:38 EDT',title:'Choose a car again when starting a new game',details:['Game Start opens a fresh car selection, while the confirmed car remains locked during that game.','Confirmation clears pre-game back history. The Menu Editor exposes Start new game as a configurable action, and failed confirmation saves preserve the previous car.']},
  {date:'2026-10-19',time:'21:52 EDT',title:'Menu default fonts and improved text spacing',details:['Added Menu Default Font under Screens, supporting installed families and uploaded font files with per-item overrides.','Moved selection cursors next to button text and expanded the car-description area for another line.']},
  {date:'2026-10-19',time:'21:49 EDT',title:'Story descriptions for the four cars',details:['Renamed TL-86 to CT-86 and updated CT-86, RTG-001, PZ-24 and BUSE-019 with their supplied Robtergeist descriptions.','Car selection displays the saved description of the highlighted car.']},
  {date:'2026-10-19',time:'20:20 EDT',title:'Permanent car choice and stock tire-pressure tuning',details:['Confirming a car saves it for the whole game and prevents returning to car selection; editor previews remain independent.','Garage and Tuning have black backgrounds. All four tire pressures can be tuned, saved and reset without installing upgrades.']},
  {date:'2026-10-19',time:'20:11 EDT',title:'Choose a race before entering the garage',details:['Car Select now opens World Map; selecting an unlocked race opens Garage, where Play starts that race with the selected car.','All nine saved races and built-in/new race templates return to World Map on completion. Tune, Upgrade and back navigation preserve the selections.']},
  {date:'2026-10-19',time:'17:50 EDT',title:'Black option menus with custom fonts and cursors',details:['Splash, Options and Input Mapping use black backgrounds and controls with a > selection cursor.','Per-item Layout & Style supports font families, uploaded fonts, cursor text, project cursor artwork and uploaded cursor images. Uploaded assets stay with menu saves and exports.']},
  {date:'2026-10-19',time:'17:05 EDT',title:'Menu selection indicator styles',details:['Layout & Style now offers Cursor, Border, and Disabled for selected menu elements. Cursor draws a small triangle at the left edge; Disabled hides the indicator without disabling the control.','Existing border preferences are preserved, and editor selection handles remain visible in every mode.']},
  {date:'2026-10-19',time:'16:00 EDT',title:'Black splash and faster borderless car selection',details:['Splash and car selection now use solid black backgrounds. The selected showroom car enlarges to 125% in 0.18 seconds and rotates twice as fast.','Menu elements have a Selection border toggle in Layout & Style. Showroom borders default off; editor selection outlines remain available for moving and resizing.']},
  {date:'2026-10-19',time:'14:52 EDT',title:'Radio track highlight and skip controls',details:['The playing song gets a green outline and Playing label; the list follows automatic and manual song changes.','Previous and next song buttons flank the top Play/Pause control in every layout. Previous selects the preceding song; restart remains available in the transport menu.']},
  {date:'2026-10-19',time:'13:13 EDT',title:'Keep Radio Editor playback awake',details:['Playback → Keep Screen Awake prevents automatic screen sleep during preview playback on supported browsers. It defaults on, releases on pause or exit, and reacquires when returning to Studio.','The option reports unavailable or device-released locks. Browser audio interruptions now update the radio’s playback state. Manual phone locking is still controlled by the device.']},
  {date:'2026-10-18',time:'18:13 EDT',title:'Stronger service braking',details:['Default brake torque now has headroom for forward weight transfer, improving full-pedal stops while preserving tire grip and ABS limits.','The authoritative simulation now respects each car’s configured brake-force value instead of replacing it with a mass-based value. Touch and physical gamepad brakes use the same vehicle physics.']},
  {date:'2026-10-18',time:'17:48 EDT',title:'Quicker touch steering and braking',details:['The simulated racing D-pad uses the controller steering response instead of accumulating keyboard steering, making direction changes quicker.','Touch braking applies and releases on the next input update without a digital pedal ramp.']},
  {date:'2026-10-18',time:'17:18 EDT',title:'Car descriptions',details:['Car Editor File → Car Description saves a short description with each car.','The default car-selection screen shows the highlighted car description instead of specifications and the HP/torque graph. Car Description is also available as a Menu Editor widget.']},
  {date:'2026-10-18',time:'13:18 EDT',title:'World map progression and race completion',details:['Selectable map nodes show locked and completed states; Properties configures race destinations, positions and unlock variables.','Race completion and level triggers can set saved menu variables and open a menu screen. All nine saved races now return to Garage.','The car selector omits its heading and instruction counter; keyboard and gamepad regression coverage checks live specifications.']},
  {date:'2026-10-18',time:'12:59 EDT',title:'Highlighted car specifications',details:['The Menu Editor resolves the same highlighted car for the showroom, specifications and power curve, including the initial selection.','Class and performance points use the effective car tuning shown by the horsepower and torque display.']},
  {date:'2026-10-18',time:'11:52 EDT',title:'Dedicated garage destinations',details:['Garage has three buttons: Play opens World Map, Tune opens Tuning, and Upgrade opens the parts browser.','Each destination is an editable menu screen and retains the chosen car when returning.']},
  {date:'2026-10-18',time:'11:44 EDT',title:'Game Start and Option Mode',details:['The default splash offers Game Start and Option Mode, with Game Start selected initially.','Difficulty now lives in Settings alongside the audio, display and control options.']},
  {date:'2026-10-18',time:'11:09 EDT',title:'Faster car selection and splash options',details:['Car listing no longer reparses unrelated artwork or music during animated menu frames. Unchanged file metadata is reused.','Difficulty and Settings are on the default splash screen; confirming a focused option activates it instead of starting the game.']},
  {date:'2026-10-17',time:'19:00 EDT',title:'Tunnel cameras and race sprite tools',details:['Chase cameras follow tunnel floors, stay below ceilings and retract at bends. First-person view stays with the driver heading through spins.','The Sprite chooser works in every layout, and branching tracks display placed sprites, decals and triggers.']},
  {date:'2026-10-17',time:'18:40 EDT',title:'Faster race tile painting',details:['Tile-map redraws calculate route coordinates and the viewport transform once, and reuse artwork and palettes within the frame instead of repeating that work for every cell.']},
  {date:'2026-10-17',time:'18:15 EDT',title:'Feature course and complete race minimap',details:['File → New creates Branching Valley with Y/T/four-way junctions, a bridge, tunnel, shallow ford and gentle editable terrain. Every lane-count choice uses the example.','The racing minimap shows every branch, distinguishes bridges and tunnels, shows water and separate start/finish markers, and uses physical car positions.']},
  {date:'2026-10-17',time:'15:26 EDT',title:'Render layered roads at their authored heights',details:['Bridge, tunnel, road and water meshes retain their physical heights instead of snapping to the highest terrain surface. Camera terrain checks also respect the current road level.']},
  {date:'2026-10-17',time:'15:12 EDT',title:'Branching race starts and rendering',details:['Rolling starts retain the start-line crossing during countdown so the race can finish after GO.','Enabling branching routes selects the layered 3D renderer, including when converting a race previously using the software renderer.']},
  {date:'2026-10-17',time:'15:08 EDT',title:'Keep race recovery on the selected branch',details:['Track-center resets preserve the current branch and deck height, including bridges crossing above tunnels. Physics recovery searches for supported positions on that same branch.']},
  {date:'2026-10-17',time:'14:40 EDT',title:'Branching race routes and water',details:['Track → Branching Routes adds editable Y/T/four-way junctions, alternate paths, explicit rejoining, and separate start/finish markers. Portrait Track mode includes a Routes drawer.','Route properties add bridges and tunnels at authored metre heights. Water levels add shallow-water drag and engine flooding damage.']},
  {date:'2026-10-17',time:'11:26 EDT',title:'Garage showroom and editable upgrade menus',details:['Car selection shows up to four cars in a garage view, enlarges and rotates the highlighted car, dims parked cars, and opens the garage on confirmation.','Menu Editor adds Car Showroom and Garage Parts Browser widgets, On Select / On Confirm actions, and reusable screen templates. Garage parts drill down by section, slot and tier; buying and installing is atomic.','Car Editor Drivetrain → Installable Upgrades defaults to all slots. Item Editor defines sections, tiers, prices and per-car compatibility.']},
  {date:'2026-10-17',time:'01:56 EDT',title:'Prevent automatic gear hunting',details:['Upshifts require transmission shaft speed as well as engine RPM, preventing converter flare from fighting kickdown between third and fourth. Automatic shifts respect the drivetrain recovery interval.']},
  {date:'2026-10-16',time:'23:56 EDT',title:'Automatic kickdown and smoother controller steering',details:['Automatic transmissions respond to throttle demand with safe downshifts and RPM headroom to avoid immediate upshifts.','Gamepad steering ramps continuously out of a smaller deadzone, with stronger mid-stick response and smooth speed-dependent limits.']},
  {date:'2026-10-16',time:'18:02 EDT',title:'Hidden sports-car presets',details:['Car Editor File → Load Preset offers AWD Sports Car, RWD Sports Car, and FWD Sports Car as independent unsaved copies. First Save opens Save As.','System preset files stay outside the project manifest and vehicle selections. Opening cars no longer seeds stock files; existing saved cars remain untouched.']},
  {date:'2026-10-16',time:'16:19 EDT',title:'Uphill automatic shifts and physical tire feedback',details:['Automatic downshifts account for wheel shaft speed so converter revs cannot hold the car in a tall gear after stopping uphill.','Tire sound and surface effects use physical wheel slip, including stationary burnouts. Worker snapshots preserve loaded-tire slip speed.']},
  {date:'2026-10-16',time:'14:07 EDT',title:'Radio seek bar and race-drop markers',details:['The Radio Editor has a top music progress bar with drag-to-seek, elapsed/total time, and start/end markers.','Set Race Start and Set Race End save the current playback position without interrupting the song. Playback also offers five-second seek steps.']},
  {date:'2026-10-16',time:'14:01 EDT',title:'Random radio starts and car sound tuning',details:['Radio starts with a random eligible song. Countdown music runs continuously instead of repeatedly seeking the MP3 decoder.','Engine loops use cleaner combustion harmonics. Car Editor Drivetrain → Backfire & Turbo configures lift-off backfire tone, duration and volume, turbo whistle and release whoosh; settings save with each car.']},
  {date:'2026-10-16',time:'13:35 EDT',title:'Race music drops and results',details:['Radio tracks have editable race-start and finish/chorus cue times, playhead markers and transition previews. Races automatically play eligible radio songs, fading in so the start drop lands on GO.','Race Results holds the finish time and Continue action while music fades out and hits the configured chorus. Continue keeps the existing race/level/return behavior.']},
  {date:'2026-10-16',time:'13:12 EDT',title:'Race radio settings and station selection',details:['Settings → Radio now opens On/Off and station checkboxes with OK/Cancel. All stations are selected by default.','Station choices save with each race, support undo/redo, and filter its playback and pause menu without altering global radio preferences.']},
  {date:'2026-10-16',time:'10:29 EDT',title:'Radio transport and repeat controls',details:['Radio Editor advances to the next song and follows the playing selection. Repeat can be Off, All, or Song.','Tap Play/Pause or hold it for the shared transport popup: previous, rewind, next, stop and repeat. Playback menu provides the same commands.']},
  {date:'2026-10-15',time:'23:59 EDT',title:'Item-defined car parts and player garage',details:['Create upgrade parts, prices, compatibility, torque changes and tuning permissions in the Item Editor. Buy, find, install and remove owned parts without changing saved stock cars.','Build a garage with Menu Editor widgets or add the Garage Screen template. Installed parts and tuning apply to race cars; menu preview uses temporary inventory.']},
  {date:'2026-10-15',time:'18:59 EDT',title:'Animated 3D item graphics',details:['Items can select a saved 3D model and named animation, with correct level and race rendering. Actors can change a model animation directly.','Multiple animations remain together in one 3D object; creating a new animation now resets its timeline and pose.']},
  {date:'2026-10-15',time:'14:15 EDT',title:'Inventory bags and usable items',details:['Music tracks now live in the Radio inventory bag, including existing unlocks.','Item effects use compact forms, named content choices and Player / Allies / Opponents recipients. Collect, Use and Projectile hits support stored items, nitro boosts and slowing shots.']},
  {date:'2026-10-15',time:'13:41 EDT',title:'Item Editor and persistent pickups',details:['Game → Item Editor creates saved artwork and ordered pickup effects for health, armor, keys, weapons, abilities, inventory, devices, unlocks and player modifiers. Built-in pickups now use editable JSON definitions.','Place item sprites in levels or paint collectible doodads in races. Mix tapes use a radio-track effect, and existing mix tapes can be imported. Item grants survive reloading.']},
  {date:'2026-10-13',time:'21:41 EDT',title:'Full menu playtests with top play and pause controls',details:['Preview now launches actual races and levels, including movie and race-finish chains. Returning from playtest preserves the unsaved menu and restores the original world.','Added top Play in every editor layout and Pause/Resume during menu playback. Race and level playtests retain their normal controls.']},
  {date:'2026-10-13',time:'21:18 EDT',title:'Inspect menu forms before editing',details:['Property forms open with focus on their heading instead of selecting the first input, keeping the mobile keyboard closed until a field is selected. Menu Save As also waits for a tap on the filename.']},
  {date:'2026-10-13',time:'21:10 EDT',title:'Menu playtest controls, default backgrounds and navigation order',details:['Menu preview shares portrait/landscape handheld controls with level and race playtests, supports physical controllers and desktop, and restores authoring on exit.','Screens can inherit a menu-wide background color, artwork and effect. Interactive widgets have saved navigation order, including reverse Tab.']},
  {
    date: '2026-10-13', time: '18:45 EDT',
    title: 'Menu color pickers and widescreen canvas',
    details: ['Shape Properties and Layout & Style now edit the same fill and outline colors with color pickers. Other menu color fields use pickers too.', 'The authoring canvas and preview fit a centered 16:9 frame in portrait, landscape, desktop and gamepad layouts.']
  },
  {
    date: '2026-10-13', time: '18:25 EDT',
    title: 'Compact Send and Clip drawers in the Menu Editor',
    details: ['The bottom hotbar now has +, Clip, Send and Properties, in that order. Send groups the four ordering actions; Clip groups Copy, Cut, Paste and Delete. Layers and Screens are accessed through the main menus.']
  },
  {
    date: '2026-10-13', time: '18:00 EDT',
    title: 'Menu shapes, containers, hotbar controls and centered car rotation',
    details: ['Renamed widget Setup to Properties and added Copy, Cut, Paste and Delete to the bottom hotbar, wrapping into rows on narrow screens.', 'Added filled/outlined shapes, containers for moving and resizing widget groups, and four bottom-hotbar layer-order commands.', 'Car rotators center visible sprite artwork and orbit the actual bounds of 3D cars while preserving authored body and wheel alignment.']
  },
  {
    date: '2026-10-13',
    time: '17:10 EDT',
    title: 'Bottom menu hotbar and current-screen preview',
    details: ['Moved the Menu Editor hotbar below the canvas. Widget, Layers and Screens now open in-editor dropdowns; picking a widget adds it immediately, with Setup available afterward.', 'Preview opens the current screen including unsaved edits. Play From Start is separate, and Animation offers named effects and speed/repeat controls instead of raw keyframe commands.']
  },
  {
    date: '2026-10-13',
    time: '16:40 EDT',
    title: 'Menus launch races; races control progression',
    details: ['Removed the separate Start Grand Prix action and menu schedule editor. Start Race loads one saved race, and that race’s configured completion destination controls subsequent races or levels.', 'Menu selections and the selected car persist through chained races, and return-to-origin brings the player back to the menu.']
  },
  {
    date: '2026-10-13',
    time: '16:25 EDT',
    title: 'Menu widget designer and synchronized sprite wheels',
    details: [
      'Menu Editor now exposes Add Widget, Setup, Layers and Screens, with image import, guided button actions, setting sliders, controllable car rotators and property displays for cars, actors and custom items. Touch menus no longer show Race Editor ground tools.',
      'Textured tire cylinders hold the same 45-degree viewing angle as sprite bodies in menus and races, while rolling spin and steering remain animated.'
    ]
  },
  {
    date: '2026-10-13',
    time: '13:55 EDT',
    title: 'Visible 3D selection transform handles',
    details: [
      'Selecting vertices, faces or an object now shows red X, green Y and blue Z handles. Drag arrows to move, rings to rotate, or square handles to scale; the white center handle moves freely or scales uniformly.',
      'Handles work with mouse, touch and the gamepad cursor. Each drag is one undo step, and Escape cancels the current transform.'
    ]
  },
  {
    date: '2026-10-13',
    time: '12:15 EDT',
    title: 'Car graphics respect hills and vehicle depth',
    details: [
      'Player and AI car graphics now participate in the 3D depth buffer, so hills hide the covered parts of cars and nearer cars correctly overlap farther cars.',
      'Existing angle artwork, tire placement and transparent borders are preserved. Car textures are cropped before upload and released when the car leaves the scene.'
    ]
  },
  {
    date: '2026-10-13',
    time: '10:40 EDT',
    title: 'Automatic recovery for upside-down AI cars',
    details: [
      'AI cars that remain upside down for 1.5 seconds reset upright on the track and resume driving, using the same authoritative reset system in local and worker physics.',
      'Brief tumbles do not trigger recovery, pending worker resets are not repeated every frame, and a rejected reset can be retried.'
    ]
  },
  {
    date: '2026-10-13',
    time: '09:41 EDT',
    title: 'Keep tire artwork attached at every distance and roll angle',
    details: [
      'Imported body and tire graphics share a stable eight-view layout, so AI tires stay in their wheel wells as cars approach and player tires follow the body through rollovers.',
      'Saved tire offsets, spacing, scale, visibility and animation still apply. Physical wheel simulation and model rendering are unchanged.'
    ]
  },
  {
    date: '2026-10-12',
    time: '23:34 EDT',
    title: 'AI saved artwork and track projection',
    details: [
      'AI artwork preloading and sprite drawing now resolve each saved car snapshot instead of falling back to player artwork when cars share a stock chassis ID.',
      'AI sprites, tire hubs and procedural fallbacks use the active track camera and physical car pose, including height, pitch, roll, steering and individual tire rotation.'
    ]
  },
  {
    date: '2026-10-12',
    time: '21:43 EDT',
    title: 'AI car pools, categories and performance classes',
    details: [
      'Choose available AI cars, vehicle category, performance class and a default racer in Race Settings. Matching saved cars run uniquely in random order before the default fills the remaining grid, excluding the player car.',
      'Car Drivetrain settings now include car/truck/van/SUV categories and an estimated E–A Performance Points breakdown from engine, weight, acceleration, speed, grip, brakes and suspension.',
      'AI racers keep their own saved tuning and graphics. Prepared terrain collision queries, cached runtime tuning and shared route samples reduce repeated AI work.'
    ]
  },
  {
    date: '2026-10-12',
    time: '03:56 EDT',
    title: '3D Object Editor and model graphics',
    details: [
      'Graphics now includes a 3D Object Editor with mesh editing, symmetry, bones, optional IK, animation keyframes, UV editing and texture painting.',
      'Import OBJ or glTF/GLB models, save editable Models, and assign models to actor states, tiles, doodads, car bodies and wheels. Race models turn continuously; Level models render from the side.',
      'The editor uses the shared portrait thumbstick, four-button rail, hotbar and zoom controls. Tracing images retain their proportions and follow orthographic pan and zoom.'
    ]
  },
    '2026-08-24 09:55 EDT - Restored continuous rolling tread marks on snow, dirt, gravel, mud, and grass by sourcing mark emission from the canonical post-step wheel/contact generation instead of stale legacy vehicle3d load flags. Genuine airtime still breaks ribbons, asphalt remains skid-only, and unified snowfall now uses smaller 0.9-2.2 px source flakes with an 8 px shader cap so flakes remain proportional to the car.',
    '2026-08-24 08:35 EDT - Unified race snowfall into one bounded terrain-aware near-to-far field. The duplicate 128-flake car-local canvas overlay no longer updates or renders over the 384-flake environment field; the canonical field now reaches the near camera region and carries the preferred larger flakes and speed streaks through one selected WebGL or canvas backend per frame.',
    '2026-08-23 14:27 EDT - Fixed intermittent hill resets that faded back in over an unchanged overturned car. The fade transaction now treats a rejected static-support solve as uncommitted, remains in the hidden interval, and retries the full reset; each retry advances a fresh terrain-query generation so stale crash-pose hill geometry cannot be reused.',
    '2026-08-22 12:04 EDT - Tightened authoritative and worker-provisional reset orientation validity so a WRX resting nearly on its side can no longer be accepted as already upright. Held Select now rebuilds a genuinely wheel-side-down route-aligned pose and the static support transaction must finish with all four wheels supported on the flat reset regression.',
  {
    date: '2026-08-21',
    time: '01:35 EDT',
    title: 'Authored tire overlays remain attached through projection gaps',
    details: [
      'Wheel projection no longer discards the complete four-wheel overlay when one radius endpoint is briefly clipped; a visible centre plus either radius endpoint is sufficient.',
      'The fixed-rear presentation retains one bounded body-relative pose per wheel, keeping all four overlays attached to the current body when a projection sample is incomplete.',
      'Reset generations invalidate retained poses, and the visual retention path never changes physical wheel contact, suspension, or tire forces.'
    ]
  },
  {
    date: '2026-08-21',
    time: '01:24 EDT',
    title: 'Authored 2D car bodies now follow physical chassis roll',
    details: [
      'The 2D body override derives its screen rotation from the camera projection of the canonical chassis up axis, preserving the correct roll direction through banking and rollover.',
      'Body art, spoilers, add-ons, and brake lights rotate together around the physical rear-axle anchor while wheel billboards and ground shadows remain independently reconstructed.',
      'The same camera-correct body rotation is applied to player and AI overrides without changing authoritative vehicle physics.'
    ]
  },
  {
    date: '2026-08-21',
    time: '00:55 EDT',
    title: 'Fixed-rear race cameras no longer follow suspension chatter',
    details: [
      'The fixed-rear camera now follows a stable authored rear-axle station using planar body position and yaw instead of live suspension hub movement, pitch, or roll.',
      'The 2D body keeps its physical rear-axle alignment while canonical wheel poses remain free to show real suspension movement.',
      'Regression coverage varies rear hub positions, pitch, and roll between frames and verifies that a stationary camera anchor remains unchanged.'
    ]
  },
  {
    date: '2026-08-21',
    time: '00:07 EDT',
    title: '2D vehicle bodies align with the physical rear axle',
    details: [
      'Authored 2D body overrides now anchor to the canonical rear-wheel station instead of assuming the centre of gravity is halfway between the axles.',
      'Player rendering, AI rendering, fixed-rear camera tracking, brake lights, and body add-ons share the corrected physical anchor while retaining authored visual offsets.',
      'Body-profile and weight-distribution fallbacks preserve correct placement for saved cars without a live render snapshot, with midpoint placement retained only for legacy cars lacking physical axle data.'
    ]
  },
  {
    date: '2026-08-20',
    time: '22:54 EDT',
    title: 'Vehicle tires stay locked to the canonical rendered body',
    details: [
      'Normal gameplay tire rendering now reads all four reconstructed wheel poses from the same canonical VehicleRenderState snapshot used for the body.',
      'Legacy mutable vehicle3d wheel data remains only as a compatibility fallback when no complete canonical snapshot exists, preventing delayed contact updates from producing visible wheel lag or flicker.',
      'Focused coverage deliberately desynchronizes the legacy wheel cache and verifies that every displayed tire remains attached to the matching canonical body and reset generation.'
    ]
  },
  {
    date: '2026-07-30',
    time: '02:01 EDT',
    title: 'Race countdowns recover and scenery-loaded WRX2 runs finish',
    details: [
      'Scenery collision physics now imports and executes the authored doodad speed-rule resolver, fixing the first simulation-frame exception that left Race Editor and level-triggered races frozen at the countdown.',
      'Race simulation updates now have a shared failure boundary: level-triggered races return to their origin, direct Race Editor sessions return to authoring, and Car Editor clears only its preview while preserving editor controls.',
      'Car Editor now tears down a completed preview session cleanly instead of retaining a null session that could immediately restart.',
      'Regression coverage exercises real scenery rules, failure recovery, countdown progress, Car Editor preview liveness, and an autonomous WRX finish on Studio Sprint; the saved Studio Sprint2 and WRX2 documents also complete through the local runtime harness.'
    ]
  },
  {
    date: '2026-07-28',
    time: '00:01 EDT',
    title: 'Level-triggered races preserve exact authored terrain',
    details: [
      'Race travel workers now return the complete saved race document instead of discarding default-material terrain cells that still carry authored texture and elevation data.',
      'Packed terrain geometry and packed physics samplers remain in place, so the runtime keeps its compact render and contact representation without changing the saved terrain source.',
      'Level-triggered playtests now retain the exact race filename in their session and status text, even when the race document has an older internal display name.',
      'Regression coverage compares saved and loaded terrain statistics, representative road profiles, prepared-bake identity, WRX2 graphics, and initial wheel contacts.'
    ]
  },
  {
    date: '2026-07-27',
    time: '17:22 EDT',
    title: 'Level-triggered races match saved car and race playtests',
    details: [
      'Specific-car race triggers now hydrate the exact saved document instead of accepting a stale in-memory car with the same internal ID.',
      'Each playtest owns a normalized runtime car snapshot used consistently by physics, camera, rendering, wheel visibility, tuning, setup, dimensions, and audio while preserving player runtime controls.',
      'Loaded races clear every derived surface cache, and worker-prepared terrain is installed before vehicle height, suspension compression, and wheel contact are initialized.',
      'The levelA Studio Sprint trigger now selects the intended WRX2 document, whose fixed-rear camera and rear-only authored wheels are covered by unit and browser regressions.'
    ]
  },
  {
    date: '2026-07-26',
    time: '19:55 EDT',
    title: 'Level solids stay visible and playtest startup runs once',
    details: [
      'The Level Editor now draws an authoring-only blue collision silhouette over solid cells, keeping black or transparent tile artwork visible without changing gameplay graphics.',
      'Normal Level Editor playtest now performs one runtime reset and no longer runs hidden golden-path validation before play begins.',
      'On Level Start actions, including Start Race, now execute once during the real playtest instead of once during validation and again during gameplay.',
      'Added focused unit and browser regressions for dark solid visibility, immediate playtest startup, and single race-travel dispatch.'
    ]
  },
  {
    date: '2026-07-26',
    time: '19:18 EDT',
    title: 'Races and levels can now link into complete travel flows',
    details: [
      'Race Settings now includes On Race Complete with Return to Origin, Next Race, and Load Level destinations.',
      'Level arrivals are chosen from a full-level preview and require an explicit tile before the race setting can be saved.',
      'Level trigger actions can start a saved race with a specific car or the existing Player Chooses flow.',
      'Race chains retain the same car, exact level returns restore the departure point, and durable player progression survives race and level transitions.'
    ]
  },
  {
    date: '2026-07-26',
    time: '15:12 EDT',
    title: 'Snowfall is faster and accumulated snow remains driveable',
    details: [
      'Snow intensity now represents 1.5, 3, 4.5, or 6 inches of accumulation, including a new authored six-inch condition.',
      'Wheel physics preserves the road material beneath the snow, blends tire grip by accumulation depth, and adds progressively stronger deep-snow plowing resistance for player and AI cars.',
      'Stock-tire AWD regression coverage proves launch on shallow snow and a controlled five-degree gravel climb at three inches while six inches remains substantially harder.',
      'Snowflakes now expand and streak toward the active camera with vehicle speed, and snowfall rendering is batched into at most two canvas draw calls with render-time diagnostics.'
    ]
  },
  {
    date: '2026-07-24',
    time: '12:18 EDT',
    title: 'Race terrain formations use complete stable coverage',
    details: [
      'Dense authored heightmaps now render as a complete ten-meter grid over sparse five-meter terrain edits, so absent/default cells and the edges of terrain formations cannot become missing triangles.',
      'The road, margin, shoulder, and transition remain authoritative over the continuous terrain underlay, and physics samples the same baked surface priority instead of falling through to an unrelated heightmap result.',
      'The Three renderer now reuses the baked terrain array and static render key directly instead of cloning tens of thousands of cell references every frame.',
      'Validation distinguishes the permitted world-domain perimeter from internal terrain holes and includes internal coverage failures in the magenta error count.',
      'Added regression coverage for implicit default-ground cells, complete-grid resolution, internal-open-edge rejection, and the existing gravel-hill/contact behavior.'
    ]
  },
  {
    date: '2026-07-11',
    time: '11:54 EDT',
    title: 'Race playtest uses deterministic 3D wheel contact physics',
    details: [
      'Added a focused RaceVehiclePhysics module with fixed substeps, body x/y/z velocity, yaw/pitch/roll angular state, sprung mass, and four wheel suspension/contact records.',
      'Each wheel now transforms its local attachment point into world space, samples the canonical race surface for elevation, normal, region, material, and friction, and feeds spring/damper compression plus tire slip/load data back into the playtest session.',
      'Spawn and route-center reset rebuild the 3D body state above the canonical surface, while the camera and tire effects anchor to the physical body/contact state.',
      'The car remains rendered as the existing 2D billboard/procedural sprite; the billboard does not define physics dimensions or collisions.',
      'Added deterministic tests for uphill/downhill following, pitch, roll, contact loss and landing, road/apron/shoulder friction boundaries, and identical-input replay.'
    ]
  },
  {
    date: '2026-07-11',
    time: '11:24 EDT',
    title: 'Race editor surface preview shares playtest geometry',
    details: [
      'Added race editor debug preview controls for canonical surface bands, seams, normals, elevation labels, wheel contacts, validation counters, and an optional 3D preview.',
      'The top-down race editor now derives road, margin, shoulder, and transition outlines from canonical cross-sections instead of treating editor stroke widths as the authoritative corridor.',
      'Editor preview bakes now share the same surface geometry revision as playtest world bakes and invalidate when terrain or surface geometry changes.',
      'Added unit coverage for shared preview/playtest revisions plus a browser regression that renders a synthetic ridge-crossing road from the canonical surface bake.'
    ]
  },
  {
    date: '2026-07-11',
    time: '10:57 EDT',
    title: 'Race material bands use one classifier',
    details: [
      'RaceSurfaceModel now exposes the shared lateral classifier for road, margin, shoulder, transition, and terrain with canonical material, friction, normal, and elevation outputs.',
      'Wheel surface/contact state now preserves margin and shoulder regions instead of flattening apron back to road or reclassifying shoulder independently.',
      'Shoulder meshes now use local adjacent terrain material/art and the same world-space UV scale convention used by terrain.',
      'Tire FX now treats apron as paved margin and shoulder/transition/terrain as loose-surface regions from the same canonical classification.',
      'Added tests covering all margin/shoulder enabled combinations plus apron wheel classification, shoulder terrain material, deck-level shoulder geometry, and transition start boundaries.'
    ]
  },
  {
    date: '2026-07-11',
    time: '10:48 EDT',
    title: 'Race terrain clips to the canonical corridor',
    details: [
      'Replaced whole-terrain-quad road-corridor skipping in the world bake with triangle splitting against the canonical transition-outer corridor.',
      'Terrain triangles that cross the corridor now calculate seam intersections, snap those intersections to RaceSurfaceModel transition vertices, and triangulate only the retained exterior polygons.',
      'WebGL terrain upload now accepts retained triangle polygons instead of assuming every terrain cell is a four-point quad.',
      'Added focused coverage for corridor-interior removal, non-degenerate retained triangles, seam vertices, and existing roadside seam behavior.'
    ]
  },
  {
    date: '2026-07-11',
    time: '10:40 EDT',
    title: 'Race surface model is canonical',
    details: [
      'Added src/racing/RaceSurfaceModel.js as the shared source for raw terrain samples, road-deck samples, cross-section boundaries, track-region samples, and world-surface projection.',
      'RaceEditor road corridor, stitched terrain, cross-section, wheel-surface, wheel-contact, decal, and scenery grounding queries now delegate through that model so rendering and physics use the same road/margin/shoulder/transition order.',
      'Reworked the roadbed builder to use a robust centerline terrain sample instead of the maximum terrain height across the full corridor, so one-sided hills no longer lift the whole road deck.',
      'Added a surface geometry revision key covering path, route type, road width, margin/shoulder modes and widths, transition width, route length, and terrain revision.',
      'Added focused unit coverage for canonical region order, cache key invalidation, one-sided hill deck support, and renderer-vs-wheel-contact elevation agreement.'
    ]
  },
  {
    date: '2026-07-11',
    time: '08:38 EDT',
    title: 'Race terrain holes are exposed and covered',
    details: [
      'Restored magenta as the default WebGL Track uncovered background so missing sky, terrain, or road geometry remains visible while testing.',
      'Expanded the Studio Sprint world terrain bake with wider route samples and raised the visible terrain budget so camera-visible chunks are not missing or dropped.',
      'Added route-sampled unit coverage that verifies Studio Sprint forward and reverse frames have baked visible chunks and no sampled terrain budget drops.'
    ]
  },
  {
    date: '2026-07-11',
    time: '07:42 EDT',
    title: 'Superseded race terrain diagnostic pass',
    details: [
      'This pass tried making the WebGL Track magenta underlay diagnostic-only, but that behavior was superseded by the 08:38 update so magenta remains the default uncovered-background sentinel.',
      'Updated baked terrain visibility to scan all visible cells before budget selection, preventing later road-adjacent terrain from being skipped just because earlier cells filled the budget.',
      'Added focused unit coverage for the visibility-budget scan that keeps later, better terrain cells eligible.'
    ]
  },
  {
    date: '2026-07-11',
    time: '01:06 EDT',
    title: 'Race magenta test now drives both directions',
    details: [
      'Expanded the Studio Sprint Playwright magenta diagnostic from five fixed frames into dense forward and backward route sampling.',
      'The test now fails on any visible magenta pixel anywhere on the rendered canvas, while preserving black-void and skybox diagnostics.',
      'Diagnostic screenshots are only carried back for failing frames so passing runs do not spend time moving hundreds of canvas images.'
    ]
  },
  {
    date: '2026-07-11',
    time: '00:56 EDT',
    title: 'Race terrain bake is static during playtest frames',
    details: [
      'Fixed Race WebGL Track prewarm so it bakes terrain with the same coarse chunk size used by the renderer, preventing playtest frames from falling back to dynamic terrain generation.',
      'Changed baked terrain visibility to reuse the original baked cell objects, so cached WebGL terrain vertices and UVs persist across frames instead of being attached to throwaway wrappers.',
      'Added a Studio Sprint shoulder-to-shoulder weave regression at 30 MPH with no damage, and kept the terrain+texture WebGL Track FPS benchmark above 45 FPS.'
    ]
  },
  {
    date: '2026-07-11',
    time: '00:20 EDT',
    title: 'Race magenta coverage is now a real frame test',
    details: [
      'Changed the Race Editor magenta diagnostic so the app canvas gets a magenta underlay before the skybox, while WebGL and Three world canvases clear transparent again.',
      'Added a Playwright Studio Sprint regression that renders deterministic race frames, scans the real canvas pixels for bright magenta, and fails with the worst frame label and screenshot artifact when terrain or road holes are visible.',
      'Removed the temporary source-level magenta failure from the unit suite so unit tests keep covering geometry/contact behavior and browser tests cover final rendered pixels.'
    ]
  },
  {
    date: '2026-07-11',
    time: '00:02 EDT',
    title: 'Superseded race magenta diagnostic step',
    details: [
      'Reverted the race playtest viewport-wide magenta sentinel so the handheld shell and playtest screen no longer hide what the renderer is doing.',
      'This was immediately refined by the 00:20 update: magenta now sits behind the skybox/world composite instead of being the WebGL or Three clear color.',
      'The old passing coverage assertion was replaced with a browser pixel diagnostic that fails only when rendered Studio Sprint frames actually expose magenta.'
    ]
  },
  {
    date: '2026-07-10',
    time: '23:51 EDT',
    title: 'Race shoulder-edge tests and magenta sentinel',
    details: [
      'Added Studio Sprint 30 MPH finish regressions for both shoulder edges, placing the outer wheel pair one meter inside the configured shoulder edge and asserting no panel, suspension, engine, transmission, rollover, or off-road damage.',
      'Race playtest fallback clears now use a magenta sentinel color so uncovered rendering gaps are obvious during testing.',
      'Added render coverage assertions for center, road-edge, and shoulder-edge driving frames so completed race frames must cover the magenta sentinel with sky, terrain, or WebGL output.'
    ]
  },
  {
    date: '2026-07-10',
    time: '23:30 EDT',
    title: 'Race edge-run and terrain cliff validation',
    details: [
      'Roadside terrain now stays at road deck height for the first 0.5m outside the visible road, margin, or shoulder edge before blending back into the painted heightmap over roughly 4m.',
      'The roadside mesh is split into a flat terrain join plus a sloped terrain transition so rendering matches the stitched contact height instead of creating a cliff at the road edge.',
      'Added Studio Sprint 30 MPH finish regressions for left-edge and right-edge driving where only one wheel pair remains on the road, with no suspension, panel, engine, transmission, or rollover damage.'
    ]
  },
  {
    date: '2026-07-10',
    time: '23:08 EDT',
    title: 'Race collision and Studio Sprint validation',
    details: [
      'Studio Sprint now normalizes away legacy hazards on load and ships with no hazards in the built-in race data, so a failed centered finish points at road/collision math instead of hidden obstacles.',
      'Hidden shoulder width now remains available to the collision system while the visual seam still joins terrain to the visible road or margin edge.',
      'Added regressions for 40 MPH centerline completion, curve projection precision, hidden shoulder collision, static baked terrain meshes during playtest rendering, and the 45 FPS WebGL Track terrain+texture benchmark.'
    ]
  },
  {
    date: '2026-07-10',
    time: '22:22 EDT',
    title: 'Race terrain seam and Studio Sprint no-damage test',
    details: [
      'Race terrain blend width now depends on visible shoulder state, keeping margin-off and hidden-shoulder terrain joins tight to the road instead of drawing a broad extra strip.',
      'The seam regression now verifies off, margin-only, visible-shoulder, and hidden states join terrain to the correct outer visible edge.',
      'Added a Studio Sprint centerline simulation that finishes the race at 30 MPH while asserting all wheel contact stays on road and the car takes no panel, engine, transmission, suspension, or rollover damage.'
    ]
  },
  {
    date: '2026-07-10',
    time: '19:00 EDT',
    title: 'Race stable road mesh sections',
    details: [
      'Race WebGL Track road, shoulder, boundary, marker, and paint meshes now share stable world-space route-distance sections instead of changing with camera-adaptive Mode 7 depth bands.',
      'Road cross-sections now compute one final deck height from terrain support at the center, edges, and shoulders before being marked as road-deck geometry, reducing road/terrain intersections.',
      'Regression coverage now verifies stable road section world vertices across camera movement and aligned section anchors for road, shoulder, and boundary geometry.'
    ]
  },
  {
    date: '2026-07-10',
    time: '13:23 EDT',
    title: 'Race road corridor stamping',
    details: [
      'Race road placement now uses a corridor-first roadbed: asphalt, margins, and shoulders share a smoothed centerline deck instead of lifting to the highest side-terrain sample.',
      'Terrain inside the road, margin, and shoulder corridor is stamped to the roadbed before blending back to the painted heightmap, reducing road/terrain intersections and floating shelves.',
      'Route projection sampling is tighter through curves, and regression coverage now checks that high painted edge terrain is stamped to the road corridor without forcing ugly road steps.'
    ]
  },
  {
    date: '2026-07-10',
    time: '11:52 EDT',
    title: 'Race road terrain smoothing and suspension contact',
    details: [
      'Race terrain now keeps a raw height sampler for diagnostics while normal rendering and physics use smoothed painted terrain heights instead of hard cell steps.',
      'Road deck elevation now comes from a shared road surface profile so road rendering, terrain stitching, and hill-grade force agree on the same height.',
      'Race playtest now samples per-wheel contact heights for suspension travel, pitch, roll, and bottom-out damage instead of relying only on centerline gravity.'
    ]
  },
  {
    date: '2026-07-10',
    time: '02:57 EDT',
    title: 'Race WebGL Track resolution performance fix',
    details: [
      'Race WebGL Track resolution now uses percentage semantics: 32 means 32% scale, 100 means native scale, and 400 means 4x instead of treating 32 as a literal 32x framebuffer.',
      'Race texture diagnostics now show the actual WebGL Track render-target size in the FPS/poly readout so oversized buffers are visible immediately.',
      'The Race Texture resolution slider now displays percent values directly, matching the corrected render-target behavior.'
    ]
  },
  {
    date: '2026-07-10',
    time: '02:24 EDT',
    title: 'Race Three render workload diagnostics',
    details: [
      'Race WebGL Track now defaults back to the Three.js heightmap renderer instead of requiring a debug opt-in.',
      'The race texture diagnostics add Track and Overlays switches, and Track Off now skips mode-7 slice generation, mesh building, terrain baking, decals, sprites, particles, weather, and marker overlays for a true render-disabled FPS baseline.',
      'Terrain and texture setup now runs only when those systems are enabled, reducing hidden CPU work when testing renderer performance.'
    ]
  },
  {
    date: '2026-07-10',
    time: '01:58 EDT',
    title: 'Race WebGL terrain default restored',
    details: [
      'Terrain On now uses the native WebGL Track terrain path by default; Three.js is available only through a dedicated debug toggle.',
      'Road, shoulder, margin, and paint meshes in the native WebGL path now resample stitched terrain before projection so the road rises and falls with the heightmap.',
      'This targets the 250 polygon / 5 draw / 20 FPS case where Three canvas rendering was still too expensive despite low geometry counts.'
    ]
  },
  {
    date: '2026-07-10',
    time: '01:40 EDT',
    title: 'Race Three draw-call reduction',
    details: [
      'Three.js race meshes now batch by texture and lift instead of color, so sun/terrain tinting no longer splits Studio Sprint into dozens of draw calls.',
      'Default Terrain On budget is lower again, keeping nearby road-corridor terrain prioritized while cutting background polygons.',
      'This specifically targets the 2k polygon / 27 draw / 15 FPS failure case reported in Studio Sprint.'
    ]
  },
  {
    date: '2026-07-10',
    time: '01:26 EDT',
    title: 'Race Three terrain and road performance',
    details: [
      'Three.js race terrain now uses a stronger elevation scale so painted hills read higher in the new renderer.',
      'Road, shoulder, margin, and paint vertices now sample the same stitched terrain height before their small visual lift, keeping the road on top of the heightmap.',
      'Successful Three.js frames now skip native WebGL Track setup, and Three materials are reused instead of recreated every frame.'
    ]
  },
  {
    date: '2026-07-09',
    time: '23:35 EDT',
    title: 'Race WebGL Track draw distance and terrain budget',
    details: [
      'Terrain Off is expected to show the native WebGL Track road and respond to Resolution; Terrain On is the Three.js heightmap scene when Three can render it.',
      'Studio Sprint and other circuit races now look farther ahead instead of being capped to roughly one lap of road distance.',
      'Three.js road, shoulder, margin, furniture, and paint layers now have explicit render ordering above terrain, with a lower normal terrain-cell budget to reduce unnecessary polygons.'
    ]
  },
  {
    date: '2026-07-09',
    time: '22:58 EDT',
    title: 'Race WebGL Track performance and FOV',
    details: [
      'Terrain Off now stays on the native WebGL Track fast path instead of building a Three.js scene every frame.',
      'Terrain On still uses the unified Three.js road-on-heightmap scene, but margins and boundaries now render above the road instead of disappearing under it.',
      'Three.js playtest FOV is narrowed to 48 degrees in third person and 58 degrees in first person so the race view feels less like flying down the track.'
    ]
  },
  {
    date: '2026-07-09',
    time: '22:36 EDT',
    title: 'Unified Three race road and terrain',
    details: [
      'Race WebGL Track now sends terrain, shoulders, roads, margins, lane paint, start/finish checkers, and quarter-mile posts through one Three.js world scene.',
      'Race terrain and road height now use the same meter scale as physics, with tiny explicit surface lifts so road geometry sits on top of the heightmap instead of floating in the sky.',
      'The old native WebGL terrain and mesh batches remain as fallback if the Three renderer cannot build the scene.'
    ]
  },
  {
    date: '2026-07-09',
    time: '22:08 EDT',
    title: 'Race Three.js terrain renderer',
    details: [
      'WebGL Track terrain now renders through a locally vendored Three.js world renderer.',
      'Race ground uses Three BufferGeometry, CanvasTexture, and camera projection so nearby project-art terrain stays attached to heightmap polygons.',
      'The custom native terrain shader remains fallback only; roads, markers, cars, sprites, tire FX, and HUD stay on their existing paths for this pass.'
    ]
  },
  {
    date: '2026-07-09',
    time: '21:31 EDT',
    title: 'Race world-space heightmap terrain',
    details: [
      'WebGL Track terrain now uses a dedicated world-space heightmap mesh shader instead of CPU-projected screen triangles.',
      'Terrain vertices, elevation, and UVs are sent as stable world mesh data; camera projection now happens in the terrain shader uniforms.',
      'Roads, shoulders, margins, markers, checkers, cars, sprites, and tire FX remain on the existing WebGL Track path for this pass.'
    ]
  },
  {
    date: '2026-07-09',
    time: '21:23 EDT',
    title: 'Race close terrain texture stability',
    details: [
      'WebGL Track still renders project-art terrain as real 3D heightmap mesh geometry.',
      'Mesh shaders now use high precision texture-coordinate interpolation so close terrain UVs do not quantize on mobile/WebGL hardware.',
      'Textured mesh UVs are normalized around tile-aligned local origins, keeping textures world-anchored while avoiding huge absolute UV values at tiny texture scales.'
    ]
  },
  {
    date: '2026-07-09',
    time: '21:08 EDT',
    title: 'Race WebGL terrain mesh restored',
    details: [
      'WebGL Track no longer replaces textured terrain geometry with the screen-space stable texture layer.',
      'Project-art ground in WebGL Track is back on the real 3D heightmap terrain mesh path so road, shoulders, and terrain share the same projected world.',
      'Added regression coverage that fails if WebGL Track skips textured terrain mesh polygons again.'
    ]
  },
  {
    date: '2026-07-09',
    time: '20:04 EDT',
    title: 'Race terrain LOD camera stability',
    details: [
      'Textured WebGL terrain subdivision now comes from road proximity and elevation variance instead of current camera distance.',
      'Close road-adjacent Studio Sprint terrain keeps compatible detail as the camera moves instead of dropping LOD mid-turn.',
      'Added a slow-camera Studio Sprint bend regression that verifies one baked terrain subquad keeps identical world vertices and decoded UVs across small camera/yaw changes.'
    ]
  },
  {
    date: '2026-07-09',
    time: '19:10 EDT',
    title: 'Race near-plane UV stability',
    details: [
      'Near-plane clipping now routes through a single world-space intersection helper for terrain, road, and WebGL mesh projection paths.',
      'Added a Studio Sprint bend regression that checks textured terrain UVs through raw, normal, and screen-clipped optimization paths.',
      'The regression also verifies the terrain source quad is not mutated while the camera projects or clips it near a tight turn.'
    ]
  },
  {
    date: '2026-07-09',
    time: '18:51 EDT',
    title: 'Race terrain UV clipping stability',
    details: [
      'WebGL terrain clipping now interpolates clipped screen-edge vertices with perspective-correct world coordinates instead of linearly warping near-camera polygons.',
      'Textured terrain UVs stay anchored to the same world-space polygon as the camera moves, including when a polygon is clipped by the visible screen area.',
      'Added focused Race Editor regression tests for fixed terrain UVs across camera movement and perspective-correct clipped terrain intersections.'
    ]
  },
  {
    date: '2026-07-09',
    time: '17:42 EDT',
    title: 'Race UVs, tire temperature, and Tire FX',
    details: [
      'Textured WebGL Track meshes now triangulate clipped polygons without generated centroid UVs, keeping texture coordinates fixed to world-space polygons near the camera.',
      'Per-wheel tire temperature now affects grip, with strong overheating/cold-tire penalties while normal ambient tires remain close to documented stock performance.',
      'Race Editor Settings now includes Tire FX with per-race project-art overrides for smoke, asphalt skids, dirt dust, grass dust, snow dust, and wet spray.'
    ]
  },
  {
    date: '2026-07-09',
    time: '17:17 EDT',
    title: 'Race startup camera stabilization removed',
    details: [
      'Race playtest startup no longer creates a launch projection hold or distance-based projection blend.',
      'The third-person chase camera now renders directly behind the live car pose from the first driving frame.',
      'Race editor regression tests now assert that no launch projection state is present during startup rendering.'
    ]
  },
  {
    date: '2026-07-09',
    time: '17:00 EDT',
    title: 'Race reset fade holds black',
    details: [
      'Reset-to-center edge collisions now fade all the way to black before moving the car back to the route center.',
      'The screen stays fully black for 250ms before fading back in.',
      'The car keeps its speed during the reset flow instead of stopping immediately when the fade begins.'
    ]
  },
  {
    date: '2026-07-09',
    time: '16:54 EDT',
    title: 'Race launch follow camera restored',
    details: [
      'Launch rendering now uses route-centered camera position but live car yaw, keeping the camera behind the car as it turns at startup.',
      'Yaw is no longer blended from the held launch yaw; only pitch/FOV/projection stay stabilized during the startup projection hold.',
      'Updated regression coverage so simulated joystick launch verifies both no lateral drift and live follow-camera yaw.'
    ]
  },
  {
    date: '2026-07-09',
    time: '16:42 EDT',
    title: 'Race launch render camera centered',
    details: [
      'Launch rendering now places the camera from the route centerline while the startup projection hold is active, instead of using live car lateral position.',
      'Fixed zero-coordinate fallback in the launch render camera path so tracks starting at x=0 do not fall back to an offset car position.',
      'Extended regression coverage to force a live car offset during simulated joystick launch and verify the rendered camera stays centered.'
    ]
  },
  {
    date: '2026-07-09',
    time: '16:35 EDT',
    title: 'Race startup D-pad camera hold',
    details: [
      'Simulated D-pad steering now keeps the launch camera view centered while the start projection is held or blending out.',
      'The steering wheel and vehicle physics still respond during the launch, but road-view offset does not sweep left/right until the launch projection finishes.',
      'Added regression coverage for simulated gamepad steering during the startup projection blend.'
    ]
  },
  {
    date: '2026-07-09',
    time: '16:15 EDT',
    title: 'Race launch strafe and reset fade',
    details: [
      'Held left-thumbstick input is now detected but ignored for steering while the car is staged behind the starting line at launch speed, keeping camera yaw, lateral offset, and road-view offset centered.',
      'Normal left-thumbstick steering resumes after launch release so physical gamepad steering still works during active driving.',
      'Reset-to-center edge collision now fades out first, recenters the car at the blackout midpoint, then fades back in instead of visibly snapping to the road center.'
    ]
  },
  {
    date: '2026-07-09',
    time: '16:05 EDT',
    title: 'Race look-around requires gamepad',
    details: [
      'Race look-around now ignores simulated/mobile control input and stale look angle unless a physical gamepad is connected.',
      'Right thumbstick remains the only look-around control path, and it still hides the third-person car while looking away.',
      'Added regression coverage for connected right-stick look-around and disconnected simulated-axis suppression.'
    ]
  },
  {
    date: '2026-07-09',
    time: '15:54 EDT',
    title: 'Race edge collision settings split out',
    details: [
      'Race margin settings now store margin and shoulder display separately as On, Hidden, or Off.',
      'Collision selection is now independent, with edge choices for road, margin, or shoulder and effects for physical collision or reset-to-center fade.',
      'Hidden margin and shoulder widths stay active for geometry and collision math while their visual strips are suppressed.'
    ]
  },
  {
    date: '2026-07-09',
    time: '10:51 EDT',
    title: 'Third-person race camera height',
    details: [
      'Raised the third-person race camera eye height while leaving first-person unchanged.',
      'Third-person car rendering now anchors vertically from a compensated road-contact projection so the car remains in the same chase-view band and stays visually grounded on the road.',
      'Added regression coverage for the higher third-person camera and the road-contact car anchor.'
    ]
  },
  {
    date: '2026-07-09',
    time: '09:15 EDT',
    title: 'Car Editor preview and live fields',
    details: [
      'Car Editor now draws a live layered vehicle preview using geometric fallback tires/body plus authored shell, tire, spoiler, and turn-frame project art when assigned.',
      'Removed placeholder Car Editor menu rows such as layer clipboard/delete, preview toggles, and unused tire/spoiler view controls while preserving the shared File/Edit/View desktop contract.',
      'Car Editor top-menu power, weight, grip, brake, final drive, differential, aero, spring, damping, and antiroll rows now update selected car data instead of acting as no-op status buttons.'
    ]
  },
  {
    date: '2026-07-09',
    time: '00:32 EDT',
    title: 'Race projection and stock car loading',
    details: [
      'Race playtest now uses stable car travel as the render origin in third-person instead of re-projecting the chase camera onto the route, so road decorations should stop shifting relative to the track.',
      'Quarter-mile/edge markers now render as projected apron/margin strips using the same road cross-section projection as the track.',
      'Car Editor File now exposes direct Load WRX, Load BRZ, and Load Civic actions backed by editable project-file car documents.',
      'Reverse steering physics now uses signed reverse speed in the yaw model, and tests cover the tire/steering path.'
    ]
  },
  {
    date: '2026-07-08',
    time: '11:59 EDT',
    title: 'Race texture dialog cleanup',
    details: [
      'Fixed the Race Texture Lighting, Terrain, and Textures diagnostic buttons so tapping them actually toggles the draft setting.',
      'Removed explanatory helper copy from the Texture Scale dialog and kept only the compact 32px scale readout.'
    ]
  },
  {
    date: '2026-07-08',
    time: '11:53 EDT',
    title: 'Race texture render diagnostics',
    details: [
      'Added Lighting, Terrain, and Textures toggles to Race Editor Settings > Texture Scale so WebGL Track performance can be isolated without changing race physics.',
      'WebGL Track now respects those toggles by skipping terrain mesh generation, flattening lighting, or rendering solid green terrain polygons instead of project-art texture sampling.',
      'The Texture Scale starting-line preview now prints its own FPS, render time, polygon, draw-call, and terrain-cell counters inside the preview window.'
    ]
  },
  {
    date: '2026-07-08',
    time: '11:45 EDT',
    title: 'Race WebGL playtest performance pass',
    details: [
      'Changed the Race WebGL Track context to stop preserving the drawing buffer, which avoids an expensive mobile GPU path while still compositing over the skybox.',
      'Reworked mesh uploads to reuse a growable Float32Array and GPU buffer instead of allocating a new typed array for every WebGL draw group.',
      'Removed the duplicate race weather draw during playtest and expanded the FPS diagnostics with mesh build, WebGL, overlay, buffer upload, and texture upload counters.'
    ]
  },
  {
    date: '2026-07-08',
    time: '11:37 EDT',
    title: 'Race playtest render timing',
    details: [
      'Added smoothed race playtest render-time milliseconds to the FPS diagnostics so slow frames can be separated from simulation cost.',
      'Disabled CPU sun/shadow tinting during WebGL Track playtest rendering to test whether lighting math is causing the 13-15 FPS Studio Sprint slowdown.',
      'Confirmed race physics remains in the update path; the draw path still performs projection, terrain, route, and scenery lookup work needed for rendering.'
    ]
  },
  {
    date: '2026-07-08',
    time: '11:31 EDT',
    title: 'Race playtest performance diagnostics',
    details: [
      'Cached painted race tile-map stats by revision so large tracks such as Studio Sprint do not rescan every painted terrain cell each frame.',
      'Skipped per-quad sun-shadow tint work for textured WebGL terrain while keeping plain geometry terrain lighting intact.',
      'Expanded the race playtest HUD diagnostics to show visible terrain cells versus terrain candidates under the FPS and polygon counters.'
    ]
  },
  {
    date: '2026-07-07',
    time: '08:21 EDT',
    title: 'Race art skybox performance',
    details: [
      'Added a dedicated skybox render cache so selected project artwork is resolved once and reused across playtest frames.',
      'Large skybox art is downsampled into a bounded render canvas before being drawn as the yaw-scrolling background.',
      'Added a regression test that draws the same art skybox twice and verifies the project art source is loaded only once.'
    ]
  },
  {
    date: '2026-07-07',
    time: '00:03 EDT',
    title: 'Race skybox cardinal visibility',
    details: [
      'Changed the fallback skybox compass layer so each N/E/S/W marker only draws inside a narrow forward-facing cone.',
      'Facing north now shows only N in the default skybox instead of wrapping E and W into the same view.',
      'Added a regression test that draws the fallback parallax background at north and east headings and checks only the facing marker is visible.'
    ]
  },
  {
    date: '2026-07-06',
    time: '22:56 EDT',
    title: 'Race weather handling and art skyboxes',
    details: [
      'Added wet-gravel, mud, and slush race surfaces plus tire-grip entries so weather can convert asphalt, dirt, gravel, and snow into physically distinct wet/snow-covered surfaces.',
      'Race weather now has an intensity setting and gradual playtest buildup; rain, storm, and snow visibly render precipitation while the same accumulated state changes road palettes and per-wheel grip.',
      'Changed Race Editor Settings > Skybox from preset cycling to a project art picker, then renders the selected Pixel Editor art as a yaw-scrolling parallax background.'
    ]
  },
  {
    date: '2026-07-06',
    time: '22:11 EDT',
    title: 'Race shoulders and skybox settings',
    details: [
      'Changed race road cross-section sampling so left and right shoulders inherit the road-center elevation, keeping painted height terrain from making jagged shoulder edges beside the road.',
      'Added the Race Editor Settings Skybox action and the first cardinal parallax renderer pass.',
      'Kept fallback skybox colors available for races without selected project artwork.'
    ]
  },
  {
    date: '2026-07-06',
    time: '16:44 EDT',
    title: 'Race Editor portrait Track hot menu cleanup',
    details: [
      'Changed the portrait Track root so tapping Track closes the bottom menu and returns to the top-down race editor instead of opening another drawer.',
      'Replaced selected-edge hot actions with Surface, Width, and Edit drill-downs; Surface exposes road surface and bumpiness, Width exposes road width choices, and Edit exposes insert/delete.',
      'Simplified selected-node portrait actions so only the node is highlighted and node editing lives behind Edit, without the old Add/Move buttons or Edge/Node descriptive footer text.'
    ]
  },
  {
    date: '2026-07-06',
    time: '13:52 EDT',
    title: 'Race stock performance calibration',
    details: [
      'Replaced the Honda Civic Si test car with a 2023 Honda Civic Type R and updated dimensions, power, torque, gearing, and default runtime transmission data.',
      'Added real-world stock performance target bands for WRX, BRZ, and Civic Type R so the simulator has explicit 0-60, quarter-mile, top-speed, lateral-g, and braking references.',
      'Added runtime stock acceleration tests that measure 0-60 mph, quarter-mile elapsed time, and trap speed from the actual Race Editor playtest simulation.'
    ]
  },
  {
    date: '2026-07-06',
    time: '10:18 EDT',
    title: 'Race Editor top Play control',
    details: [
      'Removed the Race Editor Drive root menu from desktop, portrait, landscape, and controller menu specs.',
      'Moved Race playtest entry to one top Play/Pause control instead of drawer or bottom menu buttons.',
      'Kept race diagnostics and AI validation actions callable from tests without exposing them as editor menu buttons.'
    ]
  },
  {
    date: '2026-07-06',
    time: '10:00 EDT',
    title: 'Race Editor Track and Generate menu cleanup',
    details: [
      'Renamed the Race Editor root menu from Race to Track across shared desktop, portrait, landscape, and controller menu specs.',
      'Added a Generate root menu containing Generate Race and all built-in track load actions.',
      'Removed Ground and Elevation as root menu buttons while keeping ground paint, surface, and elevation tools reachable from Track.',
      'Filtered Race Editor File menu rows so divider/separator entries no longer render as blank buttons.'
    ]
  },
  {
    date: '2026-07-06',
    time: '09:02 EDT',
    title: 'Race third-person renderer and thumbstick tuning pass',
    details: [
      'Third-person race rendering now derives its Mode 7 sampling anchor from the camera route projection so the nearest road bands follow the camera instead of the car position.',
      'Road and shoulder polygons now clip against the camera near plane before projection, reducing rotation-dependent camera clipping without drawing synthetic road patches.',
      'Race pause rows now render as plain text navigation with D-pad hints rather than visible editor-style row boxes.',
      'Left-thumbstick steering is softened at speed while the D-pad steering path remains unchanged.'
    ]
  },
  {
    date: '2026-07-06',
    time: '08:32 EDT',
    title: 'Race pause menu and near-road renderer cleanup',
    details: [
      'Confirmed race playtest gamepad shifting uses B for higher gear and X for lower gear, with coverage kept on the race-specific controller path.',
      'Removed the synthetic immediate camera road patch and moved near-road visibility back into the normal Mode 7 road-band renderer with closer near-plane sampling.',
      'Changed the race pause menu to a level-style text menu and moved ABS, traction control, transmission, and telemetry under a dedicated Settings row with Back at the bottom.',
      'Updated race renderer tests so closest road visibility is verified from real road bands rather than a fallback patch.'
    ]
  },
  {
    date: '2026-07-06',
    time: '08:10 EDT',
    title: 'Race camera, reverse, controls, and pause settings pass',
    details: [
      'Added WeatherTech WRX acceleration and braking sanity coverage so stock Subaru performance can be checked against the race physics after tuning changes.',
      'Raised uphill camera clearance and suppresses the immediate near-road patch when the camera is far off-route, reducing ground clipping and bottom rectangle artifacts while reversing off-road.',
      'Swapped racing gamepad X/B shifting, corrected reverse steering direction, and added right-thumbstick look with third-person car suppression while looking away.',
      'Rebuilt the race pause overlay into an in-game style menu with a Car Settings submenu for ABS, traction control, transmission, and telemetry using Up/Down/Left/Right/A/B navigation.'
    ]
  },
  {
    date: '2026-07-05',
    time: '23:22 EDT',
    title: 'Race physical controller fullscreen and traction pass',
    details: [
      'Physical gamepad playtest now bypasses the simulated handheld shell entirely and renders the race fullscreen while keeping HUD and pause UI visible.',
      'Race left-stick steering now reads axes through the shared getGamepadAxes input API so physical controllers keep steering after the simulated controls disappear.',
      'Off-road race projection now avoids black fallback fills and rejects huge near-camera ground planes that can appear after driving far off the route.',
      'Rear tire breakaway now persists longer, especially during handbrake or high-yaw events, so AWD and stability recovery cannot snap traction back immediately.'
    ]
  },
  {
    date: '2026-07-05',
    time: '23:00 EDT',
    title: 'Race gamepad steering, projection, and drift pass',
    details: [
      'Left thumbstick steering now uses a centered-stick release path with stronger decay and snap-to-zero thresholds so analog steering cannot feel stuck after release.',
      'Race playtest hides the simulated D-pad and G/R buttons when a physical gamepad is connected, while keeping the handheld shell, screen, HUD, and pause controls visible.',
      'Road projection now shares one depth-to-screen helper between normal road bands and the immediate near-camera patch, reducing the visual bend on straight roads.',
      'Drift physics now tracks yaw angular velocity, reduces rear grip harder under handbrake, and lets rear lock build sustained spin unless the player countersteers.'
    ]
  },
  {
    date: '2026-07-05',
    time: '22:17 EDT',
    summary: 'Retuned race camera projection, left-stick steering, drift, hill force, and near-road rendering.',
    details: [
      'Race projection now reports third-person FOV around 45-55 degrees and first-person around 63-70 degrees, replacing the previous telephoto-feeling camera.',
      'Left thumbstick input now writes steering intent, then ramps and decays steering target separately from D-pad nudging.',
      'Handbrake input now applies stronger rear-wheel lock and rear-grip collapse so high-speed BRZ handbrake pulls produce sustained breakaway.',
      'Road grade now contributes gravity force to acceleration, so steep uphill ramps can slow a car and roll it backward.',
      'The closest camera road patch now uses perspective projection and clipped near points instead of collapsing into a flat rectangle.'
    ]
  },
  {
    date: '2026-07-05',
    time: '19:16 EDT',
    summary: 'Hid normal race telemetry by default and corrected high-speed steering physics.',
    details: [
      'Race telemetry now stays hidden during normal playtests unless enabled from the pause menu, while explicit diagnostic runs can still show diagnostic timing and telemetry overlays.',
      'The race pause overlay now includes a Telemetry On/Off row alongside ABS, Traction Control, and Transmission.',
      'High-speed front tire angle is now limited by wheelbase and available lateral grip before it affects yaw, replacing the too-sharp rotation blend with a bicycle-model yaw rate.',
      'Focused tests now cover telemetry visibility, pause-menu telemetry toggling, and plausible 60 mph turning radius/lateral-G limits for WRX, BRZ, and Civic dimensions.'
    ]
  },
  {
    date: '2026-07-05',
    time: '17:02 EDT',
    summary: 'Retuned race steering and added runtime ABS/Traction Control controls.',
    details: [
      'Analog steering now turns in more slowly and uses a lower highway-speed authority cap, making full-stick controller input less jerky at speed.',
      'Race playtests now carry ABS and Traction Control state, default both on, and expose both toggles alongside transmission mode in the pause overlay.',
      'Traction Control now cuts excessive driven-wheel launch force unless disabled, while handbrake input bypasses the aids enough to sustain rear slip for spin-turn attempts.',
      'The top playtest HUD button now opens the pause overlay instead of immediately ending the drive, matching the handheld pause flow.'
    ]
  },
  {
    date: '2026-07-05',
    time: '09:18 EDT',
    summary: 'Tightened race controller handbrake, per-wheel tire physics, third-person projection, and near-road rendering.',
    details: [
      'Real gamepad A now behaves as a held handbrake and clears immediately when released instead of remaining latched after other buttons are idle.',
      'Race physics now classifies each wheel as road, shoulder, or off-road, then applies wheel-specific surface grip to acceleration, braking, lateral grip, wheelspin, brake lock, yaw pull, tire slip, and terrain resistance.',
      'High-load braking, steering, and launch now share tire friction through a simple friction-circle cap, so BRZ brake-and-turn and dirt launches can overload the driven/rear tires.',
      'Third-person playtest drawing now projects the visible car from the physical car world pose while the camera follows behind it, keeping rendered position closer to the physics state.',
      'Mode 7 road and shoulder quads now go through a sanitized projected-quad draw helper to reduce nearest-band clipping, inverted polygons, and green ground lines bleeding through the road.'
    ]
  },
  {
    date: '2026-07-05',
    time: '08:36 EDT',
    summary: 'Improved race playtest tire breakaway, gamepad bindings, near-road rendering, and HUD details.',
    details: [
      'Plugged-in gamepads now use race-specific A handbrake, X shift up, B shift down, Select/Menu camera toggle, Start pause, RT throttle, and LT brake/reverse bindings.',
      'High-speed hard steering now feeds a rear breakaway model so rear tires can lose grip, create audible slip, and make car yaw outrun velocity yaw instead of only reducing speed.',
      'Race playtests now spawn behind the start line in both camera views, and projected near-road points stay renderable instead of dropping the closest quad.',
      'Road shoulders now render as visible surface-aware bands, and the car health diagram uses a smaller engine block plus a longer horizontal transmission block.'
    ]
  },
  {
    date: '2026-07-04',
    time: '22:50 EDT',
    summary: 'Calibrated race physics stats, surfaces, damage contact, and shoulders.',
    details: [
      'Displayed tuning stats now stay near documented stock WRX, BRZ, and Civic targets instead of reporting the WRX as a 7-second car while playtest physics are faster.',
      'Every exposed pre-race tuning row is now covered by a test that proves it changes either performance stats, brake force, gearing, or setup physics modifiers.',
      'Dirt and gravel grip were raised for mixed-surface routes so tarmac and rain tires remain usable off pavement, while snow remains meaningfully slippery.',
      'Side hazards now require lateral contact before applying panel damage, damage logs record the source, and road shoulders project closer to the road edge with surface-aware colors.'
    ]
  },
  {
    date: '2026-07-03',
    time: '23:48 EDT',
    summary: 'Stabilized Race playtest steering, skid recovery, automatic reverse, and road projection.',
    details: [
      'Mobile and digital steering now nudges/rates steering demand so quick D-pad taps make small corrections instead of instantly requesting full lock.',
      'Low-speed lateral skid is suppressed, tire slip recovers faster after controls settle, and tire wear now follows actual modeled slip rather than raw steering input.',
      'Automatic Go now always drives toward forward motion, even when rolling backward, while Reverse still brakes first and then backs up near a stop.',
      'Coasting now decays to a stop without dragging down the WRX top-speed calibration, and road projection uses car height with a less aggressive near plane over hills and crests.'
    ]
  },
  {
    date: '2026-07-03',
    time: '23:13 EDT',
    summary: 'Corrected race playtest physics toward a tire-limited simulator model.',
    details: [
      'Replaced the arcade-strength brake force with mass/friction-limited braking that can approach lockup under normal digital controls and physically lock under handbrake or overload.',
      'Race playtest now computes per-wheel grip from tire compound, pressure, tire damage, suspension damage, surface, and weather, then stores wheel-level brake lock, wheelspin, lateral slip, and audible slip state.',
      'Steering yaw now runs through a tire-force-style model with front and rear slip angles, lateral acceleration, scrub, and speed loss instead of direct steering-to-yaw rotation.',
      'Added first-pass gravity, airborne, roll, pitch, and rollover state so crests and extreme lateral load can affect the car instead of only changing 2D road progress.'
    ]
  },
  {
    date: '2026-07-03',
    time: '15:03 EDT',
    summary: 'Added pre-race tire selection, setup tuning, and tire-based race physics.',
    details: [
      'Race playtest car selection now uses a Select/Tuning/Start flow instead of immediately starting when a car row is pressed.',
      'Pre-race tuning exposes per-wheel Tarmac, Rain, Dirt, and Snow tire compound selection plus slider-style controls for tire pressure, final drive, camber, sway bars, springs, ride height, bump/rebound, aero, and differential settings.',
      'Race physics now folds the selected tire compounds, per-wheel pressure, current road surface, weather, and tire wear into grip, braking, steering authority, and tire wear rate.',
      'Shared desktop layout contracts now emit top-dropdown for desktop submenu/settings surfaces and validate mode surfaces against the centralized EDITOR_SURFACES registry.'
    ]
  },
  {
    date: '2026-07-03',
    time: '14:52 EDT',
    summary: 'Added BRZ/Civic test cars and made transmission mode a runtime setting.',
    details: [
      'Default race projects now include the 2022 Subaru WRX, 2022 Subaru BRZ, and 2022 Honda Civic Si as selectable test cars.',
      'BRZ and Civic tuning data now include real-car-inspired drivetrain, power, torque, mass, rev range, gearing, final drive, tire, and engine-profile defaults.',
      'Manual versus automatic is now chosen during playtest from the pause menu; the active transmission profile changes shift behavior, gearing, launch RPM, shift delay, engine sound profile, and auto-shift state without needing duplicate car entries.'
    ]
  },
  {
    date: '2026-07-03',
    time: '14:38 EDT',
    title: 'Shared editor surface ids are centralized',
    summary: 'The core editor shell surface names now live in one immutable EDITOR_SURFACES map.',
    details: [
      'Added EDITOR_SURFACES to the shared layout module for desktop, portrait, landscape, gamepad, rail, drawer, and work-surface ids.',
      'Moved the core shell contracts and required/suppressed mode-surface tables to consume that map instead of repeated raw strings.',
      'Added coverage that the surface map is frozen and connected to the desktop, landscape, gamepad, required, and suppressed surface contracts.'
    ]
  },
  {
    date: '2026-07-03',
    time: '14:34 EDT',
    title: 'Shared menu defaults are immutable',
    summary: 'The canonical placement and mode-contract constants are now deeply frozen.',
    details: [
      'Wrapped shared placement, gamepad surface, and mode-contract defaults in a small deep-freeze helper.',
      'Editors still receive independent structured clones, so runtime editor state remains mutable without risking shared default drift.',
      'Added coverage that both top-level and nested mode entries are frozen.'
    ]
  },
  {
    date: '2026-07-03',
    time: '14:33 EDT',
    title: 'Editor menu placements no longer share mutable defaults',
    summary: 'Each editor now receives an independent copy of the shared portrait, landscape, desktop, and gamepad placement map.',
    details: [
      'Changed shared menu spec initialization to deep-clone EDITOR_MENU_PLACEMENTS per editor, matching the existing mode-contract cloning behavior.',
      'Added coverage that mutating one editor placement cannot affect another editor or the shared placement defaults.',
      'This protects the cross-editor layout contract while the individual editor shells continue moving onto shared mode rules.'
    ]
  },
  {
    date: '2026-07-03',
    time: '14:30 EDT',
    title: 'Blank portrait menu roots are now guarded',
    summary: 'Shared menu validation now rejects accidental empty bottom-menu panels unless they are explicit dynamic runtime panels.',
    details: [
      'Added a shared PORTRAIT_DYNAMIC_EMPTY_SECTION_IDS contract for the few intentional runtime-populated panels.',
      'Validation now catches new portrait roots that resolve to an empty section, preventing blank mobile bottom-menu buttons from returning across editors.',
      'Current intentional dynamic panels remain Level Assets plus MIDI, SFX, and Cutscene Settings.'
    ]
  },
  {
    date: '2026-07-03',
    time: '14:27 EDT',
    title: 'Landscape renderers dropped right-origin root fallbacks',
    summary: 'Concrete editor renderers now use only the left-origin root drawer path for landscape root menus.',
    details: [
      'Removed stale right-overlay root drawer checks from Pixel/Tile, Level, Actor, MIDI, SFX, Cutscene, and Race renderer paths.',
      'Kept the right drawer role focused on active submenus, matching the requested landscape left-root/right-submenu model.',
      'Updated renderer source-contract tests so right-overlay root fallback checks cannot return unnoticed.'
    ]
  },
  {
    date: '2026-07-03',
    time: '14:24 EDT',
    title: 'Race playtest projection and steering tuned',
    summary: 'Race playtest roads now reach the near viewport, default terrain stays green, and D-pad steering turns in more gradually.',
    details: [
      'Reduced the near road sample distance so the projected road polygon reaches the bottom of the playtest viewport instead of clipping early.',
      'Unpainted roadside terrain now falls back to the grass palette even when the road surface is asphalt.',
      'Digital steering keeps full-stick intent, but binary D-pad input is capped to roughly half the old per-frame wheel movement so it no longer snaps instantly to full left or right.'
    ]
  },
  {
    date: '2026-07-03',
    time: '14:21 EDT',
    title: 'Landscape root drawers are always left-origin',
    summary: 'The shared landscape helper now keeps main root menus on the compact left rail and reserves the right side for submenus.',
    details: [
      'Removed the shared helper path that allowed root menu drawers to opt back into the right overlay.',
      'Stale callers that pass rootDrawerOverlayOrigin: right are now coerced back to left-origin plans.',
      'Updated UISpec, the lower-level UI contract, and layout coverage to match the requested left-root/right-submenu landscape model.'
    ]
  },
  {
    date: '2026-07-03',
    time: '14:19 EDT',
    title: 'LeftRail contract no longer implies mobile root navigation',
    summary: 'The shared UI contract now separates desktop left inspectors, landscape compact command rails, and portrait bottom-first menus.',
    details: [
      'Removed the stale component responsibility that called LeftRail a shared vertical navigation slot on mobile.',
      'Documented that portrait root navigation remains bottom-first, while landscape uses the compact command rail token and desktop uses the left inspector token.',
      'Added layout coverage so the old mobile-left-rail wording cannot return unnoticed.'
    ]
  },
  {
    date: '2026-07-03',
    time: '14:16 EDT',
    title: 'Canonical menu spec caught up with shared drawer owners',
    summary: 'UISpec now matches the shared menu contract for Pixel, Actor, MIDI, Cutscene, and Race.',
    details: [
      'Pixel now documents View as owner of zoom/grid/tile preview/onion, Tools as owner of eraser/clone-style tools, Select as selection modes only, and Canvas as canvas document operations.',
      'Actor States, MIDI Edit, and Cutscene Clips/Stage/Audio now document the same command ownership as the shared desktop drawers.',
      'Race now documents Race/Ground/Elevation/Sprites/Settings/Drive instead of stale Road/Surfaces/Weather rows, preserving inferred circuit versus destination behavior.'
    ]
  },
  {
    date: '2026-07-03',
    time: '14:13 EDT',
    summary: 'Tile Editor spec now matches shared command ownership.',
    details: [
      'Updated UISpec so the Tile drawer owns previous/next navigation only.',
      'Kept Edit Tile Art and Reset Override documented under Edit, matching the shared Tile menu spec and desktop command ownership rules.',
      'Added coverage preventing the stale duplicated Tile drawer wording from returning.'
    ]
  },
  {
    date: '2026-07-03',
    time: '14:12 EDT',
    summary: 'Race mobile playtest is reachable from the portrait menu.',
    details: [
      'Race Editor portrait root menus now include Drive alongside File, Race, Ground, Elevation, Sprites, and Settings.',
      'The Drive portrait submenu exposes Play/Test Drive so mobile users can open the car picker and start playtesting from the Race editor.',
      'Updated UISpec and coverage while keeping the standard bottom rail at Menu, Undo, Redo, and the contextual authoring action.'
    ]
  },
  {
    date: '2026-07-03',
    time: '14:10 EDT',
    summary: 'Portrait Settings placement is now contract-checked.',
    details: [
      'Shared editor menu validation now rejects portrait Settings placements outside the bottom sheet.',
      'The all-editor portrait placement coverage now verifies root menus stay on the bottom rail while submenu and Settings commands stay in the bottom sheet.',
      'This protects the current portrait direction without changing the working portrait renderers.'
    ]
  },
  {
    date: '2026-07-03',
    time: '14:08 EDT',
    summary: 'Actor desktop dropdowns now show shared Edit group breaks.',
    details: [
      'Actor Editor desktop dropdown buttons already receive shared startsEditActionRoleGroup metadata from the dropdown render plan.',
      'Added DOM CSS for role-group-start rows so Actor Edit drawers show a subtle top separator like the shared canvas dropdown renderer.',
      'Updated desktop menu coverage to keep the DOM and canvas drawer grouping behavior aligned.'
    ]
  },
  {
    date: '2026-07-03',
    time: '14:06 EDT',
    summary: 'Actor desktop ribbon text now matches shared clipping.',
    details: [
      'Actor Editor desktop left-ribbon title and subtitle now use overflow hidden, text-overflow ellipsis, and nowrap styling.',
      'This aligns the DOM-based Actor desktop chrome with the canvas editors, whose shared desktop ribbons already draw bounded labels.',
      'Added coverage so Actor desktop ribbon text cannot regress to overflowing inside the persistent left column.'
    ]
  },
  {
    date: '2026-07-03',
    time: '14:02 EDT',
    summary: 'Desktop context panels now clip long text consistently.',
    details: [
      'The shared RTG Studio desktop context panel now clips long titles, context rows, and status lines with the same label helper used by menu chrome.',
      'This applies to Pixel, Level, MIDI, SFX, Cutscene, Race, and embedded Tile canvas panels through the shared drawSharedDesktopContextPanel path.',
      'Added focused coverage so long desktop inspector text ends with an ellipsis instead of overflowing the left panel.'
    ]
  },
  {
    date: '2026-07-03',
    time: '13:58 EDT',
    summary: 'Race map segment labels and scale bar are more accurate.',
    details: [
      'Race Editor top-down maps now compute segment length label positions through a dedicated layout helper with explicit left/right side metadata.',
      'Visible route segments show real distance labels such as 500 m or 1.05 km beside the road, and the labels avoid the corner scale bar when they would collide.',
      'The map scale bar now chooses a real-world distance that fits the current zoom instead of stretching tiny distances to a misleading minimum width.'
    ]
  },
  {
    date: '2026-07-03',
    time: '13:55 EDT',
    summary: 'Desktop root-hit coverage now rejects old local object patterns.',
    details: [
      'Added regression checks that Pixel/Tile, Level, MIDI, SFX, and Cutscene do not rebuild top-menu root hit records with local desktopRootId or hoverRootId object shapes.',
      'The shared coverage now requires canvas top-menu roots to stay on createDesktopRootMenuHit() while Actor DOM roots stay on applyDesktopRootMenuDataset().',
      'This locks in the shared desktop top-menu metadata migration so future editor layout work does not drift back to per-editor hit records.'
    ]
  },
  {
    date: '2026-07-03',
    time: '13:53 EDT',
    summary: 'Actor desktop top-menu roots now use shared DOM metadata.',
    details: [
      'Added applyDesktopRootMenuDataset() beside the desktop root-hit helper so DOM top-menu roots expose the same root id, command surface, pointer type, activation, and kind metadata.',
      'Actor desktop top-menu buttons now call applyDesktopRootMenuDataset(btn, entry) instead of hand-writing only data-root-id.',
      'Updated coverage so Actor DOM top-menu roots and canvas top-menu roots remain auditable through the shared desktop metadata helpers.'
    ]
  },
  {
    date: '2026-07-03',
    time: '13:51 EDT',
    summary: 'Cutscene desktop root hits now use the shared helper.',
    details: [
      'Extended createDesktopRootMenuHit() to support prefixed ids while preserving the actual desktopRootId/rootId metadata.',
      'Cutscene desktop top-menu root buttons now use createDesktopRootMenuHit(button, null, { idPrefix: "desktop-root:" }) instead of plain copied bounds.',
      'Updated coverage so Pixel/Tile, Level, MIDI, SFX, Cutscene, and Race canvas editors stay on the shared desktop root-hit helper path.'
    ]
  },
  {
    date: '2026-07-03',
    time: '13:48 EDT',
    summary: 'Pixel, Tile, Level, and MIDI desktop root hits now use the shared helper.',
    details: [
      'Pixel desktop chrome and the embedded Tile Editor desktop chrome now create top-menu root hit records through createDesktopRootMenuHit(), while preserving hover-root switching metadata.',
      'MIDI desktop top-menu file/settings/tab bounds now come from the shared root-hit helper instead of mutating desktopRootId onto local bounds.',
      'Level desktop top-menu buttons now pass shared root-hit metadata through addUIButton(), and coverage now keeps Pixel/Tile, Level, MIDI, SFX, and Race on the shared helper path.'
    ]
  },
  {
    date: '2026-07-03',
    time: '13:44 EDT',
    summary: 'SFX and Race desktop top-menu root hits now use a shared helper.',
    details: [
      'Added createDesktopRootMenuHit() so desktop top-menu root buttons get normalized root id, bounds, command surface, pointer type, and activation metadata from one shared path.',
      'SFX desktop top-menu registration now uses the helper while keeping its existing dropdown-open action and history bypass behavior.',
      'Race and Car editor desktop top-menu registration now uses the helper while keeping the existing open/close dropdown toggle behavior.'
    ]
  },
  {
    date: '2026-07-03',
    time: '13:39 EDT',
    summary: 'Actor desktop dropdown metadata now uses the shared DOM helper.',
    details: [
      'Added applyDesktopDropdownCommandDataset() beside the canvas desktop dropdown hit helper so DOM dropdown rows and canvas hit targets normalize the same command metadata.',
      'Actor desktop dropdown rows now call the shared helper instead of hand-writing command surface, pointer type, row activation, source-root, and Edit role dataset fields.',
      'Added coverage for the shared DOM dataset helper and updated Actor desktop dropdown tests to keep the helper path in place.'
    ]
  },
  {
    date: '2026-07-03',
    time: '13:33 EDT',
    summary: 'Pixel and Level desktop dropdown hits now use the shared helper.',
    details: [
      'Pixel desktop dropdown button registration now calls createDesktopDropdownCommandHit() instead of hand-copying command surface, pointer type, and row activation fields.',
      'Level desktop dropdown rows now use the same shared helper, preserving source-root metadata while removing local top-dropdown/mouse/release fallbacks.',
      'Updated renderer coverage so Pixel, Level, MIDI, SFX, Cutscene, Race, and Car all stay on the shared desktop dropdown hit metadata path.'
    ]
  },
  {
    date: '2026-07-03',
    time: '13:29 EDT',
    summary: 'Shared menu validation now locks mode interaction semantics.',
    details: [
      'validateEditorMenuSpec() now rejects pointer-type and gesture-scroll drift from the shared renderer mode contracts.',
      'Portrait and landscape command surfaces and row activation are validated as bottom-sheet/right-drawer tap-release flows.',
      'Desktop release activation and gamepad work-surface overlay persistence are now covered by validator regression tests.'
    ]
  },
  {
    date: '2026-07-03',
    time: '13:26 EDT',
    summary: 'Shared menu validation now enforces single command ownership.',
    details: [
      'Moved the duplicate shared action ownership check into validateEditorMenuSpec() so the normal spec validation path catches repeated command rows.',
      'Added validator coverage for cross-section duplicates such as a Level tile command appearing in both Tiles and Assets.',
      'Adjusted negative validation fixtures so File/Edit/stale-section tests remain focused while still surfacing duplicate-owner mistakes when relevant.'
    ]
  },
  {
    date: '2026-07-03',
    time: '13:23 EDT',
    summary: 'Shared menu specs now reject duplicate command ownership.',
    details: [
      'Added a cross-editor regression that fails when the same shared action appears in more than one section for an editor.',
      'Level Assets remains a compact portrait category, but its shared action list no longer repeats Tile Paint, Tile Art, Actor Mode, Powerups, or Structures rows.',
      'Actor Preview now owns only Play Scene in the shared dropdown spec; State Graph and Hitbox Zones stay with Visuals and Collision.'
    ]
  },
  {
    date: '2026-07-03',
    time: '13:19 EDT',
    summary: 'Actor menus now use Preview instead of the stale Tools root.',
    details: [
      'Actor portrait roots now show File, Settings, States, and Preview so the compact action group matches the shared menu spec.',
      'Desktop View now owns only Fit View instead of repeating State Graph, Hitbox Zones, and Play Scene rows.',
      'Removed stale Actor Tools shared-menu references and updated menu-spec and portrait-model coverage.'
    ]
  },
  {
    date: '2026-07-03',
    time: '13:13 EDT',
    summary: 'Race Editor map now shows segment distances and a scale bar.',
    details: [
      'Top-down race segments now draw compact distance labels such as 850 m or 1.05 km next to the road line.',
      'Added an adaptive lower-corner map scale bar that picks readable distances based on current race map zoom and fit scale.',
      'Added regression coverage for segment labels, distance formatting, and scale-bar labels.'
    ]
  },
  {
    date: '2026-07-03',
    time: '13:09 EDT',
    summary: 'Actor menus now use one Settings drawer.',
    details: [
      'Removed the duplicate Actor shared menu section that repeated Actor Settings, Metadata, Aggression, and Loot Rules.',
      'Kept those rows in the Settings drawer as their single owner across desktop, landscape, portrait, and gamepad menu specs.',
      'Updated Actor portrait menu IDs and tests so the Settings tab uses the same shared root instead of a separate actor alias.'
    ]
  },
  {
    date: '2026-07-03',
    time: '13:05 EDT',
    summary: 'Race Editor portrait thumbstick now continuously pans the map.',
    details: [
      'Changed the Race Editor thumbstick so pointer drag controls knob deflection instead of directly dragging the map once.',
      'Holding the stick away from center now pans the race map every update frame, more like the Pixel Editor virtual thumbstick.',
      'Added regression coverage that panning continues while held and stops after release.'
    ]
  },
  {
    date: '2026-07-03',
    time: '13:03 EDT',
    summary: 'Race Editor Race menu can load the built-in test tracks directly.',
    details: [
      'Added Race menu rows for WeatherTech Raceway Laguna Seca, Nurburgring Nordschleife, Col de Turini, Ouninpohja, and Daytona Tri-Oval.',
      'Selecting a built-in track now inserts it into older race projects if needed, or refreshes/selects the existing built-in template.',
      'Added runtime coverage that the Race menu lists the track loaders and that Col de Turini and Daytona load with their expected snow/banking metadata.'
    ]
  },
  {
    date: '2026-07-03',
    time: '12:57 EDT',
    summary: 'Tightened built-in real-world race test track metadata.',
    details: [
      'Added explicit reference-basis labels and modeled road widths to WeatherTech Raceway Laguna Seca, Nurburgring Nordschleife, Col de Turini, Ouninpohja, and Daytona Tri-Oval.',
      'Added Daytona backstretch banking metadata alongside the existing turn and tri-oval banking facts.',
      'Added direct race-template aliases for Nordschleife, Nurburgring, and Daytona so the editor/test helpers resolve those common names.'
    ]
  },
  {
    date: '2026-07-03',
    time: '12:54 EDT',
    summary: 'Pixel desktop Canvas no longer duplicates View display toggles.',
    details: [
      'Removed Grid and Tile Preview from the shared Pixel Canvas drawer, leaving those display controls in View.',
      'Removed duplicate Grid and Onion Skin rows from the Pixel runtime Canvas menu.',
      'Kept portrait canvas quick controls unchanged while desktop/controller drawer ownership is clarified.'
    ]
  },
  {
    date: '2026-07-03',
    time: '12:50 EDT',
    summary: 'Cutscene desktop Stage no longer duplicates Master Volume.',
    details: [
      'Removed Master Volume from the Cutscene Stage drawer.',
      'Kept Master Volume in Audio with selected clip volume, fade, and loop controls.',
      'Updated shared spec and source-model coverage so scene/snap controls and audio controls stay separated.'
    ]
  },
  {
    date: '2026-07-03',
    time: '12:46 EDT',
    summary: 'Cutscene desktop Audio no longer duplicates Add media commands.',
    details: [
      'Removed Add Music and Add SFX from the Cutscene Audio drawer.',
      'Kept music and SFX insertion in Add, while Audio keeps selected clip volume, fade, loop, and master volume.',
      'Updated shared spec and source-model coverage for the Add/Audio split.'
    ]
  },
  {
    date: '2026-07-03',
    time: '12:43 EDT',
    summary: 'Cutscene desktop Timeline no longer duplicates View commands.',
    details: [
      'Removed workspace mode and timeline zoom rows from the Cutscene Timeline drawer.',
      'Kept playback and Step Frame in Timeline, with workspace and zoom controls owned by View.',
      'Updated shared menu spec and source-model tests to keep the split stable.'
    ]
  },
  {
    date: '2026-07-03',
    time: '12:39 EDT',
    summary: 'Cutscene desktop Settings no longer duplicates Stage and View commands.',
    details: [
      'Removed repeated scene duration, snap, master volume, and workspace view rows from the Cutscene Settings drawer.',
      'Kept scene and snap controls in Stage, and workspace/zoom controls in View.',
      'Updated shared spec and source-level coverage so Cutscene Settings stays clear of repeated drawer commands.'
    ]
  },
  {
    date: '2026-07-03',
    time: '12:35 EDT',
    summary: 'Actor desktop States no longer duplicates Edit commands.',
    details: [
      'Removed Duplicate State and Delete State from the shared Actor States drawer.',
      'Kept those commands in Edit with Copy/Paste State so state editing has one desktop owner.',
      'Updated coverage so the DOM Actor controller menus continue filtering drawer rows through the shared menu spec.'
    ]
  },
  {
    date: '2026-07-03',
    time: '12:32 EDT',
    summary: 'Tile desktop Tiles no longer duplicates Edit commands.',
    details: [
      'Removed Edit Tile Art and Reset Tile Override from the Tile runtime Tiles drawer.',
      'Kept those commands in Edit, where target-edit and destructive tile actions belong.',
      'Updated shared menu spec and coverage so Tiles remains focused on previous/next tile navigation.'
    ]
  },
  {
    date: '2026-07-03',
    time: '12:30 EDT',
    summary: 'MIDI desktop Settings no longer duplicates Grid and View commands.',
    details: [
      'Removed duplicate Quantize, Preview, and Contrast rows from the MIDI shared Settings drawer and runtime desktop controller menu.',
      'Left Quantize in Grid and Preview/Contrast in View so desktop drawers have one owner for each command.',
      'Updated coverage so MIDI Settings stays clear of repeated workflow commands.'
    ]
  },
  {
    date: '2026-07-03',
    time: '12:26 EDT',
    summary: 'SFX desktop Settings no longer duplicates the View Loop command.',
    details: [
      'Removed the redundant Loop row from the SFX shared Settings drawer and runtime desktop controller menu.',
      'Kept Loop in View, where it controls playback/preview behavior.',
      'Updated menu coverage so the SFX Settings drawer stays clear of duplicate View commands.'
    ]
  },
  {
    date: '2026-07-03',
    time: '12:22 EDT',
    summary: 'Race Test Drive now lives only in the Drive drawer.',
    details: [
      'Removed Test Drive from the Race authoring drawer in the shared Race menu spec.',
      'Kept Test Drive available through the dedicated Drive drawer and existing bottom/context play actions.',
      'Added shared spec coverage so Race remains focused on route editing while Drive owns playtesting.'
    ]
  },
  {
    date: '2026-07-03',
    time: '12:19 EDT',
    summary: 'Race shared menu specs dropped stale unreachable sections.',
    details: [
      'Removed old Race Road, Surfaces, Scenery, and Weather sections now that the root model is Race, Ground, Elevation, Sprites, Settings, and Drive.',
      'Kept real terrain, edge, sprite, weather, and road-width commands reachable through the new authoring roots.',
      'Added shared validation that rejects sections not reachable from a root menu, portrait panel, or runtime alias.'
    ]
  },
  {
    date: '2026-07-03',
    time: '12:13 EDT',
    summary: 'Level desktop Playtest now has one top-menu home.',
    details: [
      'Removed Playtest from the shared Level File and View drawer specs so desktop File remains document-focused and View remains zoom-focused.',
      'Changed Level getLevelFileMenuItems() to exclude Playtest by default while preserving the explicit mobile drawer opt-in path.',
      'Updated desktop dropdown coverage so Playtest lives in the Level Playtest drawer instead of being duplicated in File and View.'
    ]
  },
  {
    date: '2026-07-03',
    time: '12:08 EDT',
    summary: 'Shared menu validation now keeps File actions out of non-File drawers.',
    details: [
      'Added a shared validator guard that rejects exact File-scoped actions such as Save, Export, Import, and Exit to Main Menu outside the File section.',
      'Added regression coverage using a Cutscene Settings drawer drift case so document actions stay in the desktop File dropdown.',
      'This protects the desktop app-style menu model as more editor-specific drawers are cleaned up.'
    ]
  },
  {
    date: '2026-07-03',
    time: '12:04 EDT',
    summary: 'Cutscene export is consolidated into the File drawer on desktop.',
    details: [
      'Removed the Cutscene top-level Export root from the shared desktop/controller menu spec.',
      'Kept MP4 export reachable through the File drawer, where the existing Export MP4 command already lives.',
      'Updated UISpec and shared menu coverage so Cutscene File owns export behavior and the standalone Export drawer stays absent.'
    ]
  },
  {
    date: '2026-07-03',
    time: '11:59 EDT',
    summary: 'Cutscene desktop left panel now stays contextual instead of duplicating Add commands.',
    details: [
      'Removed the Cutscene desktop Add shortcut block from the persistent left panel.',
      'The Add commands remain available through the desktop top Add dropdown, matching the shared desktop drawer model.',
      'Updated source coverage so the Cutscene left panel is limited to document, selection, transport, and status context.'
    ]
  },
  {
    date: '2026-07-03',
    time: '11:52 EDT',
    summary: 'Race Editor root menus now match the shared authoring modes across layouts.',
    details: [
      'Changed the Race Editor shared root list from Road/Surfaces/Scenery/Weather to Race/Ground/Elevation/Sprites/Settings.',
      'Kept desktop File, Edit, and View roots intact so desktop still behaves like an app menu bar while editor-specific drawers match portrait authoring modes.',
      'Updated UISpec and Race layout coverage so desktop, landscape, and gamepad roots stay aligned with the Race Editor portrait workflow.'
    ]
  },
  {
    date: '2026-07-03',
    time: '11:48 EDT',
    summary: 'Race Editor test tracks now carry structured real-world reference facts.',
    details: [
      'Added referenceFacts metadata to the built-in WeatherTech Raceway, Nurburgring Nordschleife, Col de Turini, Ouninpohja, and Daytona Tri-Oval templates.',
      'Captured per-track facts such as source length, surface type or sequence, elevation, signature sections, snow transition, and Daytona banking angles.',
      'Expanded race data coverage so these reference facts are tested alongside route length, surface, hazards, and circuit versus destination behavior.'
    ]
  },
  {
    date: '2026-07-03',
    time: '11:45 EDT',
    summary: 'Gamepad menu surface names are now centralized in the shared menu spec.',
    details: [
      'Added GAMEPAD_MENU_PLACEMENT_SURFACES and GAMEPAD_MENU_RENDER_SURFACES so placement aliases and renderer surfaces stop repeating hard-coded strings.',
      'Validation now checks gamepad root, submenu, settings, and command surfaces through those constants.',
      'Added coverage that every editor maps the slide-out placement alias to the explicit left-slide-out-drawer render surface.'
    ]
  },
  {
    date: '2026-07-03',
    time: '11:40 EDT',
    summary: 'Pixel and Level gamepad menu-state inputs now match the other editors.',
    details: [
      'Changed Pixel and Level getGamepadMenuState() to pass Boolean(this.game?.input?.isGamepadConnected?.()) into resolveGamepadMenuState().',
      'This aligns their shared gamepad slide-out decision inputs with Actor, SFX, Cutscene, Race, and Car.',
      'Added source coverage so those helpers keep normalized boolean controller state instead of passing the raw optional call result.'
    ]
  },
  {
    date: '2026-07-03',
    time: '11:37 EDT',
    summary: 'Level layout now uses the centralized gamepad menu-state helper.',
    details: [
      'Replaced a bad-signature direct resolveGamepadMenuState() call in Level layout bounds with this.getGamepadMenuState(width, height).',
      'This keeps gamepad slide-out rail reservation tied to the same active menu state used by Level draw and controller overlay paths.',
      "Added regression coverage that rejects the old resolveGamepadMenuState('level', ...) call shape."
    ]
  },
  {
    date: '2026-07-03',
    time: '11:34 EDT',
    summary: 'All older editor shells now share Race/Car mobile device detection.',
    details: [
      'Changed Pixel, Level, Actor, MIDI, SFX, and Cutscene isMobileLayout() helpers to accept game.deviceIsMobile or game.isMobile.',
      'This keeps the shared viewport resolver from classifying the same mobile device differently between editors.',
      'Added source coverage that rejects returning to game.isMobile-only detection in those editor shells.'
    ]
  },
  {
    date: '2026-07-03',
    time: '11:31 EDT',
    summary: 'Pixel and Level runtime landscape checks now use the shared landscape-touch mode.',
    details: [
      'Changed Level thumbstick suppression to check activeViewportMode === landscape-touch instead of the stale landscape alias.',
      'Changed Pixel mobile drawer landscape routing to use landscape-touch/gamepad only for live viewport state.',
      'Updated regression coverage so runtime editor code rejects the old activeViewportMode === landscape checks.'
    ]
  },
  {
    date: '2026-07-03',
    time: '11:27 EDT',
    summary: 'Race and Car gamepad menus now keep root and submenu state separate.',
    details: [
      'Changed the gamepad Menu action so it opens the left root rail without also marking a submenu open.',
      'Changed B/back from a gamepad submenu to return to the root rail with the submenu flag cleared.',
      'Updated Race/Car layout coverage so root and slide-out submenu states must remain mutually exclusive.'
    ]
  },
  {
    date: '2026-07-03',
    time: '11:23 EDT',
    summary: 'Race Editor now includes five real-world-inspired test tracks.',
    details: [
      'Added built-in race templates for WeatherTech Raceway Laguna Seca, Nurburgring Nordschleife, Col de Turini, Ouninpohja, and Daytona Tri-Oval.',
      'Modeled approximate route length, circuit versus destination behavior, surface transitions, elevation profiles, co-driver calls, and signature hazards such as the Corkscrew, Turini snowline, Ouninpohja jumps, and Daytona banking.',
      'Expanded race data coverage so the default race project exposes these tracks and their key length/surface/signature features.'
    ]
  },
  {
    date: '2026-07-03',
    time: '11:14 EDT',
    summary: 'Editor code no longer uses raw mobile orientation helpers outside uiSuite.',
    details: [
      'Changed the Level top playtest visibility helper to resolve mode through resolveEditorViewportModeFlags() instead of calling the raw portrait-layout helper.',
      'Removed the stale SFX raw portrait-layout helper import.',
      'Added coverage that Level and SFX editor sources reject raw portrait/landscape helper drift outside the shared uiSuite compatibility helpers.'
    ]
  },
  {
    date: '2026-07-03',
    time: '11:11 EDT',
    summary: 'Pixel mobile layout planning now uses the shared viewport resolver.',
    details: [
      'Changed buildPixelMobileEditorLayout() so its fallback mode calculation calls resolveEditorViewportModeFlags() instead of raw portrait/landscape helper checks.',
      'Dropped the raw mobile orientation helper imports from PixelStudio.',
      'Added coverage that the standalone Pixel/Tile layout helper accepts editorId/gamepad context and rejects raw orientation helper drift.'
    ]
  },
  {
    date: '2026-07-03',
    time: '11:07 EDT',
    summary: 'MIDI File drawer viewport-mode coverage now rejects raw mobile helper drift.',
    details: [
      'Tightened the MIDI File menu regression test so sticky Exit must come from activeViewportMode instead of a fresh mobile-landscape calculation.',
      'Added coverage that MidiComposerCore no longer imports or calls raw portrait/landscape layout helpers for this desktop-versus-touch File drawer path.',
      'This protects touch-capable desktop sessions from inheriting mobile File drawer behavior.'
    ]
  },
  {
    date: '2026-07-03',
    time: '11:01 EDT',
    summary: 'Race playtest road scale, ground motion, and steering wheel readout now use real-world references.',
    details: [
      'Changed Race playtest lane markers to a 10-foot white dash followed by a 30-foot gap so road speed has a recognizable highway reference.',
      'Changed side terrain banding to follow physical road distance instead of the exaggerated speed visual multiplier, leaving the highway markers to carry the speed cue.',
      'Changed the visible steering wheel to show full 540-degree lock at rest but only about 20 degrees at 100 mph, while keeping D-pad input as full virtual-stick deflection for tap modulation.',
      'Added a Race editor road-length readout in kilometers so route scale is visible while editing.'
    ]
  },
  {
    date: '2026-07-03',
    time: '06:41 EDT',
    summary: 'Level File drawer sticky Exit now follows activeViewportMode.',
    details: [
      'Changed the Level File drawer sticky-exit decision from a repeated isMobileLandscapeLayout() call to activeViewportMode === landscape.',
      'Portrait and landscape touch still keep Exit pinned, while desktop stays on the desktop drawer behavior.',
      'Extended the Level active-mode coverage to reject the old raw landscape helper in that drawer path.'
    ]
  },
  {
    date: '2026-07-03',
    time: '06:39 EDT',
    summary: 'Level touch thumbstick suppression now follows activeViewportMode.',
    details: [
      'Changed the Level pointer-down thumbstick guard from a fresh isMobileLandscapeLayout() check to activeViewportMode === landscape.',
      'This keeps the landscape drawer/thumbstick interaction tied to the same resolved mode used by the renderer.',
      'Updated shared editor coverage to reject the old raw mobile-landscape helper in that pointer path.'
    ]
  },
  {
    date: '2026-07-03',
    time: '06:37 EDT',
    summary: 'SFX portrait draw routing now uses the resolved viewport mode directly.',
    details: [
      'Changed the SFX main draw portrait branch from a repeated isMobilePortraitLayout() calculation to the resolved isMobilePortrait flag.',
      'This keeps SFX desktop, portrait, landscape, and gamepad decisions flowing through resolveSfxViewportMode().',
      'Updated the portrait menu model coverage so the duplicate raw portrait check cannot return in that draw branch.'
    ]
  },
  {
    date: '2026-07-03',
    time: '06:35 EDT',
    summary: 'Actor desktop dropdowns now follow the shared actor menu spec ordering.',
    details: [
      'Imported getEditorMenuSection() into ActorEditor and filtered local desktop actions through the canonical shared actor section action list.',
      'This keeps the DOM-based Actor editor aligned with the shared File/Edit/View/States drawer contracts used by the canvas editors.',
      'Added source coverage so Actor desktop menus cannot silently return to unbounded local action ordering.'
    ]
  },
  {
    date: '2026-07-03',
    time: '06:30 EDT',
    summary: 'Pixel drawer and clone-tool prompts now follow the resolved editor viewport mode.',
    details: [
      'Changed Pixel mobile drawer landscape branching to use activeViewportMode instead of re-checking raw mobile layout state.',
      'Changed clone-tool source/target guidance to use isTouchViewportMode() so desktop sessions keep desktop-style instructions.',
      'Added source coverage around the Pixel drawer and clone prompt paths to prevent raw mobile detection from returning there.'
    ]
  },
  {
    date: '2026-07-03',
    time: '06:27 EDT',
    summary: 'MIDI note snapping now follows activeViewportMode for desktop versus touch behavior.',
    details: [
      'Changed snapTick() and snapTickForTrack() to use activeViewportMode rather than raw isMobileLayout().',
      'Desktop MIDI grid placement now keeps round-to-nearest snapping even on touch-capable desktop hardware.',
      'Added source coverage so those snapping paths cannot drift back to raw mobile checks during the editor standardization work.'
    ]
  },
  {
    date: '2026-07-03',
    time: '06:22 EDT',
    summary: 'Race playtest steering now maps held D-pad input to full virtual stick lock faster, leaving speed-sensitive damping in tire/yaw authority instead of making the wheel itself sluggish.',
    details: [
      'Increased binary and analog virtual wheel response so tapping/holding the on-screen D-pad feels closer to pushing a controller stick fully left or right.',
      'Raised the high-speed steering authority floor modestly so the car responds at highway speed while still limiting tire angle through physics.',
      'Updated race steering tests to keep full-lock D-pad input separate from speed-damped tire authority.'
    ]
  },
  {
    date: '2026-07-03',
    time: '06:19 EDT',
    title: 'MIDI interaction viewport mode',
    details: [
      'Changed MIDI settings-click routing to use activeViewportMode === portrait for the portrait workspace exception.',
      'Changed MIDI note resize handle sizing to use activeViewportMode instead of raw device mobile state.',
      'Extended MIDI pointer/grid coverage to guard both interaction branches.'
    ]
  },
  {
    date: '2026-07-03',
    time: '06:16 EDT',
    title: 'MIDI modal orientation viewport mode',
    details: [
      'Changed MIDI Settings panel stacked layout detection to use activeViewportMode === portrait.',
      'Changed the MIDI instrument-picker modal to size from activeViewportMode instead of raw device mobile state.',
      'Extended MIDI settings/modal coverage to guard both orientation branches.'
    ]
  },
  {
    date: '2026-07-03',
    time: '06:13 EDT',
    title: 'MIDI File drawer viewport mode',
    details: [
      'Changed MIDI File drawer rendering to use activeViewportMode instead of raw device mobile state.',
      'This keeps desktop File drawer width, row sizing, and sticky Exit behavior tied to the shared desktop/touch mode contract.',
      'Extended MIDI File menu coverage to reject the old raw isMobileLayout branch in drawFilePanel.'
    ]
  },
  {
    date: '2026-07-03',
    time: '06:10 EDT',
    title: 'MIDI Song overlay viewport mode',
    details: [
      'Changed MIDI Song selection menu labels and button sizes to use activeViewportMode for portrait versus desktop/touch behavior.',
      'Changed MIDI Song split and shift tool hit targets to size from activeViewportMode instead of raw device mobile state.',
      'Changed MIDI Song automation markers/keyframes to use activeViewportMode and added focused coverage for the Song edit overlay cluster.'
    ]
  },
  {
    date: '2026-07-03',
    time: '06:08 EDT',
    title: 'MIDI button typography viewport mode',
    details: [
      'Changed MIDI drawButton typography sizing to use activeViewportMode instead of raw device mobile state.',
      'Changed MIDI drawToggle label sizing to use activeViewportMode so desktop sessions keep desktop-sized labels even on touch hardware.',
      'Added focused coverage for the MIDI shared button primitives.'
    ]
  },
  {
    date: '2026-07-03',
    time: '06:05 EDT',
    title: 'Pixel gamepad viewport mode',
    details: [
      'Changed Pixel and Tile gamepad menu state to resolve the current editor viewport mode before calling the shared gamepad menu helper.',
      'The shared helper now receives viewportMode.isMobileViewport instead of raw device mobile state, preventing desktop-capable sessions from inheriting touch landscape controller behavior.',
      'Extended Pixel gamepad mode coverage so this resolver path stays tied to resolvePixelViewportMode.'
    ]
  },
  {
    date: '2026-07-03',
    time: '06:03 EDT',
    title: 'Level draw path viewport cleanup',
    details: [
      'Changed the Level Editor minimap overlay sizing to use activeViewportMode for desktop versus touch layout.',
      'Changed the top playtest button and enemy-info overlay sizing to use the same resolved viewport mode as updateLayoutBounds.',
      'Changed Level tooltip rendering to keep hover/tooltips desktop-only through activeViewportMode and added focused coverage for these draw-path gates.'
    ]
  },
  {
    date: '2026-07-03',
    time: '06:01 EDT',
    title: 'MIDI desktop density cleanup',
    details: [
      'Changed MIDI transport bar sizing to use activeViewportMode instead of raw isMobileLayout.',
      'Changed MIDI instrument panel sizing to use activeViewportMode so desktop keeps desktop density on touch-capable devices.',
      'Changed MIDI track-list row sizing to use activeViewportMode and extended the all-editor menu model coverage for these helpers.'
    ]
  },
  {
    date: '2026-07-03',
    time: '05:57 EDT',
    title: 'Race D-pad steering response',
    details: [
      'Changed D-pad, keyboard, and touch-D-pad steering to drive the virtual wheel toward full lock much faster, matching the feel of a fully deflected controller stick.',
      'Kept analog stick input proportional and left speed-based steering authority in the physics layer so high-speed steering remains damped instead of twitchy.',
      'Tightened race playtest coverage so the first-frame D-pad response must be clearly responsive at launch and highway speed.'
    ]
  },
  {
    date: '2026-07-03',
    time: '05:53 EDT',
    title: 'MIDI tab and top bars',
    details: [
      'Changed MIDI tab bar sizing to use activeViewportMode instead of raw isMobileLayout.',
      'Changed the top sequencer bar row stacking and control sizing to use activeViewportMode.',
      'Extended MIDI desktop layout coverage so those helpers reject raw mobile sizing branches.'
    ]
  },
  {
    date: '2026-07-03',
    time: '05:50 EDT',
    title: 'MIDI mixer viewport mode',
    details: [
      'Changed MIDI mixer row sizing to use activeViewportMode for desktop versus touch density.',
      'This keeps mixer rows at desktop density on touch-capable desktop sessions.',
      'Extended MIDI instrument/mixer panel coverage to reject the old raw isMobileLayout branch in the mixer helper.'
    ]
  },
  {
    date: '2026-07-03',
    time: '05:48 EDT',
    title: 'MIDI song tab viewport mode',
    details: [
      'Changed MIDI Song tab timeline sizing to use activeViewportMode for desktop versus touch layout.',
      'Changed portrait detection in the Song tab to activeViewportMode === portrait instead of re-running raw mobile portrait checks.',
      'Expanded the MIDI desktop layout coverage so both grid controls and song tab mode setup reject raw isMobileLayout branching.'
    ]
  },
  {
    date: '2026-07-03',
    time: '05:44 EDT',
    title: 'MIDI grid control sizing',
    details: [
      'Changed MIDI grid controls to derive desktop versus touch sizing from activeViewportMode.',
      'This removes a raw isMobileLayout branch from the desktop grid controls path so touch-capable desktop sessions keep desktop row density.',
      'Updated the all-editor menu model coverage to reject the old raw mobile check in that helper.'
    ]
  },
  {
    date: '2026-07-03',
    time: '05:42 EDT',
    title: 'Pixel toolbar viewport mode',
    details: [
      'Changed Pixel mobile toolbar portrait branching to use activeViewportMode === portrait.',
      'Removed raw isMobileLayout/isMobilePortraitLayout checks from that helper so desktop sessions do not inherit portrait bottom-rail behavior.',
      'Added coverage around the Pixel toolbar helper inside the desktop/mobile chrome suppression tests.'
    ]
  },
  {
    date: '2026-07-03',
    time: '05:38 EDT',
    title: 'Pixel File clipboard cleanup',
    details: [
      'Removed duplicate Copy and Paste rows from the Pixel File menu extras.',
      'Kept Pixel clipboard commands in the Edit drawer alongside Undo, Redo, Cut, and Clear Selection.',
      'Expanded the all-editor File builder guard so File menus reject history and common clipboard command rows.'
    ]
  },
  {
    date: '2026-07-03',
    time: '05:35 EDT',
    title: 'File and Edit menu separation',
    details: [
      'Removed Undo and Redo from the shared File menu baseline so File drawers consistently start with New, Save, Save As, Open, Export, and Import.',
      'Cleaned stale File-history settings out of Pixel, Level, Actor, MIDI, SFX, and Cutscene file menu builders.',
      'Added all-editor coverage that rejects Undo/Redo history commands or disabled history placeholders inside File menu builders.'
    ]
  },
  {
    date: '2026-07-03',
    time: '05:27 EDT',
    title: 'Race desktop playtest controls',
    details: [
      'Audited desktop dropdown release handling across the canvas editors and found Race/Car playtest HUD buttons still firing on pointer down.',
      'Changed Race/Car desktop playtest Pause, Return, Main Menu, and End Drive HUD controls to use the shared pending release-hit path.',
      'Added coverage that desktop playtest HUD controls wait for release and cancel cleanly if the pointer moves off the button.'
    ]
  },
  {
    date: '2026-07-03',
    time: '05:25 EDT',
    title: 'Race steering input tuning',
    details: [
      'Changed race playtest steering so D-pad, keyboard, and full analog stick all request full virtual wheel deflection.',
      'Moved high-speed steering limits into the physics steering authority instead of capping the input target itself.',
      'Raised binary steering response so held D-pad feels like a fully deflected controller stick, while release-to-center and highway-speed damping remain covered by tests.'
    ]
  },
  {
    date: '2026-07-03',
    time: '05:18 EDT',
    title: 'Race and Car File menu contract',
    details: [
      'Strengthened Race/Car coverage so both editors must expose the same shared File drawer item order.',
      'The test now verifies unsupported scaffold rows stay disabled while New and Exit remain active.',
      'The shared Exit to Main Menu footer must stay the final File row for Race and Car.'
    ]
  },
  {
    date: '2026-07-03',
    time: '05:17 EDT',
    title: 'Viewport resolver contract coverage',
    details: [
      'Added broad editor menu-model coverage requiring each shared-shell editor to expose exactly one local viewport resolver helper.',
      'The coverage now rejects scattered direct resolveEditorViewportModeFlags calls outside those helpers across Pixel/Tile, Level, Actor, MIDI, SFX, Cutscene, and Race/Car.',
      'This locks in the recent desktop, portrait, landscape, and gamepad mode cleanup work as a shared editor-shell invariant.'
    ]
  },
  {
    date: '2026-07-03',
    time: '05:16 EDT',
    title: 'Level shared viewport resolver',
    details: [
      'Level Editor now uses resolveLevelViewportMode() for updateLayoutBounds() and HUD-mode resolution.',
      'Level gamepad slide-out state now consumes the helper-provided isMobileViewport flag instead of passing raw isMobileLayout() into resolveGamepadMenuState().',
      'Updated Level gamepad coverage to require the helper path and reject raw mobile-state handoff inside getGamepadMenuState().'
    ]
  },
  {
    date: '2026-07-03',
    time: '05:15 EDT',
    title: 'Pixel shared viewport resolver',
    details: [
      'Pixel Studio now uses resolvePixelViewportMode() for the main Pixel draw path.',
      'Tile Picker rendering uses the same helper with editorId tile so Tile-specific menu contracts remain intact.',
      'Pixel zoom-to-fit now gets mobile, landscape, and desktop sizing flags through the helper instead of calling resolveEditorViewportModeFlags directly.'
    ]
  },
  {
    date: '2026-07-03',
    time: '05:14 EDT',
    title: 'Race and Car shared viewport resolver',
    details: [
      'Race Editor and Car Editor now route draw mode selection through resolveRaceViewportMode().',
      'Race/Car gamepad slide-out state now uses the resolved isMobileViewport flag from the same helper.',
      'Updated Race/Car gamepad coverage to require the helper path and reject the previous duplicate raw mobile-state handoff.'
    ]
  },
  {
    date: '2026-07-03',
    time: '05:13 EDT',
    title: 'SFX shared viewport resolver',
    details: [
      'SFX Editor now centralizes desktop, portrait, landscape, and gamepad mode resolution in resolveSfxViewportMode().',
      'The SFX gamepad slide-out state now uses the resolved isMobileViewport flag instead of directly reading isMobileLayout().',
      'Updated editor menu-model coverage to require the helper path and reject raw mobile state handoff for SFX gamepad menu planning.'
    ]
  },
  {
    date: '2026-07-03',
    time: '05:12 EDT',
    title: 'Pixel and Level desktop touch-mode cleanup',
    details: [
      'Pixel bone context actions now close mobile drawer state only in resolved touch viewport modes.',
      'Level gamepad panel navigation now includes mobile extras only outside desktop mode and keeps tooltip timing tied to activeViewportMode === desktop.',
      'Level UI button and hover tooltip handling now uses the resolved desktop mode instead of raw isMobileLayout().'
    ]
  },
  {
    date: '2026-07-03',
    time: '05:11 EDT',
    title: 'Level editor touch mode guards',
    details: [
      'Level Editor update-time thumbstick cleanup and panning now use activeViewportMode plus the shared touch-thumbstick surface gate.',
      'Panel tab drawer opening, File menu close/reset, haptics, and precision zoom now treat desktop as desktop even on touch-capable devices.',
      'The mobile context ribbon now draws only in resolved touch modes with a bottom-action-rail surface, preserving portrait and landscape touch behavior without leaking into desktop.'
    ]
  },
  {
    date: '2026-07-03',
    time: '05:10 EDT',
    title: 'MIDI desktop pedal board mode guard',
    details: [
      'MIDI Editor pedal-board overview now uses activeViewportMode === desktop before drawing inline pedal settings.',
      'This keeps touch-capable desktop sessions on the desktop pedal overview while preserving the existing portrait, landscape, embedded, and compact pedal panels.',
      'Updated broad editor menu coverage to reject the older !isMobileLayout() desktop overview gate.'
    ]
  },
  {
    date: '2026-07-03',
    time: '03:19 EDT',
    title: 'Pixel and Level desktop pointer mode guard',
    details: [
      'Pixel Editor desktop dropdown close/release handling and desktop canvas pan policy now use activeViewportMode === desktop.',
      'Level Editor desktop dropdown close/release handling now uses activeViewportMode === desktop.',
      'Updated broad editor coverage so Pixel and Level pointer paths remain tied to the renderer-selected shared mode instead of raw isMobileLayout() checks.'
    ]
  },
  {
    date: '2026-07-03',
    time: '03:16 EDT',
    title: 'MIDI shared viewport mode helper',
    details: [
      'MIDI Editor now uses resolveMidiViewportMode() for landscape grid checks, touch thumbstick mode checks, draw viewport mode resolution, and gamepad menu state.',
      'Desktop grid pan policy now keys off activeViewportMode === desktop, matching the renderer-selected mode before enabling middle/right mouse drag pan.',
      'Updated broad editor coverage so MIDI gamepad, landscape touch, and desktop grid pointer behavior stay aligned with the shared editor mode contract.'
    ]
  },
  {
    date: '2026-07-03',
    time: '03:14 EDT',
    title: 'Cutscene shared viewport mode helper',
    details: [
      'Cutscene Editor now stores viewportWidth and viewportHeight during draw and resolves gamepad state through resolveCutsceneViewportMode().',
      'computeLayout() uses the same helper, and pointer handling now derives mode and mouse/touch policy from the active viewport mode instead of reconstructing desktop/mobile state separately.',
      'Expanded broad editor coverage so Cutscene gamepad, desktop pointer, and layout decisions stay aligned with the shared editor mode contract.'
    ]
  },
  {
    date: '2026-07-03',
    time: '03:11 EDT',
    title: 'Actor shared viewport mode helper',
    details: [
      'Actor Editor now routes reset, render, collision-tool, gamepad menu, sidebar, and rail button layout decisions through resolveActorViewportMode().',
      'Direct window.innerWidth/window.innerHeight reads are centralized in getViewportSize() so Actor follows the same shared desktop, portrait, landscape, and gamepad mode resolver as the canvas editors.',
      'Expanded broad editor coverage to guard the Actor shared viewport helper and prevent local portrait/mobile checks from returning in the DOM editor shell.'
    ]
  },
  {
    date: '2026-07-03',
    time: '03:07 EDT',
    title: 'SFX hidden thumbstick pan guard',
    details: [
      'SFX Editor applyMobilePanJoystick() now exits unless the shared active viewport mode allows the touch-thumbstick surface.',
      'This prevents hidden or stale mobile thumbstick state from continuing to pan the SFX timeline when desktop or controller modes suppress touch chrome.',
      'Expanded broad editor source coverage so both SFX thumbstick rendering and update paths remain tied to canRenderEditorSurface().'
    ]
  },
  {
    date: '2026-07-03',
    time: '03:05 EDT',
    title: 'SFX thumbstick surface guard',
    details: [
      'SFX Editor drawMobilePanJoystick() now checks canRenderEditorSurface(this.activeViewportMode, touch-thumbstick) before drawing or positioning the shared thumbstick.',
      'This makes the helper safe even if stale mobile portrait or landscape flags survive while desktop or gamepad modes have suppressed touch chrome.',
      'The change keeps SFX aligned with the shared editor surface contract used by Pixel, Level, MIDI, Cutscene, Race, and Actor.'
    ]
  },
  {
    date: '2026-07-03',
    time: '02:59 EDT',
    title: 'Race playtest start, steering, and HUD tuning',
    details: [
      'Race playtest now spawns on the first route node facing the first segment so the car starts in the proper race direction.',
      'The start checker stripe renders ahead of the player, and point-to-point versus circuit behavior still comes from endpoint closure instead of a manual race-type toggle.',
      'The minimap player marker is larger and more directional, top playtest controls stay available for Pause, Return, and Main Menu, braking is stronger, and high-speed steering is damped further while stopped steering keeps full lock.',
      'Default road scale is wider than before without pushing the lane/car proportions outside the regression guardrails.'
    ]
  },
  {
    date: '2026-07-03',
    time: '02:57 EDT',
    title: 'SFX gamepad hint surface guard',
    details: [
      'SFX Editor controller hint bars now use canRenderEditorSurface() in both portrait and landscape render paths.',
      'This finishes the SFX surface-visibility pass by aligning hint bars with its already-guarded bottom rails and touch thumbstick surfaces.',
      'Updated broad editor coverage so SFX cannot regress to raw gamepadConnected hint rendering.'
    ]
  },
  {
    date: '2026-07-03',
    time: '02:54 EDT',
    title: 'Race and Car shared surface guards',
    details: [
      'Race Editor and Car Editor now use canRenderEditorSurface() for portrait action rails, landscape bottom tool options, and controller hint bars.',
      'The shared Race/Car shell now follows the same mode surface contract as the older canvas and DOM editors.',
      'Updated Race and broad editor coverage so gamepad and desktop modes cannot regress to unconditional touch chrome.'
    ]
  },
  {
    date: '2026-07-03',
    time: '02:51 EDT',
    title: 'Actor Editor shared surface guards',
    details: [
      'Actor Editor now records the shared resolved viewport mode during DOM render.',
      'Landscape bottom tool rail rendering and sizing now use canRenderEditorSurface() so gamepad slide-out mode does not keep touch landscape chrome.',
      'Actor controller hint bars are now gated through the same shared surface visibility used by the canvas editors.',
      'Updated the broad editor menu coverage to assert the Actor shared-surface contract.'
    ]
  },
  {
    date: '2026-07-03',
    time: '02:48 EDT',
    title: 'Pixel Editor shared surface guards',
    details: [
      'Pixel Editor main draw now records the shared resolved viewport mode before branching into desktop, portrait, landscape, or gamepad UI.',
      'Portrait action rail rendering, mobile zoom rail hit targets, touch thumbstick rendering, and touch thumbstick pointer capture now use canRenderEditorSurface().',
      'Tile Picker thumbstick chrome and Pixel controller hint bars now follow the same shared surface visibility contract.',
      'Updated broad editor coverage so Pixel cannot regress to raw mobile/gamepad checks for these surfaces.'
    ]
  },
  {
    date: '2026-07-03',
    time: '02:44 EDT',
    title: 'Level Editor shared surface guards',
    details: [
      'Level Editor now stores the shared resolved viewport mode for renderer and pointer decisions.',
      'Portrait action rail, landscape zoom/tool rail, touch thumbstick rendering, thumbstick hit testing, and the controller hint bar are now gated through canRenderEditorSurface().',
      'Desktop and gamepad modes no longer inherit Level mobile chrome or stale touch hit targets through local mobile checks.',
      'Updated the broad editor menu model coverage to assert the Level shared-surface guard behavior.'
    ]
  },
  {
    date: '2026-07-03',
    time: '02:38 EDT',
    title: 'Race playtest projection and steering pass',
    details: [
      'Race playtest now keeps the car world position authoritative and projects it onto the authored route only for HUD progress, co-driver cues, minimap progress, and finish detection.',
      'Open tracks only finish when the car reaches the endpoint; circuits are inferred only when the start and end are actually connected.',
      'The minimap player marker is larger and reads as a directional car shape instead of a dot.',
      'Road scale, brake force, tire slide audio thresholds, and high-speed steering damping were retuned for a wider, less twitchy race feel.'
    ]
  },
  {
    date: '2026-07-03',
    time: '01:01 EDT',
    title: 'Tile Editor gamepad back behavior',
    details: [
      'Tile Editor gamepad menus now handle cancel/back with the same two-step flow as the shared controller contract.',
      'Pressing B from a Tile submenu returns to the Tile root categories instead of closing the whole drawer immediately.',
      'Pressing B again closes the Tile slide-out drawer and clears the local Tile gamepad focus state.',
      'Added coverage so the lightweight Tile picker cannot regress to generic mobile drawer close behavior in gamepad mode.'
    ]
  },
  {
    date: '2026-07-03',
    time: '00:58 EDT',
    title: 'Tile Editor gamepad slide-out menus',
    details: [
      'Tile Editor gamepad mode now builds a shared gamepad slide-out plan instead of falling through to the touch landscape right-submenu layout.',
      'The Tile picker Menu button opens root categories on the left, and choosing a root replaces that rail with the selected submenu on the same left slide-out surface.',
      'Tile gamepad submenu rows carry shared gamepad slide-out metadata while executing the existing Tile actions for File/Edit/View/Tiles/Properties.',
      'Added shared layout and PixelStudio coverage so Tile stays aligned with the controller menu contract used by the other editors.'
    ]
  },
  {
    date: '2026-07-03',
    time: '00:52 EDT',
    title: 'Race playtest direction and route inference',
    details: [
      'Race runtime behavior now infers loop versus point-to-point from connected route endpoints whenever playable geometry exists, instead of honoring stale manual race type flags.',
      'Closed the default Studio Sprint route data so its endpoints actually connect, while open-ended custom/generated routes finish back to the editor.',
      'Normalized generated-route and node-drag yaw math so the car starts behind the line facing the first route direction and moves forward consistently.',
      'Projected-road playtests now use the compact HUD path with Pause, Return, and Main controls; the minimap marker is a directional car shape instead of a dot.',
      'Widened the screen-space road projection, increased braking force, and further reduced binary steering sensitivity at high speed while preserving full steering lock when stopped.'
    ]
  },
  {
    date: '2026-07-03',
    time: '00:45 EDT',
    title: 'Tile Editor landscape shell',
    details: [
      'Tile Editor mobile landscape now renders a shared compact command rail with Menu, previous tile, next tile, and properties actions.',
      'Opening Menu now draws a left-origin root drawer and a right submenu drawer for Tile File/Edit/View/Tiles/Properties actions.',
      'Selected tile details moved into a shared bottom context rail with tile name, collision/property summary, and Back action.',
      'Added source coverage so the Tile landscape path stays on shared shell primitives instead of reverting to the standalone list layout.'
    ]
  },
  {
    date: '2026-07-03',
    time: '00:42 EDT',
    title: 'Tile Editor shared mode entry',
    details: [
      'Tile Editor now resolves viewport mode through the shared editor mode helper with editorId tile before rendering.',
      'The Tile render path retains both renderer modeContract and menu specModeContract, matching the shared entry-point rule used by the other editors.',
      'Desktop Tile rendering now clears stale touch thumbstick state through the shared desktop suppression behavior.',
      'Added coverage so Tile cannot drift back to local portrait/desktop checks while the landscape and gamepad menu work continues.'
    ]
  },
  {
    date: '2026-07-03',
    time: '00:39 EDT',
    title: 'Editor UI spec aligned with Tile and Race',
    details: [
      'Updated UISpec so Tile Editor is explicitly listed as a shared-shell editor with File, Edit, View, Tiles, and Properties desktop roots.',
      'Documented Tile Editor command ownership for tile navigation, art editing, property editing, collision toggles, and destructible toggles.',
      'Updated the Race Editor spec to describe inferred closed-loop versus point-to-point behavior from route endpoints instead of stale manual Circuit/Destination menu rows.',
      'Added spec coverage so Tile roots and the inferred Race route language stay locked to the shared menu contract.'
    ]
  },
  {
    date: '2026-07-03',
    time: '00:37 EDT',
    title: 'Tile Editor shared desktop shell',
    details: [
      'Promoted Tile Editor into the shared editor menu spec and UI contract so it participates in the same desktop, portrait, landscape, and gamepad layout rules as the other editors.',
      'Tile Editor desktop now builds its shell as Tile Editor, with top menu roots for File, Edit, View, Tiles, and Properties instead of reusing Pixel Editor draw/layer/frame roots.',
      'Added tile-specific dropdown commands for tile navigation, art editing, property editing, reset, collision toggles, and destructible toggles.',
      'Expanded shared layout, pointer-policy, and portrait/menu coverage so Tile Editor is included in all-editor UI regression checks.'
    ]
  },
  {
    date: '2026-07-03',
    time: '00:32 EDT',
    title: 'Race playtest route and traction pass',
    details: [
      'Race playtest now infers closed-loop versus point-to-point behavior from whether the route endpoints connect, instead of relying on a manual race type menu.',
      'Fixed launch orientation so playtests spawn behind the starting line facing the first route direction, with destination routes finishing back to the editor instead of wrapping.',
      'Added top playtest controls for Pause, Return, and Main, replaced the minimap dot with a directional car marker, widened the road projection, strengthened braking, and reduced high-speed steering sensitivity.',
      'Added tire screech audio hooks for pavement traction loss and rougher dirt/gravel/snow sliding.'
    ]
  },
  {
    date: '2026-07-03',
    time: '00:16 EDT',
    title: 'Landscape compact rail metadata',
    details: [
      'Added shared slot and surface metadata to compact landscape command rail actions.',
      'The Menu, Undo, Redo, and contextual quick-action rail now identifies itself as a fixed left-rail compact-landscape surface with tap-release activation and no gesture scrolling.',
      'Updated the editor UI contract and layout coverage so renderers keep the compact left rail separate from scrollable root drawers and right submenu drawers.'
    ]
  },
  {
    date: '2026-07-03',
    time: '00:16 EDT',
    title: 'Shared File exit footer guard',
    details: [
      'Added shared menu-spec validation so Exit to Main Menu must remain the final File command in every editor.',
      'Updated the desktop UI spec to document Exit as the File drawer footer after the shared New, Save, Save As, Open, Export, Import baseline.',
      'Extended cross-editor menu coverage so Pixel, Level, Actor, MIDI, SFX, Cutscene, Race, and Car all keep the same predictable File drawer exit placement.'
    ]
  },
  {
    date: '2026-07-03',
    time: '00:11 EDT',
    title: 'Race start direction guard',
    details: [
      'Added focused Race Editor coverage for non-straight starts so playtest spawn faces the first route direction instead of assuming a straight north-facing start.',
      'The guard verifies the car starts behind the starting line, matches the route yaw for both car and camera, and moves forward along that route heading when launching.'
    ]
  },
  {
    date: '2026-07-03',
    time: '00:09 EDT',
    title: 'Desktop pointer policy coverage',
    details: [
      'Tightened shared desktop pointer-policy tests across Pixel, Level, Actor, MIDI, SFX, Cutscene, Race, and Car.',
      'Explicitly separated editors that open right-click context menus from editors that use right-click as a pan fallback.',
      'Kept desktop browser-menu suppression, middle/right-drag panning, and hidden desktop thumbsticks covered in one shared policy test.'
    ]
  },
  {
    date: '2026-07-03',
    time: '00:06 EDT',
    title: 'Gamepad placement guard',
    details: [
      'Added direct shared menu spec validation for gamepad roots to stay on the left slide rail.',
      'Added direct validation for gamepad submenus and settings to use the left slide-out drawer.',
      'Added validation that gamepad command rows use the controller confirm-button activation model.'
    ]
  },
  {
    date: '2026-07-03',
    time: '00:04 EDT',
    title: 'Landscape placement guard',
    details: [
      'Added direct shared menu spec validation for landscape touch root menus to stay on the left rail.',
      'Added direct validation for landscape submenus and settings to stay on the right drawer.',
      'Added validation that landscape persistent context/tool space remains on the bottom rail.'
    ]
  },
  {
    date: '2026-07-03',
    time: '00:02 EDT',
    title: 'Portrait bottom placement guard',
    details: [
      'Added direct shared menu spec validation for portrait root menus to stay on the bottom rail.',
      'Added direct validation for portrait submenus to stay in bottom sheets.',
      'Covered the old top-tabs/top-sheet drift case with a focused regression test.'
    ]
  },
  {
    date: '2026-07-03',
    time: '00:00 EDT',
    title: 'Settings placement guard',
    details: [
      'Added shared menu spec validation that fails if desktop Settings placement is routed to the left panel.',
      'Covered the old left-panel settings placement with a focused regression test.',
      'Kept the desktop left panel role as persistent inspector context while enforcing dropdown drawers for settings commands.'
    ]
  },
  {
    date: '2026-07-02',
    time: '23:58 EDT',
    title: 'Desktop settings use dropdowns',
    details: [
      'Updated the shared desktop menu placement contract so Settings commands resolve to dropdown drawers instead of the left panel.',
      'Kept the desktop left panel contract as a persistent context inspector for active state summaries.',
      'Updated UISpec.md and layout tests so future editor work keeps desktop settings in the top-menu drawer model.'
    ]
  },
  {
    date: '2026-07-02',
    time: '23:55 EDT',
    title: 'Race/Car shared File drawer',
    details: [
      'Moved Race Editor and Car Editor File drawer rows onto the shared editor File menu builder.',
      'Kept the desktop baseline order New, Save, Save As, Open, Export, Import, with unavailable scaffold rows visible but disabled.',
      'Locked the Exit to Main Menu row into the same shared File drawer path used by the other editors.'
    ]
  },
  {
    date: '2026-07-02',
    time: '23:53 EDT',
    title: 'Race playtest free driving',
    details: [
      'Removed the neutral-steering yaw correction that was pulling the car back toward the route direction.',
      'Race playtest now keeps a free world-space car position for rendering and minimap display instead of snapping the camera back to route progress.',
      'Playtests still start facing the proper race direction, but destination finishes now exit back to the Race Editor instead of freezing at the finish line.'
    ]
  },
  {
    date: '2026-07-02',
    time: '23:48 EDT',
    title: 'Level desktop asset quick switches',
    details: [
      'Added a compact Assets block to the Level Editor desktop left inspector for Tiles, Actors, Powerups, and Structures.',
      'Each quick switch changes the active Level context and mode while preserving the shared top dropdown drawers as the primary command surface.',
      'Kept the desktop top-menu guard intact so hovering or opening drawers still does not mutate persistent context panels.'
    ]
  },
  {
    date: '2026-07-02',
    time: '23:44 EDT',
    title: 'Tile Editor desktop shell cleanup',
    details: [
      'Tile Editor desktop mode now uses the same shared Pixel desktop shell instead of a standalone picker screen.',
      'Added the horizontal top menu bar and shared dropdown drawer path so File/Edit/View-style desktop menus remain available while editing tile art and properties.',
      'Moved desktop Tile Editor context into a left ribbon/inspector showing selected tile, collision, slipperiness, conveyor, hazard, and destructible state.',
      'Kept the tile list inside a shared work-surface panel and left the mobile portrait/landscape picker flow intact.'
    ]
  },
  {
    date: '2026-07-02',
    time: '23:40 EDT',
    title: 'Race playtest start, finish, steering, minimap, and MIDI desktop controls',
    details: [
      'Race playtest now draws a fixed checker stripe in front of the player at launch and a finish checker stripe at the final node for point-to-point races.',
      'Widened the projected road for first-person and third-person playtest views, reduced high-speed steering lock/response, and aligned physics yaw to the same world path used by the renderer to prevent unexplained straight-road pull.',
      'Race minimap now draws the sampled world route, including generated and curved paths, with start/player/finish markers instead of relying only on editor node points.',
      'Cleaned the damage diagram by removing text labels and mirroring right-side suspension indicators inward.',
      'MIDI desktop moved instrument, note/chord, and bars controls into a compact left-panel Track Tools area so the grid header no longer carries mobile-style controls on desktop.'
    ]
  },
  {
    date: '2026-07-02',
    time: '23:30 EDT',
    title: 'Cutscene desktop contextual left panel',
    details: [
      'Added a compact Add area to the Cutscene desktop left context panel so Art, Actor, Text, Color Board, Music, SFX, Effect, and Pause are available without opening a top drawer.',
      'Updated Cutscene runtime Clips menu so clip-specific actions stay there while Copy, Cut, Paste, and Delete remain centralized in Edit.',
      'Added coverage that the Cutscene desktop left panel owns Add quick actions without merging dropdown command hits into the context panel.'
    ]
  },
  {
    date: '2026-07-02',
    time: '23:27 EDT',
    title: 'Desktop menu IA duplicate cleanup',
    details: [
      'Pixel shared Select menu now contains selection tools only; Copy, Cut, Paste, and Clear remain centralized under Edit.',
      'SFX View now contains display/navigation settings while Timeline owns transport commands, removing the duplicated Play/Stop/Start/End rows.',
      'Cutscene Clips now keeps clip-specific actions and leaves Copy/Cut/Paste/Delete in Edit.'
    ]
  },
  {
    date: '2026-07-02',
    time: '23:24 EDT',
    title: 'Pixel desktop tool drawers stay open',
    details: [
      'Pixel desktop dropdown rows now carry their source menu id so tool-palette commands can behave differently from File/Edit commands.',
      'Draw, Select, Tools, Layers, Frames, and Rigging dropdowns remain open after release activation, while File/Edit-style actions still close normally.',
      'Added menu model coverage for the keep-open rule and source menu metadata.'
    ]
  },
  {
    date: '2026-07-02',
    time: '23:22 EDT',
    title: 'Race scale and engine rev tuning',
    details: [
      'Narrowed default race road world width so a lane reads close to one car wide instead of the car/road scale feeling detached.',
      'Reduced third-person race car sprite scale and added regression coverage for the car-to-lane projection ratio.',
      'Changed highway lane markers to short world-sized dashes and made the synthesized engine rev sound respond more clearly to RPM, throttle, load, and rev limiter pulses.'
    ]
  },
  {
    date: '2026-07-02',
    time: '23:18 EDT',
    title: 'Shared mode surface visibility map',
    details: [
      'Added a surfaceVisibility map to shared editor mode contracts and specialized desktop, landscape, and gamepad shell helpers.',
      'Updated regression coverage so desktop, landscape touch, and gamepad plans expose the same required/suppressed surface visibility as the generic planner.',
      'Documented the surfaceVisibility contract in the editor UI shell contract so future renderers can query one mode object instead of scanning separate arrays.'
    ]
  },
  {
    date: '2026-07-02',
    time: '23:14 EDT',
    area: 'Desktop Editor UI',
    summary: 'Aligned Actor DOM dropdown row metadata with the shared desktop contract.',
    details: [
      'Actor desktop dropdown buttons now expose command surface, pointer type, and row activation datasets from activeSpecModeContract.',
      'This makes the DOM editor rows auditable against the same top-dropdown, mouse, release semantics used by the canvas desktop dropdown hit records.',
      'The editor UI contract now explicitly requires matching command metadata for canvas and DOM desktop dropdown rows.'
    ]
  },
  {
    date: '2026-07-02',
    time: '23:10 EDT',
    area: 'Shared Editor UI',
    summary: 'Threaded menu spec mode contracts into editor render paths.',
    details: [
      'resolveEditorViewportModeFlags now exposes specModeContract alongside modeContract so renderers can keep the shared menu-spec contract visible at mode-dispatch time.',
      'Pixel, Level, Actor, MIDI, SFX, Cutscene, Race, and Car top-level render paths now retain activeSpecModeContract before branching into desktop, portrait, landscape, or gamepad shells.',
      'Shared layout coverage now checks viewport flags and buildEditorMenuLayoutPlan expose the menu spec contract in addition to the renderer contract.'
    ]
  },
  {
    date: '2026-07-02',
    time: '23:05 EDT',
    area: 'Shared Editor UI',
    summary: 'Added spec-level mode contracts for every editor menu.',
    details: [
      'Each shared editor menu spec now exposes modeContracts for portrait, landscape touch, desktop, and gamepad.',
      'Menu spec validation now checks each mode contract against the spec placement root and submenu surfaces.',
      'New coverage compares spec contracts with renderer presentation and interaction contracts so desktop release menus, portrait bottom sheets, landscape right drawers, and gamepad confirm-button slide-outs stay aligned.'
    ]
  },
  {
    date: '2026-07-02',
    time: '23:02 EDT',
    area: 'Shared Editor UI',
    summary: 'Made fitting menu regions participate in tap-drag gesture handling.',
    details: [
      'The shared menu drag helper now recognizes registered menu regions with maxScroll 0, so a drag inside a fitting drawer can suppress accidental button activation while keeping scroll clamped.',
      'Race and Car action rows now register their shared menu gesture region even when the current row list fits without overflow.',
      'The editor UI contract now documents that menu gesture regions own tap-vs-drag behavior first and scrolling second.'
    ]
  },
  {
    date: '2026-07-02',
    time: '22:56 EDT',
    area: 'Race Playtest',
    summary: 'Retuned race scale, road markers, and engine rev feedback.',
    details: [
      'Default race lanes now project closer to one car width per lane, with the third-person car scaled larger against the road.',
      'Center lane dashes and yellow edge markers are now drawn from world-distance intervals so they move toward the camera as speed changes instead of sticking to screen rows.',
      'Race playtest now sends live RPM, throttle, redline, and load to a dedicated engine rev audio model, and Car Editor data/actions now carry an overrideable engine sound profile.'
    ]
  },
  {
    date: '2026-07-02',
    time: '22:40 EDT',
    area: 'Desktop Editor UI',
    summary: 'Moved Race/Car desktop End Drive into the Drive top drawer.',
    details: [
      'Race and Car desktop playtest sessions now expose End Drive through the Drive dropdown drawer when a playtest is active.',
      'The persistent left context panel stays informational instead of registering playtest command buttons.',
      'Race desktop tests now verify End Drive is a release-activated desktop dropdown item, matching the proper desktop app menu model.'
    ]
  },
  {
    date: '2026-07-02',
    time: '22:33 EDT',
    area: 'Desktop Editor UI',
    summary: 'Cleared stale mobile thumbstick state from Pixel desktop rendering.',
    details: [
      'Pixel desktop draw now resets the shared pan joystick whenever the active viewport mode is not mobile, preventing leftover mobile thumbstick geometry from surviving a mode switch.',
      'Added cross-editor source coverage that Pixel, Level, MIDI, SFX, and Cutscene clear or reset mobile thumbstick state on desktop paths.',
      'This keeps desktop editor chrome closer to a proper desktop app by removing mobile control state from desktop interaction surfaces.'
    ]
  },
  {
    date: '2026-07-02',
    time: '22:26 EDT',
    area: 'Shared Editor UI',
    summary: 'Brought Race Editor and Car Editor into the shared renderer mode-contract handoff.',
    details: [
      'RaceEditor now resolves viewportMode at the top of draw(), stores activeModeContract and activeViewportMode, and dispatches desktop, portrait, landscape, or mobile playtest from that shared mode decision.',
      'Race/Car desktop and landscape renderers retain the modeContract returned by the shared shell helpers, and gamepad slide-out rendering retains the gamepad menu modeContract.',
      'The shared editor layout test now includes Race and Car in the same renderer-entry contract guard as Pixel, Level, Actor, MIDI, SFX, and Cutscene.'
    ]
  },
  {
    date: '2026-07-02',
    time: '22:21 EDT',
    area: 'Shared Editor UI',
    summary: 'Threaded the shared viewport mode contract into the main editor renderer entry points.',
    details: [
      'Pixel, Level, Actor, MIDI, SFX, and Cutscene now retain viewportMode.modeContract before desktop, portrait, landscape, or gamepad render branches run.',
      'Actor collision editing keeps a separate collisionModeContract because it computes viewport mode for that sub-panel independently.',
      'The editor UI contract and layout tests now require renderer entry points to keep the shared mode contract available instead of rebuilding per-mode rules locally.'
    ]
  },
  {
    date: '2026-07-02',
    time: '22:15 EDT',
    area: 'Shared Editor UI',
    summary: 'Exposed the combined mode contract from viewport mode flags.',
    details: [
      'resolveEditorViewportModeFlags now returns modeContract next to the existing desktop, portrait, landscape, and gamepad booleans.',
      'Pixel, Actor, MIDI, Level, SFX, and Cutscene already call this resolver, so their render entry points can now consume the canonical mode contract without another lookup.',
      'The shared UI contract docs now require viewport mode flags to carry modeContract for renderer-level mode decisions.'
    ]
  },
  {
    date: '2026-07-02',
    time: '22:10 EDT',
    area: 'Shared Editor UI',
    summary: 'Aligned specialized shell helpers with the combined shared mode contract.',
    details: [
      'Desktop, landscape, and gamepad shell helpers now expose modeContract like buildEditorMenuLayoutPlan.',
      'Desktop and gamepad helpers now read presentation and interaction from the combined shared contract instead of hand-built literals.',
      'Landscape keeps its helper-specific optional right-rail and bottom-rail presentation adjustments while preserving shared required/suppressed surfaces and touch interaction semantics.'
    ]
  },
  {
    date: '2026-07-02',
    time: '22:04 EDT',
    area: 'Shared Editor UI',
    summary: 'Added a combined shared mode contract helper for editor renderers.',
    details: [
      'getEditorModeContract now returns required surfaces, suppressed surfaces, presentation, and interaction metadata as one renderer-facing object.',
      'buildEditorMenuLayoutPlan exposes that combined modeContract directly so editor code and tests can compare against one canonical source.',
      'The shared UI contract docs now tell editor renderers to use the combined contract instead of rebuilding per-mode rules locally.'
    ]
  },
  {
    date: '2026-07-02',
    time: '22:01 EDT',
    area: 'Shared Editor UI',
    summary: 'Connected rendered editor layout coverage to the shared mode contracts.',
    details: [
      'The rendered layout contract spec now imports the shared presentation and interaction constants used by the planner.',
      'Desktop, portrait, landscape, and gamepad runtime assertions now compare observed editor chrome to the expected top-menu, bottom-rail, right-drawer, and left-slide-out surfaces.',
      'Focused unit contract checks pass; Playwright execution is blocked in this Termux Android environment by Playwright unsupported-platform browser registry handling.'
    ]
  },
  {
    date: '2026-07-02',
    time: '21:56 EDT',
    area: 'Shared Editor UI',
    summary: 'Centralized shared presentation and interaction contracts per editor mode.',
    details: [
      'Portrait, landscape, desktop, and gamepad presentation surfaces now live in exported shared constants instead of inline planner literals.',
      'Pointer and activation semantics are centralized too: desktop release, touch tap-release, and gamepad A/B confirm/back behavior now validate per mode.',
      'The shared layout tests and UI contract docs now verify the constants, fallback lookup, and validator so editor-specific code cannot quietly drift.'
    ]
  },
  {
    date: '2026-07-02',
    time: '21:50 EDT',
    area: 'Race Editor',
    summary: 'Retuned race playtest road scale, speed perspective, and launch behavior.',
    details: [
      'Default race road width now maps to a narrower world-space lane while the third-person car renders larger relative to that road.',
      'High-speed playtest projection samples farther down the route and moves visual road stripes faster so 100+ mph reads less static.',
      'Race starts now hold camera/car yaw aligned to the road for the first moment in first gear, and the start line draws a close black/white checker band near launch.'
    ]
  },
  {
    date: '2026-07-02',
    time: '21:42 EDT',
    area: 'Shared Editor UI',
    summary: 'Aligned specialized shell helper metadata with the generic layout plan.',
    details: [
      'Desktop shell plans now expose the same presentation and interaction metadata as the generic desktop mode plan.',
      'Landscape touch shell plans now expose matching root drawer, right submenu, bottom rail, tap-release, and gesture-scroll metadata.',
      'The shared layout tests now compare specialized desktop, landscape, and gamepad helper semantics against the generic mode plan for every editor.'
    ]
  },
  {
    date: '2026-07-02',
    time: '21:38 EDT',
    area: 'Shared Editor UI',
    summary: 'Added generic presentation and interaction metadata to shared editor layout plans.',
    details: [
      'buildEditorMenuLayoutPlan now reports root, command, submenu, context, navigation, drawer, and replacement surfaces for every mode.',
      'Generic interaction metadata now distinguishes desktop release activation, portrait/landscape tap-release, and gamepad confirm-button activation.',
      'The shared layout tests verify the generic mode plan metadata for Pixel, Level, Actor, MIDI, SFX, Cutscene, Race, and Car.'
    ]
  },
  {
    date: '2026-07-02',
    time: '21:34 EDT',
    area: 'Shared Editor UI',
    summary: 'Made gamepad slide-out submenu semantics explicit across editors.',
    details: [
      'buildGamepadSlideOutMenuPlan now exposes presentation metadata for the left slide rail, left slide-out submenu, and root-replacement behavior.',
      'Controller submenu plans now identify as gamepad-slide-out surfaces with confirm-button row activation and controller-owned gesture scrolling.',
      'The shared layout tests now verify Pixel, Level, Actor, MIDI, SFX, Cutscene, Race, and Car all share the same gamepad slide-out semantics.'
    ]
  },
  {
    date: '2026-07-02',
    time: '21:31 EDT',
    area: 'Shared Editor UI',
    summary: 'Aligned every editor portrait menu model on an explicit bottom-rail contract.',
    details: [
      'Race Editor and Car Editor now expose named portrait menu model builders like the older editors.',
      'Every editor portrait menu model now reports portraitRootPlacement as bottom-rail, matching the requested portrait bottom-menu behavior.',
      'The portrait model tests now verify Pixel, Level, Actor, MIDI, SFX, Cutscene, Race, and Car all share the bottom-sized root menu contract.'
    ]
  },
  {
    date: '2026-07-02',
    time: '21:26 EDT',
    area: 'Shared Editor UI',
    summary: 'Moved filtered desktop drawer scroll metadata into the shared dropdown render plan.',
    details: [
      'buildDesktopDropdownRenderPlan now clamps scrollIndex after hidden, duplicate, and separator rows are resolved.',
      'The shared render plan now exposes maxScroll, visibleRows, scrollRegion, and mouse wheel scroll policy so long desktop drawers behave consistently across editors.',
      'The shared layout tests now cover filtered drawer scrolling, including hidden rows and out-of-range scroll state.'
    ]
  },
  {
    date: '2026-07-02',
    time: '21:22 EDT',
    area: 'Shared Editor UI',
    summary: 'Added shared desktop top-menu fit metadata across all editors.',
    details: [
      'Desktop top-menu plans now report whether root menus are compressed, whether overflow roots are hidden, and whether all root menus remain visible.',
      'The desktop shell tests now verify Pixel, Level, Actor, MIDI, SFX, Cutscene, Race, and Car all expose the same top-menu fit contract.',
      'The editor UI contract now documents the fit metadata so future desktop menu work uses the shared geometry instead of editor-specific guesses.'
    ]
  },
  {
    date: '2026-07-02',
    time: '21:17 EDT',
    area: 'Race Editor',
    summary: 'Tuned race playtest road/car scale and start-line launch behavior.',
    details: [
      'Default race roads now project closer to a two-lane scale instead of an oversized multi-lane highway, making speed read better against the car.',
      'The third-person car is wider relative to the road and high-speed projection samples farther ahead for a longer road perspective.',
      'Playtests still start in first gear, and the black/white checker stripe now renders near the launch pose with unit coverage protecting it.'
    ]
  },
  {
    date: '2026-07-02',
    time: '21:08 EDT',
    area: 'Shared Editor UI',
    summary: 'Added validation for shared mode surface contracts.',
    details: [
      'Added getEditorModeSurfaceContract so layout code and tests can query required/suppressed surfaces from one helper.',
      'Added validateEditorModeSurfaceContracts to reject missing lists, duplicates, and required/suppressed overlap.',
      'The editor UI contract now documents that a surface cannot be both required and suppressed in the same mode.'
    ]
  },
  {
    date: '2026-07-02',
    time: '21:04 EDT',
    area: 'Shared Editor UI',
    summary: 'Added required mode-surface metadata beside the shared suppression table.',
    details: [
      'Added REQUIRED_MODE_SURFACES for portrait, landscape touch, desktop, and gamepad.',
      'Generic editor menu layout plans now expose requiredModeSurfaces in every mode across every editor.',
      'The editor UI contract and layout tests now pair each mode suppression list with the surfaces that must be present, making mode drift easier to catch.'
    ]
  },
  {
    date: '2026-07-02',
    time: '21:00 EDT',
    area: 'Shared Editor UI',
    summary: 'Unified per-mode suppressed-surface metadata in the generic layout plan.',
    details: [
      'Added one shared SUPPRESSED_MODE_SURFACES table for portrait, landscape touch, desktop, and gamepad.',
      'Generic editor menu layout plans now expose suppressedModeSurfaces in every mode, not just portrait.',
      'Desktop, landscape, and gamepad shell helpers now derive their specialized suppression metadata from the same table, reducing drift between mode contracts.'
    ]
  },
  {
    date: '2026-07-02',
    time: '20:56 EDT',
    area: 'Shared Editor UI',
    summary: 'Made portrait bottom-first mode suppression explicit across all editors.',
    details: [
      'Portrait menu layout plans now expose suppressedModeSurfaces for desktop top menus, desktop dropdowns, desktop left inspectors, landscape root drawers, landscape right submenus, and gamepad slide-outs.',
      'The lower-level editor UI contract documents that portrait must stay bottom-first and avoid desktop, landscape, and controller chrome.',
      'The all-editor portrait layout test now verifies the suppression list alongside bottom-rail roots, bottom-sheet submenus, and bottom action rails.'
    ]
  },
  {
    date: '2026-07-02',
    time: '20:52 EDT',
    area: 'Shared Editor UI',
    summary: 'Made landscape and gamepad opposite-mode surface suppression explicit.',
    details: [
      'Landscape touch shell plans now expose suppressedDesktopSurfaces for desktop top menus, desktop dropdowns, and desktop left inspectors.',
      'Gamepad slide-out plans now expose suppressedTouchSurfaces for the touch right submenu, touch root drawer, bottom tool rail, and touch thumbstick.',
      'The all-editor layout contract now verifies those mode-surface boundaries so landscape and gamepad cannot silently duplicate each other.'
    ]
  },
  {
    date: '2026-07-02',
    time: '20:48 EDT',
    area: 'Shared Editor UI',
    summary: 'Made desktop mobile-chrome suppression explicit in the shared shell plan.',
    details: [
      'Desktop editor shell plans now expose suppressedMobileSurfaces for bottom action rails, bottom tool rails, touch thumbsticks, landscape root drawers, landscape right submenus, gamepad hint bars, and gamepad slide-outs.',
      'The lower-level editor UI contract documents that suppression list so desktop stays a top-menu plus left-inspector app shell.',
      'The all-editor layout test now verifies every shared desktop shell receives the same suppression contract.'
    ]
  },
  {
    date: '2026-07-02',
    time: '20:43 EDT',
    area: 'Race Editor',
    summary: 'Tuned race playtest scale, launch gear, and start-line rendering.',
    details: [
      'Reduced the world-space road half-width and narrowed the projected road so speed no longer reads like driving down an oversized runway.',
      'Increased third-person car size and extended high-speed lookahead/perspective so road width, car scale, and motion better agree.',
      'Added a projected black/white checkered stripe at the start line and changed race playtests to start in first gear with the camera aligned to the road heading.'
    ]
  },
  {
    date: '2026-07-02',
    time: '19:48 EDT',
    area: 'Shared Editor UI',
    summary: 'Enforced shared desktop File and Edit drawer ordering across every editor.',
    details: [
      'UISpec.md and the lower-level editor UI contract now explicitly require every desktop Edit drawer to start with Undo and Redo.',
      'The shared menu spec validator now rejects File or Edit baseline actions that are present but out of order.',
      'The all-editor desktop dropdown-plan test now checks both File and Edit baselines for Pixel, Level, Actor, MIDI, SFX, Cutscene, Race, and Car.'
    ]
  },
  {
    date: '2026-07-02',
    time: '19:44 EDT',
    area: 'Race Editor',
    summary: 'Improved track node drawing and Tile Editor-backed terrain painting.',
    details: [
      'Draw Road mode now lets you click the top-down map to append a real draggable route node instead of only changing segment values.',
      'Inserted nodes and dragged existing nodes now share the same segment length, curve, and elevation sync path.',
      'Ground paint patches now store Tile Editor source metadata and labels, while projected shoulders use edge/paint elevation so dirt, snow, asphalt, and other terrain tiles stay visually attached to raised track sections.'
    ]
  },
  {
    date: '2026-07-02',
    time: '19:36 EDT',
    area: 'Shared Editor UI',
    summary: 'Strengthened the shared desktop File drawer baseline coverage across every editor.',
    details: [
      'editorMenuLayout now loops Pixel, Level, Actor, MIDI, SFX, Cutscene, Race, and Car through buildDesktopDropdownPlan(file).',
      'Each rendered desktop File dropdown plan must start with New, Save, Save As, Open, Export, and Import.',
      'This gives stronger evidence that desktop File drawers stay consistent at the actual dropdown-plan layer.'
    ]
  },
  {
    date: '2026-07-02',
    time: '19:35 EDT',
    area: 'Shared Editor UI',
    summary: 'Broadened desktop dropdown command metadata coverage across all editors.',
    details: [
      'The editorMenuLayout contract now checks Actor together with the canvas editors for stable desktop dropdown command ids/actions and dropdown-item metadata.',
      'Actor keeps a focused DOM dataset assertion for actionId, sourceId, and desktopDropdownItem.',
      'This reduces the remaining split between canvas desktop dropdown rows and the Actor DOM desktop menu path.'
    ]
  },
  {
    date: '2026-07-02',
    time: '19:33 EDT',
    area: 'Shared Editor UI',
    summary: 'Broadened desktop chrome coverage so Actor DOM chrome is validated with the shared editor chrome contract.',
    details: [
      'Renamed canvas-only desktop chrome tests to cover desktop editor chrome generally.',
      'Added Actor DOM ribbon, top menu, context panel, and dropdown CSS/source assertions beside the canvas shared painter assertions.',
      'This keeps Actor from drifting out of the same RTG Studio desktop app-style menu and drawer expectations.'
    ]
  },
  {
    date: '2026-07-02',
    time: '19:30 EDT',
    area: 'Shared Editor UI',
    summary: 'Updated the shared UI spec and tests so Actor is treated as covered by the same editor contracts.',
    details: [
      'UISpec rollout now says to keep Actor covered by shared desktop, landscape, portrait, and gamepad contracts instead of saying it still needs to be bridged.',
      'The gamepad slide-out header chrome test now includes Actor DOM slide-out hint usage alongside the canvas editor shared header checks.',
      'Added a regression rejecting the stale Actor bridge roadmap wording.'
    ]
  },
  {
    date: '2026-07-02',
    time: '19:27 EDT',
    area: 'Shared Editor UI',
    summary: 'Aligned Actor gamepad slide-out hint text with the shared controller menu plan.',
    details: [
      'Actor Editor DOM slide-out headers now render plan.headerHint instead of hardcoded A/B-only copy.',
      'The Actor gamepad menu test now rejects falling back to the older A Select / B Back literal.',
      'This brings the DOM Actor editor in line with the shared A Select, B Back, LB/RB Tabs wording used by canvas editors.'
    ]
  },
  {
    date: '2026-07-02',
    time: '19:24 EDT',
    area: 'Shared Editor UI',
    summary: 'Aligned Race/Car desktop dropdown scroll keys with the shared open-root drawer contract.',
    details: [
      'Race/Car desktop shell now names and passes openDesktopRootId into buildDesktopEditorShellPlan.',
      'Dropdown scroll lookup now uses this.desktopDropdownScroll?.[openDesktopRootId], matching the other desktop editors.',
      'Updated the broad portrait/menu-model contract test to reject Race/Car falling back to activeRootId scroll keys.'
    ]
  },
  {
    date: '2026-07-02',
    time: '19:22 EDT',
    area: 'Shared Editor UI',
    summary: 'Aligned Race/Car gamepad slide-out headers with the shared controller menu plan.',
    details: [
      'Race/Car root drawers now pass buildGamepadSlideOutMenuPlan headerHint into the shared slide-out header.',
      'Race/Car gamepad submenus now draw the same shared slide-out header and reserve space before rendering action rows.',
      'Added regression coverage so the Race/Car controller menu path stays consistent with the shared landscape/gamepad contract.'
    ]
  },
  {
    date: '2026-07-02',
    time: '19:19 EDT',
    area: 'Race Editor',
    summary: 'Persisted dragged track nodes as editable race road nodes and made playtest route/ground sampling follow that authored path.',
    details: [
      'Dragging a top-down race node now creates and updates road.nodes instead of only nudging segment parameters.',
      'Route length and projected playtest sampling now use those edited nodes when present, so the driven track follows the layout you changed.',
      'Ground paint remains backed by Tile Editor tile definitions, and projected shoulders now sample nearby painted terrain patches before falling back to segment edge/surface colors.'
    ]
  },
  {
    date: '2026-07-02',
    time: '19:11 EDT',
    summary: 'Centralized gamepad slide-out header hints across editors.',
    details: [
      'buildGamepadSlideOutMenuPlan now exposes a shared headerHint that includes A Select, B Back, and LB/RB Tabs.',
      'Pixel, Level, MIDI, SFX, and Cutscene slide-out headers now pass plan.headerHint into the shared header painter instead of relying on local/default copy.',
      'The shared gamepad header default now matches that same wording, so Race and Car root drawers inherit consistent controller chrome too.'
    ]
  },
  {
    date: '2026-07-02',
    time: '19:04 EDT',
    summary: 'Improved shared gamepad slide-out focus metadata and Cutscene focus rendering.',
    details: [
      'buildGamepadSlideOutMenuPlan now returns focusedRootEntry, focusedSubmenuItem, and a normalized focus surface/id payload.',
      'Cutscene gamepad slide-out rows now pass focused state into the shared menu button chrome instead of only showing active rows.',
      'Added coverage for focused root/submenu metadata and Cutscene focused-row rendering so controller menus keep moving toward a consistent landscape-style slide-out model.'
    ]
  },
  {
    date: '2026-07-02',
    time: '19:00 EDT',
    summary: 'Locked the live desktop dropdown animation contract into the shared UI spec.',
    details: [
      'UISpec.md now states that desktop drawers preserve shared openedAtMs timing and pass live dropdown state into buildDesktopDropdownRenderPlan.',
      'ui/EDITORS_UI_CONTRACT.md now documents the same resolveDesktopDropdownState({ previousDropdown }) path for canvas and DOM drawers.',
      'The shared layout test now guards the live slide-down state contract alongside the existing desktop top-menu, click-away, and File baseline rules.'
    ]
  },
  {
    date: '2026-07-02',
    time: '18:57 EDT',
    summary: 'Improved Race Editor node editing and tile-based terrain rendering.',
    details: [
      'Added a visible Move mode beside Paint and Edge so track nodes can be dragged deliberately after switching away from paint or edge assignment.',
      'Race ground swatches now include runtime Tile Editor definitions when available, while asphalt/dirt/gravel/snow/wet-asphalt use distinct ground palettes.',
      'The pseudo-3D race renderer now draws left and right ground shoulder strips per road slice from each segment edge tile or fallback surface, so assigned terrain follows the projected road instead of sitting as a flat background.'
    ]
  },
  {
    date: '2026-07-02',
    time: '18:48 EDT',
    summary: 'Made desktop dropdown slide-down animation state live across editors.',
    details: [
      'resolveOpenDesktopDropdownState now stamps a shared openedAtMs value and resolveDesktopDropdownState preserves it when editor shells rebuild their dropdown plans.',
      'Pixel, Level, MIDI, SFX, Cutscene, Race/Car, and Actor now pass the preserved live dropdown state into their render plans so the shared slide-down progress can actually animate.',
      'Added coverage for preserving dropdown timing and for Actor/canvas render paths using the live dropdown state instead of rebuilt static shell dropdowns.'
    ]
  },
  {
    date: '2026-07-02',
    time: '18:39 EDT',
    summary: 'Aligned Actor desktop DOM drawers with the shared slide-down dropdown contract.',
    details: [
      'Actor desktop dropdowns now read motion metadata from buildDesktopDropdownRenderPlan and stamp the drawer with slide-down/top-menu origin metadata.',
      'Added the same RTG Studio slide-down keyframe treatment to the Actor DOM dropdown CSS so it behaves like the shared canvas desktop drawers.',
      'Extended Actor desktop layout coverage so the DOM editor cannot drift back to static desktop drawers.'
    ]
  },
  {
    date: '2026-07-02',
    time: '18:37 EDT',
    summary: 'Added a shared slide-down motion contract for desktop dropdown drawers.',
    details: [
      'buildDesktopDropdownRenderPlan now emits motion metadata for top-menu dropdowns, including slide-down progress, duration, opacity, and top-menu origin.',
      'drawSharedDesktopDropdown now consumes that shared motion metadata so dropdown panel and row hit bounds move together when animation progress is supplied.',
      'Added shared layout coverage for the desktop drawer motion contract while keeping portrait, landscape, and gamepad layouts unchanged.'
    ]
  },
  {
    date: '2026-07-02',
    time: '18:32 EDT',
    summary: 'Improved Race Editor track authoring with direct tile painting and edge assignment.',
    details: [
      'The top-down race editor now shows Paint and Edge modes plus shared Tile Editor-backed swatches for asphalt, dirt, snow, metal, water, and other configured tiles.',
      'Ground painting now stores the selected tile and samples interpolated track elevation, so painted terrain follows the route height more naturally.',
      'Edge mode now lets you click a road segment to apply the selected tile as that segment edge, while node dragging remains available for changing length, curve, and elevation.'
    ]
  },
  {
    date: '2026-07-02',
    time: '18:26 EDT',
    summary: 'Made the landscape dual-drawer rule explicit in the shared UI contract.',
    details: [
      'buildEditorMenuLayoutPlan now exposes modeSurfaces.rootDrawerKeepsSubmenuVisible for landscape touch mode.',
      'UISpec.md and ui/EDITORS_UI_CONTRACT.md now state that opening the left root drawer must keep the right submenu rail available.',
      'Added layout-plan coverage so the shared contract protects the left-root/right-submenu behavior going forward.'
    ]
  },
  {
    date: '2026-07-02',
    time: '18:23 EDT',
    summary: 'Aligned MIDI touch landscape root drawers with persistent right utility drawers.',
    details: [
      'MIDI now renders the active right utility drawer while the left root drawer is open when the selected tab owns a landscape right drawer.',
      'This keeps File, View, Record, and Settings drawer content visible on the right while Menu roots are visible on the left.',
      'Updated the shared menu-model coverage so MIDI preserves the dual-drawer landscape behavior.'
    ]
  },
  {
    date: '2026-07-02',
    time: '18:21 EDT',
    summary: 'Aligned Level touch landscape with the left-root/right-submenu drawer model.',
    details: [
      'Level landscape now reserves the right submenu rail whenever the drawer is open, not only after the root drawer closes.',
      'When the left root drawer is open, Level now renders the active submenu content into the right rail so roots and tools remain visible together.',
      'Updated Level layout coverage to reject the old root-only drawer reservation behavior.'
    ]
  },
  {
    date: '2026-07-02',
    time: '18:17 EDT',
    summary: 'Aligned Cutscene touch landscape with the left-root/right-submenu drawer model.',
    details: [
      'Cutscene landscape now reserves the right submenu rail while the left root drawer is open.',
      'Opening Menu in touch landscape draws the root drawer on the left and the active submenu drawer on the right instead of hiding the submenu.',
      'Updated the shared editor menu coverage so Cutscene cannot drift back to suppressing the right submenu while the root drawer is open.'
    ]
  },
  {
    date: '2026-07-02',
    time: '18:14 EDT',
    summary: 'Removed duplicate Race desktop builder commands from the left context panel.',
    details: [
      'Race and Car desktop now keep builder commands in the horizontal top-menu drawers instead of also rendering a Race Builder command block in the persistent left panel.',
      'The left context panel remains a passive inspector for selected race/car details, with End Drive still available there during desktop playtest.',
      'Updated Race desktop coverage so Generate Random Race is expected in the Race drawer and context-panel command buttons are rejected.'
    ]
  },
  {
    date: '2026-07-02',
    time: '18:10 EDT',
    summary: 'Moved MIDI landscape root drawer scrolling onto shared menu scroll-region bookkeeping.',
    details: [
      'MIDI now resets and registers menuScrollRegions during its draw pass like the other shared-shell editors.',
      'Touch-drag and wheel scrolling for the landscape root drawer now resolve through findScrollableMenuRegion and buildMenuScrollDragState instead of a MIDI-only mobileLandscapeRootMenuBounds branch.',
      'Updated the MIDI landscape regression test so it protects the shared scroll-region path and the existing tap-to-select behavior.'
    ]
  },
  {
    date: '2026-07-02',
    time: '18:07 EDT',
    summary: 'Removed the last Pixel-only legacy gamepad hint state.',
    details: [
      'Pixel Editor no longer keeps gamepadHintVisible or logs a separate gamepad-detected path when a controller connects.',
      'Removed the unused pixel-editor/gamepad.js module so Pixel relies on the shared gamepad hint and input contracts like the other editors.',
      'The portrait/menu regression suite now rejects the stale gamepadHintVisible path and legacy GAMEPAD_HINTS import.'
    ]
  },
  {
    date: '2026-07-02',
    time: '18:04 EDT',
    summary: 'Moved Actor portrait rail button sizing onto the shared portrait rail layout primitive.',
    details: [
      'Actor Editor portrait still uses its DOM rail and existing Menu, Undo, Redo, Play Scene actions, but the button bounds now come from getSharedPortraitRailActionButtons.',
      'The regression coverage now rejects the old fixed 54px Actor portrait buttons so the DOM editor stays closer to the shared canvas editor bottom-rail contract.'
    ]
  },
  {
    date: '2026-07-02',
    time: '18:02 EDT',
    summary: 'Aligned Race surface authoring docs with the shared menu spec.',
    details: [
      'UISpec.md now names the Race Surface drawer commands for selected ground tile, ground painting, and selected-segment edge tile assignment.',
      'The shared editor menu spec tests now lock the Race Surface drawer order so runtime menus and the canonical UI spec stay aligned.'
    ]
  },
  {
    date: '2026-07-02',
    time: '17:58 EDT',
    summary: 'Added draggable race nodes and tile-backed terrain authoring.',
    details: [
      'Race Editor track nodes can now be dragged on the top-down map to update real segment length, curve, and elevation data.',
      'Surface tools now include a selected ground tile cycle, ground paint mode, and selected-segment edge tile assignment.',
      'Painted ground stores tile id plus elevation, while unpainted ground keeps the generated height terrain fallback.'
    ]
  },
  {
    date: '2026-07-02',
    time: '15:28 EDT',
    summary: 'Aligned Race/Car landscape gamepad layout with shared menu state.',
    details: [
      'Race and Car landscape now derive controller-owned layout decisions from getGamepadMenuState(width, height).',
      'Right-rail reservation and gamepad slide-out rendering are gated by the shared isLandscapeMenuMode value instead of a raw connected-controller boolean.',
      'Race/Car layout coverage now locks this shared-state path so controller landscape remains consistent with the other editors.'
    ]
  },
  {
    date: '2026-07-02',
    time: '15:26 EDT',
    summary: 'Aligned SFX gamepad slide-out pointer suppression with drawing.',
    details: [
      'SFX pointer handling now suppresses the virtual thumbstick while the gamepad left slide-out menu is active.',
      'This prevents stale mobile pan thumbstick hit targets from intercepting touches underneath the controller submenu.',
      'The menu-model coverage now locks the same gamepad-aware thumbstick suppression used by the SFX draw path.'
    ]
  },
  {
    date: '2026-07-02',
    time: '15:23 EDT',
    summary: 'Fixed SFX gamepad landscape right-rail reservation.',
    details: [
      'SFX landscape now reserves the right submenu rail only for touch landscape.',
      'When gamepad mode owns submenus on the left slide-out rail, the SFX waveform work surface no longer gives up space to an invisible right drawer.',
      'The shared UI contract tests now expect the conditional right-rail reservation for SFX gamepad mode.'
    ]
  },
  {
    date: '2026-07-02',
    time: '15:21 EDT',
    summary: 'Stopped Race builder controls from leaking into Car Editor.',
    details: [
      'Car portrait and landscape now skip the Race builder overlay, keeping Car mode focused on its tuning/play surface.',
      'Rendered Race/Car layout coverage now verifies Car mode does not expose Generate, Add Road, Curve, Hill, Surface, or related Race-only controls outside menu drawers.',
      'Race mode still keeps the builder overlay and top-down track editor for route authoring.'
    ]
  },
  {
    date: '2026-07-02',
    time: '15:17 EDT',
    summary: 'Made Race Editor authoring top-down and tightened WRX simulation.',
    details: [
      'Race authoring now renders a top-down height-map track editor by default, with grayscale terrain, surface-colored road tiles, selectable nodes, elevation markers, and hard-turn markers.',
      'Pointer/tap selection on the map chooses the nearest road segment so the existing Curve, Hill, Surface, and road controls edit the selected track piece.',
      'Race playtest still uses the F1 Pole Position-style renderer, while WRX manual/automatic tuning now includes explicit rev limiter drop, shift RPMs, torque falloff, and automatic drivetrain calibration.'
    ]
  },
  {
    date: '2026-07-02',
    time: '15:11 EDT',
    summary: 'Locked Race/Car desktop context panels to inspector language.',
    details: [
      'The shared desktop context-panel test now asserts Race and Car use Active context language instead of Menu labels.',
      'Race context lines are covered for selected race details, and Car context lines are covered for selected car tuning details.',
      'This protects the desktop left panel as a persistent inspector while top dropdown drawers own commands.'
    ]
  },
  {
    date: '2026-07-02',
    time: '15:09 EDT',
    summary: 'Moved Race/Car gamepad root drawer headers onto shared chrome.',
    details: [
      'Race Editor and Car Editor now call drawSharedGamepadSlideOutHeader for the gamepad root drawer.',
      'The old hand-drawn A Select / B Back header row was removed from that path.',
      'The root drawer reserves the taller shared header height so the menu rows do not collide with the controller hint text.'
    ]
  },
  {
    date: '2026-07-02',
    time: '15:07 EDT',
    summary: 'Moved Race/Car gamepad submenu rows onto the shared slide-out plan.',
    details: [
      'Race Editor and Car Editor now pass buildGamepadSlideOutMenuPlan submenu items directly into the left slide-out submenu renderer.',
      'This keeps controller root aliases and submenu contents centralized in the shared gamepad plan.',
      'The gamepad submenu scroll key now follows the resolved shared active root id.'
    ]
  },
  {
    date: '2026-07-02',
    time: '15:05 EDT',
    summary: 'Moved Race/Car desktop dropdown state onto the shared resolver.',
    details: [
      'Race Editor and Car Editor desktop drawing now calls resolveDesktopDropdownState for open and closed dropdown state.',
      'This removes a local shell.dropdown ternary in the Race/Car desktop path so it matches the shared desktop dropdown lifecycle.',
      'Regression coverage now rejects the old hand-built desktop dropdown assignment.'
    ]
  },
  {
    date: '2026-07-02',
    time: '15:03 EDT',
    summary: 'Added Race/Car to desktop shared-shell source coverage.',
    details: [
      'The desktop shared-shell regression now names Race Editor and Car Editor beside Pixel, Level, MIDI, SFX, and Cutscene.',
      'The test verifies the shared desktop top menu, ribbon, context panel, dropdown drawer, and shell plan usage for the Race/Car implementation.',
      'This tightens the desktop-app contract without changing the working portrait layout.'
    ]
  },
  {
    date: '2026-07-02',
    time: '15:01 EDT',
    summary: 'Named Car Editor in desktop dropdown guard coverage.',
    details: [
      'The broad desktop dropdown auto-open regression now lists Car Editor explicitly.',
      'This keeps Car tied to the same top-menu/dropdown rule as Race: desktop drawers open only from explicit top-menu interaction, never from active mobile or panel state.',
      'The change hardens shared UI contract coverage without changing portrait behavior.'
    ]
  },
  {
    date: '2026-07-02',
    time: '14:59 EDT',
    summary: 'Reworked race playtest toward 2022 WRX drivetrain physics.',
    details: [
      'Default race projects now include a 2022 Subaru WRX with selectable 6MT and SPT transmission profiles, AWD, 271 hp, and 258 lb-ft tuning data.',
      'Race playtest acceleration now comes from torque, gear ratio, final drive, wheel radius, mass, traction, drag, shift delay, and rev limiter behavior instead of simple per-gear target speeds.',
      'Regression tests now cover manual and automatic shifting, neutral rev limiting, roughly 5-6 second 0-60 behavior, about 135 mph top speed, and rain/snow grip hooks.'
    ]
  },
  {
    date: '2026-07-02',
    time: '14:51 EDT',
    summary: 'Added Race/Car desktop menu baseline coverage.',
    details: [
      'The shared File/Edit menu spec test now includes Race Editor and Car Editor.',
      'Race and Car desktop dropdown plans are now checked for the same File baseline order as the rest of RTG Studio.',
      'Their editor-specific Edit drawers are also covered so segment and car-layer commands cannot drift out of the shared desktop menu contract.'
    ]
  },
  {
    date: '2026-07-02',
    time: '14:49 EDT',
    summary: 'Shifted Race playtest toward F1 Pole Position-style steering.',
    details: [
      'Race steering now feeds a road-view sweep so the near road moves under the car while the vanishing point remains stable.',
      'The third-person race car sprite now strafes less and draws more like a small Formula-style car with open wheels and a pointed body.',
      'Race regression coverage now checks for the Pole Position-style road sweep instead of only checking for a fixed center line.'
    ]
  },
  {
    date: '2026-07-02',
    time: '14:46 EDT',
    summary: 'Added Race/Car to broad portrait root menu coverage.',
    details: [
      'The shared portrait bottom-menu size test now includes Race Editor and Car Editor.',
      'Race and Car are pulled from the shared editor menu spec, so the test protects the canonical portrait roots instead of duplicating local assumptions.',
      'This keeps the newer Race/Car editors under the same no-more-than-eight bottom-menu rule as Pixel, Level, Actor, MIDI, SFX, and Cutscene.'
    ]
  },
  {
    date: '2026-07-02',
    time: '14:44 EDT',
    summary: 'Hardened shared landscape rail metadata coverage.',
    details: [
      'The shared compact landscape command rail test now verifies disabled, onClick, and primary metadata survives the helper path.',
      'This protects all editors using the four-button landscape rail from accidentally turning disabled or inert commands into live-looking buttons.',
      'This supports the Race/Car rail cleanup by locking the shared helper contract underneath it.'
    ]
  },
  {
    date: '2026-07-02',
    time: '14:41 EDT',
    summary: 'Disabled unavailable Race/Car rail history buttons.',
    details: [
      'Race Editor and Car Editor direct portrait and landscape rails now route Undo/Redo through the same availability check as menu drawer rows.',
      'Unavailable Undo/Redo actions stay visible for rail consistency but render disabled and do not fire no-op status text.',
      'Regression coverage now checks Car portrait and Race/Car landscape rails for disabled history buttons.'
    ]
  },
  {
    date: '2026-07-02',
    time: '14:37 EDT',
    summary: 'Fixed Race/Car gamepad menu state after controller disconnect.',
    details: [
      'Race Editor and Car Editor now collapse gamepad-only root/submenu state when the controller disconnects.',
      'This prevents a gamepad slide-out submenu flag from surviving into touch landscape mode after the input mode changes.',
      'Rendered Race/Car layout coverage now simulates a disconnect from an active gamepad submenu and verifies the left slide-out state is gone.'
    ]
  },
  {
    date: '2026-07-02',
    time: '14:35 EDT',
    summary: 'Aligned Race/Car mobile desktop-dropdown cleanup with shared editors.',
    details: [
      'Race Editor and Car Editor mobile draw now clear stale desktop dropdown state through resolveDesktopDropdownState instead of a raw null assignment.',
      'The broad portrait/menu model coverage now asserts RaceEditor uses the same shared mobile cleanup path as Level, MIDI, SFX, Cutscene, Actor, and Pixel.',
      'Intentional command-close dropdown resets remain unchanged; this only normalizes the desktop-to-mobile layout transition.'
    ]
  },
  {
    date: '2026-07-02',
    time: '14:33 EDT',
    summary: 'Reworked Race playtest controls toward Pole Position handling.',
    details: [
      'Race playtest now starts in Neutral and supports Reverse, Neutral, and gears 1 through 6; G revs in Neutral without needing Up and first gear moves the car after shifting.',
      'Touch G/R now treats pointer id 0 as a real held input, fixing devices where G appeared dead unless another input was pressed.',
      'D-pad diagonals now steer instead of accidentally shifting, while straight up/down still shift gears.',
      'The renderer now keeps a stable Pole Position-style vanishing point, with the road bending from track data and only a small steering lean instead of a F-Zero-style camera yaw.',
      'Race HUD panels were reduced again, including the tach, time, co-driver, and damage overlays, so they cover less of the track.'
    ]
  },
  {
    date: '2026-07-02',
    time: '14:22 EDT',
    summary: 'Made Race desktop left-panel commands release-activated.',
    details: [
      'Desktop non-dropdown Race/Car command hits now keep a separate pending command state instead of firing immediately on pointer-down.',
      'End Drive in the desktop left context panel now waits for release before ending the playtest.',
      'Dragging away from End Drive cancels the action, matching the desktop dropdown drag-off behavior.'
    ]
  },
  {
    date: '2026-07-02',
    time: '14:19 EDT',
    summary: 'Fixed Race desktop playtest dropdown input routing.',
    details: [
      'Desktop playtest no longer lets the handheld playtest pointer path swallow desktop dropdown rows.',
      'File/New during desktop playtest now waits for pointer release before resetting the project, matching the rest of the desktop editors.',
      'Mobile playtest controls still use the dedicated handheld hit path for d-pad, G, R, Start, and Select.'
    ]
  },
  {
    date: '2026-07-02',
    time: '14:17 EDT',
    summary: 'Moved Race desktop End Drive out of the preview surface.',
    details: [
      'Desktop Race playtest now renders End Drive in the left context panel instead of over the race preview.',
      'The race preview/work surface stays clean while the desktop session control remains visible.',
      'Regression coverage verifies the desktop End Drive button is left of the work surface and rejects the old preview-corner placement.'
    ]
  },
  {
    date: '2026-07-02',
    time: '14:15 EDT',
    summary: 'Removed duplicate Race/Car command overlay from desktop work surfaces.',
    details: [
      'Race and Car desktop now keep route/build/play commands in the app-style top dropdown drawers instead of also drawing them as a builder strip over the preview.',
      'Portrait and landscape touch still expose the direct route-building shortcuts where quick tap access matters.',
      'Regression coverage now rejects non-drawer Generate/Add/Curve/Hill/Surface/Play buttons on Race desktop and non-drawer Play on Car desktop.'
    ]
  },
  {
    date: '2026-07-02',
    time: '14:13 EDT',
    summary: 'Covered Race and Car desktop top-menu hover switching.',
    details: [
      'Rendered Race Editor coverage now opens File, hovers Road, and verifies the Road dropdown replaces File with Draw Road visible.',
      'Rendered Car Editor coverage now opens File, hovers Drivetrain, and verifies the Drivetrain dropdown replaces File with RWD visible.',
      'The broad desktop hover contract now also checks RaceEditor uses the shared resolveDesktopDropdownHoverSwitch path.'
    ]
  },
  {
    date: '2026-07-02',
    time: '14:11 EDT',
    summary: 'Locked Race and Car into the shared gamepad menu root contract.',
    details: [
      'Shared menu spec coverage now includes Race and Car controller root ids, labels, and submenu ids alongside Pixel, Level, Actor, MIDI, SFX, and Cutscene.',
      'Rendered Car Editor gamepad landscape coverage now opens the Drivetrain root and verifies its submenu replaces the left rail instead of drawing on the right.',
      'This keeps Race and Car aligned with the landscape/gamepad model while the broader editor UI standardization continues.'
    ]
  },
  {
    date: '2026-07-02',
    time: '14:07 EDT',
    summary: 'Aligned Race and Car landscape root menus with the shared editor grid.',
    details: [
      'Race Editor and Car Editor landscape Menu drawers now use buildLandscapeRootDrawerGridLayout and buildScrolledLandscapeRootDrawerItems like the mature canvas editors.',
      'The real Race and Car landscape drawers now show every root category at phone-landscape size without requiring main-menu scrolling.',
      'The change keeps submenu drawers on the right for touch landscape and preserves gamepad mode where the selected submenu replaces the left rail.'
    ]
  },
  {
    date: '2026-07-02',
    time: '13:59 EDT',
    summary: 'Improved Race Editor route creation and playtest readability.',
    details: [
      'Added an always-visible race builder overlay on the race work surface with Generate, Add Segment, Prev/Next, Curve, Hill, Surface, and Play controls so creating or changing a race is not hidden inside drawers.',
      'Desktop playtest now renders the same live race screen path as handheld playtest instead of the passive editor preview, with an End Drive control kept available.',
      'Shrank the tach/time/damage HUD panels so they cover less of the road and tuned acceleration, auto-shift, road stripe speed, curve projection, elevation pitch, roadside markers, and speed streaks so 160 mph, hills, bumps, and turns read more clearly.',
      'Race and Car desktop preview dragging now consumes the shared editor pointer policy for middle/right drag scrubbing without interfering with top menus or scrollable drawers.'
    ]
  },
  {
    date: '2026-07-02',
    time: '12:39 EDT',
    summary: 'Aligned Race and Car specs with Drive/Playtest naming.',
    details: [
      'UISpec.md now lists Race and Car root menus ending in Drive instead of Test.',
      'RaceEditorSpec.md now describes the current handheld race playtest surface with G/R, steering, shifting, pause, and camera switching.',
      'Updated the menu spec regression test so future UI work keeps the product-facing Drive wording.'
    ]
  },
  {
    date: '2026-07-02',
    time: '12:36 EDT',
    summary: 'Made Race Editor mobile Playtest a playable handheld race mode.',
    details: [
      'After choosing a car, mobile Race Playtest now takes over the viewport with the existing portrait Game Boy-style or landscape Game Gear-style handheld frame.',
      'Controls now map to racing inputs: left/right steer, up/down shift gears, G accelerates, R brakes, and double-tapping R engages handbrake.',
      'The playtest supports analog steering/triggers, speed-limited steering authority, pause, and switching between third-person and first-person with a rotating steering wheel.',
      'Renamed product-facing default race/play labels away from unit-test wording: the sample race is Studio Sprint, the jump is Crest Jump, and the menu action reads Playtest/Drive.'
    ]
  },
  {
    date: '2026-07-02',
    time: '12:29 EDT',
    summary: 'Moved Race and Car desktop dropdown commands to release activation.',
    details: [
      'Race Editor and Car Editor desktop dropdown rows now use the shared pending-hit lifecycle used by the other canvas editors.',
      'Pressing a dropdown command no longer fires immediately; it activates only on clean release inside the same row.',
      'Disabled scaffold rows stay actionless, and moving off the row before release suppresses activation.'
    ]
  },
  {
    date: '2026-07-02',
    time: '12:25 EDT',
    summary: 'Moved Race and Car portrait bottom rails onto the shared action rail helper.',
    details: [
      'Race Editor and Car Editor portrait now draw Menu, Undo, Redo, and Test through drawSharedPortraitActionRail.',
      'The change keeps the existing portrait menu sheet behavior, but removes the local hand-laid-out action row from the newest editors.',
      'Added Race/Car portrait regression coverage for the shared four-button bottom rail.'
    ]
  },
  {
    date: '2026-07-02',
    time: '12:23 EDT',
    summary: 'Kept MIDI portrait thumbstick hit state after drawing the shared rail.',
    details: [
      'MIDI portrait no longer clears the thumbstick geometry immediately after the shared bottom rail draws it.',
      'Mobile landscape still draws the separate pan joystick, and desktop still clears mobile thumbstick state.',
      'Updated the source guard to lock the portrait, landscape, and desktop split.'
    ]
  },
  {
    date: '2026-07-02',
    time: '12:21 EDT',
    summary: 'Limited MIDI pan joystick drawing to mobile landscape.',
    details: [
      'MIDI portrait now relies on the shared bottom action rail to draw the reserved thumbstick and Menu/Undo/Redo/Play buttons.',
      'The outer MIDI draw path only draws the separate pan joystick in mobile landscape, preventing duplicate portrait thumbstick chrome.',
      'Updated the portrait menu source guard so future edits preserve the portrait-vs-landscape split.'
    ]
  },
  {
    date: '2026-07-02',
    time: '12:18 EDT',
    summary: 'Removed the duplicate SFX portrait thumbstick draw.',
    details: [
      'SFX portrait now relies on the shared bottom action rail to draw the thumbstick and Menu/Undo/Redo/Play buttons.',
      'The separate portrait pan-joystick draw call was removed so it cannot overlap Generate, Layers, or Settings content after the menu sheet renders.',
      'Added a portrait menu regression assertion that keeps the SFX portrait path from drawing the extra joystick again.'
    ]
  },
  {
    date: '2026-07-02',
    time: '12:14 EDT',
    summary: 'Added rendered Race and Car gamepad slide-out coverage.',
    details: [
      'The mobile gamepad landscape browser contract now opens Race/Car menus with a connected controller.',
      'It verifies selecting a root collapses the left root rail and shows the submenu on the left.',
      'It also verifies no right-side submenu is rendered in gamepad mode.'
    ]
  },
  {
    date: '2026-07-02',
    time: '12:12 EDT',
    summary: 'Added rendered Race and Car landscape menu interaction coverage.',
    details: [
      'The mobile landscape browser contract now taps the Race/Car Menu rail and selects a root category.',
      'It verifies the root drawer remains on the left while the selected submenu command appears on the right.',
      'It also verifies submenu commands are not duplicated and Test Drive remains on the bottom rail.'
    ]
  },
  {
    date: '2026-07-02',
    time: '12:10 EDT',
    summary: 'Added rendered mobile portrait contract coverage across editors.',
    details: [
      'The Playwright layout contract now opens every canvas editor in portrait mobile mode and verifies bottom action/menu hit targets exist.',
      'The same portrait contract rejects desktop dropdowns, desktop root buttons, and landscape flags in portrait mode.',
      'Actor portrait coverage now verifies the bottom menu path renders while legacy top, desktop, and gamepad slide-out chrome stay absent.'
    ]
  },
  {
    date: '2026-07-02',
    time: '12:08 EDT',
    summary: 'Expanded desktop-with-controller coverage to Actor Editor.',
    details: [
      'The rendered layout contract now opens Actor with a connected controller in desktop viewport mode.',
      'The test verifies Actor keeps its desktop top menu and top-menu buttons.',
      'The same contract now rejects Actor rendering gamepad slide-out, portrait sheet, or landscape right-rail chrome on desktop.'
    ]
  },
  {
    date: '2026-07-02',
    time: '12:06 EDT',
    summary: 'Aligned Race and Car gamepad mode helpers with the canvas editor contract.',
    details: [
      'Race/Car now expose isGamepadLandscapeMenuMode, shouldDrawGamepadSubmenuOnLeft, and shouldDrawControllerOverlay predicates.',
      'Desktop with a connected controller now remains desktop-only for Race/Car, matching the older canvas editors.',
      'The rendered desktop-with-controller layout contract now covers Level, Pixel, MIDI, SFX, Cutscene, Race, and Car.'
    ]
  },
  {
    date: '2026-07-02',
    time: '12:03 EDT',
    summary: 'Added explicit Car Editor landscape contract coverage.',
    details: [
      'Race/Car landscape tests now share a helper for opening root drawers through the visible Menu rail.',
      'Car Editor landscape coverage verifies the Art root remains on the left while Edit Shell appears on the right submenu.',
      'The test also locks Test Drive to the bottom rail so Car cannot regress into duplicated submenu buttons.'
    ]
  },
  {
    date: '2026-07-02',
    time: '12:01 EDT',
    summary: 'Removed duplicate Race and Car landscape submenu commands from the bottom rail.',
    details: [
      'Race/Car landscape touch now keeps submenu commands on the right rail only.',
      'The bottom rail now shows persistent race or car status plus Test or End Test controls.',
      'Regression coverage verifies a selected Road command appears once on the right rail while Test remains in the bottom rail.'
    ]
  },
  {
    date: '2026-07-02',
    time: '11:59 EDT',
    summary: 'Aligned Race and Car landscape menus with the shared left/right drawer model.',
    details: [
      'Touch landscape root category picks now keep the left root drawer open instead of collapsing it.',
      'The selected Race/Car submenu now updates on the right rail while the root drawer remains available on the left.',
      'Gamepad landscape keeps the existing replacement behavior where selecting a root swaps the left rail into the submenu.'
    ]
  },
  {
    date: '2026-07-02',
    time: '11:56 EDT',
    summary: 'Tightened desktop drawer behavior across canvas editors.',
    details: [
      'Cutscene desktop top-menu highlighting now uses the shared desktop dropdown resolver instead of falling back to the active cutscene tab.',
      'The desktop layout browser contract now opens and click-away closes top drawers for Level, Pixel, MIDI, SFX, Cutscene, Race, and Car through each editor registered hit target.',
      'Regression coverage now rejects Cutscene reintroducing an active-tab fallback for desktop top-menu drawer state.'
    ]
  },
  {
    date: '2026-07-02',
    time: '11:53 EDT',
    summary: 'Added a visible Race Editor playtest HUD.',
    details: [
      'Test Drive still asks which Car Editor car to use, then starts a running in-editor playtest session.',
      'The playtest HUD now shows selected car, drivetrain, speed, route progress, enabled AI count, hazard count, next co-driver call, and next hazard.',
      'Race Editor playtest sessions now advance distance and speed from selected car tuning and can be ended from an End Test control or controller cancel.'
    ]
  },
  {
    date: '2026-07-02',
    time: '11:49 EDT',
    summary: 'Expanded race playtest planning and tightened desktop chrome coverage.',
    details: [
      'RaceEditorSpec.md now calls out car-pick playtesting, solo race testing, AI racer packs, combat hazards, hard jumps, damage walls, and co-driver instruction playback.',
      'The desktop editor layout contract now counts top-menu buttons across all known editor button stores instead of only one canvas button array.',
      'Actor desktop layout coverage now verifies visible top-menu buttons, no initial dropdown, and click-away closing behavior.'
    ]
  },
  {
    date: '2026-07-02',
    time: '11:46 EDT',
    summary: 'Made Race and Car touch menu drawers scrollable.',
    details: [
      'Race and Car action rows now register scroll regions when root, submenu, or tool rows overflow their drawer.',
      'Wheel scrolling and tap-drag scrolling update drawer scroll state instead of clipping hidden commands.',
      'Tap-release still activates a row when there was no drag, while drag movement suppresses accidental row activation.'
    ]
  },
  {
    date: '2026-07-02',
    time: '11:42 EDT',
    summary: 'Documented the shared desktop File drawer baseline.',
    details: [
      'UISpec.md now states that every editor File drawer starts with New, Save, Save As, Open, Export, Import.',
      'ui/EDITORS_UI_CONTRACT.md now says unsupported baseline File actions must remain visible as disabled inert rows.',
      'The documentation regression now verifies the desktop File drawer baseline alongside the existing closed-drawer desktop contract.'
    ]
  },
  {
    date: '2026-07-02',
    time: '11:39 EDT',
    summary: 'Disabled planned Race and Car menu commands instead of showing no-op buttons.',
    details: [
      'Race and Car menu items now carry explicit availability state.',
      'Unavailable scaffold commands remain visible but disabled across desktop dropdowns and touch/gamepad drawers.',
      'Implemented scaffold commands still work, including New, drivetrain changes, weather changes, race type changes, finish return, exit, and Test Drive.'
    ]
  },
  {
    date: '2026-07-02',
    time: '11:35 EDT',
    summary: 'Standardized shared desktop File menu order across editors.',
    details: [
      'Shared editor menu specs now require New, Save, Save As, Open, Export, and Import in that order for every editor File drawer.',
      'Actor, Race, and Car now participate in the same File menu action baseline as Pixel, Level, MIDI, SFX, and Cutscene.',
      'Actor keeps unsupported Import/Export rows visible as disabled standard File menu rows, preserving a consistent desktop drawer shape without pretending those handlers exist.'
    ]
  },
  {
    date: '2026-07-02',
    time: '11:32 EDT',
    summary: 'Documented and locked the desktop closed-drawer contract.',
    details: [
      'UISpec.md now states that desktop root drawers start closed, open only from top-menu interaction, and stay closed after click-away redraw.',
      'ui/EDITORS_UI_CONTRACT.md now forbids using the active panel, tool, tab, or document context as the default open desktop dropdown root.',
      'Added source-level regression coverage so Pixel, Level, Actor, MIDI, SFX, Cutscene, Race, and Car keep desktop drawer state independent from persistent context panels.'
    ]
  },
  {
    date: '2026-07-02',
    time: '11:28 EDT',
    summary: 'Aligned desktop menu initial state across every editor.',
    details: [
      'Pixel, Level, Actor, MIDI, SFX, Cutscene, Race, and Car now show desktop top menus without forcing a dropdown drawer open by default.',
      'Desktop dropdowns now open from explicit top-menu interaction instead of mirroring the active tool or panel.',
      'Updated rendered/source contracts so desktop chrome means top-menu presence, not an always-open drawer.'
    ]
  },
  {
    date: '2026-07-02',
    time: '11:24 EDT',
    summary: 'Fixed Race and Car desktop dropdown open/close behavior.',
    details: [
      'Race and Car desktop drawers now start closed instead of always forcing the File drawer open.',
      'Top menu clicks use the shared desktop dropdown open/close state helpers.',
      'Click-away now leaves the drawer closed on the next draw, matching normal desktop application menus.'
    ]
  },
  {
    date: '2026-07-02',
    time: '11:21 EDT',
    summary: 'Aligned Race and Car gamepad landscape menus with the shared slide-out contract.',
    details: [
      'Race and Car gamepad landscape now use the shared gamepad slide-out menu plan.',
      'Pressing Menu opens the left root drawer; selecting a root replaces that drawer with the selected submenu on the left instead of falling through to the touch landscape right-rail model.',
      'Cancel/B now backs from submenu to root, then closes the menu, before exiting the editor.'
    ]
  },
  {
    date: '2026-07-02',
    time: '11:18 EDT',
    summary: 'Added Race Editor playtest car selection and richer race scenario data.',
    details: [
      'Race Editor Test Drive now opens a modal car picker before starting a playtest session.',
      'Playtest sessions record the selected car, race id, enabled AI drivers, hazards, and co-driver calls.',
      'Race data now includes solo/AI/combat competition modes, zombie-pack hazards, jumps, damage walls, and co-driver instructions for future runtime implementation.'
    ]
  },
  {
    date: '2026-07-02',
    time: '09:06 EDT',
    summary: 'Split Actor landscape root and submenu drawers.',
    details: [
      'Actor landscape now keeps the compact left command rail, opens the root Menu in its own left-origin drawer host, and leaves the right rail available for submenu content.',
      'The right submenu rail remains reserved even while the root drawer is open.',
      'Updated regression coverage so Actor landscape cannot collapse root and submenu drawers back into one surface.'
    ]
  },
  {
    date: '2026-07-02',
    time: '09:03 EDT',
    summary: 'Fixed Actor portrait Menu and SFX portrait menu usability.',
    details: [
      'Actor portrait Menu now opens the bottom sheet from the quick rail even when the active Actor/Settings section has no right-side panel.',
      'SFX portrait no longer draws the floating Layer/Duplicate/Delete ribbon over the waveform.',
      'SFX portrait menu hit targets are clipped to the visible sheet, preventing offscreen Generate controls from intercepting Settings/root taps.',
      'SFX Custom waveform editing now appears higher in the Generate panel on portrait.'
    ]
  },
  {
    date: '2026-07-02',
    time: '08:58 EDT',
    summary: 'Aligned Pixel landscape with the shared left-menu/right-submenu shell.',
    details: [
      'Removed Pixel landscape\'s work-surface root-menu overlay exception.',
      'Pixel landscape now uses the shared left-origin root drawer for the main Menu and reserves the right rail for the selected submenu when the menu is open.',
      'Kept Pixel zoom and tool controls in the bottom landscape rail.'
    ]
  },
  {
    date: '2026-07-02',
    time: '08:53 EDT',
    summary: 'Fixed MIDI Record portrait menu exits.',
    details: [
      'Updated the active Record-mode pointer path so mobile root taps leave Record and open the selected portrait panel directly.',
      'File and Settings exits now open their portrait sheets on mobile instead of calling the desktop dropdown opener.',
      'Kept desktop Record mode on the shared desktop shell and desktop dropdown path.'
    ]
  },
  {
    date: '2026-07-02',
    time: '08:51 EDT',
    summary: 'Restored MIDI portrait root menu navigation.',
    details: [
      'Changed MIDI portrait root-tab taps to activate mobile panels directly.',
      'Grid, Song, Mixer, Record, and Pedals no longer route through the desktop dropdown opener in portrait.',
      'Added regression coverage so portrait MIDI root buttons stay on the mobile activation path.'
    ]
  },
  {
    date: '2026-07-02',
    time: '08:48 EDT',
    summary: 'Fixed Cutscene c3 visibility and the portrait File menu blank button.',
    details: [
      'Confirmed `c3` still exists in server storage and in the cutscene manifest.',
      'Updated static storage hydration so relative cutscene image asset refs resolve against the served storage path instead of causing the whole document to be skipped.',
      'Filtered divider rows out of the Cutscene touch menu grid so portrait File menus no longer draw a blank button.'
    ]
  },
  {
    date: '2026-07-02',
    time: '08:44 EDT',
    summary: 'Hardened the Actor desktop shell against landscape rail bleed-through.',
    details: [
      'Extended the shared desktop-shell regression so Actor desktop must keep its landscape bottom rail behind the landscape tool-options surface.',
      'Added coverage that desktop Actor rendering does not append the landscape bottom rail from an `isDesktopLayout` branch.',
      'This keeps the DOM editor aligned with the canvas editors: desktop uses top menus and left context panels, while mobile/landscape rails stay out of desktop.'
    ]
  },
  {
    date: '2026-07-02',
    time: '08:42 EDT',
    summary: 'Aligned Actor desktop dropdown scroll state with the canvas editors.',
    details: [
      'Changed Actor desktop shell planning so dropdown scroll state is keyed only by the currently open top-menu root.',
      'Removed the Actor-specific fallback to the active left-panel root, matching Pixel, Level, MIDI, SFX, and Cutscene.',
      'Extended the shared desktop dropdown scroll-key regression to cover Actor as well as the canvas editors.'
    ]
  },
  {
    date: '2026-07-02',
    time: '08:40 EDT',
    summary: 'Locked the Pixel landscape zoom contract into the UI specs.',
    details: [
      'Updated `UISpec.md` to state that Pixel landscape keeps zoom in the bottom rail beside palette, layer, and frame controls.',
      'Updated `ui/EDITORS_UI_CONTRACT.md` to document that Pixel intentionally leaves the shell zoom surface null and draws zoom from its bottom control rail.',
      'Extended the shared landscape shell test so future layout passes cannot quietly move Pixel landscape zoom back into a separate top strip.'
    ]
  },
  {
    date: '2026-07-02',
    time: '08:35 EDT',
    summary: 'Refined Pixel landscape around the portrait-style command rail.',
    details: [
      'Kept Pixel landscape on the fixed four-action left rail: Menu, Undo, Redo, and the contextual Brush/Play quick action.',
      'Removed the separate top zoom strip in landscape so the canvas and bottom controls no longer have a competing zoom surface.',
      'Folded zoom into the right side of the bottom control rail when width allows, leaving palette/layer controls in the same bottom rail without overlap.'
    ]
  },
  {
    date: '2026-07-02',
    time: '08:33 EDT',
    summary: 'Improved MIDI desktop pedal-board visibility.',
    details: [
      'Changed the desktop-sized MIDI Pedals board to show real knob labels and 0-10 values directly on each pedal card.',
      'Kept compact, embedded, portrait, and mobile pedal cards on the simpler visual treatment so the existing mobile layouts are not disturbed.',
      'Added coverage that the inline pedal overview is gated to desktop-sized pedal boards.'
    ]
  },
  {
    date: '2026-07-02',
    time: '08:30 EDT',
    summary: 'Wired Cutscene File commands through the shared file model.',
    details: [
      'Added Cutscene New, Open, Save, Save As, Export MP4, and Import handlers directly to `buildSharedEditorFileMenu`.',
      'This keeps Cutscene desktop dropdowns, touch drawers, and controller menus backed by the same live File rows instead of relying on later id-specific dispatch.',
      'Extended file-menu coverage so the Cutscene shared File menu cannot regress to actionless standard rows.'
    ]
  },
  {
    date: '2026-07-02',
    time: '08:28 EDT',
    summary: 'Aligned MIDI portrait layout naming with the shared bottom-root contract.',
    details: [
      'Added shared `rootTabs`, `subRail`, and `sheetContent` aliases to MIDI portrait control and full-screen sheet layouts.',
      'Kept the existing MIDI portrait rail positions intact while making its layout contract match Pixel, SFX, Cutscene, Actor, and Level.',
      'Extended portrait layout coverage so MIDI root tabs stay bottom-first and sheet content stays above them.'
    ]
  },
  {
    date: '2026-07-02',
    time: '08:25 EDT',
    summary: 'Tightened Actor desktop dropdown CSS consistency.',
    details: [
      'Moved Actor desktop dropdown scroll containment into the main desktop dropdown rule instead of a mixed rail/options selector.',
      'Added regression coverage that the Actor desktop dropdown has a single primary style block with RTG Studio panel, border, shadow, and scroll containment.',
      'Kept the DOM editor on the same top-menu/dropdown contract while avoiding portrait or landscape behavior changes.'
    ]
  },
  {
    date: '2026-07-02',
    time: '08:22 EDT',
    summary: 'Standardized landscape root Menus as fixed category grids.',
    details: [
      'Changed Level, MIDI, SFX, and Cutscene landscape root drawers to draw every root category directly from the shared grid layout.',
      'Removed root-menu scroll registration from those landscape drawers so the main Menu behaves like a quick picker instead of a hidden vertical list.',
      'Kept scroll behavior available for real submenu and content drawers, preserving gesture drag where panels can actually overflow.'
    ]
  },
  {
    date: '2026-07-02',
    time: '08:17 EDT',
    summary: 'Made Pixel landscape root Menu stable and all-visible.',
    details: [
      'Changed Pixel landscape so the Menu button opens a left-anchored panel inside the work surface instead of a centered or right-feeling overlay.',
      'Removed Pixel landscape root-menu scroll handling because all root categories now render as a fixed visible grid.',
      'Kept the persistent left rail to the portrait-style Menu, Undo, Redo, and contextual quick action, with zoom still isolated in the top strip.'
    ]
  },
  {
    date: '2026-07-02',
    time: '08:14 EDT',
    summary: 'Aligned Level landscape input bounds with the rendered shell.',
    details: [
      'Changed Level updateLayoutBounds to use the same conditional right submenu rail as the draw path.',
      'Kept root Menu bounds on the left-origin drawer while selected panel bounds use the right submenu rail.',
      'Added coverage so Level landscape hit/zoom bounds cannot drift back to the old generic overlay surface.'
    ]
  },
  {
    date: '2026-07-02',
    time: '08:11 EDT',
    summary: 'Moved Cutscene landscape drawers onto split root and submenu surfaces.',
    details: [
      'Changed Cutscene landscape so root Menu uses the shared left-origin root drawer.',
      'Changed Cutscene submenu and clip-options panels to reserve the shared right submenu rail when open.',
      'Kept gamepad slide-out mode from reserving the right rail so controller submenus still replace the left rail.'
    ]
  },
  {
    date: '2026-07-02',
    time: '08:08 EDT',
    summary: 'Moved Actor landscape options onto the shared right submenu rail.',
    details: [
      'Changed Actor landscape so normal contextual options reserve the shared right submenu rail.',
      'Kept Actor root Menu on the left-origin landscape drawer path.',
      'Kept gamepad slide-out mode from reserving the right rail, so controller submenus still replace the left rail.'
    ]
  },
  {
    date: '2026-07-02',
    time: '08:05 EDT',
    summary: 'Moved Level landscape drawers onto separate root and submenu surfaces.',
    details: [
      'Changed Level landscape so the root Menu grid uses the shared left-origin root drawer.',
      'Changed selected Level panel drawers to reserve the shared right submenu rail instead of sharing the root drawer surface.',
      'Kept gamepad slide-out behavior suppressing the right rail so controller submenus still replace the left rail.'
    ]
  },
  {
    date: '2026-07-02',
    time: '08:01 EDT',
    summary: 'Migrated MIDI landscape utility drawers to the shared submenu rail.',
    details: [
      'Changed MIDI landscape to reserve the shared right submenu rail only when a right utility drawer is active.',
      'Kept the full MIDI root Menu on the left-origin drawer path instead of the generic right overlay fallback.',
      'Updated layout coverage so MIDI proves it reads `surfaces.submenu` for right drawers while preserving full grid width when no utility drawer is needed.'
    ]
  },
  {
    date: '2026-07-02',
    time: '07:59 EDT',
    summary: 'Moved SFX landscape onto the left-root/right-submenu shell contract.',
    details: [
      'Extended the shared landscape shell so a left-origin root Menu can coexist with a reserved right submenu rail.',
      'Changed SFX landscape to reserve the right submenu rail instead of relying on the generic overlay fallback.',
      'Updated focused layout coverage so the shared shell proves root Menu on the left and submenu content on the right.'
    ]
  },
  {
    date: '2026-07-02',
    time: '07:53 EDT',
    summary: 'Stabilized Pixel landscape Menu and rail layout.',
    details: [
      'Changed Pixel landscape so the Menu button opens a work-surface overlay instead of a right-side rail that appears and disappears.',
      'Kept the left landscape rail to four fixed portrait-style actions: Menu, Undo, Redo, and the contextual quick action.',
      'Added regression coverage proving the Pixel landscape Menu overlay stays inside the work surface and never overlaps the top zoom rail or bottom tool rail.'
    ]
  },
  {
    date: '2026-07-02',
    time: '07:23 EDT',
    summary: 'Fixed the Actor Linked Parts desktop action.',
    details: [
      'Changed the Actor add-linked-part desktop drawer row from Root Actor Settings to Link Child Actor.',
      'Extracted the existing Link child actor browser flow into a shared Actor Editor method used by both the panel button and the desktop drawer.',
      'Added coverage so the linked-parts drawer keeps calling the real link workflow.'
    ]
  },
  {
    date: '2026-07-02',
    time: '07:19 EDT',
    summary: 'Removed stale SFX Generate navigation from the shared menu spec.',
    details: [
      'Removed open-generate from the canonical SFX Generate menu so generated desktop drawers do not get a duplicate Open Generate row.',
      'Kept the real SFX Generate commands available: Generate plus wave type shortcuts.',
      'Extended menu-spec and SFX desktop drawer tests to reject the stale navigation row.'
    ]
  },
  {
    date: '2026-07-02',
    time: '07:16 EDT',
    summary: 'Tightened Actor desktop top-menu state handling.',
    details: [
      'Changed Actor desktop open helpers to pass the stored shared dropdown snapshot into the shared open-state resolver.',
      'Changed Actor desktop close helpers to use the shared close-state resolver instead of manually clearing root ids.',
      'Extended Actor desktop top-menu coverage so open and close helpers stay on the shared dropdown-state path.'
    ]
  },
  {
    date: '2026-07-02',
    time: '07:14 EDT',
    summary: 'Aligned Actor desktop dropdown state with the shared editor contract.',
    details: [
      'Added the shared desktop dropdown state resolver to Actor Editor so its desktop dropdown snapshot is represented consistently.',
      'Actor now clears that shared dropdown state automatically when leaving desktop layout, matching Pixel, Level, MIDI, SFX, and Cutscene.',
      'Extended the shared desktop dropdown-state test so Actor is included with the other editors.'
    ]
  },
  {
    date: '2026-07-02',
    time: '07:11 EDT',
    summary: 'Standardized compact landscape rail display labels across editors.',
    details: [
      'Added shared compact display labels for Menu, Undo, and Redo in the landscape command rail helper.',
      'Updated Pixel, Level, MIDI, SFX, Cutscene, and Actor landscape rail renderers to use the compact display label while preserving the original command label for behavior and accessibility.',
      'Added unit coverage so the shared rail helper keeps the portrait-style compact symbols for landscape rails.'
    ]
  },
  {
    date: '2026-07-02',
    time: '07:05 EDT',
    summary: 'Hardened Pixel landscape zoom against bottom-rail overlap.',
    details: [
      'Changed Pixel mobile landscape layout so zoomStrip comes only from the explicit shared top rail.',
      'Overrode the Pixel landscape zoom surface to null instead of falling back to the bottom rail if a tiny viewport cannot fit the top rail.',
      'Extended the Pixel landscape layout test to prove zoom uses the top rail and does not share the bottom tool rail.'
    ]
  },
  {
    date: '2026-07-02',
    time: '07:00 EDT',
    summary: 'Updated the canonical UI docs for the current shared menu contract.',
    details: [
      'Documented the fixed 84px landscape command rail and clarified that full drawers and tool panels scroll, not the four-button rail.',
      'Updated UISpec editor menu sections to remove stale placeholder rows such as layer list, frame list, MIDI arrangement, SFX scrub, and generic keyframe placeholders.',
      'Added tests so the docs stay aligned with the shared landscape shell and runtime command menu specs.'
    ]
  },
  {
    date: '2026-07-02',
    time: '06:58 EDT',
    summary: 'Removed stale open-current-panel rows from shared menu specs.',
    details: [
      'Aligned the MIDI shared menu spec with the runtime drawers by removing Open Grid, Open Song, Open Mixer, Open Record, Open Pedals, and Open Settings rows.',
      'Kept dynamic MIDI track rows owned by the runtime menu builder instead of static spec placeholder rows.',
      'Removed the stale SFX Open Settings spec row so Settings contains the real Loop command only.'
    ]
  },
  {
    date: '2026-07-02',
    time: '06:55 EDT',
    summary: 'Canonicalized MIDI portrait rail action ids.',
    details: [
      'Changed the MIDI portrait rail model from internal fileButton/undoButton/redoButton ids to shared Menu, Undo, Redo, and Play action ids.',
      'Mapped those canonical ids back to the existing MIDI bounds keys so pointer handling remains compatible.',
      'Added coverage that MIDI now matches the shared portrait rail naming used by Pixel, Level, SFX, Actor, and Cutscene.'
    ]
  },
  {
    date: '2026-07-02',
    time: '06:52 EDT',
    summary: 'Made the landscape command rail fixed instead of scrollable.',
    details: [
      'Updated the shared landscape scroll policy so compactCommandRail and leftRail are fixed four-button command surfaces.',
      'Kept root drawers, right drawers, bottom rails, and work surfaces on touch drag semantics.',
      'Added coverage that every editor inherits the fixed command rail while full Menu drawers remain scrollable.'
    ]
  },
  {
    date: '2026-07-02',
    time: '06:50 EDT',
    summary: 'Standardized the landscape command rail width across editors.',
    details: [
      'Added a shared 84px compact landscape command-rail width in the editor layout shell.',
      'Removed Pixel and Actor local left-rail width overrides so all landscape editors inherit the same portrait-style Menu, Undo, Redo, quick-action rail.',
      'Kept editor-specific right drawers and bottom tool/zoom rails intact so landscape remains optimized per editor.'
    ]
  },
  {
    date: '2026-07-02',
    time: '06:47 EDT',
    summary: 'Tightened Pixel landscape rail behavior and desktop dropdown coverage.',
    details: [
      'Narrowed Pixel mobile landscape to a portrait-style four-button command rail for Menu, Undo, Redo, and the contextual quick tool.',
      'Kept Pixel landscape full Menu access on the left-origin overlay drawer instead of using a persistent right rail.',
      'Added cross-editor coverage that release-activated desktop dropdown commands close through the shared close-state resolver.'
    ]
  },
  {
    date: '2026-07-02',
    time: '06:44 EDT',
    summary: 'Aligned gamepad slide-out plans with controller root entries.',
    details: [
      'Changed the shared gamepad slide-out plan to use controller root entries instead of plain root entries.',
      'Added layout coverage that Pixel Frames/Rigging, Level Tile Art, and MIDI Mixer aliases carry the same controller submenu ids in gamepad planning.',
      'This keeps gamepad slide-outs aligned with the shared landscape/menu controller model after the recent controller-entry cleanup.'
    ]
  },
  {
    date: '2026-07-02',
    time: '06:41 EDT',
    summary: 'Added shared controller root entry submenu ids.',
    details: [
      'Extended shared menu-spec controller root entries with a controllerMenuId field so runtime display ids and controller submenu ids stay paired.',
      'Removed Pixel Studio’s local Frames/Rigging submenu mapper and switched all editor controller root entry constants to the shared controller-entry helper.',
      'Added spec coverage for Pixel, Level, and MIDI alias entries so desktop drawers, landscape menus, and gamepad slide-outs keep matching submenu ids.'
    ]
  },
  {
    date: '2026-07-02',
    time: '06:35 EDT',
    summary: 'Shared editor controller root id and label helpers.',
    details: [
      'Added shared menu-spec helpers for controller root menu ids and root label maps, including runtime aliases like Pixel Frames/Bones and Level Tile Art/Actors.',
      'Updated Pixel, Level, MIDI, SFX, Cutscene, and Actor to use those shared helpers instead of each rebuilding sibling/root id lists and label maps locally.',
      'Added menu-spec coverage so controller root ids and alias labels stay consistent across desktop dropdowns, landscape menus, and gamepad slide-outs.'
    ]
  },
  {
    date: '2026-07-02',
    time: '06:26 EDT',
    summary: 'Removed desktop dropdown fallback rows.',
    details: [
      'Changed Level, MIDI, SFX, and Cutscene desktop dropdowns to render from live controller/action menu rows instead of falling back to panel config, spec, or local menu rows.',
      'Updated the cross-editor desktop dropdown regression so canvas editor top drawers reject fallback row sources and stay backed by actionable menu items.',
      'Left Actor on its DOM desktop action path, which already builds dropdown actions directly for the selected root.'
    ]
  },
  {
    date: '2026-07-02',
    time: '06:24 EDT',
    summary: 'Removed per-editor landscape root drawer overrides.',
    details: [
      'Removed redundant rootDrawerOverlayOrigin overrides from Pixel, Level, MIDI, SFX, Cutscene, and Actor now that left-origin root drawers are the shared default.',
      'Added cross-editor regression coverage so editors rely on the shared landscape default instead of each carrying local left-origin menu flags.',
      'Kept the explicit right-overlay opt-out covered in the shared layout tests for any future specialized landscape surface.'
    ]
  },
  {
    date: '2026-07-02',
    time: '06:19 EDT',
    summary: 'Made left-origin landscape root drawers the shared default.',
    details: [
      'Changed the shared landscape shell so full root Menu drawers open from the compact left rail by default when no right submenu rail is reserved.',
      'Updated layout coverage so the default contract expects left-overlay drawers and still verifies an explicit right-overlay opt-out path.',
      'Tightened UISpec and the editor UI contract wording so the implementation, tests, and product spec all describe the same landscape Menu behavior.'
    ]
  },
  {
    date: '2026-07-02',
    time: '06:15 EDT',
    summary: 'Locked all editors to the shared desktop shell.',
    details: [
      'Added a cross-editor contract test covering Pixel, Level, MIDI, SFX, Cutscene, and Actor desktop shell entry points.',
      'The test verifies canvas editors use shared top menus, ribbons, context panels, and dropdown drawers instead of mobile landscape chrome.',
      'Actor desktop is now explicitly checked for top-menu/dropdown/left-panel DOM equivalents and for suppressing the mobile right rail on desktop.'
    ]
  },
  {
    date: '2026-07-02',
    time: '06:13 EDT',
    summary: 'Removed stale Pixel portrait top-tab helper.',
    details: [
      'Deleted the unused Pixel drawPortraitToolTabs helper that still described a top-row portrait tab pattern.',
      'Kept the active Pixel portrait root menu on the shared bottom multi-row tab strip.',
      'Added regression coverage so the stale top-tab helper name does not return.'
    ]
  },
  {
    date: '2026-07-02',
    time: '06:11 EDT',
    summary: 'Level portrait secondary menus moved bottom-first.',
    details: [
      'Moved Level portrait asset/settings subgroup chips to a bottom strip inside the menu sheet.',
      'Reserved space for that bottom subgroup strip before sizing the scrollable content list.',
      'Added regression coverage so Level portrait secondary tabs stay below content instead of returning to the top.'
    ]
  },
  {
    date: '2026-07-02',
    time: '06:07 EDT',
    summary: 'Landscape root drawer contracts now default to left-origin menus.',
    details: [
      'Changed the shared high-level landscape menu plan so rootDrawer reports left-overlay-drawer instead of right-drawer.',
      'Added regression coverage that root Menu drawers originate from the left while submenus remain right-drawer surfaces.',
      'Updated UISpec and the editor UI contract to make left-origin landscape main menus the expected pattern.'
    ]
  },
  {
    date: '2026-07-02',
    time: '06:04 EDT',
    summary: 'Landscape top zoom strips are now a shared shell option.',
    details: [
      'Added an opt-in topRailHeight option to the shared landscape touch shell plan.',
      'Refactored Pixel landscape to use the shared top zoom rail instead of local work-surface offset math.',
      'Documented the top zoom rail as an exception for editors whose bottom rail is already dedicated to tool or palette controls.'
    ]
  },
  {
    date: '2026-07-02',
    time: '06:00 EDT',
    summary: 'Pixel landscape rail and zoom layout were tightened.',
    details: [
      'Added a dedicated Pixel landscape zoom strip above the canvas so the slider no longer overlaps the bottom rail.',
      'Kept the landscape left rail fixed to Menu, Undo, Redo, and the contextual quick action while the full Menu opens from that rail.',
      'Changed the landscape Menu drawer to use its full available surface with scroll hints instead of visually collapsing to its content height.'
    ]
  },
  {
    date: '2026-07-02',
    time: '05:55 EDT',
    summary: 'Actor desktop top-menu focus behavior now matches hover switching.',
    details: [
      'Changed Actor desktop top-menu focus to use the shared hover-switch resolver.',
      'Kept click as the explicit way to open a closed Actor desktop drawer.',
      'Added regression coverage so focus alone does not reopen desktop drawers unexpectedly.'
    ]
  },
  {
    date: '2026-07-02',
    time: '05:53 EDT',
    summary: 'Desktop context panels now default to context-only layout.',
    details: [
      'Changed the shared desktop context/transport layout helper so transport is opt-in instead of the default.',
      'Kept MIDI, SFX, and Cutscene transport explicit while Pixel and Level remain context-only.',
      'Added a regression assertion so new desktop panels do not accidentally inherit mobile-style transport controls.'
    ]
  },
  {
    date: '2026-07-02',
    time: '05:49 EDT',
    summary: 'Desktop transport placement is now explicit across editor left panels.',
    details: [
      'Pinned SFX and Cutscene desktop context panels to explicitly keep transport in the left column.',
      'Kept MIDI transport conditional and explicit so the instruments desktop workflow can use the full left context area.',
      'Tightened desktop layout tests so transport cannot silently drift back into mobile-style bottom rails.'
    ]
  },
  {
    date: '2026-07-02',
    time: '05:45 EDT',
    summary: 'MIDI and Cutscene landscape drawers now separate main Menu from right submenus.',
    details: [
      'Moved MIDI landscape root Menu rendering to the shared left-origin rootDrawer surface.',
      'Added separate Cutscene rootMenuBounds so the root Menu opens from the left rail while submenu panels stay on the right.',
      'Updated UISpec and the editor UI contract to document left-origin root drawers separately from right submenu drawers.'
    ]
  },
  {
    date: '2026-07-02',
    time: '05:39 EDT',
    summary: 'Landscape root Menu drawers now have a shared left-origin surface.',
    details: [
      'Added a shared landscape rootDrawer surface that can open from the compact left rail while keeping the generic right overlay available.',
      'Moved Pixel, Level, SFX, and Actor root Menu drawer layout onto the shared left-origin surface.',
      'Added layout tests so root Menu drawers and right-side contextual overlays stay distinct.'
    ]
  },
  {
    date: '2026-07-02',
    time: '05:33 EDT',
    summary: 'Pixel landscape Menu now behaves more like the portrait bottom Menu pattern.',
    details: [
      'Kept the Pixel landscape left rail as four stable controls: Menu, Undo, Redo, and the contextual quick action.',
      'Moved the full landscape Menu drawer to open from the left rail instead of appearing as a right-side rail.',
      'Right-aligned the floating zoom control inside the work surface so it stays away from the bottom tool rail and the left Menu drawer.'
    ]
  },
  {
    date: '2026-07-02',
    time: '05:29 EDT',
    summary: 'Actor desktop menu semantics now match the shared desktop menu model more closely.',
    details: [
      'Added menubar and menu roles to the Actor desktop top menu and dropdown drawer.',
      'Added stable root and action ids to Actor desktop root buttons and dropdown rows.',
      'Exposed aria-expanded on Actor desktop root buttons so the DOM editor behaves more like a regular desktop menu.'
    ]
  },
  {
    date: '2026-07-02',
    time: '05:18 EDT',
    summary: 'Landscape root drawer scroll rendering was moved into a shared helper.',
    details: [
      'Added a shared scrolled landscape root drawer helper that clamps scroll and returns only visible grid rows.',
      'Moved Pixel, Level, MIDI, SFX, and Cutscene landscape root drawers onto that shared helper.',
      'Updated layout contract tests so the canvas editors no longer carry separate root drawer scroll math.'
    ]
  },
  {
    date: '2026-07-02',
    time: '05:16 EDT',
    summary: 'MIDI, SFX, and Cutscene landscape root drawers now honor scroll position.',
    details: [
      'Stopped MIDI landscape root Menu from resetting controller root scroll while the drawer is open.',
      'Stopped SFX landscape root Menu from resetting controller root scroll while browsing root categories.',
      'Stopped Cutscene landscape root Menu from resetting its root drawer scroll and clipped all three grids to their drawer bounds.'
    ]
  },
  {
    date: '2026-07-02',
    time: '05:10 EDT',
    summary: 'Level landscape root Menu drawer now honors scroll position.',
    details: [
      'Stopped the Level landscape root drawer from resetting root menu scroll to zero while it is open.',
      'Applied the shared root-grid line-height offset while drawing the landscape Menu grid.',
      'Clipped the Level landscape Menu grid to the drawer list bounds so short landscape screens scroll cleanly.'
    ]
  },
  {
    date: '2026-07-02',
    time: '05:07 EDT',
    summary: 'Pixel landscape rail and Menu drawer were tightened after device testing.',
    details: [
      'Kept the Pixel landscape left rail to the compact Menu, Undo, Redo, and contextual quick action pattern.',
      'Rendered the landscape Brush quick action as the same brush preview chip used by portrait instead of another text-like menu button.',
      'Added actual clipped scroll offset handling to the Pixel landscape Menu drawer for short landscape viewports.'
    ]
  },
  {
    date: '2026-07-02',
    time: '05:03 EDT',
    summary: 'Desktop top-menu dropdown opening moved onto a shared resolver.',
    details: [
      'Added a shared desktop dropdown open-state resolver that clears stale closed roots and selects the requested top-menu root.',
      'Moved Pixel, Level, MIDI, SFX, Cutscene, and Actor top-menu click/hover open paths onto the shared resolver.',
      'Kept editor-specific side effects, such as Cutscene closing clip option panels and Actor rerendering after DOM menu changes.'
    ]
  },
  {
    date: '2026-07-02',
    time: '04:54 EDT',
    summary: 'Desktop dropdown wheel scrolling now shares one state updater.',
    details: [
      'Added a shared desktop dropdown wheel-scroll state helper next to the existing dropdown wheel resolver.',
      'Moved Pixel, Level, MIDI, SFX, Cutscene, and Actor onto the shared helper so every editor updates dropdown scroll maps the same way.',
      'Updated regressions to reject the older per-editor root-index assignment pattern.'
    ]
  },
  {
    date: '2026-07-02',
    time: '04:49 EDT',
    summary: 'SFX gamepad slide-out no longer competes with touch thumbstick chrome.',
    details: [
      'Changed SFX landscape/gamepad rendering so the virtual touch thumbstick is reset while the physical-gamepad slide-out submenu owns the left rail.',
      'Kept touch landscape behavior intact when gamepad slide-out is not active.',
      'Updated UISpec and the editor UI contract to document stable landscape root drawers and suppression of touch-only menu thumbsticks in gamepad slide-out mode.'
    ]
  },
  {
    date: '2026-07-02',
    time: '04:44 EDT',
    summary: 'Landscape Menu category picks now stay open across editors.',
    details: [
      'Updated Level, MIDI, SFX, Cutscene, and Actor landscape root/category handlers so choosing a category keeps the Menu drawer open.',
      'Left outside-tap, mode-exit, and explicit Menu button close behavior intact so the drawer still has predictable ways to dismiss.',
      'Added focused source regressions covering the category-pick handlers so future changes do not reintroduce immediate drawer collapse.'
    ]
  },
  {
    date: '2026-07-02',
    time: '04:39 EDT',
    summary: 'Pixel landscape Menu and zoom behavior tightened after device testing.',
    details: [
      'Kept the landscape left rail as the four fixed actions: Menu, Undo, Redo, and the contextual quick action.',
      'Changed landscape Menu category taps to keep the right drawer open instead of dismissing it immediately, so the drawer no longer flashes in and out while browsing sections.',
      'Moved the landscape zoom slider to the upper-left of the work surface so it stays clear of the right Menu drawer and the bottom palette/layer/frame rail.'
    ]
  },
  {
    date: '2026-07-02',
    time: '04:34 EDT',
    summary: 'Desktop top-menu hover switching moved into a shared resolver.',
    details: [
      'Added a shared desktop hover-switch resolver that only returns a new root when a drawer is already open.',
      'Replaced local hover gate logic in Pixel, Level, MIDI, SFX, Cutscene, and Actor with the shared resolver.',
      'Added unit coverage so passive hover cannot reopen closed desktop drawers.'
    ]
  },
  {
    date: '2026-07-02',
    time: '04:28 EDT',
    summary: 'Desktop top-menu hover no longer passively opens closed drawers.',
    details: [
      'Aligned Pixel, Level, MIDI, SFX, Cutscene, and Actor so hover only switches desktop drawers after one is already open.',
      'Kept click and keyboard focus as the explicit ways to open a desktop top-menu drawer.',
      'Updated regressions to preserve normal desktop menu behavior after click-away closes a drawer.'
    ]
  },
  {
    date: '2026-07-02',
    time: '04:24 EDT',
    summary: 'Actor desktop top-menu hover behavior now matches desktop menu expectations.',
    details: [
      'Changed Actor desktop top-menu hover so moving across the top bar only switches drawers after a drawer is already open.',
      'Kept explicit click and keyboard focus behavior opening desktop drawers.',
      'Added a regression so Actor DOM desktop chrome stays aligned with the shared canvas editor menu contract.'
    ]
  },
  {
    date: '2026-07-02',
    time: '04:21 EDT',
    summary: 'Actor landscape Menu root drawer joined the shared grid contract.',
    details: [
      'Moved the Actor DOM landscape root drawer onto the shared all-visible Menu grid helper.',
      'Changed the Actor landscape root drawer from CSS auto-fit columns to fixed button bounds from the shared layout helper.',
      'Updated Actor regressions so its DOM drawer stays aligned with the canvas editors while keeping the same compact left rail and bottom context rail.'
    ]
  },
  {
    date: '2026-07-02',
    time: '04:18 EDT',
    summary: 'Level and Cutscene landscape Menu root grids now use the shared helper.',
    details: [
      'Moved Cutscene landscape root drawer button geometry to the shared all-visible grid helper.',
      'Moved the Level landscape root picker inside the right drawer to the same shared grid helper while preserving the existing submenu/content drawer flow.',
      'Updated regressions so Pixel, Level, MIDI, SFX, and Cutscene all reject local landscape root-grid math.'
    ]
  },
  {
    date: '2026-07-02',
    time: '04:14 EDT',
    summary: 'Shared landscape root drawer grid layout started replacing local editor math.',
    details: [
      'Added a pure shared helper for landscape Menu root grids so editors agree on columns, button bounds, line height, and scroll limits.',
      'Moved Pixel, MIDI, and SFX landscape root drawers onto the shared helper while preserving their existing compact left rails.',
      'Added unit coverage for the shared all-visible grid behavior and updated editor regressions to reject local root-grid drift.'
    ]
  },
  {
    date: '2026-07-02',
    time: '04:07 EDT',
    summary: 'Pixel landscape menu and zoom placement were cleaned up.',
    details: [
      'Kept the Pixel landscape left rail focused on Menu, Undo, Redo, and the contextual quick action.',
      'Changed the landscape Menu drawer to act as a root picker only; choosing a category closes the drawer instead of leaving a mixed right menu/content panel open.',
      'Moved the landscape zoom slider into a compact floating control over the canvas so it no longer competes with the bottom rail palette, layer, or frame controls.'
    ]
  },
  {
    date: '2026-07-02',
    time: '04:02 EDT',
    summary: 'Level desktop drawers now avoid duplicate open-current-panel rows.',
    details: [
      'Removed Open Toolbox, Open Graphics, and Open Music rows from Level controller/desktop drawer data.',
      'Kept concrete Level drawer actions such as tool modes, graphics rows, music rows, tile art, and Open MIDI Composer.',
      'Updated regressions so Level drawers stay command-focused like MIDI and SFX.'
    ]
  },
  {
    date: '2026-07-02',
    time: '03:59 EDT',
    summary: 'MIDI and SFX desktop drawers now prioritize commands over duplicate navigation.',
    details: [
      'Removed MIDI drawer rows such as Open Grid, Open Song, Open Mixer, Open Record Tab, Open Pedals, and Open Settings where the top menu already provides that context.',
      'Removed SFX Open Generate Panel and Open Settings rows from desktop/controller drawers.',
      'Added regressions so desktop drawers stay command-focused instead of repeating mobile-style panel navigation.'
    ]
  },
  {
    date: '2026-07-02',
    time: '03:55 EDT',
    summary: 'Level editor dead-button rows were made inert.',
    details: [
      'Removed empty click handlers from Level NPC separator rows so headers do not behave like dead buttons.',
      'Changed trigger action numeric and volume readouts to disabled inert controls while keeping their minus and plus buttons active.',
      'Added regressions so no-op Level menu controls do not creep back into desktop or shared menu surfaces.'
    ]
  },
  {
    date: '2026-07-02',
    time: '03:51 EDT',
    summary: 'Actor landscape Menu now uses a grid root drawer.',
    details: [
      'Kept the Actor landscape left rail to Menu, Undo, Redo, and Play.',
      'Changed the DOM root drawer from a vertical scrolling list to a responsive grid.',
      'Kept selected Actor sections opening through the existing right overlay and contextual panel flow.'
    ]
  },
  {
    date: '2026-07-02',
    time: '03:50 EDT',
    summary: 'Level landscape Menu now uses an all-visible root grid.',
    details: [
      'Kept the Level landscape left rail to Menu, Undo, Redo, and Play.',
      'Changed the opened landscape root drawer to a multi-column category grid so all Level roots are visible at once.',
      'Kept zoom controls on the shared bottom rail and preserved the selected panel drawer behavior after choosing a root.'
    ]
  },
  {
    date: '2026-07-02',
    time: '03:48 EDT',
    summary: 'MIDI landscape Menu now uses an all-visible root grid.',
    details: [
      'Kept the MIDI landscape left rail to Menu, Undo, Redo, and Play.',
      'Changed the opened MIDI landscape root drawer from a scroll list to a compact category grid.',
      'Kept MIDI File, View, Settings, and Record utility drawers on the existing right overlay path.'
    ]
  },
  {
    date: '2026-07-02',
    time: '03:45 EDT',
    summary: 'SFX landscape Menu now uses an all-visible root grid.',
    details: [
      'Kept the SFX landscape left rail to Menu, Undo, Redo, and Play.',
      'Changed the opened root drawer from a scroll list to a compact category grid.',
      'Kept the selected SFX panels and bottom transport/options rail behavior intact.'
    ]
  },
  {
    date: '2026-07-02',
    time: '03:43 EDT',
    summary: 'Cutscene landscape Menu now uses an all-visible root grid.',
    details: [
      'Kept the Cutscene landscape left rail to Menu, Undo, Redo, and Play.',
      'Changed the opened landscape Menu drawer from a single-column scroll list to a compact root grid.',
      'Preserved the existing right-drawer submenu behavior after selecting a root category.'
    ]
  },
  {
    date: '2026-07-02',
    time: '03:40 EDT',
    summary: 'Pixel landscape Menu no longer uses a scrolling left root list.',
    details: [
      'Kept the Pixel landscape left rail to the four portrait-style commands: Menu, Undo, Redo, and the contextual quick action.',
      'Changed the opened landscape Menu drawer to show all root categories in a compact top grid, with the selected panel below.',
      'Left the drawer as a right-side overlay so opening menus does not resize the canvas or make the work area jump.'
    ]
  },
  {
    date: '2026-07-02',
    time: '03:38 EDT',
    summary: 'All canvas editors now share desktop dropdown pending-hit behavior.',
    details: [
      'Moved Cutscene desktop dropdown press, drag, and release handling onto the same shared pending-hit helper used by Pixel, Level, MIDI, and SFX.',
      'Confirmed MIDI is already on the helper path and updated the regression coverage to enforce shared activation behavior there too.',
      'Kept dropdown commands release-only so desktop menus do not double-trigger when the pressed item changes the visible drawer underneath the pointer.'
    ]
  },
  {
    date: '2026-07-02',
    time: '03:34 EDT',
    summary: 'Shared desktop dropdown pending-hit helpers now cover Pixel, Level, and SFX.',
    details: [
      'Added shared helpers to create, update, and resolve desktop dropdown pending hits so rows activate only on clean pointer release.',
      'Moved Pixel, Level, and SFX desktop dropdown press/move/release lifecycle code onto the shared helper path.',
      'Added layout-helper coverage and updated editor regressions so duplicated 6px movement threshold logic does not creep back into those editors.'
    ]
  },
  {
    date: '2026-07-02',
    time: '03:28 EDT',
    summary: 'Actor desktop labels now use shared menu root labels.',
    details: [
      'Removed the local hard-coded Actor desktop root label table.',
      'Expanded the Actor root label map to include shared spec ids and runtime ids from the shared menu entries.',
      'Updated Actor desktop coverage so the persistent left context panel stays aligned with the shared menu spec labels.'
    ]
  },
  {
    date: '2026-07-02',
    time: '03:26 EDT',
    summary: 'Actor landscape now shares compact rail geometry with the other editors.',
    details: [
      'Changed the Actor DOM landscape command rail to consume the shared compact landscape button-layout helper.',
      'Passed the shared landscape compact rail bounds into the Actor rail so Menu, Undo, Redo, and Play align with the canvas editors.',
      'Updated Actor landscape coverage so the DOM editor stays tied to the same shared four-action rail contract.'
    ]
  },
  {
    date: '2026-07-02',
    time: '03:22 EDT',
    summary: 'Canvas editors now share compact landscape rail button geometry.',
    details: [
      'Added a shared compact landscape command rail button-layout helper with the four-action limit baked into the layout path.',
      'Updated Pixel, Level, MIDI, SFX, and Cutscene landscape rails to use the shared helper for Menu, Undo, Redo, and their contextual quick action.',
      'Added layout and cross-editor source coverage so canvas editors do not drift back to different compact rail spacing or sizing.'
    ]
  },
  {
    date: '2026-07-02',
    time: '03:15 EDT',
    summary: 'Shared landscape plans now distinguish compact rails from full root drawers.',
    details: [
      'Added explicit compactCommandRail and rootDrawer surfaces to the shared editor menu layout plan for landscape touch mode.',
      'Added a persistentNavigationActionLimit of 4 for landscape touch so editors keep the left rail to Menu, Undo, Redo, and one contextual quick action.',
      'Updated UISpec, the editor UI contract, and layout tests so future editor work does not treat the compact left rail as a scrollable full root menu.'
    ]
  },
  {
    date: '2026-07-02',
    time: '03:08 EDT',
    summary: 'Desktop context panels now show shared menu labels.',
    details: [
      'Changed Pixel, Level, MIDI, and SFX desktop left/context panels to display shared menu labels instead of raw internal tab ids.',
      'Kept the desktop left panels reserved for persistent context/tool state while top drawers remain the command surface.',
      'Added regression coverage so these editors keep using shared label maps for desktop panel subtitles and Active inspector text.'
    ]
  },
  {
    date: '2026-07-02',
    time: '03:03 EDT',
    summary: 'MIDI and SFX root menu builders now stay root-only.',
    details: [
      'Removed the unused includeUndoRedo option from the MIDI shared root menu builder.',
      'Removed the same unused history-row injection option from the SFX shared root menu builder.',
      'Updated coverage so MIDI and SFX landscape/gamepad root drawers cannot regain duplicate Undo and Redo rows through shared root-entry helpers.'
    ]
  },
  {
    date: '2026-07-02',
    time: '03:00 EDT',
    summary: 'Level landscape root drawer no longer duplicates Undo and Redo.',
    details: [
      'Changed the Level mobile landscape root drawer model so it lists only real menu roots.',
      'Kept Undo, Redo, and Play on the fixed compact left rail where they match the Pixel-style landscape controls.',
      'Updated coverage so the Level right root drawer cannot reintroduce history command rows.'
    ]
  },
  {
    date: '2026-07-02',
    time: '02:57 EDT',
    summary: 'Pixel landscape now uses a fixed compact rail and a scrollable right menu drawer.',
    details: [
      'Kept the Pixel landscape left rail to the portrait-style four actions: Menu, Undo, Redo, and the contextual Brush/Play quick control.',
      'Added a landscape-only right drawer that shows the full Pixel root menu alongside the selected contextual submenu/content.',
      'Added drag-scroll state for the landscape root drawer and stopped landscape drawer state from reserving extra bottom/control width.'
    ]
  },
  {
    date: '2026-07-02',
    time: '00:32 EDT',
    summary: 'Cutscene desktop dropdowns now disable actionless rows.',
    details: [
      'Enabled the shared disableActionlessItems dropdown plan for Cutscene desktop drawers.',
      'Stopped Cutscene desktop dropdown registration from falling back to handleButton for rows without a real action.',
      'Updated desktop dropdown coverage so Cutscene now follows the same strict row-click contract as Pixel, Level, MIDI, SFX, and Actor.'
    ]
  },
  {
    date: '2026-07-02',
    time: '00:29 EDT',
    summary: 'Actor portrait Menu opens the main bottom sheet first.',
    details: [
      'Changed the Actor portrait quick Menu action so opening the bottom sheet no longer forces the File submenu first.',
      'The File button remains available inside the Actor portrait sheet, but the default opened state now lands on the main Settings/root context.',
      'Updated portrait coverage to lock in the Actor bottom-menu opener behavior.'
    ]
  },
  {
    date: '2026-07-02',
    time: '00:27 EDT',
    summary: 'SFX portrait Menu now opens the bottom menu sheet.',
    details: [
      'Changed the SFX portrait Menu action to always open the Generate/root sheet instead of toggling between Generate and Timeline.',
      'Reset controller focus and root scroll when opening the SFX portrait menu so the sheet starts in a predictable state.',
      'Updated portrait menu coverage so SFX keeps the shared bottom-menu opener behavior.'
    ]
  },
  {
    date: '2026-07-02',
    time: '00:22 EDT',
    summary: 'Level root menus now resolve shared aliases before opening panels.',
    details: [
      'Added Level root-to-panel helpers around the shared menu spec aliases.',
      'Changed Level controller root rows so shared roots like Tools, Tile Art, Actors, and Structures open the existing Toolbox, Pixels, NPCs, and Prefabs panels.',
      'Changed Level desktop dropdown lookup to use the resolved panel id for live menu items while keeping the shared desktop root id for top-menu highlighting.'
    ]
  },
  {
    date: '2026-07-02',
    time: '00:19 EDT',
    summary: 'MIDI mixer and record routing moved into shared menu aliases.',
    details: [
      'Changed MIDI desktop/controller menu lookup to use shared spec aliases for Mixer and Record panels.',
      'Preserved the existing tap-the-grid note workflow by routing only the menu/panel identifiers, not adding note placement commands back to desktop menus.',
      'Added shared-spec coverage for MIDI instruments and virtual-instruments alias routing.'
    ]
  },
  {
    date: '2026-07-02',
    time: '00:14 EDT',
    summary: 'Pixel desktop panel routing moved into the shared menu spec.',
    details: [
      'Added shared helpers for desktop root-to-section, section-to-root, and controller-menu lookup.',
      'Moved Pixel Frames and Rigging desktop routing through those shared helpers while preserving the existing Frames and Bones controller submenu ids.',
      'Added coverage so Pixel desktop drawer routing is tested at the shared spec layer instead of living only inside PixelStudio.'
    ]
  },
  {
    date: '2026-07-02',
    time: '00:12 EDT',
    summary: 'Actor desktop root routing moved into the shared menu spec.',
    details: [
      'Added a shared desktop section mapping helper to the editor menu spec.',
      'Moved Actor desktop root-to-panel routing into that shared mapping so top-menu roots, controller roots, and desktop sections derive from the same spec.',
      'Added coverage for Actor desktop section routing, including rejection of unknown desktop roots.'
    ]
  },
  {
    date: '2026-07-02',
    time: '00:08 EDT',
    summary: 'Portrait root buttons now have validated targets.',
    details: [
      'Added shared validation so portrait root menu entries must resolve through a root menu, section, panel, or runtime alias.',
      'Added explicit shared grouping sections for Level Assets and Actor Settings/Tools so their portrait bottom buttons are documented in the menu spec.',
      'Expanded menu spec coverage to catch unresolved portrait bottom buttons before they become dead mobile controls.'
    ]
  },
  {
    date: '2026-07-02',
    time: '00:03 EDT',
    summary: 'Shared desktop dropdowns can disable actionless rows.',
    details: [
      'Added an opt-in disableActionlessItems flag to the shared desktop dropdown render plan.',
      'Enabled the flag for Pixel, Level, MIDI, SFX, and Actor desktop dropdowns, where rows are expected to carry explicit handlers.',
      'Left Cutscene on its existing id-router path because its desktop rows intentionally call handleButton(item.id).'
    ]
  },
  {
    date: '2026-07-01',
    time: '23:58 EDT',
    summary: 'Generated menu rows no longer fall back to no-op clicks.',
    details: [
      'Changed Pixel controller menu file rows so missing handlers produce disabled rows instead of clickable empty actions.',
      'Changed Level generated panel rows and Level File menu normalization to preserve real handlers and disable rows that do not have one.',
      'Added coverage to prevent Pixel and Level menu generation from reintroducing empty clickable fallback handlers.'
    ]
  },
  {
    date: '2026-07-01',
    time: '23:55 EDT',
    summary: 'Pixel landscape uses the shared compact rail surface.',
    details: [
      'Changed Pixel landscape rendering to read surfaces.compactCommandRail before the legacy rootMenu fallback.',
      'Updated the cross-editor UI regression so Pixel is checked against the same named compact rail contract as Level, MIDI, SFX, Cutscene, and Actor.',
      'This finishes the follow-through from the shared landscape shell split between the always-visible four-action rail and the full scrollable root drawer.'
    ]
  },
  {
    date: '2026-07-01',
    time: '23:51 EDT',
    summary: 'Landscape compact command rail contract shared across editors.',
    details: [
      'Added shared compactCommandRail and rootDrawer surfaces to the landscape touch shell plan so the left rail is explicitly the four-action quick rail, not the full root menu.',
      'Updated Level, MIDI, SFX, Cutscene, and Actor landscape render paths to read the compact command rail surface before falling back to the legacy rootMenu surface.',
      'Updated UISpec and the editor UI contract so landscape touch formally separates Menu/Undo/Redo/context quick actions from the full scrollable root drawer.'
    ]
  },
  {
    date: '2026-07-01',
    time: '23:46 EDT',
    summary: 'MIDI desktop dropdown activation now matches the other editors.',
    details: [
      'Added pending-hit tracking for MIDI desktop drawer rows so commands only run when the pointer press starts on a row and releases on that same row.',
      'Dragging out of a MIDI desktop drawer row cancels activation, preventing accidental command fires during desktop menu transitions.',
      'Expanded the desktop menu regression test so MIDI can no longer fall back to release-only hit detection without a matching press.'
    ]
  },
  {
    date: '2026-07-01',
    time: '23:43 EDT',
    title: 'Desktop dropdown shadow shared',
    details: [
      'The shared canvas desktop dropdown painter now draws the same soft drawer shadow used by the Actor DOM desktop dropdown.',
      'Pixel, Level, MIDI, SFX, and Cutscene top-menu drawers inherit the updated RTG Studio desktop menu surface automatically.',
      'Added coverage tying the shared canvas drawer shadow to the Actor DOM dropdown styling so the desktop chrome stays visually aligned.'
    ]
  },
  {
    date: '2026-07-01',
    time: '23:40 EDT',
    title: 'Actor gamepad state shared',
    details: [
      'Actor render now derives activeSubmenuId and drawSlideOut from one getGamepadMenuState call.',
      'This aligns the DOM editor with Pixel, Level, MIDI, SFX, and Cutscene so gamepad submenus replace the left rail from the shared state contract.',
      'Updated the Actor gamepad regression to reject the old inline landscape-controller condition.'
    ]
  },
  {
    date: '2026-07-01',
    time: '23:36 EDT',
    title: 'Menu alias validation tightened',
    details: [
      'Shared editor menu specs now validate that runtime aliases point to real desktop root sections.',
      'The validator also rejects duplicated alias runtime ids, which can otherwise make top-menu drawers route to the wrong editor panel.',
      'Added focused coverage so future File, Edit, View, and editor-specific root menus keep their spec ids and runtime ids aligned.'
    ]
  },
  {
    date: '2026-07-01',
    time: '23:32 EDT',
    title: 'Shared portrait placement marker added',
    details: [
      'The shared mobile portrait editor layout now exposes portraitRootPlacement as bottom-rail alongside rootTabs, rootRail, subRail, and sheetContent.',
      'Level inherits the same named bottom-root menu contract that Pixel, MIDI, SFX, Cutscene, and Actor already expose.',
      'Expanded portrait layout coverage so the shared layout and Level-style portrait path stay bottom-anchored.'
    ]
  },
  {
    date: '2026-07-01',
    time: '23:29 EDT',
    title: 'Actor desktop drawer reopen aligned',
    details: [
      'Actor desktop top-menu drawers now allow the same root to reopen when a stale closed-root state is present.',
      'This matches the shared canvas editor desktop dropdown behavior after click-away closes a drawer.',
      'Added regression coverage so the DOM Actor editor does not drift from the shared desktop drawer state contract.'
    ]
  },
  {
    date: '2026-07-01',
    time: '23:26 EDT',
    title: 'Landscape command rail floor shared',
    details: [
      'The shared mobile landscape shell now derives a minimum left-rail height from the canonical four compact actions plus shared gaps and padding.',
      'This protects compact Menu, Undo, Redo, and quick-action rails from being clipped on short landscape viewports while editors that still need thumbsticks can keep their reserved touch zone.',
      'Added focused layout coverage for short landscape shells so the shared compact rail contract applies beyond the Pixel editor.'
    ]
  },
  {
    date: '2026-07-01',
    time: '23:23 EDT',
    title: 'Pixel landscape rail tightened',
    details: [
      'Pixel mobile landscape now asks the shared landscape shell for a full-height compact command rail, keeping Menu, Undo, Redo, and the contextual quick action visible without a left-menu scroll.',
      'The Pixel landscape bottom rail now splits palette or management controls from a dedicated zoom slider instead of drawing the floating mobile pan/zoom overlay near the bottom edge.',
      'The shared landscape layout gained an explicit reserveThumbstickSpace option so dense editors can opt into portrait-style compact rails without changing other editors.'
    ]
  },
  {
    date: '2026-07-01',
    time: '23:17 EDT',
    title: 'Cutscene drawer state normalized',
    details: [
      'Cutscene controller menus now coerce disabled and active row flags to booleans before handing them to desktop and gamepad drawer rendering.',
      'The existing Cutscene Edit drawer disabled rows for Copy, Cut, Paste, and Delete are now covered alongside controller normalization.',
      'This keeps Cutscene aligned with the Pixel, Level, MIDI, SFX, and Actor drawer state model.'
    ]
  },
  {
    date: '2026-07-01',
    time: '23:13 EDT',
    title: 'Pixel Edit drawer states tightened',
    details: [
      'Pixel Edit drawer now computes whether a pixel selection is active before building controller and desktop drawer rows.',
      'Cut and Clear Selection now render disabled when there is no active selection.',
      'Copy and Paste remain live because Copy intentionally falls back to select-all and Paste can read from the system clipboard.'
    ]
  },
  {
    date: '2026-07-01',
    time: '23:10 EDT',
    title: 'Level Edit drawer states tightened',
    details: [
      'Level Edit commands now compute selected decal/trigger and clipboard availability before building the menu.',
      'Copy, Cut, and Delete disable when there is no editable selection; Paste disables when the Level clipboard is empty.',
      'The disabled state is preserved through the desktop/controller drawer model so unavailable Level Edit rows no longer look like live no-op buttons.'
    ]
  },
  {
    date: '2026-07-01',
    time: '23:08 EDT',
    title: 'Desktop context labels standardized',
    details: [
      'The shared desktop context panel now titles the left inspector as Active by default.',
      'Actor desktop uses the same Active label in its DOM left panel.',
      'This keeps the persistent desktop left column reading as context/inspector state rather than another command menu.'
    ]
  },
  {
    date: '2026-07-01',
    time: '23:02 EDT',
    title: 'Landscape drawer geometry standardized',
    details: [
      'Shared mobile landscape layout now exposes an overlay drawer surface that sits on the right edge without reserving layout width.',
      'The overlay drawer is capped above the bottom rail so zoom sliders, ribbons, and tool option rails stay visible while menus are open.',
      'Pixel, Level, MIDI, SFX, Cutscene, and Actor now consume that shared overlay drawer surface instead of hard-coding full-height right drawers.'
    ]
  },
  {
    date: '2026-07-01',
    time: '22:57 EDT',
    title: 'MIDI Edit drawer states tightened',
    details: [
      'MIDI desktop Edit rows now disable Select All when the active pattern is empty.',
      'Copy, Cut, and Delete now disable when no notes are selected, and Paste disables when the MIDI clipboard is empty.',
      'The disabled state is preserved through the desktop controller menu model so unavailable rows render like real desktop menu items instead of no-op buttons.'
    ]
  },
  {
    date: '2026-07-01',
    time: '22:54 EDT',
    title: 'SFX Edit drawer states tightened',
    details: [
      'SFX Edit rows now mark Copy, Cut, Paste, and Delete disabled when the selected layer or clipboard state is missing.',
      'The disabled state is preserved through the controller menu model used by desktop dropdown drawers.',
      'This makes unavailable SFX edit commands render like normal disabled desktop menu items instead of live-looking no-op buttons.'
    ]
  },
  {
    date: '2026-07-01',
    time: '22:51 EDT',
    title: 'SFX landscape transport cleaned up',
    details: [
      'SFX mobile landscape keeps Menu, Undo, Redo, and Play on the compact left rail.',
      'The bottom transport rail no longer repeats the Menu button.',
      'Transport controls such as start, step, play, stop, and end remain in the bottom rail.'
    ]
  },
  {
    date: '2026-07-01',
    time: '22:49 EDT',
    title: 'Pixel landscape toolbar cleaned up',
    details: [
      'Pixel mobile landscape keeps Menu, Undo, Redo, and the quick Brush or Play action on the compact left rail.',
      'The bottom toolbar no longer repeats Menu, Undo, or Redo.',
      'The bottom toolbar remains focused on contextual pixel controls such as brush preview, color register, clone controls, animation play, and actor test actions.'
    ]
  },
  {
    date: '2026-07-01',
    time: '22:46 EDT',
    title: 'Cutscene landscape bottom rail cleaned up',
    details: [
      'Cutscene mobile landscape keeps Menu, Undo, Redo, and Play on the compact left rail.',
      'The bottom rail now shows Canvas, Split, Timeline, Zoom -, and Zoom + controls.',
      'This keeps landscape bottom controls focused on view and timeline options instead of duplicating quick actions.'
    ]
  },
  {
    date: '2026-07-01',
    time: '22:42 EDT',
    title: 'Actor landscape rail simplified',
    details: [
      'Actor mobile landscape now uses Menu, Undo, Redo, and Play on the left rail.',
      'The full Actor root menu opens in a gesture-scrollable right overlay drawer instead of forcing the left rail to carry every root.',
      'The Actor landscape bottom rail now holds contextual actor actions instead of duplicating Undo, Redo, and Play.'
    ]
  },
  {
    date: '2026-07-01',
    time: '22:39 EDT',
    title: 'MIDI landscape rail simplified',
    details: [
      'MIDI mobile landscape now uses the compact left rail with Menu, Undo, Redo, and Play.',
      'The Menu button opens the full MIDI root list in a gesture-scrollable right drawer.',
      'Root and utility drawers now overlay the composer instead of reserving right-side width, so the grid does not resize as drawers open and close.'
    ]
  },
  {
    date: '2026-07-01',
    time: '22:33 EDT',
    title: 'Cutscene landscape rail simplified',
    details: [
      'Cutscene mobile landscape now uses the shared compact rail with Menu, Undo, Redo, and Play on the left edge.',
      'The Menu button opens the full Cutscene root menu in a gesture-scrollable right drawer.',
      'The right drawer overlays instead of shrinking the stage and timeline workspace.'
    ]
  },
  {
    date: '2026-07-01',
    time: '22:28 EDT',
    title: 'SFX landscape rail simplified',
    details: [
      'SFX mobile landscape now uses the shared compact rail with Menu, Undo, Redo, and Play on the left edge.',
      'The Menu button opens the full SFX root menu in the right drawer with gesture drag scrolling.',
      'Gamepad slide-out behavior and portrait bottom menus are left on their existing shared paths.'
    ]
  },
  {
    date: '2026-07-01',
    time: '22:24 EDT',
    title: 'Level landscape rail simplified',
    details: [
      'Level mobile landscape now uses the shared compact command rail pattern: Menu, Undo, Redo, and Play.',
      'The Menu button opens the full Level root list in a gesture-scrollable overlay drawer instead of forcing the left rail itself to scroll.',
      'The Level drawer overlays the work area instead of reserving right-rail width, so the canvas does not resize as drawers open and close.'
    ]
  },
  {
    date: '2026-07-01',
    time: '22:16 EDT',
    title: 'Pixel landscape rail simplified',
    details: [
      'Pixel mobile landscape now shows only Menu, Undo, Redo, and one contextual quick action on the left rail.',
      'The right drawer overlays the editor instead of causing the canvas and rails to resize when it appears or disappears.',
      'Landscape zoom and thumbstick controls now draw inside the work surface so the zoom slider does not overlap the bottom tool rail.'
    ]
  },
  {
    date: '2026-07-01',
    time: '21:55 EDT',
    title: 'Actor landscape rail stays visible',
    details: [
      'Actor mobile landscape now gives the main editor panel flexible scroll space above the bottom quick-action rail.',
      'The bottom rail remains fixed in the center column while tall actor settings or state forms scroll independently.',
      'Added coverage for the landscape DOM sizing contract so the bottom rail is not pushed out by main content.'
    ]
  },
  {
    date: '2026-07-01',
    time: '21:53 EDT',
    title: 'Landscape bottom rail contract documented',
    details: [
      'Updated UISpec to state that landscape keeps root menus on the left, submenus on the right, and persistent tool/options controls in the bottom rail.',
      'Updated the lower-level editor UI contract so BottomRail maps to toolOptions, zoom, and ribbon surfaces in shared landscape plans.',
      'Added coverage that the written contract stays aligned with the shared landscape shell helper.'
    ]
  },
  {
    date: '2026-07-01',
    time: '21:51 EDT',
    title: 'Actor landscape gets bottom rail',
    details: [
      'Actor mobile landscape now requests the shared bottom tool-options rail from the landscape shell.',
      'Added a dedicated landscape quick-action strip for Undo, Redo, and Play Scene instead of reusing the portrait menu/thumbstick rail.',
      'Added coverage that Actor landscape keeps root menus left, submenus right, and quick controls in the bottom rail.'
    ]
  },
  {
    date: '2026-07-01',
    time: '21:48 EDT',
    title: 'Level landscape zoom moves bottom',
    details: [
      'Level mobile landscape now reserves the shared bottom tool-options rail.',
      'The Level zoom slider now uses that bottom rail surface for both hit bounds and rendering.',
      'Added coverage that Level landscape uses the shared bottom rail while keeping root menus on the left and submenus on the right.'
    ]
  },
  {
    date: '2026-07-01',
    time: '21:46 EDT',
    title: 'Pixel landscape gets bottom tool rail',
    details: [
      'Pixel mobile landscape now asks the shared landscape shell for a bottom tool-options rail.',
      'Palette, clone, hue-shift, animation, and layer management rails now render into that bottom surface instead of relying on portrait-only bottom controls.',
      'Added coverage that Pixel landscape keeps the bottom rail separate from the canvas while preserving the left root menu and optional right submenu surfaces.'
    ]
  },
  {
    date: '2026-07-01',
    time: '21:42 EDT',
    title: 'Desktop menu commands close drawers',
    details: [
      'Updated Pixel, Level, SFX, and Cutscene release handlers so a selected dropdown command closes the active desktop drawer after it runs.',
      'Updated MIDI and Actor desktop dropdown command paths to use their existing close helpers after command selection.',
      'Added regression coverage so desktop dropdown commands still fire on release and now clear the open drawer state.'
    ]
  },
  {
    date: '2026-07-01',
    time: '21:37 EDT',
    title: 'Portrait menus bottom-align across editors',
    details: [
      'Moved the Level portrait root menu onto the shared Pixel-style multi-row bottom strip.',
      'Kept the consolidated Level portrait roots at File, Tools, Assets, and Settings, with Playtest staying in the bottom action rail.',
      'Added regression coverage that Level stays bottom-aligned and that all editor portrait root menus remain capped at eight items.'
    ]
  },
  {
    date: '2026-07-01',
    time: '21:32 EDT',
    title: 'Pixel desktop dropdown clicks fire once',
    details: [
      'Tagged Pixel desktop dropdown rows separately from ordinary UI buttons.',
      'Dropdown commands now record a pending hit on pointer-down and execute only on pointer-up if the pointer did not drag away.',
      'Added coverage so Pixel desktop drawer commands cannot fire through the immediate UI click path.'
    ]
  },
  {
    date: '2026-07-01',
    time: '21:30 EDT',
    title: 'Level desktop dropdown clicks fire once',
    details: [
      'Tagged Level desktop dropdown rows separately from ordinary UI buttons.',
      'Dropdown commands now record a pending hit on pointer-down and execute only on pointer-up if the pointer did not drag away.',
      'Added coverage so Level desktop drawer commands cannot fire through the immediate UI click path.'
    ]
  },
  {
    date: '2026-07-01',
    time: '21:26 EDT',
    title: 'Cutscene desktop dropdown clicks fire once',
    details: [
      'Changed Cutscene desktop dropdown command rows to record a pending hit on pointer-down.',
      'Commands now execute only on pointer-up when the pointer releases on the same row and did not drag.',
      'Added coverage so Cutscene desktop drawers follow the same release-only command contract as SFX and MIDI.'
    ]
  },
  {
    date: '2026-07-01',
    time: '21:24 EDT',
    title: 'SFX desktop dropdown clicks fire once',
    details: [
      'Moved SFX desktop dropdown rows out of the immediate button hit list and into dedicated dropdown hit targets.',
      'Dropdown commands now execute on pointer release and cancel if the pointer drags before release.',
      'Added coverage for the SFX release-only dropdown path so desktop menu presses cannot double-activate through layout changes.'
    ]
  },
  {
    date: '2026-07-01',
    time: '21:20 EDT',
    title: 'Cutscene desktop command surface cleaned up',
    details: [
      'Split Cutscene desktop dropdown hit targets into a dedicated desktopDropdownItems list.',
      'Kept the left desktop panel as context/transport only, so it no longer shares state with dropdown command rows.',
      'Added coverage that Cutscene desktop dropdown commands stay separate from the left context panel.'
    ]
  },
  {
    date: '2026-07-01',
    time: '21:16 EDT',
    title: 'Cutscene portrait menu matches Pixel bottom rail',
    details: [
      'Moved the Cutscene portrait root menu onto the shared bottom-aligned multi-row tab strip used by the other portrait editor menus.',
      'Kept Cutscene portrait roots capped at eight items, with command content staying above the bottom root rail.',
      'Updated the portrait menu regression so Cutscene cannot drift back to a top tab strip.'
    ]
  },
  {
    date: '2026-07-01',
    time: '21:11 EDT',
    title: 'MIDI desktop dropdown clicks fire once',
    details: [
      'Removed MIDI desktop dropdown command execution from pointer-down handling.',
      'Dropdown commands still run from the pointer-up path, so a click cannot trigger one command on press and another on release after the layout changes.',
      'Added coverage that MIDI desktop dropdown actions are release-only while top menu drawer opening remains separate.'
    ]
  },
  {
    date: '2026-07-01',
    time: '21:06 EDT',
    title: 'Pixel and Level share desktop context layout',
    details: [
      'Changed Pixel desktop context drawing to pass through buildSharedDesktopContextTransportLayout with transport disabled before rendering the left inspector.',
      'Changed Level desktop context drawing to use the same shared context layout helper for its left inspector panel.',
      'Extended desktop context coverage so Pixel and Level stay on the same shared left-panel layout path as MIDI, SFX, and Cutscene.'
    ]
  },
  {
    date: '2026-07-01',
    time: '21:03 EDT',
    title: 'Actor portrait uses a shared layout helper',
    details: [
      'Added buildActorPortraitEditorLayout so Actor portrait exposes rootRail and sheetContent surfaces like the other editor bottom sheets.',
      'Changed Actor render setup to call the named portrait helper instead of embedding the shared layout options inside render.',
      'Extended portrait layout coverage so Actor participates in the same bottom-root and sheet-content surface contract.'
    ]
  },
  {
    date: '2026-07-01',
    time: '21:01 EDT',
    title: 'Cutscene portrait menu uses shared bottom surfaces',
    details: [
      'Added a Cutscene portrait layout helper that exposes rootRail and sheetContent surfaces like Pixel and SFX.',
      'Changed Cutscene portrait menu drawing to place root tabs from rootRail and menu items from sheetContent instead of deriving both from one full-sheet rectangle.',
      'Added coverage for Cutscene portrait root geometry and the split content/menu drawing contract.'
    ]
  },
  {
    date: '2026-07-01',
    time: '20:57 EDT',
    title: 'SFX portrait menu now matches Pixel bottom rail',
    details: [
      'Added a SFX portrait layout helper that expands the bottom root rail inside the menu sheet like Pixel Studio.',
      'Changed SFX portrait root tabs to use the shared multi-row bottom-aligned tab strip so its seven root items fit as a bottom menu instead of a short single-row scroller.',
      'Added coverage for SFX root-rail geometry and bottom-aligned multi-row rendering.'
    ]
  },
  {
    date: '2026-07-01',
    time: '20:53 EDT',
    title: 'SFX and Cutscene share one gamepad layout state',
    details: [
      'Changed SFX landscape drawing to resolve gamepad menu state once before deciding left slide-out, right drawer reservation, and controller overlay rendering.',
      'Changed Cutscene drawing and layout computation to pass the resolved gamepad state through instead of re-querying slide-out state in separate branches.',
      'Updated regression coverage so both editors keep touch landscape right drawers separate from gamepad left slide-out menus through the shared state path.'
    ]
  },
  {
    date: '2026-07-01',
    time: '20:49 EDT',
    title: 'Level gamepad no longer reserves stale right drawers',
    details: [
      'Changed Level mobile drawing to read the shared gamepad menu state before building the landscape shell.',
      'Level now suppresses right drawer layout reservation whenever gamepad slide-out mode owns the left menu surface.',
      'Drawer bounds and drawer rendering now use the same drawerOpenForLayout gate, with coverage rejecting the stale drawer.open reservation path.'
    ]
  },
  {
    date: '2026-07-01',
    time: '20:46 EDT',
    title: 'MIDI gamepad state now owns landscape suppression',
    details: [
      'Changed MIDI landscape layout to read the shared gamepad menu state once before reserving drawers or bottom rails.',
      'MIDI now suppresses touch landscape right drawers and grid bottom rails whenever shared gamepad landscape mode owns the menu surface.',
      'Updated MIDI layout coverage so gamepad slide-out rendering, right-drawer suppression, and bottom-rail suppression all come from the same shared state.'
    ]
  },
  {
    date: '2026-07-01',
    time: '20:44 EDT',
    title: 'Pixel gamepad no longer reserves a right drawer',
    details: [
      'Cached Pixel gamepad slide-out state before building the mobile landscape layout.',
      'Pixel now passes drawerOpen as false when the gamepad left slide-out submenu is active, preventing stale mobile drawers from shrinking the work surface.',
      'Updated Pixel gamepad coverage so the slide-out state controls both right-drawer reservation and left slide-out rendering.'
    ]
  },
  {
    date: '2026-07-01',
    time: '20:42 EDT',
    title: 'Actor gamepad now uses the shared landscape shell',
    details: [
      'Changed Actor mobile landscape rendering to build the shared landscape shell even when the gamepad slide-out submenu owns the left rail.',
      'Gamepad Actor mode now disables only the right submenu rail through reserveRightRail while keeping shared left rail sizing and work-surface layout.',
      'Updated Actor layout coverage so the old branch that skipped the shared landscape shell during gamepad slide-out cannot return.'
    ]
  },
  {
    date: '2026-07-01',
    time: '20:40 EDT',
    title: 'Canonical editor roots now include View',
    details: [
      'Updated UISpec.md so every editor root list includes View after File and Edit, matching the shared desktop menu contract.',
      'Added unit coverage that checks the canonical UI spec root lines for Pixel, Level, Actor, MIDI, SFX, and Cutscene.',
      'This keeps future desktop work aligned with the top-menu File, Edit, View ordering already enforced in the shared menu spec.'
    ]
  },
  {
    date: '2026-07-01',
    time: '20:38 EDT',
    title: 'Gamepad layout contract now names the slide rail',
    details: [
      'Changed the shared editor layout plan so gamepad persistent navigation reports left-slide-rail instead of the static landscape left-rail.',
      'Added explicit gamepad rootSurface, submenuSurface, and submenuReplacesRoot flags for every editor mode plan.',
      'Updated the editor UI contract and tests so future editor work targets the gamepad submenu replacing the root rail instead of drifting back toward landscape rails.'
    ]
  },
  {
    date: '2026-07-01',
    time: '20:36 EDT',
    title: 'Actor portrait menu naming now matches bottom placement',
    details: [
      'Renamed Actor portrait menu selectors from the stale portrait-top path to portrait-bottom-menu while preserving the existing bottom sheet behavior.',
      'Updated Actor portrait scrolling selectors and CSS so the DOM editor follows the same bottom-first portrait menu vocabulary as the shared canvas editors.',
      'Added test assertions that reject the old portrait-top class, making the bottom-menu contract harder to regress.'
    ]
  },
  {
    date: '2026-07-01',
    time: '20:32 EDT',
    title: 'Actor desktop disabled rows are inert',
    details: [
      'Changed Actor desktop dropdown rendering so disabled DOM rows are styled and disabled without registering onclick handlers.',
      'This matches the shared canvas dropdown painter, which renders disabled rows but does not register click actions for them.',
      'Added coverage beside the Actor desktop drawer assertions to keep the DOM dropdown contract aligned with the shared canvas drawer contract.'
    ]
  },
  {
    date: '2026-07-01',
    time: '20:30 EDT',
    title: 'Editor state routing now uses one shared map',
    details: [
      'Added a shared GameCore editor-state helper derived from editorStateTargetKeys.',
      'Transition cleanup, editor-active body class assignment, and virtual input clearing now use that shared helper instead of duplicated editor-state chains.',
      'Expanded Cutscene/GameCore coverage so future editor states are less likely to be routed into one mode path while missing another.'
    ]
  },
  {
    date: '2026-07-01',
    time: '20:27 EDT',
    title: 'Actor desktop suppresses browser context menus',
    details: [
      'Added a contextmenu guard to the Actor Editor DOM overlay so desktop right-clicks do not open the browser menu over editor chrome.',
      'This aligns Actor with the canvas editors, where the main canvas already suppresses browser context menus for editor work surfaces.',
      'Added coverage beside the Actor desktop drawer tests so DOM desktop pointer behavior stays aligned with the shared policy.'
    ]
  },
  {
    date: '2026-07-01',
    time: '20:23 EDT',
    title: 'Cutscene editor now uses shared transition cleanup',
    details: [
      'Added Cutscene Editor to the shared editor state cleanup list so entering and leaving it clears transient input state like the other editors.',
      'Cutscene now marks the body with editor-active during transitions, matching the desktop/mobile chrome behavior used by Pixel, Level, MIDI, SFX, and Actor.',
      'Added a Cutscene resetTransientInteractionState hook that clears open menus, drag state, scroll drags, thumbstick state, transport popovers, zoom slider state, and controller-menu focus.'
    ]
  },
  {
    date: '2026-07-01',
    time: '20:21 EDT',
    title: 'Gamepad disconnect closes editor controller menus',
    details: [
      'Aligned Pixel, Level, MIDI, SFX, Actor, and Cutscene so active controller menus close when gamepad input disconnects.',
      'This prevents stale gamepad slide-outs or menu sheets from affecting normal mobile, landscape, or desktop layouts after disconnect.',
      'Added cross-editor coverage so every editor keeps the same controller-menu lifecycle rule.'
    ]
  },
  {
    date: '2026-07-01',
    time: '20:18 EDT',
    title: 'Editor shell tokens now match RTG Studio theme',
    details: [
      'Added runtime --editor-* CSS token aliases in styles.css so the shared EditorShell contract inherits the same RTG Studio colors, font, spacing, and chrome dimensions.',
      'Kept the existing --ui-* palette as the source of truth while exposing the canonical editor contract names used by shared shell code.',
      'Expanded style coverage so the aliases stay wired to the main RTG Studio theme instead of drifting into a separate editor look.'
    ]
  },
  {
    date: '2026-07-01',
    time: '20:14 EDT',
    title: 'Cutscene gamepad slide-out menus can be dragged',
    details: [
      'Changed Cutscene gamepad slide-out rendering to publish its submenu content bounds, menu id, and scroll limit.',
      'Dragging inside the Cutscene gamepad slide-out now updates controllerMenu scroll for the active submenu.',
      'This brings Cutscene in line with Pixel, MIDI, Level, SFX, and Actor slide-out menu scrolling.'
    ]
  },
  {
    date: '2026-07-01',
    time: '20:12 EDT',
    title: 'Actor gamepad menus use contained scrolling',
    details: [
      'Made Actor DOM menu rails, file subrails, desktop option panels, and desktop dropdowns explicitly contain overscroll like the shared editor chrome.',
      'Added touch pan-y handling to Actor menu rails and the gamepad slide-out so long menus drag-scroll reliably on touch devices.',
      'Locked the gamepad slide-out submenu to a real flex scroll area so it behaves like the canvas editors instead of clipping long lists.'
    ]
  },
  {
    date: '2026-07-01',
    time: '20:09 EDT',
    title: 'MIDI gamepad slide-out menus can be dragged',
    details: [
      'Changed MIDI gamepad slide-out submenu rendering to capture list bounds, item bounds, scroll limits, and visible scroll offset.',
      'Pointer drag inside a long MIDI gamepad submenu now updates controllerMenu scroll through the shared menu scroll helper.',
      'Tap without drag still invokes the pending submenu item, preserving normal A/touch selection behavior.'
    ]
  },
  {
    date: '2026-07-01',
    time: '20:04 EDT',
    title: 'Pixel gamepad slide-out menus can be dragged',
    details: [
      'Changed Pixel Studio gamepad slide-out submenu rendering to use mobile list drawer sizing.',
      'The slide-out now captures list bounds and scroll limits from the shared drawer helper.',
      'Dragging a long Pixel gamepad submenu updates controllerMenu scroll, matching the other scrollable slide-out panels.'
    ]
  },
  {
    date: '2026-07-01',
    time: '20:00 EDT',
    title: 'Level gamepad slide-out now uses shared scroll state',
    details: [
      'Changed the Level Editor gamepad slide-out panel to publish its list bounds to the existing mobile menu scroll-drag handler.',
      'The slide-out now records per-menu scroll limits and reads panelScroll before falling back to controllerMenu scroll.',
      'Added coverage so the Level gamepad slide-out remains wired into the shared gesture-scroll path.'
    ]
  },
  {
    date: '2026-07-01',
    time: '19:57 EDT',
    title: 'Desktop drawers now keep menu separators',
    details: [
      'Changed the shared desktop dropdown render plan to keep divider and separator rows from shared File menus.',
      'Changed canvas desktop dropdown rendering to draw separators as inert divider lines instead of filtering them out.',
      'Changed Actor desktop DOM dropdowns to render matching separator rows so its File drawer follows the same grouped menu style.'
    ]
  },
  {
    date: '2026-07-01',
    time: '19:54 EDT',
    title: 'File menu extras now share the same action shape',
    details: [
      'Changed the shared editor File menu builder to normalize every non-divider row with both onClick and action callbacks.',
      'This covers editor-specific File extras as well as standard File rows and footer rows.',
      'Added coverage for extras that start with only onClick or only action so desktop drawers can consume one consistent item shape.'
    ]
  },
  {
    date: '2026-07-01',
    time: '19:50 EDT',
    title: 'Portrait multi-row root menus pin to the bottom',
    details: [
      'Added vertical alignment support to the shared portrait multi-row tab layout helper.',
      'Changed Pixel and MIDI portrait root tab strips to request bottom alignment instead of relying on centered rows inside the rail.',
      'Restored the MIDI mobile File button behavior where tapping File again closes the File panel.',
      'Added focused regressions for shared bottom alignment plus Pixel and MIDI portrait root rail geometry.'
    ]
  },
  {
    date: '2026-07-01',
    time: '19:46 EDT',
    title: 'Portrait editor bottom menus now share one spec',
    details: [
      'Added portraitRoot entries to the shared editor menu spec for Pixel, Level, Actor, MIDI, SFX, and Cutscene.',
      'Changed all portrait menu model builders to read those shared portrait roots instead of keeping separate hard-coded bottom menu lists.',
      'Locked Cutscene portrait to eight bottom items with Export folded under File, while desktop keeps the full File, Edit, View, and editor-specific top menus.'
    ]
  },
  {
    date: '2026-07-01',
    time: '19:41 EDT',
    title: 'Shared File menu rows now have consistent actions',
    details: [
      'Changed buildStandardFileMenu so standard File rows expose action as an alias of onClick, matching the existing footer rows.',
      'Added shared coverage for the File menu order and action alias contract so every editor File drawer inherits the same item shape.',
      'Kept editor-specific labels, disabled states, and extras untouched.'
    ]
  },
  {
    date: '2026-07-01',
    time: '19:38 EDT',
    title: 'Cutscene desktop right-click uses shared pointer policy',
    details: [
      'Added a Cutscene desktop context pointer path gated by pointerPolicy.rightClick.opensContextMenu.',
      'Right-click now selects clips, tracks, or keyframes and opens the existing options panel without entering timeline, track, or stage drag modes.',
      'Added regression coverage that the right-click context path runs before drag handlers and stays tied to the shared pointer policy.'
    ]
  },
  {
    date: '2026-07-01',
    time: '19:34 EDT',
    title: 'Actor collision modal now follows shared pointer policy',
    details: [
      'Changed the Actor collision-zone editor modal to ask the shared pointer policy before rendering its virtual thumbstick column.',
      'Desktop now gets a cleaner single-column tool area in that modal while touch/gamepad modes can keep the panning stick.',
      'Updated shared policy coverage so Actor touch mode is explicitly allowed to use work-surface thumbstick controls.'
    ]
  },
  {
    date: '2026-07-01',
    time: '19:31 EDT',
    title: 'SFX thumbstick input now uses shared mode policy',
    details: [
      'Changed SFX pointer-down handling to call getEditorPointerInteractionPolicy before activating the virtual thumbstick.',
      'Kept touch and gamepad thumbstick behavior available while making desktop suppression part of the shared pointer policy.',
      'Added regression coverage so SFX cannot return to local mobile-only thumbstick checks.'
    ]
  },
  {
    date: '2026-07-01',
    time: '19:27 EDT',
    title: 'Cutscene thumbstick input now follows shared mode policy',
    details: [
      'Changed Cutscene pointer-down handling to ask the shared editor pointer policy before activating the virtual thumbstick.',
      'Kept mobile landscape and gamepad thumbstick behavior available while preventing desktop input from depending only on render-side thumbstick reset.',
      'Updated coverage so Cutscene desktop mode proves both stale thumbstick reset and shared pointer-policy gating.'
    ]
  },
  {
    date: '2026-07-01',
    time: '19:24 EDT',
    title: 'Desktop menus no longer drive persistent context',
    details: [
      'Audited Pixel, Level, MIDI, SFX, Cutscene, and Actor desktop top-menu handlers against the real desktop-app rule.',
      'Added regression coverage that top-menu hover/click opens dropdown drawers without changing the left context/tool panel.',
      'Kept portrait and landscape behavior untouched while locking down the desktop drawer/context split.'
    ]
  },
  {
    date: '2026-07-01',
    time: '19:19 EDT',
    title: 'View drawers now work in more landscape editors',
    details: [
      'Added Pixel View to the legal panel tabs and routed it to the shared controller submenu renderer.',
      'Added MIDI View to the landscape right-drawer allowlist and render path.',
      'Added SFX View handling to the mobile right-panel renderer so landscape touch can open real View actions.'
    ]
  },
  {
    date: '2026-07-01',
    time: '19:15 EDT',
    title: 'Level View root works outside desktop too',
    details: [
      'Added View to the Level Editor panel tab list so mobile landscape and gamepad root selection can focus it.',
      'Gave the Level View panel concrete Zoom In, Zoom Out, Reset Zoom, and Start Playtest actions.',
      'Updated coverage so the shared View root cannot become a desktop-only dropdown while landscape/gamepad rails expose it.'
    ]
  },
  {
    date: '2026-07-01',
    time: '19:12 EDT',
    title: 'Desktop menus now require a real View drawer',
    details: [
      'Changed the shared editor menu spec so File, Edit, and View are the required first desktop roots for every editor.',
      'Added live View drawer actions across Pixel, Level, Actor, MIDI, SFX, and Cutscene instead of relying on placeholder spec rows.',
      'Kept compact portrait menu models separate so the new desktop View root does not add another portrait bottom button.'
    ]
  },
  {
    date: '2026-07-01',
    time: '19:06 EDT',
    title: 'SFX stale gamepad right-panel code removed',
    details: [
      'Audited Cutscene and MIDI landscape/gamepad branches against the shared rule: touch landscape can use a right drawer, gamepad uses the left slide-out.',
      'Removed the old SFX drawGamepadRightOptionsPanel method so there is no separate right-side gamepad submenu path left behind.',
      'Updated coverage to fail if SFX reintroduces that gamepad right-options panel.'
    ]
  },
  {
    date: '2026-07-01',
    time: '19:04 EDT',
    title: 'SFX gamepad layout no longer draws a right options rail',
    details: [
      'Changed SFX mobile landscape rendering so gamepad mode removes the right submenu surface instead of recreating a fallback right panel.',
      'Kept touch landscape behavior intact: root menu stays left, submenu stays right, and tool options remain on the bottom rail.',
      'Updated regression coverage so SFX gamepad mode proves the submenu lives on the left slide-out rather than duplicating options on the right.'
    ]
  },
  {
    date: '2026-07-01',
    time: '19:00 EDT',
    title: 'Desktop dropdown action wiring is now covered across editors',
    details: [
      'Added a cross-editor regression that verifies canvas desktop drawers build live controller-menu rows before rendering.',
      'Covered Actor separately through its live desktop action source so the DOM editor stays aligned with the same action-backed drawer rule.',
      'Locked in the recent Pixel, Level, MIDI, SFX, Cutscene, and Actor desktop drawer wiring fixes against future inert-menu regressions.'
    ]
  },
  {
    date: '2026-07-01',
    time: '18:58 EDT',
    title: 'Actor desktop and gamepad menus preserve row state',
    details: [
      'Changed Actor controller-menu rows to retain active and disabled state from the same desktop dropdown action source.',
      'Added source ids to Actor controller rows so derived state-list and file rows can stay traceable across desktop/gamepad surfaces.',
      'Added coverage that Actor menu metadata stays aligned with the shared desktop/gamepad menu direction.'
    ]
  },
  {
    date: '2026-07-01',
    time: '18:57 EDT',
    title: 'Pixel and MIDI desktop drawers use live action menus',
    details: [
      'Changed Pixel desktop dropdown rendering to build current controller-menu rows before drawing top-menu drawers.',
      'Changed MIDI desktop dropdown rendering to build current controller-menu rows before falling back to older controllerMenu.menus state.',
      'Added coverage so Pixel and MIDI desktop drawers keep real actions even without gamepad menu initialization.'
    ]
  },
  {
    date: '2026-07-01',
    time: '18:55 EDT',
    title: 'SFX desktop drawer buttons use live controller menus',
    details: [
      'Changed SFX desktop dropdown rendering to build current controller-menu rows directly instead of depending on controllerMenu.menus populated by gamepad input.',
      'Kept the existing fallback to shared spec rows only for missing runtime menus.',
      'Updated coverage so SFX desktop drawers keep real onSelect actions in mouse/desktop use.'
    ]
  },
  {
    date: '2026-07-01',
    time: '18:53 EDT',
    title: 'Cutscene desktop dropdowns use controller-menu actions',
    details: [
      'Changed Cutscene desktop dropdown rendering to use buildControllerMenus() and controllerMenu.getItems() before falling back to direct getMenuItems().',
      'Preserved active and disabled states in Cutscene controller menu rows so desktop drawers still show view mode and unavailable command state correctly.',
      'Updated coverage so Cutscene desktop dropdowns stay aligned with the shared controller-menu-backed desktop shell direction.'
    ]
  },
  {
    date: '2026-07-01',
    time: '18:51 EDT',
    title: 'Level desktop dropdowns use shared controller actions',
    details: [
      'Changed Level desktop dropdown rendering to pull rows from the controller menu definitions used by desktop/gamepad navigation, with panel-config fallback only when a menu is missing.',
      'Kept rich dropdown previews by carrying tile, actor, structure, track, and disabled metadata through Level controller menu items.',
      'Updated coverage so Level desktop dropdowns stay on the shared action path instead of rebuilding separate desktop-only command rows.'
    ]
  },
  {
    date: '2026-07-01',
    time: '18:46 EDT',
    title: 'Portrait editor menus are locked to bottom rails',
    details: [
      'Kept every editor portrait root menu at eight items or fewer, matching the Pixel Editor bottom menu constraint.',
      'Added regression coverage that shared portrait layouts, Pixel, MIDI, Cutscene, and Actor keep root menu rails bottom-anchored instead of drifting back to top tabs.',
      'Added an explicit Actor portrait bottom-menu sheet class while preserving the existing class names used by styles and layout tests.'
    ]
  },
  {
    date: '2026-07-01',
    time: '18:44 EDT',
    title: 'SFX desktop clears stale mobile thumbstick state',
    details: [
      'Added an explicit thumbstick reset in the SFX desktop render branch.',
      'Kept mobile portrait and mobile landscape thumbstick behavior unchanged.',
      'Added coverage so SFX desktop stays free of stale mobile thumbstick state while using the shared desktop shell.'
    ]
  },
  {
    date: '2026-07-01',
    time: '18:39 EDT',
    title: 'Level custom desktop dropdowns now honor disabled rows',
    details: [
      'Updated the Level Editor custom dropdown button helper to accept disabled state.',
      'Muted disabled Level dropdown rows and skipped registering them as clickable UI buttons.',
      'Added coverage so Level custom dropdown rendering stays aligned with the shared desktop disabled-row behavior.'
    ]
  },
  {
    date: '2026-07-01',
    time: '18:37 EDT',
    title: 'Actor desktop disabled dropdown rows moved into CSS',
    details: [
      'Changed Actor desktop dropdown buttons to add a disabled CSS class instead of setting inline opacity.',
      'Added tokenized CSS for disabled Actor dropdown rows and suppressed hover/focus chrome on disabled rows.',
      'Expanded coverage so Actor desktop dropdown disabled styling stays CSS-owned like the rest of the RTG Studio desktop chrome.'
    ]
  },
  {
    date: '2026-07-01',
    time: '18:34 EDT',
    title: 'Desktop dropdowns now keep disabled rows visible and inert',
    details: [
      'Changed the shared desktop dropdown painter to mute disabled rows and skip registering them as clickable buttons.',
      'Changed Cutscene desktop dropdowns to pass disabled rows through instead of filtering them out, so disabled Copy, Paste, Delete, and export states look like normal desktop app menus.',
      'Added coverage that disabled dropdown rows still render but do not receive click handlers.'
    ]
  },
  {
    date: '2026-07-01',
    time: '18:31 EDT',
    title: 'Portrait root menus now cap at eight bottom items',
    details: [
      'Removed the separate Cutscene Export portrait root so Cutscene now has eight portrait root menu buttons instead of nine.',
      'Moved the Cutscene portrait tab strip to the bottom of the menu sheet so it matches the Pixel-style bottom-first portrait menu behavior.',
      'Added coverage that Pixel, Level, Actor, MIDI, SFX, and Cutscene portrait root menus stay at eight items or fewer.'
    ]
  },
  {
    date: '2026-07-01',
    time: '18:28 EDT',
    title: 'Level drawers now expose concrete action rows',
    details: [
      'Changed Level controller/dropdown drawers for Triggers, Graphics, Music, Settings, Tiles, Actors, Powerups, and Structures to expose concrete runnable rows instead of thin placeholder menus.',
      'Kept portrait panel behavior intact by reusing the existing panel item sources for the dropdown/controller surfaces.',
      'Removed the SFX scrub placeholder from the shared Timeline menu because scrub is a direct timeline gesture, not a dropdown command.'
    ]
  },
  {
    date: '2026-07-01',
    time: '18:24 EDT',
    title: 'Latest Changes now keeps major work separate from small updates',
    details: [
      'Tightened the top Major Items I am Working Toward list so it describes the active strategic UI work streams.',
      'Changed Most Recent Major Changes back into larger milestone bullets instead of narrow per-command implementation notes.',
      'Kept the smaller timestamped implementation notes in the detailed running log below the major summaries.'
    ]
  },
  {
    date: '2026-07-01',
    time: '18:24 EDT',
    title: 'Pixel Rigging spec now uses concrete drawer commands',
    details: [
      'Changed the Pixel Rigging shared spec to the runtime Add Bone, Bind Layer, Bind Selection, and Bake commands.',
      'Removed placeholder rigging rows for bone-list and bone-timeline from the shared menu contract.',
      'Added coverage so Pixel Rigging stays aligned with concrete desktop/gamepad drawer commands.'
    ]
  },
  {
    date: '2026-07-01',
    time: '18:22 EDT',
    title: 'SFX Layers spec no longer uses placeholder rows',
    details: [
      'Changed the SFX Layers shared spec to the runtime Add Layer, Duplicate Layer, and Delete Layer commands.',
      'Removed placeholder rows for layer-list and reorder-layer from the SFX menu contract.',
      'Added coverage so SFX Layers stays aligned with the concrete desktop/gamepad drawer commands.'
    ]
  },
  {
    date: '2026-07-01',
    time: '18:20 EDT',
    title: 'Actor menu specs now include concrete desktop drawer rows',
    details: [
      'Added Actor Settings drawer rows for aggression and loot rules so the shared spec matches the desktop DOM drawer.',
      'Added Visuals, Collision, and Preview spec rows for state graph, body damage, and collision shortcuts.',
      'Added coverage so Actor shared specs stay aligned with the concrete desktop drawer actions.'
    ]
  },
  {
    date: '2026-07-01',
    time: '18:18 EDT',
    title: 'MIDI menu specs now match runtime drawer commands',
    details: [
      'Changed MIDI Grid, Song, Tracks, Record, Pedals, and Settings shared specs to use concrete runtime command ids.',
      'Replaced placeholder rows like track-list, virtual-instruments, and audio-settings with commands such as open-tracks, open-record, enter-record, open-settings, preview, and contrast.',
      'Updated dropdown layout coverage so the desktop Tracks drawer resolves through the runtime alias to the real Open Mixer command.'
    ]
  },
  {
    date: '2026-07-01',
    time: '18:16 EDT',
    title: 'Pixel desktop layer and frame drawers gained management commands',
    details: [
      'Added Layer management commands like Add, Duplicate, Rename, Move, Merge, and Flatten to the Pixel desktop/controller Layers drawer before the dynamic layer list.',
      'Added Frame management commands like Add, Duplicate, Delay, Loop, Play, Step, Rewind, and Move to the Pixel desktop/controller Frames drawer before the dynamic frame list.',
      'Updated the shared Pixel menu spec and coverage so Layers and Frames use concrete runtime commands instead of list placeholders.'
    ]
  },
  {
    date: '2026-07-01',
    time: '18:12 EDT',
    title: 'Level menu specs now use stable runtime commands',
    details: [
      'Replaced placeholder Level rows like tile-list, actor-list, trigger-list, and structure-list with stable runtime command ids.',
      'Aligned toolbox, triggers, graphics, music, settings, and playtest specs with real drawer actions such as trigger-draw, graphics-apply-decal, music-trigger, resize-level, and playtest.',
      'Added coverage so Level desktop/gamepad menu specs stay tied to concrete commands instead of abstract list placeholders.'
    ]
  },
  {
    date: '2026-07-01',
    time: '18:05 EDT',
    title: 'Cutscene menu specs now match real drawer commands',
    details: [
      'Replaced conceptual Cutscene spec rows like zoom, position, scale, opacity, and workspace-mode with the concrete runtime command ids used by the editor.',
      'Aligned Timeline, Clips, Keyframes, Stage, Audio, Export, and Settings specs with the desktop dropdown rows users can actually click.',
      'Added coverage so Cutscene shared menu specs stay tied to real drawer commands as the desktop shell standardization continues.'
    ]
  },
  {
    date: '2026-07-01',
    time: '18:02 EDT',
    title: 'SFX menu specs now match real Generate commands',
    details: [
      'Replaced abstract SFX Generate spec placeholders with the runtime actions open-generate, generate, and the concrete wave choices.',
      'Changed the SFX Settings spec to match the actual Open Settings and Loop commands instead of unused duration/sample-rate placeholders.',
      'Added coverage so the shared desktop/menu contract stays tied to real SFX command ids.'
    ]
  },
  {
    date: '2026-07-01',
    time: '18:00 EDT',
    title: 'Actor desktop Body Damage now lands on the matching setting',
    details: [
      'Changed the Actor desktop Collision > Body Damage drawer action to open Actor Settings with contact damage as its focus target.',
      'Added focused styling and data-setting markers to the Body contact damage and Contact damage amount fields.',
      'Updated regression coverage so that drawer row cannot regress into a vague settings jump or a no-op-looking button.'
    ]
  },
  {
    date: '2026-07-01',
    time: '17:57 EDT',
    title: 'Latest Changes now separates major goals from the running log',
    details: [
      'Renamed the top Latest Changes summary sections to Major Items I am Working Toward and Most Recent Major Changes.',
      'Expanded the major-goals bullets so the current cross-editor UI standardization work is easier to scan.',
      'Kept the timestamped detailed change log below the major summaries for the smaller implementation updates.'
    ]
  },
  {
    date: '2026-07-01',
    time: '17:55 EDT',
    title: 'MIDI File drawers no longer duplicate navigation roots',
    details: [
      'Removed Grid, Mixer, Record, Pedals, and Settings navigation rows from the MIDI File drawer.',
      'Kept file, import/export, rescue save, save-and-paint, theme, sample, playback, and exit actions in File.',
      'Updated coverage so MIDI navigation stays on the shared root menus instead of drifting back into the File drawer.'
    ]
  },
  {
    date: '2026-07-01',
    time: '17:52 EDT',
    title: 'Pixel Tools drawers no longer duplicate Edit commands',
    details: [
      'Changed the shared Pixel Tools menu spec from Undo/Redo/Copy/Paste to real tool actions like Eraser, Eyedropper, Clone, Dither, and Hue Shift.',
      'Changed the Pixel runtime Tools controller menu to use the tool registry category instead of hardcoded Edit-style commands.',
      'Added coverage so Pixel desktop and controller Tools drawers do not drift back into duplicate Edit command surfaces.'
    ]
  },
  {
    date: '2026-07-01',
    time: '17:50 EDT',
    title: 'UI specs now document the shared desktop surface contract',
    details: [
      'Updated UISpec.md to name buildEditorMenuLayoutPlan surface roles and the top-dropdown desktop command surface.',
      'Updated ui/EDITORS_UI_CONTRACT.md with the shared desktop command surfaces, persistent surfaces, and desktopMobileRailsHidden requirement.',
      'Added coverage so the docs keep describing the same desktop command/context split that the shared layout helper enforces.'
    ]
  },
  {
    date: '2026-07-01',
    time: '17:48 EDT',
    title: 'Actor desktop menu buttons now use desktop CSS chrome',
    details: [
      'Removed old inline rail-button styling from Actor desktop top-menu and dropdown buttons.',
      'Added desktop-specific Actor menu button classes for app-style top menus and dropdown rows.',
      'Expanded coverage so Actor desktop menu chrome stays CSS-owned instead of drifting back to mobile rail styling.'
    ]
  },
  {
    date: '2026-07-01',
    time: '17:46 EDT',
    title: 'Actor desktop dropdown scrolling uses the shared resolver',
    details: [
      'Moved Actor Editor desktop dropdown wheel handling onto resolveDesktopDropdownWheelScroll.',
      'Stored Actor desktop drawer scroll by the shared resolver root id, matching Pixel, Level, MIDI, SFX, and Cutscene.',
      'Updated coverage so all six editors use the same desktop dropdown wheel-scroll contract.'
    ]
  },
  {
    date: '2026-07-01',
    time: '17:44 EDT',
    title: 'Actor desktop context wording now matches the other editors',
    details: [
      'Changed the Actor Editor desktop left context panel from a Menu row to an Active row.',
      'Aligned Actor with Pixel, Level, MIDI, SFX, and Cutscene so desktop left panels read as context/inspector panels instead of command menus.',
      'Expanded coverage so this cross-editor desktop context wording stays consistent.'
    ]
  },
  {
    date: '2026-07-01',
    time: '17:42 EDT',
    title: 'MIDI desktop no longer calls the mobile joystick renderer',
    details: [
      'Changed MIDI desktop drawing to reset touch thumbstick state directly instead of calling drawMobilePanJoystick after desktop layout.',
      'Kept mobile portrait and landscape joystick behavior unchanged by only branching at the desktop/mobile boundary.',
      'Added coverage so MIDI desktop stays out of mobile joystick rendering while broader editor chrome cleanup continues.'
    ]
  },
  {
    date: '2026-07-01',
    time: '17:40 EDT',
    title: 'Desktop left panels now read as context, not menus',
    details: [
      'Changed Pixel, Level, MIDI, SFX, and Cutscene desktop left panels from Menu labels to Active context labels.',
      'Kept command selection in the desktop top dropdown drawers while the left panels focus on document, tool, track, layer, and selection status.',
      'Added coverage so shared canvas desktop context panels do not drift back into menu-surface wording.'
    ]
  },
  {
    date: '2026-07-01',
    time: '17:38 EDT',
    title: 'Editor mode plans now name command and context surfaces',
    details: [
      'Added shared surface-role metadata to every editor layout mode so desktop commands are explicitly tied to top dropdown drawers.',
      'Marked desktop mobile rails hidden in the shared plan while keeping portrait, landscape, and gamepad surfaces distinct.',
      'Expanded layout coverage so Pixel, Level, Actor, MIDI, SFX, and Cutscene all prove the same command/context split.'
    ]
  },
  {
    date: '2026-07-01',
    time: '17:34 EDT',
    title: 'Desktop dropdown click-away state now shares one resolver',
    details: [
      'Added a shared desktop dropdown close-state resolver for recording the closed root and clearing the open drawer.',
      'Updated Pixel, Level, MIDI, SFX, Cutscene, and Actor desktop dropdown close paths to use the shared resolver.',
      'Added coverage so click-away drawer closing does not drift back to per-editor state assignments.'
    ]
  },
  {
    date: '2026-07-01',
    time: '17:29 EDT',
    title: 'Editor root menu labels now come from the shared spec',
    details: [
      'Added canonical root menu label overrides to the shared editor menu spec for runtime aliases like Level Tile Art, Level Actors, MIDI Mixer, and MIDI Record.',
      'Removed duplicate Pixel, Level, and MIDI label override maps from desktop and gamepad shell setup.',
      'Added coverage so shared root menu entries preserve runtime ids while producing consistent display labels across modes.'
    ]
  },
  {
    date: '2026-07-01',
    time: '17:26 EDT',
    title: 'Desktop context and transport split now uses shared layout',
    details: [
      'Added a shared desktop context/transport layout helper for the left-side panel split used by audio and cutscene editors.',
      'Updated MIDI, SFX, and Cutscene desktop side panels to use the shared geometry while preserving their existing transport controls.',
      'Added coverage so those editors do not drift back to local one-off context and transport panel sizing math.'
    ]
  },
  {
    date: '2026-07-01',
    time: '17:21 EDT',
    title: 'Pixel desktop context panel no longer double-draws its frame',
    details: [
      'Removed the extra Pixel Editor desktop left-options panel draw that sat underneath the shared context-panel helper.',
      'Kept the Pixel context content unchanged while making the shared RTG Studio context panel fully own its desktop frame.',
      'Added coverage so Pixel desktop shell chrome does not reintroduce a duplicate left-options panel pass.'
    ]
  },
  {
    date: '2026-07-01',
    time: '17:19 EDT',
    title: 'Canvas desktop ribbons now use one shared painter',
    details: [
      'Added a shared RTG Studio desktop ribbon painter for the left-side editor identity and active-menu header.',
      'Updated Pixel, Level, MIDI, SFX, and Cutscene desktop ribbons to use the same two-line RTG Studio ribbon style.',
      'Changed SFX desktop from a one-off split header to the same desktop ribbon pattern used by the other editors.'
    ]
  },
  {
    date: '2026-07-01',
    time: '17:13 EDT',
    title: 'Level desktop dropdowns joined the shared drawer painter',
    details: [
      'Moved the Level Editor desktop dropdown frame and iteration path onto the shared RTG Studio dropdown painter.',
      'Kept Level-specific tile, NPC, and structure preview thumbnails by adding a custom row-render hook to the shared drawer helper.',
      'Expanded desktop dropdown coverage so Pixel, Level, MIDI, SFX, and Cutscene all stay on the same shared canvas drawer contract.'
    ]
  },
  {
    date: '2026-07-01',
    time: '17:09 EDT',
    title: 'Actor desktop side chrome now follows RTG Studio CSS',
    details: [
      'Moved the Actor desktop left ribbon and context panel styling out of JavaScript and into tokenized RTG Studio CSS classes.',
      'Replaced inline context row colors and text truncation with reusable desktop context key/value classes.',
      'Added regression coverage so Actor desktop side panels keep their themed CSS contract while the broader editor shell standardization continues.'
    ]
  },
  {
    date: '2026-07-01',
    time: '17:04 EDT',
    title: 'Latest Changes now starts with major work summaries',
    details: [
      'Added a Major Work In Progress section above the detailed changelog so the current big-picture direction is visible.',
      'Added a Recent Major Changes section that summarizes the largest completed UI standardization steps.',
      'Moved Actor desktop top menu and dropdown static chrome into RTG Studio CSS classes so the DOM desktop shell uses tokenized styling instead of inline panel styling.'
    ]
  },
  {
    date: '2026-07-01',
    time: '17:01 EDT',
    title: 'Level desktop context panel uses shared RTG Studio chrome',
    details: [
      'Moved the Level Editor desktop context panel onto the shared desktop context-panel helper.',
      'Kept Level-specific tile, actor, structure, music, MIDI, trigger, and level-size context lines intact.',
      'Expanded coverage so Pixel, Level, MIDI, SFX, and Cutscene all share the same canvas desktop context-panel contract.'
    ]
  },
  {
    date: '2026-07-01',
    time: '16:57 EDT',
    title: 'Desktop dropdown drawers now share RTG Studio chrome',
    details: [
      'Added a shared desktop dropdown drawer painter for canvas editor top-menu drawers.',
      'Updated Pixel, MIDI, SFX, and Cutscene dropdown drawers to use the shared panel, row, label, active, and focus chrome while preserving editor-specific click handling.',
      'Added coverage so canvas dropdown drawers stay on the shared RTG Studio drawing path.'
    ]
  },
  {
    date: '2026-07-01',
    time: '16:53 EDT',
    title: 'Desktop context panels now share RTG Studio chrome',
    details: [
      'Added a shared desktop context-panel helper for the left-side contextual panels used by canvas editors.',
      'Updated Pixel, MIDI, SFX, and Cutscene desktop context panels to use the same RTG Studio title, text, muted status, panel, and border drawing path.',
      'Added coverage so repeated desktop context panels stay tied to the shared helper instead of drifting per editor.'
    ]
  },
  {
    date: '2026-07-01',
    time: '16:50 EDT',
    title: 'Level desktop top menu joins the shared RTG Studio painter',
    details: [
      'Updated the Level Editor desktop top menu to use the shared horizontal RTG Studio menu painter.',
      'Preserved Level-specific Playtest behavior and hover-to-open drawer handling while removing the hand-drawn top menu chrome.',
      'Expanded coverage so Pixel, Level, MIDI, SFX, and Cutscene all stay tied to the shared canvas desktop top-menu contract.'
    ]
  },
  {
    date: '2026-07-01',
    time: '16:41 EDT',
    title: 'Canvas desktop top menus now share one RTG Studio painter',
    details: [
      'Added a shared desktop top-menu helper that draws horizontal editor menus with the RTG Studio panel, border, focus, and button chrome.',
      'Updated Pixel, MIDI, SFX, and Cutscene desktop top menus to use the shared painter while preserving their existing hit registration and dropdown actions.',
      'Added coverage so canvas editor desktop menu bars stay on the shared visual contract instead of drifting per editor.'
    ]
  },
  {
    date: '2026-07-01',
    time: '16:41 EDT',
    title: 'Shared controller system overlays use RTG Studio chrome',
    details: [
      'Added a shared canvas controller menu overlay helper using RTG Studio panel, border, text, muted, and gold selection tokens.',
      'Updated the shared controller menu stack so Pixel, Level, MIDI, SFX, and Cutscene system overlays inherit the same drawing path.',
      'Matched the DOM controller overlay rows and prompts to the same RTG Studio CSS tokens and added coverage against drifting back to hardcoded white chrome.'
    ]
  },
  {
    date: '2026-07-01',
    time: '16:38 EDT',
    title: 'Actor gamepad slide-out uses RTG Studio DOM chrome',
    details: [
      'Moved Actor gamepad slide-out header styling from inline DOM styles into shared CSS classes.',
      'Matched Actor gamepad hint and slide-out prompt colors to the RTG Studio panel, gold label, and muted hint palette.',
      'Added coverage so the Actor DOM editor stays aligned with the shared gamepad styling contract.'
    ]
  },
  {
    date: '2026-07-01',
    time: '16:35 EDT',
    title: 'Canvas gamepad slide-out headers now share one chrome helper',
    details: [
      'Added a shared RTG Studio slide-out header helper for canvas editor gamepad menus.',
      'Updated Pixel, Level, MIDI, SFX, and Cutscene gamepad slide-out panels to use the shared header.',
      'Added coverage so canvas slide-out headers no longer drift into per-editor fonts, colors, or prompt text.'
    ]
  },
  {
    date: '2026-07-01',
    time: '16:30 EDT',
    title: 'Gamepad hint bars now share RTG Studio chrome',
    details: [
      'Added a shared canvas helper for gamepad hint bars using the RTG Studio panel, gold label, muted hint text, and shared font.',
      'Updated Level, MIDI, and SFX hint bars to delegate to the shared helper instead of drawing their own older dark strip.',
      'Added coverage so gamepad hint bars stay tied to the shared theme instead of drifting per editor.'
    ]
  },
  {
    date: '2026-07-01',
    time: '16:27 EDT',
    title: 'Level Edit drawer commands now perform real clipboard work',
    details: [
      'Added a Level Editor clipboard for selected decals and triggers.',
      'Changed Level Copy, Cut, and Paste menu items from empty placeholder handlers into real editor actions.',
      'Pasted decals offset in pixels and pasted triggers offset by one tile, then autosave through the existing Level persistence path.'
    ]
  },
  {
    date: '2026-07-01',
    time: '16:24 EDT',
    title: 'Desktop dropdown buttons now carry real actions',
    details: [
      'Changed shared desktop dropdown rendering so divider and separator rows are not treated like clickable commands.',
      'Updated Cutscene desktop dropdown hit records to call the rendered item action directly, preserving shared File menu callbacks like close and exit.',
      'Added coverage for actionable desktop dropdown rows so canvas editor drawers are less likely to render dead-looking buttons.'
    ]
  },
  {
    date: '2026-07-01',
    time: '16:15 EDT',
    title: 'Editors now share the RTG Studio main menu theme',
    details: [
      'Updated shared canvas editor UI tokens to match the main menu dark blue-black panels, gold accent, teal secondary accent, and sans-serif typography.',
      'Updated Actor DOM editor CSS variables and buttons to use the same RTG Studio palette and left-accent button style.',
      'Added coverage so both canvas editors and DOM editor chrome stay tied to the shared RTG Studio theme.'
    ]
  },
  {
    date: '2026-07-01',
    time: '16:10 EDT',
    title: 'SFX desktop left options are separated from mobile drawers',
    details: [
      'Split SFX desktop context and transport drawing into a dedicated drawDesktopLeftOptions path.',
      'Left the SFX right-panel renderer focused on mobile and landscape drawer content instead of desktop transport.',
      'Updated coverage so SFX desktop keeps commands in top dropdown drawers and context/transport in the left column.'
    ]
  },
  {
    date: '2026-07-01',
    time: '16:07 EDT',
    title: 'Actor landscape uses shared named layout surfaces',
    details: [
      'Changed the Actor Editor landscape DOM shell to size its root rail and submenu rail from shared rootMenu and submenu surfaces.',
      'Kept the existing left main menu and right submenu layout while removing raw landscape rail lookups.',
      'Updated coverage so Actor follows the same landscape surface contract as the canvas editors.'
    ]
  },
  {
    date: '2026-07-01',
    time: '16:05 EDT',
    title: 'Level landscape uses shared named layout surfaces',
    details: [
      'Changed Level mobile landscape bounds setup and draw layout to read rootMenu, submenu, and workSurface from the shared surface map.',
      'Kept portrait layout untouched while preserving the landscape left rail, right drawer, and editor canvas behavior.',
      'Updated coverage so Level cannot drift back to raw landscape rail/mainEditor lookups.'
    ]
  },
  {
    date: '2026-07-01',
    time: '16:02 EDT',
    title: 'Pixel landscape uses shared named layout surfaces',
    details: [
      'Changed Pixel mobile landscape drawing to resolve rootMenu, submenu, and workSurface from the shared surface map.',
      'Kept the existing left rail, drawer, and canvas placement behavior while removing raw landscape rail lookups from the draw path.',
      'Updated coverage so Pixel remains the reference editor for the shared landscape surface contract.'
    ]
  },
  {
    date: '2026-07-01',
    time: '16:00 EDT',
    title: 'MIDI landscape uses shared named layout surfaces',
    details: [
      'Changed MIDI mobile landscape layout to read rootMenu, submenu, toolOptions, and workSurface from the shared surface map.',
      'Kept the right drawer behavior for File, Settings, and virtual instruments while routing it through the shared submenu surface.',
      'Updated coverage so MIDI landscape stays aligned with SFX and Cutscene surface handling.'
    ]
  },
  {
    date: '2026-07-01',
    time: '15:58 EDT',
    title: 'Cutscene desktop ribbon no longer duplicates Edit commands',
    details: [
      'Removed the persistent Undo and Redo buttons from the Cutscene desktop left ribbon.',
      'Kept Cutscene history commands available through the desktop Edit drawer so command actions stay in top dropdowns.',
      'Expanded ribbon coverage so Cutscene is checked with the other editors for duplicate desktop history controls.'
    ]
  },
  {
    date: '2026-07-01',
    time: '15:55 EDT',
    title: 'Level desktop root menus now come from the shared shell plan',
    details: [
      'Removed the duplicate hardcoded Level Editor desktop root menu list and render from shellLayout.topMenu.buttons instead.',
      'Kept File, Edit, tools, content drawers, settings, and Playtest in the same visible top-menu flow while tying labels and ordering to the shared menu spec.',
      'Updated coverage so Level desktop cannot drift back to a separate hand-maintained root menu list.'
    ]
  },
  {
    date: '2026-07-01',
    time: '15:52 EDT',
    title: 'Cutscene landscape uses shared named layout surfaces',
    details: [
      'Changed the Cutscene landscape layout to read workSurface, toolOptions, rootMenu, and submenu from the shared landscape surface map.',
      'Kept the existing left root rail, right submenu drawer, and bottom action rail behavior while removing raw rail lookups from the layout return path.',
      'Updated coverage so Cutscene landscape stays aligned with the shared surface contract.'
    ]
  },
  {
    date: '2026-07-01',
    time: '15:50 EDT',
    title: 'SFX landscape uses shared named layout surfaces',
    details: [
      'Changed the SFX mobile landscape branch to consume shared rootMenu, submenu, toolOptions, and workSurface slots from the landscape shell plan.',
      'Kept gamepad submenu replacement behavior intact while removing editor-specific raw rail interpretation from the SFX placement path.',
      'Added coverage so SFX landscape stays tied to the shared named surface contract.'
    ]
  },
  {
    date: '2026-07-01',
    time: '15:47 EDT',
    title: 'SFX portrait Generate panel is clipped and scrollable',
    details: [
      'Clipped SFX mobile menu panel drawing to the portrait sheet bounds so tall controls cannot spill into the bottom action rail.',
      'Added Generate panel drag-scroll registration when its controls exceed the available portrait menu height.',
      'Added coverage so the SFX portrait Generate panel keeps its prompt, compact grid, clipping, and scroll behavior.'
    ]
  },
  {
    date: '2026-07-01',
    time: '15:45 EDT',
    title: 'SFX portrait now starts on Generate',
    details: [
      'Changed new SFX editor sessions and newly-created SFX documents to open on the Generate tab instead of File.',
      'Changed the portrait menu button to toggle between Timeline and Generate so the first useful creation panel is one tap away.',
      'Compacted the portrait Generate wave selector into a two-column grid with a short prompt to reduce overlap and make the first action clearer.'
    ]
  },
  {
    date: '2026-07-01',
    time: '15:40 EDT',
    title: 'Level Editor mobile draw freeze is fixed',
    details: [
      'Fixed the Level Editor HUD crash caused by a stale mobilePortraitLayout reference in the mobile zoom and thumbstick guard.',
      'Added a Level Editor draw smoke test that covers desktop, portrait, and landscape layouts so this freeze path is checked directly.',
      'Also named shared landscape surfaces for root menu, submenu, tool options, zoom, ribbon, and work surface to keep future landscape editor layout work aligned.'
    ]
  },
  {
    date: '2026-07-01',
    time: '15:34 EDT',
    title: 'Pixel desktop no longer draws the gamepad hint panel',
    details: [
      'Removed the Pixel Studio desktop-only gamepad hint overlay so desktop stays focused on top menus and app-style panels.',
      'Kept the shared controller menu path intact for actual controller navigation modes.',
      'Expanded desktop hint coverage so Pixel is checked with the other editors for mobile-style hint regressions.'
    ]
  },
  {
    date: '2026-07-01',
    time: '15:32 EDT',
    title: 'Actor desktop drawer click-away now uses the shared helper',
    details: [
      'Moved the Actor Editor desktop drawer outside-click decision into the shared editor menu layout helper.',
      'Kept Actor on its DOM desktop shell while aligning its drawer close behavior with the shared canvas editor dropdown contract.',
      'Added coverage for the shared DOM helper and updated Actor desktop tests to require the shared click-away path.'
    ]
  },
  {
    date: '2026-07-01',
    time: '15:29 EDT',
    title: 'Latest Changes timestamps are visible in the dialog',
    details: [
      'Confirmed the Latest Changes dialog renders each entry with both date and time in the heading.',
      'Kept the text formatter using the same timestamp so copied summaries match the in-app dialog.',
      'Added this timestamped entry so the running log shows when the timestamp request was handled.'
    ]
  },
  {
    date: '2026-07-01',
    time: '15:27 EDT',
    title: 'Desktop dropdown state is initialized across canvas editors',
    details: [
      'Initialized desktopDropdown in Pixel, Level, and Cutscene constructors to match MIDI and SFX.',
      'Kept Actor on its DOM shell-local dropdown path while normalizing the canvas editors that read this.desktopDropdown in pointer and wheel handlers.',
      'Added coverage so every canvas-style desktop dropdown owner starts with explicit dropdown state.'
    ]
  },
  {
    date: '2026-07-01',
    time: '15:25 EDT',
    title: 'Desktop drawer scroll state is initialized across editors',
    details: [
      'Initialized desktopDropdownScroll in Pixel, Level, and Cutscene constructors to match Actor, MIDI, and SFX.',
      'Kept desktop drawers on the shared top-menu/dropdown contract while making scroll state explicit in every editor.',
      'Added coverage so every editor starts with a consistent desktop drawer scroll state shape.'
    ]
  },
  {
    date: '2026-07-01',
    time: '15:23 EDT',
    title: 'Actor desktop drawer scroll state is initialized',
    details: [
      'Initialized Actor Editor desktopDropdownScroll in the constructor like the canvas editors.',
      'Kept Actor desktop drawers on the shared top-menu/dropdown shell while making scroll state stable across repeated drawer opens.',
      'Added coverage so Actor desktop drawer scrolling remains part of the shared desktop drawer contract.'
    ]
  },
  {
    date: '2026-07-01',
    time: '15:20 EDT',
    title: 'Pixel controller roots now use the shared menu spec',
    details: [
      'Changed Pixel Studio controller and gamepad sibling order to derive from getEditorRootMenuEntries("pixel").',
      'Kept the existing Frames and Rigging runtime aliases while rendering root labels from the shared Pixel menu spec.',
      'Updated coverage so Pixel is no longer the last editor with a hard-coded controller root order.'
    ]
  },
  {
    date: '2026-07-01',
    time: '15:19 EDT',
    title: 'Level controller roots now use the shared root entries',
    details: [
      'Changed Level Editor controller and gamepad sibling order to read from shared spec-backed Level root entries.',
      'Changed the Level controller root menu to render labels from the same alias-aware entries used by mobile landscape roots.',
      'Kept the portrait compact menu model unchanged while reducing non-portrait root drift.'
    ]
  },
  {
    date: '2026-07-01',
    time: '15:18 EDT',
    title: 'MIDI controller roots now use the shared root builder',
    details: [
      'Changed MIDI Composer controller and gamepad sibling order to derive from buildMidiSharedRootMenuEntries().',
      'Kept the visible Mixer and Record runtime roots while preserving controller submenu order through the shared spec ids.',
      'Updated coverage so MIDI controller roots cannot drift away from the shared menu spec.'
    ]
  },
  {
    date: '2026-07-01',
    time: '15:14 EDT',
    title: 'SFX roots now use the shared root builder',
    details: [
      'Changed SFX Editor controller and gamepad sibling order to read from buildSfxSharedRootMenuEntries().',
      'Changed the SFX controller root menu to render root items from the same shared root entries used by landscape and desktop surfaces.',
      'Updated coverage so SFX non-portrait root menus stay tied to the shared menu spec.'
    ]
  },
  {
    date: '2026-07-01',
    time: '15:11 EDT',
    title: 'Actor roots now come from the shared menu spec',
    details: [
      'Changed Actor Editor gamepad and controller root menu ids to derive from getEditorRootMenuEntries("actor").',
      'Kept the compact portrait Actor menu model unchanged while tying desktop and gamepad root labels to the shared editor menu spec.',
      'Updated coverage so Actor non-portrait menus cannot drift back to a hard-coded root list.'
    ]
  },
  {
    date: '2026-07-01',
    time: '15:08 EDT',
    title: 'Cutscene roots now come from the shared menu spec',
    details: [
      'Changed Cutscene desktop, landscape, and gamepad root menu ids to derive from getEditorRootMenuEntries("cutscene").',
      'Kept the compact portrait Cutscene tabs unchanged while tying non-portrait roots and labels to the shared editor menu spec.',
      'Updated coverage so Cutscene cannot drift back to a hard-coded root list separate from the shared spec.'
    ]
  },
  {
    date: '2026-07-01',
    time: '15:08 EDT',
    title: 'MIDI landscape root rail uses shared drag scrolling',
    details: [
      'Changed the MIDI Composer landscape root rail scroll gesture to use buildMenuScrollDragState and resolveMenuScrollDrag.',
      'Kept the tap-to-select behavior for unmoved root rail presses while routing drag movement through the same shared helper as the other editors.',
      'Added coverage that MIDI landscape menu scrolling now depends on the shared drag-scroll contract.'
    ]
  },
  {
    date: '2026-07-01',
    time: '15:04 EDT',
    title: 'Pixel portrait action rail is backed by its menu model',
    details: [
      'Changed Pixel Studio portrait toolbar actions to read buildPixelPortraitMenuModel().bottomRailActions.',
      'Kept the contextual fourth action for animation play, bone playback, actor-state test, or brush settings without changing portrait behavior.',
      'Added coverage that Pixel portrait toolbar rendering stays linked to the exported portrait menu model.'
    ]
  },
  {
    date: '2026-07-01',
    time: '15:02 EDT',
    title: 'Actor portrait quickrail is backed by its menu model',
    details: [
      'Changed the Actor Editor portrait quickrail to read buildActorPortraitMenuModel().bottomRailActions.',
      'Kept the runtime quickrail as Menu, Undo, Redo, and Play Scene while making the portrait model the source of truth.',
      'Added coverage that Actor portrait quickrail rendering stays linked to the exported portrait menu model.'
    ]
  },
  {
    date: '2026-07-01',
    time: '15:00 EDT',
    title: 'MIDI portrait action rail is backed by its menu model',
    details: [
      'Changed the MIDI Composer compact portrait rail to read buildMidiPortraitMenuModel().bottomRailActions.',
      'Kept the runtime bounds and actions for File, Undo, Redo, and Play unchanged so existing pointer handling still works.',
      'Added coverage that MIDI portrait rail rendering stays linked to the exported portrait menu model.'
    ]
  },
  {
    date: '2026-07-01',
    time: '14:58 EDT',
    title: 'SFX portrait action rail is backed by its menu model',
    details: [
      'Changed the SFX Editor portrait action rail to read buildSfxPortraitMenuModel().bottomRailActions.',
      'Kept the runtime rail as Menu, Undo, Redo, and Play while leaving loop controls in the menu model instead of the rail.',
      'Added coverage that SFX portrait rail rendering stays linked to the exported portrait menu model.'
    ]
  },
  {
    date: '2026-07-01',
    time: '14:56 EDT',
    title: 'Level portrait action rail is backed by its menu model',
    details: [
      'Changed the Level Editor portrait action rail to read buildLevelPortraitMenuModel().bottomRailActions.',
      'Kept the runtime rail as Menu, Undo, Redo, and Playtest while making the portrait model the source of truth.',
      'Added coverage that Level portrait rail rendering stays linked to the exported portrait menu model.'
    ]
  },
  {
    date: '2026-07-01',
    time: '14:54 EDT',
    title: 'Cutscene portrait action rail is backed by its menu model',
    details: [
      'Changed Cutscene drawActionRail so portrait actions come from buildCutscenePortraitMenuModel().bottomRailActions.',
      'Kept the runtime actions as Menu, Undo, Redo, and Play while making the exported portrait model the source of truth.',
      'Added coverage that the Cutscene portrait rail remains linked to the shared portrait model.'
    ]
  },
  {
    date: '2026-07-01',
    time: '14:52 EDT',
    title: 'Actor editor DOM controls use shared rounded chrome',
    details: [
      'Updated reusable Actor Editor DOM buttons, cards, inputs, state rows, and previews to use tokenized borders and 6px radii.',
      'Kept the Actor layout behavior unchanged while making its DOM controls visually closer to the canvas editors shared menu chrome.',
      'Added style coverage so the Actor Editor does not drift back to square one-off controls.'
    ]
  },
  {
    date: '2026-07-01',
    time: '14:49 EDT',
    title: 'Cutscene portrait menu now has shared model parity',
    details: [
      'Added buildCutscenePortraitMenuModel so Cutscene has the same explicit portrait menu model pattern as the other editors.',
      'Expanded Cutscene portrait root tabs beyond File, Add, and Stage to include Timeline, Clips, Keyframes, Audio, Export, and Settings.',
      'Changed the Cutscene portrait drawer tab strip to two compact rows so the expanded roots fit on phone widths while Undo, Redo, and Play stay on the bottom action rail.'
    ]
  },
  {
    date: '2026-07-01',
    time: '14:45 EDT',
    title: 'Shared menu specs now enforce desktop File and Edit roots',
    details: [
      'Added shared validation that every editor keeps File and Edit as the first two root menus for desktop-style consistency.',
      'Added shared required File actions for New, Save, Save As, Open, and Exit to Main Menu across editor specs.',
      'Added shared required Edit history actions so every editor keeps Undo and Redo in the Edit drawer.'
    ]
  },
  {
    date: '2026-07-01',
    time: '14:43 EDT',
    title: 'Portrait menu surfaces are locked to bottom-first',
    details: [
      'Added shared mode surface metadata so portrait root menus, submenus, and primary actions are explicitly bottom surfaces.',
      'Added cross-editor coverage for Pixel, Level, Actor, MIDI, SFX, and Cutscene portrait menu plans.',
      'Also covered the distinct landscape, desktop, and gamepad surface maps so mode-specific layouts cannot collapse into each other.'
    ]
  },
  {
    date: '2026-07-01',
    time: '14:41 EDT',
    title: 'Shared landscape and gamepad menu roles are explicit',
    details: [
      'Added shared landscape shell role fields for left root rail, right submenu drawer, bottom tool rail, and gesture scrolling.',
      'Added shared gamepad slide-out role fields so submenu panels are defined as replacing the left root rail instead of using the right rail.',
      'Added cross-editor coverage for Pixel, Level, Actor, MIDI, SFX, and Cutscene so those role contracts stay consistent.'
    ]
  },
  {
    date: '2026-07-01',
    time: '14:37 EDT',
    title: 'Shared desktop layout plan names command and context roles',
    details: [
      'Added explicit desktop plan fields that identify top dropdowns as the command surface.',
      'Marked the desktop left column as a context and inspector panel instead of a duplicate command rail.',
      'Added shared layout and shell coverage across every editor so future changes can test against the desktop app-style contract.'
    ]
  },
  {
    date: '2026-07-01',
    time: '14:36 EDT',
    title: 'Latest Changes timestamps are now required',
    details: [
      'Updated AGENTS.md so every future Latest Changes entry includes both date and time.',
      'Kept the running list timestamped so recent work shows when it landed, not just the day it changed.',
      'Left the existing formatter compatibility in place for older entries that predate the timestamp field.'
    ]
  },
  {
    date: '2026-07-01',
    time: '14:33 EDT',
    title: 'Desktop editor spec matches contextual panels',
    details: [
      'Updated UISpec.md so desktop top drawers are the command surface and desktop left columns are persistent context or inspector panels.',
      'Updated ui/EDITORS_UI_CONTRACT.md with the same shell rule so future editor work does not reintroduce duplicate command rails.',
      'Documented that editor-specific always-visible panels can still live on right or bottom rails when that fits the workflow.'
    ]
  },
  {
    date: '2026-07-01',
    time: '14:30 EDT',
    title: 'Actor desktop left panel is contextual',
    details: [
      'Changed the Actor Editor desktop options rail from duplicate command buttons into a persistent context panel.',
      'Kept Actor commands in the top desktop dropdown drawers while the left panel reports actor, menu, state, parts, collision, and scene context.',
      'Added coverage that Actor desktop left options no longer render getActorDesktopActions as button rows.'
    ]
  },
  {
    date: '2026-07-01',
    time: '14:29 EDT',
    title: 'Pixel desktop left panel is contextual',
    details: [
      'Changed Pixel Studio desktop left options from duplicate File/Edit/Tool/Canvas panels into a persistent context panel.',
      'Kept Pixel commands in the top desktop dropdown drawers while layers remain on the right and frames remain along the bottom.',
      'Added coverage that Pixel desktop calls drawDesktopContextPanel instead of reusing the mobile left panel content renderer.'
    ]
  },
  {
    date: '2026-07-01',
    time: '14:27 EDT',
    title: 'Level desktop left panel is contextual',
    details: [
      'Changed the Level Editor desktop left column from a duplicate active menu list into a persistent context panel.',
      'Kept Level commands, tile choices, NPC choices, prefabs, music tools, and settings in the top desktop dropdown drawers.',
      'Added coverage that Level desktop left options no longer render command lists while dropdowns still use getPanelConfig for active states and previews.'
    ]
  },
  {
    date: '2026-07-01',
    time: '14:24 EDT',
    title: 'MIDI desktop left panel is contextual',
    details: [
      'Changed the MIDI Composer desktop left column from a duplicate controller submenu into a persistent song, track, pattern, tempo, and note context panel.',
      'Kept MIDI commands in the top desktop dropdown drawers, including the hidden desktop grid place/erase note actions.',
      'Added coverage that MIDI desktop left options no longer call drawControllerSubmenuPanel while the dropdown remains the command surface.'
    ]
  },
  {
    date: '2026-07-01',
    time: '14:22 EDT',
    title: 'SFX desktop left panel is contextual',
    details: [
      'Changed the SFX Editor desktop left column from a duplicate active menu list into a persistent context and transport panel.',
      'Kept File, Edit, Timeline, Layers, Tools, Settings, Envelopes, and Generate commands in the top desktop dropdown drawers.',
      'Added coverage that SFX desktop returns after drawing context plus transport instead of falling through to mobile-style menu panels.'
    ]
  },
  {
    date: '2026-07-01',
    time: '14:19 EDT',
    title: 'Cutscene desktop left panel is contextual',
    details: [
      'Changed the Cutscene Editor desktop left column from a duplicate command list into a persistent context and transport panel.',
      'Kept Cutscene commands in the top desktop dropdown drawers so desktop behavior is closer to a regular app menu.',
      'Added coverage that the Cutscene desktop panel no longer pushes duplicate menu buttons from getMenuItems().'
    ]
  },
  {
    date: '2026-07-01',
    time: '14:17 EDT',
    title: 'Cutscene desktop clears stale thumbstick state',
    details: [
      'Reset Cutscene Editor thumbstick state when entering desktop layout so mobile controls cannot leave invisible hit targets.',
      'Kept the desktop shell on the top-menu/dropdown model while clearing only the mobile pan control state.',
      'Added coverage that the desktop layout branch explicitly clears stale mobile thumbstick geometry.'
    ]
  },
  {
    date: '2026-07-01',
    time: '14:15 EDT',
    title: 'Pixel desktop canvas pan uses shared pointer policy',
    details: [
      'Routed Pixel Studio desktop canvas middle/right-button pan through the shared editor pointer interaction policy.',
      'Kept selection context-menu handling ahead of pan so right-click selection actions still open correctly.',
      'Added coverage so Pixel follows the same shared desktop mouse contract as Level and MIDI.'
    ]
  },
  {
    date: '2026-07-01',
    time: '14:12 EDT',
    title: 'MIDI desktop grid pan uses shared pointer policy',
    details: [
      'Routed MIDI Composer desktop grid middle/right-button pan through the shared editor pointer interaction policy.',
      'Kept touch pan and Alt-pan behavior intact while removing the hard-coded desktop button predicate.',
      'Added coverage so MIDI grid panning follows the same desktop mouse contract as Level.'
    ]
  },
  {
    date: '2026-07-01',
    time: '14:09 EDT',
    title: 'Level desktop pan uses shared pointer policy',
    details: [
      'Routed Level Editor desktop middle/right-button pan checks through the shared editor pointer interaction policy.',
      'Kept Space + left-button pan behavior while making the desktop mouse contract explicit in runtime code.',
      'Updated coverage so Level desktop pan behavior stays ahead of tile placement and erase handling.'
    ]
  },
  {
    date: '2026-07-01',
    time: '14:07 EDT',
    title: 'File menu legacy helper cleanup',
    details: [
      'Removed unused legacy File drawer helper imports from the Level Editor.',
      'Added coverage that editor files stay on the shared File menu model instead of the old unified drawer item builder.',
      'Kept the shared render drawer helper in place where editors still use it to draw the shared File menu items.'
    ]
  },
  {
    date: '2026-07-01',
    time: '14:05 EDT',
    title: 'Actor desktop click-away matches canvas editors',
    details: [
      'Changed Actor Editor desktop click-away handling to close any visible top-menu drawer, not only drawers opened by hover state.',
      'Aligned the DOM-based Actor shell with the canvas editors that close based on shared visible dropdown state.',
      'Added regression coverage so Actor desktop drawers cannot stay open just because openDesktopDropdownRootId is null.'
    ]
  },
  {
    date: '2026-07-01',
    time: '14:04 EDT',
    title: 'Desktop dropdown scroll keys standardized',
    details: [
      'Changed MIDI, SFX, and Cutscene desktop shells to read dropdown scroll state from the open drawer root.',
      'Aligned those editors with Pixel and Level so hovering between top menus does not reuse a persistent panel scroll key.',
      'Added coverage that all canvas editors use openDesktopRootId for desktop drawer scroll state.'
    ]
  },
  {
    date: '2026-07-01',
    time: '14:02 EDT',
    title: 'Latest Changes entries now include time',
    details: [
      'Added a time field to the newest Latest Changes entries so recent work shows when it happened.',
      'Updated the text formatter and dialog headings to display date and time together when available.',
      'Kept older entries compatible so the running history still renders even before every old item has a timestamp.'
    ]
  },
  {
    date: '2026-07-01',
    time: '14:00 EDT',
    title: 'Pixel desktop shell is always app-style',
    details: [
      'Removed the leftover left-sidebar gate from Pixel desktop shell creation so desktop always uses the top menu shell.',
      'Changed Pixel desktop dropdown scrolling to follow the currently open drawer rather than the persistent panel tab.',
      'Added regression coverage for the desktop shell and drawer scroll contract.'
    ]
  },
  {
    date: '2026-07-01',
    time: '13:56 EDT',
    title: 'Actor desktop left-panel cleanup',
    details: [
      'Stopped Actor Editor desktop from building mobile right-rail content before moving it into the left panel.',
      'Kept desktop options in the dedicated left panel under the top menu.',
      'Preserved right-rail content for portrait, landscape touch, and gamepad layouts.'
    ]
  },
  {
    date: '2026-07-01',
    time: '13:49 EDT',
    title: 'MIDI desktop record mode shell cleanup',
    details: [
      'Removed the stale MIDI record-mode desktop fallback that could draw the old left-panel layout.',
      'Kept desktop record mode routed through the shared top-menu desktop shell.',
      'Added regression coverage so MIDI record mode stays mobile-only for the special record layout.'
    ]
  },
  {
    date: '2026-07-01',
    time: '13:43 EDT',
    title: 'Level portrait freeze guard and desktop Edit menu',
    details: [
      'Normalized the Level Editor mobile draw path so portraitLayout is declared once before every portrait/mobile branch that reads it.',
      'Added regression coverage for the Level portrait layout scope so it cannot fall back to an undefined runtime variable.',
      'Verified the Level desktop menu keeps Edit directly beside File with Undo, Redo, Copy, Cut, Paste, and Delete.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Desktop ribbons no longer duplicate Undo and Redo',
    details: [
      'Removed standalone Undo and Redo buttons from Pixel, Level, MIDI, and Actor desktop ribbons/sidebar menus.',
      'Cleared MIDI desktop history button hit bounds so removed ribbon controls cannot receive stale clicks.',
      'Kept mobile portrait quick undo/redo controls intact.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Landscape root rails are section-only',
    details: [
      'Removed MIDI Undo and Redo from the landscape root rail so the left rail stays focused on menu sections.',
      'Changed SFX shared root menu entries to omit Undo and Redo by default, matching the desktop and gamepad section model.',
      'Kept portrait bottom quick rails for Undo and Redo intact.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Root menus now route history through Edit',
    details: [
      'Removed loose Undo and Redo entries from editor controller root menus now that every editor has an Edit drawer.',
      'Removed Level desktop top-menu Undo and Redo buttons so history commands live under Edit instead of appearing as extra root menus.',
      'Kept portrait quick undo/redo rails and editor toolbar shortcuts intact where they are intentionally part of the mobile workflow.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Shared menu spec and gamepad order alignment',
    details: [
      'Updated UISpec.md so every editor root list documents the new File, Edit, then editor-specific menu order.',
      'Aligned Pixel, MIDI, and SFX controller sibling order with the shared Edit roots so gamepad section switching matches desktop menus.',
      'Added regression coverage for the updated runtime sibling orders.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Actor desktop Edit drawer',
    details: [
      'Added an Actor Editor shared/desktop Edit root immediately after File.',
      'Moved Actor Undo, Redo, Copy State, Paste State, Duplicate State, and Delete State into the Edit drawer.',
      'Kept the States drawer focused on adding states and browsing the state list.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'MIDI desktop Edit drawer',
    details: [
      'Added a MIDI Composer shared/desktop Edit root immediately after File while preserving the portrait root menu.',
      'Moved MIDI Undo, Redo, Select All, Copy, Cut, Paste, and Delete into the Edit drawer.',
      'Kept MIDI note placement and erasing as direct grid interactions instead of desktop menu commands.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'SFX desktop Edit drawer',
    details: [
      'Added an SFX Editor shared/desktop Edit root immediately after File without changing the portrait root tabs.',
      'Moved SFX Undo, Redo, Copy, Cut, Paste, and Delete into the Edit drawer.',
      'Kept SFX Tools focused on audio operations such as split, trim, normalize, fade, reverse, bitcrusher, time stretch, and loop wizard.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Level desktop Edit drawer polish',
    details: [
      'Kept Level Editor desktop Copy, Cut, Paste, Delete, Undo, and Redo grouped under the Edit drawer beside File.',
      'Changed Level desktop top-menu highlighting and drawer scroll state to follow the open drawer instead of the persistent left panel.',
      'Restarted the local server so the Level portrait-layout freeze fix and desktop menu updates are served from the latest source.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Cutscene desktop Edit drawer',
    details: [
      'Added a Cutscene Editor Edit root immediately after File in the shared menu model.',
      'Moved Cutscene Undo and Redo out of File and into Edit alongside Copy, Cut, Paste, and Delete.',
      'Backed the new Cutscene Edit drawer with existing clip clipboard and delete handlers.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Pixel desktop Edit drawer',
    details: [
      'Added a Pixel Editor desktop/shared Edit root immediately after File.',
      'Backed the Pixel Edit drawer with Undo, Redo, Copy, Cut, Paste, and Clear Selection actions.',
      'Updated Pixel desktop top-menu highlighting to follow the open drawer root from the shared shell plan.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Actor desktop drawer click-away',
    details: [
      'Added Actor Editor desktop click-away handling so an open top drawer closes when clicking back into the workspace or left panel.',
      'Changed Actor desktop top-menu highlighting to follow the open drawer root from the shared shell plan.',
      'Cleared stale Actor desktop drawer state when rendering mobile layouts.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'MIDI and SFX desktop drawers decoupled',
    details: [
      'Changed MIDI Composer desktop top-menu hover and clicks to open dropdown drawers without switching the persistent left options panel.',
      'Changed SFX Editor desktop top-menu hover and clicks to use the same open drawer state instead of mutating the active editor tab.',
      'Added click-away closing for MIDI and SFX desktop drawers so they behave like normal desktop app menus.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Level desktop Edit menu and freeze fix',
    details: [
      'Fixed the Level Editor crash caused by the desktop drawer reading a portrait-only layout variable.',
      'Added a Level Editor desktop Edit drawer next to File with Undo, Redo, Copy, Cut, Paste, and Delete entries.',
      'Kept Copy/Cut/Paste as visible placeholders until the level editor has a real selection clipboard, and wired Delete to existing decal/trigger deletion.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Actor collision action and Cutscene desktop drawers',
    details: [
      'Fixed Actor Editor desktop Collision -> Body Damage so it opens the actor settings where body contact damage lives.',
      'Separated Cutscene desktop top-menu drawer state from the persistent left/context panel.',
      'Added Cutscene desktop click-away drawer closing so top drawers behave more like a desktop app.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'MIDI main-menu exit and Pixel desktop rails',
    details: [
      'Fixed MIDI Composer Exit to Main Menu so it forces the title screen instead of returning to the previous editor state.',
      'Stopped Pixel desktop Draw from rendering a second palette column over the left panel.',
      'Started the Pixel desktop split with Layers reserved on the right rail and Frames shown in a bottom strip.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Latest Changes stays as a dialog',
    details: [
      'Wired the Latest Changes overlay into the main canvas overlay gate so clicks cannot fall through into the game or title menu underneath.',
      'Kept Latest Changes as a scrollable readme-style dialog with its newest work at the top.',
      'Updated the running list so this fix appears first when opened from Options.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'MIDI shared File menu model',
    details: [
      'Moved MIDI Composer file menu items onto the shared editor file menu builder.',
      'Kept MIDI navigation, rescue save, export, playback, theme, sample, and exit actions as shared file menu extras.',
      'Fixed the standard MIDI file actions to call the existing handleFileMenu path instead of a missing handler alias.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Pixel shared File menu model',
    details: [
      'Moved Pixel Editor file menu items onto the shared editor file menu builder.',
      'Kept Pixel-specific copy, paste, decal-session, and exit actions as shared file menu extras.',
      'Added coverage so Pixel stays on the shared File menu model while filtering unsupported undo and redo entries.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Removed legacy gamepad landscape wrappers',
    details: [
      'Removed unused isGamepadLandscapeMenuMode wrappers from Pixel, Level, MIDI, Cutscene, and Actor.',
      'Kept gamepad submenu and overlay behavior routed through the shared getGamepadMenuState path.',
      'Added coverage so editors keep using shared gamepad menu state instead of reintroducing local landscape wrappers.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Level shared viewport mode flags',
    details: [
      'Moved Level Editor main shell portrait, mobile, and desktop mode decisions onto the shared viewport mode helper.',
      'Kept the existing portrait sheet, landscape rail, and desktop shell geometry intact.',
      'Updated coverage so Level shell branching follows the same viewport mode contract as the other editors.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'MIDI shared viewport mode flags',
    details: [
      'Moved MIDI Composer top-level draw mode detection onto the shared viewport mode helper.',
      'Kept mobile record mode and desktop shell routing intact while standardizing the mobile-versus-desktop branch.',
      'Updated coverage so MIDI shell branching uses the same viewport mode contract as the other editors.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Pixel shared viewport mode flags',
    details: [
      'Moved Pixel Editor top-level draw mode detection onto the shared viewport mode helper.',
      'Kept Pixel-specific portrait and landscape layout geometry intact while standardizing desktop, mobile, and gamepad-aware shell flags.',
      'Updated coverage so Pixel shell branching keeps using the shared viewport mode contract.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Cutscene shared viewport mode flags',
    details: [
      'Moved Cutscene Editor computeLayout mode branching onto the shared viewport mode helper.',
      'Kept existing portrait, desktop, landscape, and gamepad geometry while standardizing how those modes are detected.',
      'Removed the Cutscene-only mobile portrait import from its layout branch.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Actor shared viewport mode flags',
    details: [
      'Moved Actor Editor desktop, portrait, landscape, and gamepad-landscape render flags onto the shared viewport mode helper.',
      'Kept the existing Actor DOM shell structure while aligning its mode decisions with the canvas editors.',
      'Updated coverage so Actor gamepad slide-out layout depends on the shared gamepad-landscape flag.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Shared editor viewport mode flags',
    details: [
      'Added a shared helper for desktop, portrait, landscape touch, and gamepad-landscape mode flags.',
      'Moved SFX Editor gamepad-landscape detection onto the shared viewport mode helper.',
      'Covered the helper so desktop never becomes gamepad layout just because a controller is connected.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Shared desktop dropdown state resolver',
    details: [
      'Added a shared resolver for active desktop dropdown state so dropdown drawers only persist in desktop layout.',
      'Moved Pixel, Level, MIDI, SFX, and Cutscene desktop-dropdown assignment and mobile cleanup onto the shared resolver.',
      'Updated coverage so stale desktop drawers cannot leak into portrait, landscape touch, or gamepad layouts.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Latest Changes readme dialog guard',
    details: [
      'Kept Latest Changes as a blocking scrollable dialog instead of allowing delayed menu input to reach the game underneath.',
      'Added capture-phase input shielding for mouse, touch, wheel, and context-menu events while the changelog is open.',
      'Locked page scrolling while the dialog is open and restored overlay cleanup when reopening it.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'SFX and Actor shared gamepad menu state',
    details: [
      'Moved SFX and Actor gamepad menu filtering onto the shared gamepad menu state resolver.',
      'Kept SFX landscape overlay behavior accurate by passing viewport dimensions into the shared resolver.',
      'Completed the first pass of shared gamepad submenu state gating across all editors.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'MIDI and Cutscene shared gamepad menu state',
    details: [
      'Moved MIDI and Cutscene gamepad slide-out gating onto the shared gamepad menu state resolver.',
      'Kept controller overlay behavior for system, help, and exit-confirm menus.',
      'Further reduced duplicated landscape gamepad menu filtering across editors.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Shared gamepad menu state resolver',
    details: [
      'Added a shared resolver for gamepad landscape menu state, active submenu ids, slide-out visibility, and controller overlays.',
      'Moved Pixel and Level gamepad slide-out gating onto the shared resolver.',
      'Kept existing A/B slide-out behavior while removing duplicated root/system/help/exit filtering in those editors.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Actor Editor shared desktop dropdown render plan',
    details: [
      'Added stable action ids for Actor desktop dropdown actions.',
      'Moved Actor desktop dropdown row slicing onto the shared render-plan helper.',
      'Improved Actor state-list drawer scrolling by slicing live expanded state rows instead of spec rows.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Level Editor shared desktop dropdown render plan',
    details: [
      'Moved Level desktop dropdown row mapping and drawer sizing onto the shared render-plan helper.',
      'Kept Level-specific separators, dividers, previews, active state, and callbacks intact.',
      'Finished the canvas editor migration for shared desktop dropdown render planning.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Shared desktop dropdown render planning',
    details: [
      'Added a shared render-plan helper for desktop dropdown drawers.',
      'Moved Pixel, MIDI, SFX, and Cutscene dropdown row mapping and drawer sizing onto the shared helper.',
      'Kept editor-specific drawing, focus, and action callbacks local while removing duplicated action lookup logic.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Level and MIDI shared desktop hover switching',
    details: [
      'Moved Level desktop top-menu hover switching onto the shared root-hit helper while preserving undo, redo, and playtest exclusions.',
      'Moved MIDI desktop top-menu hover switching onto the same helper using its existing File, tab, and Settings bounds.',
      'Reduced more one-off desktop menu hit testing so top-menu drawer behavior keeps converging across editors.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Shared desktop top-menu hover hit testing',
    details: [
      'Added a shared helper for resolving desktop top-menu root hits from pointer hover.',
      'Moved Pixel, SFX, and Cutscene drawer switching onto the shared hover-hit path.',
      'Covered custom root ids and prefixed desktop-root ids so more editors can migrate safely.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Shared desktop dropdown wheel scrolling',
    details: [
      'Moved desktop top-menu drawer wheel scrolling into shared editor menu helpers.',
      'Updated Pixel, Level, MIDI, SFX, Cutscene, and Actor dropdown drawers to use the shared clamp behavior.',
      'Added coverage so every editor keeps the same desktop drawer scroll semantics.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Level Editor shared menu drag scrolling',
    details: [
      'Extended the shared menu drag-scroll helper to support continuous pixel-based scroll panels.',
      'Moved the Level Editor mobile root rail and drawer scroll drag path onto the shared helper.',
      'Kept Level tap behavior intact while preserving the existing drag distance and scroll feel.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Latest Changes dialog input guard',
    details: [
      'Kept the Latest Changes button as a dialog-only action instead of letting canvas input leak through underneath it.',
      'Added a global overlay guard so menu clicks, mouse movement, and wheel input do not keep driving the game canvas while the changelog is open.',
      'Stopped Latest Changes overlay pointer and click events from bubbling into the launcher.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Cutscene Editor shared menu drag scrolling',
    details: [
      'Moved Cutscene landscape root rail and submenu drag scrolling onto the shared menu drag-scroll helper.',
      'Kept tap activation intact for menus that fit without scrolling.',
      'Covered Cutscene shared helper usage so its landscape menu drag behavior stays aligned with SFX.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Shared menu drag-scroll helper',
    details: [
      'Added shared helpers for finding scrollable menu regions and resolving drag-scroll state.',
      'Moved SFX mobile rail and drawer drag scrolling onto the shared helper path.',
      'Covered the drag threshold behavior so taps only suppress button activation after real movement.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Shared editor menu spec validation',
    details: [
      'Tightened the shared editor menu validator so duplicated root menus and duplicated section actions are caught.',
      'Added validation for action ids missing from the generated actions map.',
      'Added an alias collision guard so runtime aliases cannot hide an existing root menu.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Actor Editor landscape rail containment',
    details: [
      'Constrained the Actor Editor landscape left rail so menu content scrolls inside the rail instead of spilling outside it.',
      'Set the Actor root rail to vertical pan behavior for landscape while preserving portrait behavior.',
      'Added coverage for the Actor landscape rail containment contract.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'SFX Editor mobile menu drag scrolling',
    details: [
      'Added gesture-drag scroll state for SFX mobile root rails and submenu drawers.',
      'Drag movement now scrolls the relevant menu instead of firing the original button tap.',
      'File and Layers drawers now keep shared scroll offsets when their content overflows.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Actor Editor desktop drawer scrolling',
    details: [
      'Changed the Actor Editor desktop drawer to honor the shared visible-row cap.',
      'Added mouse-wheel scrolling for long Actor desktop drawers, including expanded state lists.',
      'Covered the Actor drawer path so it stays aligned with the shared desktop shell.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Actor Editor desktop gamepad chrome',
    details: [
      'Stopped the Actor Editor from showing the mobile gamepad hint bar in desktop mode.',
      'Kept the hint bar available for mobile/controller layouts where it belongs.',
      'Added coverage so Actor follows the same desktop no-mobile-hints rule as the other editors.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Shared desktop menu drawer sizing',
    details: [
      'Capped desktop drop-down drawer rows from the available viewport height.',
      'Applied the behavior through the shared editor shell so all editors inherit bounded, scrollable top menus.',
      'Added coverage for short desktop windows where long menus need to scroll instead of running off-screen.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Latest Changes dialog behavior',
    details: [
      'Changed Latest Changes from a game-state modal into a scrollable dialog overlay.',
      'The dialog now stays over the current menu instead of switching into the game prompt state.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Level Editor desktop menu labels',
    details: [
      'Changed Level Editor desktop top menu labels from all caps to title case.',
      'Cleaned up the NPCs desktop label so it no longer appears as NPCS.',
      'Added a guard so the desktop menu does not regress back to all-caps labels.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Latest Changes panel',
    details: [
      'Added an Options menu entry that opens this running list.',
      'Updated modal prompts so multi-line change summaries are readable.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Editor desktop UI consistency',
    details: [
      'Aligned the shared File menu order across editor specs.',
      'Stopped Level and MIDI from showing persistent mobile gamepad hint bars on desktop.',
      'Added coverage for desktop hover drawers across every editor.'
    ]
  },
  {
    date: '2026-07-01',
    title: 'Main menu loading splash',
    details: [
      'Added the RTG Studio loading splash while main-menu requirements load.',
      'Kept main-menu buttons inactive until loading finishes.'
    ]
  }
];

export function formatLatestChangeTimestamp(entry) {
  return [entry?.date, entry?.time].filter(Boolean).join(' ');
}

export function formatLatestChanges(limit = LATEST_CHANGES.length) {
  const entries = LATEST_CHANGES.slice(0, Math.max(1, limit));
  return [
    'Latest Changes',
    '',
    'Major Items I am Working Toward',
    ...LATEST_MAJOR_WORK.inProgress.map((item) => `- ${item}`),
    '',
    'Current Status and Completion Estimate',
    ...LATEST_MAJOR_WORK.currentStatus.map((item) => `- ${item}`),
    '',
    'Most Recent Major Changes',
    ...LATEST_MAJOR_WORK.recentMajorChanges.map((item) => `- ${item}`),
    '',
    'Detailed Change Log',
    '',
    ...entries.flatMap((entry) => [
      `${formatLatestChangeTimestamp(entry)} - ${entry.title || entry.summary || 'Latest change'}`,
      ...entry.details.map((detail) => `- ${detail}`),
      ''
    ])
  ].join('\n').trimEnd();
}

function ensureOverlayRoot() {
  let root = document.getElementById('global-overlay-root');
  if (!root) {
    root = document.createElement('div');
    root.id = 'global-overlay-root';
    Object.assign(root.style, {
      position: 'fixed',
      inset: '0',
      zIndex: '2147483647',
      pointerEvents: 'none'
    });
    document.body.appendChild(root);
  }
  return root;
}

export function isLatestChangesOverlayOpen() {
  if (typeof document === 'undefined') return false;
  return Boolean(document.getElementById('latest-changes-overlay'));
}

function installLatestChangesInputGuard(overlay) {
  const blockedEvents = [
    'pointerdown',
    'pointerup',
    'click',
    'mousedown',
    'mouseup',
    'touchstart',
    'touchmove',
    'touchend',
    'wheel',
    'contextmenu'
  ];
  const guard = (event) => {
    if (!isLatestChangesOverlayOpen()) return;
    if (overlay.contains?.(event.target)) return;
    event.preventDefault?.();
    event.stopPropagation?.();
  };
  blockedEvents.forEach((type) => document.addEventListener(type, guard, true));
  return () => blockedEvents.forEach((type) => document.removeEventListener(type, guard, true));
}

export function openLatestChangesOverlay({ limit = LATEST_CHANGES.length } = {}) {
  if (typeof document === 'undefined') return null;
  const root = ensureOverlayRoot();
  const existing = document.getElementById('latest-changes-overlay');
  if (existing) {
    if (typeof existing.__closeLatestChanges === 'function') {
      existing.__closeLatestChanges();
    } else {
      existing.remove();
    }
  }
  root.style.pointerEvents = 'auto';

  const overlay = document.createElement('div');
  overlay.id = 'latest-changes-overlay';
  overlay.setAttribute?.('role', 'dialog');
  overlay.setAttribute?.('aria-modal', 'true');
  overlay.setAttribute?.('aria-label', 'Latest Changes');
  Object.assign(overlay.style, {
    position: 'fixed',
    inset: '0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '18px',
    background: 'rgba(0,0,0,0.52)',
    pointerEvents: 'auto',
    touchAction: 'none',
    boxSizing: 'border-box'
  });

  const panel = document.createElement('section');
  Object.assign(panel.style, {
    width: 'min(720px, 100%)',
    maxHeight: 'min(720px, 86dvh)',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    padding: '16px',
    boxSizing: 'border-box',
    background: 'rgba(8,12,20,0.97)',
    color: '#f8fbff',
    border: '1px solid rgba(255,225,106,0.45)',
    boxShadow: '0 18px 48px rgba(0,0,0,0.55)',
    fontFamily: 'Courier New, monospace',
    touchAction: 'pan-y'
  });

  const header = document.createElement('div');
  Object.assign(header.style, {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flex: '0 0 auto'
  });

  const title = document.createElement('h2');
  title.textContent = 'Latest Changes';
  Object.assign(title.style, {
    margin: '0',
    flex: '1 1 auto',
    color: '#ffe16a',
    fontSize: '18px',
    lineHeight: '1.2'
  });

  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = 'Close';
  Object.assign(close.style, {
    minHeight: '36px',
    padding: '7px 12px',
    background: 'rgba(0,0,0,0.58)',
    color: '#fff',
    border: '1px solid rgba(255,255,255,0.32)',
    fontFamily: 'inherit',
    cursor: 'pointer'
  });

  const list = document.createElement('div');
  Object.assign(list.style, {
    overflowY: 'auto',
    WebkitOverflowScrolling: 'touch',
    overscrollBehavior: 'contain',
    paddingRight: '6px',
    lineHeight: '1.45',
    fontSize: '13px',
    touchAction: 'pan-y'
  });

  const addSummarySection = (headingText, items) => {
    const section = document.createElement('section');
    Object.assign(section.style, {
      padding: '10px 0',
      borderTop: '1px solid rgba(255,225,106,0.22)'
    });
    const heading = document.createElement('h3');
    heading.textContent = headingText;
    Object.assign(heading.style, {
      margin: '0 0 6px',
      color: '#ffe16a',
      fontSize: '14px'
    });
    const ul = document.createElement('ul');
    Object.assign(ul.style, {
      margin: '0',
      paddingLeft: '18px'
    });
    items.forEach((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      ul.appendChild(li);
    });
    section.append(heading, ul);
    list.appendChild(section);
  };

  addSummarySection('Major Items I am Working Toward', LATEST_MAJOR_WORK.inProgress);
  addSummarySection('Current Status and Completion Estimate', LATEST_MAJOR_WORK.currentStatus);
  addSummarySection('Most Recent Major Changes', LATEST_MAJOR_WORK.recentMajorChanges);

  LATEST_CHANGES.slice(0, Math.max(1, limit)).forEach((entry) => {
    const block = document.createElement('article');
    Object.assign(block.style, {
      padding: '10px 0',
      borderTop: '1px solid rgba(255,255,255,0.12)'
    });
    const heading = document.createElement('h3');
    heading.textContent = `${formatLatestChangeTimestamp(entry)} - ${entry.title || entry.summary || 'Latest change'}`;
    Object.assign(heading.style, {
      margin: '0 0 6px',
      color: '#9ddcff',
      fontSize: '14px'
    });
    const ul = document.createElement('ul');
    Object.assign(ul.style, {
      margin: '0',
      paddingLeft: '18px'
    });
    entry.details.forEach((detail) => {
      const li = document.createElement('li');
      li.textContent = detail;
      ul.appendChild(li);
    });
    block.append(heading, ul);
    list.appendChild(block);
  });

  const removeInputGuard = installLatestChangesInputGuard(overlay);
  const previousBodyOverflow = document.body?.style?.overflow;
  if (document.body?.style) document.body.style.overflow = 'hidden';
  let closed = false;
  const remove = () => {
    if (closed) return;
    closed = true;
    removeInputGuard();
    overlay.remove();
    if (document.body?.style) document.body.style.overflow = previousBodyOverflow || '';
    if (!root.children?.length) root.style.pointerEvents = 'none';
  };
  overlay.__closeLatestChanges = remove;
  close.onclick = remove;
  const stopOverlayEvent = (event) => {
    event.stopPropagation?.();
  };
  overlay.onpointerdown = stopOverlayEvent;
  overlay.onpointerup = stopOverlayEvent;
  overlay.onclick = (event) => {
    event.stopPropagation?.();
    if (event.target === overlay) remove();
  };
  overlay.onkeydown = (event) => {
    if (event.key === 'Escape') remove();
  };

  header.append(title, close);
  panel.append(header, list);
  overlay.appendChild(panel);
  root.appendChild(overlay);
  close.focus();
  return overlay;
}
