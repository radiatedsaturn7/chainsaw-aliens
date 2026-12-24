from pathlib import Path
import re
root=Path('artifacts/caits-wardrobe-repair-2');game=Path('/data/data/com.termux/files/home/temp/cait-castle')
s=(game/'game.js').read_text().replace("'floral','ivory'","'floral','ivory','nevan'")
s=s.replace('function selectOutfit(value){','let nevanFaceMaterial=null,originalFaceMaterial=null;\nfunction selectOutfit(value){')
needle="cait?.traverse(o=>{if(o.isMesh)for(const material of [].concat(o.material||[])){"
s=s.replace(needle,"cait?.traverse(o=>{if(o.isMesh&&nevanFaceMaterial){const swap=m=>m.name==='Classic_body_face'||m.name==='Nevan_face'?(selectedOutfit==='nevan'?nevanFaceMaterial:originalFaceMaterial):m;o.material=Array.isArray(o.material)?o.material.map(swap):swap(o.material);}if(o.isMesh)for(const material of [].concat(o.material||[])){")
s=s.replace("',g=>{cait=g.scene;","',async g=>{cait=g.scene;const faceIndex=g.parser.json.materials.findIndex(m=>m.name==='Nevan_face');if(faceIndex>=0){nevanFaceMaterial=await g.parser.getDependency('material',faceIndex);cait.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material||[]))if(m.name==='Classic_body_face')originalFaceMaterial=m;});}")
assert 'async g=>' in s and 'let nevanFaceMaterial' in s
s=s.replace("for(const m of materials)if(m.name?.startsWith('Hair_')","for(const m of materials)if(m.userData?.surfaceDepthWrite===false)m.depthWrite=false;for(const m of materials)if(m.name?.startsWith('Hair_')")
s=re.sub(r'cait-current\.glb\?v=[^\x27\x22\s]+','cait-current.glb?v=wardrobe-repair-2',s);(root/'game.js').write_text(s)
s=(game/'index.html').read_text();s=s.replace('</select>','<option value="nevan">Nevan · lace &amp; velvet</option></select>',1);s=re.sub(r'game\.js\?v=[^\x27\x22\s]+','game.js?v=wardrobe-repair-2',s);(root/'index.html').write_text(s)
