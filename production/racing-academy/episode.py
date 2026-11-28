#!/usr/bin/env python3
"""Validate a frame-aligned episode, make captions, and check the render."""
import argparse
import collections
import fractions
import json
from pathlib import Path
import subprocess
import sys


def check(ok, message):
    if not ok:
        raise ValueError(message)


def label(value):
    return isinstance(value, str) and bool(value.strip()) and '\n' not in value and '\r' not in value


def interval(row, lower, upper, description):
    a, b = row.get('start'), row.get('end')
    check(type(a) is int and type(b) is int and lower <= a < b <= upper,
          f'{description}: expected a positive interval within [{lower}, {upper})')
    return a, b


def validate(episode):
    check(isinstance(episode, dict), 'episode must be an object')
    check(label(episode.get('title')), 'title is required')
    fps, duration = episode.get('fps'), episode.get('duration_frames')
    check(type(fps) is int and 1 <= fps <= 120, 'fps must be an integer from 1 to 120')
    check(type(duration) is int and duration > 0, 'duration_frames must be positive')
    for key in ('scenes', 'cues', 'shots'):
        seq = episode.get(key)
        check(isinstance(seq, list) and all(isinstance(r, dict) for r in seq),
              f'{key} must be an array of objects')

    scenes = {}
    totals = collections.Counter()
    pos = 0
    for s in episode['scenes']:
        key, kind = s.get('id'), s.get('kind')
        check(label(key) and key not in scenes, f'invalid or duplicate scene ID: {key!r}')
        check(kind in ('title', 'education', 'comedy', 'credits', 'tail'), f'{key}: invalid kind')
        a, b = interval(s, 0, duration, key)
        check(pos == a, f'{key}: expected scene to start at frame {pos}')
        scenes[key] = (a, b)
        totals[kind] += b - a
        pos = b
    check(pos == duration, 'scene timeline does not reach duration_frames')

    cuts = []
    pos = 0
    for i, shot in enumerate(episode['shots'], 1):
        scene, mode = shot.get('scene'), shot.get('framing')
        check(label(scene) and scene in scenes, f'shot {i}: unknown scene')
        a, b = interval(shot, *scenes[scene], f'shot {i}')
        check(a == pos, f'shot {i}: expected cut at frame {pos}')
        check(mode in ('silent', 'speaker', 'ensemble', 'board'), f'shot {i}: unknown framing')
        if mode == 'speaker':
            check(label(shot.get('speaker')), f'shot {i}: speaker name required')
        if mode in ('ensemble', 'board'):
            check(label(shot.get('reason')), f'shot {i}: framing exception needs a reason')
        cuts.append((b, mode, shot.get('speaker')))
        pos = b
    check(pos == duration, 'shot timeline does not reach duration_frames')

    ids = set()
    previous_end = shot_i = spoken = 0
    for cue in episode['cues']:
        key, scene, speaker = cue.get('id'), cue.get('scene'), cue.get('speaker')
        check(label(key) and key not in ids, f'invalid or duplicate cue ID: {key!r}')
        check(label(scene) and scene in scenes, f'{key}: unknown scene')
        check(label(speaker), f'{key}: speaker is required')
        check(label(cue.get('text')), f'{key}: one nonempty line of caption text is required')
        a, b = interval(cue, *scenes[scene], key)
        check(a >= previous_end, f'{key}: dialogue is out of order or overlaps the previous cue')
        cursor = a
        while cursor < b:
            while cuts[shot_i][0] <= cursor:
                shot_i += 1
            end, mode, focus = cuts[shot_i]
            check(mode in ('board', 'ensemble') or (mode == 'speaker' and focus == speaker),
                  f'{key}: frames from {cursor} do not cover {speaker!r} or an approved exception')
            cursor = min(b, end)
        ids.add(key)
        previous_end = b
        spoken += b - a

    story = totals['education'] + totals['comedy']
    return {'title': episode['title'], 'fps': fps, 'duration_frames': duration,
            'duration_seconds': duration / fps, 'scene_count': len(scenes), 'cue_count': len(ids),
            'shot_count': len(cuts), 'dialogue_frames': spoken, 'frames_by_kind': dict(totals),
            'education_share_of_story': totals['education'] / story if story else None}


def timestamp(frame, fps):
    ms = (frame * 1000 + fps // 2) // fps
    seconds, ms = divmod(ms, 1000)
    minutes, seconds = divmod(seconds, 60)
    hours, minutes = divmod(minutes, 60)
    return f'{hours:02}:{minutes:02}:{seconds:02}.{ms:03}'


def escape(text):
    return text.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')


def caption_text(episode):
    fps = episode['fps']
    blocks = []
    for i, cue in enumerate(episode['cues'], 1):
        start, end = (timestamp(cue[k], fps) for k in ('start', 'end'))
        blocks.append(f"{i}\n{start} --> {end}\n{escape(cue['speaker'])}: {escape(cue['text'])}")
    return 'WEBVTT\n\n' + '\n\n'.join(blocks) + ('\n' if blocks else '')


def probe(path, report, max_bytes=None):
    size = path.stat().st_size
    check(max_bytes is None or size <= max_bytes, f'video has {size} bytes; cap is {max_bytes}')
    raw = subprocess.check_output(
        ['ffprobe', '-v', 'error', '-count_frames', '-show_streams', '-of', 'json', str(path.resolve())],
        text=True)
    streams = json.loads(raw)['streams']
    video = [s for s in streams if s['codec_type'] == 'video']
    audio = [s for s in streams if s['codec_type'] == 'audio']
    check(len(video) == len(audio) == 1, 'expected one video and one audio track')
    v, a = video[0], audio[0]
    check(v['codec_name'] == 'h264' and a['codec_name'] == 'aac', 'expected H.264 and AAC')
    check(fractions.Fraction(v['avg_frame_rate']) == report['fps'], 'wrong exported frame rate')
    check(int(v.get('nb_read_frames', 0)) == report['duration_frames'], 'wrong decoded frame count')
    expected = report['duration_seconds']
    check(abs(float(v['duration']) - expected) <= 1 / report['fps'], 'wrong video duration')
    check(abs(float(a['duration']) - expected) <= .05, 'audio duration differs by more than 50 ms')
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-xerror', '-i', str(path.resolve()),
                    '-map', '0:v:0', '-map', '0:a:0', '-f', 'null', '-'], check=True)
    return {'bytes': size, 'width': v['width'], 'height': v['height'], 'audio_hz': int(a['sample_rate']),
            'audio_channels': a['channels'], 'decoded_frames': int(v['nb_read_frames'])}


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('episode', type=Path)
    p.add_argument('--out', type=Path, required=True)
    p.add_argument('--video', type=Path)
    p.add_argument('--max-bytes', type=int)
    args = p.parse_args(argv)
    try:
        check(args.max_bytes is None or args.max_bytes > 0 and args.video is not None,
              '--max-bytes requires a positive count and --video')
        ep = json.loads(args.episode.read_text(encoding='utf-8'))
        report = validate(ep)
        if args.video is not None:
            report['export'] = probe(args.video, report, args.max_bytes)
        args.out.mkdir(parents=True, exist_ok=True)
        (args.out / 'captions.vtt').write_text(caption_text(ep), encoding='utf-8')
        (args.out / 'report.json').write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')
    except (ValueError, ZeroDivisionError, OSError, KeyError, subprocess.SubprocessError) as exc:
        print(f'episode QA: {exc}', file=sys.stderr)
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
