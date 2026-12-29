import {frozenDoorArrival,findFrozenDoorPassage} from './FrozenCoreDoorArrival.js';
import {splitTravelCarArtRefs} from '../racing/RaceTravelArtRefs.js';
import {hydrateSceneryDefinitions} from '../racing/RaceSceneryAssets.js';
import {FrozenCoreSaves} from './FrozenCoreSaves.js';
import {frozenRoomForGame,clipFrozenRoom,frozenDoorFade,frozenDoorMovement,frozenDoorCameraProgress,advanceDoorPassageFrame} from './FrozenCoreRoomPresentation.js';
import {createFrozenCoreCampaign} from '../model3d/FrozenCoreCampaign.js';
import {isCaitHoldingDoorCluster} from './FrozenCoreCaitSacrifice.js';
import {tickLabDoors,drawLabDoors} from '../model3d/AnimationLabDoors.js';
import {LAB_TERRAIN_TILES} from '../model3d/LevelTerrain3D.js';
import {spawnEnemyImpact} from '../combat/EnemyImpactFX.js';
import ShooterPlayer from '../ui/ShooterPlayer.js';
import {AdventureTravel} from '../shooter/AdventureTravel.js';
import ShooterEditor from '../ui/ShooterEditor.js';
import {tickCreatureHeavyImpact} from '../creatures/CreatureHeavyImpact.js';
import {resolveFlamethrowerAim} from '../creatures/FlamethrowerAim.js';
import {followMechanicalSawBinding} from '../creatures/MechanicalSawBinding.js';
import {creatureLevelConfig} from '../creatures/CreatureLevelConfig.js';
import {placeCreatureAnchor} from '../creatures/CreatureAnchorPlacement.js';
import {alertNearbyCreatures} from '../creatures/CreatureAlert.js';
import {bindConduitDuct} from '../creatures/ConduitDuct.js';
import {unfinishedPriorObservations} from '../creatures/UnfinishedHistory.js';
import {maintainCreatureWreckSupport} from '../creatures/CreatureWreckCollision.js';
import {creatureFinisherHealth} from '../creatures/CreatureFinisherImpact.js';
import {creaturePositionClear,validateRestoredCreaturePlacement} from '../creatures/CreaturePlacement.js';
import {creatureBodiesClear} from '../creatures/CreatureSeparation.js';
import {findCreatureRepairTarget,performCreatureRepair} from '../creatures/CreatureRepair.js';
import {spawnCreatureTerrainDebris} from '../creatures/CreatureTerrainDebris.js';
import {tagCreatureCargo,moveLoaderCargo,loaderTurnClear} from '../creatures/CreatureCargo.js';
import {tickMechanicalCut,mechanicalCutActive,commitMechanicalThrust,mechanicalCutTarget} from '../creatures/MechanicalCut.js';
import {getBuiltInActorMechanicalSawSegment} from '../entities/BuiltInActorVisuals.js';
import {suppressWithSpray,extinguisherFireTarget} from '../creatures/CreatureSpray.js';
import {tickCreatureReaction} from '../characters/CreatureReactions.js';
import {clipCreatureBeam} from '../creatures/CreatureBeam.js';
import {archiveCreatureProgress,enterCreatureProgress} from '../creatures/CreatureProgress.js';
import {creatureMachineTarget,interfereCreatureMachine,tickCreatureMachinery,isCreatureMachineInterrupted,resetCreatureMachinery} from '../creatures/CreatureMachinery.js';
import {tickPlayerSensory,drawPlayerSensory} from '../creatures/CreatureSensory.js';
import {stepCreatureScrap} from '../creatures/CreatureRanged.js';
import {creaturePlayerHurtbox} from '../creatures/CreatureContacts.js';
import {strikeCreatureStructures,excavatorDigTarget} from '../creatures/CreatureEnvironment.js';
import {tickCreatureRestraint} from '../creatures/CreatureRestraint.js';
import {creatureDefinition} from '../creatures/CreatureCatalog.js';
import {GAMEPLAY_WEAPONS,restoreGameplayWeapon} from '../combat/GameplayWeapons.js';
import CreatureEntity,{CreatureAnchor} from '../creatures/CreatureEntity.js';
import HangingCable from '../entities/HangingCable.js';
import {tickZombieVoice,finisherSawIntensity} from '../combat/CombatAudio.js';
import {beginModelDeath,tickModelDeath,tryFinisher,tickFinisher,cancelFinisher} from '../combat/CombatRuntime.js';
import {animationLabPlayerModel, tickCombatTestArena} from '../combat/CombatTestArena.js';
import {configureCaitBoost,cancelInterruptedCaitBoost,tickCaitBoost,drawCaitBoostHud,resetCaitBoost} from './FrozenCoreCaitBoost.js';
import {prepareFrozenCoreActors, resetFrozenCore, respawnFrozenCore, tickFrozenCore, frozenCoreAction,
  frozenCoreWeaponAvailable, frozenCoreCaitPlacements, frozenCoreStoryPropPlacements, drawFrozenCoreWorld, drawFrozenCoreHud} from './FrozenCoreRuntime.js';
import {visibleFireLevel} from '../audio/FireCrackle.js';
import {getBuiltInActorWeaponMuzzle} from '../entities/BuiltInActorVisuals.js';
import {prepareNativeCharacter} from '../characters/NativeGameplayCharacters.js';
import {LevelScene3D,normalizeLevelScene3D,creaturePlacementInView,projectLevelSceneRect} from '../model3d/LevelScene3D.js';
import {getBuiltInActorModelVisual} from '../entities/BuiltInActorVisuals.js';
import {prepareCutsceneModels} from '../model3d/ModelPreparation.js';
import CharacterStudioState from './state/states/CharacterStudioState.js';
import {filterPlayableCarVersions,canonicalCarVersionRef,activeCarVersionRef} from '../racing/CarVersions.js';
import {getRaceCarVersions,hydrateRaceCarVersions,resolveRaceCarVersionFile,hydrateRaceCarVersionFile} from '../ui/RaceCarVersionFiles.js';
import {applyMotorsportRace} from '../menus/MotorsportEvents.js';
import {WheelService} from '../hardware/wheels/WheelService.js';
import {openWheelSettings} from '../hardware/wheels/WheelSettings.js';
import {RaceHaptics} from '../racing/RaceHaptics.js';
import {openFontEditor} from '../ui/FontEditor.js';
import AudioMusicPlayer from '../audio/AudioMusicPlayer.js';
import {getEmbeddedCutsceneMusic, isAudioMusic} from '../audio/MusicAsset.js';
import {musicMediaVolume} from '../audio/musicVolume.js';
import {setMenuProgress} from '../menus/MenuProgress.js';
import {captureCampaignWorldReturn} from '../menus/CampaignWorldReveal.js';
import {raceCompletionKey} from '../menus/MenuWorldMap.js';
import { isSystemCarDocument } from '../racing/CarPresets.js';
import {itemLibrary} from '../items/ItemLibrary.js';
import {updateLevelItems, updateLegacyItemPickups, isItemPickup, itemPlacementId, getItemSystem} from '../items/ItemPickups.js';
import {isMixTape,mixTapeRotation,updateLevelMixTapes} from '../radio/MixTapePickup.js';
import { RaceRadioDirector } from '../radio/RaceRadioDirector.js';
import { RadioPlayer } from '../radio/RadioPlayer.js';
import { RadioEditor } from '../ui/RadioEditor.js';
import MenuEditor from '../ui/MenuEditor.js';
import MenuPlayer from '../menus/MenuPlayer.js';
import {createMenuDocument} from '../menus/MenuDocument.js';
import {loadServerPreferenceAsync} from '../ui/serverPreferences.js';
import {modelSprites} from '../model3d/ModelSprites.js';
import ModelEditor from '../ui/ModelEditor.js';
import TireEditor from '../ui/TireEditor.js';
import Input from './Input.js';
import StateManager from './state/StateManager.js';
import TitleState from './state/states/TitleState.js';
import GameplayState from './state/states/GameplayState.js';
import {finishStudioDrive} from './state/states/StudioDriveState.js';
import SurfaceStudioState from './state/states/SurfaceStudioState.js';
import { createDelegatedState } from './state/states/DelegatedState.js';
import RobterSessionState from './state/states/RobterSessionState.js';
import Camera from './Camera.js';
import {animationLabCamera, cameraWorldToScreen, frozenCoreCinematicCamera, frozenCoreRoomCamera} from './AnimationLabCamera.js';
import AudioSystem from './Audio.js';
import World from '../world/World.js';
import Minimap from '../world/Minimap.js';
import Player from '../entities/Player.js';
import FriendlyCompanion from '../entities/FriendlyCompanion.js';
import Skitter from '../entities/Skitter.js';
import Spitter from '../entities/Spitter.js';
import Bulwark from '../entities/Bulwark.js';
import Floater from '../entities/Floater.js';
import Slicer from '../entities/Slicer.js';
import HiveNode from '../entities/HiveNode.js';
import SentinelElite from '../entities/SentinelElite.js';
import Drifter from '../entities/Drifter.js';
import Bobber from '../entities/Bobber.js';
import Harrier from '../entities/Harrier.js';
import Bouncer from '../entities/Bouncer.js';
import Coward from '../entities/Coward.js';
import Ranger from '../entities/Ranger.js';
import Pouncer from '../entities/Pouncer.js';
import FinalBoss from '../entities/FinalBoss.js';
import SunderBehemoth from '../entities/SunderBehemoth.js';
import RiftRam from '../entities/RiftRam.js';
import BroodTitan from '../entities/BroodTitan.js';
import NullAegis from '../entities/NullAegis.js';
import HexMatron from '../entities/HexMatron.js';
import GraveWarden from '../entities/GraveWarden.js';
import ObsidianCrown from '../entities/ObsidianCrown.js';
import CataclysmColossus from '../entities/CataclysmColossus.js';
import ScriptedActor, { loadActorDefinitionById, preloadActorDefinitionAssets } from '../entities/ScriptedActor.js';
import Projectile from '../entities/Projectile.js';
import Beam from '../entities/Beam.js';
import HomingMissile from '../entities/HomingMissile.js';
import LootDrop from '../entities/LootDrop.js';
import HealthDrop from '../entities/HealthDrop.js';
import PracticeDrone from '../entities/PracticeDrone.js';
import Effect, {updatePlayerFlameStream} from '../entities/Effect.js';
import Title from '../ui/Title.js';
import Dialog from '../ui/Dialog.js';
import SystemPrompt from '../ui/SystemPrompt.js';
import HUD from '../ui/HUD.js';
import Shop from '../ui/Shop.js';
import Pause from '../ui/Pause.js';
import MobileControls from '../ui/MobileControls.js';
import PixelStudio from '../ui/PixelStudio.js';
import MidiComposer from '../ui/MidiComposer.js';
import SfxEditor from '../ui/SfxEditor.js';
import ActorEditor from '../ui/ActorEditor.js';
import CutsceneEditor, { CutscenePlayer } from '../ui/CutsceneEditor.js';
import RaceEditor from '../ui/RaceEditor.js';
import DoodadEditor from '../ui/DoodadEditor.js';
import ItemEditor from '../ui/ItemEditor.js';
import RaceRuntimePreparation from '../racing/RaceRuntimePreparation.js';
import {
  WEATHER_PRIORITY,
  createWeatherRuntimeState,
  drawWeatherParticles,
  updateWeatherParticleMotion,
  updateWeatherSystem
} from '../shared/weatherEffects.js';
import MidiSongPlayer from './MidiSongPlayer.js';
import RobterSession from '../robtersession/RobterSession.js';
import TestHarness from '../debug/TestHarness.js';
import Validator from '../debug/Validator.js';
import ConsoleOverlay from '../debug/ConsoleOverlay.js';
import Checklist from '../debug/Checklist.js';
import ActionFeedback from '../debug/ActionFeedback.js';
import PlayabilityLayer from '../debug/PlayabilityLayer.js';
import FeasibilityValidator from '../debug/FeasibilityValidator.js';
import GoldenPathRunner from '../debug/GoldenPathRunner.js';
import AutoRepair from '../debug/AutoRepair.js';
import TestDashboard from '../debug/TestDashboard.js';
import WorldValidityTest from '../debug/validators/WorldValidityTest.js';
import RoomCoverageTest from '../debug/validators/RoomCoverageTest.js';
import EncounterAuditTest from '../debug/validators/EncounterAuditTest.js';
import GoldenPathTest from '../debug/validators/GoldenPathTest.js';
import Editor from '../editor/Editor.js';
import ObstacleTestMap from '../debug/ObstacleTestMap.js';
import { OBSTACLES } from '../world/Obstacles.js';
import { MOVEMENT_MODEL } from './MovementModel.js';
import { openProjectBrowser } from '../ui/ProjectBrowserModal.js';
import {
  ensureProjectFileIndex,
  hydrateProjectFilePayload,
  listProjectFiles,
  loadProjectFile,
  sanitizeProjectFileName
} from '../ui/projectFiles.js';
import { bootstrapServerStorage, flushServerStorage, isServerStorageEnabled, setServerStorageEnabled, syncServerSnapshotToGitHub } from '../ui/serverStorage.js';
import { drawSharedPlayStopButton } from '../ui/uiSuite.js';
import { animationLabPortraitTools, animationLabPortraitToolAt, drawAnimationLabPortraitTools } from '../ui/AnimationLabPortraitTools.js';
import { getLandscapeHandheldLayout, getPortraitHandheldLayout, mapPortraitHandheldPoint } from '../ui/shared/canvasViewportLayout.js';
import { DEFAULT_DISPLAY_MODE, getDisplayModeForAction, normalizeDisplayMode } from '../ui/shared/displayModes.js';
import { createMenuRepeatState, getMenuRepeatDirection, resetMenuRepeatState } from '../ui/shared/menuRepeat.js';
import { openChoiceOverlay, openConfirmOverlay } from '../ui/shared/textInputOverlay.js';
import { createDefaultActor, ensureActorDefinition } from '../content/actorEditorData.js';
import { isLatestChangesOverlayOpen, openLatestChangesOverlay } from '../ui/latestChanges.js';

const BOSS_TYPES = new Set([
  'finalboss',
  'sunderbehemoth',
  'riftram',
  'broodtitan',
  'nullaegis',
  'hexmatron',
  'gravewarden',
  'obsidiancrown',
  'cataclysmcolossus'
]);

const DISPLAY_MODE_STORAGE_KEY = 'chainsaw-aliens-display-mode';

const MAX_PARTICLE_ART_CACHE_ENTRIES = 64;

function normalizeParticleFramePixels(frame) {
  if (Array.isArray(frame) && frame.some((value) => typeof value === 'string')) return frame;
  if (Array.isArray(frame) && Array.isArray(frame[0]) && frame[0].some((value) => typeof value === 'string')) return frame[0];
  if (frame && typeof frame === 'object') {
    if (Array.isArray(frame.pixels) && frame.pixels.some((value) => typeof value === 'string')) return frame.pixels;
    if (Array.isArray(frame.data) && frame.data.some((value) => typeof value === 'string')) return frame.data;
  }
  return null;
}

const AMBIENT_SPAWN_TYPES = new Set([
  'water-drip',
  'acid-drip',
  'lava-drip',
  'steam-gasket',
  'light-flicker',
  'weather-rain',
  'weather-storm',
  'weather-hurricane',
  'weather-snow',
  'weather-blizzard'
]);


const DRIP_TYPES = new Set(['water-drip', 'acid-drip', 'lava-drip']);
const FRIENDLY_COMPANION_TYPE = 'friendly-companion';

const clamp01 = (value) => Math.max(0, Math.min(1, value));

const INTRO_LINES = [
  'The entire planet of earth has literally run out of all our ammunition...',
  '...and the aliens are still coming!',
  'There is only one solution left...',
  'We have to...',
  'Chainsaw Aliens.'
];

const ABILITY_DIALOG_LINES = {
  anchor: [
    'Tool acquired: Chainsaw Throw rig.',
    'Tap Attack to fire the tethered chainsaw.',
    'Hold Attack while embedded to climb. Tap Attack to untether.'
  ],
  flame: [
    'Tool acquired: Flame-Saw attachment.',
    'Forward + Attack to toggle flame mode.',
    'Hold Attack to rev and burn wood or melt metal.'
  ],
  magboots: [
    'Tool acquired: Mag Boots.',
    'Press into a wall to stick, then jump to wall-launch.',
    'Wall-jump as often as you need.'
  ],
  resonance: [
    'Tool acquired: Resonance Core.',
    'Hold Attack to rev and shatter brittle walls or rift seals.'
  ],
  ignitir: [
    'Weapon acquired: Ignitir.',
    'Charges for 10 seconds while selected.',
    'Tap Attack to unleash the blast.'
  ],
  flamethrower: [
    'Weapon acquired: Flamethrower.',
    'Hold Attack to pour liquid fire.',
    'Short-range stream scorches anything in front of you.'
  ],
  map: [
    'Map cache acquired.',
    'Nearby rooms are now revealed.'
  ]
};

const ABILITY_PICKUP_LABELS = {
  anchor: 'Chainsaw Throw',
  flame: 'Flame-Saw',
  magboots: 'Mag Boots',
  resonance: 'Resonance Core',
  ignitir: 'Ignitir',
  flamethrower: 'Flamethrower'
};

const UPGRADE_LIST = [
  { id: 'tooth-razor', name: 'Tooth Profile: Razor Edge', slot: 'tooth', cost: 15, modifiers: { revEfficiency: 0.2 } },
  { id: 'tooth-serrated', name: 'Tooth Profile: Serrated Bite', slot: 'tooth', cost: 20, modifiers: { revEfficiency: 0.3 } },
  { id: 'drive-torque', name: 'Drivetrain: Torque Lube', slot: 'drivetrain', cost: 25, modifiers: { speed: 20 } },
  { id: 'drive-pulse', name: 'Drivetrain: Pulse Drive', slot: 'drivetrain', cost: 30, modifiers: { dashCooldown: -0.1 } },
  { id: 'bar-grapple', name: 'Bar Attachment: Anchor Latch', slot: 'bar', cost: 28, modifiers: { speed: 10 } },
  { id: 'bar-piercer', name: 'Bar Attachment: Piercer', slot: 'bar', cost: 32, tags: ['pierce'] },
  { id: 'gadget-shock', name: 'Gadget: Shock Emitters', slot: 'gadget', cost: 26, tags: ['shock'] },
  { id: 'gadget-echo', name: 'Gadget: Resonant Echo', slot: 'gadget', cost: 22, modifiers: { jump: 30 } },
  { id: 'slot-expander', name: 'Slot Expansion Alpha', slot: 'frame', cost: 35, tags: ['slot'] },
  { id: 'slot-expander-2', name: 'Slot Expansion Beta', slot: 'frame', cost: 45, tags: ['slot'] }
];

export default class Game {
  constructor(canvas, ctx) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.input = new Input();
    this.audio = new AudioSystem();
    this.musicPlayers = [];
    this.activeMusicTrackId = null;
    this.actorMusicOverrideTrackId = null;
    this.cutsceneMusicTrackId = null;
    this.cutsceneMidiLayers = new Map();
    this.cutsceneMidiLayerToken = 0;
    this.musicPreloadToken = 0;
    this.projectBrowserMusicPreviewToken = 0;
    this.actorPreloadPromises = new Map();
    this.sfxDocumentCache = new Map();
    this.musicFadeDuration = 1.2;
    this.world = new World();
    this.camera = new Camera(canvas.width, canvas.height);
    this.minimap = new Minimap(this.world);
    this.spawnPoint = { x: 32 * 28, y: 32 * 19 };
    this.player = new Player(this.spawnPoint.x, this.spawnPoint.y);
    this.items?.beginRun();
    this.friendlyCompanion = null;
    this.player.applyUpgrades(this.player.equippedUpgrades);
    this.snapCameraToPlayer();
    this.title = new Title();
    this.debugMode = false;
    this.debugRestartInFlight = false;
    ensureProjectFileIndex();
    this.dialog = new Dialog(INTRO_LINES);
    this.hud = new HUD();
    this.radio = new RadioPlayer({getVolume:()=>musicMediaVolume(this.audio),getInventory:()=>getItemSystem(this),onChange:()=>this.audio?.setRadioPlaying?.(Boolean(this.radio?.playing || this.radioEditor?.preview?.playing))});
    this.raceRadio=new RaceRadioDirector(this.radio);
    this.pauseMenu = new Pause(this.radio, message => this.showSystemToast(message));
    this.pauseMenu.onItemUsed=()=>this.transitionTo('playing');
    this.shopUI = new Shop(UPGRADE_LIST);
    this.stateManager = new StateManager('loading');
    this.stateManager.setBeforeTransition((metadata) => this.handleSharedStateTransitionCleanup(metadata));
    this.registerStates();
    this.state = this.stateManager.currentKey;
    this.victory = false;
    this.systemPrompts = [];
    this.modalPrompt = null;
    this.promptReturnState = 'playing';
    this.triggerState = { byId: new Map(), startupPending: new Set(), pending: [], pendingIds: new Set() };
    this.activeTriggerText = null;
    cancelFinisher(this);
    this.enemies = [];
    this.projectiles = [];
    this.beams = [];
    this.homingMissiles = [];
    this.actorMusicOverrideTrackId = null;
    this.cutsceneMusicTrackId = null;
    this.debris = [];
    this.shards = [];
    this.lootDrops = [];
    this.healthDrops = [];
    this.effects = [];
    this.chainsawAttackDebugBoxes = [];
    this.weaponDamageDebugShapes = [];
    this.clock = 0;
    this.worldTime = 0;
    this.abilities = {
      anchor: false,
      flame: true,
      magboots: false,
      resonance: false,
      ignitir: true,
      flamethrower: true
    };
    this.weaponSlots = GAMEPLAY_WEAPONS.map(slot=>({...slot}));
    this.activeWeaponIndex = 0;
    this.ignitirCharge = 0;
    this.ignitirReady = false;
    this.ignitirFlashTimer = 0;
    this.ignitirSequence = null;
    this.flamethrowerEmitTimer = 0;
    this.flamethrowerSoundTimer = 0;
    this.flamethrowerDamageCooldowns = new Map();
    this.flamethrowerImpactHeat = new Map();
    this.flamethrowerAim = null;
    this.minimapPan = { x: 0, y: 0 };
    this.minimapZoom = 1.25;
    this.lowHealthAlarmTimer = 0;
    this.objective = 'Reach the Hub Pylon.';
    this.lastSave = { x: this.player.x, y: this.player.y };
    this.shakeTimer = 0;
    this.shakeMagnitude = 0;
    this.activeRoomIndex = null;
    this.roomEnemySpawns = new Map();
    this.roomBossSpawns = new Map();
    this.roomAmbientSpawns = new Map();
    this.roomVisited = new Set();
    this.roomExitTimes = new Map();
    this.roomRespawnTimers = new Map();
    this.permanentlyDeadRoomEnemyKeys = new Set();
    this.creatureEncounterStates = new Map();
    this.cameraBounds = null;
    this.pixelFrameCanvasCache = new Map();
    this.particleArtFrameCache = new Map();
    this.ambientParticles = [];
    this.activeRoomAmbient = [];
    this.activeRoomWeather = null;
    this.weatherRuntime = createWeatherRuntimeState();
    this.weatherLightning = { timer: 0, flash: 0, x: 0, roomIndex: null };
    this.weatherWind = { value: 0, target: 0, timer: 0 };
    this.roomLightFlicker = { value: 0, target: 0, timer: 0 };
    this.slowTimer = 0;
    this.doorTransition = null;
    this.doorCooldown = 0;
    this.doorVisualStates = new Map();
    this.boss = null;
    this.bossActive = false;
    this.bossInteractions = {
      anchor: false,
      flame: false,
      magboots: false,
      resonance: false,
      ignitir: false,
      flamethrower: false
    };
    this.sawAnchor = {
      active: false,
      x: 0,
      y: 0,
      pullTimer: 0,
      retractTimer: 0,
      autoRetractTimer: 0,
      embedded: false,
      attachedBox: null,
      attachedEnemy: null,
      damageTimer: 0,
      swingAngle: null,
      swingVelocity: 0
    };
    this.attackTapTimer = 0;
    this.attackTapWindow = 0.28;
    this.attackHoldTimer = 0;
    this.attackHoldThreshold = 0.22;
    this.attackHoldDamageTimer = 0;
    this.lastAttackFromGamepad = false;
    this.attackPressConsumed = false;
    this.obstacleDamage = new Map();
    this.obstacleCooldown = 0;
    this.noiseCooldown = 0;
    this.testHarness = new TestHarness();
    this.validator = new Validator(this.world, this.player);
    this.feasibilityValidator = new FeasibilityValidator(this.world, this.player);
    this.consoleOverlay = new ConsoleOverlay();
    this.checklist = new Checklist();
    this.actionFeedback = new ActionFeedback();
    this.playability = new PlayabilityLayer(this.world, this.player, this.validator);
    this.goldenPath = new GoldenPathRunner();
    this.worldValidityTest = new WorldValidityTest(this.world, this.player);
    this.roomCoverageTest = new RoomCoverageTest(this.world, this.player, this.feasibilityValidator);
    this.encounterAuditTest = new EncounterAuditTest(this.world, this.player, this.feasibilityValidator);
    this.autoRepair = new AutoRepair(this.world);
    this.testDashboard = new TestDashboard();
    this.goldenPathTest = new GoldenPathTest(this.goldenPath);
    this.testResults = {
      validity: 'idle',
      coverage: 'idle',
      encounter: 'idle',
      golden: 'idle'
    };
    this.menuFlashTimer = 0;
    this.minimapSelected = false;
    this.pauseExitConfirmOpen = false;
    this.pauseMenuRepeatState = createMenuRepeatState();
    this.minimapBounds = null;
    this.minimapBackBounds = null;
    this.minimapExitBounds = null;
    this.minimapActionSelection = 0;
    this.spawnRules = {
      globalMax: 12,
      perRegion: 6,
      cooldown: 1.4,
      backoffLowHealth: 2.4
    };
    this.spawnCooldowns = new Map();
    this.gameMode = 'story';
    this.endlessData = null;
    this.storyData = null;
    this.endlessState = {
      active: false,
      wave: 0,
      timer: 0
    };
    this.prevHealth = this.player.health;
    this.damageFlashTimer = 0;
    this.decalImageCache = new Map();
    this.revCharge = 0;
    this.revActive = false;
    this.simulationActive = false;
    this.deathTimer = 0;
    this.gameOverTimer = 0;
    this.spawnPauseTimer = 0;
    this.pickupPauseTimer = 0;
    this.editor = new Editor(this);
    this.pixelStudio = new PixelStudio(this);
    this.midiComposer = new MidiComposer(this);
    this.sfxEditor = new SfxEditor(this);
    this.actorEditor = new ActorEditor(this);
    this.cutsceneEditor = new CutsceneEditor(this);
    this.raceRuntimePreparation = new RaceRuntimePreparation({ maxEntries: 3 });
    this.raceEditor = new RaceEditor(this, { mode: 'race' });
    this.carEditor = new RaceEditor(this, { mode: 'car' });
    this.doodadEditor = new DoodadEditor(this);
    this.itemEditor = new ItemEditor(this);
    this.shooterEditor = new ShooterEditor(this);
    this.shooterPlayer = new ShooterPlayer(this);
    this.journey = new AdventureTravel(this);
    this.spaceshipEditor = new ShooterEditor(this, {ship:true});
    this.tireEditor = new TireEditor(this);
    this.modelEditor = new ModelEditor(this);
    this.menuEditor = new MenuEditor(this);
    this.radioEditor = new RadioEditor(this);
    this.wheelService = new WheelService();
    void this.wheelService.load();
    this.input.wheelPadIndices = () => this.wheelService.input.excludedPadIndices(this.wheelService.settings);
    this.raceHaptics = new RaceHaptics();
    this.raceHaptics.wheelSettings = () => openWheelSettings(this.wheelService);
    void this.raceHaptics.load();
    this.menuPlayer = new MenuPlayer(this);
    this.cutscenePlayer = new CutscenePlayer(this);
    this.editorStateTargetKeys = {
      editor: 'editor',
      'pixel-editor': 'pixelStudio',
      'midi-editor': 'midiComposer',
      'sfx-editor': 'sfxEditor',
      'actor-editor': 'actorEditor',
      'cutscene-editor': 'cutsceneEditor',
      'race-editor': 'raceEditor',
      'car-editor': 'carEditor',
      'tire-editor': 'tireEditor',
      'model-editor': 'modelEditor',
      'menu-editor': 'menuEditor',
      'radio-editor': 'radioEditor',
      'menu-player': 'menuPlayer',
      'shooter-player': 'shooterPlayer',
      'shooter-editor': 'shooterEditor',
      'spaceship-editor': 'spaceshipEditor',
      'item-editor': 'itemEditor',
      'doodad-editor': 'doodadEditor'
    };
    this.editorStateDrawArgs = {
      editor: () => [this.ctx, this.viewport.width || this.canvas.width, this.viewport.height || this.canvas.height],
      'pixel-editor': () => [this.ctx, this.viewport.width || this.canvas.width, this.viewport.height || this.canvas.height],
      'midi-editor': () => [this.ctx, this.viewport.width || this.canvas.width, this.viewport.height || this.canvas.height],
      'sfx-editor': () => [this.ctx, this.viewport.width || this.canvas.width, this.viewport.height || this.canvas.height],
      'actor-editor': () => [this.ctx, this.viewport.width || this.canvas.width, this.viewport.height || this.canvas.height],
      'cutscene-editor': () => [this.ctx, this.viewport.width || this.canvas.width, this.viewport.height || this.canvas.height],
      'race-editor': () => [this.ctx, this.viewport.width || this.canvas.width, this.viewport.height || this.canvas.height],
      'car-editor': () => [this.ctx, this.viewport.width || this.canvas.width, this.viewport.height || this.canvas.height],
      'tire-editor': () => [this.ctx, this.viewport.width || this.canvas.width, this.viewport.height || this.canvas.height],
      'model-editor': () => [this.ctx, this.viewport.width || this.canvas.width, this.viewport.height || this.canvas.height],
      'radio-editor': () => [this.ctx, this.viewport.width || this.canvas.width, this.viewport.height || this.canvas.height],
      'menu-editor': () => [this.ctx, this.viewport.width || this.canvas.width, this.viewport.height || this.canvas.height],
      'menu-player': () => [this.ctx, this.viewport.width || this.canvas.width, this.viewport.height || this.canvas.height],
      'shooter-player': () => [this.ctx, this.viewport.width || this.canvas.width, this.viewport.height || this.canvas.height],
      'shooter-editor': () => [this.ctx, this.viewport.width || this.canvas.width, this.viewport.height || this.canvas.height],
      'spaceship-editor': () => [this.ctx, this.viewport.width || this.canvas.width, this.viewport.height || this.canvas.height],
      'item-editor': () => [this.ctx, this.viewport.width || this.canvas.width, this.viewport.height || this.canvas.height],
      'doodad-editor': () => [this.ctx, this.viewport.width || this.canvas.width, this.viewport.height || this.canvas.height]
    };
    this.editorStateKeys = new Set([...Object.keys(this.editorStateTargetKeys), 'surface-studio', 'character-studio']);
    this.robterSession = new RobterSession({ input: this.input, audio: this.audio, isMobile: this.deviceIsMobile });
    this.editorReturnState = 'title';
    this.pixelStudioReturnState = 'title';
    this.midiComposerReturnState = 'title';
    this.sfxEditorReturnState = 'title';
    this.cutsceneEditorReturnState = 'title';
    this.actorEditorReturnState = 'title';
    this.robterSessionReturnState = 'title';
    this.robterSessionAutoReturn = false;
    this.pixelPreviewReturnState = null;
    this.pixelPreviewSnapshot = null;
    this.pixelPreviewTarget = null;
    this.playtestActive = false;
    this.playtestButtonBounds = null;
    this.playtestFps = 0;
    this.lastPlaytestFpsMs = 0;
    this.companionDebugButtonBounds = null;
    this.showCompanionPathDebug = false;
    this.playtestPauseLock = 0;
    this.actorEditorTestSnapshot = null;
    this.levelEditorPlaytestSnapshot = null;
    this.raceTravelSession = null;
    this.raceEditorPlaytestReturn = false;
    this.runtimeActorDefinitions = new Map();
    this.missingRuntimeActorWarnings = new Set();
    this.preparedCutsceneAudio = {
      music: new Map(),
      sfx: new Map(),
      preparedAt: 0
    };
    this.elevatorPlatforms = [];
    this.elevatorGraph = null;
    this.isMobile = false;
    this.deviceIsMobile = false;
    this.inputMode = 'keyboard';
    this.inputModeInitialized = false;
    this.effectiveInputMode = 'keyboard';
    this.displayMode = this.loadDisplayModePreference();
    this.gamepadConnected = false;
    this.viewport = { width: window.innerWidth, height: window.innerHeight, scale: 1 };
    this.mobileControls = new MobileControls();
    this.mobileControlsViewportKey = '';
    this.cachedMobileGameplayHandheldLayout = null;
    this.boxes = [];
    this.boxSize = 26;
    this.loading = true;

    this.init();
  }

  setViewport({ width, height, scale, dpr = 1, isMobile }) {
    const previousCameraWidth = this.camera?.width;
    const previousCameraHeight = this.camera?.height;
    this.viewport = { width, height, scale, dpr };
    this.deviceIsMobile = Boolean(isMobile);
    if (this.camera) {
      this.camera.width = width || this.canvas.width;
      this.camera.height = height || this.canvas.height;
    }
    if (!this.inputModeInitialized) {
      this.inputMode = this.deviceIsMobile ? 'mobile' : 'keyboard';
      this.inputModeInitialized = true;
    }
    this.updateControlScheme();
    this.syncMobileControlsViewport();
    this.recenterCameraAfterViewportChange(previousCameraWidth, previousCameraHeight);
  }

  syncMobileControlsViewport() {
    const viewportWidth = this.viewport?.width || this.canvas.width;
    const viewportHeight = this.viewport?.height || this.canvas.height;
    const orientation = viewportHeight > viewportWidth ? 'portrait' : (viewportWidth > viewportHeight ? 'landscape' : 'square');
    const key = [
      viewportWidth,
      viewportHeight,
      this.viewport?.dpr || 1,
      this.state,
      this.isMobile ? 1 : 0,
      this.deviceIsMobile ? 1 : 0,
      orientation
    ].join(':');
    if (key === this.mobileControlsViewportKey) return this.cachedMobileGameplayHandheldLayout;
    const handheldLayout = this.getMobileGameplayHandheldLayout();
    this.mobileControlsViewportKey = key;
    this.cachedMobileGameplayHandheldLayout = handheldLayout;
    this.mobileControls.setViewport({
      width: viewportWidth,
      height: viewportHeight,
      isMobile: this.isMobile,
      controlsBounds: handheldLayout?.controlsDeck || null,
      controlsLayout: handheldLayout || null
    });
    if (this.camera) {
      const renderViewport = handheldLayout?.renderViewport;
      const previousCameraWidth = this.camera.width;
      const previousCameraHeight = this.camera.height;
      this.camera.width = renderViewport?.w || viewportWidth;
      this.camera.height = renderViewport?.h || viewportHeight;
      this.recenterCameraAfterViewportChange(previousCameraWidth, previousCameraHeight);
    }
    return handheldLayout;
  }

  recenterCameraAfterViewportChange(previousCameraWidth, previousCameraHeight) {
    if (!this.camera || !this.player || !this.world) return;
    if (!['playing', 'pause', 'dialog', 'shop', 'pixel-preview'].includes(this.state)) return;
    if (previousCameraWidth === this.camera.width && previousCameraHeight === this.camera.height) return;
    this.snapCameraToPlayer();
  }

  getPortraitHandheldLayout() {
    const width = this.viewport?.width || this.canvas.width;
    const height = this.viewport?.height || this.canvas.height;
    if (!this.deviceIsMobile || height <= width) return null;
    if (!['playing', 'pause', 'dialog', 'shop', 'pixel-preview'].includes(this.state)) return null;
    return getPortraitHandheldLayout(width, height);
  }

  getLandscapeHandheldLayout() {
    const width = this.viewport?.width || this.canvas.width;
    const height = this.viewport?.height || this.canvas.height;
    if (!this.deviceIsMobile || width <= height) return null;
    if (!['playing', 'pause', 'dialog', 'shop', 'pixel-preview'].includes(this.state)) return null;
    return getLandscapeHandheldLayout(width, height);
  }

  getMobileGameplayHandheldLayout() {
    return this.getPortraitHandheldLayout() || this.getLandscapeHandheldLayout();
  }

  getPauseMenuRepeatDirection(dt) {
    return getMenuRepeatDirection(this.pauseMenuRepeatState, {
      up: this.input.isDown('up') || this.input.isGamepadDown('dpadUp'),
      down: this.input.isDown('down') || this.input.isGamepadDown('dpadDown'),
      left: this.input.isDown('left') || this.input.isGamepadDown('dpadLeft'),
      right: this.input.isDown('right') || this.input.isGamepadDown('dpadRight')
    }, dt);
  }

  mapPortraitHandheldPointerPayload(payload) {
    const layout = this.getMobileGameplayHandheldLayout();
    if (!layout) return payload;
    const point = mapPortraitHandheldPoint(layout, payload?.x, payload?.y);
    return point ? { ...payload, ...point } : null;
  }

  drawPortraitHandheldShell(ctx, layout) {
    const { device, screenOuter, screenSlot, screen, controlsDeck } = layout;
    ctx.save();
    const grd = ctx.createLinearGradient(0, 0, 0, device.h);
    grd.addColorStop(0, '#4b524d');
    grd.addColorStop(0.48, '#2b332f');
    grd.addColorStop(1, '#171c1b');
    ctx.fillStyle = grd;
    ctx.beginPath();
    ctx.roundRect?.(device.x + 3, device.y + 3, device.w - 6, device.h - 6, 26);
    if (!ctx.roundRect) ctx.rect(device.x + 3, device.y + 3, device.w - 6, device.h - 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(190,210,185,0.28)';
    ctx.stroke();
    ctx.fillStyle = '#151a18';
    ctx.beginPath();
    ctx.roundRect?.(screenOuter.x, screenOuter.y, screenOuter.w, screenOuter.h, 14);
    if (!ctx.roundRect) ctx.rect(screenOuter.x, screenOuter.y, screenOuter.w, screenOuter.h);
    ctx.fill();
    ctx.strokeStyle = 'rgba(150,176,160,0.32)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#101416';
    ctx.fillRect(screenSlot.x, screenSlot.y, screenSlot.w, screenSlot.h);
    ctx.fillStyle = '#9fb586';
    ctx.fillRect(screen.x, screen.y, screen.w, screen.h);
    ctx.globalAlpha = 0.16;
    ctx.fillRect(screen.x, screen.y, screen.w, screen.h);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 3;
    ctx.strokeRect(screenOuter.x + 1.5, screenOuter.y + 1.5, screenOuter.w - 3, screenOuter.h - 3);
    ctx.fillStyle = '#07100d';
    ctx.beginPath();
    ctx.roundRect?.(screen.x, screen.y, screen.w, screen.h, 8);
    if (!ctx.roundRect) ctx.rect(screen.x, screen.y, screen.w, screen.h);
    ctx.fill();
    ctx.strokeStyle = 'rgba(150,176,160,0.36)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect?.(screen.x + 0.5, screen.y + 0.5, screen.w - 1, screen.h - 1, 8);
    if (!ctx.roundRect) ctx.rect(screen.x + 0.5, screen.y + 0.5, screen.w - 1, screen.h - 1);
    ctx.stroke();
    ctx.fillStyle = '#d94a3a';
    ctx.beginPath();
    ctx.arc(screenOuter.x + screenOuter.w - 16, screenOuter.y + 16, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(5,8,7,0.78)';
    layout.speakerSlots?.forEach((slot) => {
      ctx.save();
      ctx.translate(slot.x + slot.w / 2, slot.y + slot.h / 2);
      ctx.rotate(-0.18);
      ctx.fillRect(-slot.w / 2, -slot.h / 2, slot.w, slot.h);
      ctx.restore();
    });
    ctx.restore();
  }

  drawDisplayModeFilter(ctx, width, height) {
    const mode = normalizeDisplayMode(this.displayMode);
    if (mode === 'color') return;

    ctx.save();
    ctx.globalCompositeOperation = 'color';
    ctx.fillStyle = mode === 'night-vision' ? '#00d060' : '#b68a4f';
    ctx.fillRect(0, 0, width, height);

    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = mode === 'night-vision' ? 0.22 : 0.12;
    ctx.fillStyle = mode === 'night-vision' ? '#003814' : '#f0d19a';
    ctx.fillRect(0, 0, width, height);

    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = mode === 'night-vision' ? 0.2 : 0.12;
    ctx.fillStyle = mode === 'night-vision' ? '#001b0a' : '#24170c';
    for (let y = 0; y < height; y += 4) {
      ctx.fillRect(0, y, width, 1);
    }

    if (mode === 'night-vision') {
      ctx.globalAlpha = 0.08;
      ctx.fillStyle = '#5cff94';
      for (let x = 0; x < width; x += 7) {
        ctx.fillRect(x, 0, 1, height);
      }
    }

    const vignette = ctx.createRadialGradient(
      width / 2,
      height / 2,
      Math.min(width, height) * 0.25,
      width / 2,
      height / 2,
      Math.max(width, height) * 0.72
    );
    vignette.addColorStop(0, mode === 'night-vision' ? 'rgba(0, 80, 28, 0.02)' : 'rgba(210, 168, 92, 0.02)');
    vignette.addColorStop(1, mode === 'night-vision' ? 'rgba(0, 0, 0, 0.36)' : 'rgba(0, 0, 0, 0.24)');
    ctx.globalAlpha = 1;
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  drawLandscapeHandheldShell(ctx, layout) {
    const { device, leftRail, rightRail, screenSlot, screen } = layout;
    ctx.save();
    const body = ctx.createLinearGradient(0, 0, 0, device.h);
    body.addColorStop(0, '#26302d');
    body.addColorStop(0.52, '#101615');
    body.addColorStop(1, '#070a0a');
    ctx.fillStyle = body;
    ctx.fillRect(device.x, device.y, device.w, device.h);

    ctx.fillStyle = '#111816';
    ctx.fillRect(leftRail.x, leftRail.y, leftRail.w, leftRail.h);
    ctx.fillRect(rightRail.x, rightRail.y, rightRail.w, rightRail.h);
    ctx.strokeStyle = 'rgba(150,176,160,0.28)';
    ctx.lineWidth = 2;
    ctx.strokeRect(leftRail.x + 1, leftRail.y + 1, leftRail.w - 2, leftRail.h - 2);
    ctx.strokeRect(rightRail.x + 1, rightRail.y + 1, rightRail.w - 2, rightRail.h - 2);

    ctx.fillStyle = '#050706';
    ctx.beginPath();
    ctx.roundRect?.(screenSlot.x - 6, screenSlot.y - 6, screenSlot.w + 12, screenSlot.h + 12, 12);
    if (!ctx.roundRect) ctx.rect(screenSlot.x - 6, screenSlot.y - 6, screenSlot.w + 12, screenSlot.h + 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(150,176,160,0.3)';
    ctx.beginPath();
    ctx.roundRect?.(screenSlot.x - 5.5, screenSlot.y - 5.5, screenSlot.w + 11, screenSlot.h + 11, 12);
    if (!ctx.roundRect) ctx.rect(screenSlot.x - 5.5, screenSlot.y - 5.5, screenSlot.w + 11, screenSlot.h + 11);
    ctx.stroke();
    ctx.fillStyle = '#050807';
    ctx.beginPath();
    ctx.roundRect?.(screen.x, screen.y, screen.w, screen.h, 8);
    if (!ctx.roundRect) ctx.rect(screen.x, screen.y, screen.w, screen.h);
    ctx.fill();
    ctx.strokeStyle = 'rgba(150,176,160,0.36)';
    ctx.beginPath();
    ctx.roundRect?.(screen.x + 0.5, screen.y + 0.5, screen.w - 1, screen.h - 1, 8);
    if (!ctx.roundRect) ctx.rect(screen.x + 0.5, screen.y + 0.5, screen.w - 1, screen.h - 1);
    ctx.stroke();

    ctx.fillStyle = '#d94a3a';
    ctx.beginPath();
    ctx.arc(rightRail.x + rightRail.w - 18, rightRail.y + 18, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(5,8,7,0.82)';
    layout.speakerSlots?.forEach((slot) => {
      ctx.save();
      ctx.translate(slot.x + slot.w / 2, slot.y + slot.h / 2);
      ctx.rotate(-0.14);
      ctx.fillRect(-slot.w / 2, -slot.h / 2, slot.w, slot.h);
      ctx.restore();
    });
    ctx.restore();
  }

  updateControlScheme() {
    const hasGamepad = Boolean(this.gamepadConnected || this.input?.isGamepadConnected?.());
    if (hasGamepad) {
      this.effectiveInputMode = 'gamepad';
    } else if (this.deviceIsMobile) {
      this.effectiveInputMode = 'mobile';
    } else if (this.inputMode === 'mobile' || this.inputMode === 'gamepad' || this.inputMode === 'keyboard') {
      this.effectiveInputMode = this.inputMode;
    } else {
      this.effectiveInputMode = 'keyboard';
    }
    const mobileControlsActive = this.deviceIsMobile && !hasGamepad;
    this.isMobile = mobileControlsActive;
    this.mobileControls.setEnabled(mobileControlsActive);
    this.robterSession.setMobile(mobileControlsActive);
  }

  setInputMode(mode) {
    if (!['mobile', 'gamepad', 'keyboard'].includes(mode)) return;
    this.inputMode = mode;
    this.updateControlScheme();
  }

  loadDisplayModePreference() {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return DEFAULT_DISPLAY_MODE;
      return normalizeDisplayMode(window.localStorage.getItem(DISPLAY_MODE_STORAGE_KEY));
    } catch {
      return DEFAULT_DISPLAY_MODE;
    }
  }

  setDisplayMode(mode) {
    const normalized = normalizeDisplayMode(mode);
    this.displayMode = normalized;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(DISPLAY_MODE_STORAGE_KEY, normalized);
      }
    } catch {
      // Display mode is still applied for the current session when storage is unavailable.
    }
  }

  handleTitleOptionsAction(action) {
    if (action === 'project-browser') {this.openProjectBrowserFromTitle();return;}
    if (action === 'haptics') {void this.raceHaptics.options().catch(error=>this.showSystemToast?.(error.message));return;}
    if (action === 'radio') {void this.radioEditor.options();return;}
    if (action === 'back') {
      this.title.setScreen('main');
      return;
    }
    if (action === 'latest-changes') {
      openLatestChangesOverlay();
      return;
    }
    if (action === 'robtersession') {
      this.robterSession.enter();
      this.transitionTo('robtersession');
      return;
    }
    if (action === 'controls') {
      this.title.setControlsSelectionByMode(this.inputMode);
      this.title.setScreen('controls');
      return;
    }
    if (action === 'display') {
      this.title.setDisplaySelectionByMode(this.displayMode);
      this.title.setScreen('display');
    }
  }

  handleTitleControlsAction(action) {
    if (action === 'back') {
      this.title.setScreen('options');
      return;
    }
    this.setInputMode(action);
    this.title.setControlsSelectionByMode(this.inputMode);
  }

  handleTitleDisplayAction(action) {
    if (action === 'back') {
      this.title.setScreen('options');
      return;
    }
    const displayMode = getDisplayModeForAction(action);
    if (displayMode) {
      this.setDisplayMode(displayMode);
      this.title.setDisplaySelectionByMode(displayMode);
    }
  }

  handleTitleMenuAction(action) {
    if (isLatestChangesOverlayOpen()) return true;
    if (!action) return false;
    if (this.title.screen === 'options') {
      this.handleTitleOptionsAction(action);
      return true;
    }
    if (this.title.screen === 'controls') {
      this.handleTitleControlsAction(action);
      return true;
    }
    if (this.title.screen === 'display') {
      this.handleTitleDisplayAction(action);
      return true;
    }
    if (this.title.folderOrders?.[this.title.screen]) {
      if (action === 'back') {
        this.title.setScreen('main');
      } else if (action === 'level-editor') {
        this.enterEditor();
      } else if (action === 'pixel-editor') {
        this.enterPixelStudio();
      } else if (action === 'tile-editor') {
        this.enterPixelStudio({ returnState: 'title', tilePicker: true });
      } else if (action === 'actor-editor') {
        this.enterActorEditor();
      } else if (action === 'race-editor') {
        this.enterRaceEditor();
      } else if (action === 'font-editor') {
        void openFontEditor().catch(error=>window.alert(error.message));
      } else if (action === 'menu-editor') {
        this.enterMenuEditor();
      } else if (action === 'character-studio') {
        this.enterCharacterStudio();
      } else if (action === 'surface-studio') {
        this.enterSurfaceStudio();
      } else if (action === 'model-editor') {
        this.enterModelEditor();
      } else if (action === 'tire-editor') {
        this.enterTireEditor();
      } else if (action === 'car-editor') {
        this.enterCarEditor();
      } else if (action === 'shooter-editor') {
        this.transitionTo('shooter-editor');this.setRevAudio(false);this.playtestActive=false;
      } else if (action === 'spaceship-editor') {
        this.transitionTo('spaceship-editor');this.setRevAudio(false);this.playtestActive=false;
      } else if (action === 'item-editor') {
        this.transitionTo('item-editor');
        this.setRevAudio(false);
        this.playtestActive = false;
      } else if (action === 'doodad-editor') {
        this.enterDoodadEditor();
      } else if (action === 'radio-editor') {
        void this.radioEditor.open();
      } else if (action === 'midi-editor') {
        this.enterMidiComposer();
      } else if (action === 'sfx-editor') {
        this.enterSfxEditor();
      } else if (action === 'cutscene-editor') {
        this.enterCutsceneEditor();
      }
      return true;
    }
    if (action === 'debug-restart' && this.title.screen === 'main') {
      this.requestDebugRestartPull();
      return true;
    }
    if (action === 'options') {
      this.title.setScreen('options');
      return true;
    }
    if (['graphics', 'audio', 'game'].includes(action)) {
      this.title.setScreen(action);
      return true;
    }
    if (action === 'frozen-core') {
      void this.playFrozenCoreCampaign();
      return true;
    }
    if (action === 'recent-level') {
      void this.playStartingMenu();
      return true;
    }
    return false;
  }

  async init() {
    try {
      if (isServerStorageEnabled()) {
        await Promise.race([
          bootstrapServerStorage(),
          new Promise((resolve) => setTimeout(resolve, 1200))
        ]);
      }
      await this.menuPlayer.settings.load();
      await this.world.load();
      void Promise.allSettled(['Rob Lab Coat','Cait Classic'].map(prepareNativeCharacter));
      await getItemSystem(this).load();
      await this.autoRepair.load();
      this.autoRepair.applyPersistentPatches();
      await this.goldenPath.load();
      this.storyData = this.world.data;
      this.endlessData = await this.loadWorldData('./src/content/endless.json');
      this.syncSpawnPoint();
      this.player.x = this.spawnPoint.x;
      this.player.y = this.spawnPoint.y;
      this.snapCameraToPlayer();
      this.lastSave = { x: this.spawnPoint.x, y: this.spawnPoint.y };
      this.resetWorldSystems();
      this.items?.restorePlayer();
      this.spawnEnemies();
      this.spawnBoxes();
      this.autoRepair.applySpawnOverride(this);
    } catch (error) {
      console.error('Failed to initialize game.', error);
      this.consoleOverlay.setReport(
        'warn',
        ['Initialization failed. Falling back to a safe title screen.'],
        'BOOT'
      );
    } finally {
      this.loading = false;
      if (this.state === 'loading') {
        this.transitionTo('title', { forceCleanup: true });
      }
    }
  }

  async loadWorldData(path) {
    try {
      const response = await fetch(path);
      if (!response.ok) {
        throw new Error(`Failed to load ${path}`);
      }
      return await response.json();
    } catch (error) {
      console.warn(error);
      return null;
    }
  }

  resetWorldSystems() {
    this.minimap = new Minimap(this.world);
    this.validator = new Validator(this.world, this.player);
    this.feasibilityValidator = new FeasibilityValidator(this.world, this.player);
    this.playability = new PlayabilityLayer(this.world, this.player, this.validator);
    this.worldValidityTest = new WorldValidityTest(this.world, this.player);
    this.roomCoverageTest = new RoomCoverageTest(this.world, this.player, this.feasibilityValidator);
    this.encounterAuditTest = new EncounterAuditTest(this.world, this.player, this.feasibilityValidator);
    this.goldenPathTest = new GoldenPathTest(this.goldenPath);
    this.initElevators();
  }

  runPlayabilityCheck() {
    if (this.playtestActive || this.simulationActive) return;
    this.playability.runOnce(this);
  }

  syncSpawnPoint() {
    const spawn = this.world.spawnPoint || this.spawnPoint;
    this.spawnPoint = { x: spawn.x, y: spawn.y };
  }

  refreshWorldCaches() {
    this.world.rebuildCaches();
    this.minimap = new Minimap(this.world);
    this.syncSpawnPoint();
    this.resetWorldSystems();
    this.activeRoomIndex = null;
    this.rebuildRoomEnemySpawns();
    this.roomVisited.clear();
    this.roomExitTimes.clear();
    this.roomRespawnTimers.clear();
    this.permanentlyDeadRoomEnemyKeys.clear();
    this.creatureEncounterStates?.clear();
    resetCreatureMachinery(this.world);
    this.cameraBounds = null;
    this.ambientParticles = [];
    this.activeRoomAmbient = [];
    this.activeRoomWeather = null;
    this.weatherRuntime = createWeatherRuntimeState();
    this.weatherLightning = { timer: 0, flash: 0, x: 0, roomIndex: null };
    this.weatherWind = { value: 0, target: 0, timer: 0 };
    this.roomLightFlicker = { value: 0, target: 0, timer: 0 };
    this.pixelFrameCanvasCache.clear();
  }

  rebuildRoomEnemySpawns() {
    this.roomEnemySpawns.clear();
    this.roomBossSpawns.clear();
    this.roomAmbientSpawns.clear();
    if (!this.world.enemies) return;
    this.world.enemies.forEach((spawn) => {
      if (!spawn) return;
      if (spawn.type === FRIENDLY_COMPANION_TYPE) return;
      const roomIndex = this.world.roomAtTile(spawn.x, spawn.y);
      if (roomIndex === null || roomIndex === undefined) return;
      if (AMBIENT_SPAWN_TYPES.has(spawn.type)) {
        const list = this.roomAmbientSpawns.get(roomIndex) || [];
        list.push({ ...spawn });
        this.roomAmbientSpawns.set(roomIndex, list);
      } else if (BOSS_TYPES.has(spawn.type)) {
        const list = this.roomBossSpawns.get(roomIndex) || [];
        list.push({ ...spawn });
        this.roomBossSpawns.set(roomIndex, list);
      } else {
        const list = this.roomEnemySpawns.get(roomIndex) || [];
        list.push({ ...spawn });
        this.roomEnemySpawns.set(roomIndex, list);
      }
    });
  }


  refreshRoomAmbient(roomIndex = this.activeRoomIndex) {
    if (!(this.roomAmbientSpawns instanceof Map)) {
      this.roomAmbientSpawns = new Map();
    }
    if (!Array.isArray(this.activeRoomAmbient)) {
      this.activeRoomAmbient = [];
    }
    if (!this.weatherLightning) {
      this.weatherLightning = { timer: 0, flash: 0, x: 0, roomIndex: null };
    }
    if (!this.weatherWind) {
      this.weatherWind = { value: 0, target: 0, timer: 0 };
    }
    if (!this.weatherRuntime) {
      this.weatherRuntime = createWeatherRuntimeState();
    }
    this.weatherRuntime.particles = this.ambientParticles;
    this.weatherRuntime.lightning = this.weatherLightning;
    this.weatherRuntime.wind = this.weatherWind;
    if (!this.roomLightFlicker) {
      this.roomLightFlicker = { value: 0, target: 0, timer: 0 };
    }
    this.activeRoomAmbient = roomIndex === null || roomIndex === undefined
      ? []
      : (this.roomAmbientSpawns.get(roomIndex) || []).map((spawn) => ({ ...spawn }));
    this.activeRoomWeather = WEATHER_PRIORITY.find((type) => this.activeRoomAmbient.some((spawn) => spawn.type === type)) || null;
    if (this.weatherLightning.roomIndex !== roomIndex) {
      this.weatherLightning.roomIndex = roomIndex ?? null;
      this.weatherLightning.timer = 0;
      this.weatherLightning.flash = 0;
      this.weatherWind.target = 0;
      this.weatherWind.timer = 0;
      this.weatherRuntime.lightning = this.weatherLightning;
      this.weatherRuntime.wind = this.weatherWind;
      this.roomLightFlicker.target = 0;
      this.roomLightFlicker.timer = 0;
    }
  }

  getAmbientColumnBounds(spawn, direction = 1) {
    const tileSize = this.world.tileSize;
    const centerX = (spawn.x + 0.5) * tileSize;
    const originY = (spawn.y + 0.5) * tileSize;
    let endTileY = spawn.y;
    for (let y = spawn.y + direction; y >= 0 && y < this.world.height; y += direction) {
      if (this.world.isSolid(spawn.x, y, this.abilities, { ignoreOneWay: true })) {
        break;
      }
      endTileY = y;
    }
    const endY = (endTileY + 0.5) * tileSize;
    return {
      x: centerX,
      startY: direction > 0 ? originY : endY,
      endY: direction > 0 ? endY : originY
    };
  }

  emitAmbientParticle(x, y, vx, vy, life, style) {
    this.ambientParticles.push({
      x,
      y,
      vx,
      vy,
      life,
      maxLife: life,
      style,
      size: style.size || 4,
      sway: Math.random() * Math.PI * 2,
      angle: Number(style.angle || 0),
      spin: Number(style.spin || 0),
      frameOffset: Number(style.frameOffset || 0)
    });
    if (this.ambientParticles.length > 900) {
      this.ambientParticles.splice(0, this.ambientParticles.length - 900);
    }
  }

  getParticleArtFrames(artRef) {
    if (typeof document === 'undefined') return null;
    const ref = String(artRef || '').trim();
    if (!ref) return null;
    const doc = loadProjectFile('art', ref);
    const frames = Array.isArray(doc?.data?.frames) ? doc.data.frames : [];
    if (!frames.length) return null;
    const width = Math.max(1, Number(doc?.data?.width || doc?.data?.size || 16));
    const height = Math.max(1, Number(doc?.data?.height || doc?.data?.size || width));
    const cacheKey = `${ref}:${Number(doc?.savedAt || doc?.data?.updatedAt || 0)}:${width}x${height}:${frames.length}`;
    if (this.particleArtFrameCache.has(cacheKey)) return this.particleArtFrameCache.get(cacheKey);
    const converted = [];
    for (const frame of frames) {
      const pixels = normalizeParticleFramePixels(frame);
      if (!pixels?.length) continue;
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) continue;
      const imageData = ctx.createImageData(width, height);
      for (let i = 0; i < width * height; i += 1) {
        const color = pixels[i];
        const base = i * 4;
        if (typeof color !== 'string' || !/^#?[0-9a-fA-F]{6}$/.test(color)) {
          imageData.data[base + 3] = 0;
          continue;
        }
        const hex = color.startsWith('#') ? color.slice(1) : color;
        imageData.data[base] = parseInt(hex.slice(0, 2), 16);
        imageData.data[base + 1] = parseInt(hex.slice(2, 4), 16);
        imageData.data[base + 2] = parseInt(hex.slice(4, 6), 16);
        imageData.data[base + 3] = 255;
      }
      ctx.putImageData(imageData, 0, 0);
      converted.push(canvas);
    }
    const result = converted.length ? converted : null;
    this.particleArtFrameCache.set(cacheKey, result);
    while (this.particleArtFrameCache.size > MAX_PARTICLE_ART_CACHE_ENTRIES) {
      this.particleArtFrameCache.delete(this.particleArtFrameCache.keys().next().value);
    }
    return result;
  }

  emitActionParticles(x, y, angle = 0, options = {}) {
    const count = Math.max(1, Math.min(256, Math.floor(Number(options.count || 1))));
    const radius = Math.max(0, Number(options.radius || 0));
    const speed = Math.max(0, Number(options.speed || 0));
    const speedRandomness = Math.max(0, Number(options.speedRandomness || 0));
    const spread = Math.max(0, Number(options.spread ?? Math.PI * 2));
    const size = Math.max(1, Number(options.size || 4));
    const sizeRandomness = Math.max(0, Number(options.sizeRandomness || 0));
    const lifeMs = Math.max(16, Number(options.lifeMs || 450));
    const lifeRandomnessMs = Math.max(0, Number(options.lifeRandomnessMs || 0));
    const color = String(options.color || 'rgba(255,95,46,0.9)');
    const gravity = options.gravity === true || options.gravity === 'true';
    const gravityScale = Math.max(0, Number(options.gravityScale ?? 1));
    const particleArtRef = String(options.particleArtRef || '').trim();
    const particleFrames = this.getParticleArtFrames(particleArtRef);
    const frameDuration = Math.max(16, Number(options.frameDurationMs || 120));
    const spin = Number(options.spin || 0);
    for (let i = 0; i < count; i += 1) {
      const spawnAngle = Math.random() * Math.PI * 2;
      const spawnRadius = Math.sqrt(Math.random()) * radius;
      const particleAngle = angle + (Math.random() - 0.5) * spread;
      const particleSpeed = Math.max(0, speed + (Math.random() * 2 - 1) * speedRandomness);
      const particleSize = Math.max(1, size + (Math.random() * 2 - 1) * sizeRandomness);
      const particleLife = Math.max(0.016, (lifeMs + (Math.random() * 2 - 1) * lifeRandomnessMs) / 1000);
      this.emitAmbientParticle(
        x + Math.cos(spawnAngle) * spawnRadius,
        y + Math.sin(spawnAngle) * spawnRadius,
        Math.cos(particleAngle) * particleSpeed,
        Math.sin(particleAngle) * particleSpeed,
        particleLife,
        {
          color,
          size: particleSize,
          gravity,
          gravityScale,
          kind: 'actor-particle',
          frames: particleFrames,
          frameDuration,
          angle: particleAngle,
          spin: spin + (Math.random() * 2 - 1) * Math.abs(spin),
          frameOffset: Math.random()
        }
      );
    }
  }

  applyAmbientDamage(column, radius, damage = 1) {
    const withinX = Math.abs(this.player.x - column.x) <= radius;
    const withinY = this.player.y >= column.startY - 12 && this.player.y <= column.endY + 12;
    if (withinX && withinY) {
      this.player.takeDamage(damage);
    }
  }

  updateAmbientSystems(dt) {
    if (!this.weatherRuntime) {
      this.weatherRuntime = createWeatherRuntimeState();
    }
    this.weatherRuntime.particles = this.ambientParticles;
    this.weatherRuntime.lightning = this.weatherLightning;
    this.weatherRuntime.wind = this.weatherWind;
    if (!this.weatherWind) {
      this.weatherWind = { value: 0, target: 0, timer: 0 };
      this.weatherRuntime.wind = this.weatherWind;
    }
    if (!this.weatherLightning) {
      this.weatherLightning = { timer: 0, flash: 0, x: 0, roomIndex: null };
      this.weatherRuntime.lightning = this.weatherLightning;
    }

    const hasLightFlicker = this.activeRoomAmbient.some((spawn) => spawn.type === 'light-flicker');
    if (!this.roomLightFlicker) {
      this.roomLightFlicker = { value: 0, target: 0, timer: 0 };
    }
    if (hasLightFlicker) {
      this.roomLightFlicker.timer -= dt;
      if (this.roomLightFlicker.timer <= 0) {
        const pulse = Math.random();
        this.roomLightFlicker.target = pulse < 0.14 ? 0.72 : pulse < 0.44 ? 0.4 : 0.14;
        this.roomLightFlicker.timer = pulse < 0.14 ? 0.04 + Math.random() * 0.06 : 0.1 + Math.random() * 0.16;
      }
      this.roomLightFlicker.value += (this.roomLightFlicker.target - this.roomLightFlicker.value) * Math.min(1, dt * 12);
    } else {
      this.roomLightFlicker.target = 0;
      this.roomLightFlicker.value += (0 - this.roomLightFlicker.value) * Math.min(1, dt * 5);
      this.roomLightFlicker.timer = 0;
    }

    this.ambientParticles = updateWeatherParticleMotion(this.ambientParticles, dt, this.weatherWind.value);
    this.weatherRuntime.particles = this.ambientParticles;

    this.activeRoomAmbient.forEach((spawn) => {
      if (DRIP_TYPES.has(spawn.type)) {
        const column = this.getAmbientColumnBounds(spawn, 1);
        const travel = Math.max(16, column.endY - column.startY);
        const speed = spawn.type === 'lava-drip' ? 150 : spawn.type === 'acid-drip' ? 200 : 220;
        const count = Math.max(1, Math.ceil(dt * (spawn.type === 'water-drip' ? 14 : 18)));
        for (let i = 0; i < count; i += 1) {
          const offset = Math.random() * travel;
          this.emitAmbientParticle(
            column.x + (Math.random() - 0.5) * 6,
            column.startY + offset,
            (Math.random() - 0.5) * 10,
            speed,
            Math.max(0.15, (travel - offset) / speed),
            spawn.type === 'water-drip'
              ? { color: 'rgba(110,190,255,0.75)', size: 3 }
              : spawn.type === 'acid-drip'
                ? { color: 'rgba(120,255,170,0.8)', size: 4 }
                : { color: 'rgba(255,170,90,0.82)', size: 4 }
          );
        }
        if (spawn.type !== 'water-drip') {
          this.applyAmbientDamage(column, 10, 1);
        }
      } else if (spawn.type === 'steam-gasket') {
        const column = this.getAmbientColumnBounds(spawn, -1);
        const travel = Math.max(16, column.endY - column.startY);
        const count = Math.max(1, Math.ceil(dt * 16));
        for (let i = 0; i < count; i += 1) {
          const offset = Math.random() * travel;
          this.emitAmbientParticle(
            column.x + (Math.random() - 0.5) * 8,
            column.endY - offset,
            (Math.random() - 0.5) * 12,
            -55 - Math.random() * 40,
            0.6 + Math.random() * 0.5,
            { color: 'rgba(235,235,235,0.55)', size: 8 + Math.random() * 6, swayAmplitude: 10, swaySpeed: 5 }
          );
        }
        this.applyAmbientDamage(column, 14, 1);
      }
    });

    const room = this.activeRoomIndex === null || this.activeRoomIndex === undefined ? null : this.world.getRoomBounds(this.activeRoomIndex);
    if (!room || !this.activeRoomWeather) {
      updateWeatherSystem({
        state: this.weatherRuntime,
        particles: this.ambientParticles,
        weatherType: this.activeRoomWeather,
        dt,
        applyMotion: false
      });
      return;
    }
    const tileSize = this.world.tileSize;
    const left = room.minX * tileSize;
    const right = (room.maxX + 1) * tileSize;
    const top = room.minY * tileSize;
    const bottom = (room.maxY + 1) * tileSize;
    updateWeatherSystem({
      state: this.weatherRuntime,
      particles: this.ambientParticles,
      weatherType: this.activeRoomWeather,
      bounds: { left, top, right, bottom },
      dt,
      applyMotion: false,
      onLightningStrike: (x) => {
        if (Math.abs(this.player.x - this.weatherLightning.x) < tileSize * 1.25 && this.player.y >= top && this.player.y <= bottom) {
          this.player.takeDamage(1);
        }
      }
    });
    this.ambientParticles = this.weatherRuntime.particles;
  }

  buildElevatorGraph() {
    const pathSet = new Set();
    (this.world.elevatorPaths || []).forEach((path) => pathSet.add(`${path.x},${path.y}`));
    (this.world.elevators || []).forEach((platform) => pathSet.add(`${platform.x},${platform.y}`));
    const neighborsMap = new Map();
    const directions = [
      { dx: 1, dy: 0 },
      { dx: -1, dy: 0 },
      { dx: 0, dy: 1 },
      { dx: 0, dy: -1 }
    ];
    pathSet.forEach((key) => {
      const [x, y] = key.split(',').map((value) => Number(value));
      const neighbors = directions
        .map((dir) => ({ x: x + dir.dx, y: y + dir.dy }))
        .filter((pos) => pathSet.has(`${pos.x},${pos.y}`));
      neighborsMap.set(key, neighbors);
    });
    return { pathSet, neighborsMap };
  }

  buildElevatorGroups() {
    const tiles = this.world.elevators || [];
    const tileSet = new Set(tiles.map((tile) => `${tile.x},${tile.y}`));
    const visited = new Set();
    const groups = [];
    const directions = [
      { dx: 1, dy: 0 },
      { dx: -1, dy: 0 },
      { dx: 0, dy: 1 },
      { dx: 0, dy: -1 }
    ];
    tiles.forEach((tile) => {
      const key = `${tile.x},${tile.y}`;
      if (visited.has(key)) return;
      const group = [];
      const queue = [tile];
      visited.add(key);
      while (queue.length) {
        const current = queue.shift();
        group.push({ x: current.x, y: current.y });
        directions.forEach((dir) => {
          const nx = current.x + dir.dx;
          const ny = current.y + dir.dy;
          const nKey = `${nx},${ny}`;
          if (!tileSet.has(nKey) || visited.has(nKey)) return;
          visited.add(nKey);
          queue.push({ x: nx, y: ny });
        });
      }
      groups.push(group);
    });
    return groups;
  }

  getElevatorGroupPositions(platform) {
    return platform.tiles.map((tile) => ({
      x: platform.tileX + tile.dx,
      y: platform.tileY + tile.dy
    }));
  }

  getElevatorGroupNeighbors(platform) {
    if (!this.elevatorGraph) return [];
    const positions = this.getElevatorGroupPositions(platform);
    const groupSet = new Set(positions.map((pos) => `${pos.x},${pos.y}`));
    const directions = [
      { dx: 1, dy: 0 },
      { dx: -1, dy: 0 },
      { dx: 0, dy: 1 },
      { dx: 0, dy: -1 }
    ];
    const candidates = new Map();
    positions.forEach((pos) => {
      directions.forEach((dir) => {
        const nx = pos.x + dir.dx;
        const ny = pos.y + dir.dy;
        const key = `${nx},${ny}`;
        if (!this.elevatorGraph.pathSet.has(key)) return;
        if (groupSet.has(key)) return;
        const dirKey = `${dir.dx},${dir.dy}`;
        if (candidates.has(dirKey)) return;
        candidates.set(dirKey, {
          x: platform.tileX + dir.dx,
          y: platform.tileY + dir.dy,
          dx: dir.dx,
          dy: dir.dy
        });
      });
    });
    return Array.from(candidates.values());
  }

  initElevators() {
    this.elevatorGraph = this.buildElevatorGraph();
    const { tileSize } = this.world;
    const pathTileSet = this.world.elevatorPathSet
      || new Set((this.world.elevatorPaths || []).map((path) => `${path.x},${path.y}`));
    const directions = [
      { dx: 1, dy: 0 },
      { dx: -1, dy: 0 },
      { dx: 0, dy: 1 },
      { dx: 0, dy: -1 }
    ];
    const groups = this.buildElevatorGroups();
    this.elevatorPlatforms = groups.map((group, index) => {
      const sortedGroup = [...group].sort((a, b) => (a.y - b.y) || (a.x - b.x));
      const anchor = sortedGroup.find((tile) => directions.some((dir) => pathTileSet.has(`${tile.x + dir.dx},${tile.y + dir.dy}`)))
        || sortedGroup[0];
      const tiles = group.map((tile) => ({
        dx: tile.x - anchor.x,
        dy: tile.y - anchor.y
      }));
      const platform = {
        id: `elevator-${index}`,
        authoredTileX:anchor.x,authoredTileY:anchor.y,
        x: (anchor.x + 0.5) * tileSize,
        y: (anchor.y + 0.5) * tileSize,
        tileX: anchor.x,
        tileY: anchor.y,
        prevTile: null,
        nextTile: null,
        dir: { dx: 0, dy: 0 },
        speed: tileSize * 1.35,
        tiles
      };
      const neighbors = this.getElevatorGroupNeighbors(platform);
      const nextTile = neighbors[0] || null;
      platform.nextTile = nextTile;
      platform.dir = nextTile ? { dx: nextTile.x - platform.tileX, dy: nextTile.y - platform.tileY } : { dx: 0, dy: 0 };
      return platform;
    });
  }

  buildWorldData() {
    return {
      frozenCoreCampaign: this.world.data?.frozenCoreCampaign,
      combatTest: this.world.data?.combatTest,
      creatureLab: this.world.data?.creatureLab,
      creatureEncounters: this.world.data?.creatureEncounters,
      creatureProgressScope:this.world.data?.creatureProgressScope,
      itemScope: this.world.itemScope,
      schemaVersion: 1,
      tileSize: this.world.tileSize,
      width: this.world.width,
      height: this.world.height,
      spawn: this.world.spawn || { x: 28, y: 19 },
      tiles: this.world.tiles,
      regions: this.world.regions,
      enemies: this.world.enemies,
      elevatorPaths: this.world.elevatorPaths,
      elevators: this.world.elevators,
      pixelArt: this.world.pixelArt,
      radioEnabled: this.world.radioEnabled !== false,
      mixTapes: this.world.mixTapes || [],
      musicZones: this.world.musicZones,
      midiTracks: this.world.midiTracks,
      triggers: this.world.triggers || [],
      scene3d: normalizeLevelScene3D(this.world.scene3d),
      decals: this.world.decals || []
    };
  }

  applyWorldData(data) {
    this.frozenCoreSaves=null;
    this.frozenCore=null;
    archiveCreatureProgress(this);
    const embeddedPixelArt = data.pixelArt && typeof data.pixelArt === 'object'
      ? data.pixelArt
      : null;
    const legacyPixelArtRef = typeof data.pixelArtRef === 'string' ? data.pixelArtRef : '';
    const referencedPixelArt = !embeddedPixelArt?.tiles && legacyPixelArtRef
      ? loadProjectFile('art', legacyPixelArtRef)?.data
      : null;
    const migrated = {
      frozenCoreCampaign: data.frozenCoreCampaign,
      combatTest: data.combatTest,
      creatureLab: data.creatureLab,
      creatureEncounters: data.creatureEncounters,
      creatureProgressScope:data.creatureProgressScope,
      itemScope: data.itemScope,
      schemaVersion: data.schemaVersion ?? 1,
      tileSize: data.tileSize,
      width: data.width,
      height: data.height,
      spawn: data.spawn || { x: 28, y: 19 },
      tiles: data.tiles,
      regions: data.regions || [],
      enemies: data.enemies || [],
      elevatorPaths: data.elevatorPaths || [],
      elevators: data.elevators || [],
      pixelArt: embeddedPixelArt || referencedPixelArt || { tiles: {} },
      radioEnabled: data.radioEnabled !== false,
      mixTapes: data.mixTapes || [],
      musicZones: data.musicZones || [],
      midiTracks: data.midiTracks || [],
      triggers: data.triggers || [],
      scene3d: normalizeLevelScene3D(data.scene3d),
      decals: data.decals || []
    };
    this.world.applyData(migrated);
    // Begin decoding Cait when the level is selected, before Playtest starts.
    if(migrated.frozenCoreCampaign?.version===1)void Promise.allSettled(['Rob Lab Coat','Cait Winter'].map(prepareNativeCharacter));
    prepareFrozenCoreActors(this);
    this.syncSpawnPoint();
    this.lastSave = { x: this.spawnPoint.x, y: this.spawnPoint.y };
    this.refreshWorldCaches();
    enterCreatureProgress(this);
    this.resetTriggerState();
    this.doorVisualStates = new Map();
  }


  isEditorState(state = this.state) {
    return this.editorStateKeys?.has?.(state) || state === 'pixel-preview';
  }

  handleSharedStateTransitionCleanup({ from, to, forceCleanup = false } = {}) {
    if(from!==to){this.raceHaptics?.stop();this.wheelService?.pause();}
    if (from === 'menu-player' && (to === 'title' || to === 'menu-editor')) this.menuPlayer?.screenMusic?.stop({fadeOut:0});
    if (from === 'radio-editor' && to !== 'radio-editor') this.radioEditor?.preview?.stop();
    const shouldCleanup = forceCleanup
      || this.playtestActive
      || this.isEditorState(from)
      || this.isEditorState(to);
    if (!shouldCleanup) return;

    this.input.reset();
    this.input.clearVirtualGamepad();
    this.editor?.resetTransientInputState?.();
    this.pixelStudio?.resetTransientInteractionState?.();
    this.midiComposer?.resetTransientInteractionState?.();
    this.sfxEditor?.resetTransientInteractionState?.();
    this.actorEditor?.resetTransientInteractionState?.();
    this.cutsceneEditor?.resetTransientInteractionState?.();
    this.raceEditor?.resetTransientInteractionState?.();
    this.carEditor?.resetTransientInteractionState?.();

    this.playtestPauseLock = 0;
    this.spawnPauseTimer = 0;
    this.pickupPauseTimer = 0;

    if (typeof document !== 'undefined') {
      const bodyClasses = Array.from(document.body.classList);
      bodyClasses.forEach((className) => {
        if (className === 'editor-active' || className.includes('modal') || className.includes('overlay')) {
          document.body.classList.remove(className);
        }
      });
      if (this.editorStateKeys.has(to)) {
        document.body.classList.add('editor-active');
      }
    }

    this.mobileControls.reset();
    this.mobileControls.setViewport({
      width: this.viewport.width || this.canvas.width,
      height: this.viewport.height || this.canvas.height,
      isMobile: this.isMobile
    });
  }

  enterEditor({ tab = null } = {}) {
    const fromState = this.state;
    this.editorReturnState = this.state;
    if (this.playtestActive) {
      this.world.reset();
      this.initElevators();
    }
    this.transitionTo('editor');
    this.setRevAudio(false);
    this.editor.activate();
    if (tab) {
      this.editor.setPanelTab(tab);
    } else if (fromState === 'title') {
      this.editor.resetToFileMenu?.();
    }
    this.playtestActive = false;
  }

  hasCustomTileArtInWorld() {
    const tiles = this.world.pixelArt?.tiles;
    if (!tiles || typeof tiles !== 'object') return false;
    return Object.values(tiles).some((tileData) => {
      if (!tileData) return false;
      if (this.pixelStudio?.isTileArtEntry && !this.pixelStudio.isTileArtEntry(tileData)) return false;
      if (Array.isArray(tileData.frames) && tileData.frames.some((frame) => Array.isArray(frame) && frame.some((value) => Boolean(value)))) {
        return true;
      }
      const editorFrames = tileData.editor?.frames;
      if (!Array.isArray(editorFrames) || editorFrames.length === 0) return false;
      return editorFrames.some((frame) => Array.isArray(frame?.layers) && frame.layers.some((layer) => {
        if (layer?.visible === false || !layer?.pixels) return false;
        for (let i = 0; i < layer.pixels.length; i += 1) {
          if (Number(layer.pixels[i] || 0) >>> 0) return true;
        }
        return false;
      }));
    });
  }

  hasTileCompatibleCurrentArtDocument() {
    const ref = this.pixelStudio?.currentDocumentRef;
    if (!ref || ref.folder !== 'art' || !ref.name) return true;
    const payload = loadProjectFile('art', ref.name);
    return this.pixelStudio?.isTileArtDocument?.(payload?.data) !== false;
  }

  enterActorEditor() {
    const fromState = this.state;
    this.actorEditorReturnState = this.state;
    this.transitionTo('actor-editor');
    this.setRevAudio(false);
    if (fromState === 'title') {
      this.actorEditor.resetToFileMenu?.();
    }
    this.actorEditor.activate();
    if (fromState === 'title' && !this.actorEditor.currentDocumentRef) {
      this.restoreMostRecentActorDocument();
    }
    this.playtestActive = false;
  }

  captureRaceTravelPlayerState() {
    const player = this.player || {};
    return {
      itemRevision: this.items?.revision || 0,
      itemProgress: structuredClone(this.items?.progress || {}),
      position: {
        x: Number(player.x || 0),
        y: Number(player.y || 0),
        facing: Number(player.facing || 1) || 1
      },
      player: {
        armor: Number(player.armor || 0),
        itemModifiers: structuredClone(player.itemModifiers || []),
        health: Number(player.health || 0),
        maxHealth: Number(player.maxHealth || 0),
        loot: Number(player.loot || 0),
        credits: Number(player.credits || 0),
        upgradeSlots: Number(player.upgradeSlots || 0),
        equippedUpgrades: JSON.parse(JSON.stringify(player.equippedUpgrades || [])),
        cosmetics: JSON.parse(JSON.stringify(player.cosmetics || [])),
        oilLevel: Number(player.oilLevel || 0),
        superCharge: Number(player.superCharge || 0),
        superReady: player.superReady === true,
        flameMode: player.flameMode === true
      },
      abilities: { ...(this.abilities || {}) },
      activeWeaponId: this.getActiveWeapon()?.id || 'chainsaw',
      activeWeaponIndex: Math.max(0, Math.floor(Number(this.activeWeaponIndex || 0)))
    };
  }

  restoreRaceTravelPlayerState(snapshot = null, { restorePosition = false } = {}) {
    if (!snapshot || !this.player) return;
    const state = snapshot.player || {};
    [
      'health',
      'armor',
      'maxHealth',
      'loot',
      'credits',
      'upgradeSlots',
      'oilLevel',
      'superCharge'
    ].forEach((key) => {
      if (Number.isFinite(Number(state[key]))) this.player[key] = Number(state[key]);
    });
    this.player.itemModifiers = structuredClone(state.itemModifiers || []);
    this.player.equippedUpgrades = JSON.parse(JSON.stringify(state.equippedUpgrades || []));
    this.player.cosmetics = JSON.parse(JSON.stringify(state.cosmetics || []));
    this.player.superReady = state.superReady === true;
    this.player.flameMode = state.flameMode === true;
    this.player.applyUpgrades(this.player.equippedUpgrades);
    this.abilities = { ...(snapshot.abilities || {}) };
    this.activeWeaponIndex = restoreGameplayWeapon(snapshot);
    this.items?.restoreAfterTravel(snapshot);
    this.ensureActiveWeaponAvailable?.();
    if (restorePosition && snapshot.position) {
      this.player.x = Number(snapshot.position.x || 0);
      this.player.y = Number(snapshot.position.y || 0);
      this.player.facing = Number(snapshot.position.facing || 1) || 1;
    }
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.dead = false;
    this.player.state = 'idle';
    this.player.attackTimer = 0;
    this.player.attackLungeTimer = 0;
    this.player.dashTimer = 0;
    this.player.hurtTimer = 0;
    this.player.invulnTimer = 0;
  }

  resolveRaceTravelCar(carRef = '') {
    const requested = sanitizeProjectFileName(carRef);
    if (!requested || !this.raceEditor) return null;
    const versions=getRaceCarVersions();
    const ref=canonicalCarVersionRef(versions,requested);
    const liveCar = activeCarVersionRef(versions,ref)===ref?this.getLiveRaceTravelCarDocument(ref):null;
    if (liveCar) {
      return this.registerRaceTravelCarDocument({
        schemaVersion: 2,
        kind: 'race-car',
        savedAt: Date.now(),
        car: liveCar
      }, ref, {
        source: 'live-car-editor',
        liveRevision: JSON.stringify(liveCar)
      });
    }
    const {ref:resolvedRef,payload}=resolveRaceCarVersionFile(requested,{versions});
    if (!payload?.data) return null;
    return this.registerRaceTravelCarDocument(payload.data, resolvedRef, {
      source: String(payload.storageSource || 'cache'),
      savedAt: Number(payload.savedAt || payload.data?.savedAt || 0)
    });
  }

  getLiveRaceTravelCarDocument(carRef = '') {
    const ref = sanitizeProjectFileName(carRef);
    const editor = this.carEditor;
    const liveName = sanitizeProjectFileName(editor?.currentCarDocumentName || '');
    const liveCar = editor?.selectedCar || null;
    if (!ref || liveName !== ref || !liveCar) return null;
    return typeof structuredClone === 'function'
      ? structuredClone(liveCar)
      : JSON.parse(JSON.stringify(liveCar));
  }

  registerRaceTravelCarDocument(document = null, carRef = '', {
    source = 'saved',
    savedAt = 0,
    liveRevision = ''
  } = {}) {
    const ref = sanitizeProjectFileName(carRef);
    if (!ref || !document || !this.raceEditor || isSystemCarDocument(document, ref)) return null;
    const car = this.raceEditor.withSavedRaceCarRuntimeIdentity?.(
      this.raceEditor.normalizeLoadedCarDocument?.(document, ref, { preserveExistingArt: true }),
      ref
    );
    if (!car?.id) return null;
    const id = this.raceEditor.getRaceCarProjectIdentity?.(car) || car.id;
    if (!this.raceEditor.selectPlaytestCarEntry?.({ id, name: ref, car }, { silent: true })) return null;
    return {
      id,
      name: ref,
      documentName: ref,
      savedAt: Math.max(0, Number(savedAt || document?.savedAt || 0)),
      liveRevision: String(liveRevision || ''),
      source: String(source || 'saved'),
      artRefs: this.raceEditor.collectRaceCarArtRefs?.(car) || [],
      car
    };
  }

  async resolveRaceTravelCarAsync(carRef = '') {
    const requested = sanitizeProjectFileName(carRef);
    if (!requested) return null;
    const versions=await hydrateRaceCarVersions();
    const ref=canonicalCarVersionRef(versions,requested);
    const liveCar = activeCarVersionRef(versions,ref)===ref?this.getLiveRaceTravelCarDocument(ref):null;
    if (liveCar) {
      return this.registerRaceTravelCarDocument({
        schemaVersion: 2,
        kind: 'race-car',
        savedAt: Date.now(),
        car: liveCar
      }, ref, {
        source: 'live-car-editor',
        liveRevision: JSON.stringify(liveCar)
      });
    }
    const {ref:resolvedRef,payload}=await hydrateRaceCarVersionFile(requested,{versions,freshness:'newest'});
    if (!payload?.data) return null;
    return this.registerRaceTravelCarDocument(payload.data, resolvedRef, {
      source: String(payload.storageSource || 'server'),
      savedAt: Number(payload.savedAt || payload.data?.savedAt || 0)
    });
  }

  async chooseRaceTravelCar() {
    const versions=await hydrateRaceCarVersions();
    if (typeof document === 'undefined') {
      const first = filterPlayableCarVersions(listProjectFiles('cars'),versions)[0]?.name || '';
      return this.resolveRaceTravelCarAsync(first);
    }
    const picked = await openProjectBrowser({
      mode: 'open',
      fixedFolder: 'cars',
      initialFolder: 'cars',
      title: 'Choose Race Car',
      filterEntries: (folder,entries)=>folder==='cars'?filterPlayableCarVersions(entries,versions):entries
    });
    return picked?.action==='open'?this.resolveRaceTravelCarAsync(picked.name):null;
  }

  sampleShooterRaceEnvironment(document){
    const reader=new RaceEditor(this,{mode:'race'}),race=structuredClone(document.race||document);
    reader.project.races=[race];reader.project.selectedRaceId=race.id;
    const samples=reader.getRacePathSamples({step:10});
    if(samples.length>30000)throw Error('Race environment is too large; use a shorter route');
    return samples;
  }

  createRaceTravelSession({ originState = this.state, car = null } = {}) {
    return {
      originState,
      originPlaytestActive: this.playtestActive === true,
      originEditor: originState === 'race-editor' ? 'race' : null,
      playerSnapshot: this.captureRaceTravelPlayerState(),
      carId: car?.id || null,
      carRef: car?.name || null,
      trackStateByRace: {}
    };
  }

  async prepareRacePlaytestAudio({
    engineSoundId = '',
    musicTrackId = ''
  } = {}) {
    const requests = [];
    const hydrateWithTimeout = (folder, ref) => {
      const hydration = hydrateProjectFilePayload(folder, ref).catch(() => null);
      if (typeof setTimeout !== 'function') return hydration;
      return new Promise((resolve) => {
        const timeout = setTimeout(() => resolve(null), 8000);
        timeout?.unref?.();
        hydration.then((value) => {
          clearTimeout(timeout);
          resolve(value);
        });
      });
    };
    const engineRef = String(engineSoundId || '').trim();
    const musicRef = String(musicTrackId || '').trim();
    if (engineRef) {
      requests.push(hydrateWithTimeout('sfx', engineRef));
    }
    if (musicRef) {
      requests.push(hydrateWithTimeout('music', musicRef));
    }
    await Promise.all(requests);
    return true;
  }

  async startRaceTravel(params = {}) {
    this.lastRaceTravelError = '';
    const fail = message => { this.lastRaceTravelError = message; this.showSystemToast?.(message); return false; };
    this.raceEditorPlaytestReturn = false;
    const raceName = String(params.raceName || '').trim();
    if (!raceName) {
      return fail('Choose a race first.');
    }
    let travelSourcePayload=null;
    if(params.menuFlow&&!params.motorsportEvent){
      const flow=params.menuFlow,generation=flow.generation;
      try{
        const payload=travelSourcePayload=await hydrateProjectFilePayload('races',raceName,{hydrateDependencies:false});
        if(!flow.active||flow!==this.menuPlayer?.flow||flow.generation!==generation)return false;
        const race=payload?.data?.race||payload?.data;
        const intro=String(race?.raceStart?.cutsceneRef||'').trim();
        if(intro)await this.menuPlayer.playMovie(intro,{restoreScreen:false});
        if(!flow.active||flow!==this.menuPlayer?.flow||flow.generation!==generation)return false;
      }catch(error){return fail(`Race intro could not load: ${error.message}`);}
    }
    const continuation = params.continuation === this.raceTravelSession ? params.continuation : null;
    let car = continuation?.carSelection || null;
    try {
      if (!car) car = params.carSelection === 'specific'
        ? await this.resolveRaceTravelCarAsync(params.carRef)
        : null;
    } catch (error) {
      return fail(`Car could not load: ${String(params.carRef || 'selected car')} — ${String(error?.message || error)}`);
    }
    if (!car) car = await this.chooseRaceTravelCar();
    if (!car) {
      return fail('Race start cancelled.');
    }
    if (params.menuFlow && (!params.menuFlow.active || params.menuFlow !== this.menuPlayer?.flow)) return false;
    let runtimeCar = car.car || car;
    try {
      const garage=params.garage||continuation?.garage||this.items?.garage;
      if(garage){
        const canonical=car.documentName||car.name||params.carRef;
        const previous=sanitizeProjectFileName(params.carRef);
        // Only old saves that still explicitly select their alternate key
        // use that existing setup; canonical and alternate saves stay intact.
        const key=previous&&previous!==canonical&&canonicalCarVersionRef(getRaceCarVersions(),previous)===canonical
          &&garage.progress?.cars?.[previous]?previous:canonical;
        runtimeCar=await garage.build(key,runtimeCar);
      }
    }catch(error){return fail(`Garage could not prepare car: ${error.message}`);}
    if (params.menuFlow && (!params.menuFlow.active || params.menuFlow !== this.menuPlayer?.flow)) return false;
    if(params.motorsportEvent)runtimeCar={...runtimeCar,condition:structuredClone(params.motorsportEvent.condition)};
    const engineSfxRef = String(runtimeCar.audio?.engineSoundId || '').trim();
    const engineSfxPreparation = this.prepareRacePlaytestAudio({
      engineSoundId: engineSfxRef
    });
    const originState = this.state;
    this.raceTravelSession = continuation || this.createRaceTravelSession({ originState, car });
    const travelSession = this.raceTravelSession;
    travelSession.carSelection = car;
    travelSession.garage = params.garage || continuation?.garage || this.items?.garage;
    if (!continuation) {
      travelSession.menuFlow = params.menuFlow || null;
      travelSession.menuConfiguration = structuredClone(params.menuConfiguration || {});
    }
    travelSession.campaignWorldReturn=!this.menuPlayer?.preview&&params.menuFlow?.active
      ? captureCampaignWorldReturn(params.menuFlow.document,raceName,this.menuPlayer?.resources,params.menuFlow.parameters) : null;
    this.raceEditor.beginRaceTravelLoading?.(raceName, car.id, {car:runtimeCar});
    this.transitionTo('race-editor', { forceCleanup: true });
    this.setRevAudio(false);
    await new Promise((resolve) => {
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => resolve());
      else setTimeout(resolve, 0);
    });
    let raceDocument = null;
    let loadedRaceSource = null;
    let loadedRaceSourceIsStatic = false;
    let preparedWorldBake = null;
    let preparedArtAssets = [];
    let releaseDeferredRaceArt = null;
    let missingArtRefs = [];
    let normalizedRaceDocument = false;
    let racePreparationError = null;
    let preparedAiCarIds;
    try {
      // A solo stage needs no opponent catalog or artwork. Downloading every
      // saved vehicle here made race startup scale with the entire collection.
      let soloWithoutTraffic = false;
      let gridRace = null;
      try {
        // This is a document-only roster prepass. The static generic dependency
        // scanner can follow incidental names into unrelated car documents,
        // before we even know whether this route has any opponents.
        const payload = travelSourcePayload || await hydrateProjectFilePayload('races', raceName, {hydrateDependencies:false});
        loadedRaceSource = payload?.data || null;
        loadedRaceSourceIsStatic = payload?.storageSource === 'static';
        gridRace = loadedRaceSource?.race || loadedRaceSource;
        if(params.motorsportEvent)gridRace=applyMotorsportRace(gridRace,params.motorsportEvent);
        const competition = gridRace?.competition;
        soloWithoutTraffic = competition?.mode === 'solo'
          && competition.trafficEnabled === false
          && Array.isArray(competition.aiDrivers)
          && !competition.aiDrivers.some(driver => driver.enabled !== false);
      } catch { /* Let the existing worker/fallback path report loading errors. */ }
      let savedCars = soloWithoutTraffic ? []
        : await this.raceEditor.hydrateSavedRaceCarsForTravel?.({deferModels:true,preserveCarId:car.id}) || [];
      if (this.raceTravelSession !== travelSession) return false;
      if (gridRace && this.raceEditor.selectRaceTravelGridCars) {
        preparedAiCarIds = this.raceEditor.selectRaceTravelGridCars(gridRace, car.id,
          {matchedCar:params.motorsportEvent ? runtimeCar : null});
        // The roster prepass downloads only original car data; native models
        // are needed for the selected player and the already-chosen grid only.
        if(preparedAiCarIds.length){
          const nativeGrid=await this.raceEditor.prepareRaceTravelGridCarVersions?.(preparedAiCarIds)||[];
          if(this.raceTravelSession!==travelSession)return false;
          const byID=new Map(nativeGrid.map(candidate=>[this.raceEditor.getRaceCarProjectIdentity(candidate),candidate]));
          savedCars=savedCars.map(candidate=>byID.get(this.raceEditor.getRaceCarProjectIdentity(candidate))||candidate);
        }
        // Select once, then use this exact grid when the runtime starts. Random
        // selection must not pick different cars after their artwork was packed.
        if (gridRace.competition?.trafficEnabled === false) {
          const selected = new Set(preparedAiCarIds);
          savedCars = savedCars.filter(candidate => selected.has(this.raceEditor.getRaceCarProjectIdentity(candidate)));
        }
      }
      const travelArt=splitTravelCarArtRefs(
        [{car:runtimeCar,fallback:car.artRefs},...savedCars.map(candidate=>({car:candidate}))],
        (candidate,options)=>this.raceEditor.collectRaceCarArtRefs?.(candidate,options)
      );
      const prepared = await this.raceEditor.loadRaceTravelDocument?.(raceName, {
        // The roster prepass already hydrated this exact authored document.
        // Hand it to the worker by structured clone; do not cold-fetch and
        // recursively load every dependency again before reporting progress.
        raceDocument:loadedRaceSource,
        ...travelArt
      });
      void engineSfxPreparation;
      if (prepared?.race && prepared?.bake) {
        raceDocument = prepared.race;
        preparedWorldBake = prepared.bake;
        preparedArtAssets = Array.isArray(prepared.artAssets) ? prepared.artAssets : [];
        releaseDeferredRaceArt = prepared.releaseDeferredArt || null;
        missingArtRefs = Array.isArray(prepared.missingArtRefs) ? prepared.missingArtRefs : [];
        normalizedRaceDocument = prepared.normalizedRace === true;
      } else {
        raceDocument = prepared;
      }
    } catch (error) {
      if (this.raceTravelSession !== travelSession) return false;
      racePreparationError = error;
      if (Number(error?.racePreparationProgress || 0) >= 0.12) {
        const stage = String(error?.racePreparationStage || 'preparation').replace(/-/g, ' ');
        this.returnRaceTravelToOrigin({
          message: `Race preparation failed during ${stage}: ${String(error?.message || error)}`
        });
        return false;
      }
      console.warn('Race travel worker fell back to local preparation', {
        raceName, stage:error?.racePreparationStage || 'initializing',
        progress:Number(error?.racePreparationProgress || 0),reason:String(error?.message || error)
      });
    }
    if (!raceDocument) {
      try {
        // A browser retry starts the normal bake worker, which loads typed
        // artwork itself. Fill its main-thread scenery definitions, not the
        // generic dependency graph that caused the unrelated timeout.
        if(loadedRaceSourceIsStatic && loadedRaceSource && typeof Worker!=='undefined'){
          raceDocument=loadedRaceSource;
          await hydrateSceneryDefinitions(raceDocument.race||raceDocument,
            ref=>hydrateProjectFilePayload('doodads',ref,{hydrateDependencies:false}));
        }else{
          // Without a worker retain the legacy static dependency hydration.
          raceDocument = (!loadedRaceSourceIsStatic && loadedRaceSource)
            || (await hydrateProjectFilePayload('races', raceName))?.data || null;
        }
      } catch (fallbackError) {
        this.returnRaceTravelToOrigin({
          message: racePreparationError?.message
            ? `Race could not load: ${String(racePreparationError.message)}`
            : `Race could not load: ${raceName}`
        });
        return false;
      }
    }
    if (this.raceTravelSession !== travelSession) return false;
    if (!raceDocument) {
      this.returnRaceTravelToOrigin({ message: `Race not found: ${raceName}` });
      return false;
    }
    try {
      this.raceEditor.setRaceTravelPreparationPhase?.('applying-race', 0.992);
      const selectedRaceDocument = raceDocument?.race || raceDocument;
      const musicTrackId = String(selectedRaceDocument?.raceStart?.musicTrackId || '').trim();
      if (musicTrackId) {
        void this.prepareRacePlaytestAudio({ musicTrackId }).catch(() => null);
      }
      await new Promise((resolve) => {
        if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => resolve());
        else setTimeout(resolve, 0);
      });
      if (this.raceTravelSession !== travelSession) return false;
      if (!this.raceEditor.applyLoadedRaceDocument(raceDocument, {
        name: raceName,
        normalized: normalizedRaceDocument,
        preservePreparation: true
      })) {
        throw new Error(`Race could not load: ${raceName}`);
      }
      this.raceEditor.setRaceTravelPreparationPhase?.('transfer-art', 0.994);
      if (typeof this.raceEditor.adoptPreparedRaceArtAssetsIncrementally === 'function') {
        await this.raceEditor.adoptPreparedRaceArtAssetsIncrementally(
          preparedArtAssets,
          {
            missingArtRefs,
            append: true,
            startupCritical: true,
            shouldContinue:()=>this.raceTravelSession===travelSession
          }
        );
      } else {
        this.raceEditor.adoptPreparedRaceArtAssets?.(
          preparedArtAssets,
          {
            missingArtRefs,
            append: true
          }
        );
      }
      const runtimeCacheKey = this.raceEditor.getRaceRuntimePreparationKey?.(
        preparedWorldBake,
        runtimeCar
      );
      let cachedRuntimePackage=null;
      if (runtimeCacheKey && preparedWorldBake) {
        cachedRuntimePackage=this.raceEditor.cacheRaceRuntimePackage?.(runtimeCacheKey, {
          worldBake: preparedWorldBake,
          artAssets: preparedArtAssets.slice(),
          missingArtRefs,
          deferredComplete: false
        })||null;
      }
      this.raceEditor.setRaceTravelPreparationPhase?.('starting-race', 0.997);
      await new Promise((resolve) => {
        if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => resolve());
        else setTimeout(resolve, 0);
      });
      if (this.raceTravelSession !== travelSession) return false;
      if(params.motorsportEvent){
        const selected=this.raceEditor.selectedRace;
        Object.assign(selected,applyMotorsportRace(selected,params.motorsportEvent));
      }
      if (!params.motorsportEvent && ['easy','medium','hard'].includes(travelSession.menuConfiguration.difficulty)) {
        const difficulty = travelSession.menuConfiguration.difficulty;
        for (const driver of this.raceEditor.selectedRace.competition?.aiDrivers || []) {
          driver.difficulty = difficulty;
          driver.skill = {easy:0.38,medium:0.58,hard:0.76}[difficulty];
          driver.aggression = {easy:0.28,medium:0.45,hard:0.62}[difficulty];
        }
      }
      const startResult = this.raceEditor.startPlaytest(car.id, {
        hydrateCars: false,
        raceTravel: true,
        preparedWorldBake,
        preparedArtOnly: true,
        runtimeCarOverrides: runtimeCar,
        preparedAiCarIds,
        preserveMechanicalCondition:!!params.motorsportEvent,
        matchedAiCar:!!params.motorsportEvent,
        trackStateSnapshot: travelSession.trackStateByRace?.[raceName]
          || travelSession.trackStateByRace?.[raceDocument.id]
          || null
      });
      if (this.raceEditor.playtestSession) this.raceEditor.playtestSession.menuConfiguration = structuredClone(travelSession.menuConfiguration);
      const session = this.raceEditor.playtestSession;
      if (startResult === false || (!session?.running && !session?.preparing)) {
        throw new Error(this.raceEditor.status || 'Race playtest did not enter the running state');
      }
      releaseDeferredRaceArt?.(session,cachedRuntimePackage);
    } catch (error) {
      if(this.raceTravelSession!==travelSession)return false;
      if(error?.raceArtworkDiagnostics)console.error('RACE_ART_ADOPTION_DIAGNOSTICS',JSON.stringify(error.raceArtworkDiagnostics));
      this.raceEditor.cancelRacePlaytestPreparation?.();
      this.returnRaceTravelToOrigin({
        message: `Race start failed: ${String(error?.message || error || raceName)}`
      });
      return false;
    }
    return true;
  }

  ensureRaceTravelSession(carId = '') {
    if (this.raceTravelSession) {
      if (carId) this.raceTravelSession.carId = carId;
      return this.raceTravelSession;
    }
    const car = this.raceEditor?.findRaceProjectCarById?.(carId)
      || this.raceEditor?.project?.cars?.find?.((entry) => entry?.id === carId)
      || null;
    this.raceTravelSession = this.createRaceTravelSession({
      originState: 'race-editor',
      car: car ? {
        id: this.raceEditor.getRaceCarProjectIdentity?.(car) || car.id,
        name: car.__playtestDocumentName || car.name || car.id
      } : { id: carId || null, name: null }
    });
    return this.raceTravelSession;
  }

  returnRaceTravelToOrigin({ message = '' } = {}) {
    if (message) this.lastRaceTravelError = message;
    const session = this.raceTravelSession;
    if (!session) return false;
    if(session.originState==='shooter-player'&&this.journey?.parked)return this.journey.returnToShip();
    this.raceTravelSession = null;
    this.raceEditorPlaytestReturn = false;
    this.playtestActive = session.originPlaytestActive === true;
    if (session.originState === 'menu-player' && session.menuFlow === this.menuPlayer?.flow) {
      this.transitionTo('menu-player', {forceCleanup:true});
      this.menuPlayer.enterScreen();
    } else if (session.originState === 'playing' || session.originState === 'pause') {
      this.restoreRaceTravelPlayerState(session.playerSnapshot, { restorePosition: true });
      this.lastSave = { x: this.player.x, y: this.player.y };
      this.snapCameraToPlayer();
      this.transitionTo('playing', { forceCleanup: true });
    } else {
      this.transitionTo('race-editor', { forceCleanup: true });
      this.raceEditor?.restoreRaceAuthoringMenuState?.();
    }
    if (message) this.showSystemToast?.(message);
    return true;
  }

  async openMenuDestination({menuRef='',menuScreen='world-map',variables={},campaignWorldReturn=null}={}) {
    await setMenuProgress(this,variables);
    const player=this.menuPlayer,session=this.raceTravelSession;
    const previous=player?.flow?.active?{...player.flow.parameters}:{};
    if(!menuRef&&player?.flow?.active&&player.flow.document.screens.some(s=>s.id===menuScreen)){
      this.raceTravelSession=null;this.raceEditorPlaytestReturn=false;this.playtestActive=false;
      if(campaignWorldReturn){
        player.flow.setParameter(campaignWorldReturn.binding,campaignWorldReturn.bossRef);
        player.pendingCampaignWorldReveal=campaignWorldReturn.reveal;
      }
      player.flow.busy=false;player.flow.history=[];player.flow.goTo(menuScreen,{remember:false});this.transitionTo('menu-player',{forceCleanup:true});return true;
    }
    let doc;
    if(menuRef){const payload=await hydrateProjectFilePayload('menus',menuRef);if(!payload?.data)throw Error(`Menu not found: ${menuRef}`);doc=payload.data;}
    else{const preference=await loadServerPreferenceAsync('menu-launch',null);doc=preference?.menuRef?(await hydrateProjectFilePayload('menus',preference.menuRef))?.data:createMenuDocument();}
    if(!doc?.screens?.some(s=>s.id===menuScreen))throw Error(`Menu screen not found: ${menuScreen}`);
    await player.open(doc,{preview:player.preview});
    Object.assign(player.flow.parameters,previous,session?.carRef?{carRef:session.carRef}:{},variables);
    this.raceTravelSession=null;this.raceEditorPlaytestReturn=false;this.playtestActive=false;
    player.flow.history=[];player.flow.goTo(menuScreen,{remember:false});return true;
  }

  async playRaceFinishCutscene(destination) {
    const player=this.menuPlayer;
    // Cover the destination while assets load and while the scene plays.
    player.raceFinishCutscene=true;
    try {
      await this.openMenuDestination(destination);
      await player.playMovie(destination.cutsceneRef);
      return true;
    } finally {
      player.raceFinishCutscene=false;
    }
  }

  completeRaceTravel(finishBehavior = {}, {
    carId = '',
    raceId = '',
    raceDocumentName = '',
    trackStateSnapshot = null
  } = {}) {
    const session = this.ensureRaceTravelSession(carId);
    if(session.menuConfiguration?.motorsportId){
      return this.menuPlayer.motorsport.finish(this.raceEditor.playtestSession);
    }
    session.trackStateByRace ||= {};
    if (trackStateSnapshot) {
      if (raceId) session.trackStateByRace[raceId] = trackStateSnapshot;
      if (raceDocumentName) session.trackStateByRace[raceDocumentName] = trackStateSnapshot;
    }
    const completedRef=raceDocumentName||raceId;
    const variables={...(completedRef?{[raceCompletionKey(completedRef)]:finishBehavior.mechanicalMissionSuccess!==false,lastCompletedRace:completedRef,garageReturnCount:Number(this.menuProgress?.garageReturnCount||0)+(finishBehavior.progressSaved?0:1),garageDialogueEvent:''}:{}),...finishBehavior.variables};
    const campaignWorldReturn=finishBehavior.mechanicalMissionSuccess!==false
      && session.menuFlow===this.menuPlayer?.flow&&session.menuFlow?.active
      && (session.campaignWorldReturn?.finaleRef||session.campaignWorldReturn?.bossRef)===completedRef ? session.campaignWorldReturn : null;
    if(campaignWorldReturn)finishBehavior={...finishBehavior,type:'menu',menuRef:'',menuScreen:'world-map',campaignWorldReturn};
    if(this.journey?.origin||['shooter','return-to-ship'].includes(finishBehavior.type)){
      if(session.carRef)this.journey.parameters.carRef=session.carRef;
      return setMenuProgress(this,variables).then(()=>this.journey.go(finishBehavior.type==='return-to-origin'&&this.journey.parked?{...finishBehavior,type:'return-to-ship'}:finishBehavior));
    }
    if(finishBehavior.type==='menu'){
      // Keep the race presentation alive until progress and menu assets are ready.
      if(finishBehavior.cutsceneRef)return this.playRaceFinishCutscene({...finishBehavior,variables});
      return this.openMenuDestination({...finishBehavior,variables});
    }
    void setMenuProgress(this,variables).catch(error=>this.showSystemToast?.(error.message));
    const type = ['race', 'level'].includes(finishBehavior?.type)
      ? finishBehavior.type
      : 'return-to-origin';
    if (type === 'return-to-origin') {
      return this.returnRaceTravelToOrigin();
    }
    if (type === 'race') {
      const raceName = String(finishBehavior.targetRace || '').trim();
      if (session.menuFlow && session.menuFlow === this.menuPlayer?.flow && session.menuFlow.active) {
        if (!raceName) return this.returnRaceTravelToOrigin({message:'Next race not configured'});
        void this.startRaceTravel({raceName, continuation:session, carSelection:'specific', carRef:session.carRef});
        return true;
      }
      const payload = raceName ? loadProjectFile('races', raceName) : null;
      if (!payload?.data || !this.raceEditor?.applyLoadedRaceDocument?.(payload.data, { name: raceName })) {
        return this.returnRaceTravelToOrigin({ message: `Next race not found: ${raceName || 'unset'}` });
      }
      this.transitionTo('race-editor', { forceCleanup: true });
      this.raceEditor.startPlaytest(session.carId, {
        hydrateCars: false,
        raceTravel: true,
        trackStateSnapshot: session.trackStateByRace?.[raceName]
          || session.trackStateByRace?.[payload.data.id]
          || null
      });
      return true;
    }
    const levelName = String(finishBehavior.targetLevel || '').trim();
    const payload = levelName ? loadProjectFile('levels', levelName) : null;
    if (!payload?.data) {
      return this.returnRaceTravelToOrigin({ message: `Level not found: ${levelName || 'unset'}` });
    }
    this.applyWorldData(payload.data);
    const targetX = Math.floor(Number(finishBehavior.spawnX));
    const targetY = Math.floor(Number(finishBehavior.spawnY));
    const validTarget = Number.isFinite(targetX) && Number.isFinite(targetY)
      && targetX >= 0 && targetY >= 0
      && targetX < this.world.width && targetY < this.world.height;
    if (validTarget) {
      this.world.spawn = { x: targetX, y: targetY };
      this.world.spawnPoint = {
        x: (targetX + 0.5) * this.world.tileSize,
        y: (targetY + 0.5) * this.world.tileSize
      };
      this.spawnPoint = { ...this.world.spawnPoint };
    }
    this.resetRun({ playtest: session.originPlaytestActive === true, startWithEverything: false });
    this.restoreRaceTravelPlayerState(session.playerSnapshot, { restorePosition: false });
    this.playtestActive = session.originPlaytestActive === true || session.originEditor === 'race';
    this.raceEditorPlaytestReturn = session.originEditor === 'race';
    this.raceTravelSession = null;
    this.transitionTo('playing', { forceCleanup: true });
    this.startSpawnPause();
    if (!validTarget) this.showSystemToast?.('Arrival tile changed; used the level spawn.');
    return true;
  }

  cancelRaceTravel() {
    if (!this.raceTravelSession) return false;
    return this.returnRaceTravelToOrigin();
  }

  enterRaceEditor() {
    this.transitionTo('race-editor');
    this.setRevAudio(false);
    this.playtestActive = false;
  }

  enterCarEditor() {
    this.transitionTo('car-editor');
    this.setRevAudio(false);
    this.playtestActive = false;
  }

  enterMenuEditor() {
    this.menuEditor.openStartingMenu();
    this.transitionTo('menu-editor');
    this.setRevAudio(false);
    this.playtestActive = false;
  }

  exitMenuEditor() { this.transitionTo('title', {forceCleanup:true}); }

  async previewMenu(document, {screenId = this.menuEditor?.screenId} = {}) { return this.menuPlayer.open(document, {preview:true, screenId}); }

  async playStartingMenu() {
    if (this.menuLaunchPending) return;
    this.menuLaunchPending = true;
    try {
      const preference = await loadServerPreferenceAsync('menu-launch', null);
      if (!preference?.menuRef) return await this.menuPlayer.open(createMenuDocument());
      const payload = await hydrateProjectFilePayload('menus', preference.menuRef);
      if (!payload?.data) throw new Error(`Starting menu not found: ${preference.menuRef}`);
      await this.menuPlayer.open(payload.data);
    } catch (error) { this.showSystemToast(error.message); }
    finally { this.menuLaunchPending = false; }
  }

  enterCharacterStudio() {
    this.transitionTo('character-studio');
    this.setRevAudio(false);
    this.playtestActive=false;
  }
  exitCharacterStudio() {
    this.transitionTo('title', {forceCleanup:true});
    this.title.setScreen('graphics');
  }
  enterSurfaceStudio() {
    this.transitionTo('surface-studio');
    this.setRevAudio(false);
    this.playtestActive = false;
  }

  exitSurfaceStudio() {
    if (this.state !== 'surface-studio') return;
    this.transitionTo('title', {forceCleanup:true});
    this.title.setScreen('graphics');
    this.title.folderSelections.graphics = this.title.folderOrders.graphics.indexOf('surface-studio');
  }

  enterModelEditor() {
    this.transitionTo('model-editor');
    this.setRevAudio(false);
    this.playtestActive = false;
  }

  exitModelEditor() {
    if(this.modelEditorReturn){const done=this.modelEditorReturn;this.modelEditorReturn=null;this.modelEditor.playing=false;this.modelEditor.modelRenderer.dispose();done();return;}
    this.transitionTo('title', {forceCleanup:true});
  }

  enterTireEditor() {
    this.tireEditorReturnState = this.state === 'car-editor' ? 'car-editor' : 'title';
    this.transitionTo('tire-editor');
    this.setRevAudio(false);
    this.playtestActive = false;
  }

  exitTireEditor() {
    this.transitionTo(this.tireEditorReturnState || 'title', {forceCleanup:true});
  }

  enterDoodadEditor() {
    this.transitionTo('doodad-editor');
    this.setRevAudio(false);
    this.playtestActive = false;
  }

  exitRaceEditor() {
    if (finishStudioDrive(this)) return;
    this.raceEditor?.disposeRaceEditorSessions?.('global-exit');
    this.carEditor?.disposeRaceEditorSessions?.('global-exit');
    this.playtestActive = false;
    this.transitionTo('title', { forceCleanup: true });
  }

  exitDoodadEditor() {
    this.playtestActive = false;
    this.transitionTo('title', { forceCleanup: true });
  }

  enterPixelStudio({ returnState = this.state, resetFocus = true, tilePicker = false } = {}) {
    const fromState = this.state;
    if (this.state === 'actor-editor') {
      this.actorEditor.deactivate();
    }
    this.pixelStudioReturnState = returnState;
    this.transitionTo('pixel-editor');
    this.setRevAudio(false);
    this.pixelStudio.setTilePickerMode(tilePicker);
    if (resetFocus) {
      this.pixelStudio.resetFocus();
    }
    if (fromState === 'title' && returnState === 'title' && !tilePicker) {
      this.pixelStudio.resetToFileMenu?.();
    }
    if (tilePicker && returnState === 'title' && !this.pixelStudio.currentDocumentRef) {
      if (!this.restoreBestTileArtFromAutosaves()) {
        this.restoreMostRecentArtDocument();
      }
    } else if (fromState === 'title' && returnState === 'title' && !this.pixelStudio.currentDocumentRef) {
      this.restoreMostRecentArtDocument();
    }
    this.playtestActive = false;
  }

  openDecalInPixelStudio(decalId) {
    const decals = this.world.decals || [];
    const decal = decals.find((entry) => entry.id === decalId);
    if (!decal?.imageDataUrl) return;
    this.enterPixelStudio({ returnState: 'editor', resetFocus: false });
    this.pixelStudio.loadDecalImageForEditing(decal.id, decal.imageDataUrl).catch((error) => {
      console.warn('Failed to open decal in Pixel Studio', error);
    });
  }

  async openVisibleDecalsInPixelStudio({ bounds, decals } = {}) {
    if (!Array.isArray(decals) || !decals.length) return;
    this.enterPixelStudio({ returnState: 'editor', resetFocus: false });
    await this.pixelStudio.loadVisibleDecalsForSeamFix({ bounds, decals });
  }

  exitPixelStudio({ toTitle = false } = {}) {
    if (this.pixelStudio?.decalEditSession?.type === 'actor-state') {
      this.pixelStudio.commitDecalEditIfNeeded?.();
    } else {
      this.pixelStudio?.discardUneditedTilePickerDraft?.();
      this.pixelStudio?.persistTileArtAutosave?.(true);
    }
    this.playtestActive = false;
    const destination = toTitle ? 'title' : (this.pixelStudioReturnState || 'title');
    // The level embeds tile art too. Save the updated world alongside the tile
    // document so reopening the level cannot restore its pre-edit artwork.
    if (destination === 'editor' && this.editor?.autosaveLoaded) {
      this.editor.persistAutosave();
      this.editor.flushPendingAutosave();
    }
    this.transitionTo(destination, { forceCleanup: true });
    if (destination === 'actor-editor') {
      this.actorEditor.activate();
    }
  }

  enterPixelPreview(tile) {
    if (!tile?.char) return;
    const tileLocation = this.findTileInWorld(tile.char);
    const tileSize = this.world.tileSize;
    const focus = tileLocation
      ? { x: (tileLocation.x + 0.5) * tileSize, y: (tileLocation.y + 0.5) * tileSize }
      : { x: this.spawnPoint.x, y: this.spawnPoint.y };
    this.pixelPreviewSnapshot = {
      state: this.state,
      player: { x: this.player.x, y: this.player.y }
    };
    this.pixelPreviewTarget = { tile, focus };
    this.pixelPreviewReturnState = this.state;
    this.transitionTo('pixel-preview');
    this.player.x = focus.x;
    this.player.y = focus.y;
    this.snapCameraToPlayer();
  }

  exitPixelPreview() {
    if (this.pixelPreviewSnapshot) {
      this.player.x = this.pixelPreviewSnapshot.player.x;
      this.player.y = this.pixelPreviewSnapshot.player.y;
    }
    this.transitionTo(this.pixelPreviewReturnState || 'pixel-editor');
    this.pixelPreviewSnapshot = null;
    this.pixelPreviewTarget = null;
  }

  findTileInWorld(tileChar) {
    if (!tileChar) return null;
    for (let y = 0; y < this.world.tiles.length; y += 1) {
      const row = this.world.tiles[y];
      const x = row?.indexOf(tileChar);
      if (x >= 0) {
        return { x, y };
      }
    }
    return null;
  }


  buildActorTestWorldData(actorId, actorDefinition = null) {
    const size = 56;
    const floorY = size - 6;
    const tileSize = 32;
    let actorBody = null;
    try {
      const probe = actorDefinition ? new ScriptedActor(0, 0, actorDefinition, { type: `custom:${actorId}` }) : null;
      if (probe) {
        actorBody = {
          width: Math.max(1, Number(probe.width || actorDefinition?.size?.width || tileSize)),
          height: Math.max(1, Number(probe.height || actorDefinition?.size?.height || tileSize)),
          offsetY: Number(probe._collisionBodyOffsetY || 0)
        };
      }
    } catch (error) {
      actorBody = null;
    }
    if (!actorBody) {
      let zoneBounds = null;
      const zoneDefs = Array.isArray(actorDefinition?.collisionZones) ? actorDefinition.collisionZones : [];
      const solidZones = zoneDefs.filter((zone) => ['solid', 'solid-damage-player', 'solid-hurtbox'].includes(zone?.type));
      zoneBounds = solidZones.length
        ? solidZones.reduce((acc, zone) => {
          const x = Number(zone?.x || 0);
          const y = Number(zone?.y || 0);
          const w = Math.max(1, Number(zone?.width || 1));
          const h = Math.max(1, Number(zone?.height || 1));
          if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(w) || !Number.isFinite(h)) return acc;
          return {
            minX: Math.min(acc.minX, x),
            minY: Math.min(acc.minY, y),
            maxX: Math.max(acc.maxX, x + w),
            maxY: Math.max(acc.maxY, y + h)
          };
        }, { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity })
        : null;
      const hasZoneBounds = zoneBounds && Number.isFinite(zoneBounds.minX) && Number.isFinite(zoneBounds.minY)
        && Number.isFinite(zoneBounds.maxX) && Number.isFinite(zoneBounds.maxY);
      actorBody = {
        width: hasZoneBounds
          ? Math.max(1, zoneBounds.maxX - zoneBounds.minX)
          : Math.max(1, Number(actorDefinition?.size?.width || tileSize)),
        height: hasZoneBounds
          ? Math.max(1, zoneBounds.maxY - zoneBounds.minY)
          : Math.max(1, Number(actorDefinition?.size?.height || tileSize)),
        offsetY: hasZoneBounds
          ? (((zoneBounds.minY + zoneBounds.maxY) * 0.5) - (Math.max(1, Number(actorDefinition?.size?.height || tileSize)) * 0.5))
          : 0
      };
    }
    const clearancePx = tileSize * 4;
    const floorTopPx = floorY * tileSize;
    const centerYToSpawnTileY = (centerY) => (centerY / tileSize) - 0.5;
    const playerCenterY = floorTopPx - clearancePx - (34 / 2);
    const actorCenterY = floorTopPx - clearancePx - (actorBody.height / 2) - actorBody.offsetY;
    const playerSpawnY = Math.max(2, centerYToSpawnTileY(playerCenterY));
    const actorSpawnY = Math.max(2, centerYToSpawnTileY(actorCenterY));
    const actorWidthTiles = Math.max(1, Math.ceil(Math.max(1, actorBody.width) / tileSize));
    const actorFacesRightOnly = actorDefinition?.facingMode === 'face-right';
    const leftSpawnX = Math.max(4, 18 - actorWidthTiles);
    const rightSpawnX = Math.min(size - 5, Math.max(leftSpawnX + actorWidthTiles + 8, 34));
    const playerSpawnX = actorFacesRightOnly ? rightSpawnX : leftSpawnX;
    const enemySpawnX = actorFacesRightOnly ? leftSpawnX : rightSpawnX;
    const rows = Array.from({ length: size }, (_, y) => {
      if (y === 0 || y === size - 1) return '#'.repeat(size);
      const cells = Array.from({ length: size }, (_, x) => (x === 0 || x === size - 1 ? '#' : '.'));
      if (y === floorY) {
        for (let x = 1; x < size - 1; x += 1) {
          cells[x] = '#';
        }
      }
      return cells.join('');
    });
    return {
      schemaVersion: 1,
      tileSize,
      width: size,
      height: size,
      spawn: { x: playerSpawnX, y: playerSpawnY },
      tiles: rows,
      regions: [{ id: 'actor-test-room', name: 'Actor Test Room', rect: [1, 1, size - 3, size - 3] }],
      enemies: [{ x: enemySpawnX, y: actorSpawnY, type: `custom:${actorId}` }],
      elevatorPaths: [],
      elevators: [],
      pixelArt: { tiles: {} },
      musicZones: [],
      midiTracks: [],
      triggers: [],
      decals: []
    };
  }


  registerRuntimeActorDefinition(actorDefinition) {
    const normalized = ensureActorDefinition(actorDefinition || null);
    if (!normalized?.id) return null;
    this.runtimeActorDefinitions.set(normalized.id, normalized);
    this.preloadRuntimeActorDefinition(normalized);
    return normalized;
  }

  getRuntimeActorDefinition(actorId) {
    if (!actorId) return null;
    return this.runtimeActorDefinitions.get(actorId) || null;
  }

  preloadRuntimeActorDefinition(actorDefinition) {
    const normalized = ensureActorDefinition(actorDefinition || null);
    if (!normalized?.id) return Promise.resolve([]);
    if (this.actorPreloadPromises.has(normalized.id)) {
      return this.actorPreloadPromises.get(normalized.id);
    }
    const preload = preloadActorDefinitionAssets(normalized)
      .catch(() => [])
      .finally(() => {
        this.actorPreloadPromises.delete(normalized.id);
      });
    this.actorPreloadPromises.set(normalized.id, preload);
    return preload;
  }

  startActorEditorPlaytest(actorId, actorDefinition = null) {
    if (!actorId) return;
    this.actorEditor?.deactivate?.();
    const sourceDefinition = actorDefinition
      || (this.actorEditor?.actor?.id === actorId ? this.actorEditor.actor : null)
      || this.getRuntimeActorDefinition(actorId)
      || loadActorDefinitionById(actorId);
    if (!sourceDefinition) {
      this.showSystemToast?.('Save actor once before playtesting.');
      return;
    }
    this.registerRuntimeActorDefinition(sourceDefinition);
    this.actorEditorTestSnapshot = {
      worldData: this.buildWorldData(),
      state: this.state,
      pixelReturnState: this.pixelStudioReturnState,
      actorReturnState: this.actorEditorReturnState
    };
    this.applyWorldData(this.buildActorTestWorldData(actorId, sourceDefinition));
    this.playtestActive = true;
    this.playtestPauseLock = 0.35;
    this.resetRun({ playtest: true, startWithEverything: true });
    const tileSize = this.world.tileSize;
    this.world.enemies?.forEach((spawn) => {
      if (!spawn || AMBIENT_SPAWN_TYPES.has(spawn.type)) return;
      this.spawnEnemyByType(spawn.type, (spawn.x + 0.5) * tileSize, (spawn.y + 0.5) * tileSize, {
        spawnLinkedParts: true,
        preferRuntimeDefinition: true
      });
    });
    this.transitionTo('playing', { forceCleanup: true });
    this.startSpawnPause();
  }

  enterMidiComposer() {
    const fromState = this.state;
    this.midiComposerReturnState = this.state;
    this.transitionTo('midi-editor');
    this.setRevAudio(false);
    if (fromState === 'title') {
      this.midiComposer.resetToFileMenu?.();
    }
    if (fromState === 'title' && !this.midiComposer.currentDocumentRef) {
      this.restoreMostRecentMusicDocument();
    }
    this.playtestActive = false;
  }

  applyRobterSessionReturnContext() {
    const context = this.robterSessionReturnContext || null;
    this.robterSessionReturnContext = null;
    if (!context || this.state !== 'midi-editor' || !this.midiComposer) return;
    if (context.recordModeActive) {
      this.midiComposer.enterRecordMode();
    }
    if (context.tab) {
      this.midiComposer.activeTab = context.tab;
    }
    this.midiComposer.controllerMenu?.resetFocus?.();
  }

  enterSfxEditor() {
    const fromState = this.state;
    this.sfxEditorReturnState = this.state;
    this.transitionTo('sfx-editor');
    this.setRevAudio(false);
    if (fromState === 'title') {
      this.sfxEditor.resetToFileMenu?.();
    }
    if (fromState === 'title' && !this.sfxEditor.currentDocumentRef) {
      this.restoreMostRecentSfxDocument();
    }
    this.playtestActive = false;
  }

  enterCutsceneEditor() {
    const fromState = this.state;
    this.cutsceneEditorReturnState = this.state;
    this.transitionTo('cutscene-editor');
    this.setRevAudio(false);
    if (fromState === 'title') {
      this.cutsceneEditor.resetToFileMenu?.();
    }
    if (fromState === 'title' && !this.cutsceneEditor.currentDocumentRef) {
      this.restoreMostRecentCutsceneDocument();
    }
    this.playtestActive = false;
  }

  restoreMostRecentActorDocument() {
    const latest = listProjectFiles('actors')[0];
    if (!latest?.name) return false;
    const payload = loadProjectFile('actors', latest.name);
    if (!payload?.data) return false;
    this.actorEditor.currentDocumentRef = { folder: 'actors', name: latest.name };
    this.actorEditor.setActor(payload.data);
    return true;
  }

  restoreMostRecentArtDocument() {
    const latest = this.pixelStudio.findLatestTileArtDocument?.();
    if (!latest?.entry?.name) return false;
    const payload = latest.payload || loadProjectFile('art', latest.entry.name);
    if (!payload?.data) return false;
    this.world.pixelArt = this.pixelStudio.normalizeLoadedArtDocument(payload.data);
    this.pixelStudio.hydrateTileArtRefs?.();
    this.pixelStudio.currentDocumentRef = { folder: 'art', name: latest.entry.name };
    this.pixelStudio.loadTileData({ skipRestore: true });
    return true;
  }

  restoreTileArtAutosaveDocument() {
    const payload = loadProjectFile('art', 'Tile Art Autosave');
    if (!payload?.data) return false;
    const normalized = this.pixelStudio.normalizeLoadedArtDocument(payload.data);
    if (!this.hasCustomTileArtData(normalized)) return false;
    this.world.pixelArt = normalized;
    this.pixelStudio.hydrateTileArtRefs?.();
    this.pixelStudio.currentDocumentRef = { folder: 'art', name: 'Tile Art Autosave' };
    this.pixelStudio.loadTileData();
    return true;
  }

  restoreBestTileArtFromAutosaves() {
    const hasTileEntries = (data) => Boolean(data?.tiles && Object.keys(data.tiles).length > 0);
    const artPayload = loadProjectFile('art', 'Tile Art Autosave');
    if (artPayload?.data && hasTileEntries(artPayload.data)) {
      const normalized = this.pixelStudio.normalizeLoadedArtDocument(artPayload.data);
      if (this.hasCustomTileArtData(normalized)) {
        this.world.pixelArt = normalized;
        this.pixelStudio.hydrateTileArtRefs?.();
        this.pixelStudio.currentDocumentRef = { folder: 'art', name: 'Tile Art Autosave' };
        this.pixelStudio.loadTileData();
        return true;
      }
    }
    const levelPayload = loadProjectFile('levels', 'Level Editor Autosave');
    const levelPixelArt = levelPayload?.data?.pixelArt;
    if (hasTileEntries(levelPixelArt)) {
      const normalized = this.pixelStudio.normalizeLoadedArtDocument(levelPixelArt);
      if (this.hasCustomTileArtData(normalized)) {
        this.world.pixelArt = normalized;
        this.pixelStudio.hydrateTileArtRefs?.();
        this.pixelStudio.currentDocumentRef = { folder: 'levels', name: 'Level Editor Autosave' };
        this.pixelStudio.loadTileData();
        return true;
      }
    }
    return false;
  }

  hasCustomTileArtData(pixelArt) {
    const tiles = pixelArt?.tiles;
    if (!tiles || typeof tiles !== 'object') return false;
    return Object.keys(tiles).length > 0;
  }

  restoreMostRecentMusicDocument() {
    const latest = listProjectFiles('music')[0];
    if (!latest?.name) return false;
    const payload = loadProjectFile('music', latest.name);
    if (!payload?.data) return false;
    this.midiComposer.applyImportedSong(payload.data);
    this.midiComposer.currentDocumentRef = { folder: 'music', name: latest.name };
    return true;
  }

  restoreMostRecentSfxDocument() {
    const latest = listProjectFiles('sfx')[0];
    if (!latest?.name) return false;
    const payload = loadProjectFile('sfx', latest.name);
    if (!payload?.data) return false;
    this.sfxEditor.applyDocument(payload.data, latest.name);
    this.sfxEditor.currentDocumentRef = { folder: 'sfx', name: latest.name };
    return true;
  }

  restoreMostRecentCutsceneDocument() {
    const latest = listProjectFiles('cutscenes')[0];
    if (!latest?.name) return false;
    const payload = loadProjectFile('cutscenes', latest.name);
    if (!payload?.data) return false;
    this.cutsceneEditor.applyDocument(payload.data, latest.name);
    this.cutsceneEditor.currentDocumentRef = { folder: 'cutscenes', name: latest.name };
    return true;
  }

  exitMidiComposer() {
    this.playtestActive = false;
    this.transitionTo(this.midiComposerReturnState || 'title', { forceCleanup: true });
  }

  exitSfxEditor() {
    this.playtestActive = false;
    this.sfxEditor?.stop?.();
    this.transitionTo(this.sfxEditorReturnState || 'title', { forceCleanup: true });
  }

  exitCutsceneEditor() {
    this.playtestActive = false;
    this.cutsceneEditor?.stop?.();
    this.transitionTo(this.cutsceneEditorReturnState || 'title', { forceCleanup: true });
  }

  exitEditor({ playtest = false, toTitle = false } = {}) {
    this.editor.deactivate();
    this.editor.flushWorldRefresh();
    if (playtest) {
      const worldData = this.buildWorldData();
      this.levelEditorPlaytestSnapshot = {
        worldData
      };
      // resetRun() resets from world.data. Commit the live editor snapshot first
      // so playtesting cannot silently restore stale pre-editor tiles or artwork.
      this.applyWorldData(worldData);
      this.debugMode = false;
      this.showCompanionPathDebug = false;
      this.transitionTo('playing', { forceCleanup: true });
      this.playtestActive = true;
      this.playtestPauseLock = 0.35;
      this.resetRun({
        playtest: true,
        startWithEverything: this.editor.startWithEverything
      });
      this.startSpawnPause();
      return;
    }
    this.playtestActive = false;
    this.levelEditorPlaytestSnapshot = null;
    this.storyData = this.buildWorldData();
    if (toTitle) {
      this.transitionTo('title', { forceCleanup: true });
    } else if (this.editorReturnState === 'playing' || this.editorReturnState === 'pause') {
      this.transitionTo('pause', { forceCleanup: true });
      this.minimapSelected = false;
    } else {
      this.transitionTo('title', { forceCleanup: true });
    }
  }

  returnToEditorFromPlaytest() {
    if (!this.playtestActive) return;
    if (this.menuPlayer?.preview && this.menuPlayer.previewSnapshot && this.menuPlayer.flow?.active) {
      this.menuPlayer.flow.stop();
      return;
    }
    if (this.actorEditorTestSnapshot) {
      const snapshot = this.actorEditorTestSnapshot;
      this.actorEditorTestSnapshot = null;
      this.applyWorldData(snapshot.worldData);
      this.playtestActive = false;
      this.pixelStudioReturnState = snapshot.pixelReturnState || 'actor-editor';
      this.actorEditorReturnState = snapshot.actorReturnState || 'title';
      this.transitionTo('actor-editor', { forceCleanup: true });
      this.actorEditor.activate();
      return;
    }
    if (this.raceEditorPlaytestReturn) {
      this.raceEditorPlaytestReturn = false;
      this.playtestActive = false;
      this.transitionTo('race-editor', { forceCleanup: true });
      this.raceEditor?.restoreRaceAuthoringMenuState?.();
      return;
    }
    if (this.levelEditorPlaytestSnapshot?.worldData) {
      const snapshot = this.levelEditorPlaytestSnapshot;
      this.levelEditorPlaytestSnapshot = null;
      this.applyWorldData(snapshot.worldData);
      this.transitionTo('editor', { forceCleanup: true });
      this.editor.activate();
      this.playtestActive = false;
      return;
    }
    const tileSize = this.world.tileSize;
    const tileX = Math.floor(this.player.x / tileSize);
    const tileY = Math.floor(this.player.y / tileSize);
    const roomIndex = this.world.roomAtTile(tileX, tileY);
    const roomBounds = roomIndex !== null ? this.world.getRoomBounds(roomIndex) : null;
    if (roomBounds) {
      const focusX = (roomBounds.x + roomBounds.w / 2) * tileSize;
      const focusY = (roomBounds.y + roomBounds.h / 2) * tileSize;
      this.editor.setFocusOverride({ x: focusX, y: focusY });
    } else {
      this.editor.setFocusOverride({ x: this.player.x, y: this.player.y });
    }
    this.world.reset();
    this.initElevators();
    this.transitionTo('editor', { forceCleanup: true });
    this.editor.activate();
    this.playtestActive = false;
  }

  resetRun({ playtest = false, startWithEverything = true } = {}) {
    this.frozenCore=null;
    this.mixTapePickupState = {};
    this.world.reset();
    enterCreatureProgress(this);
    this.player = new Player(this.spawnPoint.x, this.spawnPoint.y);
    const labPlayerModel = animationLabPlayerModel(this.world, playtest);
    if (labPlayerModel) this.player.gameplayModelRef = labPlayerModel;
    this.animationLabFraming = Boolean(labPlayerModel);
    // Labs test real combat; persistent campaign cheats must not silently veto hits.
    this.player.ignoreSavedDamageCheat = !!(this.world.data?.creatureLab?.enabled || this.world.data?.combatTest?.enabled);
    this.items?.beginRun();
    this.friendlyCompanion = null;
    const startLoaded = !this.world.data?.frozenCoreCampaign && (this.gameMode === 'endless' || startWithEverything === true);
    if (startLoaded) {
      this.player.equippedUpgrades = [...UPGRADE_LIST];
      this.player.upgradeSlots = UPGRADE_LIST.length;
      this.player.maxHealth = 12;
      this.player.health = 12;
    }
    this.player.applyUpgrades(this.player.equippedUpgrades);
    this.snapCameraToPlayer();
    this.abilities = startLoaded
      ? {
        anchor: true,
        flame: true,
        magboots: true,
        resonance: true,
        ignitir: true,
        flamethrower: true
      }
      : {
        anchor: false,
        flame: true,
        magboots: false,
        resonance: false,
        ignitir: true,
        flamethrower: true
      };
    this.objective = this.gameMode === 'endless'
      ? 'Survive the endless horde.'
      : 'Reach the Hub Pylon.';
    this.lastSave = { x: this.player.x, y: this.player.y };
    this.victory = false;
    cancelFinisher(this);
    this.enemies = [];
    this.projectiles = [];
    this.beams = [];
    this.homingMissiles = [];
    this.debris = [];
    this.shards = [];
    this.lootDrops = [];
    this.healthDrops = [];
    this.effects = [];
    this.ambientParticles = [];
    this.activeRoomAmbient = [];
    this.activeRoomWeather = null;
    this.weatherRuntime = createWeatherRuntimeState();
    this.weatherLightning = { timer: 0, flash: 0, x: 0, roomIndex: null };
    this.weatherWind = { value: 0, target: 0, timer: 0 };
    this.roomLightFlicker = { value: 0, target: 0, timer: 0 };
    this.activeRoomIndex = null;
    this.roomVisited.clear();
    this.roomExitTimes.clear();
    this.roomRespawnTimers.clear();
    prepareFrozenCoreActors(this);
    this.spawnEnemies({ allowStoryFallback: !playtest && !this.world.data?.frozenCoreCampaign });
    this.bossInteractions = {
      anchor: false,
      flame: false,
      magboots: false,
      resonance: false,
      ignitir: false,
      flamethrower: false
    };
    this.sawAnchor = {
      active: false,
      x: 0,
      y: 0,
      pullTimer: 0,
      retractTimer: 0,
      autoRetractTimer: 0,
      embedded: false,
      attachedBox: null,
      attachedEnemy: null,
      damageTimer: 0,
      swingAngle: null,
      swingVelocity: 0
    };
    this.spawnBoxes();
    this.obstacleDamage.clear();
    this.obstacleCooldown = 0;
    this.noiseCooldown = 0;
    this.attackTapTimer = 0;
    this.attackHoldTimer = 0;
    this.attackHoldDamageTimer = 0;
    this.lastAttackFromGamepad = false;
    this.attackPressConsumed = false;
    this.prevHealth = this.player.health;
    this.damageFlashTimer = 0;
    this.decalImageCache = new Map();
    this.ignitirFlashTimer = 0;
    this.revCharge = 0;
    this.deathTimer = 0;
    this.gameOverTimer = 0;
    this.spawnPauseTimer = 0;
    this.ignitirCharge = 0;
    this.ignitirReady = false;
    this.lowHealthAlarmTimer = 0;
    this.ensureActiveWeaponAvailable();
    this.endlessState = {
      active: this.gameMode === 'endless',
      wave: 0,
      timer: 1.5
    };
    if (this.gameMode === 'endless') {
      this.spawnRules.globalMax = 20;
      this.spawnRules.perRegion = 20;
      this.spawnRules.cooldown = 0.8;
      this.spawnRules.backoffLowHealth = 1.2;
    } else {
      this.spawnRules.globalMax = 12;
      this.spawnRules.perRegion = 6;
      this.spawnRules.cooldown = 1.4;
      this.spawnRules.backoffLowHealth = 2.4;
    }
    this.testHarness.active = false;
    this.simulationActive = false;
    this.resetWorldSystems();
    if(this.items?.ready && !this.world.data?.frozenCoreCampaign)this.items.restorePlayer();
    this.resetTriggerState();
    this.runStartupTriggers();
    resetFrozenCore(this);
    configureCaitBoost(this);
    // Frozen Core uses the winter model, not the classic companion prewarmed at boot.
    if(this.frozenCore){
      const chapter=this.frozenCore;chapter.actorAssetsPending=true;
      void Promise.allSettled(['Rob Lab Coat','Cait Winter'].map(prepareNativeCharacter)).then(()=>{chapter.actorAssetsPending=false;});
    }
  }

  buildBlankWorldData() {
    const width = this.world.width || 64;
    const height = this.world.height || 36;
    const tiles = Array.from({ length: height }, (_, y) => {
      const row = Array.from({ length: width }, (_, x) => {
        if (x === 0 || y === 0 || x === width - 1 || y === height - 1) {
          return '#';
        }
        return '.';
      }).join('');
      return row;
    });
    const spawn = { x: Math.floor(width / 2), y: Math.floor(height / 2) };
    return {
      schemaVersion: 1,
      tileSize: this.world.tileSize || 32,
      width,
      height,
      spawn,
      tiles,
      regions: [],
      enemies: [],
      elevatorPaths: [],
      elevators: [],
      pixelArt: { tiles: {} },
      musicZones: [],
      midiTracks: []
    };
  }



  async playFrozenCoreCampaign() {
    if(this.frozenCoreLaunchPending)return;
    this.frozenCoreLaunchPending=true;
    try{
      // Explicit stock campaign; an edited file of the same name never
      // replaces the authored launch or changes its checkpoint identity.
      const data=createFrozenCoreCampaign();
      const saves=new FrozenCoreSaves(this,data);
      const saved=await saves.load();
      if(this.state!=='title')return;
      const choice=await openChoiceOverlay({title:'Frozen Core',message:saved?'Continue your last checkpoint or start a new expedition.':saves.incompatible?'The saved checkpoint belongs to a different map version.':'A frozen-world expedition. Save at terminals and story milestones.',
        choices:[...(saved?[{label:'Continue expedition',value:'continue',primary:true}]:[]),{label:'New expedition',value:'new',primary:!saved}]});
      if(!choice||this.state!=='title')return;
      if(choice==='new'&&(saved||saves.incompatible)&&!await openConfirmOverlay({title:'Replace expedition?',message:'Starting a new expedition replaces the Frozen Core checkpoint. Racing saves are not affected.',confirmText:'Start new',danger:true}))return;
      if(this.state!=='title')return;
      this.applyWorldData(data);
      this.gameMode='story';this.storyData=this.buildWorldData();
      this.playtestActive=false;this.simulationActive=false;
      this.resetRun({playtest:false,startWithEverything:false});saves.bind();
      if(choice==='continue'){
        if(!saves.restore(saved))throw Error('Frozen Core checkpoint could not be restored.');
      }else void saves.saveCheckpoint();
      this.transitionTo('playing');this.startSpawnPause();
      this.showSystemToast(choice==='continue'?'Frozen Core checkpoint restored.':'Frozen Core expedition started.');
    }catch(error){this.showSystemToast(error.message||'Frozen Core could not start.');}
    finally{this.frozenCoreLaunchPending=false;}
  }

  playMostRecentLevel() {
    if (this.editor?.loadAutosave?.()) {
      this.gameMode = 'story';
      this.storyData = this.buildWorldData();
      this.playtestActive = false;
      this.simulationActive = false;
      this.resetRun({ playtest: false, startWithEverything: true });
      this.transitionTo('playing');
      this.startSpawnPause();
      this.showSystemToast('Playing latest edited level from autosave.');
      return;
    }
    const levels = listProjectFiles('levels');
    const latest = levels[0];
    if (latest) {
      const payload = loadProjectFile('levels', latest.name);
      if (payload?.data) {
        this.applyWorldData(payload.data);
        this.gameMode = 'story';
        this.storyData = this.buildWorldData();
        this.playtestActive = false;
        this.simulationActive = false;
        this.resetRun({ playtest: false, startWithEverything: true });
        this.transitionTo('playing');
        this.startSpawnPause();
        this.showSystemToast(`Playing latest level: ${latest.name}`);
        return;
      }
    }
    this.showSystemToast('No saved levels found. Open Level Editor from Tools first.');
  }


  async promptServerStorageConflictPreference(conflictCount = 0) {
    if (typeof document === 'undefined') return null;
    return openChoiceOverlay({
      title: 'Project File Conflict',
      message: `Found ${conflictCount} duplicate project file${conflictCount === 1 ? '' : 's'} with different content. Choose which version to keep.`,
      choices: [
        { label: 'Keep Browser Versions', value: 'local', primary: true },
        { label: 'Keep Server Versions', value: 'server' }
      ],
      cancelText: 'Cancel'
    });
  }

  async handleServerStorageAction(action) {
    if (action === 'toggle-server-storage') {
      const enabled = !isServerStorageEnabled();
      setServerStorageEnabled(enabled);
      if (enabled) {
        let result = await bootstrapServerStorage();
        if (result?.requiresResolution) {
          const preference = await this.promptServerStorageConflictPreference(result.conflicts || 0);
          if (!preference) {
            setServerStorageEnabled(false);
            this.showSystemToast('Server storage enable cancelled.');
            return;
          }
          result = await bootstrapServerStorage({ duplicatePreference: preference });
        }
        if (result?.ok && result.stats) {
          this.showSystemToast(`Server storage enabled (${result.stats.keptLocal} local, ${result.stats.pulledServer} server).`);
          return;
        }
        this.showSystemToast(`Server storage enabled. Sync warning: ${String(result?.reason || 'unknown').slice(0, 64)}`);
        return;
      }
      this.showSystemToast('Server storage disabled.');
      return;
    }
    if (action === 'sync-server') {
      this.showSystemToast('Syncing project files to server...');
      const result = await flushServerStorage();
      if (!result.ok) {
        this.showSystemToast(`Server sync failed: ${String(result.reason || 'unknown').slice(0, 80)}`);
        return;
      }
      this.showSystemToast('Server sync complete.');
      return;
    }
    if (action === 'sync-github') {
      this.showSystemToast('Syncing server project files to GitHub...');
      const result = await syncServerSnapshotToGitHub();
      if (!result.ok) {
        this.showSystemToast(`GitHub sync failed: ${String(result.reason || 'unknown').slice(0, 80)}`);
        return;
      }
      this.showSystemToast('GitHub sync complete.');
      return;
    }
  }

  openProjectBrowserFromTitle() {
    openProjectBrowser({
      mode: 'open',
      initialFolder: 'levels',
      title: 'Project Browser',
      onOpen: ({ folder, name, payload }) => {
        if (!payload?.data) return;
        if (folder === 'fonts') {
          void openFontEditor({name}).catch(error=>window.alert(error.message));
        } else if (folder === 'levels') {
          this.applyWorldData(payload.data);
          this.enterEditor();
          this.editor.currentDocumentRef = { folder: 'levels', name: name || 'Level' };
        } else if (folder === 'art') {
          this.enterPixelStudio();
          if (this.pixelStudio.shouldLoadArtAsAnimationDocument(payload.data)) {
            this.pixelStudio.loadAnimationArtDocument(payload.data);
          } else {
            this.world.pixelArt = this.pixelStudio.normalizeLoadedArtDocument(payload.data);
            this.pixelStudio.loadTileData({ skipRestore: true });
          }
          this.pixelStudio.currentDocumentRef = { folder: 'art', name: name || 'Art' };
        } else if (folder === 'music') {
          if(isAudioMusic(payload.data)){this.playProjectBrowserMusicPreview(name,payload.data);return;}
          this.enterMidiComposer();
          this.midiComposer.applyImportedSong(payload.data);
          this.midiComposer.currentDocumentRef = { folder: 'music', name: name || 'Song' };
        } else if (folder === 'actors') {
          this.enterActorEditor();
          this.actorEditor.currentDocumentRef = { folder: 'actors', name: name || 'Actor' };
          this.actorEditor.setActor(payload.data);
        } else if (folder === 'cutscenes') {
          this.enterCutsceneEditor();
          this.cutsceneEditor.applyDocument(payload.data, name || 'Cutscene');
          this.cutsceneEditor.currentDocumentRef = { folder: 'cutscenes', name: name || 'Cutscene' };
        }
      },
      onNew: (folder) => {
        if (folder === 'fonts') void openFontEditor().catch(error=>window.alert(error.message));
        if (folder === 'levels') this.enterEditor();
        if (folder === 'art') {
          this.enterPixelStudio();
          this.pixelStudio.newArtDocument();
        }
        if (folder === 'music') {
          this.enterMidiComposer();
          this.midiComposer.song = this.midiComposer.song || {};
          this.midiComposer.currentDocumentRef = null;
        }
        if (folder === 'actors') {
          this.enterActorEditor();
          this.actorEditor.newActor();
        }
        if (folder === 'cutscenes') {
          this.enterCutsceneEditor();
          this.cutsceneEditor.newDocument();
        }
      },
      onExportZip: () => {
        this.showPrompt('TODO: ZIP export hook');
      }
    });
  }


  exitEditorToMainMenu(editorId = 'level') {
    if (editorId === 'pixel') {
      const toTitle = !['editor', 'actor-editor'].includes(this.pixelStudioReturnState);
      this.exitPixelStudio({ toTitle });
      return;
    }
    if (editorId === 'midi') {
      this.midiComposerReturnState = 'title';
      this.exitMidiComposer();
      return;
    }
    if (editorId === 'race' || editorId === 'car') {
      this.exitRaceEditor();
      return;
    }
    this.exitEditor({ toTitle: true });
  }

  showInlineConfirm(message) {
    const text = String(message ?? 'Are you sure?');
    if (typeof document === 'undefined') {
      this.showSystemToast?.(text);
      return Promise.resolve(true);
    }
    return openConfirmOverlay({
      title: 'Unsaved Changes',
      message: text,
      confirmText: 'Continue',
      cancelText: 'Cancel',
      danger: true,
      maxWidth: 560
    });
  }

  resetAllContent() {
    const blank = this.buildBlankWorldData();
    this.applyWorldData(blank);
    this.editor.clearAutosave();
    this.editor.syncPreviewMinimap();
    this.showSystemToast('All graphics, music, and levels reset.');
  }

  startGoldenPath() {
    this.resetRun();
    this.transitionTo('playing');
    this.simulationActive = true;
    this.goldenPath.start(this);
    this.testResults.golden = 'running';
    this.testDashboard.setResults({ golden: 'running' });
    this.audio.ui();
    this.triggerMenuFlash();
  }

  startEndlessMode() {
    if (!this.endlessData) return;
    this.gameMode = 'endless';
    this.applyWorldData(this.endlessData);
    this.resetRun();
    this.transitionTo('playing');
    this.simulationActive = false;
    this.runPlayabilityCheck();
    this.startSpawnPause();
  }

  updateEndlessMode(dt) {
    if (!this.endlessState.active) return;
    this.endlessState.timer = Math.max(0, this.endlessState.timer - dt);
    if (this.endlessState.timer > 0) return;
    this.endlessState.wave += 1;
    const wave = this.endlessState.wave;
    const spawnCount = Math.min(4 + Math.floor(wave * 1.2), 24);
    this.spawnRules.globalMax = Math.min(18 + wave * 2, 60);
    this.spawnRules.perRegion = this.spawnRules.globalMax;
    this.spawnRules.cooldown = Math.max(0.4, 1.1 - wave * 0.05);
    this.endlessState.timer = Math.max(2.2, 6 - wave * 0.12);
    for (let i = 0; i < spawnCount; i += 1) {
      const activeEnemies = this.enemies.filter((enemy) => !enemy.dead);
      if (activeEnemies.length >= this.spawnRules.globalMax) {
        break;
      }
      this.spawnEndlessEnemy(wave);
    }
  }

  spawnEndlessEnemy(wave) {
    const pool = ['skitter'];
    if (wave >= 2) pool.push('spitter');
    if (wave >= 4) pool.push('slicer');
    if (wave >= 6) pool.push('bulwark');
    if (wave >= 6) pool.push('bouncer');
    if (wave >= 6) pool.push('pouncer');
    if (wave >= 7) pool.push('coward');
    if (wave >= 8) pool.push('hivenode');
    if (wave >= 9) pool.push('ranger');
    if (wave >= 10) pool.push('floater', 'drifter', 'bobber');
    if (wave >= 11) pool.push('harrier');
    if (wave >= 12) pool.push('sentinel');
    const type = pool[Math.floor(Math.random() * pool.length)];
    const spawn = this.getEndlessSpawnPoint();
    this.spawnEnemyByType(type, spawn.x, spawn.y);
  }

  spawnEnemyByType(type, worldX, worldY, options = {}) {
    if(this.world?.data?.frozenCoreCampaign?.version===1&&['husk','husk-fast'].includes(type)){
      type='custom:'+type;options={...options,preferRuntimeDefinition:true};
    }
    if(String(type).startsWith('creature-prototype:')||String(type).startsWith('creature:')){
      const legacy=String(type).startsWith('creature-prototype:');
      if(legacy&&!this.world?.data?.creatureLab?.enabled)return null;
      const id=String(type).slice(legacy?'creature-prototype:'.length:'creature:'.length);
      const encounterConfig=creatureLevelConfig(this.world?.data);
      if(!creatureDefinition(id))return null;
      this.creatureEncounterStates ||= new Map();
      const key=options.encounterKey||`${type}:${worldX},${worldY}`;
      const existing=this.enemies.find(e=>e.creatureEncounterKey===key);if(existing)return existing;
      const enemy=new CreatureEntity(id,worldX,worldY,{harmless:options.harmless===true||encounterConfig.encounters?.some(e=>e.creature===id&&e.harmless===true&&(e.x+.5)*this.world.tileSize===worldX&&(e.y+.5)*this.world.tileSize===worldY),ceilingPath:encounterConfig.ceilingPaths?.find(p=>worldX>=p.minX&&worldX<=p.maxX),saved:this.creatureEncounterStates.get(key),onStateChange:state=>this.creatureEncounterStates.set(key,state)});
      if(id==='unfinished')enemy.priorObservations=unfinishedPriorObservations(this,key);
      if(id==='conduit')bindConduitDuct(enemy,encounterConfig.ductPaths?.find(p=>Math.abs(p.startX-worldX)<16));
      validateRestoredCreaturePlacement(this.world,this.abilities,enemy,worldX,worldY);
      enemy.type=String(type);enemy.creatureEncounterKey=key;enemy.creatureProgressScope=typeof this.world.data.creatureProgressScope==='string'?this.world.data.creatureProgressScope.trim().slice(0,128):'';this.enemies.push(enemy);if(enemy.creatureState.harmless)enemy.persist();
      if(id==='residual'){const anchor=new CreatureAnchor(enemy);placeCreatureAnchor(this.world,this.abilities,anchor);this.enemies.push(anchor);}
      return enemy;
    }
    if (type === FRIENDLY_COMPANION_TYPE) {
      return this.spawnFriendlyCompanion(worldX, worldY, options);
    }
    if (String(type || '').startsWith('custom:')) {
      const actorId = String(type).slice('custom:'.length);
      const runtimeDefinition = this.getRuntimeActorDefinition(actorId);
      let definition = options.preferRuntimeDefinition
        ? (runtimeDefinition || loadActorDefinitionById(actorId, { refresh: true }))
        : (loadActorDefinitionById(actorId, { refresh: true }) || runtimeDefinition);
      if (definition) {
        this.registerRuntimeActorDefinition(definition);
      }
      if (!definition) {
        definition = ensureActorDefinition(createDefaultActor(actorId));
        definition.gravity = false;
        this.registerRuntimeActorDefinition(definition);
        if (!this.missingRuntimeActorWarnings.has(actorId)) {
          this.missingRuntimeActorWarnings.add(actorId);
          this.showSystemToast?.(`Missing actor "${actorId}" in storage; spawned fallback actor.`);
        }
      }
      const actor = new ScriptedActor(worldX, worldY, definition, { type });
      this.enemies.push(actor);
      if (options.spawnLinkedParts !== false) {
        (definition.linkedParts || []).forEach((part) => {
          const runtimePartDef = this.getRuntimeActorDefinition(part.actorId);
          const partDef = options.preferRuntimeDefinition
            ? (runtimePartDef || loadActorDefinitionById(part.actorId, { refresh: true }))
            : (loadActorDefinitionById(part.actorId, { refresh: true }) || runtimePartDef);
          if (!partDef) return;
          this.preloadRuntimeActorDefinition(partDef);
          const child = new ScriptedActor(worldX + Number(part.offsetX || 0), worldY + Number(part.offsetY || 0), partDef, { type: `custom:${partDef.id}` });
          child.noLootDrops = true;
          actor.linkedChildren.push(child);
          this.enemies.push(child);
        });
      }
      return actor;
    }
    switch (type) {
      case 'practice':
        this.enemies.push(new PracticeDrone(worldX, worldY));
        break;
      case 'skitter':
        this.enemies.push(new Skitter(worldX, worldY));
        break;
      case 'hanging-cable':
        this.enemies.push(new HangingCable(worldX, worldY));
        break;
      case 'spitter':
        this.enemies.push(new Spitter(worldX, worldY));
        break;
      case 'bulwark':
        this.enemies.push(new Bulwark(worldX, worldY));
        break;
      case 'floater':
        this.enemies.push(new Floater(worldX, worldY));
        break;
      case 'slicer':
        this.enemies.push(new Slicer(worldX, worldY));
        break;
      case 'hivenode':
        this.enemies.push(new HiveNode(worldX, worldY));
        break;
      case 'sentinel':
        this.enemies.push(new SentinelElite(worldX, worldY));
        break;
      case 'drifter':
        this.enemies.push(new Drifter(worldX, worldY));
        break;
      case 'bobber':
        this.enemies.push(new Bobber(worldX, worldY));
        break;
      case 'harrier':
        this.enemies.push(new Harrier(worldX, worldY));
        break;
      case 'bouncer':
        this.enemies.push(new Bouncer(worldX, worldY));
        break;
      case 'coward':
        this.enemies.push(new Coward(worldX, worldY));
        break;
      case 'ranger':
        this.enemies.push(new Ranger(worldX, worldY));
        break;
      case 'pouncer':
        this.enemies.push(new Pouncer(worldX, worldY));
        break;
      case 'sunderbehemoth':
        this.enemies.push(new SunderBehemoth(worldX, worldY));
        break;
      case 'riftram':
        this.enemies.push(new RiftRam(worldX, worldY));
        break;
      case 'broodtitan':
        this.enemies.push(new BroodTitan(worldX, worldY));
        break;
      case 'nullaegis':
        this.enemies.push(new NullAegis(worldX, worldY));
        break;
      case 'hexmatron':
        this.enemies.push(new HexMatron(worldX, worldY));
        break;
      case 'gravewarden':
        this.enemies.push(new GraveWarden(worldX, worldY));
        break;
      case 'obsidiancrown':
        this.enemies.push(new ObsidianCrown(worldX, worldY));
        break;
      case 'cataclysmcolossus':
        this.enemies.push(new CataclysmColossus(worldX, worldY));
        break;
      default:
        break;
    }
    return this.enemies[this.enemies.length - 1] || null;
  }

  spawnFriendlyCompanion(worldX, worldY, options = {}) {
    if (this.friendlyCompanion) {
      this.friendlyCompanion.x = worldX;
      this.friendlyCompanion.y = worldY;
      this.friendlyCompanion.vx = 0;
      this.friendlyCompanion.vy = 0;
      if (Object.hasOwn(options, 'modelRef')) this.friendlyCompanion.gameplayModelRef = options.modelRef || null;
      if (typeof options.assistEnabled === 'boolean') {
        this.friendlyCompanion.assistEnabled = options.assistEnabled;
      }
      return this.friendlyCompanion;
    }
    this.friendlyCompanion = new FriendlyCompanion(worldX, worldY);
    this.friendlyCompanion.gameplayModelRef = options.modelRef || null;
    if (typeof options.assistEnabled === 'boolean') {
      this.friendlyCompanion.assistEnabled = options.assistEnabled;
    }
    return this.friendlyCompanion;
  }

  removeFriendlyCompanion() {
    this.friendlyCompanion = null;
  }

  getEndlessSpawnPoint() {
    const tileSize = this.world.tileSize;
    const tries = 40;
    for (let i = 0; i < tries; i += 1) {
      const tx = 2 + Math.floor(Math.random() * (this.world.width - 4));
      const ty = 2 + Math.floor(Math.random() * (this.world.height - 6));
      if (this.world.isSolid(tx, ty, this.abilities)) continue;
      if (!this.world.isSolid(tx, ty + 1, this.abilities)) continue;
      const x = (tx + 0.5) * tileSize;
      const y = (ty + 0.5) * tileSize;
      if (Math.hypot(this.player.x - x, this.player.y - y) < 160) continue;
      return { x, y };
    }
    return {
      x: this.player.x + (Math.random() - 0.5) * 240,
      y: this.player.y - 80
    };
  }

  spawnEnemies({ allowStoryFallback = true } = {}) {
    this.friendlyCompanion = null;
    if (this.world.enemies && this.world.enemies.length > 0) {
      const companionSpawn = this.world.enemies.find((spawn) => spawn?.type === FRIENDLY_COMPANION_TYPE);
      if (companionSpawn) {
        const tileSize = this.world.tileSize;
        this.spawnFriendlyCompanion((companionSpawn.x + 0.5) * tileSize, (companionSpawn.y + 0.5) * tileSize, {modelRef: companionSpawn.modelRef});
      }
      cancelFinisher(this);
    this.enemies = [];
      this.boss = null;
      this.bossActive = false;
      const tileSize = this.world.tileSize;
      const tileX = Math.floor(this.player.x / tileSize);
      const tileY = Math.floor(this.player.y / tileSize);
      const roomIndex = this.world.roomAtTile(tileX, tileY);
      if (roomIndex !== null && roomIndex !== undefined) {
        this.activeRoomIndex = roomIndex;
        this.handleRoomEntry(roomIndex);
        this.refreshRoomAmbient(roomIndex);
      } else {
        this.world.enemies.forEach((spawn) => {
          if (!spawn || AMBIENT_SPAWN_TYPES.has(spawn.type)) return;
          const worldX = (spawn.x + 0.5) * tileSize;
          const worldY = (spawn.y + 0.5) * tileSize;
          if (spawn.type === 'finalboss') {
            if (!this.boss) {
              this.boss = new FinalBoss(worldX, worldY);
              this.bossActive = true;
            }
            return;
          }
          this.spawnEnemyByType(spawn.type, worldX, worldY, { spawnLinkedParts: true });
        });
      }
      return;
    }

    if (this.gameMode === 'endless' || !allowStoryFallback) {
      cancelFinisher(this);
    this.enemies = [];
      this.boss = null;
      this.bossActive = false;
      return;
    }

    this.enemies = [
      new PracticeDrone(32 * 40, 32 * 19),
      new Skitter(32 * 38, 32 * 19),
      new Skitter(32 * 60, 32 * 19),
      new Spitter(32 * 50, 32 * 19),
      new Bulwark(32 * 56, 32 * 19),
      new Floater(32 * 30, 32 * 9),
      new Drifter(32 * 26, 32 * 11),
      new Bobber(32 * 44, 32 * 11),
      new Harrier(32 * 48, 32 * 7),
      new Slicer(32 * 34, 32 * 19),
      new HiveNode(32 * 58, 32 * 19),
      new SentinelElite(32 * 52, 32 * 9),
      new Bouncer(32 * 46, 32 * 19),
      new Coward(32 * 42, 32 * 19),
      new Ranger(32 * 54, 32 * 19),
      new SunderBehemoth(32 * 20, 32 * 12),
      new RiftRam(32 * 10, 32 * 12),
      new BroodTitan(32 * 44, 32 * 13),
      new NullAegis(32 * 26, 32 * 7),
      new HexMatron(32 * 36, 32 * 7),
      new GraveWarden(32 * 18, 32 * 25),
      new ObsidianCrown(32 * 48, 32 * 25),
      new CataclysmColossus(32 * 32, 32 * 17)
    ];
    this.boss = new FinalBoss(32 * 58, 32 * 9);
    this.bossActive = false;
  }

  spawnTestEnemies() {
    this.enemies = [
      new PracticeDrone(32 * 8, 32 * 8),
      new Skitter(32 * 16, 32 * 8),
      new Spitter(32 * 20, 32 * 8),
      new Bulwark(32 * 24, 32 * 8),
      new Floater(32 * 14, 32 * 4),
      new Drifter(32 * 18, 32 * 4),
      new Bobber(32 * 22, 32 * 4),
      new Harrier(32 * 30, 32 * 4),
      new Slicer(32 * 28, 32 * 8),
      new HiveNode(32 * 22, 32 * 12),
      new SentinelElite(32 * 26, 32 * 4),
      new Bouncer(32 * 12, 32 * 8),
      new Coward(32 * 34, 32 * 8),
      new Ranger(32 * 38, 32 * 8),
      new SunderBehemoth(32 * 12, 32 * 18),
      new RiftRam(32 * 20, 32 * 18),
      new BroodTitan(32 * 28, 32 * 18),
      new NullAegis(32 * 36, 32 * 18),
      new HexMatron(32 * 44, 32 * 18),
      new GraveWarden(32 * 52, 32 * 18),
      new ObsidianCrown(32 * 20, 32 * 26),
      new CataclysmColossus(32 * 36, 32 * 26)
    ];
    this.boss = null;
  }

  _updateByState(dt) {
    if (this.radio) {
      this.radio.setVolume(musicMediaVolume(this.audio));
      const racing = this.state === 'race-editor' && this.raceEditor?.playtestSession?.running;
      const inLevel = ['playing', 'pause', 'dialog', 'shop'].includes(this.state);
      const enabled = Boolean(racing ? this.raceEditor.selectedRace?.radioEnabled !== false : inLevel && this.world?.radioEnabled !== false);
      this.radio.setContext(enabled, racing ? this.raceEditor.selectedRace?.radioStationIds : null);
      if (enabled && !this.radio.loading) void this.radio.load();
      this.raceRadio?.update(racing?this.raceEditor.playtestSession:null,{paused:this.raceEditor?.raceInput.paused,dt});
    }
    if (this.state === 'loading') {
      this.title.update(dt);
      return;
    }
    this.input.updateGamepad();
    this.gamepadConnected = this.input.isGamepadConnected();
    this.updateControlScheme();
    this.syncMobileControlsViewport();
    if (this.isEditorState(this.state)) {
      this.input.clearVirtual();
    } else {
      const activeWeaponId = this.getActiveWeapon()?.id;
      this.mobileControls.setFlameToggleEnabled(activeWeaponId === 'chainsaw');
      const mobileActions = this.mobileControls.getActions(this.state, this.player?.facing ?? 1);
      const gamepadActions = this.input.getGamepadActions();
      // A remains the menu confirmation button, but only jumps during gameplay.
      if (this.state === 'playing') gamepadActions.interact = false;
      const combinedActions = this.input.combineActions(mobileActions, gamepadActions);
      this.input.setVirtual(combinedActions);
    }
    cancelInterruptedCaitBoost(this);
    if(this.state==='playing'&&this.journey?.busy){this.input.flush();return;}
    this.clock += dt;
    this.worldTime += dt;
    // Contacts and rendering must sample the same current simulation pose.
    if (this.player) this.player.visualTime = this.worldTime;
    if (this.friendlyCompanion) this.friendlyCompanion.visualTime = this.worldTime;
    this.menuFlashTimer = Math.max(0, this.menuFlashTimer - dt);
    this.updateSystemPrompts(dt);
    this.playtestPauseLock = Math.max(0, this.playtestPauseLock - dt);

    if (this.input.wasPressed('editor')) {
      if (this.state === 'editor') {
        this.exitEditor({ playtest: false });
      } else if (this.state === 'pixel-editor') {
        this.exitPixelStudio();
      } else if (this.state === 'midi-editor') {
        this.exitMidiComposer();
      } else if (this.state === 'sfx-editor') {
        this.exitSfxEditor();
      } else if (this.state === 'cutscene-editor') {
        this.exitCutsceneEditor();
      } else if (this.state === 'menu-player') {
        this.menuPlayer.flow?.stop();
      } else if (this.state === 'shooter-player') {
        this.shooterPlayer.cancel();
      } else if (this.state === 'shooter-editor') {
        this.shooterEditor.cancel();
      } else if (this.state === 'spaceship-editor') {
        this.spaceshipEditor.cancel();
      } else if (this.state === 'item-editor') {
        this.itemEditor.exitToMainMenu();
      } else if (this.state === 'radio-editor') {
        this.radioEditor.exitToMainMenu();
      } else if (this.state === 'menu-editor') {
        this.exitMenuEditor();
      } else if (this.state === 'model-editor') {
        this.exitModelEditor();
      } else if (this.state === 'tire-editor') {
        this.exitTireEditor();
      } else if (this.state === 'race-editor' || this.state === 'car-editor') {
        this.exitRaceEditor();
      } else if (this.playtestActive && this.state === 'playing') {
        this.returnToEditorFromPlaytest();
      } else {
        this.enterEditor();
      }
      this.input.flush();
      return;
    }

    if (this.state === 'editor') {
      this.editor.update(this.input, dt);
      this.input.flush();
      return;
    }

    if (this.state === 'pixel-editor') {
      if (this.input.wasPressed('cancel')) {
        this.exitPixelStudio();
        this.input.flush();
        return;
      }
      this.pixelStudio.update(this.input, dt);
      this.input.flush();
      return;
    }

    if (this.state === 'midi-editor') {
      if (this.input.wasPressed('cancel')) {
        if (this.midiComposer?.isModalOpen?.()) {
          this.midiComposer.closeModal();
          this.input.flush();
          return;
        }
        this.exitMidiComposer();
        this.input.flush();
        return;
      }
      this.midiComposer.update(this.input, dt);
      this.input.flush();
      return;
    }

    if (this.state === 'sfx-editor') {
      if (this.input.wasPressed('cancel')) {
        this.exitSfxEditor();
        this.input.flush();
        return;
      }
      this.sfxEditor.update(this.input, dt);
      this.input.flush();
      return;
    }

    if (this.state === 'actor-editor') {
      if (this.input.wasPressed('cancel')) {
        this.actorEditor.exitToMenu();
        this.input.flush();
        return;
      }
      this.actorEditor.update(this.input, dt);
      this.input.flush();
      return;
    }

    if (this.state === 'cutscene-editor') {
      if (this.input.wasPressed('cancel')) {
        this.exitCutsceneEditor();
        this.input.flush();
        return;
      }
      this.cutsceneEditor.update(this.input, dt);
      this.updateActiveMusicPlayers(dt);
      this.input.flush();
      return;
    }

    if (this.state === 'shooter-player') {this.shooterPlayer.update(this.input, dt);this.input.flush();return;}
    if (this.state === 'shooter-editor') {
      this.shooterEditor.update(this.input, dt);this.input.flush();return;
    }

    if (this.state === 'spaceship-editor') {
      this.spaceshipEditor.update(this.input, dt);this.input.flush();return;
    }

    if (this.state === 'item-editor') {
      this.itemEditor.update(this.input, dt);
      this.input.flush();
      return;
    }

    if (this.state === 'radio-editor') {
      this.radioEditor.update(this.input, dt);this.input.flush();return;
    }
    if (this.state === 'menu-editor' || this.state === 'menu-player') {
      const target = this.state === 'menu-editor' ? this.menuEditor : this.menuPlayer;
      target.update(this.input, dt);
      if (!(this.state === 'menu-player' && target.paused)) this.updateActiveMusicPlayers(dt);
      this.input.flush();
      return;
    }

    if (this.state === 'race-editor' || this.state === 'car-editor' || this.state === 'doodad-editor' || this.state === 'tire-editor' || this.state === 'model-editor') {
      // Menu audio must finish fading even while race preparation holds simulation.
      this.updateActiveMusicPlayers(dt);
      if (this.state !== 'model-editor' && this.input.wasPressed('cancel')) {
        if (this.state === 'model-editor') this.exitModelEditor();
        else if (this.state === 'tire-editor') this.exitTireEditor();
        else if (this.state === 'doodad-editor') this.exitDoodadEditor();
        else this.exitRaceEditor();
        this.input.flush();
        return;
      }
      const target = this.state === 'race-editor'
        ? this.raceEditor
        : this.state === 'car-editor'
          ? this.carEditor
          : this.state === 'tire-editor' ? this.tireEditor : this.state === 'model-editor' ? this.modelEditor : this.doodadEditor;
      target.update(this.input, dt);
      this.input.flush();
      return;
    }

    if (this.state === 'robtersession') {
      if (this.input.wasGamepadPressed('cancel') && this.robterSessionReturnContext?.recordModeActive) {
        this.robterSession.enter();
        this.robterSessionAutoReturn = false;
        this.robterSessionReturnState = 'title';
        this.enterMidiComposer();
        this.midiComposerReturnState = 'title';
        this.applyRobterSessionReturnContext();
        this.input.flush();
        return;
      }
      this.robterSession.update(dt);
      if (this.robterSessionAutoReturn && this.robterSession.state === 'results') {
        this.robterSessionAutoReturn = false;
        this.robterSession.enter();
        const returnState = this.robterSessionReturnState || 'title';
        this.robterSessionReturnState = 'title';
        if (returnState === 'midi-editor') {
          this.enterMidiComposer();
          this.midiComposerReturnState = 'title';
          this.applyRobterSessionReturnContext();
        } else {
          this.robterSessionReturnContext = null;
          this.transitionTo(returnState);
        }
        this.input.flush();
        return;
      }
      if (this.robterSession.state === 'exit') {
        this.robterSession.enter();
        this.robterSessionAutoReturn = false;
        const returnState = this.robterSessionReturnState || 'title';
        this.robterSessionReturnState = 'title';
        if (returnState === 'midi-editor') {
          this.enterMidiComposer();
          this.midiComposerReturnState = 'title';
          this.applyRobterSessionReturnContext();
        } else {
          this.robterSessionReturnContext = null;
          this.transitionTo(returnState);
        }
      }
      this.input.flush();
      return;
    }

    if (this.state === 'pixel-preview') {
      if (this.input.wasPressed('attack') || this.input.wasPressed('jump') || this.input.wasPressed('interact')) {
        this.exitPixelPreview();
        this.input.flush();
        return;
      }
      this.input.flush();
      return;
    }

    if (this.state === 'playing' && this.cutscenePlayer?.active) {
      this.cutscenePlayer.handleInput(this.input,dt,{skipHeld:this.mobileControls?.isHeld('jump')});
      this.cutscenePlayer.update(dt);
      this.updateActiveMusicPlayers(dt);
      this.input.flush();
      return;
    }

    if (
      this.playtestActive
      && this.state === 'playing'
      && this.input.wasPressed('pause')
      && this.playtestPauseLock <= 0
      && !this.isMobile
    ) {
      this.returnToEditorFromPlaytest();
      this.input.flush();
      return;
    }

    if (this.input.wasPressed('pause') && this.state === 'playing') {
      this.transitionTo('pause');
      this.minimapSelected = false;
      this.pauseExitConfirmOpen = false;
      resetMenuRepeatState(this.pauseMenuRepeatState);
      this.audio.menu();
      this.recordFeedback('menu navigate', 'audio');
      this.recordFeedback('menu navigate', 'visual');
    } else if (this.input.wasPressed('pause') && this.state === 'pause') {
      this.transitionTo('playing');
      this.minimapSelected = false;
      this.pauseExitConfirmOpen = false;
      resetMenuRepeatState(this.pauseMenuRepeatState);
      this.audio.menu();
      this.recordFeedback('menu navigate', 'audio');
      this.recordFeedback('menu navigate', 'visual');
      this.input.flush();
      return;
    }
    const cancelPressed = this.input.wasPressed('cancel') || this.input.wasGamepadPressed('dash');
    if (cancelPressed && this.state === 'pause') {
      if (this.pauseExitConfirmOpen) {
        this.pauseExitConfirmOpen = false;
        this.pauseMenu.resetConfirm?.();
        resetMenuRepeatState(this.pauseMenuRepeatState);
      } else if (this.pauseMenu.radioOpen) {
        if(this.pauseMenu.radioMenu.page !== 'main')this.pauseMenu.radioMenu.page='main';else this.pauseMenu.radioOpen=false;
        this.pauseMenu.selection=0;
      } else if(this.pauseMenu.inventoryOpen){
        if(this.pauseMenu.inventoryMenu?.page==='radio')this.pauseMenu.inventoryMenu.page='items';else this.pauseMenu.inventoryOpen=false;this.pauseMenu.selection=0;
      } else if (this.minimapSelected) {
        this.minimapSelected = false;
        resetMenuRepeatState(this.pauseMenuRepeatState);
      } else {
        this.transitionTo('playing');
        resetMenuRepeatState(this.pauseMenuRepeatState);
      }
      this.audio.menu();
      this.recordFeedback('menu navigate', 'audio');
      this.recordFeedback('menu navigate', 'visual');
      this.input.flush();
      return;
    }
    if (cancelPressed && ['dialog', 'shop'].includes(this.state)) {
      this.transitionTo('playing');
      this.minimapSelected = false;
      this.audio.menu();
      this.recordFeedback('menu navigate', 'audio');
      this.recordFeedback('menu navigate', 'visual');
      this.input.flush();
      return;
    }

    if (this.state !== 'playing') {
      this.setRevAudio(false);
    }

    if (this.state === 'prompt') {
      if (this.input.wasPressed('interact') || this.input.wasPressed('cancel')) {
        if (this.modalPrompt) {
          this.modalPrompt.dismiss();
        }
        this.transitionTo(this.promptReturnState || 'playing');
        this.audio.ui();
        this.recordFeedback('menu navigate', 'audio');
        this.recordFeedback('menu navigate', 'visual');
      }
      this.input.flush();
      return;
    }

    if (this.state === 'title') {
      this.title.update(dt);
      if (this.input.wasPressed('test') && !this.testDashboard.visible) {
        this.openTestDashboard();
        this.input.flush();
        return;
      }
      if (this.testDashboard.visible) {
        this.handleTestDashboard();
        this.input.flush();
        return;
      }
      if (this.title.screen === 'intro') {
        if (
          this.input.wasPressed('interact')
          || this.input.wasPressed('attack')
          || this.input.wasPressed('jump')
          || (this.gamepadConnected && this.input.wasPressed('pause'))
        ) {
          this.title.setScreen('main');
          this.audio.ui();
          this.recordFeedback('menu navigate', 'audio');
          this.recordFeedback('menu navigate', 'visual');
        }
        this.input.flush();
        return;
      }
      if (this.input.wasPressed('up') || this.input.wasGamepadPressed('dpadUp')) {
        this.title.moveSelection(-1);
        this.audio.menu();
        this.recordFeedback('menu navigate', 'audio');
        this.recordFeedback('menu navigate', 'visual');
      }
      if (this.input.wasPressed('down') || this.input.wasGamepadPressed('dpadDown')) {
        this.title.moveSelection(1);
        this.audio.menu();
        this.recordFeedback('menu navigate', 'audio');
        this.recordFeedback('menu navigate', 'visual');
      }
      if (this.input.wasPressed('interact') || this.input.wasPressed('attack') || this.input.wasPressed('jump')) {
        const action = this.title.getSelectedAction();
        this.handleTitleMenuAction(action);
        this.audio.ui();
        this.recordFeedback('menu navigate', 'audio');
        this.recordFeedback('menu navigate', 'visual');
      }
      if (this.input.wasPressed('endless')) {
        this.startEndlessMode();
        this.audio.ui();
        this.recordFeedback('menu navigate', 'audio');
        this.recordFeedback('menu navigate', 'visual');
      }
      this.input.flush();
      return;
    }

    if (this.state === 'dialog') {
      if (this.input.wasPressed('interact') || this.input.wasPressed('attack') || this.input.wasPressed('jump')) {
        const finished = this.dialog.next();
        if (finished) {
          this.transitionTo('playing');
          this.simulationActive = false;
          this.runPlayabilityCheck();
          this.startSpawnPause();
        }
        this.audio.ui();
        this.recordFeedback('menu navigate', 'audio');
        this.recordFeedback('menu navigate', 'visual');
      }
      this.input.flush();
      return;
    }

    if (this.state === 'shop') {
      const leftPressed = this.input.wasPressed('left') || this.input.wasGamepadPressed('dpadLeft');
      const rightPressed = this.input.wasPressed('right') || this.input.wasGamepadPressed('dpadRight');
      const upPressed = this.input.wasPressed('up') || this.input.wasGamepadPressed('dpadUp');
      const downPressed = this.input.wasPressed('down') || this.input.wasGamepadPressed('dpadDown');
      if (leftPressed) this.shopUI.move(-1);
      if (rightPressed) this.shopUI.move(1);
      if (upPressed) this.shopUI.move(-1);
      if (downPressed) this.shopUI.move(1);
      if (leftPressed || rightPressed || upPressed || downPressed) {
        this.audio.menu();
        this.recordFeedback('menu navigate', 'audio');
        this.recordFeedback('menu navigate', 'visual');
        this.triggerMenuFlash();
      }
      if (this.input.wasPressed('interact') || this.input.wasPressed('attack') || this.input.wasPressed('jump')) {
        if (this.player.loot > 0 && this.shopUI.selection === this.shopUI.upgrades.length) {
          this.player.credits += this.player.loot * 5;
          this.player.loot = 0;
        } else {
          const upgrade = this.shopUI.current();
          if (upgrade && !this.player.equippedUpgrades.some((item) => item.id === upgrade.id)) {
            if (this.player.credits >= upgrade.cost && this.player.equippedUpgrades.length < this.player.upgradeSlots) {
              this.player.credits -= upgrade.cost;
              this.player.equippedUpgrades.push(upgrade);
              if (upgrade.tags?.includes('slot')) {
                this.player.upgradeSlots = Math.min(4, this.player.upgradeSlots + 1);
              }
              this.player.applyUpgrades(this.player.equippedUpgrades);
            }
          } else if (upgrade) {
            this.player.equippedUpgrades = this.player.equippedUpgrades.filter((item) => item.id !== upgrade.id);
            this.player.applyUpgrades(this.player.equippedUpgrades);
          }
        }
        this.audio.interact();
        this.recordFeedback('menu navigate', 'audio');
        this.recordFeedback('menu navigate', 'visual');
      }
      if (this.input.wasPressed('pause')) {
        this.transitionTo('playing');
      }
      this.input.flush();
      return;
    }

    if (this.state === 'pause') {
      const menuDirection = this.getPauseMenuRepeatDirection(dt);
      if (this.minimapSelected) {
        const leftPressed = menuDirection === 'left';
        const rightPressed = menuDirection === 'right';
        const confirmPressed = this.input.wasPressed('attack') || this.input.wasPressed('jump') || this.input.wasPressed('interact');
        if (leftPressed || rightPressed) {
          this.minimapActionSelection = this.minimapActionSelection === 0 ? 1 : 0;
          this.audio.menu();
          this.recordFeedback('menu navigate', 'audio');
          this.recordFeedback('menu navigate', 'visual');
        }
        if (confirmPressed) {
          if (this.minimapActionSelection === 0) {
            this.minimapSelected = false;
            resetMenuRepeatState(this.pauseMenuRepeatState);
          } else {
            this.transitionTo('title');
            this.minimapSelected = false;
            resetMenuRepeatState(this.pauseMenuRepeatState);
          }
          this.audio.menu();
          this.recordFeedback('menu navigate', 'audio');
          this.recordFeedback('menu navigate', 'visual');
          this.input.flush();
          return;
        }
        this.updateMinimapPan(dt);
      } else {
        const upPressed = menuDirection === 'up';
        const downPressed = menuDirection === 'down';
        const leftPressed = menuDirection === 'left';
        const rightPressed = menuDirection === 'right';
        const confirmPressed = this.input.wasPressed('attack') || this.input.wasPressed('jump') || this.input.wasPressed('interact');
        if (this.pauseExitConfirmOpen) {
          if (leftPressed || upPressed) this.pauseMenu.moveConfirm(-1);
          if (rightPressed || downPressed) this.pauseMenu.moveConfirm(1);
          if (confirmPressed) {
            const choice = this.pauseMenu.confirmExitChoice();
            if (choice === 'yes') {
              this.pauseExitConfirmOpen = false;
              this.transitionTo('title');
              this.minimapSelected = false;
              resetMenuRepeatState(this.pauseMenuRepeatState);
            } else {
              this.pauseExitConfirmOpen = false;
              resetMenuRepeatState(this.pauseMenuRepeatState);
            }
          }
        } else {
          if (upPressed) this.pauseMenu.move(-1);
          if (downPressed) this.pauseMenu.move(1);
          if (leftPressed) this.pauseMenu.move(-1);
          if (rightPressed) this.pauseMenu.move(1);
          if (confirmPressed) {
            const action = this.pauseMenu.confirm();
            if (action === 'resume') {
              this.transitionTo('playing');
              this.minimapSelected = false;
              resetMenuRepeatState(this.pauseMenuRepeatState);
            } else if (action === 'exit') {
              this.pauseExitConfirmOpen = true;
              this.pauseMenu.resetConfirm?.();
              resetMenuRepeatState(this.pauseMenuRepeatState);
            }
          }
        }
        if (upPressed || downPressed || leftPressed || rightPressed || confirmPressed) {
          this.audio.menu();
          this.recordFeedback('menu navigate', 'audio');
          this.recordFeedback('menu navigate', 'visual');
          this.triggerMenuFlash();
        }
      }
      this.input.flush();
      return;
    }

    if (this.updateTriggerTextOverlay(dt)) {
      return;
    }

    this.testHarness.update(this.input, this);
    const debugSlow = this.testHarness.active && this.testHarness.slowMotion;
    const timeScale = this.slowTimer > 0 ? 0.25 : debugSlow ? 0.5 : 1;
    this.slowTimer = Math.max(0, this.slowTimer - dt);
    this.damageFlashTimer = Math.max(0, this.damageFlashTimer - dt * timeScale);
    this.ignitirFlashTimer = Math.max(0, this.ignitirFlashTimer - dt * timeScale);
    this.doorCooldown = Math.max(0, this.doorCooldown - dt * timeScale);
    this.updateDoorVisualStates(dt * timeScale);
    if (this.spawnPauseTimer > 0) {
      this.spawnPauseTimer = Math.max(0, this.spawnPauseTimer - dt);
      this.updateEffects(dt);
      this.setRevAudio(false);
      this.input.flush();
      return;
    }
    if (this.pickupPauseTimer > 0) {
      this.pickupPauseTimer = Math.max(0, this.pickupPauseTimer - dt);
      this.updateEffects(dt);
      this.setRevAudio(false);
      this.input.flush();
      return;
    }
    if (this.doorTransition) {
      advanceDoorPassageFrame(this,dt,timeScale);
      return;
    }
    const handled = this.handleContextInteract();
    if (this.state === 'shop') {
      this.input.flush();
      return;
    }
    tickFinisher(this,dt*timeScale);
    tickLabDoors(this.world,this.player,dt*timeScale);
    tickCombatTestArena(this,dt*timeScale);
    this.updateSpawnCooldowns(dt * timeScale);
    this.updateEndlessMode(dt * timeScale);
    this.attackTapTimer = Math.max(0, this.attackTapTimer - dt * timeScale);
    this.updateWeaponSelection(this.input);
    this.ensureActiveWeaponAvailable();
    const usingIgnitir = this.getActiveWeapon()?.id === 'ignitir';
    const usingFlamethrower = this.getActiveWeapon()?.id === 'flamethrower';
    tickMechanicalCut(this.player,this.enemies,{jump:this.input.isDown('jump'),chainsawEquipped:this.getActiveWeapon()?.id==='chainsaw',moveX:(this.input.isDown('right')?1:0)-(this.input.isDown('left')?1:0),active:this.getActiveWeapon()?.id==='chainsaw'&&this.input.isDown('attack'),down:this.input.isDown('down'),up:this.input.isDown('up'),heldSeconds:this.attackHoldTimer,dt:dt*timeScale});
    this.updateIgnitirCharge(dt * timeScale);
    this.updateIgnitirSequence(dt * timeScale);
    if (this.input.wasPressed('attack')&&(!this.frozenCore||(!this.frozenCore.acting&&!this.frozenCore.endingActive&&this.frozenCore.saw))) {
      this.attackHoldTimer = 0;
      this.attackHoldDamageTimer = 0;
      this.lastAttackFromGamepad = this.gamepadConnected && this.input.wasGamepadPressed('attack');
      this.attackPressConsumed = false;
      if (!usingIgnitir && !usingFlamethrower && !this.sawAnchor.active && this.tryObstacleInteraction('attack')) {
        this.attackPressConsumed = true;
      }
    }
    if (this.input.isDown('attack')&&(!this.frozenCore||(!this.frozenCore.acting&&!this.frozenCore.endingActive&&this.frozenCore.saw))) {
      this.attackHoldTimer += dt * timeScale;
      if (!usingIgnitir && !usingFlamethrower && !this.sawAnchor.active && this.attackHoldTimer >= this.attackHoldThreshold) {
        this.attackHoldDamageTimer = Math.max(0, this.attackHoldDamageTimer - dt * timeScale);
        if (this.attackHoldDamageTimer <= 0) {
          this.handleAttack({ allowDash: false });
          this.attackPressConsumed = true;
          this.attackHoldDamageTimer = 0.18;
        }
      }
    }
    if (!this.abilities.flame) {
      this.player.flameMode = false;
    } else if (this.input.wasPressed('flame')) {
      this.player.flameMode = !this.player.flameMode;
      this.audio.weaponSwitch?.(this.player.flameMode?'flamethrower':'chainsaw');
    }
    if (!usingIgnitir && this.input.wasPressed('throw')) {
      this.handleThrow();
    }

    if (this.ignitirSequence) {
      this.applyIgnitirPlayerImpulse();
    }
    tickCreatureReaction(this.player,dt*timeScale);
    tickPlayerSensory(this.player,dt*timeScale);
    tickCreatureRestraint(this.player,dt*timeScale,this.input,{ownerPresent:!this.player.creatureRestraint||this.enemies.includes(this.player.creatureRestraint.owner),playerPositionClear:(x,y)=>!this.isPlayerBlockedAt(x,y,{ignoreOneWay:true})});
    const prevPlayer = { x: this.player.x, y: this.player.y };
    this.previousPlayerPosition = prevPlayer;
    const prevCompanion = this.friendlyCompanion ? { x: this.friendlyCompanion.x, y: this.friendlyCompanion.y } : null;
    this.items?.runtime.update(dt);
    if(this.input.wasPressedCode?.('KeyU'))void this.items?.use();
    if(!this.combatFinisher&&!this.frozenCore?.acting&&!this.frozenCore?.endingActive)this.player.update(dt * timeScale * (this.player.itemSpeedMultiplier||1), this.input, this.world, this.abilities);
    updateLevelMixTapes(this);
    updateLevelItems(this);
    tickFrozenCore(this,dt*timeScale);
    if (this.friendlyCompanion&&!this.friendlyCompanion.stationed) {
      this.friendlyCompanion.update(dt * timeScale * (this.friendlyCompanion.itemSpeedMultiplier||1), this.world, this.abilities, {
        player: this.player,
        enemies: this.enemies,
        boss: this.boss,
        onAssistHit: (enemy) => {
          if(enemy.creatureState?.physical===false)return;
          this.audio.hit();
          spawnEnemyImpact(this,enemy);
        },
        onAssistKill: (enemy) => {
          if (!enemy.training) {
            this.spawnDeathDebris(enemy);
          }
          this.awardLoot(enemy);
        },
        elevatorPlatforms: this.elevatorPlatforms
      });
    }
    this.updateElevators(dt * timeScale, prevPlayer, prevCompanion);
    tickCaitBoost(this,dt*timeScale);
    const tileSize = this.world.tileSize;
    const tileX = Math.floor(this.player.x / tileSize);
    const tileY = Math.floor(this.player.y / tileSize);
    if (this.world.getTile(tileX, tileY) === 'D' && this.startDoorTransition(tileX, tileY, this.input)) {
      this.updateRoomCameraBounds();
      // The frozen-room passage captured its exact starting camera; ordinary
      // follow here would create a one-frame jump before the opening beat.
      if(!this.roomCameraPassage)this.camera.follow(this.player, dt, this.cameraBounds);
      this.minimap.update(this.player);
      this.input.flush();
      return;
    }
    this.updateMusicZones(dt * timeScale, tileX, tileY);
    this.updateWorldTriggers(tileX, tileY);
    this.player.sawDeployed = this.sawAnchor.active;
    this.updateSawAnchor(dt * timeScale, this.input);
    this.applyAnchorClimb(dt * timeScale);
    this.resolveBoxCollisions(prevPlayer);
    this.obstacleCooldown = Math.max(0, this.obstacleCooldown - dt * timeScale);
    this.noiseCooldown = Math.max(0, this.noiseCooldown - dt * timeScale);
    this.testHarness.applyCheats(this);
    this.handleMovementFeedback();

    if (this.player.dead) {
      this.player.updateDeath?.(dt, this.world, this.abilities);
      if (this.deathTimer <= 0) {
        this.startDeathSequence();
      }
      this.deathTimer = Math.max(0, this.deathTimer - dt);
      this.gameOverTimer = Math.max(0, this.gameOverTimer - dt);
      this.updateEffects(dt);
      if (this.deathTimer <= 0) {
        this.respawn();
        this.startSpawnPause();
      }
      this.setRevAudio(false);
      this.input.flush();
      return;
    }


    if (this.input.wasReleased('attack')&&(!this.frozenCore||(!this.frozenCore.acting&&!this.frozenCore.endingActive&&this.frozenCore.saw))) {
      const heldDuration = this.attackHoldTimer;
      this.attackHoldTimer = 0;
      if (this.attackPressConsumed) {
        this.attackPressConsumed = false;
      } else if (usingIgnitir) {
        if (heldDuration >= 0 && heldDuration <= this.attackHoldThreshold && this.ignitirReady) {
          this.fireIgnitir();
        } else if (heldDuration >= 0 && heldDuration <= this.attackHoldThreshold && !this.ignitirReady) {
          this.audio.ignitirDud();
          this.recordFeedback('ignitir dud', 'audio');
          this.spawnIgnitirSpark();
        }
      } else if (usingFlamethrower) {
        // Flamethrower pours while held; no tap action on release.
      } else if (heldDuration >= 0 && heldDuration <= this.attackHoldThreshold) {
        // A valid close-range execution takes priority over the optional anchor shot.
        const allowAnchorShot = !this.gamepadConnected || !this.lastAttackFromGamepad;
        if (this.sawAnchor.active) {
          this.startAnchorRetract(0.2);
        } else if (!this.tryNearbyFinisher() && !this.tryObstacleInteraction('attack')) {
          if (this.abilities.anchor && allowAnchorShot && !mechanicalCutTarget(this.player,this.enemies)) {
            this.handleAnchorShot();
          } else {
            this.handleAttack();
          }
        }
      }
    } else if (!this.input.isDown('attack')) {
      this.attackHoldTimer = 0;
      this.attackHoldDamageTimer = 0;
      this.attackPressConsumed = false;
    }
    if (this.sawAnchor.embedded && this.input.wasPressed('jump')) {
      this.startAnchorRetract(0.2);
    }
    if(this.combatFinisher){
      this.setRevAudio(true);
    } else if (!usingIgnitir && !usingFlamethrower) {
      const revHeld = this.isRevHeld(this.input)&&(!this.frozenCore||(!this.frozenCore.acting&&!this.frozenCore.endingActive&&this.frozenCore.saw));
      const anchorRevActive = this.sawAnchor.active && this.sawAnchor.embedded && revHeld;
      if (revHeld || anchorRevActive) {
        this.revCharge = Math.min(1, this.revCharge + dt * timeScale * 2.2);
      } else {
        this.revCharge = Math.max(0, this.revCharge - dt * timeScale * 1.6);
      }
      if (revHeld && this.player.canRev() && !this.sawAnchor.active) {
        this.handleRev();
        this.tryObstacleInteraction('rev');
        this.setRevAudio(true);
        this.recordFeedback('chainsaw rev', 'audio');
        this.recordFeedback('chainsaw rev', 'visual');
      } else if (anchorRevActive) {
        this.setRevAudio(true);
        this.recordFeedback('chainsaw rev', 'audio');
        this.recordFeedback('chainsaw rev', 'visual');
      } else {
        this.setRevAudio(false);
      }
    } else {
      this.setRevAudio(false);
    }

    this.updateFlamethrower(dt * timeScale, usingFlamethrower && !this.combatFinisher);

    // Keyboard Enter and other dedicated Interact inputs retain their normal timing.
    const interactPressed = !handled && this.input.wasPressed('interact');
    const interacted = interactPressed && this.tryNearbyInteraction();

    this.updateAmbientSystems(dt * timeScale);
    this.updateEnemies(dt * timeScale);
    tickCreatureHeavyImpact(this.player,dt*timeScale,this.input,{playerPositionClear:(x,y)=>this.isPlayerPositionClear(x,y)});
    followMechanicalSawBinding(this.player,dt*timeScale,{sawSegment:()=>getBuiltInActorMechanicalSawSegment(this.player),playerPositionClear:(x,y)=>this.isPlayerPositionClear(x,y)});
    this.applyIgnitirEnemyPull(dt * timeScale);
    this.updateProjectiles(dt * timeScale);
    this.updateBeams(dt * timeScale);
    this.updateHomingMissiles(dt * timeScale);
    this.updateDebris(dt * timeScale);
    this.updateEffects(dt * timeScale);
    this.updateLootDrops(dt * timeScale);
    this.updateHealthDrops(dt * timeScale);
    this.checkPlayerDamage();
    this.updateLowHealthWarning(dt * timeScale);
    this.checkPickups();
    const shopped = interactPressed && !interacted && this.checkShops();
    if (interactPressed && !interacted && !shopped) {
      this.audio.interact();
      this.spawnEffect('interact', this.player.x, this.player.y - 16);
      this.recordFeedback('interact', 'audio');
      this.recordFeedback('interact', 'visual');
    }
    this.updateObjective();
    this.updateBossState();
    this.consoleOverlay.update(dt * timeScale);
    this.playability.update(dt * timeScale, this);

    this.updateRoomCameraBounds();
    this.updateRoomRespawns(dt * timeScale);
    if (!this.followDoorCamera(dt)) this.camera.follow(this.player, dt, this.cameraBounds);
    this.minimap.update(this.player);

    if (this.shakeTimer > 0) {
      this.shakeTimer -= dt;
    }

    if (this.input.wasPressed('validator')) {
      this.runValidator(this.input.isShiftDown());
    }
    if (this.input.wasPressed('coverage')) {
      this.runRoomCoverageTest();
      this.roomCoverageTest.toggleOverlay();
    }
    if (this.input.wasPressed('encounter')) {
      this.runEncounterAuditTest();
    }
    if (this.input.wasPressed('legend')) {
      this.checklist.toggle();
    }
    if (this.input.wasPressed('debug')) {
      this.playability.toggle();
    }
    if (this.input.wasPressedCode('KeyB')) {
      this.loadObstacleTestRoom();
    }
    this.input.flush();
  }

  respawn() {
    this.player.dead = false;
    this.player.deathElapsed = 0;
    this.player.health = this.player.maxHealth;
    this.player.x = this.lastSave.x;
    this.player.y = this.lastSave.y;
    this.snapCameraToPlayer();
    this.player.credits = Math.max(0, this.player.credits - 10);
    this.player.loot = 0;
    this.player.oilLevel = 0;
    this.player.superCharge = 0;
    this.player.superReady = false;
    this.player.invulnTimer = 1;
    this.prevHealth = this.player.health;
    this.ignitirCharge = 0;
    this.ignitirReady = false;
    this.lowHealthAlarmTimer = 0;
    respawnFrozenCore(this);
    resetCaitBoost(this,{requireRelease:Boolean(this.input?.isDown('up'))});
  }

  startDeathSequence() {
    this.deathTimer = 1.1;
    this.gameOverTimer = 1.1;
    this.audio.hit();
    this.shakeTimer = Math.max(this.shakeTimer, 0.6);
    this.shakeMagnitude = Math.max(this.shakeMagnitude, 16);
  }

  startSpawnPause() {
    if (this.simulationActive) return;
    this.spawnPauseTimer = 0;
    this.player.invulnTimer = Math.max(this.player.invulnTimer, 0.75);
  }

  snapCameraToPlayer() {
    this.roomCameraPassage = null;
    this.updateRoomCameraBounds();
    const desiredX = this.player.x - this.camera.width / 2;
    const desiredY = this.player.y - this.camera.height / 2;
    if (this.cameraBounds) {
      const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
      this.camera.x = clamp(desiredX, this.cameraBounds.minX, this.cameraBounds.maxX);
      this.camera.y = clamp(desiredY, this.cameraBounds.minY, this.cameraBounds.maxY);
    } else {
      this.camera.x = desiredX;
      this.camera.y = desiredY;
    }
  }

  updateRoomCameraBounds() {
    const tileSize = this.world.tileSize;
    const tileX = Math.floor(this.player.x / tileSize);
    const tileY = Math.floor(this.player.y / tileSize);
    const currentTile = this.world.getTile(tileX, tileY);
    const roomIndex = this.world.roomAtTile(tileX, tileY);
    const previousRoom = this.activeRoomIndex;
    if (currentTile !== 'D' && roomIndex !== null) {
      this.activeRoomIndex = roomIndex;
    } else if (this.activeRoomIndex === null && roomIndex !== null) {
      this.activeRoomIndex = roomIndex;
    }

    if (previousRoom !== this.activeRoomIndex) {
      if (previousRoom !== null && previousRoom !== undefined) {
        this.roomExitTimes.set(previousRoom, this.clock);
        if (this.roomVisited.has(previousRoom) && this.hasMissingRoomEnemies(previousRoom)) {
          this.roomRespawnTimers.set(previousRoom, 4);
        }
      }
      if (this.activeRoomIndex !== null && this.activeRoomIndex !== undefined) {
        this.handleRoomEntry(this.activeRoomIndex);
        this.refreshRoomAmbient(this.activeRoomIndex);
      }
    }

    if (this.activeRoomIndex === null) {
      this.cameraBounds = null;
      this.refreshRoomAmbient(null);
      return;
    }
    this.cameraBounds = this.getRoomCameraBounds(this.activeRoomIndex);
    if (!this.cameraBounds) this.refreshRoomAmbient(null);
  }

  getRoomCameraBounds(roomIndex) {
    if (roomIndex == null) return null;
    const tileSize = this.world.tileSize;
    const room = this.world.getRoomBounds(roomIndex);
    if (!room) return null;
    const roomDoorTiles = this.getRoomDoorTiles(roomIndex);
    const leftDoor = roomDoorTiles.some(({ x }) => x < room.minX);
    const rightDoor = roomDoorTiles.some(({ x }) => x > room.maxX);
    const topDoor = roomDoorTiles.some(({ y }) => y < room.minY);
    const bottomDoor = roomDoorTiles.some(({ y }) => y > room.maxY);
    const leftPadding = Math.max(leftDoor ? tileSize : 0, tileSize);
    const rightPadding = Math.max(rightDoor ? tileSize : 0, tileSize);
    const topPadding = Math.max(topDoor ? tileSize : 0, tileSize);
    const bottomPadding = Math.max(bottomDoor ? tileSize : 0, tileSize);
    const worldRight = this.world.width * tileSize;
    const worldBottom = this.world.height * tileSize;
    const left = Math.max(0, room.minX * tileSize - leftPadding);
    const top = Math.max(0, room.minY * tileSize - topPadding);
    const right = Math.min(worldRight, (room.maxX + 1) * tileSize + rightPadding);
    const bottom = Math.min(worldBottom, (room.maxY + 1) * tileSize + bottomPadding);
    const roomWidth = right - left;
    const roomHeight = bottom - top;
    let minX = left;
    let maxX = right - this.camera.width;
    let minY = top;
    let maxY = bottom - this.camera.height;
    if (roomWidth <= this.camera.width) {
      const centerX = left + (roomWidth - this.camera.width) / 2;
      minX = centerX;
      maxX = centerX;
    }
    if (roomHeight <= this.camera.height) {
      const centerY = top + (roomHeight - this.camera.height) / 2;
      minY = centerY;
      maxY = centerY;
    }
    return { minX, maxX, minY, maxY };
  }

  hasMissingRoomEnemies(roomIndex) {
    const spawns = this.roomEnemySpawns.get(roomIndex) || [];
    if (!spawns.length) return false;
    const tileSize = this.world.tileSize;
    const activeKeys = new Set(this.enemies.filter((enemy) => !enemy.dead || enemy.destroyAfterDeath === false).map((enemy) => {
      const tx = Math.floor(enemy.x / tileSize);
      const ty = Math.floor(enemy.y / tileSize);
      return `${tx},${ty}`;
    }));
    const activeSpawnKeys=new Set(this.enemies.filter(enemy=>!enemy.dead||enemy.destroyAfterDeath===false).map(enemy=>enemy.roomSpawnKey).filter(Boolean));
    return spawns.some((spawn) => !this.permanentlyDeadRoomEnemyKeys.has(this.getRoomEnemySpawnKey(roomIndex, spawn)) && !activeSpawnKeys.has(this.getRoomEnemySpawnKey(roomIndex,spawn)) && !activeKeys.has(`${spawn.x},${spawn.y}`));
  }

  getRoomEnemySpawnKey(roomIndex, spawn) {
    return `${roomIndex}:${spawn?.x},${spawn?.y}:${spawn?.type || ''}`;
  }

  recordPermanentEnemyDeath(enemy) {
    if (!enemy || enemy._permanentDeathRecorded || enemy.respawnOnRoomEntry !== false || !enemy.roomSpawnKey) return;
    this.permanentlyDeadRoomEnemyKeys.add(enemy.roomSpawnKey);
    enemy._permanentDeathRecorded = true;
  }

  shouldKeepDeadEnemyVisible(enemy) {
    if (!enemy?.dead) return true;
    return enemy.deathTimer > 0 || enemy.destroyAfterDeath === false || enemy.isDeadCollidable?.();
  }

  handleRoomEntry(roomIndex) {
    if (this.roomVisited.has(roomIndex)) {
      return;
    }
    this.roomVisited.add(roomIndex);
    this.refreshRoomAmbient(roomIndex);
    this.respawnRoomEnemies(roomIndex);
    this.spawnRoomBosses(roomIndex);
  }

  updateRoomRespawns(dt) {
    if (!this.roomRespawnTimers.size) return;
    for (const [roomIndex, timer] of this.roomRespawnTimers.entries()) {
      if (this.activeRoomIndex === roomIndex) {
        continue;
      }
      const next = timer - dt;
      if (next > 0) {
        this.roomRespawnTimers.set(roomIndex, next);
        continue;
      }
      this.respawnRoomEnemies(roomIndex);
      this.roomRespawnTimers.delete(roomIndex);
    }
  }

  respawnRoomEnemies(roomIndex) {
    const spawns = this.roomEnemySpawns.get(roomIndex) || [];
    if (!spawns.length) return;
    const tileSize = this.world.tileSize;
    const activeKeys = new Set(this.enemies.filter((enemy) => !enemy.dead || enemy.destroyAfterDeath === false).map((enemy) => {
      const tx = Math.floor(enemy.x / tileSize);
      const ty = Math.floor(enemy.y / tileSize);
      return `${tx},${ty}`;
    }));
    spawns.forEach((spawn) => {
      if (this.permanentlyDeadRoomEnemyKeys.has(this.getRoomEnemySpawnKey(roomIndex, spawn))) return;
      if(this.enemies.some(enemy=>enemy.roomSpawnKey===this.getRoomEnemySpawnKey(roomIndex,spawn)&&(!enemy.dead||enemy.destroyAfterDeath===false)))return;
      const key = `${spawn.x},${spawn.y}`;
      if (activeKeys.has(key)) return;
      const worldX = (spawn.x + 0.5) * tileSize;
      const worldY = (spawn.y + 0.5) * tileSize;
      const enemy = this.spawnEnemyByType(spawn.type, worldX, worldY);
      if (enemy) {
        enemy.roomSpawnKey = this.getRoomEnemySpawnKey(roomIndex, spawn);
        enemy.respawnOnRoomEntry = this.world.data?.frozenCoreCampaign?.version === 1 && spawn.respawnOnRoomEntry === false
          ? false : enemy.respawnOnRoomEntry !== false;
      }
    });
  }

  spawnRoomBosses(roomIndex) {
    const spawns = this.roomBossSpawns.get(roomIndex) || [];
    if (!spawns.length) return;
    const tileSize = this.world.tileSize;
    const existingKeys = new Set(this.enemies.map((enemy) => {
      const tx = Math.floor(enemy.x / tileSize);
      const ty = Math.floor(enemy.y / tileSize);
      return `${tx},${ty}`;
    }));
    spawns.forEach((spawn) => {
      const key = `${spawn.x},${spawn.y}`;
      if (spawn.type === 'finalboss') {
        if (this.boss) return;
        this.boss = new FinalBoss((spawn.x + 0.5) * tileSize, (spawn.y + 0.5) * tileSize);
        this.bossActive = false;
        return;
      }
      if (existingKeys.has(key)) return;
      const worldX = (spawn.x + 0.5) * tileSize;
      const worldY = (spawn.y + 0.5) * tileSize;
      this.spawnEnemyByType(spawn.type, worldX, worldY);
    });
  }

  findDoorExit(tileX, tileY, primaryDir) {
    const directions = [
      primaryDir,
      { dx: 1, dy: 0 },
      { dx: -1, dy: 0 },
      { dx: 0, dy: 1 },
      { dx: 0, dy: -1 }
    ].filter((dir, index, self) => dir && self.findIndex((d) => d.dx === dir.dx && d.dy === dir.dy) === index);
    const maxSteps = Math.max(this.world.width, this.world.height);
    for (const dir of directions) {
      let x = tileX;
      let y = tileY;
      for (let step = 0; step < maxSteps; step += 1) {
        x += dir.dx;
        y += dir.dy;
        if (x < 0 || y < 0 || x >= this.world.width || y >= this.world.height) break;
        const tile = this.world.getTile(x, y);
        if (tile === 'D') continue;
        if (!this.world.isSolid(x, y, this.abilities)) {
          return { x, y };
        }
        break;
      }
    }
    return null;
  }

  startDoorTransition(tileX, tileY, input) {
    if (this.doorTransition || this.doorCooldown > 0) return false;
    if (this.world.isDoorLocked(tileX, tileY)) return false;
    const inputH = (input.isDown('right') ? 1 : 0) - (input.isDown('left') ? 1 : 0);
    const inputV = (input.isDown('down') ? 1 : 0) - (input.isDown('up') ? 1 : 0);
    let primaryDir = { dx: 0, dy: 0 };
    if (Math.abs(this.player.vx) > Math.abs(this.player.vy) && Math.abs(this.player.vx) > 5) {
      primaryDir = { dx: Math.sign(this.player.vx), dy: 0 };
    } else if (Math.abs(this.player.vy) > 5) {
      primaryDir = { dx: 0, dy: Math.sign(this.player.vy) };
    } else if (inputH !== 0) {
      primaryDir = { dx: inputH, dy: 0 };
    } else if (inputV !== 0) {
      primaryDir = { dx: 0, dy: inputV };
    }
    if (primaryDir.dx === 0 && primaryDir.dy === 0) {
      primaryDir = null;
    }
    const nativePassage=this.frozenCore?findFrozenDoorPassage(this.world,this.player,this.getDoorClusterAtTile(tileX,tileY),{x:tileX,y:tileY},primaryDir,this.activeRoomIndex,this.abilities):null;
    const target = nativePassage?.target??this.findDoorExit(tileX, tileY, primaryDir);
    if (!target) return false;
    const tileSize = this.world.tileSize;
    const exitDir = nativePassage?.exitDir??{
      dx: Math.sign(target.x - tileX),
      dy: Math.sign(target.y - tileY)
    };
    const defaultPos = { x: (target.x + 0.5) * tileSize, y: (target.y + 0.5) * tileSize };
    const targetPos = this.frozenCore
      ? nativePassage?.position??frozenDoorArrival(this.world,this.player,target,exitDir,this.abilities)
      : defaultPos;
    if(!targetPos)return false;
    if(this.frozenCore&&!nativePassage&&this.activeRoomIndex!=null&&this.world.roomAtTile(target.x,target.y)===this.activeRoomIndex)return false;
    const distance = Math.hypot(targetPos.x - this.player.x, targetPos.y - this.player.y);
    const maxSpeed = Math.max(this.player.speed || MOVEMENT_MODEL.baseSpeed, MOVEMENT_MODEL.baseSpeed);
    const duration = this.frozenCore ? Math.max(1.05, distance / maxSpeed + .4) : Math.max(0.35, distance / maxSpeed);
    this.doorTransition = {
      from: { x: this.player.x, y: this.player.y },
      to: targetPos,
      progress: 0,
      duration,
      exitDir,
      ...(this.frozenCore?{clusterKey:this.getDoorClusterAtTile(tileX,tileY)?.key,presentationRoom:this.activeRoomIndex,destinationRoom:this.world.roomAtTile(target.x,target.y),deferredAlignment:Boolean(nativePassage?.deferredAlignment)}:{})
    };
    // Frozen Core opens visibly, then swaps room and camera under full black.
    // The destination is revealed only when its camera has settled.
    if (this.frozenCore) {
      this.roomCameraPassage = null;
      const destination = this.getRoomCameraBounds(this.world.roomAtTile(target.x, target.y));
      if (destination) {
        const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
        this.doorTransition.cameraPassage = {
          from: { x: this.camera.x, y: this.camera.y },
          to: {
            x: clamp(targetPos.x - this.camera.width / 2, destination.minX, destination.maxX),
            y: clamp(targetPos.y - this.camera.height / 2, destination.minY, destination.maxY)
          }
        };
        const pan = this.doorTransition.cameraPassage;
        this.roomCameraPassage = { ...pan, elapsed: 0, duration, isolated: true };
      }
    }
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.onGround = false;
    this.doorCooldown = 0.45;
    return true;
  }

  updateDoorTransition(dt) {
    if (!this.doorTransition) return;
    const transition = this.doorTransition;
    transition.progress = Math.min(transition.progress + dt, transition.duration);
    const t = transition.duration > 0 ? transition.progress / transition.duration : 1;
    const isolated=Boolean(this.frozenCore);
    if(isolated&&t>=.43&&transition.destinationRoom!=null)transition.presentationRoom=transition.destinationRoom;
    const eased = isolated ? (transition.deferredAlignment?frozenDoorCameraProgress(t):frozenDoorMovement(t)) : t < 0.5
      ? 4 * t * t * t
      : 1 - Math.pow(-2 * t + 2, 3) / 2;
    this.player.x = transition.from.x + (transition.to.x - transition.from.x) * eased;
    this.player.y = transition.from.y + (transition.to.y - transition.from.y) * eased;
    if (t >= 1) {
      if (transition.exitDir?.dy < 0) {
        this.player.vy = Math.min(this.player.vy, -this.player.jumpPower);
        this.player.onGround = false;
      }
      if (this.friendlyCompanion && !this.friendlyCompanion.dead&&!this.friendlyCompanion.stationed) {
        this.friendlyCompanion.x = this.player.x;
        this.friendlyCompanion.y = this.player.y;
        this.friendlyCompanion.vx = 0;
        this.friendlyCompanion.vy = 0;
        this.friendlyCompanion.currentPathTiles = [];
        this.friendlyCompanion.walkingPathTiles = [];
        this.friendlyCompanion.jumpingPathTiles = [];
        this.friendlyCompanion.currentGoalTile = null;
      }
      this.doorTransition = null;
    }
  }

  followDoorCamera(dt) {
    const passage = this.roomCameraPassage;
    if (!passage) return false;
    passage.elapsed = Math.min(passage.duration, passage.elapsed + dt);
    const t = Math.max(0, Math.min(1, passage.elapsed / passage.duration));
    const eased = passage.isolated ? frozenDoorCameraProgress(t) : t * t * (3 - 2 * t);
    this.camera.x = passage.from.x + (passage.to.x - passage.from.x) * eased;
    this.camera.y = passage.from.y + (passage.to.y - passage.from.y) * eased;
    if (t >= 1) this.roomCameraPassage = null;
    return true;
  }

  handleMovementFeedback() {
    if (this.player.justJumped) {
      this.audio.jump();
      this.spawnEffect('jump', this.player.x, this.player.y + 16);
      this.recordFeedback('jump', 'audio');
      this.recordFeedback('jump', 'visual');
    }
    if (this.player.justLanded) {
      this.audio.land();
      this.spawnEffect('land', this.player.x, this.player.y + 18);
      this.recordFeedback('land', 'audio');
      this.recordFeedback('land', 'visual');
    }
    if (this.player.justDashed) {
      this.audio.dash();
      this.spawnEffect('dash', this.player.x + this.player.facing * 10, this.player.y);
      this.recordFeedback('dash', 'audio');
      this.recordFeedback('dash', 'visual');
    }
    if (this.player.justStepped) {
      this.audio.footstep();
      this.spawnEffect('move', this.player.x, this.player.y + 18);
      this.recordFeedback('move', 'audio');
      this.recordFeedback('move', 'visual');
    }
  }

  spawnBoxes() {
    tagCreatureCargo(this.world,this.world.boxes);
    this.boxes = this.world.boxes.map((box) => ({ x: box.x, y: box.y, hp: box.creatureCargoHealth??1,...(box.creatureCargoId?{creatureCargoId:box.creatureCargoId}:{}) }));
    this.creatureCargoWorld=this.world.data;
  }

  setRevAudio(active) {
    if(this.combatFinisher?.id==='rock-paper-scissors'&&this.combatFinisher.time>=.72&&this.combatFinisher.time<4.05)active=false;
    const intensity = finisherSawIntensity(this.combatFinisher) ?? (0.3 + this.revCharge * 0.7);
    if (active) {
      this.audio.setRev(true, intensity);
      this.revActive = true;
    } else if (this.revActive) {
      this.audio.setRev(false);
      this.revActive = false;
    }
  }

  recordFeedback(action, type) {
    this.actionFeedback.record(action, type, this.clock);
  }

  spawnEffect(type, x, y, options = null) {
    this.effects.push(new Effect(x, y, type, options));
  }

  isWeaponAvailable(slot) {
    if (!slot?.id || !frozenCoreWeaponAvailable(this,slot.id)) return false;
    if (!slot.ability) return true;
    return Boolean(this.abilities?.[slot.ability]);
  }

  getWeaponSlots() {
    return this.weaponSlots.map((slot) => ({
      ...slot,
      available: this.isWeaponAvailable(slot)
    }));
  }

  getActiveWeapon() {
    const slot=this.weaponSlots?.[this.activeWeaponIndex] || null;
    return slot && frozenCoreWeaponAvailable(this,slot.id) ? slot : null;
  }

  ensureActiveWeaponAvailable() {
    if (this.isWeaponAvailable(this.getActiveWeapon())) return;
    const index = this.weaponSlots.findIndex((slot) => this.isWeaponAvailable(slot));
    this.activeWeaponIndex = index >= 0 ? index : 0;
  }

  selectWeapon(index) {
    if (!this.weaponSlots[index]) return;
    if (!this.isWeaponAvailable(this.weaponSlots[index])) return;
    if(this.activeWeaponIndex===index)return;
    this.activeWeaponIndex = index;
    this.audio.weaponSwitch?.(this.weaponSlots[index].id);
  }

  selectNextAvailableWeapon() {
    const total = this.weaponSlots.length;
    if (!total) return;
    for (let step = 1; step <= total; step += 1) {
      const index = (this.activeWeaponIndex + step) % total;
      if (this.isWeaponAvailable(this.weaponSlots[index])) {
        this.selectWeapon(index);
        this.recordFeedback('weapon select', 'audio');
        this.recordFeedback('weapon select', 'visual');
        return;
      }
    }
  }

  updateWeaponSelection(input) {
    let nextIndex = null;
    if (input.wasPressedCode('Digit1')) nextIndex = 0;
    if (input.wasPressedCode('Digit2')) nextIndex = 1;
    if (input.wasPressed('nextWeapon') || input.wasGamepadPressed?.('gamepadSelect')) {
      this.selectNextAvailableWeapon();
      return;
    }
    if (nextIndex !== null) {
      const total = this.weaponSlots.length;
      const clamped = ((nextIndex % total) + total) % total;
      this.selectWeapon(clamped);
    }
  }

  updateIgnitirCharge(dt) {
    if (!this.player || this.player.dead) return;
    if (!this.abilities.ignitir) {
      this.ignitirCharge = 0;
      this.ignitirReady = false;
      return;
    }
    if (this.ignitirSequence) {
      this.ignitirCharge = 0;
      this.ignitirReady = false;
      return;
    }
    const activeWeapon = this.getActiveWeapon();
    if (activeWeapon?.id !== 'ignitir') return;
    if (this.ignitirReady) return;
    this.ignitirCharge = Math.min(1, this.ignitirCharge + dt / 10);
    if (this.ignitirCharge >= 1) {
      this.ignitirReady = true;
      this.audio.ignitirReady();
      this.recordFeedback('ignitir ready', 'audio');
      this.recordFeedback('ignitir ready', 'visual');
    }
  }

  findIgnitirLandingTile(targetX, targetY, roomBounds) {
    const { minX, maxX, minY, maxY } = roomBounds;
    for (let radius = 0; radius <= 4; radius += 1) {
      for (let dy = -radius; dy <= radius; dy += 1) {
        for (let dx = -radius; dx <= radius; dx += 1) {
          const tileX = targetX + dx;
          const tileY = targetY + dy;
          if (tileX < minX || tileX > maxX || tileY < minY || tileY > maxY) continue;
          if (!this.world.isSolid(tileX, tileY)) {
            return { x: tileX, y: tileY };
          }
        }
      }
    }
    return { x: targetX, y: targetY };
  }

  spawnIgnitirFlames(roomBounds) {
    if (!roomBounds) return;
    const tileSize = this.world.tileSize;
    const width = roomBounds.maxX - roomBounds.minX + 1;
    const height = roomBounds.maxY - roomBounds.minY + 1;
    const count = Math.min(80, Math.floor((width * height) / 4));
    for (let i = 0; i < count; i += 1) {
      const tileX = roomBounds.minX + Math.floor(Math.random() * width);
      const tileY = roomBounds.minY + Math.floor(Math.random() * height);
      if (this.world.isSolid(tileX, tileY)) continue;
      this.spawnEffect('ignitir-flame', (tileX + 0.5) * tileSize, (tileY + 0.5) * tileSize);
    }
  }

  fireIgnitir() {
    if (this.ignitirSequence) return;
    const tileSize = this.world.tileSize;
    const tileX = Math.floor(this.player.x / tileSize);
    const tileY = Math.floor(this.player.y / tileSize);
    const roomIndex = this.world.roomAtTile(tileX, tileY);
    const roomBounds = roomIndex !== null && roomIndex !== undefined ? this.world.getRoomBounds(roomIndex) : null;
    const aimVector = this.getAutoAimVector();
    const dirX = aimVector.x;
    const dirY = aimVector.y;
    const muzzleOffset = this.player.width * 0.9;
    const muzzle=getBuiltInActorWeaponMuzzle(this.player,'ignitir',{x:dirX,y:dirY});
    const originX = muzzle?.x ?? this.player.x + dirX * muzzleOffset;
    const originY = muzzle?.y ?? this.player.y - 4 + dirY * muzzleOffset;
    const maxRange = tileSize * 12;
    const step = 8;
    let targetX = originX + dirX * maxRange;
    let targetY = originY + dirY * maxRange;
    let lastX = originX;
    let lastY = originY;
    for (let dist = 24; dist <= maxRange; dist += step) {
      const testX = originX + dirX * dist;
      const testY = originY + dirY * dist;
      const testTileX = Math.floor(testX / tileSize);
      const testTileY = Math.floor(testY / tileSize);
      if (this.world.isSolid(testTileX, testTileY, this.abilities)) {
        break;
      }
      lastX = testX;
      lastY = testY;
    }
    targetX = lastX;
    targetY = lastY;

    this.ignitirCharge = 0;
    this.ignitirReady = false;
    this.ignitirFlashTimer = 1.3;

    this.startIgnitirSequence({
      originX,
      originY,
      targetX,
      targetY,
      dirX,
      dirY,
      roomBounds
    });
  }

  startIgnitirSequence({ originX, originY, targetX, targetY, dirX, dirY, roomBounds }) {
    const beamLength = Math.max(40, Math.hypot(targetX - originX, targetY - originY));
    const targets = this.collectIgnitirTargets(roomBounds, targetX, targetY);
    this.ignitirSequence = {
      time: 0,
      duration: 8.6,
      originX,
      originY,
      targetX,
      targetY,
      dirX,
      dirY,
      beamLength,
      roomBounds,
      targets,
      implosionSpawned: false,
      explosionSpawned: false,
      dissolveStarted: false,
      residualShockwaveA: false,
      residualShockwaveB: false
    };

    this.spawnEffect('ignitir-target', targetX, targetY, { life: 1.1 });
    this.spawnEffect('ignitir-beam', originX, originY, {
      angle: Math.atan2(dirY, dirX),
      length: beamLength,
      life: 3.1,
      startWidth: 2,
      endWidth: 34,
      coreStart: 1,
      coreEnd: 12,
      follow: this.player,
      followOffsetX: dirX * (this.player.width * 0.9),
      followOffsetY: -4 + dirY * (this.player.width * 0.9),
      targetX,
      targetY
    });
    this.player.invulnTimer = Math.max(this.player.invulnTimer, 0.9);
    this.recordWeaponDamageDebugShape({ type: 'circle', x: targetX, y: targetY, r: this.world.tileSize * 5 });
  }

  collectIgnitirTargets(roomBounds, targetX, targetY) {
    const maxDistance = this.world.tileSize * 5;
    const expandedBounds = roomBounds
      ? {
          minX: roomBounds.minX - 5,
          maxX: roomBounds.maxX + 5,
          minY: roomBounds.minY - 5,
          maxY: roomBounds.maxY + 5
        }
      : null;
    const targets = [];
    this.enemies.forEach((enemy) => {
      if (enemy.dead) return;
      if (expandedBounds) {
        if (!this.isInRoomBounds(enemy.x, enemy.y, expandedBounds)) return;
      } else if (Math.hypot(enemy.x - targetX, enemy.y - targetY) > maxDistance) {
        return;
      }
      targets.push(enemy);
    });
    if (this.boss && !this.boss.dead) {
      if (expandedBounds) {
        if (this.isInRoomBounds(this.boss.x, this.boss.y, expandedBounds)) {
          targets.push(this.boss);
        }
      } else if (this.isInRoomBounds(this.boss.x, this.boss.y, roomBounds)) {
        if (Math.hypot(this.boss.x - targetX, this.boss.y - targetY) <= maxDistance) {
          targets.push(this.boss);
        }
      }
    }
    targets.sort((a, b) => {
      const aDist = Math.hypot(a.x - targetX, a.y - targetY);
      const bDist = Math.hypot(b.x - targetX, b.y - targetY);
      return aDist - bDist;
    });
    return targets.map((entity, index) => ({
      entity,
      explodeAt: 3.6 + index * 0.12 + Math.random() * 0.35,
      exploded: false
    }));
  }

  isInRoomBounds(x, y, roomBounds) {
    if (!roomBounds) return true;
    const tileSize = this.world.tileSize;
    const tx = Math.floor(x / tileSize);
    const ty = Math.floor(y / tileSize);
    return tx >= roomBounds.minX && tx <= roomBounds.maxX && ty >= roomBounds.minY && ty <= roomBounds.maxY;
  }

  updateIgnitirSequence(dt) {
    const sequence = this.ignitirSequence;
    if (!sequence) return;
    sequence.time += dt;
    const time = sequence.time;
    const implosionTime = 2.6;
    const explosionTime = 3.3;
    const residualTimeA = 5.1;
    const residualTimeB = 6.6;

    if (time < 1.2) {
      this.player.invulnTimer = Math.max(this.player.invulnTimer, 0.8);
    }

    if (!sequence.implosionSpawned && time >= implosionTime) {
      this.spawnEffect('ignitir-implosion', sequence.targetX, sequence.targetY, { life: 1.3, radius: 110 });
      sequence.implosionSpawned = true;
    }

    if (!sequence.explosionSpawned && time >= explosionTime) {
      this.spawnEffect('ignitir-blast', sequence.targetX, sequence.targetY, { life: 1.7, radius: 280 });
      this.spawnEffect('ignitir-lens', sequence.targetX, sequence.targetY, { life: 1.1 });
      this.spawnEffect('ignitir-shockwave', sequence.targetX, sequence.targetY, {
        life: 1.3,
        startRadius: 80,
        endRadius: 380,
        lineWidth: 8,
        color: 'rgba(210, 240, 255, 0.85)',
        fillColor: 'rgba(170, 215, 255, 0.5)'
      });
      this.spawnEffect('ignitir-shockwave', sequence.targetX, sequence.targetY, {
        life: 1.6,
        startRadius: 120,
        endRadius: 460,
        lineWidth: 6,
        color: 'rgba(255, 255, 255, 0.9)',
        fillColor: 'rgba(210, 235, 255, 0.45)'
      });
      this.audio.ignitirBlast();
      this.recordFeedback('ignitir blast', 'audio');
      this.recordFeedback('ignitir blast', 'visual');
      this.shakeTimer = Math.max(this.shakeTimer, 1.1);
      this.shakeMagnitude = Math.max(this.shakeMagnitude, 30);
      this.applyIgnitirObstacleBurst(sequence.targetX, sequence.targetY);
      sequence.explosionSpawned = true;
    }

    if (!sequence.dissolveStarted && time >= explosionTime) {
      sequence.targets.forEach((target) => {
        const entity = target.entity;
        if (!entity || entity.dead) return;
        entity.ignitirDissolveTimer = 1.4;
        entity.ignitirDissolveDuration = 1.4;
      });
      sequence.dissolveStarted = true;
    }

    sequence.targets.forEach((target) => {
      if (target.exploded) return;
      if (time >= target.explodeAt) {
        this.explodeIgnitirTarget(target.entity);
        target.exploded = true;
      }
    });

    if (!sequence.residualShockwaveA && time >= residualTimeA) {
      this.spawnEffect('ignitir-shockwave', sequence.targetX, sequence.targetY, {
        life: 4,
        startRadius: 200,
        endRadius: 720,
        lineWidth: 4,
        color: 'rgba(255, 255, 255, 0.85)',
        fillColor: 'rgba(255, 255, 255, 0.3)'
      });
      sequence.residualShockwaveA = true;
    }

    if (!sequence.residualShockwaveB && time >= residualTimeB) {
      this.spawnEffect('ignitir-shockwave', sequence.targetX, sequence.targetY, {
        life: 3.2,
        startRadius: 260,
        endRadius: 820,
        lineWidth: 3,
        color: 'rgba(255, 255, 255, 0.7)',
        fillColor: 'rgba(255, 255, 255, 0.25)'
      });
      sequence.residualShockwaveB = true;
    }

    if (time >= sequence.duration) {
      this.ignitirSequence = null;
    }
  }

  updateFlamethrower(dt, usingFlamethrower) {
    if(this.player)this.player.flameRetreating=false;
    const tileSize = this.world.tileSize;
    const maxHeat = 5;
    const heatGainRate = 1.8;
    const heatCoolRate = 0.8;
    const minBurnRadius = tileSize * 0.45;
    const maxBurnRadius = tileSize * 1.5;
    const minBurnHeight = tileSize * 0.7;
    const maxBurnHeight = tileSize * 5;
    const minBurnSize = tileSize * 0.5;
    const maxBurnSize = (tileSize * 3) / 1.2;

    for (const [entity, timer] of this.flamethrowerDamageCooldowns.entries()) {
      const next = timer - dt;
      if (next <= 0) {
        this.flamethrowerDamageCooldowns.delete(entity);
      } else {
        this.flamethrowerDamageCooldowns.set(entity, next);
      }
    }
    for (const [key, data] of this.flamethrowerImpactHeat.entries()) {
      const next = data.heat - dt * heatCoolRate;
      if (next <= 0) {
        this.flamethrowerImpactHeat.delete(key);
      } else {
        this.flamethrowerImpactHeat.set(key, { ...data, heat: next });
      }
    }

    const burnFields = Array.from(this.flamethrowerImpactHeat.values());
    const applyResidualBurn = (entity) => {
      if (!entity || entity.dead || !burnFields.length) return;
      if (this.flamethrowerDamageCooldowns.has(entity)) return;
      for (const field of burnFields) {
        const heatProgress = Math.min(1, field.heat / maxHeat);
        const radius = minBurnRadius + (maxBurnRadius - minBurnRadius) * heatProgress;
        if (Math.hypot(entity.x - field.x, entity.y - field.y) <= radius) {
          if(entity.canReceiveFlame&&!entity.canReceiveFlame([{x:field.x,y:field.y},{x:field.x,y:field.y}],radius,this.player))continue;
          entity.damage?.(1, 'fire');
          this.spawnEffect('flamethrower-impact', entity.x, entity.y, {
            life: 0.25,
            size: 12 + heatProgress * 12
          });
          this.spawnEffect('flamethrower-burn', entity.x, entity.y, {
            life: 0.6,
            height: minBurnHeight + (maxBurnHeight - minBurnHeight) * heatProgress * 0.6,
            size: minBurnSize + (maxBurnSize - minBurnSize) * heatProgress * 0.4,
            intensity: 0.7 + heatProgress * 0.3
          });
          this.flamethrowerDamageCooldowns.set(entity, 0.35);
          return;
        }
      }
    };

    this.enemies.forEach(applyResidualBurn);
    if (this.boss && !this.boss.dead) {
      applyResidualBurn(this.boss);
    }

    if (!usingFlamethrower || !this.abilities.flamethrower) {
      this.flamethrowerEmitTimer = 0;
      this.flamethrowerSoundTimer = 0;
      this.flamethrowerAim = null;
      return;
    }
    const attackHeld = this.input.isDown('attack');
    if (!attackHeld || !this.player || this.player.dead) {
      this.flamethrowerEmitTimer = 0;
      this.flamethrowerSoundTimer = 0;
      this.flamethrowerAim = null;
      return;
    }

    this.flamethrowerEmitTimer -= dt;
    this.flamethrowerSoundTimer -= dt;

    const axes = this.input.getGamepadAxes?.() || { leftX: 0 };
    const stickDir = Math.abs(axes.leftX) > 0.25 ? Math.sign(axes.leftX) : 0;
    const directionalAim=!!this.input.isGamepadDown?.('aimMode');
    const moveDir = directionalAim?0:(this.input.isDown('right') ? 1 : 0) - (this.input.isDown('left') ? 1 : 0) || stickDir;
    const vertical=(this.input.isDown('down')?1:0)-(this.input.isDown('up')?1:0);
    this.flamethrowerAim=resolveFlamethrowerAim({previous:this.flamethrowerAim,x:this.player.aimX,y:this.player.aimY,facing:this.player.facing,moveX:moveDir,vertical,directionalAim});
    const {x:aimX,y:aimY,facing,retreating}=this.flamethrowerAim;
    this.player.facing=facing;this.player.aimX=aimX;this.player.aimY=aimY;
    this.player.aimAngle=Math.atan2(aimY,aimX);this.player.aimingUp=aimY<0;this.player.aimingDown=aimY>0;this.player.aimingDiagonal=aimX!==0&&aimY!==0;
    this.player.flameRetreating=retreating;
    const aimLength = Math.hypot(aimX, aimY) || 1;
    const dirX = aimX / aimLength;
    const dirY = aimY / aimLength;
    const duckOffset = this.player.ducking ? 6 : 0;
    const muzzle=getBuiltInActorWeaponMuzzle(this.player,'flamethrower',{x:dirX,y:dirY});
    const originX = muzzle?.x ?? this.player.x + dirX * 18;
    const originY = muzzle?.y ?? this.player.y - 6 + duckOffset + dirY * 8;
    const maxRange = tileSize * Math.max(this.world.width, this.world.height);
    const tileX = Math.floor(this.player.x / tileSize);
    const tileY = Math.floor(this.player.y / tileSize);
    const roomIndex = this.world.roomAtTile(tileX, tileY);
    const roomBounds = roomIndex !== null && roomIndex !== undefined ? this.world.getRoomBounds(roomIndex) : null;
    const targetRange = tileSize * 15;
    const speed = tileSize * 18;
    const gravity = tileSize * 20;
    const vx = dirX * speed;
    const horizontalSpeed = Math.abs(vx);
    const travelTime = targetRange / Math.max(1, horizontalSpeed || speed);
    const liftScale = Math.max(0.2, Math.min(0.55, Math.abs(dirX)));
    const vy = dirY * speed - 0.5 * gravity * travelTime * liftScale;

    const baseSpeed = Math.hypot(vx, vy) || 1;
    const stepDistance = tileSize * 0.35;
    const stepTime = Math.max(0.02, Math.min(0.06, stepDistance / baseSpeed));
    const maxTime = maxRange / baseSpeed;
    const streamPoints = [{ x: originX, y: originY }];
    let impactX = originX + dirX * maxRange;
    let impactY = originY + dirY * maxRange;
    let impactTile = null;

    for (let t = stepTime; t <= maxTime; t += stepTime) {
      const xPos = originX + vx * t;
      const yPos = originY + vy * t + 0.5 * gravity * t * t;
      streamPoints.push({ x: xPos, y: yPos });
      const dist = Math.hypot(xPos - originX, yPos - originY);
      if (dist > maxRange) break;
      const pointTileX = Math.floor(xPos / tileSize);
      const pointTileY = Math.floor(yPos / tileSize);
      if (this.world.isSolid(pointTileX, pointTileY, this.abilities)) {
        impactTile = { x: pointTileX, y: pointTileY };
        impactX = (pointTileX + 0.5) * tileSize;
        impactY = (pointTileY + 0.5) * tileSize;
        streamPoints[streamPoints.length - 1] = { x: impactX, y: impactY };
        break;
      }
    }

    if (this.flamethrowerSoundTimer <= 0) {
      this.audio.flamethrower();
      this.flamethrowerSoundTimer += 0.2;
    }

    this.recordWeaponDamageDebugShape({ type: 'polyline', points: streamPoints });
    const relativeStreamPoints = streamPoints.map((point) => ({
      x: point.x - originX,
      y: point.y - originY
    }));
    const getStreamSample = (t) => {
      if (streamPoints.length < 2) {
        return { x: originX, y: originY, dx: dirX, dy: dirY };
      }
      const total = streamPoints.length - 1;
      const scaled = Math.min(total - 1, Math.max(0, t * total));
      const index = Math.floor(scaled);
      const localT = scaled - index;
      const start = streamPoints[index];
      const end = streamPoints[index + 1] || start;
      const dx = end.x - start.x;
      const dy = end.y - start.y;
      return {
        x: start.x + dx * localT,
        y: start.y + dy * localT,
        dx,
        dy
      };
    };

    updatePlayerFlameStream(this.effects,originX,originY,relativeStreamPoints,dt);
    const emitInterval = 0.05;
    if (this.flamethrowerEmitTimer <= 0) {
      this.flamethrowerEmitTimer += emitInterval;
      for (let i = 0; i < 7; i += 1) {
        const t = 0.1 + Math.random() * 0.8;
        const sample = getStreamSample(t);
        const tangentLength = Math.hypot(sample.dx, sample.dy) || 1;
        const speed = 180 + Math.random() * 120;
        this.spawnEffect('flamethrower-flame', sample.x, sample.y, {
          life: 0.22 + Math.random() * 0.18,
          vx: (sample.dx / tangentLength) * speed,
          vy: (sample.dy / tangentLength) * speed,
          size: 5 + Math.random() * 4
        });
      }
      const impactKey = impactTile ? `${impactTile.x},${impactTile.y}` : null;
      const currentHeat = impactKey ? (this.flamethrowerImpactHeat.get(impactKey)?.heat ?? 0) : 0;
      const nextHeat = impactKey
        ? Math.min(maxHeat, currentHeat + emitInterval * heatGainRate)
        : currentHeat;
      if (impactKey) {
        this.flamethrowerImpactHeat.set(impactKey, { heat: nextHeat, x: impactX, y: impactY });
      }
      const impactHeat = impactKey ? nextHeat : 0;
      const heatProgress = Math.min(1, impactHeat / maxHeat);
      const burnHeight = minBurnHeight + (maxBurnHeight - minBurnHeight) * heatProgress;
      const burnSize = minBurnSize + (maxBurnSize - minBurnSize) * heatProgress;
      this.spawnEffect('flamethrower-impact', impactX, impactY, {
        life: 0.55 + Math.random() * 0.25 + impactHeat * 0.08,
        size: 16 + Math.random() * 10 + heatProgress * 18
      });
      if (impactTile) {
        const radius = minBurnRadius + (maxBurnRadius - minBurnRadius) * heatProgress;
        const tileRadius = Math.max(1, Math.ceil(radius / tileSize));
        const centerTileX = Math.floor(impactX / tileSize);
        const centerTileY = Math.floor(impactY / tileSize);
        for (let y = centerTileY - tileRadius; y <= centerTileY + tileRadius; y += 1) {
          for (let x = centerTileX - tileRadius; x <= centerTileX + tileRadius; x += 1) {
            const tileCenterX = (x + 0.5) * tileSize;
            const tileCenterY = (y + 0.5) * tileSize;
            if (Math.hypot(tileCenterX - impactX, tileCenterY - impactY) > radius) continue;
            this.applyObstacleDamage(x, y, 'flamethrower', {
              cooldown: 0,
              sound: false,
              effect: false
            });
          }
        }
      }
      if (impactTile) {
        this.spawnEffect('flamethrower-burn', impactX, impactY, {
          life: 1.4 + Math.random() * 0.5 + heatProgress * 0.8,
          height: burnHeight + Math.random() * 10,
          size: burnSize + Math.random() * 6,
          intensity: 0.8 + heatProgress * 0.6
        });
      }
    }

    const streamRadius = 18;
    const applyDamage = (entity) => {
      if (!entity || entity.dead) return;
      if (!this.isInRoomBounds(entity.x, entity.y, roomBounds)) return;
      const halfW = Math.max(1, Number(entity.width || 24)) * 0.5;
      const halfH = Math.max(1, Number(entity.height || 24)) * 0.5;
      const hitboxRadius = Math.hypot(halfW, halfH);
      const dx = entity.x - originX;
      const dy = entity.y - originY;
      const dist = Math.hypot(dx, dy);
      if (dist > maxRange + hitboxRadius || dist <= 0.01) return;
      const dot = (dx / dist) * dirX + (dy / dist) * dirY;
      if (dot <= 0) return;
      let closest = Infinity;
      for (let i = 1; i < streamPoints.length; i += 1) {
        const start = streamPoints[i - 1];
        const end = streamPoints[i];
        const segmentDx = end.x - start.x;
        const segmentDy = end.y - start.y;
        const segLengthSq = segmentDx * segmentDx + segmentDy * segmentDy || 1;
        const t = ((entity.x - start.x) * segmentDx + (entity.y - start.y) * segmentDy) / segLengthSq;
        const clampedT = Math.max(0, Math.min(1, t));
        const closestX = start.x + segmentDx * clampedT;
        const closestY = start.y + segmentDy * clampedT;
        const distance = Math.hypot(entity.x - closestX, entity.y - closestY);
        if (distance < closest) {
          closest = distance;
        }
      }
      if (closest > streamRadius + hitboxRadius) return;
      if (entity.canReceiveFlame&&!entity.canReceiveFlame(streamPoints,streamRadius,this.player)) return;
      if (this.flamethrowerDamageCooldowns.has(entity)) return;
      entity.damage?.(1, 'fire');
      this.spawnEffect('flamethrower-impact', entity.x, entity.y, {
        life: 0.3,
        size: 16 + Math.random() * 10
      });
      this.spawnEffect('flamethrower-burn', entity.x, entity.y, {
        life: 1.1 + Math.random() * 0.5,
        height: 20 + Math.random() * 10,
        size: 12 + Math.random() * 6
      });
      this.flamethrowerDamageCooldowns.set(entity, 0.2);
      this.testHarness.recordHit();
      this.recordFeedback('hit', 'visual');
      this.playability.recordEnemyHit(this.clock);
      if (entity.dead && entity !== this.boss && !entity.training) {
        this.spawnDeathDebris(entity);
        this.awardLoot(entity);
      }
    };

    this.player.attackTimer = Math.max(this.player.attackTimer, 0.12);
    this.enemies.forEach(applyDamage);
    if (this.boss && !this.boss.dead) {
      applyDamage(this.boss);
    }
  }

  applyIgnitirPlayerImpulse() {
    const sequence = this.ignitirSequence;
    if (!sequence || !this.player || this.player.dead) return;
    const time = sequence.time;
    if (time <= 2.6) {
      const ramp = Math.min(1, time / 2.6);
      const easedRamp = 0.5 - 0.5 * Math.cos(Math.PI * ramp);
      const recoilSpeed = 160 + easedRamp * 360;
      this.player.addImpulse(-sequence.dirX * recoilSpeed, -sequence.dirY * recoilSpeed * 0.6);
      this.player.onGround = false;
      if (easedRamp >= 0.55) {
        this.player.gravityLockTimer = Math.max(this.player.gravityLockTimer || 0, 0.12);
      }
    } else if (time >= 3.3 && time <= 4.4) {
      const dx = this.player.x - sequence.targetX;
      const dy = this.player.y - sequence.targetY;
      const dist = Math.hypot(dx, dy) || 1;
      const ramp = Math.min(1, (time - 3.3) / 1.1);
      const blastSpeed = 280 + ramp * 260;
      this.player.addImpulse((dx / dist) * blastSpeed, (dy / dist) * blastSpeed);
      this.player.onGround = false;
      this.player.gravityLockTimer = Math.max(this.player.gravityLockTimer || 0, 0.12);
    }
  }

  applyIgnitirEnemyPull(dt) {
    const sequence = this.ignitirSequence;
    if (!sequence) return;
    const time = sequence.time;
    if (time < 2.6 || time > 3.8) return;
    const ramp = Math.min(1, (time - 2.6) / 1.2);
    const pullStrength = 180 + ramp * 220;
    sequence.targets.forEach((target) => {
      const entity = target.entity;
      if (!entity || entity.dead) return;
      const dx = sequence.targetX - entity.x;
      const dy = sequence.targetY - entity.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 4) return;
      const pull = (pullStrength * dt * Math.min(1, 300 / dist));
      entity.x += (dx / dist) * pull;
      entity.y += (dy / dist) * pull;
      if (Number.isFinite(entity.vx)) {
        entity.vx *= 0.85;
      }
      if (Number.isFinite(entity.vy)) {
        entity.vy *= 0.85;
      }
    });
  }

  explodeIgnitirTarget(target) {
    if (!target || target.dead) return;
    const isBoss = target === this.boss || BOSS_TYPES.has(target.type);
    if (!isBoss) {
      target.noLootDrops = true;
    }
    if (isBoss) {
      const maxHealth = target.maxHealth ?? target.health ?? 1;
      const scaled = 0.2 - (maxHealth - 40) / 400;
      const factor = Math.min(0.2, Math.max(0.1, scaled));
      const rawDamage = Math.max(1, Math.round(maxHealth * factor));
      const safeDamage = target.health > 1 ? Math.min(rawDamage, target.health - 1) : 0;
      if (safeDamage > 0) {
        target.damage?.(safeDamage);
      }
    } else {
      target.damage?.(999);
    }
    this.spawnEffect('ignitir-fog', target.x, target.y);
    this.spawnEffect('ignitir-blast', target.x, target.y, { life: 1.1, radius: 160 });
    this.spawnEffect('ignitir-shockwave', target.x, target.y, {
      life: 0.9,
      startRadius: 30,
      endRadius: 160,
      lineWidth: 3,
      color: 'rgba(200, 230, 255, 0.8)',
      fillColor: 'rgba(150, 200, 240, 0.4)'
    });
  }

  drawIgnitirDissolve(ctx, enemy) {
    if (!enemy?.ignitirDissolveTimer) return;
    const duration = enemy.ignitirDissolveDuration || 1.4;
    const progress = 1 - Math.max(0, enemy.ignitirDissolveTimer) / duration;
    const width = enemy.width || 24;
    const height = enemy.height || 24;
    const count = Math.max(6, Math.floor(6 + progress * 26));
    ctx.save();
    ctx.translate(enemy.x, enemy.y);
    ctx.beginPath();
    ctx.rect(-width / 2, -height / 2, width, height);
    ctx.clip();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0, 0, 0, 1)';
    for (let i = 0; i < count; i += 1) {
      const size = 2 + Math.random() * 4;
      const px = (Math.random() - 0.5) * width;
      const py = (Math.random() - 0.5) * height;
      ctx.fillRect(px, py, size, size);
    }
    ctx.restore();
  }

  updateEffects(dt) {
    this.effects.forEach((effect) => effect.update(dt));
    this.effects = this.effects.filter((effect) => effect.alive);
    this.fireCrackleTimer=Math.max(0,(this.fireCrackleTimer||0)-dt);
    if(this.fireCrackleTimer===0&&['playing','dialog'].includes(this.state)){
      const level=visibleFireLevel(this.effects,{...this.camera,width:this.camera?.width||this.canvas?.width,height:this.camera?.height||this.canvas?.height});
      if(level>0){this.audio.fireCrackle?.(level);this.fireCrackleTimer=.20;}
    }
    this.updateChainsawAttackDebugBoxes(dt);
    this.updateWeaponDamageDebugShapes(dt);
  }

  checkPlayerDamage() {
    if(this.combatFinisher)return;
    if (this.player.health < this.prevHealth) {
      this.audio.damage();
      this.spawnEffect('damage', this.player.x, this.player.y - 8);
      this.damageFlashTimer = 0.6;
      this.recordFeedback('take damage', 'audio');
      this.recordFeedback('take damage', 'visual');
    }
    this.prevHealth = this.player.health;
  }

  updateLowHealthWarning(dt) {
    if (!this.player || this.player.dead) return;
    const lowHealth = this.player.health <= 3;
    if (!lowHealth) {
      this.lowHealthAlarmTimer = 0;
      return;
    }
    this.lowHealthAlarmTimer = Math.max(0, this.lowHealthAlarmTimer - dt);
    if (this.lowHealthAlarmTimer <= 0) {
      this.audio.lowHealthAlarm();
      this.lowHealthAlarmTimer = 2.8;
      this.recordFeedback('low health alarm', 'audio');
    }
  }

  triggerMenuFlash() {
    this.menuFlashTimer = 0.2;
  }

  updateSpawnCooldowns(dt) {
    this.spawnCooldowns.forEach((value, key) => {
      const next = Math.max(0, value - dt);
      this.spawnCooldowns.set(key, next);
    });
  }

  requestSpawn(type, x, y) {
    const activeEnemies = this.enemies.filter((enemy) => !enemy.dead);
    if (activeEnemies.length >= this.spawnRules.globalMax) {
      return false;
    }
    const regionId = this.world.regionAt(x, y).id;
    const regionCount = activeEnemies.filter((enemy) => this.world.regionAt(enemy.x, enemy.y).id === regionId).length;
    if (regionCount >= this.spawnRules.perRegion) {
      return false;
    }
    const cooldown = this.spawnCooldowns.get(regionId) || 0;
    if (cooldown > 0) {
      return false;
    }
    if (this.player.health <= 2 || this.isPlayerConfined()) {
      this.spawnCooldowns.set(regionId, this.spawnRules.backoffLowHealth);
      return false;
    }
    if (type === 'skitter') {
      this.enemies.push(new Skitter(x, y));
    }
    this.spawnCooldowns.set(regionId, this.spawnRules.cooldown);
    return true;
  }

  isPlayerConfined() {
    const tileSize = this.world.tileSize;
    const tx = Math.floor(this.player.x / tileSize);
    const ty = Math.floor(this.player.y / tileSize);
    let solidCount = 0;
    for (let y = ty - 1; y <= ty + 1; y += 1) {
      for (let x = tx - 1; x <= tx + 1; x += 1) {
        if (this.world.isSolid(x, y, this.abilities)) {
          solidCount += 1;
        }
      }
    }
    return solidCount >= 6;
  }

  isPlayerBlockedAt(x, y, options = {}) {
    const halfW = this.player.width / 2;
    const halfH = this.player.height / 2;
    const inset = 2;
    const ignoreOneWay = options.ignoreOneWay || false;
    const points = [
      { x: x - halfW + inset, y: y - halfH + inset },
      { x: x + halfW - inset, y: y - halfH + inset },
      { x: x - halfW + inset, y: y + halfH - inset },
      { x: x + halfW - inset, y: y + halfH - inset }
    ];
    return points.some((point) => {
      const tileX = Math.floor(point.x / this.world.tileSize);
      const tileY = Math.floor(point.y / this.world.tileSize);
      return this.world.isSolid(tileX, tileY, this.abilities, { ignoreOneWay });
    });
  }

  isPlayerPositionClear(x, y) {
    return !this.isPlayerBlockedAt(x, y, { ignoreOneWay: true });
  }

  canEnemySeePlayer(enemy, range = 220) {
    if (!enemy || !this.player || !this.world) return false;
    const dx = this.player.x - enemy.x;
    const dy = this.player.y - enemy.y;
    const distance = Math.hypot(dx, dy);
    if (distance > Number(range || 0)) return false;
    const tileSize = Math.max(1, Number(this.world.tileSize || 32));
    const stepSize = Math.max(4, tileSize / 2);
    const steps = Math.max(1, Math.ceil(distance / stepSize));
    for (let i = 1; i < steps; i += 1) {
      const t = i / steps;
      const x = enemy.x + dx * t;
      const y = enemy.y + dy * t;
      const tileX = Math.floor(x / tileSize);
      const tileY = Math.floor(y / tileSize);
      if (this.world.isEnemySolid(tileX, tileY, this.abilities, { ignoreOneWay: true })) {
        return false;
      }
    }
    return true;
  }

  hasCeilingAbovePlayer(maxTiles = 1) {
    const tileSize = this.world.tileSize;
    const headY = this.player.y - this.player.height / 2;
    const halfW = this.player.width / 2 - 2;
    for (let i = 1; i <= maxTiles; i += 1) {
      const sampleY = headY - i * tileSize + 1;
      const points = [
        this.player.x - halfW,
        this.player.x,
        this.player.x + halfW
      ];
      const hit = points.some((x) => {
        const tileX = Math.floor(x / tileSize);
        const tileY = Math.floor(sampleY / tileSize);
        return this.world.isSolid(tileX, tileY, this.abilities);
      });
      if (hit) return true;
    }
    return false;
  }

  resolveEnemyCollision(enemy) {
    const tileSize = this.world.tileSize;
    let rect = enemy.rect;
    const overlaps = [];
    const startX = Math.floor(rect.x / tileSize);
    const endX = Math.floor((rect.x + rect.w) / tileSize);
    const startY = Math.floor(rect.y / tileSize);
    const endY = Math.floor((rect.y + rect.h) / tileSize);
    for (let ty = startY; ty <= endY; ty += 1) {
      for (let tx = startX; tx <= endX; tx += 1) {
        if (this.world.isEnemySolid(tx, ty, this.abilities)) {
          overlaps.push({ tx, ty });
        }
      }
    }
    overlaps.forEach(({ tx, ty }) => {
      const tileRect = {
        x: tx * tileSize,
        y: ty * tileSize,
        w: tileSize,
        h: tileSize
      };
      const overlapX = Math.min(rect.x + rect.w - tileRect.x, tileRect.x + tileRect.w - rect.x);
      const overlapY = Math.min(rect.y + rect.h - tileRect.y, tileRect.y + tileRect.h - rect.y);
      if (overlapX < overlapY) {
        enemy.x += rect.x < tileRect.x ? -overlapX : overlapX;
        if (enemy.bounceOnWalls) {
          enemy.vx = -enemy.vx;
          enemy.facing = Math.sign(enemy.vx) || enemy.facing;
        }
      } else {
        enemy.y += rect.y < tileRect.y ? -overlapY : overlapY;
        enemy.vy = 0;
      }
      rect = enemy.rect;
    });
  }

  applyEnemyGravity(enemy, dt) {
    if (!enemy.gravity) return;
    enemy.vy += MOVEMENT_MODEL.gravity * dt;
    const nextY = enemy.y + enemy.vy * dt;
    const rect = enemy.rect;
    const signY = Math.sign(enemy.vy);
    if (signY === 0) {
      enemy.y = nextY;
      return;
    }
    const testY = nextY + (signY * rect.h) / 2;
    const ignoreOneWay = signY < 0;
    const leftX = rect.x + 4;
    const rightX = rect.x + rect.w - 4;
    const hitLeft = this.world.isEnemySolid(
      Math.floor(leftX / this.world.tileSize),
      Math.floor(testY / this.world.tileSize),
      this.abilities,
      { ignoreOneWay }
    );
    const hitRight = this.world.isEnemySolid(
      Math.floor(rightX / this.world.tileSize),
      Math.floor(testY / this.world.tileSize),
      this.abilities,
      { ignoreOneWay }
    );
    if (hitLeft || hitRight) {
      enemy.vy = 0;
      return;
    }
    enemy.y = nextY;
  }

  isRevHeld(input) {
    return input.isDown('attack') || input.isDown('rev');
  }

  isEnemyVisible(enemy, padding = 80) {
    const left = this.camera.x - padding;
    const right = this.camera.x + this.canvas.width + padding;
    const top = this.camera.y - padding;
    const bottom = this.camera.y + this.canvas.height + padding;
    return enemy.x > left && enemy.x < right && enemy.y > top && enemy.y < bottom;
  }

  canEnemyShoot(enemy, range = 320, padding = 80) {
    if (!this.isEnemyVisible(enemy, padding)) return false;
    const dx = enemy.x - this.player.x;
    const dy = enemy.y - this.player.y;
    return Math.hypot(dx, dy) <= range;
  }

  isEnemyPositionClear(enemy, x, y) {
    const tileSize = this.world.tileSize;
    const rect = {
      x: x - enemy.width / 2,
      y: y - enemy.height / 2,
      w: enemy.width,
      h: enemy.height
    };
    const startX = Math.floor(rect.x / tileSize);
    const endX = Math.floor((rect.x + rect.w) / tileSize);
    const startY = Math.floor(rect.y / tileSize);
    const endY = Math.floor((rect.y + rect.h) / tileSize);
    for (let ty = startY; ty <= endY; ty += 1) {
      for (let tx = startX; tx <= endX; tx += 1) {
        if (this.world.isEnemySolid(tx, ty, this.abilities, { ignoreOneWay: true })) {
          return false;
        }
      }
    }
    return true;
  }

  isPlayerKnockbackBlocked(dir) {
    const rect = this.player.rect;
    const tileSize = this.world.tileSize;
    const testX = this.player.x + (rect.w / 2 + 2) * dir;
    const topY = rect.y + 4;
    const bottomY = rect.y + rect.h - 4;
    const tileX = Math.floor(testX / tileSize);
    const tileTop = Math.floor(topY / tileSize);
    const tileBottom = Math.floor(bottomY / tileSize);
    if (this.world.isSolid(tileX, tileTop, this.abilities, { ignoreOneWay: true })) {
      return true;
    }
    if (this.world.isSolid(tileX, tileBottom, this.abilities, { ignoreOneWay: true })) {
      return true;
    }
    return false;
  }

  resolvePlayerEnemyOverlap(enemy, { pushEnemy = false } = {}) {
    if(enemy?.creatureState?.physical===false||enemy?.preventGenericExecution)return false;
    if(this.combatFinisher)return false;
    // Death can happen during this update (including direct executions). Only
    // explicitly authored corpse collisions survive, never the live solid flag.
    if (enemy.dead && !enemy.isDeadCollidable?.()) return false;
    const playerRect = this.player.rect;
    const enemyRect = enemy.rect;
    const overlapX = Math.min(
      playerRect.x + playerRect.w - enemyRect.x,
      enemyRect.x + enemyRect.w - playerRect.x
    );
    const overlapY = Math.min(
      playerRect.y + playerRect.h - enemyRect.y,
      enemyRect.y + enemyRect.h - playerRect.y
    );
    if (overlapX <= 0 || overlapY <= 0) return false;
    if (pushEnemy && overlapX < overlapY) {
      const relativeDir = Math.sign(enemy.x - this.player.x);
      const dir = relativeDir || Math.sign(this.player.vx) || this.player.facing;
      if (dir !== 0) {
        const targetX = enemy.x + overlapX * dir;
        if (this.isEnemyPositionClear(enemy, targetX, enemy.y)) {
          enemy.x = targetX;
          return true;
        }
      }
    }
    if (overlapX < overlapY) {
      // Compare centers: a smaller body can overlap entirely inside a wider enemy.
      const dir = playerRect.x + playerRect.w / 2 < enemyRect.x + enemyRect.w / 2 ? -1 : 1;
      const targetX = this.player.x + overlapX * dir;
      if (this.isPlayerPositionClear(targetX, this.player.y)) {
        this.player.x = targetX;
        this.player.vx = 0;
      } else if (pushEnemy) {
        const enemyTargetX = enemy.x - overlapX * dir;
        if (this.isEnemyPositionClear(enemy, enemyTargetX, enemy.y)) {
          enemy.x = enemyTargetX;
        }
      }
    } else {
      const dir = playerRect.y + playerRect.h / 2 < enemyRect.y + enemyRect.h / 2 ? -1 : 1;
      const targetY = this.player.y + overlapY * dir;
      if (this.isPlayerPositionClear(this.player.x, targetY)) {
        this.player.y = targetY;
        this.player.vy = 0;
        if (dir < 0) {
          this.player.onGround = true;
        }
      } else if (pushEnemy) {
        const enemyTargetY = enemy.y - overlapY * dir;
        if (this.isEnemyPositionClear(enemy, enemy.x, enemyTargetY)) {
          enemy.y = enemyTargetY;
        }
      }
    }
    return true;
  }

  resolvePlayerTileOverlap(options = {}) {
    const ignoreOneWay = options.ignoreOneWay ?? true;
    const tileSize = this.world.tileSize;
    let rect = this.player.rect;
    const overlaps = [];
    const startX = Math.floor(rect.x / tileSize);
    const endX = Math.floor((rect.x + rect.w) / tileSize);
    const startY = Math.floor(rect.y / tileSize);
    const endY = Math.floor((rect.y + rect.h) / tileSize);
    for (let ty = startY; ty <= endY; ty += 1) {
      for (let tx = startX; tx <= endX; tx += 1) {
        if (this.world.isSolid(tx, ty, this.abilities, { ignoreOneWay })) {
          overlaps.push({ tx, ty });
        }
      }
    }
    overlaps.forEach(({ tx, ty }) => {
      const tileRect = {
        x: tx * tileSize,
        y: ty * tileSize,
        w: tileSize,
        h: tileSize
      };
      const overlapX = Math.min(rect.x + rect.w - tileRect.x, tileRect.x + tileRect.w - rect.x);
      const overlapY = Math.min(rect.y + rect.h - tileRect.y, tileRect.y + tileRect.h - rect.y);
      if (overlapX < overlapY) {
        const dir = rect.x < tileRect.x ? -1 : 1;
        this.player.x += overlapX * dir;
        this.player.vx = 0;
      } else {
        const dir = rect.y < tileRect.y ? -1 : 1;
        this.player.y += overlapY * dir;
        this.player.vy = 0;
        if (dir < 0) {
          this.player.onGround = true;
        }
      }
      rect = this.player.rect;
    });
    return overlaps.length > 0;
  }

  applyPlayerKnockback(enemy, strengthX = 180, strengthY = 140) {
    const knockback = Math.sign(this.player.x - enemy.x) || 1;
    this.player.vx = this.isPlayerKnockbackBlocked(knockback) ? 0 : knockback * strengthX;
    this.player.vy = -strengthY;
    this.player.onGround = false;
  }

  doesEntityOverlapAttackBox(entity, centerX, centerY, rangeX, rangeY) {
    if (!entity) return false;
    const halfW = Math.max(1, Number(entity.width || 24)) * 0.5;
    const halfH = Math.max(1, Number(entity.height || 24)) * 0.5;
    const entityLeft = entity.x - halfW;
    const entityRight = entity.x + halfW;
    const entityTop = entity.y - halfH;
    const entityBottom = entity.y + halfH;
    const boxLeft = centerX - rangeX;
    const boxRight = centerX + rangeX;
    const boxTop = centerY - rangeY;
    const boxBottom = centerY + rangeY;
    return entityLeft <= boxRight
      && entityRight >= boxLeft
      && entityTop <= boxBottom
      && entityBottom >= boxTop;
  }

  doesEntityOverlapDirectionalAttackBox(entity, originX, originY, facing, forwardRange, backRange, rangeY) {
    const safeFacing = facing >= 0 ? 1 : -1;
    const centerX = originX + safeFacing * ((forwardRange - backRange) * 0.5);
    const rangeX = (forwardRange + backRange) * 0.5;
    return this.doesEntityOverlapAttackBox(entity, centerX, originY, rangeX, rangeY);
  }



  getEntityZoneRects(entity, types = []) {
    if (!entity?.getCollisionZoneRects) return [];
    const zones = entity.getCollisionZoneRects(types);
    if (!Array.isArray(zones)) return [];
    return zones.filter((z) => Number.isFinite(z?.x) && Number.isFinite(z?.y) && Number.isFinite(z?.w) && Number.isFinite(z?.h) && z.w > 0 && z.h > 0);
  }

  doesEntityOverlapRect(entity, rect) {
    if (!entity || !rect) return false;
    const overlaps = (a, b) => a.x <= b.x + b.w && a.x + a.w >= b.x && a.y <= b.y + b.h && a.y + a.h >= b.y;
    const hurtZones = this.getEntityZoneRects(entity, ['solid-hurtbox', 'hurtbox']);
    if (hurtZones.length) {
      return hurtZones.some((zone) => overlaps(zone, rect));
    }
    const halfW = Math.max(1, Number(entity.width || this.world.tileSize * 0.5)) * 0.5;
    const halfH = Math.max(1, Number(entity.height || this.world.tileSize * 0.5)) * 0.5;
    const body = { x: entity.x - halfW, y: entity.y - halfH, w: halfW * 2, h: halfH * 2 };
    return overlaps(body, rect);
  }

  doesEntityOverlapPlayerBody(entity, paddingX = 0, paddingY = 0) {
    if (!entity || !this.player) return false;
    const playerHalfW = Math.max(1, Number(this.player.width || this.world.tileSize * 0.5)) * 0.5;
    const playerHalfH = Math.max(1, Number(this.player.height || this.world.tileSize * 0.5)) * 0.5;
    const enemyHalfW = Math.max(1, Number(entity.width || this.world.tileSize * 0.5)) * 0.5;
    const enemyHalfH = Math.max(1, Number(entity.height || this.world.tileSize * 0.5)) * 0.5;
    const overlapX = playerHalfW + enemyHalfW + Math.max(0, Number(paddingX || 0));
    const overlapY = playerHalfH + enemyHalfH + Math.max(0, Number(paddingY || 0));
    return Math.abs(entity.x - this.player.x) <= overlapX && Math.abs(entity.y - this.player.y) <= overlapY;
  }

  recordChainsawAttackDebugBox(centerX, centerY, rangeX, rangeY, label = 'chainsaw') {
    if (!this.debugMode) return;
    this.chainsawAttackDebugBoxes.push({
      x: centerX - rangeX,
      y: centerY - rangeY,
      w: rangeX * 2,
      h: rangeY * 2,
      ttl: 0.9,
      label
    });
  }

  updateChainsawAttackDebugBoxes(dt) {
    if (!this.chainsawAttackDebugBoxes.length) return;
    this.chainsawAttackDebugBoxes = this.chainsawAttackDebugBoxes
      .map((box) => ({ ...box, ttl: box.ttl - dt }))
      .filter((box) => box.ttl > 0);
  }

  drawChainsawAttackDebugBoxes(ctx) {
    if (!this.chainsawAttackDebugBoxes.length) return;
    ctx.save();
    this.chainsawAttackDebugBoxes.forEach((box) => {
      const alpha = Math.max(0.2, Math.min(1, box.ttl / 0.35));
      ctx.strokeStyle = `rgba(255, 235, 59, ${alpha.toFixed(3)})`;
      ctx.fillStyle = `rgba(255, 235, 59, ${(alpha * 0.22).toFixed(3)})`;
      ctx.lineWidth = 2;
      ctx.fillRect(box.x, box.y, box.w, box.h);
      ctx.strokeRect(box.x, box.y, box.w, box.h);
      ctx.fillStyle = `rgba(255, 255, 180, ${alpha.toFixed(3)})`;
      ctx.font = '11px Courier New';
      ctx.textAlign = 'left';
      ctx.fillText(box.label, box.x, box.y - 4);
    });
    ctx.restore();
  }


  recordWeaponDamageDebugShape(shape) {
    if ((!this.debugMode) || !shape) return;
    this.weaponDamageDebugShapes.push({ ttl: 0.9, ...shape });
  }

  updateWeaponDamageDebugShapes(dt) {
    if (!this.weaponDamageDebugShapes.length) return;
    this.weaponDamageDebugShapes = this.weaponDamageDebugShapes
      .map((shape) => ({ ...shape, ttl: shape.ttl - dt }))
      .filter((shape) => shape.ttl > 0);
  }

  drawWeaponDamageDebugShapes(ctx) {
    if (!this.weaponDamageDebugShapes.length) return;
    ctx.save();
    ctx.lineWidth = 2;
    this.weaponDamageDebugShapes.forEach((shape) => {
      const alpha = Math.max(0.12, Math.min(1, shape.ttl / 0.9));
      const fillAlpha = Math.max(0.1, alpha * 0.2);
      ctx.strokeStyle = `rgba(255, 235, 59, ${alpha.toFixed(3)})`;
      ctx.fillStyle = `rgba(255, 235, 59, ${fillAlpha.toFixed(3)})`;
      if (shape.type === 'rect') {
        ctx.fillRect(shape.x, shape.y, shape.w, shape.h);
        ctx.strokeRect(shape.x, shape.y, shape.w, shape.h);
      } else if (shape.type === 'circle') {
        ctx.beginPath();
        ctx.arc(shape.x, shape.y, shape.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (shape.type === 'polyline' && Array.isArray(shape.points) && shape.points.length > 1) {
        ctx.beginPath();
        ctx.moveTo(shape.points[0].x, shape.points[0].y);
        for (let i = 1; i < shape.points.length; i += 1) ctx.lineTo(shape.points[i].x, shape.points[i].y);
        ctx.stroke();
      }
    });
    ctx.restore();
  }


  recordHeldChainsawDebugShape() {
    if (!this.debugMode) return;
    if (!this.player || this.getActiveWeapon()?.id !== 'chainsaw') return;
    const attackRange = this.world.tileSize * 2.5;
    const forwardRange = Math.max(52, attackRange + 20);
    const backRange = 30;
    const rangeY = 58;
    const originX = this.player.x;
    const originY = this.player.y - 6;
    const centerX = originX + this.player.facing * ((forwardRange - backRange) * 0.5);
    const rangeX = (forwardRange + backRange) * 0.5;
    this.recordWeaponDamageDebugShape({ type: 'rect', x: centerX - rangeX, y: originY - rangeY, w: rangeX * 2, h: rangeY * 2 });
  }

  tryNearbyFinisher() {
    if(this.combatFinisher)return false;
    const nearby=this.enemies.filter(e=>!e.dead&&(e.creatureState?creatureFinisherHealth(e):e.health)<=1).sort((a,b)=>Math.abs(a.x-this.player.x)-Math.abs(b.x-this.player.x));
    return nearby.some(e=>tryFinisher(this,e));
  }

  handleAttack({ allowDash = true } = {}) {
    if(this.frozenCore&&(!this.frozenCore.saw||this.frozenCore.acting))return;
    if(this.combatFinisher||this.tryNearbyFinisher())return;
    if (this.sawAnchor.active) return;
    if (this.tryObstacleInteraction('attack')) return;
    if(this.getActiveWeapon()?.id==='chainsaw')commitMechanicalThrust(this.player,this.enemies);
    const attackRange = this.world.tileSize * 2.5;
    if (!this.player.onGround && this.player.aimingDown) {
      this.player.attackTimer = Math.max(this.player.attackTimer, 0.3);
      this.player.attackLungeTimer = 0;
      const thrustSpeed = MOVEMENT_MODEL.dashSpeed * 0.85;
      this.player.vx *= 0.4;
      this.player.vy = Math.max(this.player.vy, thrustSpeed);
      const range = attackRange;
      this.spawnEffect('bite', this.player.x, this.player.y + 18);
      this.audio.bite();
      this.recordFeedback('chainsaw bite', 'audio');
      this.recordFeedback('chainsaw bite', 'visual');
      const downAttackCenterX = this.player.x;
      const downAttackCenterY = this.player.y + 34;
      const downAttackRangeX = range + 18;
      const downAttackRangeY = 54;
      const downAttackRect = { x: downAttackCenterX - downAttackRangeX, y: downAttackCenterY - downAttackRangeY, w: downAttackRangeX * 2, h: downAttackRangeY * 2 };
      this.recordChainsawAttackDebugBox(downAttackCenterX, downAttackCenterY, downAttackRangeX, downAttackRangeY, 'chainsaw down');
      this.recordWeaponDamageDebugShape({ type: 'rect', ...downAttackRect });
      this.enemies.forEach((enemy) => {
        if (enemy.dead) return;
        if (this.doesEntityOverlapRect(enemy, downAttackRect)) {
          if (!this.canPlayerDamageEnemyByZones(enemy, downAttackRect, {handheldSaw:true})) return;
          if (enemy.type === 'bulwark' && !enemy.isOpen() && !this.player.equippedUpgrades.some((u) => u.tags?.includes('pierce'))) {
            return;
          }
          const hitResult=enemy.damage(1);
          if(enemy.creatureState?.physical===false||hitResult?.damage===0)return;
          this.applyChainsawSlow(enemy);
          this.audio.hit();
          spawnEnemyImpact(this,enemy);
          this.recordFeedback('hit', 'audio');
          this.recordFeedback('hit', 'visual');
          this.testHarness.recordHit();
          this.playability.recordEnemyHit(this.clock);
          if (enemy.dead) {
            if (!enemy.training) {
              this.spawnDeathDebris(enemy);
            }
            this.awardLoot(enemy);
          }
        }
      });
      if (this.boss && !this.boss.dead) {
        const dx = Math.abs(this.boss.x - this.player.x);
        const dy = this.boss.y - this.player.y;
        if (dx < range + 10 && dy > 0 && dy < 80) {
          this.boss.damage(1);
          this.applyChainsawSlow(this.boss);
          this.audio.hit();
          spawnEnemyImpact(this,this.boss);
          this.recordFeedback('hit', 'audio');
          this.recordFeedback('hit', 'visual');
          this.playability.recordEnemyHit(this.clock);
        }
      }
      this.applyChainsawBoxDamage(this.player.x, this.player.y + 20, range, 70);
      return;
    }
    this.player.attackTimer = Math.max(this.player.attackTimer, 0.25);
    const lungeRange = 220;
    let lungeTarget = null;
    let bestDist = Infinity;
    this.enemies.forEach((enemy) => {
      if (enemy.dead) return;
      const dx = enemy.x - this.player.x;
      const dy = enemy.y - this.player.y;
      const dist = Math.hypot(dx, dy);
      if (dist < bestDist && dist <= lungeRange) {
        bestDist = dist;
        lungeTarget = enemy;
      }
    });
    if (this.boss && !this.boss.dead) {
      const dx = this.boss.x - this.player.x;
      const dy = this.boss.y - this.player.y;
      const dist = Math.hypot(dx, dy);
      if (dist < bestDist && dist <= lungeRange) {
        bestDist = dist;
        lungeTarget = this.boss;
      }
    }
    if (allowDash && !mechanicalCutActive(this.player) && this.player.dashTimer <= 0) {
      const targetX = lungeTarget ? lungeTarget.x : this.player.x + this.player.facing * 60;
      const lungeDistance = this.world.tileSize * 5;
      const lungeDuration = lungeDistance / MOVEMENT_MODEL.dashSpeed;
      this.player.startLunge(targetX, {
        speed: MOVEMENT_MODEL.dashSpeed,
        duration: lungeDuration
      });
    }
    const range = attackRange;
    this.spawnEffect('bite', this.player.x + this.player.facing * 18, this.player.y - 8);
    this.audio.bite();
    this.recordFeedback('chainsaw bite', 'audio');
    this.recordFeedback('chainsaw bite', 'visual');
    const forwardAttackOriginX = this.player.x;
    const forwardAttackOriginY = this.player.y - 6;
    const forwardAttackForwardRange = Math.max(52, range + 20);
    const forwardAttackBackRange = 30;
    const forwardAttackRangeY = 58;
    const forwardAttackCenterX = forwardAttackOriginX + this.player.facing * ((forwardAttackForwardRange - forwardAttackBackRange) * 0.5);
    const forwardAttackRangeX = (forwardAttackForwardRange + forwardAttackBackRange) * 0.5;
    const forwardAttackRect = { x: forwardAttackCenterX - forwardAttackRangeX, y: forwardAttackOriginY - forwardAttackRangeY, w: forwardAttackRangeX * 2, h: forwardAttackRangeY * 2 };
    this.recordChainsawAttackDebugBox(forwardAttackCenterX, forwardAttackOriginY, forwardAttackRangeX, forwardAttackRangeY, 'chainsaw forward');
    this.recordWeaponDamageDebugShape({ type: 'rect', ...forwardAttackRect });
    this.enemies.forEach((enemy) => {
      if (enemy.dead) return;
      if (this.doesEntityOverlapRect(enemy, forwardAttackRect)) {
        if (!this.canPlayerDamageEnemyByZones(enemy, forwardAttackRect, {handheldSaw:true})) return;
        if (enemy.type === 'bulwark' && !enemy.isOpen() && !this.player.equippedUpgrades.some((u) => u.tags?.includes('pierce'))) {
          return;
        }
        const hitResult=enemy.damage(1);
        if(enemy.creatureState?.physical===false||hitResult?.damage===0)return;
        this.applyChainsawSlow(enemy);
        this.audio.hit();
        spawnEnemyImpact(this,enemy);
        this.recordFeedback('hit', 'audio');
        this.recordFeedback('hit', 'visual');
        this.testHarness.recordHit();
        this.playability.recordEnemyHit(this.clock);
        if (enemy.dead) {
          if (!enemy.training) {
            this.spawnDeathDebris(enemy);
          }
          this.awardLoot(enemy);
        }
      }
    });

    if (this.boss && !this.boss.dead) {
      const dx = this.boss.x - this.player.x;
      const dy = Math.abs(this.boss.y - this.player.y);
      if (Math.abs(dx) < range && dy < 60) {
        this.boss.damage(1);
        this.applyChainsawSlow(this.boss);
        this.audio.hit();
        spawnEnemyImpact(this,this.boss);
        this.recordFeedback('hit', 'audio');
        this.recordFeedback('hit', 'visual');
        this.playability.recordEnemyHit(this.clock);
      }
    }
    this.applyChainsawBoxDamage(this.player.x + this.player.facing * 12, this.player.y - 6, range, 50);
  }

  handleRev() {
    if(this.combatFinisher)return;
    const range = this.world.tileSize * 1.5;
    const verticalRange = this.world.tileSize * 1.2;
    const candidates = this.enemies.filter((enemy) => {
      if (enemy.dead) return false;
      const dx = enemy.x - this.player.x;
      const dy = Math.abs(enemy.y - this.player.y);
      const enemyHalfW = Math.max(1, Number(enemy?.width || 24)) * 0.5;
      const enemyHalfH = Math.max(1, Number(enemy?.height || 24)) * 0.5;
      return Math.abs(dx) < range + enemyHalfW && dy < verticalRange + enemyHalfH && enemy.health <= 1;
    });
    if (candidates.length === 0) return;
    const enemy = candidates[0];
    const variant = this.getExecutionVariant(enemy);
    this.executeEnemy(enemy, variant);
  }

  getExecutionVariant(enemy) {
    if (this.player.onWall !== 0 && this.isNearWall(enemy)) {
      return 'wall';
    }
    if (!this.player.onGround) {
      return 'air';
    }
    const facingEnemy = Math.sign(enemy.x - this.player.x) === this.player.facing;
    return facingEnemy ? 'front' : 'back';
  }

  isNearWall(enemy) {
    const tileX = Math.floor(enemy.x / this.world.tileSize);
    const tileY = Math.floor(enemy.y / this.world.tileSize);
    return this.world.isSolid(tileX + 1, tileY, this.abilities) || this.world.isSolid(tileX - 1, tileY, this.abilities);
  }

  executeEnemy(enemy, variant) {
    // Component creatures cannot bypass their defeat conditions through the
    // legacy one-hit execution fallback. Their damage adapter owns neutralization.
    if(enemy?.finisherLocked||enemy?.creatureState||enemy?.preventGenericExecution)return;
    if(this.combatFinisher||tryFinisher(this,enemy))return;
    this.testHarness.recordExecution(variant);
    if (!enemy.training) {
      if (this.enemyUsesCustomDeathState(enemy)) {
        enemy.damage(Math.max(1, Number(enemy.health || 1)));
      } else {
        enemy.dead = true;
      }
      this.awardLoot(enemy, true);
      if (!this.enemyUsesCustomDeathState(enemy)) {
        this.spawnExecutionDebris(enemy, variant);
      }
    }
    this.slowTimer = 0.12;
    if (this.pauseMenu.shake) {
      this.shakeTimer = 0.2;
      this.shakeMagnitude = 10;
    }
    this.audio.execute();
    this.spawnEffect('execute', enemy.x, enemy.y);
    this.recordFeedback('execute', 'audio');
    this.recordFeedback('execute', 'visual');
  }

  awardLoot(enemy, execution = false) {
    if (enemy?.noLootDrops) return;
    const total = enemy.lootValue + (execution ? 1 : 0);
    this.lootDrops.push(new LootDrop(enemy.x, enemy.y, total));
    if (!enemy.training) {
      this.healthDrops.push(new HealthDrop(enemy.x, enemy.y));
      this.player.addOil(0.18);
      this.player.addSuperCharge(execution ? 0.25 : 0.18);
    }
  }

  enemyUsesCustomDeathState(enemy) {
    if (!enemy) return false;
    if (enemy.creatureState || enemy.preventGenericExecution || enemy.deathStarted) return true;
    const deathStateId = typeof enemy.deathStateId === 'string' ? enemy.deathStateId : '';
    if (!deathStateId) return false;
    return Array.isArray(enemy.definition?.states)
      && enemy.definition.states.some((state) => state?.id === deathStateId);
  }

  spawnExecutionDebris(enemy, variant) {
    if (this.enemyUsesCustomDeathState(enemy)) return;
    this.spawnDeathDebris(enemy);
  }

  spawnDeathDebris(enemy) {
    if(enemy?.dead&&!enemy.creatureState)spawnEnemyImpact(this,enemy,{death:true});
    if(enemy?.creatureState||enemy?.preventGenericExecution)return;
    if(enemy?.combatDeath || this.enemyUsesCustomDeathState(enemy))return;
    if(beginModelDeath(enemy,enemy.lastDamageKind==='fire'?'burn':'ragdoll'))return;
    this.spawnEffect('splat', enemy.x, enemy.y);
    this.spawnEffect('splat', enemy.x + (Math.random() - 0.5) * 30, enemy.y + (Math.random() - 0.5) * 20);
    this.spawnEffect('splat', enemy.x + (Math.random() - 0.5) * 20, enemy.y + (Math.random() - 0.5) * 30);
  }

  updateEnemies(dt) {
    const rectsOverlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
    const playerRect = () => ({
      x: this.player.x - this.player.width / 2,
      y: this.player.y - this.player.height / 2,
      w: this.player.width,
      h: this.player.height
    });
    const resolveEnemyPlayerZoneCollision = (enemy) => {
      if(this.combatFinisher)return false;
      if (enemy?.dead && !enemy.isDeadCollidable?.()) return false;
      if (!enemy?.getCollisionZoneRects) return false;
      const zones = enemy.getCollisionZoneRects(['solid', 'solid-damage-player', 'solid-hurtbox'])
        .map((zone) => {
          const pad = 0.75;
          return {
            ...zone,
            x: zone.x - pad,
            y: zone.y - pad,
            w: zone.w + pad * 2,
            h: zone.h + pad * 2
          };
        });
      if (!zones.length) return false;
      const sweptZoneHit = (zone, currentRect) => {
        const prev = this.previousPlayerPosition;
        if (!prev || !currentRect) return null;
        const halfW = currentRect.w / 2;
        const halfH = currentRect.h / 2;
        const startX = prev.x;
        const startY = prev.y;
        const endX = this.player.x;
        const endY = this.player.y;
        const dx = endX - startX;
        const dy = endY - startY;
        if (dx === 0 && dy === 0) return null;
        const speedSq = dx * dx + dy * dy;
        const minDimension = Math.max(1, Math.min(currentRect.w, currentRect.h, zone.w, zone.h));
        if (speedSq < minDimension * minDimension) return null;
        const expanded = {
          x: zone.x - halfW,
          y: zone.y - halfH,
          w: zone.w + halfW * 2,
          h: zone.h + halfH * 2
        };
        if (startX >= expanded.x && startX <= expanded.x + expanded.w && startY >= expanded.y && startY <= expanded.y + expanded.h) {
          return null;
        }
        const invEntryX = dx > 0 ? expanded.x - startX : expanded.x + expanded.w - startX;
        const invExitX = dx > 0 ? expanded.x + expanded.w - startX : expanded.x - startX;
        const invEntryY = dy > 0 ? expanded.y - startY : expanded.y + expanded.h - startY;
        const invExitY = dy > 0 ? expanded.y + expanded.h - startY : expanded.y - startY;
        const entryX = dx === 0 ? -Infinity : invEntryX / dx;
        const exitX = dx === 0 ? Infinity : invExitX / dx;
        const entryY = dy === 0 ? -Infinity : invEntryY / dy;
        const exitY = dy === 0 ? Infinity : invExitY / dy;
        const entryTime = Math.max(entryX, entryY);
        const exitTime = Math.min(exitX, exitY);
        if (entryTime > exitTime || entryTime < 0 || entryTime > 1) return null;
        const axis = entryX > entryY ? 'x' : 'y';
        const signed = axis === 'x'
          ? (dx > 0 ? (expanded.x - endX - 0.5) : (expanded.x + expanded.w - endX + 0.5))
          : (dy > 0 ? (expanded.y - endY - 0.5) : (expanded.y + expanded.h - endY + 0.5));
        return {
          axis,
          signed,
          depth: 1000 + entryTime,
          fromTop: axis === 'y' && dy > 0
        };
      };
      let pushed = false;
      for (let i = 0; i < 4; i += 1) {
        const pRect = playerRect();
        let best = null;
        zones.forEach((zone) => {
          if (!rectsOverlap(pRect, zone)) {
            const swept = sweptZoneHit(zone, pRect);
            if (swept && (!best || swept.depth < best.depth)) best = swept;
            return;
          }
          const overlapLeft = (pRect.x + pRect.w) - zone.x;
          const overlapRight = (zone.x + zone.w) - pRect.x;
          const overlapTop = (pRect.y + pRect.h) - zone.y;
          const overlapBottom = (zone.y + zone.h) - pRect.y;
          const minX = Math.min(overlapLeft, overlapRight);
          const minY = Math.min(overlapTop, overlapBottom);
          if (!Number.isFinite(minX) || !Number.isFinite(minY) || minX <= 0 || minY <= 0) return;
          const axis = minX < minY ? 'x' : 'y';
          const depth = axis === 'x' ? minX : minY;
          const signed = axis === 'x'
            ? (overlapLeft < overlapRight ? -(depth + 0.5) : (depth + 0.5))
            : (overlapTop < overlapBottom ? -(depth + 0.5) : (depth + 0.5));
          if (!best || depth < best.depth) {
            best = { axis, depth, signed, fromTop: axis === 'y' ? overlapTop < overlapBottom : false };
          }
        });
        if (!best) break;
        pushed = true;
        if (best.axis === 'x') {
          this.player.x += best.signed;
          this.player.vx = best.signed < 0 ? Math.min(0, this.player.vx) : Math.max(0, this.player.vx);
        } else {
          this.player.y += best.signed;
          if (best.fromTop) {
            this.player.vy = Math.min(0, this.player.vy);
            this.player.onGround = true;
          } else {
            this.player.vy = Math.max(0, this.player.vy);
          }
        }
      }
      return pushed;
    };
    const enemyHasSolidZones = (enemy) => {
      if (!enemy?.getCollisionZoneRects) return false;
      return enemy.getCollisionZoneRects(['solid', 'solid-damage-player', 'solid-hurtbox']).length > 0;
    };
    const enemyDamagesPlayerInZones = (enemy) => {
      if (!enemy?.getCollisionZoneRects) return false;
      const pRect = playerRect();
      const zones = enemy.getCollisionZoneRects(['solid-damage-player', 'damage-player']);
      const melee=enemy.getMeleeAttackRect?.();if(melee)zones.push(melee);
      return zones.some((zone) => rectsOverlap(pRect, zone));
    };
    const playerCanDamageEnemyInZones = (enemy) => {
      if (!enemy?.getCollisionZoneRects) return true;
      const pRect = playerRect();
      const zones = enemy.getCollisionZoneRects(['solid-hurtbox', 'hurtbox']);
      if (!zones.length) return true;
      return zones.some((zone) => rectsOverlap(pRect, zone));
    };
    const context = {
      clipCreatureBeam:(start,target)=>clipCreatureBeam(this.world,this.abilities,start,target),
      creatureMachineTarget:source=>creatureMachineTarget(this.world,source,this.elevatorPlatforms),
      interfereCreatureMachine:(source,id)=>{if(interfereCreatureMachine(this.world,source,id,this.elevatorPlatforms))this.audio.creatureCue?.(source.creatureId,'machine-interference',{gain:.35});},
      playerCreatureHurtbox:()=>creaturePlayerHurtbox(this.player,getBuiltInActorModelVisual(this.player)),
      playerPositionClear:(x,y)=>!this.isPlayerBlockedAt(x,y,{ignoreOneWay:true}),
      chainsawNoiseActive:()=>!this.player.dead&&this.getActiveWeapon()?.id==='chainsaw'&&this.isRevHeld(this.input),
      creatureDigTarget:(source,stimulus)=>excavatorDigTarget(this.world,source,stimulus),
      strikeCreatureStructures:(source,boxes,window)=>strikeCreatureStructures(this.world,source,boxes,window,{onDestroyed:(_target,tiles)=>spawnCreatureTerrainDebris(this,source,tiles)}),
      hasCeilingAt:(x,y)=>this.world.isEnemySolid(Math.floor(x/this.world.tileSize),Math.floor((y-1)/this.world.tileSize),this.abilities),
      creatureTurnClear:(enemy,angle)=>loaderTurnClear(enemy,angle,{boxes:this.boxes,boxRect:box=>this.getBoxRect(box),player:this.player}),
      moveCreatureCargo:(enemy,dx)=>moveLoaderCargo(enemy,dx,{boxes:this.boxes,boxRect:box=>this.getBoxRect(box),boxPositionClear:(box,x,y)=>!this.isBoxBlockedAt(x,y,box),player:this.player,playerPositionClear:(x,y)=>!this.isPlayerBlockedAt(x,y,{ignoreOneWay:true}),creatureCue:(kind,cue)=>this.audio.creatureCue?.(kind,cue,{gain:.45}),commitBoxPosition:(box,oldX)=>{const original=this.world.boxes.find(b=>box.creatureCargoId?b.creatureCargoId===box.creatureCargoId:b.x===oldX&&b.y===box.y);if(original)original.x=box.x;}}),
      creaturePositionClear:(enemy,x,y)=>creaturePositionClear(this.world,this.abilities,enemy,x,y)&&creatureBodiesClear(enemy,x,y,this.enemies),
      creatureRepairTarget:source=>findCreatureRepairTarget(source,this.enemies,{creaturePositionClear:(enemy,x,y)=>creaturePositionClear(this.world,this.abilities,enemy,x,y)&&creatureBodiesClear(enemy,x,y,this.enemies),clipCreatureBeam:(start,target)=>clipCreatureBeam(this.world,this.abilities,start,target)}),
      creatureRepairContact:source=>findCreatureRepairTarget(source,this.enemies,{clipCreatureBeam:(start,target)=>clipCreatureBeam(this.world,this.abilities,start,target)},true),
      repairCreature:(source,id)=>performCreatureRepair(source,this.enemies,id,{clipCreatureBeam:(start,target)=>clipCreatureBeam(this.world,this.abilities,start,target)}),
      creatureFireTarget:source=>extinguisherFireTarget(source,this.player,this.flamethrowerImpactHeat,this.enemies,{playerFlameActive:()=>this.getActiveWeapon()?.id==='flamethrower'&&this.input.isDown('attack'),playerCreatureHurtbox:()=>creaturePlayerHurtbox(this.player,getBuiltInActorModelVisual(this.player)),clipCreatureBeam:(start,target)=>clipCreatureBeam(this.world,this.abilities,start,target)}),
      suppressCreatureFire:(source,spray)=>suppressWithSpray(source,spray,this.flamethrowerImpactHeat,this.enemies,{clipCreatureBeam:(start,target)=>clipCreatureBeam(this.world,this.abilities,start,target)}),
      alertCreatures:(source,range)=>alertNearbyCreatures(source,this.enemies,range,{clipCreatureBeam:(start,target)=>clipCreatureBeam(this.world,this.abilities,start,target)}),
      creatureDefeatEffect:enemy=>spawnEnemyImpact(this,enemy,{death:true}),
      stopCreatureAttackCues:owner=>this.audio.stopCreatureAttackCues?.(owner),
      creatureCue:(kind,cue,x,owner)=>this.audio.creatureCue?.(kind,cue,{owner,pan:Math.max(-1,Math.min(1,(x-this.player.x)/450)),gain:.45*Math.max(0,1-Math.abs(x-this.player.x)/700)}),
      spawnProjectile: this.spawnProjectile.bind(this),
      spawnBeam: this.spawnBeam.bind(this),
      spawnHomingMissile: this.spawnHomingMissile.bind(this),
      emitParticles: this.emitActionParticles.bind(this),
      playMidi: this.playActorMidi.bind(this),
      stopMidi: this.stopActorMidi.bind(this),
      playFx: this.playSfxById.bind(this),
      stopFx: this.stopSfxById.bind(this),
      spawnMinion: (x, y) => this.requestSpawn('skitter', x, y),
      canShoot: (enemy, range = 320, padding = 80) => this.canEnemyShoot(enemy, range, padding),
      canSeePlayer: (enemy, range = 220) => this.canEnemySeePlayer(enemy, range),
      isVisible: (enemy, padding = 80) => this.isEnemyVisible(enemy, padding),
      isWallAhead: (enemy, lookAhead = 6) => {
        if (!enemy) return false;
        const tileSize = this.world.tileSize;
        const dir = Math.sign(enemy.facing || 1) || 1;
        const probeX = enemy.x + dir * (enemy.width / 2 + lookAhead);
        const probeY = enemy.y;
        return this.world.isEnemySolid(
          Math.floor(probeX / tileSize),
          Math.floor(probeY / tileSize),
          this.abilities
        );
      },
      hasGroundAhead: (enemy, forward = 6, down = 4) => {
        if (!enemy) return true;
        const tileSize = this.world.tileSize;
        const dir = Math.sign(enemy.facing || 1) || 1;
        const probeX = enemy.x + dir * (enemy.width / 2 + forward);
        const probeY = enemy.y + enemy.height / 2 + down;
        return this.world.isEnemySolid(
          Math.floor(probeX / tileSize),
          Math.floor(probeY / tileSize),
          this.abilities
        );
      },
      notifyDamagedPlayer: (enemy) => enemy?.onDamagedPlayer?.(),
      actorTimerDt: dt
    };
    const revHeld = this.getActiveWeapon()?.id==='chainsaw' && this.isRevHeld(this.input) && this.player.canRev();
    const revRange = this.world.tileSize * 2.5;
    const revVerticalRange = this.world.tileSize * 2.2;
    this.enemies.forEach((enemy) => {
      tickZombieVoice(this,enemy,dt);
      if (enemy.ignitirDissolveTimer > 0) {
        enemy.ignitirDissolveTimer = Math.max(0, enemy.ignitirDissolveTimer - dt);
      }
      if (enemy.dead) {
        if(!enemy.combatDeath&&!this.enemyUsesCustomDeathState(enemy))beginModelDeath(enemy,enemy.lastDamageKind==='fire'?'burn':'ragdoll');
        if(tickModelDeath(enemy,dt,this)){this.recordPermanentEnemyDeath(enemy);return;}
        this.recordPermanentEnemyDeath(enemy);
        if (this.shouldKeepDeadEnemyVisible(enemy) && enemy.updateDeath) {
          enemy.updateDeath(dt, this.player, context);
        }
        if (enemy.isDeadCollidable?.()) {
          const hasSolidZones = enemyHasSolidZones(enemy);
          const zoneBlocked = resolveEnemyPlayerZoneCollision(enemy);
          maintainCreatureWreckSupport(enemy,this.player);
          if (!hasSolidZones && !zoneBlocked) this.resolvePlayerEnemyOverlap(enemy, { pushEnemy: false });
          if (this.isPlayerBlockedAt(this.player.x, this.player.y, { ignoreOneWay: true })) {
            this.resolvePlayerTileOverlap({ ignoreOneWay: true });
          }
        }
        return;
      }
      if(enemy.finisherLocked)return;
      if (enemy.slowTimer > 0) {
        enemy.slowTimer = Math.max(0, enemy.slowTimer - dt);
      }
      if (enemy.hitPause > 0) {
        enemy.hitPause = Math.max(0, enemy.hitPause - dt);
        enemy.updateDuringHitPause?.(dt, this.player, context);
        if (enemy.tickDamage) {
          enemy.tickDamage(dt);
        }
        resolveEnemyPlayerZoneCollision(enemy);
        if (this.isPlayerBlockedAt(this.player.x, this.player.y, { ignoreOneWay: true })) {
          this.resolvePlayerTileOverlap({ ignoreOneWay: true });
        }
        return;
      }
      const slowScale = enemy.slowTimer > 0 ? enemy.slowFactor : 1;
      const scaledDt = dt * slowScale * (enemy.itemSpeedMultiplier||1);
      enemy.update(scaledDt, this.player, context);
      if(enemy.dead)tickZombieVoice(this,enemy,0);
      this.applyEnemyGravity(enemy, scaledDt);
      if (enemy.solid) {
        this.resolveEnemyCollision(enemy);
      }

      const dx = enemy.x - this.player.x;
      const dy = enemy.y - this.player.y;
      const pRect = playerRect();
      const enemyRect = enemy?.rect || { x: enemy.x - enemy.width / 2, y: enemy.y - enemy.height / 2, w: enemy.width, h: enemy.height };
      const inBodyContact = rectsOverlap(pRect, enemyRect);
      const inZoneContact = enemyDamagesPlayerInZones(enemy);
      if (inBodyContact || inZoneContact) {
        if (!enemy.training) {
          const bodyDamage = inZoneContact
            ? (enemy.contactDamage || 1)
            : (enemy.bodyDamageEnabled === false ? 0 : (enemy.contactDamage || 1));
          const tookDamage = bodyDamage > 0 ? this.player.takeDamage(bodyDamage) : false;
          if (tookDamage) {
            context.notifyDamagedPlayer(enemy);
            this.applyPlayerKnockback(enemy);
            enemy.hitPause = 0.2;
          }
        }
      }
      if (!enemy.creatureState && revHeld && this.player.revDamageTimer <= 0) {
        if (Math.abs(dx) < revRange && Math.abs(dy) < revVerticalRange) {
          if (!playerCanDamageEnemyInZones(enemy)) {
            resolveEnemyPlayerZoneCollision(enemy);
            enemy.hitPause = Math.max(enemy.hitPause || 0, 0.03);
            return;
          }
          if (!(enemy.type === 'bulwark' && !enemy.isOpen() && !this.player.equippedUpgrades.some((u) => u.tags?.includes('pierce')))) {
            enemy.damage(1);
            this.applyChainsawSlow(enemy);
            this.player.revDamageTimer = 0.2;
            enemy.hitPause = 0.08;
            this.audio.hit();
            spawnEnemyImpact(this,enemy);
            this.recordFeedback('hit', 'audio');
            this.recordFeedback('hit', 'visual');
            this.playability.recordEnemyHit(this.clock);
            if (enemy.dead) {
              if (!enemy.training) {
                this.spawnDeathDebris(enemy);
              }
              this.awardLoot(enemy);
            }
          }
        }
      }
      const canPushEnemy = !enemy.creatureState && revHeld && Math.abs(dx) < revRange && Math.abs(dy) < revVerticalRange;
      const zoneBlocked = resolveEnemyPlayerZoneCollision(enemy);
      const solidByZones = enemyHasSolidZones(enemy);
      if (!zoneBlocked && !solidByZones) {
        this.resolvePlayerEnemyOverlap(enemy, { pushEnemy: canPushEnemy });
      }
      if (this.isPlayerBlockedAt(this.player.x, this.player.y, { ignoreOneWay: true })) {
        this.resolvePlayerTileOverlap({ ignoreOneWay: true });
      }

      if (enemy.tickDamage) {
        enemy.tickDamage(dt);
      }
    });

    if (revHeld && this.player.revDamageTimer <= 0) {
      const hits = this.applyChainsawBoxDamage(
        this.player.x + this.player.facing * 12,
        this.player.y,
        revRange,
        revVerticalRange
      );
      if (hits > 0) {
        this.player.revDamageTimer = 0.2;
      }
    }

    if (this.boss && !this.boss.dead && this.bossActive) {
      if (this.boss.ignitirDissolveTimer > 0) {
        this.boss.ignitirDissolveTimer = Math.max(0, this.boss.ignitirDissolveTimer - dt);
      }
      this.boss.simMode = this.simulationActive && this.goldenPath.active;
      if (this.boss.slowTimer > 0) {
        this.boss.slowTimer = Math.max(0, this.boss.slowTimer - dt);
      }
      const bossSlowScale = this.boss.slowTimer > 0 ? this.boss.slowFactor : 1;
      this.boss.update(dt * bossSlowScale, this.player, this.spawnProjectile.bind(this));
      if (this.boss.tickDamage) {
        this.boss.tickDamage(dt);
      }
      this.handleBossInteractions();
    }
  }

  canPlayerDamageEnemyByZones(enemy, hitRect = null, {handheldSaw=false} = {}) {
    if(enemy?.finisherLocked)return false;
    if (handheldSaw && enemy?.canReceiveSawSegment && enemy.creatureState?.physical !== false) {
      // A restrained or airborne swing still needs blade contact. Remote saw
      // impacts use their own rectangle, never the weapon remaining in Rob's hand.
      this.player.creatureSawContactPose = true;
      const segment = getBuiltInActorMechanicalSawSegment(this.player);
      if (!segment) return false;
      segment.end = clipCreatureBeam(this.world, this.abilities, segment.start, segment.end);
      return enemy.canReceiveSawSegment(segment, this.player);
    }
    if(enemy?.canReceiveContact)return enemy.canReceiveContact(hitRect,this.player);
    if (!enemy?.getCollisionZoneRects) return true;
    const zones = enemy.getCollisionZoneRects(['solid-hurtbox', 'hurtbox']);
    if (!zones.length) return true;
    if (hitRect && typeof hitRect === 'object') {
      return zones.some((zone) => zone.x < hitRect.x + hitRect.w && zone.x + zone.w > hitRect.x && zone.y < hitRect.y + hitRect.h && zone.y + zone.h > hitRect.y);
    }
    const playerRect = {
      x: this.player.x - this.player.width / 2,
      y: this.player.y - this.player.height / 2,
      w: this.player.width,
      h: this.player.height
    };
    return zones.some((zone) => zone.x < playerRect.x + playerRect.w && zone.x + zone.w > playerRect.x && zone.y < playerRect.y + playerRect.h && zone.y + zone.h > playerRect.y);
  }

  handleBossInteractions() {
    if (!this.boss || this.boss.dead) return;
    const dist = Math.hypot(this.player.x - this.boss.x, this.player.y - this.boss.y);
    if (dist > 200) return;
    const simAssist = this.simulationActive && this.goldenPath.active;
    if (this.boss.phase === 0 && this.abilities.anchor && this.input.wasPressed('throw')) {
      this.boss.triggerExposure();
      this.bossInteractions.anchor = true;
    }
    if (this.boss.phase === 1 && this.abilities.flame && this.player.flameMode && this.isRevHeld(this.input)) {
      this.boss.triggerExposure();
      this.bossInteractions.flame = true;
    }
    if (this.boss.phase === 2 && this.abilities.magboots && (this.player.onWall !== 0 || simAssist && this.isRevHeld(this.input))) {
      this.boss.triggerExposure();
      this.bossInteractions.magboots = true;
    }
    if (this.boss.phase === 3 && this.abilities.resonance && this.isRevHeld(this.input)) {
      this.boss.triggerExposure();
      this.bossInteractions.resonance = true;
    }
  }

  updateProjectiles(dt) {
    const creatureHurtbox=this.projectiles.some(p=>p.creatureScrap)?creaturePlayerHurtbox(this.player,getBuiltInActorModelVisual(this.player)):null;
    this.projectiles.forEach((projectile) => {
      if(projectile.creatureScrap){stepCreatureScrap(projectile,dt,this.world,this.abilities,this.player,creatureHurtbox);return;}
      projectile.update(dt);
      if (projectile.dead) return;
      const tileX = Math.floor(projectile.x / this.world.tileSize);
      const tileY = Math.floor(projectile.y / this.world.tileSize);
      if (this.world.isSolid(tileX, tileY, this.abilities)) {
        projectile.dead = true;
      }
    });
    this.projectiles = this.projectiles.filter((projectile) => !projectile.dead);
    this.projectiles.forEach((projectile) => {
      if(projectile.creatureScrap)return;
      const dx = projectile.x - this.player.x;
      const dy = projectile.y - this.player.y;
      if (Math.hypot(dx, dy) < 20) {
        projectile.dead = true;
        this.player.takeDamage(projectile.damage);
      }
    });
  }

  updateBeams(dt) {
    this.beams.forEach((beam) => beam.update(dt, this.world, this.player, this.abilities));
    this.beams = this.beams.filter((beam) => !beam.dead);
  }

  updateHomingMissiles(dt) {
    this.homingMissiles.forEach((missile) => missile.update(dt, this.world, this.player, this.abilities));
    this.homingMissiles = this.homingMissiles.filter((missile) => !missile.dead);
  }

  updateDebris(dt) {
    this.debris.forEach((piece) => piece.update(dt));
    this.debris = this.debris.filter((piece) => piece.life > 0);
    this.shards.forEach((shard) => shard.update(dt));
    this.shards = this.shards.filter((shard) => shard.life > 0);
  }

  updateLootDrops(dt) {
    this.lootDrops.forEach((drop) => drop.update(dt, this.world, this.abilities));
    this.lootDrops = this.lootDrops.filter((drop) => drop.life > 0 && !drop.collected);
    this.lootDrops.forEach((drop) => {
      const dist = Math.hypot(drop.x - this.player.x, drop.y - this.player.y);
      if (dist < 24) {
        drop.collect();
        this.player.loot += drop.value;
        this.audio.pickup();
        this.spawnEffect('pickup', drop.x, drop.y - 8);
        this.recordFeedback('pickup', 'audio');
        this.recordFeedback('pickup', 'visual');
      }
    });
  }

  updateHealthDrops(dt) {
    this.healthDrops.forEach((drop) => drop.update(dt, this.world, this.abilities));
    this.healthDrops = this.healthDrops.filter((drop) => drop.life > 0 && !drop.collected);
    this.healthDrops.forEach((drop) => {
      const dist = Math.hypot(drop.x - this.player.x, drop.y - this.player.y);
      if (dist < 26) {
        drop.collect();
        const before = this.player.health;
        this.player.health = Math.min(this.player.maxHealth, this.player.health + 1);
        if (this.player.health > before) {
          this.audio.pickup();
          this.spawnEffect('pickup', drop.x, drop.y - 8);
          this.recordFeedback('pickup', 'audio');
          this.recordFeedback('pickup', 'visual');
        }
      }
    });
  }

  spawnProjectile(x, y, vx, vy, damage, options = {}) {
    this.projectiles.push(new Projectile(x, y, vx, vy, damage, options));
  }

  spawnBeam(x, y, angle, options = {}) {
    this.beams.push(new Beam(x, y, angle, options));
  }

  spawnHomingMissile(x, y, angle, options = {}) {
    this.homingMissiles.push(new HomingMissile(x, y, angle, options));
  }

  showAbilityDialog(ability) {
    const lines = ABILITY_DIALOG_LINES[ability];
    if (!lines) return;
    this.dialog = new Dialog(lines);
    this.transitionTo('dialog');
    this.audio.showcase();
    this.recordFeedback('menu navigate', 'audio');
    this.recordFeedback('menu navigate', 'visual');
  }

  showSystemToast(message) {
    if (!message) return;
    this.systemPrompts.push(new SystemPrompt(message, { mode: 'toast', duration: 2 }));
  }

  showSaveStatusModal(message, { persistent = false } = {}) {
    if (!message) return;
    let root = document.getElementById('global-overlay-root');
    if (!root) {
      root = document.createElement('div');
      root.id = 'global-overlay-root';
      Object.assign(root.style, {
        position: 'fixed',
        inset: '0',
        zIndex: '2147483647',
        pointerEvents: 'none'
      });
      document.body.appendChild(root);
    }
    if (!this._saveStatusModalEl) {
      const panel = document.createElement('div');
      Object.assign(panel.style, {
        position: 'fixed',
        left: '50%',
        top: '20px',
        transform: 'translateX(-50%)',
        padding: '10px 14px',
        borderRadius: '10px',
        border: '1px solid rgba(255,255,255,0.25)',
        background: 'rgba(5,10,20,0.92)',
        color: '#fff',
        fontFamily: 'Courier New, monospace',
        fontSize: '16px',
        boxShadow: '0 10px 26px rgba(0,0,0,0.45)',
        pointerEvents: 'none'
      });
      this._saveStatusModalEl = panel;
    }
    this._saveStatusModalEl.dataset.nonBlockingOverlay = 'true';
    root.appendChild(this._saveStatusModalEl);
    this._saveStatusModalPersistent = persistent;
    this._saveStatusModalEl.style.maxWidth = 'calc(100vw - 32px)';
    this._saveStatusModalEl.style.boxSizing = 'border-box';
    this._saveStatusModalEl.style.maxHeight = '70dvh';
    this._saveStatusModalEl.style.overflowY = 'auto';
    this._saveStatusModalEl.style.whiteSpace = 'pre-wrap';
    this._saveStatusModalEl.style.overflowWrap = 'anywhere';
    this._saveStatusModalEl.style.pointerEvents = persistent ? 'auto' : 'none';
    this._saveStatusModalEl.textContent = String(message);
    if (persistent) {
      const dismiss = document.createElement('button');
      dismiss.textContent = 'Dismiss';
      dismiss.type = 'button';
      Object.assign(dismiss.style, { display: 'block', minHeight: '44px', marginTop: '12px', padding: '8px 20px' });
      dismiss.onclick = event => { event.stopPropagation(); this.hideSaveStatusModal({ force: true }); };
      this._saveStatusModalEl.appendChild(dismiss);
    }
    this._saveStatusModalEl.style.display = 'block';
    if (this._saveStatusModalTimer) {
      clearTimeout(this._saveStatusModalTimer);
      this._saveStatusModalTimer = null;
    }
    if (!persistent && /^Saved\b/i.test(String(message))) {
      this._saveStatusModalTimer = setTimeout(() => {
        this.hideSaveStatusModal();
        this._saveStatusModalTimer = null;
      }, 1400);
    }
  }

  hideSaveStatusModal({ force = false } = {}) {
    if (this._saveStatusModalPersistent && !force) return;
    this._saveStatusModalPersistent = false;
    if (this._saveStatusModalTimer) {
      clearTimeout(this._saveStatusModalTimer);
      this._saveStatusModalTimer = null;
    }
    if (this._saveStatusModalEl) {
      this._saveStatusModalEl.style.display = 'none';
      this._saveStatusModalEl.remove();
    }
  }

  async requestDebugRestartPull() {
    if (this.debugRestartInFlight) return;
    this.debugRestartInFlight = true;
    this.showSystemToast('Running git pull...');
    try {
      const response = await fetch('/__debug/restart', { method: 'POST' });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload?.ok) {
        const reason = payload?.stderr || payload?.error || `HTTP ${response.status}`;
        this.showSystemToast(`Pull failed: ${String(reason).slice(0, 80)}`);
      } else {
        this.showSystemToast('Pull complete.');
      }
    } catch (error) {
      this.showSystemToast(`Pull request failed: ${String(error).slice(0, 80)}`);
    } finally {
      this.debugRestartInFlight = false;
    }
  }

  showModalPrompt(message) {
    if (!message) return;
    this.modalPrompt = new SystemPrompt(message, { mode: 'modal' });
    // Replacing an error prompt must retain its original editor/menu destination.
    if (this.state !== 'prompt') this.promptReturnState = this.state;
    this.transitionTo('prompt');
  }

  updateSystemPrompts(dt) {
    this.systemPrompts.forEach((prompt) => prompt.update(dt));
    this.systemPrompts = this.systemPrompts.filter((prompt) => !prompt.done);
    if (this.modalPrompt) {
      this.modalPrompt.update(dt);
      if (this.modalPrompt.done) {
        this.modalPrompt = null;
      }
    }
  }

  checkPickups() {
    updateLegacyItemPickups(this);
  }

  tryNearbyInteraction() {
    return frozenCoreAction(this) || this.checkSavePoints() || this.handleSwitchInteraction();
  }

  handleContextInteract() {
    // Touch R and Xbox B/RT use nearby objects before attacking. Consume
    // the entire press (including its release and any touch hold/rev).
    if (!this.input.virtualPressed.has('attack') || this.player?.dead) return false;
    const handled = this.tryNearbyInteraction() || this.checkShops(true);
    if (handled) this.input.consumeVirtualAttack();
    return handled;
  }

  checkSavePoints() {
    let saved = false;
    this.world.savePoints.forEach((save) => {
      const dist = Math.hypot(save.x - this.player.x, save.y - this.player.y);
      if (dist < 40) {
        this.world.savePoints.forEach((point) => {
          point.active = false;
        });
        save.active = true;
        this.lastSave = { x: save.x, y: save.y - 40 };
        this.player.health = this.player.maxHealth;
        if(this.frozenCoreSaves){
          if(this.frozenCoreSaves.allowed())void this.frozenCoreSaves.saveCheckpoint();
          else if(this.frozenCore) this.showSystemToast('Checkpoint is in-session only until Cait rejoins.');
        }
        this.audio.save();
        this.spawnEffect('interact', save.x, save.y - 16);
        this.recordFeedback('interact', 'audio');
        this.recordFeedback('interact', 'visual');
        saved = true;
      }
    });
    return saved;
  }

  checkShops(interactPressed = this.input.wasPressed('interact')) {
    const nearShop = this.world.shops.find((shop) => Math.hypot(shop.x - this.player.x, shop.y - this.player.y) < 40);
    if (nearShop && interactPressed) {
      this.transitionTo('shop');
      this.audio.interact();
      this.spawnEffect('interact', nearShop.x, nearShop.y - 16);
      this.recordFeedback('interact', 'audio');
      this.recordFeedback('interact', 'visual');
      return true;
    }
    return false;
  }

  updateObjective() {
    if(this.frozenCore)return;
    if (this.gameMode === 'endless') {
      this.objective = 'Survive the endless horde.';
      return;
    }
    if (this.world.objectives.length > 0) {
      this.objective = 'Reach the objective marker.';
      return;
    }
    if (!this.abilities.anchor) {
      this.objective = 'Recover the Chainsaw Throw rig in the Tangle.';
    } else if (!this.abilities.flame) {
      this.objective = 'Enter the Foundry and claim the Flame-Saw attachment.';
    } else if (!this.abilities.magboots) {
      this.objective = 'Climb the Spire for the Mag Boots.';
    } else if (!this.abilities.resonance) {
      this.objective = 'Descend into the Hollow for the Resonance Core.';
    } else if (this.boss && !this.boss.dead) {
      this.objective = 'Enter the Rift and defeat the final boss.';
    } else {
      this.objective = 'Mission complete: Earth reclaimed.';
    }
  }

  updateBossState() {
    if (!this.boss || this.boss.dead) {
      this.bossActive = false;
      if (this.boss && this.boss.dead) {
        this.victory = true;
      }
      return;
    }
    const region = this.world.regionAt(this.player.x, this.player.y);
    if (region.id === 'rift') {
      this.bossActive = true;
    } else {
      this.bossActive = false;
    }
  }

  loadSongLibrary() {
    return listProjectFiles('music').map((entry) => {
      const payload = loadProjectFile('music', entry.name);
      return {
        id: entry.name,
        name: entry.name,
        song: payload?.data || null
      };
    }).filter((entry) => entry.song);
  }

  getLibrarySong(trackId) {
    if (!trackId) return null;
    const payload = loadProjectFile('music', trackId);
    if (!payload?.data) return null;
    return { id: trackId, name: trackId, song: payload.data };
  }

  getMusicZoneAt(tileX, tileY) {
    const zones = this.world.musicZones || [];
    return zones.find((zone) => {
      const [x, y, w, h] = zone.rect;
      return tileX >= x && tileX < x + w && tileY >= y && tileY < y + h;
    });
  }

  setActiveMusicTrack(trackId, { volume = 1, loop = true, restart = false, offsetMs = 0, fadeIn = this.musicFadeDuration, fadeOut = this.musicFadeDuration } = {}) {
    const targetVolume = Math.max(0, Math.min(1, Number(volume ?? 1)));
    if (trackId && trackId === this.activeMusicTrackId && !restart) {
      this.musicPlayers
        .filter((player) => player.trackId === trackId)
        .forEach((player) => player.setFade(targetVolume, fadeIn));
      return;
    }
    this.musicPlayers.forEach((player) => {
      if(player.targetVolume!==0 || fadeOut===0)player.setFade(0, fadeOut);
    });
    this.activeMusicTrackId = trackId || null;
    const preloadToken = ++this.musicPreloadToken;
    if (!trackId) return;
    const libraryEntry = this.getLibrarySong(trackId);
    if (!libraryEntry) return;
    Promise.resolve(this.audio?.preloadSongResources?.(libraryEntry.song))
      .catch(() => null)
      .then(() => {
        if (preloadToken !== this.musicPreloadToken) return;
        if (trackId !== this.activeMusicTrackId) return;
        const player = isAudioMusic(libraryEntry.song)?new AudioMusicPlayer(this.audio):new MidiSongPlayer(this.audio);
        player.setSong(libraryEntry.song, trackId, { loop, offsetMs });
        player.setFade(targetVolume, fadeIn);
        this.musicPlayers.push(player);
      });
  }

  playActorMidi(trackId, { fadeMs = 250, volume = 1, offsetMs = 0 } = {}) {
    if (this.cutsceneMusicTrackId || this.cutscenePlayer?.active) return;
    const resolvedTrackId = String(trackId || '').trim();
    if (!resolvedTrackId) return;
    if (!this.getLibrarySong(resolvedTrackId)) return;
    this.actorMusicOverrideTrackId = resolvedTrackId;
    const previousFadeDuration = this.musicFadeDuration;
    this.musicFadeDuration = Math.max(0, Number(fadeMs || 0)) / 1000;
    this.setActiveMusicTrack(resolvedTrackId, { volume, offsetMs });
    this.musicFadeDuration = previousFadeDuration;
  }

  stopActorMidi(trackId = '', { fadeMs = 250 } = {}) {
    if (this.cutsceneMusicTrackId || this.cutscenePlayer?.active) return;
    const resolvedTrackId = String(trackId || '').trim();
    if (resolvedTrackId && resolvedTrackId !== this.actorMusicOverrideTrackId && resolvedTrackId !== this.activeMusicTrackId) return;
    this.actorMusicOverrideTrackId = null;
    const previousFadeDuration = this.musicFadeDuration;
    this.musicFadeDuration = Math.max(0, Number(fadeMs || 0)) / 1000;
    this.setActiveMusicTrack(null);
    this.musicFadeDuration = previousFadeDuration;
  }

  playCutsceneMidi(trackId, { fadeMs = 120, volume = 1, offsetMs = 0 } = {}) {
    const resolvedTrackId = String(trackId || '').trim();
    if (!resolvedTrackId) return;
    if (!this.getLibrarySong(resolvedTrackId)) return;
    this.cutsceneMusicTrackId = resolvedTrackId;
    const previousFadeDuration = this.musicFadeDuration;
    this.musicFadeDuration = Math.max(0, Number(fadeMs || 0)) / 1000;
    this.setActiveMusicTrack(resolvedTrackId, { volume, loop: false, restart: true, offsetMs });
    this.musicFadeDuration = previousFadeDuration;
  }

  stopCutsceneMidi(trackId = '', { fadeMs = 120 } = {}) {
    const resolvedTrackId = String(trackId || '').trim();
    if (resolvedTrackId && resolvedTrackId !== this.cutsceneMusicTrackId && resolvedTrackId !== this.activeMusicTrackId) return;
    if (!this.cutsceneMusicTrackId && resolvedTrackId && resolvedTrackId !== this.activeMusicTrackId) return;
    this.cutsceneMusicTrackId = null;
    this.stopAllCutsceneMidiLayers({ fadeMs });
    const previousFadeDuration = this.musicFadeDuration;
    this.musicFadeDuration = Math.max(0, Number(fadeMs || 0)) / 1000;
    this.setActiveMusicTrack(null);
    this.musicFadeDuration = previousFadeDuration;
  }

  playCutsceneMidiLayer(layerKey, trackId, { fadeMs = 120, volume = 1, offsetMs = 0, loop = false } = {}) {
    const key = String(layerKey || trackId || '').trim();
    const resolvedTrackId = String(trackId || '').trim();
    if (!key || !resolvedTrackId) return;
    const preparedEntry = this.preparedCutsceneAudio?.music?.get(resolvedTrackId) || null;
    const libraryEntry = preparedEntry || this.getLibrarySong(resolvedTrackId);
    if (!libraryEntry) return;
    this.stopCutsceneMidiLayer(key, { fadeMs: 0 });
    const token = ++this.cutsceneMidiLayerToken;
    const targetVolume = Math.max(0, Math.min(1, Number(volume ?? 1)));
    this.cutsceneMidiLayers.set(key, { key, trackId: resolvedTrackId, player: null, token });
    const createLayerPlayer = () => {
      const entry = this.cutsceneMidiLayers.get(key);
      if (!entry || entry.token !== token) return;
      const player = isAudioMusic(libraryEntry.song)?new AudioMusicPlayer(this.audio):new MidiSongPlayer(this.audio);
      player.setSong(libraryEntry.song, resolvedTrackId, { loop, offsetMs });
      player.layerKey = key;
      player.setFade(targetVolume, Math.max(0, Number(fadeMs || 0)) / 1000);
      entry.player = player;
    };
    if (preparedEntry) {
      createLayerPlayer();
      return;
    }
    Promise.resolve(this.audio?.preloadSongResources?.(libraryEntry.song))
      .catch(() => null)
      .then(createLayerPlayer);
  }

  setCutsceneMidiLayerVolume(layerKey, volume) {
    const entry = this.cutsceneMidiLayers.get(String(layerKey || '').trim());
    const targetVolume = Math.max(0, Math.min(1, Number(volume ?? 1)));
    entry?.player?.setFade(targetVolume, 0.03);
  }

  stopCutsceneMidiLayer(layerKey, { fadeMs = 120 } = {}) {
    const key = String(layerKey || '').trim();
    if (!key) return;
    const entry = this.cutsceneMidiLayers.get(key);
    if (!entry) return;
    entry.token = ++this.cutsceneMidiLayerToken;
    if (entry.player) {
      entry.player.setFade(0, Math.max(0, Number(fadeMs || 0)) / 1000);
      this.musicPlayers.push(entry.player);
    }
    this.cutsceneMidiLayers.delete(key);
  }

  stopAllCutsceneMidiLayers({ fadeMs = 120 } = {}) {
    Array.from(this.cutsceneMidiLayers.keys()).forEach((key) => {
      this.stopCutsceneMidiLayer(key, { fadeMs });
    });
  }

  getSfxDocument(fxId) {
    const resolvedFxId = String(fxId || '').trim();
    if (!resolvedFxId) return null;
    if (this.sfxDocumentCache.has(resolvedFxId)) return this.sfxDocumentCache.get(resolvedFxId);
    const payload = loadProjectFile('sfx', resolvedFxId);
    const data = payload?.data && typeof payload.data === 'object' ? payload.data : null;
    this.sfxDocumentCache.set(resolvedFxId, data);
    return data;
  }

  async prepareCutsceneAudioResources(document = {}) {
    await prepareCutsceneModels(document);
    const startedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const assets = Array.isArray(document?.assets) ? document.assets : [];
    const clips = Array.isArray(document?.clips) ? document.clips : [];
    const assetById = new Map(assets.map((asset) => [asset?.id, asset]));
    const musicIds = new Set();
    const preparedMusic = new Map();
    const sfxIds = new Set();
    clips.forEach((clip) => {
      if (!clip || (clip.type !== 'music' && clip.type !== 'sfx')) return;
      const asset = assetById.get(clip.assetId) || null;
      const ref = String(asset?.ref || clip.assetId || '').trim();
      if (!ref) return;
      if (clip.type === 'music') {
        const song = getEmbeddedCutsceneMusic(asset);
        if (song) preparedMusic.set(ref, {id: ref, name: asset.name || ref, song});
        else musicIds.add(ref);
      }
      if (clip.type === 'sfx') sfxIds.add(ref);
    });
    const preparedSfx = new Map();
    const loads = [];
    await Promise.all([...musicIds].filter(id=>!preparedMusic.has(id)).map(id=>hydrateProjectFilePayload('music',id)));
    await Promise.all([...sfxIds].map(id=>hydrateProjectFilePayload('sfx',id)));
    musicIds.forEach((trackId) => {
      if (preparedMusic.has(trackId)) return;
      const libraryEntry = this.getLibrarySong(trackId);
      if (libraryEntry?.song) {
        preparedMusic.set(trackId, libraryEntry);
        loads.push(Promise.resolve(this.audio?.preloadSongResources?.(libraryEntry.song)).catch(() => null));
      }
    });
    sfxIds.forEach((fxId) => {
      const sfx = this.getSfxDocument(fxId);
      if (sfx) {
        preparedSfx.set(fxId, sfx);
        loads.push(Promise.resolve(this.audio?.preloadSfxDocument?.(sfx)).catch(() => null));
      }
    });
    if (loads.length) await Promise.all(loads);
    this.preparedCutsceneAudio = {
      music: preparedMusic,
      sfx: preparedSfx,
      preparedAt: Date.now(),
      preloadMs: Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - startedAt)
    };
  }

  playSfxById(fxId, options = {}) {
    const resolvedFxId = String(fxId || '').trim();
    const document = this.preparedCutsceneAudio?.sfx?.get(resolvedFxId) || this.getSfxDocument(resolvedFxId);
    if (!document) return;
    const key = options.key ? `${resolvedFxId}:${options.key}` : '';
    const existing = key ? this.audio.activeSfxSources?.get?.(key) : null;
    if (existing) {
      existing.setVolume?.(Math.max(0, Number(options.volume ?? 1)));
      existing.setPitchCents?.(Number(options.pitchCents || 0));
      return;
    }
    this.audio.playSfxDocument(document, {
      id: key || (options.loop ? resolvedFxId : ''),
      volume: Math.max(0, Number(options.volume ?? 1)),
      pitchCents: Number(options.pitchCents || 0),
      pan: Number(options.pan || 0),
      loop: Boolean(options.loop)
    }).catch(() => {});
  }

  stopSfxById(fxId = '', options = {}) {
    const resolvedFxId = String(fxId || '').trim();
    if (!resolvedFxId && options.key) {
      const suffix = `:${options.key}`;
      Array.from(this.audio.activeSfxSources?.keys?.() || [])
        .filter((key) => key.endsWith(suffix))
        .forEach((key) => this.audio.stopSfx(key));
      return;
    }
    if (!resolvedFxId) {
      this.audio.stopSfx('');
      return;
    }
    if (options.key) {
      this.audio.stopSfx(`${resolvedFxId}:${options.key}`);
      return;
    }
    Array.from(this.audio.activeSfxSources?.keys?.() || [])
      .filter((key) => key === resolvedFxId || key.startsWith(`${resolvedFxId}:`))
      .forEach((key) => this.audio.stopSfx(key));
  }

  setSfxVolumeById(fxId = '', { key = '', volume = 1 } = {}) {
    const resolvedFxId = String(fxId || '').trim();
    if (!resolvedFxId) return;
    const resolvedKey = key ? `${resolvedFxId}:${key}` : resolvedFxId;
    const handle = this.audio.activeSfxSources?.get?.(resolvedKey);
    handle?.setVolume?.(Math.max(0, Number(volume ?? 1)));
  }

  stopProjectBrowserMusicPreview() {
    this.projectBrowserMusicPreviewToken += 1;
    if (!this.projectBrowserMusicPreviewPlayer) return;
    this.projectBrowserMusicPreviewPlayer.setFade(0, 0.25);
    this.musicPlayers.push(this.projectBrowserMusicPreviewPlayer);
    this.projectBrowserMusicPreviewPlayer = null;
  }

  playProjectBrowserMusicPreview(trackId, songData) {
    if (!songData || typeof songData !== 'object') return;
    this.stopProjectBrowserMusicPreview();
    const previewToken = ++this.projectBrowserMusicPreviewToken;
    Promise.resolve(this.audio?.preloadSongResources?.(songData))
      .catch(() => null)
      .then(() => {
        if (previewToken !== this.projectBrowserMusicPreviewToken) return;
        const player = isAudioMusic(songData)?new AudioMusicPlayer(this.audio):new MidiSongPlayer(this.audio);
        player.setSong(songData, trackId || 'preview-track');
        player.setFade(1, 0.12);
        this.projectBrowserMusicPreviewPlayer = player;
      });
  }

  updateMusicZones(dt, tileX, tileY) {
    if (this.cutsceneMusicTrackId || this.cutscenePlayer?.active) {
      this.updateActiveMusicPlayers(dt);
      return;
    }
    if (!this.actorMusicOverrideTrackId) {
      const zone = this.getMusicZoneAt(tileX, tileY);
      this.setActiveMusicTrack(zone?.track || null);
    }
    this.updateActiveMusicPlayers(dt);
  }

  updateActiveMusicPlayers(dt) {
    this.cutsceneMidiLayers.forEach((entry, key) => {
      if (!entry.player) return;
      entry.player.update(dt);
      if (entry.player.finished || (entry.player.volume <= 0 && entry.player.targetVolume === 0)) {
        this.cutsceneMidiLayers.delete(key);
      }
    });
    this.musicPlayers.forEach((player) => player.update(dt));
    this.musicPlayers = this.musicPlayers.filter((player) => !(player.volume <= 0 && player.targetVolume === 0));
  }

  updateProjectBrowserMusicPreview(dt) {
    if (!this.projectBrowserMusicPreviewPlayer) return;
    this.projectBrowserMusicPreviewPlayer.update(dt);
    if (this.projectBrowserMusicPreviewPlayer.volume <= 0 && this.projectBrowserMusicPreviewPlayer.targetVolume === 0) {
      this.projectBrowserMusicPreviewPlayer = null;
    }
  }


  resetTriggerState() {
    this.triggerState = { byId: new Map(), startupPending: new Set(), pending: [], pendingIds: new Set() };
    (this.world.triggers || []).forEach((trigger, index) => {
      const id = trigger.id || `trigger-${index}`;
      this.triggerState.byId.set(id, {
        inside: false,
        roomInside: false,
        roomClear: false,
        firedStartup: false,
        fired: false,
        active: false,
        queue: []
      });
      if (trigger.condition === 'On level start') {
        this.triggerState.startupPending.add(id);
      }
    });
    this.activeTriggerText = null;
  }

  runStartupTriggers() {
    const candidates = [];
    this.ensureTriggerSchedulerState();
    (this.world.triggers || []).forEach((trigger, index) => {
      const id = trigger.id || `trigger-${index}`;
      if (trigger.condition !== 'On level start') return;
      if (!this.triggerState.startupPending.has(id)) return;
      this.triggerState.startupPending.delete(id);
      const state = this.getTriggerRuntimeState(id);
      if (state.firedStartup) return;
      state.firedStartup = true;
      this.triggerState.byId.set(id, state);
      candidates.push({ trigger, triggerId: id });
    });
    this.dispatchTriggerCandidates(candidates);
  }

  getTriggerAtTile(tileX, tileY) {
    return (this.world.triggers || []).find((trigger) => {
      const [x, y, w, h] = trigger.rect || [0, 0, 0, 0];
      return tileX >= x && tileX < x + w && tileY >= y && tileY < y + h;
    }) || null;
  }

  updateWorldTriggers(tileX, tileY) {
    const playerRoomIndex = this.world.roomAtTile?.(tileX, tileY);
    const candidates = [];
    (this.world.triggers || []).forEach((trigger, index) => {
      const id = trigger.id || `trigger-${index}`;
      const state = this.getTriggerRuntimeState(id);
      const [x, y, w, h] = trigger.rect || [0, 0, 0, 0];
      const isInside = tileX >= x && tileX < x + w && tileY >= y && tileY < y + h;
      const triggerRoomIndex = this.world.roomAtTile?.(x, y);
      const isInTriggerRoom = triggerRoomIndex != null && playerRoomIndex != null && triggerRoomIndex === playerRoomIndex;
      const roomClear = isInTriggerRoom && this.isRoomCleared(triggerRoomIndex);
      if (trigger.musicTrigger === true && trigger.stopAllMusicOnEnter && isInTriggerRoom && !state.roomInside) {
        const musicAction = Array.isArray(trigger.actions)
          ? trigger.actions.find((action) => action?.type === 'play-midi')
          : null;
        this.stopActorMidi('', {
          fadeMs: Math.max(0, Number(musicAction?.params?.fadeMs ?? 250))
        });
      }
      if (trigger.condition === 'When player enters this location' && isInside && !state.inside) {
        candidates.push({ trigger, triggerId: id });
      } else if (trigger.condition === 'When player enters this room' && isInTriggerRoom && !state.roomInside) {
        candidates.push({ trigger, triggerId: id });
      } else if (trigger.condition === 'When all enemies in this room are dead' && roomClear && !state.roomClear) {
        candidates.push({ trigger, triggerId: id });
      } else if (trigger.condition === 'When player presses attack' && isInside && this.input.wasPressed('attack')) {
        candidates.push({ trigger, triggerId: id });
      } else if (trigger.condition === 'When player presses jump' && isInside && this.input.wasPressed('jump')) {
        candidates.push({ trigger, triggerId: id });
      } else if (trigger.condition === 'When player ducks' && isInside && this.input.wasPressed('down')) {
        candidates.push({ trigger, triggerId: id });
      } else if (trigger.condition === 'When player holds attack' && isInside && this.input.isDown('attack')) {
        candidates.push({ trigger, triggerId: id });
      }
      if (trigger.musicTrigger === true && (trigger.stopMusicOnLeave || trigger.stopAllMusicOnLeave) && state.roomInside && !isInTriggerRoom) {
        const musicAction = Array.isArray(trigger.actions)
          ? trigger.actions.find((action) => action?.type === 'play-midi')
          : null;
        const stopTrackId = trigger.stopAllMusicOnLeave ? '' : (musicAction?.params?.trackId || '');
        this.stopActorMidi(stopTrackId, {
          fadeMs: Math.max(0, Number(musicAction?.params?.fadeMs ?? 250))
        });
      }
      if (trigger.musicTrigger === true && Array.isArray(trigger.actions)) {
        const musicAction = trigger.actions.find((action) => action?.type === 'play-midi');
        const falloffTiles = Math.max(0, Number(musicAction?.params?.falloffRangeTiles || 0));
        if (musicAction && falloffTiles > 0) {
          const centerX = (x + w / 2) * this.world.tileSize;
          const centerY = (y + h / 2) * this.world.tileSize;
          const distance = Math.hypot(this.player.x - centerX, this.player.y - centerY);
          const falloffPx = falloffTiles * this.world.tileSize;
          const maxVolume = Math.max(0, Math.min(1, Number(musicAction.params.volume ?? 1)));
          const volume = isInTriggerRoom
            ? Math.max(0, Math.min(maxVolume, maxVolume * (1 - distance / Math.max(1, falloffPx))))
            : 0;
          if (volume > 0.001) {
            this.playActorMidi(musicAction.params.trackId || '', {
              fadeMs: Math.max(0, Number(musicAction.params.fadeMs ?? 250)),
              volume
            });
            state.falloffMusicActive = true;
          } else if (state.falloffMusicActive) {
            this.stopActorMidi(musicAction.params.trackId || '', {
              fadeMs: Math.max(0, Number(musicAction.params.fadeMs ?? 250))
            });
            state.falloffMusicActive = false;
          }
        }
      }
      state.inside = isInside;
      state.roomInside = isInTriggerRoom;
      state.roomClear = roomClear;
      this.triggerState.byId.set(id, state);
    });
    this.dispatchTriggerCandidates(candidates);
  }

  isRoomCleared(roomIndex) {
    if (roomIndex == null) return false;
    const tileSize = this.world?.tileSize || 32;
    const entities = [...(this.enemies || [])];
    if (this.boss) entities.push(this.boss);
    const livingEnemies = entities.filter((enemy) => enemy && !enemy.dead && !enemy.training);
    if (!livingEnemies.length) return true;
    return !livingEnemies.some((enemy) => {
      const enemyTileX = Math.floor((enemy.x || 0) / tileSize);
      const enemyTileY = Math.floor((enemy.y || 0) / tileSize);
      return this.world.roomAtTile?.(enemyTileX, enemyTileY) === roomIndex;
    });
  }

  getRoomDoorTiles(roomIndex) {
    const room = this.world.getRoomBounds?.(roomIndex);
    if (!room) return [];
    const tiles = [];
    const seen = new Set();
    const addDoorTile = (x, y) => {
      if (this.world.getTile(x, y) !== 'D') return;
      const key = `${x},${y}`;
      if (seen.has(key)) return;
      seen.add(key);
      tiles.push({ x, y });
    };
    for (let x = room.minX; x <= room.maxX; x += 1) {
      addDoorTile(x, room.minY - 1);
      addDoorTile(x, room.maxY + 1);
    }
    for (let y = room.minY; y <= room.maxY; y += 1) {
      addDoorTile(room.minX - 1, y);
      addDoorTile(room.maxX + 1, y);
    }
    return tiles;
  }

  setRoomDoorsLocked(roomIndex, locked) {
    this.getRoomDoorTiles(roomIndex).forEach(({ x, y }) => this.world.setDoorLocked(x, y, locked));
  }

  getDoorClusterAtTile(tileX, tileY) {
    if (this.world.getTile(tileX, tileY) !== 'D') return null;
    const stack = [{ x: tileX, y: tileY }];
    const visited = new Set([`${tileX},${tileY}`]);
    const tiles = [];
    let minX = tileX;
    let maxX = tileX;
    let minY = tileY;
    let maxY = tileY;
    while (stack.length) {
      const current = stack.pop();
      tiles.push(current);
      minX = Math.min(minX, current.x);
      maxX = Math.max(maxX, current.x);
      minY = Math.min(minY, current.y);
      maxY = Math.max(maxY, current.y);
      [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1]
      ].forEach(([dx, dy]) => {
        const nextX = current.x + dx;
        const nextY = current.y + dy;
        if(nextX<0||nextY<0||nextX>=this.world.width||nextY>=this.world.height)return;
        if (this.world.getTile(nextX, nextY) !== 'D') return;
        const key = `${nextX},${nextY}`;
        if (visited.has(key)) return;
        visited.add(key);
        stack.push({ x: nextX, y: nextY });
      });
    }
    const width = maxX - minX + 1;
    const height = maxY - minY + 1;
    const orientation = width >= height ? 'horizontal' : 'vertical';
    return {
      tiles,
      key: tiles.map(({ x, y }) => `${x},${y}`).sort().join('|'),
      minX,
      minY,
      maxX,
      maxY,
      width,
      height,
      horizontal: orientation === 'horizontal',
      orientation
    };
  }

  getDoorVisualState(clusterKey) {
    let state = this.doorVisualStates.get(clusterKey);
    if (!state) {
      state = { open: 0 };
      this.doorVisualStates.set(clusterKey, state);
    }
    return state;
  }

  updateDoorVisualStates(dt) {
    const tileSize = this.world.tileSize;
    const playerTileX = Math.floor(this.player.x / tileSize);
    const playerTileY = Math.floor(this.player.y / tileSize);
    const activeCluster = this.world.getTile(playerTileX, playerTileY) === 'D'
      ? this.getDoorClusterAtTile(playerTileX, playerTileY)
      : null;
    const activeKey = activeCluster?.key || null;
    const touched = new Set();
    for (let y = 0; y < this.world.height; y += 1) {
      for (let x = 0; x < this.world.width; x += 1) {
        if (this.world.getTile(x, y) !== 'D') continue;
        const cluster = this.getDoorClusterAtTile(x, y);
        if (!cluster || touched.has(cluster.key)) continue;
        touched.add(cluster.key);
        const isLocked = cluster.tiles.some(({ x: doorX, y: doorY }) => this.world.isDoorLocked(doorX, doorY));
        const state = this.getDoorVisualState(cluster.key);
        const native3D=this.world.scene3d?.enabled&&this.world.scene3d?.tileStyle==='lab-blue';
        const near3D=native3D&&Math.abs(this.player.x-(cluster.minX+cluster.width/2)*tileSize)<=tileSize*1.7+cluster.width*tileSize/2&&
          Math.abs(this.player.y-(cluster.minY+cluster.height/2)*tileSize)<=tileSize*1.5+cluster.height*tileSize/2;
        const targetOpen = !isLocked && (cluster.key === activeKey||cluster.key===this.doorTransition?.clusterKey||near3D||isCaitHoldingDoorCluster(this,cluster)) ? 1 : 0;
        const speed = targetOpen > state.open ? 8 : 6;
        if(this.frozenCore)state.open=targetOpen>state.open?Math.min(1,state.open+dt*speed):Math.max(0,state.open-dt*speed);
        else state.open += (targetOpen - state.open) * Math.min(1, dt * speed);
      }
    }
    Array.from(this.doorVisualStates.keys()).forEach((key) => {
      if (!touched.has(key)) this.doorVisualStates.delete(key);
    });
  }

  ensureTriggerSchedulerState() {
    if (!this.triggerState) {
      this.triggerState = { byId: new Map(), startupPending: new Set(), pending: [], pendingIds: new Set() };
    }
    if (!this.triggerState.byId) this.triggerState.byId = new Map();
    if (!this.triggerState.startupPending) this.triggerState.startupPending = new Set();
    if (!Array.isArray(this.triggerState.pending)) this.triggerState.pending = [];
    if (!this.triggerState.pendingIds) this.triggerState.pendingIds = new Set();
  }

  createTriggerRuntimeState() {
    return {
      inside: false,
      roomInside: false,
      roomClear: false,
      firedStartup: false,
      fired: false,
      active: false,
      queue: []
    };
  }

  getTriggerRuntimeState(triggerId) {
    this.ensureTriggerSchedulerState();
    let state = this.triggerState.byId.get(triggerId);
    if (!state) {
      state = this.createTriggerRuntimeState();
      this.triggerState.byId.set(triggerId, state);
    }
    return state;
  }

  triggerHasCutsceneAction(trigger) {
    return Array.isArray(trigger?.actions) && trigger.actions.some((action) => action?.type === 'play-cutscene');
  }

  canScheduleTrigger(trigger, triggerId) {
    const state = this.getTriggerRuntimeState(triggerId);
    if (trigger?.fireOnce && state.fired) return false;
    if (state.active) return false;
    if (this.triggerState.pendingIds.has(triggerId)) return false;
    return true;
  }

  queuePendingTrigger(trigger, triggerId) {
    if (!this.canScheduleTrigger(trigger, triggerId)) return false;
    this.triggerState.pending.push({ trigger, triggerId });
    this.triggerState.pendingIds.add(triggerId);
    return true;
  }

  dispatchTriggerCandidates(candidates = []) {
    this.ensureTriggerSchedulerState();
    const eligible = candidates.filter(({ trigger, triggerId }) => this.canScheduleTrigger(trigger, triggerId));
    if (!eligible.length) return;
    const cutscenes = eligible.filter(({ trigger }) => this.triggerHasCutsceneAction(trigger));
    const others = eligible.filter(({ trigger }) => !this.triggerHasCutsceneAction(trigger));
    const ordered = [...cutscenes, ...others];
    if (this.cutscenePlayer?.active) {
      ordered.forEach(({ trigger, triggerId }) => this.queuePendingTrigger(trigger, triggerId));
      return;
    }
    if (cutscenes.length) {
      ordered.slice(1).forEach(({ trigger, triggerId }) => this.queuePendingTrigger(trigger, triggerId));
      this.fireTrigger(cutscenes[0].trigger, cutscenes[0].triggerId);
      return;
    }
    ordered.forEach(({ trigger, triggerId }) => this.fireTrigger(trigger, triggerId));
  }

  drainPendingTriggers() {
    this.ensureTriggerSchedulerState();
    if (this.cutscenePlayer?.active) return;
    while (this.triggerState.pending.length && !this.cutscenePlayer?.active) {
      const nextCutsceneIndex = this.triggerState.pending.findIndex(({ trigger }) => this.triggerHasCutsceneAction(trigger));
      const index = nextCutsceneIndex >= 0 ? nextCutsceneIndex : 0;
      const [next] = this.triggerState.pending.splice(index, 1);
      if (!next) return;
      this.triggerState.pendingIds.delete(next.triggerId);
      if (!this.canScheduleTrigger(next.trigger, next.triggerId)) continue;
      this.fireTrigger(next.trigger, next.triggerId);
    }
  }

  fireTrigger(trigger, triggerId) {
    const state = this.getTriggerRuntimeState(triggerId);
    if (trigger?.fireOnce && state.fired) return;
    if (state.active) return;
    const queue = Array.isArray(trigger.actions) ? trigger.actions.map((action) => ({ ...action, params: { ...(action.params || {}) } })) : [];
    if (!queue.length) {
      state.queue = [];
      state.active = false;
      this.triggerState.byId.set(triggerId, state);
      return;
    }
    state.active = true;
    state.queue = queue;
    if (trigger?.fireOnce) {
      state.fired = true;
    }
    this.triggerState.byId.set(triggerId, state);
    this.processNextTriggerAction(triggerId, trigger);
  }

  processNextTriggerAction(triggerId, trigger) {
    const state = this.triggerState.byId.get(triggerId);
    if (!state) return;
    if (!state.queue.length) {
      state.active = false;
      this.triggerState.byId.set(triggerId, state);
      this.drainPendingTriggers();
      return;
    }
    const action = state.queue.shift();
    this.executeTriggerAction(action, trigger, () => this.processNextTriggerAction(triggerId, trigger), triggerId);
  }

  executeTriggerAction(action, trigger, onDone, triggerId = '') {
    const params = action?.params || {};
    const [x, y, w, h] = trigger?.rect || [0, 0, 1, 1];
    const centerX = (x + Math.floor(w / 2) + 0.5) * this.world.tileSize;
    const centerY = (y + Math.floor(h / 2) + 0.5) * this.world.tileSize;
    if (!action?.type) {
      onDone();
      return;
    }
    if (action.type === 'spawn-enemy') {
      const enemyType = params.enemyType || 'practice';
      const worldX = centerX + (Number(params.offsetX || 0) * this.world.tileSize);
      const worldY = centerY + (Number(params.offsetY || 0) * this.world.tileSize);
      this.spawnEnemyByType(enemyType, worldX, worldY);
      onDone();
      return;
    }
    if (action.type === 'spawn-companion') {
      const worldX = centerX + (Number(params.offsetX || 0) * this.world.tileSize);
      const worldY = centerY + (Number(params.offsetY || 0) * this.world.tileSize);
      this.spawnFriendlyCompanion(worldX, worldY, { assistEnabled: params.assistEnabled !== false });
      onDone();
      return;
    }
    if (action.type === 'remove-companion') {
      this.removeFriendlyCompanion();
      onDone();
      return;
    }
    if (action.type === 'set-companion-assist') {
      if (this.friendlyCompanion) {
        this.friendlyCompanion.assistEnabled = params.enabled !== false;
      }
      onDone();
      return;
    }
    if (action.type === 'snap-companion') {
      onDone();
      return;
    }
    if (action.type === 'load-level') {
      const levelName = params.levelName;
      const completeLoad = () => {
        if (levelName) {
          const payload = loadProjectFile('levels', levelName);
          if (payload?.data) {
            this.applyWorldData(payload.data);
            if (Number.isFinite(params.spawnX) && Number.isFinite(params.spawnY)) {
              this.world.spawn = { x: Math.floor(params.spawnX), y: Math.floor(params.spawnY) };
              this.world.spawnPoint = {
                x: (Math.floor(params.spawnX) + 0.5) * this.world.tileSize,
                y: (Math.floor(params.spawnY) + 0.5) * this.world.tileSize
              };
            }
            this.resetRun({ playtest: false, startWithEverything: true });
          }
        }
        onDone();
      };
      if (params.useFade === false) {
        completeLoad();
      } else {
        setTimeout(() => completeLoad(), 300);
      }
      return;
    }
    if(action.type==='set-menu-variables'){
      void setMenuProgress(this,params.variables||{}).then(onDone).catch(error=>{this.showSystemToast?.(error.message);onDone();});return;
    }
    if(action.type==='open-menu'){
      void this.openMenuDestination(params).then(()=>{const state=triggerId?this.triggerState?.byId?.get?.(triggerId):null;if(state){state.queue=[];state.active=false;}}).catch(error=>{this.showSystemToast?.(error.message);onDone();});return;
    }
    if (['start-shooter','return-to-ship'].includes(action.type)) {
      const destination=action.type==='return-to-ship'?{type:'return-to-ship'}:{type:'shooter',targetShooter:params.targetShooter,cutsceneRef:params.cutsceneRef};
      void this.journey.go(destination).then(started=>{if(!started){onDone();return;}const state=triggerId?this.triggerState?.byId?.get?.(triggerId):null;if(state){state.queue=[];state.active=false;}}).catch(error=>{this.showSystemToast?.(error.message);onDone();});return;
    }
    if (action.type === 'start-race') {
      Promise.resolve(this.startRaceTravel(params)).then((started) => {
        if (!started) {
          onDone();
          return;
        }
        const state = triggerId ? this.triggerState?.byId?.get?.(triggerId) : null;
        if (state) {
          state.queue = [];
          state.active = false;
          this.triggerState.byId.set(triggerId, state);
        }
      }).catch(() => {
        this.showSystemToast?.('Race could not start.');
        onDone();
      });
      return;
    }
    if (action.type === 'display-text') {
      const text = String(params.text || '');
      const typewriterMsPerChar = Math.max(0, Number(params.typewriterMsPerChar || 0));
      const totalTypeMs = text.length * typewriterMsPerChar;
      this.activeTriggerText = {
        type: 'text',
        text,
        position: params.position || 'middle',
        offsetX: Number(params.offsetX || 0),
        offsetY: Number(params.offsetY || 0),
        width: Math.max(40, Number(params.width || 520)),
        height: Math.max(24, Number(params.height || 88)),
        textColor: typeof params.textColor === 'string' && params.textColor ? params.textColor : '#ffffff',
        backgroundColor: typeof params.backgroundColor === 'string' && params.backgroundColor ? params.backgroundColor : 'rgba(0,0,0,0.72)',
        backgroundImageDecalId: typeof params.backgroundImageDecalId === 'string' ? params.backgroundImageDecalId : null,
        background: params.background !== false,
        waitForInput: params.waitForInput !== false,
        typewriterMsPerChar,
        revealElapsedMs: 0,
        revealCount: typewriterMsPerChar > 0 ? 0 : text.length,
        remaining: Math.max(0, Number(params.durationMs || 0)) + totalTypeMs,
        holdDurationMs: Math.max(0, Number(params.durationMs || 0)),
        onDone
      };
      this.resolveTriggerOverlayImage(this.activeTriggerText.backgroundImageDecalId);
      return;
    }
    if (action.type === 'display-image') {
      this.activeTriggerText = {
        type: 'image',
        imageDecalId: typeof params.imageDecalId === 'string' ? params.imageDecalId : null,
        offsetX: Number(params.offsetX || 0),
        offsetY: Number(params.offsetY || 0),
        width: Math.max(40, Number(params.width || 480)),
        height: Math.max(24, Number(params.height || 270)),
        backgroundColor: typeof params.backgroundColor === 'string' && params.backgroundColor ? params.backgroundColor : 'rgba(0,0,0,0.4)',
        waitForInput: params.waitForInput !== false,
        remaining: Math.max(0, Number(params.durationMs || 0)),
        onDone
      };
      this.resolveTriggerOverlayImage(this.activeTriggerText.imageDecalId);
      return;
    }
    if (action.type === 'play-cutscene') {
      const cutsceneId = params.cutsceneId || '';
      const payload = cutsceneId ? loadProjectFile('cutscenes', cutsceneId) : null;
      if (!payload?.data) {
        onDone();
        return;
      }
      let cutsceneFinished = false;
      const finishCutscene = () => {
        if (cutsceneFinished) return;
        cutsceneFinished = true;
        if (triggerId && this.triggerState?.pendingIds?.has(triggerId)) {
          this.triggerState.pending = this.triggerState.pending.filter((entry) => entry.triggerId !== triggerId);
          this.triggerState.pendingIds.delete(triggerId);
        }
        this.stopCutsceneMidi('', { fadeMs: params.fadeMs ?? 120 });
        if (this.state !== 'playing') {
          this.transitionTo('playing');
        }
        onDone();
      };
      Promise.resolve(this.prepareCutsceneAudioResources(payload.data))
        .catch(() => null)
        .then(() => {
          if (cutsceneFinished) return;
          this.cutscenePlayer.play(payload.data, {
            skippable: params.skippable !== false,
            onDone: finishCutscene
          });
        });
      return;
    }
    if (action.type === 'lock-all-doors' || action.type === 'unlock-all-doors') {
      const roomIndex = this.world.roomAtTile?.(x, y);
      this.setRoomDoorsLocked(roomIndex, action.type === 'lock-all-doors');
      onDone();
      return;
    }
    if (action.type === 'become-solid') {
      this.world.setSolidZone([x, y, w, h], true);
      onDone();
      return;
    }
    if (action.type === 'become-tile') {
      const tileChar = typeof params.tileChar === 'string' && params.tileChar ? params.tileChar[0] : '#';
      for (let tileY = y; tileY < y + h; tileY += 1) {
        for (let tileX = x; tileX < x + w; tileX += 1) {
          this.world.setTile(tileX, tileY, tileChar, { persist: !this.playtestActive });
        }
      }
      this.world.rebuildCaches();
      onDone();
      return;
    }
    if (action.type === 'play-midi') {
      this.playActorMidi(params.trackId || '', {
        fadeMs: Math.max(0, Number(params.fadeMs ?? 250)),
        volume: Math.max(0, Math.min(1, Number(params.volume ?? 1)))
      });
      onDone();
      return;
    }
    if (action.type === 'stop-midi') {
      this.stopActorMidi(params.trackId || '', {
        fadeMs: Math.max(0, Number(params.fadeMs ?? 250))
      });
      onDone();
      return;
    }
    if (action.type === 'play-fx') {
      const falloffTiles = Math.max(0, Number(params.falloffRangeTiles || 0));
      const maxVolume = Math.max(0, Number(params.volume ?? 1));
      let volume = maxVolume;
      if (falloffTiles > 0) {
        const distance = Math.hypot(this.player.x - centerX, this.player.y - centerY);
        const falloffPx = falloffTiles * this.world.tileSize;
        volume = Math.max(0, Math.min(maxVolume, maxVolume * (1 - distance / Math.max(1, falloffPx))));
      }
      if (volume > 0.001) {
        this.playSfxById(params.fxId || '', {
          volume,
          pitchCents: Number(params.pitchCents || 0)
        });
      }
      onDone();
      return;
    }
    if (action.type === 'stop-fx') {
      this.stopSfxById(params.fxId || '');
      onDone();
      return;
    }
    if (action.type === 'wait' || action.type === 'fade-in' || action.type === 'fade-out' || action.type === 'fade-out-music' || action.type === 'fade-in-music') {
      const delay = Math.max(0, Number(params.durationMs || 0));
      if (delay <= 0) {
        onDone();
      } else {
        setTimeout(() => onDone(), delay);
      }
      return;
    }
    if (action.type === 'kill-player') {
      this.player.takeDamage?.(999);
      onDone();
      return;
    }
    if (action.type === 'add-item') {
      const quantity=Math.max(1,Math.min(100,Math.floor(Number(params.quantity)||1)));
      const index=Math.max(0,(trigger?.actions||[]).indexOf(action));
      void itemLibrary.load(params.itemId).then(async item=>{
        for(let i=0;i<quantity;i++)await getItemSystem(this).collect(item,`trigger:${this.world.itemScope}:${triggerId}:${index}:${i}`);
      }).catch(error=>this.showSystemToast(error.message)).finally(onDone);
      return;
    }
    if (action.type === 'heal-player') {
      const amount = Math.max(0, Number(params.amount || 0));
      this.player.health = Math.min(this.player.maxHealth, this.player.health + amount);
      onDone();
      return;
    }
    onDone();
  }

  updateTriggerTextOverlay(dt) {
    if (!this.activeTriggerText) return false;
    const textState = this.activeTriggerText;
    if (textState.type === 'text' && textState.typewriterMsPerChar > 0 && textState.revealCount < (textState.text?.length || 0)) {
      textState.revealElapsedMs = (textState.revealElapsedMs || 0) + (dt * 1000);
      textState.revealCount = Math.min(
        textState.text.length,
        Math.floor(textState.revealElapsedMs / textState.typewriterMsPerChar)
      );
    }
    if (textState.waitForInput) {
      if (this.input.wasPressed('attack') || this.input.wasPressed('interact')) {
        const done = textState.onDone;
        this.activeTriggerText = null;
        done?.();
      }
      this.input.flush();
      return true;
    }
    textState.remaining = Math.max(0, textState.remaining - dt * 1000);
    if (textState.remaining <= 0) {
      const done = textState.onDone;
      this.activeTriggerText = null;
      done?.();
    }
    this.input.flush();
    return true;
  }

  resolveTriggerOverlayImage(decalId) {
    if (!decalId) return null;
    const decal = (this.world.decals || []).find((entry) => entry.id === decalId && entry.imageDataUrl);
    if (!decal?.imageDataUrl) return null;
    const cacheKey = decal.id || decal.imageDataUrl;
    let image = this.decalImageCache.get(cacheKey);
    if (!image) {
      image = new Image();
      image.src = decal.imageDataUrl;
      this.decalImageCache.set(cacheKey, image);
    }
    return image;
  }

  handleThrow() {
    if(this.frozenCore&&(!this.frozenCore.saw||this.frozenCore.acting))return;
    if (!this.abilities.anchor) return;
    this.player.attackTimer = Math.max(this.player.attackTimer, 0.25);
    if (this.sawAnchor.active) {
      this.startAnchorRetract(0.05);
      this.audio.interact();
      return;
    }
    const hit = this.findAnchorHit();
    if (!hit) return;
    if (hit.hit) {
      this.activateAnchor(hit, false);
    } else {
      this.activateAnchor(hit, true);
    }
    this.audio.interact();
  }

  handleAnchorShot() {
    if (!this.abilities.anchor) return;
    this.player.attackTimer = Math.max(this.player.attackTimer, 0.25);
    if (this.sawAnchor.active) {
      this.startAnchorRetract(0.2);
      return;
    }
    const hit = this.findAnchorHit();
    if (!hit) return;
    this.activateAnchor(hit, !hit.hit);
  }

  getAutoAimVector() {
    const aimX = this.player.aimX ?? (this.player.facing || 1);
    const aimY = this.player.aimY ?? 0;
    const aimLength = Math.hypot(aimX, aimY) || 1;
    const baseX = aimX / aimLength;
    const baseY = aimY / aimLength;
    const range = 180;
    let best = null;
    let bestScore = -Infinity;
    const candidates = [...this.enemies];
    if (this.boss && !this.boss.dead) {
      candidates.push(this.boss);
    }
    candidates.forEach((enemy) => {
      if (!enemy || enemy.dead) return;
      const dx = enemy.x - this.player.x;
      const dy = enemy.y - this.player.y;
      const dist = Math.hypot(dx, dy);
      if (dist > range || dist <= 0.01) return;
      const dirX = dx / dist;
      const dirY = dy / dist;
      const dot = dirX * baseX + dirY * baseY;
      if (dot < 0.2) return;
      const score = dot * 2 - dist / range;
      if (score > bestScore) {
        bestScore = score;
        best = { x: dirX, y: dirY };
      }
    });
    return best || { x: baseX, y: baseY };
  }

  spawnIgnitirSpark() {
    if (!this.player) return;
    const aimVector = this.getAutoAimVector();
    const dirX = aimVector.x;
    const dirY = aimVector.y;
    const muzzleOffset = this.player.width * 0.9;
    const muzzle=getBuiltInActorWeaponMuzzle(this.player,'ignitir',{x:dirX,y:dirY});
    const originX = muzzle?.x ?? this.player.x + dirX * muzzleOffset;
    const originY = muzzle?.y ?? this.player.y - 4 + dirY * muzzleOffset;
    this.spawnEffect('ignitir-spark', originX, originY, {
      dirX,
      dirY
    });
  }

  findAnchorHit() {
    const range = this.world.tileSize * 5;
    const step = 8;
    const aimVector = this.getAutoAimVector();
    const dirX = aimVector.x;
    const dirY = aimVector.y;
    const originX = this.player.x;
    const originY = this.player.y - 6;
    for (let dist = 24; dist <= range; dist += step) {
      const testX = originX + dirX * dist;
      const testY = originY + dirY * dist;
      const enemyHit = this.findAnchorEnemyHit(testX, testY);
      if (enemyHit) {
        return { x: enemyHit.target.x, y: enemyHit.target.y, hit: true, box: null, enemy: enemyHit.target, isBoss: enemyHit.isBoss };
      }
      const boxHit = this.findAnchorBoxHit(testX, testY);
      if (boxHit) {
        return { x: boxHit.x, y: boxHit.y, hit: true, box: boxHit, enemy: null, isBoss: false };
      }
      const tileX = Math.floor(testX / this.world.tileSize);
      const tileY = Math.floor(testY / this.world.tileSize);
      if (this.world.isSolid(tileX, tileY, this.abilities)) {
        return {
          x: tileX * this.world.tileSize + this.world.tileSize / 2,
          y: tileY * this.world.tileSize + this.world.tileSize / 2,
          hit: true,
          box: null,
          enemy: null,
          isBoss: false
        };
      }
    }
    return {
      x: originX + dirX * range,
      y: originY + dirY * range,
      hit: false,
      box: null,
      enemy: null,
      isBoss: false
    };
  }

  findAnchorEnemyHit(testX, testY) {
    const radius = 18;
    for (const enemy of this.enemies) {
      if (enemy.dead) continue;
      if (Math.abs(enemy.x - testX) <= radius && Math.abs(enemy.y - testY) <= radius) {
        return { target: enemy, isBoss: false };
      }
    }
    if (this.boss && !this.boss.dead) {
      if (Math.abs(this.boss.x - testX) <= radius + 14 && Math.abs(this.boss.y - testY) <= radius + 14) {
        return { target: this.boss, isBoss: true };
      }
    }
    return null;
  }

  findAnchorBoxHit(testX, testY) {
    const radius = this.boxSize / 2;
    for (const box of this.boxes) {
      if (Math.abs(box.x - testX) <= radius && Math.abs(box.y - testY) <= radius) {
        return box;
      }
    }
    return null;
  }

  activateAnchor(hit, autoRetract) {
    this.sawAnchor.active = true;
    this.sawAnchor.x = hit.x;
    this.sawAnchor.y = hit.y;
    this.sawAnchor.pullTimer = 0;
    this.sawAnchor.retractTimer = 0;
    this.sawAnchor.autoRetractTimer = autoRetract ? 0.35 : 0;
    this.sawAnchor.embedded = Boolean(hit.hit && !hit.box);
    this.sawAnchor.attachedBox = hit.box || null;
    this.sawAnchor.attachedEnemy = hit.enemy || null;
    this.sawAnchor.damageTimer = 0;
    this.sawAnchor.swingAngle = null;
    this.sawAnchor.swingVelocity = 0;
    this.player.sawDeployed = true;
    if (!this.player.onGround) {
      this.player.jumpsRemaining = Math.max(this.player.jumpsRemaining, 1);
    }
    if (hit.enemy) {
      this.applyAnchorImpactDamage(hit.enemy, hit.isBoss);
    }
  }

  startAnchorRetract(duration = 0.4) {
    this.sawAnchor.retractTimer = Math.max(this.sawAnchor.retractTimer, duration);
    this.sawAnchor.autoRetractTimer = 0;
    this.sawAnchor.embedded = false;
    this.sawAnchor.attachedBox = null;
    this.sawAnchor.attachedEnemy = null;
    this.sawAnchor.swingAngle = null;
    this.sawAnchor.swingVelocity = 0;
  }

  triggerTetherPull() {
    this.sawAnchor.pullTimer = Math.max(this.sawAnchor.pullTimer, 0.3);
  }

  climbSawAnchor(dt, climbSpeed) {
    const tileSize = this.world.tileSize;
    const tileX = Math.floor(this.sawAnchor.x / tileSize);
    const nextY = this.sawAnchor.y - climbSpeed * dt;
    const tileY = Math.floor(nextY / tileSize);
    if (nextY < this.sawAnchor.y) {
      const playerNextY = this.player.y - climbSpeed * dt;
      if (this.isPlayerBlockedAt(this.player.x, playerNextY, { ignoreOneWay: true })) {
        return;
      }
      if (!this.canPlayerMaintainTether(this.sawAnchor.x, nextY)) {
        return;
      }
    }
    if (this.world.isSolid(tileX, tileY, this.abilities)) {
      if (this.wouldSawAnchorPullIntoWall(this.sawAnchor.x, nextY)) {
        return;
      }
      this.sawAnchor.y = nextY;
    } else {
      this.pullPlayerTowardAnchor(tileSize * 2);
    }
  }

  updateSawAnchor(dt, input) {
    if (!this.sawAnchor.active) return;
    if (this.sawAnchor.pullTimer > 0) {
      this.sawAnchor.pullTimer = Math.max(0, this.sawAnchor.pullTimer - dt);
    }
    if (this.sawAnchor.damageTimer > 0) {
      this.sawAnchor.damageTimer = Math.max(0, this.sawAnchor.damageTimer - dt);
    }
    if (this.sawAnchor.retractTimer > 0) {
      this.sawAnchor.retractTimer = Math.max(0, this.sawAnchor.retractTimer - dt);
      const dx = this.player.x - this.sawAnchor.x;
      const dy = this.player.y - this.sawAnchor.y;
      const dist = Math.hypot(dx, dy) || 1;
      const retractSpeed = 520;
      const step = Math.min(dist, retractSpeed * dt);
      this.sawAnchor.x += (dx / dist) * step;
      this.sawAnchor.y += (dy / dist) * step;
      if (this.sawAnchor.retractTimer <= 0 || dist < 12) {
        this.sawAnchor.active = false;
        this.player.sawDeployed = false;
        this.sawAnchor.embedded = false;
        this.sawAnchor.attachedBox = null;
        this.sawAnchor.attachedEnemy = null;
        this.sawAnchor.swingAngle = null;
        this.sawAnchor.swingVelocity = 0;
      }
      return;
    }
    if (this.sawAnchor.attachedBox) {
      this.sawAnchor.x = this.sawAnchor.attachedBox.x;
      this.sawAnchor.y = this.sawAnchor.attachedBox.y;
    }
    if (this.sawAnchor.attachedEnemy) {
      if (this.sawAnchor.attachedEnemy.dead) {
        this.startAnchorRetract(0.2);
        return;
      }
      this.sawAnchor.x = this.sawAnchor.attachedEnemy.x;
      this.sawAnchor.y = this.sawAnchor.attachedEnemy.y;
    }
    if (this.sawAnchor.autoRetractTimer > 0) {
      this.sawAnchor.autoRetractTimer = Math.max(0, this.sawAnchor.autoRetractTimer - dt);
      if (this.sawAnchor.autoRetractTimer <= 0) {
        this.startAnchorRetract(0.45);
      }
    }
    const tetherMax = this.world.tileSize * 5;
    const tetherDist = Math.hypot(this.player.x - this.sawAnchor.x, this.player.y - this.sawAnchor.y);
    if (this.applyTetherConstraint(dt, input, tetherDist, tetherMax)) {
      return;
    }
    if (this.sawAnchor.attachedBox) {
      this.pullBoxTowardPlayer(dt, input);
    }
    if (this.sawAnchor.embedded && this.isRevHeld(input)) {
      if (!this.sawAnchor.attachedEnemy) {
        this.climbSawAnchor(dt, 140);
      }
      this.applySawAnchorDamage();
    }
  }

  applyTetherConstraint(dt, input, tetherDist, tetherMax) {
    const tetherSlack = 0;
    const tetherLimit = tetherMax + tetherSlack;
    if (tetherDist > tetherLimit
      && !this.sawAnchor.embedded
      && !this.sawAnchor.attachedBox
      && !this.sawAnchor.attachedEnemy) {
      this.startAnchorRetract(0.2);
      return true;
    }
    if (tetherDist <= 0.01) return false;
    const dx = this.player.x - this.sawAnchor.x;
    const dy = this.player.y - this.sawAnchor.y;
    const dist = Math.max(0.01, tetherDist);
    if (dist > tetherLimit) {
      const nx = dx / dist;
      const ny = dy / dist;
      const holdFactor = Math.min(1, this.attackHoldTimer / 1.2);
      const pullSpeed = 120 + holdFactor * 240;
      const step = Math.min(dist - tetherLimit, pullSpeed * dt);
      const targetX = this.player.x - nx * step;
      const targetY = this.player.y - ny * step;
      if (!this.isPlayerBlockedAt(targetX, targetY)) {
        this.player.x = targetX;
        this.player.y = targetY;
      } else {
        const xOnlyOk = !this.isPlayerBlockedAt(targetX, this.player.y);
        const yOnlyOk = !this.isPlayerBlockedAt(this.player.x, targetY);
        if (xOnlyOk) {
          this.player.x = targetX;
        } else if (yOnlyOk) {
          this.player.y = targetY;
        }
      }
      const radialVelocity = this.player.vx * nx + this.player.vy * ny;
      if (radialVelocity > 0) {
        this.player.vx -= radialVelocity * nx;
        this.player.vy -= radialVelocity * ny;
      }
      this.player.onGround = false;
    }
    const pullHeld = input.isDown('attack');
    if (this.sawAnchor.embedded && pullHeld && !this.sawAnchor.attachedEnemy && !this.sawAnchor.attachedBox) {
      if (dist >= tetherMax * 0.96) {
        const pullSpeed = 220;
        const step = Math.min(dist, pullSpeed * dt);
        const targetX = this.player.x - (dx / dist) * step;
        const targetY = this.player.y - (dy / dist) * step;
        if (!this.isPlayerBlockedAt(targetX, targetY)) {
          this.player.x = targetX;
          this.player.y = targetY;
          this.player.vx = Math.min(this.player.vx, -(dx / dist) * pullSpeed * 0.6);
          this.player.vy = Math.min(this.player.vy, -(dy / dist) * pullSpeed * 0.6);
          this.player.onGround = false;
        }
      }
    }
    if (this.sawAnchor.active && !this.player.onGround && input.wasPressed('jump')) {
      const jumpBoost = this.player.jumpPower * 0.85;
      this.player.vx -= (dx / dist) * jumpBoost * 0.35;
      const anchorBoostY = -(dy / dist) * jumpBoost;
      this.player.vy = Math.min(this.player.vy, Math.min(-jumpBoost, anchorBoostY));
      this.player.onGround = false;
    }
    const swinging = this.updateSawSwing(dt, input, tetherDist, tetherMax);
    if (!swinging && this.sawAnchor.active && !this.player.onGround) {
      this.player.vy += MOVEMENT_MODEL.gravity * dt * 0.35;
    }
    return false;
  }

  updateSawSwing(dt, input, tetherDist, tetherMax) {
    if (!this.sawAnchor.active) return false;
    if (!this.sawAnchor.embedded) return false;
    if (this.sawAnchor.attachedBox || this.sawAnchor.attachedEnemy) return false;
    if (this.player.onGround) {
      this.sawAnchor.swingAngle = null;
      this.sawAnchor.swingVelocity = 0;
      return false;
    }
    const length = Math.min(tetherDist, tetherMax);
    if (length <= 0.01) return false;
    const axes = this.input.getGamepadAxes?.() || { leftX: 0 };
    const stickDir = Math.abs(axes.leftX) > 0.25 ? Math.sign(axes.leftX) : 0;
    const swingInput = (input.isDown('right') ? 1 : 0) - (input.isDown('left') ? 1 : 0) || stickDir;
    if (this.sawAnchor.swingAngle === null) {
      this.sawAnchor.swingAngle = Math.atan2(this.player.x - this.sawAnchor.x, this.player.y - this.sawAnchor.y);
      this.sawAnchor.swingVelocity = 0;
    }
    const angle = this.sawAnchor.swingAngle;
    const gravity = MOVEMENT_MODEL.gravity;
    const pendulumAccel = -Math.sin(angle) * (gravity / Math.max(120, length));
    const inputAccel = swingInput * 2.8;
    const decay = swingInput === 0 ? 1.6 : 0.6;
    this.sawAnchor.swingVelocity += (pendulumAccel + inputAccel) * dt;
    this.sawAnchor.swingVelocity *= Math.exp(-decay * dt);
    this.sawAnchor.swingAngle += this.sawAnchor.swingVelocity * dt;

    if (swingInput === 0
      && Math.abs(this.sawAnchor.swingAngle) < 0.04
      && Math.abs(this.sawAnchor.swingVelocity) < 0.05) {
      this.sawAnchor.swingAngle = 0;
      this.sawAnchor.swingVelocity = 0;
    }

    const targetX = this.sawAnchor.x + Math.sin(this.sawAnchor.swingAngle) * length;
    const targetY = this.sawAnchor.y + Math.cos(this.sawAnchor.swingAngle) * length;
    if (!this.isPlayerBlockedAt(targetX, targetY)) {
      this.player.vx = (targetX - this.player.x) / Math.max(0.016, dt);
      this.player.vy = (targetY - this.player.y) / Math.max(0.016, dt);
      this.player.x = targetX;
      this.player.y = targetY;
      this.player.onGround = false;
      return true;
    }
    return false;
  }

  wouldSawAnchorPullIntoWall(nextX, nextY) {
    const tetherMax = this.world.tileSize * 5;
    const dx = this.player.x - nextX;
    const dy = this.player.y - nextY;
    const dist = Math.hypot(dx, dy);
    if (dist <= tetherMax || dist <= 0.01) return false;
    const targetX = nextX + dx * (tetherMax / dist);
    const targetY = nextY + dy * (tetherMax / dist);
    if (!this.isPlayerBlockedAt(targetX, targetY)) return false;
    const xOnlyOk = !this.isPlayerBlockedAt(targetX, this.player.y);
    const yOnlyOk = !this.isPlayerBlockedAt(this.player.x, targetY);
    return !(xOnlyOk || yOnlyOk);
  }

  canPlayerMaintainTether(nextX, nextY) {
    const tetherMax = this.world.tileSize * 5;
    const dx = this.player.x - nextX;
    const dy = this.player.y - nextY;
    const dist = Math.hypot(dx, dy);
    if (dist <= tetherMax) return true;
    const targetX = nextX + dx * (tetherMax / dist);
    const targetY = nextY + dy * (tetherMax / dist);
    if (!this.isPlayerBlockedAt(targetX, targetY, { ignoreOneWay: true })) return true;
    const xOnlyOk = !this.isPlayerBlockedAt(targetX, this.player.y, { ignoreOneWay: true });
    const yOnlyOk = !this.isPlayerBlockedAt(this.player.x, targetY, { ignoreOneWay: true });
    return xOnlyOk || yOnlyOk;
  }

  applyAnchorClimb(dt) {
    if (!this.sawAnchor.active) return;
    if (!this.sawAnchor.embedded) return;
    const pulling = this.sawAnchor.pullTimer > 0;
    if (!this.isRevHeld(this.input) && !pulling) return;
    if (this.sawAnchor.attachedEnemy) return;
    const dx = Math.abs(this.player.x - this.sawAnchor.x);
    const dy = this.player.y - this.sawAnchor.y;
    if (dx > 20 || dy < -40 || dy > 80) return;
    if (this.hasCeilingAbovePlayer()) return;
    const climbSpeed = pulling ? 200 : 120;
    const nextY = this.player.y - climbSpeed * dt;
    const tileX = Math.floor(this.player.x / this.world.tileSize);
    const tileY = Math.floor((nextY - this.player.height / 2) / this.world.tileSize);
    if (!this.world.isSolid(tileX, tileY, this.abilities)) {
      if (this.isPlayerBlockedAt(this.player.x, nextY, { ignoreOneWay: true })) {
        return;
      }
      this.player.y = nextY;
      this.player.vy = Math.min(this.player.vy, -climbSpeed);
      this.player.onGround = false;
      const horizontalDir = Math.sign(this.sawAnchor.x - this.player.x);
      if (horizontalDir !== 0 && Math.abs(this.sawAnchor.x - this.player.x) > 4) {
        const nextX = this.player.x + horizontalDir * climbSpeed * 0.25 * dt;
        if (!this.isPlayerBlockedAt(nextX, this.player.y, { ignoreOneWay: true })) {
          this.player.x = nextX;
        }
      }
    }
  }

  applySawAnchorDamage() {
    if (this.sawAnchor.damageTimer > 0) return;
    const range = 26;
    let hit = false;
    this.enemies.forEach((enemy) => {
      if (enemy.dead) return;
      const dx = Math.abs(enemy.x - this.sawAnchor.x);
      const dy = Math.abs(enemy.y - this.sawAnchor.y);
      if (dx < range && dy < range) {
        const anchorRect = { x: this.sawAnchor.x - range, y: this.sawAnchor.y - range, w: range * 2, h: range * 2 };
        if (!this.canPlayerDamageEnemyByZones(enemy, anchorRect)) return;
        if (enemy.type === 'bulwark' && !enemy.isOpen() && !this.player.equippedUpgrades.some((u) => u.tags?.includes('pierce'))) {
          return;
        }
        const hitResult=enemy.damage(1);
        if(enemy.creatureState?.physical===false||hitResult?.damage===0)return;
        this.applyChainsawSlow(enemy);
        spawnEnemyImpact(this,enemy);
        hit = true;
        if (enemy.dead && !enemy.training) {
          this.spawnDeathDebris(enemy);
          this.awardLoot(enemy);
        }
      }
    });
    if (this.boss && !this.boss.dead) {
      const dx = Math.abs(this.boss.x - this.sawAnchor.x);
      const dy = Math.abs(this.boss.y - this.sawAnchor.y);
      if (dx < range + 10 && dy < range + 10) {
        this.boss.damage(1);
        this.applyChainsawSlow(this.boss);
        spawnEnemyImpact(this,this.boss);
        hit = true;
      }
    }
    if (hit) {
      this.audio.hit();
      this.recordFeedback('hit', 'audio');
      this.recordFeedback('hit', 'visual');
      this.playability.recordEnemyHit(this.clock);
      this.sawAnchor.damageTimer = 0.12;
    }
  }

  applyAnchorImpactDamage(target, isBoss) {
    if (!target || target.dead) return;
    if (!isBoss) {
      const hitRect = { x: target.x - target.width / 2, y: target.y - target.height / 2, w: target.width, h: target.height };
      if (!this.canPlayerDamageEnemyByZones(target, hitRect)) return;
    }
    if (!isBoss && target.type === 'bulwark' && !target.isOpen() && !this.player.equippedUpgrades.some((u) => u.tags?.includes('pierce'))) {
      return;
    }
    const hitResult=target.damage(1);
    if(target.creatureState?.physical===false)return;
    if(hitResult?.damage===0){if(this.sawAnchor)this.sawAnchor.damageTimer=.12;return;}
    this.applyChainsawSlow(target);
    this.audio.hit();
    spawnEnemyImpact(this,target);
    this.recordFeedback('hit', 'audio');
    this.recordFeedback('hit', 'visual');
    this.playability.recordEnemyHit(this.clock);
    this.sawAnchor.damageTimer = 0.12;
    if (!isBoss && target.dead && !target.training) {
      this.spawnDeathDebris(target);
      this.awardLoot(target);
    }
  }

  applyChainsawSlow(target) {
    if (!target||target.creatureState?.physical===false) return;
    target.slowTimer = Math.max(target.slowTimer || 0, 0.4);
    target.vx *= 0.5;
    target.vy *= 0.5;
  }

  pullPlayerTowardAnchor(tetherLimit) {
    const dx = this.player.x - this.sawAnchor.x;
    const dy = this.player.y - this.sawAnchor.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= tetherLimit || dist <= 0.01) return false;
    const targetX = this.sawAnchor.x + dx * (tetherLimit / dist);
    const targetY = this.sawAnchor.y + dy * (tetherLimit / dist);
    if (!this.isPlayerBlockedAt(targetX, targetY)) {
      this.player.x = targetX;
      this.player.y = targetY;
    } else {
      const xOnlyOk = !this.isPlayerBlockedAt(targetX, this.player.y);
      const yOnlyOk = !this.isPlayerBlockedAt(this.player.x, targetY);
      if (xOnlyOk) {
        this.player.x = targetX;
      } else if (yOnlyOk) {
        this.player.y = targetY;
      }
    }
    const radialVelocity = this.player.vx * (dx / dist) + this.player.vy * (dy / dist);
    if (radialVelocity > 0) {
      this.player.vx -= radialVelocity * (dx / dist);
      this.player.vy -= radialVelocity * (dy / dist);
    }
    this.player.onGround = false;
    return true;
  }

  getBoxRect(box) {
    const half = this.boxSize / 2;
    return {
      x: box.x - half,
      y: box.y - half,
      w: this.boxSize,
      h: this.boxSize
    };
  }

  damageBox(box, amount = 1) {
    if (!box) return;
    box.hp = (box.hp ?? 1) - amount;
    if (box.hp > 0) return;
    const index = this.boxes.indexOf(box);
    if (index >= 0) {
      this.boxes.splice(index, 1);
    }
    const worldIndex = this.world.boxes.findIndex((entry) => box.creatureCargoId?entry.creatureCargoId===box.creatureCargoId:entry.x === box.x && entry.y === box.y);
    if (worldIndex >= 0) {
      this.world.boxes.splice(worldIndex, 1);
    }
    this.spawnEffect('hit', box.x, box.y);
    this.spawnEffect('splat', box.x, box.y);
    this.audio.hit();
  }

  applyChainsawBoxDamage(originX, originY, rangeX, rangeY) {
    const targets = this.boxes.filter((box) => (
      Math.abs(box.x - originX) <= rangeX && Math.abs(box.y - originY) <= rangeY
    ));
    targets.forEach((box) => this.damageBox(box, 1));
    return targets.length;
  }

  isBoxBlockedAt(x, y, ignoreBox = null) {
    const half = this.boxSize / 2;
    const points = [
      { x: x - half, y: y - half },
      { x: x + half, y: y - half },
      { x: x - half, y: y + half },
      { x: x + half, y: y + half }
    ];
    for (const point of points) {
      const tileX = Math.floor(point.x / this.world.tileSize);
      const tileY = Math.floor(point.y / this.world.tileSize);
      if (this.world.isSolid(tileX, tileY, this.abilities, { ignoreOneWay: true })) {
        return true;
      }
    }
    const rect = { x: x - half, y: y - half, w: this.boxSize, h: this.boxSize };
    for (const other of this.boxes) {
      if (other === ignoreBox) continue;
      const otherRect = this.getBoxRect(other);
      if (rect.x < otherRect.x + otherRect.w
        && rect.x + rect.w > otherRect.x
        && rect.y < otherRect.y + otherRect.h
        && rect.y + rect.h > otherRect.y) {
        return true;
      }
    }
    return false;
  }

  moveBoxBy(box, dx, dy) {
    let movedX = 0;
    let movedY = 0;
    const stepSize = 2;
    let remainingX = dx;
    while (Math.abs(remainingX) > 0.01) {
      const step = Math.sign(remainingX) * Math.min(stepSize, Math.abs(remainingX));
      if (this.isBoxBlockedAt(box.x + step, box.y, box)) break;
      box.x += step;
      movedX += step;
      remainingX -= step;
    }
    let remainingY = dy;
    while (Math.abs(remainingY) > 0.01) {
      const step = Math.sign(remainingY) * Math.min(stepSize, Math.abs(remainingY));
      if (this.isBoxBlockedAt(box.x, box.y + step, box)) break;
      box.y += step;
      movedY += step;
      remainingY -= step;
    }
    return { movedX, movedY };
  }

  resolveBoxCollisions(prevPlayer) {
    if (this.boxes.length === 0) return;
    const deltaX = this.player.x - prevPlayer.x;
    for (const box of this.boxes) {
      const playerRect = this.player.rect;
      const boxRect = this.getBoxRect(box);
      const overlaps = playerRect.x < boxRect.x + boxRect.w
        && playerRect.x + playerRect.w > boxRect.x
        && playerRect.y < boxRect.y + boxRect.h
        && playerRect.y + playerRect.h > boxRect.y;
      if (!overlaps) continue;
      const overlapX = Math.min(playerRect.x + playerRect.w - boxRect.x, boxRect.x + boxRect.w - playerRect.x);
      const overlapY = Math.min(playerRect.y + playerRect.h - boxRect.y, boxRect.y + boxRect.h - playerRect.y);
      if (overlapX < overlapY) {
        const distanceToTop = playerRect.y + playerRect.h - boxRect.y;
        if (this.player.onGround && distanceToTop <= 14) {
          const targetY = boxRect.y - this.player.height / 2;
          if (this.isPlayerPositionClear(this.player.x, targetY)) {
            this.player.y = targetY;
            this.player.onGround = true;
            this.player.vy = Math.min(this.player.vy, 0);
            continue;
          }
        }
        const pushDir = Math.sign(deltaX) || (this.player.x < box.x ? -1 : 1);
        const desired = overlapX * pushDir;
        const { movedX } = this.moveBoxBy(box, desired, 0);
        const remaining = desired - movedX;
        if (Math.abs(remaining) > 0.01) {
          this.player.x -= remaining;
        }
      } else {
        const pushDir = this.player.y < box.y ? -1 : 1;
        this.player.y -= overlapY * pushDir;
        if (pushDir < 0) {
          this.player.vy = Math.min(this.player.vy, 0);
          this.player.onGround = true;
        } else {
          this.player.vy = Math.max(this.player.vy, 0);
        }
      }
    }
  }

  getElevatorRectAt(x, y) {
    const width = this.world.tileSize - 12;
    const height = 12;
    return {
      x: x - width / 2,
      y: y - height / 2,
      w: width,
      h: height
    };
  }

  isPlayerOnElevator(playerRect, elevatorRect) {
    const footY = playerRect.y + playerRect.h;
    const withinX = playerRect.x + playerRect.w > elevatorRect.x + 2
      && playerRect.x < elevatorRect.x + elevatorRect.w - 2;
    return withinX && footY >= elevatorRect.y - 8 && footY <= elevatorRect.y + 12;
  }

  advanceElevator(platform, dt) {
    if (!platform.nextTile) return;
    const tileSize = this.world.tileSize;
    const targetX = (platform.nextTile.x + 0.5) * tileSize;
    const targetY = (platform.nextTile.y + 0.5) * tileSize;
    const dx = targetX - platform.x;
    const dy = targetY - platform.y;
    const distance = Math.hypot(dx, dy);
    const step = platform.speed * dt;
    if (distance <= step || distance === 0) {
      platform.x = targetX;
      platform.y = targetY;
      platform.prevTile = { x: platform.tileX, y: platform.tileY };
      platform.tileX = platform.nextTile.x;
      platform.tileY = platform.nextTile.y;
      const neighbors = this.getElevatorGroupNeighbors(platform);
      let nextTile = null;
      if (neighbors.length === 1) {
        nextTile = neighbors[0];
      } else if (neighbors.length > 1) {
        const preferred = {
          x: platform.tileX + platform.dir.dx,
          y: platform.tileY + platform.dir.dy
        };
        nextTile = neighbors.find((neighbor) => neighbor.x === preferred.x && neighbor.y === preferred.y)
          || neighbors.find((neighbor) => !platform.prevTile
            || neighbor.x !== platform.prevTile.x
            || neighbor.y !== platform.prevTile.y)
          || neighbors[0];
      }
      platform.nextTile = nextTile || platform.prevTile;
      if (platform.nextTile) {
        platform.dir = {
          dx: platform.nextTile.x - platform.tileX,
          dy: platform.nextTile.y - platform.tileY
        };
      } else {
        platform.dir = { dx: 0, dy: 0 };
      }
    } else {
      platform.x += (dx / distance) * step;
      platform.y += (dy / distance) * step;
    }
  }

  updateElevators(dt, prevPlayer, prevCompanion = null) {
    tickCreatureMachinery(this.world,dt);
    if (!this.elevatorPlatforms.length) return;
    const applyElevatorToActor = (actor, previousPosition, prevElevatorRects, nextElevatorRects, deltaX, deltaY) => {
      if (!actor || !previousPosition) return;
      const prevActorRect = {
        x: previousPosition.x - actor.width / 2,
        y: previousPosition.y - actor.height / 2,
        w: actor.width,
        h: actor.height
      };
      const wasOnElevator = prevElevatorRects.some((rect) => this.isPlayerOnElevator(prevActorRect, rect));
      if (wasOnElevator) {
        actor.x += deltaX;
        actor.y += deltaY;
        actor.onGround = true;
        actor.vy = Math.min(actor.vy, 0);
      }
      const currentRect = actor.rect;
      for (const nextElevatorRect of nextElevatorRects) {
        const wasAbove = prevActorRect.y + prevActorRect.h <= nextElevatorRect.y + 2;
        const nowOnTop = this.isPlayerOnElevator(currentRect, nextElevatorRect);
        if (actor.vy >= 0 && wasAbove && nowOnTop) {
          actor.y = nextElevatorRect.y - actor.height / 2;
          actor.vy = 0;
          actor.onGround = true;
          break;
        }
      }
    };
    const tileSize = this.world.tileSize;
    for (const platform of this.elevatorPlatforms) {
      const prevX = platform.x;
      const prevY = platform.y;
      const tileOffsets = platform.tiles || [{ dx: 0, dy: 0 }];
      const prevElevatorRects = tileOffsets.map((tile) => this.getElevatorRectAt(
        prevX + tile.dx * tileSize,
        prevY + tile.dy * tileSize
      ));
      if(!isCreatureMachineInterrupted(this.world,platform))this.advanceElevator(platform, dt);
      const nextElevatorRects = tileOffsets.map((tile) => this.getElevatorRectAt(
        platform.x + tile.dx * tileSize,
        platform.y + tile.dy * tileSize
      ));
      const deltaX = platform.x - prevX;
      const deltaY = platform.y - prevY;
      applyElevatorToActor(this.player, prevPlayer, prevElevatorRects, nextElevatorRects, deltaX, deltaY);
      applyElevatorToActor(this.friendlyCompanion, prevCompanion, prevElevatorRects, nextElevatorRects, deltaX, deltaY);
    }
  }

  pullBoxTowardPlayer(dt, input) {
    if (!this.sawAnchor.attachedBox) return;
    const pulling = this.sawAnchor.pullTimer > 0 || this.isRevHeld(input);
    if (!pulling) return;
    const box = this.sawAnchor.attachedBox;
    const dx = this.player.x - box.x;
    const dy = this.player.y - box.y;
    const dist = Math.hypot(dx, dy) || 1;
    const pullSpeed = 200;
    const step = Math.min(dist, pullSpeed * dt);
    const moveX = (dx / dist) * step;
    const moveY = (dy / dist) * step;
    this.moveBoxBy(box, moveX, moveY);
    this.sawAnchor.x = box.x;
    this.sawAnchor.y = box.y;
  }

  drawTether(ctx) {
    const start = { x: this.player.x, y: this.player.y - 8 };
    const end = { x: this.sawAnchor.x, y: this.sawAnchor.y };
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const dist = Math.hypot(dx, dy) || 1;
    const nx = -dy / dist;
    const ny = dx / dist;
    const segments = 6;
    const pullIntensity = this.sawAnchor.pullTimer > 0 ? 1 : 0;
    const waveAmp = 2 + pullIntensity * 4;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= segments; i += 1) {
      const t = i / segments;
      const baseX = start.x + dx * t;
      const baseY = start.y + dy * t;
      const wave = Math.sin(this.clock * 10 + t * Math.PI * 2) * waveAmp;
      const x = baseX + nx * wave;
      const y = baseY + ny * wave;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  drawSawAnchor(ctx) {
    if (!this.sawAnchor.active) return;
    this.drawTether(ctx);
    ctx.save();
    if (this.sawAnchor.embedded) {
      const startX = this.player.x;
      const startY = this.player.y - 8;
      const angle = Math.atan2(this.sawAnchor.y - startY, this.sawAnchor.x - startX);
      ctx.translate(this.sawAnchor.x, this.sawAnchor.y);
      ctx.rotate(angle);
      ctx.fillStyle = '#cfd5dc';
      ctx.fillRect(2, -3, 20, 6);
      ctx.fillStyle = '#9aa3ad';
      for (let i = 0; i < 5; i += 1) {
        ctx.fillRect(4 + i * 4, 2, 2, 3);
      }
      ctx.fillStyle = '#f25c2a';
      ctx.fillRect(-10, -7, 12, 14);
      ctx.fillStyle = '#2c2f38';
      ctx.fillRect(-14, -8, 5, 6);
      ctx.fillStyle = '#1b1e24';
      ctx.fillRect(-6, -3, 4, 6);
    } else {
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.strokeRect(this.sawAnchor.x - 8, this.sawAnchor.y - 8, 16, 16);
      ctx.beginPath();
      ctx.moveTo(this.sawAnchor.x - 10, this.sawAnchor.y + 10);
      ctx.lineTo(this.sawAnchor.x + 10, this.sawAnchor.y - 10);
      ctx.stroke();
    }
    ctx.restore();
  }

  triggerNoiseSpike(source) {
    if (this.noiseCooldown > 0) return;
    this.noiseCooldown = 0.6;
    console.log(`Noise spike: ${source} (TODO: hook into enemy aggro).`);
  }

  handleSwitchInteraction() {
    const tileSize = this.world.tileSize;
    const tileX = Math.floor(this.player.x / tileSize);
    const tileY = Math.floor(this.player.y / tileSize);
    // Let players use a nearby switch without standing on its exact tile.
    // Only search this row, so a switch on the next floor can't be used.
    let switchX = null;
    let nearestDistance = tileSize;
    for (let x = tileX - 1; x <= tileX + 1; x += 1) {
      if (this.world.getTile(x, tileY) !== 'T') continue;
      const distance = Math.abs(this.player.x - (x + 0.5) * tileSize);
      if (distance > nearestDistance || (distance === nearestDistance && switchX !== null)) continue;
      switchX = x;
      nearestDistance = distance;
    }
    if (switchX === null) return false;
    const cleared = this.clearHeavyDebris(switchX, tileY);
    if (cleared) {
      this.audio.interact();
      this.spawnEffect('interact', this.player.x, this.player.y - 16);
    }
    return cleared;
  }

  clearHeavyDebris(originX, originY) {
    let cleared = false;
    for (let y = originY - 4; y <= originY + 4; y += 1) {
      for (let x = originX - 6; x <= originX + 6; x += 1) {
        if (this.world.getTile(x, y) === 'U') {
          this.world.setTile(x, y, '.', { persist: !this.playtestActive });
          cleared = true;
        }
      }
    }
    return cleared;
  }

  applyObstacleDamage(tileX, tileY, tool, options = {}) {
    const tile = this.world.getTile(tileX, tileY);
    const tileProperties = this.world.getTileProperties?.(tileX, tileY) || null;
    const obstacle = OBSTACLES[tile] || (tileProperties?.destructible ? {
      id: `custom-${tile}`,
      label: tileProperties.label || 'Destructible Tile',
      material: 'custom',
      interactions: {
        chainsaw: { hits: 1, noise: 0.15, verb: 'break' },
        flame: { hits: 1, noise: 0.3, verb: 'break' },
        flamethrower: { hits: 1, noise: 0.3, verb: 'break' },
        ignitir: { hits: 1, noise: 0.35, verb: 'break' },
        resonance: { hits: 1, noise: 0.25, verb: 'break' },
        explosive: { hits: 1, noise: 0.4, verb: 'break' }
      }
    } : null);
    if (!obstacle) return false;
    let interaction = obstacle.interactions?.[tool];
    if (!interaction && tool === 'flamethrower') {
      interaction = obstacle.interactions?.flame;
    }
    if (!interaction) return false;
    const key = `${tileX},${tileY}`;
    const prev = this.obstacleDamage.get(key) || 0;
    const next = prev + 1;
    this.obstacleDamage.set(key, next);
    if (interaction.noise) {
      this.triggerNoiseSpike(interaction.verb);
    }
    if (options.effect !== false) {
      this.spawnEffect('hit', tileX * this.world.tileSize + this.world.tileSize / 2, tileY * this.world.tileSize + this.world.tileSize / 2);
    }
    if (options.sound !== false) {
      this.audio.hit();
    }
    if (options.cooldown) {
      this.obstacleCooldown = options.cooldown;
    }
    if (next >= (interaction.hits || 1)) {
      this.world.setTile(tileX, tileY, '.', { persist: !this.playtestActive });
      if (tile === 'B') {
        this.world.bossGate = null;
      }
      this.obstacleDamage.delete(key);
      this.spawnEffect('interact', tileX * this.world.tileSize + this.world.tileSize / 2, tileY * this.world.tileSize + this.world.tileSize / 2);
    }
    return true;
  }

  applyIgnitirObstacleBurst(targetX, targetY, radius = 6) {
    const tileSize = this.world.tileSize;
    const centerX = Math.floor(targetX / tileSize);
    const centerY = Math.floor(targetY / tileSize);
    for (let y = centerY - radius; y <= centerY + radius; y += 1) {
      for (let x = centerX - radius; x <= centerX + radius; x += 1) {
        const dist = Math.hypot(x - centerX, y - centerY);
        if (dist > radius + 0.4) continue;
        this.applyObstacleDamage(x, y, 'ignitir', {
          cooldown: 0,
          sound: false,
          effect: false
        });
      }
    }
  }

  tryObstacleInteraction(mode) {
    if (this.sawAnchor.active) return false;
    if (this.obstacleCooldown > 0) return false;
    const tileSize = this.world.tileSize;
    let tools = [];
    if (mode === 'attack') {
      tools = ['chainsaw'];
    } else if (mode === 'rev') {
      if (this.player.flameMode && this.abilities.flame) {
        tools = ['flame'];
      } else if (this.abilities.resonance) {
        tools = ['chainsaw', 'resonance'];
      } else {
        tools = ['chainsaw'];
      }
    }
    if (!tools.length) return false;

    if (mode === 'attack') {
      let aimX = this.player.aimX ?? (this.player.facing || 1);
      let aimY = this.player.aimY ?? 0;
      if (Math.abs(aimX) < 0.01 && Math.abs(aimY) < 0.01) {
        aimX = this.player.facing || 1;
      }
      const aimLength = Math.hypot(aimX, aimY) || 1;
      const dirX = aimX / aimLength;
      const dirY = aimY / aimLength;
      const perpX = -dirY;
      const perpY = dirX;

      const originOffsets = [
        { x: 0, y: 0 },
        { x: 0, y: -this.player.height * 0.2 },
        { x: 0, y: this.player.height * 0.2 }
      ];
      const maxDistance = tileSize * 2.25;
      const step = tileSize * 0.16;
      const lateralOffsets = [0, -tileSize * 0.5, tileSize * 0.5];

      for (const originOffset of originOffsets) {
        const originX = this.player.x + originOffset.x + dirX * tileSize * 0.12;
        const originY = this.player.y + originOffset.y + dirY * tileSize * 0.12;
        for (let distance = step; distance <= maxDistance; distance += step) {
          for (const lateral of lateralOffsets) {
            const probeX = originX + dirX * distance + perpX * lateral;
            const probeY = originY + dirY * distance + perpY * lateral;
            const tileX = Math.floor(probeX / tileSize);
            const tileY = Math.floor(probeY / tileSize);
            for (const tool of tools) {
              if (this.applyObstacleDamage(tileX, tileY, tool, { cooldown: 0.2 })) {
                return true;
              }
            }
          }
        }
      }
      return false;
    }

    const yOffsets = [-6];
    const xOffsets = [tileSize * 0.55];
    for (const xOffset of xOffsets) {
      const probeX = this.player.x + this.player.facing * xOffset;
      const tileX = Math.floor(probeX / tileSize);
      for (const offset of yOffsets) {
        const checkY = this.player.y + offset;
        const tileY = Math.floor(checkY / tileSize);
        for (const tool of tools) {
          if (this.applyObstacleDamage(tileX, tileY, tool, { cooldown: 0.2 })) {
            return true;
          }
        }
      }
    }
    return false;
  }


  drawLogicalViewport(ctx, draw) {
    const width = this.viewport?.width || this.canvas.width;
    const height = this.viewport?.height || this.canvas.height;
    const scaleX = this.canvas.width / Math.max(1, width);
    const scaleY = this.canvas.height / Math.max(1, height);
    ctx.save();
    ctx.scale(scaleX, scaleY);
    draw();
    ctx.restore();
  }

  _drawByState(delegate = null) {
    const { ctx, canvas } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const handheldLayoutForControls = this.syncMobileControlsViewport();

    if (this.state === 'loading') {
      this.drawLogicalViewport(ctx, () => {
        const width = this.viewport?.width || canvas.width;
        const height = this.viewport?.height || canvas.height;
        this.title.draw(ctx, width, height, this.effectiveInputMode, {
          isMobile: this.deviceIsMobile,
          gamepadConnected: this.gamepadConnected,
          debugRestartEnabled: false,
          serverStorageEnabled: isServerStorageEnabled(),
          displayMode: this.displayMode,
          mainMenuReady: false
        });
      });
      return;
    }

    if (this.state === 'title') {
      this.drawLogicalViewport(ctx, () => {
        const width = this.viewport?.width || canvas.width;
        const height = this.viewport?.height || canvas.height;
        this.title.draw(ctx, width, height, this.effectiveInputMode, {
          isMobile: this.deviceIsMobile,
          gamepadConnected: this.gamepadConnected,
          debugRestartEnabled: this.debugMode,
          serverStorageEnabled: isServerStorageEnabled(),
          displayMode: this.displayMode,
          mainMenuReady: !this.loading
        });
        this.mobileControls.draw(ctx, this.state);
      });
      return;
    }

    if (this.state === 'dialog') {
      this.dialog.draw(ctx, canvas.width, canvas.height, this.isMobile);
      this.mobileControls.draw(ctx, this.state);
      return;
    }

    const editorTarget = this._getEditorStateTarget(delegate);
    if (editorTarget) {
      const dpr = Math.max(1, Number(this.viewport?.dpr || 1));
      if (dpr !== 1) {
        ctx.save();
        ctx.scale(dpr, dpr);
      }
      const drawArgs = this.editorStateDrawArgs[this.state]?.() ?? [ctx];
      editorTarget.draw?.(...drawArgs);
      if (dpr !== 1) ctx.restore();
      return;
    }

    if (this.state === 'robtersession') {
      this.robterSession.draw(ctx, canvas.width, canvas.height);
      return;
    }

    const viewportWidth = this.viewport?.width || canvas.width;
    const viewportHeight = this.viewport?.height || canvas.height;
    const portraitHandheldLayout = handheldLayoutForControls && viewportHeight > viewportWidth ? handheldLayoutForControls : null;
    const landscapeHandheldLayout = portraitHandheldLayout ? null : (handheldLayoutForControls && viewportWidth > viewportHeight ? handheldLayoutForControls : null);
    const handheldLayout = portraitHandheldLayout || landscapeHandheldLayout;
    const handheldDrawLayout = handheldLayout;
    const handheldViewportScaled = Boolean(handheldDrawLayout && this.deviceIsMobile);
    if (handheldViewportScaled) {
      ctx.save();
      ctx.scale(
        canvas.width / Math.max(1, viewportWidth),
        canvas.height / Math.max(1, viewportHeight)
      );
    }
    const renderWidth = handheldDrawLayout?.renderViewport?.w || (this.deviceIsMobile ? viewportWidth : canvas.width);
    const renderHeight = handheldDrawLayout?.renderViewport?.h || (this.deviceIsMobile ? viewportHeight : canvas.height);
    const scaledMobileGameplay = !handheldDrawLayout
      && this.deviceIsMobile
      && (canvas.width !== renderWidth || canvas.height !== renderHeight);
    if (handheldDrawLayout) {
      if (portraitHandheldLayout) {
        this.drawPortraitHandheldShell(ctx, handheldDrawLayout);
      } else {
        this.drawLandscapeHandheldShell(ctx, handheldDrawLayout);
      }
      ctx.save();
      ctx.beginPath();
      ctx.rect(handheldDrawLayout.screen.x, handheldDrawLayout.screen.y, handheldDrawLayout.screen.w, handheldDrawLayout.screen.h);
      ctx.clip();
      ctx.translate(handheldDrawLayout.screen.x, handheldDrawLayout.screen.y);
      ctx.scale(
        handheldDrawLayout.screen.w / Math.max(1, renderWidth),
        handheldDrawLayout.screen.h / Math.max(1, renderHeight)
      );
    } else if (scaledMobileGameplay) {
      ctx.save();
      ctx.scale(
        canvas.width / Math.max(1, renderWidth),
        canvas.height / Math.max(1, renderHeight)
      );
    }

    const shakeX = this.shakeTimer > 0 ? (Math.random() - 0.5) * this.shakeMagnitude : 0;
    const shakeY = this.shakeTimer > 0 ? (Math.random() - 0.5) * this.shakeMagnitude : 0;

    const chapter = this.frozenCore;
    const hordeActive = chapter?.wave >= 0 && !chapter.recruited;
    let view = animationLabCamera(this.camera, this.player,
      (this.playtestActive && this.animationLabFraming) || (chapter && !chapter.acting && !hordeActive));
    const isolatedRoom=frozenRoomForGame(this);
    if (chapter?.acting) view=frozenCoreCinematicCamera(this.camera, chapter, this.world);
    else if(chapter&&!hordeActive) view=frozenCoreRoomCamera(this.camera,this.player,isolatedRoom,view);
    ctx.save();
    if (view.opticalZoom) ctx.scale(view.opticalZoom, view.opticalZoom);
    ctx.translate(-view.x + shakeX, -view.y + shakeY);
    clipFrozenRoom(ctx,isolatedRoom,view);

    this.drawWorld(ctx, {cameraOverride:view,isolatedRoom});
    this.drawElevators(ctx);
    this.drawBoxes(ctx);
    this.roomCoverageTest.drawWorld(ctx);
    this.drawInteractables(ctx);
    if (this.sawAnchor.active) {
      this.drawSawAnchor(ctx);
    }
    this.drawObjectiveBeacon(ctx);
    if(!this.frozenCore)this.drawTutorialHints(ctx);
    drawFrozenCoreWorld(ctx,this);

    this.enemies.forEach((enemy) => {
      if (this.shouldKeepDeadEnemyVisible(enemy)) {
        enemy.debugMode = this.debugMode;
        enemy.draw(ctx);
        this.drawIgnitirDissolve(ctx, enemy);
      }
    });
    if (this.debugMode && this.playtestActive && this.actorEditorTestSnapshot) {
      this.drawActorPlaytestEnemyBounds(ctx);
    }
    if (this.debugMode) {
      this.drawChainsawAttackDebugBoxes(ctx);
      this.drawWeaponDamageDebugShapes(ctx);
    }
    if (this.friendlyCompanion) {
      this.friendlyCompanion.draw(ctx);
      if (this.showCompanionPathDebug) {
        this.friendlyCompanion.drawPathDebug(ctx, this.world);
      }
    }

    if (this.boss && !this.boss.dead) {
      this.boss.draw(ctx);
      this.drawIgnitirDissolve(ctx, this.boss);
    }

    this.projectiles.forEach((projectile) => projectile.draw(ctx));
    this.beams.forEach((beam) => beam.draw(ctx));
    this.homingMissiles.forEach((missile) => missile.draw(ctx));
    this.debris.forEach((piece) => piece.draw(ctx));
    this.shards.forEach((shard) => shard.draw(ctx));
    this.effects.forEach((effect) => effect.draw(ctx));
    this.drawAmbientEffects(ctx, view);
    this.lootDrops.forEach((drop) => {
      const dist = Math.hypot(drop.x - this.player.x, drop.y - this.player.y);
      drop.draw(ctx, dist < 40);
      if (dist < 40) {
        ctx.save();
        ctx.fillStyle = '#fff';
        ctx.font = '12px Courier New';
        ctx.textAlign = 'center';
        ctx.fillText('LOOT', drop.x, drop.y - 16);
        ctx.restore();
      }
    });
    this.healthDrops.forEach((drop) => drop.draw(ctx));
    if (!this.player.dead) {
      if (this.getActiveWeapon()?.id === 'ignitir' && this.ignitirReady) {
        ctx.save();
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = 'rgba(120, 210, 255, 0.35)';
        ctx.shadowColor = 'rgba(120, 210, 255, 0.9)';
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(this.player.x, this.player.y - 6, 22 + Math.sin(this.clock * 8) * 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      this.player.draw(ctx);
      this.items?.runtime.draw(ctx);
      const tileSize = this.world.tileSize;
      const playerTileX = Math.floor(this.player.x / tileSize);
      const playerTileY = Math.floor(this.player.y / tileSize);
      const revealHiddenPaths = this.ignitirSequence
        && this.ignitirSequence.time >= 2.4
        && this.ignitirSequence.time <= 4.6;
      if (!revealHiddenPaths && this.world.getTile(playerTileX, playerTileY) === 'Z') {
        ctx.save();
        ctx.fillStyle = '#3a3a3a';
        ctx.fillRect(playerTileX * tileSize, playerTileY * tileSize, tileSize, tileSize);
        ctx.strokeStyle = '#2b2b2b';
        ctx.strokeRect(playerTileX * tileSize, playerTileY * tileSize, tileSize, tileSize);
        ctx.strokeStyle = '#1f1f1f';
        ctx.strokeRect(playerTileX * tileSize + 2, playerTileY * tileSize + 2, tileSize - 4, tileSize - 4);
        ctx.restore();
      }
    } else {
      this.player.draw(ctx);
    }
    this.drawDoorForegroundOverlays(ctx);
    if (this.debugMode || (this.testHarness.active && this.testHarness.showCollision)) {
      this.drawCollisionBoxes(ctx);
    }
    this.playability.drawWorld(ctx, this);
    this.drawBloom(ctx);
    ctx.restore();

    drawPlayerSensory(ctx,this.player,renderWidth,renderHeight);
    if (this.doorTransition) {
      const t = Math.min(1, this.doorTransition.progress / this.doorTransition.duration);
      const fadeOutEnd = 0.3;
      const fadeInStart = 0.72;
      let fade = 0;
      if (t <= fadeOutEnd) {
        fade = t / fadeOutEnd;
      } else if (t < fadeInStart) {
        fade = 1;
      } else {
        fade = 1 - (t - fadeInStart) / (1 - fadeInStart);
      }
      // Frozen Core swaps scenes under fully opaque black.
      if (this.frozenCore) fade=frozenDoorFade(t);
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, renderWidth, renderHeight);
      ctx.restore();
    }

    if (this.damageFlashTimer > 0) {
      const pulse = Math.sin((1 - this.damageFlashTimer / 0.6) * Math.PI);
      ctx.save();
      ctx.globalAlpha = 0.2 + pulse * 0.35;
      ctx.fillStyle = '#ff4b4b';
      ctx.fillRect(0, 0, renderWidth, renderHeight);
      ctx.restore();
    }
    if (this.ignitirFlashTimer > 0) {
      const pulse = Math.sin((1 - this.ignitirFlashTimer / 0.9) * Math.PI);
      ctx.save();
      ctx.globalAlpha = 0.25 + pulse * 0.4;
      ctx.fillStyle = 'rgba(80, 180, 255, 0.9)';
      ctx.fillRect(0, 0, renderWidth, renderHeight);
      ctx.restore();
    }

    const weapons = this.getWeaponSlots();
    const portraitLabTools = this.playtestActive && this.animationLabFraming && this.state === 'playing'
      && !this.modalPrompt && !this.cutscenePlayer?.active
      ? animationLabPortraitTools(portraitHandheldLayout, weapons) : null;
    this.portraitLabTools = portraitLabTools;
    const sawUsing = this.player.attackTimer > 0 || this.sawAnchor.active;
    const sawBuzzing = this.revActive;
    this.hud.draw(ctx, this.player, this.objective, {
      viewportWidth: renderWidth,
      shake: this.pauseMenu.shake,
      sawEmbedded: this.sawAnchor.embedded,
      sawUsing,
      sawBuzzing,
      sawHeld: this.player.chainsawHeld || this.sawAnchor.active,
      flameMode: this.player.flameMode && this.abilities.flame,
      weapons: portraitLabTools ? [] : weapons,
      activeWeaponIndex: this.activeWeaponIndex,
      ignitirCharge: this.ignitirCharge,
      ignitirReady: this.ignitirReady,
      showObjective: false
    });
    const objectiveTarget = this.getObjectiveTarget();
    const minimapX = renderWidth - 180;
    const minimapY = 20;
    const minimapW = 160;
    const minimapH = 90;
    this.minimap.draw(ctx, minimapX, minimapY, minimapW, minimapH, this.player, {
      objective: objectiveTarget,
      showLegend: this.checklist.active
    });
    this.minimapBounds = { x: minimapX, y: minimapY, w: minimapW, h: minimapH };
    if (this.playtestActive && this.state === 'playing' && !portraitLabTools) {
      const buttonWidth = 92;
      const buttonHeight = 36;
      const buttonX = Math.round((renderWidth - buttonWidth) / 2);
      const buttonY = 34;
      this.playtestButtonBounds = { x: buttonX, y: buttonY, w: buttonWidth, h: buttonHeight };
      drawSharedPlayStopButton(ctx, this.playtestButtonBounds, {
        isActive: true,
        label: 'Stop',
        fontSize: 16
      });
      ctx.save();
      ctx.fillStyle = 'rgba(217,230,210,0.86)';
      ctx.font = '700 12px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.getPlaytestFpsLabel(), buttonX + buttonWidth + 10, buttonY + buttonHeight / 2);
      ctx.restore();
    } else {
      this.playtestButtonBounds = null;
    }
    if (this.playtestActive && (this.state === 'playing' || this.state === 'pause')) {
      const buttonWidth = 120;
      const buttonHeight = 28;
      const buttonX = renderWidth - 190;
      const buttonY = 152;
      this.companionDebugButtonBounds = { x: buttonX, y: buttonY, w: buttonWidth, h: buttonHeight };
      ctx.save();
      ctx.fillStyle = this.debugMode ? '#174f2a' : '#2a2a2a';
      ctx.strokeStyle = this.debugMode ? '#4aff86' : '#bbbbbb';
      ctx.lineWidth = 2;
      ctx.fillRect(buttonX, buttonY, buttonWidth, buttonHeight);
      ctx.strokeRect(buttonX, buttonY, buttonWidth, buttonHeight);
      ctx.fillStyle = '#ffffff';
      ctx.font = '12px Courier New';
      ctx.textAlign = 'center';
      ctx.fillText(`DEBUG ${this.debugMode ? 'ON' : 'OFF'}`, buttonX + buttonWidth / 2, buttonY + 18);
      ctx.restore();
    } else {
      this.companionDebugButtonBounds = null;
    }
    this.drawWaypoint(ctx, renderWidth, renderHeight, objectiveTarget, view);

    if (this.state === 'pixel-preview') {
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(0, renderHeight - 48, renderWidth, 48);
      ctx.fillStyle = '#fff';
      ctx.font = '16px Courier New';
      ctx.textAlign = 'center';
      ctx.fillText('Preview Mode • Press Attack/Space or Tap to Close', renderWidth / 2, renderHeight - 18);
      ctx.restore();
    }

    if (this.state === 'shop') {
      this.shopUI.draw(ctx, renderWidth, renderHeight, this.player);
    }

    this.minimapBackBounds = null;
    if (this.state === 'pause' && this.minimapSelected) {
      this.drawMinimapOverlay(ctx, renderWidth, renderHeight, objectiveTarget);
    } else if (this.state === 'pause') {
      this.pauseMenu.draw(ctx, renderWidth, renderHeight, this.objective, {
        confirmExit: this.pauseExitConfirmOpen
      });
    }


    if (this.activeTriggerText) {
      const yByPosition = {
        top: Math.round(renderHeight * 0.18),
        middle: Math.round(renderHeight * 0.5),
        bottom: Math.round(renderHeight * 0.82)
      };
      const textY = (yByPosition[this.activeTriggerText.position] || yByPosition.middle) + Number(this.activeTriggerText.offsetY || 0);
      const centerX = Math.round(renderWidth * 0.5) + Number(this.activeTriggerText.offsetX || 0);
      ctx.save();
      if (this.activeTriggerText.type === 'image') {
        if (this.activeTriggerText.backgroundColor) {
          ctx.fillStyle = this.activeTriggerText.backgroundColor;
          ctx.fillRect(0, 0, renderWidth, renderHeight);
        }
        const image = this.resolveTriggerOverlayImage(this.activeTriggerText.imageDecalId);
        const boxW = Math.max(40, Number(this.activeTriggerText.width || 480));
        const boxH = Math.max(24, Number(this.activeTriggerText.height || 270));
        const boxX = Math.round(centerX - boxW / 2);
        const boxY = Math.round(textY - boxH / 2);
        ctx.strokeStyle = 'rgba(255,255,255,0.4)';
        ctx.strokeRect(boxX, boxY, boxW, boxH);
        if (image?.complete) {
          ctx.drawImage(image, boxX, boxY, boxW, boxH);
        }
      } else {
        const text = this.activeTriggerText.text || '';
        const revealCount = Number.isFinite(this.activeTriggerText.revealCount)
          ? this.activeTriggerText.revealCount
          : text.length;
        const displayText = text.slice(0, Math.max(0, revealCount));
      const boxW = Math.min(renderWidth - 40, Math.max(120, Number(this.activeTriggerText.width || Math.max(240, text.length * 11))));
        const boxH = Math.max(24, Number(this.activeTriggerText.height || 88));
        const boxX = Math.round(centerX - boxW / 2);
        const boxY = Math.round(textY - boxH / 2);
        const backgroundImage = this.resolveTriggerOverlayImage(this.activeTriggerText.backgroundImageDecalId);
        if (backgroundImage?.complete) {
          ctx.drawImage(backgroundImage, boxX, boxY, boxW, boxH);
        }
        if (this.activeTriggerText.background) {
          ctx.fillStyle = this.activeTriggerText.backgroundColor || 'rgba(0,0,0,0.72)';
          ctx.fillRect(boxX, boxY, boxW, boxH);
          ctx.strokeStyle = 'rgba(255,255,255,0.65)';
          ctx.strokeRect(boxX, boxY, boxW, boxH);
        }
        ctx.fillStyle = this.activeTriggerText.textColor || '#fff';
        ctx.font = '22px Courier New';
        ctx.textAlign = 'center';
        ctx.fillText(displayText, centerX, textY);
      }
      if (this.activeTriggerText.waitForInput) {
        ctx.font = '14px Courier New';
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.textAlign = 'center';
        ctx.fillText(this.isMobile ? 'Tap / Attack to continue' : 'Press Attack to continue', centerX, textY + 32);
      }
      ctx.restore();
    }

    this.systemPrompts.forEach((prompt) => prompt.draw(ctx, renderWidth, renderHeight));
    if (this.modalPrompt) {
      this.modalPrompt.draw(ctx, renderWidth, renderHeight);
    }

    if (this.menuFlashTimer > 0) {
      ctx.save();
      ctx.globalAlpha = 0.2;
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      ctx.strokeRect(10, 10, renderWidth - 20, renderHeight - 20);
      ctx.restore();
    }

    if (this.cutscenePlayer?.active) {
      this.cutscenePlayer.draw(ctx, renderWidth, renderHeight);
    }

    if(!(this.world.scene3d?.enabled&&this.world.scene3d?.fullColor))this.drawDisplayModeFilter(ctx, renderWidth, renderHeight);
    if (handheldDrawLayout || scaledMobileGameplay) ctx.restore();
    if (portraitLabTools) drawAnimationLabPortraitTools(ctx, portraitLabTools, this.activeWeaponIndex, portraitHandheldLayout.screen, this.getPlaytestFpsLabel());
    if (this.cutscenePlayer?.active) {
      // Cutscenes are modal and own the screen until finished or skipped.
    } else if (handheldLayout) {
      this.mobileControls.draw(ctx, this.state);
    } else if (scaledMobileGameplay) {
      ctx.save();
      ctx.scale(
        canvas.width / Math.max(1, renderWidth),
        canvas.height / Math.max(1, renderHeight)
      );
      this.mobileControls.draw(ctx, this.state);
      ctx.restore();
    } else {
      this.mobileControls.draw(ctx, this.state);
    }
    if (handheldViewportScaled) ctx.restore();
    drawFrozenCoreHud(ctx,this,canvas.width,canvas.height);
    drawCaitBoostHud(ctx,this,canvas.width,canvas.height);
    this.consoleOverlay.draw(ctx, canvas.width, canvas.height);
    this.checklist.draw(ctx, this, canvas.width, canvas.height);
    this.testHarness.draw(ctx, this, canvas.width, canvas.height);
    this.testDashboard.draw(ctx, canvas.width, canvas.height);
    if (this.victory) {
      this.drawVictory(ctx, canvas.width, canvas.height);
    }
    if (this.gameOverTimer > 0) {
      this.drawGameOver(ctx, canvas.width, canvas.height);
    }
  }

  drawVictory(ctx, width, height) {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.strokeRect(40, 40, width - 80, height - 80);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 36px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText('VICTORY', width / 2, height / 2 - 20);
    ctx.font = '16px Courier New';
    ctx.fillText('Mission complete: Earth reclaimed.', width / 2, height / 2 + 20);
    ctx.restore();
  }

  drawGameOver(ctx, width, height) {
    const alpha = Math.min(1, this.gameOverTimer / 1.1);
    ctx.save();
    ctx.fillStyle = `rgba(0,0,0,${0.65 * alpha})`;
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.strokeRect(40, 40, width - 80, height - 80);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 42px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', width / 2, height / 2);
    ctx.restore();
  }

  getIgnitirTint() {
    if (!this.ignitirSequence) return 0;
    const time = this.ignitirSequence.time;
    if (time < 3 || time > 4.6) return 0;
    const rise = Math.min(1, (time - 3) / 0.4);
    const fall = time > 4 ? Math.max(0, 1 - (time - 4) / 0.6) : 1;
    return rise * fall;
  }

  drawBloom(ctx) {
    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.lineWidth = 4;
    this.enemies.forEach((enemy) => {
      enemy.debugMode = this.debugMode;
      if (this.shouldKeepDeadEnemyVisible(enemy)) enemy.draw(ctx);
    });
    if (this.boss && !this.boss.dead) {
      this.boss.draw(ctx);
    }
    if (this.friendlyCompanion) {
      this.friendlyCompanion.draw(ctx);
    }
    if (!this.player.dead) this.player.draw(ctx);
    ctx.restore();
  }

  drawBoxes(ctx) {
    if (!this.boxes.length) return;
    ctx.save();
    this.boxes.forEach((box) => {
      const rect = this.getBoxRect(box);
      ctx.strokeStyle = '#fff';
      ctx.strokeRect(rect.x + 2, rect.y + 2, rect.w - 4, rect.h - 4);
      ctx.beginPath();
      ctx.moveTo(rect.x + 6, rect.y + rect.h - 6);
      ctx.lineTo(rect.x + rect.w - 6, rect.y + 6);
      ctx.stroke();
    });
    ctx.restore();
  }

  drawElevators(ctx) {
    const tileSize = this.world.tileSize;
    const platforms = this.elevatorPlatforms?.length ? this.elevatorPlatforms : (this.world.elevators || []);
    if (!platforms.length) return;
    ctx.save();
    ctx.strokeStyle = '#5c5c5c';
    ctx.lineWidth = 2;
    platforms.forEach((platform) => {
      const baseX = platform.tileX !== undefined ? platform.x : (platform.x + 0.5) * tileSize;
      const baseY = platform.tileY !== undefined ? platform.y : (platform.y + 0.5) * tileSize;
      const tileOffsets = platform.tiles || [{ dx: 0, dy: 0 }];
      tileOffsets.forEach((tile) => {
        const x = baseX + tile.dx * tileSize;
        const y = baseY + tile.dy * tileSize;
        const rect = this.getElevatorRectAt(x, y);
        const gradient = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
        gradient.addColorStop(0, '#909090');
        gradient.addColorStop(0.55, '#6f6f6f');
        gradient.addColorStop(1, '#4e4e4e');
        ctx.fillStyle = gradient;
        ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
        ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);
        const orbX = rect.x + rect.w / 2;
        const orbY = rect.y + rect.h / 2;
        const orbRadius = Math.min(rect.w, rect.h) * 0.22;
        const orbGradient = ctx.createRadialGradient(orbX, orbY, orbRadius * 0.2, orbX, orbY, orbRadius);
        const interrupted=isCreatureMachineInterrupted(this.world,platform);
        orbGradient.addColorStop(0, interrupted?'#e6cc9c':'#c5f0ff');
        orbGradient.addColorStop(0.6, interrupted?'#a87940':'#55b8ff');
        orbGradient.addColorStop(1, interrupted?'#473322':'#1f5aa8');
        ctx.fillStyle = orbGradient;
        ctx.beginPath();
        ctx.arc(orbX, orbY, orbRadius, 0, Math.PI * 2);
        ctx.fill();
      });
    });
    ctx.restore();
  }

  drawAmbientEffects(ctx, view = this.camera) {
    const hasFlicker = this.activeRoomIndex !== null
      && this.activeRoomIndex !== undefined
      && this.roomLightFlicker?.value > 0.01;
    if (this.ambientParticles.length === 0 && this.weatherLightning.flash <= 0 && !hasFlicker) return;
    ctx.save();
    if (hasFlicker) {
      ctx.globalAlpha = this.roomLightFlicker.value;
      ctx.fillStyle = 'rgba(6, 8, 12, 0.98)';
      ctx.fillRect(view.x, view.y, view.width, view.height);
    }
    const room = this.activeRoomIndex === null || this.activeRoomIndex === undefined ? null : this.world.getRoomBounds(this.activeRoomIndex);
    const tileSize = this.world.tileSize;
    const bounds = room
      ? {
          x: room.minX * tileSize,
          y: room.minY * tileSize,
          w: (room.maxX - room.minX + 1) * tileSize,
          h: (room.maxY - room.minY + 1) * tileSize
        }
      : { x: view.x, y: view.y, w: view.width, h: view.height };
    drawWeatherParticles(ctx, this.ambientParticles, {
      weatherType: this.activeRoomWeather,
      lightning: this.weatherLightning,
      fogPhase: this.worldTime,
      bounds
    });
    ctx.restore();
  }

  drawDoorForegroundOverlays(ctx) {
    const overlays = this.doorForegroundOverlays || [];
    const tileSize = this.world.tileSize;
    overlays.forEach(({ x, y, width, height, tile = '#', breakEdges = false, horizontal = false }) => {
      if (width <= 0 || height <= 0) return;
      const cols = Math.max(1, Math.round(width / tileSize));
      const rows = Math.max(1, Math.round(height / tileSize));
      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const cellX = x + col * tileSize;
          const cellY = y + row * tileSize;
          switch (tile) {
            case 'R':
              ctx.fillStyle = 'rgba(106, 70, 36, 0.96)';
              ctx.fillRect(cellX, cellY, tileSize, tileSize);
              ctx.strokeStyle = 'rgba(72, 45, 22, 0.92)';
              ctx.strokeRect(cellX, cellY, tileSize, tileSize);
              ctx.strokeStyle = 'rgba(52, 31, 15, 0.88)';
              ctx.strokeRect(cellX + 2, cellY + 2, tileSize - 4, tileSize - 4);
              break;
            case 'F':
              ctx.fillStyle = 'rgba(162, 208, 230, 0.96)';
              ctx.fillRect(cellX, cellY, tileSize, tileSize);
              ctx.strokeStyle = 'rgba(110, 163, 191, 0.92)';
              ctx.strokeRect(cellX, cellY, tileSize, tileSize);
              break;
            case 'E':
              ctx.fillStyle = 'rgba(181, 145, 91, 0.96)';
              ctx.fillRect(cellX, cellY, tileSize, tileSize);
              ctx.strokeStyle = 'rgba(145, 110, 60, 0.92)';
              ctx.strokeRect(cellX, cellY, tileSize, tileSize);
              ctx.strokeStyle = 'rgba(108, 80, 42, 0.88)';
              ctx.strokeRect(cellX + 2, cellY + 2, tileSize - 4, tileSize - 4);
              break;
            case 'Q':
              ctx.fillStyle = 'rgba(84, 35, 144, 0.96)';
              ctx.fillRect(cellX, cellY, tileSize, tileSize);
              ctx.strokeStyle = 'rgba(58, 24, 102, 0.92)';
              ctx.strokeRect(cellX, cellY, tileSize, tileSize);
              ctx.strokeStyle = 'rgba(41, 16, 73, 0.88)';
              ctx.strokeRect(cellX + 2, cellY + 2, tileSize - 4, tileSize - 4);
              break;
            default:
              ctx.fillStyle = 'rgba(44, 44, 44, 0.96)';
              ctx.fillRect(cellX, cellY, tileSize, tileSize);
              ctx.strokeStyle = 'rgba(20, 20, 20, 0.92)';
              ctx.strokeRect(cellX, cellY, tileSize, tileSize);
              ctx.strokeStyle = 'rgba(10, 10, 10, 0.88)';
              ctx.strokeRect(cellX + 2, cellY + 2, tileSize - 4, tileSize - 4);
              break;
          }
        }
      }
      if (breakEdges) {
        ctx.fillStyle = 'rgba(6, 12, 18, 0.72)';
        if (horizontal) {
          ctx.fillRect(x, y, 3, height);
          ctx.fillRect(x + width - 3, y, 3, height);
        } else {
          ctx.fillRect(x, y, width, 3);
          ctx.fillRect(x, y + height - 3, width, 3);
        }
      }
    });
  }

  drawWorldFastForEditor(ctx, {
    showDoors = true,
    tileSize,
    minTileX,
    maxTileX,
    minTileY,
    maxTileY
  } = {}) {
    const colors = {
      '#': '#3a3a3a',
      F: '#bfe9ff',
      R: '#8a5a2b',
      E: '#d6b06d',
      Q: '#6b2bbd',
      J: '#4fb7ff',
      G: '#4bd47e',
      V: '#b35cff',
      N: '#dff2ff',
      P: '#8a8f9f',
      I: '#8fd6ff',
      W: '#7a4b25',
      X: '#555',
      U: '#4b4b4b',
      C: '#7b4a26',
      B: '#3b1848',
      D: '#17485c',
      '~': '#1f66aa',
      A: '#1c7a46',
      L: '#ff5a2f',
      e: '#48c4ff',
      '<': '#2b2b2b',
      '>': '#2b2b2b',
      T: '#bbbbbb',
      O: '#ffd36a',
      H: '#f4f4f4',
      Z: '#3a3a3a',
      a: '#66ccff',
      g: '#ffffff',
      p: '#ffffff',
      m: '#ffffff',
      r: '#ffffff',
      i: '#ffffff',
      f: '#ffffff',
      S: '#66ccff',
      '$': '#99ff66',
      K: '#996633'
    };

    this.doorForegroundOverlays = [];
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    for (let y = minTileY; y <= maxTileY; y += 1) {
      for (let x = minTileX; x <= maxTileX; x += 1) {
        const tile = this.world.getTile(x, y);
        if (!tile || tile === '.') continue;
        const baseX = x * tileSize;
        const baseY = y * tileSize;
        if (tile === '=' || tile === 's') {
          ctx.strokeStyle = tile === 's' ? '#d9b267' : '#ffffff';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(baseX + 4, baseY + tileSize / 2);
          ctx.lineTo(baseX + tileSize - 4, baseY + tileSize / 2);
          ctx.stroke();
          continue;
        }
        if (tile === '^' || tile === 'v') {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          if (tile === '^') {
            ctx.moveTo(baseX, baseY + tileSize);
            ctx.lineTo(baseX + tileSize, baseY + tileSize);
            ctx.lineTo(baseX + tileSize, baseY);
          } else {
            ctx.moveTo(baseX, baseY);
            ctx.lineTo(baseX, baseY + tileSize);
            ctx.lineTo(baseX + tileSize, baseY + tileSize);
          }
          ctx.closePath();
          ctx.fill();
          continue;
        }
        if ((tile === '*' || tile === '!')) {
          ctx.fillStyle = tile === '!' ? '#c98bff' : '#ffffff';
          const toothWidth = tileSize / 4;
          for (let i = 0; i < 4; i += 1) {
            const toothX = baseX + i * toothWidth;
            ctx.beginPath();
            ctx.moveTo(toothX, baseY + tileSize);
            ctx.lineTo(toothX + toothWidth, baseY + tileSize);
            ctx.lineTo(toothX + toothWidth / 2, baseY + tileSize * 0.35);
            ctx.closePath();
            ctx.fill();
          }
          continue;
        }
        if (tile === 'D' && !showDoors) continue;
        ctx.fillStyle = colors[tile] || '#777777';
        ctx.fillRect(baseX, baseY, tileSize, tileSize);
      }
    }
    ctx.restore();
  }

  drawWorld(ctx, { showDoors = true, decalAlphaMultiplier = 1, cameraOverride = null, isolatedRoom = null } = {}) {
    const tileSize = this.world.tileSize;
    const time = this.worldTime;
    const ignitirTint = this.getIgnitirTint();
    const revealHiddenPaths = this.ignitirSequence
      && this.ignitirSequence.time >= 2.4
      && this.ignitirSequence.time <= 4.6;
    const doorForegroundOverlays = [];
    const activeCamera = cameraOverride || this.camera;
    const cameraX = Number.isFinite(activeCamera?.x) ? activeCamera.x : 0;
    const cameraY = Number.isFinite(activeCamera?.y) ? activeCamera.y : 0;
    const cameraWidth = Math.max(1, Number(activeCamera?.width) || Number(this.canvas?.width) || 1);
    const cameraHeight = Math.max(1, Number(activeCamera?.height) || Number(this.canvas?.height) || 1);
    const viewMarginTiles = 3;
    const minTileX = Math.max(0, Math.floor(cameraX / tileSize) - viewMarginTiles);
    const maxTileX = Math.min(this.world.width - 1, Math.ceil((cameraX + cameraWidth) / tileSize) + viewMarginTiles);
    const minTileY = Math.max(0, Math.floor(cameraY / tileSize) - viewMarginTiles);
    const maxTileY = Math.min(this.world.height - 1, Math.ceil((cameraY + cameraHeight) / tileSize) + viewMarginTiles);
    if(this.player){
      this.player.gameplayWeaponMode=this.frozenCore?.acting?'unarmed':this.getActiveWeapon?.()?.id||(this.frozenCore?'unarmed':'chainsaw');
      this.player.flamethrowerFiring=this.player.gameplayWeaponMode==='flamethrower'&&Boolean(this.abilities?.flamethrower&&this.input?.isDown?.('attack'));
      this.player.ignitirFiring=Boolean(this.ignitirSequence);
      this.player.visualTime=time;
    }
    if(this.friendlyCompanion)this.friendlyCompanion.visualTime=time;
    const scene3d=normalizeLevelScene3D(this.world.scene3d);
    let sceneDrawn=new Set();ctx.levelSceneActors=new Set();ctx.labDoors3D=false;
    if(scene3d.enabled){
      this.levelScene3D ||= new LevelScene3D();
      const visibleDecal=d=>!isolatedRoom||isolatedRoom.placement(d).owner===isolatedRoom.id;
      const placements=(this.world.decals||[]).filter(d=>visibleDecal(d)&&d.model?.ref && (this.state==='editor'||((!isItemPickup(d)||!this.items?.isCollected(itemPlacementId(d)))&&(!isMixTape(d)||!this.mixTapePickupState?.mixTapeCollected?.has(d.id))))).map(d=>({...(isolatedRoom?isolatedRoom.placement(d).placement:d),key:d,alpha:(d.alpha??1)*decalAlphaMultiplier}));
      if(this.state!=='editor'){
        for(const entity of this.enemies||[])if(this.shouldKeepDeadEnemyVisible(entity)&&(!isolatedRoom||isolatedRoom.visible(isolatedRoom.id,Math.floor(entity.x/tileSize),Math.floor(entity.y/tileSize)))){
          let p=entity.getModelSceneVisual?.();
          const view={x:cameraX,y:cameraY,width:cameraWidth,height:cameraHeight,opticalZoom:activeCamera?.opticalZoom};
          if(p&&entity.getRenderModelSceneVisual&&creaturePlacementInView(p,view,scene3d.perspective)){
            const projected=projectLevelSceneRect(p,view,scene3d.perspective);
            p=entity.getRenderModelSceneVisual(projected.h/Math.max(1,p.h));
          }
          if(p)placements.push(p);
        }
        for(const [entity,id] of [[this.player,'player'],[this.friendlyCompanion,'companion']]){
          if(id==='companion'&&entity&&isolatedRoom&&!isolatedRoom.visible(isolatedRoom.id,Math.floor(entity.x/tileSize),Math.floor(entity.y/tileSize)))continue;
          const p=getBuiltInActorModelVisual(entity,id);
          if(p){
            if(entity.caitHoldingDoor) p.caitHoldingDoor=true;
            if(this.playtestActive&&this.animationLabFraming&&entity.onGround) p.labFootPlant=true;
            placements.push(p);
          }
        }
        const inVisibleRoom=p=>!isolatedRoom||isolatedRoom.visible(isolatedRoom.id,Math.floor((p.x+p.w*.5)/tileSize),Math.floor((p.y+p.h*.5)/tileSize));
        placements.push(...[...frozenCoreCaitPlacements(this),...frozenCoreStoryPropPlacements(this)].filter(inVisibleRoom));
        if(this.boss&&!this.boss.dead){const p=this.boss.getModelSceneVisual?.();if(p&&inVisibleRoom(p))placements.push(p);}
      }
      // Native D tiles partition camera rooms and use their existing
      // open/locked state; 3D presentation does not change collision.
      const nativeDoors=[];
      if(showDoors&&scene3d.tileStyle==='lab-blue'&&scene3d.showTiles){
        const seen=new Set();
        for(let y=minTileY;y<=maxTileY;y++)for(let x=minTileX;x<=maxTileX;x++){
          if(this.world.getTile(x,y)!=='D'||(isolatedRoom&&!isolatedRoom.visible(isolatedRoom.id,x,y)))continue;
          const cluster=this.getDoorClusterAtTile(x,y);
          if(!cluster||seen.has(cluster.key))continue;
          seen.add(cluster.key);
          const locked=cluster.tiles.some(t=>this.world.isDoorLocked(t.x,t.y));
          nativeDoors.push({...cluster,locked,open:locked?0:this.getDoorVisualState(cluster.key).open||0});
        }
      }
      sceneDrawn=this.levelScene3D.draw(ctx,{x:cameraX,y:cameraY,width:cameraWidth,height:cameraHeight,opticalZoom:activeCamera?.opticalZoom},{...scene3d,world:this.world,showDoors,nativeDoors,isolatedRoom,perspective:this.state==='editor'?false:scene3d.perspective},placements,time);
      ctx.levelSceneActors=sceneDrawn;
    }else if(this.levelScene3D){this.levelScene3D.dispose();this.levelScene3D=null;}
    if(showDoors&&!ctx.labDoors3D)drawLabDoors(ctx,this.world,minTileX,maxTileX);
    const hasModelGraphics=(this.world.decals||[]).some(d=>d.model?.ref)
      || Object.values(this.world.pixelArt?.tileProperties||{}).some(t=>t.model?.ref);
    if (activeCamera?.fastEditorRender && !hasModelGraphics && !scene3d.enabled) {
      this.drawWorldFastForEditor(ctx, {
        showDoors,
        tileSize,
        minTileX,
        maxTileX,
        minTileY,
        maxTileY
      });
      return;
    }
    const isSolidTile = (tx, ty) => this.world.isSolid(tx, ty, this.abilities);
    const drawLiquid = (x, y, fill, highlight, surfaceActive = true) => {
      const baseX = x * tileSize;
      const baseY = y * tileSize;
      ctx.fillStyle = fill;
      ctx.fillRect(baseX, baseY, tileSize, tileSize);
      if (!surfaceActive) return;
      const wave = Math.sin(time * 2 + x * 0.7 + y * 0.4);
      const surface = baseY + tileSize * 0.35 + wave * 2;
      ctx.fillStyle = highlight;
      ctx.fillRect(baseX, surface, tileSize, baseY + tileSize - surface);
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath();
      ctx.moveTo(baseX, surface);
      ctx.lineTo(baseX + tileSize, surface);
      ctx.stroke();
    };
    const drawBubbles = (x, y, color) => {
      const baseX = x * tileSize;
      const baseY = y * tileSize;
      ctx.save();
      ctx.fillStyle = color;
      for (let i = 0; i < 3; i += 1) {
        const phase = (time * 0.6 + i * 1.3 + x * 0.2 + y * 0.15) % 1;
        const bubbleX = baseX + tileSize * (0.2 + 0.6 * ((i * 0.37) % 1)) + Math.sin(time + i) * 1.5;
        const bubbleY = baseY + tileSize * (0.75 - phase * 0.5);
        const radius = 1.5 + (1 - phase) * 1.5;
        ctx.globalAlpha = 0.3 + (1 - phase) * 0.4;
        ctx.beginPath();
        ctx.arc(bubbleX, bubbleY, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };
    const drawSteam = (x, y, color) => {
      const baseX = x * tileSize;
      const baseY = y * tileSize;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 3; i += 1) {
        const offsetX = tileSize * (0.2 + i * 0.3) + Math.sin(time * 1.2 + i + x * 0.4) * 2;
        const offsetY = Math.sin(time * 1.6 + y * 0.3 + i) * 2;
        ctx.globalAlpha = 0.2 + (Math.sin(time * 2 + i) + 1) * 0.15;
        ctx.beginPath();
        ctx.moveTo(baseX + offsetX, baseY + offsetY - 2);
        ctx.lineTo(baseX + offsetX + 2, baseY + offsetY - 10);
        ctx.stroke();
      }
      ctx.restore();
    };
    const pixelTiles = this.world.pixelArt?.tiles || {};
    if (this.pixelTileValidityCacheSource !== pixelTiles) {
      this.pixelTileValidityCacheSource = pixelTiles;
      this.pixelTileValidityCache = new Map();
    }
    const isRenderablePixelTile = (tile, pixelData) => {
      if (!pixelData) return false;
      if (!this.pixelStudio?.isTileArtEntry) return true;
      const cached = this.pixelTileValidityCache?.get(tile);
      if (cached !== undefined) return cached;
      const valid = this.pixelStudio.isTileArtEntry(pixelData, { resolveRef: false });
      this.pixelTileValidityCache?.set(tile, valid);
      return valid;
    };
    const drawPixelTile = (x, y, tile) => {
      const binding=this.world.getTilePropertiesByChar?.(tile)?.model;
      if(binding?.ref){const image=modelSprites.snapshot(binding,time,{width:tileSize,height:tileSize});if(image){ctx.drawImage(image,x*tileSize,y*tileSize,tileSize,tileSize);return true;}}
      const normalizePixelColor = (value) => {
        if (!value) return null;
        if (typeof value === 'string') {
          if (value.startsWith('#')) return value;
          return null;
        }
        if (typeof value === 'number') {
          const r = value & 255;
          const g = (value >> 8) & 255;
          const b = (value >> 16) & 255;
          const a = (value >> 24) & 255;
          if (!a) return null;
          return `#${[r, g, b].map((entry) => entry.toString(16).padStart(2, '0')).join('')}`;
        }
        if (typeof value === 'object' && value !== null) {
          const r = Number(value.r);
          const g = Number(value.g);
          const b = Number(value.b);
          const a = Number.isFinite(value.a) ? Number(value.a) : 255;
          if (![r, g, b].every(Number.isFinite) || a <= 0) return null;
          return `#${[r, g, b].map((entry) => Math.max(0, Math.min(255, entry)).toString(16).padStart(2, '0')).join('')}`;
        }
        return null;
      };
      const pixelData = pixelTiles[tile];
      if (!isRenderablePixelTile(tile, pixelData)) return false;
      const buildCompositeFrameFromEditor = (source, targetSize, targetFrameIndex = 0) => {
        const editorFrames = source?.editor?.frames;
        if (!Array.isArray(editorFrames) || editorFrames.length === 0) return null;
        const editorFrame = editorFrames[targetFrameIndex] || editorFrames[0];
        if (!editorFrame) return null;
        const editorSize = source.editor.width || targetSize || source.size || 16;
        const composite = new Array(editorSize * editorSize).fill(null);
        (editorFrame.layers || []).forEach((layer) => {
          if (layer?.visible === false || !Array.isArray(layer.pixels)) return;
          for (let i = 0; i < composite.length; i += 1) {
            const packed = layer.pixels[i];
            if (!packed) continue;
            const r = packed & 255;
            const g = (packed >> 8) & 255;
            const b = (packed >> 16) & 255;
            const a = (packed >> 24) & 255;
            if (!a) continue;
            composite[i] = `#${[r, g, b].map((value) => value.toString(16).padStart(2, '0')).join('')}`;
          }
        });
        return composite.some((entry) => entry) ? { frame: composite, size: editorSize } : null;
      };
      if (!Array.isArray(pixelData.frames) || pixelData.frames.length === 0) {
        const synthesized = buildCompositeFrameFromEditor(pixelData, pixelData.size || 16, 0);
        if (!synthesized) return false;
        pixelData.size = synthesized.size;
        pixelData.frames = [synthesized.frame];
      }
      const size = pixelData.size || 16;
      const frames = pixelData.frames;
      const fps = Math.max(1, pixelData.fps || 6);
      const frameHasPaint = (candidate) => {
        if (!candidate) return false;
        for (let i = 0; i < candidate.length; i += 1) {
          if (normalizePixelColor(candidate[i])) return true;
        }
        return false;
      };
      const animatedFrameIndex = Math.floor(time * fps) % frames.length;
      let frameIndex = animatedFrameIndex;
      let frame = frames[frameIndex] || frames[0];
      if (!frame) return false;
      if (!frameHasPaint(frame)) {
        const fallbackIndex = frames.findIndex((entry) => frameHasPaint(entry));
        if (fallbackIndex >= 0) {
          frameIndex = fallbackIndex;
          frame = frames[fallbackIndex];
        } else if (pixelData.editor?.frames?.length) {
          const synthesized = buildCompositeFrameFromEditor(pixelData, size, frameIndex);
          if (synthesized) {
            pixelData.size = synthesized.size;
            pixelData.frames = [synthesized.frame];
            frameIndex = 0;
            frame = synthesized.frame;
          }
        }
      }
      if (!frameHasPaint(frame)) return false;
      const baseX = x * tileSize;
      const baseY = y * tileSize;
      const frameSignature = frame.join('|');
      const cacheKey = `${tile}:${size}:${frameIndex}:${frameSignature}`;
      let frameCanvas = this.pixelFrameCanvasCache.get(cacheKey);
      if (!frameCanvas) {
        frameCanvas = document.createElement('canvas');
        frameCanvas.width = size;
        frameCanvas.height = size;
        const frameCtx = frameCanvas.getContext('2d');
        if (!frameCtx) return false;
        frameCtx.clearRect(0, 0, size, size);
        for (let py = 0; py < size; py += 1) {
          for (let px = 0; px < size; px += 1) {
            const color = frame[py * size + px];
            const normalized = normalizePixelColor(color);
            if (!normalized) continue;
            frameCtx.fillStyle = normalized;
            frameCtx.fillRect(px, py, 1, 1);
          }
        }
        this.pixelFrameCanvasCache.set(cacheKey, frameCanvas);
      }
      ctx.drawImage(frameCanvas, baseX, baseY, tileSize, tileSize);
      return true;
    };
    const drawSpikeTile = (x, y, color = '#fff') => {
      const hasFloor = isSolidTile(x, y + 1);
      const hasCeiling = isSolidTile(x, y - 1);
      const hasLeft = isSolidTile(x - 1, y);
      const hasRight = isSolidTile(x + 1, y);
      let orientation = 'up';
      if (hasFloor) orientation = 'up';
      else if (hasCeiling) orientation = 'down';
      else if (hasLeft) orientation = 'right';
      else if (hasRight) orientation = 'left';
      const baseX = x * tileSize;
      const baseY = y * tileSize;
      const teeth = 4;
      ctx.fillStyle = color;
      for (let i = 0; i < teeth; i += 1) {
        if (orientation === 'up' || orientation === 'down') {
          const spikeW = tileSize / teeth;
          const spikeX = baseX + i * spikeW;
          const tipX = spikeX + spikeW / 2;
          const baseYPos = orientation === 'up' ? baseY + tileSize : baseY;
          const tipY = orientation === 'up' ? baseY + tileSize * 0.35 : baseY + tileSize * 0.65;
          ctx.beginPath();
          ctx.moveTo(spikeX, baseYPos);
          ctx.lineTo(spikeX + spikeW, baseYPos);
          ctx.lineTo(tipX, tipY);
          ctx.closePath();
          ctx.fill();
        } else {
          const spikeH = tileSize / teeth;
          const spikeY = baseY + i * spikeH;
          const tipY = spikeY + spikeH / 2;
          const baseXPos = orientation === 'right' ? baseX : baseX + tileSize;
          const tipX = orientation === 'right' ? baseX + tileSize * 0.65 : baseX + tileSize * 0.35;
          ctx.beginPath();
          ctx.moveTo(baseXPos, spikeY);
          ctx.lineTo(baseXPos, spikeY + spikeH);
          ctx.lineTo(tipX, tipY);
          ctx.closePath();
          ctx.fill();
        }
      }
    };

    const drawElectricBranch = (points, phaseSeed, { glow = 7, core = 2.2, alpha = 1 } = {}) => {
      if (points.length < 2) return;
      const jittered = [points[0]];
      const phase = time * 18 + phaseSeed;
      for (let i = 1; i < points.length - 1; i += 1) {
        const prev = points[i - 1];
        const point = points[i];
        const next = points[i + 1];
        const dx = next[0] - prev[0];
        const dy = next[1] - prev[1];
        const length = Math.hypot(dx, dy) || 1;
        const normalX = -dy / length;
        const normalY = dx / length;
        const wobble = Math.sin(phase + i * 1.7) * 2.4;
        jittered.push([point[0] + normalX * wobble, point[1] + normalY * wobble]);
      }
      jittered.push(points[points.length - 1]);

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.globalAlpha = alpha * 0.9;
      ctx.strokeStyle = 'rgba(72, 196, 255, 0.35)';
      ctx.shadowColor = 'rgba(72, 196, 255, 0.75)';
      ctx.shadowBlur = glow;
      ctx.lineWidth = glow;
      ctx.beginPath();
      ctx.moveTo(jittered[0][0], jittered[0][1]);
      jittered.slice(1).forEach(([px, py]) => ctx.lineTo(px, py));
      ctx.stroke();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = 'rgba(220, 248, 255, 0.95)';
      ctx.shadowBlur = 0;
      ctx.lineWidth = core;
      ctx.beginPath();
      ctx.moveTo(jittered[0][0], jittered[0][1]);
      jittered.slice(1).forEach(([px, py]) => ctx.lineTo(px, py));
      ctx.stroke();
      ctx.restore();
    };
    const pickDoorFillerTile = (cluster) => {
      const candidates = [];
      if (cluster.horizontal) {
        const middleX = Math.floor((cluster.minX + cluster.maxX) / 2);
        for (let y = cluster.minY; y <= cluster.maxY; y += 1) {
          for (let x = middleX; x >= 0; x -= 1) {
            const tile = this.world.getTile(x, y);
            if (tile === 'D' || tile === '.') continue;
            candidates.push(tile);
            break;
          }
          for (let x = middleX; x < this.world.width; x += 1) {
            const tile = this.world.getTile(x, y);
            if (tile === 'D' || tile === '.') continue;
            candidates.push(tile);
            break;
          }
        }
      } else {
        const middleY = Math.floor((cluster.minY + cluster.maxY) / 2);
        for (let x = cluster.minX; x <= cluster.maxX; x += 1) {
          for (let y = middleY; y >= 0; y -= 1) {
            const tile = this.world.getTile(x, y);
            if (tile === 'D' || tile === '.') continue;
            candidates.push(tile);
            break;
          }
          for (let y = middleY; y < this.world.height; y += 1) {
            const tile = this.world.getTile(x, y);
            if (tile === 'D' || tile === '.') continue;
            candidates.push(tile);
            break;
          }
        }
      }
      return candidates.find((tile) => tile) || '#';
    };
    const drawDoorFillerSegment = (x, y, width, height, tile) => {
      const cols = Math.max(1, Math.round(width / tileSize));
      const rows = Math.max(1, Math.round(height / tileSize));
      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const cellX = x + col * tileSize;
          const cellY = y + row * tileSize;
          switch (tile) {
            case 'R':
              ctx.fillStyle = '#8a5a2b';
              ctx.fillRect(cellX, cellY, tileSize, tileSize);
              ctx.strokeStyle = '#6d4221';
              ctx.strokeRect(cellX, cellY, tileSize, tileSize);
              ctx.strokeStyle = '#4b2f17';
              ctx.strokeRect(cellX + 2, cellY + 2, tileSize - 4, tileSize - 4);
              break;
            case 'F':
              ctx.fillStyle = '#bfe9ff';
              ctx.fillRect(cellX, cellY, tileSize, tileSize);
              ctx.strokeStyle = '#86c9f0';
              ctx.strokeRect(cellX, cellY, tileSize, tileSize);
              break;
            case 'E':
              ctx.fillStyle = '#d6b06d';
              ctx.fillRect(cellX, cellY, tileSize, tileSize);
              ctx.strokeStyle = '#b58b4a';
              ctx.strokeRect(cellX, cellY, tileSize, tileSize);
              ctx.strokeStyle = '#9b773d';
              ctx.strokeRect(cellX + 2, cellY + 2, tileSize - 4, tileSize - 4);
              break;
            case 'Q':
              ctx.fillStyle = '#6b2bbd';
              ctx.fillRect(cellX, cellY, tileSize, tileSize);
              ctx.strokeStyle = '#4c1f8a';
              ctx.strokeRect(cellX, cellY, tileSize, tileSize);
              ctx.strokeStyle = '#3a176a';
              ctx.strokeRect(cellX + 2, cellY + 2, tileSize - 4, tileSize - 4);
              break;
            default:
              ctx.fillStyle = '#3a3a3a';
              ctx.fillRect(cellX, cellY, tileSize, tileSize);
              ctx.strokeStyle = '#2b2b2b';
              ctx.strokeRect(cellX, cellY, tileSize, tileSize);
              ctx.strokeStyle = '#1f1f1f';
              ctx.strokeRect(cellX + 2, cellY + 2, tileSize - 4, tileSize - 4);
              break;
          }
        }
      }
    };
    const drawDoorCluster = (cluster) => {
      if (!cluster) return;
      const state = this.getDoorVisualState(cluster.key);
      const openAmount = Math.max(0, Math.min(1, state?.open || 0));
      const isLocked = cluster.tiles.some(({ x, y }) => this.world.isDoorLocked(x, y));
      const frameColor = isLocked ? '#d34b4b' : '#69d8ff';
      const glowColor = isLocked ? 'rgba(255, 90, 90, 0.75)' : 'rgba(90, 225, 255, 0.75)';
      const panelColor = isLocked ? '#5a1418' : '#163545';
      const innerColor = isLocked ? '#a32028' : '#1b7ea3';
      const baseX = cluster.minX * tileSize;
      const baseY = cluster.minY * tileSize;
      const width = cluster.width * tileSize;
      const height = cluster.height * tileSize;
      if(this.frozenCore){
        // 2D fallback: leave the aperture transparent as rigid leaves retract.
        const length=cluster.horizontal?width:height,short=cluster.horizontal?height:width;
        const leafLength=length*.5*(1-openAmount);
        ctx.save();ctx.translate(baseX,baseY);
        if(cluster.horizontal){ctx.translate(0,height);ctx.rotate(-Math.PI/2);}
        ctx.beginPath();ctx.rect(0,0,short,length);ctx.clip();
        ctx.fillStyle='#23333b';ctx.fillRect(0,0,3,length);ctx.fillRect(short-3,0,3,length);
        ctx.fillStyle=frameColor;ctx.fillRect(2,4,1.5,length-8);ctx.fillRect(short-3.5,4,1.5,length-8);
        for(const y of [0,length-leafLength]){
          if(leafLength<.1)continue;
          ctx.fillStyle=panelColor;ctx.fillRect(3,y,short-6,leafLength);
          ctx.fillStyle=innerColor;ctx.fillRect(6,y+2,short-12,Math.max(0,leafLength-4));
          ctx.fillStyle=frameColor;ctx.fillRect(5,y===0?Math.max(0,leafLength-3):y,short-10,Math.min(3,leafLength));
        }
        ctx.fillStyle='#45535a';ctx.fillRect(0,0,short,3);ctx.fillRect(0,length-3,short,3);
        ctx.restore();return;
      }
      const bezel = 3;
      const majorAxisLength = cluster.horizontal ? cluster.width : cluster.height;
      const hasLongCenterSpan = majorAxisLength > 4;
      const capSpan = hasLongCenterSpan ? tileSize * 2 : (cluster.horizontal ? width * 0.5 : height * 0.5);
      const fillerTile = hasLongCenterSpan ? pickDoorFillerTile(cluster) : null;
      const drawDoorModule = (x, y, moduleWidth, moduleHeight, horizontal) => {
        ctx.fillStyle = 'rgba(8, 15, 22, 0.92)';
        ctx.fillRect(x, y, moduleWidth, moduleHeight);
        ctx.strokeStyle = frameColor;
        ctx.lineWidth = 2;
        ctx.shadowColor = glowColor;
        ctx.shadowBlur = 8;
        ctx.strokeRect(x + 1, y + 1, moduleWidth - 2, moduleHeight - 2);
        ctx.shadowBlur = 0;
        if (horizontal) {
          const panelTravel = Math.max(0, moduleHeight * 0.5 - bezel - 3) * openAmount;
          const panelHeight = Math.max(4, moduleHeight * 0.5 - bezel - 2);
          ctx.fillStyle = panelColor;
          ctx.fillRect(x + bezel, y + bezel - panelTravel, moduleWidth - bezel * 2, panelHeight);
          ctx.fillRect(x + bezel, y + moduleHeight - bezel - panelHeight + panelTravel, moduleWidth - bezel * 2, panelHeight);
          ctx.fillStyle = innerColor;
          const innerH = Math.max(2, panelHeight - 6);
          ctx.fillRect(x + 6, y + 6 - panelTravel, Math.max(0, moduleWidth - 12), innerH);
          ctx.fillRect(x + 6, y + moduleHeight - 6 - innerH + panelTravel, Math.max(0, moduleWidth - 12), innerH);
          ctx.strokeStyle = frameColor;
          ctx.beginPath();
          ctx.moveTo(x + 6, y + moduleHeight * 0.5);
          ctx.lineTo(x + moduleWidth - 6, y + moduleHeight * 0.5);
          ctx.stroke();
          const lightSize = Math.max(6, Math.min(moduleHeight, 12));
          ctx.fillStyle = isLocked ? '#ff5252' : '#8df0ff';
          ctx.shadowColor = glowColor;
          ctx.shadowBlur = 10;
          ctx.fillRect(x + 6, y + moduleHeight * 0.5 - lightSize * 0.5, 6, lightSize);
          ctx.fillRect(x + moduleWidth - 12, y + moduleHeight * 0.5 - lightSize * 0.5, 6, lightSize);
        } else {
          const panelTravel = Math.max(0, moduleWidth * 0.5 - bezel - 3) * openAmount;
          const panelWidth = Math.max(4, moduleWidth * 0.5 - bezel - 2);
          ctx.fillStyle = panelColor;
          ctx.fillRect(x + bezel - panelTravel, y + bezel, panelWidth, moduleHeight - bezel * 2);
          ctx.fillRect(x + moduleWidth - bezel - panelWidth + panelTravel, y + bezel, panelWidth, moduleHeight - bezel * 2);
          ctx.fillStyle = innerColor;
          const innerW = Math.max(2, panelWidth - 6);
          ctx.fillRect(x + 6 - panelTravel, y + 6, innerW, Math.max(0, moduleHeight - 12));
          ctx.fillRect(x + moduleWidth - 6 - innerW + panelTravel, y + 6, innerW, Math.max(0, moduleHeight - 12));
          ctx.strokeStyle = frameColor;
          ctx.beginPath();
          ctx.moveTo(x + moduleWidth * 0.5, y + 6);
          ctx.lineTo(x + moduleWidth * 0.5, y + moduleHeight - 6);
          ctx.stroke();
          const lightSize = Math.max(6, Math.min(moduleWidth, 12));
          ctx.fillStyle = isLocked ? '#ff5252' : '#8df0ff';
          ctx.shadowColor = glowColor;
          ctx.shadowBlur = 10;
          ctx.fillRect(x + moduleWidth * 0.5 - lightSize * 0.5, y + 6, lightSize, 6);
          ctx.fillRect(x + moduleWidth * 0.5 - lightSize * 0.5, y + moduleHeight - 12, lightSize, 6);
        }
        ctx.shadowBlur = 0;
      };

      ctx.save();
      if (hasLongCenterSpan) {
        if (cluster.horizontal) {
          const centerX = baseX + capSpan;
          const centerWidth = Math.max(0, width - capSpan * 2);
          drawDoorModule(baseX, baseY, capSpan, height, false);
          drawDoorModule(baseX + width - capSpan, baseY, capSpan, height, false);
          if (centerWidth > 0) {
            doorForegroundOverlays.push({ x: centerX, y: baseY, width: centerWidth, height, tile: fillerTile || '#', breakEdges: true, horizontal: true });
          }
        } else {
          const centerY = baseY + capSpan;
          const centerHeight = Math.max(0, height - capSpan * 2);
          drawDoorModule(baseX, baseY, width, capSpan, true);
          drawDoorModule(baseX, baseY + height - capSpan, width, capSpan, true);
          if (centerHeight > 0) {
            doorForegroundOverlays.push({ x: baseX, y: centerY, width, height: centerHeight, tile: fillerTile || '#', breakEdges: true, horizontal: false });
          }
        }
      } else {
        if (cluster.horizontal) {
          drawDoorModule(baseX, baseY, width, height, false);
        } else {
          drawDoorModule(baseX, baseY, width, height, false);
        }
      }
      ctx.restore();
    };
    const renderedDoorClusters = new Set();
    for (let y = minTileY; y <= maxTileY; y += 1) {
      for (let x = minTileX; x <= maxTileX; x += 1) {
        if(scene3d.enabled&&!scene3d.showTiles&&this.levelScene3D?.renderer)continue;
        const tile = this.world.getTile(x, y);
        if(scene3d.enabled&&scene3d.tileStyle==='lab-blue'&&this.levelScene3D?.renderer&&LAB_TERRAIN_TILES.has(tile))continue;
        if (drawPixelTile(x, y, tile)) {
          continue;
        }
        if (tile === '#') {
          ctx.fillStyle = '#3a3a3a';
          ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
          ctx.strokeStyle = '#2b2b2b';
          ctx.strokeRect(x * tileSize, y * tileSize, tileSize, tileSize);
          ctx.strokeStyle = '#1f1f1f';
          ctx.strokeRect(x * tileSize + 2, y * tileSize + 2, tileSize - 4, tileSize - 4);
        }
        if (tile === 'F') {
          ctx.fillStyle = '#bfe9ff';
          ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
          ctx.strokeStyle = '#86c9f0';
          ctx.strokeRect(x * tileSize, y * tileSize, tileSize, tileSize);
          ctx.strokeStyle = 'rgba(255,255,255,0.7)';
          ctx.beginPath();
          ctx.moveTo(x * tileSize + 4, y * tileSize + tileSize - 6);
          ctx.lineTo(x * tileSize + tileSize - 6, y * tileSize + 6);
          ctx.stroke();
        }
        if (tile === 'R') {
          ctx.fillStyle = '#8a5a2b';
          ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
          ctx.strokeStyle = '#6d4221';
          ctx.strokeRect(x * tileSize, y * tileSize, tileSize, tileSize);
          ctx.strokeStyle = '#4b2f17';
          ctx.strokeRect(x * tileSize + 2, y * tileSize + 2, tileSize - 4, tileSize - 4);
        }
        if (tile === 'E') {
          ctx.fillStyle = '#d6b06d';
          ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
          ctx.strokeStyle = '#b58b4a';
          ctx.strokeRect(x * tileSize, y * tileSize, tileSize, tileSize);
          ctx.strokeStyle = '#9b773d';
          ctx.strokeRect(x * tileSize + 2, y * tileSize + 2, tileSize - 4, tileSize - 4);
        }
        if (tile === 'Q') {
          ctx.fillStyle = '#6b2bbd';
          ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
          ctx.strokeStyle = '#4c1f8a';
          ctx.strokeRect(x * tileSize, y * tileSize, tileSize, tileSize);
          ctx.strokeStyle = '#3a176a';
          ctx.strokeRect(x * tileSize + 2, y * tileSize + 2, tileSize - 4, tileSize - 4);
        }
        if (tile === 'J' || tile === 'G' || tile === 'V') {
          const crystalColor = tile === 'J' ? '#4fb7ff' : tile === 'G' ? '#4bd47e' : '#b35cff';
          const innerColor = tile === 'J' ? '#2f7fb8' : tile === 'G' ? '#2f8a55' : '#7d36b8';
          ctx.fillStyle = crystalColor;
          ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
          ctx.strokeStyle = innerColor;
          ctx.strokeRect(x * tileSize + 2, y * tileSize + 2, tileSize - 4, tileSize - 4);
          ctx.strokeStyle = 'rgba(255,255,255,0.6)';
          ctx.beginPath();
          ctx.moveTo(x * tileSize + 4, y * tileSize + tileSize - 6);
          ctx.lineTo(x * tileSize + tileSize - 6, y * tileSize + 6);
          ctx.stroke();
        }
        if (tile === 'N') {
          ctx.fillStyle = '#dff2ff';
          ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
          ctx.strokeStyle = '#9ad9ff';
          ctx.strokeRect(x * tileSize, y * tileSize, tileSize, tileSize);
          ctx.strokeStyle = 'rgba(255,255,255,0.8)';
          ctx.beginPath();
          ctx.moveTo(x * tileSize + 4, y * tileSize + tileSize - 6);
          ctx.lineTo(x * tileSize + tileSize - 6, y * tileSize + 4);
          ctx.stroke();
        }
        if (tile === 'P') {
          ctx.fillStyle = '#8a8f9f';
          ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
          ctx.strokeStyle = '#646976';
          ctx.strokeRect(x * tileSize, y * tileSize, tileSize, tileSize);
          ctx.strokeStyle = '#4a4e59';
          ctx.strokeRect(x * tileSize + 2, y * tileSize + 2, tileSize - 4, tileSize - 4);
        }
        if (tile === '^' || tile === 'v') {
          ctx.fillStyle = '#fff';
          ctx.beginPath();
          if (tile === '^') {
            ctx.moveTo(x * tileSize, (y + 1) * tileSize);
            ctx.lineTo((x + 1) * tileSize, (y + 1) * tileSize);
            ctx.lineTo((x + 1) * tileSize, y * tileSize);
          } else {
            ctx.moveTo(x * tileSize, y * tileSize);
            ctx.lineTo(x * tileSize, (y + 1) * tileSize);
            ctx.lineTo((x + 1) * tileSize, (y + 1) * tileSize);
          }
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#fff';
          ctx.stroke();
        }
        if (tile === '=' || tile === 's') {
          ctx.strokeStyle = tile === 's' ? '#d9b267' : '#fff';
          ctx.beginPath();
          ctx.moveTo(x * tileSize + 4, y * tileSize + tileSize / 2);
          ctx.lineTo(x * tileSize + tileSize - 4, y * tileSize + tileSize / 2);
          ctx.stroke();
        }
        if (tile === '~') {
          const isSurface = this.world.getTile(x, y - 1) !== '~';
          drawLiquid(x, y, '#1f66aa', '#3b9fe0', isSurface);
        }
        if (tile === 'A') {
          const isSurface = this.world.getTile(x, y - 1) !== 'A';
          drawLiquid(x, y, '#1c7a46', '#4fe18b', isSurface);
          if (isSurface) {
            drawBubbles(x, y, 'rgba(188,255,214,0.7)');
          }
        }
        if (tile === 'L') {
          const isSurface = this.world.getTile(x, y - 1) !== 'L';
          drawLiquid(x, y, '#ff3b1e', '#ffb347', isSurface);
          if (isSurface) {
            drawSteam(x, y, 'rgba(255,220,200,0.6)');
          }
        }
        if (tile === 'Z' && !revealHiddenPaths) {
          ctx.fillStyle = '#3a3a3a';
          ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
          ctx.strokeStyle = '#2b2b2b';
          ctx.strokeRect(x * tileSize, y * tileSize, tileSize, tileSize);
          ctx.strokeStyle = '#1f1f1f';
          ctx.strokeRect(x * tileSize + 2, y * tileSize + 2, tileSize - 4, tileSize - 4);
        }
        if (tile === '*') {
          drawSpikeTile(x, y);
        }
        if (tile === '!') {
          drawSpikeTile(x, y, '#c98bff');
        }
        if (tile === 'e') {
          const baseX = x * tileSize;
          const baseY = y * tileSize;
          const centerX = baseX + tileSize / 2;
          const centerY = baseY + tileSize / 2;
          const connectedLeft = this.world.getTile(x - 1, y) === 'e';
          const connectedRight = this.world.getTile(x + 1, y) === 'e';
          const connectedUp = this.world.getTile(x, y - 1) === 'e';
          const connectedDown = this.world.getTile(x, y + 1) === 'e';
          const connectorCount = [connectedLeft, connectedRight, connectedUp, connectedDown].filter(Boolean).length;

          const plate = ctx.createLinearGradient(baseX, baseY, baseX, baseY + tileSize);
          plate.addColorStop(0, '#09131c');
          plate.addColorStop(0.5, '#102635');
          plate.addColorStop(1, '#081018');
          ctx.fillStyle = plate;
          ctx.fillRect(baseX, baseY, tileSize, tileSize);
          ctx.strokeStyle = '#1d425d';
          ctx.strokeRect(baseX, baseY, tileSize, tileSize);
          ctx.fillStyle = 'rgba(75, 170, 220, 0.14)';
          ctx.fillRect(baseX + 3, baseY + 3, tileSize - 6, tileSize - 6);

          const branches = [];
          if (connectedLeft) branches.push([[baseX, centerY], [baseX + tileSize * 0.24, centerY], [centerX, centerY]]);
          if (connectedRight) branches.push([[centerX, centerY], [baseX + tileSize * 0.76, centerY], [baseX + tileSize, centerY]]);
          if (connectedUp) branches.push([[centerX, baseY], [centerX, baseY + tileSize * 0.24], [centerX, centerY]]);
          if (connectedDown) branches.push([[centerX, centerY], [centerX, baseY + tileSize * 0.76], [centerX, baseY + tileSize]]);
          if (branches.length === 0) {
            branches.push([[centerX, baseY + 4], [centerX - 2, baseY + tileSize * 0.35], [centerX + 2, baseY + tileSize * 0.68], [centerX, baseY + tileSize - 4]]);
          }

          const electricPhaseSeed = x * 0.9 + y * 1.1;
          branches.forEach((points) => drawElectricBranch(points, electricPhaseSeed, { glow: 8, core: 2.4 }));

          if (connectorCount >= 2 || branches.length === 0) {
            const forkPhase = time * 16 + x * 1.3 - y * 0.8;
            drawElectricBranch([
              [centerX - 5, centerY + Math.sin(forkPhase) * 2],
              [centerX, centerY - 1],
              [centerX + 6, centerY + Math.cos(forkPhase) * 2]
            ], electricPhaseSeed + 1.6, { glow: 5, core: 1.4, alpha: 0.9 });
          }

          ctx.save();
          ctx.fillStyle = 'rgba(210, 245, 255, 0.9)';
          ctx.shadowColor = 'rgba(130, 225, 255, 0.95)';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(centerX, centerY, 2.4 + Math.sin(time * 10 + x + y) * 0.45, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        if (tile === 'I') {
          ctx.fillStyle = '#8fd6ff';
          ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
          ctx.strokeStyle = 'rgba(255,255,255,0.6)';
          ctx.beginPath();
          ctx.moveTo(x * tileSize + 4, y * tileSize + tileSize - 6);
          ctx.lineTo(x * tileSize + tileSize - 6, y * tileSize + 6);
          ctx.stroke();
        }
        if (tile === '<' || tile === '>') {
          ctx.fillStyle = '#2b2b2b';
          ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
          ctx.strokeStyle = '#1f1f1f';
          ctx.strokeRect(x * tileSize, y * tileSize, tileSize, tileSize);
          ctx.strokeStyle = '#fff';
          ctx.beginPath();
          if (tile === '<') {
            ctx.moveTo(x * tileSize + tileSize - 8, y * tileSize + tileSize / 2);
            ctx.lineTo(x * tileSize + 8, y * tileSize + tileSize / 2);
            ctx.lineTo(x * tileSize + 14, y * tileSize + tileSize / 2 - 6);
            ctx.moveTo(x * tileSize + 8, y * tileSize + tileSize / 2);
            ctx.lineTo(x * tileSize + 14, y * tileSize + tileSize / 2 + 6);
          } else {
            ctx.moveTo(x * tileSize + 8, y * tileSize + tileSize / 2);
            ctx.lineTo(x * tileSize + tileSize - 8, y * tileSize + tileSize / 2);
            ctx.lineTo(x * tileSize + tileSize - 14, y * tileSize + tileSize / 2 - 6);
            ctx.moveTo(x * tileSize + tileSize - 8, y * tileSize + tileSize / 2);
            ctx.lineTo(x * tileSize + tileSize - 14, y * tileSize + tileSize / 2 + 6);
          }
          ctx.stroke();
        }
        if (tile === 'D' && showDoors && !(ctx.labDoors3D&&scene3d.tileStyle==='lab-blue')) {
          const cluster = this.getDoorClusterAtTile(x, y);
          if (cluster && !renderedDoorClusters.has(cluster.key)) {
            renderedDoorClusters.add(cluster.key);
            drawDoorCluster(cluster);
          }
        }
        if (tile === 'W') {
          const baseX = x * tileSize;
          const baseY = y * tileSize;
          ctx.fillStyle = '#6f4321';
          ctx.fillRect(baseX + 2, baseY + 2, tileSize - 4, tileSize - 4);
          ctx.fillStyle = '#c78b4f';
          ctx.fillRect(baseX + 6, baseY + 6, tileSize - 12, tileSize - 12);
          ctx.strokeStyle = '#5a361a';
          ctx.lineWidth = 2;
          ctx.strokeRect(baseX + 2, baseY + 2, tileSize - 4, tileSize - 4);
          ctx.beginPath();
          ctx.moveTo(baseX + 6, baseY + tileSize - 6);
          ctx.lineTo(baseX + tileSize - 6, baseY + 6);
          ctx.stroke();
          ctx.lineWidth = 1;
        } else if (OBSTACLES[tile] && !['N', 'P'].includes(tile)) {
          ctx.strokeStyle = '#fff';
          ctx.strokeRect(x * tileSize + 2, y * tileSize + 2, tileSize - 4, tileSize - 4);
          ctx.beginPath();
          ctx.moveTo(x * tileSize + 6, y * tileSize + tileSize - 6);
          ctx.lineTo(x * tileSize + tileSize - 6, y * tileSize + 6);
          ctx.stroke();
          ctx.save();
          ctx.fillStyle = '#fff';
          ctx.font = '10px Courier New';
          ctx.textAlign = 'center';
          ctx.fillText(tile, x * tileSize + tileSize / 2, y * tileSize + tileSize / 2 + 4);
          ctx.restore();
        }
        if (tile === 'T') {
          ctx.strokeStyle = '#fff';
          ctx.strokeRect(x * tileSize + 6, y * tileSize + 6, tileSize - 12, tileSize - 12);
          ctx.beginPath();
          ctx.moveTo(x * tileSize + 10, y * tileSize + tileSize / 2);
          ctx.lineTo(x * tileSize + tileSize - 10, y * tileSize + tileSize / 2);
          ctx.stroke();
        }
        if (tile === 'O') {
          ctx.strokeStyle = '#fff';
          ctx.beginPath();
          ctx.arc(x * tileSize + tileSize / 2, y * tileSize + tileSize / 2, 8, 0, Math.PI * 2);
          ctx.stroke();
        }
        if (tile === 'H') {
          ctx.strokeStyle = '#fff';
          ctx.strokeRect(x * tileSize + 4, y * tileSize + 4, tileSize - 8, tileSize - 8);
          ctx.beginPath();
          ctx.moveTo(x * tileSize + tileSize / 2, y * tileSize + 8);
          ctx.lineTo(x * tileSize + tileSize / 2, y * tileSize + tileSize - 8);
          ctx.moveTo(x * tileSize + 8, y * tileSize + tileSize / 2);
          ctx.lineTo(x * tileSize + tileSize - 8, y * tileSize + tileSize / 2);
          ctx.stroke();
        }
        if (ignitirTint > 0 && isSolidTile(x, y)) {
          ctx.fillStyle = `rgba(90, 180, 255, ${0.35 * ignitirTint})`;
          ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
        }
      }
    }

    this.doorForegroundOverlays = doorForegroundOverlays;

    const decals = this.world.decals || [];
    const viewLeft = cameraX - tileSize * 2;
    const viewTop = cameraY - tileSize * 2;
    const viewRight = cameraX + cameraWidth + tileSize * 2;
    const viewBottom = cameraY + cameraHeight + tileSize * 2;
    decals.forEach((original) => {
      if(sceneDrawn.has(original))return;
      if(isolatedRoom&&isolatedRoom.placement(original).owner!==isolatedRoom.id)return;
      const decal=isolatedRoom?isolatedRoom.placement(original).placement:original;
      if (this.state !== 'editor' && isItemPickup(decal) && this.items?.isCollected(itemPlacementId(decal))) return;
      if (this.state !== 'editor' && isMixTape(decal) && this.mixTapePickupState?.mixTapeCollected?.has(decal.id)) return;
      if (!decal?.imageDataUrl && !decal?.model?.ref) return;
      const x = Number.isFinite(decal.x) ? decal.x : 0;
      const y = Number.isFinite(decal.y) ? decal.y : 0;
      const w = Number.isFinite(decal.w) ? decal.w : this.world.width * tileSize;
      const h = Number.isFinite(decal.h) ? decal.h : this.world.height * tileSize;
      if (x + w < viewLeft || x > viewRight || y + h < viewTop || y > viewBottom) return;
      let image;
      if(decal.model?.ref){image=modelSprites.snapshot(decal.model,time,{width:w,height:h});if(!image)return;}
      else{
        const cacheKey=decal.id||decal.imageDataUrl;image=this.decalImageCache.get(cacheKey);
        if(!image){image=new Image();image.src=decal.imageDataUrl;this.decalImageCache.set(cacheKey,image);}
        if(!image.complete)return;
      }
      const rotation = Number.isFinite(decal.rotation) ? decal.rotation : 0;
      ctx.save();
      const decalAlpha = Number.isFinite(decal.alpha) ? Math.max(0, Math.min(1, decal.alpha)) : 1;
      ctx.globalAlpha = decalAlpha * Math.max(0, Math.min(1, decalAlphaMultiplier));
      if (isMixTape(decal)) {
        ctx.translate(x+w/2,y+h/2);ctx.rotate(rotation*Math.PI/180);
        const spin=this.state==='editor'?1:Math.cos(mixTapeRotation(time));
        ctx.scale(Math.abs(spin)<0.04?0.04:spin,1);ctx.drawImage(image,-w/2,-h/2,w,h);
      } else if (Math.abs(rotation) > 0.001) {
        const centerX = x + w * 0.5;
        const centerY = y + h * 0.5;
        ctx.translate(centerX, centerY);
        ctx.rotate(rotation * (Math.PI / 180));
        ctx.drawImage(image, -w * 0.5, -h * 0.5, w, h);
      } else {
        ctx.drawImage(image, x, y, w, h);
      }
      ctx.restore();
    });
  }

  drawActorPlaytestEnemyBounds(ctx) {
    if (!this.debugMode) return;
    ctx.save();
    this.enemies.forEach((enemy) => {
      if (!enemy || !this.shouldKeepDeadEnemyVisible(enemy)) return;
      const width = Math.max(1, Number(enemy.width || 0));
      const height = Math.max(1, Number(enemy.height || 0));
      if (!width || !height) return;
      const left = enemy.x - width / 2;
      const top = enemy.y - height / 2;
      ctx.strokeStyle = 'rgba(255, 80, 80, 0.95)';
      ctx.lineWidth = 2;
      ctx.strokeRect(left, top, width, height);
      ctx.fillStyle = 'rgba(255, 80, 80, 0.9)';
      ctx.font = '12px Courier New';
      ctx.textAlign = 'left';
      const defW = Number(enemy?.definition?.size?.width || width);
      const defH = Number(enemy?.definition?.size?.height || height);
      ctx.fillText(`${Math.round(width)}x${Math.round(height)} (def ${Math.round(defW)}x${Math.round(defH)})`, left, top - 6);
    });
    ctx.restore();
  }

  drawInteractables(ctx) {
    this.world.savePoints.forEach((save) => {
      ctx.strokeStyle = save.active ? '#fff' : 'rgba(255,255,255,0.4)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.rect(save.x - 10, save.y - 24, 20, 24);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(save.x - 10, save.y - 12);
      ctx.lineTo(save.x + 10, save.y - 12);
      ctx.stroke();
      this.drawLabel(ctx, save.x, save.y - 30, 'SAVE', save);
    });

    this.world.shops.forEach((shop) => {
      ctx.strokeStyle = '#fff';
      ctx.beginPath();
      ctx.arc(shop.x, shop.y - 12, 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(shop.x - 4, shop.y - 16);
      ctx.lineTo(shop.x + 4, shop.y - 8);
      ctx.stroke();
      this.drawLabel(ctx, shop.x, shop.y - 30, 'SHOP', shop);
    });

    this.world.objectives.forEach((objective) => {
      ctx.strokeStyle = '#fff';
      ctx.beginPath();
      ctx.arc(objective.x, objective.y - 12, 12, 0, Math.PI * 2);
      ctx.stroke();
      this.drawLabel(ctx, objective.x, objective.y - 30, 'OBJECTIVE', objective, 160);
    });

    const abilityLabels = {
      anchor: 'TOOLS: CHAINSAW THROW',
      flame: 'TOOLS: FLAME-SAW',
      magboots: 'TOOLS: MAG BOOTS',
      resonance: 'TOOLS: RESONANCE CORE',
      ignitir: 'WEAPON: IGNITIR',
      flamethrower: 'WEAPON: FLAMETHROWER'
    };
    this.world.abilityPickups.forEach((pickup) => {
      if (pickup.collected) return;
      ctx.strokeStyle = '#fff';
      ctx.beginPath();
      ctx.arc(pickup.x, pickup.y - 12, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(pickup.x - 6, pickup.y - 16);
      ctx.lineTo(pickup.x + 6, pickup.y - 8);
      ctx.stroke();
      this.drawLabel(ctx, pickup.x, pickup.y - 30, abilityLabels[pickup.ability] || 'TOOLS: UPGRADE', pickup);
    });

    this.world.mapPickups?.forEach((pickup) => {
      if (pickup.collected) return;
      ctx.strokeStyle = '#fff';
      ctx.beginPath();
      ctx.arc(pickup.x, pickup.y - 12, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(pickup.x - 6, pickup.y - 12);
      ctx.lineTo(pickup.x + 6, pickup.y - 12);
      ctx.moveTo(pickup.x, pickup.y - 18);
      ctx.lineTo(pickup.x, pickup.y - 6);
      ctx.stroke();
      this.drawLabel(ctx, pickup.x, pickup.y - 30, 'MAP CACHE', pickup);
    });

    this.world.healthUpgrades.forEach((upgrade) => {
      if (upgrade.collected) return;
      ctx.strokeStyle = '#fff';
      ctx.beginPath();
      ctx.rect(upgrade.x - 8, upgrade.y - 20, 16, 16);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(upgrade.x, upgrade.y - 18);
      ctx.lineTo(upgrade.x, upgrade.y - 6);
      ctx.moveTo(upgrade.x - 6, upgrade.y - 12);
      ctx.lineTo(upgrade.x + 6, upgrade.y - 12);
      ctx.stroke();
      this.drawLabel(ctx, upgrade.x, upgrade.y - 30, 'VITALITY CORE', upgrade);
    });

    this.world.anchors.forEach((anchor) => {
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.strokeRect(anchor.x - 6, anchor.y - 6, 12, 12);
      this.drawLabel(ctx, anchor.x, anchor.y - 16, 'ANCHOR SOCKET', anchor);
    });

    if (this.world.bossGate) {
      this.drawLabel(ctx, this.world.bossGate.x, this.world.bossGate.y - 24, 'RIFT SEAL', this.world.bossGate, 120);
    }
  }

  drawLabel(ctx, x, y, text, source, range = 80) {
    const dist = Math.hypot(source.x - this.player.x, source.y - this.player.y);
    if (dist > range) return;
    ctx.save();
    ctx.fillStyle = '#fff';
    ctx.font = '12px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  drawObjectiveBeacon(ctx) {
    const target = this.getObjectiveTarget();
    if (!target) return;
    const pulse = 6 + Math.sin(performance.now() * 0.006) * 3;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(target.x, target.y - 12, 16 + pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  drawTutorialHints(ctx) {
    const trainer = this.enemies.find((enemy) => enemy.type === 'practice');
    if (!trainer || trainer.dead) return;
    const dist = Math.hypot(trainer.x - this.player.x, trainer.y - this.player.y);
    if (dist > 140) return;
    ctx.save();
    ctx.fillStyle = '#fff';
    ctx.font = '12px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText('EXECUTION TUTORIAL', trainer.x, trainer.y - 40);
    ctx.fillText('Double-tap Attack to dash attack, hold Attack to execute', trainer.x, trainer.y - 24);
    ctx.restore();
  }

  getMinimapOverlayMetrics(width, height, zoom = 1) {
    const mapWidth = Math.min(width * 0.72, 480);
    const mapHeight = Math.min(height * 0.6, 300);
    const pixel = Math.min(mapWidth / this.world.width, mapHeight / this.world.height) * zoom;
    const mapPixelWidth = this.world.width * pixel;
    const mapPixelHeight = this.world.height * pixel;
    const maxPanX = Math.max(0, (mapPixelWidth - mapWidth) / 2);
    const maxPanY = Math.max(0, (mapPixelHeight - mapHeight) / 2);
    const mapX = (width - mapWidth) / 2;
    const mapY = (height - mapHeight) / 2;
    return {
      mapWidth,
      mapHeight,
      mapX,
      mapY,
      maxPanX,
      maxPanY
    };
  }

  updateMinimapPan(dt) {
    const axes = this.input.getGamepadAxes?.() || { leftX: 0, leftY: 0 };
    const deadzone = 0.2;
    const panX = Math.abs(axes.leftX) > deadzone ? axes.leftX : 0;
    const panY = Math.abs(axes.leftY) > deadzone ? axes.leftY : 0;
    if (!panX && !panY) return;
    const speed = 320;
    const metrics = this.getMinimapOverlayMetrics(this.canvas.width, this.canvas.height, this.minimapZoom);
    this.minimapPan.x += panX * speed * dt;
    this.minimapPan.y += panY * speed * dt;
    this.minimapPan.x = Math.max(-metrics.maxPanX, Math.min(metrics.maxPanX, this.minimapPan.x));
    this.minimapPan.y = Math.max(-metrics.maxPanY, Math.min(metrics.maxPanY, this.minimapPan.y));
  }

  drawMinimapOverlay(ctx, width, height, objectiveTarget) {
    const { mapWidth, mapHeight, mapX, mapY } = this.getMinimapOverlayMetrics(width, height, this.minimapZoom);
    this.minimap.update(this.player);
    const buttonWidth = 130;
    const buttonHeight = 32;
    const buttonGap = 16;
    const buttonsTotal = buttonWidth * 2 + buttonGap;
    const buttonX = mapX + Math.max(0, (mapWidth - buttonsTotal) / 2);
    const buttonY = mapY + mapHeight + 28;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(0, 0, width, height);
    this.minimap.draw(ctx, mapX, mapY, mapWidth, mapHeight, this.player, {
      objective: objectiveTarget,
      showLegend: true,
      zoom: this.minimapZoom,
      offsetX: this.minimapPan.x,
      offsetY: this.minimapPan.y,
      center: true
    });
    ctx.fillStyle = '#fff';
    ctx.font = '16px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText('MAP', width / 2, mapY - 14);
    ctx.font = '12px Courier New';
    ctx.fillText('D-pad: choose action • R/G: select', width / 2, mapY + mapHeight + 18);
    ctx.fillStyle = this.minimapActionSelection === 0 ? 'rgba(214,193,96,0.35)' : 'rgba(0,0,0,0.7)';
    ctx.fillRect(buttonX, buttonY, buttonWidth, buttonHeight);
    ctx.fillStyle = this.minimapActionSelection === 1 ? 'rgba(170,45,35,0.42)' : 'rgba(0,0,0,0.7)';
    ctx.fillRect(buttonX + buttonWidth + buttonGap, buttonY, buttonWidth, buttonHeight);
    ctx.strokeStyle = this.minimapActionSelection === 0 ? '#d6c160' : '#fff';
    ctx.strokeRect(buttonX, buttonY, buttonWidth, buttonHeight);
    ctx.strokeStyle = this.minimapActionSelection === 1 ? '#d6c160' : '#fff';
    ctx.strokeRect(buttonX + buttonWidth + buttonGap, buttonY, buttonWidth, buttonHeight);
    ctx.fillStyle = '#fff';
    ctx.font = '14px Courier New';
    ctx.fillText('BACK', buttonX + buttonWidth / 2, buttonY + 21);
    ctx.fillText('EXIT TO TITLE', buttonX + buttonWidth + buttonGap + buttonWidth / 2, buttonY + 21);
    ctx.restore();
    this.minimapBackBounds = { x: buttonX, y: buttonY, w: buttonWidth, h: buttonHeight };
    this.minimapExitBounds = {
      x: buttonX + buttonWidth + buttonGap,
      y: buttonY,
      w: buttonWidth,
      h: buttonHeight
    };
  }

  drawWaypoint(ctx, width, height, target, view = this.camera) {
    if (!target) return;
    const {x:screenX,y:screenY} = cameraWorldToScreen(view, target.x, target.y);
    if (screenX > 40 && screenX < width - 40 && screenY > 40 && screenY < height - 40) return;
    const clampedX = Math.min(Math.max(screenX, 40), width - 40);
    const clampedY = Math.min(Math.max(screenY, 40), height - 40);
    const angle = Math.atan2(screenY - height / 2, screenX - width / 2);
    ctx.save();
    ctx.translate(clampedX, clampedY);
    ctx.rotate(angle);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(16, 0);
    ctx.lineTo(0, 10);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  drawCollisionBoxes(ctx) {
    if (!this.debugMode && !(this.testHarness.active && this.testHarness.showCollision)) return;
    const zoneStyles = {
      solid: { stroke: 'rgba(255,220,0,0.95)', fill: 'rgba(255,220,0,0.12)' },
      'solid-damage-player': { stroke: 'rgba(255,70,70,0.95)', fill: 'rgba(255,70,70,0.12)' },
      'damage-player': { stroke: 'rgba(255,90,180,0.95)', fill: 'rgba(255,90,180,0.12)' },
      'solid-hurtbox': { stroke: 'rgba(70,150,255,0.95)', fill: 'rgba(70,150,255,0.12)' },
      hurtbox: { stroke: 'rgba(80,255,130,0.95)', fill: 'rgba(80,255,130,0.12)' }
    };
    ctx.save();
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.strokeRect(this.player.rect.x, this.player.rect.y, this.player.rect.w, this.player.rect.h);
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = '11px Courier New';
    ctx.fillText('PLAYER', this.player.rect.x, this.player.rect.y - 4);

    const dynamicZones = this.world?.dynamicState?.solidZones || [];
    dynamicZones.forEach(({ rect, key }) => {
      if (!Array.isArray(rect) || rect.length < 4) return;
      const [tileX, tileY, tileW, tileH] = rect;
      const x = tileX * this.world.tileSize;
      const y = tileY * this.world.tileSize;
      const w = tileW * this.world.tileSize;
      const h = tileH * this.world.tileSize;
      ctx.fillStyle = 'rgba(255,165,0,0.10)';
      ctx.strokeStyle = 'rgba(255,165,0,0.95)';
      ctx.fillRect(x, y, w, h);
      ctx.strokeRect(x, y, w, h);
      if (key) ctx.fillText(String(key).slice(0, 24), x + 2, y - 4);
    });

    this.enemies.forEach((enemy) => {
      if (!this.shouldKeepDeadEnemyVisible(enemy)) return;
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.strokeRect(enemy.rect.x, enemy.rect.y, enemy.rect.w, enemy.rect.h);
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fillText(String(enemy.type || 'enemy').slice(0, 28), enemy.rect.x, enemy.rect.y - 4);
      if (!enemy.getCollisionZoneRects) return;
      const zones = enemy.getCollisionZoneRects(['solid', 'solid-damage-player', 'damage-player', 'solid-hurtbox', 'hurtbox']);
      zones.forEach((zone) => {
        const style = zoneStyles[zone.type] || zoneStyles.solid;
        ctx.fillStyle = style.fill;
        ctx.strokeStyle = style.stroke;
        ctx.fillRect(zone.x, zone.y, zone.w, zone.h);
        ctx.strokeRect(zone.x, zone.y, zone.w, zone.h);
        ctx.fillStyle = style.stroke;
        ctx.fillText(zone.type, zone.x + 2, zone.y + 11);
      });
    });
    ctx.restore();
  }

  getObjectiveTargetsByAbility() {
    const lookup = {};
    this.world.abilityPickups.forEach((pickup) => {
      lookup[pickup.ability] = {
        x: pickup.x,
        y: pickup.y,
        tx: Math.floor(pickup.x / this.world.tileSize),
        ty: Math.floor(pickup.y / this.world.tileSize)
      };
    });
    if (this.world.bossGate) {
      lookup.boss = {
        x: this.world.bossGate.x,
        y: this.world.bossGate.y,
        tx: Math.floor(this.world.bossGate.x / this.world.tileSize),
        ty: Math.floor(this.world.bossGate.y / this.world.tileSize)
      };
    }
    return lookup;
  }

  getObjectiveTarget() {
    if (this.world.objectives.length > 0) {
      return this.world.objectives[0];
    }
    const order = ['anchor', 'flame', 'magboots', 'resonance', 'flamethrower', 'ignitir'];
    for (let i = 0; i < order.length; i += 1) {
      const ability = order[i];
      if (!this.abilities[ability]) {
        const target = this.world.abilityPickups.find((pickup) => pickup.ability === ability && !pickup.collected);
        return target || null;
      }
    }
    if (this.boss && !this.boss.dead) return this.world.bossGate || this.boss;
    return null;
  }

  canRunGolden() {
    return (
      this.testResults.validity === 'pass' &&
      this.testResults.coverage === 'pass' &&
      this.testResults.encounter === 'pass'
    );
  }

  runValidator(staged = false) {
    const targets = this.getObjectiveTargetsByAbility();
    if (staged) {
      const report = this.feasibilityValidator.runStaged(targets);
      this.consoleOverlay.setReport(report.status, report.summary, 'STAGED FEASIBILITY');
      console.log('Staged Validator Summary:', report.summary);
      console.log('Staged Validator Detail:', report.detail);
      return;
    }
    const target = this.getObjectiveTarget();
    const stageTargets = {};
    if (target) {
      stageTargets['current objective'] = {
        x: target.x,
        y: target.y,
        tx: Math.floor(target.x / this.world.tileSize),
        ty: Math.floor(target.y / this.world.tileSize)
      };
    }
    const report = this.feasibilityValidator.runSingleStage(this.abilities, stageTargets, 'Current Stage');
    this.consoleOverlay.setReport(report.status, report.lines, 'FEASIBILITY');
    console.log('Feasibility Report:', report);
  }

  runWorldValidityTest(applyFixes = false) {
    const report = this.worldValidityTest.run(this.spawnPoint, this.abilities, this.enemies);
    this.testResults.validity = report.status;
    this.testDashboard.setResults({ validity: report.status });
    this.testDashboard.setDetails('validity', report.lines);
    this.consoleOverlay.setReport(report.status, report.lines, 'WORLD VALIDITY');
    if (applyFixes && report.fixes?.spawnOverride) {
      const repairData = this.autoRepair.buildRepairData({ spawnOverride: report.fixes.spawnOverride });
      this.autoRepair.writeRepairs(repairData).then((result) => {
        const message = result.ok ? 'Repairs saved. Reload to apply.' : result.message;
        this.testDashboard.setNotice(message);
      });
    } else if (applyFixes) {
      this.testDashboard.setNotice('No repairs generated for World Validity.');
    }
    console.log('World Validity Report:', report);
  }

  runRoomCoverageTest() {
    const abilities = {
      anchor: true,
      flame: true,
      magboots: true,
      resonance: true,
      flamethrower: true
    };
    const stagedTargets = this.getObjectiveTargetsByAbility();
    const report = this.roomCoverageTest.run(abilities, stagedTargets);
    this.testResults.coverage = report.status;
    this.testDashboard.setResults({ coverage: report.status });
    this.testDashboard.setDetails('coverage', report.lines);
    this.consoleOverlay.setReport(report.status, report.lines, 'ROOM COVERAGE');
    console.log('Room Coverage Report:', report);
  }

  runEncounterAuditTest() {
    const abilities = {
      anchor: true,
      flame: true,
      magboots: true,
      resonance: true,
      flamethrower: true
    };
    const report = this.encounterAuditTest.run(this, abilities);
    this.testResults.encounter = report.status;
    this.testDashboard.setResults({ encounter: report.status });
    this.testDashboard.setDetails('encounter', report.lines);
    this.consoleOverlay.setReport(report.status, report.lines, 'ENCOUNTER AUDIT');
    console.log('Encounter Audit Report:', report);
  }

  runGoldenPathSimulation({
    restoreState = null,
    playtest = false,
    startWithEverything = true,
    maxSimSeconds = null,
    timeoutWarning = ''
  } = {}) {
    if (this.goldenPath.status === 'running') return null;
    const worldData = this.buildWorldData();
    const savedState = {
      state: this.state,
      playtestActive: this.playtestActive,
      editorActive: this.editor?.active ?? false,
      inputMode: this.inputMode
    };
    this.resetRun({ playtest, startWithEverything });
    this.transitionTo('playing');
    this.simulationActive = true;
    let report = this.goldenPathTest.start(this);
    let timedOut = false;
    this.testResults.golden = report.status;
    this.testDashboard.setResults({ golden: report.status });
    this.testDashboard.setDetails('golden', report.lines);
    if (report.status === 'running') {
      const maxSeconds = maxSimSeconds ?? this.goldenPath.data?.maxSimSeconds ?? 120;
      const maxSteps = Math.floor(maxSeconds * 60);
      const dt = 1 / 60;
      for (let step = 0; step < maxSteps && this.goldenPath.status === 'running'; step += 1) {
        this.goldenPath.preUpdate(dt, this);
        if (this.goldenPath.freeze) break;
        this.update(dt);
        this.goldenPath.postUpdate(dt, this);
      }
      timedOut = this.goldenPath.status === 'running';
      if (timedOut) {
        this.goldenPath.stop(this);
      }
      report = this.goldenPathTest.buildReport(this);
      this.testResults.golden = report.status;
      this.testDashboard.setResults({ golden: report.status });
      this.testDashboard.setDetails('golden', report.lines);
    } else if (report.status === 'fail') {
      this.simulationActive = false;
    }
    this.goldenPath.restoreSeed();
    this.goldenPath.active = false;
    this.goldenPath.freeze = false;
    this.simulationActive = false;
    if (restoreState) {
      this.applyWorldData(worldData);
      if (restoreState === 'editor') {
        this.transitionTo('editor');
        this.playtestActive = false;
        this.editor.activate();
      } else if (restoreState === 'playtest') {
        this.transitionTo('playing');
        this.playtestActive = true;
        this.resetRun({ playtest: true, startWithEverything });
      } else {
        this.transitionTo(savedState.state);
        this.playtestActive = savedState.playtestActive;
        if (savedState.editorActive) {
          this.editor.activate();
        }
      }
      if (savedState.inputMode) {
        this.inputMode = savedState.inputMode;
      }
    }
    if (timeoutWarning && timedOut) {
      this.showModalPrompt(timeoutWarning);
    }
    return report;
  }

  runAllTests(applyFixes = false) {
    this.runWorldValidityTest(applyFixes);
    this.runRoomCoverageTest();
    this.runEncounterAuditTest();
  }

  loadObstacleTestRoom() {
    this.world.applyData(ObstacleTestMap);
    this.refreshWorldCaches();
    this.abilities = {
      anchor: true,
      flame: true,
      magboots: true,
      resonance: true,
      flamethrower: true
    };
    this.player.flameMode = false;
    this.sawAnchor.active = false;
    this.sawAnchor.embedded = false;
    this.sawAnchor.attachedBox = null;
    this.sawAnchor.attachedEnemy = null;
    this.sawAnchor.pullTimer = 0;
    this.sawAnchor.retractTimer = 0;
    this.sawAnchor.autoRetractTimer = 0;
    this.sawAnchor.swingAngle = null;
    this.sawAnchor.swingVelocity = 0;
    this.player.x = this.world.spawnPoint.x;
    this.player.y = this.world.spawnPoint.y;
    this.lastSave = { x: this.player.x, y: this.player.y };
    cancelFinisher(this);
    this.enemies = [];
    this.spawnBoxes();
    this.boss = null;
    this.objective = 'Test obstacle interactions.';
    this.audio.ui();
  }

  openTestDashboard() {
    this.testDashboard.open();
    this.testDashboard.clearNotice();
    this.audio.menu();
  }

  handleTestDashboard() {
    const action = this.testDashboard.handleInput(this.input);
    if (!action) return;
    if (action.type === 'close') {
      this.testDashboard.close();
      this.audio.menu();
      return;
    }
    if (action.type === 'toggleFixes') {
      this.testDashboard.setApplyFixes(!this.testDashboard.applyFixes);
      this.testDashboard.setNotice(this.testDashboard.applyFixes ? 'Apply Fixes enabled.' : 'Dry run enabled.');
      this.audio.ui();
      return;
    }
    if (action.type === 'run') {
      if (action.test === 'validity') this.runWorldValidityTest(this.testDashboard.applyFixes);
      if (action.test === 'coverage') this.runRoomCoverageTest();
      if (action.test === 'encounter') this.runEncounterAuditTest();
      this.audio.ui();
      return;
    }
    if (action.type === 'runAll') {
      this.runAllTests(this.testDashboard.applyFixes);
      this.audio.ui();
    }
  }

  isPlaytestButtonHit(x, y) {
    const bounds = this.playtestButtonBounds;
    if (!bounds) return false;
    return x >= bounds.x && x <= bounds.x + bounds.w && y >= bounds.y && y <= bounds.y + bounds.h;
  }

  _handleClickByState(x, y) {
    if (this.playtestActive && this.state === 'playing' && this.isPlaytestButtonHit(x, y)) {
      this.returnToEditorFromPlaytest();
      return;
    }
    if (this.testDashboard.visible) {
      const action = this.testDashboard.handleClick(x, y);
      if (!action) return;
      if (action.type === 'close') {
        this.testDashboard.close();
        this.audio.menu();
        return;
      }
      if (action.type === 'toggleFixes') {
        this.testDashboard.setApplyFixes(!this.testDashboard.applyFixes);
        this.testDashboard.setNotice(this.testDashboard.applyFixes ? 'Apply Fixes enabled.' : 'Dry run enabled.');
        this.audio.ui();
        return;
      }
      if (action.type === 'run') {
        if (action.test === 'validity') this.runWorldValidityTest(this.testDashboard.applyFixes);
        if (action.test === 'coverage') this.runRoomCoverageTest();
        if (action.test === 'encounter') this.runEncounterAuditTest();
        this.audio.ui();
        return;
      }
      if (action.type === 'runAll') {
        this.runAllTests(this.testDashboard.applyFixes);
        this.audio.ui();
      }
    }
    if (this.state === 'robtersession') {
      this.robterSession.handleClick(x, y);
      return;
    }
    if (this.state === 'title' && !this.testDashboard.visible) {
      if (this.title.screen === 'intro') {
        this.title.setScreen('main');
        this.audio.ui();
        return;
      }
      const action = this.title.getActionAt(x, y);
      if (!action) return;
      if (this.handleTitleMenuAction(action)) {
        this.audio.ui();
      }
    }
  }

  _handlePointerDownByState(payload, delegate = null) {
    if (this.state === 'pixel-preview') {
      this.exitPixelPreview();
      return;
    }
    if (this.state === 'robtersession') {
      this.robterSession.handlePointerDown(payload);
      return;
    }
    if (this._callEditorStateTarget('handlePointerDown', delegate, payload)) {
      return;
    }
    if (this.playtestActive && this.animationLabFraming && this.state === 'playing' &&
        !this.modalPrompt && !this.cutscenePlayer?.active) {
      const tools = animationLabPortraitTools(this.getPortraitHandheldLayout(), this.getWeaponSlots());
      const tool = animationLabPortraitToolAt(tools, payload?.x, payload?.y);
      if (tool) {
        if (tool.id === 'stop') this.returnToEditorFromPlaytest();
        else {
          this.selectWeapon(tool.index);
          this.recordFeedback('weapon select', 'audio');
          this.recordFeedback('weapon select', 'visual');
        }
        return;
      }
    }
    const hitPayload = this.mapPortraitHandheldPointerPayload(payload);
    if (!hitPayload && this.mobileControls.handlePointerDown(payload, this.state)) {
      return;
    }
    if (this.state === 'prompt' && this.modalPrompt?.okBounds) {
      const { x, y, w, h } = this.modalPrompt.okBounds;
      if (hitPayload && hitPayload.x >= x && hitPayload.x <= x + w && hitPayload.y >= y && hitPayload.y <= y + h) {
        this.modalPrompt.dismiss();
        this.transitionTo(this.promptReturnState || 'playing');
        this.audio.ui();
        this.recordFeedback('menu navigate', 'audio');
        this.recordFeedback('menu navigate', 'visual');
        return;
      }
    }
    if (
      this.state === 'pause'
      && this.minimapSelected
      && this.minimapBackBounds
      && hitPayload
      && hitPayload.x >= this.minimapBackBounds.x
      && hitPayload.x <= this.minimapBackBounds.x + this.minimapBackBounds.w
      && hitPayload.y >= this.minimapBackBounds.y
      && hitPayload.y <= this.minimapBackBounds.y + this.minimapBackBounds.h
    ) {
      this.minimapSelected = false;
      this.audio.menu();
      this.recordFeedback('menu navigate', 'audio');
      this.recordFeedback('menu navigate', 'visual');
      return;
    }
    if (
      this.state === 'pause'
      && this.minimapSelected
      && this.minimapExitBounds
      && hitPayload
      && hitPayload.x >= this.minimapExitBounds.x
      && hitPayload.x <= this.minimapExitBounds.x + this.minimapExitBounds.w
      && hitPayload.y >= this.minimapExitBounds.y
      && hitPayload.y <= this.minimapExitBounds.y + this.minimapExitBounds.h
    ) {
      this.transitionTo('title');
      this.minimapSelected = false;
      this.audio.menu();
      this.recordFeedback('menu navigate', 'audio');
      this.recordFeedback('menu navigate', 'visual');
      return;
    }
    if (
      this.state === 'pause'
      && !this.minimapSelected
      && this.pauseExitConfirmOpen
      && Array.isArray(this.pauseMenu?.confirmBounds)
      && hitPayload
    ) {
      const confirmHit = this.pauseMenu.confirmBounds.find((bounds) => (
        hitPayload.x >= bounds.x
        && hitPayload.x <= bounds.x + bounds.w
        && hitPayload.y >= bounds.y
        && hitPayload.y <= bounds.y + bounds.h
      ));
      if (confirmHit) {
        if (confirmHit.id === 'yes') {
          this.pauseExitConfirmOpen = false;
          this.minimapSelected = false;
          resetMenuRepeatState(this.pauseMenuRepeatState);
          this.transitionTo('title');
        } else {
          this.pauseExitConfirmOpen = false;
          this.pauseMenu.resetConfirm?.();
          resetMenuRepeatState(this.pauseMenuRepeatState);
        }
        this.audio.menu();
        this.recordFeedback('menu navigate', 'audio');
        this.recordFeedback('menu navigate', 'visual');
        return;
      }
    }
    if (
      this.state === 'pause'
      && !this.minimapSelected
      && !this.pauseExitConfirmOpen
      && Array.isArray(this.pauseMenu?.itemBounds)
      && hitPayload
    ) {
      const itemHit = this.pauseMenu.itemBounds.find((bounds) => (
        hitPayload.x >= bounds.x
        && hitPayload.x <= bounds.x + bounds.w
        && hitPayload.y >= bounds.y
        && hitPayload.y <= bounds.y + bounds.h
      ));
      if (itemHit) {
        if (itemHit.id === 'resume') {
          this.transitionTo('playing');
          this.minimapSelected = false;
          resetMenuRepeatState(this.pauseMenuRepeatState);
        } else if (itemHit.id === 'radio' || itemHit.id.startsWith('radio-')) {
          this.pauseMenu.getItems().find(item => item.id === itemHit.id)?.onClick?.();
          this.pauseMenu.selection = 0;
        } else if (itemHit.id === 'exit') {
          this.pauseExitConfirmOpen = true;
          this.pauseMenu.resetConfirm?.();
          resetMenuRepeatState(this.pauseMenuRepeatState);
        }
        this.audio.menu();
        this.recordFeedback('menu navigate', 'audio');
        this.recordFeedback('menu navigate', 'visual');
        return;
      }
    }
    if (
      this.state === 'pause'
      && !this.minimapSelected
      && !this.pauseExitConfirmOpen
      && this.pauseMenu?.exitBounds
      && hitPayload
      && hitPayload.x >= this.pauseMenu.exitBounds.x
      && hitPayload.x <= this.pauseMenu.exitBounds.x + this.pauseMenu.exitBounds.w
      && hitPayload.y >= this.pauseMenu.exitBounds.y
      && hitPayload.y <= this.pauseMenu.exitBounds.y + this.pauseMenu.exitBounds.h
    ) {
      this.pauseExitConfirmOpen = true;
      this.pauseMenu.resetConfirm?.();
      this.minimapSelected = false;
      this.audio.menu();
      this.recordFeedback('menu navigate', 'audio');
      this.recordFeedback('menu navigate', 'visual');
      return;
    }
    if (hitPayload && this.playtestActive && this.state === 'playing' && this.isPlaytestButtonHit(hitPayload.x, hitPayload.y)) {
      this.returnToEditorFromPlaytest();
      return;
    }
    if (
      this.playtestActive
      && this.companionDebugButtonBounds
      && hitPayload
      && hitPayload.x >= this.companionDebugButtonBounds.x
      && hitPayload.x <= this.companionDebugButtonBounds.x + this.companionDebugButtonBounds.w
      && hitPayload.y >= this.companionDebugButtonBounds.y
      && hitPayload.y <= this.companionDebugButtonBounds.y + this.companionDebugButtonBounds.h
    ) {
      this.debugMode = !this.debugMode;
      this.showCompanionPathDebug = this.debugMode;
      this.audio.ui();
      this.recordFeedback('menu navigate', 'audio');
      return;
    }
    if (this.state === 'playing') {
      const weaponIndex = hitPayload ? this.hud.getWeaponButtonAt(hitPayload.x, hitPayload.y) : null;
      if (weaponIndex !== null && weaponIndex !== undefined) {
        this.selectWeapon(weaponIndex);
        this.recordFeedback('weapon select', 'audio');
        this.recordFeedback('weapon select', 'visual');
        return;
      }
    }
    if (
      (this.state === 'playing' || this.state === 'pause')
      && this.minimapBounds
      && hitPayload
      && hitPayload.x >= this.minimapBounds.x
      && hitPayload.x <= this.minimapBounds.x + this.minimapBounds.w
      && hitPayload.y >= this.minimapBounds.y
      && hitPayload.y <= this.minimapBounds.y + this.minimapBounds.h
    ) {
      this.transitionTo('pause');
      this.minimapSelected = true;
      this.minimapPan = { x: 0, y: 0 };
      this.minimapActionSelection = 0;
      this.audio.menu();
      this.recordFeedback('menu navigate', 'audio');
      this.recordFeedback('menu navigate', 'visual');
      return;
    }
    if (this.state === 'title' && !this.testDashboard.visible) {
      if (this.title.screen === 'intro') {
        this.title.setScreen('main');
        this.audio.ui();
        this.recordFeedback('menu navigate', 'audio');
        this.recordFeedback('menu navigate', 'visual');
        return;
      }
      const action = this.title.getActionAt(payload.x, payload.y);
      if (!action) {
        this.mobileControls.handlePointerDown(payload, this.state);
        return;
      }
      if (this.handleTitleMenuAction(action)) {
        this.audio.ui();
        this.recordFeedback('menu navigate', 'audio');
        this.recordFeedback('menu navigate', 'visual');
        return;
      }
    }
    this.mobileControls.handlePointerDown(payload, this.state);
  }

  _handlePointerMoveByState(payload, delegate = null) {
    if (this.state === 'robtersession') {
      this.robterSession.handlePointerMove(payload);
      return;
    }
    if (this._callEditorStateTarget('handlePointerMove', delegate, payload)) {
      return;
    }
    this.mobileControls.handlePointerMove(payload);
  }

  _handlePointerUpByState(payload, delegate = null) {
    if (this.state === 'robtersession') {
      this.robterSession.handlePointerUp(payload);
      return;
    }
    if (this._callEditorStateTarget('handlePointerUp', delegate, payload)) {
      return;
    }
    this.mobileControls.handlePointerUp(payload, this.state);
  }

  _handleWheelByState(payload, delegate = null) {
    this._callEditorStateTarget('handleWheel', delegate, payload);
  }

  _handleGestureStartByState(payload, delegate = null) {
    this._callEditorStateTarget('handleGestureStart', delegate, payload);
  }

  _handleGestureMoveByState(payload, delegate = null) {
    this._callEditorStateTarget('handleGestureMove', delegate, payload);
  }

  _handleGestureEndByState(delegate = null) {
    this._callEditorStateTarget('handleGestureEnd', delegate);
  }

  _shouldHandleGestureStartByState(payload, delegate = null) {
    const editorTarget = this._getEditorStateTarget(delegate);
    if (!editorTarget) return true;
    return editorTarget.shouldHandleGestureStart?.(payload) ?? true;
  }

  _getEditorStateTarget(delegate = null) {
    if (delegate) return delegate;
    const key = this.editorStateTargetKeys[this.state];
    return key ? this[key] : null;
  }

  _callEditorStateTarget(method, delegate = null, ...args) {
    const editorTarget = this._getEditorStateTarget(delegate);
    if (!editorTarget) return false;
    editorTarget[method]?.(...args);
    return true;
  }

  update(dt) {
    this.campaignSaves?.tick(dt);
    this.updatePlaytestFps(dt);
    const wheelFrame=this.wheelService?.readInput();
    if(this.state==='race-editor'&&this.raceEditor?.playtestSession?.running&&wheelFrame?.pressed.pause){
      this.raceEditor.toggleRacePause();wheelFrame.pressed.pause=false;
    }
    this.stateManager.update(dt);
    this.updateProjectBrowserMusicPreview(dt);
    const session=this.raceEditor?.playtestSession;
    this.wheelService?.update(session,this.state==='race-editor'&&session?.running===true&&!session.preparing
      &&!session.startupFramePending&&!session.raceIntro?.active&&!session.countdownRemainingMs
      &&!session.raceResults&&!session.finishing&&!this.raceEditor?.raceInput?.paused);
    this.raceHaptics?.update(session,this.raceEditor?.raceInput,dt,{
      gamepadIndex:this.input?.gamepadIndex,
      active:this.state==='race-editor'&&session?.running===true&&!session.preparing
        &&!session.startupFramePending&&!session.raceIntro?.active&&!session.countdownRemainingMs
        &&!session.raceResults&&!session.finishing&&!this.raceEditor?.raceInput?.paused
    });
  }

  updatePlaytestFps(dt) {
    if (!this.playtestActive) {
      this.playtestFps = 0;
      this.lastPlaytestFpsMs = 0;
      return;
    }
    const nowMs = typeof performance !== 'undefined' && typeof performance.now === 'function'
      ? performance.now()
      : 0;
    const wallSeconds = this.lastPlaytestFpsMs > 0 && nowMs > this.lastPlaytestFpsMs
      ? (nowMs - this.lastPlaytestFpsMs) / 1000
      : 0;
    if (nowMs > 0) this.lastPlaytestFpsMs = nowMs;
    const seconds = wallSeconds > 0 ? wallSeconds : Number(dt) || 0;
    if (seconds <= 0) return;
    const instant = Math.max(1, Math.min(240, 1 / seconds));
    this.playtestFps = this.playtestFps > 0
      ? this.playtestFps * 0.88 + instant * 0.12
      : instant;
  }

  getPlaytestFpsLabel() {
    const fps = Math.max(1, Math.round(Number(this.playtestFps || 0)));
    return `${fps} FPS`;
  }

  draw() {
    this.stateManager.draw();
  }

  handleClick(x, y) {
    this.stateManager.handleClick?.(x, y);
  }

  handlePointerDown(payload) {
    this.stateManager.handlePointerDown?.(payload);
  }

  handlePointerMove(payload) {
    this.stateManager.handlePointerMove?.(payload);
  }

  handlePointerUp(payload) {
    this.stateManager.handlePointerUp?.(payload);
  }

  handleWheel(payload) {
    this.stateManager.handleWheel?.(payload);
  }

  handleGestureStart(payload) {
    this.stateManager.handleGestureStart?.(payload);
  }

  handleGestureMove(payload) {
    this.stateManager.handleGestureMove?.(payload);
  }

  handleGestureEnd() {
    this.stateManager.handleGestureEnd?.();
  }

  shouldHandleGestureStart(payload) {
    return this.stateManager.shouldHandleGestureStart?.(payload) ?? true;
  }

  transitionTo(nextState, metadata = {}) {
    this.stateManager.transition(nextState, metadata);
    this.state = this.stateManager.currentKey;
  }

  registerStates() {
    this.stateManager.register('loading', new TitleState(this));
    this.stateManager.register('title', new TitleState(this));
    this.stateManager.register('dialog', new TitleState(this));
    this.stateManager.register('playing', new GameplayState(this));
    this.stateManager.register('pause', new GameplayState(this));
    this.stateManager.register('shop', new GameplayState(this));
    this.stateManager.register('prompt', new GameplayState(this));
    this.stateManager.register('pixel-preview', new GameplayState(this));
    this.stateManager.register('editor', createDelegatedState(this, 'editor'));
    this.stateManager.register('pixel-editor', createDelegatedState(this, 'pixelStudio'));
    this.stateManager.register('midi-editor', createDelegatedState(this, 'midiComposer'));
    this.stateManager.register('sfx-editor', createDelegatedState(this, 'sfxEditor'));
    this.stateManager.register('actor-editor', createDelegatedState(this, 'actorEditor'));
    this.stateManager.register('cutscene-editor', createDelegatedState(this, 'cutsceneEditor'));
    this.stateManager.register('race-editor', createDelegatedState(this, 'raceEditor'));
    this.stateManager.register('car-editor', createDelegatedState(this, 'carEditor'));
    this.stateManager.register('tire-editor', createDelegatedState(this, 'tireEditor'));
    this.stateManager.register('character-studio', new CharacterStudioState(this));
    this.stateManager.register('surface-studio', new SurfaceStudioState(this));
    this.stateManager.register('model-editor', createDelegatedState(this, 'modelEditor'));
    this.stateManager.register('radio-editor', createDelegatedState(this, 'radioEditor'));
    this.stateManager.register('menu-editor', createDelegatedState(this, 'menuEditor'));
    this.stateManager.register('menu-player', createDelegatedState(this, 'menuPlayer'));
    this.stateManager.register('shooter-player', createDelegatedState(this, 'shooterPlayer'));
    this.stateManager.register('shooter-editor', createDelegatedState(this, 'shooterEditor'));
    this.stateManager.register('spaceship-editor', createDelegatedState(this, 'spaceshipEditor'));
    this.stateManager.register('item-editor', createDelegatedState(this, 'itemEditor'));
    this.stateManager.register('doodad-editor', createDelegatedState(this, 'doodadEditor'));
    this.stateManager.register('robtersession', new RobterSessionState(this));
  }

}
