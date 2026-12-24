import {connect,activeDesigner} from './browser.mjs';import {readFile} from 'node:fs/promises';
const b=await connect(),p=await activeDesigner(b),preset=JSON.parse(await readFile(process.env.HEAD_PRESET||'artifacts/head-likeness/candidates/01-cheeks.json'));
await p.evaluate(async preset=>{await designer.applyDefinition(preset);designer.renderer.setAnimationLoop(null);},preset);await p.waitForFunction(()=>designer.ready,null,{polling:100,timeout:600000});console.log('Applied',preset.name);await b.close();
