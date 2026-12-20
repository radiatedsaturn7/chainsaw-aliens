import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeLevel} from '../../src/shooter/shooterData.js';
import {ShooterSimulation} from '../../src/shooter/ShooterSimulation.js';
import {normalizeStageControl} from '../../src/shooter/StageTriggers.js';
import {stagePalette,stageCategory,stageLabel} from '../../src/shooter/StageAuthoring.js';
import {AdventureTravel} from '../../src/shooter/AdventureTravel.js';
const sim=events=>new ShooterSimulation(normalizeLevel({duration:60,events}));
const event=(action,value,time=0)=>({id:action,type:'control',time,control:{action,value}});
test('speed events normalize and round trip alongside legacy transition events',()=>{
 const level=normalizeLevel({events:[event('time-scale',.5),event('rail-speed',60),{type:'travel',destination:{type:'race',targetRace:'Track'}}]});assert.deepEqual(normalizeLevel(JSON.parse(JSON.stringify(level))),level);assert.equal(normalizeStageControl({value:0}).value,.1);assert.equal(normalizeStageControl({value:Infinity}).value,1);assert.equal(normalizeStageControl({action:'rail-speed',value:999}).value,160);
});
test('whole-game slow motion scales timeline, forward motion and player shots together',()=>{
 const slow=sim([event('time-scale',.5)]),normal=sim([]);slow.update(1/60);normal.update(1/60);const before=slow.time;slow.update(.2,{shoot:true});normal.update(.1,{shoot:true});assert.ok(Math.abs(slow.time-before-.1)<1e-8);assert.ok(Math.abs(slow.distance-normal.distance)<1e-6);assert.equal(slow.shots.length,normal.shots.length);assert.ok(Math.abs(slow.shots[0].z-normal.shots[0].z)<1e-6);
});
test('scroll speed changes forward motion without changing the game clock or saved mission',()=>{
 const s=sim([event('rail-speed',48)]);s.update(1/60);const time=s.time,distance=s.distance;s.update(.2);assert.ok(Math.abs(s.time-time-.2)<1e-8);assert.ok(Math.abs(s.distance-distance-9.6)<1e-7);assert.equal(s.level.speed,24);
});
test('fast motion preserves bounded physics steps and a later event restores normal speed',()=>{
 const s=sim([event('time-scale',4),event('time-scale',1,.3)]),steps=[],original=s.step.bind(s);s.step=(dt,input)=>{steps.push(dt);original(dt,input);};s.update(.25);assert.equal(s.timeScale,1);assert.ok(s.time>.3);assert.ok(steps.every(dt=>dt<=1/60+1e-12));assert.equal(s.entities.length,0);
});
test('complete mission is a trigger and does not spawn a combat object',()=>{
 const s=sim([event('finish',1,.1)]);s.update(.25);assert.equal(s.status,'won');assert.ok(s.time<.15);assert.equal(s.entities.length,0);
});
test('retry resets runtime speed; resuming a suspended simulation retains it',()=>{
 const s=sim([event('time-scale',.5),event('rail-speed',70)]);s.update(.02);assert.equal(s.timeScale,.5);assert.equal(s.railSpeed,70);const retry=new ShooterSimulation(s.level,s.assets);assert.equal(retry.timeScale,1);assert.equal(retry.railSpeed,24);
});
test('events have a distinct palette and timeline track with non-landing labels',()=>{
 const assets=stagePalette().filter(a=>a.category==='Events');assert.equal(assets.length,7);for(const a of assets){assert.equal(stageCategory(a.event),'Events');assert.doesNotMatch(a.label,/land/i);assert.doesNotMatch(stageLabel(a.event),/Asteroid|land/i);}
});
test('cutscene-and-continue resumes the same rail simulation without a parked ship',async()=>{
 const flight=sim([]),states=[],g={state:'shooter-player',menuPlayer:{},shooterPlayer:{sim:flight,shooterAudio:{stop(){}},playControls:{reset(){}}},transitionTo(state){states.push(state);this.state=state;}};const travel=new AdventureTravel(g);travel.origin={state:'shooter-editor'};let finish;travel.movie=()=>new Promise(resolve=>{finish=resolve;});const pending=travel.go({type:'continue',cutsceneRef:'Radio call'});assert.equal(travel.busy,true);finish();await pending;assert.equal(g.shooterPlayer.sim,flight);assert.equal(travel.parked,null);assert.equal(travel.busy,false);assert.deepEqual(states,['shooter-player']);
});
