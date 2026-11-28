# How the pilot was produced

## What to repeat

1. **Write the whole script before generating dialogue.** Give each line an
   immutable scene ID, speaker ID and line ID. Alternate one useful racing
   question with a classroom complication; the answer should be clear even
   when the class gets rowdy. Use a question, a visible clue (car detail or
   track map), the answer and a joke that pays off the clue. Aim for roughly
   one-third teaching and two-thirds comedy. Count timing from the edited
   episode, not page count. The pilot timeline measured about 41% teaching.
2. **Lock cast performance and designs.** For each character, choose one
   synthetic voice reference with known transcript; retain exact model
   revision, reference hashes, generation settings, seed when supported,
   and any hand-approved retakes. The pilot used Qwen3-TTS 12 Hz 0.6B Base
   with fixed synthetic references and offline generation. Do not substitute
   a real person's voice. Keep original lines and performances in private
   episode storage. Save one WAV per line plus a duration and provenance
   manifest. Check place names by listening, especially pairs that can
   sound alike; don't rely on the transcript alone.
3. **Edit to recorded speech.** Check voice length before locking the cut.
   Budget the opening, credits and tail first, then adjust pacing across
   scenes. Don't cut syllables to meet a runtime. Use very small,
   pitch-preserving speed changes only after comparing the result with the
   original. The pilot used about 1.016× and retained all 437 lines.
4. **Block the classroom in a reusable 3D stage.** The pilot used Three.js
   with reusable character rigs, not a slideshow. Establish the room,
   frame the active speaker during dialogue, and use reaction shots in gaps.
   Use an ensemble view for genuinely shared moments and a readable board
   view for track or car clues. Animate poses and mouth movement from the
   voice, and time physical comedy to noticeable beats. Verify shots in
   order with the actual poses and set before drawing the whole episode.
5. **Mix music and effects under the story.** Keep the supplied theme on
   its own track. The pilot used its full 39.2-second track for the animated
   opening and a 20.22-second chorus-to-end excerpt for credits. Keep
   dialogue, score and effects as independent stems. Duck the beds under
   dialogue, check breath and reaction tails, and export a 48 kHz stereo mix.
6. **Render chapters, then verify the joined episode.** The pilot was 14
   scenes, with 618 planned shots and 28,800 final frames at 24 fps
   (20:00). Browser and CPU rendering drew frames in resumable chapters;
   the final chapter path used 960×540 at 12 native draws per second with
   a 24 fps final file. Preserve exact audio timing across chapter joins.
   Decode the completed file end to end, spot-check scene edges, compare
   the approved voices and music against picture, and check a phone copy
   independently. Keep a quality master. For the previous in-chat upload
   limit, a lightweight phone copy needed to stay under 20 MiB; use the
   current destination's actual size cap.

## Suggested private episode layout

```text
episode-02/
  script.md
  episode.json            # copy the template; use actual frame numbers
  cast/                   # style sheets, rigs, voice refs + provenance
  dialogue/               # one accepted WAV per cue ID
  music/                  # opening theme, beds, credit edits
  effects/
  render/                 # chapter outputs + settings + source hashes
  delivery/               # master, captions, compact file and QA report
```

Define dialogue and per-shot times as integer frame intervals: start is
inclusive and end is exclusive. Set `framing` to `speaker` for normal
coverage, or select `ensemble`/`board` with a reason for those deliberate
exceptions. The template includes a no-dialogue title and credits. Every
dialogue ID must occur once, in the correct scene, and be covered by visible
speaker framing or an explicit exception.

For a new episode, prove a 10–15 second real-dialogue sample first: one
speaker, one interaction, one useful board clue and one normal music
transition. Check it at phone size before committing to the full render.
This public handoff reconstructs the workflow; it is not a replacement for
the exact pilot rigs, source code or voice cache.
