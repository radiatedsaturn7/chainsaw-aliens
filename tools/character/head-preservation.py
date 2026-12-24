from pathlib import Path
import json,sys
root=Path('artifacts/head-likeness');before=json.loads((root/'baseline/preset.json').read_text());after=json.loads(Path(sys.argv[1]).read_text())
allowed={'name','description','notes','appearance','makeup','brows','iris','hairstyle','hairAtlas','localSculpts','surfaceReconstruction','surfaceRibbons','referenceFit','materialOverrides'}
changed=[k for k in before.keys()|after.keys() if before.get(k)!=after.get(k)]
errors=[f'Unrelated preset field changed: {k}' for k in changed if k not in allowed]
for k in before.get('materialOverrides',{}).keys()|after.get('materialOverrides',{}).keys():
 if k not in {'skin','eyes','cornea','tear','brows','hairbase','hairstrands','hair'} and before.get('materialOverrides',{}).get(k)!=after.get('materialOverrides',{}).get(k):errors.append('Unrelated material changed: '+k)
old={s.get('controlId') or s.get('name'):s for s in before['localSculpts']}
for s in after['localSculpts']:
 if old.get(s.get('controlId') or s.get('name'))==s:continue
 radius=s['radius'] if isinstance(s['radius'],list) else [s['radius']]*3
 if s['center'][1]-radius[1]<1.365:errors.append('Sculpt extends below neck: '+s.get('name','unnamed'))
 if s.get('affectSkeleton'):errors.append('Sculpt changes skeleton: '+s.get('name','unnamed'))
report={'candidate':sys.argv[1],'changedPresetFields':changed,'unchangedBodyWardrobeAnimationAndExportSettings':not errors,'errors':errors,'limitation':'Configuration audit only. Generated mesh, skin weights, animation and GLB roundtrip require separate verification.'}
(root/'preservation-config.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2));sys.exit(bool(errors))
