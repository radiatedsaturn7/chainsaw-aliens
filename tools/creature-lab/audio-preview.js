import {CREATURE_CATALOG} from '../../src/creatures/CreatureCatalog.js';
import {playCreatureCue} from '../../src/audio/CreatureSound.js';
const extras={demolisher:['terrain-collapse'],excavator:['terrain-collapse','ground-impact'],watcher:['optics-failed'],employee:['tracking-short'],scroller:['heat-panic','disorient-contact'],conduit:['duct-anticipation'],broadcaster:['sonic-pulse-contact']};
export function creaturePreviewCues(id){
 const d=CREATURE_CATALOG[id];if(!d)return [];
 const cues=d.attacks.flatMap(a=>[a.id+'-anticipation',a.id+'-execution']);
 if(d.dormant)cues.unshift('activation');
 if(d.physical)cues.push('component-failed','defeated');
 else cues.push('manifest','machine-interference',...(id==='residual'?['anchor-revealed','anchor-neutralized']:[]));
 return [...new Set([...cues,...(extras[id]||[])])];
}
export function installCreatureAudioPreview(doc=document){
 const select=doc.getElementById('audioCue'),play=doc.getElementById('audioPlay'),stopButton=doc.getElementById('audioStop'),status=doc.getElementById('audioStatus');
 let id=null,revision=0,timer=null,ctx=null;
 const audio={ctx:null,effectsBus:null,ensure(){}};
 function stop(message='Preview stopped.'){
  revision++;clearTimeout(timer);timer=null;
  for(const voice of [...(audio.creatureCueVoices||[])])voice.finish(true);
  stopButton.disabled=true;status.textContent=message;
 }
 function selectCreature(next){
  stop('Choose a cue, then play it.');id=next;select.replaceChildren();
  for(const cue of creaturePreviewCues(id)){const option=doc.createElement('option');option.value=cue;option.textContent=cue.replaceAll('-',' ');select.append(option);}
  play.disabled=!select.options.length;
 }
 play.addEventListener('click',async()=>{
  stop('Starting preview…');const request=revision,kind=id,cue=select.value;
  try{
   if(!ctx){const Context=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Context)throw Error('Audio playback is unavailable in this browser.');ctx=new Context();audio.ctx=ctx;audio.effectsBus=ctx.destination;}
   await ctx.resume();if(request!==revision)return;
   if(!playCreatureCue(audio,kind,cue,{gain:.35,owner:'lab-preview'}))throw Error('This cue could not play.');
   status.textContent=`Playing ${CREATURE_CATALOG[kind].name}: ${cue.replaceAll('-',' ')}.`;stopButton.disabled=false;
   const duration=audio.creatureCueBuffers.get(kind+':'+cue).duration;
   timer=setTimeout(()=>{if(request===revision)stop('Preview finished.');},Math.ceil(duration*1000)+50);
  }catch(error){if(request===revision)stop(error.message||'Audio playback failed.');}
 });
 stopButton.addEventListener('click',()=>stop());select.addEventListener('change',()=>stop());
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden)stop();});
 globalThis.addEventListener('pagehide',()=>{stop();if(ctx){void ctx.close();ctx=null;}});
 return {selectCreature,stop};
}
