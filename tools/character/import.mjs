import {writeFile} from 'node:fs/promises';
import {connect,baseURL} from './browser.mjs';
const b=await connect();const p=await b.newPage({viewport:{width:760,height:950}});p.on('pageerror',e=>console.log('ERROR',e.message));
await p.goto(baseURL+'/tools/character/import.html');await p.waitForFunction(()=>window.ready);await p.bringToFront();
const result=await p.evaluate(()=>verify());console.log(JSON.stringify(result));await writeFile('tools/character/import-result.json',JSON.stringify(result,null,2));
for(const clip of ['idle','walk','wave','tpose']){await p.evaluate(c=>draw(c,.6),clip);await p.screenshot({path:'tools/character/production-'+clip+'.png'});}
await b.close();
