import {curvatureColors} from './curvature.js';
import * as T from './vendor/three.module.js';
import {OrbitControls} from './vendor/OrbitControls.js';
import {loadAssets,makeCait,pose,characterData,faceControls,updateFaceControls,smoothNormals} from './model.js';
const $=id=>document.getElementById(id),stage=$('stage'),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(1);renderer.setClearColor('#34383b');renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1;stage.prepend(renderer.domElement);
const scene=new T.Scene();scene.add(new T.HemisphereLight(0xffffff,0x6e7377,1.25));
for(const [position,power] of [[[2,3,4],2], [[-3,2,3],1],[[1,3,-3],.8]]){const l=new T.DirectionalLight(0xffffff,power);l.position.set(...position);scene.add(l);}
const envScene=new T.Scene();envScene.background=new T.Color('#34383b');for(const [x,y,z] of [[-3,2,2],[3,3,1],[0,4,-2]]){const box=new T.Mesh(new T.PlaneGeometry(2,3),new T.MeshBasicMaterial({color:new T.Color(2,2,2),side:T.DoubleSide}));box.position.set(x,y,z);box.lookAt(0,1,0);envScene.add(box);}const pmrem=new T.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(envScene,.05).texture;scene.environmentIntensity=.35;pmrem.dispose();
let camera=new T.OrthographicCamera(-.8,.8,.95,-.95,.01,20);const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=false;
const snapshotURL=new URLSearchParams(location.search).get('model');await loadAssets(snapshotURL||'./assets/character.json');const data=characterData(),models={};for(const name of ['classic','casual','anatomy']){models[name]=makeCait(name);scene.add(models[name].root);}
const originals=new Map();for(const c of Object.values(models))originals.set(c,c.mesh.material);
let mode='textured';
const originalColors=new Map(Object.values(models).map(c=>[c,c.mesh.geometry.attributes.color]));
const curvatureCache=new Map();
const alphaMasks=new WeakMap();
function alphaMask(m){if(!m.alphaTest||!m.map)return null;if(alphaMasks.has(m.map))return alphaMasks.get(m.map);
 const source=m.map,c=document.createElement('canvas');c.width=source.image.width;c.height=source.image.height;const ctx=c.getContext('2d');ctx.drawImage(source.image,0,0);const pixels=ctx.getImageData(0,0,c.width,c.height);for(let i=0;i<pixels.data.length;i+=4){const a=pixels.data[i+3];pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=a;pixels.data[i+3]=255;}ctx.putImageData(pixels,0,0);const t=new T.CanvasTexture(c);t.wrapS=source.wrapS;t.wrapT=source.wrapT;t.repeat.copy(source.repeat);t.offset.copy(source.offset);t.channel=source.channel;alphaMasks.set(source,t);return t;}

function surface(value){mode=value;for(const c of Object.values(models)){
 if(value==='curvature'){if(!curvatureCache.has(c)){const ids=new Set(originals.get(c).map((m,i)=>m===c.mats.skin?i:-1));curvatureCache.set(c,curvatureColors(c.mesh.geometry,ids));}c.mesh.geometry.setAttribute('color',curvatureCache.get(c));}else if(originalColors.get(c))c.mesh.geometry.setAttribute('color',originalColors.get(c));else c.mesh.geometry.deleteAttribute('color');
 if(c.mesh.material!==originals.get(c))for(const m of [].concat(c.mesh.material))m.dispose();
 c.mesh.material=value==='textured'?originals.get(c):originals.get(c).map(m=>{
 if(value==='no-ao'||value==='no-normal'){const clone=m.clone();if(value==='no-ao'){clone.aoMap=null;clone.aoMapIntensity=0}else{clone.normalMap=null;clone.bumpMap=null}return clone;}
 if(value==='curvature')return new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const alpha=alphaMask(m),common={side:T.DoubleSide,alphaMap:alpha,alphaTest:m.alphaTest||0};
 if(value==='albedo')return new T.MeshBasicMaterial({map:m.map,color:m.color,vertexColors:m.vertexColors,transparent:m.transparent,opacity:m.opacity,...common,alphaMap:null,depthWrite:m.depthWrite,toneMapped:false});
 if(value==='alpha-only')return new T.MeshBasicMaterial({map:alpha,color:alpha?'#ffffff':'#111111',side:T.DoubleSide,toneMapped:false});
 if(value==='silhouette')return new T.MeshBasicMaterial({color:'#111315',...common});
 return new T.MeshStandardMaterial({color:'#969b9e',roughness:.82,metalness:0,side:T.DoubleSide,wireframe:value==='wire',...(value==='opaque-cards'?{}:common)});
 });}}

