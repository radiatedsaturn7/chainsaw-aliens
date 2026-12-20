import {openEditorPanel} from './editorForm.js?v=panel-1';
import {installSurfaceTools} from './surfaceTools.js';
import {documentTriangles,validateSurfaceAuthoring} from './surfaceMesh.js';
import {barycentric} from './surfaceGeometry.js';
import {SurfacePreview,installSurfacePreviewControls} from './surfacePreview.js';
import {ModelCanvasRenderer} from '../../model3d/ModelRender.js';
export function openModelSurfaceTools(editor){
 const renderer=new ModelCanvasRenderer({authoredVehiclePreview:true}),preview=new SurfacePreview();let tools,raf,disposed=false,selection=null,lastRevision=-1,triangles=[],angle=editor.yaw,drag=null;
 const {dialog,content}=openEditorPanel('Surface tools',{onClose:()=>{disposed=true;cancelAnimationFrame(raf);tools?.dispose();preview.reset();renderer.dispose();editor.revision++;}});
 const canvas=document.createElement('canvas');canvas.width=600;canvas.height=280;canvas.style.cssText='width:100%;height:auto;position:sticky;top:0;z-index:2;touch-action:none;background:#182025';canvas.setAttribute('aria-label','Game renderer material preview; drag to orbit or pick a surface');content.append(canvas);
 const host=document.createElement('div');content.append(host);const ctx=canvas.getContext('2d'),bounds={x:0,y:0,w:600,h:280};
 const draw=()=>{if(disposed)return;try{if(lastRevision!==editor.revision){preview.reset();lastRevision=editor.revision;triangles=documentTriangles(editor.model);selection=null;}preview.tick(renderer.scene,1/30);renderer.draw(ctx,bounds,editor.model,{revision:editor.revision,view:'orbit',yaw:angle,pitch:editor.pitch,zoom:1});if(selection){ctx.beginPath();selection.positions.forEach((p,i)=>{const v=renderer.project(p);i?ctx.lineTo(v.x,v.y):ctx.moveTo(v.x,v.y);});ctx.closePath();ctx.strokeStyle='#ffce33';ctx.lineWidth=3;ctx.stroke();}}catch(e){editor.status=e.message;}raf=requestAnimationFrame(draw);};
 renderer.frameModel(editor.model);draw();
 tools=installSurfaceTools({container:host,status:s=>{editor.status=s;},download:(...args)=>editor.download(...args),getTriangles:()=>{if(lastRevision!==editor.revision)triangles=documentTriangles(editor.model);return triangles;},getState:()=>editor.model.surfaceAuthoring?.scopes?.model||{},
  saveState:async state=>{validateSurfaceAuthoring({scopes:{model:state}});editor.change('Edit surface layers / face tags',()=>{editor.model.surfaceAuthoring={scopes:{model:state}};});},selectTriangle:t=>{selection=t;editor.selection={vertices:[],faces:[t.faceId]};editor.materialId=t.material;},matchHit:(t,h)=>t.faceId===h.id&&h.uv&&!!barycentric([h.uv.x,h.uv.y],t.uv),
  materialDefaults:id=>editor.model.materials.find(m=>m.id===id),
  getColorImage:async id=>{const m=editor.model.materials.find(m=>m.id===id);if(!m?.texture)return null;if(m.texture.png){const image=new Image();image.src=m.texture.png;await image.decode();return image;}const previous=editor.materialId;editor.materialId=id;const image=editor.textureCanvas();editor.materialId=previous;return image;},
  previewMaps:(id,maps)=>{preview.restore();const index=editor.model.materials.findIndex(m=>m.id===id),m=renderer.root?.userData.materials[index];if(m)preview.applyMaps(m,maps);},resetPreview:()=>preview.reset(),
  saveMaps:async(id,maps)=>{preview.reset();editor.change('Apply generated surface maps',()=>{const material=editor.model.materials.find(m=>m.id===id);material.surfaceMaps||={};for(const [slot,c]of Object.entries(maps)){const image={width:c.width,height:c.height,png:c.toDataURL('image/png')};if(slot==='map')material.texture=image;else if(slot!=='heightMap')material.surfaceMaps[slot]=image;}if(maps.map)material.color='#ffffff';if(maps.roughnessMap)material.roughness=1;});}
 });
 installSurfacePreviewControls(content,{materials:()=>renderer.root?.userData.materials||[],scene:renderer.scene,preview});
 canvas.onpointerdown=e=>{const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*600,y=(e.clientY-r.top)/r.height*280;if(tools.picking){const hit=renderer.pickFace(x,y);if(hit)void tools.pick(hit).catch(error=>{editor.status=error.message;});return;}drag={x:e.clientX,angle};canvas.setPointerCapture(e.pointerId);};canvas.onpointermove=e=>{if(drag)angle=drag.angle+(e.clientX-drag.x)*.01;};canvas.onpointerup=canvas.onpointercancel=()=>{drag=null;};
 return dialog;
}
