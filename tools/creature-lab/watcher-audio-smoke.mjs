import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000',out='artifacts/creature-lab';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Emulation.setDeviceMetricsOverride',{width:1100,height:750,deviceScaleFactor:1,mobile:false});await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);



 const result=await page.evaluate(async()=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js');
  const {creatureDefinition}=await import('/src/creatures/CreatureCatalog.js');
  const {playCreatureCue}=await import('/src/audio/CreatureSound.js');
  g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  const e=g.enemies.find(e=>e.creatureId==='watcher'),calls=[],original=g.audio.creatureCue,originalStop=g.audio.stopCreatureAttackCues,cancellations=[];
  g.audio.stopCreatureAttackCues=function(owner){cancellations.push(owner);return originalStop.call(this,owner);};
  // Capture the real GameCore adapter while rendering the same cues through Web Audio.
  g.audio.creatureCue=function(kind,cue,options){if(kind==='watcher')calls.push({cue,options});};
  const attacks=[];let failure;
  try{
   for(const attack of creatureDefinition('watcher').attacks){
    calls.length=0;g.player.x=e.x+350;g.player.y=e.y;g.player.vx=g.player.vy=0;
    Object.assign(e.creatureState,{attack:attack.id,phase:'anticipation',phaseTime:0});e.attackClock=0;e.window=null;
    for(let i=0;i<Math.ceil((attack.anticipation+attack.active+.05)*60);i++)g.update(1/60);
    attacks.push({id:attack.id,executions:calls.filter(c=>c.cue===attack.id+'-execution')});
   }
   calls.length=0;cancellations.length=0;Object.assign(e.creatureState,{attack:'alarm',phase:'anticipation',phaseTime:.4});
   e.contactComponents=e.componentRects().filter(r=>r.component==='optics');e.damage(3,'fire');
   for(let i=0;i<30;i++)g.update(1/60);
   failure={posture:e.creatureState.posture,cues:[...calls],cancellations:[...cancellations],owner:"creature:"+e.id};
  }finally{g.audio.creatureCue=original;g.audio.stopCreatureAttackCues=originalStop;}
  const rendered=[];
  for(const attack of creatureDefinition('watcher').attacks){
   const ctx=new OfflineAudioContext(2,48000*2,48000),audio={ctx,effectsBus:ctx.destination,ensure(){}};
   playCreatureCue(audio,'watcher',attack.id+'-anticipation',{pan:-.4,gain:.45});
   ctx.suspend(attack.anticipation).then(()=>{playCreatureCue(audio,'watcher',attack.id+'-execution',{pan:-.4,gain:.45});ctx.resume();});
   const buffer=await ctx.startRendering();let peak=0,energy=0;
   for(const v of buffer.getChannelData(0)){if(!Number.isFinite(v))throw Error('Nonfinite audio');peak=Math.max(peak,Math.abs(v));energy+=v*v;}
   rendered.push({id:attack.id,peak,energy,remainingVoices:audio.creatureCueVoices.length});
  }
  return {attacks,failure,rendered,errors:__creatureErrors};
 });
 assert.equal(result.errors.length,0);assert.equal(result.failure.posture,'grounded');assert(result.failure.cancellations.includes(result.failure.owner));assert(result.failure.cues.every(c=>c.options.owner===result.failure.owner));assert.equal(result.failure.cues.filter(c=>c.cue==='optics-failed').length,1);assert(!result.failure.cues.some(c=>c.cue==='alarm-execution'));
 for(const attack of result.attacks){assert.equal(attack.executions.length,1);assert(attack.executions[0].options.gain>0);}
 for(const audio of result.rendered){assert(audio.peak>0&&audio.peak<1);assert(audio.energy>0);assert.equal(audio.remainingVoices,0);}
 fs.writeFileSync(out+'/watcher-audio-game.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
