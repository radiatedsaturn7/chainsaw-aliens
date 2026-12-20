import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);




 const result=await page.evaluate(async()=>{
 const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');
 g.enterEditor();const level=createCreatureLabLevel();level.enemies=level.enemies.filter(e=>e.type==='creature-prototype:assembler');g.applyWorldData(level);g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
 await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));for(const node of document.querySelectorAll('#studio-boot,.fullscreen-prompt'))node.style.display='none';
 const {default:Creature}=await import('/src/creatures/CreatureEntity.js');
 const owner=g.enemies.find(e=>e.creatureId==='assembler');g.player.x=owner.x-500;g.player.y=21*32-g.player.height/2-1;
 const target=new Creature('loader',owner.x+110,owner.y);target.y=672-target.height/2;target.facing=-1;g.enemies.push(target);target.creatureState.phase='recovery';target.contactComponents=[target.componentRects().find(r=>r.component==='lift')];target.damage(100,'chainsaw');
 const initiallyFailed=target.creatureState.components.lift.failed;if(!initiallyFailed)throw Error('Repair fixture must start with a disabled lift');const start=owner.x;let maxContact=0;
 for(let i=0;i<900;i++){g.update(1/60);maxContact=Math.max(maxContact,owner.repairContactTime||0);if(maxContact>.25)break;}
 if(maxContact<=.25)throw Error('Assembler did not begin contact work');
 g.player.x=owner.x-owner.width/2-80;g.player.y=672-g.player.height/2-1;g.player.facing=1;g.player.invulnTimer=100;
 g.activeWeaponIndex=g.weaponSlots.findIndex(w=>w.id==='flamethrower');
 const {getBuiltInActorWeaponMuzzle}=await import('/src/entities/BuiltInActorVisuals.js');let muzzleReady=false;for(let i=0;i<100;i++){if(getBuiltInActorWeaponMuzzle(g.player,'flamethrower',{x:1,y:-1})){muzzleReady=true;break;}await new Promise(r=>setTimeout(r,20));}if(!muzzleReady)throw Error('Flamethrower attachment not ready');
 const original=g.input.isDown;g.input.isDown=a=>a==='attack'||a==='up'||a==='right';
 const contacted=[];let contacts=0;const damage=owner.damage;owner.damage=function(...args){contacts++;contacted.push([...new Set((this.contactComponents||[]).map(r=>r.component))]);return damage.apply(this,args);};
 const before={phase:owner.creatureState.phase,attack:owner.creatureState.attack};
 for(let i=0;i<120&&owner.creatureState.attack==='assemble';i++)g.update(1/60);
 g.camera.x=owner.x-300;g.camera.y=280;g.draw();await new Promise(r=>setTimeout(r,300));g.draw();g.input.isDown=original;
 return {start,maxContact,before,contacts,contacted,phase:owner.creatureState.phase,attack:owner.creatureState.attack,ready:owner.creatureState.repairReady,committed:owner.creatureState.repairTargetId,repaired:!target.creatureState.components.lift.failed,arms:owner.creatureState.components,errors:__creatureErrors};
 });
 const capture=await page.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/assembler-flame-interrupt-game.png',Buffer.from(capture.data,'base64'));
 console.log(JSON.stringify(result));fs.writeFileSync(out+'/assembler-flame-interrupt-game.json',JSON.stringify(result,null,2));
 assert.equal(result.before.attack,'assemble');assert(result.contacts>0);assert.equal(result.phase,'stagger');assert.equal(result.attack,null);assert.equal(result.committed,null);assert.equal(result.ready,false);assert(!result.repaired);assert(!result.arms['arm-left'].failed&&!result.arms['arm-right'].failed);assert.equal(result.errors.length,0);


}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
