"""Assemble reproducible experiment evidence; never infer visual acceptance from tests."""
from pathlib import Path
import json,html
r=Path('artifacts/fidelity-calibration');final=r/'final'
experiments=[
 ['A','Baseline','baseline','Recoverable preset, native GLB and production GLB; matched comparison pose.'],
 ['B1','Face atlas allocation','B-allocation-1024','1024 retained. 2048 did not deliver a useful dialogue-distance improvement.'],
 ['B2','Regional pigmentation / lips','B2-lips-refined','First masks produced an incorrect lower-lip boundary; refined again in final.'],
 ['C','Specular only','C-response','Small effect. Renderer settings alone do not repair likeness.'],
 ['D1','Mouth and nose geometry','D-geometry','Rejected: larger dark mouth opening and worse nasal transition.'],
 ['D2','Lip contact','D2-contact','Rejected: moved upper vermilion edge rather than lower contact.'],
 ['D3','Localized lower lip','D3-contact','Retained conservative 2.2 mm adjustment; mouth closure remains imperfect.'],
 ['E','Procedural cluster atlas','E-verified','Rejected: regular stripes and transparency gaps. Earlier E-hair-atlas images used cached code and are invalid comparisons.'],
 ['F','Hair curvature geometry','F-hair-geometry','Rejected: little visible benefit. Baseline hair geometry retained.'],
 ['G','Combined authored candidate','final','Retains 1024 face atlas, corrected lip masks, shallow iris normal detail and AI-authored strand atlas; not final likeness acceptance.']]
report={
 'status':'review candidate; visual acceptance remains incomplete',
 'preserved':'Body/clothing geometry and lighting presets unchanged. Exact exported non-head comparison and animation results are linked separately.',
 'demonstratedFindings':[
 'Opt-in sharing of normalized hair atlas UVs reduces production texture memory from 236 MiB in the unshared candidate to 172 MiB (previous baseline 182.7 MiB). Triangles are unchanged; 29 production material groups versus 30 baseline.',
 'Wrong glTF skin skeleton root was a real interoperability defect: first alphabetic joint breast_L was used instead of a common ancestor. Repaired metadata without reordering joints or changing inverse binds.',
 'Corrected Cait GLB retains the same facial and broad hair-surface deficiencies in Babylon and Three.js. Asset authorship is the primary demonstrated limitation, not solely lighting.',
 'A CC-BY-3.0 Lee Perry-Smith head scan retains substantially stronger facial form in both renderers. This tests skin and head shading only; it is not a complete comparable game character.',
 'Dedicated 2048 facial maps were not visibly useful over 1024 at dialogue distance. Resolution increase rejected.',
 'Anisotropic shading produced bright faceted crown patches, confirmed by disabling normal maps, specular and anisotropy separately. Fixed ignored anisotropy override and disabled it for this candidate; directional tangent-flow shading remains unresolved.',
 'Lip pigment coordinates were misaligned with the actual vermilion. Correcting them improves separation of upper and lower lip pigmentation.',
 'Authored strand patterns avoid the regular procedural stripes, but do not remove the large geometric lock boundaries.'],
 'unresolved':[
 'Cait likeness is still insufficient, particularly nose underside, mouth closure and cheek/jaw character.',
 'Hair still shows broad ribbon surfaces and mechanically segmented crown flow. A strand atlas cannot correct the underlying lock topology and direction.',
 'Eye radial detail improves close-up inspection; convincing corneal depth and dialogue-distance improvement are not established.',
 'Texture and transparency costs remain high; this pass has not established a production mobile rendering budget.',
 'Full licensed game-character benchmark and Blender Eevee/Cycles comparison were not completed; Babylon is the independent renderer available here.',
 'Current primary portrait is only 355x500 locally. No claim of high-resolution landmark measurement.',
 'Software llvmpipe measurements are diagnostic, not proof of desktop/mobile performance budgets.',
 'No exhaustive posed collision test or measured GPU skinning-only timing.'],
 'nextExperiment':'With the current materials fixed, separately replace the nasal underside transition and neutral mouth contact using reference-aligned front/profile gray views. For hair, test continuous crown-to-nape flow with fewer overlapping shell boundaries before adding further texture detail.',
 'experiments':experiments,
 'benchmarkLicense':json.loads((r/'benchmark/provenance.json').read_text()),
 'hairAtlas':'AI-authored eight-family RGBA atlas, generated independently; no Fallout texture extraction. Embedded in the preset. Normal and roughness maps are derived from its strand pattern.',
 'measurementLimits':'UV area sums include overlaps; texel density is RMS. Shader sampling inferred from bound physical material maps. Texture memory estimates RGBA+mips only. Engine exposure/BRDF equivalence is approximate.'}
