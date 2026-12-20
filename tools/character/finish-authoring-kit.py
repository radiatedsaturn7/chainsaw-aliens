from pathlib import Path
import json,csv,hashlib,shutil,html,subprocess
root=Path('artifacts/cait-texture-authoring-kit');data=json.loads((root/'mesh-data.json').read_text());uv=json.loads((root/'uv-islands.json').read_text());byIsland={i['id']:i for i in uv['islands']};mats={m['id']:m for m in data['materials']};parts={m['id']:m for m in data['meshes']};components=sorted({m['component'] for m in data['meshes']})
with (root/'UV_Shared_and_Mirrored_Islands.csv').open('w',newline='') as f:
 w=csv.writer(f);w.writerow(['island_A','island_B','mesh_A','mesh_B','material','exact_shared_triangles','mirror_matched_triangles','classification'])
 for row in uv['exactSharedUVTriangles']:
  a,b=[byIsland[x] for x in row['islands']];w.writerow([a['id'],b['id'],parts[a['mesh']]['name'],parts[b['mesh']]['name'],a['material'],row['triangles'],row['mirrorTriangles'],'mirrored X reuse' if row['mirroredAcrossX'] else 'stacked/shared UV'])
with (root/'Material_Texture_Index.csv').open('w',newline='') as f:
 w=csv.writer(f);w.writerow(['component','mesh','material_id','material_name','map_slot','source_texture','UV_set','repeat','flipY','color_space','shared_with_components'])
 for mesh in data['meshes']:
  m=mats[mesh['material']];shared=sorted({x['component'] for x in data['meshes'] if x['material']==m['id']})
  for slot,t in m['slots'].items():w.writerow([mesh['component'],mesh['name'],m['id'],m['name'],slot,'textures/'+t['texture']+'.png',t['channel'],t['repeat'],t['flipY'],t['colorSpace'] or 'non-color data','; '.join(shared)])
for component in components:
 rows=[m for m in data['meshes'] if m['component']==component];ids=sorted({m['material'] for m in rows});(root/component/'README.txt').write_text(component.replace('_',' ')+'\n\nExact current generated meshes (no new UV unwrap):\n'+'\n'.join(m['id']+' '+m['name']+' -> ../../materials/'+m['material'] for m in rows)+'\n\nMaterial map folders relative to this component: ../materials/Mxx/.\nUse the named *_TEXTURE_ALIGNED_UV_2048.png guide for the map you are painting. The raw UV wireframe shows UV0; boot color/roughness use UV1. Independent materials use independent images even if their UV coordinates coincide.\nSee ../UV_Shared_and_Mirrored_Islands.csv for named stacked/mirrored islands and ../uv-islands.json for bounds and winding.\nRenders isolate this component in the existing T-pose, with neutral lighting. Face renders omit eyeballs because eyes are exported separately. Hair renders omit the head. No surfaces were added or closed.\n')
