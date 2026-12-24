import {componentOverlayGeometry,drawComponentOverlay} from './component-overlay.js';
import {creatureDamagePose,creatureFailureParts} from '../../src/creatures/CreatureDamagePose.js';
import {loadPackedSurfaces} from './packed-surfaces.js';
import {creatureBakeIdentity} from '../../src/creatures/CreatureBakeIdentity.js';
import {packCreaturePaintUV} from '../../src/creatures/CreaturePaintKit.js';
import * as T from '../../src/vendorBridge/three.js';
import {ModelCanvasRenderer} from '../../src/model3d/ModelRender.js';
import {jointMatrices,sampleAnimation} from '../../src/model3d/ModelRig.js';
import {creatureInspectionModel} from '../../src/creatures/CreatureModels.js';
import {prepareNativeCharacter,NativeGameplayCharacter} from '../../src/characters/NativeGameplayCharacters.js';
import {creatureDefinition} from '../../src/creatures/CreatureCatalog.js';
const $=id=>document.getElementById(id);let request=0,renderer=null,model=null,id=null,time=0,lastDraw=0,error=null,rob=null,robLoading=false,inspectionState=null,atlas=null;
function frameComparison(){
 if(!model||!renderer)return;
 renderer.frameModel(model);
 if(!rob||!$('rob').checked){if(rob)rob.object.visible=false;return;}
 rob.object.visible=true;
 const box=new T.Box3();for(const v of model.vertices)box.expandByPoint(new T.Vector3(...v.position));
 // Use the actual Rob asset, scaled to its established 1.8 m comparison height.
 const asset=rob.asset,bounds=asset.bounds,factor=1.8/(bounds.max.y-bounds.min.y);
 rob.object.scale.setScalar(factor);rob.object.position.set(box.min.x-.65,-bounds.min.y*factor,0);
 box.expandByPoint(new T.Vector3(rob.object.position.x-.45,0,-.3));box.expandByPoint(new T.Vector3(rob.object.position.x+.45,1.8,.3));
 renderer.framing={center:box.getCenter(new T.Vector3()).toArray(),extent:Math.max(.5,box.getSize(new T.Vector3()).length())};
}
$('rob').onchange=async()=>{
 if($('rob').checked&&!rob&&!robLoading){
  robLoading=true;$('robStatus').textContent='Loading the existing Rob model…';
  try{const asset=await prepareNativeCharacter('Rob Lab Coat');if(!asset)throw Error('Rob asset unavailable');rob=new NativeGameplayCharacter(asset);renderer ||= new ModelCanvasRenderer();renderer.ensure();renderer.scene.add(rob.object);$('robStatus').textContent='Rob Lab Coat · 1.8 m scale reference';}
  catch(e){$('robStatus').textContent=e.message;$('rob').checked=false;}finally{robLoading=false;}
 }
 frameComparison();drawCreatureViewer(0,false,true);
};
window.addEventListener('pagehide',()=>{rob?.dispose();renderer?.dispose();});
export async function updateCreatureViewer(nextId){
 const requestId=++request,mode=$('surface').value;$('lod').disabled=mode!=='runtime';if(mode!=='runtime')$('lod').value=0;
 $('paintKit').href='/assets/creatures/paint-kits/'+nextId+'-lod0.zip';
 id=nextId;inspectionState=null;atlas=null;time=0;error=null;
 for(const control of ['yaw','clip','poseTime','wire','rig','rob','componentBounds'])$(control).disabled=mode.startsWith('map-');model=creatureInspectionModel(id,Number($('lod').value));$('clip').replaceChildren();
 if(mode!=='runtime'){
  const source=model,packed=packCreaturePaintUV(source);model=null;$('meshStatus').textContent='Loading matching geometry bake…';
  try{
   if(mode==='painted'||mode.startsWith('map-')){
    await loadPackedSurfaces(nextId,source,packed);if(requestId!==request)return;model=packed;
    if(mode.startsWith('map-')){
     const slots={normal:'normalMap',roughness:'roughnessMap',metallic:'metalnessMap',emissive:'emissiveMap'},name=mode.slice(4),material=packed.materials[0],texture=name==='baseColor'?material.texture:material.surfaceMaps?.[slots[name]];
     if(!texture?.png)throw Error('Selected atlas unavailable');
     const image=new Image();image.src=texture.png;await image.decode();if(requestId!==request)return;atlas={image,name};
    }
   }else{
   const directory='/assets/creatures/mesh-maps/'+nextId+'-lod0/';
   const [info,image]=await Promise.all([fetch(directory+'bake.json'),fetch(directory+mode+'.png')]);if(!info.ok||!image.ok)throw Error('Geometry bake unavailable');
   const metadata=await info.json(),hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(creatureBakeIdentity(packed))))).map(n=>n.toString(16).padStart(2,'0')).join('');
   if(hash!==metadata.meshHash)throw Error('Geometry bake is stale; rebake the current mesh');
   const bytes=new Uint8Array(await image.arrayBuffer());let binary='';for(const byte of bytes)binary+=String.fromCharCode(byte);
   if(requestId!==request)return;
   for(const material of packed.materials){material.color='#ffffff';material.texture={width:metadata.size,height:metadata.size,png:'data:image/png;base64,'+btoa(binary)};material.surfaceMaps={};material.automotive={preset:'gltf-pbr',metalness:0,roughness:1};}
   model=packed;
   }
  }catch(e){if(requestId===request){error=e;$('meshStatus').textContent=e.message;}return;}
 }
 for(const clip of model?.animations||[])$('clip').add(new Option(clip.name,clip.id));
 const concept=creatureDefinition(id)?.production.concept;$('concept').disabled=!concept;$('concept').onclick=()=>window.open('/'+concept,'_blank','noopener');
 if(model){renderer ||= new ModelCanvasRenderer();renderer.frameModel(model);$('meshStatus').textContent=`WIP: ${model.faces.length.toLocaleString()} triangles · ${model.joints.length} joints · ${model.materials.length} materials. Geometry/material/animation inspection only; not gameplay accepted.`;}
 else $('meshStatus').textContent='No model produced yet. No substitute mesh is shown.';
 if(atlas)$('meshStatus').textContent=`Raw ${atlas.name} atlas · ${atlas.image.naturalWidth} × ${atlas.image.naturalHeight}. Matching packed LOD0 UVs; displayed without model lighting or material effects.`;
 frameComparison();drawCreatureViewer(0,false,true);
}
$('surface').onchange=()=>updateCreatureViewer(id);
$('lod').onchange=()=>updateCreatureViewer(id);$('clip').onchange=()=>{time=0;drawCreatureViewer(0,false,true);};
$('poseTime').oninput=()=>{time=Number($('poseTime').value);drawCreatureViewer(0,false,true);};
export function drawCreatureViewer(dt,playing,force=false,state=null){
 if(state)inspectionState=state;
 state=inspectionState;
 if(playing)time+=dt;
 const clip=model?.animations.find(c=>c.id===$('clip').value);if(clip){if(playing&&time>clip.duration)time=clip.loop?time%clip.duration:clip.duration;$('poseTime').max=clip.duration;$('poseTime').value=time;$('poseTimeLabel').textContent=time.toFixed(2)+' s';}
 // Keep debug inspection to 30 Hz; rules CPU metrics exclude rendering.
 const now=performance.now();if(!force&&now-lastDraw<33)return;lastDraw=now;
 const canvas=$('mesh'),ctx=canvas.getContext('2d');ctx.clearRect(0,0,canvas.width,canvas.height);
 if(!model||error)return;
 if(atlas){const scale=Math.min(canvas.width/atlas.image.naturalWidth,canvas.height/atlas.image.naturalHeight),w=atlas.image.naturalWidth*scale,h=atlas.image.naturalHeight*scale;ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(atlas.image,(canvas.width-w)/2,(canvas.height-h)/2,w,h);ctx.restore();$('componentStatus').textContent='';return;}
 try{
  const visual=$('surface').value==='runtime'&&state?.id===id?{componentDamage:Object.fromEntries(creatureDefinition(id).components.map(c=>[c.id,{damage:1-state.components[c.id].health/c.hp,failed:state.components[c.id].failed}]))}:null;
  const weights=creatureFailureParts(id).length&&state?.id===id?Object.fromEntries(creatureFailureParts(id).map(part=>[part,state.components[part].failed?1:0])):null;
  const pose=creatureDamagePose(model,$('clip').value,time,weights);
  if(rob?.object.visible)rob.update({time,animationState:'idle',locomotion:'idle',preview:true,weaponMode:'chainsaw'});
  renderer.draw(ctx,{x:0,y:0,w:canvas.width,h:canvas.height},model,{yaw:Number($('yaw').value),pitch:.12,zoom:1.15,clip:$('clip').value,time,pose,visual,wireframe:$('wire').checked,grid:true,gridSize:renderer.framing.extent*1.5});
  const showComponents=$('componentBounds').checked;
  const boxes=showComponents?componentOverlayGeometry(model,state?.id===id?state:null,$('component').value,{pose,clip:$('clip').value,time}):[];
  if(showComponents)drawComponentOverlay(ctx,renderer,boxes);
  const selected=boxes.find(b=>b.selected);$('componentStatus').textContent=showComponents?(selected?`${selected.component}: ${selected.status}. Bounds follow the preview pose; exposure follows the behavior simulation.`:state?.physical===false?'Intangible form: no damageable body components.'+(id==='residual'?' Inspect its anchor in gameplay.':''):'Choose a component below to highlight its bounds.') : '';
  if($('rig').checked){
   const matrices=jointMatrices(model,pose||sampleAnimation(model,$('clip').value,time)),point=id=>new T.Vector3().setFromMatrixPosition(matrices.get(id)).toArray();
   ctx.strokeStyle='#e6c46b';ctx.lineWidth=2;
   for(const j of model.joints){const p=renderer.project(point(j.id));if(j.parent){const a=renderer.project(point(j.parent));ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(p.x,p.y);ctx.stroke();}ctx.fillStyle='#ffe6a0';ctx.fillRect(p.x-2,p.y-2,4,4);}
   for(const [name,socket]of Object.entries(model.interactionSockets)){const p=renderer.project(new T.Vector3(...socket.position).applyMatrix4(matrices.get(socket.joint)).toArray());ctx.fillStyle='#ff8c9b';ctx.beginPath();ctx.arc(p.x,p.y,5,0,Math.PI*2);ctx.fill();ctx.font='14px system-ui';ctx.fillText(name,p.x+8,p.y);}
  }
 }catch(e){error=e;$('meshStatus').textContent='Renderer error: '+e.message;}
}
