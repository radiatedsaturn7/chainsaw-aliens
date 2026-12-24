"""Narrow installed Cait assets after verifying the independent Castle archive."""
import hashlib,json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[3]
BACKUP=ROOT.parent/'temp/cait-castle/backups/chainsaw-character-separation-20261216'
manifest=json.loads((BACKUP/'manifest.json').read_text())
STUDIO=Path('src/ui/characterStudio')
def verified(relative):
    p=ROOT/relative; copy=BACKUP/relative
    assert hashlib.sha256(copy.read_bytes()).hexdigest()==manifest[str(relative)]['sha256'],str(relative)
    assert p.read_bytes()==copy.read_bytes(),f'Source changed since backup: {relative}'
    return p
source=STUDIO/'assets/character.json'
p=verified(source);data=json.loads(p.read_text())
removed_prefixes={'Winter','Soccer','Julia','Gaby','Reporter','Shearling','Cowgirl','Nevan','Cheer','Reporter2','Hitomi','Summer','Kasumi','Yoga','Nightgown','Night2','Night3','Floral','Ivory'}
removed=[m for m in data['meshes'] if m['name'].split('_')[0] in removed_prefixes]
data['meshes']=[m for m in data['meshes'] if m not in removed]
unused_materials={m['material'] for m in removed}-{m['material'] for m in data['meshes']}
p.write_text(json.dumps(data,separators=(',',':'))+'\n')
for relative in [STUDIO/'presets/cait.json',STUDIO/'benchmark/candidate.json']:
    p=verified(relative);d=json.loads(p.read_text());d['wardrobe']=['classic','casual'];d['outfit']='classic'
    for key in ['outfitLabels','outfitMaterialOverrides']:
        if key in d:d[key]={k:v for k,v in d[key].items() if k in d['wardrobe']}
    for key in ['materialOverrides','materialTemplates','surfaceMaterials']:
        if key in d:d[key]={k:v for k,v in d[key].items() if k not in unused_materials}
    d.pop('casualTwo',None)
    if 'garmentAssets' in d:d['garmentAssets']=[a for a in d['garmentAssets'] if a['outfit'] in d['wardrobe']]
    p.write_text(json.dumps(d,indent=2)+'\n')
# The winter export has a complete independent copy in Castle.
verified(STUDIO/'benchmark/cait-winter.glb').unlink()
# These tests belong to the archived wardrobe, alongside its complete sources.
for name in ['ReferenceWardrobes','SoccerOutfit','GabyOutfit','WinterOutfit','JuliaOutfit','ReporterOutfit','DressCoverage']:
    verified(Path('tests/unit/character'+name+'.test.js')).unlink()
report={'archive':str(BACKUP),'keptOutfits':['classic','casual'],'removedMeshCount':len(removed),'remainingMeshCount':len(data['meshes']),'removedPrefixes':sorted(removed_prefixes),'animations':'Movement, posing and all ten dialogue clips retained: dialogue clips are consumed by Chainsaw Aliens cinematics; Castle-specific poses remain in Castle game.js.'}
(ROOT/'tools/character/archive-castle/result.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report))
