import {connect,activeDesigner} from './browser.mjs';import {writeFile,readFile} from 'node:fs/promises';
const b=await connect(),p=await activeDesigner(b),preset=JSON.parse(await readFile('artifacts/hair-flow/baseline/preset.json'));
const png=await p.evaluate(async preset=>{
 const {clusteredStrandTexture}=await import('/src/ui/characterStudio/hair-cluster-atlas.js');const t=clusteredStrandTexture(preset.hairAtlas);
 for(const m of new Set([...designer.character.mesh.material,designer.character.mats.hairstrands]))if(m.name==='hairstrands'){m.map=t;m.alphaTest=.32;m.needsUpdate=true;}
 return t.image.toDataURL();
},preset);
preset.surfaceMaterials.hairstrands.maps.map=png;
await writeFile('artifacts/hair-flow/procedural-atlas.png',Buffer.from(png.split(',')[1],'base64'));
await writeFile('artifacts/hair-flow/candidates/procedural.json',JSON.stringify(preset,null,2)+'\n');await b.close();
