import {writeFile} from 'node:fs/promises';
import {connect,baseURL} from './browser.mjs';const b=await connect();const p=await b.newPage({viewport:{width:1280,height:800}});const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message);});p.on('response',r=>{if(r.status()>=400)console.log('HTTP',r.status(),r.url());});
await p.goto(baseURL+'/index.html?hideFullscreenForTesting=1');await p.bringToFront();await p.waitForFunction(()=>window.__gameReady,{timeout:120000});
console.log('GAME READY');await p.evaluate(()=>window.__game.enterCharacterStudio());await p.waitForSelector('#character-studio-frame');const frame=p.frames().find(f=>f.url().includes('characterStudio'));
await frame.waitForFunction(()=>window.designer?.ready&&window.characterHost,null,{timeout:240000});console.log('DESIGNER READY');await frame.evaluate(()=>designer.renderer.setAnimationLoop(null));
const result=await frame.evaluate(()=>({name:designer.snapshot().name,host:Object.keys(characterHost),materials:Object.keys(designer.character.mats),clips:designer.runtime.clipsFor(designer.character).map(c=>c.name)}));console.log(JSON.stringify(result));
await p.screenshot({path:'tools/character/in-game-designer.png'});
await frame.locator('#host-file').click();await frame.getByRole('button',{name:'Open',exact:true}).click();await p.waitForTimeout(1000);await p.screenshot({path:'tools/character/project-open.png'});
await writeFile('tools/character/host-result.json',JSON.stringify({result,errors},null,2));await b.close();
