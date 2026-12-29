import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import {GAMEPLAY_WEAPONS} from '../../src/combat/GameplayWeapons.js';

globalThis.window = globalThis.window || { location: { search: '' } };
const { default: Game } = await import('../../src/game/GameCore.js');
const {
  clearCachedProjectFilesForTests,
  upsertCachedProjectFile
} = await import('../../src/ui/serverStorage.js');

const makePlayer = () => ({
  x: 320,
  y: 192,
  vx: 45,
  vy: -20,
  facing: -1,
  health: 7,
  maxHealth: 12,
  loot: 3,
  credits: 41,
  upgradeSlots: 4,
  equippedUpgrades: [{ id: 'drive-torque', modifiers: { speed: 20 } }],
  cosmetics: [{ id: 'red-shell' }],
  oilLevel: 8,
  superCharge: 0.75,
  superReady: true,
  flameMode: true,
  dead: false,
  state: 'run',
  attackTimer: 1,
  attackLungeTimer: 1,
  dashTimer: 1,
  hurtTimer: 1,
  invulnTimer: 1,
  applyUpgrades(upgrades) {
    this.appliedUpgrades = upgrades;
  }
});

test('race travel player snapshots preserve durable state and restore an exact neutral departure pose', () => {
  const game = Object.create(Game.prototype);game.showSystemToast=()=>{};
  game.player = makePlayer();
  game.abilities = { anchor: true, flame: true, magboots: false };
  game.weaponSlots = GAMEPLAY_WEAPONS;
  game.activeWeaponIndex = 1;
  game.ensureActiveWeaponAvailable = () => {};

  const snapshot = game.captureRaceTravelPlayerState();
  game.player.x = 999;
  game.player.y = 888;
  game.player.health = 1;
  game.player.credits = 0;
  game.player.equippedUpgrades = [];
  game.abilities = {};
  game.activeWeaponIndex = 0;

  game.restoreRaceTravelPlayerState(snapshot, { restorePosition: true });

  assert.equal(game.player.x, 320);
  assert.equal(game.player.y, 192);
  assert.equal(game.player.facing, -1);
  assert.equal(game.player.health, 7);
  assert.equal(game.player.credits, 41);
  assert.deepEqual(game.player.equippedUpgrades.map((entry) => entry.id), ['drive-torque']);
  assert.deepEqual(game.abilities, { anchor: true, flame: true, magboots: false });
  assert.equal(snapshot.activeWeaponId, 'flamethrower');
  assert.equal(game.activeWeaponIndex, 1);
  assert.equal(game.player.vx, 0);
  assert.equal(game.player.vy, 0);
  assert.equal(game.player.state, 'idle');
  assert.equal(game.player.attackTimer, 0);
});

test('returning from race travel resumes gameplay at the captured origin', () => {
  const game = Object.create(Game.prototype);game.showSystemToast=()=>{};
  game.player = makePlayer();
  game.abilities = { anchor: true };
  game.activeWeaponIndex = 1;
  game.ensureActiveWeaponAvailable = () => {};
  const snapshot = game.captureRaceTravelPlayerState();
  game.player.x = 900;
  game.player.y = 900;
  game.raceTravelSession = {
    originState: 'playing',
    originPlaytestActive: true,
    playerSnapshot: snapshot
  };
  game.raceEditorPlaytestReturn = true;
  let transition = null;
  game.transitionTo = (state) => {
    transition = state;
  };
  game.snapCameraToPlayer = () => {};
  game.showSystemToast = () => {};

  assert.equal(game.returnRaceTravelToOrigin(), true);
  assert.equal(transition, 'playing');
  assert.equal(game.playtestActive, true);
  assert.equal(game.raceTravelSession, null);
  assert.equal(game.raceEditorPlaytestReturn, false);
  assert.deepEqual(game.lastSave, { x: 320, y: 192 });
});

