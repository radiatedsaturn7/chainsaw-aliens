import * as T from './vendor/three.module.js';
import {meshTriangles,validateSurfaceAuthoring} from '../shared/surfaceMesh.js';
import {installSurfaceTools} from '../shared/surfaceTools.js';
import {SurfacePreview,installSurfacePreviewControls,openGameMaterialPreview,colorAtlasImage} from '../shared/surfacePreview.js';
export function installCharacterSurfaceTools(api,{container,orbit,status,download,resetMaps}){
 const host=document.createElement('div');host.id='surface-authoring-tools';container.append(host);
 const preview=new SurfacePreview(),controller=new AbortController(),ray=new T.Raycaster();let character=null,triangles=null,selection=null;
 const highlight=new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(new Float32Array(9),3)),new T.MeshBasicMaterial({color:'#ffcc33',transparent:true,opacity:.65,side:T.DoubleSide,depthTest:false}));highlight.renderOrder=1000;highlight.visible=false;api.scene.add(highlight);
 const key=()=>api.surfaceScope;
 const tools=installSurfaceTools({container:host,status,download,materials:()=>[...new Set((api.character?.parts||[]).flatMap(p=>[].concat(p.material).map(m=>m.name)))],getTriangles:()=>{if(api.character!==character){preview.reset();character=api.character;triangles=null;selection=null;highlight.visible=false;}return triangles||=(character?meshTriangles(character.parts):[]);},
  getState:()=>api.surfaceAuthoring?.scopes?.[key()]||{},
  saveState:async state=>{const d=api.snapshot();d.surfaceAuthoring||={scopes:{}};d.surfaceAuthoring.scopes[key()]=state;validateSurfaceAuthoring(d.surfaceAuthoring);preview.reset();resetMaps();api.patchDraft({surfaceAuthoring:d.surfaceAuthoring});},
  selectTriangle:(t,w)=>{selection={t,w};highlight.visible=true;},
  materialDefaults:name=>{const m=api.character?.mats[name];return {color:'#'+(m?.color.getHexString()||'ffffff'),roughness:m?.roughness??.7};},
  mappingInfo:name=>{const m=api.character.mats[name];return ['map','normalMap','roughnessMap'].filter(k=>m?.[k]).map(k=>`${k}: UV${m[k].channel||0}, repeat ${m[k].repeat.x}×${m[k].repeat.y}`).join('; ')+'. Guides show raw UV0. ';},
  getColorImage:(name,size)=>{preview.restore();resetMaps();return colorAtlasImage(api.character.mats[name]?.map,size);},
  previewMaps:(name,maps)=>{resetMaps();preview.restore();const m=api.character.mats[name];if(m)preview.applyMaps(m,maps);},resetPreview:()=>preview.reset(),
  saveMaps:async(name,maps)=>{preview.reset();resetMaps();const d=api.snapshot();d.surfaceMaterials||={};if(maps.map&&d.textureOverrides)delete d.textureOverrides[name];const recipe=d.surfaceMaterials[name]||={maps:{}};recipe.maps||={};for(const [slot,c]of Object.entries(maps))recipe.maps[slot]=c.toDataURL('image/png');recipe.normalStrength=1;recipe.tiling=1;const settings={...(maps.map?{color:'#ffffff'}:{}),...(maps.roughnessMap?{roughness:1}:{}),...(maps.normalMap?{normalStrength:1,normalFlipY:false}:{})};d.materialOverrides||={};d.materialOverrides[name]={...d.materialOverrides[name],...settings};d.outfitMaterialOverrides||={};d.outfitMaterialOverrides[d.outfit]||={};Object.assign(d.outfitMaterialOverrides[d.outfit][name]||={},settings);await api.applyDefinition(d);}
 });
 const disposeControls=installSurfacePreviewControls(host,{materials:()=>Object.values(api.character?.mats||{}),scene:api.scene,preview});
 const gamePreview=document.createElement('button');gamePreview.type='button';gamePreview.textContent='Preview exported game material';gamePreview.onclick=async()=>{try{gamePreview.disabled=true;preview.reset();resetMaps();status('Exporting a game-material preview…');await openGameMaterialPreview(await api.exportEngineGLB({gameplayLOD:true}));}catch(e){status(e.message);}finally{gamePreview.disabled=false;}};host.append(gamePreview);
 const canvas=api.renderer.domElement;
 canvas.addEventListener('pointerdown',event=>{if(!tools.picking||!api.character)return;event.preventDefault();event.stopImmediatePropagation();const box=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((event.clientX-box.left)/box.width*2-1,1-(event.clientY-box.top)/box.height*2),api.camera);
  // Authoring parts retain the same skeleton but are detached from the combined render mesh.
  api.character.root.updateMatrixWorld(true);for(const p of api.character.parts){p.matrixWorld.copy(api.character.root.matrixWorld);p.skeleton.update();p.boundingSphere=null;p.boundingBox=null;}
  const hit=ray.intersectObjects(api.character.parts,false)[0];if(hit)void tools.pick(hit).catch(e=>status(e.message));
 },{capture:true,signal:controller.signal});
 return {tick(dt){if(api.character!==character){preview.reset();character=api.character;triangles=null;selection=null;highlight.visible=false;tools.refresh();}preview.tick(api.scene,dt);if(selection){const {t}=selection;if(!character?.parts.includes(t.mesh)){selection=null;highlight.visible=false;return;}const a=highlight.geometry.attributes.position;for(let i=0;i<3;i++){const p=t.mesh.getVertexPosition(t.indices[i],new T.Vector3()).applyMatrix4(character.root.matrixWorld);a.setXYZ(i,p.x,p.y,p.z);}a.needsUpdate=true;highlight.geometry.computeBoundingSphere();}},dispose(){controller.abort();tools.dispose();disposeControls();preview.reset();highlight.removeFromParent();highlight.geometry.dispose();highlight.material.dispose();host.remove();}};
}
