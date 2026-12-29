import {dialoguePage} from '../character/dialogue-cdp.mjs';
import fs from 'node:fs';
const p=await dialoguePage();
const size=await p.evaluate(async()=>{if(designer.character.outfit!=='winter')throw Error('Select winter first');designer.renderer.setAnimationLoop(null);window.cinematicExport=new Uint8Array(await designer.exportGLB());return cinematicExport.length;});
const path='src/ui/characterStudio/benchmark/cait-winter.glb';
for(let offset=0;offset<size;offset+=524288){const chunk=await p.evaluate(offset=>{let text='';for(let i=offset;i<Math.min(offset+524288,cinematicExport.length);i+=8192)text+=String.fromCharCode(...cinematicExport.subarray(i,Math.min(i+8192,offset+524288,cinematicExport.length)));return btoa(text);},offset);fs.writeFileSync(path+'.tmp',Buffer.from(chunk,'base64'),{flag:offset?'a':'w'});}
fs.renameSync(path+'.tmp',path);console.log('Exported',size);await p.evaluate(()=>{delete window.cinematicExport;designer.resumeRendering();});p.close();