test('chained race travel preserves Track State snapshots for the same race identity', () => {
  clearCachedProjectFilesForTests();
  upsertCachedProjectFile('races', 'Next Race', JSON.stringify({
    version: 1,
    folder: 'races',
    name: 'Next Race',
    savedAt: 1,
    data: { id: 'next-race', name: 'Next Race', road: { nodes: [], segments: [] } }
  }));
  const previousSnapshot = { version: 1, checksum: 'previous' };
  const currentSnapshot = { version: 1, checksum: 'current' };
  const game = Object.create(Game.prototype);game.showSystemToast=()=>{};
  game.raceTravelSession = {
    originState: 'playing',
    carId: 'car',
    trackStateByRace: {
      'Next Race': previousSnapshot
    }
  };
  game.transitionTo = () => {};
  let started = null;
  game.raceEditor = {
    applyLoadedRaceDocument: () => true,
    startPlaytest: (carId, options) => {
      started = { carId, options };
    }
  };

  assert.equal(game.completeRaceTravel({
    type: 'race',
    targetRace: 'Next Race'
  }, {
    carId: 'car',
    raceId: 'current-race',
    raceDocumentName: 'Current Race',
    trackStateSnapshot: currentSnapshot
  }), true);
  assert.equal(game.raceTravelSession.trackStateByRace['current-race'], currentSnapshot);
  assert.equal(game.raceTravelSession.trackStateByRace['Current Race'], currentSnapshot);
  assert.equal(started.carId, 'car');
  assert.equal(started.options.trackStateSnapshot, previousSnapshot);
  clearCachedProjectFilesForTests();
});

test('startup race travel yields to a loading screen before applying a dense race', async () => {
  clearCachedProjectFilesForTests();
  upsertCachedProjectFile('races', 'Studio Sprint', JSON.stringify({
    version: 1,
    folder: 'races',
    name: 'Studio Sprint',
    savedAt: 1,
    data: { race: { id: 'studio-sprint', name: 'Studio Sprint' } }
  }));
  upsertCachedProjectFile('cars', '2022 Subaru WRX', JSON.stringify({
    version: 1,
    folder: 'cars',
    name: '2022 Subaru WRX',
    savedAt: 1,
    data: { kind: 'race-car', car: { id: 'wrx', name: '2022 Subaru WRX' } }
  }));
  const events = [];
  const exactRaceDocument = {
    kind: 'race-track',
    savedAt: 42,
    race: {
      id: 'studio-sprint',
      name: 'Studio Sprint',
      road: {
        tileMap: {
          defaultTileId: 'grass',
          cells: {
            '1,2': {
              tileId: 'grass',
              tileWeights: { grass: 1 },
              artRef: 'providenceGround',
              elevation: 0.342
            }
          }
        }
      }
    }
  };
  const car = {
    id: 'wrx',
    name: '2022 Subaru WRX',
    art: {
      body: 'rtg-001',
      tires: 'tire',
      layerVisibility: {
        frontWheels: false,
        rearWheels: true
      }
    },
    audio: {
      engineSoundId: 'Engine WRX SPT'
    }
  };
  const game = Object.create(Game.prototype);game.showSystemToast=()=>{};
  game.state = 'playing';
  game.playtestActive = true;
  game.raceEditorPlaytestReturn = false;
  game.captureRaceTravelPlayerState = () => ({ position: { x: 1, y: 2 } });
  game.transitionTo = (state) => {
    game.state = state;
    events.push(`transition:${state}`);
  };
  game.setRevAudio = () => {};
  game.showSystemToast = () => {};
  let preparedEngineSoundId = '';
  game.prepareRacePlaytestAudio = async ({ engineSoundId = '' } = {}) => {
    preparedEngineSoundId = engineSoundId;
    return true;
  };
  game.raceEditor = {
    normalizeLoadedCarDocument: () => structuredClone(car),
    withSavedRaceCarRuntimeIdentity: (entry) => entry,
    selectPlaytestCarEntry: () => true,
    getRaceCarProjectIdentity: (entry) => entry.id,
    collectRaceCarArtRefs: (entry) => {
      assert.equal(entry.art.body, 'rtg-001');
      assert.equal(entry.art.layerVisibility.frontWheels, false);
      return ['rtg-001', 'tire'];
    },
    beginRaceTravelLoading: (raceName) => events.push(`loading:${raceName}`),
    loadRaceTravelDocument: async (_raceName, options) => {
      assert.deepEqual(options.artRefs, ['rtg-001', 'tire']);
      events.push('worker');
      return {
        race: exactRaceDocument,
        bake: { packedTerrain: { packed: true, triangleCount: 2 } },
        artAssets: [{ artRef: 'providenceGround' }],
        missingArtRefs: ['optional-art'],
        releaseDeferredArt(session){assert.equal(session,game.raceEditor.playtestSession);events.push('deferred');},
        normalizedRace: true
      };
    },
    setRaceTravelPreparationPhase: (phase) => events.push(`phase:${phase}`),
    applyLoadedRaceDocument: (document, options) => {
      assert.deepEqual(document, exactRaceDocument);
      assert.equal(document.race.road.tileMap.cells['1,2'].artRef, 'providenceGround');
      assert.equal(document.race.road.tileMap.cells['1,2'].elevation, 0.342);
      assert.equal(options.name, 'Studio Sprint');
      assert.equal(options.normalized, true);
      assert.equal(options.preservePreparation, true);
      events.push('apply');
      return true;
    },
    adoptPreparedRaceArtAssets: (assets, options) => {
      assert.equal(assets[0].artRef, 'providenceGround');
      assert.deepEqual(options.missingArtRefs, ['optional-art']);
      events.push('art');
    },
    startPlaytest: (carId, options) => {
      assert.equal(carId, 'wrx');
      assert.equal(options.preparedWorldBake.packedTerrain.triangleCount, 2);
      game.raceEditor.playtestSession = { running: true };
      events.push('start');
    }
  };

  const started = await game.startRaceTravel({
    raceName: 'Studio Sprint',
    carSelection: 'specific',
    carRef: '2022 Subaru WRX'
  });

  assert.equal(started, true);
  assert.equal(preparedEngineSoundId, 'Engine WRX SPT');
  assert.deepEqual(events, [
    'loading:Studio Sprint', // Capture the outgoing menu before switching state.
    'transition:race-editor',
    'worker',
    'phase:applying-race',
    'apply',
    'phase:transfer-art',
    'art',
    'phase:starting-race',
    'start',
    'deferred'
  ]);
  clearCachedProjectFilesForTests();
});

