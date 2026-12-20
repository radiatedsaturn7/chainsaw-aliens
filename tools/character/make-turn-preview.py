"""Package rendered turn frames into a portable, controllable preview."""
import base64,json,sys
from pathlib import Path
out=Path('artifacts')/('cait-'+sys.argv[1])
frames=['data:image/png;base64,'+base64.b64encode(p.read_bytes()).decode() for p in sorted(out.glob('turn-*.png'))]
assert len(frames)==24
html='''<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Cait outfit turn</title><style>body{background:#252c30;color:white;font:18px system-ui;text-align:center;margin:0}img{height:85vh;max-width:100%;object-fit:contain}button,input{font:inherit;margin:8px}input{width:50vw}</style><img id="frame"><div><button id="pause">Pause</button><input id="angle" aria-label="Turn angle" type="range" min="0" max="23" value="0"></div><script>const frames=FRAMES;let i=0,playing=true;const show=()=>{document.getElementById('frame').src=frames[i];angle.value=i};pause.onclick=()=>{playing=!playing;pause.textContent=playing?'Pause':'Play'};angle.oninput=()=>{i=Number(angle.value);show()};setInterval(()=>{if(playing){i=(i+1)%frames.length;show()}},125);show();</script>'''.replace('FRAMES',json.dumps(frames))
(out/'turn.html').write_text(html)
print(out/'turn.html')
