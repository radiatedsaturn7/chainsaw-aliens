import {test,expect} from '@playwright/test';
async function ready(page){await page.goto('/index.html?hideFullscreenForTesting');await page.waitForFunction(()=>window.__gameReady&&window.__game?.state!=='loading');}
for(const mobile of [false,true])test(`${mobile?'portrait':'desktop'} rail shooter edits, plays and returns to the same document`,async({page})=>{
 await page.setViewportSize(mobile?{width:390,height:844}:{width:1280,height:800});await ready(page);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.evaluate(mobile=>{const g=window.__game;g.deviceIsMobile=mobile;g.isMobile=mobile;g.transitionTo('shooter-editor');},mobile);
 const edited=await page.evaluate(async()=>{const e=window.__game.shooterEditor;await e.change(()=>{e.doodad.events[0].x=2;});const after=e.doodad.events[0].x;e.undo();const undone=e.doodad.events[0].x;e.redo();await e.startPlaytest();e.launchPlaytest();return {after,undone};});expect(edited).toEqual({after:2,undone:0});
 await page.keyboard.down('KeyG');await page.keyboard.down('ArrowRight');await page.waitForTimeout(250);await page.keyboard.up('KeyG');await page.keyboard.up('ArrowRight');
 expect(await page.evaluate(()=>window.__game.shooterEditor.sim.player.x)).toBeGreaterThan(0);
 await page.evaluate(()=>{window.__game.shooterEditor.sim.power.meter=1;});await page.keyboard.down('KeyR');await page.waitForTimeout(100);await page.keyboard.up('KeyR');expect(await page.evaluate(()=>window.__game.shooterEditor.sim.power.speed)).toBe(1);
 await page.keyboard.press('Escape');await expect.poll(()=>page.evaluate(()=>window.__game.shooterEditor.sim.paused)).toBe(true);await page.keyboard.press('ArrowDown');await expect.poll(()=>page.evaluate(()=>window.__game.shooterEditor.pauseSelection)).toBe(1);await page.waitForTimeout(30);await page.keyboard.press('ArrowDown');await expect.poll(()=>page.evaluate(()=>window.__game.shooterEditor.pauseSelection)).toBe(2);await page.keyboard.press('Enter');await expect.poll(()=>page.evaluate(()=>window.__game.shooterEditor.sim===null)).toBe(true);
 expect(await page.evaluate(()=>window.__game.shooterEditor.doodad.events[0].x)).toBe(2);expect(errors).toEqual([]);
});
test('ships and levels save, reload, and resolve custom weapon and actor references',async({page})=>{
 await ready(page);const result=await page.evaluate(async()=>{
  const {saveProjectFileAndConfirm,hydrateProjectFilePayload}=await import('/src/ui/projectFiles.js');
  const {sampleLevel,SHIPS,ACTORS,WEAPONS}=await import('/src/shooter/shooterData.js');const suffix=Date.now();
  const ship={...SHIPS[0],name:`Test Ship ${suffix}`,weaponRef:`Test Laser ${suffix}`,upgrades:{...SHIPS[0].upgrades,laser:'ripple'}};const actor={...ACTORS[0],name:`Test Enemy ${suffix}`,shooter:{...ACTORS[0].shooter,health:123,red:true}};
  await saveProjectFileAndConfirm('items',ship.weaponRef,{...WEAPONS[0],name:ship.weaponRef,shooterWeapon:{...WEAPONS[0].shooterWeapon,damage:33}});
  await saveProjectFileAndConfirm('spaceships',ship.name,ship);await saveProjectFileAndConfirm('actors',actor.name,actor);
  const level={...sampleLevel(),name:`Test Mission ${suffix}`,shipRef:ship.name};level.events.find(e=>e.type==='enemy').actorRef=actor.name;
  await saveProjectFileAndConfirm('shooter-levels',level.name,level);
  const g=window.__game,e=g.shooterEditor;e.loadDoodadDocument(await hydrateProjectFilePayload('shooter-levels',level.name),level.name);g.transitionTo('shooter-editor');await e.startPlaytest();e.launchPlaytest();
  return {damage:e.sim.laser.damage,health:e.sim.assets.actors[actor.name].health,ship:e.sim.ship.name,laser:e.sim.ship.upgrades.laser,red:e.sim.assets.actors[actor.name].red};
 });expect(result.damage).toBe(33);expect(result.health).toBe(123);expect(result.ship).toMatch(/^Test Ship/);expect(result.laser).toBe('ripple');expect(result.red).toBe(true);
});
test('portrait controls pan, zoom, select encounters and retain all four action slots',async({page})=>{
 await ready(page);const result=await page.evaluate(()=>{
  const g=window.__game,e=g.shooterEditor;g.deviceIsMobile=true;g.isMobile=true;const c=document.createElement('canvas');c.width=390;c.height=844;e.draw(c.getContext('2d'),390,844);
  const ids=e.buttons.map(b=>b.id),p=e.panJoystick.center;e.handlePointerDown({x:p.x,y:p.y,id:1,touchCount:1});e.handlePointerMove({x:p.x+25,y:p.y,id:1,touchCount:1});e.update(g.input,.2);e.handlePointerUp({id:1});
  const region=e.sliderRegions[0];e.handlePointerDown({x:region.track.x+region.track.w*.8,y:region.bounds.y+15,id:2,touchCount:1});e.handlePointerUp({id:2});
  return {ids,pan:e.previewPan.x,zoom:e.previewZoom,undoDisabled:e.buttons.find(b=>b.id==='undo').disabled};
 });expect(result.ids).toEqual(expect.arrayContaining(['menu','undo','redo','context','select','add','duplicate','edit','remove']));expect(result.pan).not.toBe(0);expect(result.zoom).toBeGreaterThan(1);expect(result.undoDisabled).toBe(true);
});
for(const [name,width,height] of [['portrait',390,844],['landscape',844,390]])test(`${name} shooter playtest shares Race/Level controls and supports three simultaneous touches`,async({page})=>{
 await page.setViewportSize({width,height});await ready(page);
 const result=await page.evaluate(async({width,height})=>{
  const g=window.__game,e=g.shooterEditor;g.deviceIsMobile=true;g.isMobile=true;g.input.gamepadConnected=false;
  g.setViewport({width,height,scale:1,dpr:1,isMobile:true});g.transitionTo('shooter-editor');await e.startPlaytest();e.launchPlaytest();
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;e.draw(canvas.getContext('2d'),width,height);
  const layout=e.playControls.layout,raceLayout=g.raceEditor.getRaceHandheldLayout(width,height);g.raceEditor.syncRaceMobileControlsLayout(raceLayout);
  e.sim.power.meter=1;const m=e.playControls.mobile,r=g.raceEditor.raceMobileControls;
  const same=['dpadBounds','attackPad','bButton','startButton','selectButton'].every(key=>JSON.stringify(m[key])===JSON.stringify(r[key]));
  const original=JSON.stringify(e.doodad);e.handlePointerDown({id:1,x:m.joystick.center.x+m.joystick.radius*.7,y:m.joystick.center.y-m.joystick.radius*.7,touchCount:1});
  e.handlePointerDown({id:2,x:m.attackPad.x,y:m.attackPad.y,touchCount:2});e.handlePointerDown({id:3,x:m.bButton.x,y:m.bButton.y,touchCount:3});e.update(g.input,.1);
  const flight={x:e.sim.player.x,y:e.sim.player.y,shots:e.sim.shots.length,speed:e.sim.power.speed};for(const id of [1,2,3])e.handlePointerUp({id,x:0,y:0});
  e.update(g.input,.1);const released=e.playControls.read(g.input);e.stopPlaytest();
  return {same,screen:JSON.stringify(layout.screen)===JSON.stringify(raceLayout.screen),labels:m.buttons.map(b=>b.label),flight,released,unchanged:original===JSON.stringify(e.doodad)};
 },{width,height});
 expect(result.same).toBe(true);expect(result.screen).toBe(true);expect(result.labels).toEqual(['R','G','SELECT','START']);expect(result.flight.x).toBeGreaterThan(0);expect(result.flight.y).toBeLessThan(0);expect(result.flight.shots).toBeGreaterThan(0);expect(result.flight.speed).toBe(1);expect(result.released.shoot).toBe(false);expect(result.released.x).toBe(0);expect(result.unchanged).toBe(true);
});


