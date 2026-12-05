import {connect,activeDesigner} from './browser.mjs';import {readFile} from 'node:fs/promises';
const b=await connect(),p=await activeDesigner(b),preset=JSON.parse(await readFile(process.env.HEAD_PRESET));
await p.evaluate(preset=>{const h=preset.hairstyle;document.getElementById('foundation-config').value=JSON.stringify({scalp:h.scalp,volume:h.volume,collision:h.collision,clusters:h.clusters});document.getElementById('apply-foundation').click();},preset);console.log('Hair cluster construction applied through designer');await b.close();
