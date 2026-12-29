import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9239';const out='artifacts/lab-environment';fs.mkdirSync(out,{recursive:true});
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Network.enable');await page.call('Network.setCacheDisabled',{cacheDisabled:true});await page.call('Network.setBypassServiceWorker',{bypass:true});await page.call('Emulation.setDeviceMetricsOverride',{width:1280,height:800,deviceScaleFactor:1,mobile:false});
 await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.labErrors=[];window.addEventListener("error",e=>labErrors.push(e.message));'});
 await page.call('Page.navigate',{url:'http://127.0.0.1:8000/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready,await page.evaluate(()=>labErrors));
 const result=await page.evaluate(async()=>{
 const g=__game,{createCombatTestLevel}=await import('/src/combat/CombatTestArena.js');const level=createCombatTestLevel();level.combatTest.enabled=false;level.enemies=[];
 g.enterEditor();g.applyWorldData(level);g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;g.enemies=[];g.friendlyCompanion=null;
 const records=[];for(const airborne of [false,true])for(const dir of [-1,1]){g.player.x=airborne?(dir>0?1205:1451):(dir>0?1184:1472);g.player.y=airborne?600:655;g.player.speed=240;g.player.vx=0;g.player.vy=0;g.player.onGround=!airborne;g.input.isDown=k=>k===(dir>0?'right':'left');g.input.wasPressed=()=>false;g.input.isGamepadDown=()=>false;let min=655;for(let i=0;i<120;i++){g.update(1/60);min=Math.min(min,g.player.y);}records.push({airborne,dir,x:g.player.x,y:g.player.y,min,state:g.state});}return records;
 });console.log(JSON.stringify(result));for(const r of result){assert(r.dir>0?r.x>1450:r.x<1200,JSON.stringify(r));assert(Math.abs(r.y-655)<1,JSON.stringify(r));}fs.writeFileSync(out+'/ramp-gameplay.json',JSON.stringify(result,null,2));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
