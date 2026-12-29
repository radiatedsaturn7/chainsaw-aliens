import test from 'node:test';
import assert from 'node:assert/strict';
import {tickZombieVoice,finisherSawIntensity} from '../../src/combat/CombatAudio.js';
import {zombieVoiceSamples,ZombieVoices} from '../../src/audio/ZombieVoice.js';
import {FINISHERS} from '../../src/combat/CombatChoreography.js';
const previousWindow=globalThis.window;globalThis.window={};
const {default:Game}=await import('../../src/game/GameCore.js');
if(previousWindow===undefined)delete globalThis.window;else globalThis.window=previousWindow;
function fixture(){const calls=[];return {calls,game:{player:{x:0,y:0},audio:{zombieMoan:o=>calls.push(o)}},enemy:{x:100,y:0,currentState:{animation:{model:{ref:'rtg-enemy-husk'}}}}};}
test('living moans are spaced, spatialized, and death moans fire exactly once',()=>{
 const {game,enemy,calls}=fixture();tickZombieVoice(game,enemy,1,()=>0);assert.equal(calls.length,1);assert(calls[0].pan>0);assert(calls[0].gain<1);
 for(let i=0;i<30;i++)tickZombieVoice(game,enemy,.016,()=>0);assert.equal(calls.length,1);
 enemy.dead=true;for(let i=0;i<60;i++)tickZombieVoice(game,enemy,.016);assert.equal(calls.length,2);assert.equal(calls[1].death,true);
 enemy.dead=false;tickZombieVoice(game,enemy,.1,()=>0);enemy.dead=true;tickZombieVoice(game,enemy,0);assert.equal(calls.length,3);
});
test('distant zombies and robots are quiet; dying during a finisher still moans',()=>{
 const {game,enemy,calls}=fixture();enemy.x=1000;tickZombieVoice(game,enemy,10,()=>0);enemy.dead=true;tickZombieVoice(game,enemy,0);assert.equal(calls.length,0);
 const robot={...enemy,x:0,currentState:{animation:{model:{ref:'rtg-enemy-couchrobot'}}}};tickZombieVoice(game,robot,10);assert.equal(calls.length,0);
 const close=fixture().enemy;close.finisherLocked=true;tickZombieVoice(game,close,10);assert.equal(calls.length,0);close.dead=true;tickZombieVoice(game,close,0);assert.equal(calls.length,1);
});
test('finisher saw survives lethal impact and stops when choreography ends or cancels',()=>{
 for(const clip of FINISHERS){for(const t of [0,clip.impact,clip.duration-.01]){const value=finisherSawIntensity({id:clip.id,time:t});assert(clip.id==='rock-paper-scissors'&&t>=.72&&t<4.05?value===0:value>0&&value<=1,clip.id);}assert.equal(finisherSawIntensity({id:clip.id,time:clip.duration}),null);}
 assert.equal(finisherSawIntensity(null),null);
 const calls=[],game={combatFinisher:{id:'slow-split',time:3.6,hit:true},revCharge:0,audio:{setRev:(...a)=>calls.push(a)}};
 Game.prototype.setRevAudio.call(game,true);assert.equal(calls[0][0],true);assert(calls[0][1]>.7);
 game.combatFinisher=null;Game.prototype.setRevAudio.call(game,false);assert.deepEqual(calls[1],[false]);
});
test('all moan variants have bounded finite waveforms, distinct death voices and quiet endpoints',()=>{
 for(let variant=0;variant<4;variant++)for(const death of [false,true]){
  const data=zombieVoiceSamples(16000,death,variant);let energy=0;
  for(const v of data){assert(Number.isFinite(v)&&Math.abs(v)<=1);energy+=v*v;}
  assert(energy/data.length>.0001);assert.equal(Math.abs(data[0]),0);assert(Math.abs(data.at(-1))<.001);
 }
 assert.notDeepEqual(zombieVoiceSamples(8000,false),zombieVoiceSamples(8000,true));
});
test('voice cap prioritizes death moans and disconnects finished sources',()=>{
 const nodes=[];const node=()=>{const n={gain:{},pan:{},connect(){},disconnect(){this.disconnected=true;},start(){},stop(){this.stopped=true;}};nodes.push(n);return n;};
 const ctx={sampleRate:8000,createBuffer:(c,n)=>({getChannelData:()=>new Float32Array(n)}),createBufferSource:node,createGain:node,createStereoPanner:node};
 const voices=new ZombieVoices(ctx,node());for(let i=0;i<4;i++)assert(voices.play());assert.equal(voices.play(),false);
 assert(voices.play({death:true}));assert.equal(voices.voices.length,4);assert.equal(voices.voices.filter(v=>v.death).length,1);
 voices.stop();assert.equal(voices.voices.length,0);assert(nodes.slice(1).every(n=>n.disconnected));
});
test('cutting revs continue through required blade exit after the lethal hit',()=>{
 for(const id of ['carry','slow-split','chin-stomp','diagonal-split','vertical-split','lift-split','overhead-slash']){
  const clip=FINISHERS.find(f=>f.id===id);
  assert(finisherSawIntensity({id,time:clip.releaseAt-.001})>.7,id);
 }
});
