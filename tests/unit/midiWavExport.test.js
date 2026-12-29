import test from 'node:test';
import assert from 'node:assert/strict';
import MidiComposer from '../../src/ui/MidiComposerCore.js';
import {renderOfflineMidi} from '../../src/midi/renderOfflineMidi.js';

class OfflineContext {
 constructor(seconds=110){this.sampleRate=44100;this.length=seconds*this.sampleRate;this.currentTime=0;this.pending=null;}
 suspend(time){assert.ok(time>this.currentTime);assert.ok(time<this.length/this.sampleRate);return new Promise(resolve=>this.pending={time,resolve});}
 advance(){queueMicrotask(()=>{if(this.pending){const p=this.pending;this.pending=null;this.currentTime=p.time;p.resolve();}else{this.currentTime=this.length/this.sampleRate;this.finish('audio');}});}
 startRendering(){return new Promise((resolve,reject)=>{this.finish=resolve;this.fail=reject;this.advance();});}
 async resume(){this.advance();}
}
test('offline rendering schedules every note on time with bounded plain voices and real progress',async()=>{
 const ctx=new OfflineContext(),events=Array.from({length:1884},(_,i)=>({startSec:i*109/1884}));
 let active=0,peak=0,count=0;const progress=[];
 const result=await renderOfflineMidi(ctx,events,event=>{
  assert.ok(event.startSec>=ctx.currentTime,'no late note scheduling');count++;peak=Math.max(peak,++active);
  return {endTime:event.startSec+1,dispose(){active--;}};
 },p=>progress.push(p));
 assert.equal(result,'audio');assert.equal(count,1884);assert.equal(active,0);
 assert.ok(peak<130,`peak voices ${peak}`);
 assert.ok(progress.length>10);assert.equal(progress.at(-1),1);
 assert.ok(progress.every((v,i)=>!i||v>=progress[i-1]));
});
test('short exports, fallback contexts and rendering errors settle',async()=>{
 assert.equal(await renderOfflineMidi(new OfflineContext(1),[{startSec:0}],()=>{}),'audio');
 let count=0;
 assert.equal(await renderOfflineMidi({length:1,sampleRate:1,startRendering:async()=> 'fallback'},[{startSec:0}],()=>{count++;}),'fallback');assert.equal(count,1);
 const bad=new OfflineContext();bad.startRendering=()=>Promise.reject(new Error('render failed'));
 await assert.rejects(renderOfflineMidi(bad,[],()=>{}),/render failed/);
});
test('WAV event durations respect tempo, including repeated loops',()=>{
 const e=Object.assign(Object.create(MidiComposer.prototype),{ticksPerBeat:24,swing:0,selectedPatternIndex:0,selectedTrackIndex:0});
 e.song={tempo:120,loopEnabled:true,loopStartTick:0,loopEndTick:96,tracks:[{id:'lead',channel:0,program:0,volume:1,pan:0,patterns:[{notes:[{pitch:60,startTick:0,durationTicks:24,velocity:.8}]}]}]};
 const events=e.buildWavRenderEvents({loopCount:2});
 assert.equal(events.length,2);assert.equal(events[0].durationSec,.5);assert.equal(events[1].startSec,2);
 e.song.tempo=60;assert.equal(e.buildWavRenderEvents()[0].durationSec,1);
});
test('same-rate samples are reused without copying PCM buffers',()=>{
 const sample={sampleRate:44100};
 assert.equal(MidiComposer.prototype.cloneAudioBufferToContext({sampleRate:44100},sample),sample);
});