test('race travel prefers the matching live Car Editor document over an older saved copy', async () => {
  const liveCar = {
    id: 'starter-rwd',
    name: '2022 Subaru WRX',
    art: {
      body: 'rtg-live',
      layerVisibility: {
        frontWheels: false,
        rearWheels: true
      }
    },
    camera: { trackingMode: 'fixed-rear' },
    tuning: { drivetrain: 'awd', springFront: 0.91 }
  };
  const selected = [];
  const game = Object.create(Game.prototype);game.showSystemToast=()=>{};
  game.carEditor = {
    currentCarDocumentName: '2022 Subaru WRX2',
    selectedCar: liveCar
  };
  game.raceEditor = {
    normalizeLoadedCarDocument: (document) => structuredClone(document.car || document),
    withSavedRaceCarRuntimeIdentity: (car, name) => {
      car.__playtestId = `saved-car:${name}`;
      car.__playtestDocumentName = name;
      return car;
    },
    selectPlaytestCarEntry: (entry) => {
      selected.push(entry.car);
      return true;
    },
    getRaceCarProjectIdentity: (car) => car.__playtestId || car.id,
    collectRaceCarArtRefs: (car) => [car.art.body]
  };

  const resolved = await game.resolveRaceTravelCarAsync('2022 Subaru WRX2');

  assert.equal(resolved.source, 'live-car-editor');
  assert.equal(resolved.car.art.body, 'rtg-live');
  assert.equal(resolved.car.tuning.springFront, 0.91);
  assert.deepEqual(resolved.artRefs, ['rtg-live']);
  assert.notEqual(resolved.car, liveCar);
  assert.equal(selected.length, 1);
});

