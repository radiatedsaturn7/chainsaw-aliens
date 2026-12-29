import {test,expect} from '@playwright/test';
const ready=async page=>{await page.goto('/index.html?hideFullscreenForTesting');await page.waitForFunction(()=>window.__gameReady&&window.__game?.state!=='loading');};
test('rail journey transitions into a real race and returns to the same equipped ship',async({page})=>{
 test.setTimeout(180000);await ready(page);
 const result=await page.evaluate(async()=>{
  const g=window.__game,{saveProjectFile}=await import('/src/ui/projectFiles.js'),{createDefaultRace,createDefaultCar}=await import('/src/racing/raceData.js'),{normalizeLevel}=await import('/src/shooter/shooterData.js');
  const race=createDefaultRace('rail-roundtrip-fixture');race.name='Rail roundtrip fixture';race.road.segments=[{length:80,curve:0,elevation:0,surface:'asphalt',hazardIds:[]}];race.road.nodes=[{x:0,y:0,elevation:0},{x:0,y:80,elevation:0}];race.road.tileMap.cells={};race.finishBehavior={type:'return-to-ship'};race.competition={mode:'solo',trafficEnabled:false,aiDrivers:[]};race.raceStart={countdownSeconds:0};
  saveProjectFile('races',race.name,{race},{createVersion:false});const car=createDefaultCar('rail-test-car');car.audio={};const choose=g.chooseRaceTravelCar,garage=g.items?.garage;
  g.chooseRaceTravelCar=async()=>({id:car.id,name:'Rail test car',car});if(g.items)g.items.garage=null;
  try{
   g.transitionTo('shooter-editor');const original=JSON.stringify(g.shooterEditor.doodad);await g.journey.preview(normalizeLevel({events:[]}));g.shooterPlayer.launchPlaytest();const sim=g.shooterPlayer.sim;sim.player.health=49;sim.power.meter=4;sim.power.options=2;
   await g.journey.go({type:'race',targetRace:race.name});const running=g.raceEditor.playtestSession?.running,state=g.state;
   await g.raceEditor.finishPlaytest();const result={running,state,returned:g.state,identity:g.shooterPlayer.sim===sim,health:sim.player.health,meter:sim.power.meter,options:sim.power.options,unchanged:original===JSON.stringify(g.shooterEditor.doodad)};g.journey.returnToOrigin();return result;
  }finally{g.chooseRaceTravelCar=choose;if(g.items)g.items.garage=garage;}
 });expect(result).toEqual({running:true,state:'race-editor',returned:'shooter-player',identity:true,health:49,meter:4,options:2,unchanged:true});
});
for(const [mode,width,height,mobile,pad] of [['portrait',390,844,true,false],['landscape',844,390,true,false],['desktop',1280,800,false,false],['gamepad',960,540,true,true]])test(`${mode} journey preserves shared flight controls and can return from a level`,async({page})=>{
 await ready(page);const result=await page.evaluate(async({width,height,mobile,pad})=>{
  const g=window.__game,{normalizeLevel}=await import('/src/shooter/shooterData.js');g.transitionTo('shooter-editor');await g.journey.preview(normalizeLevel({events:[]}));g.shooterPlayer.launchPlaytest();const p=g.shooterPlayer,sim=p.sim,document=g.journey.document.bind(g.journey),ground=structuredClone(g.buildWorldData());g.journey.document=async(f,r)=>r==='Travel test ground'?ground:document(f,r);
  await g.journey.go({type:'level',targetLevel:'Travel test ground'});const landed=g.state;await g.journey.go({type:'return-to-ship'});
  g.deviceIsMobile=g.isMobile=mobile;g.setViewport({width,height,scale:1,dpr:1,isMobile:mobile});g.input.gamepadConnected=pad;const c=document.createElement('canvas');c.width=width;c.height=height;p.sim.paused=true;p.draw(c.getContext('2d'),width,height);
  let touch=true;if(mobile&&!pad){const m=p.playControls.mobile,G=m.buttons.find(b=>b.label==='G');p.sim.paused=false;p.draw(c.getContext('2d'),width,height);p.handlePointerDown({id:1,x:m.joystick.center.x+m.joystick.radius*.7,y:m.joystick.center.y,touchCount:1});p.handlePointerDown({id:2,x:G.x,y:G.y,touchCount:2});const controls=p.playControls.read(g.input);touch=controls.x>0&&controls.shoot;p.handlePointerUp({id:1});p.handlePointerUp({id:2});}const expected=g.raceEditor.getRaceHandheldLayout(width,height);const result={touch,landed,returned:g.state,same:p.sim===sim,layout:mobile&&!pad?JSON.stringify(p.playControls.layout.screen)===JSON.stringify(expected.screen):p.playControls.layout===null,rows:p.getPauseRows().map(r=>r.label),renderError:sim.renderError||null};g.journey.returnToOrigin();g.journey.document=document;return result;
 },{width,height,mobile,pad});expect(result).toEqual({touch:true,landed:'playing',returned:'shooter-player',same:true,layout:true,rows:['Resume','Retry','Leave Journey'],renderError:null});
});

for(const [mode,width,height] of [['portrait',390,844],['landscape',844,390]])test(`${mode} places a speed trigger in the Events lane`,async({page})=>{
 await ready(page);
 const result=await page.evaluate(async({width,height})=>{
  const g=window.__game,e=g.shooterEditor,{normalizeLevel}=await import('/src/shooter/shooterData.js'),{ShooterSimulation}=await import('/src/shooter/ShooterSimulation.js');
  g.deviceIsMobile=g.isMobile=true;g.input.gamepadConnected=false;e.doodad=normalizeLevel({events:[]});e.stage.choose(e.stage.palette.find(a=>a.key==='slow'));
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const draw=()=>e.draw(canvas.getContext('2d'),width,height);draw();
  const from=e.stage.assetHits.find(a=>a.asset.key==='slow').bounds,plot=e.stage.plot;
  const start={id:1,x:from.x+from.w/2,y:from.y+from.h/2,touchCount:1},end={id:1,x:plot.x+plot.w/4,y:plot.y+plot.h/2,touchCount:1};
  e.handlePointerDown(start);e.handlePointerMove(end);e.handlePointerUp(end);draw();
  const placed=e.doodad.events[0],card=e.stage.eventHits.find(h=>h.surface==='timeline')?.bounds,lane=e.stage.timelineBounds;
  const sim=new ShooterSimulation(normalizeLevel({events:[{...placed,time:0}]}));sim.update(.1);
  return {type:placed?.type,value:placed?.control?.value,speed:sim.timeScale,visible:!!card&&card.y>=lane.y&&card.y+card.h<=lane.y+lane.h,mode:e.activeViewportMode};
 },{width,height});
 expect(result).toEqual({type:'control',value:.5,speed:.5,visible:true,mode:mode==='portrait'?'portrait':'landscape-touch'});
});
