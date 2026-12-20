import test from 'node:test';
import assert from 'node:assert/strict';
import RaceEditor from '../../src/ui/RaceEditor.js';
globalThis.window ||= {location:{search:''}};
const {default:Game}=await import('../../src/game/GameCore.js');

function fixture() {
  let resolve, reject, calls=0;
  const pending=new Promise((yes,no)=>{resolve=yes;reject=no;});
  const e=Object.create(RaceEditor.prototype);
  Object.assign(e,{
    mode:'race',project:{races:[{name:'P1',finishBehavior:{type:'menu',menuScreen:'world-map'}}]},
    playtestSession:{running:true,raceResults:true,carId:'car',raceId:'p1'},
    raceInput:{paused:true,cameraView:'third-person'},
    getRaceSessionCar:()=>({audio:{}}),completeRaceGhost:()=>{},getRaceStartSettings:()=>({}),
    resetRacePlaytestInputs(){this.raceInput={paused:false};},
    game:{completeRaceTravel:()=>{calls++;return pending;},showSystemToast:message=>{e.message=message;}}
  });
  return {e,resolve,reject,get calls(){return calls;}};
}

for(const mode of ['landscape','portrait','desktop'])test(`finish keeps the race camera while menu loads in ${mode}`,async()=>{
  const f=fixture(),e=f.e,session=e.playtestSession;
  const done=e.finishPlaytest();
  assert.equal(e.playtestSession,session);assert.equal(session.finishing,true);
  assert.equal(e.raceInput.cameraView,'third-person');assert.equal(e.raceInput.paused,true);
  // A second press must neither exit nor restart nor submit another completion.
  e.finishPlaytest();e.endPlaytest();e.restartRacePlaytest();e.update({},.016);e.handlePointerDown({});
  await Promise.resolve();assert.equal(f.calls,1);
  let rendered='';
  Object.assign(e,{syncRacePhysicalGamepad(){},enforceRaceDoodadBrushSize(){},
    resolveRaceViewportMode:()=>({mode,isDesktop:mode==='desktop',isMobilePortrait:mode==='portrait'}),
    drawMobileRacePlaytest(){rendered='race';},drawDesktop(){rendered=this.isLivePlaytestSession()?'race':'editor';},
    finishRaceLoadingFrame(){},drawRaceNonPortraitSpritePopup(){},drawRaceSpriteSettingsDialog(){},drawRaceSettingsDialog(){},
    drawLandscape(){rendered='editor';},drawPortrait(){rendered='editor';}
  });
  e.draw({},mode==='portrait'?390:844,mode==='portrait'?844:390);
  assert.equal(rendered,'race');
  f.resolve(true);await done;assert.equal(e.playtestSession,null);
});

test('failed menu transition leaves results visible and permits retry',async()=>{
  const f=fixture(),e=f.e,session=e.playtestSession,done=e.finishPlaytest();
  f.reject(Error('Storage unavailable'));await done;
  assert.equal(e.playtestSession,session);assert.equal(session.finishing,false);
  assert.equal(session.raceResults,true);assert.equal(e.raceInput.paused,true);
  assert.match(e.message,/Storage unavailable/);
  e.game.completeRaceTravel=async()=>true;
  await e.finishPlaytest();assert.equal(e.playtestSession,null);
});

test('old completion cannot clear a replacement session',async()=>{
  const f=fixture(),done=f.e.finishPlaytest(),replacement={running:true};
  f.e.playtestSession=replacement;f.resolve(true);await done;
  assert.equal(f.e.playtestSession,replacement);
});

test('menu race completion returns the actual asynchronous destination promise',async()=>{
  const game=Object.create(Game.prototype),session={};
  const pending=Promise.resolve(true);
  game.ensureRaceTravelSession=()=>session;game.openMenuDestination=()=>pending;
  assert.equal(game.completeRaceTravel({type:'menu',menuScreen:'world-map'}),pending);
});