test('race travel start failures clear preparation and return to the originating level', async () => {
  const game = Object.create(Game.prototype);game.showSystemToast=()=>{};
  game.state = 'playing';
  game.playtestActive = true;
  game.raceEditorPlaytestReturn = false;
  game.captureRaceTravelPlayerState = () => ({ position: { x: 1, y: 2 } });
  game.resolveRaceTravelCarAsync = async () => ({ id: 'wrx', name: '2022 Subaru WRX2' });
  game.transitionTo = (state) => {
    game.state = state;
  };
  game.setRevAudio = () => {};
  game.showSystemToast = () => {};
  let canceled = 0;
  let returnedMessage = '';
  game.returnRaceTravelToOrigin = ({ message } = {}) => {
    returnedMessage = message;
    game.raceTravelSession = null;
    game.state = 'playing';
    return true;
  };
  game.raceEditor = {
    beginRaceTravelLoading() {},
    loadRaceTravelDocument: async () => ({
      race: {
        id: 'studio-sprint',
        name: 'Studio Sprint2',
        road: { nodes: [], segments: [] }
      },
      bake: { packedTerrain: { packed: true, triangleCount: 2 } },
      normalizedRace: true
    }),
    applyLoadedRaceDocument: () => true,
    startPlaytest: () => {
      throw new Error('vehicle initialization failed');
    },
    cancelRacePlaytestPreparation: () => {
      canceled += 1;
      return true;
    }
  };

  const started = await game.startRaceTravel({
    raceName: 'Studio Sprint2',
    carSelection: 'specific',
    carRef: '2022 Subaru WRX2'
  });

  assert.equal(started, false);
  assert.equal(game.state, 'playing');
  assert.equal(canceled, 1);
  assert.match(returnedMessage, /race start failed/i);
  assert.match(returnedMessage, /vehicle initialization failed/i);
});

test('race travel returns to the level after a preparation-stage failure instead of retrying the dense bake', async () => {
  const game = Object.create(Game.prototype);game.showSystemToast=()=>{};
  game.state = 'playing';
  game.playtestActive = true;
  game.raceEditorPlaytestReturn = false;
  game.captureRaceTravelPlayerState = () => ({ position: { x: 1, y: 2 } });
  game.resolveRaceTravelCarAsync = async () => ({ id: 'wrx', name: '2022 Subaru WRX2' });
  game.transitionTo = (state) => {
    game.state = state;
  };
  game.setRevAudio = () => {};
  game.showSystemToast = () => {};
  let returnedMessage = '';
  game.returnRaceTravelToOrigin = ({ message } = {}) => {
    returnedMessage = message;
    game.raceTravelSession = null;
    game.state = 'playing';
    return true;
  };
  let applyCalls = 0;
  let startCalls = 0;
  game.raceEditor = {
    beginRaceTravelLoading() {},
    loadRaceTravelDocument: async () => {
      const error = new Error('worker ran out of memory');
      error.racePreparationProgress = 0.76;
      error.racePreparationStage = 'physics-pack';
      throw error;
    },
    applyLoadedRaceDocument: () => {
      applyCalls += 1;
      return true;
    },
    startPlaytest: () => {
      startCalls += 1;
    }
  };

  const started = await game.startRaceTravel({
    raceName: 'Studio Sprint2',
    carSelection: 'specific',
    carRef: '2022 Subaru WRX2'
  });

  assert.equal(started, false);
  assert.equal(game.state, 'playing');
  assert.equal(applyCalls, 0);
  assert.equal(startCalls, 0);
  assert.match(returnedMessage, /physics pack/i);
  assert.match(returnedMessage, /worker ran out of memory/i);
});

