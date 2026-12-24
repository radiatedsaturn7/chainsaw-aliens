import {connect,activeDesigner} from './browser.mjs';import {readFile} from 'node:fs/promises';
const b=await connect(),p=await activeDesigner(b),preset=JSON.parse(await readFile(process.env.HEAD_PRESET));
await p.evaluate(preset=>{document.getElementById('iris-config').value=JSON.stringify(preset.iris);document.getElementById('apply-iris').click();},preset);console.log('Iris candidate applied');await b.close();
