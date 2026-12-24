import {connect,activeDesigner} from './browser.mjs';
const b=await connect(),p=await activeDesigner(b);
console.log(JSON.stringify(await p.evaluate(()=>designer.character.parts.map(p=>({name:p.name,material:p.material.name,bounds:(p.geometry.computeBoundingBox(),[p.geometry.boundingBox.min.toArray(),p.geometry.boundingBox.max.toArray()])}))),null,2));await b.close();
