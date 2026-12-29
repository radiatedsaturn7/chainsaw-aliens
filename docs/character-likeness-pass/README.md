# Cait: locked jeans silhouette and likeness pass

Implemented on staging. Baseline files and the recoverable designer source archive
are in `artifacts/likeness-pass/baseline`.

The former tan trousers applied fairing, radial clearance and authored elliptical
cross sections independently of the casual jeans. The replacement fabric recipe
uses `sourceMesh: Casual_jeans`, copying positions, triangles, UVs and skinning.
Only linear triangle subdivision is allowed; sculpting, clearance and additional
fold displacement are rejected for a locked source. Pockets, patches and waistband
remain separately fitted attachments. `tools/character/silhouette-check.mjs`
compares the compiled trousers to the equally subdivided jeans, attribute by
attribute. Material conversion uses the jeans texture as the retained detail
source, avoiding its blue pigment while keeping seams and wear contrast.

The shirt uses outward-only anatomical contact with local skin weight transfer.
This corrects the stale garment shell after chest refinement without shrinking
loose fabric toward the body. Crown lift and directional ridges are bounded,
reusable hair-volume parameters; the existing crown guides broaden and the rear
hem extends toward the nape. Facial edits use existing independent sculpt and
makeup controls. Neutral anatomy and animation remain separate.

Rendered comparisons, silhouette equality, shirt motion views and geometry
checks are saved alongside refreshed exports. All 35 character regression tests
pass, including preset/export provenance. The saved preset matches the exported
snapshot exactly. Passing tests is separate from the visual limits listed below.

## Rendered iteration

The first converted draft exposed jeans triangles below the classic boot shafts.
The final recipe omits only triangles crossing below 0.22 m. This leaves all
positions and skinning intact and the entire hip/glute/thigh silhouette unchanged.
The geometry audit applies this same covered-hem omission to its expected source.
Pocket curves were moved onto the jeans support surface and the waistband now
samples that support at 0.915 m. An initially bright material was darkened to
#927947 with stronger retained source wear and roughness base 210/255.

The crown foundation gains 4 mm lift and 1.5 mm directional relief; existing crown
locks broaden and the rear hem extends 18 mm toward the nape. Facial controls
broaden jaw/chin, lift the chin, widen and fill lips and increase charcoal makeup.
Corset waist curves narrow by at most 1.8%, confined above the locked lower body.
Idle adds 0.025 rad pelvic roll and a 50 mm lateral transfer. An exaggerated
counter-lean caused 0.64 mm underarm penetration and was rejected. Neutral
inspection explicitly clears the idle root rotation.

The final corset audit samples roughly 8,600 vertices in each of neutral, idle,
walk and wave, with no detected intersections. Minimum signed clearance is
0.075 mm. Hair root checks retain 1.3 mm clearance across 396 root vertices.
These measurements cover representative poses, not every possible animation.
White-shirt close-ups include neutral, walk and wave; the prior chest skin
breakthrough is absent in those renders.

## Visual limits

The preserved jeans shape is intentionally fitted, as requested. The converted
material retains some recognizable denim wear structure. Pocket overlays and
hair-card edges remain conspicuous in close-ups, and the face is still an
approximation of Cait rather than an exact likeness. The shirt fitting removes
exposed skin, but some underarm/bust folds remain angular. These are visible
limitations, not hidden by the passing geometry checks.

Final merged mesh integrity: 163 bones, 136,338 vertices and 236,359 triangles;
zero nonfinite positions, invalid normals/weights or degenerate triangles. Belt
contact stays within 1.041 mm of the waistband in the sampled poses. Classic and
casual wardrobe clips remain valid. Portrait controls and inspection modes pass
the existing browser smoke check.

Both native and engine GLBs were reopened in the independent viewer and visually
reviewed, retaining 163 skin bones and idle/walk/wave/tpose clips. The production
importer also animated every clip successfully (its 226 scene/joint entries are
runtime representation, not a change to the 163-bone skin). Viewer and production
captures, JSON checks and the 35-test transcript are in the final directory.
