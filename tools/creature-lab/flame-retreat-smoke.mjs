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
  const g=__game,{createCreatureLabSingle}=await import('/src/creatures/CreatureLabEncounters.js'),{gameplayLocomotion}=await import('/src/characters/GameplayCharacterCatalog.js');
  await import('/src/characters/NativeGameplayCharacters.js').then(m=>m.prepareNativeCharacter('Rob Lab Coat'));
  const T=await import('/src/vendorBridge/three.js');
  const rows=[],original=g.input.isDown;let held=new Set();g.input.isDown=key=>held.has(key);
  for(const facing of [-1,1]){
   g.enterEditor();g.applyWorldData(createCreatureLabSingle('scroller'));g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
   const e=g.enemies.find(e=>e.creatureId==='scroller'),p=g.player;p.x=e.x-facing*110;p.y=672-p.height/2-2;p.facing=facing;p.armor=0;p.invulnTimer=0;p.unlocks['cheat.ignore']=false;
   g.activeWeaponIndex=g.weaponSlots.findIndex(s=>s.id==='flamethrower');held=new Set();for(let i=0;i<8;i++)g.update(1/60);
   const {getBuiltInActorWeaponMuzzle}=await import('/src/entities/BuiltInActorVisuals.js');g.draw();let ready=false;
   for(let i=0;i<100;i++){if(getBuiltInActorWeaponMuzzle(p,'flamethrower',{x:facing,y:0})){ready=true;break;}await new Promise(r=>setTimeout(r,20));}if(!ready)throw Error('Flamethrower attachment did not load');
   let stream=null,contacts=0;const debug=g.recordWeaponDamageDebugShape,receive=e.canReceiveFlame;
   g.recordWeaponDamageDebugShape=function(shape){if(shape.type==='polyline')stream=shape.points;return debug.call(this,shape);};
   e.canReceiveFlame=function(...args){const hit=receive.apply(this,args);if(hit)contacts++;return hit;};
   const muzzleErrors=[],aimImages=[];g.camera.x=p.x-450;g.camera.y=280;const step=label=>{g.update(1/60);g.draw();const native=g.levelScene3D?.entries.get(p)?.native,point=native?.muzzle();if(!point||!stream)throw Error('Rendered flame muzzle missing');const ribbons=g.effects.filter(e=>e.playerFlameStream&&e.alive);if(ribbons.length!==1)throw Error('Expected one attached flame ribbon');const ribbon=ribbons[0];const ribbonError=Math.max(...stream.map((p,i)=>Math.hypot(p.x-ribbon.x-ribbon.path[i].x,p.y-ribbon.y-ribbon.path[i].y)));const mesh=native.attachments.get('flame-saw').mesh,a=mesh.localToWorld(new T.Vector3(0,.075,.25)),b=mesh.localToWorld(new T.Vector3(0,.075,1.25)),direction=new T.Vector2(b.x-a.x,a.y-b.y).normalize(),aim=new T.Vector2(g.flamethrowerAim.x,g.flamethrowerAim.y).normalize();const directionError=direction.distanceTo(aim);muzzleErrors.push({label,directionError,ribbonError,error:Math.hypot(point.x-stream[0].x,-point.y-stream[0].y)});if(['up','down','vertical-up','vertical-down'].includes(label))aimImages.push({label,image:g.canvas.toDataURL()});};
   held=new Set(['attack']);step('start');const startX=p.x,away=facing>0?'left':'right';held.add(away);
   for(let i=0;i<12;i++)step('retreat');
   const retreat={x:p.x,facing:p.facing,aim:{...g.flamethrowerAim},motion:gameplayLocomotion(p),streamDirection:Math.sign(stream[1].x-stream[0].x),origin:stream[0],muzzle:getBuiltInActorWeaponMuzzle(p,'flamethrower',{x:g.flamethrowerAim.x,y:g.flamethrowerAim.y})};
   g.camera.x=p.x-450;g.camera.y=280;g.draw();await new Promise(r=>setTimeout(r,300));g.draw();const image=g.canvas.toDataURL();
   held.add('up');step('up');const up={...g.flamethrowerAim};held.delete('up');held.add('down');step('down');const down={...g.flamethrowerAim};
   held=new Set(['attack','up']);for(let i=0;i<10;i++)step('settle-up');step('vertical-up');const verticalUp={...g.flamethrowerAim};
   held=new Set(['attack','down']);for(let i=0;i<10;i++)step('settle-down');step('vertical-down');const verticalDown={...g.flamethrowerAim};
   held=new Set([away]);g.update(1/60);const released={aim:g.flamethrowerAim,retreating:p.flameRetreating,facing:p.facing};
   held.add('attack');step('restart');const restarted={...g.flamethrowerAim};
   rows.push({aimImages,muzzleErrors,facing,startX,retreat,up,down,verticalUp,verticalDown,released,restarted,contacts,health:p.health,image});g.recordWeaponDamageDebugShape=debug;
  }
  g.input.isDown=original;return {rows,errors:__creatureErrors};
 });
 for(const row of result.rows){for(const shot of row.aimImages)fs.writeFileSync(`${out}/flame-aim-${row.facing}-${shot.label}.png`,Buffer.from(shot.image.split(',')[1],'base64'));delete row.aimImages;fs.writeFileSync(out+'/flame-retreat-'+row.facing+'.png',Buffer.from(row.image.split(',')[1],'base64'));delete row.image;}
 fs.writeFileSync(out+'/flame-retreat-game.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 assert.equal(result.errors.length,0);
 for(const r of result.rows){assert.equal(r.verticalUp.x,0);assert.equal(r.verticalUp.y,-1);assert.equal(r.verticalDown.x,0);assert.equal(r.verticalDown.y,1);assert(r.muzzleErrors.every(s=>s.directionError<.01),'Weapon axis follows flame aim including vertical');assert(r.muzzleErrors.every(s=>s.ribbonError<.001),'Visible ribbon follows current damage path');assert(Math.max(...r.muzzleErrors.map(s=>s.error))<2,'Visible muzzle follows stream origin through aim changes');assert((r.retreat.x-r.startX)*r.facing<0);assert.equal(r.retreat.facing,r.facing);assert.equal(r.retreat.aim.x,r.facing);assert.equal(r.retreat.streamDirection,r.facing);assert.equal(r.retreat.motion,'backpedal');assert(Math.hypot(r.retreat.origin.x-r.retreat.muzzle.x,r.retreat.origin.y-r.retreat.muzzle.y)<2,'Stream begins at current weapon muzzle');assert.equal(r.up.y,-1);assert.equal(r.up.x,r.facing);assert.equal(r.down.y,1);assert.equal(r.down.x,r.facing);assert.equal(r.released.aim,null);assert(!r.released.retreating);assert.equal(r.restarted.x,-r.facing);assert(r.contacts>0);assert(r.health>0);}
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
