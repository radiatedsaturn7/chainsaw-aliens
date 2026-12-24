from pathlib import Path
root=Path('artifacts/likeness-pass')
views=['idle','front','rear','side','leftSide','face','faceThreeQuarter','crown','hairRear','belt','corsetSide','trousers','trousersRear','casual-shirt','casual-shirtWave','casual-shirtWalk','casual-idle']
rows=[]
for name in views:
 if not (root/'final'/f'{name}.png').exists():continue
 images=[]
 if name in ['front','rear','side','trousersRear']:
  images.append(('Locked jeans baseline',f'baseline/casual-{name}.png'))
 if (root/'baseline'/f'{name}.png').exists():images.append(('Before',f'baseline/{name}.png'))
 images.append(('Current',f'final/{name}.png'))
 rows.append('<section><h2>'+name+'</h2><div class="row">'+''.join(f'<figure><img loading="lazy" src="{path}"><figcaption>{title}</figcaption></figure>'for title,path in images)+'</div></section>')
(root/'index.html').write_text('''<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Cait silhouette and likeness review</title><style>body{background:#20272d;color:#eee;font:16px system-ui;margin:auto;max-width:1500px;padding:12px}a{color:#9de0ff}.row{display:flex;gap:6px}figure{flex:1;min-width:0;margin:0}img{width:100%}section{margin:28px 0}h2{font-size:20px}</style><h1>Cait: locked jeans silhouette</h1><p>Actual renders. Neutral comparison cameras and lighting are fixed; motion views are labeled separately. The converted trousers preserve jeans geometry, UVs and skinning. Covered triangles below the boots are omitted.</p><p><a href="final/preset.json">Preset</a> · <a href="final/cait-native.glb">GLB</a> · <a href="/src/ui/characterStudio/designer.html">Designer</a> · <a href="/docs/character-likeness-pass/README.md">Technical report</a></p>'''+''.join(rows))
print(len(rows),'review sections')
