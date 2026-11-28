import copy
import json
from pathlib import Path
import unittest

import episode


class TestEpisode(unittest.TestCase):
    def setUp(self):
        self.sheet = json.loads(Path(__file__).with_name('episode.template.json').read_text())

    def test_example(self):
        report = episode.validate(self.sheet)
        self.assertEqual((report['duration_frames'], report['cue_count'], report['shot_count']), (384, 3, 5))
        self.assertEqual(report['education_share_of_story'], 2 / 3)
        self.assertIn('00:00:02.292 --> 00:00:05.083', episode.caption_text(self.sheet))

    def test_rejects_wrong_speaker(self):
        self.sheet['shots'][1]['speaker'] = 'Student'
        with self.assertRaisesRegex(ValueError, 'do not cover'):
            episode.validate(self.sheet)

    def test_requires_exception_reason(self):
        del self.sheet['shots'][2]['reason']
        with self.assertRaisesRegex(ValueError, 'exception needs'):
            episode.validate(self.sheet)

    def test_rejects_gaps(self):
        self.sheet['shots'][2]['start'] += 1
        with self.assertRaisesRegex(ValueError, 'expected cut'):
            episode.validate(self.sheet)

    def test_rejects_overlaps_and_duplicates(self):
        bad = copy.deepcopy(self.sheet)
        bad['cues'][1]['start'] = 100
        with self.assertRaisesRegex(ValueError, 'overlap'):
            episode.validate(bad)
        self.sheet['cues'][1]['id'] = self.sheet['cues'][0]['id']
        with self.assertRaisesRegex(ValueError, 'duplicate cue ID'):
            episode.validate(self.sheet)

    def test_cue_spanning_cut_still_checks_both_shots(self):
        self.sheet['cues'][0]['end'] = 130
        episode.validate(self.sheet)
        self.sheet['shots'][2]['framing'] = 'silent'
        with self.assertRaisesRegex(ValueError, 'frames from 122'):
            episode.validate(self.sheet)

    def test_captions_escape_markup(self):
        self.sheet['cues'][0]['text'] = 'a < b & b > a'
        self.assertIn('a &lt; b &amp; b &gt; a', episode.caption_text(self.sheet))