function setView(view){
 const aspect=stage.clientWidth/stage.clientHeight;let target=new T.Vector3(0,.84,0),half=.91,angle=0,distance=4;
 if(['face','portrait','profile','hair','hair-side','hair-rear','hair-top','eyes','mouth'].includes(view)){target.set(0,1.555,.035);half=view==='hair'?.185:.155;}
 if(view==='eyes'){target.set(0,1.572,.115);half=.065;}
 if(view==='mouth'){target.set(0,1.525,.12);half=.055;}
 if(view==='vest-top'){target.set(0,1.30,.025);half=.24;}
 if(view==='vest'){target.set(0,1.15,.025);half=.29;}
 if(view==='legs'){target.set(0,.48,.025);half=.49;}
 if(view==='side'||view==='profile'||view==='hair-side')angle=Math.PI/2;
 if(view==='rear'||view==='hair-rear')angle=Math.PI;
 if(view==='three-quarter'||view==='portrait')angle=view==='portrait'?.32:.43;
 if(view==='portrait'){camera=new T.PerspectiveCamera(30,aspect,.01,20);distance=.66;}
 else camera=new T.OrthographicCamera(-half*aspect,half*aspect,half,-half,.01,20);
 camera.position.set(target.x+Math.sin(angle)*distance,target.y+(view==='portrait'?.015:0),target.z+Math.cos(angle)*distance);if(view==='hair-top'||view==='vest-top')camera.position.set(target.x,target.y+distance,target.z+.001);camera.userData.half=half;camera.lookAt(target);controls.object=camera;controls.target.copy(target);controls.update();render();
}
function neutral(c){pose(c,'tpose',0);pose(c,'idle',0);for(const b of c.bones){if(/upperleg|lowerleg|foot|spine|head/.test(b.name))b.quaternion.identity();}c.byName.root.position.copy(c.rest.get('root'));c.root.updateMatrixWorld(true);}
function updatePose(){const t=+$('time').value,mode=$('pose').value;for(const [name,c] of Object.entries(models)){c.root.visible=name===$('outfit').value;if(mode==='neutral')neutral(c);else if(mode.endsWith('-test')){pose(c,'idle',0);const n=c.byName;if(mode==='shoulder-test'){n.upperarm01_L.rotateZ(.9);n.upperarm01_R.rotateZ(-.9);}if(mode==='elbow-test'){n.lowerarm01_L.rotateX(-1.3);n.lowerarm01_R.rotateX(-1.3);}if(mode==='hip-test')n.upperleg01_L.rotation.x=-.9;if(mode==='knee-test'){n.upperleg01_L.rotation.x=-.35;n.lowerleg01_L.rotation.x=1.35;}c.root.updateMatrixWorld(true);}else pose(c,mode,t*(mode==='walk'?1.3:mode==='wave'?3.6:6));}render();}
function overlay(){const ref=$('ref').value,img=$('reference');img.style.display=ref?'block':'none';img.src=ref==='portrait'?'references/cait-user-original.jpg':'references/cait-user-gamerguides.png';img.style.opacity=$('opacity').value;img.style.transform='translate(calc(-50% + '+$('ref-x').value+'px),calc(-50% + '+$('ref-y').value+'px)) scale('+$('ref-scale').value+')';}
function render(){renderer.render(scene,camera);const canvas=$('marks');canvas.width=stage.clientWidth;canvas.height=stage.clientHeight;const ctx=canvas.getContext('2d');ctx.clearRect(0,0,canvas.width,canvas.height);if($('landmarks').checked){const c=models[$('outfit').value];ctx.fillStyle='#c7e588';ctx.font='11px system-ui';for(const name of ['head','neck01','upperarm01_L','upperarm01_R','upperleg01_L','upperleg01_R','lowerleg01_L','lowerleg01_R','foot_L','foot_R']){const v=c.byName[name].getWorldPosition(new T.Vector3()).project(camera),x=(v.x+1)*canvas.width/2,y=(1-v.y)*canvas.height/2;ctx.beginPath();ctx.arc(x,y,3,0,7);ctx.fill();ctx.fillText(name,x+5,y);}}}
function measure(){const p=data.anatomy.position;function width(y,limit){let lo=Infinity,hi=-Infinity;for(let i=0;i<p.length;i+=3)if(Math.abs(p[i+1]-y)<.008&&Math.abs(p[i])<limit){lo=Math.min(lo,p[i]);hi=Math.max(hi,p[i]);}return hi-lo;}
 const metrics={height:data.height,shoulders:width(1.37,.28),waist:width(1.07,.18),hips:width(.89,.24),jaw:width(1.487,.09),neck:width(1.44,.085),kneeHeight:data.bones.find(b=>b.name==='lowerleg01_L').head[1]};
 $('measurements').textContent=Object.entries(metrics).map(([k,v])=>k+': '+(v*1000).toFixed(1)+' mm · '+(v/data.height*100).toFixed(1)+'% H').join('\n');return metrics;}
