import test from 'node:test';
import assert from 'node:assert/strict';
import {CharacterProject} from '../../src/characters/CharacterProject.js';
import {bindActorCharacter,suggestedCharacterClip} from '../../src/characters/ActorCharacterBinding.js';
import {createDefaultActor,ensureActorDefinition} from '../../src/content/actorEditorData.js';
import {createModelDocument,addPrimitive} from '../../src/model3d/ModelDocument.js';
import {addAnimation} from '../../src/model3d/ModelRig.js';
import {archiveModel} from '../../src/model3d/ModelArchive.js';
import {ModelAssetLibrary,modelAssets} from '../../src/model3d/ModelAssets.js';
import Actor from '../../src/entities/ScriptedActor.js';
function model(duration=1){const m=createModelDocument();addPrimitive(m,'box');addAnimation(m,'idle',duration);return m;}
test('save updates the linked character and regenerated animation without rebinding the actor',async()=>{
 let picks=0,revision=0;const files=new Map();const lib=new ModelAssetLibrary({load:(_f,n)=>files.get(n),hydrate:async(_f,n)=>files.get(n)});
 const project=new CharacterProject({chooseName:async()=>{picks++;return 'Linked Zombie';},build:async()=>{const m=model(++revision);m.animations[0].id=`regenerated-${revision}`;m.vertices[0].position[0]+=revision;return m;},save:async(n,m)=>files.set(n,{data:await archiveModel(m)}),adopt:(n,m)=>lib.adopt(n,m)});
 const first=await project.publish({id:'zombie',name:'Zombie'},null);
 const actor=ensureActorDefinition(bindActorCharacter(createDefaultActor(),first.name,first.model,{idle:'idle'}));
 const serialized=JSON.stringify(actor);const before=await lib.prepare(first.name);
 await project.publish({id:'zombie',name:'Renamed display label'},null);
 const after=await lib.prepare(first.name);
 assert.equal(picks,1);assert.notDeepEqual(after.vertices,before.vertices);assert.equal(after.animations[0].duration,2);
 assert.equal(actor.states[0].animation.model.clip,'idle');assert.equal(JSON.stringify(actor),serialized);
 modelAssets.adopt(first.name,before);const entity=new Actor(0,0,actor);assert.equal(entity.getStateAnimationDurationSeconds(),1);
 modelAssets.adopt(first.name,after);assert.equal(entity.getStateAnimationDurationSeconds(),2);modelAssets.entries.delete(first.name);
});
test('Open remembers the shared reference; Save As forks; cancellation and failed save retain the original',async()=>{
 let choose=null,fail=false,adopted=0;const p=new CharacterProject({chooseName:async()=>choose,build:async()=>model(),save:async()=>{if(fail)throw Error('offline');},adopt:()=>adopted++});
 p.opened('Existing',{id:'a'});assert.equal((await p.publish({id:'a'},null)).name,'Existing');
 assert.equal(await p.publish({id:'a'},null,{saveAs:true}),null);assert.equal(p.name,'Existing');
 choose='Copy';fail=true;await assert.rejects(p.publish({id:'a'},null,{saveAs:true}),/offline/);assert.equal(p.name,'Existing');assert.equal(adopted,1);
 fail=false;assert.equal((await p.publish({id:'a'},null,{saveAs:true})).name,'Copy');
 choose='Other character';assert.equal((await p.publish({id:'b'},null)).name,'Other character');
});
test('character mapping retains behavior and uses stable clip names, without silently assigning missing attacks',()=>{
 const m=model();addAnimation(m,'walk',.8);const actor=createDefaultActor();
 actor.states.push({...structuredClone(actor.states[0]),id:'chase',name:'Brains'});
 assert.equal(suggestedCharacterClip(m,actor.states[1]),'walk');
 assert.equal(suggestedCharacterClip(m,{id:'bite',name:'Bite'}),'');
 const linked=ensureActorDefinition(bindActorCharacter(actor,'Zombie',m,{idle:'idle',chase:'walk'}));
 assert.equal(linked.characterRef,'Zombie');assert.deepEqual(linked.states[0].transitions,ensureActorDefinition(actor).states[0].transitions);
 assert.equal(linked.states[1].animation.model.ref,'Zombie');assert.equal(linked.states[1].animation.model.clip,'walk');
});
