# Car Studio fidelity review
A better render is not a fit. Review geometry first with a neutral material or outline; only then review production paint.

## 1. Collect and register evidence
- Confirm model, year, market, and trim. A source from another trim can establish shared shell shape, not lights, trim, wheels or other equipment.
- Start with at least two independent front, two side and two rear photos plus useful quarter-angle photos. For a disputed side silhouette, use three genuinely distinct side photographs. Opposite sides are useful for checking perspective and intentional asymmetries; identify when two photos show the same car. Do not count crops of the same photograph twice.
- Keep original images and source links. Align side views at both wheel centers and the ground line before judging overhangs. Prefer a known focal length or long-lens view. Never infer millimeter-accurate axle-to-tip lengths from a near-side photograph: the tire and the bumper tip can sit at different distances from the camera. Use manufacturer/service/compliance dimensions for absolute lengths where available, and the photographs for the shape of the contour.
- Do not put private reference photos in Git. Persist their comparison evidence through an approved private artifact.

## 2. Review each cardinal view, separately
| View | Check before paint |
| --- | --- |
| Front | Roof and shoulder widths; bumper height; wheel placement; light, grille and intake boundaries and vertical positions. |
| Side | Wheelbase; **each** overhang; overall height; roof and glass arc; fender and sill; continuity from hatch glass through quarter to bumper. |
| Rear | Backlight shape; pillar and lamp outlines; hatch-to-bumper join; plate recess, shoulder transitions and lower valance. Check mirrored mesh and normals separately from intentional differences such as a wiper. |

A fail, unreviewed angle, or missing reference is not a pass; never average the three views. Once they pass, look at both quarter views for joints, curvature, optical placement and obstructions. Afterward check production paint under studio light and daylight. If only the highlight moves, fix the lighting/material, not the shell. If the contour is still wrong in neutral views, fix the geometry. Structural defects do not get a waiver because a hero render looks good.

## 3. Run a shape gate, export, then prove the actual pack
```sh
node tools/vehicle-validation/studio-profile-fit.mjs nissan-leaf-sv-ze0-2011-us [draft-genome.json]
```
- The measured gate compares the exported shape, not editor paint: wheel-centered axle-to-tip distances, setback from the rear extremity at eleven heights, the largest shoulder step between adjacent 50 mm samples, and excess lower-tail depth. Three side traces are registered per measured study. For the LEAF, the two axle-to-tip targets are 950/795 mm, not two numbers inferred from overall length.
- For registered studies the roster builder requires the measured check, plus a manual pass for each cardinal angle tied to a geometry fingerprint. Changing geometry invalidates the recorded review; paint and lighting alone do not. The tool prints both results and the fingerprint to use **after** reviewing fresh orthographic evidence. Check front/rear landmark positions visually where no calibrated landmark data exists. The fingerprint makes the review stale on edits; it does not prove visual judgment or replace the reviewer.
- After packing, confirm unchanged original stock wheel and lamp mounts, handling, cockpit bindings, supported lighting states, no geometry errors and no more than 15,000 gameplay triangles including all four wheels. Preview quality and paint QA remain separate from the silhouette test.

## 4. Roll out in batches
Start with the LEAF as the regression case and a few representative shells. Baseline each existing body with the same front/side/rear review; label **pass / needs fit / needs reference**, then prioritize the largest shape misses. A car with no calibrated review stays unreviewed, not falsely green. Keep new models and retrofits using the same checklist, without changing every shared slider or touching a car that already matches. Report a few representative before/after views and exact counts; add another calibrated profile when there is reliable evidence.