test('race travel hydrates the exact saved car document instead of reusing a stale matching car', async () => {
  clearCachedProjectFilesForTests();
  const exactDocument = {
    schemaVersion: 2,
    kind: 'race-car',
    car: {
      id: 'starter-rwd',
      name: '2022 Subaru WRX',
      art: {
        layerVisibility: {
          body: true,
          tires: true,
          frontWheels: false,
          rearWheels: true
        }
      },
      camera: { trackingMode: 'fixed-rear' },
      tuning: { drivetrain: 'awd', springFront: 0.82 },
      setup: {}
    }
  };
  upsertCachedProjectFile('cars', '2022 Subaru WRX2', JSON.stringify({
    version: 1,
    folder: 'cars',
    name: '2022 Subaru WRX2',
    savedAt: 2,
    data: exactDocument
  }));
  const stale = {
    id: 'starter-rwd',
    name: '2022 Subaru WRX2',
    art: { layerVisibility: { frontWheels: true, rearWheels: true } },
    camera: { trackingMode: 'dynamic' },
    tuning: { drivetrain: 'awd', springFront: 0.5 }
  };
  const selected = [];
  const game = Object.create(Game.prototype);game.showSystemToast=()=>{};
  game.raceEditor = {
    project: { cars: [stale] },
    findRaceProjectCarById: () => stale,
    normalizeLoadedCarDocument: (payload) => structuredClone(payload.car),
    withSavedRaceCarRuntimeIdentity: (car, name) => {
      car.__playtestId = `saved-car:${name}`;
      car.__playtestDocumentName = name;
      return car;
    },
    selectPlaytestCarEntry: (entry) => {
      selected.push(entry.car);
      return true;
    },
    getRaceCarProjectIdentity: (car) => car.__playtestId || car.id
  };

  const resolved = await game.resolveRaceTravelCarAsync('2022 Subaru WRX2');

  assert.equal(resolved.id, 'saved-car:2022 Subaru WRX2');
  assert.equal(resolved.car.art.layerVisibility.frontWheels, false);
  assert.equal(resolved.car.camera.trackingMode, 'fixed-rear');
  assert.equal(resolved.car.tuning.springFront, 0.82);
  assert.equal(selected.length, 1);
  clearCachedProjectFilesForTests();
});

test('menu-started races honor the configured next race and retain their menu origin and configuration',()=>{
 const game=Object.create(Game.prototype),flow={active:true};game.showSystemToast=()=>{};
 const session={originState:'menu-player',carId:'exact-car',carRef:'WRX4',menuFlow:flow,menuConfiguration:{difficulty:'hard',weapons:['chainsaw']},trackStateByRace:{}};
 game.raceTravelSession=session;game.menuPlayer={flow};let next;
 game.startRaceTravel=params=>{next=params;return Promise.resolve(true)};
 const snapshot={checksum:'finished'};
 assert.equal(game.completeRaceTravel({type:'race',targetRace:'Race Two'},{raceId:'one',trackStateSnapshot:snapshot}),true);
 assert.equal(next.raceName,'Race Two');assert.equal(next.continuation,session);assert.equal(next.carRef,'WRX4');assert.equal(session.trackStateByRace.one,snapshot);assert.deepEqual(session.menuConfiguration.weapons,['chainsaw']);
 let returned=false;game.transitionTo=state=>{assert.equal(state,'menu-player')};game.menuPlayer.enterScreen=()=>{returned=true};
 game.completeRaceTravel({type:'return-to-origin'});assert.ok(returned);assert.equal(game.raceTravelSession,null);
});

test('race start records the car loading failure and clears stale errors on the next attempt',async()=>{
 const game=Object.create(Game.prototype);game.showSystemToast=()=>{};
 game.resolveRaceTravelCarAsync=async()=>{throw Error('saved car unavailable');};
 assert.equal(await game.startRaceTravel({raceName:'p1',carSelection:'specific',carRef:'RTG-001'}),false);
 assert.match(game.lastRaceTravelError,/saved car unavailable/);
 assert.equal(await game.startRaceTravel({raceName:''}),false);assert.equal(game.lastRaceTravelError,'Choose a race first.');
});

