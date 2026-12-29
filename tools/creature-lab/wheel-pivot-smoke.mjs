// Actual GameCore weapon adapters in the existing renderer; local CDP evidence.
import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';fs.mkdirSync(out,{recursive:true});
const movingStart=process.env.MOVING_TURN==='1';const creature=process.argv[2];assert(['caretaker','broadcaster','assembler','compactor','watcher','loader','excavator','conduit','demolisher','scroller','display'].includes(creature));
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Network.enable');await page.call('Network.setCacheDisabled',{cacheDisabled:true});await page.call('Network.setBypassServiceWorker',{bypass:true});await page.call('Page.bringToFront');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});
 await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});
 await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready,'Game initialization');
 const result=await page.evaluate(async ({creature,movingStart})=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');
  const level=createCreatureLabLevel();
  // Direction-change fixture uses an open bay; digging is tested separately.
  if(['excavator','demolisher'].includes(creature)){level.creatureLab.structures=[];level.tiles=level.tiles.map((row,y)=>y>=18?Array.from(row,(_,x)=>x===0||x===level.width-1||y>=21?'#':'.').join(''):row);}
  level.enemies=level.enemies.filter(e=>e.type==='creature-prototype:'+creature);
  g.enterEditor();g.applyWorldData(level);g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));
  const e=g.enemies.find(e=>e.creatureId===creature),input=g.input.isDown,rows=[],captures=[];g.input.isDown=()=>false;
  try{
   if(creature==='conduit'&&e.conduitDuct){e.x=e.conduitDuct.endX;e.y=e.conduitDuct.y;e.conduitDuct.phase='complete';}
   for(const from of [1,-1]){
    e.facing=from;e.pivotTurn=null;e.creatureState.phase='idle';e.creatureState.attack=null;e.window=null;
    if(movingStart){g.player.x=e.x+from*300;g.player.y=21*32-g.player.height/2-2;for(let i=0;i<30;i++)g.update(1/60);if(!e.moving)throw Error('Moving-turn fixture did not reach locomotion');g.camera.x=e.x-450;g.camera.y=280;g.draw();captures.push({name:'turn-'+from+'-approach',png:g.canvas.toDataURL()});}
    g.player.x=e.x-from*150;g.player.y=21*32-g.player.height/2-2;g.player.invulnTimer=10;
    let started=false,mid=false,last=from*Math.PI/2-.25,maxStep=0,attacksDuringTurn=0;
    for(let frame=0;frame<240;frame++){
     g.update(1/60);const v=e.getModelSceneVisual(),yaw=e.facing*Math.PI/2+v.model.rotation[1];maxStep=Math.max(maxStep,Math.abs(yaw-last));last=yaw;
     if(e.pivotTurn){if(movingStart&&!started){g.camera.x=e.x-450;g.camera.y=280;g.draw();captures.push({name:'turn-'+from+'-entry',png:g.canvas.toDataURL()});}started=true;if(e.window||e.creatureState.attack)attacksDuringTurn++;
      if(!mid&&e.pivotTurn.progress>=.5){mid=true;g.camera.x=e.x-450;g.camera.y=280;g.draw();captures.push({name:'turn-'+from+'-middle',png:g.canvas.toDataURL()});}
     }else if(started){g.camera.x=e.x-450;g.camera.y=280;g.draw();captures.push({name:'turn-'+from+'-end',png:g.canvas.toDataURL()});rows.push({from,facing:e.facing,frames:frame+1,maxStep,attacksDuringTurn});break;}
    }
   }
   return {rows,captures,errors:__creatureErrors};
  }finally{g.input.isDown=input;}
 },{creature,movingStart});
 for(const c of result.captures)fs.writeFileSync(out+'/'+creature+(movingStart?'-moving':'')+'-'+c.name+'.png',Buffer.from(c.png.split(',')[1],'base64'));delete result.captures;
 fs.writeFileSync(out+'/'+creature+(movingStart?'-moving':'')+'-turn-browser.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 assert.equal(result.rows.length,2);for(const row of result.rows){assert.equal(row.facing,-row.from);assert(row.maxStep<.13);assert.equal(row.attacksDuringTurn,0);}assert.equal(result.errors.length,0);
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
