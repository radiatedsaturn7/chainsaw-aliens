// Actual GameCore weapon adapters in the existing renderer; local CDP evidence.
import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';fs.mkdirSync(out,{recursive:true});
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Page.bringToFront');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});
 await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});
 await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready,'Game initialization');
 const result=await page.evaluate(async()=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));
  const {default:Creature}=await import('/src/creatures/CreatureEntity.js');
  const original=g.enemies.find(e=>e.creatureId==='excavator'),base=new Creature('excavator',512,21*32-original.height/2);
  for(const id of ['digging-arm','drive','core']){base.creatureState.phase='recovery';base.contactComponents=base.componentRects().filter(r=>r.component===id);base.damage(100);}
  base.animationClock=1.8;const saved=base.snapshot(),rows=[],p=g.player;
  let move=0,jump=false,pressed=false;g.input.isDown=action=>(action==='left'&&move<0)||(action==='right'&&move>0)||(action==='jump'&&jump);g.input.wasPressed=action=>action==='jump'&&pressed;
  const step=()=>{p.invulnTimer=1;g.update(1/60);pressed=false;};
  for(const restored of [false,true])for(const direction of [-1,1]){
   const e=restored?new Creature('excavator',0,0,{saved}):base;g.enemies=[e];
   const zone=e.getCollisionZoneRects(['solid'])[0];p.x=zone.x+zone.w/2;p.y=zone.y-p.height/2-4;p.vx=p.vy=0;p.onGround=false;move=0;jump=false;
   for(let i=0;i<45;i++)step();const supported=p.onGround,standingY=p.y;
   pressed=true;jump=true;let peak=p.y;for(let i=0;i<120;i++){if(i===12)jump=false;step();peak=Math.min(peak,p.y);}
   const landed=p.onGround,landingY=p.y;move=direction;for(let i=0;i<90;i++)step();move=0;for(let i=0;i<60;i++)step();
   const r=p.rect,overlap=e.getCollisionZoneRects(['solid']).some(z=>r.x<z.x+z.w&&r.x+r.w>z.x&&r.y<z.y+z.h&&r.y+r.h>z.y);
   rows.push({restored,direction,supported,jumpRise:standingY-peak,landed,landingError:Math.abs(landingY-standingY),walkedOff:direction<0?p.x<zone.x-p.width/2:p.x>zone.x+zone.w+p.width/2,grounded:p.onGround,feet:p.y+p.height/2,overlap});
  }
  return {rows,errors:__creatureErrors};
 });
 fs.writeFileSync(out+'/excavator-wreck-traversal.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 assert.equal(result.errors.length,0);assert.equal(result.rows.length,4);
 for(const r of result.rows){assert(r.supported);assert(r.jumpRise>15);assert(r.landed);assert(r.landingError<2);assert(r.walkedOff);assert(r.grounded);assert(Math.abs(r.feet-672)<2);assert(!r.overlap);}

}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
