// Controlled rendered transition audit, separate from the survival routes.
import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
const cdp=process.env.CDP_URL||'http://127.0.0.1:9237',base=process.env.LAB_URL||'http://127.0.0.1:8000';
process.env.CDP_URL=cdp;
const target=await(await fetch(cdp+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Network.enable');await page.call('Network.setCacheDisabled',{cacheDisabled:true});await page.call('Network.setBypassServiceWorker',{bypass:true});
 await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});
 await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;'});
 await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);
 const result=await page.evaluate(async()=>{
  const g=__game,T=await import('/src/vendorBridge/three.js'),{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');
  const level=createCreatureLabLevel();level.enemies=level.enemies.filter(e=>e.type==='creature-prototype:scroller');g.enterEditor();g.applyWorldData(level);g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));
  const e=g.enemies.find(e=>e.creatureId==='scroller'),p=g.player;
  // Expose the humanoid body, then let its normal simulation continue.
  e.creatureState.components.screen.health=0;e.creatureState.components.screen.failed=true;e.creatureState.phase='recovery';e.creatureState.phaseTime=0;
  p.x=e.x-45;p.y=21*32-p.height/2-2;p.facing=1;g.activeWeaponIndex=g.weaponSlots.findIndex(s=>s.id==='chainsaw');p.armor=0;p.invulnTimer=0;p.unlocks['cheat.ignore']=false;
  const {getBuiltInActorMechanicalSawSegment}=await import('/src/entities/BuiltInActorVisuals.js');
  for(let i=0;i<100&&!getBuiltInActorMechanicalSawSegment(p);i++)await new Promise(r=>setTimeout(r,20));
  g.input.isDown=action=>action==='attack';g.input.wasPressed=()=>false;g.input.wasReleased=()=>false;
  const rows=[];let previous=null;
  for(let frame=0;frame<60&&!p.dead&&!e.dead;frame++){
   g.update(1/60);g.draw();const n=g.levelScene3D?.entries.get(p)?.native,mesh=n?.attachments.get('flame-saw')?.mesh;if(!mesh)throw Error('Native saw absent');
   const tip=mesh.localToWorld(new T.Vector3(0,.075,1.25));const local={x:tip.x-p.x,y:-tip.y-p.y};
   rows.push({frame,contactPose:!!p.creatureSawContactPose,state:n.state,local,step:previous?Math.hypot(local.x-previous.x,local.y-previous.y):0,health:p.health,enemyHealth:e.creatureState.components.body.health});previous=local;
  }
  g.input.isDown=()=>false;for(let i=0;i<12;i++){g.update(1/60);g.draw();}
  return {rows,alive:!p.dead,released:!p.creatureSawContactPose};
 });
 fs.writeFileSync('artifacts/creature-lab/held-saw-transition.json',JSON.stringify(result,null,2));
 console.log(JSON.stringify({frames:result.rows.length,maxStep:Math.max(...result.rows.map(r=>r.step)),changes:result.rows.filter((r,i)=>i&&r.contactPose!==result.rows[i-1].contactPose),alive:result.alive}));
 assert(result.rows.length>=20);assert(result.alive);assert(result.released,'Release restores ordinary pose handling');assert(result.rows.filter(r=>r.frame>=12).every(r=>r.step<8),'Settled held attack must not snap its blade between contact frames');
}finally{page.close();await fetch(cdp+'/json/close/'+target.id);}
