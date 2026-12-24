import fs from 'node:fs';import {gunzipSync} from 'node:zlib';
import {dialoguePage} from '../character/dialogue-cdp.mjs';
import {cutsceneDirection} from '../../src/cinematics/SceneDirection.js';
const root='data/server-storage/files/',manifest=JSON.parse(fs.readFileSync(root+'manifest.json')).folders;
const read=path=>{let b=fs.readFileSync(root+path);return JSON.parse(b[0]===31?gunzipSync(b):b);};
const shots=[],coverage=[];const seen=new Set();
for(const [name,path] of Object.entries(manifest.cutscenes)){
 const doc=read(path),clips=doc.clips.filter(c=>c.type==='image');coverage.push({name,shots:clips.length,dialogueLines:doc.clips.filter(c=>c.type==='text').length});
 for(const clip of clips){const direction=cutsceneDirection(doc,clip.startMs+Math.min(clip.durationMs/2,1500),clip),key=JSON.stringify([direction.setting,direction.camera,direction.focus,direction.driving,direction.cast,direction.propTarget]);if(seen.has(key))continue;seen.add(key);shots.push({name,asset:clip.assetId,direction});}
}
const targets=await(await fetch('http://127.0.0.1:9227/json/list')).json(),target=targets.find(t=>t.url.includes('cinematics/preview'));if(!target)throw Error('Open the cinematic review page');
const page=await dialoguePage(target.id);if(!process.argv.includes('--reuse'))await page.call('Page.navigate',{url:'http://localhost:8000/tools/cinematics/preview.html?audit=final'});
let ready=false;for(let i=0;i<300;i++){if(await page.evaluate(()=>!!window.review)){ready=true;break;}await new Promise(r=>setTimeout(r,500));}if(!ready)throw Error('Preview not ready');
await page.evaluate(()=>{review.paused=true;});const dir='artifacts/cinematics/final';fs.mkdirSync(dir,{recursive:true});
const results=[];
for(let i=0;i<shots.length;i++){
 const shot=shots[i];const result=await page.evaluate(({direction,i})=>{
  const renderer=review.renderer,canvas=renderer.render(direction,960,540);let valid=true;
  for(const actor of renderer.actors.values()){actor.root.updateMatrixWorld(true);for(const bone of actor.bones.values())if(!bone.matrixWorld.elements.every(Number.isFinite))valid=false;}
  if(!valid)throw Error('Non-finite cinematic pose '+i);
  return {png:canvas.toDataURL().split(',')[1],memory:renderer.renderer.info.memory};
 },{direction:shot.direction,i});
 const filename=String(i).padStart(2,'0')+'-'+shot.direction.setting+'.png';fs.writeFileSync(dir+'/'+filename,Buffer.from(result.png,'base64'));results.push({...shot,filename,memory:result.memory});console.log(i+1+'/'+shots.length,shot.name,shot.direction.camera);
}
const menus=read(manifest.menus['Game Menu']);fs.writeFileSync('artifacts/cinematics/coverage.json',JSON.stringify({cutscenes:coverage,menuScreens:menus.screens.map(s=>s.id),reviewedShots:results},null,2));
// Contact sheets are composed in-browser from the rendered artifacts.
for(let offset=0;offset<results.length;offset+=16){const png=await page.evaluate(async files=>{const c=document.createElement('canvas');c.width=1600;c.height=960;const ctx=c.getContext('2d');ctx.fillStyle='#101820';ctx.fillRect(0,0,c.width,c.height);for(let i=0;i<files.length;i++){const image=new Image();image.src='/artifacts/cinematics/final/'+files[i].filename;await image.decode();const x=(i%4)*400,y=Math.floor(i/4)*240;ctx.drawImage(image,x,y,400,225);ctx.fillStyle='white';ctx.font='12px sans-serif';ctx.fillText(files[i].name+' / '+files[i].direction.camera,x+4,y+237);}return c.toDataURL().split(',')[1];},results.slice(offset,offset+16));fs.writeFileSync(`${dir}/sheet-${offset/16}.png`,Buffer.from(png,'base64'));}
page.close();console.log('Verified',coverage.length,'cutscenes,',menus.screens.length,'menus,',results.length,'distinct shot setups');
