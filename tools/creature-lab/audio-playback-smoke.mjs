import fs from 'node:fs';import assert from 'node:assert/strict';import {dialoguePage} from '../character/dialogue-cdp.mjs';
const cdp=process.env.CDP_URL||'http://127.0.0.1:9235',base=process.env.LAB_URL||'http://127.0.0.1:8000';process.env.CDP_URL=cdp;
const target=await(await fetch(cdp+'/json/new?about:blank',{method:'PUT'})).json(),page=await dialoguePage(target.id);
try{
 await page.call('Page.enable');await page.call('Page.navigate',{url:base+'/tools/creature-lab/index.html'});
 for(let i=0;i<100;i++){if(await page.evaluate(()=>document.querySelector('#creature')?.options.length===15))break;await new Promise(r=>setTimeout(r,100));}
 const result=await page.evaluate(async()=>{
  const {playCreatureCue,stopCreatureAttackCues,CREATURE_VOICE_LIMIT}=await import('/src/audio/CreatureSound.js');
  const ctx=new OfflineAudioContext(2,48000*2,48000),audio={ctx,effectsBus:ctx.destination,ensure(){}};
  for(let i=0;i<CREATURE_VOICE_LIMIT;i++)playCreatureCue(audio,'watcher','alarm-anticipation',{pan:.7,gain:.25});
  const admitted=audio.creatureCueVoices.length,rejected=!playCreatureCue(audio,'conduit','idle');
  const rendered=await ctx.startRendering();let peak=0,left=0,right=0,finite=true;
  for(let i=0;i<rendered.length;i++){const l=rendered.getChannelData(0)[i],r=rendered.getChannelData(1)[i];finite&&=Number.isFinite(l)&&Number.isFinite(r);peak=Math.max(peak,Math.abs(l),Math.abs(r));left+=l*l;right+=r*r;}
  const cancelledContext=new OfflineAudioContext(2,48000*2,48000),ownedAudio={ctx:cancelledContext,effectsBus:cancelledContext.destination,ensure(){}};
  playCreatureCue(ownedAudio,'watcher','alarm-anticipation',{owner:'first',pan:-1});playCreatureCue(ownedAudio,'watcher','alarm-anticipation',{owner:'second',pan:1});
  let stopped,survivors;cancelledContext.suspend(.2).then(()=>{stopped=stopCreatureAttackCues(ownedAudio,'first');survivors=ownedAudio.creatureCueVoices.map(v=>v.owner);cancelledContext.resume();});
  const cancelledRender=await cancelledContext.startRendering();
  const cancelledLeft=cancelledRender.getChannelData(0).slice(12000).reduce((sum,v)=>sum+v*v,0),survivingRight=cancelledRender.getChannelData(1).reduce((sum,v)=>sum+v*v,0);
  const beforeCancellation=cancelledRender.getChannelData(0).slice(0,7200).reduce((sum,v)=>sum+v*v,0);
  return {beforeCancellation,stopped,survivors,cancelledLeft,survivingRight,ownedRemaining:ownedAudio.creatureCueVoices.length,admitted,rejected,remaining:audio.creatureCueVoices.length,peak,left,right,finite};
 });
 assert(result.beforeCancellation>0);assert.equal(result.stopped,1);assert.deepEqual(result.survivors,['second']);assert(result.cancelledLeft<1e-12);assert(result.survivingRight>0);assert.equal(result.ownedRemaining,0);
 assert.equal(result.admitted,8);assert(result.rejected);assert.equal(result.remaining,0);assert(result.finite);assert(result.peak>0);assert(result.right>result.left);
 fs.writeFileSync('artifacts/creature-lab/audio-playback-smoke.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}finally{page.close();await fetch(cdp+'/json/close/'+target.id);}
