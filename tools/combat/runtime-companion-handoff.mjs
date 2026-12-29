import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9239';const base=process.env.LAB_URL||'http://127.0.0.1:8000';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Network.enable');await page.call('Network.setCacheDisabled',{cacheDisabled:true});await page.call('Network.setBypassServiceWorker',{bypass:true});await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);

 const result=await page.evaluate(async()=>{
 const g=__game,{createCombatTestLevel}=await import('/src/combat/CombatTestArena.js'),{tryFinisher}=await import('/src/combat/CombatRuntime.js');
 const definitions=await(await fetch('/src/content/combat-test-actors.json')).json();for(const d of definitions)g.registerRuntimeActorDefinition(d);
 const level=createCombatTestLevel();level.enemies=[];level.combatTest.enabled=false;
 g.enterEditor();g.applyWorldData(level);g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
 const p=g.player;p.x=450;p.y=21*32-p.height/2-1;p.onGround=true;p.invulnTimer=0;
 const e=g.spawnEnemyByType('custom:husk',p.x+60,21*32-33,{preferRuntimeDefinition:true});e.health=1;
 const c=g.spawnFriendlyCompanion(p.x-70,p.y,{modelRef:'Cait Winter'});c.onGround=true;
 if(!tryFinisher(g,e,'cait-handoff-punch'))throw Error('Handoff not admitted');
 for(let i=0;i<109;i++)g.update(1/60);
 const detached=!!g.companionFinisher&&!g.combatFinisher, x=p.x, time=g.companionFinisher?.time;
 const originalDown=g.input.isDown;g.input.isDown=action=>action==='right';
 for(let i=0;i<10;i++)g.update(1/60);
 g.input.isDown=originalDown;
 const moved=p.x-x, advanced=g.companionFinisher?.time>time;
 const protectedTarget=g.canPlayerDamageEnemyByZones(e,{x:e.x-100,y:e.y-100,w:200,h:200})===false;
 const other=g.spawnEnemyByType('custom:husk',p.x+60,21*32-33,{preferRuntimeDefinition:true});other.health=1;
 const admitted=tryFinisher(g,other,'boot'), simultaneous=!!g.combatFinisher&&!!g.companionFinisher;
 for(let i=0;i<240;i++)g.update(1/60);
 return {detached,moved,advanced,protectedTarget,admitted,simultaneous,firstDead:e.dead,secondDead:other.dead,released:!g.combatFinisher&&!g.companionFinisher&&!c.finisherLocked,errors:__creatureErrors};
 });console.log(JSON.stringify(result));
 assert(result.detached&&result.moved>0&&result.advanced&&result.protectedTarget&&result.admitted&&result.simultaneous&&result.firstDead&&result.secondDead&&result.released);assert.deepEqual(result.errors,[]);
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
