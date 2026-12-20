"""Copy RTG-001's exterior HUD to saved cars without changing other car data.

Run with --apply to update documents, or without arguments to audit coverage.
"""
import argparse
import base64
import copy
import gzip
import json
from pathlib import Path
import time

ROOT = Path(__file__).resolve().parents[2] / 'data/server-storage/files'


def read(path):
    wrapper = json.loads(path.read_text())
    data = json.loads(gzip.decompress(base64.b64decode(wrapper['data']))) if wrapper.get('__chainsawStorage') else wrapper
    return data, wrapper


def write(path, data, wrapper):
    if wrapper.get('__chainsawStorage'):
        result = {**wrapper, 'data': base64.b64encode(gzip.compress(json.dumps(data, separators=(',', ':'), ensure_ascii=False).encode(), compresslevel=9, mtime=0)).decode()}
    else:
        result = data
    compact = '\n' not in path.read_text().strip()
    path.write_text(json.dumps(result, indent=None if compact else 2, separators=(',', ':') if compact else None, ensure_ascii=False) + '\n')


def without_exterior(data):
    result = copy.deepcopy(data)
    result.pop('savedAt', None)
    car = result.get('car', result)
    art = car.get('art', {})
    gauges = art.get('gauges', {})
    gauges.pop('exterior', None)
    if not gauges:
        art.pop('gauges', None)
    if not art:
        car.pop('art', None)
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--apply', action='store_true')
    args = parser.parse_args()
    manifest = json.loads((ROOT / 'manifest.json').read_text())
    source, _ = read(ROOT / manifest['folders']['cars']['RTG-001'])
    standard = source['car']['art']['gauges']['exterior']
    assert standard['enabled'] and standard['widgets'], 'Reference HUD must be enabled and populated'
    # Check dependencies before applying the layout to any car.
    def check_refs(value):
        if isinstance(value, dict):
            for key, child in value.items():
                if (key == 'artRef' or key.endswith('ArtRef')) and child:
                    assert child in manifest['folders']['art'], f'Missing gauge graphic: {child}'
                    assert (ROOT / manifest['folders']['art'][child]).is_file(), child
                check_refs(child)
        elif isinstance(value, list):
            for child in value:
                check_refs(child)
    check_refs(standard)
    changed = []
    stamp = int(time.time() * 1000)
    for name, relative in manifest['folders']['cars'].items():
        path = ROOT / relative
        data, wrapper = read(path)
        car = data.get('car', data)
        if car.get('art', {}).get('gauges', {}).get('exterior') == standard:
            continue
        changed.append(name)
        if not args.apply:
            continue
        before = without_exterior(data)
        car.setdefault('art', {}).setdefault('gauges', {})['exterior'] = copy.deepcopy(standard)
        data['savedAt'] = stamp
        assert without_exterior(data) == before, name
        write(path, data, wrapper)
        saved, _ = read(path)
        assert without_exterior(saved) == before, f'Unrelated data changed: {name}'
        assert saved.get('car', saved)['art']['gauges']['exterior'] == standard, name
        metadata_path = path.with_name('metadata.json')
        if metadata_path.exists():
            metadata = json.loads(metadata_path.read_text())
            metadata['savedAt'] = stamp
            write(metadata_path, metadata, metadata)
    print(json.dumps({'cars': len(manifest['folders']['cars']), 'widgetsPerCar': len(standard['widgets']), 'updated' if args.apply else 'needsUpdate': len(changed), 'names': changed}, indent=2))


if __name__ == '__main__':
    main()
