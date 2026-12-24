from pathlib import Path
import json
r=Path('artifacts/facial-contact');variant='coverage-dense'
s='''<meta charset="utf-8"><title>Cait scalp coverage and jaw contact</title><style>body{background:#192025;color:white;font:16px system-ui;margin:25px}section{display:flex;gap:12px}figure{margin:0;flex:1;min-width:0}img{width:100%}figcaption{padding:8px}a{color:#a8cfff}</style><h1>Scalp ribbon coverage and neutral jaw contact</h1><p>Actual matched-camera renders. Existing hair foundations and locks remain intact. Coverage uses 24 overlapping ribbons following the fitted envelope; fine strands and the foundation are hidden in the ribbons-only views. The facial likeness task remains active.</p>'''
def img(path,label):return f'<figure><img src="{path}"><figcaption>{label}</figcaption></figure>'
for view in ['front','left','right','rear','crown']:
 s+='<h2>'+view+'</h2><section>'+''.join(img(f'{variant}/{view}-{v}.png',label) for v,label in [('before','Before coverage layer'),('complete','With coverage ribbons'),('ribbons-only','Coverage ribbons only; other hair hidden')])+'</section>'
s+='<h2>Neutral jaw contact</h2><p>Rest jaw rotation is a reusable pose control, separate from mesh sculpting and speaking. The upper lip still needs further surface refinement.</p>'
for mode in ['clay','final']:s+='<section>'+img(f'jaw-0/front-{mode}.png','Previous rest angle')+img(f'jaw--0.06/front-{mode}.png','−0.06 rad jaw rest trial')+'</section>'
s+='<p><a href="coverage-candidate.json">Candidate preset</a> · <a href="final/cait-production.glb">Production GLB</a></p>'
(r/'index.html').write_text(s)
report={'status':'head fidelity work remains active','hair':{'coverageRibbons':24,'addedTriangles':json.loads((r/variant/'checks.json').read_text())['ribbonTriangles'],'newMaps':0,'newBones':0,'method':'Overlapping longitudinal ribbons sampled from the scalp-fitted hair envelope. Alternating 0.35/0.47 mm clearances prevent coplanar overlap. Uses existing crown atlas region.','evidenceDirectory':variant},'face':{'neutralJawRadians':-.06,'reason':'Gray-render pose sweep distinguishes mouth opening from upper-lip pigmentation and shading. Keeps anatomy separate from expression.','rejected':'Lowering nasalTipHeight alone did not establish a convincing improvement; original nose setting retained.'},'remaining':['Facial likeness and nasal underside need further work.','Existing outer lock boundaries remain broad and mechanically separated.','Coverage checked by five rendered views and sampled alpha-aware radial rays; not an exhaustive proof over all continuous points or mip levels.']}
if (r/'coverage-measurement.json').exists():report['coverageMeasurement']=json.loads((r/'coverage-measurement.json').read_text())
(r/'report.json').write_text(json.dumps(report,indent=2)+'\n')