for name,file in [('complexity','complexity.json'),('preservation','preservation-export.json'),('performance','performance.json'),('textures','texture-inventory.json'),('exportTextures','export-texture-inventory.json')]:
 if (final/file).exists():report[name]=json.loads((final/file).read_text())
(final/'report.json').write_text(json.dumps(report,indent=2)+'\n')
style='body{font:16px system-ui;background:#171a1d;color:#eee;margin:30px}h1{font-size:27px}p{max-width:1000px;line-height:1.5}a{color:#9cceff}.row{display:flex;gap:12px;margin:20px 0;align-items:start}.row figure{margin:0;flex:1;min-width:0}img{width:100%;background:#242a2d}figcaption{padding:8px;font-size:14px}table{border-collapse:collapse}td,th{padding:10px;border:1px solid #555;text-align:left} .reference img{height:400px;object-fit:contain}'
def img(path,label):return '<figure><img src="'+path+'"><figcaption>'+html.escape(label)+'</figcaption></figure>'
s='<html><meta charset="utf-8"><title>Cait fidelity calibration review</title><style>'+style+'</style><body><h1>Cait fidelity calibration — review candidate</h1><p>Actual rendered experiments. Visual acceptance is incomplete: nasal underside, mouth closure, likeness and broad hair surfaces remain unresolved. Body, clothing and lighting were preserved. Not an AAA-completion claim.</p><p><a href="final/report.json">Technical report</a> · <a href="final/preset.json">Preset</a> · <a href="final/cait-native.glb">Native GLB</a> · <a href="final/cait-production.glb">Production GLB</a> · <a href="final/texture-inventory.json">Live texture inventory</a> · <a href="final/export-texture-inventory.json">Export inventory</a></p>'
s+='<div class="row reference">'+img('../../src/ui/characterStudio/references/cait-warm-portrait.jpg','Original Fallout 4 portrait — comparison reference, not production asset')+img('baseline/threeQuarter-final-neutral.png','Previous candidate; camera not an exact reference match')+img('final/threeQuarter-final-neutral.png','Revised candidate, same comparison camera')+'</div>'
for v,m,l in [('gameplay','final','neutral'),('dialogue','final','neutral'),('portrait','final','neutral'),('portrait','clay','neutral'),('portrait','albedo','neutral'),('portrait','roughness','neutral'),('eyes','final','neutral'),('hair','final','neutral'),('profile','final','neutral'),('portrait','final','warm'),('portrait','final','cool')]:
 f=f'{v}-{m}-{l}.png';s+='<h2>'+html.escape(f.removesuffix('.png'))+'</h2><div class="row">'+img('baseline/'+f,'Previous')+img('final/'+f,'Revised')+'</div>'
s+='<h2>Independent renderer evidence</h2><p>Same nominal direct lights and camera, no environment illumination or shadows in these diagnostic views. BRDF/tone-mapping differences remain. Licensed head scan tests skin response only, not eyes/hair/full-character complexity.</p>'
for name in ['cait','lee-perry-smith']:
 s+='<div class="row">'+img('benchmark/'+name+'-designer.png',name+' / Three.js')+img('benchmark/'+name+'-babylon.png',name+' / Babylon.js')+'</div>'
if (final/'independent/cait-babylon.png').exists():s+='<div class="row">'+img('final/independent/cait-designer.png','Revised GLB / Three.js')+img('final/independent/cait-babylon.png','Revised GLB / Babylon.js')+'</div>'
s+='<h2>Surface diagnostics</h2><div class="row">'+img('final/portrait-no-normal-neutral.png','Normal maps disabled')+img('final/portrait-normal-map-neutral.png','Normal map inspection')+img('final/portrait-wire-neutral.png','Wireframe')+'</div>'
s+='<h2>Controlled experiments</h2><table><tr><th>ID</th><th>Experiment</th><th>Decision / evidence</th></tr>'
for code,name,path,result in experiments:s+='<tr><td>'+code+'</td><td>'+html.escape(name)+'</td><td>'+html.escape(result)+'</td></tr>'
s+='</table><h2>Original reference collection</h2>'
for group in [list(json.loads((r/'reference-manifest.json').read_text()))[i:i+4] for i in range(0,14,4)]:s+='<div class="row reference">'+''.join(img('../../src/ui/characterStudio/references/'+f,f) for f in group)+'</div>'
s+='<h2>Remaining limitations</h2><ul>'+''.join('<li>'+html.escape(x)+'</li>' for x in report['unresolved'])+'</ul><p>Benchmark attribution: Infinite head scan, Lee Perry-Smith, CC-BY-3.0. <a href="benchmark/Infinite-Scan_License.txt">License</a>. Hair atlas independently AI-authored.</p></body></html>'
(r/'index.html').write_text(s)
print(r/'index.html')
