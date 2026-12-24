from pathlib import Path
import hashlib,json,shutil,re
root=Path('artifacts/purple-outfit');game=Path('/data/data/com.termux/files/home/temp/cait-castle')
files=['assets/cait-current.glb','assets/cait-current.json','game.js','index.html']
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
assert sha(root/'before.glb')==sha(game/files[0]),'Model changed concurrently; rebuild from latest package.'
(root/'expected.json').write_text(json.dumps({n:sha(game/n) for n in files},indent=2))
for n in files:
 p=root/'install-backup'/n;p.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(game/n,p)
s=(game/'game.js').read_text()
# Only add the option to the two explicit selection allowlists. Preserve all
# animation functions and face/hair rules from the latest game source.
old="'nevan','emerald'].includes"
assert s.count(old)==3
# The small face-variant allowlist must remain unchanged.
s=s.replace("'ivory','nevan','emerald'].includes","'ivory','nevan','emerald','purple'].includes")
assert s.count("'ivory','nevan','emerald','purple'].includes")==2
s=re.sub(r'cait-current[.]glb[?]v=[a-zA-Z0-9_-]+','cait-current.glb?v=purple-outfit-1',s)
(root/'game.js').write_text(s)
s=(game/'index.html').read_text()
assert '<option value="purple">' not in s
s=s.replace('</select>','<option value="purple">Purple · lace corset &amp; boots</option></select>',1)
s=re.sub(r'game[.]js[?]v=[a-zA-Z0-9_-]+','game.js?v=purple-outfit-1',s)
(root/'index.html').write_text(s)
print('Prepared selector addition from current game; animation code and existing outfit rules retained.')
