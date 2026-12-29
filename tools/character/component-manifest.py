"""Refresh component recipes and dependency fingerprints after a reviewed export."""
from pathlib import Path
from hashlib import sha256
import json,subprocess
root=Path(__file__).resolve().parents[2]/'src/ui/characterStudio'
preset=json.loads((root/'benchmark/candidate.json').read_text())
path=root/'benchmark/component-versions.json'
manifest=json.loads(path.read_text())
digest=lambda v:sha256(json.dumps(v,sort_keys=True,separators=(',',':')).encode()).hexdigest()
filehash=lambda p:sha256((root/p).read_bytes()).hexdigest()
extra={'export':['gltf-skeleton-root.js','vertex-color-export.js','../../model3d/ModelGLTF.js','../../model3d/ModelRender.js','../../model3d/ModelDocument.js','../../model3d/AutomotiveMaterials.js'],'hair':['hair-crown-sweeps.js','hair-coverage-ribbons.js','hair-cluster-atlas.js','surface-maps.js','detail-budget.js','surface-fitting.js','hair-volume.js','hair-outer-layer.js','hair-clusters.js'],'face':['face-appearance.js','facial-pose.js','eyelid-makeup.js','face-atlas.js','face-material.js','iris-material.js'],'garments':['compression-folds.js','surface-maps.js','detail-budget.js','fabric-waistband.js','garment-stitches.js','fabric-sections.js','garment-binding.js','garment-pockets.js','garment-subdivision.js','garment-thickness.js','surface-fitting.js','garment-hem.js','work-cloth.js'],'accessories':['waist-band.js','garment-attachment.js','garment-thickness.js']}
extra['face'].append('texture-registration.js')
extra['animation']=['dialogue-animation.js','animations/dialogue-library.json']
extra['lighting']=['character-shadows.js','environment-intensity.js','../../model3d/ModelRender.js']
extra['inspection']=['surface-diagnostics.js','reference-comparison.js','reference-pose.js']
manifest['components'].setdefault('inspection',{'recipe':{'referenceFit':None},'dependencies':[]})
manifest['components'].setdefault('lighting',{'recipe':{'lighting':None},'dependencies':['lighting.js']})
manifest['components'].setdefault('animation',{'recipe':{'idlePose':None},'dependencies':['idle-pose.js','model.js']})
manifest['components'].setdefault('export',{'recipe':{'exportProfiles':None},'dependencies':['engine-export.js','material-export.js','glb-compact.js']})
for name,component in manifest['components'].items():
 keys=list(component['recipe'])
 if name=='garments':keys+=['geometryQuality','textureQuality','batchMaterials','surfaceMaterials']
 if name=='face':keys+=['makeup','facialPose','faceAtlas','iris','materialOverrides.face','textureRegistration.face']
 if name=='hair':keys+=['surfaceMaterials.hairstrands','materialOverrides.hairstrands']
 if name=='body':keys+=['localSculpts']
 if name=='accessories':keys+=['waistBand']
 recipe={}
 for key in keys:
  value=preset
  for part in key.split('.'):value=value.get(part) if isinstance(value,dict) else None
  recipe[key]=value
 deps={p:filehash(p) for p in sorted(set(component['dependencies'])|set(extra.get(name,[]))) if (root/p).exists()}
 component.update(recipe=recipe,recipeHash=digest(recipe),dependencies=deps,version=digest({'recipe':recipe,'dependencies':deps})[:16])
 component.pop('meshHashes',None)
manifest.update(sourceRevision=subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip(),workingTreeModified=True,preset='benchmark/candidate.json',mesh='assets/character.json',sourceMeshSHA256=filehash('assets/character.json'),export='benchmark/cait-benchmark-chainsaw.glb',exportSHA256=filehash('benchmark/cait-benchmark-chainsaw.glb'),sharedSourceProfileHash=digest(preset['profile']),sharedRuntime={p:filehash(p) for p in ['model.js','character-definition.js','surface-sculpt.js','sculpt-controls.js','designer-fields.json']},sharedSourceProfileNote='Component recipes share anatomy and runtime dependencies. Restore matching dependency files from the source checkpoint for exact rollback.',meshHashScope='The export hash covers the complete compiled model. Individual raw-part hashes are not recorded here.')
path.write_text(json.dumps(manifest,indent=2)+'\n')
print('Component recipes and dependencies refreshed')
