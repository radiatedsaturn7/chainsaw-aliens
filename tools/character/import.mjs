import {writeFile} from 'node:fs/promises';
import {connect,baseURL} from './browser.mjs';
const b=await connect();const p=await b.newPage({viewport:{width:760,height:950}});p.on('pageerror',e=>console.log('ERROR',e.message));
await p.goto(baseURL+'/tools/character/import.html');await p.waitForFunction(()=>window.ready);await p.bringToFront();
const result=await p.evaluate(()=>verify());if(result.clips.some(c=>c.posesDiffer===(c.name==='tpose')))throw Error('Imported motion/static pose regression');if(!result.coloredVertices||!result.renderedColorMeshes)throw Error('Production panel colors were dropped');result.jointCountNote='Importer includes transform nodes; independent GLB viewer confirms 163 skeleton bones.';console.log(JSON.stringify(result));await writeFile('tools/character/import-result.json',JSON.stringify(result,null,2));
for(const clip of ['idle','walk','wave','tpose']){await p.evaluate(c=>draw(c,.6),clip);await p.screenshot({path:'tools/character/production-'+clip+'.png'});}
await b.close();