(root/'reference_models').mkdir(exist_ok=True)
shutil.copy2('artifacts/current-renderer-benchmark/specular/final/cait-native.glb',root/'reference_models/Cait_native_reference.glb')
readme='''CAIT TEXTURE AUTHORING KIT
==========================
This is a read-only export of the accepted Cait preset on staging. No geometry, UVs, materials, rig, or character configuration was changed.

START HERE
1. Open index.html locally for component renders and UV overviews.
2. Choose a component, then read its materials.json / README.txt to find its Mxx material folder.
3. In materials/Mxx, paint against the matching *_TEXTURE_ALIGNED_UV_2048.png. These guides account for the actual UV set, texture transform, repeat and image orientation.
4. Preserve the source image's aspect ratio, channels and alpha unless deliberately changing coverage. Source maps retain original pixel dimensions; they have NOT been enlarged to simulate more detail. Every UV layout PNG is 2048 x 2048.
5. Read material.json before replacement. Material color, roughness/metalness scalars, vertex colors and alpha thresholds still multiply the textures. Replacement maps are not automatically applied by this kit.

FILES
- Ten component folders: raw UV0 wireframes, island IDs, exact rest-space OBJ meshes, neutral front/rear/side renders (1024 square) and camera settings.
- materials/Mxx: existing named map sources, isolated scalar channels, alpha extracted from base color, UV guides and material parameters. A missing map is explicitly listed in material.json: it is a scalar/material property, not an omitted file. In particular, steel/metal often use a metallic scalar rather than a metallic texture.
- textures/Txxx.png: deduplicated original decoded texture images, losslessly saved as PNG.
- mesh-data.json: authoritative exact indexed geometry, UV0/UV1, normals, vertex colors, joint indices/weights and map bindings. Nothing was unwrapped, remeshed or welded in this geometry export.
- Cait.character.json: exact accepted reusable designer configuration.
- reference_models/Cait_native_reference.glb: accepted native export for inspection. The exporter can bake color multipliers into images; use the raw map sources and material manifests for editor replacement. The production game's packed/re-atlased GLB is intentionally not the authoring target.
- UV_Shared_and_Mirrored_Islands.csv: named exact shared-UV triangle groups, including geometrically verified mirrored reuse.
- uv-islands.json: topology island IDs, signed UV winding, unit-tile bounds, and exact shared triangle diagnostics.
- uv-overlap-diagnostics.json + material UV_Overlap_Diagnostic_2048.png: inter-island raster coverage. Blue means one island, red multiple islands, dark unused. Sampling is 512 square displayed at 2048, so tiny overlaps can be missed; this diagnostic is not an exact paint guide. Exact geometry and wireframes are supplied separately.

IMPORTANT UV DETAILS
Combined component layouts superimpose independent material UV spaces. They are overview diagrams, NOT a new combined atlas. Paint each material separately.
Standard UV diagrams use U right, V up (PNG row zero is V=1). Texture-aligned guides follow each source texture's real flipY setting. Wrapping guides repeat/crop triangles into the source-image tile without changing underlying UV coordinates. Full-extents diagrams show out-of-unit coordinates with bounds recorded separately; use map-aligned guides for painting repeating textures.
Boot base color and roughness use UV1, while boot normals use UV0. This is intentional in the existing model. Bracer leather is shared with boot shafts and repeats 4 x 3.33. Editing a shared material changes every referencing mesh. Hair cards deliberately stack/reuse atlas regions; painting one region changes multiple locks. Left/right mirrored reuse cannot be painted independently without changing UVs, which this kit does not do.
Island IDs are connected topology charts after analysis-only welding of coincident position+UV at 1e-7. This does not alter exported geometry. Exact shared triangles are detected at 1e-6 UV precision. Geometric mirror matches reflect across X with 0.25mm tolerance. Negative UV winding alone is NOT treated as proof of mirrored reuse. Partial overlaps are additionally visualized with the raster diagnostic.

MAP CHANNELS
Base color: sRGB color, existing alpha retained. Normal: tangent-space OpenGL RGB, non-color. Roughness: G. Metallic: B. AO: R. Separate alphaMap: G; base-color coverage: A. Extracted *_channel.png files expand the used scalar channel to grayscale for editing; original *_source.png files preserve every channel. Do not apply sRGB/gamma conversion to normals or scalar maps. NormalScale, UV transforms, filtering and material scalars are recorded.
Hair also uses vertex alpha. Alpha_from_BaseColor.png alone is not the complete final opacity. Keep vertex colors and material alphaTest settings. Uniform material properties without source maps are documented, not represented as fabricated 'existing textures'.

RENDERS
Neutral lighting, exposure 1, ambient fill 1, T-pose. Each component is isolated and framed with an orthographic camera; front/rear/side have individual framing recorded in JSON. Shadows are low-quality preset settings to avoid unrelated component shadowing. The scene and original designer state are restored after capture.

SCOPE
Includes the currently selected Classic/Cait wardrobe only. Reference screenshots of Fallout 4 are not redistributed in this kit. Facial likeness and hair-flow limitations of the current character remain; this kit does not claim that those artistic targets are complete.
'''
(root/'README.txt').write_text(readme)
s='<!doctype html><meta charset="utf-8"><title>Cait Texture Authoring Kit</title><style>body{font:16px system-ui;background:#24272d;color:#eee;max-width:1300px;margin:30px auto}a{color:#9dcfff}section{display:flex;gap:10px}img{width:100%}figure{width:32%;margin:0}details img{background:white;max-width:600px}</style><h1>Cait Texture Authoring Kit</h1><p><a href="README.txt">Read authoring instructions</a> · <a href="Material_Texture_Index.csv">Texture index</a> · <a href="UV_Shared_and_Mirrored_Islands.csv">Shared / mirrored island table</a></p>'
for c in components:
 s+='<h2>'+html.escape(c.replace('_',' '))+'</h2><p><a href="'+c+'/materials.json">Material mapping</a></p><section>'+''.join('<figure><img src="'+c+'/renders/'+v+'.png"><figcaption>'+v+'</figcaption></figure>' for v in ['front','rear','side'])+'</section><details><summary>UV wireframe and island IDs</summary><img src="'+c+'/UV_Wireframe_2048.png"><img src="'+c+'/UV_Island_IDs_2048.png"></details>'
s+='<h2>Material maps</h2>'
for id,m in mats.items():s+='<p>'+id+' '+html.escape(m['name'])+' — <a href="materials/'+id+'/material.json">maps and parameters</a> · <a href="materials/'+id+'/UV_Overlap_Diagnostic_2048.png">overlap diagram</a></p>'
(root/'index.html').write_text(s)
print('Documentation, index and native GLB saved.')
