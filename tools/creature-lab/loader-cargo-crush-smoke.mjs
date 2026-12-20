import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);



 const results=[];
 for(const blocked of [false,true]){
 const result=await page.evaluate(async blocked=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
  const e=g.enemies.find(e=>e.creatureId==='loader');g.player.x=e.x+250;g.player.y=21*32-g.player.height/2-1;g.player.vx=g.player.vy=0;for(let i=0;i<5;i++)g.update(1/60);
  e.facing=1;e.creatureState.phase='active';e.creatureState.phaseTime=.01;e.creatureState.attack='charge';e.attackClock=1.01;e.window={attack:'charge',range:230,damage:2,remaining:.8,hit:false};
  const box=g.boxes.find(b=>b.creatureCargoId==='loader-cargo'),fork=e.componentRects().filter(r=>r.component==='lift').sort((a,b)=>(b.x+b.w)-(a.x+a.w))[0];box.x=fork.x+fork.w+g.boxSize/2+3;
  g.player.x=box.x+g.boxSize/2+g.player.width/2+.5;g.player.invulnTimer=0;g.player.armor=0;g.player.unlocks['cheat.ignore']=false;const playerBefore=g.player.x,healthBefore=g.player.health;const tx=Math.ceil((g.player.x+g.player.width/2+10)/32);if(blocked)for(let y=18;y<=20;y++)g.world.setTile(tx,y,'#',{persist:false});
  const before=box.x,actorBefore=e.x;for(let i=0;i<30;i++)g.update(1/60);g.camera.x=e.x-200;g.camera.y=300;g.draw();
  return {playerBefore,playerAfter:g.player.x,healthBefore,healthAfter:g.player.health,playerRight:g.player.x+g.player.width/2,blocked,before,after:box.x,actorBefore,actorAfter:e.x,phase:e.creatureState.phase,wallX:tx*32,boxRight:box.x+g.boxSize/2,errors:__creatureErrors};
 },blocked);
 console.log(JSON.stringify(result));assert.equal(result.errors.length,0);assert(result.playerAfter>result.playerBefore);assert(result.healthAfter<result.healthBefore);assert(result.playerAfter-result.after>20);if(blocked){assert(result.playerRight<=result.wallX+2.01);assert.equal(result.phase,'recovery');}else assert(result.after-result.before>30);
 await new Promise(r=>setTimeout(r,250));await page.evaluate(()=>__game.draw());const image=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/loader-cargo-crush-'+(blocked?'cover':'contact')+'.png',Buffer.from(image.data,'base64'));results.push(result);
 }
 fs.writeFileSync(out+'/loader-cargo-crush-smoke.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
