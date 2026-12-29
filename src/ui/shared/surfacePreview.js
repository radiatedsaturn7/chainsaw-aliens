import * as T from '../../vendorBridge/three.js';
import {heightToNormal} from './surfaceGeometry.js';
export class SurfacePreview {
 constructor(){this.originals=new Map();this.maps=new Set();this.lights=new Map();this.angle=0;this.sweep=false;}
 remember(m){if(!this.originals.has(m))this.originals.set(m,{map:m.map,normalMap:m.normalMap,bumpMap:m.bumpMap,roughnessMap:m.roughnessMap,metalnessMap:m.metalnessMap,aoMap:m.aoMap,color:m.color.clone(),roughness:m.roughness,metalness:m.metalness,vertexColors:m.vertexColors,normalScale:m.normalScale?.clone(),emissive:m.emissive?.clone(),emissiveMap:m.emissiveMap,emissiveIntensity:m.emissiveIntensity,clearcoat:m.clearcoat,specularIntensity:m.specularIntensity,envMapIntensity:m.envMapIntensity,sheen:m.sheen});}
 restore(){for(const [m,s]of this.originals){for(const [k,v]of Object.entries(s)){if(v?.isColor||v?.isVector2)m[k]?.copy(v);else m[k]=v;}m.needsUpdate=true;}this.originals.clear();for(const t of this.maps)t.dispose();this.maps.clear();}
 reset(){this.restore();this.sweep=false;for(const [l,p]of this.lights)l.position.copy(p);this.lights.clear();}
 applyMaps(material,maps){this.remember(material);for(const [slot,image]of Object.entries(maps)){if(slot==='heightMap')continue;const t=new T.CanvasTexture(image);t.colorSpace=slot==='map'?T.SRGBColorSpace:T.NoColorSpace;this.maps.add(t);material[slot]=t;}if(maps.normalMap){material.bumpMap=null;material.normalScale?.set(1,1);}if(maps.map)material.color.set('white');if(maps.roughnessMap)material.roughness=1;material.needsUpdate=true;}
 mode(materials,mode){this.restore();if(mode==='full')return;
  for(const m of materials){this.remember(m);m.normalMap=m.bumpMap=null;m.metalnessMap=m.aoMap=null;m.metalness=0;
   if(mode==='clay'){m.map=m.roughnessMap=null;m.color.set('#b8b8b8');m.vertexColors=false;m.roughness=.7;}
   if(mode==='roughness'){m.map=m.roughnessMap;m.roughnessMap=null;m.color.setScalar(m.roughness??1);m.vertexColors=false;}
   if(mode==='color'||mode==='roughness'){m.roughness=1;m.clearcoat=0;m.sheen=0;m.specularIntensity=0;m.envMapIntensity=0;m.emissiveMap=m.map;m.emissive?.copy(m.color);m.emissiveIntensity=1;m.color.set('black');m.map=null;}
   if(mode==='checker'){const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d');for(let y=0;y<8;y++)for(let x=0;x<8;x++){ctx.fillStyle=(x+y)%2?'#263745':'#eef4ee';ctx.fillRect(x*64,y*64,64,64);ctx.fillStyle=(x+y)%2?'white':'black';ctx.font='18px sans-serif';ctx.fillText(`${x+1}:${y+1}`,x*64+8,y*64+34);}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;this.maps.add(t);m.map=t;m.color.set('white');m.roughnessMap=null;m.vertexColors=false;}
   if(mode==='test-normal'){const size=128,h=new Float32Array(size*size);for(let y=0;y<size;y++)for(let x=0;x<size;x++){const r=Math.hypot((x-64)/30,(y-64)/30);h[y*size+x]=Math.exp(-r*r*3);}const t=new T.DataTexture(heightToNormal(h,size,12),size,size,T.RGBAFormat);t.flipY=true;t.colorSpace=T.NoColorSpace;t.needsUpdate=true;this.maps.add(t);m.normalMap=t;m.normalScale?.set(1,1);m.map=m.roughnessMap=null;m.color.set('#aaaaaa');m.vertexColors=false;m.roughness=.45;}
   m.needsUpdate=true;
  }
 }
 tick(scene,dt){if(!this.sweep)return;this.angle+=dt*.6;scene.traverse(o=>{if(o.isDirectionalLight){if(!this.lights.has(o))this.lights.set(o,o.position.clone());const p=this.lights.get(o),c=Math.cos(this.angle),s=Math.sin(this.angle);o.position.set(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);}});}
}
export function installSurfacePreviewControls(container,{materials,scene,preview}){
 const d=document.createElement('details'),summary=document.createElement('summary');summary.textContent='Lighting & normal convention checks';d.append(summary);
 const label=document.createElement('label');label.textContent='Material view';const select=document.createElement('select');select.setAttribute('aria-label','Surface diagnostic view');for(const [value,text]of [['full','Full material'],['clay','Clay'],['color','Color only'],['roughness','Roughness'],['checker','Numbered checker'],['test-normal','Known raised bump (+Y normal)']])select.add(new Option(text,value));select.onchange=()=>preview.mode(materials(),select.value);label.append(select);d.append(label);
 const sweep=document.createElement('button');sweep.type='button';sweep.textContent='Start / stop light sweep';sweep.onclick=()=>{if(preview.sweep){preview.sweep=false;for(const [l,p]of preview.lights)l.position.copy(p);preview.lights.clear();}else preview.sweep=true;};d.append(sweep);
 const reset=document.createElement('button');reset.type='button';reset.textContent='Restore material and lighting';reset.onclick=()=>{preview.reset();select.value='full';};d.append(reset);
 const help=document.createElement('p');help.textContent='Full material uses this viewport’s renderer. The test normal is a raised bump, not a recess. Inspect under raking light. Exported game shading can differ: verify the saved model in the game. Color/roughness views isolate channels; they are not final shading.';d.append(help);container.append(d);return ()=>{preview.reset();d.remove();};
}

// Round-trip the exported asset through the same model material builder used in gameplay.
export async function openGameMaterialPreview(buffer){
 const [{openEditorPanel},{ModelCanvasRenderer},{importModelFiles}]=await Promise.all([import('./editorForm.js?v=panel-1'),import('../../model3d/ModelRender.js'),import('../../model3d/ModelImport.js')]);
 const model=await importModelFiles([new File([buffer],'character.glb',{type:'model/gltf-binary'})]),renderer=new ModelCanvasRenderer(),preview=new SurfacePreview();let frame,closed=false,yaw=.5,drag;
 const {content}=openEditorPanel('Exported game material preview',{onClose:()=>{closed=true;cancelAnimationFrame(frame);preview.reset();renderer.dispose();}}),canvas=document.createElement('canvas');canvas.width=600;canvas.height=400;canvas.style.cssText='width:100%;height:auto;touch-action:none';canvas.setAttribute('aria-label','Exported character using the gameplay model renderer');content.append(canvas);
 renderer.frameModel(model);const ctx=canvas.getContext('2d');const render=()=>{if(closed)return;preview.tick(renderer.scene,1/60);renderer.draw(ctx,{x:0,y:0,w:600,h:400},model,{revision:0,view:'orbit',yaw,pitch:.15});frame=requestAnimationFrame(render);};render();installSurfacePreviewControls(content,{materials:()=>renderer.root?.userData.materials||[],scene:renderer.scene,preview});
 canvas.onpointerdown=e=>{drag={x:e.clientX,yaw};canvas.setPointerCapture(e.pointerId);};canvas.onpointermove=e=>{if(drag)yaw=drag.yaw+(e.clientX-drag.x)*.01;};canvas.onpointerup=canvas.onpointercancel=()=>{drag=null;};
}

// Sample the actual color-map transform into UV0 without changing the unwrap.
export function colorAtlasImage(texture,size){
 if(!texture)return null;if(texture.channel)throw Error(`Color map uses UV${texture.channel}; remap it to UV0 before generating UV0 paint layers.`);
 const image=texture.image;if(!image?.width||!image?.height)throw Error('Wait for the color image to load');
 const source=document.createElement('canvas');source.width=image.width;source.height=image.height;const ctx=source.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0);const data=ctx.getImageData(0,0,source.width,source.height).data;
 const out=document.createElement('canvas');out.width=out.height=size;const target=out.getContext('2d'),pixels=target.createImageData(size,size),uv=new T.Vector2();texture.updateMatrix();
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){uv.set((x+.5)/size,1-(y+.5)/size);texture.transformUv(uv);const sx=Math.max(0,Math.min(source.width-1,Math.floor(uv.x*source.width))),sy=Math.max(0,Math.min(source.height-1,Math.floor(uv.y*source.height))),at=(sy*source.width+sx)*4;pixels.data.set(data.subarray(at,at+4),(y*size+x)*4);}target.putImageData(pixels,0,0);return out;
}
