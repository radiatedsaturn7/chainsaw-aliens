import fs from 'node:fs';import {load} from './glb.mjs';import {readPNG} from './png-read.mjs';
const root='artifacts/wardrobe-creases-v2',d=load(root+'/wardrobe-creases.glb');
const a=readPNG('artifacts/caits-wardrobe-repair-2/nevan-paler.png'),b=readPNG(root+'/nevan-paler.png');
let protectedPixels=0;for(let y=0;y<1024;y++)for(let x=0;x<1024;x++)if(Math.hypot((x-557)/62,(y-437)/83)<1||Math.hypot((x-557)/62,(y-578)/83)<1||Math.hypot((x-765)/58,(y-511)/67)<1){const i=(y*1024+x)*4;for(let k=0;k<4;k++)if(a.data[i+k]!==b.data[i+k])throw Error('Protected makeup changed');protectedPixels++;}
for(const m of d.g.materials){if(['Nevan_body','Nevan_legs'].includes(m.name))m.pbrMetallicRoughness.baseColorFactor=m.pbrMetallicRoughness.baseColorFactor.map((v,k)=>k===3?v:Math.min(1,v*[1.018,1.023,1.027][k]));if(m.name==='Nevan_face')m.pbrMetallicRoughness.baseColorTexture={...m.pbrMetallicRoughness.baseColorTexture,...d.texture(root+'/nevan-paler.png')};}
d.save(root+'/wardrobe-creases.glb');fs.writeFileSync(root+'/makeup-check.json',JSON.stringify({protectedPixels,makeupIdentical:true}));console.log('Nevan complexion applied; makeup pixels protected',protectedPixels);