test('native 3D spaceship mesh roundtrip is undoable and route presets persist',async({page})=>{
 await ready(page);
 const result=await page.evaluate(async()=>{
  const g=window.__game,e=g.spaceshipEditor;g.transitionTo('spaceship-editor');e.editMesh();const vertices=g.modelEditor.model.vertices.length;g.modelEditor.model.vertices[0].position[0]+=1;const expected=g.modelEditor.model.vertices[0].position[0];g.exitModelEditor();await Promise.resolve();const actual=e.doodad.model.vertices[0].position[0];e.undo();const undone=e.doodad.model;e.redo();return {vertices,expected,actual,undone,restored:e.doodad.model.vertices[0].position[0],state:g.state};
 });expect(result.vertices).toBeGreaterThan(40);expect(result.actual).toBe(result.expected);expect(result.undone).toBeNull();expect(result.restored).toBe(result.expected);expect(result.state).toBe('spaceship-editor');
 await page.evaluate(()=>{const g=window.__game;g.transitionTo('shooter-editor');g.shooterEditor.getDesktopActionHandlers().route();});
 await page.getByLabel('Route',{exact:true}).selectOption('overtake');await page.getByRole('button',{name:'Apply',exact:true}).click();
 await expect.poll(()=>page.evaluate(()=>window.__game.shooterEditor.doodad.events[0].route?.[0]?.z)).toBe(-10);
});
test('3D world renders boss weak spots and keeps timeline held in the arena',async({page})=>{
 await ready(page);const result=await page.evaluate(async()=>{
  const {normalizeLevel}=await import('/src/shooter/shooterData.js'),{ShooterSimulation,weakSpot}=await import('/src/shooter/ShooterSimulation.js');
  const g=window.__game,e=g.shooterEditor;g.transitionTo('shooter-editor');e.sim=new ShooterSimulation(normalizeLevel({events:[{time:0,actorRef:'Obsidian Warden'}]}));e.sim.update(.01);const boss=e.sim.entities[0];boss.age=4;boss.z=36;const timeline=e.sim.timeline;e.sim.update(.1);
  g.isMobile=g.deviceIsMobile=false;const c=document.createElement('canvas');c.width=800;c.height=600;e.draw(c.getContext('2d'),800,600);const result={error:e.sim.renderError||null,open:weakSpot(boss).open,timelineHeld:e.sim.timeline===timeline,drawn:c.getContext('2d').getImageData(400,300,1,1).data[3]};e.stopPlaytest();return result;
 });expect(result.error).toBeNull();expect(result.open).toBe(true);expect(result.timelineHeld).toBe(true);expect(result.drawn).toBe(255);
});
test('spaceship properties configure power-meter variants with undo and redo',async({page})=>{
 await ready(page);await page.evaluate(()=>{const g=window.__game;g.transitionTo('spaceship-editor');window.__upgradeEdit=g.spaceshipEditor.change(()=>g.spaceshipEditor.properties());});
 await page.getByLabel('laser upgrade',{exact:true}).selectOption('ripple');await page.getByLabel('option upgrade',{exact:true}).selectOption('satellite');await page.getByRole('button',{name:'Apply',exact:true}).click();
 const result=await page.evaluate(async()=>{await window.__upgradeEdit;const e=window.__game.spaceshipEditor,applied=structuredClone(e.doodad.upgrades);e.undo();const undone=e.doodad.upgrades.laser;e.redo();return {applied,undone,redone:e.doodad.upgrades.laser};});expect(result.applied.laser).toBe('ripple');expect(result.applied.option).toBe('satellite');expect(result.undone).toBe('thin');expect(result.redone).toBe('ripple');
});
test('playtest opens type selection and launches the chosen capsule loadout',async({page})=>{
 await ready(page);await page.evaluate(async()=>{const g=window.__game;g.transitionTo('shooter-editor');await g.shooterEditor.startPlaytest();});
 expect(await page.evaluate(()=>({choosing:window.__game.shooterEditor.preflight,time:window.__game.shooterEditor.sim.time}))).toEqual({choosing:true,time:0});
 await page.keyboard.press('ArrowDown');await page.keyboard.press('ArrowDown');await page.keyboard.press('KeyG');
 const result=await page.evaluate(()=>{const e=window.__game.shooterEditor;return {choosing:e.preflight,laser:e.sim.ship.upgrades.laser,mode:e.sim.power.mode};});expect(result).toEqual({choosing:false,laser:'ripple',mode:'pulse'});
});