for(const id of ['ref','opacity','ref-scale','ref-x','ref-y'])$(id).oninput=overlay;
$('view').onchange=()=>setView($('view').value);$('outfit').onchange=updatePose;$('pose').onchange=updatePose;$('time').oninput=updatePose;$('surface').onchange=()=>{surface($('surface').value);render();};$('landmarks').onchange=render;
$('reset').onclick=()=>{$('view').value='front';$('pose').value='neutral';$('surface').value='textured';$('ref').value='';surface('textured');overlay();updatePose();setView('front');};
$('save').onclick=()=>{render();const a=document.createElement('a');a.href=renderer.domElement.toDataURL();a.download='character-'+$('view').value+'.png';a.click();};
controls.addEventListener('change',render);new ResizeObserver(()=>{renderer.setSize(stage.clientWidth,stage.clientHeight);setView($('view').value);}).observe(stage);
updatePose();setView('front');$('status').textContent='Neutral comparison · 1.68 m · Y up';
function hideMaterials(names=[]){for(const c of Object.values(models))for(const [i,m] of originals.get(c).entries()){const key=Object.keys(c.mats).find(k=>c.mats[k]===m);c.mesh.material[i].visible=!names.includes(key);}render();}
function isolateParts(pattern=''){for(const c of Object.values(models)){const groups=c.mesh.geometry.groups;if(!c.originalGroupCounts)c.originalGroupCounts=groups.map(g=>g.count);groups.forEach((g,i)=>g.count=!pattern||new RegExp(pattern).test(c.parts[i].name)?c.originalGroupCounts[i]:0);}render();}
window.inspection={isolateParts,hideMaterials,models,scene,renderer,get camera(){return camera;},setView,surface,render,measure,updatePose,data,controls};
measure();

