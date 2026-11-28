# Racing Academy production kit

Start with [the episode template](episode.template.json), make a local copy
outside this checkout, and follow [the production notes](PRODUCTION.md).
This is a clean handoff for planning, captions and delivery QA, not the
original animation project. The pilot's script, performances, music,
character art and finished video are not part of this public branch.

## Quick start

Python 3.10+ is enough for planning. FFmpeg and ffprobe are optional unless
checking an exported video. These commands use only the Python standard
library and local files.

```sh
cd production/racing-academy
python3 -m unittest -v
python3 episode.py episode.template.json --out /tmp/academy-demo
# Optional: supply a real assembled MP4 to check the full decode and sync.
python3 episode.py /local/episode.json --out /tmp/academy-qc --video /local/master.mp4
```

The planner writes `report.json` and `captions.vtt` from a frame-aligned
scene and dialogue sheet. It rejects gaps in the scene timeline, duplicate
IDs, overlapping speech, incomplete shot coverage and incorrect speaker
framing. It also computes the education/comedy split and can check an MP4
for exactly one H.264 video stream, one AAC audio stream, all expected
frames, audio/video duration agreement and an optional file-size cap.

The example is a short synthetic lesson, not episode one. Start new episodes
with private working assets; keep finished masters and reference audio out
of the game repository.
