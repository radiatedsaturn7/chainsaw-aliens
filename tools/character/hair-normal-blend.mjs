import {connect,activeDesigner} from './browser.mjs';import {writeFile} from 'node:fs/promises';
const blend=Number(process.env.NORMAL_BLEND??.35);if(!Number.isFinite(blend)||blend<0||blend>1)throw Error('NORMAL_BLEND must be within 0–1');
const b=await connect(),p=await activeDesigner(b);
const preset=await p.evaluate(blend=>{document.getElementById('hair-normal-blend').value=blend;document.getElementById('compile-hair-atlas').onclick();designer.renderer.setAnimationLoop(null);return designer.snapshot();},blend);
if(process.env.HEAD_PRESET_OUT)await writeFile(process.env.HEAD_PRESET_OUT,JSON.stringify(preset,null,2)+'\n');console.log('Applied existing hair normal blend control:',blend);await b.close();
