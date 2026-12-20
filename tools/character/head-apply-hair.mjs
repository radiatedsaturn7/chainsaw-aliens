import {connect,activeDesigner} from './browser.mjs';import {readFile,writeFile} from 'node:fs/promises';
const preset=JSON.parse(await readFile(process.env.HEAD_PRESET)),b=await connect(),p=await activeDesigner(b);
const result=await p.evaluate(async hair=>{const key='codex-hair-comparison-trial',select=document.getElementById('hair-style');localStorage.setItem(key,JSON.stringify(hair));const option=new Option('Controlled hair comparison','local:'+key);select.add(option);select.value=option.value;
 try{await document.getElementById('apply-hair').onclick();designer.renderer.setAnimationLoop(null);return designer.snapshot();}finally{localStorage.removeItem(key);option.remove();}
},preset.hairstyle);
if(process.env.HEAD_PRESET_OUT)await writeFile(process.env.HEAD_PRESET_OUT,JSON.stringify(result,null,2)+'\n');console.log('Applied hairstyle through editor import');await b.close();
