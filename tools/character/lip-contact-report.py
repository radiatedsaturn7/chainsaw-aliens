from pathlib import Path
import json
r=Path('artifacts/lip-contact')
s='<meta charset="utf-8"><title>Cait lip contact experiments</title><style>body{background:#20262b;color:#eee;font:16px system-ui;margin:24px}section{display:flex;gap:12px}figure{margin:0;flex:1;min-width:0}img{width:100%}</style><h1>Lip contact and projection</h1><p>Matching cameras, neutral lighting and jaw rest angle −0.06 radians. Anatomy and pigmentation remain independent. The two legacy upward contact sculpts are disabled; the jaw rest pose provides closure. Upper-lip shading and nasal anatomy remain unresolved.</p>'
for view in ['front','profile','lips']:
 for mode in ['clay','final']:
  s+='<h2>'+view+' · '+mode+'</h2><section>'
  for variant,label in [('baseline','Accepted baseline'),('jaw-only-contact','Legacy contact sculpts disabled'),('accepted','Jaw-only contact at −0.10 radians')]:
   s+=f'<figure><img src="{variant}/{view}-{mode}-neutral.png"><figcaption>{label}</figcaption></figure>'
  s+='</section>'
s+='<h2>Same material under different lighting</h2><section>'
for light in ['warm','neutral','cool']:s+=f'<figure><img src="accepted/threeQuarter-final-{light}.png"><figcaption>{light}</figcaption></figure>'
s+='</section>'
(r/'index.html').write_text(s)
report={'status':'candidate undergoing final render and export verification','changes':{'Neutral lip contact':{'beforeMeters':.0038,'afterMeters':0},'Lower lip seal':{'beforeMeters':.0022,'afterMeters':0},'neutralJaw':{'beforeRadians':-.06,'afterRadians':-.1}},'evidence':'Gray-render isolation shows the old contact offsets flatten the lower lip. Removing them restores curvature; the skeletal jaw sweep closes the resulting gap without permanent lower-lip lifting.','preserved':['Hair coverage and textures','Body and clothing','163-bone rig','Pigmentation and lighting'],'remaining':['Upper-lip shading remains too dark','Nasal underside and broader Cait likeness require further work','Hair flow and broad card boundaries remain unresolved'],'unusedTrial':'reduced-projection.json was prepared but not rendered or accepted.'}
if not (r/'report.json').exists():(r/'report.json').write_text(json.dumps(report,indent=2)+'\n')
