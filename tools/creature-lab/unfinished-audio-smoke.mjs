import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
process.env.CDP_URL||='http://127.0.0.1:9235';const base=process.env.LAB_URL||'http://127.0.0.1:8000';
const target=await(await fetch(process.env.CDP_URL+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>0;window.__creatureErrors=[];window.addEventListener("error",e=>__creatureErrors.push(e.message));'});
 await page.call('Page.navigate',{url:base+'/?hideFullscreenForTesting=1'});
 let ready=false;for(let i=0;i<240;i++){ready=await page.evaluate(()=>!!window.__gameReady&&!window.__game?.loading);if(ready)break;await new Promise(r=>setTimeout(r,250));}assert(ready);
 const result=await page.evaluate(async()=>{
  const g=__game,{createCreatureLabLevel}=await import('/src/creatures/CreatureLabLevel.js'),{playCreatureCue}=await import('/src/audio/CreatureSound.js');
  g.enterEditor();g.applyWorldData(createCreatureLabLevel());g.editor.startWithEverything=true;g.exitEditor({playtest:true});g.spawnPauseTimer=0;
  const e=g.enemies.find(e=>e.creatureId==='unfinished');g.enemies=[e];
  const calls=[],original=g.audio.creatureCue;g.audio.creatureCue=function(kind,cue,options){if(kind==='unfinished')calls.push({cue,options});};
  try{
   g.player.x=e.x+200;g.player.y=672-g.player.height/2-1;
   for(let i=0;i<30;i++)g.update(1/60);
   g.player.x=e.x+40;for(let i=0;i<240;i++)g.update(1/60);
  }finally{g.audio.creatureCue=original;}
  const rendered=[];
  for(const cue of ['manifest','machine-interference']){
   const ctx=new OfflineAudioContext(2,48000*2,48000),audio={ctx,effectsBus:ctx.destination,ensure(){}};
   playCreatureCue(audio,'unfinished',cue,{gain:.4,pan:.2});const buffer=await ctx.startRendering();let peak=0,energy=0;
   for(const v of buffer.getChannelData(0)){if(!Number.isFinite(v))throw Error('Nonfinite audio');peak=Math.max(peak,Math.abs(v));energy+=v*v;}
   rendered.push({cue,peak,energy,remaining:audio.creatureCueVoices.length});
  }
  return {calls,rendered,phase:e.creatureState.phase,neutralized:e.creatureState.neutralized,window:e.window,errors:__creatureErrors};
 });
 fs.writeFileSync('artifacts/creature-lab/unfinished-audio-game.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 assert.equal(result.calls.filter(c=>c.cue==='manifest').length,1);assert.equal(result.calls.filter(c=>c.cue==='machine-interference').length,1);
 for(const c of result.calls)assert(c.options.gain>0);
 for(const r of result.rendered){assert(r.energy>0&&r.peak>0&&r.peak<1);assert.equal(r.remaining,0);}
 assert.equal(result.window,null);assert(!result.neutralized);assert.equal(result.errors.length,0);
}finally{page.close();await fetch(process.env.CDP_URL+'/json/close/'+target.id);}
