import {creatureAttackDebug} from '/src/creatures/CreatureAttackBoxes.js';
import {captureCreaturePerformance} from './performance-capture.js';
import {CREATURE_LAB_ENCOUNTERS,createCreatureLabEncounter,createCreatureLabSingle,prepareCreatureLabEncounter} from '/src/creatures/CreatureLabEncounters.js';
import {CREATURE_CATALOG} from '/src/creatures/CreatureCatalog.js';
// Development-only wrapper. Gameplay input remains in the existing game frame.
const $=id=>document.getElementById(id),frame=$('gameFrame');let game=null,ready=false,last=0,oldOverlay=null,partnerSerial=0;
let performanceCapture=null,performanceReport=null;
$('measurePerformance').onclick=()=>{
 if(!ready||performanceCapture)return;
 $('measurePerformance').disabled=true;$('exportPerformance').disabled=true;$('performanceStatus').textContent='Capturing 15 seconds of live gameplay. Keep this tab visible and play normally.';
 performanceCapture=captureCreaturePerformance(game,frame.contentWindow,{metadata:{bay:$('bay').value,encounter:$('encounter').value,contactBoxes:$('boxes').checked,invulnerable:$('invulnerable').checked,creatures:game.enemies.filter(e=>e.creatureId).map(e=>e.creatureId)},onComplete:report=>{
  performanceCapture=null;performanceReport=report;$('measurePerformance').disabled=false;$('exportPerformance').disabled=false;
  const s=report.summary;$('performanceStatus').textContent=`${report.reason}: ${s.frames} frames · ${s.averageFps?.toFixed(1)??'—'} FPS average · frame p95 ${s.frameMs.p95?.toFixed(1)??'—'} ms · update p95 ${s.updateCpuMs.p95?.toFixed(1)??'—'} ms · draw CPU p95 ${s.drawSubmissionCpuMs.p95?.toFixed(1)??'—'} ms. GPU time not measured.`;
 }});frame.contentWindow.focus();
};
$('exportPerformance').onclick=()=>{if(!performanceReport)return;const url=URL.createObjectURL(new Blob([JSON.stringify(performanceReport,null,2)],{type:'application/json'})),link=document.createElement('a');link.href=url;link.download='creature-performance-'+performanceReport.metadata.bay+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
const compactLandscape=matchMedia('(orientation: landscape) and (max-height: 520px)');
const fitLabControls=()=>{$('labControls').open=!compactLandscape.matches;};fitLabControls();compactLandscape.addEventListener('change',fitLabControls);
const animationLab=new URLSearchParams(location.search).has('animationLab');
if(animationLab){$('bay').prepend(new Option('Rob finishers / Couch Robot','finishers'));$('bay').value='finishers';document.title='Rob and creature animation lab — WIP';}
for(const [id,preset] of Object.entries(CREATURE_LAB_ENCOUNTERS))$('encounter').add(new Option(preset.label,id));
const requestedEncounter=new URLSearchParams(location.search).get('encounter');if(requestedEncounter==='single'||Object.hasOwn(CREATURE_LAB_ENCOUNTERS,requestedEncounter))$('encounter').value=requestedEncounter;
for(const d of Object.values(CREATURE_CATALOG))if(![...$('bay').options].some(o=>o.value===d.id))$('bay').add(new Option(d.name,d.id));
for(const d of Object.values(CREATURE_CATALOG).filter(d=>d.physical&&d.locomotion!=='ceiling'))$('partner').add(new Option(d.name,d.id));
$('pair').onclick=()=>{
 performanceCapture?.cancel();
 const subject=game?.enemies.find(e=>e.creatureId===$('bay').value),id=$('partner').value,definition=CREATURE_CATALOG[id];
 if(!subject||!definition?.physical||definition.locomotion==='ceiling')return;
 let partner=game.enemies.find(e=>e!==subject&&e.creatureId===id&&!e.dead),created=false;
 if(!partner){partner=game.spawnEnemyByType('creature-prototype:'+id,subject.x+110,subject.y,{encounterKey:'creature-prototype:'+id+':lab-partner-'+(++partnerSerial)});created=!!partner;}
 if(!partner)return;
 const y=21*32-partner.height/2-2,start=Math.max(110,(subject.width+partner.width)/2+12);
 let placed=false;
 for(const direction of [1,-1])for(let offset=start;offset<=start+192&&!placed;offset+=16){
  const x=subject.x+direction*offset;
  const overlaps=game.enemies.some(e=>e!==partner&&!e.dead&&Math.abs(e.x-x)<(e.width+partner.width)/2+4&&Math.abs(e.y-y)<(e.height+partner.height)/2);
  if(!overlaps&&game.isEnemyPositionClear(partner,x,y)){partner.x=x;partner.y=y;partner.vx=partner.vy=0;placed=true;}
 }
 if(!placed&&created)game.enemies=game.enemies.filter(e=>e!==partner);
 if(!placed)game.showSystemToast?.('No clear space nearby for this partner.',2);
 frame.contentWindow.focus();
};
function visit(){
 performanceCapture?.cancel();
 const room=game.world.data.combatTest?.rooms?.find(r=>'room:'+r.id===$('bay').value);
 const e=game.enemies.find(e=>e.creatureId===$('bay').value);if(!e&&!room&&$('bay').value!=='finishers')return;
 const preset=CREATURE_LAB_ENCOUNTERS[game.world.data.creatureLab?.encounterPreset];
 game.player.x=room?room.visitX:e?e.x-(preset?.source===e.creatureId?350:115):(game.world.data.spawn.x+.5)*game.world.tileSize;game.player.y=21*32-game.player.height/2-2;game.player.vx=game.player.vy=0;game.player.health=game.player.maxHealth;game.player.invulnTimer=1;
 if(room&&game.friendlyCompanion){game.friendlyCompanion.x=room.visitX-60;game.friendlyCompanion.y=room.floorY-game.friendlyCompanion.height/2-2;game.friendlyCompanion.vx=game.friendlyCompanion.vy=0;}
 game.snapCameraToPlayer();frame.contentWindow.focus();
}
function drawContacts(ctx){
 if(!$('boxes').checked||!ctx)return;
 ctx.save();ctx.lineWidth=2;ctx.font='12px system-ui';
 for(const e of game.enemies.filter(e=>e.creatureState&&!e.dead)){
  const labelled=new Set();
  for(const r of e.componentRects()){
   ctx.strokeStyle=e.creatureState.components[r.component]?.failed?'#757e8b':'#73e8c1';ctx.strokeRect(r.x,r.y,r.w,r.h);ctx.fillStyle=ctx.strokeStyle;if(!labelled.has(r.component)){ctx.fillText(r.component,r.x,r.y-3);labelled.add(r.component);}
  }
  const attack=creatureAttackDebug(e);if(!attack)continue;
  ctx.strokeStyle=ctx.fillStyle=attack.live?'#ff6b6b':attack.phase==='anticipation'?'#ffda79':'#aebbc8';ctx.setLineDash(attack.live?[]:[5,4]);
  for(const r of attack.boxes){ctx.strokeRect(r.x,r.y,r.w,r.h);}
  ctx.setLineDash([]);ctx.fillText(attack.label,e.x-e.width/2,e.y-e.height/2-18);
 }
 ctx.restore();
}
async function prepareGameAssets(){
 const doc=frame.contentDocument,script=doc.createElement('script');script.type='module';script.src='/tools/creature-lab/game-bridge.js';
 await new Promise((resolve,reject)=>{script.onload=resolve;script.onerror=()=>reject(Error('Could not load Rob in the game renderer'));doc.head.append(script);});
 await frame.contentWindow.__creatureLabAssetsReady;
}
async function reset(){
 performanceCapture?.cancel();
 const {createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');
 const createLevel=animationLab?(await import('/src/combat/CombatTestArena.js')).createCombatTestLevel:createCreatureLabLevel;
 const encounter=$('encounter').value;
 if(encounter==='single'&&$('bay').value.startsWith('room:')){$('status').textContent='Select a creature for a single-creature encounter.';return;}
 const level=encounter==='single'?createCreatureLabSingle($('bay').value,{harmlessResidual:$('harmless').checked}):encounter==='all'?createLevel({harmlessResidual:$('harmless').checked}):createCreatureLabEncounter(encounter);
 game.enterEditor();game.applyWorldData(level);game.editor.startWithEverything=true;game.exitEditor({playtest:true});game.spawnPauseTimer=0;
 const selectedBay=$('bay').value;
 for(const option of [...$('bay').options])if(option.value.startsWith('room:'))option.remove();
 for(const room of level.combatTest?.rooms||[])if(room.id!=='reactor')$('bay').add(new Option('Room: '+room.name,'room:'+room.id));
 if([...$('bay').options].some(o=>o.value===selectedBay))$('bay').value=selectedBay;
 if(Object.hasOwn(CREATURE_LAB_ENCOUNTERS,encounter)){$('bay').value=prepareCreatureLabEncounter(game,encounter).source;}visit();
}
$('loadEncounter').onclick=()=>reset().catch(error=>{$('status').textContent=error.message;});
$('visit').onclick=visit;$('reset').onclick=()=>reset().catch(error=>{$('status').textContent=error.message;});
async function monitor(now){
 if(!ready){
  game=frame.contentWindow?.__game;
  if(game&&frame.contentWindow.__gameReady&&!game.loading){
   ready=true;
   try{await prepareGameAssets();await reset();oldOverlay=game.drawDoorForegroundOverlays;game.drawDoorForegroundOverlays=function(ctx,...args){const result=oldOverlay.call(this,ctx,...args);drawContacts(ctx);return result;};$('visit').disabled=$('reset').disabled=$('pair').disabled=$('loadEncounter').disabled=$('measurePerformance').disabled=false;}
   catch(e){$('status').textContent='Lab failed: '+e.message;return;}
  }
 }
 if(ready&&now-last>150){last=now;
  if($('invulnerable').checked){game.player.invulnTimer=1;game.player.health=game.player.maxHealth;}
  const e=game.enemies.find(e=>e.creatureId===$('bay').value),s=e?.creatureState;
  if($('bay').value==='finishers')$('status').textContent='Rob finisher area · repeating husks and Couch Robot. Select any creature bay to inspect the current WIP enemies.';
  const room=game.world.data.combatTest?.rooms?.find(r=>'room:'+r.id===$('bay').value);
  if(room)$('status').textContent=room.name+' · Connected scenery room. Walk through the bulkhead passages or choose another bay. All props are editable in the level editor.';
  if(s)$('status').textContent=(CREATURE_LAB_ENCOUNTERS[game.world.data.creatureLab?.encounterPreset]?.instruction||'')+'\n'+`${e.creatureDefinition.name} · ${s.harmless?'harmless · ':''}${s.phase} · ${s.attack||'no attack'} · ${s.posture}\n`+Object.entries(s.components).map(([id,c])=>`${id}: ${c.health.toFixed(1)}${c.failed?' disabled':''}`).join(' | ')+(s.anchor?`Anchor ${s.anchor.health} HP · revealed ${s.anchor.revealedFor.toFixed(1)} s`:'')+(game.player.creatureRestraint?'\nGrabbed: move away to pull free, or cut the grabbing part.':'');
 }
 requestAnimationFrame(monitor);
}
window.addEventListener('pagehide',()=>{performanceCapture?.cancel();if(oldOverlay&&game)game.drawDoorForegroundOverlays=oldOverlay;});requestAnimationFrame(monitor);