test('surface encounter form retains shared editing flow and undo/redo',async({page})=>{
 await page.setViewportSize({width:390,height:844});await ready(page);
 await page.evaluate(()=>{const g=window.__game;g.transitionTo('shooter-editor');window.__surfaceEdit=g.shooterEditor.change(()=>g.shooterEditor.editEvent(true));});
 await page.getByLabel('Enemy Actor filename',{exact:true}).fill('Bastion Turret');await page.getByLabel('Mounting surface',{exact:true}).selectOption('ceiling');await page.getByRole('button',{name:'Apply',exact:true}).click();
 const result=await page.evaluate(async()=>{await window.__surfaceEdit;const e=window.__game.shooterEditor,find=()=>e.doodad.events.find(x=>x.actorRef==='Bastion Turret'&&x.time===5);const applied=find()?.surface;e.undo();const undone=!!find();e.redo();return {applied,undone,redone:find()?.surface};});expect(result).toEqual({applied:'ceiling',undone:false,redone:'ceiling'});
});
test('actor surface defaults and arcade weapon families render in playtest',async({page})=>{
 await ready(page);await page.evaluate(async()=>{const {editShooterActor}=await import('/src/ui/ShooterForms.js');window.__surfaceActor=editShooterActor({shooter:{shipRef:'Bastion Turret'}});});
 await page.getByLabel('Mounting surface',{exact:true}).selectOption('left-wall');await page.getByRole('button',{name:'Apply',exact:true}).click();
 const result=await page.evaluate(async()=>{
  const actor=await window.__surfaceActor,{normalizeLevel,resolveShooterAssets}=await import('/src/shooter/shooterData.js'),{ShooterSimulation}=await import('/src/shooter/ShooterSimulation.js');const level=normalizeLevel({events:[{time:0,actorRef:'Bastion Turret'}]}),assets=resolveShooterAssets(level);assets.actors['Bastion Turret']=actor;
  const g=window.__game,e=g.shooterEditor;g.transitionTo('shooter-editor');const errors=[];
  for(const mode of ['pulse','double','thin','ripple','energy','cyclone']){e.sim=new ShooterSimulation(level,assets);e.preflight=false;e.sim.power.mode=['pulse','double'].includes(mode)?mode:'laser';e.sim.ship.upgrades.laser=mode;e.sim.power.laser=e.sim.power.double=2;e.sim.update(.2,{shoot:true});const c=document.createElement('canvas');c.width=800;c.height=600;e.draw(c.getContext('2d'),800,600);errors.push(e.sim.renderError||null);}
  const mount=e.sim.entities[0].actor.surface,platforms=e.sim.mounts.length;e.stopPlaytest();return {mount,platforms,errors};
 });expect(result.mount).toBe('left-wall');expect(result.platforms).toBe(1);expect(result.errors).toEqual(Array(6).fill(null));
});