for (const scenario of ['preparing','rejected']) test(`race travel respects ${scenario} startup outcome`, async () => {
  const game=Object.create(Game.prototype);
  game.state='menu-player';game.showSystemToast=()=>{};
  game.resolveRaceTravelCarAsync=async()=>({id:'car',name:'Car'});
  game.captureRaceTravelPlayerState=()=>({});game.transitionTo=state=>{game.state=state;};
  game.setRevAudio=()=>{};game.prepareRacePlaytestAudio=async()=>true;
  let failure='';game.returnRaceTravelToOrigin=({message})=>{failure=message;game.raceTravelSession=null;};
  game.raceEditor={
    loadRaceTravelDocument:async()=>({id:'race',name:'Race'}),
    applyLoadedRaceDocument:()=>true,
    startPlaytest(){
      if(scenario==='rejected'){this.status='Finish south is not reachable from start.';return false;}
      this.playtestSession={preparing:true,running:false};
    }
  };
  const result=await game.startRaceTravel({raceName:'Race',carSelection:'specific',carRef:'Car'});
  assert.equal(result,scenario==='preparing');
  if(scenario==='preparing')assert.equal(failure,'');
  else assert.match(failure,/Finish south is not reachable/);
});


test('repeated race error prompts retain the editor or menu instead of entering the platform level', () => {
  for (const origin of ['race-editor', 'menu-player']) {
    const game = Object.create(Game.prototype);
    game.state = origin;
    game.transitionTo = state => { game.state = state; };
    game.showModalPrompt('Artwork could not load: lefticon');
    assert.equal(game.promptReturnState, origin);
    game.showModalPrompt('Race preparation failed');
    assert.equal(game.state, 'prompt');
    assert.equal(game.promptReturnState, origin);
    game.transitionTo(game.promptReturnState);
    assert.equal(game.state, origin);
  }
});

for(const opponents of [false,true])test(`race travel ${opponents?'hydrates opponents':'avoids the full catalog for a solo stage'}`,async()=>{
 clearCachedProjectFilesForTests();
 const race={id:'solo-fixture',name:'Solo fixture',competition:{mode:'solo',trafficEnabled:false,aiDrivers:opponents?[{enabled:true}]:[]}};
 upsertCachedProjectFile('races','Solo fixture',JSON.stringify({version:1,folder:'races',name:'Solo fixture',savedAt:1,data:{race}}));
 const game=Object.create(Game.prototype);game.state='menu-player';game.showSystemToast=()=>{};
 game.resolveRaceTravelCarAsync=async()=>({id:'player',name:'Player'});
 game.captureRaceTravelPlayerState=()=>({});game.transitionTo=state=>{game.state=state;};
 game.setRevAudio=()=>{};game.prepareRacePlaytestAudio=async()=>true;
 let catalogLoads=0;
 game.raceEditor={
  hydrateSavedRaceCarsForTravel:async()=>{catalogLoads++;return [{id:'opponent'},{id:'unused'}];},
  selectRaceTravelGridCars:()=>opponents?['opponent']:[],
  getRaceCarProjectIdentity:car=>car.id,
  collectRaceCarArtRefs:(car,{includeSmoke=true}={})=>[car.id+'-art',...(includeSmoke?['smoke-test']:[])],
  loadRaceTravelDocument:async(name,options)=>{
   assert.deepEqual(options.artRefs,opponents?['player-art','smoke-test','opponent-art']:['player-art','smoke-test']);
   assert.deepEqual(options.deferredArtRefs,['smoke-test']);
   assert.deepEqual(options.raceDocument,{race},'worker receives original roster source');
   return {race};
  },
  applyLoadedRaceDocument:()=>true,
  startPlaytest(id,options){assert.deepEqual(options.preparedAiCarIds,opponents?['opponent']:[]);this.playtestSession={running:true};}
 };
 try{
  assert.equal(await game.startRaceTravel({raceName:'Solo fixture',carSelection:'specific',carRef:'Player'}),true);
  assert.equal(catalogLoads,opponents?1:0);
 }finally{clearCachedProjectFilesForTests();}
});

