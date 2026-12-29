from pathlib import Path
import html,json
root=Path('artifacts/head-likeness')
review=json.loads((root/'review.json').read_text())
sections=[]
for d in [root/'baseline',root/'before',*sorted((root/'candidates').iterdir()),root/'final',root/'production-viewer',root/'inspection',*sorted((root/'inspection').glob('*/')),root/'final/animations']:
 if not d.is_dir():continue
 images=sorted(d.glob('*.png'))
 if not images:continue
 sections.append('<section><h2>'+html.escape(d.name)+'</h2><div class="grid">'+''.join('<figure><a href="'+str(p.relative_to(root))+'"><img loading="lazy" src="'+str(p.relative_to(root))+'"></a><figcaption>'+html.escape(p.stem)+'</figcaption></figure>' for p in images)+'</div></section>')
refs=json.loads((root/'references/manifest.json').read_text())
refhtml=''.join('<figure><img src="references/'+html.escape(r['file'],quote=True)+'"><figcaption>'+html.escape(r['role']+' — '+r['file'])+'</figcaption></figure>' for r in refs)
(root/'index.html').write_text('''<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Cait head comparison review</title><style>body{background:#20242a;color:#eee;font:16px system-ui;margin:24px}a{color:#bde0ff}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px}figure{margin:0;background:#111;padding:8px}img{width:100%;max-height:600px;object-fit:contain}figcaption{font-size:12px;overflow-wrap:anywhere}section{margin:30px 0}pre{white-space:pre-wrap}</style><h1>Cait head comparison review</h1><p>Work in progress. These are actual rendered candidates, including rejected trials. The current preset is saved as a review candidate; the preceding preset and source archive remain recoverable in baseline/. Reference landmark annotations are approximate; pixel errors are not a likeness score.</p><p><a href="contact-sheet.html">Matched comparison sheet</a> · <a href="final/report.html">Technical report</a></p><h2>Supplied references</h2><div class="grid">'''+refhtml+'</div>'+''.join(sections)+'<h2>Review decisions</h2><pre>'+html.escape(json.dumps(review,indent=2))+'</pre>')
print(root/'index.html')