for(const [name,width,height,mobile] of [['portrait',390,844,true],['landscape',844,390,true],['desktop',1280,800,false]])test(`${name} graphical stage places and drags assets without forms`,async({page})=>{
 await page.setViewportSize({width,height});await ready(page);
 const result=await page.evaluate(async({width,height,mobile})=>{
  const g=window.__game,e=g.shooterEditor,{normalizeLevel}=await import('/src/shooter/shooterData.js');g.deviceIsMobile=g.isMobile=mobile;g.input.gamepadConnected=false;
  e.doodad=normalizeLevel({events:[]});e.undoItems=[];e.redoItems=[];
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const draw=()=>e.draw(canvas.getContext('2d'),width,height),point=b=>({x:b.x+b.w/2,y:b.y+b.h/2,id:17,touchCount:mobile?1:0});draw();
  const source=point(e.stage.assetHits[0].bounds),target=point(e.stage.placement);e.handlePointerDown(source);e.handlePointerMove(target);e.handlePointerUp(target);draw();
  const count=e.doodad.events.length,start=point(e.stage.eventHits.find(h=>h.surface==='stage').bounds),end={...start,x:start.x+20,y:start.y-20};e.handlePointerDown(start);e.handlePointerMove(end);e.handlePointerUp(end);draw();
  const positioned={...e.doodad.events[0]},card=point(e.stage.eventHits.find(h=>h.surface==='timeline').bounds),later={...card,x:card.x+25};e.handlePointerDown(card);e.handlePointerMove(later);e.handlePointerUp(later);
  const retimed={...e.doodad.events[0]};e.undo();const undone=e.doodad.events[0].time;e.redo();e.stage.duplicate();
  return {mode:e.activeViewportMode,count,positioned,retimed,undone,duplicated:e.doodad.events.length,ids:e.buttons.map(b=>b.id),zoom:e.sliderRegions.length,forms:document.querySelectorAll('[role="dialog"]').length};
 },{width,height,mobile});
 expect(result.mode).toBe(name==='landscape'?'landscape-touch':name);expect(result.count).toBe(1);expect(result.positioned.x).toBeGreaterThan(0);expect(result.positioned.y).toBeLessThan(0);expect(result.retimed.time).toBeGreaterThan(result.positioned.time);expect(result.retimed.x).toBe(result.positioned.x);expect(result.undone).toBe(result.positioned.time);expect(result.duplicated).toBe(2);expect(result.zoom).toBeGreaterThan(0);expect(result.forms).toBe(0);
 if(name==='portrait')expect(result.ids).toEqual(expect.arrayContaining(['menu','undo','redo','context','select','add','duplicate','edit','remove']));
});
test('authored scenery renders in playtest and survives history and JSON',async({page})=>{
 await ready(page);const result=await page.evaluate(async()=>{
  const g=window.__game,e=g.shooterEditor,{normalizeLevel}=await import('/src/shooter/shooterData.js');e.doodad=normalizeLevel({events:[]});e.stage.choose(e.stage.palette.find(a=>a.key==='Gate'));e.stage.place(0,{x:1,y:2});e.undo();const empty=e.doodad.events.length;e.redo();
  const expected=JSON.stringify(e.doodad);e.loadDoodadDocument(JSON.parse(expected));await e.startPlaytest();e.launchPlaytest();e.sim.update(.01);const canvas=document.createElement('canvas');canvas.width=800;canvas.height=600;e.draw(canvas.getContext('2d'),800,600);
  const result={empty,roundtrip:JSON.stringify(e.doodad)===expected,type:e.sim.entities[0].type,ref:e.sim.entities[0].sceneryRef,error:e.sim.renderError||null};e.stopPlaytest();return result;
 });expect(result).toEqual({empty:0,roundtrip:true,type:'scenery',ref:'Gate',error:null});
});
