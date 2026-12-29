import test from 'node:test';import assert from 'node:assert/strict';
import {playCreatureCue,stopCreatureAttackCues,CREATURE_VOICE_LIMIT,CREATURE_BUFFER_LIMIT} from '../../src/audio/CreatureSound.js';
function fixture(){
 const nodes=[],buffers=[];const node=()=>{const n={gain:{},pan:{},connect(){},disconnect(){this.disconnected=true;},start(){},stop(){this.stopped=true;}};nodes.push(n);return n;};
 const ctx={sampleRate:8000,createBuffer:(c,n)=>{const b={getChannelData:()=>new Float32Array(n)};buffers.push(b);return b;},createBufferSource:node,createGain:node,createStereoPanner:node};
 return {nodes,buffers,ctx,audio:{ctx,effectsBus:node(),ensure(){this.ensured=(this.ensured||0)+1;}}};
}
test('inaudible cues create no context, buffers or sources',()=>{
 const {audio,buffers,nodes}=fixture();for(const gain of [0,-1,NaN,Infinity])assert.equal(playCreatureCue(audio,'watcher','activation',{gain}),false);
 assert.equal(audio.ensured,undefined);assert.equal(buffers.length,0);assert.equal(nodes.length,1);
});
test('voice cap preserves warnings against lower priority cues and releases every ended node',()=>{
 const {audio,nodes}=fixture();
 for(let i=0;i<CREATURE_VOICE_LIMIT;i++)assert(playCreatureCue(audio,'watcher','attack-anticipation'));
 assert.equal(playCreatureCue(audio,'conduit','idle'),false);assert.equal(audio.creatureCueVoices.length,CREATURE_VOICE_LIMIT);
 const first=nodes[1];assert(playCreatureCue(audio,'loader','charge-anticipation'));assert(first.stopped&&first.disconnected);
 for(const n of nodes.slice(1))n.onended?.();assert.equal(audio.creatureCueVoices.length,0);assert(nodes.slice(1).every(n=>n.disconnected));
});
test('new warning replaces ambient sound and pan/gain remain bounded',()=>{
 const {audio,nodes}=fixture();for(let i=0;i<CREATURE_VOICE_LIMIT;i++)playCreatureCue(audio,'conduit','idle');
 assert(playCreatureCue(audio,'broadcaster','sonic-pulse-anticipation',{gain:9,pan:Infinity}));assert(nodes[1].stopped);assert.equal(nodes.at(-2).gain.value,1);assert.equal(nodes.at(-1).pan.value,0);
});
test('buffers use bounded recency and reset with a replaced audio context',()=>{
 const {audio,buffers,nodes}=fixture();
 for(let i=0;i<CREATURE_BUFFER_LIMIT+3;i++){playCreatureCue(audio,'display','cue-'+i);nodes.at(-3).onended();}
 assert.equal(audio.creatureCueBuffers.size,CREATURE_BUFFER_LIMIT);assert(!audio.creatureCueBuffers.has('display:cue-0'));
 const count=buffers.length;playCreatureCue(audio,'display','cue-3');assert.equal(buffers.length,count);
 const oldNodes=nodes.slice(1);audio.ctx=fixture().ctx;playCreatureCue(audio,'display','cue-3');assert.equal(audio.creatureCueBuffers.size,1);assert.equal(audio.creatureCueVoices.length,1);assert(oldNodes.every(n=>n.disconnected));
});

test('Employee execution replaces ambience but cannot displace attack warnings',()=>{
 const {audio,nodes}=fixture();for(let i=0;i<CREATURE_VOICE_LIMIT;i++)playCreatureCue(audio,'conduit','idle');
 assert(playCreatureCue(audio,'employee','discharge-execution'));assert(nodes[1].stopped);
 for(let i=0;i<CREATURE_VOICE_LIMIT;i++)playCreatureCue(audio,'watcher','attack-anticipation');
 assert.equal(playCreatureCue(audio,'employee','chair-charge-execution'),false);
});

test('attack cancellation stops only its owner and preserves impacts/failure tails',()=>{
 const {audio,nodes}=fixture();
 for(const [owner,cue]of [['a','alarm-anticipation'],['b','alarm-anticipation'],['a','alarm-execution'],['a','optics-failed'],['a','stomp-contact']])playCreatureCue(audio,'watcher',cue,{owner});
 assert.equal(stopCreatureAttackCues(audio,null),0);assert.equal(stopCreatureAttackCues(audio,'a'),2);assert.equal(audio.creatureCueVoices.length,3);
 assert.equal(nodes[1].stopped,true);assert.equal(nodes[7].stopped,true);assert.equal(nodes[4].stopped,undefined);
 assert.equal(stopCreatureAttackCues(audio,'a'),0);assert.equal(stopCreatureAttackCues({},'a'),0);assert.equal(stopCreatureAttackCues(audio,'b'),1);
});

test('robot defeat remains audible in a busy warning mix and is not cancelled as attack audio',()=>{
 const {audio}=fixture();for(let i=0;i<CREATURE_VOICE_LIMIT;i++)playCreatureCue(audio,'watcher','attack-anticipation',{owner:'watcher-'+i});
 assert(playCreatureCue(audio,'loader','defeated',{owner:'loader'}));assert(audio.creatureCueVoices.some(v=>v.cue==='defeated'));
 stopCreatureAttackCues(audio,'loader');assert(audio.creatureCueVoices.some(v=>v.cue==='defeated'));assert.equal(audio.creatureCueVoices.length,CREATURE_VOICE_LIMIT);
});
