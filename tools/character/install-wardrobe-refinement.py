"""Install reviewed clothing changes, preserving newer game code and prior assets."""
import hashlib,json,re,shutil,time
from pathlib import Path
root=Path(__file__).resolve().parents[2];out=root/'artifacts/cait-wardrobe-refinement';game=Path('/data/data/com.termux/files/home/temp/cait-castle');assets=game/'assets'
report=json.loads((out/'validation.json').read_text());current=assets/'cait-current.glb';candidate=out/'cait-reviewed.glb'
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
assert sha(current)==report['previous_sha256'],'Game asset changed since review; rebuild before installing'
assert sha(candidate)==report['candidate_sha256']
render=json.loads((out/'render-validation.json').read_text())
assert not render['errors']
assert render['candidate_sha256']==sha(candidate),'Render review is stale'
stamp=str(int(time.time()));backup=assets/('cait-before-wardrobe-refinement-'+stamp+'.glb');shutil.copy2(current,backup)
meta=json.loads((assets/'cait-current.json').read_text());meta['output_sha256']=sha(candidate);meta['updated_at']=stamp
if 'floral' not in meta['wardrobe']:meta['wardrobe'].append('floral')
meta['wardrobe_refinement_update']={'outfits':['gaby','winter2','floral','hitomi'], 'robe_opacity':.3,'preserved':report['preserved'],'backup':backup.name}
for outfit in ['gaby','winter2','floral','hitomi']:
 for suffix in ['glb','json']:shutil.copy2((root/'artifacts/cait-fit-update/editor-outfits')/f'{outfit}.{suffix}',assets/'editor-outfits'/f'{outfit}.{suffix}')
 meta['exports'][outfit+'.glb']=sha((root/'artifacts/cait-fit-update/editor-outfits')/f'{outfit}.glb')
js=(game/'game.js').read_text();html=(game/'index.html').read_text()
js=js.replace("'night3']","'night3','floral']")
js,n=re.subn(r'cait-current\.glb\?v=[^\x27\x22\s]+','cait-current.glb?v=wardrobe-refinement-'+stamp,js);assert n==1
if 'value="floral"' not in html:html=html.replace('<option value="reporter2">','<option value="floral">Floral · Black blazer &amp; jeans</option><option value="reporter2">')
# Keep one entry for each outfit if another update inserted the same option.
seen=set()
def unique_option(match):
 value=match.group(1)
 if value in seen:return ''
 seen.add(value);return match.group(0)
html=re.sub(r'<option value="([^"]+)">.*?</option>',unique_option,html)
html,n=re.subn(r'game\.js\?v=[^\x27\x22\s]+','game.js?v=wardrobe-refinement-'+stamp,html);assert n==1
shutil.copy2(candidate,current)
(assets/'cait-current.json').write_text(json.dumps(meta,indent=2)+'\n');(game/'game.js').write_text(js);(game/'index.html').write_text(html)
print(json.dumps({'installed':sha(current),'backup':str(backup),'outfits':meta['wardrobe']}))