const makeup=document.createElement('details');makeup.innerHTML='<summary>Procedural face layers</summary><div id="face-fields"></div><label>Falloff curves (normalized points)<textarea id="falloffs" rows="7" style="width:100%"></textarea></label><button id="apply-face">Apply layers</button><button id="save-face">Save preset</button><p id="face-error"></p>';document.querySelector('aside').append(makeup);
const settings=faceControls();for(const key of ['oralPigment','pigmentation','eyeshadow','eyeliner','underEye','lipPigment','blush','noseRedness','browPigmentation','freckles','freckleDensity','weathering','pores','skinRoughness']){const label=document.createElement('label');label.textContent=key+' ';const input=document.createElement('input');Object.assign(input,{type:'range',min:0,max:1,step:.01,value:settings[key],id:'face-'+key});label.append(input);$('face-fields').append(label);}
$('falloffs').value=JSON.stringify(settings.curves,null,2);
function readFace(){const s=faceControls();for(const key of ['oralPigment','pigmentation','eyeshadow','eyeliner','underEye','lipPigment','blush','noseRedness','browPigmentation','freckles','freckleDensity','weathering','pores','skinRoughness'])s[key]=+$('face-'+key).value;s.curves=JSON.parse($('falloffs').value);for(const name of ['shadow','liner','lips','blush']){const c=s.curves[name];if(!Array.isArray(c)||c.length<2||c.some((p,i)=>p.length!==2||p.some(v=>!Number.isFinite(v)||v<0||v>1)||(i&&p[0]<=c[i-1][0])))throw Error('Curves need increasing X values and X/Y in [0,1].');}return s;}
$('apply-face').onclick=()=>{try{const maps=updateFaceControls(readFace());for(const c of Object.values(models)){Object.assign(c.mats.skin,{map:maps.map,roughnessMap:maps.roughness,normalMap:maps.normal});c.mats.skin.needsUpdate=true;}$('face-error').textContent='Applied to this comparison session.';render();}catch(e){$('face-error').textContent=e.message;}};
$('save-face').onclick=()=>{try{const url=URL.createObjectURL(new Blob([JSON.stringify(readFace(),null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='face-material-preset.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch(e){$('face-error').textContent=e.message;}};

// Local sculpt previews are additive to the saved checkpoint; Save exports controls, not geometry.
const {sculptPoint,validateSculpts}=await import('./surface-sculpt.js');
const sculptPanel=document.createElement('details');sculptPanel.innerHTML='<summary>Local surface sculpt</summary><p>Preview additional local corrections. Save the controls to retain them in a build.</p><textarea id="sculpt-controls" rows="12" style="width:100%">[]</textarea><button id="sculpt-preview">Preview controls</button><button id="sculpt-reset">Reset preview</button><button id="sculpt-save">Save controls</button><p id="sculpt-error"></p>';document.querySelector('aside').append(sculptPanel);
const sculptRest=new Map(Object.values(models).map(c=>[c,{position:c.mesh.geometry.attributes.position.array.slice(),normal:c.mesh.geometry.attributes.normal.array.slice()}]));
function previewSculpt(controls){validateSculpts(controls);for(const c of Object.values(models)){const g=c.mesh.geometry,p=g.attributes.position,saved=sculptRest.get(c),rest=saved.position;p.array.set(rest);const ids=new Set();for(const group of g.groups){const m=originals.get(c)[group.materialIndex];if(m!==c.mats.skin)continue;for(let i=group.start;i<group.start+group.count;i++)ids.add(g.index.getX(i));}for(const i of ids)p.setXYZ(i,...sculptPoint(Array.from(rest.slice(i*3,i*3+3)),controls));p.needsUpdate=true;if(!controls.length){g.attributes.normal.array.set(saved.normal);g.attributes.normal.needsUpdate=true;}else{g.computeVertexNormals();const n=g.attributes.normal;for(let i=0;i<n.count;i++)if(!ids.has(i))n.setXYZ(i,...saved.normal.slice(i*3,i*3+3));}}render()}
$('sculpt-preview').onclick=()=>{try{previewSculpt(JSON.parse($('sculpt-controls').value));$('sculpt-error').textContent='Preview applied. Saved model and exports are unchanged.'}catch(e){$('sculpt-error').textContent=e.message}};
$('sculpt-reset').onclick=()=>previewSculpt([]);
$('sculpt-save').onclick=()=>{try{const controls=validateSculpts(JSON.parse($('sculpt-controls').value)),a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(controls,null,2)],{type:'application/json'}));a.href=url;a.download='local-sculpt-controls.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}catch(e){$('sculpt-error').textContent=e.message}};

// Geometry-only checkpoint swaps keep maps, pose, exposure and cameras identical.
async function loadGeometrySnapshot(url){
 const response=await fetch(url,{cache:'no-store'});if(!response.ok)throw Error('Snapshot unavailable');const snapshot=await response.json();
 for(const c of Object.values(models)){
  const candidates=c.outfit==='anatomy'?[snapshot.anatomy]:snapshot.meshes;
  for(const entry of c.mesh.userData.materialParts){
   const part=c.parts.find(p=>p.name===entry.name),source=candidates.find(p=>p.name===entry.name);
   if(!source||source.material!=='skin')continue;
   if(source.position.length!==entry.vertexCount*3||source.index.length!==part.geometry.index.count)throw Error('Snapshot topology mismatch: '+entry.name);
   for(let i=0;i<source.index.length;i++)if(source.index[i]!==part.geometry.index.getX(i))throw Error('Snapshot index mismatch');
   part.geometry.attributes.position.array.set(source.position);part.geometry.attributes.position.needsUpdate=true;part.geometry.computeVertexNormals();smoothNormals(part.geometry);
   for(const name of ['position','normal']){const a=c.mesh.geometry.attributes[name];a.array.set(part.geometry.attributes[name].array,entry.vertexOffset*3);a.needsUpdate=true;}
  }
  c.mesh.geometry.computeBoundingSphere();curvatureCache.delete(c);sculptRest.set(c,{position:c.mesh.geometry.attributes.position.array.slice(),normal:c.mesh.geometry.attributes.normal.array.slice()});
 }
 surface(mode);render();
}
window.inspection.loadGeometrySnapshot=loadGeometrySnapshot;