test('championship launch prepares a varied matched grid and retains series identity',async()=>{
 clearCachedProjectFilesForTests();
 const {createMotorsportEvent}=await import('../../src/menus/MotorsportEvents.js');
 const race={id:'cup-road',type:'circuit',source:{layoutName:'GP'},road:{width:10,nodes:[{x:0,y:0},{x:500,y:0},{x:500,y:500},{x:0,y:500},{x:0,y:0}]},competition:{aiDrivers:[]}};
 upsertCachedProjectFile('races','Cup Road',JSON.stringify({version:1,folder:'races',name:'Cup Road',savedAt:1,data:{race}}));
 const state=createMotorsportEvent({id:'cup',kind:'championship',heat:3,rounds:[{ref:'Cup Road',laps:3}]},'Player',{},'event');
 state.condition.mechanical.fuel=.41;
 const game=Object.create(Game.prototype);game.state='menu-player';game.showSystemToast=()=>{};
 game.resolveRaceTravelCarAsync=async()=>({id:'player',name:'Player'});
 game.captureRaceTravelPlayerState=()=>({});game.transitionTo=state=>{game.state=state;};game.setRevAudio=()=>{};game.prepareRacePlaytestAudio=async()=>true;
 let options;
 game.raceEditor={hydrateSavedRaceCarsForTravel:async()=>[],selectRaceTravelGridCars:(race,id,{matchedCar})=>{assert.equal(matchedCar.id,'player');return ['one','two','three','one','two'];},
 loadRaceTravelDocument:async()=>({race}),applyLoadedRaceDocument(){this.selectedRace=structuredClone(race);return true;},
 startPlaytest(id,value){options=value;this.playtestSession={running:true};}};
 try{
  assert.equal(await game.startRaceTravel({raceName:'Cup Road',carSelection:'specific',carRef:'Player',motorsportEvent:state,menuConfiguration:{motorsportId:'event',motorsportRound:0}}),true,game.lastRaceTravelError);
  assert.equal(game.raceEditor.selectedRace.laps,3);assert.equal(game.raceEditor.selectedRace.competition.aiDrivers.length,5);
  assert.equal(options.matchedAiCar,true);assert.deepEqual(options.preparedAiCarIds,['one','two','three','one','two']);
  assert.equal(options.runtimeCarOverrides.condition.mechanical.fuel,.41);assert.equal(options.preserveMechanicalCondition,true);
  assert.equal(game.raceEditor.playtestSession.menuConfiguration.motorsportId,'event');
 }finally{clearCachedProjectFilesForTests();}
});

test('early race worker failure reuses the already hydrated authored document without a second storage read',async()=>{
 clearCachedProjectFilesForTests();
 const name='Snapshot fallback fixture';
 const race={id:'snapshot-fixture',name,competition:{mode:'solo',trafficEnabled:false,aiDrivers:[]},road:{nodes:[{x:0,y:0},{x:55,y:26}]}};
 const source={race};
 upsertCachedProjectFile('races',name,JSON.stringify({version:1,folder:'races',name,savedAt:1,data:source}));
 const game=Object.create(Game.prototype);game.state='menu-player';game.showSystemToast=()=>{};
 game.resolveRaceTravelCarAsync=async()=>({id:'player',name:'Player'});
 game.captureRaceTravelPlayerState=()=>({});game.transitionTo=state=>{game.state=state;};
 game.setRevAudio=()=>{};game.prepareRacePlaytestAudio=async()=>true;
 let applied=null,starts=0;
 game.raceEditor={
  selectRaceTravelGridCars:()=>[],
  collectRaceCarArtRefs:()=>[],
  loadRaceTravelDocument:async(_,options)=>{
   assert.deepEqual(options.raceDocument,source);
   clearCachedProjectFilesForTests(); // A subsequent storage read cannot supply this fixture.
   throw Object.assign(new Error('simulated early worker failure'),{racePreparationProgress:.06,racePreparationStage:'race-fetch'});
  },
  applyLoadedRaceDocument(document){applied=document;return true;},
  startPlaytest(_,options){assert.equal(options.preparedWorldBake,null);starts++;this.playtestSession={preparing:true};}
 };
 try{
  assert.equal(await game.startRaceTravel({raceName:name,carSelection:'specific',carRef:'Player'}),true,game.lastRaceTravelError);
  assert.deepEqual(applied,source);assert.equal(starts,1);
 }finally{clearCachedProjectFilesForTests();}
});

