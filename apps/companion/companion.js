import * as T from '../../src/ui/characterStudio/vendor/three.module.js';
import {GLTFLoader} from '../../src/ui/characterStudio/vendor/GLTFLoader.js';
import {OrbitControls} from '../../src/ui/characterStudio/vendor/OrbitControls.js';
import {createCharacterLighting} from '../../src/ui/characterStudio/lighting.js';

const el=id=>document.getElementById(id);
const status=el('status'), motion=el('motion');
let mixer, action, clips=[], desired={gesture:'idle',dialogue:''};
const bridge=window.parent!==window;
let ready=false, seq=0;
const pending=new Map();
function rpc(method,params){
  const id=++seq;
  return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>{pending.delete(id);reject(Error('Host request timed out'));},8000);
    pending.set(id,{resolve,reject,timer});
    parent.postMessage({jsonrpc:'2.0',id,method,params},'*');
  });
}
function notify(method,params={}){parent.postMessage({jsonrpc:'2.0',method,params},'*');}
function apply(data){
  if(!data||typeof data!=='object')return;
  if(typeof data.dialogue==='string')el('dialogue').textContent=data.dialogue.slice(0,2000);
  if(typeof data.gesture==='string')desired.gesture=data.gesture;
  if(!mixer)return;
  const clip=clips.find(c=>c.name.toLowerCase()===desired.gesture.toLowerCase());
  if(!clip){status.textContent='Gesture unavailable: '+desired.gesture;return;}
  motion.value=clip.name;
  const next=mixer.clipAction(clip);
  if(action!==next){next.reset().play();if(action)action.crossFadeTo(next,.25,false);action=next;}
  status.textContent='Cait · '+clip.name+(ready?' · connected':' · preview');
}
window.addEventListener('message',e=>{
  if(e.source!==parent||!bridge||e.data?.jsonrpc!=='2.0')return;
  const m=e.data;
  if(m.id!==undefined&&pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);clearTimeout(p.timer);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);}
  if(m.method==='ui/notifications/tool-result')apply(m.params?.structuredContent);
});
if(bridge){
  rpc('ui/initialize',{appInfo:{name:'RTG Companion',version:'0.1.0'},appCapabilities:{},protocolVersion:'2026-01-26'}).then(()=>{
    ready=true;notify('ui/notifications/initialized');apply(window.openai?.toolOutput);
  }).catch(e=>{status.textContent=e.message;});
}
el('chat').addEventListener('submit',async e=>{
  e.preventDefault();const input=el('message'), text=input.value.trim();if(!text)return;
  if(!ready){status.textContent='Standalone preview: connect through an MCP host to send messages.';return;}
  try{await rpc('ui/message',{role:'user',content:[{type:'text',text}]});input.value='';}catch(e){status.textContent=e.message;}
});
el('expand').onclick=async()=>{try{if(window.openai?.requestDisplayMode)await window.openai.requestDisplayMode({mode:'fullscreen'});else await el('stage').requestFullscreen();}catch(e){status.textContent=e.message;}};
motion.onchange=()=>apply({gesture:motion.value});
try{
  const renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.toneMapping=T.ACESFilmicToneMapping;
  const stage=el('stage');stage.append(renderer.domElement);
  const scene=new T.Scene();scene.background=new T.Color('#292e36');
  const camera=new T.PerspectiveCamera(33,1,.01,100);camera.position.set(0,.86,3.5);
  const orbit=new OrbitControls(camera,renderer.domElement);orbit.target.set(0,.86,0);orbit.update();
  const lighting=createCharacterLighting(T,renderer,scene);lighting.apply({preset:'neutral'});
  const floor=new T.Mesh(new T.PlaneGeometry(12,12),new T.MeshStandardMaterial({color:0x343b43}));floor.rotation.x=-Math.PI/2;scene.add(floor);
  const resize=()=>{const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();};new ResizeObserver(resize).observe(stage);resize();
  // Decode embedded GLB images directly, avoiding sandboxed blob URLs.
  const textureStats={decoded:0,failed:0};
  const loader=new GLTFLoader();
  if(typeof createImageBitmap==='function')loader.register(parser=>{
    const original=parser.loadImageSource.bind(parser);
    const directCache=new Map();
    parser.loadImageSource=function(index,imageLoader){
      const source=parser.json.images?.[index];
      if(source?.bufferView===undefined)return original(index,imageLoader);
      if(directCache.has(index))return directCache.get(index).then(texture=>texture.clone());
      const promise=parser.getDependency('bufferView',source.bufferView).then(async bytes=>{
        try{
          const bitmap=await createImageBitmap(new Blob([bytes],{type:source.mimeType}),{premultiplyAlpha:'none',colorSpaceConversion:'none'});
          const texture=new T.Texture(bitmap);
          texture.needsUpdate=true;
          textureStats.decoded++;
          return texture;
        }catch(error){
          console.warn('Companion direct texture decode failed',index,error);
          try{return await original(index,imageLoader);}
          catch(fallbackError){textureStats.failed++;throw fallbackError;}
        }
      });
      directCache.set(index,promise);
      return promise;
    };
    return {name:'RTG_companion_embedded_images'};
  });
  const gltf=await loader.loadAsync(new URL('../../src/ui/characterStudio/benchmark/cait-benchmark-chainsaw.glb',import.meta.url).href);
  const mapped=new Set();
  gltf.scene.traverse(node=>{if(node.isMesh)for(const material of [].concat(node.material||[]))for(const value of Object.values(material))if(value?.isTexture)mapped.add(value);});
  const diagnostics=document.createElement('small');
  diagnostics.style.cssText='display:block;color:inherit;opacity:.8;overflow-wrap:anywhere';
  diagnostics.textContent='Texture decoder v2 · '+textureStats.decoded+' direct images · '+textureStats.failed+' failed · '+mapped.size+' material textures';
  status.insertAdjacentElement('afterend',diagnostics);
  scene.add(gltf.scene);mixer=new T.AnimationMixer(gltf.scene);clips=gltf.animations;
  for(const c of clips){const opt=document.createElement('option');opt.value=opt.textContent=c.name;motion.append(opt);}
  if(!clips.length)status.textContent='Character loaded; no animation clips in export.';
  else apply(desired);
  let last=performance.now();renderer.setAnimationLoop(now=>{mixer.update(Math.min(.1,(now-last)/1000));last=now;renderer.render(scene,camera);});
}catch(e){status.textContent='Character preview failed: '+e.message;}
