import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {ensureActorDefinition} from '../../src/content/actorEditorData.js';
import {builtinEnemyModel} from '../../src/characters/EnemyModels.js';
import {validateModelDocument} from '../../src/model3d/ModelDocument.js';
import {sampleAnimation,skinVertices} from '../../src/model3d/ModelRig.js';
import {modelAssets} from '../../src/model3d/ModelAssets.js';
import ScriptedActor from '../../src/entities/ScriptedActor.js';
const read=name=>JSON.parse(fs.readFileSync(new URL(`../../data/server-storage/files/actors/${name}/document.json`,import.meta.url)));
for(const name of ['Husk1.json','Husk2.json','New Actor.json','Head.json'])test(`${name}: every original state has a valid model clip with matching duration and unchanged combat`,async()=>{
 const source=read(name),actor=ensureActorDefinition(source);
 assert.deepEqual(actor.collisionZones,source.collisionZones);assert.equal(actor.health,source.health);
 for(const s of actor.states){
  const original=source.states.find(o=>o.id===s.id),binding=s.animation.model;
  assert.ok(binding?.ref,s.name);const m=await modelAssets.prepare(binding.ref);assert.equal(modelAssets.get(binding.ref),m);validateModelDocument(m);
  const clip=m.animations.find(c=>c.id===binding.clip);assert.ok(clip,s.name);
  if(!original){assert.ok(['husk-grab','husk-bite'].includes(s.id));continue;}
  const a=original.animation;let duration;
  if(a.frames.length)duration=a.frames.reduce((n,f)=>n+f.durationMs/1000,0);
  else {const art=JSON.parse(fs.readFileSync(new URL(`../../data/server-storage/files/art/${a.artRef}/document.json`,import.meta.url)));duration=art.frames.reduce((n,_,i)=>n+(art.editor?.frames?.[i]?.durationMs||1000/a.fps)/1000,0);}
  assert.ok(Math.abs(clip.duration-duration)<1e-8,`${s.name}: ${clip.duration} vs ${duration}`);
  if(!source.id.startsWith('husk'))assert.deepEqual(s.transitions,original.transitions);assert.deepEqual(s.animation.frames,a.frames);
  for(const t of [0,clip.duration*.25,clip.duration*.5,clip.duration]){
   const vertices=skinVertices(m,sampleAnimation(m,clip.id,t));assert.ok(vertices.every(v=>v.position.every(Number.isFinite)));
  }
 }
 const entity=new ScriptedActor(100,100,source);assert.ok(entity.getModelSceneVisual()?.model.ref);
});
test('custom models and unrelated actors are preserved; normalization is idempotent',()=>{
 const source=read('Husk1.json');source.states[0].animation.model={ref:'Custom Husk',clip:'custom'};
 const normalized=ensureActorDefinition(source);assert.equal(normalized.states[0].animation.model.ref,'Custom Husk');assert.deepEqual(ensureActorDefinition(normalized),normalized);
 source.name='Different Enemy';assert.equal(ensureActorDefinition(source).states[1].animation.model,null);
 assert.equal(builtinEnemyModel('unknown'),null);
});
test('attack, gait and jaw clips deform independently without modifying shared rest geometry',()=>{
 for(const [ref,clip] of [['husk','state-4'],['couchrobot','idle-2'],['head','idle-2-3']]){
  const m=builtinEnemyModel('rtg-enemy-'+ref),rest=JSON.stringify(m.vertices),c=m.animations.find(c=>c.id===clip);
  const a=skinVertices(m,sampleAnimation(m,clip,0)),b=skinVertices(m,sampleAnimation(m,clip,c.duration*.4));
  assert.notDeepEqual(a,b);assert.equal(JSON.stringify(m.vertices),rest);
 }
 const alive=builtinEnemyModel('rtg-enemy-head'),dead=builtinEnemyModel('rtg-enemy-head-dead');assert.notDeepEqual(alive.materials,dead.materials);
});

test('Use 2D Animation remains an explicit opt-out for original artwork',()=>{
 const source=read('Husk1.json');source.states[0].animation.use2D=true;
 const actor=ensureActorDefinition(source);assert.equal(actor.states[0].animation.model,null);assert.ok(actor.states[1].animation.model.ref);
});
