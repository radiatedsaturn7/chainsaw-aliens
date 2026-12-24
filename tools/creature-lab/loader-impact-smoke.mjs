import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);



 const results=[];
 for(const attack of ['lift','push']){
 const result=await page.evaluate(async attack=>{
 const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
 await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
 const e=g.enemies.find(e=>e.creatureId==='loader');g.player.x=e.x+90;g.player.y=21*32-g.player.height/2-1;g.player.vx=g.player.vy=0;
 for(let i=0;i<5;i++)g.update(1/60);
 e.facing=1;e.creatureState.phase='active';e.creatureState.phaseTime=.05;e.creatureState.attack=attack;e.attackClock=attack==='lift'?.85:.65;e.window={attack,range:100,damage:2,remaining:.3,hit:false};
 const boxes=e.componentRects().filter(r=>r.component==='lift');const tip=boxes.sort((a,b)=>(b.x+b.w)-(a.x+a.w))[0];g.player.x=tip.x+tip.w-8;g.player.y=21*32-g.player.height/2-1;g.player.invulnTimer=0;
 if(attack==='push'){
  const tx=Math.ceil((g.player.x+g.player.width/2+4)/32);for(let ty=18;ty<=20;ty++)g.world.setTile(tx,ty,'#',{persist:false});
 }
 const before={x:g.player.x,y:g.player.y,health:g.player.health};let minimumY=g.player.y,minimumVy=0;
 for(let i=0;i<(attack==='lift'?10:18);i++){g.update(1/60);minimumY=Math.min(minimumY,g.player.y);minimumVy=Math.min(minimumVy,g.player.vy);}
 g.camera.x=e.x-250;g.camera.y=300;g.draw();return {attack,before,after:{x:g.player.x,y:g.player.y,health:g.player.health},minimumY,minimumVy,phase:e.creatureState.phase,held:!!g.player.creatureRestraint,reaction:g.player.creatureReaction,errors:__creatureErrors};
 },attack);
 assert.equal(result.errors.length,0);assert(!result.held);assert.equal(result.reaction?.id,attack==='lift'?'lifted':'impact');if(attack==='lift'){assert(result.minimumVy<0);assert(result.minimumY<result.before.y-15);}else{assert(result.after.x>result.before.x);assert.equal(result.phase,'recovery');}
 await new Promise(r=>setTimeout(r,250));await page.evaluate(()=>__game.draw());const image=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/loader-'+attack+'.png',Buffer.from(image.data,'base64'));results.push(result);
 }
 console.log(JSON.stringify(results));fs.writeFileSync(out+'/loader-impact-smoke.json',JSON.stringify(results,null,2));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