for(const retry of [false,true])test(`cold static P1 ${retry?'worker retry loads typed scenery':'roster prepass is document-only'} and cannot fetch unrelated car metadata`,async()=>{
 clearCachedProjectFilesForTests();
 const stored=JSON.parse(await readFile(new URL('../../data/server-storage/files/races/p1/document.json',import.meta.url),'utf8'));
 const original=stored.__chainsawStorage==='compact-v1'
   ?JSON.parse(gunzipSync(Buffer.from(stored.data,'base64')).toString('utf8')):stored;
 const competition=(original.race||original).competition;
 assert.equal(competition.mode,'solo');assert.equal(competition.trafficEnabled,false);
 assert.equal(competition.aiDrivers.some(driver=>driver.enabled!==false),false);
 // Use actual authored competition metadata; an incidental string matching
 // an unrelated catalog entry exercises the generic static dependency walker.
 const source={race:{id:'p1',name:'p1',competition,description:'Primrose ST 2005',scenery:[{doodadRef:'Required Crate'}]}};
 const fetchBefore=globalThis.fetch,workerBefore=globalThis.Worker,calls=[];
 if(retry)globalThis.Worker=class {};
 globalThis.fetch=async url=>{
  const path=String(url);calls.push(path);
  if(path.startsWith('/__storage/'))return {ok:false,status:404,json:async()=>({error:'HTTP 404'})};
  if(path.endsWith('/manifest.json'))return {ok:true,json:async()=>({folders:{races:{p1:'races/p1/document.json'},cars:{'Primrose ST 2005':'cars/Primrose ST 2005/document.json'},doodads:{'Required Crate':'doodads/Required Crate/document.json'}}})};
  if(path.includes('/cars/'))throw Error('Published file request timed out: '+path);
  if(path.endsWith('/metadata.json'))return {ok:true,json:async()=>({savedAt:1})};
  if(path.endsWith('/races/p1/document.json'))return {ok:true,json:async()=>source};
  if(path.endsWith('/doodads/Required%20Crate/document.json'))return {ok:true,json:async()=>({name:'Required Crate',artRef:'crate-art'})};
  throw Error('Unexpected fetch '+path);
 };
 const game=Object.create(Game.prototype);game.state='menu-player';game.showSystemToast=()=>{};
 game.resolveRaceTravelCarAsync=async()=>({id:'player',name:'Player'});
 game.captureRaceTravelPlayerState=()=>({});game.transitionTo=state=>{game.state=state;};
 game.setRevAudio=()=>{};game.prepareRacePlaytestAudio=async()=>true;
 let workers=0,starts=0;
 game.raceEditor={
  hydrateSavedRaceCarsForTravel:async()=>{throw Error('Unrelated full catalog requested');},
  prepareRaceTravelGridCarVersions:async()=>{throw Error('Empty opponent grid requested native versions');},
  selectRaceTravelGridCars:(race)=>{assert.deepEqual(race.competition,competition);return [];},
  collectRaceCarArtRefs:()=>['player-art'],
  loadRaceTravelDocument:async(name,options)=>{
   workers++;assert.equal(name,'p1');assert.deepEqual(options.raceDocument,source);
   assert.deepEqual(options.artRefs,['player-art']);
   if(retry)throw Object.assign(Error('worker launch failed'),{racePreparationProgress:.06});
   return {race:source,bake:{key:'p1-required-bake'}};
  },
  applyLoadedRaceDocument:doc=>{if(retry)assert.equal(doc.race.sceneryDefinitions[0].ref,'Required Crate');return true;},
  startPlaytest(_,options){starts++;assert.equal(options.preparedWorldBake?.key,retry?undefined:'p1-required-bake');this.playtestSession={running:!retry,preparing:retry};}
 };
 try{
  assert.equal(await game.startRaceTravel({raceName:'p1',carSelection:'specific',carRef:'player'}),true,game.lastRaceTravelError);
  assert.equal(workers,1);assert.equal(starts,1);
  assert.equal(calls.some(url=>url.includes('/cars/')),false);
  assert.equal(calls.some(url=>url.includes('/doodads/Required%20Crate/document.json')),retry);
 }finally{globalThis.fetch=fetchBefore;globalThis.Worker=workerBefore;clearCachedProjectFilesForTests();}
});
