"""Re-import Region 1's Thompson road course from its reviewed OSM snapshot.
The public venue map identifies the main-straight grid area, not a surveyed line.
Retain saved terrain, conditions, textures, scenery and sampled road elevations.
"""
import json, math, sys, subprocess
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import race_track_import as track
from audit_race_lines import read, write, distances, shift_calls, signature
from repair_circuit_spurs import project, reversals

ROOT = Path('data/server-storage/files')
NAME = 'Thompson Speedway — 1.7-mile road course'
REFERENCE = 'https://www.thompsonspeedway.com/about-thompson/'


def rebuild(race):
    source = race['source']; origin = source['origin']
    assert abs(origin['lat'] - 41.98) < .01 and abs(origin['lon'] + 71.825) < .01
    ways = read(Path(source['sourceSnapshot']))
    review = read(Path('tools/campaigns/circuit_route_overrides.json'))['H01-S05']
    track.apply_reviewed_way_directions(ways, review)
    layout = next(l for l in track.extract_layouts(ways, (origin['lat'], origin['lon']), max_layouts=256, max_cycles=512)
                  if l['name'] == review['name'] and abs(l['lengthM'] - review['lengthM']) < 1)
    assert not track.layout_review_issues(layout)
    road = race['road']; old_nodes = road['nodes']; old_segments = road['segments']
    fresh = track.build({**layout, 'place': origin, 'open': False}, width=road['width'],
                        use_elevation=False, max_segment_length_m=20, max_control_points=2000)['race']['road']
    for p in fresh['nodes']:
        _, i, t, _ = project(old_nodes, p)
        p['elevation'] = old_nodes[i]['elevation'] * (1-t) + old_nodes[i+1]['elevation'] * t
    for i, s in enumerate(fresh['segments']):
        _, j, _, _ = project(old_nodes, fresh['nodes'][i])
        fresh['segments'][i] = {**old_segments[j], **{k: s[k] for k in ('length', 'curve', 'roadWidthM', 'surface')},
                                'elevation': fresh['nodes'][i+1]['elevation']}
    # OSM point on the middle of the main straight, approximately at the S
    # on the published venue map. Do not claim centimetre-accurate timing GPS.
    lat, lon = 41.9796942, -71.827092
    target = {'x': math.radians(lon-origin['lon'])*6371008.8*math.cos(math.radians(origin['lat'])),
              'y': -math.radians(lat-origin['lat'])*6371008.8}
    ring = fresh['nodes'][:-1]
    index = min(range(len(ring)), key=lambda i: math.hypot(ring[i]['x']-target['x'], ring[i]['y']-target['y']))
    road['nodes'] = ring[index:] + ring[:index] + [dict(ring[index])]
    road['segments'] = fresh['segments'][index:] + fresh['segments'][:index]
    for i, p in enumerate(road['nodes']):
        p.pop('role', None); p.pop('locked', None)
        if i == 0: p.update(role='start', locked=True)
        elif i == len(road['nodes'])-1: p['role'] = 'finish'
    offset = project(old_nodes, road['nodes'][0])[3]
    shift_calls(race, offset, distances(old_nodes)[-1], True)
    for key in ('scenery', 'decals', 'hazards'):
        for obj in race.get(key, []):
            if 'x' not in obj or ('z' not in obj and 'y' not in obj): continue
            distance = project(road['nodes'], {'x': obj['x'], 'y': obj.get('z', obj.get('y'))})[3]
            for field in ('trackDistance', 'distance', 'at'):
                if isinstance(obj.get(field), (int, float)): obj[field] = distance
    source['mappedLengthM'] = distances(road['nodes'])[-1]
    source['linePlacement'] = {'method': 'existing-road-straight-v2', 'geometrySignature': signature(road['nodes']),
        'surveyedStartLine': False, 'reference': REFERENCE, 'reason': 'Main-straight grid area from official venue map; approximate timing-line position.'}
    source['thompsonReimport'] = {'version': 1, 'verifiedDate': '2026-11-24', 'reference': REFERENCE,
        'maxSegmentLengthM': 20, 'lengthM': source['mappedLengthM'], 'osmWayIds': source['osmWayIds'],
        'elevationMethod': 'Retained/interpolated saved DEM road elevations; no new survey.',
        'sourceCheck': 'Fresh OSM API map matches all saved raceway geometries.'}
    assert not reversals(road['nodes'], 120)
    return source['thompsonReimport']


if __name__ == '__main__':
    path = ROOT / read(ROOT/'manifest.json')['folders']['races'][NAME]
    doc = read(path)
    print(json.dumps(rebuild(doc['race']), indent=2))
    write(path, doc)
    subprocess.run(['node', 'tools/campaigns/clear_thompson_scenery.mjs'], check=True)
