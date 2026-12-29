import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Network.enable');await page.call('Network.setCacheDisabled',{cacheDisabled:true});await page.call('Network.setBypassServiceWorker',{bypass:true});await page.call('Page.bringToFront');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);



 const result=await page.evaluate(async()=>{
 const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');g.enterEditor();const level=createCreatureLabLevel();level.enemies=level.enemies.filter(e=>e.type==='creature-prototype:excavator');g.applyWorldData(level);g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
 await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
 const e=g.enemies.find(e=>e.creatureId==='excavator'),wall=g.world.data.creatureLab.structures.find(s=>s.id==='excavator-floor');
 for(const y of [19,20])g.world.setTile(94,y,'.',{persist:true});g.world.data.creatureLab.structures.find(s=>s.id==='excavator-barrier').destroyed=true;e.x=96*32-80;e.y=21*32-e.height/2;const initialY=e.y;g.player.x=100*32;g.player.y=21*32-g.player.height/2-1;g.player.armor=0;g.player.invulnTimer=0;g.player.unlocks['cheat.ignore']=false;g.player.vx=g.player.vy=0;
 const original=g.input.isDown.bind(g.input);g.input.isDown=()=>false;g.activeWeaponIndex=g.weaponSlots.findIndex(s=>s.id==='chainsaw');
 // Controlled strike fixture: exercise the real destruction callback, then normal player physics.
 g.enemies=[];for(let i=0;i<10;i++)g.update(1/60);
 const {strikeCreatureStructures}=await import('/src/creatures/CreatureEnvironment.js'),{spawnCreatureTerrainDebris}=await import('/src/creatures/CreatureTerrainDebris.js');
 const startHealth=g.player.health,startY=g.player.y;
 strikeCreatureStructures(g.world,e,[{x:96*32,y:21*32,w:32,h:32}],{attack:'overhead'},{onDestroyed:(_,tiles)=>spawnCreatureTerrainDebris(g,e,tiles)});let reacted=false,frame=null,falling=false,landed=false,destroyedAt=null;
 for(let i=0;i<900&&!g.player.dead;i++){
  g.update(1/60);
  if(wall.destroyed&&destroyedAt===null)destroyedAt=i;
  if(g.player.creatureReaction?.cause==='floor-loss'&&wall.destroyed){reacted=true;if(!frame&&g.player.creatureReaction.time>.05){g.camera.x=g.player.x-450;g.camera.y=300;g.draw();await new Promise(r=>setTimeout(r,300));g.draw();frame=g.canvas.toDataURL();}}
  if(wall.destroyed&&g.player.y>startY+10&&!g.player.onGround)falling=true;
  if(falling&&g.player.onGround&&g.player.y>startY+100){landed=true;break;}
 }
 g.input.isDown=original;
 return {reacted,frame,falling,landed,destroyed:!!wall.destroyed,destroyedAt,startY,endY:g.player.y,startHealth,endHealth:g.player.health,alive:!g.player.dead,errors:__creatureErrors};
 });
 if(result.frame){fs.writeFileSync(out+'/terrain-reaction.png',Buffer.from(result.frame.split(',')[1],'base64'));delete result.frame;}
 console.log(JSON.stringify(result));fs.writeFileSync(out+'/terrain-reaction-game.json',JSON.stringify(result,null,2));
 assert(result.destroyed);assert(result.reacted);assert(result.falling);assert(result.landed);assert(result.alive);assert.equal(result.errors.length,0);
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