test('handheld completion fades only the game display, leaving controls visible',()=>{
 const e=new RaceEditor({deviceIsMobile:true,isMobile:true}),screen={x:24,y:30,w:342,h:430};
 e.playtestSession={running:true,finishFade:{elapsedMs:800,durationMs:800,blackDrawn:false}};
 e.raceInput.paused=true;e.raceInput.physicsSurfaceVisible=true;e.raceInput.cameraView='third-person';
 Object.assign(e,{syncRacePhysicalGamepad(){},enforceRaceDoodadBrushSize(){},finishRaceLoadingFrame(){},
  resolveRaceViewportMode:()=>({mode:'portrait',isDesktop:false,isMobilePortrait:true}),isLivePlaytestSession:()=>true,
  hasPhysicalRaceGamepad:()=>false,getRaceHandheldLayout:()=>({screen}),drawRaceHandheldShell(){},
  drawRacePhysicsSurfaceView(){},getRaceLightingBrightness:()=>1,getRaceLightningFlash:()=>0,
  drawRacePlaytestHud(){},drawRaceCountdown(){},drawRaceEdgeResetFade(){},drawRaceDisplayModeFilter(){},
  drawRaceHandheldControls(ctx){ctx.fillStyle='controls';ctx.fillRect(0,500,390,344);}
 });
 const draws=[],ctx=new Proxy({save(){},restore(){},fillRect(x,y,w,h){draws.push({color:this.fillStyle,x,y,w,h});}}, {get:(o,k)=>k in o?o[k]:()=>{}});
 e.draw(ctx,390,844);
 assert.deepEqual(draws.filter(d=>d.color==='rgba(0,0,0,1)'),[{color:'rgba(0,0,0,1)',...screen}]);
 assert.equal(draws.at(-1).color,'controls');assert.equal(e.playtestSession.finishFade.blackDrawn,true);
});

test('series results join the profile save barrier and cannot advance twice',async()=>{
 const e=Object.create(RaceEditor.prototype);let records=0,persists=0,release;
 const barrier=new Promise(resolve=>{release=resolve;});
 e.game={menuPlayer:{motorsport:{record:async()=>{records++;}}}};
 e.persistRaceMechanicalCondition=async()=>{persists++;await barrier;};
 const session={menuConfiguration:{motorsportId:'event'}};
 const task=e.saveCampaignRaceResult(session);
 assert.equal(e.game.campaignSavePending,task);assert.equal(e.saveCampaignRaceResult(session),task);
 release();await task;await e.saveCampaignRaceResult(session);
 assert.equal(records,1);assert.equal(persists,1);assert.equal(session.campaignProgressSaved,true);
});

test('restart preserves the series grid and result destination',()=>{
 const e=Object.create(RaceEditor.prototype),config={motorsportId:'event',motorsportRound:2};
 e.playtestSession={carId:'player',menuConfiguration:config,aiRuntime:[{carId:'player'}],damage:{},mechanical:{}};
 e.raceInput={autoShift:true};e.game={raceTravelSession:{}};
 e.getRaceSessionCar=()=>({});e.disposeRacePlaytestSession=()=>{};e.resetRacePlaytestInputs=()=>{};
 let options;e.startPlaytest=(id,value)=>{options=value;e.playtestSession={};};e.restartRacePlaytest();
 assert.equal(options.matchedAiCar,true);assert.deepEqual(options.preparedAiCarIds,['player']);assert.deepEqual(e.playtestSession.menuConfiguration,config);
});

for(const destination of [{type:'shooter',targetShooter:'Takeoff'},{type:'return-to-ship'}])test(`race waits for ${destination.type} and retains results on load failure`,async()=>{
 const f=fixture(),e=f.e;e.project.races[0].finishBehavior=destination;const session=e.playtestSession;const pending=e.finishPlaytest();await Promise.resolve();assert.equal(e.playtestSession,session);assert.equal(session.finishing,true);f.reject(Error('Rail destination missing'));await pending;assert.equal(e.playtestSession,session);assert.equal(session.finishing,false);assert.equal(session.raceResults,true);
});
