from pathlib import Path
import html
root=Path('artifacts/volume-pass')
views=['front','rear','side','threeQuarter','face','faceThreeQuarter','profile','eyes','crown','hairRear','hairSide','torsoElevated','torsoRearElevated','armholeLeft','armholeRight','shoulders','corset','corsetSide','belt','beltSide','beltRear','trousers','trousersRear','pockets','patchDetail','knees','boots','bodyCorsetGray','grayGarments','isolatedHair']
rows=[]
for name in views:
 if (root/'final'/f'{name}.png').exists():
  rows.append(f'<section><h2>{html.escape(name)}</h2><div class="pair"><figure><img loading="lazy" src="baseline/{name}.png"><figcaption>Before</figcaption></figure><figure><img loading="lazy" src="final/{name}.png"><figcaption>After</figcaption></figure></div></section>')
for name in ['hairMassFront','hairMassSide','hairMassRear','hairMassCrown','rootScalp','attachments','clearance']:
 if (root/'final'/f'{name}.png').exists():rows.append(f'<section><h2>{name}</h2><img loading="lazy" src="final/{name}.png"></section>')
(root/'index.html').write_text('''<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Cait volume and assembly comparisons</title>
<style>body{background:#20272d;color:#e6e9eb;font:16px system-ui;max-width:1400px;margin:auto;padding:18px}a{color:#9ed3ff}.pair{display:flex;gap:12px}figure{flex:1;margin:0;min-width:0}img{width:100%;max-width:900px}h2{font-size:20px}section{margin:35px 0}figcaption{padding:8px}@media(max-width:650px){.pair{gap:4px}body{padding:8px}}</style>
<h1>Cait: volume and assembly iteration</h1><p>Actual renderer captures. Paired views share cameras, neutral pose and lighting. Hair mass diagnostic views hide secondary cards and flyaways.</p>
<p><a href="/src/ui/characterStudio/designer.html">Open designer</a> · <a href="final/preset.json">Saved preset</a> · <a href="final/cait-native.glb">Native GLB</a> · <a href="/tools/character/export-viewer.html?file=/artifacts/volume-pass/final/cait-native.glb">Independent viewer</a> · <a href="/docs/character-volume-pass/README.md">Technical report</a></p>
'''+''.join(rows))
print(f'{len(rows)} comparison/diagnostic sections')
