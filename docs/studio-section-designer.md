# Section-based Vehicle Studio proposal and LEAF trial

The LEAF bumper/fender trial is opt-in. In a staging build, use `?leafCorner=trial`
and select **Rue 2011 3D**. Remove the option to compare the reviewed default.
The trial rounds the painted front wing and removes the old diagonal seam;
the original under-headlight shelf is still present and the true seam has
not been modeled. This is a geometry experiment, not a fidelity pass or
an authoring genome. The stock pack and the existing editor are unchanged.

## Reuse the current editor

- Body: editable stations along the length, with cross-section handles for
  the upper shoulder, widest flank, sill and lower roll. Use X for width, Y
  for height and Z for station placement. Order and clamp stations so they
  cannot cross and mirror by default, with explicit local overrides.
- Cabin: separate editable roof, glass and pillar sections, locked to the
  body beltline. Reuse existing cabin presets, glass and lighting.
- Generate one continuous base skin. Cut actual door, bumper and fender
  seams afterward; a seam should not have to repair an underlying shape.
- Reuse the current parts and material systems. Grilles, scoops and lamps
  may cut into the shell, while handles and spoilers attach to it. Keep
  their placements and UVs tied to the same stable surface chart.
- Start with a LEAF front-only study that compares head-on, side and both
  front-quarter views using neutral skin and reflection stripes. The
  existing genome must export unchanged when stations are not enabled.
  Keep the 15,000-triangle driving cap including all four wheels. If it
  works, try the GT3, Quattro and Racemo before expanding further.

The trial pack uses the same wheels, joints and non-target geometry as the
default. It replaces 264 front paint/obsolete seam triangles with 216 new
paint triangles (14,836 total including the wheels). Retained textured
fascia and all its original UVs are unchanged. The new region uses the
existing untextured paint material; final seam, texture-chart mapping and
shelf fit are separate work.

## Inspect the unjoined panels

Open **3D Car Design → View → Assembly → Unjoined parts (in place)**, or
use **Inspect unjoined parts** in Parts. Pick one piece to hide the others.
For the LEAF's nose, compare **Front bumper face**, **Front bumper wings**,
**Front fenders**, and **Headlights** at the same camera angle. Nothing is
exploded, recentered, or rescaled. This preview skips side seam fitting,
seam filler pieces and shared fascia normal welding. It does not remove
optical housings or alter wheel and lamp mounts. Drive and export use the
assembled design.

Use **Expand parts** at 0% for the exact fitted view, or raise it
slightly to separate the unjoined pieces. The slider only translates
the diagnostic pieces; it never changes their mesh scale or the
assembled design used by exports. Opposite sides move independently.
