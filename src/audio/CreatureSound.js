import {robotBurstSamples,enhanceRobotDefeat} from './RobotDefeatSound.js';
import {chainsawClunkSamples} from './ChainsawClunkSound.js';
import {residualSoundSamples} from './ResidualSound.js';
import {watcherSoundSamples} from './WatcherSound.js';
import {creatureCollapseSamples} from './CreatureCollapseSound.js';
import {demolisherSoundSamples} from './DemolisherSound.js';
import {employeeSoundSamples} from './EmployeeSound.js';
import {loaderSoundSamples} from './LoaderSound.js';
import {caretakerSoundSamples} from './CaretakerSound.js';
import {excavatorSoundSamples} from './ExcavatorSound.js';
import {compactorSoundSamples} from './CompactorSound.js';
import {extinguisherSoundSamples} from './ExtinguisherSound.js';
import {assemblerSoundSamples} from './AssemblerSound.js';
import {conduitSoundSamples} from './ConduitSound.js';
import {displaySoundSamples} from './DisplaySound.js';
import {scrollerSoundSamples} from './ScrollerSound.js';
import {unfinishedSoundSamples} from './UnfinishedSound.js';
import {broadcasterVoiceSamples} from './BroadcasterVoice.js';
// Original synthetic cues for the WIP creature roster. Cached mono buffers
// are spatialized at playback; no speech/mimic recordings are implied.
const profiles={couchrobot:[80,-30,.8],excavator:[52,105,.95],caretaker:[260,-80,.7],employee:[330,240,.4],loader:[110,-45,.9],scroller:[920,-600,.3],compactor:[44,32,1.1],display:[180,-110,.22],conduit:[145,60,.65],broadcaster:[205,160,1.2],extinguisher:[480,-210,.85],assembler:[390,90,.55],unfinished:[38,12,1.5]};
export function creatureCueSamples(kind,cue,sampleRate=22050){
 const samples=baseCreatureCueSamples(kind,cue,sampleRate);
 return cue==='defeated'&&!['scroller','residual','unfinished'].includes(kind)?enhanceRobotDefeat(samples,kind,sampleRate):samples;
}
function baseCreatureCueSamples(kind,cue,sampleRate=22050){
 if(cue==='robot-burst')return robotBurstSamples(sampleRate);
 if(cue==='saw-recoil-impact')return chainsawClunkSamples(sampleRate);
 if(cue==='terrain-collapse'&&['demolisher','excavator'].includes(kind))return creatureCollapseSamples(sampleRate);
 if(kind==='residual'){const samples=residualSoundSamples(cue,sampleRate);if(samples)return samples;}
 if(kind==='watcher'){const samples=watcherSoundSamples(cue,sampleRate);if(samples)return samples;}
 if(kind==='demolisher'){const samples=demolisherSoundSamples(cue,sampleRate);if(samples)return samples;}
 if(kind==='employee'){const samples=employeeSoundSamples(cue,sampleRate);if(samples)return samples;}
 if(kind==='loader'){const samples=loaderSoundSamples(cue,sampleRate);if(samples)return samples;}
 if(kind==='caretaker'){const samples=caretakerSoundSamples(cue,sampleRate);if(samples)return samples;}
 if(kind==='excavator'){const samples=excavatorSoundSamples(cue,sampleRate);if(samples)return samples;}
 if(kind==='compactor'){const samples=compactorSoundSamples(cue,sampleRate);if(samples)return samples;}
 if(kind==='extinguisher'){const samples=extinguisherSoundSamples(cue,sampleRate);if(samples)return samples;}
 if(kind==='assembler'){const samples=assemblerSoundSamples(cue,sampleRate);if(samples)return samples;}
 if(kind==='conduit'){const samples=conduitSoundSamples(cue,sampleRate);if(samples)return samples;}
 if(kind==='display'){const samples=displaySoundSamples(cue,sampleRate);if(samples)return samples;}
 if(kind==='scroller'){const samples=scrollerSoundSamples(cue,sampleRate);if(samples)return samples;}
 if(kind==='unfinished'){const samples=unfinishedSoundSamples(cue,sampleRate);if(samples)return samples;}
 if(kind==='broadcaster')return broadcasterVoiceSamples(cue,sampleRate);
 const panic=kind==='scroller'&&cue==='heat-panic';
 const trackingShort=kind==='employee'&&cue==='tracking-short';
 const heatAlarm=kind==='caretaker'&&cue==='heat-escalation';
 const sensory=/^(sonic-pulse|disorient)-(anticipation|contact)$/.test(cue),contact=sensory&&cue.endsWith('-contact');
 const profile=profiles[kind];const impact=/impact|failed|defeat/.test(cue),duration=sensory?(contact?.35:1):impact?.42:profile?profile[2]:kind==='residual'?1.25:kind==='watcher'?.48:.85;
 const data=new Float32Array(Math.ceil(duration*sampleRate));let seed=kind==='watcher'?71:kind==='residual'?313:103,low=0,phase=0;
 for(let i=0;i<data.length;i++){
  const t=i/sampleRate,u=t/duration;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const n=seed/2147483648-1;low=.92*low+.08*n;
  const hz=profile?profile[0]+u*profile[1]:kind==='watcher'?680+u*620:kind==='residual'?74+Math.sin(t*6)*9:impact?80-u*45:95+u*65;phase+=2*Math.PI*hz/sampleRate;
  const sensoryHz=(kind==='scroller'?760:140)+(contact?-90:280)*u;
  const sensoryRaw=(Math.sin(2*Math.PI*sensoryHz*t)*.2+low*.25)*(contact?1:.25+.75*u);
  const alarmRaw=(Math.sin(2*Math.PI*(t% .24<.12?660:440)*t)*.26+low*.15)*(t% .24<.18?1:.1);
  const shortRaw=(n*.23+Math.sin(phase*1.6)*.12)*(Math.sin(t*80)>0?1:.08);
  const panicRaw=(Math.sin(phase*(1+.12*Math.sin(t*45)))*.21+low*.8+n*.06)*(.5+.5*Math.sin(t*65)**2);
  const raw=panic?panicRaw:trackingShort?shortRaw:heatAlarm?alarmRaw:sensory?sensoryRaw:profile?(Math.sin(phase)*.22+low*.8+n*(kind==='extinguisher'?.28:.035))*(.65+.35*Math.cos(t*(profile[0]/7))):kind==='watcher'?Math.sin(phase)*.4*(.5+.5*Math.sin(t*35))+n*.08:kind==='residual'?Math.sin(phase)*.12+low*.8:Math.sin(phase)*.2+low*(impact?2:1.3)+(n-low)*(impact?.1:.15)*u;
  const env=Math.min(1,t/.02)*Math.pow(1-u,impact?2:.7);data[i]=Math.tanh(raw)*env;
 }
 return data;
}
// Keep encounter warning cues audible without unbounded sources/cache growth.
export const CREATURE_VOICE_LIMIT=8;
export const CREATURE_BUFFER_LIMIT=64;
const cuePriority=cue=>cue==='defeated'?4:cue==='robot-burst'?2:/anticipation|activation|manifest|anchor-revealed/.test(cue)?3:/contact|impact|execution|collapse/.test(cue)?2:/failed|defeat|neutralized/.test(cue)?1:0;
export function playCreatureCue(audio,kind,cue,{pan=0,gain=.5,owner=null}={}){
 if(!['demolisher','watcher','residual'].includes(kind)&&!profiles[kind])return false;
 if(!Number.isFinite(gain)||gain<=0)return false;
 audio.ensure();const ctx=audio.ctx;if(!ctx)return false;
 // Audio contexts can be replaced after device interruption. Old buffers and
 // source nodes belong to that context and must not leak into the new one.
 if(audio.creatureCueContext!==ctx){
  for(const voice of [...(audio.creatureCueVoices||[])])voice.finish(true);
  audio.creatureCueContext=ctx;audio.creatureCueVoices=[];audio.creatureCueBuffers=new Map();
 }
 const voices=audio.creatureCueVoices,priority=cuePriority(cue);
 if(voices.length>=CREATURE_VOICE_LIMIT){
  const victim=voices.reduce((a,b)=>a.priority<=b.priority?a:b);
  if(victim.priority>priority)return false;
  victim.finish(true);
 }
 const key=kind+':'+cue,buffers=audio.creatureCueBuffers;
 let buffer=buffers.get(key);
 if(!buffer){const data=creatureCueSamples(kind,cue,ctx.sampleRate);buffer=ctx.createBuffer(1,data.length,ctx.sampleRate);buffer.getChannelData(0).set(data);}
 buffers.delete(key);buffers.set(key,buffer);
 while(buffers.size>CREATURE_BUFFER_LIMIT)buffers.delete(buffers.keys().next().value);
 const source=ctx.createBufferSource(),volume=ctx.createGain(),panner=ctx.createStereoPanner?.();source.buffer=buffer;volume.gain.value=Math.min(1,gain);source.connect(volume);volume.connect(panner||audio.effectsBus||audio.master);if(panner){panner.pan.value=Number.isFinite(pan)?Math.max(-1,Math.min(1,pan)):0;panner.connect(audio.effectsBus||audio.master);}
 let ended=false;
 const voice={priority,owner,cue,finish(stop=false){
  if(ended)return;ended=true;source.onended=null;
  if(stop)try{source.stop();}catch{}
  source.disconnect();volume.disconnect();panner?.disconnect();
  const i=voices.indexOf(voice);if(i>=0)voices.splice(i,1);
 }};
 voices.push(voice);source.onended=()=>voice.finish();
 try{source.start();}catch(error){voice.finish();throw error;}
 return true;
}

// Attack cancellation must never silence another actor or a physical impact tail.
export function stopCreatureAttackCues(audio,owner){
 if(owner===null||owner===undefined)return 0;let stopped=0;
 for(const voice of [...(audio.creatureCueVoices||[])])if(voice.owner===owner&&/-(anticipation|execution)$/.test(voice.cue)){voice.finish(true);stopped++;}
 return stopped;
}
