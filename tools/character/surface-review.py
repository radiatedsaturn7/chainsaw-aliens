"""Review actual before/after captures; never synthesize a missing baseline."""
import json,os
from pathlib import Path
root=Path(os.environ.get('CHARACTER_CAPTURE_ROOT','artifacts/surface-fitting'))
views=json.loads((root/'baseline/cameras.json').read_text())
paired=[v for v in list(views)+['isolatedCards','beltContactSide'] if (root/'baseline'/f'{v}.png').exists()]
options=''.join(f'<option value="{v}">{v}</option>' for v in paired)
(root/'index.html').write_text('''<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Surface construction comparisons</title>
<style>body{margin:20px;background:#20272c;color:#ecede9;font:16px system-ui}a{color:#acd8ff}select,button{padding:10px;font:inherit}main{display:grid;grid-template-columns:1fr 1fr;gap:12px;max-width:1600px}img{width:100%;height:auto}figure{margin:0}figcaption{padding:12px 0}nav{display:flex;flex-wrap:wrap;gap:16px;margin:16px 0}@media(max-width:600px){body{margin:8px}}</style>
<h1>Construction and fidelity comparison</h1><p>Actual WebGL captures with identical cameras, lighting and neutral evaluation pose. The baseline is preserved separately; all accepted changes are serialized in the preset.</p>
<label>View <select id="view">'''+options+'''</select></label><main><figure><figcaption>Saved baseline</figcaption><img id="before" src="baseline/front.png"></figure><figure><figcaption>Current fitted preset</figcaption><img id="after" src="final/front.png"></figure></main>
<nav><a href="final/preset.json">Preset</a><a href="final/cait-native.glb">Native GLB</a><a href="../../src/ui/characterStudio/benchmark/cait-benchmark-chainsaw.glb">Engine GLB</a><a href="../../tools/character/export-viewer.html">Independent export viewer</a><a href="final/mesh-integrity.json">Mesh checks</a><a href="final/belt-pose-contact.json">Animated belt contact</a><a href="final/upper-garment-pose-contact.json">Animated armhole contact</a><a href="final/export-verification.json">Export provenance</a><a href="final/attachments.png">Attachment curves</a><a href="../../docs/character-fidelity-pass/README.md">Technical report</a></nav>
<p>Clearance: red = negative oriented nearest-surface distance below −0.8 mm; green = contact/clearance through 12 mm; blue = separation above 12 mm. This diagnostic is an approximation in the rest mesh, not a proof of collision-free cloth motion. Baseline diagnostic captures use the archived generator with inspection-only additions.</p>
<script>view.value='front';view.onchange=()=>{before.src='baseline/'+view.value+'.png';after.src='final/'+view.value+'.png';};</script>''')
page=root/'index.html'
page.write_text(page.read_text().replace('../../tools/character/export-viewer.html\"', '../../tools/character/export-viewer.html?file=/'+root.as_posix()+'/final/cait-native.glb\"'))
print(page)
