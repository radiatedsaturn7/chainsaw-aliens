import {connect,activeDesigner} from './browser.mjs';import {writeFile} from 'node:fs/promises';
const b=await connect(),p=await activeDesigner(b);
const result=await p.evaluate(()=>{
 const d=designer,control=[...document.querySelectorAll('#outer-hair-controls label')].find(x=>x.textContent==='Side-part crown sweeps')?.querySelector('input');
 if(!control)throw Error('Missing sweep control');
 const initial=JSON.stringify(d.snapshot()),before=d.runtime.characterData().meshes.find(m=>m.name==='Hair_crown_sweeps');
 if(!before||!control.checked)throw Error('Expected enabled sweeps');
 control.checked=false;control.onchange();if(d.runtime.characterData().meshes.some(m=>m.name==='Hair_crown_sweeps'))throw Error('Disable did not remove geometry');
 control.checked=true;control.onchange();
 if(JSON.stringify(d.snapshot())!==initial)throw Error('Roundtrip changed preset');
 const after=d.runtime.characterData().meshes.find(m=>m.name==='Hair_crown_sweeps');if(JSON.stringify(before)!==JSON.stringify(after))throw Error('Roundtrip changed geometry');
 d.renderer.setAnimationLoop(null);return {controlRoundtrip:true,triangles:after.index.length/3,bones:d.character.bones.length};
});await writeFile('artifacts/crown-flow/control-check.json',JSON.stringify(result,null,2));console.log(result);await b.close();
