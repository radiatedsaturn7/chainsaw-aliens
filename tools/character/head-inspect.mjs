import {connect,activeDesigner} from './browser.mjs';
import {writeFile} from 'node:fs/promises';
const b=await connect(),p=await activeDesigner(b);
const d=await p.evaluate(()=>{const a=designer.runtime.characterData().anatomy,points=[];for(let i=0;i<a.position.length;i+=3){const [x,y,z]=a.position.slice(i,i+3);if(Math.abs(x)<.004&&y>1.49&&y<1.52&&z>.12)points.push({i:i/3,p:[x,y,z]});}return {points,keys:Object.keys(a)};});
await writeFile('artifacts/head-likeness/mouth-section.json',JSON.stringify(d,null,2));console.log(d);await b.close();
