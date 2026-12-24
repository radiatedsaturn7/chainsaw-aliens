"""Preserve independent, hash-verified character sources before game separation."""
import hashlib, json, shutil
from pathlib import Path
ROOT = Path(__file__).resolve().parents[3]
CASTLE = ROOT.parent / 'temp/cait-castle'
DEST = CASTLE / 'backups/chainsaw-character-separation-20261216'
def digest(p):
    h = hashlib.sha256()
    with p.open('rb') as f:
        for block in iter(lambda: f.read(1024*1024), b''): h.update(block)
    return h.hexdigest()
def main():
    DEST.mkdir(parents=True, exist_ok=True)
    manifest = {}
    sources = [ROOT/'src/ui/characterStudio', ROOT/'tools/character', CASTLE/'assets']
    for source in sources:
        prefix = Path('castle-assets') if source == CASTLE/'assets' else source.relative_to(ROOT)
        for p in sorted(source.rglob('*')):
            if not p.is_file(): continue
            relative = prefix / p.relative_to(source)
            target = DEST / relative
            target.parent.mkdir(parents=True, exist_ok=True)
            expected = digest(p)
            if target.exists():
                assert digest(target) == expected, f'Existing backup differs: {relative}'
            else: shutil.copy2(p, target)
            assert not target.is_symlink() and digest(target) == expected, str(relative)
            manifest[str(relative)] = {'sha256': expected, 'bytes': p.stat().st_size}
    for name in ['game.js', 'combat.js', 'core.js', 'README.md', 'package.json']:
        p = CASTLE/name
        if p.exists():
            target = DEST/'castle-game'/name
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(p, target)
            assert digest(target) == digest(p)
            manifest[str(target.relative_to(DEST))] = {'sha256': digest(p), 'bytes': p.stat().st_size}
    (DEST/'manifest.json').write_text(json.dumps(manifest, indent=2)+'\n')
    (DEST/'RESTORE.txt').write_text('Full pre-separation character studio and authoring tools are in src/ and tools/. Copy these back into chainsaw-aliens to restore. castle-assets/ contains independent copies, including resolved symlink targets. castle-game/ preserves Castle gameplay animation code. Verify files using manifest.json SHA-256 hashes.\n')
    # Disconnect Castle's fallback from the model that Chainsaw Aliens owns.
    link = CASTLE/'assets/cait.glb'
    if link.is_symlink():
        temporary = link.with_name('cait-independent.glb')
        shutil.copy2(DEST/'castle-assets/cait.glb', temporary)
        assert digest(temporary) == manifest['castle-assets/cait.glb']['sha256']
        temporary.replace(link)
    print(json.dumps({'backup': str(DEST), 'verified_files': len(manifest), 'bytes': sum(x['bytes'] for x in manifest.values())}))
if __name__ == '__main__': main()
