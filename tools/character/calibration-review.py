"""Build a local comparison page from actual standardized renderer captures."""
import json
from pathlib import Path
root=Path('artifacts/character-calibration')
views=json.loads((root/'baseline/cameras.json').read_text())
labels={'threeQuarter':'Three-quarter body','faceThreeQuarter':'Three-quarter face','hairRear':'Rear hair','corsetSide':'Side corset','beltRear':'Rear belt','trousersRear':'Rear trousers'}
options=''.join(f'<option value="{v}">{labels.get(v,v.title())}</option>' for v in views)
(root/'index.html').write_text('''<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Character calibration comparisons</title>
<style>body{margin:24px;background:#20272c;color:#ecede9;font:16px system-ui}a{color:#acd8ff}select{padding:10px;font:inherit}main{display:grid;grid-template-columns:1fr 1fr;gap:12px;max-width:1500px}img{width:100%;height:auto}figure{margin:0}figcaption{padding:12px 0}@media(max-width:600px){body{margin:10px}}</style>
<h1>Character calibration comparisons</h1><p>Actual WebGL renders • identical camera, lighting and neutral pose • benchmark remains below reference fidelity.</p>
<label>View <select id="view">'''+options+'''</select></label><main><figure><figcaption>Recoverable baseline</figcaption><img id="before" src="baseline/front.png"></figure><figure><figcaption>Current calibrated preset</figcaption><img id="after" src="final/front.png"></figure></main>
<p><a href="final/reference-overlay.png">Reference-aligned face overlay</a> · <a href="final/reference-measurements.json">Landmark measurements</a> · <a href="../../docs/character-calibration/README.md">Review and remaining limitations</a> · <a href="final/preset.json">Reproducible preset</a></p>
<script>view.onchange=()=>{before.src='baseline/'+view.value+'.png';after.src='final/'+view.value+'.png';};</script>''')
print(root/'index.html')
