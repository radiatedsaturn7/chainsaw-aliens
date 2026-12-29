import {connect,activeDesigner} from './browser.mjs';import {readFile} from 'node:fs/promises';
const b=await connect(),p=await activeDesigner(b),preset=JSON.parse(await readFile(process.env.HEAD_PRESET));
console.log(await p.evaluate(preset=>{const e=document.getElementById('sculpts');e.value=JSON.stringify(preset.localSculpts.filter(c=>!c.controlId));document.getElementById('apply-sculpts').click();document.getElementById('name').value=preset.name;return document.getElementById('status').textContent;},preset));await b.close();
