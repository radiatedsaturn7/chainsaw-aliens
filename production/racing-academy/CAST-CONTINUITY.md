# Reusing the same cast across episodes

Keep one immutable, private source bundle for each approved cast version. A new
episode should load the existing assets, not redraw or regenerate them. Record
the renderer version, original editable source, neutral model snapshots and a
SHA-256 manifest in the private bundle.

## Before locking an episode

1. Identify the baseline episode and obtain approval if the edit uses a
   different baseline. Do not substitute a missing design.
2. Verify the private archive without extracting it into this repository.
   From the extracted private directory, run `sha256sum -c SHA256SUMS` before
   reusing any files. Retain that archive as issued.
3. Import the neutral models and compare their geometry and materials with the
   editable source. Keep the native pose controls alongside the models.
   A static interchange file alone does not retain animation behavior.
4. Confirm a neutral face, turn, listening pose and mouth movement with the
   existing assets. Verify the stored synthetic voice reference for each
   speaking role. Keep silent roles silent.

## What goes in this branch

Only generic tooling and production notes. Keep models, voices, images,
private links, family references, dialogue and footage out of this public
repository. If copies need versioning in Git, use a dedicated private project.
Do not conflate preserving an existing bundle with approving it for the next
episode. Never regenerate a missing asset as a fallback.
