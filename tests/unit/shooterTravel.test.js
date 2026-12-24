import test from 'node:test';
import assert from 'node:assert/strict';
import {AdventureTravel} from '../../src/shooter/AdventureTravel.js';
import {normalizeLevel,resolveShooterAssets} from '../../src/shooter/shooterData.js';
import {normalizeTravelDestination,captureFlightEquipment,restoreFlightEquipment} from '../../src/shooter/TravelDestination.js';
import {ShooterSimulation} from '../../src/shooter/ShooterSimulation.js';
import {normalizeRaceFinishBehavior} from '../../src/racing/raceData.js';
import {MenuFlow} from '../../src/menus/MenuFlow.js';
import {createMenuDocument,normalizeMenuAction} from '../../src/menus/MenuDocument.js';
const flight=(events=[])=>{const level=normalizeLevel({events,duration:60});return new ShooterSimulation(level,resolveShooterAssets(level));};
function fixture(){
 const documents={outbound:normalizeLevel({events:[]}),inbound:normalizeLevel({events:[]}),race:{race:{raceStart:{}}},ground:{tileSize:32,width:20,height:20,tiles:[]}};
 const g={state:'menu-player',playtestActive:false,input:{reset(){}},menuPlayer:{flow:{active:true},cleanupScreen(){},enterScreen(){}},transitionTo(s){this.state=s;},buildWorldData(){return this.world;},captureRaceTravelPlayerState(){return {health:75};},restoreRaceTravelPlayerState(p){this.restored=p;},snapCameraToPlayer(){},applyWorldData(doc){this.world=structuredClone(doc);},resetRun(){},startSpawnPause(){},async startRaceTravel(params){this.raceTravelSession={originState:this.state,carRef:params.carRef};this.state='race-editor';return true;},async openMenuDestination(){this.state='menu-player';}};
 const p=g.shooterPlayer={sim:null,preflight:false,hydrateAssets:async()=>{},shooterAudio:{stop(){}},playControls:{reset(){}}};
 const travel=g.journey=new AdventureTravel(g);travel.document=async(folder,ref)=>{if(!documents[ref])throw Error(`Missing ${ref}`);return structuredClone(documents[ref]);};
 travel.movie=async ref=>{if(ref==='missing')throw Error('Missing cutscene');};return {g,p,travel,documents};
}
test('mission, landing, and race destinations survive normalization without inventing spawn coordinates',()=>{
 const level=normalizeLevel({introCutsceneRef:'Intro',finishBehavior:{type:'shooter',targetShooter:'Takeoff'},failureBehavior:{type:'menu',menuScreen:'retry'},events:[{type:'travel',time:5,destination:{type:'race',targetRace:'Port'}}]});
 assert.deepEqual(normalizeLevel(JSON.parse(JSON.stringify(level))),level);assert.equal(level.events[0].destination.targetRace,'Port');assert.equal(level.finishBehavior.spawnX,null);
 assert.equal(normalizeTravelDestination({spawnX:'',spawnY:null}).spawnX,null);
 assert.equal(normalizeRaceFinishBehavior({type:'shooter',targetShooter:'Takeoff'}).targetShooter,'Takeoff');assert.equal(normalizeRaceFinishBehavior({type:'return-to-ship'}).type,'return-to-ship');
});
test('landing marker is consumed once and stops simulation at the handoff',()=>{
 const sim=flight([{type:'travel',time:.05,destination:{type:'race',targetRace:'Port'}}]);sim.update(.25);assert.equal(sim.pendingTravel.targetRace,'Port');assert.ok(sim.timeline<.1);assert.equal(sim.entities.length,0);sim.pendingTravel=null;sim.update(.1);assert.equal(sim.pendingTravel,null);assert.equal(sim.nextEvent,1);
});
test('fly → race → parked flight retains exact simulation, health, loadout, power meter and score',async()=>{
 const {g,p,travel}=fixture();await travel.start('outbound',{carRef:'Coupe',difficulty:'hard'});p.preflight=false;const sim=p.sim;sim.player.health=42;sim.power.options=3;sim.power.meter=5;sim.score=123;sim.timeline=12;sim.ship.upgrades.laser='ripple';p.checkpoint=captureFlightEquipment(sim);
 await travel.go({type:'race',targetRace:'race'});assert.equal(g.state,'race-editor');assert.equal(g.raceTravelSession.carRef,'Coupe');assert.equal(travel.parked.sim,sim);
 await travel.go({type:'return-to-ship'});assert.equal(g.state,'shooter-player');assert.equal(p.sim,sim);assert.equal(p.sim.timeline,12);assert.equal(p.sim.player.health,42);assert.equal(p.sim.power.options,3);assert.equal(p.sim.power.meter,5);assert.equal(p.sim.ship.upgrades.laser,'ripple');assert.equal(p.sim.score,123);assert.equal(travel.parked,null);
});
test('new mission carries same ship equipment and starts a new timeline',async()=>{
 const {p,travel}=fixture();await travel.start('outbound');p.sim.player.health=37;p.sim.power.laser=1;p.sim.power.mode='laser';p.sim.score=77;p.sim.timeline=30;
 await travel.go({type:'shooter',targetShooter:'inbound'});assert.equal(p.preflight,false);assert.equal(p.sim.timeline,0);assert.equal(p.sim.player.health,37);assert.equal(p.sim.power.laser,1);assert.equal(p.sim.score,77);
});
test('land → level → ship preserves parked flight and uses the default spawn unless both coordinates are set',async()=>{
 const {g,p,travel,documents}=fixture();documents.ground.spawn={x:9,y:4};await travel.start('outbound');const sim=p.sim;
 await travel.go({type:'level',targetLevel:'ground'});assert.equal(g.state,'playing');assert.deepEqual(g.world.spawn,{x:9,y:4});await travel.go({type:'return-to-ship'});assert.equal(p.sim,sim);
 await travel.go({type:'level',targetLevel:'ground',spawnX:3,spawnY:2});assert.deepEqual(g.world.spawnPoint,{x:112,y:80});
});
test('missing destination or cutscene retains the source and permits retry',async()=>{
 const {g,p,travel}=fixture();await travel.start('outbound');const sim=p.sim;
 await assert.rejects(travel.go({type:'race',targetRace:'missing'}),/Missing/);assert.equal(p.sim,sim);assert.equal(g.state,'shooter-player');assert.equal(travel.busy,false);
 await assert.rejects(travel.go({type:'race',targetRace:'race',cutsceneRef:'missing'}),/Missing cutscene/);assert.equal(travel.parked,null);assert.equal(p.sim,sim);
 await travel.go({type:'race',targetRace:'race'});assert.equal(g.state,'race-editor');
});
test('race failure preserves parked flight; repeated travel while loading cannot double launch',async()=>{
 const {g,p,travel}=fixture();await travel.start('outbound');let release;g.startRaceTravel=()=>new Promise(r=>{release=r;});const pending=travel.go({type:'race',targetRace:'race'});for(let i=0;i<10&&!release;i++)await Promise.resolve();assert.equal(await travel.go({type:'shooter',targetShooter:'inbound'}),false);release(false);await assert.rejects(pending,/Race could not start/);assert.equal(g.state,'shooter-player');assert.ok(p.sim);assert.equal(travel.parked,null);
});
test('leaving a journey restores an on-foot origin and clears parked equipment',async()=>{
 const {g,travel}=fixture();g.state='playing';g.world={width:8,height:8,spawn:{x:1,y:1}};await travel.start('outbound');await travel.go({type:'level',targetLevel:'ground'});await travel.go({type:'return-to-origin'});assert.equal(g.state,'playing');assert.equal(g.world.width,8);assert.equal(g.restored.health,75);assert.equal(travel.origin,null);assert.equal(travel.equipment.size,0);
});
test('equipment restoration never transfers another ship’s gear or a zero-health death',()=>{
 const sim=flight(),equipment=captureFlightEquipment(sim);equipment.shipRef='Other';assert.equal(restoreFlightEquipment(sim,equipment),false);
 equipment.shipRef=sim.level.shipRef;equipment.health=0;restoreFlightEquipment(sim,equipment);assert.equal(sim.player.health,1);
});
test('menu movie precedes terminal rail launch with parameters',async()=>{
 const calls=[],doc=createMenuDocument();doc.parameters={mission:'outbound',carRef:'Coupe'};const flow=new MenuFlow(doc,{playMovie:async ref=>calls.push(ref),launchShooter:async(ref,config)=>calls.push([ref,config.carRef])});const action=normalizeMenuAction({type:'movie',target:'Intro',then:{type:'shooter',target:'$mission',then:{type:'quit'}}});assert.equal(action.then.then,undefined);assert.equal(await flow.run(action),true);assert.deepEqual(calls,['Intro',['outbound','Coupe']]);
});
test('intro cutscene completion is awaited exactly once before flight becomes active',async()=>{
 const {g,p,travel,documents}=fixture();documents.outbound.introCutsceneRef='intro';documents.intro={durationMs:500,assets:[],clips:[]};travel.movie=AdventureTravel.prototype.movie.bind(travel);
 let finish,plays=0;p.cinematic={play(doc,{onDone}){plays++;finish=onDone;}};g.prepareCutsceneAudioResources=async()=>{};
 const pending=travel.start('outbound');for(let i=0;i<30&&!finish;i++)await Promise.resolve();assert.equal(plays,1);assert.equal(travel.busy,true);assert.equal(p.sim,null);finish();await pending;assert.ok(p.sim);assert.equal(travel.busy,false);
});
test('leaving the source while assets load cancels the pending launch',async()=>{
 const {g,p,travel}=fixture();let release;p.hydrateAssets=()=>new Promise(resolve=>{release=resolve;});const pending=travel.start('outbound');for(let i=0;i<10&&!release;i++)await Promise.resolve();g.state='title';release();await assert.rejects(pending,/source changed/);assert.equal(g.state,'title');assert.equal(p.sim,null);assert.equal(travel.origin,null);
});
test('saved world references and scales survive mission round trips; race pose follows sampled bends',async()=>{
 const {environmentPose}=await import('../../src/shooter/ShooterEnvironment.js');const level=normalizeLevel({environment:{type:'race',ref:'Harbor',scale:.5}});assert.deepEqual(normalizeLevel(JSON.parse(JSON.stringify(level))).environment,level.environment);
 const e={scale:.5,samples:[{x:0,z:0,distance:0,elevation:0},{x:0,z:10,distance:10,elevation:1},{x:10,z:10,distance:20,elevation:1}]};assert.deepEqual(environmentPose(e,2.5),{x:0,z:5,elevation:.5,yaw:0});assert.equal(environmentPose(e,7.5).x,5);assert.equal(environmentPose(e,100).x,10);
});
test('level takeoff and return triggers clear their queues only after successful travel',async()=>{
 globalThis.window ||= {location:{search:''}};const {default:Game}=await import('../../src/game/GameCore.js');
 for(const type of ['start-shooter','return-to-ship']){
  const game=Object.create(Game.prototype),state={queue:[1],active:true};let done=0,destination;
  Object.assign(game,{world:{tileSize:32},triggerState:{byId:new Map([['gate',state]])},journey:{go:async d=>{destination=d;return true;}}});
  game.executeTriggerAction({type,params:{targetShooter:'Takeoff'}},{rect:[0,0,1,1]},()=>done++,'gate');await new Promise(resolve=>setImmediate(resolve));assert.equal(destination.type,type==='start-shooter'?'shooter':'return-to-ship');assert.equal(done,0);assert.equal(state.active,false);assert.deepEqual(state.queue,[]);
  game.journey.go=async()=>{throw Error('Missing destination');};game.showSystemToast=message=>{game.message=message;};game.executeTriggerAction({type},{},()=>done++,'gate');await new Promise(resolve=>setImmediate(resolve));assert.equal(done,1);assert.equal(game.message,'Missing destination');
 }
});
