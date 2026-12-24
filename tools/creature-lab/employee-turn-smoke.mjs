// Actual GameCore weapon adapters in the existing renderer; local CDP evidence.
import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';fs.mkdirSync(out,{recursive:true});
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Network.enable');await page.call('Network.setCacheDisabled',{cacheDisabled:true});await page.call('Network.setBypassServiceWorker',{bypass:true});await page.call('Page.bringToFront');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});
 await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});
 await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready,'Game initialization');
 const result=await page.evaluate(async()=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');
  const level=createCreatureLabLevel();level.enemies=level.enemies.filter(e=>e.type==='creature-prototype:employee');
  g.enterEditor();g.applyWorldData(level);g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));
  const e=g.enemies.find(e=>e.creatureId==='employee'),input=g.input.isDown,rows=[],captures=[];g.input.isDown=()=>false;
  try{
   for(const from of [1,-1]){
    e.facing=from;e.chairTurn=null;e.creatureState.phase='idle';e.creatureState.attack=null;e.window=null;
    g.player.x=e.x-from*150;g.player.y=21*32-g.player.height/2-2;g.player.invulnTimer=10;
    let started=false,mid=false,last=from*Math.PI/2-.25,maxStep=0,attacksDuringTurn=0;
    for(let frame=0;frame<150;frame++){
     g.update(1/60);const v=e.getModelSceneVisual(),yaw=e.facing*Math.PI/2+v.model.rotation[1];maxStep=Math.max(maxStep,Math.abs(yaw-last));last=yaw;
     if(e.chairTurn){started=true;if(e.window||e.creatureState.attack)attacksDuringTurn++;
      if(!mid&&e.chairTurn.progress>=.5){mid=true;g.camera.x=e.x-450;g.camera.y=280;g.draw();captures.push({name:'turn-'+from+'-middle',png:g.canvas.toDataURL()});}
     }else if(started){g.camera.x=e.x-450;g.camera.y=280;g.draw();captures.push({name:'turn-'+from+'-end',png:g.canvas.toDataURL()});rows.push({from,facing:e.facing,frames:frame+1,maxStep,attacksDuringTurn});break;}
    }
   }
   return {rows,captures,errors:__creatureErrors};
  }finally{g.input.isDown=input;}
 });
 for(const c of result.captures)fs.writeFileSync(out+'/employee-'+c.name+'.png',Buffer.from(c.png.split(',')[1],'base64'));delete result.captures;
 fs.writeFileSync(out+'/employee-turn-browser.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 assert.equal(result.rows.length,2);for(const row of result.rows){assert.equal(row.facing,-row.from);assert(row.maxStep<.13);assert.equal(row.attacksDuringTurn,0);}assert.equal(result.errors.length,0);
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
