from pathlib import Path
import json
r=Path('artifacts/hair-flow')
report={'status':'all six experiment groups reviewed and rejected; canonical scalp-coverage preset retained','experiments':[
 {'candidate':'offset','change':'Move the coverage parting with a disk reparameterization, keeping topology and envelope unchanged.','decision':'rejected','reason':'Central wheel appearance remains and additional layer seams are visible. Removed experimental controls and implementation.'},
 {'candidate':'edge-sweep','change':'Hair alpha cutoff 0.32, 0.42, 0.52 and 0.62 on the same geometry, map and lighting.','decision':'rejected','reason':'Mostly trims cell borders; does not break up the broad opaque interior. Retain 0.32.'},
 {'candidate':'short-foundation','change':'Raise only the lower foundation hem by 15 mm; long authored locks unchanged.','decision':'rejected','reason':'Blunt lower edge moves upward rather than turning into natural layered tips.'},
 {'candidate':'cluster-texture','change':'New transparent eight-family strand cluster atlas on unchanged geometry.','decision':'rejected','reason':'Flatter orange appearance and coverage fell to 97.18 percent; not a visual improvement','generator':'built-in image_gen','prompt':'atlas-prompt.txt','asset':'cluster-atlas-v2.png'},
 {'candidate':'procedural','change':'Existing procedural grouped-strand atlas on unchanged geometry','decision':'rejected','reason':'Obvious repeated stripes, darker hair and broad planar locks remain.'},
 {'candidate':'finer-clusters','change':'Existing cluster control: count 2 to 3, overlap 0.5 to 0.35; accepted texture and scalp ribbons unchanged','decision':'rejected','reason':'Adds 4991 triangles (162928 to 167919) without a clear enough silhouette improvement; coverage unchanged.'}],
 'remaining':['Crown directional flow and broad lock edges remain unresolved.','Facial likeness and nasal/lip anatomy are not complete.']}
for name in ['offset','cluster-texture','procedural','finer-clusters']:
 p=r/(name+'-coverage.json')
 if p.exists():report[name+'Coverage']=json.loads(p.read_text())
report['nextGeometryExperiment']={'finding':'The guide thickness field curves a single sheet rather than extruding it; clusteredGuides caps that cross-sectional bend at 0.12 mm.','next':'Test explicit cross-sectional curvature scaled to cluster width, preserving accepted textures and scalp coverage.','source':['guide-mesh.js:30','hair-clusters.js:4']}
(r/'report.json').write_text(json.dumps(report,indent=2)+'\n')
s='<meta charset="utf-8"><title>Cait hair flow experiments</title><style>body{background:#20262b;color:#eee;font:16px system-ui;margin:24px}section{display:flex;gap:12px}figure{margin:0;flex:1;min-width:0}img{width:100%}a{color:#9cf}</style><h1>Cait hair flow experiments</h1><p>Canonical coverage candidate retained. None of these trials passed the visible-improvement gate. Rejected experiments are shown for diagnosis.</p>'
s+='<img style="width:220px" src="reference-portrait.jpg"><p>Original Fallout 4 Cait portrait: appearance reference only, not a production texture.</p>'
for view in ['front','left','rear','crown']:
 s+='<h2>'+view+'</h2><section>'
 for path,label in [('../facial-contact/coverage-dense/'+view+'-complete.png','Accepted coverage baseline'),('offset/'+view+'-complete.png','Rejected shifted part'),('short-foundation/'+view+'-complete.png','Rejected shortened foundation'),('cluster-texture/'+view+'-complete.png','Rejected new atlas'),('finer-clusters/'+view+'-complete.png','Rejected finer clusters')]:s+=f'<figure><img src="{path}"><figcaption>{label}</figcaption></figure>'
 s+='</section>'
s+='<h2>Alpha cutoff sweep</h2><section>'
for n in ['0.32','0.42','0.52','0.62']:s+=f'<figure><img src="edge-sweep/left-{n}.png"><figcaption>Cutoff {n}</figcaption></figure>'
s+='</section><p><a href="report.json">Decisions and measurements</a> · <a href="atlas-prompt.txt">New atlas generation prompt</a></p>'
(r/'index.html').write_text(s)
