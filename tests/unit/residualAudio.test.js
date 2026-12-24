import test from 'node:test';import assert from 'node:assert/strict';
import {createCreatureState,applyCreatureHit,tickCreatureStatus,drainCreatureEvents,restoreCreatureState,saveCreatureState} from '../../src/creatures/CreatureCombat.js';
import {creatureCueSamples} from '../../src/audio/CreatureSound.js';
test('flame reveal announces once per reveal period and saved revelation restores silently',()=>{
 let s=createCreatureState('residual',{anchorId:'terminal'});
 for(let i=0;i<120;i++){tickCreatureStatus(s,1/60);applyCreatureHit(s,{weapon:'flamethrower',power:.1});}
 assert.equal(drainCreatureEvents(s).filter(e=>e.type==='anchor-revealed').length,1);
 s=restoreCreatureState(saveCreatureState(s));assert.equal(drainCreatureEvents(s).length,0);applyCreatureHit(s,{weapon:'flamethrower',power:.1});assert.equal(drainCreatureEvents(s).length,0);
 tickCreatureStatus(s,4.1);applyCreatureHit(s,{weapon:'flamethrower',power:0});assert.equal(drainCreatureEvents(s).length,0);applyCreatureHit(s,{weapon:'flamethrower',power:.1});assert.equal(drainCreatureEvents(s).filter(e=>e.type==='anchor-revealed').length,1);
});
test('reveal and release sounds come from the anchor rather than the manifestation',async()=>{
 const {default:Creature,CreatureAnchor}=await import('../../src/creatures/CreatureEntity.js');const e=new Creature('residual',500,100),anchor=new CreatureAnchor(e),calls=[],context={creatureCue:(...args)=>calls.push(args)};
 anchor.damage(.1,'fire');e.flushCues(context);assert.equal(calls.length,1);assert.equal(calls[0][1],'anchor-revealed');assert.equal(calls[0][2],anchor.x);assert.notEqual(anchor.x,e.x);
 anchor.damage(3,'chainsaw');e.flushCues(context);assert.equal(calls[1][1],'anchor-neutralized');assert.equal(calls[1][2],anchor.x);
 anchor.damage(.1,'fire');e.flushCues(context);assert.equal(calls.length,2);
});
test('Residual discovery, breath and release have distinct finite envelopes',()=>{
 for(const rate of [8000,22050,48000]){
  const sounds=['manifest','anchor-revealed','anchor-neutralized'].map(c=>creatureCueSamples('residual',c,rate));
  for(const data of sounds){assert(data.every(v=>Number.isFinite(v)&&Math.abs(v)<.7));assert.equal(Math.abs(data[0]),0);assert(Math.abs(data.at(-1))<.005);assert(data.some(v=>Math.abs(v)>.01));}
  for(let i=1;i<sounds.length;i++)assert.notDeepEqual(sounds[i].slice(0,1000),sounds[0].slice(0,1000));
 }
});
