import {labDoorSpecs} from '../model3d/AnimationLabDoors.js';
import {LAB_SCENERY,labSceneryPlacement} from '../model3d/LabSceneryModels.js';
import {BLUE_LAB_SETTINGS} from '../model3d/LabLevelTheme.js';
import {projectChoice} from './shared/travelDestinationForm.js';
import {normalizeLevelScene3D} from '../model3d/LevelScene3D.js';
import {CREATURE_CATALOG} from '../creatures/CreatureCatalog.js';
import {openEditorForm} from './shared/editorForm.js';
import {editMenuDestination} from './shared/menuDestinationForm.js';
import {modelAssets} from '../model3d/ModelAssets.js';
import itemDefaults from '../content/items.json' with {type:'json'};
import {normalizeItemDocument} from '../items/ItemDocument.js';
import {getRaceArtSpriteCanvasShared,hydrateRaceArtSpriteShared} from './shared/raceArtSpriteCanvas.js';
import {openProjectBrowser} from './ProjectBrowserModal.js';
import {pickModelBinding} from './ModelPicker.js';
import {modelSprites} from '../model3d/ModelSprites.js';
import {normalizeRaceDoodadDocument} from '../racing/raceDoodads.js';
import Minimap from '../world/Minimap.js';
import { deleteProjectFile, listProjectFiles, loadProjectFile, saveProjectFile } from './projectFiles.js';
import { UI_SUITE, SHARED_EDITOR_LEFT_MENU, buildSharedDesktopContextTransportLayout, buildSharedEditorFileMenu, drawSharedContextRibbon, drawSharedDesktopContextPanel, drawSharedDesktopDropdown, drawSharedDesktopRibbon, drawSharedDesktopTopMenu, drawSharedFocusRing, drawSharedGamepadHintBar, drawSharedGamepadSlideOutHeader, drawSharedMenuButtonChrome, drawSharedMenuButtonLabel, drawSharedPanel, drawSharedPlayStopButton, drawSharedPortraitActionRail, drawSharedPortraitMultiRowTabStrip, drawSharedPortraitScrollHints, drawSharedPortraitSheet, drawSharedThumbstick, getSharedEditorDrawerWidth, getSharedMobileDrawerWidth, getSharedMobilePortraitEditorLayout, getSharedMobileRailWidth, getSharedPortraitActionRailLayout, getSharedPortraitMenuMetrics, getSharedThumbstickLayout, normalizeSharedControlBounds, renderSharedFileDrawer, resetSharedThumbstickState, SharedEditorMenu, splitFileDrawerStickyExitItems } from './uiSuite.js';
import { clamp, randInt, pickOne } from '../editor/input/random.js';
import { startPlaytestTransition, stopPlaytestTransition } from '../editor/playtest/transitions.js';
import { addDOMListener, createDisposer } from '../input/disposables.js';
import { createViewportController, screenToWorld, worldToScreen } from './shared/viewportController.js';
import { drawSharedMobileZoomSlider, getSharedMobileZoomSliderLayout } from './shared/mobileZoomSlider.js';
import { createEditorRuntime } from './shared/editor-runtime/EditorRuntime.js';
import { createPixelEditorAdapter } from '../editor/adapters/pixelEditorAdapter.js';
import { createMidiEditorAdapter } from '../editor/adapters/midiEditorAdapter.js';
import { ensurePixelPreviewFrame, normalizeMidiTracks } from '../editor/adapters/editorDataContracts.js';
import { isBuiltInActorName } from '../content/builtinActorOverrides.js';
import { EDITOR_INPUT_ACTIONS, EditorInputActionNormalizer, SHARED_EDITOR_GAMEPAD_BINDINGS, SHARED_EDITOR_GAMEPAD_HINTS } from './shared/input/editorInputActions.js';
import { ControllerMenuStack, buildControllerExitConfirmMenu, buildControllerHelpMenu, buildControllerSystemMenu, drawCanvasControllerMenu } from './shared/input/controllerMenuStack.js';
import { openTextInputOverlay } from './shared/textInputOverlay.js';
import { buildTransformHandleMeta, hitTestTransformHandles } from './shared/transformHandles.js';
import { getEditorControllerRootMenuEntries, getEditorControllerRootMenuIds, getEditorDesktopLeftContextRoles, getEditorDesktopRootIdForSection, getEditorDesktopSectionId, getEditorTouchRootMenuEntries, getEditorRootMenuLabelMap, getStandardEditorActionRailIds } from './shared/editorMenuSpec.js';
import { applyDesktopDropdownWheelScrollState, buildCompactLandscapeCommandRailActions, buildCompactLandscapeCommandRailButtonLayout, buildDesktopDropdownRenderPlan, buildDesktopEditorShellPlan, buildGamepadSlideOutMenuPlan, buildLandscapeRootDrawerGridLayout, buildLandscapeTouchEditorShellPlan, buildMenuScrollDragState, canRenderEditorPlanSurface, canRenderEditorSurface, createDesktopDropdownCommandHit, createDesktopRootMenuHit, createPendingDesktopDropdownHit, getEditorPointerInteractionPolicy, resolveClosedDesktopDropdownState, resolveDesktopDropdownHoverSwitch, resolveDesktopDropdownRootId, resolveDesktopDropdownState, resolveDesktopRootMenuHit, resolveEditorViewportModeFlags, resolveGamepadMenuState, resolveMenuScrollDrag, resolveOpenDesktopDropdownState, resolvePendingDesktopDropdownHit, shouldCloseDesktopDropdownOnPointerDown, updatePendingDesktopDropdownHit } from './shared/editorMenuLayout.js';
import { DEFAULT_TILE_TYPES } from '../content/tileDefinitions.js';

const ROOM_SIZE_PRESETS = [
  [1, 1], [2, 1], [3, 1], [4, 1],
  [1, 2], [1, 3], [1, 4],
  [2, 2], [3, 3], [4, 4]
];
const ROOM_BASE_WIDTH = 38;
const ROOM_BASE_HEIGHT = 18;
const EDITOR_PAN_BUFFER_TILES = 4;
const EDITOR_MAJOR_GRID_HORIZONTAL_INTERVAL = 40;
const EDITOR_MAJOR_GRID_VERTICAL_INTERVAL = 20;
const EDITOR_DOTTED_GRID_HORIZONTAL_INTERVAL = 20;
const EDITOR_DOTTED_GRID_VERTICAL_INTERVAL = 10;

const EDITOR_MIN_ZOOM = 0.25;
const EDITOR_MAX_ZOOM = 3;
const EDITOR_ZOOM_SLIDER_EXPONENT = 2.322;

const STANDARD_ENEMY_TYPES = [
  { id: 'friendly-companion', label: 'Friendly Companion', glyph: 'FC', description: 'Pink player-like ally that follows and assists in combat.' },
  { id: 'practice', label: 'Pulse Drone', glyph: 'PD', description: 'Restless drone that fires pulse volleys while circling the arena.' },
  { id: 'skitter', label: 'Skitter', glyph: 'SK', description: 'Fast ground skimmer that rushes the player.' },
  { id: 'hanging-cable', label: 'Hanging cable', glyph: '⚡', description: 'Place at the ceiling attachment. Gently sways and drops electricity; attack its exposed tip to disable it.' },
  { id: 'spitter', label: 'Spitter', glyph: 'SP', description: 'Ranged turret that spits corrosive shots.' },
  { id: 'bulwark', label: 'Bulwark', glyph: 'BW', description: 'Armored guard that opens when you get close.' },
  { id: 'floater', label: 'Floater', glyph: 'FL', description: 'Hovering drone that drifts around the room.' },
  { id: 'drifter', label: 'Drifter', glyph: 'DF', description: 'Slow-floating creep that stalks the player.' },
  { id: 'bobber', label: 'Bobber', glyph: 'BB', description: 'Bouncy flier that bobbles left and right.' },
  { id: 'harrier', label: 'Harrier', glyph: 'HR', description: 'Aggressive flier that strafes and dives.' },
  { id: 'slicer', label: 'Slicer', glyph: 'SL', description: 'Swift melee threat that darts along the floor.' },
  { id: 'hivenode', label: 'Hive Node', glyph: 'HN', description: 'Stationary nest that spawns skitters.' },
  { id: 'bouncer', label: 'Bouncer', glyph: 'BO', description: 'Leaping brute that hops toward targets.' },
  { id: 'pouncer', label: 'Pouncer', glyph: 'PN', description: 'Spring-loaded hunter that lunges forward.' },
  { id: 'coward', label: 'Coward', glyph: 'CW', description: 'Shy skirmisher that backs away when you approach.' },
  { id: 'ranger', label: 'Ranger', glyph: 'RG', description: 'Marksman that kites and fires precise shots.' },
  { id: 'sentinel', label: 'Sentinel', glyph: 'SE', description: 'Orbital sentinel that fires in pulses.' },
  ...Object.values(CREATURE_CATALOG).map(d=>({id:'creature:'+d.id,label:d.name,glyph:d.code,description:d.tactic}))
];

const AMBIENT_ENEMY_TYPES = [
  { id: 'water-drip', label: 'Water Drip', glyph: 'WD', description: 'Invisible spawner that drips water straight down until blocked.' },
  { id: 'acid-drip', label: 'Acid Drip', glyph: 'AD', description: 'Invisible spawner that drips corrosive fluid straight down until blocked.' },
  { id: 'lava-drip', label: 'Lava Drip', glyph: 'LD', description: 'Invisible spawner that drips molten lava straight down until blocked.' },
  { id: 'steam-gasket', label: 'Steam Gasket', glyph: 'SG', description: 'Vent that emits a hot steam column upward.' },
  { id: 'light-flicker', label: 'Light Flicker', glyph: 'LF', description: 'Makes the current room’s lighting flicker and occasionally dim out.' },
  { id: 'weather-rain', label: 'Rain Weather', glyph: 'RN', description: 'Makes the current room drizzle with light rain.' },
  { id: 'weather-storm', label: 'Storm Weather', glyph: 'ST', description: 'Makes the current room fill with heavy rain.' },
  { id: 'weather-hurricane', label: 'Hurricane Weather', glyph: 'HU', description: 'Heavy rain plus periodic lightning across the current room.' },
  { id: 'weather-snow', label: 'Snow Weather', glyph: 'SN', description: 'Makes the current room fill with gentle snowfall.' },
  { id: 'weather-blizzard', label: 'Blizzard Weather', glyph: 'BZ', description: 'Makes the current room fill with heavy snow and wind.' }
];

const BOSS_ENEMY_TYPES = [
  { id: 'finalboss', label: 'Rift Tyrant', glyph: 'RT', description: 'Commanding rift entity that unleashes volatile blasts.' },
  { id: 'sunderbehemoth', label: 'Sunder Behemoth', glyph: 'SB', description: 'Towering brute that smashes the arena.' },
  { id: 'riftram', label: 'Rift Ram', glyph: 'RR', description: 'Charging juggernaut that barrels through obstacles.' },
  { id: 'broodtitan', label: 'Brood Titan', glyph: 'BT', description: 'Massive brood carrier that floods the area.' },
  { id: 'nullaegis', label: 'Null Aegis', glyph: 'NA', description: 'Shielded guardian that deflects incoming threats.' },
  { id: 'hexmatron', label: 'Hex Matron', glyph: 'HM', description: 'Rift matron weaving hex fields and bursts.' },
  { id: 'gravewarden', label: 'Grave Warden', glyph: 'GW', description: 'Cryptic sentinel that punishes careless movement.' },
  { id: 'obsidiancrown', label: 'Obsidian Crown', glyph: 'OC', description: 'Regal boss that rains down obsidian strikes.' },
  { id: 'cataclysmcolossus', label: 'Cataclysm Colossus', glyph: 'CC', description: 'Planet-cracking colossus with sweeping attacks.' }
];

const BOSS_ROOM_PREFS = {
  finalboss: { shape: 'large', theme: 'rift', hazards: ['A'] },
  sunderbehemoth: { shape: 'long', theme: 'industrial', hazards: ['*'] },
  riftram: { shape: 'long', theme: 'industrial', hazards: ['*'] },
  broodtitan: { shape: 'square', theme: 'cave', hazards: ['L'] },
  nullaegis: { shape: 'square', theme: 'rift', hazards: ['A'] },
  hexmatron: { shape: 'tall', theme: 'ice', hazards: ['~'] },
  gravewarden: { shape: 'tall', theme: 'cave', hazards: ['L'] },
  obsidiancrown: { shape: 'large', theme: 'industrial', hazards: ['*'] },
  cataclysmcolossus: { shape: 'large', theme: 'cave', hazards: ['L'] }
};

const ENEMY_TYPES = [...AMBIENT_ENEMY_TYPES, ...STANDARD_ENEMY_TYPES, ...BOSS_ENEMY_TYPES];
let customActorEnemyTypesCache = { signature: '', types: [] };
let customActorEnemyTypesDirty = true;
let enemyTypesCache = null;

function getCustomActorEnemyTypes() {
  if (!customActorEnemyTypesDirty) {
    return customActorEnemyTypesCache.types;
  }
  customActorEnemyTypesDirty = false;
  const actorFiles = listProjectFiles('actors');
  const signature = actorFiles.map((entry) => `${entry.name}:${entry.updatedAt}:${entry.size}`).join('|');
  if (customActorEnemyTypesCache.signature === signature) {
    return customActorEnemyTypesCache.types;
  }
  const types = actorFiles.map(({ name }) => {
    const payload = loadProjectFile('actors', name);
    const actor = payload?.data || {};
    if (isBuiltInActorName(name) || actor?.advanced?.builtInActor || actor?.advanced?.reserved) return null;
    if (!actor?.isRoot) return null;
    const id = actor?.id || String(name).replace(/\.json$/i, '');
    return {
      id: `custom:${id}`,
      label: actor?.name || id,
      glyph: 'CA',
      description: 'Custom actor root from Actor Editor.'
    };
  }).filter(Boolean);
  customActorEnemyTypesCache = { signature, types };
  enemyTypesCache = null;
  return types;
}

function getEnemyTypes() {
  const custom = getCustomActorEnemyTypes();
  const signature = customActorEnemyTypesCache.signature;
  if (enemyTypesCache?.signature === signature) {
    return enemyTypesCache.types;
  }
  const types = [...AMBIENT_ENEMY_TYPES, ...STANDARD_ENEMY_TYPES, ...custom, ...BOSS_ENEMY_TYPES];
  const byId = new Map(types.map((entry) => [entry.id, entry]));
  const bossIds = new Set(BOSS_ENEMY_TYPES.map((entry) => entry.id));
  enemyTypesCache = { signature, types, byId, bossIds };
  return types;
}

function getEnemyTypeLookup() {
  getEnemyTypes();
  return {
    byId: enemyTypesCache?.byId || new Map(),
    bossIds: enemyTypesCache?.bossIds || new Set()
  };
}

function invalidateCustomActorEnemyTypes() {
  customActorEnemyTypesDirty = true;
  enemyTypesCache = null;
}


const SHAPE_TOOLS = [
  { id: 'rect', label: 'Rectangle Fill', short: 'RECT' },
  { id: 'hollow', label: 'Hollow Rectangle', short: 'HOLL' },
  { id: 'line', label: 'Line', short: 'LINE' },
  { id: 'stair', label: 'Stair Generator', short: 'ST' },
  { id: 'triangle', label: 'Triangle Fill', short: 'TRI' }
];

const PREFAB_TYPES = [
  { id: 'room', label: 'Room', short: 'RM', roomType: true },
  { id: 'circular', label: 'Circular Room', short: 'CIR', roomType: true },
  { id: 'cave', label: 'Cave Room', short: 'CAV', roomType: true },
  { id: 'corridor', label: 'Corridor', short: 'CR' },
  { id: 'staircase', label: 'Staircase', short: 'SC' },
  { id: 'platform', label: 'Platform Run', short: 'PL' },
  { id: 'arena', label: 'Arena', short: 'AR', roomType: true },
  { id: 'puzzle', label: 'Puzzle Kit', short: 'PZ' },
  { id: 'door', label: 'Door', short: 'DR' },
  { id: 'water-pit', label: 'Water Pit', short: 'WP' },
  { id: 'lava-pit', label: 'Lava Pit', short: 'LP' },
  { id: 'acid-pit', label: 'Acid Pit', short: 'AP' },
  { id: 'spike-pit', label: 'Spike Pit', short: 'SP' },
  { id: 'spike-wall-pit', label: 'Spike Wall Pit', short: 'SW' },
  { id: 'spike-ceiling-pit', label: 'Spike Ceiling Pit', short: 'SC' },
  { id: 'powerup-t', label: 'Powerup T', short: 'PT' },
  { id: 'large-t-solid', label: 'Large T Solid', short: 'TS' },
  { id: 'large-t-ice', label: 'Large T Ice', short: 'TI' },
  { id: 'solid-platform', label: 'Platform (Solid)', short: 'PS' },
  { id: 'industrial-platform', label: 'Industrial Platform', short: 'IP' },
  { id: 'conveyor-belt', label: 'Conveyor Belt', short: 'CB' },
  { id: 'elevator', label: 'Elevator', short: 'EL' },
  { id: 'elevator-horizontal', label: 'Horizontal Elevator', short: 'EH' },
  { id: 'moving-platform', label: 'Moving Platform', short: 'MP' },
  { id: 'stalactite', label: 'Stalactite', short: 'ST' },
  { id: 'stalagmite', label: 'Stalagmite', short: 'SM' },
  { id: 'cave-platform', label: 'Cave Platform', short: 'CP' },
  { id: 'sand-mound', label: 'Sand Mound', short: 'SD' },
  { id: 'sand-platform', label: 'Sand Platform', short: 'SP' }
];

const POWERUP_TYPES = itemDefaults.items.filter(item=>item.legacyTile).map(item=>({id:item.paletteId||`item-${item.id}`,label:item.paletteLabel||item.name,char:item.legacyTile,itemRef:item.id}));

const TRIGGER_CONDITIONS = [
  'On level start',
  'When player enters this room',
  'When all enemies in this room are dead',
  'When player enters this location',
  'When player presses attack',
  'When player presses jump',
  'When player ducks',
  'When player holds attack',
  'When this zone takes damage from player',
  'When zone takes damage from enemy'
];

const TRIGGER_ACTION_TYPES = [
  { id: 'load-level', label: 'Load Level' },
  { id: 'start-race', label: 'Start Race' },
  { id: 'start-shooter', label: 'Fly Rail Mission' },
  { id: 'return-to-ship', label: 'Resume Previous Rail Mission' },
  { id: 'open-menu', label: 'Open Menu / World Map' },
  { id: 'set-menu-variables', label: 'Set Menu Variables' },
  { id: 'kill-player', label: 'Kill Player' },
  { id: 'kill-enemy', label: 'Kill Enemy' },
  { id: 'spawn-enemy', label: 'Spawn Enemy' },
  { id: 'spawn-companion', label: 'Spawn Companion' },
  { id: 'remove-companion', label: 'Remove Companion' },
  { id: 'set-companion-assist', label: 'Set Companion Assist' },
  { id: 'snap-companion', label: 'Snap Companion To Player' },
  { id: 'heal-player', label: 'Heal Player' },
  { id: 'heal-enemy', label: 'Heal Enemy' },
  { id: 'save-game', label: 'Save Game' },
  { id: 'add-item', label: 'Add Weapon / Item' },
  { id: 'play-animation', label: 'Play Animation' },
  { id: 'move-entity', label: 'Move Entity / Object' },
  { id: 'lock-all-doors', label: 'Lock All Doors' },
  { id: 'unlock-all-doors', label: 'Unlock All Doors' },
  { id: 'become-solid', label: 'Become Solid (Invisible)' },
  { id: 'become-tile', label: 'Become Tile' },
  { id: 'fade-in', label: 'Fade In' },
  { id: 'fade-out', label: 'Fade Out' },
  { id: 'play-cutscene', label: 'Play Cutscene' },
  { id: 'display-text', label: 'Display Text' },
  { id: 'display-image', label: 'Display Image' },
  { id: 'wait', label: 'Wait (ms)' },
  { id: 'play-midi', label: 'Play MIDI' },
  { id: 'stop-midi', label: 'Stop MIDI' },
  { id: 'play-fx', label: 'Play FX' },
  { id: 'stop-fx', label: 'Stop FX' },
  { id: 'fade-out-music', label: 'Fade Out Music' },
  { id: 'fade-in-music', label: 'Fade In Music' }
];

const TRIGGER_ITEM_OPTIONS = itemDefaults.items.map(item=>item.id);
const TRIGGER_ANIMATION_OPTIONS = ['spark-burst', 'explosion-small', 'portal-open', 'screen-shake'];
const TRIGGER_TARGET_OPTIONS = ['player', 'enemy', 'object'];
const TRIGGER_ENEMY_TARGET_OPTIONS = ['nearest', 'all-in-zone', 'by-tag'];
const TRIGGER_TEXT_OPTIONS = ['Warning!', 'Door unlocked.', 'Boss incoming!', 'Checkpoint reached.', 'Objective updated.'];
const TRIGGER_TEXT_POSITIONS = ['top', 'middle', 'bottom'];
const TRIGGER_TEXT_COLORS = ['#ffffff', '#ffe082', '#9ad9ff', '#ff9ecb', '#9fffb3'];

const BIOME_THEMES = [
  { id: 'white', name: 'White', color: '#ffffff' },
  { id: 'light-blue', name: 'Light Blue', color: '#9ad9ff' },
  { id: 'dark-green', name: 'Dark Green', color: '#1f6b3a' },
  { id: 'light-grey', name: 'Light Grey', color: '#c7c7c7' },
  { id: 'red', name: 'Red', color: '#e04646' },
  { id: 'purple', name: 'Purple', color: '#8b4cc7' }
];

const PIXEL_GRID_SIZE = 16;
const PIXEL_PALETTE = [
  { id: 'clear', label: 'Clear', color: null },
  { id: 'white', label: 'White', color: '#ffffff' },
  { id: 'black', label: 'Black', color: '#101010' },
  { id: 'gray', label: 'Gray', color: '#7b7b7b' },
  { id: 'blue', label: 'Blue', color: '#4fb7ff' },
  { id: 'red', label: 'Red', color: '#ff6a6a' },
  { id: 'orange', label: 'Orange', color: '#ff9c42' },
  { id: 'yellow', label: 'Yellow', color: '#ffd24a' },
  { id: 'green', label: 'Green', color: '#55d68a' },
  { id: 'purple', label: 'Purple', color: '#b48dff' }
];

const MUSIC_TRACKS = [
  { id: 'ambient-rift', label: 'Ambient Rift' },
  { id: 'industrial-hum', label: 'Industrial Hum' },
  { id: 'glacier-drift', label: 'Glacier Drift' },
  { id: 'boss-surge', label: 'Boss Surge' }
];

const MIDI_INSTRUMENTS = [
  { id: 'piano', label: 'Piano' },
  { id: 'electric-piano', label: 'E.Piano' },
  { id: 'harpsichord', label: 'Harpsichord' },
  { id: 'clav', label: 'Clav' },
  { id: 'bell', label: 'Bell' },
  { id: 'celesta', label: 'Celesta' },
  { id: 'vibes', label: 'Vibes' },
  { id: 'marimba', label: 'Marimba' },
  { id: 'organ', label: 'Organ' },
  { id: 'strings', label: 'Strings' },
  { id: 'choir', label: 'Choir' },
  { id: 'bass', label: 'Bass' },
  { id: 'guitar-nylon', label: 'Nylon Gtr' },
  { id: 'guitar-steel', label: 'Steel Gtr' },
  { id: 'guitar-electric', label: 'E.Guitar' },
  { id: 'brass', label: 'Brass' },
  { id: 'trumpet', label: 'Trumpet' },
  { id: 'sax', label: 'Sax' },
  { id: 'flute', label: 'Flute' },
  { id: 'clarinet', label: 'Clarinet' },
  { id: 'synth-lead', label: 'Synth Lead' },
  { id: 'synth-pad', label: 'Synth Pad' },
  { id: 'pluck', label: 'Pluck' },
  { id: 'sine', label: 'Sine' },
  { id: 'triangle', label: 'Triangle' },
  { id: 'square', label: 'Square' },
  { id: 'sawtooth', label: 'Saw' }
];

const MIDI_NOTE_LENGTHS = [
  { id: 'whole', label: 'Whole', length: 16 },
  { id: 'half', label: 'Half', length: 8 },
  { id: 'quarter', label: 'Quarter', length: 4 },
  { id: 'eighth', label: '1/8', length: 2 },
  { id: 'sixteenth', label: '1/16', length: 1 }
];

const EDITOR_AUTOSAVE_KEY = 'chainsaw-editor-autosave';
const LEVEL_EDITOR_AUTOSAVE_DOC = 'Level Editor Autosave';

const EDITOR_GAMEPAD_BINDINGS = {
  ...SHARED_EDITOR_GAMEPAD_BINDINGS
};

const LEVEL_PORTRAIT_ASSET_TABS = ['tiles', 'npcs', 'triggers', 'powerups', 'music', 'graphics'];
const LEVEL_PORTRAIT_SETTINGS_TABS = ['level-settings', 'midi', 'pixels'];
const LEVEL_LANDSCAPE_BOTTOM_RAIL_HEIGHT = 72;
const LEVEL_CONTROLLER_ROOT_ENTRIES = getEditorControllerRootMenuEntries('level');
const LEVEL_CONTROLLER_ROOTS = getEditorControllerRootMenuIds('level');
const LEVEL_CONTROLLER_ROOT_LABELS = getEditorRootMenuLabelMap('level');
const LEVEL_PANEL_TABS = [
  ...LEVEL_CONTROLLER_ROOT_ENTRIES
    .map((entry) => entry.id)
    .filter((id) => !['edit', 'playtest'].includes(id)),
  'midi'
];
const LEVEL_DRAWER_TABS = LEVEL_PANEL_TABS.filter((id) => id !== 'view');
const getLevelPanelTabForRootId = (rootId) => getEditorDesktopSectionId('level', rootId) || rootId;
const getLevelRootIdForPanelTab = (tabId) => getEditorDesktopRootIdForSection('level', tabId) || tabId;
const getLevelDesktopPanelLabel = (tabId) => {
  const rootId = getLevelRootIdForPanelTab(tabId);
  return LEVEL_CONTROLLER_ROOT_LABELS[rootId] || LEVEL_CONTROLLER_ROOT_LABELS[tabId] || tabId;
};

export function buildLevelMobileLandscapeRootTabs() {
  return buildLevelPortraitMenuModel().rootTabs;
}

export function buildLevelPortraitMenuModel() {
  return {
    rootTabs: getEditorTouchRootMenuEntries('level', {
      labelOverrides: { file: SHARED_EDITOR_LEFT_MENU.fileLabel }
    }),
    assetTabs: [
      { id: 'tiles', label: 'Tiles' },
      { id: 'npcs', label: 'NPCs' },
      { id: 'triggers', label: 'Triggers' },
      { id: 'powerups', label: 'Powerups' },
      { id: 'music', label: 'Music' },
      { id: 'graphics', label: 'Decals' }
    ],
    toolTabs: [
      { id: 'toolbox', label: 'Draw' },
      { id: 'prefabs', label: 'Structures' }
    ],
    settingsTabs: [{ id: 'pixels', label: 'Tile Art' }],
    bottomRailActions: getStandardEditorActionRailIds('playtest'),
    portraitRootPlacement: 'bottom-rail'
  };
}

export function shouldShowLevelEditorTopPlaytestButton({
  isMobile = false,
  viewportWidth = 0,
  viewportHeight = 0,
  viewportMode = null
} = {}) {
  const resolvedViewportMode = typeof viewportMode === 'string'
    ? { mode: viewportMode }
    : viewportMode || resolveEditorViewportModeFlags({
      editorId: 'level',
      viewportWidth,
      viewportHeight,
      isMobile
    });
  const resolvedMode = resolvedViewportMode?.mode || 'desktop';
  const isPortrait = Boolean(resolvedViewportMode?.isMobilePortrait) || resolvedMode === 'portrait';
  return !isPortrait;
}

export default class Editor {
  constructor(game) {
    this.game = game;
    this.sharedMenu = new SharedEditorMenu();
    this.controllerMenu = new ControllerMenuStack({
      siblingOrder: LEVEL_CONTROLLER_ROOTS
    });
    this.activeViewportMode = 'desktop';
    this.active = false;
    this.mode = 'tile';
    this.previousNonTriggerMode = 'tile';
    this.tileTool = 'paint';
    this.tileType = DEFAULT_TILE_TYPES[0];
    this.customTile = null;
    this.enemyType = STANDARD_ENEMY_TYPES[0] || ENEMY_TYPES[0];
    this.enemyCategory = 'standard';
    this.shapeTool = SHAPE_TOOLS[0];
    this.prefabType = PREFAB_TYPES[0];
    this.pixelAdapter = createPixelEditorAdapter({
      getWorld: () => this.game.world,
      clamp,
      persist: () => this.persistAutosave(),
      gridSize: PIXEL_GRID_SIZE,
      defaultTarget: DEFAULT_TILE_TYPES.find((tile) => tile.char) || DEFAULT_TILE_TYPES[0]
    });
    this.midiAdapter = createMidiEditorAdapter({
      getWorld: () => this.game.world,
      clamp,
      persist: () => this.persistAutosave(),
      refresh: () => this.flushWorldRefresh(),
      playPreview: (pitch, instrument) => this.previewMidiNote(pitch, instrument),
      midiTracks: MUSIC_TRACKS,
      fallbackInstrument: MIDI_INSTRUMENTS[0]?.id || 'piano'
    });
    this.triggerZoneStart = null;
    this.triggerZoneTarget = null;
    this.inputActionNormalizer = new EditorInputActionNormalizer();
    this.triggerEditorOpen = false;
    this.selectedTriggerId = null;
    this.triggerEditorView = 'main';
    this.triggerPlacementMode = null;
    this.triggerOptionPicker = null;
    this.triggerLoadLevelPlacement = null;
    this.triggerResizeId = null;
    this.triggerMoveDrag = null;
    this.triggerActionDraft = null;
    this.triggerEditingActionId = null;
    this.triggerEditorScroll = 0;
    this.triggerEditorScrollMax = 0;
    this.triggerEditorScrollBounds = null;
    this.triggerEditorScrollDrag = null;
    this.triggerEditorScrollTapCandidate = null;
    this.triggerEditorOptionCache = {
      levelNames: null,
      levelNamesAt: 0,
      raceNames: null,
      carNames: null,
      musicOptions: null,
      musicOptionsAt: 0
    };
    this.startWithEverything = true;
    this.currentDocumentRef = null;
    this.savedSnapshot = null;
    this.musicTrackCache = { signature: '', tracks: [] };
    this.camera = { x: 0, y: 0 };
    this.previewMinimap = new Minimap(this.game.world);
    this.pendingWorldRefresh = null;
    this.zoom = 1;
    this.viewportController = createViewportController({
      minZoom: EDITOR_MIN_ZOOM,
      maxZoom: EDITOR_MAX_ZOOM,
      zoomInFactor: 1.1,
      zoomOutFactor: 0.9
    });
    this.dragging = false;
    this.dragMode = null;
    this.dragStart = null;
    this.panStart = null;
    this.zoomStart = null;
    this.gestureStart = null;
    this.dragButton = null;
    this.pendingChanges = new Map();
    this.pendingSpawn = null;
    this.pendingEnemies = new Map();
    this.pendingElevatorPaths = new Map();
    this.pendingElevators = new Map();
    this.maxHistory = 50;
    this.runtime = createEditorRuntime({
      context: this,
      document: {
        folder: 'levels',
        strings: {
          saveAsTitle: 'Save Level As',
          openTitle: 'Open Level',
          discardChanges: 'Discard unsaved level changes?',
          closePrompt: 'Save changes before closing?'
        },
        confirm: (ctx, message) => ctx.game?.showInlineConfirm?.(message),
        serialize: (ctx) => ctx.serializeLevelDocument(),
        isEmptyDocument: (_ctx, data) => {
          if (!data || typeof data !== 'object') return true;
          const hasEnemies = Array.isArray(data.enemies) && data.enemies.length > 0;
          const hasTriggers = Array.isArray(data.triggers) && data.triggers.length > 0;
          const hasDecals = Array.isArray(data.decals) && data.decals.length > 0;
          const hasMusicZones = Array.isArray(data.musicZones) && data.musicZones.length > 0;
          const hasMidi = Array.isArray(data.midiTracks) && data.midiTracks.length > 0;
          return !(hasEnemies || hasTriggers || hasDecals || hasMusicZones || hasMidi);
        },
        applyLoadedData: (ctx, data) => {
          ctx.game.applyWorldData(data);
          ctx.flushWorldRefresh();
        }
      },
      history: {
        limit: this.maxHistory,
        onUndo: (action) => this.applyAction(action, 'undo'),
        onRedo: (action) => this.applyAction(action, 'redo')
      }
    });
    this.history = this.runtime.history;
    this.hoverTile = null;
    this.regionName = 'Unknown';
    this.lastPointer = { x: 0, y: 0 };
    this.uiButtons = [];
    this.desktopDropdownRegions = [];
    this.closedDesktopDropdownRootId = null;
    this.openDesktopDropdownRootId = null;
    this.desktopDropdown = null;
    this.desktopDropdownScroll = {};
    this.pendingDesktopDropdownHit = null;
    this.uiSections = {
      file: true,
      playtest: true,
      toolbox: true,
      tiles: true,
      triggers: true,
      enemies: true,
      prefabs: true
    };
    this.panelTabs = LEVEL_PANEL_TABS.slice();
    this.panelTabIndex = 0;
    this.panelScroll = {
      root: 0,
      file: 0,
      toolbox: 0,
      tiles: 0,
      triggers: 0,
      powerups: 0,
      npcs: 0,
      prefabs: 0,
      shapes: 0,
      pixels: 0,
      music: 0,
      midi: 0
    };
    this.panelScrollMax = {
      root: 0,
      file: 0,
      toolbox: 0,
      tiles: 0,
      triggers: 0,
      powerups: 0,
      npcs: 0,
      prefabs: 0,
      shapes: 0,
      pixels: 0,
      music: 0,
      midi: 0
    };
    this.panelScrollBounds = null;
    this.panelScrollHitBounds = null;
    this.rootPanelScrollBounds = null;
    this.panelScrollView = null;
    this.panelScrollDrag = null;
    this.panelScrollTapCandidate = null;
    this.panelMenuIndex = {
      file: 0,
      toolbox: 0,
      tiles: 0,
      triggers: 0,
      powerups: 0,
      npcs: 0,
      prefabs: 0,
      shapes: 0,
      pixels: 0,
      music: 0,
      midi: 0
    };
    this.panelMenuFocused = false;
    this.drawer = {
      open: false,
      rootOpen: false,
      tabIndex: 0,
      tabs: LEVEL_DRAWER_TABS.slice(),
      swipeStart: null
    };
    this.drawerBounds = { x: 0, y: 0, w: 0, h: 0 };
    this.activeTooltip = '';
    this.tooltipTimer = 0;
    this.sanitizeDebug = { enabled: false, reasonLog: new Map() };
    this.editorBounds = { x: 0, y: 0, w: 0, h: 0 };
    this.moveSelection = null;
    this.moveTarget = null;
    this.pendingPointer = null;
    this.longPressTimer = null;
    this.longPressFired = false;
    this.radialMenu = { active: false, x: 0, y: 0, items: [] };
    this.recentTiles = [];
    this.recentEnemies = [];
    this.recentPrefabs = [];
    this.recentShapes = [];
    this.rotation = 0;
    this.graphicsStatusMessage = '';
    this.graphicsStatusTimer = 0;
    this.lastGraphicsScreenshotDataUrl = null;
    this.lastGraphicsScreenshotWorldBounds = null;
    this.selectedDecalId = null;
    this.levelClipboard = null;
    this.decalTransformDrag = null;
    this.decalUploadMode = 'add';
    this.captureWithoutUiRequested = false;
    this.playtestPressTimer = null;
    this.playtestPressActive = false;
    this.playtestSpawnOverride = null;
    this.precisionZoom = null;
    this.playButtonBounds = null;
    this.dragSource = null;
    this.panJoystick = {
      center: { x: 0, y: 0 },
      radius: 0,
      knobRadius: 0,
      dx: 0,
      dy: 0,
      active: false,
      id: null
    };
    this.zoomSlider = {
      bounds: { x: 0, y: 0, w: 0, h: 0 },
      playZoomBounds: { x: 0, y: 0, w: 0, h: 0 },
      active: false,
      id: null
    };
    this.randomLevelSize = { width: 150, height: 100 };
    this.newLevelSizeDraft = { width: ROOM_BASE_WIDTH, height: ROOM_BASE_HEIGHT };
    this.randomLevelSlider = {
      active: null,
      bounds: {
        width: null,
        height: null
      }
    };
    this.randomLevelDialog = { open: false, focus: 'width', mode: 'random' };
    this.randomLevelSliderRepeat = 0;
    this.randomLevelFocusRepeat = 0;
    this.autosaveKey = EDITOR_AUTOSAVE_KEY;
    this.autosaveLoaded = false;
    this.pendingAutosave = null;
    this.autosaveDirty = false;
    this.autosaveDelayMs = 750;
    this.lastHapticAt = 0;
    this.gamepadCursor = {
      x: 0,
      y: 0,
      active: false
    };
    this.focusOverride = null;
    this.dragStart = null;
    this.dragTarget = null;
    this.recordRecent('tiles', this.tileType);
    this.recordRecent('enemies', this.enemyType);
    this.recordRecent('prefabs', this.prefabType);
    this.recordRecent('shapes', this.shapeTool);
    this.globalListenersBound = false;
    this.listenerDisposer = null;
    this.fileInput = null;
    this.midiFileInput = null;
    this.decalImageInput = null;
  }


  get pixelTool() { return this.pixelAdapter.state.tool; }
  set pixelTool(value) { this.pixelAdapter.state.tool = value; }
  get pixelTarget() { return this.pixelAdapter.state.target; }
  set pixelTarget(value) { this.pixelAdapter.state.target = value; }
  get pixelColorIndex() { return this.pixelAdapter.state.colorIndex; }
  set pixelColorIndex(value) { this.pixelAdapter.state.colorIndex = value; }
  get pixelFrameIndex() { return this.pixelAdapter.state.frameIndex; }
  set pixelFrameIndex(value) { this.pixelAdapter.state.frameIndex = value; }
  get pixelPaintActive() { return this.pixelAdapter.state.paintActive; }
  set pixelPaintActive(value) { this.pixelAdapter.state.paintActive = value; }
  get pixelGridBounds() { return this.pixelAdapter.state.gridBounds; }
  set pixelGridBounds(value) { this.pixelAdapter.state.gridBounds = value; }
  get pixelPaletteBounds() { return this.pixelAdapter.state.paletteBounds; }
  set pixelPaletteBounds(value) { this.pixelAdapter.state.paletteBounds = value; }
  get pixelFrameBounds() { return this.pixelAdapter.state.frameBounds; }
  set pixelFrameBounds(value) { this.pixelAdapter.state.frameBounds = value; }

  get musicTool() { return this.midiAdapter.state.musicTool; }
  set musicTool(value) { this.midiAdapter.state.musicTool = value; }
  get musicTrack() { return this.midiAdapter.state.musicTrack; }
  set musicTrack(value) { this.midiAdapter.state.musicTrack = value; }
  get musicDragStart() { return this.midiAdapter.state.musicDragStart; }
  set musicDragStart(value) { this.midiAdapter.state.musicDragStart = value; }
  get musicDragTarget() { return this.midiAdapter.state.musicDragTarget; }
  set musicDragTarget(value) { this.midiAdapter.state.musicDragTarget = value; }

  get midiTrackIndex() { return this.midiAdapter.state.midiTrackIndex; }
  set midiTrackIndex(value) { this.midiAdapter.state.midiTrackIndex = value; }
  get midiNoteLength() { return this.midiAdapter.state.midiNoteLength; }
  set midiNoteLength(value) { this.midiAdapter.state.midiNoteLength = value; }
  get midiGridBounds() { return this.midiAdapter.state.midiGridBounds; }
  set midiGridBounds(value) { this.midiAdapter.state.midiGridBounds = value; }
  get midiNoteBounds() { return this.midiAdapter.state.midiNoteBounds; }
  set midiNoteBounds(value) { this.midiAdapter.state.midiNoteBounds = value; }
  get midiNoteDrag() { return this.midiAdapter.state.midiNoteDrag; }
  set midiNoteDrag(value) { this.midiAdapter.state.midiNoteDrag = value; }
  get midiNoteDirty() { return this.midiAdapter.state.midiNoteDirty; }
  set midiNoteDirty(value) { this.midiAdapter.state.midiNoteDirty = value; }
  get midiInstrumentScroll() { return this.midiAdapter.state.midiInstrumentScroll; }
  set midiInstrumentScroll(value) { this.midiAdapter.state.midiInstrumentScroll = value; }
  get midiInstrumentScrollBounds() { return this.midiAdapter.state.midiInstrumentScrollBounds; }
  set midiInstrumentScrollBounds(value) { this.midiAdapter.state.midiInstrumentScrollBounds = value; }
  get midiInstrumentScrollMax() { return this.midiAdapter.state.midiInstrumentScrollMax; }
  set midiInstrumentScrollMax(value) { this.midiAdapter.state.midiInstrumentScrollMax = value; }

  bindGlobalListeners() {
    if (this.globalListenersBound) return;
    this.globalListenersBound = true;
    this.listenerDisposer = createDisposer();

    if (!this.fileInput) {
      this.fileInput = document.createElement('input');
      this.fileInput.type = 'file';
      this.fileInput.accept = 'application/json';
      this.fileInput.style.display = 'none';
    }
    if (!this.fileInput.isConnected) {
      document.body.appendChild(this.fileInput);
    }

    if (!this.midiFileInput) {
      this.midiFileInput = document.createElement('input');
      this.midiFileInput.type = 'file';
      this.midiFileInput.accept = 'application/json';
      this.midiFileInput.style.display = 'none';
    }
    if (!this.midiFileInput.isConnected) {
      document.body.appendChild(this.midiFileInput);
    }

    if (!this.decalImageInput) {
      this.decalImageInput = document.createElement('input');
      this.decalImageInput.type = 'file';
      this.decalImageInput.accept = 'image/*';
      this.decalImageInput.style.display = 'none';
    }
    if (!this.decalImageInput.isConnected) {
      document.body.appendChild(this.decalImageInput);
    }

    this.listenerDisposer.add(addDOMListener(this.fileInput, 'change', (event) => {
      const file = event.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result);
          this.game.applyWorldData(data);
          this.persistAutosave();
          this.resetView();
          this.syncPreviewMinimap();
          this.runtime.markSavedSnapshot();
          this.closeFileMenu();
        } catch (error) {
          console.error('Failed to load world data:', error);
        }
      };
      reader.readAsText(file);
      this.fileInput.value = '';
    }));

    this.listenerDisposer.add(addDOMListener(this.midiFileInput, 'change', (event) => {
      const file = event.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result);
          this.replaceMidiTracks(data);
        } catch (error) {
          console.error('Failed to load MIDI tracks:', error);
        }
      };
      reader.readAsText(file);
      this.midiFileInput.value = '';
    }));

    this.listenerDisposer.add(addDOMListener(this.decalImageInput, 'change', (event) => {
      const file = event.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const imageDataUrl = typeof reader.result === 'string' ? reader.result : null;
        if (!imageDataUrl) {
          this.setGraphicsStatus('Invalid image');
          this.decalUploadMode = 'add';
          return;
        }
        if (this.decalUploadMode === 'replace') {
          const selected = this.getSelectedDecal();
          if (!selected) {
            this.setGraphicsStatus('No decal selected');
          } else {
            selected.imageDataUrl = imageDataUrl;
            delete selected.model;delete selected.doodadRef;
            this.persistAutosave();
            this.setGraphicsStatus('Decal replaced');
          }
          this.decalUploadMode = 'add';
          return;
        }
        this.addDecalImage(imageDataUrl, file.name || null);
        this.decalUploadMode = 'add';
      };
      reader.readAsDataURL(file);
      this.decalImageInput.value = '';
    }));

    this.listenerDisposer.add(addDOMListener(window, 'keydown', (event) => {
      if (!this.active) return;
      const codes = ['KeyS', 'KeyL', 'KeyZ', 'KeyY', 'KeyP'];
      if (event.ctrlKey || codes.includes(event.code)) {
        event.preventDefault();
      }
    }));

    this.listenerDisposer.add(addDOMListener(window, 'visibilitychange', () => {
      if (document.hidden) {
        this.clearTransientPointers('visibility-hidden');
      }
    }));

    this.listenerDisposer.add(addDOMListener(window, 'blur', () => {
      this.clearTransientPointers('window-blur');
    }));
  }

  unbindGlobalListeners() {
    if (!this.globalListenersBound) return;
    this.globalListenersBound = false;
    if (this.listenerDisposer) {
      this.listenerDisposer.disposeAll();
      this.listenerDisposer = null;
    }
  }


  isFinitePoint(point) {
    return Boolean(point) && Number.isFinite(point.x) && Number.isFinite(point.y);
  }

  sanitizeView(reason = 'unknown') {
    const logOnce = (detail) => {
      if (!this.sanitizeDebug?.enabled) return;
      const now = (typeof performance !== 'undefined' ? performance.now() : Date.now());
      const last = this.sanitizeDebug.reasonLog.get(detail) || 0;
      if (now - last < 1200) return;
      this.sanitizeDebug.reasonLog.set(detail, now);
      console.warn(`[Editor] sanitizeView corrected ${detail}`);
    };

    if (!Number.isFinite(this.zoom) || this.zoom <= 0) {
      this.zoom = 1;
      logOnce(`${reason}:zoom-invalid`);
    }
    const clampedZoom = clamp(this.zoom, EDITOR_MIN_ZOOM, EDITOR_MAX_ZOOM);
    if (clampedZoom !== this.zoom) {
      this.zoom = clampedZoom;
      logOnce(`${reason}:zoom-clamped`);
    }
    if (!Number.isFinite(this.camera.x)) {
      this.camera.x = 0;
      logOnce(`${reason}:camera-x-invalid`);
    }
    if (!Number.isFinite(this.camera.y)) {
      this.camera.y = 0;
      logOnce(`${reason}:camera-y-invalid`);
    }
    this.clampCamera();
    if (!Number.isFinite(this.camera.x)) this.camera.x = 0;
    if (!Number.isFinite(this.camera.y)) this.camera.y = 0;
  }

  getPortraitLayout(width, height) {
    const layout = getSharedMobilePortraitEditorLayout(width, height, {
      middleRailHeight: 88,
      minTopHeight: 230,
      minMainHeight: 220
    });
    const hotBar = !this.drawer.open && this.buildContextRibbonActions().length ? {
      x: layout.workSurface.x + 8,
      y: Math.max(layout.workSurface.y, layout.actionRail.y - layout.gap - 46),
      w: Math.max(1, layout.workSurface.w - 16),
      h: 46
    } : null;
    // Zoom sits north of the contextual hot bar and the persistent action rail.
    const zoomStrip = this.drawer.open ? null : {
      x: layout.workSurface.x,
      y: Math.max(layout.workSurface.y, (hotBar?.y ?? layout.actionRail.y) - layout.gap - 38),
      w: layout.workSurface.w,
      h: 38
    };
    const workSurface = zoomStrip ? {
      ...layout.workSurface,
      h: Math.max(1, zoomStrip.y - layout.gap - layout.workSurface.y)
    } : layout.workSurface;
    return { ...layout, hotBar, zoomStrip, workSurface, mainEditor: workSurface };
  }

  updatePortraitZoomBounds(layout) {
    const strip = layout.zoomStrip;
    this.zoomSlider.bounds = strip
      ? { x: strip.x + 18, y: strip.y, w: Math.max(1, strip.w - 36), h: strip.h }
      : { x: 0, y: 0, w: 0, h: 0 };
    if (!strip) {
      this.zoomSlider.playZoomBounds = { x: 0, y: 0, w: 0, h: 0 };
      this.zoomSlider.active = false;
      this.zoomSlider.id = null;
    }
  }

  updateLayoutBounds(
    width = this.game?.viewport?.width || this.game.canvas?.width || 0,
    height = this.game?.viewport?.height || this.game.canvas?.height || 0
  ) {
    if (!width || !height) return;
    const controlMargin = 18;
    const viewportMode = this.resolveLevelViewportMode(width, height);
    this.activeModeContract = viewportMode.modeContract;
    this.activeSpecModeContract = viewportMode.specModeContract;
    this.activeViewportMode = viewportMode.mode;
    if (viewportMode.isMobileViewport) {
      const portraitLayout = viewportMode.isMobilePortrait
        ? this.getPortraitLayout(width, height)
        : null;
      const gamepadMenuState = !portraitLayout ? this.getGamepadMenuState(width, height)
        : null;
      const gamepadSubmenuOnLeft = Boolean(gamepadMenuState?.drawSlideOut);
      const drawerOpenForLayout = Boolean(this.drawer.open && (portraitLayout || !gamepadSubmenuOnLeft));
      if (portraitLayout) {
        const railLayout = getSharedPortraitActionRailLayout(portraitLayout.middleRail);
        this.panJoystick.center = railLayout.thumbstickCenter;
        this.panJoystick.radius = railLayout.thumbstickRadius;
        this.panJoystick.knobRadius = railLayout.knobRadius;
        this.updatePortraitZoomBounds(portraitLayout);
      } else {
        const landscapeLayout = buildLandscapeTouchEditorShellPlan('level', {
          viewportWidth: width,
          viewportHeight: height,
          bottomRailHeight: LEVEL_LANDSCAPE_BOTTOM_RAIL_HEIGHT,
          reserveRightRail: !gamepadSubmenuOnLeft,
          capRightRailToLeftRailHeight: true,
          placeZoomBelowRightRail: true
        });
        const canRenderLandscapeThumbstick = canRenderEditorPlanSurface(landscapeLayout, 'touch-thumbstick')
          && canRenderEditorSurface(this.activeViewportMode, 'touch-thumbstick');
        const canRenderLandscapeBottomRail = canRenderEditorPlanSurface(landscapeLayout, 'bottom-tool-rail')
          && canRenderEditorSurface(this.activeViewportMode, 'bottom-tool-rail');
        if (canRenderLandscapeThumbstick) {
          const { center, radius: joystickRadius, knobRadius } = landscapeLayout.thumbstick;
          this.panJoystick.center = center;
          this.panJoystick.radius = joystickRadius;
          this.panJoystick.knobRadius = knobRadius;
        } else {
          resetSharedThumbstickState(this.panJoystick);
        }
        const sliderHeight = 10;
        const sliderRail = landscapeLayout.surfaces.toolOptions || {
          x: controlMargin,
          y: height - controlMargin - sliderHeight,
          w: Math.max(140, width - controlMargin * 2 - 132),
          h: sliderHeight + 28
        };
        if (canRenderLandscapeBottomRail) {
          const sliderX = sliderRail.x + 16;
          const sliderWidth = Math.max(140, sliderRail.w - 32);
          const sliderY = sliderRail.y + Math.max(0, Math.floor((sliderRail.h - sliderHeight) / 2));
          this.zoomSlider.bounds = { x: sliderX, y: sliderY - 14, w: sliderWidth, h: sliderHeight + 28 };
        } else {
          this.zoomSlider.bounds = { x: 0, y: 0, w: 0, h: 0 };
          this.zoomSlider.playZoomBounds = { x: 0, y: 0, w: 0, h: 0 };
          this.zoomSlider.active = false;
          this.zoomSlider.id = null;
        }
      }

      if (portraitLayout) {
        this.editorBounds = { ...portraitLayout.mainEditor };
        this.drawerBounds = drawerOpenForLayout
          ? { ...portraitLayout.menuSheet }
          : { ...portraitLayout.middleRail };
      } else {
        const landscapeLayout = buildLandscapeTouchEditorShellPlan('level', {
          viewportWidth: width,
          viewportHeight: height,
          bottomRailHeight: LEVEL_LANDSCAPE_BOTTOM_RAIL_HEIGHT,
          reserveRightRail: !gamepadSubmenuOnLeft,
          capRightRailToLeftRailHeight: true,
          placeZoomBelowRightRail: true
        });
        const rootMenuSurface = landscapeLayout.surfaces.compactCommandRail ?? landscapeLayout.surfaces.rootMenu;
        const workSurface = landscapeLayout.surfaces.workSurface;
        const submenuSurface = landscapeLayout.surfaces.submenu;
        const rootDrawerSurface = landscapeLayout.surfaces.rootDrawer ?? landscapeLayout.surfaces.overlayDrawer;
        const activeDrawerSurface = this.drawer.rootOpen
          ? rootDrawerSurface
          : (submenuSurface ?? rootDrawerSurface);
        const drawerWidth = drawerOpenForLayout ? (activeDrawerSurface?.w ?? getSharedMobileDrawerWidth(width, height, rootMenuSurface.w, { edgePadding: 0 })) : 0;
        this.editorBounds = { ...workSurface };
        this.drawerBounds = drawerOpenForLayout
          ? { x: activeDrawerSurface?.x ?? (rootMenuSurface.x + rootMenuSurface.w), y: activeDrawerSurface?.y ?? 0, w: drawerWidth, h: activeDrawerSurface?.h ?? height }
          : { ...rootMenuSurface };
      }
    } else {
      this.panJoystick.center = { x: 0, y: 0 };
      this.panJoystick.radius = 0;
      this.panJoystick.knobRadius = 0;
      this.zoomSlider.bounds = { x: 0, y: 0, w: 0, h: 0 };
      this.editorBounds = { x: 0, y: 0, w: width, h: height };
      this.drawerBounds = { x: 0, y: 0, w: 0, h: 0 };
    }
    if (shouldShowLevelEditorTopPlaytestButton({
      isMobile: viewportMode.isMobileViewport,
      viewportWidth: width,
      viewportHeight: height,
      viewportMode
    })) {
      const playButtonW = viewportMode.isMobileViewport ? 112 : 96;
      const playButtonH = viewportMode.isMobileViewport ? 40 : 36;
      this.playButtonBounds = {
        x: Math.round((width - playButtonW) / 2),
        y: this.editorBounds.y + 16,
        w: playButtonW,
        h: playButtonH
      };
    } else {
      this.playButtonBounds = null;
    }
  }

  getViewportSize() {
    const viewport = this.game?.viewport || {};
    return {
      width: Math.max(1, Math.round(Number(viewport.width) || this.game.canvas?.width || 1)),
      height: Math.max(1, Math.round(Number(viewport.height) || this.game.canvas?.height || 1))
    };
  }

  resetMobilePanZoomControls() {
    resetSharedThumbstickState(this.panJoystick);
    this.zoomSlider.bounds = { x: 0, y: 0, w: 0, h: 0 };
    this.zoomSlider.playZoomBounds = { x: 0, y: 0, w: 0, h: 0 };
    this.zoomSlider.active = false;
    this.zoomSlider.id = null;
  }

  clearTransientPointers(reason = 'unknown') {
    this.resetTransientInputState();
    this.updateLayoutBounds();
    this.sanitizeView(`clearTransientPointers:${reason}`);
  }

  resetTransientInputState() {
    this.dragging = false;
    this.dragMode = null;
    this.dragButton = null;
    this.dragSource = null;
    this.panStart = null;
    this.zoomStart = null;
    this.gestureStart = null;
    this.viewportController.endPinch();
    this.pendingPointer = null;
    this.longPressFired = false;
    if (this.longPressTimer) {
      clearTimeout(this.longPressTimer);
      this.longPressTimer = null;
    }
    this.panelScrollDrag = null;
    this.panelScrollTapCandidate = null;
    this.panelScrollHitBounds = null;
    this.rootPanelScrollBounds = null;
    this.drawer.swipeStart = null;
    this.triggerZoneStart = null;
    this.triggerZoneTarget = null;
    this.inputActionNormalizer = new EditorInputActionNormalizer();
    this.controllerMenu.resetFocus();
    this.musicDragStart = null;
    this.musicDragTarget = null;
    this.panJoystick.active = false;
    this.panJoystick.id = null;
    this.panJoystick.dx = 0;
    this.panJoystick.dy = 0;
    this.zoomSlider.active = false;
    this.zoomSlider.id = null;
    this.decalTransformDrag = null;
    this.playtestPressActive = false;
    if (this.playtestPressTimer) {
      clearTimeout(this.playtestPressTimer);
      this.playtestPressTimer = null;
    }
  }

  activate() {
    this.bindGlobalListeners();
    this.active = true;
    invalidateCustomActorEnemyTypes();
    this.resetTransientInputState();
    this.loadAutosaveOrSeed();
    this.restorePlaytestSpawn();
    this.resetView();
    this.syncPreviewMinimap();
    this.updateLayoutBounds();
    this.sanitizeView('activate');
    this.runtime.markSavedSnapshot();
  }

  deactivate() {
    this.flushPendingAutosave();
    this.active = false;
    this.resetTransientInputState();
    this.dragging = false;
    this.dragMode = null;
    this.pendingChanges.clear();
    this.pendingSpawn = null;
    this.pendingEnemies.clear();
    this.pendingElevatorPaths.clear();
    this.pendingElevators.clear();
    this.moveSelection = null;
    this.moveTarget = null;
    this.dragStart = null;
    this.dragTarget = null;
    this.dragSource = null;
    this.gamepadCursor.active = false;
    this.pixelPaintActive = false;
    this.musicDragStart = null;
    this.musicDragTarget = null;
    if (this.pendingWorldRefresh) {
      window.clearTimeout(this.pendingWorldRefresh);
      this.pendingWorldRefresh = null;
    }
    if (this.pendingAutosave) {
      window.clearTimeout(this.pendingAutosave);
      this.pendingAutosave = null;
    }
    this.unbindGlobalListeners();
  }

  destroy() {
    this.deactivate();
    this.unbindGlobalListeners();
    if (this.fileInput?.parentNode) {
      this.fileInput.parentNode.removeChild(this.fileInput);
    }
    if (this.midiFileInput?.parentNode) {
      this.midiFileInput.parentNode.removeChild(this.midiFileInput);
    }
    if (this.decalImageInput?.parentNode) {
      this.decalImageInput.parentNode.removeChild(this.decalImageInput);
    }
    this.fileInput = null;
    this.midiFileInput = null;
    this.decalImageInput = null;
  }

  syncPreviewMinimap() {
    this.previewMinimap = new Minimap(this.game.world);
    const rooms = this.game.world.rooms || [];
    this.previewMinimap.knownRooms = new Set(rooms.map((_, index) => index));
    this.previewMinimap.exploredRooms = new Set(rooms.map((_, index) => index));
  }

  scheduleWorldRefresh() {
    if (this.pendingWorldRefresh) {
      window.clearTimeout(this.pendingWorldRefresh);
    }
    this.pendingWorldRefresh = window.setTimeout(() => {
      this.flushWorldRefresh();
    }, 120);
  }

  flushWorldRefresh() {
    if (this.pendingWorldRefresh) {
      window.clearTimeout(this.pendingWorldRefresh);
      this.pendingWorldRefresh = null;
    }
    this.game.refreshWorldCaches();
    this.syncPreviewMinimap();
    this.panJoystick.active = false;
    this.panJoystick.id = null;
    this.panJoystick.dx = 0;
    this.panJoystick.dy = 0;
    this.zoomSlider.active = false;
    this.zoomSlider.id = null;
  }

  loadAutosaveOrSeed() {
    if (this.autosaveLoaded) return;
    this.autosaveLoaded = true;
    if (this.loadAutosave()) return;
    this.createRandomLevel(150, 100);
  }

  clearAutosave() {
    deleteProjectFile('levels', LEVEL_EDITOR_AUTOSAVE_DOC);
    this.autosaveLoaded = false;
  }

  loadAutosave() {
    const projectFilePayload = loadProjectFile('levels', LEVEL_EDITOR_AUTOSAVE_DOC);
    if (projectFilePayload?.data?.tiles && projectFilePayload?.data?.width && projectFilePayload?.data?.height) {
      this.game.applyWorldData(projectFilePayload.data);
      this.syncPreviewMinimap();
      return true;
    }
    return false;
  }

  persistAutosave() {
    this.autosaveDirty = true;
    if (this.pendingAutosave) {
      window.clearTimeout(this.pendingAutosave);
    }
    this.pendingAutosave = window.setTimeout(() => {
      this.pendingAutosave = null;
      this.flushPendingAutosave();
    }, this.autosaveDelayMs);
  }

  flushPendingAutosave() {
    if (this.pendingAutosave) {
      window.clearTimeout(this.pendingAutosave);
      this.pendingAutosave = null;
    }
    if (!this.autosaveDirty) return;
    try {
      const data = this.serializeLevelDocument();
      saveProjectFile('levels', LEVEL_EDITOR_AUTOSAVE_DOC, data, { createVersion: false });
      this.autosaveDirty = false;
    } catch (error) {
      console.warn('Unable to save editor autosave:', error);
    }
  }

  serializeLevelDocument(sourceData = null) {
    const worldData = sourceData || this.game.buildWorldData();
    return {
      ...worldData,
      pixelArt: worldData.pixelArt || { tiles: {} }
    };
  }

  resetView() {
    const { width, height } = this.getViewportSize();
    const candidates = [
      this.focusOverride,
      this.game.world?.spawnPoint,
      this.game.spawnPoint,
      this.game.world?.spawn && Number.isFinite(this.game.world.spawn.x) && Number.isFinite(this.game.world.spawn.y)
        ? {
          x: (this.game.world.spawn.x + 0.5) * this.game.world.tileSize,
          y: this.game.world.spawn.y * this.game.world.tileSize
        }
        : null,
      this.game.player,
      { x: 0, y: 0 }
    ];
    const focus = candidates.find((point) => this.isFinitePoint(point)) || { x: 0, y: 0 };
    this.zoom = 1;
    this.updateLayoutBounds(width, height);
    const bounds = this.getCameraBounds();
    this.camera.x = clamp(focus.x - width / 2, bounds.minX, bounds.maxX);
    this.camera.y = clamp(focus.y - height / 2, bounds.minY, bounds.maxY);
    this.focusOverride = null;
    this.sanitizeView('resetView');
  }

  setFocusOverride(point) {
    this.focusOverride = point;
  }

  centerCameraOnWorld(worldX, worldY) {
    if (!Number.isFinite(worldX) || !Number.isFinite(worldY)) return;
    const { width, height } = this.getViewportSize();
    this.updateLayoutBounds(width, height);
    const bounds = this.getCameraBounds();
    this.camera.x = clamp(worldX - width / 2, bounds.minX, bounds.maxX);
    this.camera.y = clamp(worldY - height / 2, bounds.minY, bounds.maxY);
    this.sanitizeView('centerCameraOnWorld');
  }

  focusCameraOnTrigger(trigger) {
    if (!trigger?.rect) return;
    const [x, y, w, h] = trigger.rect;
    const centerX = (x + Math.max(1, w) / 2) * this.game.world.tileSize;
    const centerY = (y + Math.max(1, h) / 2) * this.game.world.tileSize;
    this.centerCameraOnWorld(centerX, centerY);
  }

  startLoadLevelSpawnPlacement(draft) {
    if (!draft?.params) return;
    const levelName = draft.params.levelName || this.getTriggerLevelNames()[0];
    const payload = loadProjectFile('levels', levelName);
    if (!payload?.data) return;
    this.triggerLoadLevelPlacement = {
      originalWorldData: this.game.buildWorldData(),
      originalCamera: { ...this.camera },
      originalZoom: this.zoom,
      draft
    };
    this.game.applyWorldData(JSON.parse(JSON.stringify(payload.data)));
    this.flushWorldRefresh();
    this.resetView();
    if (Number.isFinite(draft.params.spawnX) && Number.isFinite(draft.params.spawnY)) {
      const worldX = (draft.params.spawnX + 0.5) * this.game.world.tileSize;
      const worldY = (draft.params.spawnY + 0.5) * this.game.world.tileSize;
      this.centerCameraOnWorld(worldX, worldY);
    }
    this.triggerEditorOpen = false;
    this.triggerPlacementMode = 'load-level-spawn';
    this.mode = 'trigger';
  }

  finishLoadLevelSpawnPlacement({ cancelled = false } = {}) {
    const session = this.triggerLoadLevelPlacement;
    if (!session) return;
    this.game.applyWorldData(session.originalWorldData);
    this.flushWorldRefresh();
    this.zoom = session.originalZoom;
    this.camera = { ...session.originalCamera };
    this.sanitizeView('finishLoadLevelSpawnPlacement');
    this.triggerLoadLevelPlacement = null;
    this.triggerResizeId = null;
    this.triggerPlacementMode = null;
    this.triggerEditorOpen = true;
    this.triggerEditorView = 'edit-action';
    this.mode = 'trigger';
    if (cancelled) return;
  }

  update(input, dt) {
    this.handleKeyboard(input, dt);
    this.handleGamepad(input, dt);
    const isTouchViewportMode = this.activeViewportMode !== 'desktop';
    if (!isTouchViewportMode) {
      if (this.panJoystick.active || this.panJoystick.dx !== 0 || this.panJoystick.dy !== 0) {
        this.panJoystick.active = false;
        this.panJoystick.id = null;
        this.panJoystick.dx = 0;
        this.panJoystick.dy = 0;
      }
      if (this.zoomSlider.active) {
        this.zoomSlider.active = false;
        this.zoomSlider.id = null;
      }
    } else if (canRenderEditorSurface(this.activeViewportMode, 'touch-thumbstick')
      && (Math.abs(this.panJoystick.dx) > 0.01 || Math.abs(this.panJoystick.dy) > 0.01)) {
      const panSpeed = 320 * dt * (1 / this.zoom);
      this.camera.x += this.panJoystick.dx * panSpeed;
      this.camera.y += this.panJoystick.dy * panSpeed;
      this.clampCamera();
    }
    this.sanitizeView('update');
    this.updateHover();
    if (this.tooltipTimer > 0) {
      this.tooltipTimer = Math.max(0, this.tooltipTimer - dt);
    }
    if (this.graphicsStatusTimer > 0) {
      this.graphicsStatusTimer = Math.max(0, this.graphicsStatusTimer - dt);
      if (this.graphicsStatusTimer <= 0) this.graphicsStatusMessage = '';
    }
  }

  handleKeyboard(input, dt = 0) {
    if (input.wasPressedCode('KeyQ')) {
      this.mode = 'tile';
      this.tileTool = 'paint';
    }
    if (input.wasPressedCode('KeyE')) {
      this.mode = 'tile';
      this.tileTool = 'erase';
    }
    if (input.wasPressedCode('KeyM')) {
      this.mode = 'tile';
      this.tileTool = 'move';
    }
    if (input.wasPressedCode('KeyT')) this.mode = 'enemy';
    if (input.wasPressedCode('KeyR')) this.mode = 'prefab';
    if (input.wasPressedCode('KeyG')) this.mode = 'shape';

    for (let i = 1; i <= 9; i += 1) {
      if (input.wasPressedCode(`Digit${i}`)) {
        const type = DEFAULT_TILE_TYPES[i - 1];
        if (type) {
          this.setTileType(type);
          this.mode = 'tile';
          this.tileTool = 'paint';
        }
      }
    }

    if (input.wasPressedCode('KeyS')) {
      this.saveToFile();
    }
    if (input.wasPressedCode('KeyL')) {
      this.openFileDialog();
    }
    if (input.wasPressedCode('KeyP')) {
      startPlaytestTransition(this.game);
    }

    if (input.wasPressedCode('Escape')) {
      stopPlaytestTransition(this.game);
    }

    if ((input.isDownCode('ControlLeft') || input.isDownCode('ControlRight')) && input.wasPressedCode('KeyZ')) {
      this.undo();
    }
    if ((input.isDownCode('ControlLeft') || input.isDownCode('ControlRight')) && input.wasPressedCode('KeyY')) {
      this.redo();
    }

    if (input.wasPressedCode('Delete') || input.wasPressedCode('Backspace')) {
      if (this.getActivePanelTab() === 'graphics' && this.selectedDecalId) {
        this.deleteSelectedDecal();
      }
    }

    const panSpeed = 320 * dt * (1 / this.zoom);
    if (!input.isShiftDown()) {
      if (input.isDownCode('ArrowLeft')) this.camera.x -= panSpeed;
      if (input.isDownCode('ArrowRight')) this.camera.x += panSpeed;
      if (input.isDownCode('ArrowUp')) this.camera.y -= panSpeed;
      if (input.isDownCode('ArrowDown')) this.camera.y += panSpeed;
      this.clampCamera();
    } else {
      const { width, height } = this.getViewportSize();
      if (input.isDownCode('ArrowUp')) this.adjustZoom(0.8, width / 2, height / 2);
      if (input.isDownCode('ArrowDown')) this.adjustZoom(-0.8, width / 2, height / 2);
    }
  }

  getActivePanelTab() {
    return this.panelTabs[this.panelTabIndex] || 'file';
  }

  setPanelTab(tabId) {
    const index = this.panelTabs.indexOf(tabId);
    if (index === -1) return;
    this.panelTabIndex = index;
    if (this.drawer) this.drawer.rootOpen = false;
    const drawerIndex = this.drawer.tabs.indexOf(tabId);
    if (drawerIndex >= 0) {
      this.drawer.tabIndex = drawerIndex;
      if (this.activeViewportMode !== 'desktop') {
        this.drawer.open = true;
      }
    }
    if (tabId === 'npcs') {
      this.enemyCategory = this.enemyCategory === 'boss' ? 'boss' : 'standard';
    }
    if (tabId === 'midi') {
      this.mode = 'midi';
    }
  }

  cyclePanelTab(direction) {
    const current = this.getActivePanelTab();
    const currentIndex = Math.max(0, this.panelTabs.indexOf(current));
    const nextIndex = (currentIndex + direction + this.panelTabs.length) % this.panelTabs.length;
    const nextTab = this.panelTabs[nextIndex];
    this.setPanelTab(nextTab);
    const drawerIndex = this.drawer.tabs.indexOf(nextTab);
    if (drawerIndex >= 0) {
      this.drawer.tabIndex = drawerIndex;
    }
  }

  closeFileMenu() {
    this.setPanelTab('toolbox');
    if (this.activeViewportMode !== 'desktop') {
      this.drawer.open = false;
    }
  }

  resetToFileMenu() {
    this.setPanelTab('file');
    if (this.activeViewportMode !== 'desktop') {
      this.drawer.open = false;
    }
    this.controllerMenu.resetFocus();
  }

  exitToMainMenu() {
    this.game.exitEditorToMainMenu('level');
  }

  getLevelFileMenuItems({ includePlaytest = false, includeFooter = false } = {}) {
    return buildSharedEditorFileMenu({
      labels: {
        new: 'New',
        open: 'Open',
        export: 'Export',
        import: 'Import'
      },
      tooltips: {
        new: 'Create a new level',
        save: 'Save level to browser storage',
        'save-as': 'Save level with a new name',
        open: 'Open level from browser storage',
        export: 'Export world JSON',
        import: 'Import world JSON'
      },
      actions: {
        new: () => this.newLevelDocument(),
        save: () => this.saveLevelToStorage(),
        'save-as': () => this.saveLevelToStorage({ forceSaveAs: true }),
        open: () => this.loadLevelFromStorage(),
        export: () => this.saveToFile(),
        import: () => this.openFileDialog()
      },
      extras: [
        ...(includePlaytest ? [{
          id: 'playtest',
          label: 'Playtest',
          tooltip: 'Start playtest from spawn',
          onClick: () => this.game.exitEditor({ playtest: true })
        }] : []),
        ...(!includeFooter ? [{
          id: 'exit-main',
          label: 'Exit',
          tooltip: 'Exit editor to title',
          onClick: () => this.exitToMainMenu()
        }] : [])
      ],
      includeFooter,
      footer: {
        onClose: () => this.closeDrawer(),
        onExit: () => this.exitToMainMenu()
      }
    }).map((entry) => {
      const handler = entry.onClick || entry.action || null;
      return {
        ...entry,
        onClick: handler,
        disabled: Boolean(entry.disabled) || (!entry.divider && !entry.separator && typeof handler !== 'function')
      };
    });
  }

  getLevelEditMenuItems() {
    const hasSelection = Boolean(this.getLevelEditSelection());
    const hasClipboard = Boolean(this.levelClipboard?.value);
    const clipboardLabel = this.levelClipboard?.type === 'decal'
      ? 'Paste Decal'
      : this.levelClipboard?.type === 'trigger'
      ? 'Paste Trigger'
      : 'Paste';
    return [
      {
        id: 'undo',
        label: 'Undo',
        tooltip: 'Undo last change',
        onClick: () => this.undo()
      },
      {
        id: 'redo',
        label: 'Redo',
        tooltip: 'Redo last change',
        onClick: () => this.redo()
      },
      {
        id: 'copy',
        label: 'Copy',
        disabled: !hasSelection,
        tooltip: 'Copy selected decal or trigger',
        onClick: () => this.copyLevelEditSelection()
      },
      {
        id: 'cut',
        label: 'Cut',
        disabled: !hasSelection,
        tooltip: 'Cut selected decal or trigger',
        onClick: () => this.cutLevelEditSelection()
      },
      {
        id: 'paste',
        label: clipboardLabel,
        disabled: !hasClipboard,
        tooltip: 'Paste copied decal or trigger',
        onClick: () => this.pasteLevelEditSelection()
      },
      {
        id: 'delete',
        label: 'Delete',
        disabled: !hasSelection,
        tooltip: this.getLevelEditDeleteTooltip(),
        onClick: () => this.deleteLevelEditSelection()
      }
    ];
  }

  getLevelEditDeleteTooltip() {
    if (this.getActivePanelTab() === 'graphics' && this.selectedDecalId) return 'Delete selected decal';
    if (this.selectedTriggerId) return 'Delete selected trigger';
    return 'Select a decal or trigger to delete';
  }

  getLevelEditSelection() {
    if (this.getActivePanelTab() === 'graphics' && this.selectedDecalId) {
      const decal = this.getSelectedDecal();
      if (decal) return { type: 'decal', value: decal };
    }
    if (this.selectedTriggerId) {
      const trigger = this.getSelectedTrigger();
      if (trigger) return { type: 'trigger', value: trigger };
    }
    return null;
  }

  copyLevelEditSelection() {
    const selection = this.getLevelEditSelection();
    if (!selection) {
      this.setGraphicsStatus('Select a decal or trigger first');
      return false;
    }
    this.levelClipboard = {
      type: selection.type,
      value: JSON.parse(JSON.stringify(selection.value))
    };
    this.setGraphicsStatus(selection.type === 'decal' ? 'Decal copied' : 'Trigger copied');
    return true;
  }

  cutLevelEditSelection() {
    if (!this.copyLevelEditSelection()) return;
    this.deleteLevelEditSelection();
  }

  pasteLevelEditSelection() {
    if (!this.levelClipboard?.value) {
      this.setGraphicsStatus('Nothing to paste');
      return;
    }
    const copy = JSON.parse(JSON.stringify(this.levelClipboard.value));
    if (this.levelClipboard.type === 'decal') {
      const decals = this.ensureDecals();
      copy.id = `decal-${Date.now()}-${Math.floor(Math.random() * 9999)}`;
      copy.name = `${copy.name || 'Decal'} Copy`;
      copy.x = (Number.isFinite(copy.x) ? copy.x : 0) + 16;
      copy.y = (Number.isFinite(copy.y) ? copy.y : 0) + 16;
      decals.push(copy);
      this.selectedDecalId = copy.id;
      this.setPanelTab('graphics');
      this.persistAutosave();
      this.setGraphicsStatus('Decal pasted');
      return;
    }
    if (this.levelClipboard.type === 'trigger') {
      const triggers = this.ensureTriggers();
      copy.id = `trigger-${Date.now()}-${Math.floor(Math.random() * 9999)}`;
      const [x = 0, y = 0, w = 1, h = 1] = copy.rect || [];
      copy.rect = [x + 1, y + 1, Math.max(1, w), Math.max(1, h)];
      this.normalizeTrigger(copy);
      triggers.push(copy);
      this.selectedTriggerId = copy.id;
      this.triggerEditorOpen = true;
      this.triggerEditorView = 'main';
      this.triggerActionDraft = null;
      this.triggerEditingActionId = null;
      this.triggerEditorScroll = 0;
      this.setPanelTab('triggers');
      this.mode = 'trigger';
      this.focusCameraOnTrigger(copy);
      this.persistAutosave();
      this.setGraphicsStatus('Trigger pasted');
    }
  }

  deleteLevelEditSelection() {
    if (this.getActivePanelTab() === 'graphics' && this.selectedDecalId) {
      this.deleteSelectedDecal();
      return;
    }
    if (this.selectedTriggerId) {
      this.deleteSelectedTrigger();
    }
  }

  getPanelConfig(tabId, { includeExtras = false } = {}) {
    const tileToolButtons = [
      { id: 'paint', label: 'Paint', tooltip: 'Paint tiles. (Q)' },
      { id: 'erase', label: 'Erase', tooltip: 'Erase tiles. (E)' },
      { id: 'move', label: 'Move', tooltip: 'Move items or pan. (M)' }
    ];
    const spawnTile = DEFAULT_TILE_TYPES.find((tile) => tile.special === 'spawn');
    let items = [];
    let columns = 1;
    const enemySource = this.enemyCategory === 'boss' ? BOSS_ENEMY_TYPES : [...STANDARD_ENEMY_TYPES, ...getCustomActorEnemyTypes()];

    if (tabId === 'playtest') {
      items = [{
        id: 'playtest',
        label: 'Playtest',
        tooltip: 'Start playtest from spawn',
        onClick: () => this.game.exitEditor({ playtest: true })
      }];
    } else if (tabId === 'file') {
      items = this.getLevelFileMenuItems();
      columns = 1;
    } else if (tabId === 'edit') {
      items = this.getLevelEditMenuItems();
      columns = 1;
    } else if (tabId === 'view') {
      items = [
        {
          id: 'zoom-in',
          label: 'Zoom In',
          tooltip: 'Increase editor zoom',
          onClick: () => this.setZoom(this.zoom * 1.15)
        },
        {
          id: 'zoom-out',
          label: 'Zoom Out',
          tooltip: 'Decrease editor zoom',
          onClick: () => this.setZoom(this.zoom / 1.15)
        },
        {
          id: 'zoom-reset',
          label: 'Reset Zoom',
          tooltip: 'Reset editor zoom to 100%',
          onClick: () => this.setZoom(1)
        }
      ];
      columns = 2;
    } else if (tabId === 'level-settings') {
      items = [
        { id: 'level-radio', label: `Radio: ${this.game.world.radioEnabled !== false ? 'On' : 'Off'}`, onClick: () => {this.game.world.radioEnabled = this.game.world.radioEnabled === false;this.game.world.data.radioEnabled = this.game.world.radioEnabled;this.persistAutosave();} },
            { id: 'resize-level', label: 'Resize Level', tooltip: 'Resize level canvas', onClick: () => this.resizeLevelDocument() },
        { id: 'crop-level', label: 'Crop Level', tooltip: 'Crop level to smallest bounds containing placed content', onClick: () => this.cropLevelToContent() },
        ...(spawnTile
          ? [{
            id: 'spawn-point',
            label: 'Spawn Point',
            tooltip: 'Place the player spawn point',
            onClick: () => {
              this.setTileType(spawnTile);
              this.mode = 'tile';
              this.tileTool = 'paint';
            }
          }]
          : []),
        {
          id: 'start-everything',
          label: `Start with everything: ${this.startWithEverything ? 'ON' : 'OFF'}`,
          tooltip: 'Toggle playtest loadout',
          onClick: () => {
            this.startWithEverything = !this.startWithEverything;
          }
        },
        {
          id: 'random-level',
          label: 'Random Level',
          tooltip: 'Create a random level layout',
          onClick: () => this.promptRandomLevel()
        },
        {
          id: 'midi',
          label: 'MIDI',
          tooltip: 'Open the level MIDI editor',
          onClick: () => this.setPanelTab('midi')
        }
      ];
      columns = 2;
    } else if (tabId === 'tiles') {
      items = DEFAULT_TILE_TYPES.map((tile) => ({
        id: tile.id,
        label: tile.char ? `${tile.label} [${tile.char}]` : tile.label,
        tile,
        tooltip: `Tile: ${tile.label}`,
        onClick: () => {
          this.setTileType(tile);
        }
      }));
    } else if (tabId === 'triggers') {
      const triggers = this.ensureTriggers();
      items = [
        {
          id: 'trigger-draw',
          label: 'Draw Trigger Zone',
          tooltip: 'Draw a rectangle trigger zone',
          onClick: () => {
            this.mode = 'trigger';
          }
        },
        ...triggers.map((trigger, index) => ({
          id: trigger.id,
          label: `Trigger ${index + 1}`,
          tooltip: trigger.condition,
          onClick: () => {
            this.selectedTriggerId = trigger.id;
            this.triggerEditorOpen = true;
            this.mode = 'trigger';
            this.focusCameraOnTrigger(trigger);
          }
        }))
      ];
    } else if (tabId === 'npcs') {
      items = [
        { id: 'npc-sep-ambience', label: '──────── AMBIENCE ────────', tooltip: 'Ambient weather and spawners', separator: true },
        ...AMBIENT_ENEMY_TYPES.map((enemy) => ({
          id: `npc-${enemy.id}`,
          label: `${enemy.label} [${enemy.glyph}]`,
          enemy,
          tooltip: `Ambience: ${enemy.label}`,
          onClick: () => {
            this.enemyCategory = 'standard';
            this.setEnemyType(enemy);
            this.mode = 'enemy';
          }
        })),
        { id: 'npc-sep-standard', label: '──────── ENEMIES ────────', tooltip: 'Standard enemies', separator: true },
        ...STANDARD_ENEMY_TYPES.map((enemy) => ({
          id: `npc-${enemy.id}`,
          label: `${enemy.label} [${enemy.glyph}]`,
          enemy,
          tooltip: `Enemy: ${enemy.label}`,
          onClick: () => {
            this.enemyCategory = 'standard';
            this.setEnemyType(enemy);
            this.mode = 'enemy';
          }
        })),
        { id: 'npc-sep-boss', label: '──────── BOSSES ────────', tooltip: 'Boss enemies', separator: true },
        ...BOSS_ENEMY_TYPES.map((enemy) => ({
          id: `npc-${enemy.id}`,
          label: `${enemy.label} [${enemy.glyph}]`,
          enemy,
          tooltip: `Enemy: ${enemy.label}`,
          onClick: () => {
            this.enemyCategory = 'boss';
            this.setEnemyType(enemy);
            this.mode = 'enemy';
          }
        })),
        { id: 'npc-sep-custom', label: '──────── CUSTOM ────────', tooltip: 'Custom actor roots', separator: true },
        ...getCustomActorEnemyTypes().map((enemy) => ({
          id: `npc-${enemy.id}`,
          label: `${enemy.label} [${enemy.glyph}]`,
          enemy,
          tooltip: `Custom actor: ${enemy.label}`,
          onClick: () => {
            this.enemyCategory = 'standard';
            this.setEnemyType(enemy);
            this.mode = 'enemy';
          }
        }))
      ];
    } else if (tabId === 'powerups') {
      items = POWERUP_TYPES.map((powerup) => ({
        id: powerup.id,
        label: `${powerup.label} [${powerup.char.toUpperCase()}]`,
        tile: powerup,
        tooltip: `Powerup: ${powerup.label}`,
        onClick: () => {
          this.setTileType(powerup);
        }
      }));
      items.unshift({id:'item-place',label:'Place Item from File',onClick:()=>this.addMixTape()});
      columns = 2;
    } else if (tabId === 'prefabs') {
      items = PREFAB_TYPES.map((prefab) => ({
        id: prefab.id,
        label: prefab.label,
        prefab,
        tooltip: `Prefab: ${prefab.label}`,
        onClick: () => {
          this.setPrefabType(prefab);
          this.mode = 'prefab';
        }
      }));
    } else if (tabId === 'toolbox') {
      items = [
        ...tileToolButtons.map((tool) => ({
          id: `tile-${tool.id}`,
          label: `Tool: ${tool.label}`,
          tooltip: tool.tooltip,
          onClick: () => {
            this.mode = 'tile';
            this.tileTool = tool.id;
          }
        })),
        ...SHAPE_TOOLS.map((shape) => ({
        id: shape.id,
        label: shape.label,
        shape,
        tooltip: `Shape: ${shape.label}`,
        onClick: () => {
          this.setShapeTool(shape);
          this.mode = 'shape';
        }
      }))
      ];
      columns = 2;
    } else if (tabId === 'pixels') {
      items = [
        {
          id: 'tile-art-picker',
          label: 'Open Tile Art',
          tooltip: 'Open the supported tile list with Edit and Reset actions',
          onClick: () => this.openTileArtPicker()
        }
      ];
      columns = 1;
    } else if (tabId === 'music') {
      const tracks = this.musicTrackCache?.tracks?.length ? this.musicTrackCache.tracks : this.getMusicTracks();
      items = [
        {
          id: 'music-trigger',
          label: 'Music Trigger',
          tooltip: 'Paint a room trigger that plays MIDI',
          onClick: () => {
            this.mode = 'music';
            this.musicTool = 'trigger';
          }
        },
        {
          id: 'music-paint',
          label: 'Zone Paint',
          tooltip: 'Paint music zones',
          onClick: () => {
            this.mode = 'music';
            this.musicTool = 'paint';
          }
        },
        {
          id: 'music-erase',
          label: 'Zone Erase',
          tooltip: 'Erase music zones',
          onClick: () => {
            this.mode = 'music';
            this.musicTool = 'erase';
          }
        }
      ];
      items.push(...tracks.map((track) => ({
        id: `music-${track.id}`,
        label: track.name || track.label || track.id,
        track,
        tooltip: `Music: ${track.name || track.label || track.id}`,
        onClick: () => {
          this.musicTrack = track;
          this.mode = 'music';
          this.game.audio?.playSong?.(track.id);
        }
      })));
      columns = 2;
    } else if (tabId === 'graphics') {
      const decals = this.ensureDecals();
      const selected = decals.find((decal) => decal.id === this.selectedDecalId) || null;
      items = [
        {
          id: 'graphics-take-screenshot',
          label: 'Take Screenshot',
          tooltip: 'Copy current level view (without UI) to clipboard',
          onClick: () => { this.takeGraphicsScreenshot(); }
        },
        {id:'graphics-model',label:'Add 3D Model',onClick:()=>this.addModelScenery()},
        ...this.getScene3DMenuItems(),
        {id:'graphics-mix-tape',label:'Add Item',onClick:()=>this.addMixTape()},
        {id:'graphics-doodad',label:'Add 3D Doodad',onClick:()=>this.addModelScenery({doodad:true})},
        {
          id: 'graphics-apply-decal',
          label: 'Apply Decal (Upload)',
          tooltip: 'Upload an image file and apply as world decal',
          onClick: () => { this.openDecalUploadDialog(); }
        },
        {
          id: 'graphics-replace-decal',
          label: 'Replace Decal',
          hidden: !selected,
          tooltip: 'Replace image of selected decal',
          onClick: () => { this.replaceSelectedDecalImage(); }
        },
        {
          id: 'graphics-cycle-decal',
          label: `Selected: ${selected ? (selected.name || selected.id) : 'None'}`,
          tooltip: 'Cycle selected decal',
          onClick: () => {
            if (!decals.length) return;
            const ids = decals.map((decal) => decal.id);
            this.selectedDecalId = this.cycleOption(this.selectedDecalId || ids[0], ids, 1);
          }
        },
        {
          id: 'graphics-edit-decal',
          label: 'Edit Open In Pixel Studio',
          hidden: !selected,
          tooltip: 'Open selected decal in Pixel Studio for editing',
          onClick: () => { this.editSelectedDecal(); }
        },
        {
          id: 'graphics-fix-seams',
          label: 'Fix Seams',
          tooltip: 'Edit all visible decals as one canvas in Pixel Studio',
          onClick: () => { this.fixVisibleDecalSeams(); }
        },
        {
          id: 'graphics-reset-decal-orientation',
          label: 'Reset Transform',
          hidden: !selected,
          tooltip: 'Reset selected decal orientation',
          onClick: () => { this.resetSelectedDecalOrientation(); }
        },
        {
          id: 'graphics-decal-bring-forward',
          label: 'Bring Forward',
          hidden: !selected,
          tooltip: 'Move selected decal one layer up',
          onClick: () => { this.reorderSelectedDecal('forward'); }
        },
        {
          id: 'graphics-decal-bring-front',
          label: 'Bring to Front',
          hidden: !selected,
          tooltip: 'Move selected decal to top layer',
          onClick: () => { this.reorderSelectedDecal('front'); }
        },
        {
          id: 'graphics-decal-send-backward',
          label: 'Send Backward',
          hidden: !selected,
          tooltip: 'Move selected decal one layer down',
          onClick: () => { this.reorderSelectedDecal('backward'); }
        },
        {
          id: 'graphics-decal-send-back',
          label: 'Send to Back',
          hidden: !selected,
          tooltip: 'Move selected decal to bottom layer',
          onClick: () => { this.reorderSelectedDecal('back'); }
        },
        {
          id: 'graphics-delete-decal',
          label: 'Delete Decal',
          hidden: !selected,
          tooltip: 'Remove selected decal',
          onClick: () => { this.deleteSelectedDecal(); }
        }
      ].filter((item) => !item.hidden);
      columns = 1;
    } else if (tabId === 'midi') {
      const tracks = this.ensureMidiTracks();
      items = [
        {
          id: 'midi-add-track',
          label: 'Add Track',
          tooltip: 'Add a new MIDI track',
          onClick: () => this.addMidiTrack()
        },
        {
          id: 'midi-remove-track',
          label: 'Remove Track',
          tooltip: 'Remove selected track',
          onClick: () => this.removeMidiTrack()
        }
      ];
      items.push(...MIDI_NOTE_LENGTHS.map((length) => ({
        id: `midi-length-${length.id}`,
        label: `Note: ${length.label}`,
        tooltip: `Set ${length.label} note length`,
        onClick: () => {
          this.midiNoteLength = length.length;
        }
      })));
      items.push(...tracks.map((track, index) => ({
        id: `midi-track-${track.id}`,
        label: track.name || `Track ${index + 1}`,
        trackIndex: index,
        tooltip: `Edit ${track.name || `Track ${index + 1}`}`,
        onClick: () => {
          this.midiTrackIndex = index;
          this.mode = 'midi';
        }
      })));
      columns = 2;
    }

    if (includeExtras) {
      items.push(
        {
          id: 'save',
          label: 'Save',
          tooltip: 'Save level to browser storage',
          onClick: () => this.saveLevelToStorage()
        },
        {
          id: 'load',
          label: 'Open',
          tooltip: 'Open level from browser storage',
          onClick: () => this.loadLevelFromStorage()
        }
      );
    }

    return { items, columns };
  }

  navigatePanelMenu(input) {
    const activeTab = this.getActivePanelTab();
    const { items, columns } = this.getPanelConfig(activeTab, { includeExtras: this.activeViewportMode !== 'desktop' });
    if (items.length === 0) return false;
    if (!input.wasGamepadPressed('dpadUp')
      && !input.wasGamepadPressed('dpadDown')
      && !input.wasGamepadPressed('dpadLeft')
      && !input.wasGamepadPressed('dpadRight')) {
      return false;
    }
    const total = items.length;
    const index = Math.max(0, Math.min(this.panelMenuIndex[activeTab] ?? 0, total - 1));
    let nextIndex = index;
    if (input.wasGamepadPressed('dpadUp')) nextIndex -= columns;
    else if (input.wasGamepadPressed('dpadDown')) nextIndex += columns;
    else if (input.wasGamepadPressed('dpadLeft')) nextIndex -= 1;
    else if (input.wasGamepadPressed('dpadRight')) nextIndex += 1;
    nextIndex = ((nextIndex % total) + total) % total;
    this.panelMenuIndex[activeTab] = nextIndex;
    const nextItem = items[nextIndex];
    if (this.panelScrollView) {
      const { contentHeight, buttonHeight, buttonGap, columns, padding } = this.panelScrollView;
      const row = Math.floor(nextIndex / columns);
      const itemTop = padding + row * (buttonHeight + buttonGap);
      const itemBottom = itemTop + buttonHeight;
      let scrollY = this.panelScroll[activeTab] || 0;
      if (itemTop < scrollY) {
        scrollY = itemTop;
      } else if (itemBottom > scrollY + contentHeight - padding) {
        scrollY = itemBottom - (contentHeight - padding);
      }
      this.panelScroll[activeTab] = clamp(scrollY, 0, this.panelScrollMax[activeTab] || 0);
    }
    if (nextItem.tooltip && this.activeViewportMode === 'desktop') {
      this.activeTooltip = nextItem.tooltip;
      this.tooltipTimer = 2;
    }
    return true;
  }

  activatePanelSelection() {
    const activeTab = this.getActivePanelTab();
    const { items } = this.getPanelConfig(activeTab, { includeExtras: this.activeViewportMode !== 'desktop' });
    if (items.length === 0) return false;
    const index = Math.max(0, Math.min(this.panelMenuIndex[activeTab] ?? 0, items.length - 1));
    const nextItem = items[index];
    if (!nextItem) return false;
    if (typeof nextItem.onClick === 'function') nextItem.onClick();
    if (nextItem.tooltip && this.activeViewportMode === 'desktop') {
      this.activeTooltip = nextItem.tooltip;
      this.tooltipTimer = 2;
    }
    return true;
  }

  handleGamepad(input, dt) {
    const normalized = this.inputActionNormalizer.updateGamepad(input, dt, {
      semanticBindings: EDITOR_GAMEPAD_BINDINGS,
      includePanIntent: true,
      includeZoomIntent: true
    });
    const { connected, axes, actions: semanticActions, pressed, down } = normalized;
    const hasSemanticAction = (type) => semanticActions.some((entry) => entry.type === type);

    if (!connected) {
      if (this.dragging && this.dragSource === 'gamepad') {
        this.endStroke();
      }
      if (this.controllerMenu.active) this.controllerMenu.closeToSurface();
      this.gamepadCursor.active = false;
      return;
    }

    const dialogOpen = this.randomLevelDialog.open;
    if (!dialogOpen) {
      this.controllerMenu.setMenus(this.buildControllerMenus(), {
        siblingOrder: LEVEL_CONTROLLER_ROOTS
      });
      this.controllerMenu.ensureInitialFocus();
      if (this.controllerMenu.handleActions(semanticActions, axes, dt, this)) {
        return;
      }
    }

    if (!this.gamepadCursor.active) {
      const { width, height } = this.getViewportSize();
      const centerX = width / 2;
      const centerY = height / 2;
      const worldCenter = this.screenToWorld(centerX, centerY);
      this.gamepadCursor = { x: worldCenter.x, y: worldCenter.y, active: true };
      this.lastPointer = { x: centerX, y: centerY };
    }

    const tileSize = this.game.world.tileSize;
    const moveSpeed = 420 * dt * (1 / this.zoom);
    const panSpeed = 320 * dt * (1 / this.zoom);
    const deadzone = 0.18;
    const stickX = Math.abs(axes.leftX) > deadzone ? axes.leftX : 0;
    const stickY = Math.abs(axes.leftY) > deadzone ? axes.leftY : 0;
    const lookX = Math.abs(axes.rightX) > deadzone ? axes.rightX : 0;
    const lookY = Math.abs(axes.rightY) > deadzone ? axes.rightY : 0;
    if (dialogOpen) {
      this.randomLevelSliderRepeat = Math.max(0, this.randomLevelSliderRepeat - dt);
      this.randomLevelFocusRepeat = Math.max(0, this.randomLevelFocusRepeat - dt);
      if (!this.randomLevelDialog.focus) {
        this.randomLevelDialog.focus = 'width';
      }
      const focusOrder = ['width', 'height', 'cancel', 'ok'];
      const moveFocus = (dir) => {
        const currentIndex = Math.max(0, focusOrder.indexOf(this.randomLevelDialog.focus));
        const nextIndex = clamp(currentIndex + dir, 0, focusOrder.length - 1);
        this.randomLevelDialog.focus = focusOrder[nextIndex];
        this.randomLevelSlider.active = ['width', 'height'].includes(this.randomLevelDialog.focus)
          ? this.randomLevelDialog.focus
          : null;
      };
      if (hasSemanticAction(EDITOR_INPUT_ACTIONS.NAV_UP) || (stickY < -0.5 && this.randomLevelFocusRepeat <= 0)) {
        moveFocus(-1);
        this.randomLevelFocusRepeat = 0.18;
      }
      if (hasSemanticAction(EDITOR_INPUT_ACTIONS.NAV_DOWN) || (stickY > 0.5 && this.randomLevelFocusRepeat <= 0)) {
        moveFocus(1);
        this.randomLevelFocusRepeat = 0.18;
      }
      if (['cancel', 'ok'].includes(this.randomLevelDialog.focus)) {
        if (hasSemanticAction(EDITOR_INPUT_ACTIONS.NAV_LEFT) || hasSemanticAction(EDITOR_INPUT_ACTIONS.NAV_RIGHT)) {
          this.randomLevelDialog.focus = this.randomLevelDialog.focus === 'cancel' ? 'ok' : 'cancel';
        }
      }
      if (!this.randomLevelSlider.active && ['width', 'height'].includes(this.randomLevelDialog.focus)) {
        this.randomLevelSlider.active = this.randomLevelDialog.focus;
      }
      if (this.randomLevelSlider.active) {
        if (hasSemanticAction(EDITOR_INPUT_ACTIONS.NAV_LEFT)) {
          this.adjustRandomLevelSlider(this.randomLevelSlider.active, -1);
        }
        if (hasSemanticAction(EDITOR_INPUT_ACTIONS.NAV_RIGHT)) {
          this.adjustRandomLevelSlider(this.randomLevelSlider.active, 1);
        }
        const sliderInput = stickX;
        if (Math.abs(sliderInput) > 0.3 && this.randomLevelSliderRepeat <= 0) {
          const magnitude = Math.abs(sliderInput);
          const step = magnitude > 0.75 ? 6 : 3;
          this.adjustRandomLevelSlider(this.randomLevelSlider.active, Math.sign(sliderInput) * step);
          this.randomLevelSliderRepeat = 0.05;
        }
      }
    }

    const moveX = dialogOpen ? 0 : stickX;
    const moveY = dialogOpen ? 0 : stickY;

    this.gamepadCursor.x += moveX * moveSpeed;
    this.gamepadCursor.y += moveY * moveSpeed;

    const navInput = {
      wasGamepadPressed: (action) => {
        if (action === 'dpadUp') return hasSemanticAction(EDITOR_INPUT_ACTIONS.NAV_UP);
        if (action === 'dpadDown') return hasSemanticAction(EDITOR_INPUT_ACTIONS.NAV_DOWN);
        if (action === 'dpadLeft') return hasSemanticAction(EDITOR_INPUT_ACTIONS.NAV_LEFT);
        if (action === 'dpadRight') return hasSemanticAction(EDITOR_INPUT_ACTIONS.NAV_RIGHT);
        return false;
      }
    };

    if (moveX === 0 && moveY === 0) {
      if (this.navigatePanelMenu(navInput)) {
        this.panelMenuFocused = true;
      }
    } else {
      this.panelMenuFocused = false;
    }

    if (lookX !== 0 || lookY !== 0) {
      const deltaX = lookX * panSpeed;
      const deltaY = lookY * panSpeed;
      this.camera.x += deltaX;
      this.camera.y += deltaY;
      this.gamepadCursor.x += deltaX;
      this.gamepadCursor.y += deltaY;
      this.clampCamera();
    }

    const zoomDelta = (axes.rightTrigger - axes.leftTrigger) * dt * 1.4;
    if (Math.abs(zoomDelta) > 0.0001) {
      this.setZoom(this.zoom + zoomDelta, this.lastPointer.x, this.lastPointer.y);
    }

    const maxWorldX = this.game.world.width * tileSize - 1;
    const maxWorldY = this.game.world.height * tileSize - 1;
    this.gamepadCursor.x = clamp(this.gamepadCursor.x, 0, maxWorldX);
    this.gamepadCursor.y = clamp(this.gamepadCursor.y, 0, maxWorldY);

    this.keepCursorInView();
    const screenPos = this.worldToScreen(this.gamepadCursor.x, this.gamepadCursor.y);
    this.lastPointer = { x: screenPos.x, y: screenPos.y };

    if (hasSemanticAction(EDITOR_INPUT_ACTIONS.FOCUS_TOGGLE)) {
      this.panelMenuFocused = !this.panelMenuFocused;
    }
    if (hasSemanticAction(EDITOR_INPUT_ACTIONS.PANEL_PREV)) {
      this.cyclePanelTab(-1);
    }
    if (hasSemanticAction(EDITOR_INPUT_ACTIONS.PANEL_NEXT)) {
      this.cyclePanelTab(1);
    }

    if (dialogOpen && this.randomLevelDialog.justOpened) {
      this.randomLevelDialog.justOpened = false;
    } else if (dialogOpen && hasSemanticAction(EDITOR_INPUT_ACTIONS.CONFIRM)) {
      if (this.randomLevelDialog.focus === 'cancel') {
        this.cancelRandomLevel();
      } else {
        this.confirmRandomLevel();
      }
      return;
    } else if (dialogOpen && hasSemanticAction(EDITOR_INPUT_ACTIONS.CANCEL)) {
      this.cancelRandomLevel();
      return;
    }

    if (hasSemanticAction(EDITOR_INPUT_ACTIONS.UNDO)) {
      this.undo();
    }
    if (hasSemanticAction(EDITOR_INPUT_ACTIONS.REDO)) {
      this.redo();
    }
    if (hasSemanticAction(EDITOR_INPUT_ACTIONS.TOOL_OPTIONS)) {
      this.setPanelTab('toolbox');
      this.panelMenuFocused = true;
      return;
    }
    if (hasSemanticAction(EDITOR_INPUT_ACTIONS.MENU)) {
      this.startPlaytestFromCursor();
      return;
    }
    if (hasSemanticAction(EDITOR_INPUT_ACTIONS.CANCEL)) {
      stopPlaytestTransition(this.game);
      return;
    }

    const primaryDown = Boolean(down.jump);
    const secondaryDown = Boolean(down.rev);
    const pressPrimary = hasSemanticAction(EDITOR_INPUT_ACTIONS.CONFIRM);
    const pressSecondary = hasSemanticAction(EDITOR_INPUT_ACTIONS.SECONDARY);

    if (pressPrimary || pressSecondary) {
      if (this.panelMenuFocused && pressPrimary && this.activatePanelSelection()) {
        return;
      }
      if (this.handleUIClick(this.lastPointer.x, this.lastPointer.y)) {
        return;
      }
      if (this.isPointInBounds(this.lastPointer.x, this.lastPointer.y, this.playButtonBounds)) {
        startPlaytestTransition(this.game);
        return;
      }
    }

    if ((pressPrimary || pressSecondary)
      && (!this.dragging || this.dragSource === 'gamepad')
      && !['pixel', 'music', 'midi'].includes(this.mode)) {
      this.dragButton = pressSecondary ? 2 : 0;
      const { tileX, tileY } = this.screenToTile(this.lastPointer.x, this.lastPointer.y);
      const dragMode = pressSecondary
        ? (this.mode === 'enemy' ? 'enemy' : 'erase')
        : this.resolveDragMode(this.mode);
      this.beginStroke(dragMode, tileX, tileY, 'gamepad');
    }

    if (this.dragging && this.dragSource === 'gamepad') {
      if (primaryDown || secondaryDown) {
        const { tileX, tileY } = this.screenToTile(this.lastPointer.x, this.lastPointer.y);
        if (this.dragMode === 'paint' || this.dragMode === 'erase') {
          this.applyPaint(tileX, tileY, this.dragMode);
        }
        if (this.dragMode === 'enemy') {
          const paintMode = this.dragButton === 2 ? 'erase' : 'paint';
          this.applyEnemy(tileX, tileY, paintMode);
        }
        if (this.dragMode === 'move') {
          this.moveTarget = { x: tileX, y: tileY };
        }
        if (this.dragMode === 'shape' || this.dragMode === 'prefab') {
          this.dragTarget = { x: tileX, y: tileY };
        }
      } else {
        this.endStroke();
      }
    }
  }

  buildControllerMenus() {
    const action = (id, label, onSelect, options = {}) => ({ id, label, onSelect, ...options });
    const rootItem = (id, label, submenu = getLevelPanelTabForRootId(id), panelTab = submenu) => ({
      id,
      label,
      submenu,
      onEnter: () => {
        this.setPanelTab(panelTab);
        this.panelMenuFocused = true;
      }
    });
    const surfaceAction = (id, label, onSelect, options = {}) => action(id, label, () => {
      onSelect();
      this.panelMenuFocused = false;
    }, options);
    const panelItems = (tabId, { limit = 28 } = {}) => (
      this.getPanelConfig(tabId).items
        .filter((item) => item && !item.hidden)
        .slice(0, limit)
        .map((item) => (
          item.divider || item.separator
            ? { ...item }
            : (() => {
              const handler = item.onClick || item.action || null;
              return action(item.id, item.label, handler, {
                disabled: Boolean(item.disabled) || typeof handler !== 'function',
                tile: item.tile,
                prefab: item.prefab,
                enemy: item.enemy,
                track: item.track,
                trackIndex: item.trackIndex
              });
            })()
        ))
    );
    return {
      root: {
        id: 'root',
        title: 'Level Editor',
        items: LEVEL_CONTROLLER_ROOT_ENTRIES.map((entry) => {
          const panelTab = getLevelPanelTabForRootId(entry.id);
          return rootItem(entry.id, entry.label, panelTab, panelTab);
        })
      },
      edit: {
        id: 'edit',
        title: 'Edit',
        items: this.getLevelEditMenuItems().map((item) => action(item.id, item.label, item.onClick, {
          disabled: Boolean(item.disabled)
        }))
      },
      view: {
        id: 'view',
        title: 'View',
        items: [
          action('zoom-in', 'Zoom In', () => this.setZoom(this.zoom * 1.15)),
          action('zoom-out', 'Zoom Out', () => this.setZoom(this.zoom / 1.15)),
          action('zoom-reset', 'Reset Zoom', () => this.setZoom(1)),
          action('playtest', 'Start Playtest', () => this.game.exitEditor({ playtest: true }))
        ]
      },
      toolbox: {
        id: 'toolbox',
        title: 'Toolbox',
        items: [
          surfaceAction('tile-mode', 'Tile Mode', () => { this.mode = 'tile'; this.tileTool = 'paint'; }),
          surfaceAction('enemy-mode', 'Actor Mode', () => { this.mode = 'enemy'; }),
          surfaceAction('prefab-mode', 'Structure Mode', () => { this.mode = 'prefab'; }),
          surfaceAction('shape-mode', 'Shape Mode', () => { this.mode = 'shape'; }),
          surfaceAction('erase', 'Eraser', () => { this.mode = 'tile'; this.tileTool = 'erase'; })
        ]
      },
      tiles: {
        id: 'tiles',
        title: 'Tiles',
        items: [
          surfaceAction('tile-paint', 'Paint Selected Tile', () => {
            this.mode = 'tile';
            this.tileTool = 'paint';
          }),
          ...DEFAULT_TILE_TYPES.slice(0, 28).map((tile) => surfaceAction(tile.id, tile.label, () => {
            this.mode = 'tile';
            this.tileTool = 'paint';
            this.tileType = tile;
          }, { tile }))
        ]
      },
      npcs: {
        id: 'npcs',
        title: 'Actors / NPCs',
        items: [
          surfaceAction('enemy-mode', 'Actor Mode', () => { this.mode = 'enemy'; }),
          ...[...STANDARD_ENEMY_TYPES, ...getCustomActorEnemyTypes()].slice(0, 28).map((enemy) => surfaceAction(enemy.id, enemy.label, () => {
            this.mode = 'enemy';
            this.enemyType = enemy;
          }, { enemy }))
        ]
      },
      triggers: {
        id: 'triggers',
        title: 'Triggers',
        items: panelItems('triggers')
      },
      powerups: {
        id: 'powerups',
        title: 'Powerups',
        items: [
          surfaceAction('item-place', 'Place Item from File', () => this.addMixTape()),
          surfaceAction('powerup-place', 'Place Selected Powerup', () => { this.mode = 'tile'; }),
          ...POWERUP_TYPES.map((powerup) => surfaceAction(powerup.id, powerup.label, () => {
            this.mode = 'tile';
            this.tileType = powerup;
          }))
        ]
      },
      prefabs: {
        id: 'prefabs',
        title: 'Structures',
        items: [
          surfaceAction('prefab-mode', 'Structure Mode', () => { this.mode = 'prefab'; }),
          ...PREFAB_TYPES.map((prefab) => surfaceAction(prefab.id, prefab.label, () => { this.mode = 'prefab'; this.prefabType = prefab; }, { prefab }))
        ]
      },
      pixels: { id: 'pixels', title: 'Tile Art', items: [action('tile-art-picker', 'Open Tile Art', () => this.openTileArtPicker())] },
      graphics: { id: 'graphics', title: 'Graphics', items: panelItems('graphics') },
      'level-settings': { id: 'level-settings', title: 'Settings', items: panelItems('level-settings') },
      music: { id: 'music', title: 'Music', items: [...panelItems('music'), action('open-midi-composer', 'Open MIDI Composer', () => { this.mode = 'midi'; })] },
      playtest: { id: 'playtest', title: 'Playtest', items: [action('playtest', 'Start Playtest', () => this.game.exitEditor({ playtest: true }))] },
      file: {
        id: 'file',
        title: 'File',
        items: this.getLevelFileMenuItems().map((item) => (
          item.divider || item.separator
            ? { ...item }
            : action(item.id, item.label, item.onClick || item.action)
        ))
      },
      system: buildControllerSystemMenu({
        fileMenuId: 'file',
        toolsMenuId: 'toolbox',
        onExit: () => this.exitToMainMenu()
      }),
      'exit-confirm': buildControllerExitConfirmMenu({
        onExit: () => this.exitToMainMenu(),
        message: 'Exit Level Editor and return to the main menu.'
      }),
      help: buildControllerHelpMenu(['LS moves cursor', 'RS pans level'])
    };
  }

  keepCursorInView() {
    const margin = 80;
    const { width: viewW, height: viewH } = this.getViewportSize();
    const minX = this.camera.x + margin / this.zoom;
    const maxX = this.camera.x + viewW / this.zoom - margin / this.zoom;
    const minY = this.camera.y + margin / this.zoom;
    const maxY = this.camera.y + viewH / this.zoom - margin / this.zoom;
    if (this.gamepadCursor.x < minX) {
      this.camera.x = this.gamepadCursor.x - margin / this.zoom;
    } else if (this.gamepadCursor.x > maxX) {
      this.camera.x = this.gamepadCursor.x - viewW / this.zoom + margin / this.zoom;
    }
    if (this.gamepadCursor.y < minY) {
      this.camera.y = this.gamepadCursor.y - margin / this.zoom;
    } else if (this.gamepadCursor.y > maxY) {
      this.camera.y = this.gamepadCursor.y - viewH / this.zoom + margin / this.zoom;
    }
    this.clampCamera();
  }

  cycleMode(direction) {
    const modes = ['tile', 'enemy', 'prefab', 'shape', 'pixel', 'music', 'midi'];
    const currentIndex = Math.max(0, modes.indexOf(this.mode));
    const nextIndex = (currentIndex + direction + modes.length) % modes.length;
    this.mode = modes[nextIndex];
    if (this.mode === 'tile') {
      this.tileTool = 'paint';
    }
  }

  cycleTileTool() {
    if (this.mode !== 'tile') {
      this.mode = 'tile';
    }
    const tools = ['paint', 'erase', 'move'];
    const currentIndex = Math.max(0, tools.indexOf(this.tileTool));
    this.tileTool = tools[(currentIndex + 1) % tools.length];
  }

  cycleSelection(direction) {
    if (this.mode === 'tile') {
      const tiles = DEFAULT_TILE_TYPES;
      const index = Math.max(0, tiles.findIndex((tile) => tile.id === this.tileType.id));
      const next = tiles[(index + direction + tiles.length) % tiles.length];
      this.setTileType(next);
      this.tileTool = 'paint';
      return;
    }
    if (this.mode === 'enemy') {
      const enemyTypes = getEnemyTypes();
      const index = Math.max(0, enemyTypes.findIndex((enemy) => enemy.id === this.enemyType.id));
      const next = enemyTypes[(index + direction + enemyTypes.length) % enemyTypes.length];
      this.setEnemyType(next);
      return;
    }
    if (this.mode === 'prefab') {
      const index = Math.max(0, PREFAB_TYPES.findIndex((prefab) => prefab.id === this.prefabType.id));
      const next = PREFAB_TYPES[(index + direction + PREFAB_TYPES.length) % PREFAB_TYPES.length];
      this.setPrefabType(next);
      return;
    }
    if (this.mode === 'shape') {
      const index = Math.max(0, SHAPE_TOOLS.findIndex((shape) => shape.id === this.shapeTool.id));
      const next = SHAPE_TOOLS[(index + direction + SHAPE_TOOLS.length) % SHAPE_TOOLS.length];
      this.setShapeTool(next);
    }
  }

  resolveDragMode(mode, tileTool = this.tileTool) {
    if (mode === 'tile') {
      if (tileTool === 'move') return 'move';
      if (tileTool === 'erase') return 'erase';
      return 'paint';
    }
    if (mode === 'enemy') return 'enemy';
    if (mode === 'prefab') return 'prefab';
    if (mode === 'shape') return 'shape';
    return 'paint';
  }


  async promptForNewLevelName() {
    const fallback = this.currentDocumentRef?.name || 'new-level';
    const value = await openTextInputOverlay({
      title: 'New Level File',
      label: 'New level file name?',
      initialValue: fallback,
      inputType: 'text'
    });
    if (value == null) return null;
    const trimmed = value.trim();
    return trimmed || fallback;
  }

  async promptForLevelDimensions(initial = null) {
    const current = initial || this.newLevelSizeDraft || { width: this.game.world?.width || 64, height: this.game.world?.height || 36 };
    const hint = 'Enter size (e.g. 96x54) or room preset (1x1,2x1,3x1,4x1,1x2,1x3,1x4,2x2,3x3,4x4).';
    const value = await openTextInputOverlay({
      title: 'Set Level Size',
      label: `${hint}\nLevel size:`,
      initialValue: `${current.width}x${current.height}`,
      inputType: 'text'
    });
    if (value == null) return null;
    const raw = value.trim().toLowerCase();
    if (!raw) return null;
    const roomPreset = raw.match(/^(\d)\s*x\s*(\d)$/);
    if (roomPreset) {
      const rw = clamp(parseInt(roomPreset[1], 10), 1, 4);
      const rh = clamp(parseInt(roomPreset[2], 10), 1, 4);
      if ((rw <= 4 && rh === 1) || (rw === 1 && rh <= 4) || (rw === rh && rw >= 1 && rw <= 4)) {
        return {
          width: clamp(rw * ROOM_BASE_WIDTH, 24, 256),
          height: clamp(rh * ROOM_BASE_HEIGHT, 24, 256)
        };
      }
    }
    return this.parseLevelSize(raw);
  }

  async promptForTriggerText(initialValue = '') {
    const value = await openTextInputOverlay({
      title: 'Trigger Text',
      label: 'Text to display:',
      initialValue: String(initialValue || ''),
      inputType: 'text'
    });
    if (value == null) return null;
    return String(value);
  }

  async promptForTriggerColor(initialValue = '#ffffff', { title = 'Trigger Color', label = 'Color (hex or rgba):' } = {}) {
    const value = await openTextInputOverlay({
      title,
      label,
      initialValue: String(initialValue || ''),
      inputType: 'text'
    });
    if (value == null) return null;
    const trimmed = String(value).trim();
    return trimmed || String(initialValue || '#ffffff');
  }

  buildEmptyLevelData(width, height) {
    const w = clamp(Math.round(width), 24, 256);
    const h = clamp(Math.round(height), 24, 256);
    const tiles = Array.from({ length: h }, (_, y) => {
      const row = Array.from({ length: w }, (_, x) => {
        if (x === 0 || y === 0 || x === w - 1 || y === h - 1) return '#';
        return '.';
      }).join('');
      return row;
    });
    const spawn = { x: Math.floor(w / 2), y: Math.floor(h / 2) };
    return {
      schemaVersion: 1,
      itemScope: globalThis.crypto?.randomUUID?.() || `level-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      tileSize: this.game.world.tileSize || 32,
      width: w,
      height: h,
      spawn,
      tiles,
      regions: [],
      enemies: [],
      elevatorPaths: [],
      elevators: [],
      pixelArt: { tiles: {}, tileProperties: {} },
      musicZones: [],
      midiTracks: []
    };
  }

  resizeLevelDocument() {
    this.randomLevelDialog.mode = 'resize';
    this.randomLevelDialog.open = true;
    this.randomLevelDialog.justOpened = true;
    this.randomLevelDialog.focus = 'width';
    this.randomLevelSlider.active = 'width';
    this.randomLevelSliderRepeat = 0;
    this.randomLevelFocusRepeat = 0;
    this.randomLevelSize.width = this.game.world.width;
    this.randomLevelSize.height = this.game.world.height;
  }

  cropLevelToContent() {
    const source = this.game.buildWorldData();
    const width = source.width || this.game.world.width;
    const height = source.height || this.game.world.height;
    const tileSize = source.tileSize || this.game.world.tileSize || 32;
    let minX = width - 1;
    let minY = height - 1;
    let maxX = 0;
    let maxY = 0;
    let hasBounds = false;

    const includeTile = (x, y) => {
      if (!Number.isFinite(x) || !Number.isFinite(y)) return;
      const tx = clamp(Math.floor(x), 0, width - 1);
      const ty = clamp(Math.floor(y), 0, height - 1);
      if (!hasBounds) {
        minX = tx;
        maxX = tx;
        minY = ty;
        maxY = ty;
        hasBounds = true;
        return;
      }
      minX = Math.min(minX, tx);
      minY = Math.min(minY, ty);
      maxX = Math.max(maxX, tx);
      maxY = Math.max(maxY, ty);
    };
    const includeRect = (x, y, w = 1, h = 1) => {
      if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(w) || !Number.isFinite(h)) return;
      includeTile(x, y);
      includeTile(x + Math.max(1, w) - 1, y + Math.max(1, h) - 1);
    };

    (source.tiles || []).forEach((row, y) => {
      for (let x = 0; x < width; x += 1) {
        const tile = row?.[x] || '.';
        if (tile !== '.') includeTile(x, y);
      }
    });

    includeTile(source.spawn?.x ?? this.game.world.spawn?.x, source.spawn?.y ?? this.game.world.spawn?.y);
    (source.enemies || []).forEach((enemy) => includeTile(enemy.x, enemy.y));
    (source.elevatorPaths || []).forEach((path) => includeTile(path.x, path.y));
    (source.elevators || []).forEach((platform) => includeTile(platform.x, platform.y));
    (source.regions || []).forEach((region) => {
      const [x, y, w, h] = region?.rect || [];
      includeRect(x, y, w, h);
    });
    (source.musicZones || []).forEach((zone) => {
      const [x, y, w, h] = zone?.rect || [];
      includeRect(x, y, w, h);
    });
    (source.triggers || []).forEach((trigger) => {
      const [x, y, w, h] = trigger?.rect || [];
      includeRect(x, y, w, h);
    });
    (source.decals || []).forEach((decal) => {
      const x = Number.isFinite(decal?.x) ? decal.x : 0;
      const y = Number.isFinite(decal?.y) ? decal.y : 0;
      const w = Number.isFinite(decal?.w) ? decal.w : tileSize;
      const h = Number.isFinite(decal?.h) ? decal.h : tileSize;
      const minTileX = Math.floor(x / tileSize);
      const minTileY = Math.floor(y / tileSize);
      const maxTileX = Math.ceil((x + Math.max(1, w)) / tileSize) - 1;
      const maxTileY = Math.ceil((y + Math.max(1, h)) / tileSize) - 1;
      includeRect(minTileX, minTileY, maxTileX - minTileX + 1, maxTileY - minTileY + 1);
    });

    if (!hasBounds) {
      this.activeTooltip = 'Crop skipped: no content found';
      this.tooltipTimer = 2;
      return;
    }

    const nextW = maxX - minX + 1;
    const nextH = maxY - minY + 1;
    if (nextW === width && nextH === height && minX === 0 && minY === 0) {
      this.activeTooltip = 'Crop skipped: level already tight';
      this.tooltipTimer = 2;
      return;
    }

    const data = JSON.parse(JSON.stringify(source));
    data.width = nextW;
    data.height = nextH;
    data.tiles = Array.from({ length: nextH }, (_, row) => {
      const sourceRow = source.tiles[minY + row] || ''.padEnd(width, '.');
      return sourceRow.slice(minX, minX + nextW).padEnd(nextW, '.');
    });

    if (data.spawn) {
      data.spawn.x = clamp(data.spawn.x - minX, 0, nextW - 1);
      data.spawn.y = clamp(data.spawn.y - minY, 0, nextH - 1);
    }
    (data.enemies || []).forEach((enemy) => {
      enemy.x -= minX;
      enemy.y -= minY;
    });
    (data.elevatorPaths || []).forEach((path) => {
      path.x -= minX;
      path.y -= minY;
    });
    (data.elevators || []).forEach((platform) => {
      platform.x -= minX;
      platform.y -= minY;
    });
    const shiftRect = (entry) => {
      if (!Array.isArray(entry?.rect) || entry.rect.length < 4) return;
      entry.rect[0] -= minX;
      entry.rect[1] -= minY;
    };
    (data.regions || []).forEach(shiftRect);
    (data.musicZones || []).forEach(shiftRect);
    (data.triggers || []).forEach(shiftRect);
    (data.decals || []).forEach((decal) => {
      if (Number.isFinite(decal.x)) decal.x -= minX * tileSize;
      if (Number.isFinite(decal.y)) decal.y -= minY * tileSize;
    });

    this.game.applyWorldData(data);
    this.newLevelSizeDraft = { width: data.width, height: data.height };
    this.resetView();
    this.syncPreviewMinimap();
    this.persistAutosave();
    this.activeTooltip = `Cropped to ${data.width}×${data.height}`;
    this.tooltipTimer = 2;
  }

  async newLevelDocument() {
    this.randomLevelDialog.mode = 'new';
    this.randomLevelDialog.open = true;
    this.randomLevelDialog.justOpened = true;
    this.randomLevelDialog.focus = 'width';
    this.randomLevelSlider.active = 'width';
    this.randomLevelSliderRepeat = 0;
    this.randomLevelFocusRepeat = 0;
    this.randomLevelSize.width = this.newLevelSizeDraft.width;
    this.randomLevelSize.height = this.newLevelSizeDraft.height;
  }

  openFileDialog() {
    this.fileInput.click();
  }

  saveToFile() {
    const data = this.game.buildWorldData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'chainsaw-world.json';
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  ensurePixelArtStore() {
    return this.pixelAdapter.ensureStore();
  }

  getPixelArtData(tileChar) {
    const data = this.pixelAdapter.getPixelData(tileChar);
    ensurePixelPreviewFrame(data, this.pixelFrameIndex);
    return data;
  }

  getActivePixelFrame() {
    return this.pixelAdapter.getActivePixelFrame();
  }

  setPixelCell(cellX, cellY, color) {
    this.pixelAdapter.setPixelCell(cellX, cellY, color);
  }

  addPixelFrame() {
    this.pixelAdapter.addFrame();
  }

  removePixelFrame() {
    this.pixelAdapter.removeFrame();
  }

  cyclePixelFrame(direction) {
    this.pixelAdapter.cycleFrame(direction);
  }

  adjustPixelFps(delta) {
    this.pixelAdapter.adjustFps(delta);
  }

  openTileInPixelEditor(tile = this.tileType) {
    if (!tile?.char) return;
    this.pixelTarget = tile;
    this.mode = 'pixel';
    this.setGraphicsStatus(`Editing tile ${tile.label} [${tile.char}]`);
  }

  openTileArtPicker() {
    this.game?.enterPixelStudio?.({ returnState: 'editor', resetFocus: false, tilePicker: true });
  }

  revertTilePixelArt(tile = this.pixelTarget || this.tileType) {
    const tileChar = tile?.char;
    if (!tileChar) return;
    const store = this.ensurePixelArtStore();
    if (!store.tiles?.[tileChar]) {
      this.setGraphicsStatus(`Tile ${tile.label} already uses default art`);
      return;
    }
    delete store.tiles[tileChar];
    this.persistAutosave();
    this.setGraphicsStatus(`Reverted tile ${tile.label} [${tileChar}] to default art`);
  }


  ensureTriggers() {
    if (!this.game.world.triggers) {
      this.game.world.triggers = [];
    }
    this.game.world.triggers.forEach((trigger) => this.normalizeTrigger(trigger));
    return this.game.world.triggers;
  }

  addTriggerZone(rect) {
    const triggers = this.ensureTriggers();
    const trigger = {
      id: `trigger-${Date.now()}-${Math.floor(Math.random() * 9999)}`,
      rect,
      condition: TRIGGER_CONDITIONS[0],
      fireOnce: false,
      actions: []
    };
    triggers.push(trigger);
    this.selectedTriggerId = trigger.id;
    this.triggerEditorOpen = true;
    this.triggerEditorView = 'main';
    this.triggerActionDraft = null;
    this.triggerEditingActionId = null;
    this.triggerEditorScroll = 0;
    this.persistAutosave();
  }

  addMusicTriggerZone(rect) {
    const tracks = this.getMusicTracks();
    const trackId = this.musicTrack?.id || tracks[0]?.id || '';
    const triggers = this.ensureTriggers();
    const trigger = {
      id: `trigger-${Date.now()}-${Math.floor(Math.random() * 9999)}`,
      rect,
      condition: 'When player enters this room',
      musicTrigger: true,
      fireOnce: false,
      stopMusicOnLeave: false,
      stopAllMusicOnLeave: false,
      stopAllMusicOnEnter: false,
      actions: [{
        id: `action-${Date.now()}-${Math.floor(Math.random() * 9999)}`,
        type: 'play-midi',
        params: { trackId, fadeMs: 250, volume: 1, falloffRangeTiles: 0 }
      }]
    };
    triggers.push(trigger);
    this.selectedTriggerId = trigger.id;
    this.triggerEditorOpen = true;
    this.triggerEditorView = 'main';
    this.triggerActionDraft = null;
    this.triggerEditingActionId = null;
    this.triggerEditorScroll = 0;
    this.mode = 'trigger';
    this.setPanelTab('triggers');
    this.focusCameraOnTrigger(trigger);
    this.persistAutosave();
  }

  removeTriggerAt(tileX, tileY) {
    const triggers = this.ensureTriggers();
    const index = triggers.findIndex((trigger) => {
      const [x, y, w, h] = trigger.rect;
      return tileX >= x && tileX < x + w && tileY >= y && tileY < y + h;
    });
    if (index === -1) return false;
    const [removed] = triggers.splice(index, 1);
    if (removed?.id === this.selectedTriggerId) {
      this.selectedTriggerId = triggers[0]?.id || null;
      this.triggerEditorOpen = Boolean(this.selectedTriggerId);
      this.triggerEditorView = 'main';
      this.triggerActionDraft = null;
      this.triggerEditingActionId = null;
      this.triggerEditorScroll = 0;
    }
    this.persistAutosave();
    return true;
  }

  getSelectedTrigger() {
    if (!this.selectedTriggerId) return null;
    const triggers = this.ensureTriggers();
    const trigger = triggers.find((entry) => entry.id === this.selectedTriggerId) || null;
    if (trigger) this.normalizeTrigger(trigger);
    return trigger;
  }

  getTriggerAtTile(tileX, tileY) {
    const triggers = this.ensureTriggers();
    for (let index = triggers.length - 1; index >= 0; index -= 1) {
      const trigger = triggers[index];
      const [x, y, w, h] = trigger.rect || [0, 0, 0, 0];
      if (tileX >= x && tileX < x + w && tileY >= y && tileY < y + h) {
        return trigger;
      }
    }
    return null;
  }

  deleteSelectedTrigger() {
    const selected = this.getSelectedTrigger();
    if (!selected) return false;
    const triggers = this.ensureTriggers();
    const index = triggers.findIndex((entry) => entry.id === selected.id);
    if (index < 0) return false;
    triggers.splice(index, 1);
    this.selectedTriggerId = triggers[0]?.id || null;
    this.triggerEditorOpen = Boolean(this.selectedTriggerId);
    this.triggerEditorView = 'main';
    this.triggerActionDraft = null;
    this.triggerEditingActionId = null;
    this.triggerEditorScroll = 0;
    this.triggerMoveDrag = null;
    this.persistAutosave();
    return true;
  }

  createTriggerAction(typeId) {
    const base = {
      id: `action-${Date.now()}-${Math.floor(Math.random() * 9999)}`,
      type: typeId,
      params: {}
    };
    switch (typeId) {
      case 'load-level':
        base.params = { levelName: 'Level 1', spawnX: null, spawnY: null, useFade: true };
        break;
      case 'open-menu':
        base.params={menuRef:'',menuScreen:'world-map',variables:{}};break;
      case 'set-menu-variables':
        base.params={variables:{}};break;
      case 'start-shooter':base.params={targetShooter:'',cutsceneRef:''};break;
      case 'return-to-ship':base.params={};break;
      case 'start-race':
        base.params = { raceName: '', carSelection: 'player-chooses', carRef: null };
        break;
      case 'kill-enemy':
        base.params = { target: TRIGGER_ENEMY_TARGET_OPTIONS[0], tag: 'boss' };
        break;
      case 'spawn-enemy':
        base.params = { enemyType: STANDARD_ENEMY_TYPES[0]?.id || 'practice', offsetX: 0, offsetY: 0 };
        break;
      case 'spawn-companion':
        base.params = { offsetX: 0, offsetY: 0, assistEnabled: true };
        break;
      case 'set-companion-assist':
        base.params = { enabled: true };
        break;
      case 'heal-player':
        base.params = { amount: 2 };
        break;
      case 'heal-enemy':
        base.params = { target: TRIGGER_ENEMY_TARGET_OPTIONS[0], amount: 2 };
        break;
      case 'save-game':
        base.params = { slot: 1 };
        break;
      case 'add-item':
        base.params = { itemId: TRIGGER_ITEM_OPTIONS[0], quantity: 1 };
        break;
      case 'play-animation':
        base.params = { animationId: TRIGGER_ANIMATION_OPTIONS[0], target: 'zone' };
        break;
      case 'move-entity':
        base.params = { target: TRIGGER_TARGET_OPTIONS[0], dx: 0, dy: 0 };
        break;
      case 'lock-all-doors':
      case 'unlock-all-doors':
      case 'become-solid':
        base.params = {};
        break;
      case 'become-tile':
        base.params = { tileChar: '#' };
        break;
      case 'fade-in':
      case 'fade-out':
      case 'fade-out-music':
        base.params = { durationMs: 1000 };
        break;
      case 'fade-in-music':
        base.params = { musicId: MUSIC_TRACKS[0]?.id || 'ambient-rift', durationMs: 1000 };
        break;
      case 'play-cutscene': {
        const cutsceneId = this.getTriggerCutsceneOptions()[0] || '';
        base.params = { cutsceneId, pauseGameplay: true, skippable: true };
        break;
      }
      case 'play-midi': {
        const trackId = this.getTriggerMusicOptions()[0] || '';
        base.params = { trackId, fadeMs: 250, volume: 1, falloffRangeTiles: 0 };
        break;
      }
      case 'stop-midi':
        base.params = { trackId: '', fadeMs: 250 };
        break;
      case 'play-fx': {
        const fxId = this.getTriggerSfxOptions()[0] || '';
        base.params = { fxId, volume: 1, pitchCents: 0, falloffRangeTiles: 0 };
        break;
      }
      case 'stop-fx':
        base.params = { fxId: '' };
        break;
      case 'display-text':
        base.params = {
          text: TRIGGER_TEXT_OPTIONS[0],
          durationMs: 2000,
          position: TRIGGER_TEXT_POSITIONS[1],
          offsetX: 0,
          offsetY: 0,
          width: 520,
          height: 88,
          textColor: '#ffffff',
          backgroundColor: 'rgba(0,0,0,0.72)',
          background: true,
          backgroundImageDecalId: null,
          typewriterMsPerChar: 28,
          waitForInput: true
        };
        break;
      case 'display-image':
        base.params = {
          imageDecalId: null,
          offsetX: 0,
          offsetY: 0,
          width: 480,
          height: 270,
          backgroundColor: 'rgba(0,0,0,0.4)',
          durationMs: 2000,
          waitForInput: true
        };
        break;
      case 'wait':
        base.params = { durationMs: 500 };
        break;
      default:
        base.params = {};
    }
    return base;
  }


  openTriggerActionEditor(action, { isNew = false } = {}) {
    if (!action) return;
    this.triggerActionDraft = JSON.parse(JSON.stringify(action));
    this.triggerEditingActionId = isNew ? null : action.id;
    this.triggerEditorView = 'edit-action';
    this.triggerEditorScroll = 0;
  }

  commitTriggerActionDraft(trigger) {
    if (!trigger || !this.triggerActionDraft) return;
    if(this.triggerActionDraft.type==='start-shooter'&&!this.triggerActionDraft.params?.targetShooter){this.showToast?.('Choose a rail mission first');return;}
    if (this.triggerActionDraft.type === 'start-race' && !this.triggerActionDraft.params?.raceName) {
      this.triggerActionDraft.params.raceName = this.getTriggerRaceNames()[0] || '';
    }
    if (this.triggerEditingActionId) {
      const index = trigger.actions.findIndex((entry) => entry.id === this.triggerEditingActionId);
      if (index >= 0) {
        trigger.actions[index] = JSON.parse(JSON.stringify(this.triggerActionDraft));
      }
    } else {
      trigger.actions.push(JSON.parse(JSON.stringify(this.triggerActionDraft)));
    }
    this.triggerEditorView = 'main';
    this.triggerActionDraft = null;
    this.triggerEditingActionId = null;
    this.triggerEditorScroll = 0;
    this.persistAutosave();
  }

  closeTriggerEditor() {
    this.triggerEditorOpen = false;
    this.triggerEditorView = 'main';
    this.triggerActionDraft = null;
    this.triggerEditingActionId = null;
    this.triggerEditorScroll = 0;
    this.triggerEditorScrollMax = 0;
    this.triggerEditorScrollBounds = null;
    this.triggerEditorScrollDrag = null;
    this.triggerEditorScrollTapCandidate = null;
    this.triggerPlacementMode = null;
    this.triggerOptionPicker = null;
    this.triggerLoadLevelPlacement = null;
    this.triggerResizeId = null;
    this.triggerMoveDrag = null;
  }

  applyTriggerEditor(trigger) {
    if (this.triggerEditorView === 'edit-action' && this.triggerActionDraft) {
      this.commitTriggerActionDraft(trigger);
    }
    this.persistAutosave();
    this.closeTriggerEditor();
  }

  deleteEditingTriggerAction(trigger) {
    if (!trigger || !this.triggerEditingActionId) return;
    const index = trigger.actions.findIndex((entry) => entry.id === this.triggerEditingActionId);
    if (index >= 0) trigger.actions.splice(index, 1);
    this.triggerEditorView = 'main';
    this.triggerActionDraft = null;
    this.triggerEditingActionId = null;
    this.triggerEditorScroll = 0;
    this.persistAutosave();
  }

  normalizeTrigger(trigger) {
    if (!trigger || typeof trigger !== 'object') return;
    if (!TRIGGER_CONDITIONS.includes(trigger.condition)) {
      trigger.condition = TRIGGER_CONDITIONS[0];
    }
    trigger.musicTrigger = trigger.musicTrigger === true;
    trigger.fireOnce = Boolean(trigger.fireOnce);
    trigger.stopMusicOnLeave = Boolean(trigger.stopMusicOnLeave);
    trigger.stopAllMusicOnLeave = Boolean(trigger.stopAllMusicOnLeave);
    trigger.stopAllMusicOnEnter = Boolean(trigger.stopAllMusicOnEnter);
    if (!Array.isArray(trigger.actions)) {
      trigger.actions = [];
      return;
    }
    trigger.actions = trigger.actions.map((action) => {
      if (typeof action === 'string') {
        const type = TRIGGER_ACTION_TYPES.find((entry) => entry.label === action)?.id || 'play-animation';
        return this.createTriggerAction(type);
      }
      if (!action.type) {
        action.type = 'play-animation';
      }
      if (!action.id) {
        action.id = `action-${Date.now()}-${Math.floor(Math.random() * 9999)}`;
      }
      if (!action.params || typeof action.params !== 'object') {
        action.params = {};
      }
      if (action.type === 'play-midi' || action.type === 'stop-midi') {
        if (typeof action.params.trackId !== 'string') action.params.trackId = '';
        if (!Number.isFinite(action.params.fadeMs) || action.params.fadeMs < 0) action.params.fadeMs = 250;
        if (action.type === 'play-midi') {
          if (!Number.isFinite(action.params.volume)) action.params.volume = 1;
          action.params.volume = Math.max(0, Math.min(1, Number(action.params.volume)));
          if (!Number.isFinite(action.params.falloffRangeTiles) || action.params.falloffRangeTiles < 0) action.params.falloffRangeTiles = 0;
        }
      }
      if (action.type === 'play-fx' || action.type === 'stop-fx') {
        if (typeof action.params.fxId !== 'string') action.params.fxId = '';
        if (action.type === 'play-fx') {
          if (!Number.isFinite(action.params.volume)) action.params.volume = 1;
          action.params.volume = Math.max(0, Math.min(3, Number(action.params.volume)));
          if (!Number.isFinite(action.params.pitchCents)) action.params.pitchCents = 0;
          if (!Number.isFinite(action.params.falloffRangeTiles) || action.params.falloffRangeTiles < 0) action.params.falloffRangeTiles = 0;
        }
      }
      if (action.type === 'play-cutscene') {
        if (typeof action.params.cutsceneId !== 'string') action.params.cutsceneId = '';
        action.params.pauseGameplay = action.params.pauseGameplay !== false;
        action.params.skippable = action.params.skippable !== false;
      }
      if (action.type === 'display-text') {
        if (!TRIGGER_TEXT_POSITIONS.includes(action.params.position)) action.params.position = TRIGGER_TEXT_POSITIONS[1];
        if (typeof action.params.background !== 'boolean') action.params.background = true;
        if (typeof action.params.waitForInput !== 'boolean') action.params.waitForInput = true;
        if (!Number.isFinite(action.params.offsetX)) action.params.offsetX = 0;
        if (!Number.isFinite(action.params.offsetY)) action.params.offsetY = 0;
        if (!Number.isFinite(action.params.width) || action.params.width <= 0) action.params.width = 520;
        if (!Number.isFinite(action.params.height) || action.params.height <= 0) action.params.height = 88;
        if (typeof action.params.textColor !== 'string' || !action.params.textColor) action.params.textColor = '#ffffff';
        if (typeof action.params.backgroundColor !== 'string' || !action.params.backgroundColor) action.params.backgroundColor = 'rgba(0,0,0,0.72)';
        if (typeof action.params.backgroundImageDecalId !== 'string') action.params.backgroundImageDecalId = null;
        if (!Number.isFinite(action.params.typewriterMsPerChar) || action.params.typewriterMsPerChar < 0) action.params.typewriterMsPerChar = 28;
      }
      if (action.type === 'display-image') {
        if (typeof action.params.imageDecalId !== 'string') action.params.imageDecalId = null;
        if (!Number.isFinite(action.params.offsetX)) action.params.offsetX = 0;
        if (!Number.isFinite(action.params.offsetY)) action.params.offsetY = 0;
        if (!Number.isFinite(action.params.width) || action.params.width <= 0) action.params.width = 480;
        if (!Number.isFinite(action.params.height) || action.params.height <= 0) action.params.height = 270;
        if (typeof action.params.backgroundColor !== 'string' || !action.params.backgroundColor) action.params.backgroundColor = 'rgba(0,0,0,0.4)';
        if (typeof action.params.waitForInput !== 'boolean') action.params.waitForInput = true;
      }
      if (action.type === 'load-level') {
        if (typeof action.params.levelName !== 'string' || !action.params.levelName) action.params.levelName = 'Level 1';
        if (!Number.isFinite(action.params.spawnX)) action.params.spawnX = null;
        if (!Number.isFinite(action.params.spawnY)) action.params.spawnY = null;
        if (typeof action.params.useFade !== 'boolean') action.params.useFade = true;
      }
      if (action.type === 'start-race') {
        if (typeof action.params.raceName !== 'string') action.params.raceName = '';
        action.params.carSelection = action.params.carSelection === 'specific' ? 'specific' : 'player-chooses';
        if (action.params.carSelection === 'specific') {
          action.params.carRef = typeof action.params.carRef === 'string' && action.params.carRef
            ? action.params.carRef
            : null;
        } else {
          action.params.carRef = null;
        }
      }
      if (action.type === 'become-tile') {
        if (typeof action.params.tileChar !== 'string' || !action.params.tileChar) action.params.tileChar = '#';
      }
      if (action.type === 'spawn-companion') {
        if (!Number.isFinite(action.params.offsetX)) action.params.offsetX = 0;
        if (!Number.isFinite(action.params.offsetY)) action.params.offsetY = 0;
        if (typeof action.params.assistEnabled !== 'boolean') action.params.assistEnabled = true;
      }
      if (action.type === 'set-companion-assist') {
        if (typeof action.params.enabled !== 'boolean') action.params.enabled = true;
      }
      return action;
    });
  }

  getTriggerLevelNames() {
    if (this.triggerEditorOptionCache.levelNames) {
      return this.triggerEditorOptionCache.levelNames;
    }
    const levels = listProjectFiles('levels').map((entry) => entry.name);
    const levelNames = levels.length ? levels : ['Level 1'];
    this.triggerEditorOptionCache.levelNames = levelNames;
    this.triggerEditorOptionCache.levelNamesAt = Date.now();
    return levelNames;
  }

  getTriggerRaceNames() {
    if (this.triggerEditorOptionCache.raceNames) return this.triggerEditorOptionCache.raceNames;
    const names = listProjectFiles('races').map((entry) => entry.name);
    this.triggerEditorOptionCache.raceNames = names;
    return names;
  }

  getTriggerCarNames() {
    if (this.triggerEditorOptionCache.carNames) return this.triggerEditorOptionCache.carNames;
    const builtInNames = (this.game?.raceEditor?.project?.cars || [])
      .map((entry) => String(entry?.name || entry?.id || '').trim())
      .filter(Boolean);
    const savedNames = listProjectFiles('cars').map((entry) => entry.name);
    const names = [...new Set([...builtInNames, ...savedNames])];
    this.triggerEditorOptionCache.carNames = ['Player Chooses', ...names];
    return this.triggerEditorOptionCache.carNames;
  }

  getTriggerDecalOptions() {
    const decals = this.ensureDecals();
    if (!decals.length) return ['(none)'];
    return ['(none)', ...decals.map((decal) => decal.id)];
  }

  getDecalLabelById(decalId) {
    if (!decalId) return '(none)';
    const decal = this.ensureDecals().find((entry) => entry.id === decalId);
    return decal?.name || decal?.id || '(none)';
  }

  ensureDecals() {
    if (!Array.isArray(this.game.world.decals)) this.game.world.decals = [];
    this.game.world.decals.forEach((decal, index) => {
      if (!decal.id) decal.id = `decal-${Date.now()}-${index}`;
      if (typeof decal.name !== 'string') decal.name = `Decal ${index + 1}`;
      if (!Number.isFinite(decal.rotation)) decal.rotation = 0;
      if (!Number.isFinite(decal.w)) decal.w = this.game.world.tileSize;
      if (!Number.isFinite(decal.h)) decal.h = this.game.world.tileSize;
      if (!Number.isFinite(decal.baseW)) decal.baseW = decal.w;
      if (!Number.isFinite(decal.baseH)) decal.baseH = decal.h;
    });
    return this.game.world.decals;
  }

  setGraphicsStatus(message, seconds = 2.5) {
    this.graphicsStatusMessage = message || '';
    this.graphicsStatusTimer = Math.max(0, seconds);
    if (message) {
      this.activeTooltip = message;
      this.tooltipTimer = Math.max(this.tooltipTimer, Math.min(seconds, 3));
    }
  }

  async takeGraphicsScreenshot() {
    try {
      this.captureWithoutUiRequested = true;
      await new Promise((resolve) => requestAnimationFrame(resolve));
      const canvas = this.game.canvas;
      const dataUrl = canvas.toDataURL('image/png');
      this.lastGraphicsScreenshotDataUrl = dataUrl;
      this.lastGraphicsScreenshotWorldBounds = this.getVisibleWorldBounds();
      if (navigator?.clipboard?.write && typeof ClipboardItem !== 'undefined') {
        const blob = await (await fetch(dataUrl)).blob();
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        this.setGraphicsStatus('Screenshot copied to clipboard');
      } else {
        this.setGraphicsStatus('Screenshot captured (clipboard unavailable)');
      }
    } catch (error) {
      console.warn('Screenshot capture failed', error);
      this.setGraphicsStatus('Screenshot failed');
    } finally {
      this.captureWithoutUiRequested = false;
    }
  }

  async getImageDimensions(imageDataUrl) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve({ width: image.naturalWidth || image.width || 1, height: image.naturalHeight || image.height || 1 });
      image.onerror = () => reject(new Error('Failed to decode image'));
      image.src = imageDataUrl;
    });
  }

  getVisibleWorldBounds() {
    const canvasW = this.game.canvas?.width || 1;
    const canvasH = this.game.canvas?.height || 1;
    const boundsX = Number.isFinite(this.editorBounds?.x) ? this.editorBounds.x : 0;
    const boundsY = Number.isFinite(this.editorBounds?.y) ? this.editorBounds.y : 0;
    const boundsW = Number.isFinite(this.editorBounds?.w) && this.editorBounds.w > 0 ? this.editorBounds.w : canvasW;
    const boundsH = Number.isFinite(this.editorBounds?.h) && this.editorBounds.h > 0 ? this.editorBounds.h : canvasH;
    return {
      x: this.camera.x + boundsX / this.zoom,
      y: this.camera.y + boundsY / this.zoom,
      w: boundsW / this.zoom,
      h: boundsH / this.zoom
    };
  }

  resolveDecalPlacement(imageWidth, imageHeight) {
    const visible = this.getVisibleWorldBounds();
    const w = Math.max(1, imageWidth);
    const h = Math.max(1, imageHeight);
    return {
      x: visible.x + (visible.w - w) * 0.5,
      y: visible.y + (visible.h - h) * 0.5,
      w,
      h
    };
  }

  async addMixTape() {
    try {
      const picked=await openProjectBrowser({mode:'open',fixedFolder:'items',initialFolder:'items',title:'Choose Item'});if(!picked?.name)return;
      const item=normalizeItemDocument(picked.payload?.data||loadProjectFile('items',picked.name)?.data);
      let canvas=null;
      if(item.model?.ref)await modelAssets.prepare(item.model.ref);
      else {await hydrateRaceArtSpriteShared(item.artRef);canvas=getRaceArtSpriteCanvasShared(item.artRef);if(!canvas)throw Error('Assign artwork or a 3D model in the Item Editor.');}
      const placement=this.resolveDecalPlacement(item.widthPx,item.heightPx);
      const entry={...placement,id:`item-${Date.now()}-${Math.random().toString(36).slice(2)}`,name:item.name,itemRef:picked.name,itemType:'item',item,model:item.model,imageDataUrl:canvas?.toDataURL()||'',baseW:placement.w,baseH:placement.h,rotation:0};
      this.ensureDecals().push(entry);this.selectedDecalId=entry.id;this.persistAutosave();this.setGraphicsStatus(`Added ${item.name}. Drag to move; use graphics controls to resize or delete.`);
    }catch(error){this.setGraphicsStatus(error.message);}
  }

  getScene3DMenuItems() {
    return [
      {id:'graphics-lab-blue',label:'Use Blue Lab 3D Tiles',onClick:()=>this.useBlueLabTiles()},
      {id:'graphics-ramp-up',label:'Paint Ramp Up /',onClick:()=>this.paintLabRamp('^')},
      {id:'graphics-ramp-down',label:'Paint Ramp Down \\',onClick:()=>this.paintLabRamp('v')},
      ...['core','mound','wall','pipe'].map(kind=>({id:'graphics-lab-'+kind,label:'Add '+({core:'Reactor Core',mound:'Robot Scrap Mound',wall:'Lab Wall Bay',pipe:'Foreground Pipe'})[kind],onClick:()=>this.addLabScenery(kind)})),
      {id:'graphics-foreground3d',label:'Add 3D Foreground',onClick:()=>this.addModelScenery({foreground:true})},
      {id:'graphics-scene3d',label:'3D Scene Settings',onClick:()=>this.editScene3D()},
      ...(this.game.world.regions?.some(r=>r.labDoor)?[{id:'graphics-expedition-doors',label:'Expedition Doors',onClick:()=>this.editExpeditionDoor()}]:[]),
      {id:'graphics-background3d',label:'Add 3D Background',onClick:()=>this.addModelScenery({background:true})},
      {id:'graphics-model-placement',label:'3D Placement',hidden:!this.getSelectedDecal()?.model?.ref,onClick:()=>this.editModelPlacement3D()}
    ];
  }

  useBlueLabTiles() {
    const before=structuredClone({settings:this.game.world.scene3d,decals:this.ensureDecals()});
    this.game.world.scene3d=normalizeLevelScene3D({...this.game.world.scene3d,...BLUE_LAB_SETTINGS});
    this.commitScene3D(before);this.setGraphicsStatus('Blue lab surfaces enabled. Paint solid tiles or ramps in the usual workspace.');
  }

  paintLabRamp(char) {
    this.setTileType(DEFAULT_TILE_TYPES.find(tile=>tile.char===char));this.mode='tile';this.tileTool='paint';this.setPanelTab('tiles');this.drawer.open=false;
    this.setGraphicsStatus('Paint ramp tiles; connect their low and high ends to floor tiles.');
  }

  addLabScenery(kind) {
    const before=structuredClone({settings:this.game.world.scene3d,decals:this.ensureDecals()});
    const [w,h,depth]=({core:[496,496,-135],mound:[400,172,-55],wall:[576,576,-200],pipe:[520,52,110]})[kind];
    const at=this.resolveDecalPlacement(w,h),entry=labSceneryPlacement(kind,at.x,at.y,w,h,depth);entry.id+='-'+Date.now();
    this.game.world.scene3d=normalizeLevelScene3D({...this.game.world.scene3d,enabled:true});
    this.ensureDecals().push(entry);this.selectedDecalId=entry.id;this.mode='graphics';this.commitScene3D(before);
    this.setGraphicsStatus('Added '+LAB_SCENERY[kind]+'. Drag it, or use 3D Placement for depth and size.');
  }

  commitScene3D(before) {
    if(this.game.world.data){this.game.world.data.scene3d=this.game.world.scene3d;this.game.world.data.decals=this.ensureDecals();}
    this.history.commit({scene3d:{before,after:structuredClone({settings:this.game.world.scene3d,decals:this.ensureDecals()})}});
    this.persistAutosave();
  }

  async editScene3D() {
    const current=normalizeLevelScene3D(this.game.world.scene3d),yesNo=[{value:'yes',label:'Yes'},{value:'no',label:'No'}];
    const result=await openEditorForm('3D Side-scrolling Scene',[
      {id:'enabled',label:'Use 3D scene',value:current.enabled?'yes':'no',options:yesNo},
      {id:'fullColor',label:'Show authored colors (skip sepia / night-vision filter)',value:current.fullColor?'yes':'no',options:yesNo},
      {id:'tileStyle',label:'Tile surfaces',value:current.tileStyle,options:[{value:'artwork',label:'Original tile artwork'},{value:'lab-blue',label:'Blue laboratory — solid 3D surfaces'}]},
      {id:'tileDepth',label:'3D tile depth (pixels)',type:'number',value:current.tileDepth,min:16,max:256},
      {id:'showTiles',label:'Show 2D tile artwork (collision stays active)',value:current.showTiles?'yes':'no',options:yesNo},
      {id:'perspective',label:'Perspective depth in playtest (editor uses front view)',value:current.perspective?'yes':'no',options:yesNo},
      {id:'background',label:'Background color',type:'text',value:current.background},
      {id:'light',label:'Lighting strength',type:'number',value:current.light,min:.1,max:4}
    ]);if(!result)return;
    const before=structuredClone({settings:current,decals:this.ensureDecals()});
    this.game.world.scene3d=normalizeLevelScene3D({...result,fullColor:result.fullColor==='yes',enabled:result.enabled==='yes',showTiles:result.showTiles==='yes',perspective:result.perspective==='yes'});
    this.commitScene3D(before);this.setGraphicsStatus('3D scene updated. Gameplay stays on the side-scrolling plane.');
  }

  setExpeditionDoor(id, settings) {
    const world=this.game.world, region=world.regions?.find(r=>r.id===id&&r.labDoor);
    if(!region)return false;
    region.labDoor=structuredClone(settings);
    if(world.data)world.data.regions=world.regions;
    const previous=new Map((world.labDoors||[]).map(d=>[d.id,d.progress]));
    world.labDoors=labDoorSpecs(world.regions,world.tileSize).map(d=>({...d,
      progress:d.id===id?(d.normallyOpen?1:0):(previous.get(d.id)??(d.normallyOpen?1:0))}));
    return true;
  }

  async editExpeditionDoor() {
    const {world}=this.game, regions=(world.regions||[]).filter(r=>r.labDoor);
    if(!regions.length)return;
    const selected=await openEditorForm('Expedition Doors',[{id:'door',label:'Entrance',
      value:regions[0].id,options:regions.map(r=>({value:r.id,label:r.name}))}]);
    if(!selected||this.game.world!==world)return;
    const region=regions.find(r=>r.id===selected.door), d=world.labDoors?.find(door=>door.id===selected.door);
    if(!region||!d)return;
    const result=await openEditorForm(region.name+' Door',[
      {id:'accent',label:'Accent color (#RRGGBB)',type:'text',value:d.accent},
      {id:'openSeconds',label:'Open time (seconds)',type:'number',value:d.openSeconds,min:.12,max:2,step:.01},
      {id:'closeSeconds',label:'Close time (seconds)',type:'number',value:d.closeSeconds,min:.16,max:3,step:.01},
      {id:'sensorTiles',label:'Sensor distance (tiles)',type:'number',value:d.sensor/world.tileSize,min:4,max:10,step:.25},
      {id:'mode',label:'Behavior',value:d.normallyOpen?'open':'auto',options:[{value:'auto',label:'Open on approach'},{value:'open',label:'Always open'}]}
    ]);
    if(!result||this.game.world!==world)return;
    const accent=String(result.accent).trim();
    if(!/^#[0-9a-f]{6}$/i.test(accent)){this.setGraphicsStatus('Use a six-digit hex color, such as #68D9FA.');return;}
    const before=structuredClone(region.labDoor);
    const bounded=(value,fallback,min,max)=>Number.isFinite(Number(value))?Math.min(max,Math.max(min,Number(value))):fallback;
    const after={...before,accent,
      openSeconds:bounded(result.openSeconds,d.openSeconds,.12,2),
      closeSeconds:bounded(result.closeSeconds,d.closeSeconds,.16,3),
      sensorTiles:bounded(result.sensorTiles,d.sensor/world.tileSize,4,10),
      normallyOpen:result.mode==='open'};
    if(!this.setExpeditionDoor(region.id,after))return;
    this.history.commit({expeditionDoor:{id:region.id,before,after}});
    this.persistAutosave();
    this.setGraphicsStatus(region.name+' door updated. Save the level to keep this override.');
  }

  async editModelPlacement3D() {
    const selected=this.getSelectedDecal();if(!selected?.model?.ref)return;
    const fields=[{id:'depth',label:'Depth: negative behind, positive in front',type:'number',value:selected.depth||0,min:-4096,max:256},
      ...['x','y','w','h'].map(id=>({id,label:({x:'Level X',y:'Level Y',w:'Width',h:'Height'})[id],type:'number',value:selected[id],...(['w','h'].includes(id)?{min:1}:{})}))];
    for(const [i,axis] of ['X','Y','Z'].entries())fields.push({id:'r'+i,label:'Model rotation '+axis+' (degrees)',type:'number',value:(selected.model.rotation?.[i]||0)*180/Math.PI});
    const result=await openEditorForm('3D Placement',fields);if(!result)return;
    const before=structuredClone({settings:this.game.world.scene3d,decals:this.ensureDecals()});
    for(const id of ['x','y','w','h','depth'])selected[id]=Number(result[id]);
    selected.model={...selected.model,rotation:[0,1,2].map(i=>Number(result['r'+i])*Math.PI/180)};
    this.commitScene3D(before);this.setGraphicsStatus('3D placement updated');
  }

  async addModelScenery({doodad=false,background=false,foreground=false}={}) {
    try{
      let model,name,definition,ref;
      if(doodad){
        const picked=await openProjectBrowser({mode:'open',fixedFolder:'doodads',initialFolder:'doodads',title:'Choose 3D Doodad'});if(!picked?.name)return;
        definition=normalizeRaceDoodadDocument(picked.payload?.data||loadProjectFile('doodads',picked.name)?.data);
        if(!definition.model?.ref){this.setGraphicsStatus('Choose a doodad with a 3D model assigned');return;}
        model=definition.model;name=definition.name;ref=picked.name;
      }else{model=await pickModelBinding();if(!model)return;name=model.ref;}
      const before=structuredClone({settings:this.game.world.scene3d,decals:this.ensureDecals()});
      const visible=this.getVisibleWorldBounds();
      const placement=this.resolveDecalPlacement(background?visible.w:128,background?visible.h:128),size=this.game.world.tileSize||32;
      if(background||foreground)this.game.world.scene3d=normalizeLevelScene3D({...this.game.world.scene3d,enabled:true});
      if(definition){placement.w=definition.widthM*size;placement.h=definition.heightM*size;}
      const entry={id:`model-${Date.now()}-${Math.floor(Math.random()*9999)}`,name,model,depth:background?-256:foreground?110:0,doodadRef:ref||null,...placement,baseW:placement.w,baseH:placement.h,rotation:0};
      this.ensureDecals().push(entry);this.selectedDecalId=entry.id;this.commitScene3D(before);this.setGraphicsStatus(`Added ${name}. Use 3D Placement to set size, position and depth.`);
    }catch(error){this.setGraphicsStatus(error.message);}
  }

  async addDecalImage(imageDataUrl, sourceName = null) {
    if (!imageDataUrl) return;
    let imageSize = { width: 1, height: 1 };
    try {
      imageSize = await this.getImageDimensions(imageDataUrl);
    } catch (error) {
      console.warn('Unable to determine decal image dimensions', error);
    }
    const placement = this.resolveDecalPlacement(imageSize.width, imageSize.height);
    const decals = this.ensureDecals();
    const decal = {
      id: `decal-${Date.now()}-${Math.floor(Math.random() * 9999)}`,
      name: sourceName ? `Decal ${decals.length + 1}: ${sourceName}` : `Decal ${decals.length + 1}`,
      imageDataUrl,
      x: placement.x,
      y: placement.y,
      w: placement.w,
      h: placement.h,
      baseW: placement.w,
      baseH: placement.h,
      rotation: 0
    };
    decals.push(decal);
    this.selectedDecalId = decal.id;
    this.persistAutosave();
    this.setGraphicsStatus('Decal applied');
  }

  openDecalUploadDialog() {
    this.decalImageInput?.click();
  }

  applySelectedDecalImage() {
    const selected = this.ensureDecals().find((decal) => decal.id === this.selectedDecalId);
    if (!selected?.imageDataUrl) {
      this.setGraphicsStatus('Select a decal first');
      return;
    }
    this.addDecalImage(selected.imageDataUrl, selected.name || null);
  }

  replaceSelectedDecalImage() {
    this.decalUploadMode = 'replace';
    this.openDecalUploadDialog();
  }

  getSelectedDecal() {
    return this.ensureDecals().find((entry) => entry.id === this.selectedDecalId) || null;
  }

  isWorldPointInsideDecal(decal, worldX, worldY) {
    if (!decal) return false;
    const x = Number.isFinite(decal.x) ? decal.x : 0;
    const y = Number.isFinite(decal.y) ? decal.y : 0;
    const w = Math.max(1, Number.isFinite(decal.w) ? decal.w : 1);
    const h = Math.max(1, Number.isFinite(decal.h) ? decal.h : 1);
    const rotation = Number.isFinite(decal.rotation) ? decal.rotation : 0;
    if (Math.abs(rotation) <= 0.001) {
      return worldX >= x && worldX <= x + w && worldY >= y && worldY <= y + h;
    }
    const centerX = x + w * 0.5;
    const centerY = y + h * 0.5;
    const dx = worldX - centerX;
    const dy = worldY - centerY;
    const rad = (-rotation * Math.PI) / 180;
    const localX = dx * Math.cos(rad) - dy * Math.sin(rad);
    const localY = dx * Math.sin(rad) + dy * Math.cos(rad);
    return Math.abs(localX) <= w * 0.5 && Math.abs(localY) <= h * 0.5;
  }

  findTopDecalAtWorldPoint(worldX, worldY) {
    const decals = this.ensureDecals();
    for (let index = decals.length - 1; index >= 0; index -= 1) {
      const decal = decals[index];
      if (this.isWorldPointInsideDecal(decal, worldX, worldY)) {
        return decal;
      }
    }
    return null;
  }

  selectDecalAtScreenPoint(screenX, screenY, { allowClear = true } = {}) {
    const world = this.screenToWorld(screenX, screenY);
    const decal = this.findTopDecalAtWorldPoint(world.x, world.y);
    if (decal) {
      this.selectedDecalId = decal.id;
      this.setGraphicsStatus(`Selected ${decal.name || decal.id}`);
      return decal;
    }
    if (allowClear) {
      this.selectedDecalId = null;
    }
    return null;
  }

  getSelectedDecalTransformHandles() {
    const decal = this.getSelectedDecal();
    if (!decal) return null;
    const x = Number.isFinite(decal.x) ? decal.x : 0;
    const y = Number.isFinite(decal.y) ? decal.y : 0;
    const w = Math.max(1, Number.isFinite(decal.w) ? decal.w : 1);
    const h = Math.max(1, Number.isFinite(decal.h) ? decal.h : 1);
    const rotation = Number.isFinite(decal.rotation) ? decal.rotation : 0;
    const meta = buildTransformHandleMeta({ x, y, w, h, rotationDeg: rotation, orbOffset: 24 / this.zoom });
    return { decal, ...meta };
  }

  getDecalTransformHit(screenX, screenY) {
    const meta = this.getSelectedDecalTransformHandles();
    if (!meta) return null;
    const world = this.screenToWorld(screenX, screenY);
    const handleRadius = 10 / this.zoom;
    const handleHit = hitTestTransformHandles({ point: world, meta, radius: handleRadius });
    if (handleHit?.type === 'scale') {
      return { type: 'scale', handle: handleHit.handle.key, world, meta };
    }
    if (handleHit?.type === 'rotate') {
      return { type: 'rotate', world, meta };
    }
    if (this.isWorldPointInsideDecal(meta.decal, world.x, world.y)) {
      return { type: 'move', world, meta };
    }
    return null;
  }

  adjustSelectedDecalZoom(factor) {
    const decal = this.ensureDecals().find((entry) => entry.id === this.selectedDecalId);
    if (!decal) {
      this.setGraphicsStatus('No decal selected');
      return;
    }
    const nextW = Math.max(8, (Number.isFinite(decal.w) ? decal.w : 8) * factor);
    const nextH = Math.max(8, (Number.isFinite(decal.h) ? decal.h : 8) * factor);
    const centerX = (Number.isFinite(decal.x) ? decal.x : 0) + (Number.isFinite(decal.w) ? decal.w : nextW) * 0.5;
    const centerY = (Number.isFinite(decal.y) ? decal.y : 0) + (Number.isFinite(decal.h) ? decal.h : nextH) * 0.5;
    decal.w = nextW;
    decal.h = nextH;
    decal.x = centerX - nextW * 0.5;
    decal.y = centerY - nextH * 0.5;
    this.persistAutosave();
    this.setGraphicsStatus(`Decal zoom ${factor > 1 ? 'in' : 'out'}`);
  }

  rotateSelectedDecal(deltaDegrees) {
    const decal = this.ensureDecals().find((entry) => entry.id === this.selectedDecalId);
    if (!decal) {
      this.setGraphicsStatus('No decal selected');
      return;
    }
    const current = Number.isFinite(decal.rotation) ? decal.rotation : 0;
    decal.rotation = current + deltaDegrees;
    this.persistAutosave();
    this.setGraphicsStatus(`Decal rotated to ${Math.round(decal.rotation)}°`);
  }

  resetSelectedDecalOrientation() {
    const decal = this.ensureDecals().find((entry) => entry.id === this.selectedDecalId);
    if (!decal) {
      this.setGraphicsStatus('No decal selected');
      return;
    }
    decal.rotation = 0;
    if (Number.isFinite(decal.baseW) && Number.isFinite(decal.baseH)) {
      const centerX = (Number.isFinite(decal.x) ? decal.x : 0) + (Number.isFinite(decal.w) ? decal.w : decal.baseW) * 0.5;
      const centerY = (Number.isFinite(decal.y) ? decal.y : 0) + (Number.isFinite(decal.h) ? decal.h : decal.baseH) * 0.5;
      decal.w = Math.max(8, decal.baseW);
      decal.h = Math.max(8, decal.baseH);
      decal.x = centerX - decal.w * 0.5;
      decal.y = centerY - decal.h * 0.5;
    }
    this.persistAutosave();
    this.setGraphicsStatus('Decal transform reset');
  }

  deleteSelectedDecal() {
    const decals = this.ensureDecals();
    if (!decals.length) return;
    const index = decals.findIndex((decal) => decal.id === this.selectedDecalId);
    if (index < 0) return;
    decals.splice(index, 1);
    this.selectedDecalId = decals[0]?.id || null;
    this.persistAutosave();
    this.setGraphicsStatus('Decal removed');
  }

  reorderSelectedDecal(direction) {
    const decals = this.ensureDecals();
    if (decals.length <= 1) return;
    const index = decals.findIndex((decal) => decal.id === this.selectedDecalId);
    if (index < 0) {
      this.setGraphicsStatus('No decal selected');
      return;
    }
    let nextIndex = index;
    if (direction === 'forward') nextIndex = Math.min(decals.length - 1, index + 1);
    if (direction === 'backward') nextIndex = Math.max(0, index - 1);
    if (direction === 'front') nextIndex = decals.length - 1;
    if (direction === 'back') nextIndex = 0;
    if (nextIndex === index) return;
    const [decal] = decals.splice(index, 1);
    decals.splice(nextIndex, 0, decal);
    this.persistAutosave();
    const labelMap = {
      forward: 'Decal brought forward',
      backward: 'Decal sent backward',
      front: 'Decal moved to front',
      back: 'Decal moved to back'
    };
    this.setGraphicsStatus(labelMap[direction] || 'Decal order changed');
  }

  editSelectedDecal() {
    const decal = this.ensureDecals().find((entry) => entry.id === this.selectedDecalId);
    if(decal?.model?.ref){void pickModelBinding(decal.model).then(model=>{if(model){decal.model=model;this.persistAutosave();this.setGraphicsStatus('Model updated');}}).catch(error=>this.setGraphicsStatus(error.message));return;}
    if (!decal?.imageDataUrl) {
      this.setGraphicsStatus('No decal selected');
      return;
    }
    this.game.openDecalInPixelStudio(decal.id);
    this.setGraphicsStatus('Opening decal in Pixel Studio');
  }

  async fixVisibleDecalSeams() {
    const visible = this.getVisibleWorldBounds();
    const decals = this.ensureDecals().filter((decal) => {
      if (!decal?.imageDataUrl) return false;
      const x = Number.isFinite(decal.x) ? decal.x : 0;
      const y = Number.isFinite(decal.y) ? decal.y : 0;
      const w = Math.max(1, Number.isFinite(decal.w) ? decal.w : 1);
      const h = Math.max(1, Number.isFinite(decal.h) ? decal.h : 1);
      return x + w >= visible.x && x <= visible.x + visible.w && y + h >= visible.y && y <= visible.y + visible.h;
    });
    if (!decals.length) {
      this.setGraphicsStatus('No visible decals to seam-fix');
      return;
    }
    await this.game.openVisibleDecalsInPixelStudio({
      bounds: {
        ...visible,
        screenW: Math.max(1, Math.round(this.editorBounds?.w || this.game.canvas?.width || visible.w || 1)),
        screenH: Math.max(1, Math.round(this.editorBounds?.h || this.game.canvas?.height || visible.h || 1)),
        zoom: this.zoom
      },
      decals: decals.map((decal) => ({
        id: decal.id,
        imageDataUrl: decal.imageDataUrl,
        x: decal.x,
        y: decal.y,
        w: decal.w,
        h: decal.h,
        rotation: decal.rotation
      }))
    });
    this.setGraphicsStatus('Opening seam fixer in Pixel Studio');
  }

  cycleOption(value, options, direction = 1) {
    if (!Array.isArray(options) || options.length === 0) return value;
    const index = options.indexOf(value);
    const nextIndex = ((Math.max(index, 0) + direction) % options.length + options.length) % options.length;
    return options[nextIndex];
  }

  adjustTriggerActionParam(action, key, delta, { min = -999, max = 999 } = {}) {
    if (!action?.params) return;
    const current = Number(action.params[key] || 0);
    action.params[key] = clamp(current + delta, min, max);
  }

  formatTriggerActionSummary(action) {
    if (!action) return '';
    const params = action.params || {};
    switch (action.type) {
      case 'load-level': {
        const hasSpawn = Number.isFinite(params.spawnX) && Number.isFinite(params.spawnY);
        const spawnText = hasSpawn ? ` @ (${params.spawnX}, ${params.spawnY})` : ' @ default spawn';
        const fadeText = params.useFade === false ? ' [no fade]' : ' [fade]';
        return `Level: ${params.levelName || 'Level 1'}${spawnText}${fadeText}`;
      }
      case 'start-shooter':return `Fly: ${params.targetShooter||'(choose mission)'}`;
      case 'return-to-ship':return 'Resume suspended flight after the transition trigger';
      case 'start-race':
        return `Race: ${params.raceName || '(choose race)'} · Car: ${
          params.carSelection === 'specific' && params.carRef ? params.carRef : 'Player Chooses'
        }`;
      case 'kill-enemy':
        return `Target: ${params.target || 'nearest'}`;
      case 'spawn-enemy':
        return `Enemy: ${params.enemyType || 'practice'} @ (${params.offsetX || 0}, ${params.offsetY || 0})`;
      case 'spawn-companion':
        return `Spawn @ (${params.offsetX || 0}, ${params.offsetY || 0}) assist:${params.assistEnabled !== false ? 'on' : 'off'}`;
      case 'remove-companion':
        return 'Remove active companion';
      case 'set-companion-assist':
        return `Assist: ${params.enabled !== false ? 'enabled' : 'disabled'}`;
      case 'snap-companion':
        return 'Teleport near player';
      case 'heal-player':
        return `Amount: +${params.amount || 0}`;
      case 'heal-enemy':
        return `Target: ${params.target || 'nearest'} +${params.amount || 0}`;
      case 'save-game':
        return `Slot: ${params.slot || 1}`;
      case 'add-item':
        return `Item: ${params.itemId || 'item'} x${params.quantity || 1}`;
      case 'play-animation':
        return `${params.animationId || 'animation'} on ${params.target || 'zone'}`;
      case 'move-entity':
        return `${params.target || 'player'} by (${params.dx || 0}, ${params.dy || 0})`;
      case 'lock-all-doors':
        return 'Current room';
      case 'unlock-all-doors':
        return 'Current room';
      case 'become-solid':
        return 'Trigger zone becomes invisible solid';
      case 'become-tile':
        return `Tile: ${params.tileChar || '#'}`;
      case 'fade-in':
        return `Duration: ${params.durationMs || 0}ms`;
      case 'fade-out':
        return `Duration: ${params.durationMs || 0}ms`;
      case 'display-text':
        return `"${params.text || ''}" ${params.position || 'middle'} (${params.width || 520}x${params.height || 88})${params.backgroundImageDecalId ? ' [bg img]' : ''}${params.waitForInput ? ' [input]' : ''}`;
      case 'display-image':
        return `${this.getDecalLabelById(params.imageDecalId)} (${params.width || 480}x${params.height || 270}) @ (${params.offsetX || 0}, ${params.offsetY || 0})${params.waitForInput ? ' [input]' : ''}`;
      case 'wait':
        return `${params.durationMs || 0}ms`;
      case 'fade-out-music':
        return `Duration: ${params.durationMs || 0}ms`;
      case 'fade-in-music':
        return `${params.musicId || 'ambient-rift'} (${params.durationMs || 0}ms)`;
      case 'play-cutscene':
        return `${params.cutsceneId || '(none)'}${params.skippable !== false ? ' [skip]' : ''}`;
      case 'play-midi':
        return `${params.trackId || '(none)'} vol ${Math.round(Number(params.volume ?? 1) * 100)}% falloff ${params.falloffRangeTiles || 0} tiles`;
      case 'stop-midi':
        return `${params.trackId || '(active)'} fade ${params.fadeMs ?? 250}ms`;
      case 'play-fx':
        return `${params.fxId || '(none)'} vol ${Math.round(Number(params.volume ?? 1) * 100)}% pitch ${params.pitchCents || 0} falloff ${params.falloffRangeTiles || 0} tiles`;
      case 'stop-fx':
        return params.fxId || '(all)';
      default:
        return 'No params';
    }
  }


  openTriggerOptionPicker({ title, options, selectedValue, onPick }) {
    this.triggerOptionPicker = {
      title: title || 'Select Option',
      options: options || [],
      selectedValue,
      onPick
    };
    this.triggerEditorView = 'pick-option';
    this.triggerEditorScroll = 0;
  }

  closeTriggerOptionPicker() {
    this.triggerOptionPicker = null;
    this.triggerEditorView = 'edit-action';
    this.triggerEditorScroll = 0;
  }

  async saveLevelToStorage(options = {}) {
    return this.runtime.saveAsOrCurrent(options);
  }

  loadLevelFromStorage() {
    this.runtime.open();
  }

  ensureMusicZones() {
    return this.midiAdapter.ensureMusicZones();
  }

  addMusicZone(rect, trackId) {
    this.midiAdapter.addMusicZone(rect, trackId);
  }

  removeMusicZoneAt(tileX, tileY) {
    return this.midiAdapter.removeMusicZoneAt(tileX, tileY);
  }

  ensureMidiTracks() {
    return this.midiAdapter.ensureMidiTracks();
  }

  loadSavedSongLibrary() {
    return listProjectFiles('music').map((entry) => ({
      id: entry.name,
      name: entry.name
    }));
  }

  getLibraryTracks() {
    const library = this.loadSavedSongLibrary();
    return library.map((entry) => ({
      id: entry.id,
      name: entry.name,
      source: 'library'
    }));
  }

  getMusicTracks() {
    const files = listProjectFiles('music');
    const tracks = this.ensureMidiTracks();
    const signature = [
      files.map((entry) => `${entry.name}:${entry.updatedAt}:${entry.size}`).join('|'),
      tracks.map((track) => `${track.id}:${track.name || track.label || ''}`).join('|')
    ].join('::');
    if (this.musicTrackCache?.signature === signature) {
      return this.musicTrackCache.tracks;
    }
    const libraryTracks = files.map((entry) => ({
      id: entry.name,
      name: entry.name,
      source: 'library'
    }));
    const merged = [...libraryTracks, ...tracks.filter((track) => !libraryTracks.some((entry) => entry.id === track.id))];
    if (!merged.length) return merged;
    if (!this.musicTrack || !merged.some((entry) => entry.id === this.musicTrack.id)) {
      this.musicTrack = merged[0];
    }
    this.musicTrackCache = { signature, tracks: merged };
    return merged;
  }

  getMusicTrackLabel(trackId) {
    if (!trackId) return '';
    const tracks = this.musicTrackCache?.tracks?.length ? this.musicTrackCache.tracks : this.getMusicTracks();
    const match = tracks.find((track) => track.id === trackId);
    return match?.name || match?.label || trackId;
  }

  getTriggerMusicOptions() {
    if (this.triggerEditorOptionCache.musicOptions) {
      return this.triggerEditorOptionCache.musicOptions;
    }
    const options = this.getMusicTracks().map((track) => track.id).filter(Boolean);
    this.triggerEditorOptionCache.musicOptions = options;
    this.triggerEditorOptionCache.musicOptionsAt = Date.now();
    return options;
  }

  getTriggerSfxOptions() {
    if (this.triggerEditorOptionCache.sfxOptions) {
      return this.triggerEditorOptionCache.sfxOptions;
    }
    const options = listProjectFiles('sfx').map((entry) => entry.name).filter(Boolean);
    this.triggerEditorOptionCache.sfxOptions = options;
    this.triggerEditorOptionCache.sfxOptionsAt = Date.now();
    return options;
  }

  getTriggerCutsceneOptions() {
    if (this.triggerEditorOptionCache.cutsceneOptions) {
      return this.triggerEditorOptionCache.cutsceneOptions;
    }
    const options = listProjectFiles('cutscenes').map((entry) => entry.name).filter(Boolean);
    this.triggerEditorOptionCache.cutsceneOptions = options;
    this.triggerEditorOptionCache.cutsceneOptionsAt = Date.now();
    return options;
  }

  normalizeMidiTracks(rawTracks) {
    return normalizeMidiTracks(rawTracks, MIDI_INSTRUMENTS[0]?.id || 'piano');
  }

  replaceMidiTracks(data) {
    this.midiAdapter.replaceMidiTracks(data);
  }

  openMidiFilePicker() {
    if (this.midiFileInput) {
      this.midiFileInput.click();
    }
  }

  getActiveMidiTrack() {
    return this.midiAdapter.getActiveMidiTrack();
  }

  addMidiTrack() {
    this.midiAdapter.addMidiTrack();
  }

  removeMidiTrack() {
    this.midiAdapter.removeMidiTrack();
  }

  toggleMidiNote(pitch, start, length) {
    this.midiAdapter.toggleMidiNote(pitch, start, length);
  }

  previewMidiNote(pitch, instrument) {
    if (!this.game?.audio) return;
    this.game.audio.playMidiNote(pitch, instrument);
  }

  promptRandomLevel() {
    this.randomLevelDialog.open = true;
    this.randomLevelDialog.justOpened = true;
    this.randomLevelDialog.focus = 'width';
    this.randomLevelSlider.active = 'width';
    this.randomLevelSliderRepeat = 0;
    this.randomLevelFocusRepeat = 0;
  }

  confirmRandomLevel() {
    const mode = this.randomLevelDialog.mode || 'random';
    this.randomLevelDialog.open = false;
    this.randomLevelDialog.justOpened = false;
    this.randomLevelDialog.focus = null;
    this.randomLevelSlider.active = null;
    if (mode === 'random') {
      this.createRandomLevel(this.randomLevelSize.width, this.randomLevelSize.height);
      return;
    }
    const data = this.buildEmptyLevelData(this.randomLevelSize.width, this.randomLevelSize.height);
    this.game.applyWorldData(data);
    this.newLevelSizeDraft = { width: data.width, height: data.height };
    if (mode === 'new') {
      const fallback = this.currentDocumentRef?.name || `new-level-${Date.now()}`;
      this.currentDocumentRef = { folder: 'levels', name: fallback };
      this.runtime.markSavedSnapshot();
    }
    this.resetView();
    this.syncPreviewMinimap();
    this.persistAutosave();
  }

  cancelRandomLevel() {
    this.randomLevelDialog.open = false;
    this.randomLevelDialog.justOpened = false;
    this.randomLevelDialog.focus = null;
    this.randomLevelSlider.active = null;
  }

  parseLevelSize(value) {
    if (!value) return null;
    const match = value.toLowerCase().match(/(\d+)\s*[x,]\s*(\d+)/);
    if (!match) return null;
    const width = clamp(parseInt(match[1], 10), 24, 256);
    const height = clamp(parseInt(match[2], 10), 24, 256);
    if (!Number.isFinite(width) || !Number.isFinite(height)) return null;
    return { width, height };
  }

  createRandomLevel(width, height) {
    const tiles = Array.from({ length: height }, () => Array.from({ length: width }, () => '#'));
    const rooms = [];
    const elevatorPaths = [];
    const elevators = [];
    const elevatorPathSet = new Set();
    const elevatorSet = new Set();
    const spawn = { x: Math.floor(width / 2), y: Math.floor(height / 2) };
    const blockWidth = 38;
    const blockHeight = 18;
    const minRoomSpacing = 6;
    const roomPadding = Math.max(1, Math.floor(minRoomSpacing / 2));
    const cols = Math.max(1, Math.floor((width - 2) / blockWidth));
    const rows = Math.max(1, Math.floor((height - 2) / blockHeight));
    const maxRooms = cols * rows;

    const setTile = (x, y, char) => {
      if (x < 0 || y < 0 || x >= width || y >= height) return;
      tiles[y][x] = char;
    };
    const addElevatorPath = (x, y) => {
      if (x < 0 || y < 0 || x >= width || y >= height) return;
      const key = `${x},${y}`;
      if (elevatorPathSet.has(key)) return;
      elevatorPathSet.add(key);
      elevatorPaths.push({ x, y });
    };
    const addElevatorPlatform = (x, y) => {
      if (x < 0 || y < 0 || x >= width || y >= height) return;
      const key = `${x},${y}`;
      if (elevatorSet.has(key)) return;
      elevatorSet.add(key);
      elevators.push({ x, y });
    };
    const getRoomWallTile = (room) => room.wallTile || '#';

    const carveRectRoom = (room) => {
      for (let y = room.y; y < room.y + room.h; y += 1) {
        for (let x = room.x; x < room.x + room.w; x += 1) {
          const wall = x === room.x || x === room.x + room.w - 1 || y === room.y || y === room.y + room.h - 1;
          setTile(x, y, wall ? getRoomWallTile(room) : '.');
        }
      }
    };

    const carveCircularRoom = (room) => {
      const centerX = room.x + room.w / 2;
      const centerY = room.y + room.h / 2;
      const radiusX = Math.max(room.w / 2, 1);
      const radiusY = Math.max(room.h / 2, 1);
      const isInside = (x, y) => {
        const dx = (x + 0.5 - centerX) / radiusX;
        const dy = (y + 0.5 - centerY) / radiusY;
        return dx * dx + dy * dy <= 1;
      };
      for (let y = room.y; y < room.y + room.h; y += 1) {
        for (let x = room.x; x < room.x + room.w; x += 1) {
          if (!isInside(x, y)) continue;
          const wall = !isInside(x + 1, y)
            || !isInside(x - 1, y)
            || !isInside(x, y + 1)
            || !isInside(x, y - 1);
          setTile(x, y, wall ? getRoomWallTile(room) : '.');
        }
      }
    };

    const carveCaveRoom = (room) => {
      const widthSpan = room.w;
      const heightSpan = room.h;
      const maxSideInset = Math.min(2, Math.max(0, Math.floor(widthSpan / 2) - 1));
      const maxBottomInset = Math.min(2, Math.max(0, Math.floor(heightSpan / 2) - 1));
      const leftInsetByRow = [];
      const rightInsetByRow = [];
      const bottomInsetByColumn = [];

      for (let y = 0; y < heightSpan; y += 1) {
        let leftInset = Math.floor(Math.random() * (maxSideInset + 1));
        let rightInset = Math.floor(Math.random() * (maxSideInset + 1));
        if (leftInset + rightInset >= widthSpan - 1) {
          rightInset = Math.max(0, widthSpan - 2 - leftInset);
        }
        leftInsetByRow[y] = leftInset;
        rightInsetByRow[y] = rightInset;
      }

      for (let x = 0; x < widthSpan; x += 1) {
        bottomInsetByColumn[x] = Math.floor(Math.random() * (maxBottomInset + 1));
      }

      for (let y = 0; y < heightSpan; y += 1) {
        const leftEdge = room.x + leftInsetByRow[y];
        const rightEdge = room.x + widthSpan - 1 - rightInsetByRow[y];
        for (let x = room.x; x < room.x + widthSpan; x += 1) {
          const columnIndex = x - room.x;
          const bottomEdge = room.y + heightSpan - 1 - bottomInsetByColumn[columnIndex];
          if (x < leftEdge || x > rightEdge || y + room.y > bottomEdge) continue;
          const wall = x === leftEdge || x === rightEdge || y + room.y === room.y || y + room.y === bottomEdge;
          setTile(x, y + room.y, wall ? getRoomWallTile(room) : '.');
        }
      }
    };

    const carveTriangleRoom = (room, orientation) => {
      const widthSpan = Math.max(room.w - 1, 1);
      const heightSpan = Math.max(room.h - 1, 1);
      const signX = orientation.x;
      const signY = orientation.y;
      const origin = {
        x: signX > 0 ? room.x : room.x + room.w - 1,
        y: signY > 0 ? room.y : room.y + room.h - 1
      };
      const isInside = (x, y) => {
        const relX = signX * (x - origin.x);
        const relY = signY * (y - origin.y);
        return relX >= 0 && relY >= 0 && (relX / widthSpan + relY / heightSpan <= 1);
      };
      for (let y = room.y; y < room.y + room.h; y += 1) {
        for (let x = room.x; x < room.x + room.w; x += 1) {
          if (!isInside(x, y)) continue;
          const wall = !isInside(x + 1, y)
            || !isInside(x - 1, y)
            || !isInside(x, y + 1)
            || !isInside(x, y - 1);
          setTile(x, y, wall ? getRoomWallTile(room) : '.');
        }
      }
    };

    const roomsOverlap = (room) => rooms.some((other) => (
      room.x < other.x + other.w
      && room.x + room.w > other.x
      && room.y < other.y + other.h
      && room.y + room.h > other.y
    ));

    const placeRoom = (room) => {
      if (room.x < 1 || room.y < 1 || room.x + room.w >= width - 1 || room.y + room.h >= height - 1) {
        return false;
      }
      if (roomsOverlap(room)) return false;
      room.area = room.w * room.h;
      rooms.push(room);
      return true;
    };

    const findFloorInRoom = (room, attempts = 40) => {
      for (let i = 0; i < attempts; i += 1) {
        const x = randInt(room.x + 1, room.x + room.w - 2);
        const y = randInt(room.y + 1, room.y + room.h - 2);
        if (tiles[y]?.[x] === '.') return { x, y };
      }
      return null;
    };

    const carveCorridor = (start, end) => {
      const widen = (x, y) => {
        setTile(x, y, '.');
        setTile(x + 1, y, '.');
      };
      const carveLine = (x1, y1, x2, y2) => {
        const dx = Math.sign(x2 - x1);
        const dy = Math.sign(y2 - y1);
        let x = x1;
        let y = y1;
        widen(x, y);
        while (x !== x2 || y !== y2) {
          if (x !== x2) x += dx;
          if (y !== y2) y += dy;
          widen(x, y);
        }
      };
      if (Math.random() < 0.5) {
        carveLine(start.x, start.y, end.x, start.y);
        carveLine(end.x, start.y, end.x, end.y);
      } else {
        carveLine(start.x, start.y, start.x, end.y);
        carveLine(start.x, end.y, end.x, end.y);
      }
    };

    const addPillars = (room) => {
      if (room.w < 16 || room.h < 16) return;
      const pillars = randInt(1, 3);
      for (let i = 0; i < pillars; i += 1) {
        const spot = findFloorInRoom(room);
        if (!spot) continue;
        setTile(spot.x, spot.y, getRoomWallTile(room));
      }
    };

    const addPlatform = (room) => {
      if (room.w < 14 || room.h < 10) return;
      const platformY = randInt(room.y + 2, room.y + room.h - 3);
      const platformStart = randInt(room.x + 2, room.x + Math.floor(room.w / 2));
      const platformEnd = randInt(platformStart + 3, room.x + room.w - 3);
      for (let x = platformStart; x <= platformEnd; x += 1) {
        if (tiles[platformY]?.[x] === '.') setTile(x, platformY, '=');
      }
    };

    const addPlatformRun = (room) => {
      if (room.h < 24 || room.w < 18) return;
      const runCount = clamp(Math.floor(room.h / 18), 2, 4);
      for (let i = 0; i < runCount; i += 1) {
        const platformY = randInt(room.y + 2, room.y + room.h - 3);
        const minSpan = Math.max(8, Math.floor(room.w * 0.45));
        const platformStart = randInt(room.x + 2, room.x + room.w - minSpan - 2);
        const platformEnd = randInt(platformStart + minSpan, room.x + room.w - 2);
        for (let x = platformStart; x <= platformEnd; x += 1) {
          if (tiles[platformY]?.[x] === '.') setTile(x, platformY, '=');
        }
      }
    };

    const addStaircase = (room) => {
      if (room.h < 24 || room.w < 12) return;
      const maxSteps = Math.min(room.h - 4, room.w - 4, 18);
      const startLeft = Math.random() < 0.5;
      const stepX = startLeft ? 1 : -1;
      const startX = startLeft ? room.x + 2 : room.x + room.w - 3;
      const startY = room.y + room.h - 3;
      for (let i = 0; i < maxSteps; i += 1) {
        const x = startX + stepX * i;
        const y = startY - i;
        if (tiles[y]?.[x] === '.') setTile(x, y, '=');
      }
    };

    const buildCenteredPattern = (widths) => {
      const height = widths.length;
      const width = Math.max(...widths);
      const coords = [];
      widths.forEach((rowWidth, rowIndex) => {
        const left = Math.floor((width - rowWidth) / 2);
        for (let x = 0; x < rowWidth; x += 1) {
          coords.push({ dx: left + x, dy: rowIndex });
        }
      });
      return { coords, width, height };
    };

    const prefabPatterns = {
      stalactite: buildCenteredPattern([7, 7, 5, 5, 3, 3, 1]),
      stalagmite: buildCenteredPattern([1, 3, 3, 5, 5, 7, 7]),
      sandMound: {
        width: 7,
        height: 4,
        coords: [
          { dx: 0, dy: 0 },
          { dx: 6, dy: 0 },
          { dx: 1, dy: 1 },
          { dx: 5, dy: 1 },
          { dx: 2, dy: 2 },
          { dx: 4, dy: 2 },
          { dx: 3, dy: 3 }
        ]
      },
      sandDune: buildCenteredPattern([3, 5, 7, 5, 3]),
      largeT: {
        width: 7,
        height: 6,
        coords: [
          ...Array.from({ length: 7 }, (_, x) => ({ dx: x, dy: 0 })),
          ...Array.from({ length: 5 }, (_, y) => ({ dx: 2, dy: y + 1 })),
          ...Array.from({ length: 5 }, (_, y) => ({ dx: 3, dy: y + 1 })),
          ...Array.from({ length: 5 }, (_, y) => ({ dx: 4, dy: y + 1 }))
        ]
      },
      cavePlatform: {
        width: 6,
        height: 4,
        coords: [
          ...Array.from({ length: 4 }, (_, x) => ({ dx: x + 1, dy: 0 })),
          ...Array.from({ length: 6 }, (_, x) => ({ dx: x, dy: 1 })),
          ...Array.from({ length: 6 }, (_, x) => ({ dx: x, dy: 2 })),
          ...Array.from({ length: 4 }, (_, x) => ({ dx: x + 1, dy: 3 }))
        ]
      },
      industrialPlatform: {
        width: 6,
        height: 1,
        coords: Array.from({ length: 6 }, (_, x) => ({ dx: x, dy: 0 }))
      },
      sandPlatform: {
        width: 7,
        height: 1,
        coords: Array.from({ length: 7 }, (_, x) => ({ dx: x, dy: 0 }))
      },
      crystalShard: buildCenteredPattern([1, 3, 5, 3, 1]),
      crystalSpire: buildCenteredPattern([1, 3, 5, 5, 3, 1])
    };

    const placePatternInRoom = (room, pattern, options = {}) => {
      const { width, height, coords } = pattern;
      if (room.w < width + 2 || room.h < height + 2) return false;
      const attempts = options.attempts ?? 30;
      const tileChar = options.tileChar || getRoomWallTile(room);
      const minX = room.x + 1;
      const maxX = room.x + room.w - width - 1;
      const minY = room.y + 1;
      const maxY = room.y + room.h - height - 1;
      if (maxX < minX || maxY < minY) return false;
      for (let i = 0; i < attempts; i += 1) {
        const originX = randInt(minX, maxX);
        let originY = randInt(minY, maxY);
        if (options.anchor === 'ceiling') {
          originY = room.y + 1;
        } else if (options.anchor === 'floor') {
          originY = room.y + room.h - height - 1;
        }
        const canPlace = coords.every(({ dx, dy }) => tiles[originY + dy]?.[originX + dx] === '.');
        if (!canPlace) continue;
        coords.forEach(({ dx, dy }) => setTile(originX + dx, originY + dy, tileChar));
        return true;
      }
      return false;
    };

    const addIcePatch = (room) => {
      if (room.w < 8) return;
      const spot = findFloorInRoom(room);
      if (!spot) return;
      const length = randInt(3, Math.min(8, room.w - 4));
      const startX = clamp(spot.x - Math.floor(length / 2), room.x + 1, room.x + room.w - length - 1);
      for (let x = startX; x < startX + length; x += 1) {
        if (tiles[spot.y]?.[x] === '.') setTile(x, spot.y, 'I');
      }
    };

    const addSandPlatform = (room) => {
      placePatternInRoom(room, prefabPatterns.sandPlatform, { tileChar: 's' });
    };

    const addSandMound = (room) => {
      placePatternInRoom(room, prefabPatterns.sandMound, { tileChar: 'E' });
    };

    const addSandDune = (room) => {
      placePatternInRoom(room, prefabPatterns.sandDune, { tileChar: 'E' });
    };

    const addSandStalactite = (room) => {
      placePatternInRoom(room, prefabPatterns.stalactite, { anchor: 'ceiling', tileChar: 'E' });
    };

    const addSandStalagmite = (room) => {
      placePatternInRoom(room, prefabPatterns.stalagmite, { anchor: 'floor', tileChar: 'E' });
    };

    const addCrystalCluster = (room) => {
      const crystalTiles = ['J', 'G', 'V'];
      const pattern = pickOne([prefabPatterns.crystalShard, prefabPatterns.crystalSpire]);
      placePatternInRoom(room, pattern, { tileChar: pickOne(crystalTiles) });
    };

    const addStalactite = (room) => {
      placePatternInRoom(room, prefabPatterns.stalactite, { anchor: 'ceiling' });
    };

    const addStalagmite = (room) => {
      placePatternInRoom(room, prefabPatterns.stalagmite, { anchor: 'floor' });
    };

    const addCavePlatform = (room) => {
      placePatternInRoom(room, prefabPatterns.cavePlatform);
    };

    const addIndustrialPlatform = (room) => {
      placePatternInRoom(room, prefabPatterns.industrialPlatform);
    };

    const addIndustrialT = (room) => {
      placePatternInRoom(room, prefabPatterns.largeT, { anchor: 'floor' });
    };

    const addSwitchTile = (room) => {
      const spot = findFloorInRoom(room);
      if (!spot) return;
      setTile(spot.x, spot.y, 'T');
    };

    const addConveyor = (room, options = {}) => {
      if (room.w < 10) return;
      const spot = findFloorInRoom(room);
      if (!spot) return;
      const length = randInt(4, Math.min(10, room.w - 4));
      const anchorX = options.anchorX ?? spot.x;
      const startX = clamp(anchorX - Math.floor(length / 2), room.x + 1, room.x + room.w - length - 1);
      const dir = Math.random() < 0.5 ? '<' : '>';
      for (let x = startX; x < startX + length; x += 1) {
        if (tiles[spot.y]?.[x] === '.') setTile(x, spot.y, dir);
      }
      const spikeChance = 0.65;
      if (Math.random() < spikeChance) {
        const endX = dir === '<' ? startX : startX + length - 1;
        const spikeX = dir === '<' ? endX - 1 : endX + 1;
        if (spikeX >= room.x + 1 && spikeX <= room.x + room.w - 2) {
          if (tiles[spot.y]?.[spikeX] === '.') setTile(spikeX, spot.y, '*');
        }
      }
      return { x: startX, y: spot.y, length, dir };
    };

    const addPit = (room, hazard) => {
      const pitWidth = 6;
      const pitHeight = 2;
      if (room.w < pitWidth + 2 || room.h < pitHeight + 2) return;
      const wallTile = getRoomWallTile(room);
      const startX = randInt(room.x + 1, room.x + room.w - pitWidth - 1);
      const startY = randInt(room.y + 1, room.y + room.h - pitHeight - 1);
      for (let y = 0; y < pitHeight; y += 1) {
        for (let x = 0; x < pitWidth; x += 1) {
          const tileX = startX + x;
          const tileY = startY + y;
          const isBottom = y === pitHeight - 1;
          const isWall = x === 0 || x === pitWidth - 1;
          const char = isBottom || isWall ? wallTile : hazard;
          setTile(tileX, tileY, char);
        }
      }
    };

    const addHazardFloor = (room, hazard, reservedTiles = new Set()) => {
      const minSize = 8;
      if (room.w < minSize || room.h < minSize) return;
      const floorY = room.y + room.h - 2;
      const depth = randInt(1, 2);
      const topY = Math.max(room.y + 1, floorY - depth + 1);
      for (let y = topY; y <= floorY; y += 1) {
        for (let x = room.x + 1; x <= room.x + room.w - 2; x += 1) {
          if (reservedTiles.has(`${x},${y}`)) continue;
          if (tiles[y]?.[x] === '.') setTile(x, y, hazard);
        }
      }
    };

    const addElevator = (room, options = {}) => {
      const shaftHeight = 6;
      if (room.h < shaftHeight + 4) return;
      const anchorX = options.anchorX ?? randInt(room.x + 2, room.x + room.w - 3);
      const shaftX = clamp(anchorX, room.x + 2, room.x + room.w - 3);
      const shaftY = randInt(room.y + 2, room.y + room.h - shaftHeight - 2);
      for (let y = 0; y < shaftHeight; y += 1) {
        const tileY = shaftY + y;
        for (let dx = -1; dx <= 1; dx += 1) {
          const tileX = shaftX + dx;
          if (tileX < room.x + 1 || tileX > room.x + room.w - 2) continue;
          if (tiles[tileY]?.[tileX] !== 'D') setTile(tileX, tileY, '.');
        }
      }
      for (let y = 0; y < shaftHeight; y += 1) {
        const tileY = shaftY + y;
        setTile(shaftX, tileY, '.');
        addElevatorPath(shaftX, tileY);
      }
      const platformY = shaftY + shaftHeight - 1;
      for (let dx = -1; dx <= 1; dx += 1) {
        addElevatorPlatform(shaftX + dx, platformY);
      }
      const spikeChance = 0.7;
      const spikeY = platformY + 1;
      if (Math.random() < spikeChance && spikeY < room.y + room.h - 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          const spikeX = shaftX + dx;
          if (tiles[spikeY]?.[spikeX] === '.') setTile(spikeX, spikeY, '*');
        }
      }
      return { x: shaftX, y: platformY };
    };

    const addHorizontalElevator = (room, options = {}) => {
      const shaftLength = 7;
      if (room.w < shaftLength + 4) return;
      const anchorY = options.anchorY ?? randInt(room.y + 2, room.y + room.h - 3);
      const shaftY = clamp(anchorY, room.y + 2, room.y + room.h - 3);
      const shaftX = randInt(room.x + 2, room.x + room.w - shaftLength - 2);
      for (let x = 0; x < shaftLength; x += 1) {
        const tileX = shaftX + x;
        for (let dy = -1; dy <= 1; dy += 1) {
          const tileY = shaftY + dy;
          if (tileY < room.y + 1 || tileY > room.y + room.h - 2) continue;
          if (tiles[tileY]?.[tileX] !== 'D') setTile(tileX, tileY, '.');
        }
      }
      for (let x = 0; x < shaftLength; x += 1) {
        const tileX = shaftX + x;
        setTile(tileX, shaftY, '.');
        addElevatorPath(tileX, shaftY);
      }
      const platformX = shaftX;
      for (let dx = -1; dx <= 1; dx += 1) {
        addElevatorPlatform(platformX + dx, shaftY);
      }
      const spikeChance = 0.55;
      if (Math.random() < spikeChance) {
        const spikeX = shaftX - 1;
        if (spikeX >= room.x + 1 && tiles[shaftY]?.[spikeX] === '.') {
          setTile(spikeX, shaftY, '*');
        }
      }
      return { x: platformX, y: shaftY };
    };

    const addTriangleBlocks = (room) => {
      const count = randInt(1, 3);
      const wallTile = getRoomWallTile(room);
      const triangleSizes = [
        { w: 1, h: 1 },
        { w: 2, h: 1 },
        { w: 1, h: 2 }
      ];
      for (let i = 0; i < count; i += 1) {
        const spot = findFloorInRoom(room);
        if (!spot) continue;
        const size = pickOne(triangleSizes);
        const orientation = pickOne([
          { x: 1, y: 1 },
          { x: -1, y: 1 },
          { x: 1, y: -1 },
          { x: -1, y: -1 }
        ]);
        const origin = {
          x: orientation.x > 0 ? spot.x : spot.x + size.w - 1,
          y: orientation.y > 0 ? spot.y : spot.y + size.h - 1
        };
        const widthSpan = Math.max(size.w - 1, 1);
        const heightSpan = Math.max(size.h - 1, 1);
        for (let y = 0; y < size.h; y += 1) {
          for (let x = 0; x < size.w; x += 1) {
            const tileX = origin.x + orientation.x * x;
            const tileY = origin.y + orientation.y * y;
            const relX = orientation.x * (tileX - origin.x);
            const relY = orientation.y * (tileY - origin.y);
            if (relX / widthSpan + relY / heightSpan <= 1) {
              if (tiles[tileY]?.[tileX] === '.') setTile(tileX, tileY, wallTile);
            }
          }
        }
      }
    };

    const biomeTypes = ['cave', 'industrial', 'ice', 'desert', 'crystal'];
    const biomeSeeds = [];
    const usedSeedKeys = new Set();
    while (biomeSeeds.length < biomeTypes.length) {
      const seedCol = randInt(0, cols - 1);
      const seedRow = randInt(0, rows - 1);
      const key = `${seedCol},${seedRow}`;
      if (usedSeedKeys.has(key)) continue;
      usedSeedKeys.add(key);
      biomeSeeds.push({ col: seedCol, row: seedRow, type: biomeTypes[biomeSeeds.length] });
    }
    const biomeMap = Array.from({ length: rows }, () => Array.from({ length: cols }, () => biomeTypes[0]));
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        let bestSeed = biomeSeeds[0];
        let bestDistance = Infinity;
        biomeSeeds.forEach((seed) => {
          const distance = Math.abs(seed.col - col) + Math.abs(seed.row - row);
          if (distance < bestDistance) {
            bestDistance = distance;
            bestSeed = seed;
          }
        });
        biomeMap[row][col] = bestSeed.type;
      }
    }

    const addCorridorDetails = (room) => {
      if (room.w < 6 || room.h < 6) return;
      if (Math.random() < 0.6) addPlatform(room);
      if (Math.random() < 0.4) addTriangleBlocks(room);
      if (room.biome === 'cave') {
        if (Math.random() < 0.4) addStalactite(room);
        if (Math.random() < 0.4) addStalagmite(room);
        if (Math.random() < 0.4) addCavePlatform(room);
      } else if (room.biome === 'industrial') {
        if (Math.random() < 0.45) addIndustrialPlatform(room);
        if (Math.random() < 0.25) addIndustrialT(room);
        if (Math.random() < 0.3) addConveyor(room);
      } else if (room.biome === 'ice') {
        if (Math.random() < 0.45) addIcePatch(room);
      } else if (room.biome === 'desert') {
        if (Math.random() < 0.45) addSandPlatform(room);
        if (Math.random() < 0.35) addSandDune(room);
      } else if (room.biome === 'crystal') {
        if (Math.random() < 0.5) addCrystalCluster(room);
      }
    };

    const pickSpanStart = (minValue, maxValue, span, positions) => {
      const maxStart = maxValue - (span - 1);
      const minStart = minValue;
      if (maxStart < minStart) return minStart;
      const choices = positions
        .map((position) => clamp(position, minStart, maxStart))
        .filter((value, index, list) => list.indexOf(value) === index);
      return pickOne(choices.length ? choices : [minStart]);
    };

    const carveConnection = (from, to) => {
      const horizontal = from.y === to.y;
      const wideJoin = Math.random() < 0.3;
      const isCorridor = wideJoin;
      const span = isCorridor
        ? (horizontal ? Math.min(from.h - 2, to.h - 2) : Math.min(from.w - 2, to.w - 2))
        : 2;
      const doorwayTile = isCorridor ? '.' : 'D';

      if (horizontal) {
        const doorX = to.x > from.x ? from.x + from.w - 1 : from.x;
        const otherDoorX = to.x > from.x ? to.x : to.x + to.w - 1;
        const minY = Math.max(from.y + 1, to.y + 1);
        const maxY = Math.min(from.y + from.h - 2, to.y + to.h - 2);
        const maxSpan = Math.max(1, maxY - minY + 1);
        const corridorSpan = Math.min(span, maxSpan);
        const minStart = minY;
        const maxStart = maxY - (corridorSpan - 1);
        const midStart = Math.floor((minStart + maxStart) / 2);
        const startY = pickSpanStart(minY, maxY, corridorSpan, [minStart, midStart, maxStart]);
        for (let i = 0; i < corridorSpan; i += 1) {
          setTile(doorX, startY + i, doorwayTile);
          setTile(otherDoorX, startY + i, doorwayTile);
        }
        const startX = Math.min(doorX, otherDoorX) + 1;
        const endX = Math.max(doorX, otherDoorX) - 1;
        for (let i = 0; i < corridorSpan; i += 1) {
          for (let x = startX; x <= endX; x += 1) {
            setTile(x, startY + i, doorwayTile);
          }
        }
        if (isCorridor) {
          addCorridorDetails({
            x: startX,
            y: startY,
            w: endX - startX + 1,
            h: corridorSpan,
            biome: from.biome,
            wallTile: from.wallTile
          });
        }
        return;
      }

      const doorY = to.y > from.y ? from.y + from.h - 1 : from.y;
      const otherDoorY = to.y > from.y ? to.y : to.y + to.h - 1;
      const minX = Math.max(from.x + 1, to.x + 1);
      const maxX = Math.min(from.x + from.w - 2, to.x + to.w - 2);
      const maxSpan = Math.max(1, maxX - minX + 1);
      const corridorSpan = Math.min(span, maxSpan);
      const minStart = minX;
      const maxStart = maxX - (corridorSpan - 1);
      const midStart = Math.floor((minStart + maxStart) / 2);
      const startX = pickSpanStart(minX, maxX, corridorSpan, [minStart, midStart, maxStart]);
      for (let i = 0; i < corridorSpan; i += 1) {
        setTile(startX + i, doorY, doorwayTile);
        setTile(startX + i, otherDoorY, doorwayTile);
      }
      const startY = Math.min(doorY, otherDoorY) + 1;
      const endY = Math.max(doorY, otherDoorY) - 1;
      for (let i = 0; i < corridorSpan; i += 1) {
        for (let y = startY; y <= endY; y += 1) {
          setTile(startX + i, y, doorwayTile);
        }
      }
      if (isCorridor) {
        addCorridorDetails({
          x: startX,
          y: startY,
          w: corridorSpan,
          h: endY - startY + 1,
          biome: from.biome,
          wallTile: from.wallTile
        });
      }
    };

    const addRoomDetails = (room) => {
      addPillars(room);
      if (Math.random() < 0.65) addPlatform(room);
      if (room.h >= 28) {
        addPlatformRun(room);
        addStaircase(room);
      }
      addTriangleBlocks(room);
      if (room.biome === 'cave') {
        if (Math.random() < 0.5) addStalactite(room);
        if (Math.random() < 0.5) addStalagmite(room);
        if (Math.random() < 0.45) addCavePlatform(room);
        if (Math.random() < 0.6) addPit(room, pickOne(['~', 'L']));
      } else if (room.biome === 'industrial') {
        if (Math.random() < 0.5) addIndustrialPlatform(room);
        if (Math.random() < 0.4) addIndustrialT(room);
        if (Math.random() < 0.35) addSwitchTile(room);
        let elevatorSpot = null;
        let conveyorSpot = null;
        if (Math.random() < 0.45) {
          elevatorSpot = addElevator(room);
        } else if (Math.random() < 0.25) {
          elevatorSpot = addHorizontalElevator(room);
        }
        if (Math.random() < 0.55) {
          conveyorSpot = addConveyor(room, {
            anchorX: elevatorSpot?.x
          });
        }
        if (!elevatorSpot && conveyorSpot && Math.random() < 0.5) {
          addElevator(room, { anchorX: conveyorSpot.x });
        }
        if (Math.random() < 0.45) addPit(room, '*');
      } else if (room.biome === 'ice') {
        if (Math.random() < 0.6) addIcePatch(room);
        if (Math.random() < 0.4) addPit(room, '~');
        if (Math.random() < 0.35) addPit(room, '*');
      } else if (room.biome === 'desert') {
        if (Math.random() < 0.55) addSandPlatform(room);
        if (Math.random() < 0.5) addSandMound(room);
        if (Math.random() < 0.45) addSandDune(room);
        if (Math.random() < 0.5) addSandStalactite(room);
        if (Math.random() < 0.5) addSandStalagmite(room);
        if (Math.random() < 0.35) addPit(room, '~');
      } else if (room.biome === 'crystal') {
        if (Math.random() < 0.65) addCrystalCluster(room);
        if (Math.random() < 0.5) addCrystalCluster(room);
        if (Math.random() < 0.35) addHazardFloor(room, '!');
      }
    };

    const cellIndex = (col, row) => row * cols + col;
    const cellFromIndex = (index) => ({ col: index % cols, row: Math.floor(index / cols) });
    const cellCenterDistance = (col, row) => {
      const centerX = 1 + col * blockWidth + Math.floor(blockWidth / 2);
      const centerY = 1 + row * blockHeight + Math.floor(blockHeight / 2);
      return Math.hypot(centerX - spawn.x, centerY - spawn.y);
    };
    const targetRooms = clamp(Math.floor(maxRooms * 0.7), 3, maxRooms);
    const occupied = new Set();
    const adjacency = new Map();
    const startCellIndex = (() => {
      let bestIndex = 0;
      let bestDistance = Infinity;
      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const dist = cellCenterDistance(col, row);
          if (dist < bestDistance) {
            bestDistance = dist;
            bestIndex = cellIndex(col, row);
          }
        }
      }
      return bestIndex;
    })();
    occupied.add(startCellIndex);
    adjacency.set(startCellIndex, new Set());
    while (occupied.size < targetRooms) {
      const frontier = Array.from(occupied).filter((index) => {
        const { col, row } = cellFromIndex(index);
        return (
          (col > 0 && !occupied.has(cellIndex(col - 1, row)))
          || (col < cols - 1 && !occupied.has(cellIndex(col + 1, row)))
          || (row > 0 && !occupied.has(cellIndex(col, row - 1)))
          || (row < rows - 1 && !occupied.has(cellIndex(col, row + 1)))
        );
      });
      if (frontier.length === 0) break;
      const fromIndex = pickOne(frontier);
      const { col, row } = cellFromIndex(fromIndex);
      const neighbors = [];
      if (col > 0 && !occupied.has(cellIndex(col - 1, row))) neighbors.push(cellIndex(col - 1, row));
      if (col < cols - 1 && !occupied.has(cellIndex(col + 1, row))) neighbors.push(cellIndex(col + 1, row));
      if (row > 0 && !occupied.has(cellIndex(col, row - 1))) neighbors.push(cellIndex(col, row - 1));
      if (row < rows - 1 && !occupied.has(cellIndex(col, row + 1))) neighbors.push(cellIndex(col, row + 1));
      if (neighbors.length === 0) break;
      const nextIndex = pickOne(neighbors);
      occupied.add(nextIndex);
      if (!adjacency.has(fromIndex)) adjacency.set(fromIndex, new Set());
      if (!adjacency.has(nextIndex)) adjacency.set(nextIndex, new Set());
      adjacency.get(fromIndex).add(nextIndex);
      adjacency.get(nextIndex).add(fromIndex);
    }

    const biomeRoomTypes = {
      cave: ['cave', 'circular'],
      industrial: ['room'],
      ice: ['room', 'circular'],
      desert: ['room', 'circular'],
      crystal: ['room', 'circular']
    };
    const biomeWallTiles = {
      cave: 'R',
      ice: 'F',
      industrial: '#',
      desert: 'E',
      crystal: 'Q'
    };

    occupied.forEach((index) => {
      const { col, row } = cellFromIndex(index);
      const biome = biomeMap[row]?.[col] || 'industrial';
      const roomType = pickOne(biomeRoomTypes[biome] || ['room']);
      const roomX = 1 + col * blockWidth + roomPadding;
      const roomY = 1 + row * blockHeight + roomPadding;
      const roomW = Math.max(6, blockWidth - roomPadding * 2);
      const roomH = Math.max(6, blockHeight - roomPadding * 2);
      const room = {
        x: roomX,
        y: roomY,
        w: roomW,
        h: roomH,
        type: roomType,
        biome,
        wallTile: biomeWallTiles[biome] || '#',
        cellIndex: index
      };
      placeRoom(room);
      if (roomType === 'cave') {
        carveCaveRoom(room);
      } else if (roomType === 'circular') {
        carveCircularRoom(room);
      } else {
        carveRectRoom(room);
      }
      addRoomDetails(room);
    });

    rooms.forEach((room) => {
      room.center = {
        x: Math.floor(room.x + room.w / 2),
        y: Math.floor(room.y + room.h / 2)
      };
      room.area = room.w * room.h;
    });

    const linkedPairs = new Set();
    const pairKey = (a, b) => {
      const left = Math.min(a, b);
      const right = Math.max(a, b);
      return `${left}:${right}`;
    };
    const roomByCell = new Map(rooms.map((room) => [room.cellIndex, room]));
    const addConnection = (aIndex, bIndex) => {
      const key = pairKey(aIndex, bIndex);
      if (linkedPairs.has(key)) return;
      linkedPairs.add(key);
      const fromRoom = roomByCell.get(aIndex);
      const toRoom = roomByCell.get(bIndex);
      if (!fromRoom || !toRoom) return;
      carveConnection(fromRoom, toRoom);
    };
    adjacency.forEach((neighbors, index) => {
      neighbors.forEach((neighbor) => addConnection(index, neighbor));
    });

    rooms.forEach((room) => {
      const { col, row } = cellFromIndex(room.cellIndex);
      const extraNeighbors = [];
      if (col > 0) extraNeighbors.push(cellIndex(col - 1, row));
      if (col < cols - 1) extraNeighbors.push(cellIndex(col + 1, row));
      if (row > 0) extraNeighbors.push(cellIndex(col, row - 1));
      if (row < rows - 1) extraNeighbors.push(cellIndex(col, row + 1));
      extraNeighbors.forEach((neighbor) => {
        if (!occupied.has(neighbor)) return;
        if (Math.random() < 0.25) addConnection(room.cellIndex, neighbor);
      });
    });

    const findRoomDoorTiles = (room) => {
      const doors = [];
      const topY = room.y;
      const bottomY = room.y + room.h - 1;
      const leftX = room.x;
      const rightX = room.x + room.w - 1;
      for (let x = leftX; x <= rightX; x += 1) {
        if (tiles[topY]?.[x] === 'D') doors.push({ x, y: topY, side: 'top' });
        if (tiles[bottomY]?.[x] === 'D') doors.push({ x, y: bottomY, side: 'bottom' });
      }
      for (let y = topY; y <= bottomY; y += 1) {
        if (tiles[y]?.[leftX] === 'D') doors.push({ x: leftX, y, side: 'left' });
        if (tiles[y]?.[rightX] === 'D') doors.push({ x: rightX, y, side: 'right' });
      }
      return doors;
    };

    const clearDoorFronts = () => {
      const clearDepth = 2;
      const extraSolidDepth = 3;
      const clearSpan = 0;
      const isSolidBlock = (room, tile) => tile === getRoomWallTile(room);
      rooms.forEach((room) => {
        const doors = findRoomDoorTiles(room);
        doors.forEach((door) => {
          if (door.side === 'top' || door.side === 'bottom') {
            const dir = door.side === 'top' ? 1 : -1;
            for (let dy = 1; dy <= clearDepth; dy += 1) {
              for (let dx = -clearSpan; dx <= clearSpan; dx += 1) {
                const nx = door.x + dx;
                const ny = door.y + dir * dy;
                if (nx < room.x + 1 || nx > room.x + room.w - 2) continue;
                if (ny < room.y + 1 || ny > room.y + room.h - 2) continue;
                if (tiles[ny]?.[nx] !== 'D') setTile(nx, ny, '.');
              }
            }
            if (door.side === 'top') {
              for (let dy = clearDepth + 1; dy <= extraSolidDepth; dy += 1) {
                for (let dx = -clearSpan; dx <= clearSpan; dx += 1) {
                  const nx = door.x + dx;
                  const ny = door.y + dir * dy;
                  if (nx < room.x + 1 || nx > room.x + room.w - 2) continue;
                  if (ny < room.y + 1 || ny > room.y + room.h - 2) continue;
                  if (tiles[ny]?.[nx] !== 'D' && isSolidBlock(room, tiles[ny]?.[nx])) {
                    setTile(nx, ny, '.');
                  }
                }
              }
            }
          } else {
            const dir = door.side === 'left' ? 1 : -1;
            for (let dx = 1; dx <= clearDepth; dx += 1) {
              for (let dy = -clearSpan; dy <= clearSpan; dy += 1) {
                const nx = door.x + dir * dx;
                const ny = door.y + dy;
                if (nx < room.x + 1 || nx > room.x + room.w - 2) continue;
                if (ny < room.y + 1 || ny > room.y + room.h - 2) continue;
                if (tiles[ny]?.[nx] !== 'D') setTile(nx, ny, '.');
              }
            }
          }
        });
      });
    };

    const addUpperDoorSupports = () => {
      const supportChance = 0.9;
      rooms.forEach((room) => {
        const topY = room.y;
        const supportY = room.y + 3;
        if (supportY >= room.y + room.h - 1) return;
        let segmentStart = null;
        for (let x = room.x; x <= room.x + room.w - 1; x += 1) {
          const isDoor = tiles[topY]?.[x] === 'D';
          if (isDoor && segmentStart === null) {
            segmentStart = x;
          }
          if ((!isDoor || x === room.x + room.w - 1) && segmentStart !== null) {
            const segmentEnd = isDoor ? x : x - 1;
            if (Math.random() < supportChance) {
              const supportChar = Math.random() < 0.55 ? '=' : getRoomWallTile(room);
              for (let sx = segmentStart; sx <= segmentEnd; sx += 1) {
                if (tiles[supportY]?.[sx] === '.') {
                  setTile(sx, supportY, supportChar);
                }
              }
            }
            segmentStart = null;
          }
        }
      });
    };

    const addLowerDoorPlatforms = () => {
      rooms.forEach((room) => {
        const bottomY = room.y + room.h - 1;
        const platformY = bottomY - 2;
        if (platformY <= room.y) return;
        let segmentStart = null;
        for (let x = room.x; x <= room.x + room.w - 1; x += 1) {
          const isDoor = tiles[bottomY]?.[x] === 'D';
          if (isDoor && segmentStart === null) {
            segmentStart = x;
          }
          if ((!isDoor || x === room.x + room.w - 1) && segmentStart !== null) {
            const segmentEnd = isDoor ? x : x - 1;
            for (let sx = segmentStart; sx <= segmentEnd; sx += 1) {
              if (tiles[platformY]?.[sx] === '.') {
                setTile(sx, platformY, '=');
              }
            }
            segmentStart = null;
          }
        }
      });
    };

    clearDoorFronts();
    addUpperDoorSupports();
    addLowerDoorPlatforms();

    const clearElevatorsInRoom = (room) => {
      for (let i = elevatorPaths.length - 1; i >= 0; i -= 1) {
        const path = elevatorPaths[i];
        if (path.x >= room.x && path.x <= room.x + room.w - 1 && path.y >= room.y && path.y <= room.y + room.h - 1) {
          elevatorPathSet.delete(`${path.x},${path.y}`);
          elevatorPaths.splice(i, 1);
        }
      }
      for (let i = elevators.length - 1; i >= 0; i -= 1) {
        const platform = elevators[i];
        if (
          platform.x >= room.x
          && platform.x <= room.x + room.w - 1
          && platform.y >= room.y
          && platform.y <= room.y + room.h - 1
        ) {
          elevatorSet.delete(`${platform.x},${platform.y}`);
          elevators.splice(i, 1);
        }
      }
    };

    const carveSimpleRoom = (room, wallTile) => {
      const doorTiles = new Set(findRoomDoorTiles(room).map((door) => `${door.x},${door.y}`));
      for (let y = room.y; y < room.y + room.h; y += 1) {
        for (let x = room.x; x < room.x + room.w; x += 1) {
          const key = `${x},${y}`;
          if (doorTiles.has(key)) {
            setTile(x, y, 'D');
            continue;
          }
          const wall = x === room.x || x === room.x + room.w - 1 || y === room.y || y === room.y + room.h - 1;
          setTile(x, y, wall ? wallTile : '.');
        }
      }
    };

    const placeUpsideTPrefab = (centerX, centerY, tileChar) => {
      const originX = centerX - 3;
      const originY = centerY - 3;
      for (let y = 0; y < 7; y += 1) {
        for (let x = 0; x < 7; x += 1) {
          if (y <= 2) {
            if (x >= 2 && x <= 4) {
              setTile(originX + x, originY + y, tileChar);
            }
          } else {
            setTile(originX + x, originY + y, tileChar);
          }
        }
      }
    };

    let spawnRoom = rooms[0];
    let bestDistance = Infinity;
    rooms.forEach((room) => {
      const dist = Math.hypot(room.center.x - spawn.x, room.center.y - spawn.y);
      if (dist < bestDistance) {
        bestDistance = dist;
        spawnRoom = room;
      }
    });
    spawn.x = spawnRoom.center.x;
    spawn.y = spawnRoom.center.y;
    setTile(spawn.x, spawn.y, '.');

    const getDoorLandingPads = (room) => {
      const pads = [];
      const doors = findRoomDoorTiles(room);
      doors.forEach((door) => {
        if (door.side === 'bottom') return;
        let padX = door.x;
        let padY = door.y;
        if (door.side === 'top') {
          padY = door.y + 1;
        } else if (door.side === 'left') {
          padX = door.x + 1;
        } else if (door.side === 'right') {
          padX = door.x - 1;
        } else if (door.side === 'bottom') {
          padY = door.y - 1;
        }
        if (padX < room.x + 1 || padX > room.x + room.w - 2) return;
        if (padY < room.y + 1 || padY > room.y + room.h - 2) return;
        pads.push({ x: padX, y: padY, type: 'clear' });
        const platformY = Math.min(room.y + room.h - 2, padY + 1);
        if (platformY >= room.y + 1 && platformY <= room.y + room.h - 2) {
          pads.push({ x: padX, y: platformY, type: 'platform' });
        }
      });
      return pads;
    };

    const addHazardRooms = () => {
      const hazardTypes = ['L', 'A', '~'];
      const candidates = rooms.filter((room) => {
        if (room === spawnRoom) return false;
        if (room.w < 8 || room.h < 8) return false;
        const doors = findRoomDoorTiles(room);
        return !doors.some((door) => door.side === 'bottom');
      });
      if (candidates.length === 0) return;
      const targetCount = clamp(Math.floor(candidates.length * 0.3), 1, Math.min(4, candidates.length));
      for (let i = 0; i < targetCount; i += 1) {
        const index = randInt(0, candidates.length - 1);
        const room = candidates.splice(index, 1)[0];
        const landingPads = getDoorLandingPads(room);
        const reserved = new Set(landingPads.map((pad) => `${pad.x},${pad.y}`));
        addHazardFloor(room, pickOne(hazardTypes), reserved);
        landingPads.forEach((pad) => {
          if (pad.type === 'platform') {
            if (tiles[pad.y]?.[pad.x] !== 'D') setTile(pad.x, pad.y, '=');
          } else if (tiles[pad.y]?.[pad.x] !== 'D') {
            setTile(pad.x, pad.y, '.');
          }
        });
      }
    };

    addHazardRooms();

    const addSpawnPitPlatform = () => {
      const wallTile = getRoomWallTile(spawnRoom);
      const topY = spawn.y + 1;
      const bottomY = spawn.y + 2;
      const leftX = spawn.x - 2;
      const rightX = spawn.x + 2;
      if (topY >= height || bottomY >= height) return;
      for (let x = leftX; x <= rightX; x += 1) {
        if (x < 0 || x >= width) continue;
        if (tiles[bottomY]?.[x] !== 'D') setTile(x, bottomY, wallTile);
        if (x === leftX || x === rightX) {
          if (tiles[topY]?.[x] !== 'D') setTile(x, topY, wallTile);
        } else if (tiles[topY]?.[x] !== 'D') {
          setTile(x, topY, '=');
        }
      }
    };

    addSpawnPitPlatform();

    const distanceFromSpawn = (() => {
      const distances = new Map();
      const queue = [spawnRoom.cellIndex];
      distances.set(spawnRoom.cellIndex, 0);
      while (queue.length) {
        const current = queue.shift();
        const dist = distances.get(current) ?? 0;
        const neighbors = adjacency.get(current) || [];
        Array.from(neighbors).forEach((neighbor) => {
          if (distances.has(neighbor)) return;
          distances.set(neighbor, dist + 1);
          queue.push(neighbor);
        });
      }
      return distances;
    })();
    const roomDistance = (room) => distanceFromSpawn.get(room.cellIndex) ?? Infinity;
    const reservedRooms = new Set([spawnRoom.cellIndex]);
    const selectedRooms = [];
    const powerupPrefabTile = 'F';

    const isRoomFarEnough = (room, minSteps = 3) => selectedRooms.every((entry) => {
      const a = cellFromIndex(room.cellIndex);
      const b = cellFromIndex(entry.cellIndex);
      return Math.abs(a.col - b.col) + Math.abs(a.row - b.row) >= minSteps;
    });

    const isRoomFarFrom = (room, list, minSteps = 2) => list.every((entry) => {
      const a = cellFromIndex(room.cellIndex);
      const b = cellFromIndex(entry.cellIndex);
      return Math.abs(a.col - b.col) + Math.abs(a.row - b.row) >= minSteps;
    });

    const placePowerupPrefabRoom = (room, options) => {
      const {
        powerupChar,
        wallTile,
        prefabTile = powerupPrefabTile,
        blockChar = null,
        prefabOffsetY = 0
      } = options;
      const centerX = Math.floor(room.x + room.w / 2);
      const centerY = Math.floor(room.y + room.h / 2) + prefabOffsetY;
      const originX = centerX - 3;
      const originY = centerY - 3;
      if (originX < room.x + 1 || originX + 6 > room.x + room.w - 2) return false;
      if (originY < room.y + 1 || originY + 6 > room.y + room.h - 2) return false;
      clearElevatorsInRoom(room);
      carveSimpleRoom(room, wallTile);
      placeUpsideTPrefab(centerX, centerY, prefabTile);
      setTile(centerX, centerY, powerupChar);
      if (blockChar) {
        for (let dy = -1; dy <= 1; dy += 1) {
          for (let dx = -1; dx <= 1; dx += 1) {
            if (dx === 0 && dy === 0) continue;
            const bx = centerX + dx;
            const by = centerY + dy;
            if (bx <= room.x || bx >= room.x + room.w - 1) continue;
            if (by <= room.y || by >= room.y + room.h - 1) continue;
            setTile(bx, by, blockChar);
          }
        }
      }
      return true;
    };

    const placeMapRoom = (room) => placePowerupPrefabRoom(room, {
      powerupChar: 'M',
      wallTile: 'F'
    });

    const powerupSpecs = [
      {
        id: 'chainsaw',
        powerupChar: 'g',
        wallTile: 'F',
        minW: 10,
        minH: 10
      },
      {
        id: 'magboots',
        powerupChar: 'm',
        wallTile: 'F',
        minW: 10,
        minH: 10,
        blockChar: 'Q'
      },
      {
        id: 'flamethrower',
        powerupChar: 'f',
        wallTile: 'F',
        minW: 10,
        minH: 18,
        prefabOffsetY: -4
      },
      {
        id: 'ignitir',
        powerupChar: 'i',
        wallTile: 'N',
        minW: 10,
        minH: 10,
        blockChar: 'N'
      }
    ];

    const sortedRooms = rooms
      .filter((room) => room !== spawnRoom)
      .sort((a, b) => roomDistance(a) - roomDistance(b));

    const maxSpecialRooms = Math.floor(rooms.length / 11);
    const specialOrder = ['chainsaw', 'magboots', 'flamethrower', 'ignitir', 'boss'];
    const specialsToPlace = specialOrder.slice(0, Math.min(maxSpecialRooms, specialOrder.length));
    const powerupsToPlace = powerupSpecs.filter((spec) => specialsToPlace.includes(spec.id));

    powerupsToPlace.forEach((spec, index) => {
      const targetIndex = Math.min(sortedRooms.length - 1, (index + 1) * 10);
      const tryPlace = (room) => {
        if (reservedRooms.has(room.cellIndex)) return false;
        if (room.w < spec.minW || room.h < spec.minH) return false;
        if (!isRoomFarEnough(room, 3)) return false;
        const placed = placePowerupPrefabRoom(room, spec);
        if (!placed) return false;
        reservedRooms.add(room.cellIndex);
        selectedRooms.push(room);
        return true;
      };
      let placed = false;
      for (let i = targetIndex; i < sortedRooms.length; i += 1) {
        if (tryPlace(sortedRooms[i])) {
          placed = true;
          break;
        }
      }
      if (!placed) {
        for (let i = 0; i < targetIndex; i += 1) {
          if (tryPlace(sortedRooms[i])) break;
        }
      }
    });

    if (specialsToPlace.includes('boss')) {
      const selectedBossId = this.enemyType?.id;
      const bossPref = BOSS_ROOM_PREFS[selectedBossId] || BOSS_ROOM_PREFS.finalboss;
      const shape = bossPref.shape ?? 'large';
      const buildRoomGroup = (room) => {
        const { col, row } = cellFromIndex(room.cellIndex);
        if (shape === 'small') {
          return [room];
        }
        if (shape === 'long') {
          if (col + 1 >= cols) return null;
          const indices = [cellIndex(col, row), cellIndex(col + 1, row)];
          if (indices.some((index) => reservedRooms.has(index))) return null;
          const roomGroup = indices.map((index) => roomByCell.get(index)).filter(Boolean);
          if (roomGroup.length !== 2) return null;
          return roomGroup;
        }
        if (shape === 'tall') {
          if (row + 1 >= rows) return null;
          const indices = [cellIndex(col, row), cellIndex(col, row + 1)];
          if (indices.some((index) => reservedRooms.has(index))) return null;
          const roomGroup = indices.map((index) => roomByCell.get(index)).filter(Boolean);
          if (roomGroup.length !== 2) return null;
          return roomGroup;
        }
        if (col + 1 >= cols || row + 1 >= rows) return null;
        const indices = [
          cellIndex(col, row),
          cellIndex(col + 1, row),
          cellIndex(col, row + 1),
          cellIndex(col + 1, row + 1)
        ];
        if (indices.some((index) => reservedRooms.has(index))) return null;
        const roomGroup = indices.map((index) => roomByCell.get(index)).filter(Boolean);
        if (roomGroup.length !== 4) return null;
        return roomGroup;
      };
      let bestBoss = null;
      let bestDistance = -Infinity;
      rooms.forEach((room) => {
        if (reservedRooms.has(room.cellIndex)) return;
        const roomGroup = buildRoomGroup(room);
        if (!roomGroup) return;
        const groupCenter = roomGroup.reduce((acc, entry) => {
          const cell = cellFromIndex(entry.cellIndex);
          acc.col += cell.col;
          acc.row += cell.row;
          return acc;
        }, { col: 0, row: 0 });
        groupCenter.col /= roomGroup.length;
        groupCenter.row /= roomGroup.length;
        const farFromPowerups = selectedRooms.every((selected) => {
          const selectedCell = cellFromIndex(selected.cellIndex);
          return Math.abs(selectedCell.col - groupCenter.col) + Math.abs(selectedCell.row - groupCenter.row) >= 3;
        });
        if (!farFromPowerups) return;
        const avgDistance = roomGroup.reduce((sum, entry) => sum + roomDistance(entry), 0) / roomGroup.length;
        if (avgDistance > bestDistance) {
          bestDistance = avgDistance;
          bestBoss = { rooms: roomGroup };
        }
      });
      if (bestBoss) {
        bestBoss.rooms.forEach((room) => reservedRooms.add(room.cellIndex));
        selectedRooms.push(...bestBoss.rooms);
        const minX = Math.min(...bestBoss.rooms.map((room) => room.x));
        const minY = Math.min(...bestBoss.rooms.map((room) => room.y));
        const maxX = Math.max(...bestBoss.rooms.map((room) => room.x + room.w - 1));
        const maxY = Math.max(...bestBoss.rooms.map((room) => room.y + room.h - 1));
        const bossRoom = {
          x: minX,
          y: minY,
          w: maxX - minX + 1,
          h: maxY - minY + 1,
          wallTile: '#'
        };
        clearElevatorsInRoom(bossRoom);
        carveSimpleRoom(bossRoom, '#');
        addElevator(bossRoom);
        if (shape !== 'small') {
          addHorizontalElevator(bossRoom);
        }
        if (bossPref.theme === 'industrial') {
          addConveyor(bossRoom);
        }
        const hazards = bossPref.hazards ?? [];
        hazards.forEach((hazard) => addPit(bossRoom, hazard));
        if (bossPref.theme === 'industrial' && !hazards.includes('*')) {
          addPit(bossRoom, '*');
        }
        if (bossPref.theme === 'ice') {
          const iceY = bossRoom.y + bossRoom.h - 2;
          for (let x = bossRoom.x + 2; x < bossRoom.x + bossRoom.w - 2; x += 2) {
            if (tiles[iceY]?.[x] === '.') setTile(x, iceY, 'I');
          }
        }
        if (hazards.includes('*')) {
          const spikeY = bossRoom.y + bossRoom.h - 2;
          for (let x = bossRoom.x + 2; x < bossRoom.x + bossRoom.w - 2; x += 3) {
            if (tiles[spikeY]?.[x] === '.') setTile(x, spikeY, '*');
          }
        }
        const pads = getDoorLandingPads(bossRoom);
        pads.forEach((pad) => {
          if (tiles[pad.y]?.[pad.x] === '.') setTile(pad.x, pad.y, 'P');
        });
      }
    }

    const mapRoomCount = rooms.length >= 40 ? 2 : 1;
    let placedMaps = 0;
    for (let i = sortedRooms.length - 1; i >= 0 && placedMaps < mapRoomCount; i -= 1) {
      const room = sortedRooms[i];
      if (reservedRooms.has(room.cellIndex)) continue;
      if (room.w < 10 || room.h < 10) continue;
      if (!isRoomFarEnough(room, 2)) continue;
      if (placeMapRoom(room)) {
        reservedRooms.add(room.cellIndex);
        selectedRooms.push(room);
        placedMaps += 1;
      }
    }

    const healthTarget = 13;
    const healthBlockTypes = ['N', 'P', 'Q'];
    const healthCandidates = sortedRooms.filter((room) => (
      !reservedRooms.has(room.cellIndex)
      && room.w >= 8
      && room.h >= 8
    ));
    const healthRooms = [];

    const placeHealthSurrounded = (room, blockChar) => {
      const spot = findFloorInRoom(room);
      if (!spot) return false;
      const cx = clamp(spot.x, room.x + 2, room.x + room.w - 3);
      const cy = clamp(spot.y, room.y + 2, room.y + room.h - 3);
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          const tx = cx + dx;
          const ty = cy + dy;
          if (dx === 0 && dy === 0) continue;
          if (tx <= room.x || tx >= room.x + room.w - 1) continue;
          if (ty <= room.y || ty >= room.y + room.h - 1) continue;
          setTile(tx, ty, blockChar);
        }
      }
      setTile(cx, cy, 'H');
      return true;
    };

    const placeHealthHigh = (room) => {
      const x = clamp(Math.floor(room.x + room.w / 2), room.x + 1, room.x + room.w - 2);
      const y = room.y + 2;
      if (tiles[y]?.[x] !== '.') return false;
      setTile(x, y, 'H');
      return true;
    };

    const placeHealthHidden = (room, blockChar) => {
      if (room.w < 10 || room.h < 8) return false;
      const fromLeft = Math.random() < 0.5;
      const dir = fromLeft ? 1 : -1;
      const corridorStartX = fromLeft ? room.x + 2 : room.x + room.w - 3;
      const entryY = randInt(room.y + 3, room.y + room.h - 3);
      const corridorLength = 3;
      for (let step = 0; step < corridorLength; step += 1) {
        const cx = corridorStartX + dir * step;
        for (let dy = 0; dy <= 1; dy += 1) {
          setTile(cx, entryY - dy, 'Z');
        }
      }
      const healthX = corridorStartX + dir * (corridorLength - 1);
      const healthY = entryY - 1;
      setTile(healthX, healthY, 'H');
      if (Math.random() < 0.5) {
        const entranceX = corridorStartX - dir;
        for (let dy = 0; dy <= 1; dy += 1) {
          if (entranceX <= room.x || entranceX >= room.x + room.w - 1) continue;
          setTile(entranceX, entryY - dy, blockChar);
        }
      }
      return true;
    };

    const placeHealthInRoom = (room) => {
      const mode = healthRooms.length % 3;
      const blockChar = pickOne(healthBlockTypes);
      if (mode === 0) return placeHealthSurrounded(room, blockChar);
      if (mode === 1) return placeHealthHidden(room, blockChar);
      return placeHealthHigh(room);
    };

    let placedHealth = 0;
    const placeWithSpacing = (minSteps) => {
      for (let i = 0; i < healthCandidates.length && placedHealth < healthTarget; i += 1) {
        const room = healthCandidates[i];
        if (!isRoomFarFrom(room, healthRooms, minSteps)) continue;
        if (placeHealthInRoom(room)) {
          healthRooms.push(room);
          placedHealth += 1;
        }
      }
    };

    placeWithSpacing(2);
    if (placedHealth < healthTarget) {
      placeWithSpacing(1);
    }

    const ensureDoorConnectivity = () => {
      const blockers = new Set(['#', 'B', 'W', 'X', 'C', 'U', 'I', '<', '>', '^', 'v', 'N', 'P', 'Q', 'E', 'G', 'J', 'V']);
      const carveLine = (room, start, end) => {
        const dx = Math.sign(end.x - start.x);
        const dy = Math.sign(end.y - start.y);
        let x = start.x;
        let y = start.y;
        const carveTile = (tx, ty) => {
          if (tx < room.x + 1 || tx > room.x + room.w - 2) return;
          if (ty < room.y + 1 || ty > room.y + room.h - 2) return;
          if (tiles[ty]?.[tx] !== 'D') setTile(tx, ty, '.');
        };
        carveTile(x, y);
        while (x !== end.x || y !== end.y) {
          if (x !== end.x) x += dx;
          if (y !== end.y) y += dy;
          carveTile(x, y);
        }
      };
      const getDoorPad = (room, door) => {
        const pad = { x: door.x, y: door.y };
        if (door.side === 'top') pad.y += 1;
        if (door.side === 'bottom') pad.y -= 1;
        if (door.side === 'left') pad.x += 1;
        if (door.side === 'right') pad.x -= 1;
        if (pad.x < room.x + 1 || pad.x > room.x + room.w - 2) return null;
        if (pad.y < room.y + 1 || pad.y > room.y + room.h - 2) return null;
        return pad;
      };
      const isPassable = (room, tx, ty) => {
        const tile = tiles[ty]?.[tx];
        const headTile = tiles[ty - 1]?.[tx];
        if (!tile || !headTile) return false;
        const wallTile = getRoomWallTile(room);
        if (tile === wallTile || headTile === wallTile) return false;
        if (blockers.has(tile) || blockers.has(headTile)) return false;
        return true;
      };
      const floodFrom = (room, start) => {
        const visited = new Set();
        const queue = [start];
        const keyFor = (tx, ty) => `${tx},${ty}`;
        while (queue.length) {
          const current = queue.shift();
          const key = keyFor(current.x, current.y);
          if (visited.has(key)) continue;
          visited.add(key);
          const neighbors = [
            { x: current.x + 1, y: current.y },
            { x: current.x - 1, y: current.y },
            { x: current.x, y: current.y + 1 },
            { x: current.x, y: current.y - 1 }
          ];
          neighbors.forEach((next) => {
            if (next.x < room.x + 1 || next.x > room.x + room.w - 2) return;
            if (next.y < room.y + 1 || next.y > room.y + room.h - 2) return;
            if (!isPassable(room, next.x, next.y)) return;
            queue.push(next);
          });
        }
        return visited;
      };

      rooms.forEach((room) => {
        const doors = findRoomDoorTiles(room);
        const pads = doors.map((door) => getDoorPad(room, door)).filter(Boolean);
        if (pads.length < 2) return;
        let anchor = pads[0];
        let reachable = floodFrom(room, anchor);
        const keyFor = (pad) => `${pad.x},${pad.y}`;
        pads.slice(1).forEach((pad) => {
          if (!reachable.has(keyFor(pad))) {
            carveLine(room, anchor, { x: pad.x, y: anchor.y });
            carveLine(room, { x: pad.x, y: anchor.y }, pad);
            reachable = floodFrom(room, anchor);
          }
        });
      });
    };

    const enforceAcidSupports = () => {
      for (let y = 0; y < height - 1; y += 1) {
        for (let x = 0; x < width; x += 1) {
          if (tiles[y][x] !== 'A') continue;
          const below = tiles[y + 1]?.[x];
          if (below && below !== 'D') {
            setTile(x, y + 1, '#');
          }
        }
      }
    };

    const enforceSpikeSupports = () => {
      const supports = new Set(['#', 'F', 'R', 'W', 'X', 'C', 'U', 'I', '<', '>', 'N', 'P', 'Q', 'E', 'G', 'J', 'V']);
      const canSupport = (x, y) => {
        const tile = tiles[y]?.[x];
        return tile && tile !== 'D' && supports.has(tile);
      };
      const placeSupport = (x, y) => {
        if (x < 0 || y < 0 || x >= width || y >= height) return false;
        if (tiles[y]?.[x] === 'D') return false;
        setTile(x, y, '#');
        return true;
      };
      for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
          if (tiles[y][x] !== '*' && tiles[y][x] !== '!') continue;
          if (canSupport(x, y + 1) || canSupport(x, y - 1) || canSupport(x - 1, y) || canSupport(x + 1, y)) {
            continue;
          }
          if (placeSupport(x, y + 1)) continue;
          if (placeSupport(x + 1, y)) continue;
          if (placeSupport(x - 1, y)) continue;
          placeSupport(x, y - 1);
        }
      }
    };

    const isSpawnBufferTile = (x, y) => Math.abs(x - spawn.x) <= 3 && Math.abs(y - spawn.y) <= 3;
    const isSpawnPlatformTile = (x, y) => {
      const dx = x - spawn.x;
      const dy = y - spawn.y;
      return (dy === 1 && Math.abs(dx) <= 2) || (dy === 2 && Math.abs(dx) <= 2);
    };
    const clearSpawnBufferTiles = () => {
      for (let y = spawn.y - 3; y <= spawn.y + 3; y += 1) {
        for (let x = spawn.x - 3; x <= spawn.x + 3; x += 1) {
          if (x < 0 || y < 0 || x >= width || y >= height) continue;
          if (isSpawnPlatformTile(x, y)) continue;
          setTile(x, y, '.');
        }
      }
    };

    clearSpawnBufferTiles();
    ensureDoorConnectivity();
    enforceAcidSupports();
    enforceSpikeSupports();

    const enemies = [];
    const difficultyOrder = [
      'practice',
      'skitter',
      'coward',
      'slicer',
      'pouncer',
      'bouncer',
      'spitter',
      'ranger',
      'bulwark',
      'floater',
      'drifter',
      'bobber',
      'harrier',
      'hivenode',
      'sentinel'
    ];
    const roomsByDistance = rooms
      .filter((room) => room !== spawnRoom)
      .sort((a, b) => roomDistance(a) - roomDistance(b));
    const maxDist = Math.hypot(width / 2, height / 2) || 1;
    const usedRooms = new Set();
    const placeEnemy = (room, type) => {
      const spot = findFloorInRoom(room);
      if (!spot) return false;
      enemies.push({ x: spot.x, y: spot.y, type });
      return true;
    };

    difficultyOrder.forEach((type, index) => {
      if (!roomsByDistance.length) return;
      const targetIndex = Math.floor((index / Math.max(1, difficultyOrder.length - 1)) * (roomsByDistance.length - 1));
      let placed = false;
      for (let offset = 0; offset < roomsByDistance.length; offset += 1) {
        const candidate = roomsByDistance[(targetIndex + offset) % roomsByDistance.length];
        if (usedRooms.has(candidate.cellIndex)) continue;
        if (placeEnemy(candidate, type)) {
          usedRooms.add(candidate.cellIndex);
          placed = true;
          break;
        }
      }
      if (!placed) {
        for (let i = 0; i < roomsByDistance.length; i += 1) {
          const candidate = roomsByDistance[i];
          if (placeEnemy(candidate, type)) break;
        }
      }
    });

    roomsByDistance.forEach((room) => {
      const enemyCount = clamp(Math.floor(room.area / 220) + Math.floor(Math.hypot(room.center.x - spawn.x, room.center.y - spawn.y) / maxDist * 3), 1, 7);
      const distance = Math.hypot(room.center.x - spawn.x, room.center.y - spawn.y);
      const ratio = clamp(distance / maxDist, 0, 1);
      const centerIndex = Math.floor(ratio * (difficultyOrder.length - 1));
      const minIndex = clamp(centerIndex - 2, 0, difficultyOrder.length - 1);
      const maxIndex = clamp(centerIndex + 2, 0, difficultyOrder.length - 1);
      for (let i = 0; i < enemyCount; i += 1) {
        const spot = findFloorInRoom(room);
        if (!spot) continue;
        const index = randInt(minIndex, maxIndex);
        enemies.push({ x: spot.x, y: spot.y, type: difficultyOrder[index] });
      }
    });

    const regions = [];
    const regionCols = 3;
    const regionRows = 2;
    const regionWidth = Math.floor(width / regionCols);
    const regionHeight = Math.floor(height / regionRows);
    BIOME_THEMES.forEach((theme, index) => {
      const col = index % regionCols;
      const row = Math.floor(index / regionCols);
      const x = col * regionWidth;
      const y = row * regionHeight;
      const w = col === regionCols - 1 ? width - x : regionWidth;
      const h = row === regionRows - 1 ? height - y : regionHeight;
      regions.push({
        id: theme.id,
        name: theme.name,
        color: theme.color,
        rect: [x, y, w, h]
      });
    });

    const filteredEnemies = enemies.filter((enemy) => !isSpawnBufferTile(enemy.x, enemy.y));
    const filteredElevatorPaths = elevatorPaths.filter((path) => !isSpawnBufferTile(path.x, path.y));
    const filteredElevators = elevators.filter((platform) => !isSpawnBufferTile(platform.x, platform.y));

    const data = {
      schemaVersion: 1,
      tileSize: this.game.world.tileSize,
      width,
      height,
      spawn,
      tiles: tiles.map((row) => row.join('')),
      regions,
      enemies: filteredEnemies,
      elevatorPaths: filteredElevatorPaths,
      elevators: filteredElevators
    };

    this.game.applyWorldData(data);
    this.syncPreviewMinimap();
    this.game.runPlayabilityCheck();
    this.pendingChanges.clear();
    this.pendingSpawn = null;
    this.pendingEnemies.clear();
    this.history.reset(null);
    this.persistAutosave();
    this.resetView();
    this.game.runGoldenPathSimulation({
      restoreState: 'editor',
      maxSimSeconds: 5,
      timeoutWarning: 'Random level playtest exceeded 5 seconds. Check the layout or shorten paths.'
    });
    this.resetView();
  }

  undo() {
    if (!this.runtime.undo()) return;
    this.persistAutosave();
  }

  redo() {
    if (!this.runtime.redo()) return;
    this.persistAutosave();
  }

  applyAction(action, direction) {
    if(action.expeditionDoor){
      const {id,before,after}=action.expeditionDoor;
      this.setExpeditionDoor(id,direction==='undo'?before:after);
      this.persistAutosave();return;
    }
    if(action.scene3d){
      const value=structuredClone(action.scene3d[direction==='undo'?'before':'after']);
      this.game.world.scene3d=normalizeLevelScene3D(value.settings);this.game.world.decals=value.decals;
      if(this.game.world.data){this.game.world.data.scene3d=this.game.world.scene3d;this.game.world.data.decals=value.decals;}
      this.persistAutosave();return;
    }
    const applyTiles = direction === 'undo'
      ? action.tiles.map((tile) => ({ x: tile.x, y: tile.y, char: tile.prev }))
      : action.tiles.map((tile) => ({ x: tile.x, y: tile.y, char: tile.next }));

    applyTiles.forEach((tile) => {
      this.game.world.setTile(tile.x, tile.y, tile.char);
    });

    if (action.spawn) {
      const spawn = direction === 'undo' ? action.spawn.prev : action.spawn.next;
      if (spawn) {
        this.game.world.setSpawnTile(spawn.x, spawn.y);
      }
    }

    if (action.enemies) {
      const changes = direction === 'undo'
        ? action.enemies.map((enemy) => ({ x: enemy.x, y: enemy.y, type: enemy.prev }))
        : action.enemies.map((enemy) => ({ x: enemy.x, y: enemy.y, type: enemy.next }));
      changes.forEach((enemy) => {
        if (enemy.type) {
          this.game.world.setEnemy(enemy.x, enemy.y, enemy.type);
        } else {
          this.game.world.removeEnemy(enemy.x, enemy.y);
        }
      });
    }

    if (action.elevatorPaths) {
      const changes = direction === 'undo'
        ? action.elevatorPaths.map((path) => ({ x: path.x, y: path.y, active: path.prev }))
        : action.elevatorPaths.map((path) => ({ x: path.x, y: path.y, active: path.next }));
      changes.forEach((path) => {
        this.game.world.setElevatorPath(path.x, path.y, path.active);
      });
    }

    if (action.elevators) {
      const changes = direction === 'undo'
        ? action.elevators.map((platform) => ({ x: platform.x, y: platform.y, active: platform.prev }))
        : action.elevators.map((platform) => ({ x: platform.x, y: platform.y, active: platform.next }));
      changes.forEach((platform) => {
        this.game.world.setElevatorPlatform(platform.x, platform.y, platform.active);
      });
    }

    this.game.refreshWorldCaches();
  }

  beginStroke(mode, tileX, tileY, source = 'pointer') {
    this.dragging = true;
    this.dragMode = mode;
    this.dragSource = source;
    this.pendingChanges.clear();
    this.pendingSpawn = null;
    this.pendingEnemies.clear();
    this.moveSelection = null;
    this.moveTarget = null;
    if (mode === 'pan') {
      this.panStart = this.viewportController.beginPan({ x: this.lastPointer.x, y: this.lastPointer.y }, { x: this.camera.x, y: this.camera.y });
      return;
    }
    if (mode === 'zoom') {
      this.zoomStart = {
        x: this.lastPointer.x,
        y: this.lastPointer.y,
        zoom: this.zoom
      };
      return;
    }
    if (mode === 'move') {
      const selection = this.pickMoveSelection(tileX, tileY);
      if (selection) {
        this.moveSelection = selection;
        this.moveTarget = { x: tileX, y: tileY };
        return;
      }
      this.panStart = this.viewportController.beginPan({ x: this.lastPointer.x, y: this.lastPointer.y }, { x: this.camera.x, y: this.camera.y });
      this.dragMode = 'pan';
      return;
    }
    if (mode === 'shape' || mode === 'prefab') {
      this.dragStart = { x: tileX, y: tileY };
      this.dragTarget = { x: tileX, y: tileY };
      return;
    }
    if (mode === 'enemy') {
      const paintMode = this.dragButton === 2 ? 'erase' : 'paint';
      this.applyEnemy(tileX, tileY, paintMode);
      return;
    }
    this.applyPaint(tileX, tileY, mode);
  }

  endStroke() {
    if (!this.dragging) return;
    if (this.dragMode === 'pan') {
      this.dragging = false;
      this.dragMode = null;
      this.panStart = null;
      this.endPrecisionZoom();
      return;
    }
    if (this.dragMode === 'zoom') {
      this.dragging = false;
      this.dragMode = null;
      this.zoomStart = null;
      this.endPrecisionZoom();
      return;
    }
    if (this.dragMode === 'move' && this.moveSelection && this.moveTarget) {
      this.applyMove(this.moveTarget.x, this.moveTarget.y);
    }
    if (this.dragMode === 'shape' && this.dragStart && this.dragTarget) {
      this.applyShape(this.dragStart, this.dragTarget);
    }
    if (this.dragMode === 'prefab' && this.dragStart && this.dragTarget) {
      this.applyPrefab(this.dragStart, this.dragTarget);
    }

    const tiles = Array.from(this.pendingChanges.values());
    const enemies = Array.from(this.pendingEnemies.values());
    const elevatorPaths = Array.from(this.pendingElevatorPaths.values());
    const elevators = Array.from(this.pendingElevators.values());
    if (tiles.length > 0 || this.pendingSpawn || enemies.length > 0 || elevatorPaths.length > 0 || elevators.length > 0) {
      const action = {
        tiles,
        spawn: this.pendingSpawn,
        enemies,
        elevatorPaths,
        elevators
      };
      this.history.commit(action);
      this.scheduleWorldRefresh();
      this.persistAutosave();
    }
    this.pendingChanges.clear();
    this.pendingSpawn = null;
    this.pendingEnemies.clear();
    this.pendingElevatorPaths.clear();
    this.pendingElevators.clear();
    this.dragging = false;
    this.dragMode = null;
    this.dragButton = null;
    this.dragSource = null;
    this.zoomStart = null;
    this.moveSelection = null;
    this.moveTarget = null;
    this.dragStart = null;
    this.dragTarget = null;
    this.endPrecisionZoom();
  }

  handlePointerDown(payload) {
    if (!this.active) return;
    this.updateLayoutBounds();
    this.sanitizeView('handlePointerDown');
    this.lastPointer = { x: payload.x, y: payload.y };
    this.pendingDesktopDropdownHit = null;
    const isDesktopMode = this.activeViewportMode === 'desktop';
    const isTouchMode = !isDesktopMode;
    if (isDesktopMode && shouldCloseDesktopDropdownOnPointerDown({
      dropdown: this.desktopDropdown,
      point: payload,
      rootButtons: this.uiButtons,
      interactiveRegions: this.desktopDropdownRegions,
      rootIdKey: 'desktopRootId',
      excludeIds: ['playtest']
    })) {
      const nextDropdown = resolveClosedDesktopDropdownState({
      dropdown: this.desktopDropdown,
      openRootId: this.openDesktopDropdownRootId,
      fallbackRootId: getLevelRootIdForPanelTab(this.getActivePanelTab())
      });
      this.closedDesktopDropdownRootId = nextDropdown.closedRootId;
      this.openDesktopDropdownRootId = nextDropdown.openRootId;
      this.desktopDropdown = nextDropdown.dropdown;
      return;
    }
    if (isDesktopMode) {
      const desktopDropdownHit = this.uiButtons.find((button) => (
        button.desktopDropdownItem
        && this.isPointInBounds(payload.x, payload.y, button)
      ));
      if (desktopDropdownHit) {
        this.pendingDesktopDropdownHit = createPendingDesktopDropdownHit(desktopDropdownHit, payload);
        return;
      }
      const desktopDropdownRegion = this.desktopDropdownRegions?.find((region) => (
        region?.bounds && this.isPointInBounds(payload.x, payload.y, region.bounds)
      ));
      if (desktopDropdownRegion) {
        return;
      }
    }
    if (this.randomLevelDialog.open) {
      if (this.isPointInBounds(payload.x, payload.y, this.randomLevelSlider.bounds.width)) {
        this.randomLevelSlider.active = 'width';
        this.randomLevelDialog.focus = 'width';
        this.updateRandomLevelSlider('width', payload.x);
        return;
      }
      if (this.isPointInBounds(payload.x, payload.y, this.randomLevelSlider.bounds.height)) {
        this.randomLevelSlider.active = 'height';
        this.randomLevelDialog.focus = 'height';
        this.updateRandomLevelSlider('height', payload.x);
        return;
      }
      this.handleUIClick(payload.x, payload.y);
      return;
    }
    if (this.isPointInBounds(payload.x, payload.y, this.playButtonBounds)) {
      this.startPlaytestFromCursor();
      return;
    }
    if (isTouchMode) {
      const drawerScrollHitBounds = this.panelScrollHitBounds || this.panelScrollBounds;
      const rootScrollHitBounds = this.rootPanelScrollBounds;
      const isDrawerScrollHit = this.drawer.open && drawerScrollHitBounds
        && this.isPointInBounds(payload.x, payload.y, this.drawerBounds)
        && this.isPointInBounds(payload.x, payload.y, drawerScrollHitBounds);
      const isRootScrollHit = !this.drawer.open && rootScrollHitBounds
        && this.isPointInBounds(payload.x, payload.y, rootScrollHitBounds);
      if (isDrawerScrollHit || isRootScrollHit) {
        const scrollKey = isRootScrollHit || this.drawer.rootOpen ? 'root' : this.getActivePanelTab();
        const scrollUnit = scrollKey === 'root'
          ? SHARED_EDITOR_LEFT_MENU.buttonHeightMobile + SHARED_EDITOR_LEFT_MENU.buttonGap
          : (scrollKey === 'file' ? SHARED_EDITOR_LEFT_MENU.buttonHeightMobile + SHARED_EDITOR_LEFT_MENU.buttonGap : 1);
        this.panelScrollDrag = buildMenuScrollDragState({
          regions: [{
            menuId: scrollKey,
            bounds: isRootScrollHit ? rootScrollHitBounds : drawerScrollHitBounds,
            maxScroll: this.panelScrollMax[scrollKey] || 0,
            scrollScale: 1 / Math.max(1, scrollUnit)
          }],
          point: payload,
          scrollState: this.panelScroll,
          pendingHit: { x: payload.x, y: payload.y, id: payload.id ?? null },
          thresholdPx: 6
        });
        if (this.panelScrollDrag) this.panelScrollDrag.id = payload.id ?? null;
        this.panelScrollTapCandidate = { x: payload.x, y: payload.y, id: payload.id ?? null };
        return;
      }
    }
    if (this.triggerEditorOpen && this.triggerEditorScrollBounds
      && this.isPointInBounds(payload.x, payload.y, this.triggerEditorScrollBounds)) {
      this.triggerEditorScrollDrag = {
        id: payload.id ?? null,
        startY: payload.y,
        startScroll: this.triggerEditorScroll || 0,
        moved: false
      };
      this.triggerEditorScrollTapCandidate = { x: payload.x, y: payload.y, id: payload.id ?? null };
      return;
    }
    if (this.handleUIClick(payload.x, payload.y)) return;

    if (isTouchMode) {
      const suppressLandscapeMenuThumbstick = this.activeViewportMode === 'landscape-touch' && this.drawer.open
        || !canRenderEditorSurface(this.activeViewportMode, 'touch-thumbstick');
      if (!suppressLandscapeMenuThumbstick && this.isPointInCircle(payload.x, payload.y, this.panJoystick.center, this.panJoystick.radius * 1.2)) {
        this.panJoystick.active = true;
        this.panJoystick.id = payload.id ?? null;
        this.updatePanJoystick(payload.x, payload.y);
        return;
      }

      if (this.isPointInBounds(payload.x, payload.y, this.zoomSlider.bounds)) {
        if (this.isPointInBounds(payload.x, payload.y, this.zoomSlider.playZoomBounds)) {
          this.setZoom(1, payload.x, payload.y);
          return;
        }
        this.zoomSlider.active = true;
        this.zoomSlider.id = payload.id ?? null;
        this.updateZoomFromSlider(payload.x);
        return;
      }
    }

    if (this.radialMenu.active) {
      if (this.handleUIClick(payload.x, payload.y)) return;
      this.closeRadialMenu();
      return;
    }

    const panelScrollHitBounds = this.panelScrollHitBounds || this.panelScrollBounds;
    if (isTouchMode && this.drawer.open && panelScrollHitBounds
      && this.isPointInBounds(payload.x, payload.y, this.drawerBounds)
      && this.isPointInBounds(payload.x, payload.y, panelScrollHitBounds)) {
      this.panelScrollDrag = {
        id: payload.id ?? null,
        startY: payload.y,
        startScroll: this.panelScroll[this.getActivePanelTab()] || 0,
        moved: false,
        scrollKey: this.drawer.rootOpen ? 'root' : this.getActivePanelTab()
      };
      this.panelScrollTapCandidate = { x: payload.x, y: payload.y, id: payload.id ?? null };
      return;
    }

    if (this.triggerPlacementMode === 'load-level-spawn' && this.triggerLoadLevelPlacement) {
      if (isTouchMode && !this.isPointerInEditorArea(payload.x, payload.y)) return;
      const { tileX, tileY } = this.screenToTile(payload.x, payload.y);
      this.triggerLoadLevelPlacement.selectionX = tileX;
      this.triggerLoadLevelPlacement.selectionY = tileY;
      return;
    }

    if (this.triggerEditorOpen && (this.triggerPlacementMode === 'spawn-enemy' || this.triggerPlacementMode === 'spawn-companion') && this.triggerActionDraft) {
      if (isTouchMode && !this.isPointerInEditorArea(payload.x, payload.y)) return;
      const selectedTrigger = this.getSelectedTrigger();
      if (!selectedTrigger) return;
      const { tileX, tileY } = this.screenToTile(payload.x, payload.y);
      const [zoneX, zoneY, zoneW, zoneH] = selectedTrigger.rect;
      const centerX = zoneX + Math.floor(zoneW / 2);
      const centerY = zoneY + Math.floor(zoneH / 2);
      this.triggerActionDraft.params.offsetX = tileX - centerX;
      this.triggerActionDraft.params.offsetY = tileY - centerY;
      this.triggerPlacementMode = null;
      return;
    }

    if (isTouchMode && this.drawer.open) {
      if (!this.isPointInBounds(payload.x, payload.y, this.drawerBounds)) {
        this.drawer.open = false;
        this.drawer.rootOpen = false;
      }
      return;
    }

    if (this.getActivePanelTab() === 'graphics' && this.isPointerInEditorArea(payload.x, payload.y)) {
      if ((payload.button ?? 0) === 0) {
        const selected = this.selectDecalAtScreenPoint(payload.x, payload.y, { allowClear: true });
        if (selected) {
          const hit = this.getDecalTransformHit(payload.x, payload.y);
          if (hit) {
            this.decalTransformDrag = {
              type: hit.type,
              handle: hit.handle || null,
              decalId: selected.id,
              startPointerWorld: hit.world,
              startX: selected.x,
              startY: selected.y,
              startW: selected.w,
              startH: selected.h,
              startRotation: Number.isFinite(selected.rotation) ? selected.rotation : 0,
              centerX: (Number.isFinite(selected.x) ? selected.x : 0) + (Number.isFinite(selected.w) ? selected.w : 1) * 0.5,
              centerY: (Number.isFinite(selected.y) ? selected.y : 0) + (Number.isFinite(selected.h) ? selected.h : 1) * 0.5,
              startPointerAngle: Math.atan2(hit.world.y - hit.meta.centerY, hit.world.x - hit.meta.centerX)
            };
          }
        }
      }
      return;
    }

    if (this.mode === 'pixel') {
      const paletteHit = this.pixelPaletteBounds.find((bounds) => this.isPointInBounds(payload.x, payload.y, bounds));
      if (paletteHit) {
        this.pixelColorIndex = paletteHit.index;
        this.pixelTool = paletteHit.color ? 'paint' : 'erase';
        return;
      }
      const cell = this.getPixelCellAt(payload.x, payload.y);
      if (cell) {
        this.pixelPaintActive = true;
        const selected = PIXEL_PALETTE[this.pixelColorIndex];
        const color = this.pixelTool === 'erase' ? null : selected?.color || null;
        this.setPixelCell(cell.col, cell.row, color);
        return;
      }
    }

    if (this.mode === 'midi') {
      const noteHit = this.getMidiNoteHit(payload.x, payload.y);
      if (noteHit?.note) {
        const cell = this.getMidiCellAt(payload.x, payload.y);
        if (cell) {
          const rows = this.midiGridBounds?.rows || 12;
          const basePitch = 60;
          const noteRow = rows - 1 - ((noteHit.note.pitch - basePitch + rows) % rows);
          this.midiNoteDrag = {
            note: noteHit.note,
            type: noteHit.edge === 'end' ? 'resize' : 'move',
            offsetCol: cell.col - noteHit.note.start,
            offsetRow: cell.row - noteRow,
            originStart: noteHit.note.start,
            originLength: noteHit.note.length || 1,
            originPitch: noteHit.note.pitch
          };
          this.midiNoteDirty = false;
        }
        return;
      }
      const cell = this.getMidiCellAt(payload.x, payload.y);
      if (cell) {
        const rows = this.midiGridBounds?.rows || 12;
        const basePitch = 60;
        const pitch = basePitch + (rows - 1 - cell.row);
        this.toggleMidiNote(pitch, cell.col, this.midiNoteLength);
        return;
      }
    }

    if (isTouchMode
      && this.isPointInBounds(payload.x, payload.y, this.drawerBounds)
      && !(panelScrollHitBounds && this.isPointInBounds(payload.x, payload.y, panelScrollHitBounds))) {
      this.drawer.swipeStart = { x: payload.x, y: payload.y };
      return;
    }

    if (this.mode === 'trigger') {
      if (this.triggerEditorOpen) return;
      if (isTouchMode && !this.isPointerInEditorArea(payload.x, payload.y)) return;
      const { tileX, tileY } = this.screenToTile(payload.x, payload.y);
      const existingTrigger = this.getTriggerAtTile(tileX, tileY);
      if (existingTrigger) {
        const [x, y, w, h] = existingTrigger.rect || [tileX, tileY, 1, 1];
        this.selectedTriggerId = existingTrigger.id;
        this.triggerMoveDrag = {
          id: payload.id ?? null,
          triggerId: existingTrigger.id,
          startTileX: tileX,
          startTileY: tileY,
          rect: [x, y, w, h],
          moved: false
        };
      } else {
        this.triggerZoneStart = { x: tileX, y: tileY };
        this.triggerZoneTarget = { x: tileX, y: tileY };
      }
      return;
    }

    if (this.mode === 'music' && this.getActivePanelTab() === 'music') {
      if (isTouchMode && !this.isPointerInEditorArea(payload.x, payload.y)) return;
      const { tileX, tileY } = this.screenToTile(payload.x, payload.y);
      if (this.musicTool === 'erase') {
        this.removeMusicZoneAt(tileX, tileY);
        return;
      }
      this.musicDragStart = { x: tileX, y: tileY };
      this.musicDragTarget = { x: tileX, y: tileY };
      if (this.musicTool !== 'trigger' && this.musicTrack?.id) this.game.audio?.playSong?.(this.musicTrack.id);
      return;
    }

    if (isTouchMode) {
      if (!this.isPointerInEditorArea(payload.x, payload.y)) return;
      const { tileX, tileY } = this.screenToTile(payload.x, payload.y);
      this.pendingPointer = {
        x: payload.x,
        y: payload.y,
        tileX,
        tileY,
        mode: this.mode,
        tileTool: this.tileTool,
        shapeTool: this.shapeTool,
        prefabType: this.prefabType
      };
      this.longPressFired = false;
      if (this.longPressTimer) clearTimeout(this.longPressTimer);
      this.longPressTimer = setTimeout(() => {
        if (!this.pendingPointer) return;
        this.longPressFired = true;
        this.openRadialMenu(this.pendingPointer.x, this.pendingPointer.y);
        this.pendingPointer = null;
      }, 520);
      return;
    }

    this.dragButton = payload.button;
    const { tileX, tileY } = this.screenToTile(payload.x, payload.y);
    const pointerPolicy = getEditorPointerInteractionPolicy('level', {
      mode: 'desktop',
      pointerType: 'mouse'
    });
    const shouldPanWithButton = (
      (payload.button === 1 && pointerPolicy.workSurfaceGestures.middleDragPan)
      || (payload.button === 2 && pointerPolicy.workSurfaceGestures.rightDragPan)
      || (payload.button === 0 && pointerPolicy.workSurfaceGestures.dragPan && this.game.input.isDownCode('Space'))
    );

    if (shouldPanWithButton) {
      this.beginStroke('pan', tileX, tileY);
      return;
    }

    const dragMode = this.resolveDragMode(this.mode);
    if (dragMode === 'move' || dragMode === 'erase' || dragMode === 'enemy' || dragMode === 'prefab' || dragMode === 'shape') {
      this.beginStroke(dragMode, tileX, tileY);
      return;
    }

    this.mode = 'tile';
    this.tileTool = 'paint';
    this.beginStroke('paint', tileX, tileY);
  }

  handlePointerMove(payload) {
    if (!this.active) return;
    this.sanitizeView('handlePointerMove');
    this.lastPointer = { x: payload.x, y: payload.y };
    const isTouchMode = this.activeViewportMode !== 'desktop';
    this.pendingDesktopDropdownHit = updatePendingDesktopDropdownHit(this.pendingDesktopDropdownHit, payload);
    if (this.decalTransformDrag && this.getActivePanelTab() === 'graphics') {
      const drag = this.decalTransformDrag;
      const decal = this.ensureDecals().find((entry) => entry.id === drag.decalId);
      if (!decal) {
        this.decalTransformDrag = null;
        return;
      }
      const world = this.screenToWorld(payload.x, payload.y);
      if (drag.type === 'move') {
        const dx = world.x - drag.startPointerWorld.x;
        const dy = world.y - drag.startPointerWorld.y;
        decal.x = drag.startX + dx;
        decal.y = drag.startY + dy;
      } else if (drag.type === 'rotate') {
        const nextAngle = Math.atan2(world.y - drag.centerY, world.x - drag.centerX);
        const delta = (nextAngle - drag.startPointerAngle) * (180 / Math.PI);
        decal.rotation = drag.startRotation + delta;
      } else if (drag.type === 'scale') {
        const dx = world.x - drag.centerX;
        const dy = world.y - drag.centerY;
        const rad = -(drag.startRotation * (Math.PI / 180));
        const localX = dx * Math.cos(rad) - dy * Math.sin(rad);
        const localY = dx * Math.sin(rad) + dy * Math.cos(rad);
        let halfW = Math.max(4, Math.abs(localX));
        let halfH = Math.max(4, Math.abs(localY));
        if (drag.handle === 'n' || drag.handle === 's') halfW = Math.max(4, drag.startW * 0.5);
        if (drag.handle === 'e' || drag.handle === 'w') halfH = Math.max(4, drag.startH * 0.5);
        decal.w = Math.max(8, halfW * 2);
        decal.h = Math.max(8, halfH * 2);
        decal.x = drag.centerX - decal.w * 0.5;
        decal.y = drag.centerY - decal.h * 0.5;
      }
      return;
    }
    if (this.pixelPaintActive && this.mode === 'pixel') {
      const cell = this.getPixelCellAt(payload.x, payload.y);
      if (cell) {
        const selected = PIXEL_PALETTE[this.pixelColorIndex];
        const color = this.pixelTool === 'erase' ? null : selected?.color || null;
        this.setPixelCell(cell.col, cell.row, color);
      }
      return;
    }

    if (this.mode === 'midi' && this.midiNoteDrag) {
      const bounds = this.midiGridBounds;
      if (!bounds) return;
      const { x: gridX, y: gridY, cellSize, rows, cols } = bounds;
      const col = clamp(Math.floor((payload.x - gridX) / cellSize), 0, cols - 1);
      const row = clamp(Math.floor((payload.y - gridY) / cellSize), 0, rows - 1);
      const basePitch = 60;
      if (this.midiNoteDrag.type === 'resize') {
        const start = this.midiNoteDrag.note.start;
        const nextLength = clamp(col - start + 1, 1, cols - start);
        this.midiNoteDrag.note.length = nextLength;
      } else {
        const length = clamp(this.midiNoteDrag.note.length || 1, 1, cols);
        const nextStart = clamp(col - this.midiNoteDrag.offsetCol, 0, cols - length);
        const nextRow = clamp(row - this.midiNoteDrag.offsetRow, 0, rows - 1);
        const nextPitch = basePitch + (rows - 1 - nextRow);
        this.midiNoteDrag.note.start = nextStart;
        this.midiNoteDrag.note.pitch = nextPitch;
      }
      this.midiNoteDirty = true;
      return;
    }

    if (this.triggerMoveDrag && this.mode === 'trigger'
      && (payload.id === undefined || this.triggerMoveDrag.id === (payload.id ?? null))) {
      const { tileX, tileY } = this.screenToTile(payload.x ?? this.lastPointer.x, payload.y ?? this.lastPointer.y);
      const deltaX = tileX - this.triggerMoveDrag.startTileX;
      const deltaY = tileY - this.triggerMoveDrag.startTileY;
      if (deltaX !== 0 || deltaY !== 0) {
        this.triggerMoveDrag.moved = true;
      }
      const trigger = this.ensureTriggers().find((entry) => entry.id === this.triggerMoveDrag.triggerId);
      if (trigger) {
        const [startX, startY, width, height] = this.triggerMoveDrag.rect;
        const nextX = clamp(startX + deltaX, 0, Math.max(0, this.game.world.width - width));
        const nextY = clamp(startY + deltaY, 0, Math.max(0, this.game.world.height - height));
        trigger.rect = [nextX, nextY, width, height];
      }
      return;
    }

    if (this.triggerZoneStart && this.mode === 'trigger') {
      const { tileX, tileY } = this.screenToTile(payload.x ?? this.lastPointer.x, payload.y ?? this.lastPointer.y);
      this.triggerZoneTarget = { x: tileX, y: tileY };
      return;
    }

    if (this.musicDragStart && this.mode === 'music' && this.getActivePanelTab() === 'music') {
      const { tileX, tileY } = this.screenToTile(payload.x, payload.y);
      this.musicDragTarget = { x: tileX, y: tileY };
      return;
    }

    if (isTouchMode) {
      if (this.panJoystick.active && (payload.id === undefined || this.panJoystick.id === payload.id)) {
        this.updatePanJoystick(payload.x, payload.y);
        return;
      }
      if (this.zoomSlider.active && (payload.id === undefined || this.zoomSlider.id === payload.id)) {
        this.updateZoomFromSlider(payload.x);
        return;
      }
    }

    if (this.triggerEditorOpen && this.triggerEditorScrollDrag
      && (payload.id === undefined || this.triggerEditorScrollDrag.id === payload.id)) {
      const delta = this.triggerEditorScrollDrag.startY - payload.y;
      if (Math.abs(delta) > 6) {
        this.triggerEditorScrollDrag.moved = true;
      }
      this.triggerEditorScroll = clamp(this.triggerEditorScrollDrag.startScroll + delta, 0, this.triggerEditorScrollMax || 0);
      return;
    }

    if (isTouchMode && this.panelScrollDrag
      && (payload.id === undefined || this.panelScrollDrag.id === payload.id)) {
      const activeTab = this.panelScrollDrag.scrollKey || this.panelScrollDrag.menuId || this.getActivePanelTab();
      const maxScroll = this.panelScrollMax[activeTab] || 0;
      this.panelScrollDrag.maxScroll = maxScroll;
      this.panelScrollDrag = resolveMenuScrollDrag(this.panelScrollDrag, payload);
      this.panelScroll[activeTab] = clamp(this.panelScrollDrag.nextScroll, 0, maxScroll);
      if (this.panelScrollDrag.moved) {
        if (this.drawer.swipeStart) this.drawer.swipeStart = null;
        if (this.longPressTimer) {
          clearTimeout(this.longPressTimer);
          this.longPressTimer = null;
        }
      }
      return;
    }

    if (this.randomLevelDialog.open && this.randomLevelSlider.active) {
      this.updateRandomLevelSlider(this.randomLevelSlider.active, payload.x);
      return;
    }
    if (this.randomLevelDialog.open) return;
    if (isTouchMode && this.drawer.swipeStart) {
      const dx = payload.x - this.drawer.swipeStart.x;
      const dy = payload.y - this.drawer.swipeStart.y;
      if (Math.abs(dx) > 50 && Math.abs(dy) < 30) {
        const direction = dx > 0 ? -1 : 1;
        const nextIndex = (this.drawer.tabIndex + direction + this.drawer.tabs.length) % this.drawer.tabs.length;
        const nextTab = this.drawer.tabs[nextIndex];
        if (nextTab) {
          this.setPanelTab(nextTab);
          this.drawer.open = true;
        }
        this.drawer.swipeStart = null;
      }
      return;
    }

    if (isTouchMode && this.pendingPointer) {
      const dx = payload.x - this.pendingPointer.x;
      const dy = payload.y - this.pendingPointer.y;
      if (Math.hypot(dx, dy) > 10) {
        if (this.longPressTimer) {
          clearTimeout(this.longPressTimer);
          this.longPressTimer = null;
        }
        const { tileX, tileY } = this.screenToTile(this.pendingPointer.x, this.pendingPointer.y);
        this.dragButton = 0;
        const dragMode = this.resolveDragMode(this.pendingPointer.mode, this.pendingPointer.tileTool);
        if (this.pendingPointer.shapeTool) {
          this.shapeTool = this.pendingPointer.shapeTool;
        }
        if (this.pendingPointer.prefabType) {
          this.prefabType = this.pendingPointer.prefabType;
        }
        this.beginStroke(dragMode, tileX, tileY);
        if (['paint', 'erase', 'enemy'].includes(dragMode)) {
          this.startPrecisionZoom();
        }
        this.pendingPointer = null;
      } else {
        return;
      }
    }

    if (isTouchMode && !this.isPointerInEditorArea(payload.x, payload.y) && !this.dragging) return;
    const { tileX, tileY } = this.screenToTile(payload.x, payload.y);

    if (!this.dragging) return;

    if (this.dragMode === 'pan' && this.panStart) {
      const pan = this.viewportController.updatePan(payload, { scaleX: -1 / this.zoom, scaleY: -1 / this.zoom });
      if (!pan) return;
      this.camera.x = pan.x;
      this.camera.y = pan.y;
      this.clampCamera();
      return;
    }

    if (this.dragMode === 'zoom' && this.zoomStart) {
      const dy = payload.y - this.zoomStart.y;
      const factor = 1 - dy * 0.005;
      this.setZoom(this.zoomStart.zoom * factor, this.zoomStart.x, this.zoomStart.y);
      return;
    }

    if (this.dragMode === 'move') {
      this.moveTarget = { x: tileX, y: tileY };
      return;
    }

    if (this.dragMode === 'shape' || this.dragMode === 'prefab') {
      this.dragTarget = { x: tileX, y: tileY };
      return;
    }

    if (this.dragMode === 'paint' || this.dragMode === 'erase') {
      this.applyPaint(tileX, tileY, this.dragMode);
    }

    if (this.dragMode === 'enemy') {
      const paintMode = this.dragButton === 2 ? 'erase' : 'paint';
      this.applyEnemy(tileX, tileY, paintMode);
    }
  }

  handlePointerUp(payload = {}) {
    if (!this.active) return;
    this.sanitizeView('handlePointerUp');
    const isTouchMode = this.activeViewportMode !== 'desktop';
    if (this.pendingDesktopDropdownHit) {
      const hit = this.pendingDesktopDropdownHit;
      this.pendingDesktopDropdownHit = null;
      const x = Number.isFinite(payload.x) ? payload.x : this.lastPointer.x;
      const y = Number.isFinite(payload.y) ? payload.y : this.lastPointer.y;
      const { shouldActivate } = resolvePendingDesktopDropdownHit(hit, { x, y });
      if (shouldActivate) {
        hit.onClick?.();
        const nextDropdown = resolveClosedDesktopDropdownState({
          dropdown: this.desktopDropdown,
          openRootId: this.openDesktopDropdownRootId,
          fallbackRootId: this.getActivePanelTab()
        });
        this.closedDesktopDropdownRootId = nextDropdown.closedRootId;
        this.openDesktopDropdownRootId = nextDropdown.openRootId;
        this.desktopDropdown = nextDropdown.dropdown;
      }
      return;
    }
    if (this.decalTransformDrag) {
      this.decalTransformDrag = null;
      this.persistAutosave();
      return;
    }
    if (this.pixelPaintActive && this.mode === 'pixel') {
      this.pixelPaintActive = false;
      return;
    }
    if (this.mode === 'midi' && this.midiNoteDrag) {
      this.midiNoteDrag = null;
      if (this.midiNoteDirty) {
        this.persistAutosave();
        this.midiNoteDirty = false;
      }
      return;
    }
    if (this.triggerMoveDrag && this.mode === 'trigger'
      && (payload.id === undefined || this.triggerMoveDrag.id === (payload.id ?? null))) {
      const drag = this.triggerMoveDrag;
      this.triggerMoveDrag = null;
      const trigger = this.ensureTriggers().find((entry) => entry.id === drag.triggerId);
      if (trigger) {
        if (drag.moved) {
          this.focusCameraOnTrigger(trigger);
          this.persistAutosave();
        } else {
          this.selectedTriggerId = trigger.id;
          this.triggerEditorOpen = true;
          this.triggerEditorView = 'main';
          this.triggerActionDraft = null;
          this.triggerEditingActionId = null;
          this.triggerEditorScroll = 0;
          this.focusCameraOnTrigger(trigger);
        }
      }
      return;
    }

    if (this.triggerZoneStart && this.mode === 'trigger') {
      const { tileX, tileY } = this.screenToTile(payload.x ?? this.lastPointer.x, payload.y ?? this.lastPointer.y);
      this.triggerZoneTarget = { x: tileX, y: tileY };
      const start = this.triggerZoneStart;
      const end = this.triggerZoneTarget || start;
      const minX = Math.min(start.x, end.x);
      const minY = Math.min(start.y, end.y);
      const maxX = Math.max(start.x, end.x);
      const maxY = Math.max(start.y, end.y);
      if (this.triggerResizeId) {
        const trigger = this.ensureTriggers().find((entry) => entry.id === this.triggerResizeId);
        if (trigger) {
          trigger.rect = [minX, minY, maxX - minX + 1, maxY - minY + 1];
          this.triggerEditorOpen = true;
          this.triggerEditorView = 'main';
          this.focusCameraOnTrigger(trigger);
          this.persistAutosave();
        }
        this.triggerResizeId = null;
      } else {
        this.addTriggerZone([minX, minY, maxX - minX + 1, maxY - minY + 1]);
      }
      this.triggerZoneStart = null;
      this.triggerZoneTarget = null;
      this.triggerMoveDrag = null;
      return;
    }

    if (this.musicDragStart && this.mode === 'music' && this.getActivePanelTab() === 'music') {
      const start = this.musicDragStart;
      const end = this.musicDragTarget || start;
      const minX = Math.min(start.x, end.x);
      const minY = Math.min(start.y, end.y);
      const maxX = Math.max(start.x, end.x);
      const maxY = Math.max(start.y, end.y);
      const width = Math.max(1, maxX - minX + 1);
      const height = Math.max(1, maxY - minY + 1);
      if (this.musicTool === 'trigger') {
        this.addMusicTriggerZone([minX, minY, width, height]);
      } else {
        const tracks = this.getMusicTracks();
        const trackId = this.musicTrack?.id || tracks[0]?.id;
        this.addMusicZone([minX, minY, width, height], trackId);
      }
      this.musicDragStart = null;
      this.musicDragTarget = null;
      return;
    }
    if (this.playtestPressActive) {
      this.playtestPressActive = false;
      if (this.playtestPressTimer) {
        clearTimeout(this.playtestPressTimer);
        this.playtestPressTimer = null;
        startPlaytestTransition(this.game);
      }
      return;
    }

    if (isTouchMode) {
      if (this.panJoystick.active && (payload.id === undefined || this.panJoystick.id === payload.id)) {
        this.panJoystick.active = false;
        this.panJoystick.id = null;
        this.panJoystick.dx = 0;
        this.panJoystick.dy = 0;
        return;
      }

      if (this.zoomSlider.active && (payload.id === undefined || this.zoomSlider.id === payload.id)) {
        this.zoomSlider.active = false;
        this.zoomSlider.id = null;
        return;
      }
    }

    if (this.randomLevelDialog.open && this.randomLevelSlider.active) {
      this.randomLevelSlider.active = null;
    }

    if (this.drawer.swipeStart) {
      this.drawer.swipeStart = null;
    }

    if (this.triggerEditorScrollTapCandidate && (!this.triggerEditorScrollDrag || !this.triggerEditorScrollDrag.moved)
      && (payload.id === undefined || this.triggerEditorScrollTapCandidate.id === (payload.id ?? null))) {
      const tap = this.triggerEditorScrollTapCandidate;
      this.triggerEditorScrollTapCandidate = null;
      if (this.handleUIClick(tap.x, tap.y)) {
        this.triggerEditorScrollDrag = null;
        return;
      }
    }

    if (this.triggerEditorScrollDrag && (payload.id === undefined || this.triggerEditorScrollDrag.id === payload.id)) {
      this.triggerEditorScrollDrag = null;
      this.triggerEditorScrollTapCandidate = null;
      return;
    }

    if (this.panelScrollTapCandidate && (!this.panelScrollDrag || !this.panelScrollDrag.moved)
      && (payload.id === undefined || this.panelScrollTapCandidate.id === (payload.id ?? null))) {
      const tap = this.panelScrollTapCandidate;
      this.panelScrollTapCandidate = null;
      if (this.handleUIClick(tap.x, tap.y)) {
        this.panelScrollDrag = null;
        return;
      }
    }

    if (this.panelScrollDrag && (payload.id === undefined || this.panelScrollDrag.id === payload.id)) {
      this.panelScrollDrag = null;
    }

    if (this.longPressTimer) {
      clearTimeout(this.longPressTimer);
      this.longPressTimer = null;
    }

    if (this.pendingPointer) {
      const { tileX, tileY } = this.screenToTile(this.pendingPointer.x, this.pendingPointer.y);
      if (!this.longPressFired) {
        const dragMode = this.resolveDragMode(this.pendingPointer.mode, this.pendingPointer.tileTool);
        if (this.pendingPointer.shapeTool) {
          this.shapeTool = this.pendingPointer.shapeTool;
        }
        if (this.pendingPointer.prefabType) {
          this.prefabType = this.pendingPointer.prefabType;
        }
        this.beginStroke(dragMode, tileX, tileY);
        this.endStroke();
      }
      this.pendingPointer = null;
      return;
    }

    this.endStroke();
  }

  handleGestureStart(payload) {
    if (!this.active) return;
    this.dragging = false;
    this.dragMode = null;
    this.panStart = null;
    this.zoomStart = null;
    if (this.longPressTimer) {
      clearTimeout(this.longPressTimer);
      this.longPressTimer = null;
    }
    this.pendingPointer = null;
    this.viewportController.cancelInteractions();
    this.viewportController.beginPinch(payload, {
      camX: this.camera.x,
      camY: this.camera.y,
      zoom: this.zoom
    });
  }

  handleGestureMove(payload) {
    if (!this.active) return;
    const pinch = this.viewportController.updatePinch(payload);
    if (!pinch) return;
    this.setZoom(pinch.context.zoom * pinch.scale, payload.x, payload.y);
    this.camera.x = pinch.context.camX - pinch.deltaX / this.zoom;
    this.camera.y = pinch.context.camY - pinch.deltaY / this.zoom;
    this.clampCamera();
    this.sanitizeView('handleGestureMove');
  }

  handleGestureEnd() {
    if (!this.active) return;
    this.viewportController.endPinch();
  }

  handleWheel(payload) {
    if (!this.active) return;
    const desktopDropdownScroll = applyDesktopDropdownWheelScrollState({
      dropdown: this.desktopDropdown,
      payload,
      scrollState: this.desktopDropdownScroll
    });
    if (desktopDropdownScroll) {
      this.desktopDropdownScroll = desktopDropdownScroll.scrollState;
      return;
    }
    if (this.triggerEditorOpen && this.triggerEditorScrollBounds) {
      const { x, y, w, h } = this.triggerEditorScrollBounds;
      if (payload.x >= x && payload.x <= x + w && payload.y >= y && payload.y <= y + h) {
        this.triggerEditorScroll = clamp((this.triggerEditorScroll || 0) + payload.deltaY, 0, this.triggerEditorScrollMax || 0);
        return;
      }
    }
    if (this.mode === 'midi' && this.midiInstrumentScrollBounds) {
      const { x, y, w, h } = this.midiInstrumentScrollBounds;
      if (payload.x >= x && payload.x <= x + w && payload.y >= y && payload.y <= y + h) {
        const delta = payload.deltaY > 0 ? 1 : -1;
        this.midiInstrumentScroll = clamp(this.midiInstrumentScroll + delta, 0, this.midiInstrumentScrollMax);
        return;
      }
    }
    if (this.activeViewportMode === 'desktop' && this.panelScrollBounds) {
      const { x, y, w, h } = this.panelScrollBounds;
      if (payload.x >= x && payload.x <= x + w && payload.y >= y && payload.y <= y + h) {
        const activeTab = this.getActivePanelTab();
        const maxScroll = this.panelScrollMax[activeTab] || 0;
        const nextScroll = clamp((this.panelScroll[activeTab] || 0) + payload.deltaY, 0, maxScroll);
        this.panelScroll[activeTab] = nextScroll;
        return;
      }
    }
    const nextZoom = this.viewportController.zoomWithFactor(this.zoom, payload.deltaY);
    this.setZoom(nextZoom, payload.x, payload.y);
  }

  addUIButton(bounds, onClick, tooltip = '', metadata = {}) {
    this.uiButtons.push({ ...bounds, onClick, tooltip, ...metadata });
  }

  handleUIClick(x, y) {
    for (let index = this.uiButtons.length - 1; index >= 0; index -= 1) {
      const button = this.uiButtons[index];
      if (button.desktopDropdownItem) continue;
      if (x >= button.x && x <= button.x + button.w && y >= button.y && y <= button.y + button.h) {
        button.onClick();
        if (button.tooltip && this.activeViewportMode === 'desktop') {
          this.activeTooltip = button.tooltip;
          this.tooltipTimer = 3;
        }
        return true;
      }
    }
    return false;
  }

  isPointInBounds(x, y, bounds) {
    if (!bounds) return false;
    return x >= bounds.x && x <= bounds.x + bounds.w && y >= bounds.y && y <= bounds.y + bounds.h;
  }

  isPointInCircle(x, y, center, radius) {
    const dx = x - center.x;
    const dy = y - center.y;
    return Math.hypot(dx, dy) <= radius;
  }

  buildContextRibbonActions() {
    if (this.drawer?.open) return [];
    if (this.mode === 'tile') {
      return [
        { id: 'tile-paint', label: 'Paint', active: this.tileTool === 'paint', onClick: () => { this.tileTool = 'paint'; } },
        { id: 'tile-erase', label: 'Erase', active: this.tileTool === 'erase', onClick: () => { this.tileTool = 'erase'; } },
        { id: 'tile-move', label: 'Move', active: this.tileTool === 'move', onClick: () => { this.tileTool = 'move'; } }
      ];
    }
    if (this.mode === 'trigger') {
      const selected = this.getSelectedTrigger?.();
      return [
        { id: 'trigger-draw', label: 'Draw', active: true, onClick: () => { this.mode = 'trigger'; } },
        { id: 'trigger-edit', label: 'Edit', hidden: !selected, onClick: () => { this.triggerEditorOpen = true; this.triggerEditorView = 'main'; } },
        { id: 'trigger-delete', label: 'Delete', hidden: !selected, onClick: () => this.deleteSelectedTrigger?.() }
      ];
    }
    if (this.mode === 'music') {
      return [
        { id: 'music-paint', label: 'Paint', active: this.musicTool === 'paint', onClick: () => { this.musicTool = 'paint'; } },
        { id: 'music-trigger', label: 'Trigger', active: this.musicTool === 'trigger', onClick: () => { this.musicTool = 'trigger'; } },
        { id: 'music-erase', label: 'Erase', active: this.musicTool === 'erase', onClick: () => { this.musicTool = 'erase'; } }
      ];
    }
    if (this.mode === 'enemy' || this.mode === 'prefab' || this.mode === 'shape') {
      return [
        { id: 'rotate-left', label: 'Rot -', onClick: () => { this.rotation = (this.rotation + 270) % 360; } },
        { id: 'rotate-right', label: 'Rot +', onClick: () => { this.rotation = (this.rotation + 90) % 360; } },
        { id: 'tile-erase', label: 'Erase', onClick: () => { this.mode = 'tile'; this.tileTool = 'erase'; } }
      ];
    }
    if (this.getActivePanelTab() === 'graphics') {
      const selected = this.getSelectedDecal?.();
      return [
        { id: 'apply-decal', label: 'Apply', onClick: () => this.openDecalUploadDialog() },
        { id: 'edit-decal', label: 'Edit', hidden: !selected, onClick: () => this.editSelectedDecal() },
        { id: 'delete-decal', label: 'Delete', hidden: !selected, onClick: () => this.deleteSelectedDecal() }
      ];
    }
    return [];
  }

  getPixelCellAt(x, y) {
    if (!this.pixelGridBounds) return null;
    const { x: gridX, y: gridY, cellSize, size } = this.pixelGridBounds;
    if (x < gridX || y < gridY) return null;
    const col = Math.floor((x - gridX) / cellSize);
    const row = Math.floor((y - gridY) / cellSize);
    if (col < 0 || row < 0 || col >= size || row >= size) return null;
    return { col, row };
  }

  getMidiCellAt(x, y) {
    if (!this.midiGridBounds) return null;
    const { x: gridX, y: gridY, cellSize, rows, cols } = this.midiGridBounds;
    if (x < gridX || y < gridY) return null;
    const col = Math.floor((x - gridX) / cellSize);
    const row = Math.floor((y - gridY) / cellSize);
    if (col < 0 || row < 0 || col >= cols || row >= rows) return null;
    return { col, row };
  }

  getMidiNoteHit(x, y) {
    if (!this.midiNoteBounds || this.midiNoteBounds.length === 0) return null;
    for (let index = this.midiNoteBounds.length - 1; index >= 0; index -= 1) {
      const bounds = this.midiNoteBounds[index];
      if (x < bounds.x || x > bounds.x + bounds.w || y < bounds.y || y > bounds.y + bounds.h) continue;
      const edgePadding = 5;
      const isEndEdge = x >= bounds.x + bounds.w - edgePadding;
      return { note: bounds.note, edge: isEndEdge ? 'end' : null };
    }
    return null;
  }

  updatePanJoystick(x, y) {
    const { center, radius } = this.panJoystick;
    const dx = x - center.x;
    const dy = y - center.y;
    const distance = Math.hypot(dx, dy);
    if (distance <= 0.01) {
      this.panJoystick.dx = 0;
      this.panJoystick.dy = 0;
      return;
    }
    const clamped = Math.min(distance, radius);
    const angle = Math.atan2(dy, dx);
    const scaled = clamped / radius;
    this.panJoystick.dx = Math.cos(angle) * scaled;
    this.panJoystick.dy = Math.sin(angle) * scaled;
  }

  updateZoomFromSlider(x) {
    const { bounds } = this.zoomSlider;
    if (!bounds || bounds.w <= 0) return;
    const t = Math.min(1, Math.max(0, (x - bounds.x) / bounds.w));
    const nextZoom = this.sliderTToZoom(t);
    const { width, height } = this.getViewportSize();
    this.setZoom(nextZoom, width / 2, height / 2);
  }

  updateRandomLevelSlider(kind, x) {
    const bounds = this.randomLevelSlider.bounds[kind];
    if (!bounds || bounds.w <= 0) return;
    const t = clamp((x - bounds.x) / bounds.w, 0, 1);
    const min = bounds.min;
    const max = bounds.max;
    const value = Math.round(min + (max - min) * t);
    if (kind === 'width') {
      this.randomLevelSize.width = value;
    } else {
      this.randomLevelSize.height = value;
    }
  }

  adjustRandomLevelSlider(kind, step) {
    if (!kind) return;
    const bounds = this.randomLevelSlider.bounds[kind];
    const min = bounds?.min ?? 24;
    const max = bounds?.max ?? 256;
    if (kind === 'width') {
      this.randomLevelSize.width = clamp(this.randomLevelSize.width + step, min, max);
    } else {
      this.randomLevelSize.height = clamp(this.randomLevelSize.height + step, min, max);
    }
  }

  setRandomLevelRoomPreset(roomsWide, roomsHigh) {
    const width = clamp(roomsWide * ROOM_BASE_WIDTH, 24, 256);
    const height = clamp(roomsHigh * ROOM_BASE_HEIGHT, 24, 256);
    this.randomLevelSize.width = width;
    this.randomLevelSize.height = height;
    this.randomLevelDialog.focus = 'width';
    this.randomLevelSlider.active = 'width';
  }

  async promptRandomLevelDimension(kind) {
    const current = kind === 'width' ? this.randomLevelSize.width : this.randomLevelSize.height;
    const label = kind === 'width' ? 'Level width' : 'Level height';
    const raw = await openTextInputOverlay({
      title: kind === 'width' ? 'Random Level Width' : 'Random Level Height',
      label: `${label} (24-256):`,
      initialValue: String(current),
      inputType: 'int',
      min: 24,
      max: 256
    });
    if (raw == null) return;
    const parsed = Number.parseInt(raw, 10);
    if (!Number.isFinite(parsed)) return;
    const next = clamp(parsed, 24, 256);
    if (kind === 'width') this.randomLevelSize.width = next;
    else this.randomLevelSize.height = next;
    this.randomLevelDialog.focus = kind;
    this.randomLevelSlider.active = kind;
  }


  getCameraBounds() {
    const tileSize = this.game.world.tileSize;
    const worldW = this.game.world.width * tileSize;
    const worldH = this.game.world.height * tileSize;
    const panBuffer = tileSize * EDITOR_PAN_BUFFER_TILES;
    const { width: canvasW, height: canvasH } = this.getViewportSize();
    const editorX = Number.isFinite(this.editorBounds?.x) ? this.editorBounds.x : 0;
    const editorY = Number.isFinite(this.editorBounds?.y) ? this.editorBounds.y : 0;
    const editorW = Number.isFinite(this.editorBounds?.w) && this.editorBounds.w > 0
      ? this.editorBounds.w
      : canvasW;
    const editorH = Number.isFinite(this.editorBounds?.h) && this.editorBounds.h > 0
      ? this.editorBounds.h
      : canvasH;
    const minX = (-editorX - panBuffer) / this.zoom;
    const maxX = Math.max(worldW - (editorX + editorW) / this.zoom + panBuffer / this.zoom, minX);
    const minY = (-editorY - panBuffer) / this.zoom;
    const maxY = Math.max(worldH - (editorY + editorH) / this.zoom + panBuffer / this.zoom, minY);
    return { minX, maxX, minY, maxY };
  }

  clampCamera() {
    const bounds = this.getCameraBounds();
    this.camera.x = clamp(this.camera.x, bounds.minX, bounds.maxX);
    this.camera.y = clamp(this.camera.y, bounds.minY, bounds.maxY);
  }

  setTileType(tile) {
    this.tileType = tile;
    this.customTile = null;
    this.recordRecent('tiles', tile);
  }

  setEnemyType(enemy) {
    this.enemyType = enemy;
    this.enemyCategory = BOSS_ENEMY_TYPES.some((entry) => entry.id === enemy.id) ? 'boss' : 'standard';
    this.recordRecent('enemies', enemy);
  }

  setShapeTool(tool) {
    this.shapeTool = tool;
    this.recordRecent('shapes', tool);
  }

  setPrefabType(prefab) {
    this.prefabType = prefab;
    this.recordRecent('prefabs', prefab);
  }

  recordRecent(kind, item) {
    const listMap = {
      tiles: this.recentTiles,
      enemies: this.recentEnemies,
      prefabs: this.recentPrefabs,
      shapes: this.recentShapes
    };
    const list = listMap[kind] || [];
    const next = [item, ...list.filter((entry) => entry.id !== item.id)];
    const trimmed = next.slice(0, 6);
    if (kind === 'tiles') {
      this.recentTiles = trimmed;
    } else {
      if (kind === 'enemies') {
        this.recentEnemies = trimmed;
      } else if (kind === 'prefabs') {
        this.recentPrefabs = trimmed;
      } else if (kind === 'shapes') {
        this.recentShapes = trimmed;
      }
    }
  }

  openRadialMenu(x, y) {
    const items = [];
    this.recentTiles.slice(0, 3).forEach((tile) => {
      items.push({
        id: `tile-${tile.id}`,
        label: tile.char ? tile.char.toUpperCase() : 'SP',
        tooltip: tile.label,
        action: () => {
          this.setTileType(tile);
          this.mode = 'tile';
          this.tileTool = 'paint';
        }
      });
    });
    this.recentEnemies.slice(0, 2).forEach((enemy) => {
      items.push({
        id: `enemy-${enemy.id}`,
        label: enemy.glyph,
        tooltip: enemy.label,
        action: () => {
          this.setEnemyType(enemy);
          this.mode = 'enemy';
        }
      });
    });
    this.recentPrefabs.slice(0, 2).forEach((prefab) => {
      items.push({
        id: `prefab-${prefab.id}`,
        label: prefab.short || 'PF',
        tooltip: `Prefab: ${prefab.label}`,
        action: () => {
          this.setPrefabType(prefab);
          this.mode = 'prefab';
        }
      });
    });
    this.recentShapes.slice(0, 2).forEach((shape) => {
      items.push({
        id: `shape-${shape.id}`,
        label: shape.short || 'SH',
        tooltip: `Shape: ${shape.label}`,
        action: () => {
          this.setShapeTool(shape);
          this.mode = 'shape';
        }
      });
    });
    items.push({
      id: 'quick-erase',
      label: 'ER',
      tooltip: 'Erase',
      action: () => {
        this.mode = 'tile';
        this.tileTool = 'erase';
      }
    });
    items.push({
      id: 'quick-rotate',
      label: '⟳',
      tooltip: 'Rotate',
      action: () => {
        this.rotation = (this.rotation + 90) % 360;
        this.activeTooltip = `Rotation: ${this.rotation}°`;
        this.tooltipTimer = 2;
      }
    });

    this.radialMenu = { active: true, x, y, items };
  }

  closeRadialMenu() {
    this.radialMenu = { active: false, x: 0, y: 0, items: [] };
  }

  triggerHaptic() {
    if (this.activeViewportMode === 'desktop') return;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now - this.lastHapticAt < 60) return;
    this.lastHapticAt = now;
    if (navigator?.vibrate) {
      navigator.vibrate(8);
    }
  }

  startPrecisionZoom() {
    if (this.activeViewportMode === 'desktop') return;
    if (this.precisionZoom) return;
    if (this.zoom >= 1.3) return;
    this.precisionZoom = { previous: this.zoom };
    this.setZoom(1.4, this.lastPointer.x, this.lastPointer.y);
  }

  endPrecisionZoom() {
    if (!this.precisionZoom) return;
    const previous = this.precisionZoom.previous;
    this.precisionZoom = null;
    this.setZoom(previous, this.lastPointer.x, this.lastPointer.y);
  }

  startPlaytestFromCursor() {
    startPlaytestTransition(this.game);
  }

  restorePlaytestSpawn() {
    if (!this.playtestSpawnOverride) return;
    const previous = this.playtestSpawnOverride;
    this.playtestSpawnOverride = null;
    if (previous) {
      this.game.world.setSpawnTile(previous.x, previous.y);
    }
  }

  clearTileOverlays(tileX, tileY) {
    this.setElevatorPath(tileX, tileY, false);
    this.setElevatorPlatform(tileX, tileY, false);
    this.removeEnemy(tileX, tileY);
  }

  applyPaint(tileX, tileY, mode) {
    const ensured = this.ensureInBounds(tileX, tileY);
    if (!ensured) return;
    const { tileX: safeX, tileY: safeY } = ensured;

    if (mode === 'erase') {
      this.clearTileOverlays(safeX, safeY);
      this.setTile(safeX, safeY, '.');
      return;
    }

    if (this.tileType.special === 'spawn') {
      this.setSpawn(safeX, safeY);
      return;
    }

    if (this.tileType.special === 'elevator-path') {
      this.setElevatorPath(safeX, safeY, true);
      return;
    }

    if (this.tileType.special === 'elevator-platform') {
      this.setElevatorPlatform(safeX, safeY, true);
      return;
    }

    const char = this.tileType.char || '.';
    if (char === '.') {
      this.clearTileOverlays(safeX, safeY);
    }
    this.setTile(safeX, safeY, char);
  }

  getDragBounds(start, end) {
    const x1 = Math.min(start.x, end.x);
    const x2 = Math.max(start.x, end.x);
    const y1 = Math.min(start.y, end.y);
    const y2 = Math.max(start.y, end.y);
    return {
      x1,
      x2,
      y1,
      y2,
      width: x2 - x1 + 1,
      height: y2 - y1 + 1
    };
  }

  buildShapeTiles(start, end, char) {
    const tool = this.shapeTool;
    const bounds = this.getDragBounds(start, end);
    const tiles = [];
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const signX = Math.sign(dx) || 1;
    const signY = Math.sign(dy) || 1;
    const widthSpan = Math.max(bounds.width - 1, 1);
    const heightSpan = Math.max(bounds.height - 1, 1);
    let triangleChar = char;
    if (char === '^' || char === 'v') {
      const highPoint = start.y <= end.y ? start : end;
      const lowPoint = start.y <= end.y ? end : start;
      if (lowPoint.x !== highPoint.x) {
        triangleChar = lowPoint.x > highPoint.x ? 'v' : '^';
      }
    }

    if (tool.id === 'rect') {
      for (let y = bounds.y1; y <= bounds.y2; y += 1) {
        for (let x = bounds.x1; x <= bounds.x2; x += 1) {
          tiles.push({ x, y, char });
        }
      }
    } else if (tool.id === 'hollow') {
      for (let y = bounds.y1; y <= bounds.y2; y += 1) {
        for (let x = bounds.x1; x <= bounds.x2; x += 1) {
          if (x === bounds.x1 || x === bounds.x2 || y === bounds.y1 || y === bounds.y2) {
            tiles.push({ x, y, char });
          }
        }
      }
    } else if (tool.id === 'line') {
      if (Math.abs(dx) >= Math.abs(dy)) {
        for (let x = bounds.x1; x <= bounds.x2; x += 1) {
          tiles.push({ x, y: start.y, char });
        }
      } else {
        for (let y = bounds.y1; y <= bounds.y2; y += 1) {
          tiles.push({ x: start.x, y, char });
        }
      }
    } else if (tool.id === 'stair') {
      const steps = Math.max(Math.abs(dx), Math.abs(dy));
      for (let i = 0; i <= steps; i += 1) {
        const x = start.x + signX * i;
        const y = start.y + signY * i;
        tiles.push({ x, y, char });
      }
    } else if (tool.id === 'triangle') {
      for (let y = bounds.y1; y <= bounds.y2; y += 1) {
        for (let x = bounds.x1; x <= bounds.x2; x += 1) {
          const relX = signX * (x - start.x);
          const relY = signY * (y - start.y);
          if (relX >= 0 && relY >= 0 && (relX / widthSpan + relY / heightSpan <= 1)) {
            tiles.push({ x, y, char: triangleChar });
          }
        }
      }
    } else if (tool.id === 'triangle-1x1' || tool.id === 'triangle-2x1' || tool.id === 'triangle-1x2') {
      const sizeMap = {
        'triangle-1x1': { w: 1, h: 1 },
        'triangle-2x1': { w: 2, h: 1 },
        'triangle-1x2': { w: 1, h: 2 }
      };
      const size = sizeMap[tool.id];
      const widthSpanFixed = Math.max(size.w - 1, 1);
      const heightSpanFixed = Math.max(size.h - 1, 1);
      const target = {
        x: start.x + signX * (size.w - 1),
        y: start.y + signY * (size.h - 1)
      };
      const fixedBounds = this.getDragBounds(start, target);
      for (let y = fixedBounds.y1; y <= fixedBounds.y2; y += 1) {
        for (let x = fixedBounds.x1; x <= fixedBounds.x2; x += 1) {
          const relX = signX * (x - start.x);
          const relY = signY * (y - start.y);
          if (relX >= 0 && relY >= 0 && (relX / widthSpanFixed + relY / heightSpanFixed <= 1)) {
            tiles.push({ x, y, char: triangleChar });
          }
        }
      }
    }
    return tiles;
  }

  buildPrefabTiles(start, end) {
    const bounds = this.getDragBounds(start, end);
    const prefab = {
      tiles: [],
      elevatorPaths: [],
      elevators: []
    };
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const signX = Math.sign(dx) || 1;
    const signY = Math.sign(dy) || 1;
    const addTile = (x, y, char) => {
      prefab.tiles.push({ x, y, char });
    };
    const addElevatorPath = (x, y) => {
      prefab.elevatorPaths.push({ x, y });
    };
    const addElevatorPlatform = (x, y) => {
      prefab.elevators.push({ x, y });
    };
    const buildFixed = (width, height, callback) => {
      for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
          const tileX = start.x + signX * x;
          const tileY = start.y + signY * y;
          const char = callback(x, y, width, height);
          if (char) addTile(tileX, tileY, char);
        }
      }
    };

    if (this.prefabType.id === 'room' || this.prefabType.id === 'arena') {
      for (let y = bounds.y1; y <= bounds.y2; y += 1) {
        for (let x = bounds.x1; x <= bounds.x2; x += 1) {
          const wall = x === bounds.x1 || x === bounds.x2 || y === bounds.y1 || y === bounds.y2;
          addTile(x, y, wall ? '#' : '.');
        }
      }
    } else if (this.prefabType.id === 'circular') {
      const centerX = (bounds.x1 + bounds.x2) / 2;
      const centerY = (bounds.y1 + bounds.y2) / 2;
      const radiusX = Math.max((bounds.x2 - bounds.x1) / 2, 1);
      const radiusY = Math.max((bounds.y2 - bounds.y1) / 2, 1);
      const isInside = (x, y) => {
        const dxNorm = (x - centerX) / radiusX;
        const dyNorm = (y - centerY) / radiusY;
        return dxNorm * dxNorm + dyNorm * dyNorm <= 1;
      };

      for (let y = bounds.y1; y <= bounds.y2; y += 1) {
        for (let x = bounds.x1; x <= bounds.x2; x += 1) {
          if (!isInside(x, y)) continue;
          const wall = !isInside(x + 1, y)
            || !isInside(x - 1, y)
            || !isInside(x, y + 1)
            || !isInside(x, y - 1);
          addTile(x, y, wall ? '#' : '.');
        }
      }
    } else if (this.prefabType.id === 'cave') {
      const width = bounds.x2 - bounds.x1 + 1;
      const height = bounds.y2 - bounds.y1 + 1;
      const maxSideInset = Math.min(2, Math.max(0, Math.floor(width / 2) - 1));
      const maxBottomInset = Math.min(2, Math.max(0, Math.floor(height / 2) - 1));
      const leftInsetByRow = [];
      const rightInsetByRow = [];
      const bottomInsetByColumn = [];

      for (let y = bounds.y1; y <= bounds.y2; y += 1) {
        const rowIndex = y - bounds.y1;
        let leftInset = Math.floor(Math.random() * (maxSideInset + 1));
        let rightInset = Math.floor(Math.random() * (maxSideInset + 1));
        if (leftInset + rightInset >= width - 1) {
          rightInset = Math.max(0, width - 2 - leftInset);
        }
        leftInsetByRow[rowIndex] = leftInset;
        rightInsetByRow[rowIndex] = rightInset;
      }

      for (let x = bounds.x1; x <= bounds.x2; x += 1) {
        const columnIndex = x - bounds.x1;
        bottomInsetByColumn[columnIndex] = Math.floor(Math.random() * (maxBottomInset + 1));
      }

      for (let y = bounds.y1; y <= bounds.y2; y += 1) {
        const rowIndex = y - bounds.y1;
        const leftEdge = bounds.x1 + leftInsetByRow[rowIndex];
        const rightEdge = bounds.x2 - rightInsetByRow[rowIndex];
        for (let x = bounds.x1; x <= bounds.x2; x += 1) {
          const columnIndex = x - bounds.x1;
          const bottomEdge = bounds.y2 - bottomInsetByColumn[columnIndex];
          if (x < leftEdge || x > rightEdge || y > bottomEdge) continue;
          const wall = x === leftEdge || x === rightEdge || y === bounds.y1 || y === bottomEdge;
          addTile(x, y, wall ? '#' : '.');
        }
      }
    } else if (this.prefabType.id === 'corridor') {
      if (Math.abs(dx) >= Math.abs(dy)) {
        for (let x = bounds.x1; x <= bounds.x2; x += 1) {
          addTile(x, start.y, '.');
          addTile(x, start.y + signY, '.');
        }
      } else {
        for (let y = bounds.y1; y <= bounds.y2; y += 1) {
          addTile(start.x, y, '.');
          addTile(start.x + signX, y, '.');
        }
      }
    } else if (this.prefabType.id === 'staircase') {
      const steps = Math.max(Math.abs(dx), Math.abs(dy));
      for (let i = 0; i <= steps; i += 1) {
        addTile(start.x + signX * i, start.y + signY * i, '#');
      }
    } else if (this.prefabType.id === 'platform') {
      for (let x = bounds.x1; x <= bounds.x2; x += 1) {
        addTile(x, start.y, '=');
      }
    } else if (this.prefabType.id === 'puzzle') {
      const switchTile = { x: start.x, y: start.y, char: 'T' };
      const doorTile = { x: end.x, y: end.y, char: 'B' };
      addTile(switchTile.x, switchTile.y, switchTile.char);
      addTile(doorTile.x, doorTile.y, doorTile.char);
      if (Math.abs(dx) >= Math.abs(dy)) {
        const minX = Math.min(start.x, end.x);
        const maxX = Math.max(start.x, end.x);
        for (let x = minX + 1; x < maxX; x += 1) {
          addTile(x, start.y, 'a');
        }
      } else {
        const minY = Math.min(start.y, end.y);
        const maxY = Math.max(start.y, end.y);
        for (let y = minY + 1; y < maxY; y += 1) {
          addTile(start.x, y, 'a');
        }
      }
    } else if (this.prefabType.id === 'door') {
      for (let y = bounds.y1; y <= bounds.y2; y += 1) {
        for (let x = bounds.x1; x <= bounds.x2; x += 1) {
          addTile(x, y, 'D');
        }
      }
    } else if (this.prefabType.id === 'water-pit') {
      buildFixed(6, 2, (x, y, width, height) => {
        const wall = y === height - 1 || x === 0 || x === width - 1;
        return wall ? '#' : '~';
      });
    } else if (this.prefabType.id === 'lava-pit') {
      buildFixed(6, 2, (x, y, width, height) => {
        const wall = y === height - 1 || x === 0 || x === width - 1;
        return wall ? '#' : 'L';
      });
    } else if (this.prefabType.id === 'acid-pit') {
      buildFixed(6, 2, (x, y, width, height) => {
        const wall = y === height - 1 || x === 0 || x === width - 1;
        return wall ? '#' : 'A';
      });
    } else if (this.prefabType.id === 'spike-pit') {
      buildFixed(6, 2, (x, y, width, height) => {
        const wall = y === height - 1 || x === 0 || x === width - 1;
        return wall ? '#' : '*';
      });
    } else if (this.prefabType.id === 'spike-wall-pit') {
      buildFixed(6, 3, (x, y, width, height) => {
        if (y === height - 1) return '#';
        if (y === 0) return x === 0 || x === width - 1 ? '#' : '.';
        return x === 0 || x === width - 1 ? '*' : '.';
      });
    } else if (this.prefabType.id === 'spike-ceiling-pit') {
      buildFixed(6, 3, (x, y, width, height) => {
        if (y === height - 1) return '#';
        if (y === 0) return x === 0 || x === width - 1 ? '#' : '*';
        return x === 0 || x === width - 1 ? '#' : '.';
      });
    } else if (this.prefabType.id === 'powerup-t') {
      buildFixed(7, 7, (x, y) => {
        if (y <= 2) return x >= 2 && x <= 4 ? '#' : null;
        return '#';
      });
    } else if (this.prefabType.id === 'large-t-solid') {
      buildFixed(7, 6, (x, y) => {
        if (y === 0) return '#';
        return x >= 2 && x <= 4 ? '#' : null;
      });
    } else if (this.prefabType.id === 'large-t-ice') {
      buildFixed(7, 6, (x, y) => {
        if (y === 0) return 'I';
        return x >= 2 && x <= 4 ? 'I' : null;
      });
    } else if (this.prefabType.id === 'solid-platform') {
      buildFixed(6, 1, () => '#');
    } else if (this.prefabType.id === 'industrial-platform') {
      buildFixed(6, 1, () => '#');
    } else if (this.prefabType.id === 'conveyor-belt') {
      const dir = signX < 0 ? '<' : '>';
      buildFixed(6, 1, () => dir);
    } else if (this.prefabType.id === 'elevator') {
      const height = 6;
      for (let y = 0; y < height; y += 1) {
        const tileX = start.x;
        const tileY = start.y + signY * y;
        addTile(tileX, tileY, '.');
        addElevatorPath(tileX, tileY);
      }
      const platformY = start.y + signY * (height - 1);
      for (let dx = -1; dx <= 1; dx += 1) {
        addElevatorPlatform(start.x + dx, platformY);
      }
    } else if (this.prefabType.id === 'elevator-horizontal') {
      const width = 7;
      for (let x = 0; x < width; x += 1) {
        const tileX = start.x + signX * x;
        const tileY = start.y;
        addTile(tileX, tileY, '.');
        addElevatorPath(tileX, tileY);
      }
      for (let dx = -1; dx <= 1; dx += 1) {
        addElevatorPlatform(start.x + dx, start.y);
      }
    } else if (this.prefabType.id === 'moving-platform') {
      const width = 6;
      for (let x = 0; x < width; x += 1) {
        const tileX = start.x + signX * x;
        const tileY = start.y;
        addTile(tileX, tileY, '.');
        addElevatorPath(tileX, tileY);
      }
      addElevatorPlatform(start.x, start.y);
    } else if (this.prefabType.id === 'stalactite') {
      const widths = [7, 7, 5, 5, 3, 3, 1];
      buildFixed(7, 7, (x, y, width) => {
        const rowWidth = widths[y] || 1;
        const left = Math.floor((width - rowWidth) / 2);
        return x >= left && x < left + rowWidth ? '#' : null;
      });
    } else if (this.prefabType.id === 'stalagmite') {
      const widths = [1, 3, 3, 5, 5, 7, 7];
      buildFixed(7, 7, (x, y, width) => {
        const rowWidth = widths[y] || 1;
        const left = Math.floor((width - rowWidth) / 2);
        return x >= left && x < left + rowWidth ? '#' : null;
      });
    } else if (this.prefabType.id === 'cave-platform') {
      buildFixed(6, 4, (x, y, width, height) => {
        const edgeRows = y === 0 || y === height - 1;
        if (edgeRows) {
          return x >= 1 && x <= width - 2 ? '#' : null;
        }
        return '#';
      });
    } else if (this.prefabType.id === 'sand-mound') {
      const moundRows = [
        new Set([0, 6]),
        new Set([1, 5]),
        new Set([2, 4]),
        new Set([3])
      ];
      buildFixed(7, 4, (x, y) => (moundRows[y]?.has(x) ? 'E' : null));
    } else if (this.prefabType.id === 'sand-platform') {
      buildFixed(7, 1, () => 's');
    }
    return prefab;
  }

  applyShape(start, end) {
    const char = this.tileType.char || '.';
    const tiles = this.buildShapeTiles(start, end, char);
    tiles.forEach((tile) => {
      const ensured = this.ensureInBounds(tile.x, tile.y);
      if (!ensured) return;
      if (tile.char === '.') {
        this.clearTileOverlays(ensured.tileX, ensured.tileY);
      }
      this.setTile(ensured.tileX, ensured.tileY, tile.char);
    });
    if (this.shapeTool.placeholder) {
      this.activeTooltip = `${this.shapeTool.label}: tile art pending`;
      this.tooltipTimer = 2;
    }
  }

  applyPrefab(start, end) {
    const prefab = this.buildPrefabTiles(start, end);
    prefab.tiles.forEach((tile) => {
      const ensured = this.ensureInBounds(tile.x, tile.y);
      if (!ensured) return;
      this.setTile(ensured.tileX, ensured.tileY, tile.char);
    });
    prefab.elevatorPaths.forEach((path) => {
      const ensured = this.ensureInBounds(path.x, path.y);
      if (!ensured) return;
      this.setElevatorPath(ensured.tileX, ensured.tileY, true);
    });
    prefab.elevators.forEach((platform) => {
      const ensured = this.ensureInBounds(platform.x, platform.y);
      if (!ensured) return;
      this.setElevatorPlatform(ensured.tileX, ensured.tileY, true);
    });
  }

  setTile(tileX, tileY, char) {
    const key = `${tileX},${tileY}`;
    const prev = this.game.world.getTile(tileX, tileY);
    if (prev === char) return;
    this.game.world.setTile(tileX, tileY, char);
    this.triggerHaptic();

    if (!this.pendingChanges.has(key)) {
      this.pendingChanges.set(key, { x: tileX, y: tileY, prev, next: char });
    } else {
      const entry = this.pendingChanges.get(key);
      entry.next = char;
    }
  }

  recordElevatorPathChange(tileX, tileY, prev, next) {
    const key = `${tileX},${tileY}`;
    if (!this.pendingElevatorPaths.has(key)) {
      this.pendingElevatorPaths.set(key, { x: tileX, y: tileY, prev, next });
    } else {
      const entry = this.pendingElevatorPaths.get(key);
      entry.next = next;
    }
  }

  recordElevatorPlatformChange(tileX, tileY, prev, next) {
    const key = `${tileX},${tileY}`;
    if (!this.pendingElevators.has(key)) {
      this.pendingElevators.set(key, { x: tileX, y: tileY, prev, next });
    } else {
      const entry = this.pendingElevators.get(key);
      entry.next = next;
    }
  }

  setElevatorPath(tileX, tileY, active) {
    const prev = this.game.world.hasElevatorPath(tileX, tileY);
    if (prev === active) return;
    this.game.world.setElevatorPath(tileX, tileY, active);
    this.triggerHaptic();
    this.recordElevatorPathChange(tileX, tileY, prev, active);
  }

  setElevatorPlatform(tileX, tileY, active) {
    const prev = this.game.world.hasElevatorPlatform(tileX, tileY);
    if (prev === active) return;
    this.game.world.setElevatorPlatform(tileX, tileY, active);
    this.triggerHaptic();
    this.recordElevatorPlatformChange(tileX, tileY, prev, active);
  }

  setSpawn(tileX, tileY) {
    const prev = this.game.world.spawn || null;
    this.game.world.setSpawnTile(tileX, tileY);
    this.triggerHaptic();
    if (!this.pendingSpawn) {
      this.pendingSpawn = {
        prev,
        next: { x: tileX, y: tileY }
      };
    } else {
      this.pendingSpawn.next = { x: tileX, y: tileY };
    }
    this.clearSpawnBuffer(tileX, tileY);
  }

  isSpawnPlatformTile(spawnX, spawnY, tileX, tileY) {
    const dx = tileX - spawnX;
    const dy = tileY - spawnY;
    return (dy === 1 && Math.abs(dx) <= 2) || (dy === 2 && Math.abs(dx) <= 2);
  }

  clearSpawnBuffer(spawnX, spawnY) {
    for (let y = spawnY - 3; y <= spawnY + 3; y += 1) {
      for (let x = spawnX - 3; x <= spawnX + 3; x += 1) {
        if (!this.isInBounds(x, y)) continue;
        if (this.isSpawnPlatformTile(spawnX, spawnY, x, y)) continue;
        if (this.game.world.hasElevatorPath(x, y)) {
          this.setElevatorPath(x, y, false);
        }
        if (this.game.world.hasElevatorPlatform(x, y)) {
          this.setElevatorPlatform(x, y, false);
        }
        if (this.game.world.enemyAt(x, y)) {
          this.removeEnemy(x, y);
        }
        this.setTile(x, y, '.');
      }
    }
  }

  ensureInBounds(tileX, tileY) {
    if (this.isInBounds(tileX, tileY)) {
      return { tileX, tileY };
    }
    const { offsetX, offsetY } = this.game.world.expandToInclude(tileX, tileY);
    if (offsetX || offsetY) {
      const tileSize = this.game.world.tileSize;
      this.camera.x += offsetX * tileSize;
      this.camera.y += offsetY * tileSize;
    }
    return { tileX: tileX + offsetX, tileY: tileY + offsetY };
  }

  recordEnemyChange(tileX, tileY, prev, next) {
    const key = `${tileX},${tileY}`;
    if (!this.pendingEnemies.has(key)) {
      this.pendingEnemies.set(key, { x: tileX, y: tileY, prev, next });
    } else {
      const entry = this.pendingEnemies.get(key);
      entry.next = next;
    }
  }

  setEnemy(tileX, tileY, type) {
    const prev = this.game.world.enemyAt(tileX, tileY);
    if (prev?.type === type) return;
    this.game.world.setEnemy(tileX, tileY, type);
    this.triggerHaptic();
    this.recordEnemyChange(tileX, tileY, prev?.type || null, type);
  }

  removeEnemy(tileX, tileY) {
    const prev = this.game.world.enemyAt(tileX, tileY);
    if (!prev) return;
    this.game.world.removeEnemy(tileX, tileY);
    this.triggerHaptic();
    this.recordEnemyChange(tileX, tileY, prev.type, null);
  }

  applyEnemy(tileX, tileY, mode) {
    const ensured = this.ensureInBounds(tileX, tileY);
    if (!ensured) return;
    const { tileX: safeX, tileY: safeY } = ensured;
    if (mode === 'erase') {
      this.removeEnemy(safeX, safeY);
      return;
    }
    this.setEnemy(safeX, safeY, this.enemyType.id);
  }

  pickMoveSelection(tileX, tileY) {
    if (!this.isInBounds(tileX, tileY)) return null;
    const enemy = this.game.world.enemyAt(tileX, tileY);
    if (enemy) {
      return { kind: 'enemy', type: enemy.type, origin: { x: tileX, y: tileY } };
    }
    if (this.game.world.hasElevatorPlatform(tileX, tileY)) {
      return { kind: 'elevator', origin: { x: tileX, y: tileY } };
    }
    const spawn = this.game.world.spawn;
    if (spawn && spawn.x === tileX && spawn.y === tileY) {
      return { kind: 'spawn', origin: { x: tileX, y: tileY } };
    }
    const char = this.game.world.getTile(tileX, tileY);
    if (char && char !== '.') {
      return { kind: 'tile', char, origin: { x: tileX, y: tileY } };
    }
    return null;
  }

  applyMove(tileX, tileY) {
    const ensured = this.ensureInBounds(tileX, tileY);
    if (!ensured || !this.moveSelection) return;
    const { tileX: safeX, tileY: safeY } = ensured;
    const { kind, origin } = this.moveSelection;
    if (origin.x === safeX && origin.y === safeY) return;
    if (kind === 'enemy') {
      this.removeEnemy(origin.x, origin.y);
      this.setEnemy(safeX, safeY, this.moveSelection.type);
      return;
    }
    if (kind === 'elevator') {
      this.setElevatorPlatform(origin.x, origin.y, false);
      this.setElevatorPlatform(safeX, safeY, true);
      return;
    }
    if (kind === 'spawn') {
      this.setSpawn(safeX, safeY);
      return;
    }
    if (kind === 'tile') {
      this.setTile(origin.x, origin.y, '.');
      this.setTile(safeX, safeY, this.moveSelection.char);
    }
  }

  selectTile(tileX, tileY) {
    if (!this.isInBounds(tileX, tileY)) return;
    if (this.game.world.hasElevatorPlatform(tileX, tileY)) {
      const platformTile = DEFAULT_TILE_TYPES.find((tile) => tile.special === 'elevator-platform');
      if (platformTile) {
        this.setTileType(platformTile);
      }
      return;
    }
    if (this.game.world.hasElevatorPath(tileX, tileY)) {
      const pathTile = DEFAULT_TILE_TYPES.find((tile) => tile.special === 'elevator-path');
      if (pathTile) {
        this.setTileType(pathTile);
      }
      return;
    }
    const spawn = this.game.world.spawn;
    if (spawn && spawn.x === tileX && spawn.y === tileY) {
      const spawnTile = DEFAULT_TILE_TYPES.find((tile) => tile.special === 'spawn');
      if (spawnTile) {
        this.setTileType(spawnTile);
      }
      return;
    }
    const char = this.game.world.getTile(tileX, tileY);
    const known = DEFAULT_TILE_TYPES.find((tile) => tile.char === char);
    if (known) {
      this.setTileType(known);
      return;
    }
    this.customTile = { id: 'custom', label: `Tile ${char}`, char };
    this.tileType = this.customTile;
  }

  updateHover() {
    if (this.activeViewportMode !== 'desktop' && !this.isPointerInEditorArea(this.lastPointer.x, this.lastPointer.y)) {
      this.hoverTile = null;
      return;
    }
    const { tileX, tileY, worldX, worldY } = this.screenToTile(this.lastPointer.x, this.lastPointer.y);
    this.hoverTile = { x: tileX, y: tileY, worldX, worldY };
    const region = this.game.world.regionAt(worldX, worldY);
    this.regionName = region.name || region.id;
  }

  isMobileLayout() {
    return Boolean(this.game?.deviceIsMobile || this.game?.isMobile);
  }

  resolveLevelViewportMode(width = this.game?.viewport?.width || this.game.canvas?.width || 0, height = this.game?.viewport?.height || this.game.canvas?.height || 0) {
    return resolveEditorViewportModeFlags({
      editorId: 'level',
      viewportWidth: width,
      viewportHeight: height,
      isMobile: this.isMobileLayout(),
      gamepadConnected: Boolean(this.game?.input?.isGamepadConnected?.())
    });
  }

  isPointerInEditorArea(x, y) {
    if (this.activeViewportMode === 'desktop') return true;
    return x >= this.editorBounds.x
      && x <= this.editorBounds.x + this.editorBounds.w
      && y >= this.editorBounds.y
      && y <= this.editorBounds.y + this.editorBounds.h;
  }

  sliderTToZoom(t) {
    const normalized = clamp(t, 0, 1);
    const curved = Math.pow(normalized, EDITOR_ZOOM_SLIDER_EXPONENT);
    return EDITOR_MIN_ZOOM + (EDITOR_MAX_ZOOM - EDITOR_MIN_ZOOM) * curved;
  }

  zoomToSliderT(zoom) {
    const normalized = clamp((zoom - EDITOR_MIN_ZOOM) / (EDITOR_MAX_ZOOM - EDITOR_MIN_ZOOM), 0, 1);
    return Math.pow(normalized, 1 / EDITOR_ZOOM_SLIDER_EXPONENT);
  }

  adjustZoom(delta, anchorX, anchorY) {
    this.setZoom(this.zoom + delta * 0.02, anchorX, anchorY);
  }

  setZoom(nextZoom, anchorX, anchorY) {
    const safeAnchorX = Number.isFinite(anchorX) ? anchorX : (this.game.canvas?.width || 0) * 0.5;
    const safeAnchorY = Number.isFinite(anchorY) ? anchorY : (this.game.canvas?.height || 0) * 0.5;
    const clamped = this.viewportController.clampZoom(Number.isFinite(nextZoom) ? nextZoom : 1, {
      minZoom: EDITOR_MIN_ZOOM,
      maxZoom: EDITOR_MAX_ZOOM
    });
    if (Math.abs(clamped - this.zoom) < 0.001) {
      this.sanitizeView('setZoom');
      return;
    }
    const worldPos = this.screenToWorld(safeAnchorX, safeAnchorY);
    this.zoom = clamped;
    this.camera.x = worldPos.x - safeAnchorX / this.zoom;
    this.camera.y = worldPos.y - safeAnchorY / this.zoom;
    this.clampCamera();
    this.sanitizeView('setZoom');
  }

  worldToScreen(x, y) {
    return worldToScreen({ x, y }, { x: this.camera.x, y: this.camera.y, zoom: this.zoom });
  }

  screenToWorld(x, y) {
    return screenToWorld({ x, y }, { x: this.camera.x, y: this.camera.y, zoom: this.zoom });
  }

  screenToTile(x, y) {
    const world = this.screenToWorld(x, y);
    const tileSize = this.game.world.tileSize;
    return {
      worldX: world.x,
      worldY: world.y,
      tileX: Math.floor(world.x / tileSize),
      tileY: Math.floor(world.y / tileSize)
    };
  }

  isInBounds(tileX, tileY) {
    return tileX >= 0 && tileY >= 0 && tileX < this.game.world.width && tileY < this.game.world.height;
  }

  getDecalOverlayAlpha() {
    if (this.mode === 'tile' && this.tileTool === 'paint') {
      return 0.38;
    }
    return 1;
  }

  draw(ctx, width = this.getViewportSize().width, height = this.getViewportSize().height) {
    width = Math.max(1, Math.round(Number(width) || this.getViewportSize().width));
    height = Math.max(1, Math.round(Number(height) || this.getViewportSize().height));
    this.updateLayoutBounds(width, height);
    this.sanitizeView('draw');
    const fastEditorRender = false;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, width, height);
    ctx.save();
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-this.camera.x, -this.camera.y);
    this.game.drawWorld(ctx, {
      showDoors: true,
      decalAlphaMultiplier: this.getDecalOverlayAlpha(),
      cameraOverride: {
        x: this.camera.x,
        y: this.camera.y,
        width: width / this.zoom,
        height: height / this.zoom,
        fastEditorRender
      }
    });
    this.drawSolidCollisionOverlay(ctx);
    this.drawEditorMarkers(ctx);
    this.drawGrid(ctx);
    this.drawCursor(ctx);
    ctx.restore();
    if (!this.captureWithoutUiRequested) {
      this.drawHUD(ctx, width, height);
      if (this.activeViewportMode !== 'desktop' && this.game?.input?.isGamepadConnected?.() && canRenderEditorSurface(this.activeViewportMode, 'gamepad-hint-bar')) {
        this.drawGamepadHintBar(ctx, {
          x: 92,
          y: height - 34,
          w: Math.max(240, width - 112),
          h: 28
        }, this.panelMenuFocused ? 'Level Chrome' : 'Level Canvas');
      }
      if (this.shouldDrawControllerOverlay(width, height)) {
        drawCanvasControllerMenu(ctx, this.controllerMenu, {
          width,
          height,
          contextLabel: this.panelMenuFocused ? 'Level Chrome' : 'Level Canvas'
        });
      }
    }
    this.previousDrawCamera = { x: this.camera.x, y: this.camera.y, zoom: this.zoom };
  }

  drawSolidCollisionOverlay(ctx) {
    const world = this.game?.world;
    const tileSize = Number(world?.tileSize) || 32;
    if (!world || !Number.isFinite(world.width) || !Number.isFinite(world.height)) return;
    const { width, height } = this.getViewportSize();
    const minX = Math.max(0, Math.floor(this.camera.x / tileSize) - 1);
    const maxX = Math.min(world.width - 1, Math.ceil((this.camera.x + width / this.zoom) / tileSize) + 1);
    const minY = Math.max(0, Math.floor(this.camera.y / tileSize) - 1);
    const maxY = Math.min(world.height - 1, Math.ceil((this.camera.y + height / this.zoom) / tileSize) + 1);
    const isSolid = (x, y) => {
      if (x < 0 || y < 0 || x >= world.width || y >= world.height) return false;
      return world.getTileProperties?.(x, y)?.solid === true;
    };

    ctx.save();
    ctx.fillStyle = 'rgba(120, 200, 255, 0.11)';
    for (let y = minY; y <= maxY; y += 1) {
      for (let x = minX; x <= maxX; x += 1) {
        if (!isSolid(x, y)) continue;
        ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
      }
    }

    ctx.beginPath();
    for (let y = minY; y <= maxY; y += 1) {
      for (let x = minX; x <= maxX; x += 1) {
        if (!isSolid(x, y)) continue;
        const left = x * tileSize;
        const top = y * tileSize;
        const right = left + tileSize;
        const bottom = top + tileSize;
        if (!isSolid(x, y - 1)) {
          ctx.moveTo(left, top);
          ctx.lineTo(right, top);
        }
        if (!isSolid(x + 1, y)) {
          ctx.moveTo(right, top);
          ctx.lineTo(right, bottom);
        }
        if (!isSolid(x, y + 1)) {
          ctx.moveTo(right, bottom);
          ctx.lineTo(left, bottom);
        }
        if (!isSolid(x - 1, y)) {
          ctx.moveTo(left, bottom);
          ctx.lineTo(left, top);
        }
      }
    }
    ctx.strokeStyle = 'rgba(120, 200, 255, 0.82)';
    ctx.lineWidth = 2;
    ctx.shadowColor = 'rgba(120, 200, 255, 0.45)';
    ctx.shadowBlur = 4;
    ctx.stroke();
    ctx.restore();
  }

  drawGamepadHintBar(ctx, bounds, contextLabel) {
    drawSharedGamepadHintBar(ctx, bounds, contextLabel, SHARED_EDITOR_GAMEPAD_HINTS);
  }

  getActiveGamepadMenuId() {
    return this.getGamepadMenuState().activeSubmenuId;
  }

  shouldDrawGamepadSubmenuOnLeft(width, height) {
    return this.getGamepadMenuState(width, height).drawSlideOut;
  }

  shouldDrawControllerOverlay(width, height) {
    return this.getGamepadMenuState(width, height).drawControllerOverlay;
  }

  getGamepadMenuState(width = this.getViewportSize().width, height = this.getViewportSize().height) {
    const viewportMode = this.resolveLevelViewportMode(width, height);
    return resolveGamepadMenuState({
      viewportWidth: width,
      viewportHeight: height,
      gamepadConnected: Boolean(this.game?.input?.isGamepadConnected?.()),
      isMobile: viewportMode.isMobileViewport,
      menuActive: this.controllerMenu.active,
      activeMenuId: this.controllerMenu.getActiveMenuId()
    });
  }

  drawGamepadSlideOutPanel(ctx, bounds) {
    const menuId = this.getActiveGamepadMenuId();
    const plan = buildGamepadSlideOutMenuPlan('level', {
      rootOpen: !menuId,
      activeRootId: menuId || this.getActivePanelTab(),
      focusedItemId: this.controllerMenu.getFocusedItem(menuId)?.id
    });
    const menu = this.controllerMenu.menus?.[menuId];
    const items = this.controllerMenu.getItems(menu);
    const plannedItems = menuId ? (plan.submenu?.items || []) : plan.rootEntries;
    const plannedFocusById = new Map(plannedItems.map((item) => [item.id, Boolean(item.focused)]));
    const focusedItemId = this.controllerMenu.getFocusedItem(menuId)?.id
      || plan.focus?.submenuItemId
      || plan.focus?.rootItemId
      || null;
    drawSharedPanel(ctx, bounds, { fill: UI_SUITE.colors.panel, border: UI_SUITE.colors.border });
    drawSharedGamepadSlideOutHeader(ctx, bounds, menu?.title || plan.submenu?.title || 'Menu', { hint: plan.headerHint });
    const rowH = SHARED_EDITOR_LEFT_MENU.buttonHeightMobile;
    const gap = SHARED_EDITOR_LEFT_MENU.buttonGap;
    const listBounds = {
      x: bounds.x + 8,
      y: bounds.y + 52,
      w: Math.max(1, bounds.w - 16),
      h: Math.max(1, bounds.h - 60)
    };
    this.drawerBounds = { ...bounds };
    this.drawer.open = true;
    this.panelScrollHitBounds = { ...listBounds };
    const visibleRows = Math.max(1, Math.floor((listBounds.h + gap) / (rowH + gap)));
    this.panelScrollMax[menuId] = Math.max(0, items.length - visibleRows);
    const start = this.controllerMenu.syncScrollToItem(
      menuId,
      focusedItemId,
      items,
      visibleRows,
      this.panelScroll[menuId] ?? this.controllerMenu.scroll?.[menuId] ?? 0
    );
    this.panelScroll[menuId] = start;
    items.slice(start, start + visibleRows).forEach((item, index) => {
      if (item.divider || item.separator) return;
      const y = listBounds.y + index * (rowH + gap);
      const buttonBounds = {
        x: listBounds.x,
        y,
        w: listBounds.w,
        h: rowH
      };
      const active = this.controllerMenu.isFocusedItem(menuId, item.id, index);
      const focused = active || Boolean(plannedFocusById.get(item.id));
      const color = drawSharedMenuButtonChrome(ctx, buttonBounds, { active, focused });
      drawSharedMenuButtonLabel(ctx, buttonBounds, item.label, { color, fontSize: 12, maxWidth: buttonBounds.w - 10 });
      this.addUIButton(buttonBounds, () => item.onSelect?.(this), item.label);
    });
    drawSharedPortraitScrollHints(ctx, listBounds, {
      scroll: start,
      scrollMax: this.panelScrollMax[menuId]
    });
  }

  drawEditorMarkers(ctx) {
    const { tileSize } = this.game.world;
    const { width, height } = this.getViewportSize();
    const visibleMinX = Math.max(0, Math.floor(this.camera.x / tileSize) - 1);
    const visibleMinY = Math.max(0, Math.floor(this.camera.y / tileSize) - 1);
    const visibleMaxX = Math.min(this.game.world.width - 1, Math.ceil((this.camera.x + width / this.zoom) / tileSize) + 1);
    const visibleMaxY = Math.min(this.game.world.height - 1, Math.ceil((this.camera.y + height / this.zoom) / tileSize) + 1);
    const isRectVisible = (x, y, w = 1, h = 1) => (
      x + w >= visibleMinX
      && x <= visibleMaxX
      && y + h >= visibleMinY
      && y <= visibleMaxY
    );
    if (this.game.world.elevatorPaths?.length) {
      ctx.save();
      ctx.strokeStyle = 'rgba(120,220,255,0.7)';
      ctx.lineWidth = 2;
      this.game.world.elevatorPaths.forEach((path) => {
        if (!isRectVisible(path.x, path.y)) return;
        const cx = path.x * tileSize + tileSize / 2;
        const cy = path.y * tileSize + tileSize / 2;
        ctx.beginPath();
        ctx.moveTo(cx - 6, cy);
        ctx.lineTo(cx + 6, cy);
        ctx.moveTo(cx, cy - 6);
        ctx.lineTo(cx, cy + 6);
        ctx.stroke();
      });
      ctx.restore();
    }
    if (this.game.world.elevators?.length) {
      ctx.save();
      ctx.strokeStyle = '#ffd36a';
      ctx.lineWidth = 2;
      this.game.world.elevators.forEach((platform) => {
        if (!isRectVisible(platform.x, platform.y, platform.w || 1, platform.h || 1)) return;
        const x = platform.x * tileSize + 6;
        const y = platform.y * tileSize + tileSize / 2 - 6;
        ctx.strokeRect(x, y, tileSize - 12, 12);
      });
      ctx.restore();
    }
    const zones = this.game.world.musicZones || [];
    const showMusicZones = this.getActivePanelTab() === 'music';
    if (showMusicZones && zones.length > 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(120, 200, 255, 0.18)';
      ctx.strokeStyle = 'rgba(120, 200, 255, 0.6)';
      ctx.lineWidth = 2;
      ctx.font = `12px ${UI_SUITE.font.family}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      zones.forEach((zone) => {
        const [x, y, w, h] = zone.rect;
        if (!isRectVisible(x, y, w, h)) return;
        const px = x * tileSize;
        const py = y * tileSize;
        const pw = w * tileSize;
        const ph = h * tileSize;
        ctx.fillRect(px, py, pw, ph);
        ctx.strokeRect(px, py, pw, ph);
        if (zone.track) {
          ctx.fillStyle = UI_SUITE.colors.text;
          ctx.fillText(this.getMusicTrackLabel(zone.track), px + 6, py + 6);
          ctx.fillStyle = 'rgba(120, 200, 255, 0.18)';
        }
      });
      ctx.restore();
    }

    const triggers = this.game.world.triggers || [];
    if (triggers.length > 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 180, 80, 0.14)';
      ctx.strokeStyle = 'rgba(255, 180, 80, 0.9)';
      ctx.lineWidth = 2;
      triggers.forEach((trigger, index) => {
        const [x, y, w, h] = trigger.rect;
        if (!isRectVisible(x, y, w, h)) return;
        const px = x * tileSize;
        const py = y * tileSize;
        const pw = w * tileSize;
        const ph = h * tileSize;
        ctx.fillRect(px, py, pw, ph);
        ctx.strokeRect(px, py, pw, ph);
        ctx.fillStyle = UI_SUITE.colors.text;
        ctx.font = `12px ${UI_SUITE.font.family}`;
        ctx.fillText(`Trigger ${index + 1}`, px + 6, py + 6);
        ctx.fillStyle = 'rgba(255, 180, 80, 0.14)';
      });
      ctx.restore();
    }
    if (this.triggerZoneStart && this.triggerZoneTarget) {
      const minX = Math.min(this.triggerZoneStart.x, this.triggerZoneTarget.x);
      const minY = Math.min(this.triggerZoneStart.y, this.triggerZoneTarget.y);
      const maxX = Math.max(this.triggerZoneStart.x, this.triggerZoneTarget.x);
      const maxY = Math.max(this.triggerZoneStart.y, this.triggerZoneTarget.y);
      ctx.save();
      ctx.strokeStyle = 'rgba(255,180,80,0.9)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(minX * tileSize, minY * tileSize, (maxX - minX + 1) * tileSize, (maxY - minY + 1) * tileSize);
      ctx.restore();
    }

    if (showMusicZones && this.musicDragStart && this.musicDragTarget) {
      const minX = Math.min(this.musicDragStart.x, this.musicDragTarget.x);
      const minY = Math.min(this.musicDragStart.y, this.musicDragTarget.y);
      const maxX = Math.max(this.musicDragStart.x, this.musicDragTarget.x);
      const maxY = Math.max(this.musicDragStart.y, this.musicDragTarget.y);
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(
        minX * tileSize,
        minY * tileSize,
        (maxX - minX + 1) * tileSize,
        (maxY - minY + 1) * tileSize
      );
      ctx.restore();
    }

    const selectedDecal = this.getSelectedDecal();
    if (selectedDecal) {
      const x = Number.isFinite(selectedDecal.x) ? selectedDecal.x : 0;
      const y = Number.isFinite(selectedDecal.y) ? selectedDecal.y : 0;
      const w = Math.max(1, Number.isFinite(selectedDecal.w) ? selectedDecal.w : tileSize);
      const h = Math.max(1, Number.isFinite(selectedDecal.h) ? selectedDecal.h : tileSize);
      const rotation = Number.isFinite(selectedDecal.rotation) ? selectedDecal.rotation : 0;
      ctx.save();
      ctx.strokeStyle = this.getActivePanelTab() === 'graphics' ? 'rgba(255, 220, 120, 0.95)' : 'rgba(255,255,255,0.7)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 4]);
      if (Math.abs(rotation) > 0.001) {
        ctx.translate(x + w * 0.5, y + h * 0.5);
        ctx.rotate(rotation * (Math.PI / 180));
        ctx.strokeRect(-w * 0.5, -h * 0.5, w, h);
      } else {
        ctx.strokeRect(x, y, w, h);
      }
      ctx.restore();
      if (this.getActivePanelTab() === 'graphics') {
        const handleMeta = this.getSelectedDecalTransformHandles();
        if (handleMeta) {
          const handleRadius = 7 / this.zoom;
          ctx.save();
          ctx.fillStyle = 'rgba(255, 220, 120, 0.95)';
          ctx.strokeStyle = 'rgba(35, 20, 10, 0.9)';
          ctx.lineWidth = 1 / this.zoom;
          handleMeta.handles.forEach((handle) => {
            ctx.beginPath();
            ctx.rect(handle.x - handleRadius, handle.y - handleRadius, handleRadius * 2, handleRadius * 2);
            ctx.fill();
            ctx.stroke();
          });
          ctx.beginPath();
          const top = handleMeta.handles.find((entry) => entry.key === 'n');
          if (top) {
            ctx.moveTo(top.x, top.y);
            ctx.lineTo(handleMeta.rotateOrb.x, handleMeta.rotateOrb.y);
            ctx.stroke();
          }
          ctx.fillStyle = 'rgba(110, 220, 255, 0.95)';
          ctx.beginPath();
          ctx.arc(handleMeta.rotateOrb.x, handleMeta.rotateOrb.y, handleRadius * 1.05, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }
    }
    for (let y = visibleMinY; y <= visibleMaxY; y += 1) {
      for (let x = visibleMinX; x <= visibleMaxX; x += 1) {
        const tile = this.game.world.getTile(x, y);
        const cx = x * tileSize + tileSize / 2;
        const cy = y * tileSize + tileSize / 2;
        if (tile === 'S') {
          ctx.strokeStyle = '#6cf';
          ctx.strokeRect(cx - 8, cy - 16, 16, 18);
        }
        if (tile === '$') {
          ctx.strokeStyle = '#9f6';
          ctx.beginPath();
          ctx.arc(cx, cy - 6, 10, 0, Math.PI * 2);
          ctx.stroke();
        }
        if (tile === 'O') {
          ctx.strokeStyle = '#ffb84d';
          ctx.beginPath();
          ctx.arc(cx, cy - 4, 12, 0, Math.PI * 2);
          ctx.stroke();
        }
        if (tile === 'a') {
          ctx.strokeStyle = '#6cf';
          ctx.beginPath();
          ctx.arc(cx, cy, 8, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(cx, cy - 6);
          ctx.lineTo(cx, cy + 6);
          ctx.stroke();
        }
        if (['g', 'p', 'm', 'r', 'i'].includes(tile)) {
          ctx.fillStyle = '#fff';
          ctx.font = '12px Courier New';
          ctx.textAlign = 'center';
          ctx.fillText(tile.toUpperCase(), cx, cy + 4);
        }
        if (tile === 'Z') {
          ctx.fillStyle = '#fff';
          ctx.font = '12px Courier New';
          ctx.textAlign = 'center';
          ctx.fillText('H', cx, cy + 4);
        }
      }
    }

    const { byId: enemyTypesById, bossIds } = getEnemyTypeLookup();
    this.game.world.enemies.forEach((enemy) => {
      if (enemy.x < visibleMinX - 1 || enemy.x > visibleMaxX + 1 || enemy.y < visibleMinY - 1 || enemy.y > visibleMaxY + 1) return;
      const cx = enemy.x * tileSize + tileSize / 2;
      const cy = enemy.y * tileSize + tileSize / 2;
      const marker = enemyTypesById.get(enemy.type);
      const isBoss = bossIds.has(enemy.type);
      const color = isBoss ? '#ffb3d6' : '#f66';
      ctx.save();
      ctx.strokeStyle = color;
      ctx.strokeRect(cx - 10, cy - 10, 20, 20);
      ctx.fillStyle = color;
      ctx.font = '10px Courier New';
      ctx.textAlign = 'center';
      ctx.fillText(marker?.glyph || 'EN', cx, cy + 4);
      ctx.restore();
    });

    const spawn = this.game.world.spawn;
    if (spawn && spawn.x >= visibleMinX - 1 && spawn.x <= visibleMaxX + 1 && spawn.y >= visibleMinY - 1 && spawn.y <= visibleMaxY + 1) {
      ctx.save();
      ctx.strokeStyle = '#ff6';
      ctx.lineWidth = 2;
      ctx.strokeRect(spawn.x * tileSize + 6, spawn.y * tileSize + 6, tileSize - 12, tileSize - 12);
      ctx.beginPath();
      ctx.moveTo(spawn.x * tileSize + tileSize / 2, spawn.y * tileSize + 6);
      ctx.lineTo(spawn.x * tileSize + tileSize / 2, spawn.y * tileSize + tileSize - 6);
      ctx.stroke();
      ctx.restore();
    }
  }

  drawGrid(ctx) {
    const tileSize = this.game.world.tileSize;
    const worldWidth = this.game.world.width;
    const worldHeight = this.game.world.height;
    const { width, height } = this.getViewportSize();
    const viewLeft = Math.max(0, Math.floor(this.camera.x / tileSize));
    const viewRight = Math.min(worldWidth, Math.ceil((this.camera.x + width / this.zoom) / tileSize));
    const viewTop = Math.max(0, Math.floor(this.camera.y / tileSize));
    const viewBottom = Math.min(worldHeight, Math.ceil((this.camera.y + height / this.zoom) / tileSize));
    ctx.save();
    const glow = this.dragging || this.radialMenu.active;
    const baseStroke = glow ? 'rgba(120,200,255,0.2)' : 'rgba(255,255,255,0.08)';
    const majorStroke = glow ? 'rgba(120,200,255,0.36)' : 'rgba(255,255,255,0.2)';
    const dottedStroke = glow ? 'rgba(120,200,255,0.28)' : 'rgba(255,255,255,0.14)';
    if (glow) {
      ctx.shadowColor = 'rgba(120,200,255,0.35)';
      ctx.shadowBlur = 8;
    }
    const spawn = this.game.world.spawn;
    const gridAnchorX = Number.isFinite(spawn?.x) ? spawn.x + 1 : 0;
    const gridAnchorY = Number.isFinite(spawn?.y) ? spawn.y : 0;
    const majorAnchorX = gridAnchorX + EDITOR_DOTTED_GRID_HORIZONTAL_INTERVAL;
    const majorAnchorY = gridAnchorY + EDITOR_DOTTED_GRID_VERTICAL_INTERVAL;
    const isAlignedToAnchor = (value, anchor, interval) => ((value - anchor) % interval + interval) % interval === 0;

    ctx.strokeStyle = baseStroke;
    ctx.lineWidth = glow ? 1.4 : 1;
    ctx.beginPath();
    for (let x = viewLeft; x <= viewRight; x += 1) {
      if (isAlignedToAnchor(x, majorAnchorX, EDITOR_MAJOR_GRID_HORIZONTAL_INTERVAL)) continue;
      ctx.moveTo(x * tileSize, viewTop * tileSize);
      ctx.lineTo(x * tileSize, viewBottom * tileSize);
    }
    for (let y = viewTop; y <= viewBottom; y += 1) {
      if (isAlignedToAnchor(y, majorAnchorY, EDITOR_MAJOR_GRID_VERTICAL_INTERVAL)) continue;
      ctx.moveTo(viewLeft * tileSize, y * tileSize);
      ctx.lineTo(viewRight * tileSize, y * tileSize);
    }
    ctx.stroke();

    ctx.strokeStyle = majorStroke;
    ctx.lineWidth = glow ? 2 : 1.6;
    ctx.beginPath();
    for (let x = viewLeft; x <= viewRight; x += 1) {
      if (!isAlignedToAnchor(x, majorAnchorX, EDITOR_MAJOR_GRID_HORIZONTAL_INTERVAL)) continue;
      ctx.moveTo(x * tileSize, viewTop * tileSize);
      ctx.lineTo(x * tileSize, viewBottom * tileSize);
    }
    for (let y = viewTop; y <= viewBottom; y += 1) {
      if (!isAlignedToAnchor(y, majorAnchorY, EDITOR_MAJOR_GRID_VERTICAL_INTERVAL)) continue;
      ctx.moveTo(viewLeft * tileSize, y * tileSize);
      ctx.lineTo(viewRight * tileSize, y * tileSize);
    }
    ctx.stroke();

    ctx.setLineDash([2, 6]);
    ctx.strokeStyle = dottedStroke;
    ctx.lineWidth = glow ? 1.6 : 1;
    ctx.beginPath();
    for (let x = viewLeft; x <= viewRight; x += 1) {
      const isMajorLine = isAlignedToAnchor(x, majorAnchorX, EDITOR_MAJOR_GRID_HORIZONTAL_INTERVAL);
      if (isMajorLine || !isAlignedToAnchor(x, gridAnchorX, EDITOR_DOTTED_GRID_HORIZONTAL_INTERVAL)) continue;
      ctx.moveTo(x * tileSize, viewTop * tileSize);
      ctx.lineTo(x * tileSize, viewBottom * tileSize);
    }
    for (let y = viewTop; y <= viewBottom; y += 1) {
      const isMajorLine = isAlignedToAnchor(y, majorAnchorY, EDITOR_MAJOR_GRID_VERTICAL_INTERVAL);
      if (isMajorLine || !isAlignedToAnchor(y, gridAnchorY, EDITOR_DOTTED_GRID_VERTICAL_INTERVAL)) continue;
      ctx.moveTo(viewLeft * tileSize, y * tileSize);
      ctx.lineTo(viewRight * tileSize, y * tileSize);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  drawCursor(ctx) {
    if (!this.hoverTile) return;
    const tileSize = this.game.world.tileSize;
    const getTilePreviewChar = (tile) => (tile?.id === 'hidden-path' ? 'H' : tile?.char);
    const drawHighlight = (tileX, tileY, color) => {
      if (!this.isInBounds(tileX, tileY)) return;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.shadowColor = color;
      ctx.shadowBlur = 8;
      ctx.strokeRect(tileX * tileSize, tileY * tileSize, tileSize, tileSize);
      ctx.restore();
    };

    if (this.dragMode === 'move' && this.moveSelection && this.moveTarget) {
      drawHighlight(this.moveSelection.origin.x, this.moveSelection.origin.y, '#f66');
      drawHighlight(this.moveTarget.x, this.moveTarget.y, '#6f6');
      return;
    }

    const drawGhostTiles = (tiles, color) => {
      ctx.save();
      ctx.fillStyle = color;
      tiles.forEach((tile) => {
        if (!this.isInBounds(tile.x, tile.y)) return;
        ctx.fillRect(tile.x * tileSize, tile.y * tileSize, tileSize, tileSize);
      });
      ctx.restore();
    };

    if (this.mode === 'shape' || this.mode === 'prefab') {
      const previewStart = this.dragStart || { x: this.hoverTile.x, y: this.hoverTile.y };
      const previewEnd = this.dragTarget || { x: this.hoverTile.x, y: this.hoverTile.y };
      const previewTiles = this.mode === 'shape'
        ? this.buildShapeTiles(previewStart, previewEnd, this.tileType.char || '.')
        : this.buildPrefabTiles(previewStart, previewEnd);
      const prefabPreviewTiles = Array.isArray(previewTiles)
        ? previewTiles
        : [
          ...previewTiles.tiles,
          ...previewTiles.elevatorPaths.map((tile) => ({ ...tile, char: '.' })),
          ...previewTiles.elevators.map((tile) => ({ ...tile, char: '.' }))
        ];
      const previewColor = this.mode === 'shape'
        ? 'rgba(100,200,255,0.2)'
        : 'rgba(190,170,255,0.2)';
      drawGhostTiles(prefabPreviewTiles, previewColor);
    }

    const ghostX = this.hoverTile.x * tileSize;
    const ghostY = this.hoverTile.y * tileSize;
    ctx.save();
    if (this.mode === 'tile' && this.tileTool === 'erase') {
      ctx.fillStyle = 'rgba(255,80,80,0.25)';
      ctx.fillRect(ghostX, ghostY, tileSize, tileSize);
    } else if (this.mode === 'enemy') {
      ctx.fillStyle = 'rgba(255,120,120,0.18)';
      ctx.fillRect(ghostX, ghostY, tileSize, tileSize);
      ctx.fillStyle = 'rgba(255,180,180,0.85)';
      ctx.font = '10px Courier New';
      ctx.textAlign = 'center';
      ctx.fillText(this.enemyType?.glyph || 'EN', ghostX + tileSize / 2, ghostY + tileSize / 2 + 4);
    } else if (this.mode === 'tile') {
      ctx.fillStyle = 'rgba(140,200,255,0.2)';
      ctx.fillRect(ghostX, ghostY, tileSize, tileSize);
      if (this.tileType.special === 'elevator-path') {
        ctx.strokeStyle = 'rgba(180,240,255,0.9)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ghostX + tileSize / 2 - 6, ghostY + tileSize / 2);
        ctx.lineTo(ghostX + tileSize / 2 + 6, ghostY + tileSize / 2);
        ctx.moveTo(ghostX + tileSize / 2, ghostY + tileSize / 2 - 6);
        ctx.lineTo(ghostX + tileSize / 2, ghostY + tileSize / 2 + 6);
        ctx.stroke();
      } else if (this.tileType.special === 'elevator-platform') {
        ctx.strokeStyle = 'rgba(255,220,140,0.9)';
        ctx.lineWidth = 2;
        ctx.strokeRect(ghostX + 6, ghostY + tileSize / 2 - 6, tileSize - 12, 12);
      } else if (this.tileType.char) {
        const previewChar = getTilePreviewChar(this.tileType);
        ctx.fillStyle = 'rgba(220,240,255,0.8)';
        ctx.font = '12px Courier New';
        ctx.textAlign = 'center';
        ctx.fillText(previewChar.toUpperCase(), ghostX + tileSize / 2, ghostY + tileSize / 2 + 4);
      }
    }
    ctx.restore();

    const color = this.mode === 'tile' && this.tileTool === 'erase'
      ? '#ff6b6b'
      : this.mode === 'enemy'
        ? '#ff9a9a'
        : this.mode === 'prefab'
          ? '#bba8ff'
          : this.mode === 'shape'
            ? '#7fd9ff'
            : '#ffffff';
    drawHighlight(this.hoverTile.x, this.hoverTile.y, color);
  }

  drawHUD(ctx, width, height) {
    const tileSize = this.game.world.tileSize;
    const tileToolButtons = [
      { id: 'paint', label: 'Paint', tooltip: 'Paint tiles. (Q)' },
      { id: 'erase', label: 'Erase', tooltip: 'Erase tiles. (E)' },
      { id: 'move', label: 'Move', tooltip: 'Move items or pan. (M)' }
    ];
    let infoPanelBottom = 12;
    ctx.save();
    ctx.font = `13px ${UI_SUITE.font.family}`;
    ctx.textAlign = 'left';
    this.uiButtons = [];
    this.desktopDropdownRegions = [];
    this.pixelPaletteBounds = [];
    this.pixelGridBounds = null;
    this.pixelFrameBounds = null;
    this.midiGridBounds = null;
    this.midiNoteBounds = [];
    this.midiInstrumentScrollBounds = null;
    let hoverTooltip = '';
    const pointer = this.lastPointer;
    this.randomLevelSlider.bounds.width = null;
    this.randomLevelSlider.bounds.height = null;

    const isHovered = (x, y, w, h) => (
      pointer && pointer.x >= x && pointer.x <= x + w && pointer.y >= y && pointer.y <= y + h
    );

    const drawTilePreview = (x, y, size, tile) => {
      const char = tile?.id === 'hidden-path' ? 'H' : tile?.char;
      const binding=this.game.world.getTilePropertiesByChar?.(char)?.model;
      if(binding?.ref){const image=modelSprites.snapshot(binding,this.game.worldTime||0,{width:size,height:size});if(image){ctx.drawImage(image,x,y,size,size);return;}}
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.strokeRect(x, y, size, size);
      ctx.fillStyle = 'rgba(255,255,255,0.15)';
      ctx.fillRect(x, y, size, size);
      const centerX = x + size / 2;
      const centerY = y + size / 2;
      if (tile?.special === 'spawn') {
        ctx.strokeStyle = '#ff6';
        ctx.strokeRect(x + 4, y + 4, size - 8, size - 8);
        ctx.beginPath();
        ctx.moveTo(centerX, y + 4);
        ctx.lineTo(centerX, y + size - 4);
        ctx.stroke();
      } else if (tile?.special === 'elevator-path') {
        ctx.strokeStyle = 'rgba(140,220,255,0.9)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(centerX - size * 0.25, centerY);
        ctx.lineTo(centerX + size * 0.25, centerY);
        ctx.moveTo(centerX, centerY - size * 0.25);
        ctx.lineTo(centerX, centerY + size * 0.25);
        ctx.stroke();
      } else if (tile?.special === 'elevator-platform') {
        ctx.strokeStyle = 'rgba(255,220,140,0.9)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 4, centerY - size * 0.15, size - 8, size * 0.3);
      } else if (char === '#') {
        ctx.fillStyle = '#3a3a3a';
        ctx.fillRect(x + 2, y + 2, size - 4, size - 4);
      } else if (char === '^') {
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.moveTo(x + 2, y + size - 2);
        ctx.lineTo(x + size - 2, y + size - 2);
        ctx.lineTo(x + size - 2, y + 2);
        ctx.closePath();
        ctx.fill();
      } else if (char === 'v') {
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.moveTo(x + 2, y + 2);
        ctx.lineTo(x + 2, y + size - 2);
        ctx.lineTo(x + size - 2, y + size - 2);
        ctx.closePath();
        ctx.fill();
      } else if (char === '=' || char === 's') {
        ctx.strokeStyle = '#fff';
        ctx.beginPath();
        ctx.moveTo(x + 3, centerY);
        ctx.lineTo(x + size - 3, centerY);
        ctx.stroke();
      } else if (char === 'e') {
        ctx.strokeStyle = '#fff';
        ctx.beginPath();
        ctx.moveTo(centerX, y + 4);
        ctx.lineTo(centerX, y + size - 4);
        ctx.stroke();
      } else if (char === '~' || char === 'A' || char === 'L') {
        ctx.fillStyle = char === '~' ? '#3b9fe0' : char === 'A' ? '#36c777' : '#f25a42';
        ctx.fillRect(x + 2, y + size / 2, size - 4, size / 2 - 2);
      } else if (char === '*' || char === '!') {
        ctx.strokeStyle = char === '!' ? '#c98bff' : '#fff';
        ctx.beginPath();
        ctx.moveTo(x + 4, y + size - 4);
        ctx.lineTo(centerX, y + size / 2);
        ctx.lineTo(x + size - 4, y + size - 4);
        ctx.stroke();
      } else if (char === 'I') {
        ctx.fillStyle = '#8fd6ff';
        ctx.fillRect(x + 2, y + 2, size - 4, size - 4);
      } else if (char === 'E') {
        ctx.fillStyle = '#d6b06d';
        ctx.fillRect(x + 2, y + 2, size - 4, size - 4);
        ctx.strokeStyle = '#b58b4a';
        ctx.strokeRect(x + 4, y + 4, size - 8, size - 8);
      } else if (char === 'Q') {
        ctx.fillStyle = '#6b2bbd';
        ctx.fillRect(x + 2, y + 2, size - 4, size - 4);
        ctx.strokeStyle = '#4c1f8a';
        ctx.strokeRect(x + 4, y + 4, size - 8, size - 8);
      } else if (char === 'J' || char === 'G' || char === 'V') {
        ctx.fillStyle = char === 'J' ? '#4fb7ff' : char === 'G' ? '#4bd47e' : '#b35cff';
        ctx.fillRect(x + 2, y + 2, size - 4, size - 4);
        ctx.strokeStyle = 'rgba(255,255,255,0.6)';
        ctx.beginPath();
        ctx.moveTo(x + 4, y + size - 6);
        ctx.lineTo(x + size - 6, y + 4);
        ctx.stroke();
      } else if (char === 'N') {
        ctx.fillStyle = '#e4f4ff';
        ctx.fillRect(x + 2, y + 2, size - 4, size - 4);
        ctx.strokeStyle = '#9ad9ff';
        ctx.beginPath();
        ctx.moveTo(x + 4, y + size - 6);
        ctx.lineTo(x + size - 6, y + 4);
        ctx.stroke();
      } else if (char === 'P') {
        ctx.fillStyle = '#8c92a8';
        ctx.fillRect(x + 2, y + 2, size - 4, size - 4);
        ctx.strokeStyle = '#5e6270';
        ctx.strokeRect(x + 4, y + 4, size - 8, size - 8);
      } else if (char === '<' || char === '>') {
        ctx.strokeStyle = '#fff';
        ctx.beginPath();
        if (char === '<') {
          ctx.moveTo(x + size - 4, centerY);
          ctx.lineTo(x + 4, centerY);
          ctx.lineTo(x + 8, centerY - 4);
          ctx.moveTo(x + 4, centerY);
          ctx.lineTo(x + 8, centerY + 4);
        } else {
          ctx.moveTo(x + 4, centerY);
          ctx.lineTo(x + size - 4, centerY);
          ctx.lineTo(x + size - 8, centerY - 4);
          ctx.moveTo(x + size - 4, centerY);
          ctx.lineTo(x + size - 8, centerY + 4);
        }
        ctx.stroke();
      } else if (char === 'D') {
        ctx.strokeStyle = '#fff';
        ctx.strokeRect(x + 4, y + 4, size - 8, size - 8);
        ctx.beginPath();
        ctx.moveTo(centerX, y + 5);
        ctx.lineTo(centerX, y + size - 5);
        ctx.stroke();
      } else if (char === 'a') {
        ctx.strokeStyle = '#6cf';
        ctx.beginPath();
        ctx.arc(centerX, centerY, size * 0.25, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(centerX, centerY - size * 0.18);
        ctx.lineTo(centerX, centerY + size * 0.18);
        ctx.stroke();
      } else if (char === 'i') {
        ctx.fillStyle = 'rgba(90, 190, 255, 0.85)';
        ctx.beginPath();
        ctx.arc(centerX, centerY, size * 0.28, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.beginPath();
        ctx.arc(centerX, centerY, size * 0.32, 0, Math.PI * 2);
        ctx.stroke();
      } else if (char) {
        ctx.fillStyle = UI_SUITE.colors.text;
        ctx.font = `10px ${UI_SUITE.font.family}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(char.toUpperCase(), centerX, centerY + 1);
      }
      ctx.restore();
    };

    const drawPrefabPreview = (x, y, size, prefab) => {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.strokeRect(x, y, size, size);
      ctx.fillStyle = 'rgba(180,180,255,0.12)';
      ctx.fillRect(x, y, size, size);
      ctx.fillStyle = UI_SUITE.colors.text;
      ctx.font = `10px ${UI_SUITE.font.family}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(prefab?.short || prefab?.label?.slice(0, 2) || 'PR', x + size / 2, y + size / 2);
      ctx.restore();
    };

    const drawEnemyPreview = (x, y, size, enemy) => {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 120, 120, 0.18)';
      ctx.fillRect(x, y, size, size);
      ctx.strokeStyle = 'rgba(255, 140, 140, 0.8)';
      ctx.strokeRect(x + 1, y + 1, size - 2, size - 2);
      ctx.fillStyle = '#ffbfbf';
      ctx.font = `10px ${UI_SUITE.font.family}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(enemy?.glyph || 'EN', x + size / 2, y + size / 2 + 1);
      ctx.restore();
    };

    const drawButton = (x, y, w, h, label, active, onClick, tooltip = '', preview = null, focused = false, disabled = false, metadata = {}) => {
      const bounds = normalizeSharedControlBounds({ x, y, w, h });
      x = bounds.x;
      y = bounds.y;
      w = bounds.w;
      h = bounds.h;
      const textColor = drawSharedMenuButtonChrome(ctx, bounds, { active, subtle: Boolean(disabled) });
      if (focused) {
        drawSharedFocusRing(ctx, bounds);
      }
      ctx.save();
      const fontSize = Math.max(10, Math.min(12, Math.round(h * 0.3)));
      ctx.font = `${fontSize}px ${UI_SUITE.font.family}`;
      ctx.textBaseline = 'middle';
      const previewSize = preview ? Math.min(22, h - 8) : 0;
      const previewX = x + 8;
      const previewY = y + (h - previewSize) / 2;
      if (preview?.type === 'tile') {
        drawTilePreview(previewX, previewY, previewSize, preview.tile);
      } else if (preview?.type === 'prefab') {
        drawPrefabPreview(previewX, previewY, previewSize, preview.prefab);
      } else if (preview?.type === 'enemy') {
        drawEnemyPreview(previewX, previewY, previewSize, preview.enemy);
      }
      const textX = preview ? (x + previewSize + 14) : (x + w / 2);
      const textAlign = preview ? 'left' : 'center';
      drawSharedMenuButtonLabel(ctx, bounds, label, {
        fontSize,
        color: disabled ? UI_SUITE.colors.muted : textColor,
        align: textAlign,
        x: textX,
        y: y + h / 2,
        maxWidth: preview ? Math.max(0, w - previewSize - 18) : Math.max(0, w - 12)
      });
      ctx.restore();
      if (!disabled) this.addUIButton(bounds, onClick, tooltip, metadata);
      if (tooltip && this.activeViewportMode === 'desktop' && isHovered(x, y, w, h)) {
        hoverTooltip = tooltip;
      }
    };

    const drawSlider = (x, y, w, label, value, min, max, kind, active = false) => {
      const clampedValue = clamp(value, min, max);
      const t = max === min ? 0 : (clampedValue - min) / (max - min);
      const h = 10;
      const knobX = x + t * w;
      ctx.save();
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = active ? 'rgba(18,60,90,0.8)' : 'rgba(0,0,0,0.6)';
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = active ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.4)';
      ctx.strokeRect(x, y, w, h);
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(knobX, y + h / 2, h * 0.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = UI_SUITE.editorPanel.text;
      ctx.font = UI_SUITE.editorPanel.bodyFont;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText(`${label}: ${Math.round(clampedValue)}`, x, y - 4);
      ctx.restore();
      this.randomLevelSlider.bounds[kind] = { x, y: y - 16, w, h: h + 26, min, max };
    };

    const wrapText = (text, maxWidth) => {
      const words = text.split(' ');
      const lines = [];
      let line = '';
      words.forEach((word) => {
        const testLine = line ? `${line} ${word}` : word;
        if (ctx.measureText(testLine).width > maxWidth && line) {
          lines.push(line);
          line = word;
        } else {
          line = testLine;
        }
      });
      if (line) lines.push(line);
      return lines;
    };

    const controlMargin = 18;
    let joystickRadius = 0;
    let knobRadius = 0;
    let joystickCenter = { x: 0, y: 0 };
    let sliderX = 0;
    let sliderWidth = 0;
    const sliderHeight = 10;
    let sliderY = height;
    const viewportMode = this.resolveLevelViewportMode(width, height);
    this.activeModeContract = viewportMode.modeContract;
    this.activeSpecModeContract = viewportMode.specModeContract;
    this.activeViewportMode = viewportMode.mode;
    const portraitLayout = viewportMode.isMobilePortrait
      ? this.getPortraitLayout(width, height)
      : null;

    if (portraitLayout) {
      const railLayout = getSharedPortraitActionRailLayout(portraitLayout.middleRail);
      joystickRadius = railLayout.thumbstickRadius;
      knobRadius = railLayout.knobRadius;
      joystickCenter = railLayout.thumbstickCenter;
      this.panJoystick.center = joystickCenter;
      this.panJoystick.radius = joystickRadius;
      this.panJoystick.knobRadius = knobRadius;
      this.updatePortraitZoomBounds(portraitLayout);
      sliderX = this.zoomSlider.bounds.x;
      sliderY = this.zoomSlider.bounds.y + 14;
      sliderWidth = this.zoomSlider.bounds.w;
    } else if (viewportMode.isMobileViewport) {
      const joystickLayout = getSharedThumbstickLayout(width, height, { controlMargin });
      joystickRadius = joystickLayout.radius;
      knobRadius = joystickLayout.knobRadius;
      joystickCenter = joystickLayout.center;
      this.panJoystick.center = joystickCenter;
      this.panJoystick.radius = joystickRadius;
      this.panJoystick.knobRadius = knobRadius;

      const { railBounds, hitBounds } = getSharedMobileZoomSliderLayout({
        width,
        height,
        joystickCenterX: joystickCenter.x,
        joystickRadius,
        controlMargin,
        sliderHeight
      });
      sliderX = railBounds.x;
      sliderY = railBounds.y;
      sliderWidth = railBounds.w;
      this.zoomSlider.bounds = hitBounds;
      this.zoomSlider.playZoomBounds = { x: 0, y: 0, w: 0, h: 0 };
    } else {
      this.resetMobilePanZoomControls();
    }

    if (viewportMode.isMobileViewport) {
      this.desktopDropdown = resolveDesktopDropdownState({ isDesktop: false });
      const gamepadMenuState = !portraitLayout ? this.getGamepadMenuState(width, height) : null;
      const gamepadSubmenuOnLeft = Boolean(gamepadMenuState?.drawSlideOut);
      const drawerOpenForLayout = Boolean(this.drawer.open && (portraitLayout || !gamepadSubmenuOnLeft));
      const landscapeLayout = portraitLayout ? null : buildLandscapeTouchEditorShellPlan('level', {
        viewportWidth: width,
        viewportHeight: height,
        bottomRailHeight: LEVEL_LANDSCAPE_BOTTOM_RAIL_HEIGHT,
        reserveRightRail: !gamepadSubmenuOnLeft,
        capRightRailToLeftRailHeight: true,
        placeZoomBelowRightRail: true
      });
      const canRenderLandscapeRootRail = !portraitLayout
        && canRenderEditorPlanSurface(landscapeLayout, 'left-rail');
      const canRenderLandscapeBottomRail = !portraitLayout
        && canRenderEditorPlanSurface(landscapeLayout, 'bottom-tool-rail');
      const canRenderLandscapeRightSubmenu = !portraitLayout
        && canRenderEditorPlanSurface(landscapeLayout, 'right-drawer')
        && canRenderEditorPlanSurface(landscapeLayout, 'landscape-right-submenu');
      const canRenderLandscapeRootDrawer = !portraitLayout
        && canRenderEditorPlanSurface(landscapeLayout, 'left-overlay-drawer');
      const landscapeRootMenuSurface = canRenderLandscapeRootRail
        ? (landscapeLayout?.surfaces.compactCommandRail ?? landscapeLayout?.surfaces.rootMenu)
        : null;
      const landscapeSubmenuSurface = canRenderLandscapeRightSubmenu
        ? landscapeLayout?.surfaces.submenu
        : null;
      const landscapeRootDrawerSurface = canRenderLandscapeRootDrawer
        ? (landscapeLayout?.surfaces.rootDrawer ?? landscapeLayout?.surfaces.overlayDrawer)
        : null;
      const landscapeActiveDrawerSurface = this.drawer.rootOpen
        ? landscapeRootDrawerSurface
        : (landscapeSubmenuSurface ?? landscapeRootDrawerSurface);
      const landscapeWorkSurface = landscapeLayout?.surfaces.workSurface;
      const landscapeToolOptionsSurface = canRenderLandscapeBottomRail
        ? landscapeLayout?.surfaces.toolOptions
        : null;
      const landscapeZoomSurface = !portraitLayout && landscapeLayout?.surfaces.zoom
        ? landscapeLayout.surfaces.zoom
        : landscapeToolOptionsSurface;
      if (!portraitLayout && landscapeToolOptionsSurface) {
        sliderX = landscapeZoomSurface.x + 16;
        sliderWidth = Math.max(80, landscapeZoomSurface.w - 32);
        sliderY = landscapeZoomSurface.y + Math.max(0, Math.floor((landscapeZoomSurface.h - sliderHeight) / 2));
        this.zoomSlider.bounds = { x: sliderX, y: sliderY - 14, w: sliderWidth, h: sliderHeight + 28 };
      } else if (!portraitLayout) {
        this.zoomSlider.bounds = { x: 0, y: 0, w: 0, h: 0 };
        this.zoomSlider.playZoomBounds = { x: 0, y: 0, w: 0, h: 0 };
        this.zoomSlider.active = false;
        this.zoomSlider.id = null;
      }
      const railWidth = portraitLayout ? portraitLayout.leftRail.w : (landscapeRootMenuSurface?.w || 0);
      let drawerWidth = drawerOpenForLayout
        ? (portraitLayout ? portraitLayout.rightRail.w : (landscapeActiveDrawerSurface?.w ?? getSharedMobileDrawerWidth(width, height, railWidth, { edgePadding: 0 })))
        : 0;
      const panelX = portraitLayout ? portraitLayout.leftRail.x : (landscapeRootMenuSurface?.x || 0);
      const panelY = portraitLayout ? portraitLayout.leftRail.y : (landscapeRootMenuSurface?.y || 0);
      const panelW = railWidth;
      const panelH = portraitLayout ? portraitLayout.leftRail.h : (landscapeRootMenuSurface?.h || 0);
      let drawerX = portraitLayout ? portraitLayout.rightRail.x : (landscapeActiveDrawerSurface?.x ?? panelX + panelW);
      let drawerY = portraitLayout ? portraitLayout.rightRail.y : (landscapeActiveDrawerSurface?.y ?? 0);
      let drawerH = portraitLayout ? portraitLayout.rightRail.h : (landscapeActiveDrawerSurface?.h ?? height);
      this.editorBounds = portraitLayout
        ? { ...portraitLayout.mainEditor }
        : { ...landscapeWorkSurface };
      this.rootPanelScrollBounds = portraitLayout
        ? null
        : { x: panelX, y: panelY, w: panelW, h: panelH };
      this.drawerBounds = drawerOpenForLayout
        ? { x: drawerX, y: drawerY, w: drawerWidth, h: drawerH }
        : { x: panelX, y: panelY, w: panelW, h: panelH };
      ctx.globalAlpha = 1;
      if (!portraitLayout) {
        drawSharedPanel(ctx, { x: panelX, y: panelY, w: panelW, h: panelH });
      }

      const handleAreaH = 0;

      const tabs = portraitLayout ? buildLevelPortraitMenuModel().rootTabs : buildLevelMobileLandscapeRootTabs();

      const activeTab = this.getActivePanelTab();
      const portraitRootId = ['toolbox', 'prefabs'].includes(activeTab)
        ? 'tools'
        : LEVEL_PORTRAIT_ASSET_TABS.includes(activeTab)
          ? 'assets'
          : LEVEL_PORTRAIT_SETTINGS_TABS.includes(activeTab)
            ? 'settings'
            : activeTab;
      if (portraitLayout && canRenderEditorSurface(viewportMode.mode, 'bottom-action-rail')) {
        const portraitActionById = {
          menu: {
            id: 'menu',
            label: '☰',
            onClick: () => {
              const opening = !this.drawer.open;
              if (opening) this.setPanelTab('file');
              this.drawer.open = opening;
            }
          },
          undo: { id: 'undo', label: '↶', tooltip: 'Undo', onClick: () => this.undo() },
          redo: { id: 'redo', label: '↷', tooltip: 'Redo', onClick: () => this.redo() },
          playtest: { id: 'playtest', label: '▶', tooltip: 'Start playtest from spawn', primary: true, onClick: () => this.startPlaytestFromCursor() }
        };
        const portraitActions = buildLevelPortraitMenuModel().bottomRailActions.map((id) => portraitActionById[id]).filter(Boolean);
        const railLayout = drawSharedPortraitActionRail(ctx, portraitLayout.middleRail, this.panJoystick, portraitActions, {
          drawButton: (bounds, action) => drawButton(
            bounds.x,
            bounds.y,
            bounds.w,
            bounds.h,
            action.label,
            false,
            action.onClick,
            action.tooltip || ''
          )
        });
        const zoomLabelY = Math.min(portraitLayout.middleRail.y + portraitLayout.middleRail.h - 14, railLayout.actionArea.y + railLayout.actionArea.h + 22);
        ctx.fillStyle = UI_SUITE.colors.muted;
        ctx.font = `12px ${UI_SUITE.font.family}`;
        ctx.fillText(`Zoom ${Math.round(this.zoom * 100)}%`, railLayout.actionArea.x, zoomLabelY);
      }

      if (portraitLayout && this.drawer.open) {
        drawSharedPortraitSheet(ctx, portraitLayout.menuSheet);
        drawSharedPortraitMultiRowTabStrip(ctx, { x: panelX, y: panelY, w: panelW, h: panelH }, tabs, {
          activeId: portraitRootId,
          focusedId: this.controllerMenu.getFocusedItem('root')?.id,
          minButtonWidth: 64,
          maxButtonWidth: 116,
          maxRows: 2,
          balanceLastRow: true,
          verticalAlign: 'bottom',
          padding: 6,
          drawButton: (bounds, tab, state) => {
            drawButton(
              bounds.x,
              bounds.y,
              bounds.w,
              bounds.h,
              tab.label,
              state.active,
              () => {
                const panel = tab.panel || tab.id;
                if (panel === 'undo') {
                  this.undo();
                } else if (panel === 'redo') {
                  this.redo();
                } else if (panel === 'exit-main') {
                  this.exitToMainMenu();
                } else {
                  this.setPanelTab(panel);
                  this.drawer.open = true;
                }
              },
              '',
              null,
              state.focused
            );
          }
        });
      } else if (gamepadSubmenuOnLeft) {
        this.drawGamepadSlideOutPanel(ctx, { x: panelX, y: panelY, w: panelW, h: panelH });
      } else if (!portraitLayout) {
        const quickAction = { id: 'playtest', label: '▶', onClick: () => this.startPlaytestFromCursor() };
        const railActions = buildCompactLandscapeCommandRailActions({
          menu: {
            id: 'menu',
            label: 'Menu',
            active: this.drawer.open && this.drawer.rootOpen,
            onClick: () => {
              const nextOpen = !(this.drawer.open && this.drawer.rootOpen);
              this.drawer.open = nextOpen;
              this.drawer.rootOpen = nextOpen;
            }
          },
          undo: { id: 'undo', label: 'Undo', onClick: () => this.undo() },
          redo: { id: 'redo', label: 'Redo', onClick: () => this.redo() },
          quick: quickAction
        });
        this.panelScrollMax.root = 0;
        this.panelScroll.root = 0;
        buildCompactLandscapeCommandRailButtonLayout({
          bounds: { x: panelX, y: panelY, w: panelW, h: panelH },
          actions: railActions,
          buttonHeight: SHARED_EDITOR_LEFT_MENU.buttonHeightMobile,
          buttonGap: SHARED_EDITOR_LEFT_MENU.buttonGap,
          paddingX: 6,
          paddingY: 8,
          maxButtonWidth: SHARED_EDITOR_LEFT_MENU.buttonWidthMobile
        }).forEach(({ action, bounds }) => {
          drawButton(
            bounds.x,
            bounds.y,
            bounds.w,
            bounds.h,
            action.displayLabel ?? action.label,
            Boolean(action.active),
            action.onClick,
            '',
            null,
            this.controllerMenu.isFocusedItem('root', action.id)
          );
        });
      }

      if (drawerOpenForLayout) {
        const panelPadding = 10;
        ctx.fillStyle = UI_SUITE.colors.panel;
        ctx.fillRect(drawerX, drawerY, drawerWidth, drawerH);
        ctx.strokeStyle = UI_SUITE.colors.border;
        ctx.strokeRect(drawerX, drawerY, drawerWidth, drawerH);
        let tabY = drawerY + 8;
        let contentX = drawerX + panelPadding;
        let contentW = drawerWidth - panelPadding * 2;
        let baseContentY = tabY;
        let contentY = baseContentY;
        const rootDrawerOpen = !portraitLayout && this.drawer.rootOpen;
        const landscapeSubmenuDrawer = rootDrawerOpen && landscapeSubmenuSurface
          ? { ...landscapeSubmenuSurface }
          : null;
        if (rootDrawerOpen) {
          const rootItems = buildLevelMobileLandscapeRootTabs();
          const grid = buildLandscapeRootDrawerGridLayout({
            bounds: {
              x: contentX,
              y: contentY,
              w: contentW,
              h: Math.max(1, drawerY + drawerH - contentY - 12)
            },
            itemCount: rootItems.length,
            padding: 0,
            gap: SHARED_EDITOR_LEFT_MENU.buttonGap,
            minColumns: 3,
            maxColumns: 4,
            wideWidth: 360,
            rowHeight: SHARED_EDITOR_LEFT_MENU.buttonHeightMobile,
            minRowHeight: SHARED_EDITOR_LEFT_MENU.buttonHeightMobile,
            maxRowHeight: SHARED_EDITOR_LEFT_MENU.buttonHeightMobile
          });
          this.panelScrollMax.root = 0;
          this.panelScroll.root = 0;
          this.panelScrollBounds = grid.listBounds;
          this.panelScrollHitBounds = grid.listBounds;
          ctx.save();
          ctx.beginPath();
          ctx.rect(grid.listBounds.x, grid.listBounds.y, grid.listBounds.w, grid.listBounds.h);
          ctx.clip();
          grid.items.forEach(({ index, bounds }) => {
            const entry = rootItems[index];
            const onPick = () => {
              if (entry.id === 'exit-main') {
                this.exitToMainMenu();
                return;
              }
              const panelTab = entry.panel || getLevelPanelTabForRootId(entry.id);
              this.setPanelTab(panelTab);
              this.drawer.open = true;
              this.drawer.rootOpen = true;
            };
            const panelTab = entry.panel || getLevelPanelTabForRootId(entry.id);
            drawButton(bounds.x, bounds.y, bounds.w, bounds.h, entry.label, activeTab === panelTab, onPick);
          });
          ctx.restore();
        }
        if (landscapeSubmenuDrawer) {
          drawerX = landscapeSubmenuDrawer.x;
          drawerY = landscapeSubmenuDrawer.y;
          drawerWidth = landscapeSubmenuDrawer.w;
          drawerH = landscapeSubmenuDrawer.h;
          ctx.fillStyle = UI_SUITE.colors.panel;
          ctx.fillRect(drawerX, drawerY, drawerWidth, drawerH);
          ctx.strokeStyle = UI_SUITE.colors.border;
          ctx.strokeRect(drawerX, drawerY, drawerWidth, drawerH);
          tabY = drawerY + 8;
          contentX = drawerX + panelPadding;
          contentW = drawerWidth - panelPadding * 2;
          baseContentY = tabY;
          contentY = baseContentY;
        }
        if (!rootDrawerOpen || landscapeSubmenuDrawer) {
        const portraitSubmenuTabs = portraitLayout && ['assets', 'tools', 'settings'].includes(portraitRootId)
          ? (portraitRootId === 'assets'
              ? buildLevelPortraitMenuModel().assetTabs
              : portraitRootId === 'tools'
                ? buildLevelPortraitMenuModel().toolTabs
                : buildLevelPortraitMenuModel().settingsTabs)
          : [];
        const portraitSubmenuChipH = UI_SUITE.spacing.tap;
        const portraitSubmenuChipGap = SHARED_EDITOR_LEFT_MENU.buttonGap;
        const portraitSubmenuColumns = Math.max(1, Math.min(3, portraitSubmenuTabs.length || 1));
        const portraitSubmenuRows = portraitSubmenuTabs.length
          ? Math.ceil(portraitSubmenuTabs.length / portraitSubmenuColumns)
          : 0;
        const portraitSubmenuH = portraitSubmenuRows
          ? portraitSubmenuRows * portraitSubmenuChipH + Math.max(0, portraitSubmenuRows - 1) * portraitSubmenuChipGap
          : 0;
        const portraitSubmenuTop = portraitSubmenuRows
          ? Math.max(contentY, drawerY + drawerH - 12 - portraitSubmenuH)
          : 0;
        const reservedBottom = 12 + (portraitSubmenuRows ? portraitSubmenuH + 8 : 0);
        const fileFooterReserved = 0;
        let contentHeight = Math.max(0, drawerY + drawerH - contentY - reservedBottom - fileFooterReserved);
        const isPreviewTab = activeTab === 'tiles'
          || activeTab === 'prefabs'
          || activeTab === 'powerups'
          || activeTab === 'npcs';
        const buttonHeight = activeTab === 'file'
          ? SHARED_EDITOR_LEFT_MENU.buttonHeightMobile
          : (isPreviewTab ? 60 : 52);
        const buttonGap = activeTab === 'file' ? SHARED_EDITOR_LEFT_MENU.buttonGap : 10;
        const contentPadding = 10;
        let items = [];
        let columns = 1;
        const spawnTile = DEFAULT_TILE_TYPES.find((tile) => tile.special === 'spawn');

        if (activeTab === 'file') {
          items = this.getLevelFileMenuItems({ includePlaytest: !portraitLayout })
            .map((entry) => ({ ...entry, active: false }));
          columns = 1;
        } else if (activeTab === 'level-settings') {
          items = [
            { id: 'level-radio', label: `Radio: ${this.game.world.radioEnabled !== false ? 'On' : 'Off'}`, onClick: () => {this.game.world.radioEnabled = this.game.world.radioEnabled === false;this.game.world.data.radioEnabled = this.game.world.radioEnabled;this.persistAutosave();} },
            { id: 'resize-level', label: 'Resize Level', active: false, tooltip: 'Resize level canvas', onClick: () => this.resizeLevelDocument() },
            { id: 'crop-level', label: 'Crop Level', active: false, tooltip: 'Crop level to placed content', onClick: () => this.cropLevelToContent() },
            ...(spawnTile
              ? [{
                id: 'spawn-point',
                label: 'Spawn Point',
                active: false,
                tooltip: 'Place the player spawn point',
                onClick: () => {
                  this.setTileType(spawnTile);
                  this.mode = 'tile';
                  this.tileTool = 'paint';
                }
              }]
              : []),
            {
              id: 'start-everything',
              label: `Start With Everything: ${this.startWithEverything ? 'On' : 'Off'}`,
              active: this.startWithEverything,
              tooltip: 'Toggle playtest loadout',
              onClick: () => {
                this.startWithEverything = !this.startWithEverything;
              }
            },
            { id: 'random-level', label: 'Random Level', active: false, tooltip: 'Create a random level layout', onClick: () => this.promptRandomLevel() },
            ...(!portraitLayout ? [{ id: 'midi', label: 'MIDI', active: false, tooltip: 'Open the level MIDI editor', onClick: () => this.setPanelTab('midi') }] : [])
          ];
          columns = portraitLayout ? 2 : 1;
        } else if (activeTab === 'tiles') {
          items = DEFAULT_TILE_TYPES.map((tile) => ({
            id: tile.id,
            label: tile.char ? `${tile.label} [${tile.char}]` : tile.label,
            active: this.tileType.id === tile.id,
            preview: { type: 'tile', tile },
            tooltip: `Tile: ${tile.label}`,
            onClick: () => {
              this.setTileType(tile);
            }
          }));
          columns = portraitLayout ? 2 : 1;
        } else if (activeTab === 'toolbox') {
          items = [
            ...tileToolButtons.map((tool) => ({
              id: `tile-${tool.id}`,
              label: `${tool.label.toUpperCase()} TOOL`,
              active: this.tileTool === tool.id && this.mode === 'tile',
              tooltip: tool.tooltip,
              onClick: () => {
                this.mode = 'tile';
                this.tileTool = tool.id;
              }
            })),
            ...SHAPE_TOOLS.map((shape) => ({
              id: shape.id,
              label: shape.label,
              active: this.mode === 'shape' && this.shapeTool.id === shape.id,
              tooltip: `Shape: ${shape.label}`,
              onClick: () => {
                this.setShapeTool(shape);
                this.mode = 'shape';
              }
            }))
          ];
          columns = portraitLayout ? 2 : 1;
        } else if (activeTab === 'triggers') {
          const triggers = this.ensureTriggers();
          items = [
            {
              id: 'trigger-draw',
              label: 'DRAW TRIGGER ZONE',
              active: this.mode === 'trigger',
              tooltip: 'Draw a rectangle trigger zone',
              onClick: () => {
                this.mode = 'trigger';
              }
            },
            ...triggers.map((trigger, index) => ({
              id: trigger.id,
              label: `TRIGGER ${index + 1}`,
              active: this.selectedTriggerId === trigger.id,
              tooltip: trigger.condition,
              onClick: () => {
                this.selectedTriggerId = trigger.id;
                this.triggerEditorOpen = true;
                this.triggerEditorView = 'main';
                this.triggerActionDraft = null;
                this.triggerEditingActionId = null;
                this.mode = 'trigger';
                this.focusCameraOnTrigger(trigger);
              }
            }))
          ];
          columns = portraitLayout ? 2 : 1;
        } else if (activeTab === 'npcs') {
          items = [
            { id: 'npc-sep-ambience', label: '──────── AMBIENCE ────────', separator: true, active: false, tooltip: 'Ambient weather and spawners' },
            ...AMBIENT_ENEMY_TYPES.map((enemy) => ({
              id: `npc-${enemy.id}`,
              label: `${enemy.label} [${enemy.glyph}]`,
              active: this.enemyType.id === enemy.id,
              preview: { type: 'enemy', enemy },
              tooltip: `Ambience: ${enemy.label}`,
              onClick: () => {
                this.enemyCategory = 'standard';
                this.setEnemyType(enemy);
                this.mode = 'enemy';
              }
            })),
            { id: 'npc-sep-standard', label: '──────── ENEMIES ────────', separator: true, active: false, tooltip: 'Standard enemies' },
            ...STANDARD_ENEMY_TYPES.map((enemy) => ({
              id: `npc-${enemy.id}`,
              label: `${enemy.label} [${enemy.glyph}]`,
              active: this.enemyType.id === enemy.id,
              preview: { type: 'enemy', enemy },
              tooltip: `Enemy: ${enemy.label}`,
              onClick: () => {
                this.enemyCategory = 'standard';
                this.setEnemyType(enemy);
                this.mode = 'enemy';
              }
            })),
            { id: 'npc-sep-boss', label: '──────── BOSSES ────────', separator: true, active: false, tooltip: 'Boss enemies' },
            ...BOSS_ENEMY_TYPES.map((enemy) => ({
              id: `npc-${enemy.id}`,
              label: `${enemy.label} [${enemy.glyph}]`,
              active: this.enemyType.id === enemy.id,
              preview: { type: 'enemy', enemy },
              tooltip: `Enemy: ${enemy.label}`,
              onClick: () => {
                this.enemyCategory = 'boss';
                this.setEnemyType(enemy);
                this.mode = 'enemy';
              }
            })),
            { id: 'npc-sep-custom', label: '──────── CUSTOM ────────', separator: true, active: false, tooltip: 'Custom actor roots' },
            ...getCustomActorEnemyTypes().map((enemy) => ({
              id: `npc-${enemy.id}`,
              label: `${enemy.label} [${enemy.glyph}]`,
              active: this.enemyType.id === enemy.id,
              preview: { type: 'enemy', enemy },
              tooltip: `Custom actor: ${enemy.label}`,
              onClick: () => {
                this.enemyCategory = 'standard';
                this.setEnemyType(enemy);
                this.mode = 'enemy';
              }
            }))
          ];
          columns = portraitLayout ? 2 : 1;
        } else if (activeTab === 'powerups') {
          items = POWERUP_TYPES.map((powerup) => ({
            id: powerup.id,
            label: `${powerup.label} [${powerup.char.toUpperCase()}]`,
            active: this.tileType.id === powerup.id,
            preview: { type: 'tile', tile: powerup },
            tooltip: `Powerup: ${powerup.label}`,
            onClick: () => {
              this.setTileType(powerup);
            }
          }));
          items.unshift({id:'item-place',label:'Place Item from File',onClick:()=>this.addMixTape()});
          columns = portraitLayout ? 2 : 1;
        } else if (activeTab === 'prefabs') {
          items = PREFAB_TYPES.map((prefab) => ({
            id: prefab.id,
            label: prefab.label,
            active: this.prefabType.id === prefab.id,
            preview: { type: 'prefab', prefab },
            tooltip: `Prefab: ${prefab.label}`,
            onClick: () => {
              this.setPrefabType(prefab);
              this.mode = 'prefab';
            }
          }));
          columns = portraitLayout ? 2 : 1;
        } else if (activeTab === 'pixels') {
          items = [
            {
              id: 'tile-art-picker',
              label: 'OPEN TILE ART',
              active: false,
              tooltip: 'Open the supported tile list with Edit and Reset actions',
              onClick: () => this.openTileArtPicker()
            }
          ];
          columns = 1;
        } else if (activeTab === 'music') {
          const tracks = this.musicTrackCache?.tracks?.length ? this.musicTrackCache.tracks : this.getMusicTracks();
          items = [
            {
              id: 'music-paint',
              label: 'ZONE PAINT',
              active: this.mode === 'music' && this.musicTool === 'paint',
              tooltip: 'Paint music zones',
              onClick: () => {
                this.mode = 'music';
                this.musicTool = 'paint';
              }
            },
            {
              id: 'music-trigger',
              label: 'MUSIC TRIGGER',
              active: this.mode === 'music' && this.musicTool === 'trigger',
              tooltip: 'Paint a room trigger that plays MIDI',
              onClick: () => {
                this.mode = 'music';
                this.musicTool = 'trigger';
              }
            },
            {
              id: 'music-erase',
              label: 'ZONE ERASE',
              active: this.mode === 'music' && this.musicTool === 'erase',
              tooltip: 'Erase music zones',
              onClick: () => {
                this.mode = 'music';
                this.musicTool = 'erase';
              }
            }
          ];
          items.push(...tracks.map((track) => ({
            id: track.id,
            label: track.name || track.label || track.id,
            active: this.musicTrack?.id === track.id,
            tooltip: `Music: ${track.name || track.label || track.id}`,
            onClick: () => {
              this.musicTrack = track;
              this.mode = 'music';
            }
          })));
          columns = portraitLayout ? 2 : 1;
        } else if (activeTab === 'graphics') {
          const decals = this.ensureDecals();
          const selected = decals.find((decal) => decal.id === this.selectedDecalId) || null;
          items = [
            {
              id: 'graphics-take-screenshot',
              label: 'TAKE SCREENSHOT',
              active: false,
              tooltip: 'Copy current level view (without UI) to clipboard',
              onClick: () => { this.takeGraphicsScreenshot(); }
            },
            {id:'graphics-model',label:'ADD 3D MODEL',onClick:()=>this.addModelScenery()},
        ...this.getScene3DMenuItems(),
            {id:'graphics-mix-tape',label:'Add Item',onClick:()=>this.addMixTape()},
        {id:'graphics-doodad',label:'ADD 3D DOODAD',onClick:()=>this.addModelScenery({doodad:true})},
            {
              id: 'graphics-apply-decal',
              label: 'APPLY DECAL (UPLOAD)',
              active: false,
              tooltip: 'Upload an image file and apply as world decal',
              onClick: () => { this.openDecalUploadDialog(); }
            },
            {
              id: 'graphics-replace-decal',
              label: 'REPLACE DECAL',
              active: false,
              hidden: !selected,
              tooltip: 'Replace image of selected decal',
              onClick: () => { this.replaceSelectedDecalImage(); }
            },
            {
              id: 'graphics-cycle-decal',
              label: `SELECTED: ${selected ? (selected.name || selected.id) : 'NONE'}`,
              active: false,
              tooltip: 'Cycle selected decal',
              onClick: () => {
                if (!decals.length) return;
                const ids = decals.map((decal) => decal.id);
                this.selectedDecalId = this.cycleOption(this.selectedDecalId || ids[0], ids, 1);
              }
            },
            {
              id: 'graphics-edit-decal',
              label: 'EDIT OPEN IN PIXEL STUDIO',
              active: false,
              hidden: !selected,
              tooltip: 'Open selected decal in Pixel Studio for editing',
              onClick: () => { this.editSelectedDecal(); }
            },
            {
              id: 'graphics-fix-seams',
              label: 'FIX SEAMS',
              active: false,
              tooltip: 'Edit all visible decals as one canvas in Pixel Studio',
              onClick: () => { this.fixVisibleDecalSeams(); }
            },
            {
              id: 'graphics-reset-decal-orientation',
              label: 'RESET TRANSFORM',
              active: false,
              hidden: !selected,
              tooltip: 'Reset selected decal orientation',
              onClick: () => { this.resetSelectedDecalOrientation(); }
            },
            {
              id: 'graphics-decal-bring-forward',
              label: 'BRING FORWARD',
              active: false,
              hidden: !selected,
              tooltip: 'Move selected decal one layer up',
              onClick: () => { this.reorderSelectedDecal('forward'); }
            },
            {
              id: 'graphics-decal-bring-front',
              label: 'BRING TO FRONT',
              active: false,
              hidden: !selected,
              tooltip: 'Move selected decal to top layer',
              onClick: () => { this.reorderSelectedDecal('front'); }
            },
            {
              id: 'graphics-decal-send-backward',
              label: 'SEND BACKWARD',
              active: false,
              hidden: !selected,
              tooltip: 'Move selected decal one layer down',
              onClick: () => { this.reorderSelectedDecal('backward'); }
            },
            {
              id: 'graphics-decal-send-back',
              label: 'SEND TO BACK',
              active: false,
              hidden: !selected,
              tooltip: 'Move selected decal to bottom layer',
              onClick: () => { this.reorderSelectedDecal('back'); }
            },
            {
              id: 'graphics-delete-decal',
              label: 'DELETE DECAL',
              active: false,
              hidden: !selected,
              tooltip: 'Remove selected decal',
              onClick: () => { this.deleteSelectedDecal(); }
            }
          ].filter((item) => !item.hidden);
          columns = portraitLayout ? 2 : 1;
        } else if (activeTab === 'midi') {
          const tracks = this.ensureMidiTracks();
          items = [
            {
              id: 'midi-add-track',
              label: 'ADD TRACK',
              active: false,
              tooltip: 'Add MIDI track',
              onClick: () => this.addMidiTrack()
            },
            {
              id: 'midi-remove-track',
              label: 'REMOVE TRACK',
              active: false,
              tooltip: 'Remove MIDI track',
              onClick: () => this.removeMidiTrack()
            }
          ];
          items.push(...tracks.map((track, index) => ({
            id: track.id,
            label: track.name || `Track ${index + 1}`,
            active: this.midiTrackIndex === index,
            tooltip: `Edit ${track.name || `Track ${index + 1}`}`,
            onClick: () => {
              this.midiTrackIndex = index;
              this.mode = 'midi';
            }
          })));
          columns = portraitLayout ? 2 : 1;
        } else {
          items = SHAPE_TOOLS.map((shape) => ({
            id: shape.id,
            label: shape.label,
            active: this.mode === 'shape' && this.shapeTool.id === shape.id,
            tooltip: `Shape: ${shape.label}`,
            onClick: () => {
              this.setShapeTool(shape);
              this.mode = 'shape';
            }
          }));
          columns = portraitLayout ? 2 : 1;
        }

        ctx.globalAlpha = 1;
        drawSharedPanel(ctx, { x: contentX, y: contentY, w: contentW, h: contentHeight }, {
          fill: UI_SUITE.colors.panelAlt,
          border: UI_SUITE.colors.border
        });

        const listY = contentY;
        const listH = contentHeight;
        if (activeTab === 'file') {
          const stickyExit = this.activeViewportMode !== 'desktop';
          const { listItems: fileItems, exitItem } = stickyExit
            ? splitFileDrawerStickyExitItems(items)
            : { listItems: items, exitItem: null };
          const rowHeight = SHARED_EDITOR_LEFT_MENU.buttonHeightMobile;
          const rowGap = SHARED_EDITOR_LEFT_MENU.buttonGap;
          const visibleRows = Math.max(1, Math.floor(Math.max(0, contentHeight - 24) / Math.max(1, rowHeight + rowGap)));
          this.panelScroll[activeTab] = this.controllerMenu.syncScrollToItem(
            activeTab,
            this.controllerMenu.getFocusedItem(activeTab)?.id,
            fileItems,
            visibleRows,
            this.panelScroll[activeTab] || 0
          );
          const result = renderSharedFileDrawer(ctx, {
            panel: { x: contentX, y: contentY, w: contentW, h: contentHeight },
            items: fileItems,
            title: '',
            scroll: this.panelScroll[activeTab] || 0,
            rowHeight,
            rowGap,
            buttonHeight: rowHeight,
            isMobile: true,
            showTitle: false,
            drawPanel: !portraitLayout,
            footerMode: stickyExit && exitItem ? 'exit-only' : 'none',
            footerItem: exitItem,
            layoutMode: 'auto-grid',
            minColumnWidth: 118,
            maxColumns: 2,
            layout: {
              padding: contentPadding,
              headerHeight: 12,
              footerHeight: rowHeight,
              footerBottomPadding: 10,
              footerGap: rowGap
            },
            drawButton: (bounds, item) => {
              const onClick = item.onClick;
              const tooltip = item.tooltip;
              drawButton(
                bounds.x,
                bounds.y,
                bounds.w,
                bounds.h,
                item.label,
                false,
                onClick,
                tooltip,
                null,
                this.controllerMenu.isFocusedItem('file', item.id)
              );
            }
          });
          this.panelScrollMax[activeTab] = result.scrollMax;
          this.panelScroll[activeTab] = result.scroll;
          this.panelScrollBounds = result.listBounds;
          this.panelScrollHitBounds = result.layout
            ? {
              x: result.layout.listX - 4,
              y: result.layout.listY - 6,
              w: result.layout.listW + 8,
              h: result.layout.listH + 12
            }
            : result.listBounds;
          this.panelScrollView = {
            contentHeight: result.layout.listH,
            buttonHeight: rowHeight,
            buttonGap: rowGap,
            columns: result.columns || 1,
            padding: contentPadding
          };
          drawSharedPortraitScrollHints(ctx, { x: contentX, y: contentY, w: contentW, h: contentHeight }, {
            scroll: result.scroll,
            scrollMax: result.scrollMax
          });
        } else {
          const columnWidth = (contentW - contentPadding * 2 - buttonGap * (columns - 1)) / columns;
          const rows = Math.ceil(items.length / columns);
          const totalHeight = rows * (buttonHeight + buttonGap) - buttonGap + contentPadding * 2;
          const maxScroll = Math.max(0, totalHeight - listH);
          this.panelScrollMax[activeTab] = maxScroll;
          const visibleRows = Math.max(1, Math.floor(listH / Math.max(1, buttonHeight + buttonGap)));
          if (this.controllerMenu.isMenuActive(activeTab)) {
            this.panelScroll[activeTab] = this.controllerMenu.syncScrollToSelection(activeTab, visibleRows, this.panelScroll[activeTab] || 0);
          }
          const scrollY = clamp(this.panelScroll[activeTab] || 0, 0, maxScroll);
          this.panelScroll[activeTab] = scrollY;
          this.panelScrollBounds = { x: contentX, y: listY, w: contentW, h: listH };
          this.panelScrollHitBounds = { x: contentX, y: contentY, w: contentW, h: contentHeight };
          this.panelScrollView = {
            contentHeight: listH,
            buttonHeight,
            buttonGap,
            columns,
            padding: contentPadding
          };
          items.forEach((item, index) => {
            const col = index % columns;
            const row = Math.floor(index / columns);
            const x = contentX + contentPadding + col * (columnWidth + buttonGap);
            const y = listY + contentPadding + row * (buttonHeight + buttonGap) - scrollY;
            if (item.divider || item.separator) {
              const dividerY = y + Math.max(8, Math.floor(buttonHeight * 0.5));
              if (dividerY >= listY + 4 && dividerY <= listY + listH - 4) {
                ctx.strokeStyle = UI_SUITE.colors.border;
                ctx.beginPath();
                ctx.moveTo(x, dividerY);
                ctx.lineTo(x + columnWidth, dividerY);
                ctx.stroke();
                if (item.separator) {
                  ctx.fillStyle = UI_SUITE.colors.muted;
                  ctx.fillText(item.label || '', x + 8, dividerY - 6);
                }
              }
              return;
            }
            if (y + buttonHeight < listY + 4 || y > listY + listH - 4) return;
            drawButton(
              x,
              y,
              columnWidth,
              buttonHeight,
              item.label,
              item.active,
              item.onClick,
              item.tooltip,
              item.preview,
              this.controllerMenu.isFocusedItem(activeTab, item.id, index)
            );
          });
          drawSharedPortraitScrollHints(ctx, { x: contentX, y: listY, w: contentW, h: listH }, {
            scroll: scrollY,
            scrollMax: maxScroll
          });
        }
        if (portraitSubmenuTabs.length) {
          const chipW = Math.max(
            72,
            Math.floor((contentW - portraitSubmenuChipGap * Math.max(0, portraitSubmenuColumns - 1)) / portraitSubmenuColumns)
          );
          portraitSubmenuTabs.forEach((entry, index) => {
            const row = Math.floor(index / portraitSubmenuColumns);
            const col = index % portraitSubmenuColumns;
            const bounds = {
              x: contentX + col * (chipW + portraitSubmenuChipGap),
              y: portraitSubmenuTop + row * (portraitSubmenuChipH + portraitSubmenuChipGap),
              w: chipW,
              h: portraitSubmenuChipH
            };
            drawButton(bounds.x, bounds.y, bounds.w, bounds.h, entry.label, activeTab === entry.id, () => {
              this.setPanelTab(entry.id);
              this.drawer.open = true;
            });
          });
        }

      }
      }
      if (!this.drawer.open) {
        this.panelScrollBounds = null;
        this.panelScrollHitBounds = null;
        this.panelScrollView = null;
      }
    } else {
      this.rootPanelScrollBounds = null;
      const activeTab = this.getActivePanelTab();
      const openDesktopRootId = resolveDesktopDropdownRootId({
        openRootId: this.openDesktopDropdownRootId,
        closedRootId: this.closedDesktopDropdownRootId,
        isDesktop: viewportMode.isDesktop
      });
      const shellLayout = buildDesktopEditorShellPlan('level', {
        viewportWidth: width,
        viewportHeight: height,
        activeRootId: openDesktopRootId,
        dropdownScroll: this.desktopDropdownScroll?.[openDesktopRootId] || 0
      });
      this.desktopDropdown = resolveDesktopDropdownState({
        isDesktop: viewportMode.isDesktop,
        dropdown: shellLayout.dropdown,
        previousDropdown: this.desktopDropdown
      });
      this.editorBounds = { ...shellLayout.workSurface };

      ctx.globalAlpha = 1;
      const topButtonDefs = shellLayout.topMenu.buttons.map((entry) => ({
        id: entry.id,
        label: entry.label,
        action: () => {
          if (entry.id === 'playtest') {
            this.game.exitEditor({ playtest: true });
          } else {
            const nextDropdown = resolveOpenDesktopDropdownState({
              rootId: entry.id,
              currentOpenRootId: this.openDesktopDropdownRootId,
              closedRootId: this.closedDesktopDropdownRootId,
              dropdown: this.desktopDropdown
            });
            if (!nextDropdown) return;
            this.closedDesktopDropdownRootId = nextDropdown.closedRootId;
            this.openDesktopDropdownRootId = nextDropdown.openRootId;
            this.desktopDropdown = nextDropdown.dropdown;
          }
        },
        active: Boolean(entry.active)
      }));
      const topButtonDefById = new Map(topButtonDefs.map((entry) => [entry.id, entry]));
      const desktopHoverRoot = resolveDesktopDropdownHoverSwitch({
        buttons: shellLayout.topMenu.buttons,
        point: pointer,
        openRootId: this.openDesktopDropdownRootId,
        excludeIds: ['playtest']
      });
      if (desktopHoverRoot?.rootId) {
        const nextDropdown = resolveOpenDesktopDropdownState({
          rootId: desktopHoverRoot.rootId,
          currentOpenRootId: this.openDesktopDropdownRootId,
          closedRootId: this.closedDesktopDropdownRootId,
          dropdown: this.desktopDropdown
        });
        if (nextDropdown) {
          this.closedDesktopDropdownRootId = nextDropdown.closedRootId;
          this.openDesktopDropdownRootId = nextDropdown.openRootId;
          this.desktopDropdown = nextDropdown.dropdown;
        }
      }
      drawSharedDesktopTopMenu(ctx, shellLayout.topMenu, {
        focusedId: this.controllerMenu.getFocusedItem('root')?.id,
        registerButton: (entry) => {
        const def = topButtonDefById.get(entry.id);
        if (!def) return;
        const rootHit = createDesktopRootMenuHit(entry, def.action);
        this.addUIButton(rootHit, rootHit.onClick, '', rootHit);
        }
      });

      drawSharedDesktopRibbon(ctx, shellLayout.leftRibbon, {
        title: 'Level',
        subtitle: getLevelDesktopPanelLabel(activeTab)
      });

      const getActiveState = (item, tabId = activeTab) => {
        if (tabId === 'file') {
          if (item.id.startsWith('mode-')) {
            return this.mode === item.id.replace('mode-', '');
          }
          if (item.id.startsWith('tile-')) {
            return this.mode === 'tile' && this.tileTool === item.id.replace('tile-', '');
          }
          return false;
        }
        if (tabId === 'tiles' || tabId === 'powerups') return this.tileType.id === item.id;
        if (tabId === 'npcs') return this.enemyType.id === item.enemy?.id;
        if (tabId === 'prefabs') return this.prefabType.id === item.id;
        if (tabId === 'toolbox') {
          if (item.id?.startsWith('tile-')) {
            return this.mode === 'tile' && this.tileTool === item.id.replace('tile-', '');
          }
          return this.shapeTool.id === item.id;
        }
        if (tabId === 'triggers') return this.selectedTriggerId === item.id;
        if (tabId === 'pixels') return false;
        if (tabId === 'music') {
          if (item.id === 'music-paint') return this.mode === 'music' && this.musicTool === 'paint';
          if (item.id === 'music-erase') return this.mode === 'music' && this.musicTool === 'erase';
          if (item.id === 'music-trigger') return this.mode === 'music' && this.musicTool === 'trigger';
          if (item.track) return this.musicTrack?.id === item.track.id;
          return false;
        }
        if (tabId === 'midi') {
          if (typeof item.trackIndex === 'number') {
            return this.midiTrackIndex === item.trackIndex;
          }
        }
        return false;
      };

      const { contextBounds: contextPanel } = buildSharedDesktopContextTransportLayout(shellLayout.leftOptions, {
        includeTransport: false
      });
      this.panelScrollMax[activeTab] = 0;
      this.panelScroll[activeTab] = 0;
      this.panelScrollBounds = null;
      this.panelScrollView = null;
      const contextLines = [
        `Active: ${getLevelDesktopPanelLabel(activeTab)}`,
        `Mode: ${this.mode || 'tile'}`,
        `Tile Tool: ${this.tileTool || 'paint'}`,
        `Tile: ${this.tileType?.label || this.tileType?.id || 'None'}`,
        `NPC: ${this.enemyType?.label || this.enemyType?.name || this.enemyType?.id || 'None'}`,
        `Structure: ${this.prefabType?.label || this.prefabType?.id || 'None'}`,
        `Shape: ${this.shapeTool?.label || this.shapeTool?.id || 'None'}`,
        `Music: ${this.musicTool || 'paint'}`,
        `MIDI Track: ${(this.midiTrackIndex || 0) + 1}`,
        `Trigger: ${this.selectedTriggerId || 'None'}`,
        `Level: ${this.game.world?.width || 0} x ${this.game.world?.height || 0}`
      ];
      drawSharedDesktopContextPanel(ctx, contextPanel, {
        lines: contextLines,
        contentRoles: getEditorDesktopLeftContextRoles('level'),
        padding: 12,
        lineGap: 19,
        fill: UI_SUITE.editorPanel.background,
        border: UI_SUITE.editorPanel.border
      });
      if (contextPanel?.h > 230) {
        const quickPad = 12;
        const quickGap = 6;
        const quickH = 30;
        const quickTitleY = Math.max(contextPanel.y + 144, contextPanel.y + contextPanel.h - 124);
        ctx.fillStyle = UI_SUITE.colors.accent;
        ctx.font = `12px ${UI_SUITE.font.family}`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText('Assets', contextPanel.x + quickPad, quickTitleY, contextPanel.w - quickPad * 2);
        const quickButtons = [
          {
            id: 'desktop-assets-tiles',
            label: 'Tiles',
            active: activeTab === 'tiles',
            tooltip: 'Show tile assets',
            onClick: () => {
              this.setPanelTab('tiles');
              this.mode = 'tile';
              this.tileTool = 'paint';
            }
          },
          {
            id: 'desktop-assets-actors',
            label: 'Actors',
            active: activeTab === 'npcs',
            tooltip: 'Show actor assets',
            onClick: () => {
              this.setPanelTab('npcs');
              this.mode = 'enemy';
            }
          },
          {
            id: 'desktop-assets-powerups',
            label: 'Powerups',
            active: activeTab === 'powerups',
            tooltip: 'Show powerup assets',
            onClick: () => {
              this.setPanelTab('powerups');
              this.mode = 'tile';
            }
          },
          {
            id: 'desktop-assets-structures',
            label: 'Structures',
            active: activeTab === 'prefabs',
            tooltip: 'Show structure assets',
            onClick: () => {
              this.setPanelTab('prefabs');
              this.mode = 'prefab';
            }
          }
        ];
        const colW = Math.max(56, Math.floor((contextPanel.w - quickPad * 2 - quickGap) / 2));
        quickButtons.forEach((button, index) => {
          const col = index % 2;
          const row = Math.floor(index / 2);
          drawButton(
            contextPanel.x + quickPad + col * (colW + quickGap),
            quickTitleY + 14 + row * (quickH + quickGap),
            colW,
            quickH,
            button.label,
            button.active,
            button.onClick,
            button.tooltip,
            null,
            this.controllerMenu.isFocusedItem('root', button.id),
            false,
            { id: button.id, desktopContextItem: true }
          );
        });
      }

      if (shellLayout.dropdown) {
        const dropdownRootId = shellLayout.dropdown.rootId;
        const dropdownPanelId = getLevelPanelTabForRootId(dropdownRootId);
        const controllerMenus = this.buildControllerMenus();
        const controllerMenu = controllerMenus[dropdownPanelId] || controllerMenus[dropdownRootId] || controllerMenus[shellLayout.dropdown.specId];
        const controllerItems = this.controllerMenu.getItems(controllerMenu);
        const dropdownPlan = buildDesktopDropdownRenderPlan({
          dropdown: this.desktopDropdown?.rootId === shellLayout.dropdown.rootId ? this.desktopDropdown : shellLayout.dropdown,
          items: controllerItems,
          disableActionlessItems: true
        });
        drawSharedDesktopDropdown(ctx, dropdownPlan, {
          isActive: (item) => getActiveState(item, dropdownPanelId),
          isFocused: (item, index) => this.controllerMenu.isFocusedItem(dropdownPanelId, item.id, index),
          registerScrollRegion: (region) => {
            this.desktopDropdownRegions.push(region);
          },
          renderItem: ({ item, index, bounds, active, focused }) => {
            const preview = item.tile
              ? { type: 'tile', tile: item.tile }
              : item.prefab
                ? { type: 'prefab', prefab: item.prefab }
                : item.enemy
                  ? { type: 'enemy', enemy: item.enemy }
                  : null;
            drawButton(
              bounds.x,
              bounds.y,
              bounds.w,
              bounds.h,
              item.label,
              active,
              item.onClick || item.action || (typeof item.onSelect === 'function' ? () => item.onSelect(this) : null),
              item.tooltip,
              preview,
              focused,
              Boolean(item.disabled),
              createDesktopDropdownCommandHit(
                item,
                bounds,
                item.onClick || item.action || (typeof item.onSelect === 'function' ? () => item.onSelect(this) : null),
                { sourceRootId: dropdownRootId || null }
              )
            );
          }
        });
      }

      const infoLines = [];
      if (infoLines.length > 0) {
      const infoHeight = infoLines.length * 18 + 12;
      ctx.globalAlpha = 0.85;
      const infoX = 12;
      const infoY = 12;
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.fillRect(infoX, infoY, panelWidth, infoHeight);
      ctx.strokeStyle = '#fff';
      ctx.strokeRect(infoX, infoY, panelWidth, infoHeight);
      ctx.fillStyle = '#fff';
      infoLines.forEach((line, index) => {
        ctx.fillText(line, infoX + 12, infoY + 22 + index * 18);
      });
      infoPanelBottom = infoY + infoHeight + 12;
      }
    }


    if (this.triggerEditorOpen) {
      const selected = this.getSelectedTrigger();
      if (selected) {
        const touchViewportMode = this.activeViewportMode !== 'desktop';
        const panelWidth = touchViewportMode ? Math.min(width - 24, 440) : 420;
        const panelHeight = touchViewportMode ? Math.min(height - 24, 620) : 560;
        const panelX = (width - panelWidth) / 2;
        const panelY = (height - panelHeight) / 2;
        const levelNames = this.getTriggerLevelNames();
        const raceNames = this.getTriggerRaceNames();
        const carNames = this.getTriggerCarNames();
        const enemyOptions = [...STANDARD_ENEMY_TYPES, ...getCustomActorEnemyTypes(), ...BOSS_ENEMY_TYPES].map((entry) => entry.id);
        const sectionButtonH = 40;
        const rowGap = 8;
        const draft = this.triggerActionDraft;
        const contentTop = panelY + 36;
        const footerY = panelY + panelHeight - 52;
        const deleteTriggerY = footerY - 48;
        const triggerDeleteActionY = footerY - 96;
        const contentBottom = this.triggerEditorView === 'main' ? deleteTriggerY - 8 : footerY - 8;
        const contentHeight = Math.max(40, contentBottom - contentTop);
        const contentPadding = 8;

        ctx.save();
        ctx.globalAlpha = 0.95;
        ctx.fillStyle = 'rgba(8,12,18,0.97)';
        ctx.fillRect(panelX, panelY, panelWidth, panelHeight);
        ctx.strokeStyle = UI_SUITE.editorPanel.border;
        ctx.strokeRect(panelX, panelY, panelWidth, panelHeight);
        ctx.fillStyle = UI_SUITE.editorPanel.text;
        ctx.font = UI_SUITE.editorPanel.titleFont;
        ctx.fillText('Trigger Editor', panelX + 12, panelY + 22);

        this.triggerEditorScrollBounds = {
          x: panelX + 6,
          y: contentTop,
          w: panelWidth - 12,
          h: contentHeight
        };
        const contentClipX = panelX + 8;
        const contentClipY = contentTop;
        const contentClipW = panelWidth - 16;
        const contentClipH = contentHeight;

        let contentHeightUsed = contentPadding;

        const measureMainContent = () => {
          let local = contentPadding;
          local += sectionButtonH + rowGap;
          local += sectionButtonH + rowGap;
          if (selected.musicTrigger) {
            local += sectionButtonH + rowGap;
            local += sectionButtonH + rowGap;
            local += sectionButtonH + rowGap;
          }
          local += sectionButtonH + rowGap + 4;
          local += 16;
          local += 14;
          selected.actions.forEach(() => {
            local += sectionButtonH + 2;
            local += 20;
          });
          return local;
        };

        const measurePickConditionContent = () => contentPadding + sectionButtonH + rowGap + TRIGGER_CONDITIONS.length * (sectionButtonH + 4);
        const measurePickActionContent = () => contentPadding + sectionButtonH + rowGap + TRIGGER_ACTION_TYPES.length * (sectionButtonH + 4);

        const measureEditActionContent = () => {
          if (!draft) return contentPadding;
          let local = contentPadding;
          local += sectionButtonH + rowGap;
          local += 18;
          const numericAdvance = sectionButtonH + 4;
          if (draft.type === 'load-level') {
            local += sectionButtonH + 4 + sectionButtonH + 4 + sectionButtonH + 4;
          } else if (['open-menu','set-menu-variables','start-shooter'].includes(draft.type)) {
            local += sectionButtonH + 4;
          } else if (draft.type === 'start-race') {
            local += sectionButtonH + 4 + sectionButtonH + 4;
          } else if (draft.type === 'spawn-enemy') {
            local += sectionButtonH + 4 + sectionButtonH + 4;
          } else if (draft.type === 'spawn-companion') {
            local += sectionButtonH + 4 + sectionButtonH + 4;
          } else if (draft.type === 'set-companion-assist') {
            local += sectionButtonH + 4;
          } else if (draft.type === 'heal-player') {
            local += numericAdvance;
          } else if (draft.type === 'heal-enemy') {
            local += numericAdvance + sectionButtonH + 4;
          } else if (draft.type === 'kill-enemy') {
            local += sectionButtonH + 4;
          } else if (draft.type === 'save-game') {
            local += numericAdvance;
          } else if (draft.type === 'add-item') {
            local += sectionButtonH + 4 + numericAdvance;
          } else if (draft.type === 'play-animation') {
            local += sectionButtonH + 4 + sectionButtonH + 4;
          } else if (draft.type === 'move-entity') {
            local += sectionButtonH + 4 + numericAdvance + numericAdvance;
          } else if (draft.type === 'become-tile') {
            local += sectionButtonH + 4;
          } else if (draft.type === 'display-text') {
            local += sectionButtonH + 4 + sectionButtonH + 4 + sectionButtonH + 4 + sectionButtonH + 4 + sectionButtonH + 4 + sectionButtonH + 4;
            local += numericAdvance + numericAdvance + numericAdvance + numericAdvance + numericAdvance + numericAdvance;
          } else if (draft.type === 'display-image') {
            local += sectionButtonH + 4 + sectionButtonH + 4;
            local += numericAdvance + numericAdvance + numericAdvance + numericAdvance + numericAdvance;
          } else if (draft.type === 'wait' || draft.type === 'fade-in' || draft.type === 'fade-out' || draft.type === 'fade-out-music') {
            local += numericAdvance;
          } else if (draft.type === 'play-midi') {
            local += sectionButtonH + 4 + numericAdvance + numericAdvance + numericAdvance;
          } else if (draft.type === 'stop-midi') {
            local += sectionButtonH + 4 + numericAdvance;
          } else if (draft.type === 'play-fx') {
            local += sectionButtonH + 4 + numericAdvance + numericAdvance + numericAdvance;
          } else if (draft.type === 'stop-fx') {
            local += sectionButtonH + 4;
          } else if (draft.type === 'fade-in-music') {
            local += sectionButtonH + 4 + numericAdvance;
          }
          return local;
        };

        if (this.triggerEditorView === 'main') {
          contentHeightUsed = measureMainContent();
        } else if (this.triggerEditorView === 'pick-condition') {
          contentHeightUsed = measurePickConditionContent();
        } else if (this.triggerEditorView === 'pick-action') {
          contentHeightUsed = measurePickActionContent();
        } else if (this.triggerEditorView === 'edit-action') {
          contentHeightUsed = measureEditActionContent();
        } else if (this.triggerEditorView === 'pick-option') {
          const optionCount = this.triggerOptionPicker?.options?.length || 0;
          contentHeightUsed = contentPadding + sectionButtonH + rowGap + optionCount * (sectionButtonH + 4);
        }
        const maxScroll = Math.max(0, contentHeightUsed - contentClipH);
        this.triggerEditorScrollMax = maxScroll;
        this.triggerEditorScroll = clamp(this.triggerEditorScroll || 0, 0, maxScroll);
        const scrollY = this.triggerEditorScroll;

        ctx.save();
        ctx.beginPath();
        ctx.rect(contentClipX, contentClipY, contentClipW, contentClipH);
        ctx.clip();

        const baseY = contentTop + contentPadding - scrollY;
        let y = baseY;
        if (this.triggerEditorView === 'main') {
          drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, 'Add Condition', false, () => { this.triggerEditorView = 'pick-condition'; this.triggerEditorScroll = 0; }, 'Choose trigger condition');
          y += sectionButtonH + rowGap;
          drawButton(
            panelX + 12,
            y,
            panelWidth - 24,
            sectionButtonH,
            `Fire once: ${selected.fireOnce ? 'On' : 'Off'}`,
            Boolean(selected.fireOnce),
            () => {
              selected.fireOnce = !selected.fireOnce;
              this.persistAutosave();
            },
            'Only allow this trigger to fire one time'
          );
          y += sectionButtonH + rowGap;
          if (selected.musicTrigger) {
            drawButton(
              panelX + 12,
              y,
              panelWidth - 24,
              sectionButtonH,
              `Stop track on room leave: ${selected.stopMusicOnLeave ? 'On' : 'Off'}`,
              Boolean(selected.stopMusicOnLeave),
              () => {
                selected.stopMusicOnLeave = !selected.stopMusicOnLeave;
                this.persistAutosave();
              },
              'Stop this trigger MIDI track when the player leaves this room'
            );
            y += sectionButtonH + rowGap;
            drawButton(
              panelX + 12,
              y,
              panelWidth - 24,
              sectionButtonH,
              `Stop all music on leave: ${selected.stopAllMusicOnLeave ? 'On' : 'Off'}`,
              Boolean(selected.stopAllMusicOnLeave),
              () => {
                selected.stopAllMusicOnLeave = !selected.stopAllMusicOnLeave;
                this.persistAutosave();
              },
              'Stop all active MIDI on room leave instead of only this trigger track'
            );
            y += sectionButtonH + rowGap;
            drawButton(
              panelX + 12,
              y,
              panelWidth - 24,
              sectionButtonH,
              `Stop all music on enter: ${selected.stopAllMusicOnEnter ? 'On' : 'Off'}`,
              Boolean(selected.stopAllMusicOnEnter),
              () => {
                selected.stopAllMusicOnEnter = !selected.stopAllMusicOnEnter;
                this.persistAutosave();
              },
              'Stop all active MIDI before this music trigger fires on room enter'
            );
            y += sectionButtonH + rowGap;
          }
          drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, 'Add Action', false, () => { this.triggerEditorView = 'pick-action'; this.triggerEditorScroll = 0; }, 'Add action to trigger');
          y += sectionButtonH + rowGap + 4;
          ctx.font = UI_SUITE.editorPanel.bodyFont;
          ctx.fillStyle = UI_SUITE.colors.muted;
          ctx.fillText(`Condition: ${selected.condition}`, panelX + 12, y + 10);
          y += 16;
          ctx.fillText('Actions (tap to edit)', panelX + 12, y + 10);
          y += 14;
          selected.actions.forEach((action, index) => {
            const label = TRIGGER_ACTION_TYPES.find((entry) => entry.id === action.type)?.label || action.type;
            const rowY = y;
            const summary = this.formatTriggerActionSummary(action);
            drawButton(panelX + 12, rowY, panelWidth - 102, sectionButtonH, `${index + 1}. ${label}`, false, () => { this.openTriggerActionEditor(action, { isNew: false }); }, summary);
            drawButton(panelX + panelWidth - 84, rowY, 34, sectionButtonH, '↑', false, () => { if (index <= 0) return; const [moved] = selected.actions.splice(index, 1); selected.actions.splice(index - 1, 0, moved); this.persistAutosave(); }, 'Move action up');
            drawButton(panelX + panelWidth - 46, rowY, 34, sectionButtonH, 'X', false, () => { selected.actions.splice(index, 1); this.persistAutosave(); }, 'Delete action');
            y += sectionButtonH + 2;
            ctx.fillStyle = UI_SUITE.colors.muted;
            ctx.fillText(summary, panelX + 16, y + 9);
            y += 20;
          });
          const bottomButtonW = (panelWidth - 28) / 2;
          drawButton(panelX + 12, deleteTriggerY, bottomButtonW, 40, 'Resize Trigger', false, () => {
            this.triggerEditorOpen = false;
            this.triggerEditorView = 'main';
            this.triggerActionDraft = null;
            this.triggerEditingActionId = null;
            this.triggerPlacementMode = null;
            this.triggerResizeId = selected.id;
            this.triggerMoveDrag = null;
            this.mode = 'trigger';
            const [zoneX, zoneY, zoneW, zoneH] = selected.rect;
            this.triggerZoneStart = { x: zoneX, y: zoneY };
            this.triggerZoneTarget = { x: zoneX + zoneW - 1, y: zoneY + zoneH - 1 };
          }, 'Resize trigger zone by redrawing it');
          drawButton(panelX + 16 + bottomButtonW, deleteTriggerY, bottomButtonW, 40, 'Delete Trigger', false, () => { this.deleteSelectedTrigger(); }, 'Remove trigger zone');
        } else if (this.triggerEditorView === 'pick-condition') {
          drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, 'Back', false, () => { this.triggerEditorView = 'main'; this.triggerEditorScroll = 0; }, 'Return to trigger');
          y += sectionButtonH + rowGap;
          TRIGGER_CONDITIONS.forEach((condition) => {
            drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, condition, selected.condition === condition, () => { selected.condition = condition; this.triggerEditorView = 'main'; this.triggerEditorScroll = 0; this.persistAutosave(); }, condition);
            y += sectionButtonH + 4;
          });
        } else if (this.triggerEditorView === 'pick-action') {
          drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, 'Back', false, () => { this.triggerEditorView = 'main'; this.triggerEditorScroll = 0; }, 'Return to trigger');
          y += sectionButtonH + rowGap;
          TRIGGER_ACTION_TYPES.forEach((type) => {
            drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, type.label, false, () => { this.openTriggerActionEditor(this.createTriggerAction(type.id), { isNew: true }); }, `Add action: ${type.label}`);
            y += sectionButtonH + 4;
          });
        } else if (this.triggerEditorView === 'pick-option') {
          const picker = this.triggerOptionPicker;
          drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, 'Back', false, () => { this.closeTriggerOptionPicker(); }, 'Return to action');
          y += sectionButtonH + rowGap;
          if (picker) {
            ctx.font = UI_SUITE.editorPanel.bodyFont;
            ctx.fillStyle = UI_SUITE.colors.muted;
            ctx.fillText(picker.title, panelX + 12, y + 10);
            y += 18;
            picker.options.forEach((option) => {
              drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, option, picker.selectedValue === option, () => { picker.onPick?.(option); this.closeTriggerOptionPicker(); }, option);
              y += sectionButtonH + 4;
            });
          }
        } else if (this.triggerEditorView === 'edit-action' && draft) {
          const actionLabel = TRIGGER_ACTION_TYPES.find((entry) => entry.id === draft.type)?.label || draft.type;
          drawButton(panelX + 12, y, 110, sectionButtonH, 'Cancel', false, () => { this.triggerEditorView = 'main'; this.triggerActionDraft = null; this.triggerEditingActionId = null; this.triggerEditorScroll = 0; }, 'Cancel editing');
          drawButton(panelX + panelWidth - 122, y, 110, sectionButtonH, 'OK', false, () => { this.commitTriggerActionDraft(selected); }, 'Save action');
          y += sectionButtonH + rowGap;
          ctx.font = UI_SUITE.editorPanel.bodyFont;
          ctx.fillStyle = UI_SUITE.colors.muted;
          ctx.fillText(`Action: ${actionLabel}`, panelX + 12, y + 10);
          y += 18;
          const numericRow = (label, key, step, min, max) => {
            drawButton(panelX + 12, y, 54, sectionButtonH, '-', false, () => { this.adjustTriggerActionParam(draft, key, -step, { min, max }); }, `${label} down`);
            drawButton(panelX + 70, y, panelWidth - 140, sectionButtonH, `${label}: ${draft.params[key] || 0}`, false, null, label, null, false, true);
            drawButton(panelX + panelWidth - 66, y, 54, sectionButtonH, '+', false, () => { this.adjustTriggerActionParam(draft, key, step, { min, max }); }, `${label} up`);
            y += sectionButtonH + 4;
          };
          if (draft.type === 'load-level') {
            drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, `Level: ${draft.params.levelName || levelNames[0]}`, false, () => { this.openTriggerOptionPicker({ title: 'Choose Level', options: levelNames, selectedValue: draft.params.levelName || levelNames[0], onPick: (value) => { draft.params.levelName = value; draft.params.spawnX = null; draft.params.spawnY = null; } }); }, 'Pick level');
            y += sectionButtonH + 4;
            const hasSpawn = Number.isFinite(draft.params.spawnX) && Number.isFinite(draft.params.spawnY);
            drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, hasSpawn ? `Spawn: (${draft.params.spawnX}, ${draft.params.spawnY})` : 'Spawn: default', this.triggerPlacementMode === 'load-level-spawn', () => { this.startLoadLevelSpawnPlacement(draft); }, 'Open target level and pick spawn location');
            y += sectionButtonH + 4;
            drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, `Fade out/in: ${draft.params.useFade === false ? 'Off' : 'On'}`, draft.params.useFade !== false, () => { draft.params.useFade = !(draft.params.useFade === false); }, 'Toggle fade to black before loading level');
            y += sectionButtonH + 4;
          } else if (draft.type==='start-shooter') {
            drawButton(panelX+12,y,panelWidth-24,sectionButtonH,`Rail: ${draft.params.targetShooter||'Choose mission'}`,false,async()=>{try{const result=await openEditorForm('Fly Rail Mission',[await projectChoice('targetShooter','Rail mission',draft.params.targetShooter,'shooter-levels'),await projectChoice('cutsceneRef','Takeoff cutscene',draft.params.cutsceneRef,'cutscenes')]);if(result)Object.assign(draft.params,result);}catch(error){this.showToast?.(error.message);}},'Choose rail mission');y+=sectionButtonH+4;
          } else if (['open-menu','set-menu-variables'].includes(draft.type)) {
            drawButton(panelX+12,y,panelWidth-24,sectionButtonH,'Configure menu / variables',false,async()=>{try{const result=await editMenuDestination(draft.params,{variablesOnly:draft.type==='set-menu-variables'});if(result)draft.params=result;}catch(error){this.showToast?.(error.message);}},'Configure progression');
            y+=sectionButtonH+4;
          } else if (draft.type === 'start-race') {
            const selectedRace = draft.params.raceName || raceNames[0] || '';
            drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, selectedRace ? `Race: ${selectedRace}` : 'Race: none saved', false, () => {
              if (!raceNames.length) return;
              this.openTriggerOptionPicker({
                title: 'Choose Race',
                options: raceNames,
                selectedValue: selectedRace,
                onPick: (value) => {
                  draft.params.raceName = value;
                }
              });
            }, 'Choose saved race');
            y += sectionButtonH + 4;
            const carLabel = draft.params.carSelection === 'specific' && draft.params.carRef
              ? draft.params.carRef
              : 'Player Chooses';
            drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, `Car: ${carLabel}`, false, () => {
              this.openTriggerOptionPicker({
                title: 'Choose Car',
                options: carNames,
                selectedValue: carLabel,
                onPick: (value) => {
                  if (value === 'Player Chooses') {
                    draft.params.carSelection = 'player-chooses';
                    draft.params.carRef = null;
                  } else {
                    draft.params.carSelection = 'specific';
                    draft.params.carRef = value;
                  }
                }
              });
            }, 'Choose a saved car or let the player choose');
            y += sectionButtonH + 4;
          } else if (draft.type === 'spawn-enemy') {
            drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, `Enemy: ${draft.params.enemyType || enemyOptions[0]}`, false, () => { this.openTriggerOptionPicker({ title: 'Choose Enemy', options: enemyOptions, selectedValue: draft.params.enemyType || enemyOptions[0], onPick: (value) => { draft.params.enemyType = value; } }); }, 'Pick enemy');
            y += sectionButtonH + 4;
            drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, `Spawn Point: (${draft.params.offsetX || 0}, ${draft.params.offsetY || 0})`, this.triggerPlacementMode === 'spawn-enemy', () => { this.triggerPlacementMode = this.triggerPlacementMode === 'spawn-enemy' ? null : 'spawn-enemy'; }, 'Tap, then click in the level to place enemy');
            y += sectionButtonH + 4;
          } else if (draft.type === 'spawn-companion') {
            drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, `Spawn Point: (${draft.params.offsetX || 0}, ${draft.params.offsetY || 0})`, this.triggerPlacementMode === 'spawn-companion', () => { this.triggerPlacementMode = this.triggerPlacementMode === 'spawn-companion' ? null : 'spawn-companion'; }, 'Tap, then click in the level to place companion');
            y += sectionButtonH + 4;
            drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, `Assist: ${draft.params.assistEnabled !== false ? 'On' : 'Off'}`, draft.params.assistEnabled !== false, () => { draft.params.assistEnabled = !(draft.params.assistEnabled !== false); }, 'Toggle companion assist behavior');
            y += sectionButtonH + 4;
          } else if (draft.type === 'set-companion-assist') {
            drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, `Assist: ${draft.params.enabled !== false ? 'On' : 'Off'}`, draft.params.enabled !== false, () => { draft.params.enabled = !(draft.params.enabled !== false); }, 'Toggle companion assist behavior');
            y += sectionButtonH + 4;
          } else if (draft.type === 'heal-player' || draft.type === 'heal-enemy') {
            numericRow('Amount', 'amount', 1, 0, 99);
            if (draft.type === 'heal-enemy') {
              drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, `Target: ${draft.params.target || TRIGGER_ENEMY_TARGET_OPTIONS[0]}`, false, () => { draft.params.target = this.cycleOption(draft.params.target, TRIGGER_ENEMY_TARGET_OPTIONS, 1); }, 'Cycle target');
              y += sectionButtonH + 4;
            }
          } else if (draft.type === 'kill-enemy') {
            drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, `Target: ${draft.params.target || TRIGGER_ENEMY_TARGET_OPTIONS[0]}`, false, () => { draft.params.target = this.cycleOption(draft.params.target, TRIGGER_ENEMY_TARGET_OPTIONS, 1); }, 'Cycle target');
            y += sectionButtonH + 4;
          } else if (draft.type === 'save-game') {
            numericRow('Slot', 'slot', 1, 1, 9);
          } else if (draft.type === 'add-item') {
            drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, `Item: ${draft.params.itemId || TRIGGER_ITEM_OPTIONS[0]}`, false, () => { draft.params.itemId = this.cycleOption(draft.params.itemId, [...TRIGGER_ITEM_OPTIONS,...listProjectFiles('items').filter(entry=>!entry.deleted).map(entry=>entry.name)], 1); }, 'Cycle item');
            y += sectionButtonH + 4;
            numericRow('Quantity', 'quantity', 1, 1, 99);
          } else if (draft.type === 'play-animation') {
            drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, `Animation: ${draft.params.animationId || TRIGGER_ANIMATION_OPTIONS[0]}`, false, () => { draft.params.animationId = this.cycleOption(draft.params.animationId, TRIGGER_ANIMATION_OPTIONS, 1); }, 'Cycle animation');
            y += sectionButtonH + 4;
            drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, `Target: ${draft.params.target || 'zone'}`, false, () => { draft.params.target = this.cycleOption(draft.params.target, ['zone', ...TRIGGER_TARGET_OPTIONS], 1); }, 'Cycle target');
            y += sectionButtonH + 4;
          } else if (draft.type === 'move-entity') {
            drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, `Target: ${draft.params.target || TRIGGER_TARGET_OPTIONS[0]}`, false, () => { draft.params.target = this.cycleOption(draft.params.target, TRIGGER_TARGET_OPTIONS, 1); }, 'Cycle target');
            y += sectionButtonH + 4;
            numericRow('Delta X', 'dx', 1, -200, 200);
            numericRow('Delta Y', 'dy', 1, -200, 200);
          } else if (draft.type === 'become-tile') {
            drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, `Tile: ${draft.params.tileChar || '#'}`, false, () => { this.openTriggerOptionPicker({ title: 'Choose Tile', options: DEFAULT_TILE_TYPES.map((entry) => entry.char).filter(Boolean), selectedValue: draft.params.tileChar || '#', onPick: (value) => { draft.params.tileChar = value; } }); }, 'Pick tile character');
            y += sectionButtonH + 4;
          } else if (draft.type === 'display-text') {
            const decalOptions = this.getTriggerDecalOptions();
            const bgLabel = draft.params.backgroundImageDecalId ? this.getDecalLabelById(draft.params.backgroundImageDecalId) : '(none)';
            drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, `Text: ${draft.params.text || TRIGGER_TEXT_OPTIONS[0]}`, false, () => { this.promptForTriggerText(draft.params.text || '').then((value) => { if (value != null) draft.params.text = value; }); }, 'Edit text');
            y += sectionButtonH + 4;
            drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, `Position: ${draft.params.position || TRIGGER_TEXT_POSITIONS[1]}`, false, () => { this.openTriggerOptionPicker({ title: 'Choose Position', options: TRIGGER_TEXT_POSITIONS, selectedValue: draft.params.position || TRIGGER_TEXT_POSITIONS[1], onPick: (value) => { draft.params.position = value; } }); }, 'Pick text position');
            y += sectionButtonH + 4;
            drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, `Background: ${draft.params.background ? 'On' : 'Off'}`, Boolean(draft.params.background), () => { draft.params.background = !draft.params.background; }, 'Toggle textbox background');
            y += sectionButtonH + 4;
            drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, `Background Image: ${bgLabel}`, false, () => {
              this.openTriggerOptionPicker({
                title: 'Choose Background Image',
                options: decalOptions,
                selectedValue: draft.params.backgroundImageDecalId || '(none)',
                onPick: (value) => { draft.params.backgroundImageDecalId = value === '(none)' ? null : value; }
              });
            }, 'Pick background image from decals/pixel editor');
            y += sectionButtonH + 4;
            drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, `Text Color: ${draft.params.textColor || TRIGGER_TEXT_COLORS[0]}`, false, () => {
              this.promptForTriggerColor(draft.params.textColor || TRIGGER_TEXT_COLORS[0], { title: 'Text Color', label: 'Text color (hex or rgba):' }).then((value) => { if (value != null) draft.params.textColor = value; });
            }, 'Set text color');
            y += sectionButtonH + 4;
            drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, `Box Color: ${draft.params.backgroundColor || 'rgba(0,0,0,0.72)'}`, false, () => {
              this.promptForTriggerColor(draft.params.backgroundColor || 'rgba(0,0,0,0.72)', { title: 'Box Color', label: 'Box/background color (hex or rgba):' }).then((value) => { if (value != null) draft.params.backgroundColor = value; });
            }, 'Set background color');
            y += sectionButtonH + 4;
            drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, `Wait For Input: ${draft.params.waitForInput ? 'On' : 'Off'}`, Boolean(draft.params.waitForInput), () => { draft.params.waitForInput = !draft.params.waitForInput; }, 'Pause until attack/tap');
            y += sectionButtonH + 4;
            numericRow('Offset X', 'offsetX', 8, -2000, 2000);
            numericRow('Offset Y', 'offsetY', 8, -2000, 2000);
            numericRow('Width', 'width', 8, 40, 2200);
            numericRow('Height', 'height', 8, 24, 1400);
            numericRow('Typewriter (ms/ch)', 'typewriterMsPerChar', 2, 0, 1000);
            numericRow('Duration (ms)', 'durationMs', 100, 100, 15000);
          } else if (draft.type === 'display-image') {
            const decalOptions = this.getTriggerDecalOptions();
            const imageLabel = draft.params.imageDecalId ? this.getDecalLabelById(draft.params.imageDecalId) : '(none)';
            drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, `Image: ${imageLabel}`, false, () => {
              this.openTriggerOptionPicker({
                title: 'Choose Display Image',
                options: decalOptions,
                selectedValue: draft.params.imageDecalId || '(none)',
                onPick: (value) => { draft.params.imageDecalId = value === '(none)' ? null : value; }
              });
            }, 'Pick image from decals/pixel editor');
            y += sectionButtonH + 4;
            drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, `Backdrop Color: ${draft.params.backgroundColor || 'rgba(0,0,0,0.4)'}`, false, () => {
              this.promptForTriggerColor(draft.params.backgroundColor || 'rgba(0,0,0,0.4)', { title: 'Backdrop Color', label: 'Backdrop color (hex or rgba):' }).then((value) => { if (value != null) draft.params.backgroundColor = value; });
            }, 'Set screen backdrop color');
            y += sectionButtonH + 4;
            numericRow('Offset X', 'offsetX', 8, -2000, 2000);
            numericRow('Offset Y', 'offsetY', 8, -2000, 2000);
            numericRow('Width', 'width', 8, 40, 2200);
            numericRow('Height', 'height', 8, 24, 1400);
            drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, `Wait For Input: ${draft.params.waitForInput ? 'On' : 'Off'}`, Boolean(draft.params.waitForInput), () => { draft.params.waitForInput = !draft.params.waitForInput; }, 'Pause until attack/tap');
            y += sectionButtonH + 4;
            numericRow('Duration (ms)', 'durationMs', 100, 0, 15000);
          } else if (draft.type === 'wait' || draft.type === 'fade-in' || draft.type === 'fade-out' || draft.type === 'fade-out-music') {
            numericRow('Duration (ms)', 'durationMs', 100, 0, 15000);
          } else if (draft.type === 'play-cutscene') {
            const cutsceneOptions = this.getTriggerCutsceneOptions();
            const selectedCutscene = draft.params.cutsceneId || cutsceneOptions[0] || '';
            drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, `Cutscene: ${selectedCutscene || '(none)'}`, false, () => {
              this.openTriggerOptionPicker({
                title: 'Choose Cutscene',
                options: cutsceneOptions,
                selectedValue: selectedCutscene,
                onPick: (value) => { draft.params.cutsceneId = value; }
              });
            }, 'Pick cutscene');
            y += sectionButtonH + 4;
            drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, `Skippable: ${draft.params.skippable !== false ? 'Yes' : 'No'}`, false, () => {
              draft.params.skippable = draft.params.skippable === false;
            }, 'Toggle whether player can skip');
            y += sectionButtonH + 4;
          } else if (draft.type === 'play-midi' || draft.type === 'stop-midi') {
            const musicOptions = this.getTriggerMusicOptions();
            const selectedTrack = draft.params.trackId || musicOptions[0] || '';
            drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, `MIDI: ${selectedTrack || '(active)'}`, false, () => {
              const options = draft.type === 'stop-midi' ? ['(active)', ...musicOptions] : musicOptions;
              this.openTriggerOptionPicker({
                title: 'Choose MIDI',
                options,
                selectedValue: selectedTrack || '(active)',
                onPick: (value) => { draft.params.trackId = value === '(active)' ? '' : value; }
              });
            }, 'Pick MIDI track');
            y += sectionButtonH + 4;
            numericRow('Fade (ms)', 'fadeMs', 50, 0, 15000);
            if (draft.type === 'play-midi') {
              const volumePercent = Math.round(Math.max(0, Math.min(1, Number(draft.params.volume ?? 1))) * 100);
              drawButton(panelX + 12, y, 54, sectionButtonH, '-', false, () => { draft.params.volume = Math.max(0, Math.min(1, Number(draft.params.volume ?? 1) - 0.05)); }, 'Volume down');
              drawButton(panelX + 70, y, panelWidth - 140, sectionButtonH, `Volume: ${volumePercent}%`, false, null, 'Volume', null, false, true);
              drawButton(panelX + panelWidth - 66, y, 54, sectionButtonH, '+', false, () => { draft.params.volume = Math.max(0, Math.min(1, Number(draft.params.volume ?? 1) + 0.05)); }, 'Volume up');
              y += sectionButtonH + 4;
              numericRow('Falloff tiles', 'falloffRangeTiles', 1, 0, 200);
            }
          } else if (draft.type === 'play-fx' || draft.type === 'stop-fx') {
            const sfxOptions = this.getTriggerSfxOptions();
            const selectedFx = draft.params.fxId || sfxOptions[0] || '';
            drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, `SFX: ${selectedFx || '(all)'}`, false, () => {
              const options = draft.type === 'stop-fx' ? ['(all)', ...sfxOptions] : sfxOptions;
              this.openTriggerOptionPicker({
                title: 'Choose SFX',
                options,
                selectedValue: selectedFx || '(all)',
                onPick: (value) => { draft.params.fxId = value === '(all)' ? '' : value; }
              });
            }, 'Pick SFX');
            y += sectionButtonH + 4;
            if (draft.type === 'play-fx') {
              const volumePercent = Math.round(Math.max(0, Math.min(3, Number(draft.params.volume ?? 1))) * 100);
              drawButton(panelX + 12, y, 54, sectionButtonH, '-', false, () => { draft.params.volume = Math.max(0, Math.min(3, Number(draft.params.volume ?? 1) - 0.05)); }, 'Volume down');
              drawButton(panelX + 70, y, panelWidth - 140, sectionButtonH, `Volume: ${volumePercent}%`, false, null, 'Volume', null, false, true);
              drawButton(panelX + panelWidth - 66, y, 54, sectionButtonH, '+', false, () => { draft.params.volume = Math.max(0, Math.min(3, Number(draft.params.volume ?? 1) + 0.05)); }, 'Volume up');
              y += sectionButtonH + 4;
              numericRow('Pitch cents', 'pitchCents', 25, -2400, 2400);
              numericRow('Falloff tiles', 'falloffRangeTiles', 1, 0, 200);
            }
          } else if (draft.type === 'fade-in-music') {
            drawButton(panelX + 12, y, panelWidth - 24, sectionButtonH, `Music: ${draft.params.musicId || MUSIC_TRACKS[0]?.id || 'ambient-rift'}`, false, () => { draft.params.musicId = this.cycleOption(draft.params.musicId, MUSIC_TRACKS.map((track) => track.id), 1); }, 'Cycle music track');
            y += sectionButtonH + 4;
            numericRow('Duration (ms)', 'durationMs', 100, 0, 15000);
          }
          if (this.triggerEditingActionId) {
            drawButton(panelX + 12, triggerDeleteActionY, panelWidth - 24, 40, 'Delete Action', false, () => { this.deleteEditingTriggerAction(selected); }, 'Delete this action');
          }
        }
        ctx.restore();

        const footerButtonW = (panelWidth - 40) / 3;
        drawButton(panelX + 12, footerY, footerButtonW, 40, 'Delete', false, () => { this.deleteSelectedTrigger(); }, 'Delete this trigger');
        drawButton(panelX + 16 + footerButtonW, footerY, footerButtonW, 40, 'Cancel', false, () => { this.closeTriggerEditor(); }, 'Close trigger editor');
        drawButton(panelX + 20 + footerButtonW * 2, footerY, footerButtonW, 40, 'Apply', false, () => { this.applyTriggerEditor(selected); }, 'Apply trigger changes');

        if (maxScroll > 0) {
          const barW = 6;
          const barX = panelX + panelWidth - 10;
          const trackY = contentClipY;
          const trackH = contentClipH;
          const thumbH = Math.max(28, (trackH / Math.max(contentHeightUsed, 1)) * trackH);
          const thumbTravel = Math.max(0, trackH - thumbH);
          const thumbY = trackY + (thumbTravel * (this.triggerEditorScroll / Math.max(maxScroll, 1)));
          ctx.fillStyle = 'rgba(255,255,255,0.2)';
          ctx.fillRect(barX, trackY, barW, trackH);
          ctx.fillStyle = 'rgba(255,255,255,0.55)';
          ctx.fillRect(barX, thumbY, barW, thumbH);
        }
        ctx.restore();
      }
    }

    if (this.triggerPlacementMode === 'load-level-spawn' && this.triggerLoadLevelPlacement) {
      const tileSize = this.game.world.tileSize;
      const pickX = this.triggerLoadLevelPlacement.selectionX;
      const pickY = this.triggerLoadLevelPlacement.selectionY;
      if (Number.isFinite(pickX) && Number.isFinite(pickY)) {
        const markerX = pickX * tileSize;
        const markerY = pickY * tileSize;
        ctx.save();
        ctx.strokeStyle = '#6ef7a6';
        ctx.lineWidth = 3;
        ctx.strokeRect(markerX + 2, markerY + 2, tileSize - 4, tileSize - 4);
        ctx.restore();
      }
      const panelWidth = 360;
      const panelX = (width - panelWidth) / 2;
      const panelY = height - 120;
      ctx.save();
      ctx.fillStyle = 'rgba(8,12,18,0.9)';
      ctx.fillRect(panelX, panelY, panelWidth, 92);
      ctx.strokeStyle = UI_SUITE.editorPanel.border;
      ctx.strokeRect(panelX, panelY, panelWidth, 92);
      ctx.fillStyle = UI_SUITE.editorPanel.text;
      ctx.font = UI_SUITE.editorPanel.bodyFont;
      const selectionText = Number.isFinite(pickX) && Number.isFinite(pickY)
        ? `Selected spawn: (${pickX}, ${pickY})`
        : 'Tap a tile to choose player location';
      ctx.fillText(selectionText, panelX + 12, panelY + 22);
      ctx.restore();
      const buttonW = (panelWidth - 28) / 2;
      drawButton(panelX + 8, panelY + 42, buttonW, 40, 'Cancel', false, () => { this.finishLoadLevelSpawnPlacement({ cancelled: true }); }, 'Cancel spawn placement');
      drawButton(panelX + 20 + buttonW, panelY + 42, buttonW, 40, 'Set Player Location', false, () => {
        const pickTileX = this.triggerLoadLevelPlacement.selectionX;
        const pickTileY = this.triggerLoadLevelPlacement.selectionY;
        if (Number.isFinite(pickTileX) && Number.isFinite(pickTileY)) {
          const draft = this.triggerLoadLevelPlacement.draft;
          draft.params.spawnX = pickTileX;
          draft.params.spawnY = pickTileY;
          this.finishLoadLevelSpawnPlacement();
        }
      }, 'Use selected tile as player spawn');
    }

        if (this.mode === 'pixel') {
      const panelWidth = 300;
      const touchViewportMode = this.activeViewportMode !== 'desktop';
      const panelX = touchViewportMode
        ? this.editorBounds.x + this.editorBounds.w - panelWidth - 12
        : 12;
      const panelY = touchViewportMode
        ? this.editorBounds.y + 12
        : infoPanelBottom;
      const panelPadding = 12;
      const panelHeight = 360;
      ctx.save();
      ctx.globalAlpha = UI_SUITE.editorPanel.alpha;
      ctx.fillStyle = UI_SUITE.editorPanel.background;
      ctx.fillRect(panelX, panelY, panelWidth, panelHeight);
      ctx.strokeStyle = UI_SUITE.editorPanel.border;
      ctx.strokeRect(panelX, panelY, panelWidth, panelHeight);
      ctx.fillStyle = UI_SUITE.editorPanel.text;
      ctx.font = UI_SUITE.editorPanel.titleFont;
      ctx.textAlign = 'left';
      const targetLabel = this.pixelTarget?.label || 'Tile';
      const targetChar = this.pixelTarget?.char ? ` [${this.pixelTarget.char}]` : '';
      ctx.fillText(`Pixel Editor: ${targetLabel}${targetChar}`, panelX + panelPadding, panelY + 20);

      const pixelData = this.getPixelArtData(this.pixelTarget?.char);
      const size = pixelData?.size || PIXEL_GRID_SIZE;
      const frame = ensurePixelPreviewFrame(pixelData, this.pixelFrameIndex) || [];
      const cellSize = 12;
      const gridX = panelX + panelPadding;
      const gridY = panelY + 36;
      const gridSize = size * cellSize;
      this.pixelGridBounds = { x: gridX, y: gridY, cellSize, size };
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.fillRect(gridX, gridY, gridSize, gridSize);
      for (let row = 0; row < size; row += 1) {
        for (let col = 0; col < size; col += 1) {
          const color = frame[row * size + col];
          if (color) {
            ctx.fillStyle = color;
            ctx.fillRect(gridX + col * cellSize, gridY + row * cellSize, cellSize, cellSize);
          }
        }
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.15)';
      for (let row = 0; row <= size; row += 1) {
        ctx.beginPath();
        ctx.moveTo(gridX, gridY + row * cellSize);
        ctx.lineTo(gridX + gridSize, gridY + row * cellSize);
        ctx.stroke();
      }
      for (let col = 0; col <= size; col += 1) {
        ctx.beginPath();
        ctx.moveTo(gridX + col * cellSize, gridY);
        ctx.lineTo(gridX + col * cellSize, gridY + gridSize);
        ctx.stroke();
      }

      const paletteY = gridY + gridSize + 14;
      const paletteSize = 20;
      PIXEL_PALETTE.forEach((entry, index) => {
        const px = panelX + panelPadding + index * (paletteSize + 6);
        const py = paletteY;
        ctx.strokeStyle = '#fff';
        ctx.strokeRect(px, py, paletteSize, paletteSize);
        if (entry.color) {
          ctx.fillStyle = entry.color;
          ctx.fillRect(px + 2, py + 2, paletteSize - 4, paletteSize - 4);
        } else {
          ctx.strokeStyle = 'rgba(255,255,255,0.6)';
          ctx.beginPath();
          ctx.moveTo(px + 4, py + 4);
          ctx.lineTo(px + paletteSize - 4, py + paletteSize - 4);
          ctx.moveTo(px + paletteSize - 4, py + 4);
          ctx.lineTo(px + 4, py + paletteSize - 4);
          ctx.stroke();
        }
        if (this.pixelColorIndex === index) {
          ctx.strokeStyle = '#9ad9ff';
          ctx.lineWidth = 2;
          ctx.strokeRect(px - 2, py - 2, paletteSize + 4, paletteSize + 4);
          ctx.lineWidth = 1;
        }
        this.pixelPaletteBounds.push({
          x: px,
          y: py,
          w: paletteSize,
          h: paletteSize,
          index,
          color: entry.color
        });
      });

      const frameY = paletteY + paletteSize + 14;
      drawButton(
        panelX + panelPadding,
        frameY,
        70,
        26,
        'Prev',
        false,
        () => this.cyclePixelFrame(-1),
        'Previous frame'
      );
      drawButton(
        panelX + panelPadding + 78,
        frameY,
        70,
        26,
        'Next',
        false,
        () => this.cyclePixelFrame(1),
        'Next frame'
      );
      drawButton(
        panelX + panelPadding + 156,
        frameY,
        60,
        26,
        '+Frm',
        false,
        () => this.addPixelFrame(),
        'Add frame'
      );
      drawButton(
        panelX + panelPadding + 222,
        frameY,
        60,
        26,
        '-Frm',
        false,
        () => this.removePixelFrame(),
        'Remove frame'
      );
      ctx.fillStyle = UI_SUITE.editorPanel.text;
      ctx.font = UI_SUITE.editorPanel.bodyFont;
      ctx.fillText(
        `Frame ${this.pixelFrameIndex + 1}/${pixelData?.frames?.length || 1} | FPS ${(pixelData?.fps || 6)}`,
        panelX + panelPadding,
        frameY + 48
      );
      drawButton(
        panelX + panelPadding + 200,
        frameY + 34,
        40,
        24,
        'FPS+',
        false,
        () => this.adjustPixelFps(1),
        'Increase FPS'
      );
      drawButton(
        panelX + panelPadding + 244,
        frameY + 34,
        40,
        24,
        'FPS-',
        false,
        () => this.adjustPixelFps(-1),
        'Decrease FPS'
      );
      ctx.restore();
    }

    if (this.mode === 'midi') {
      const track = this.getActiveMidiTrack();
      const panelWidth = 360;
      const touchViewportMode = this.activeViewportMode !== 'desktop';
      const panelX = touchViewportMode
        ? this.editorBounds.x + 12
        : 12;
      const panelY = touchViewportMode
        ? this.editorBounds.y + this.editorBounds.h - 300
        : infoPanelBottom;
      const instrumentColumns = 4;
      const instrumentButtonW = 80;
      const instrumentButtonH = 24;
      const instrumentButtonGap = 8;
      const instrumentRows = Math.ceil(MIDI_INSTRUMENTS.length / instrumentColumns);
      const instrumentRowHeight = instrumentButtonH + 6;
      const visibleInstrumentRows = Math.min(3, instrumentRows);
      const gridRows = 12;
      const gridCols = 16;
      const gridCellSize = 14;
      const gridH = gridRows * gridCellSize;
      const noteButtonH = 20;
      const noteButtonW = 60;
      const noteButtonGap = 6;
      const noteSectionHeight = 12 + noteButtonH + 6;
      const panelHeight = 120 + noteSectionHeight + visibleInstrumentRows * instrumentRowHeight + gridH;
      ctx.save();
      ctx.globalAlpha = UI_SUITE.editorPanel.alpha;
      ctx.fillStyle = UI_SUITE.editorPanel.background;
      ctx.fillRect(panelX, panelY, panelWidth, panelHeight);
      ctx.strokeStyle = UI_SUITE.editorPanel.border;
      ctx.strokeRect(panelX, panelY, panelWidth, panelHeight);
      ctx.fillStyle = UI_SUITE.editorPanel.text;
      ctx.font = UI_SUITE.editorPanel.titleFont;
      ctx.textAlign = 'left';
      ctx.fillText(`MIDI Editor: ${track?.name || 'Track'}`, panelX + 12, panelY + 20);

      const controlX = panelX + panelWidth - 92;
      const controlButtonW = 80;
      const controlButtonH = 20;
      drawButton(
        controlX,
        panelY + 18,
        controlButtonW,
        controlButtonH,
        'LOAD',
        false,
        () => this.openMidiFilePicker(),
        'Load/replace MIDI tracks'
      );
      drawButton(
        controlX,
        panelY + 42,
        38,
        controlButtonH,
        '+Trk',
        false,
        () => this.addMidiTrack(),
        'Add track'
      );
      drawButton(
        controlX + 42,
        panelY + 42,
        38,
        controlButtonH,
        '-Trk',
        false,
        () => this.removeMidiTrack(),
        'Remove track'
      );
      const noteLabelY = panelY + 72;
      ctx.font = UI_SUITE.editorPanel.bodyFont;
      ctx.fillStyle = UI_SUITE.editorPanel.text;
      ctx.fillText('Note Length:', panelX + 12, noteLabelY);
      const noteButtonsY = noteLabelY + 12;
      MIDI_NOTE_LENGTHS.forEach((entry, index) => {
        const col = index % 5;
        const x = panelX + 12 + col * (noteButtonW + noteButtonGap);
        drawButton(
          x,
          noteButtonsY,
          noteButtonW,
          noteButtonH,
          entry.label,
          this.midiNoteLength === entry.length,
          () => {
            this.midiNoteLength = entry.length;
          },
          `${entry.label} note`
        );
      });

      const instrumentLabel = MIDI_INSTRUMENTS.find((entry) => entry.id === track?.instrument)?.label || 'Instrument';
      const instrumentLabelY = noteButtonsY + noteButtonH + 12;
      ctx.fillText(`Instrument: ${instrumentLabel}`, panelX + 12, instrumentLabelY);
      const instrumentStartY = instrumentLabelY + 14;
      const visibleInstrumentHeight = visibleInstrumentRows * instrumentRowHeight;
      this.midiInstrumentScrollMax = Math.max(0, instrumentRows - visibleInstrumentRows);
      this.midiInstrumentScroll = clamp(this.midiInstrumentScroll, 0, this.midiInstrumentScrollMax);
      this.midiInstrumentScrollBounds = {
        x: panelX + 12,
        y: instrumentStartY,
        w: panelWidth - 24,
        h: visibleInstrumentHeight
      };
      MIDI_INSTRUMENTS.forEach((entry, index) => {
        const row = Math.floor(index / instrumentColumns);
        if (row < this.midiInstrumentScroll || row >= this.midiInstrumentScroll + visibleInstrumentRows) return;
        const col = index % instrumentColumns;
        const drawRow = row - this.midiInstrumentScroll;
        drawButton(
          panelX + 12 + col * (instrumentButtonW + instrumentButtonGap),
          instrumentStartY + drawRow * instrumentRowHeight,
          instrumentButtonW,
          instrumentButtonH,
          entry.label,
          track?.instrument === entry.id,
          () => {
            if (track) {
              track.instrument = entry.id;
              this.persistAutosave();
            }
          },
          `Set ${entry.label}`
        );
      });
      if (instrumentRows > visibleInstrumentRows) {
        const scrollButtonW = 28;
        drawButton(
          panelX + panelWidth - scrollButtonW - 10,
          instrumentStartY - 2,
          scrollButtonW,
          instrumentButtonH,
          '▲',
          false,
          () => {
            this.midiInstrumentScroll = clamp(this.midiInstrumentScroll - 1, 0, this.midiInstrumentScrollMax);
          },
          'Scroll instruments up'
        );
        drawButton(
          panelX + panelWidth - scrollButtonW - 10,
          instrumentStartY + visibleInstrumentHeight - instrumentButtonH + 2,
          scrollButtonW,
          instrumentButtonH,
          '▼',
          false,
          () => {
            this.midiInstrumentScroll = clamp(this.midiInstrumentScroll + 1, 0, this.midiInstrumentScrollMax);
          },
          'Scroll instruments down'
        );
      }

      const gridX = panelX + 12;
      const gridY = instrumentStartY + visibleInstrumentHeight + 10;
      const gridW = gridCols * gridCellSize;
      this.midiGridBounds = { x: gridX, y: gridY, cellSize: gridCellSize, rows: gridRows, cols: gridCols };
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.fillRect(gridX, gridY, gridW, gridH);
      ctx.strokeStyle = UI_SUITE.colors.border;
      for (let row = 0; row <= gridRows; row += 1) {
        ctx.beginPath();
        ctx.moveTo(gridX, gridY + row * gridCellSize);
        ctx.lineTo(gridX + gridW, gridY + row * gridCellSize);
        ctx.stroke();
      }
      for (let col = 0; col <= gridCols; col += 1) {
        ctx.beginPath();
        ctx.moveTo(gridX + col * gridCellSize, gridY);
        ctx.lineTo(gridX + col * gridCellSize, gridY + gridH);
        ctx.stroke();
      }
      if (track?.notes) {
        track.notes.forEach((note) => {
          const pitchOffset = note.pitch - 60;
          const row = gridRows - 1 - ((pitchOffset % gridRows + gridRows) % gridRows);
          const col = note.start % gridCols;
          const length = clamp(note.length || 1, 1, gridCols - col);
          ctx.fillStyle = 'rgba(120,200,255,0.7)';
          const noteX = gridX + col * gridCellSize + 1;
          const noteY = gridY + row * gridCellSize + 1;
          const noteW = length * gridCellSize - 2;
          const noteH = gridCellSize - 2;
          ctx.fillRect(noteX, noteY, noteW, noteH);
          this.midiNoteBounds.push({
            x: noteX,
            y: noteY,
            w: noteW,
            h: noteH,
            note
          });
        });
      }
      ctx.restore();
    }

    const hasMobileZoomRail = this.zoomSlider.bounds
      && this.zoomSlider.bounds.w > 0
      && this.zoomSlider.bounds.h > 0;
    if (this.activeViewportMode !== 'desktop' && hasMobileZoomRail) {
      const suppressLandscapeThumbstick = this.drawer.open || !canRenderEditorSurface(this.activeViewportMode, 'touch-thumbstick');
      const zoomT = this.zoomToSliderT(this.zoom);
      const sliderCenterY = sliderY + sliderHeight / 2;
      ctx.save();
      drawSharedMobileZoomSlider(ctx, { x: sliderX, y: sliderCenterY - sliderHeight / 2, w: sliderWidth, h: sliderHeight }, zoomT, {
        knobColor: '#fff',
        railColor: 'rgba(0,0,0,0.6)',
        railStroke: 'rgba(255,255,255,0.4)',
        knobStroke: 'rgba(0,0,0,0.7)',
        alpha: 0.85
      });

      const playZoomT = this.zoomToSliderT(1);
      const playZoomX = sliderX + playZoomT * sliderWidth;
      const markerRadius = Math.max(5, sliderHeight * 0.75);
      ctx.fillStyle = 'rgba(0,200,255,0.95)';
      ctx.beginPath();
      ctx.arc(playZoomX, sliderCenterY, markerRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.75)';
      ctx.stroke();
      this.zoomSlider.playZoomBounds = {
        x: playZoomX - markerRadius - 8,
        y: sliderCenterY - markerRadius - 8,
        w: markerRadius * 2 + 16,
        h: markerRadius * 2 + 16
      };
      ctx.restore();

      if (!portraitLayout) {
        if (suppressLandscapeThumbstick) {
          resetSharedThumbstickState(this.panJoystick);
        } else {
          drawSharedThumbstick(ctx, this.panJoystick);
        }
      }
    } else if (this.activeViewportMode !== 'desktop' && !portraitLayout) {
      resetSharedThumbstickState(this.panJoystick);
    }

    if (this.randomLevelDialog.open) {
      const dialogW = Math.min(560, width * 0.9);
      const dialogH = 320;
      const dialogX = (width - dialogW) / 2;
      const dialogY = (height - dialogH) / 2;
      ctx.save();
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.fillRect(0, 0, width, height);
      ctx.globalAlpha = 1;
      drawSharedPanel(ctx, { x: dialogX, y: dialogY, w: dialogW, h: dialogH }, {
        fill: UI_SUITE.colors.panelAlt,
        border: UI_SUITE.colors.border
      });
      ctx.fillStyle = UI_SUITE.colors.text;
      ctx.font = `14px ${UI_SUITE.font.family}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      const dialogTitle = this.randomLevelDialog.mode === 'new' ? 'New Level Size' : (this.randomLevelDialog.mode === 'resize' ? 'Resize Level' : 'Random Level Size');
      ctx.fillText(dialogTitle, dialogX + dialogW / 2, dialogY + 12);

      const sliderW = dialogW - 40;
      const sliderX = dialogX + 20;
      const sliderY = dialogY + 56;
      drawSlider(
        sliderX,
        sliderY,
        sliderW,
        'Width',
        this.randomLevelSize.width,
        24,
        256,
        'width',
        this.randomLevelDialog.focus === 'width'
      );
      drawSlider(
        sliderX,
        sliderY + 32,
        sliderW,
        'Height',
        this.randomLevelSize.height,
        24,
        256,
        'height',
        this.randomLevelDialog.focus === 'height'
      );


      const tickMin = 16;
      const tickMax = 256;
      const tickStep = 16;
      const drawSizeTicks = (y, kind) => {
        for (let value = tickMin; value <= tickMax; value += tickStep) {
          const t = (value - tickMin) / (tickMax - tickMin);
          const tx = sliderX + t * sliderW;
          const active = (kind === 'width' ? this.randomLevelSize.width : this.randomLevelSize.height) === value;
          ctx.strokeStyle = active ? '#ffe16a' : 'rgba(255,255,255,0.45)';
          ctx.beginPath();
          ctx.moveTo(tx, y);
          ctx.lineTo(tx, y + (active ? 10 : 6));
          ctx.stroke();
          this.addUIButton({ x: tx - 6, y: y - 2, w: 12, h: 14 }, () => {
            if (kind === 'width') this.randomLevelSize.width = value;
            else this.randomLevelSize.height = value;
          }, `${kind} ${value}`);
        }
      };
      drawSizeTicks(sliderY + 12, 'width');
      drawSizeTicks(sliderY + 44, 'height');

      const presetStartY = sliderY + 66;
      const presetCols = 5;
      const presetGap = 8;
      const presetW = Math.floor((dialogW - 40 - presetGap * (presetCols - 1)) / presetCols);
      const presetH = 26;
      ROOM_SIZE_PRESETS.forEach(([rw, rh], index) => {
        const col = index % presetCols;
        const row = Math.floor(index / presetCols);
        const px = dialogX + 20 + col * (presetW + presetGap);
        const py = presetStartY + row * (presetH + 6);
        drawButton(
          px,
          py,
          presetW,
          presetH,
          `${rw}x${rh}`,
          false,
          () => this.setRandomLevelRoomPreset(rw, rh),
          `Set level to ${rw}x${rh} rooms`
        );
      });

      const buttonW = 120;
      const buttonH = 34;
      const buttonY = dialogY + dialogH - 42;
      drawButton(
        dialogX + dialogW / 2 - buttonW - 10,
        buttonY,
        buttonW,
        buttonH,
        'CANCEL',
        this.randomLevelDialog.focus === 'cancel',
        () => this.cancelRandomLevel(),
        'Cancel random level'
      );
      drawButton(
        dialogX + dialogW / 2 + 10,
        buttonY,
        buttonW,
        buttonH,
        'OK',
        this.randomLevelDialog.focus === 'ok',
        () => this.confirmRandomLevel(),
        'Generate random level'
      );
      if (this.game.input.isGamepadConnected()) {
        ctx.fillStyle = UI_SUITE.colors.muted;
        ctx.font = `12px ${UI_SUITE.font.family}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText('A: OK   B: Cancel', dialogX + dialogW / 2, buttonY + buttonH + 6);
      }
      ctx.restore();
    }

    if (this.radialMenu.active && this.radialMenu.items.length > 0) {
      const centerX = this.radialMenu.x;
      const centerY = this.radialMenu.y;
      const radius = 86;
      const itemRadius = 26;
      ctx.save();
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = 'rgba(10,12,14,0.9)';
      ctx.beginPath();
      ctx.arc(centerX, centerY, 32, 0, Math.PI * 2);
      ctx.fill();
      const step = (Math.PI * 2) / this.radialMenu.items.length;
      this.radialMenu.items.forEach((item, index) => {
        const angle = -Math.PI / 2 + index * step;
        const x = centerX + Math.cos(angle) * radius;
        const y = centerY + Math.sin(angle) * radius;
        ctx.fillStyle = 'rgba(20,24,28,0.95)';
        ctx.beginPath();
        ctx.arc(x, y, itemRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.35)';
        ctx.stroke();
        ctx.fillStyle = UI_SUITE.colors.text;
        ctx.font = `12px ${UI_SUITE.font.family}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(item.label, x, y + 1);
        this.addUIButton(
          { x: x - itemRadius, y: y - itemRadius, w: itemRadius * 2, h: itemRadius * 2 },
          () => {
            item.action();
            this.closeRadialMenu();
          },
          item.tooltip
        );
      });
      ctx.restore();
    }

    const isTouchViewportMode = this.activeViewportMode !== 'desktop';

    if (['pixel', 'midi'].includes(this.mode)) {
      const mapSize = isTouchViewportMode ? 140 : 180;
      const mapX = this.editorBounds.x + this.editorBounds.w - mapSize - 16;
      const mapY = this.editorBounds.y + 16;
      const viewCenter = {
        x: this.camera.x + (this.editorBounds.w / 2) / this.zoom,
        y: this.camera.y + (this.editorBounds.h / 2) / this.zoom
      };
      ctx.save();
      ctx.font = `12px ${UI_SUITE.font.family}`;
      ctx.fillStyle = UI_SUITE.colors.muted;
      ctx.textAlign = 'left';
      ctx.fillText('Preview', mapX, mapY - 6);
      this.previewMinimap.draw(ctx, mapX, mapY, mapSize, mapSize, viewCenter);
      ctx.restore();
    }

    if (!shouldShowLevelEditorTopPlaytestButton({
      isMobile: isTouchViewportMode,
      viewportWidth: width,
      viewportHeight: height,
      viewportMode: this.activeViewportMode
    })) {
      this.playButtonBounds = null;
    } else {
      const playButtonW = isTouchViewportMode ? 112 : 96;
      const playButtonH = isTouchViewportMode ? 40 : 36;
      const playX = Math.round((width - playButtonW) / 2);
      const playY = this.editorBounds.y + 16;
      this.playButtonBounds = { x: playX, y: playY, w: playButtonW, h: playButtonH };
      drawSharedPlayStopButton(ctx, this.playButtonBounds, {
        isActive: false,
        stopWhenActive: true
      });
    }

    if (this.activeViewportMode !== 'desktop'
      && canRenderEditorSurface(this.activeViewportMode, 'bottom-action-rail')
      && !this.drawer.open
      && this.editorBounds) {
      const ribbonActions = this.buildContextRibbonActions();
      if (ribbonActions.length) {
        const ribbonH = 46;
        const ribbonBounds = portraitLayout?.hotBar || {
          x: this.editorBounds.x + 8,
          y: Math.max(this.editorBounds.y + 8, this.editorBounds.y + this.editorBounds.h - ribbonH - 8),
          w: Math.max(1, this.editorBounds.w - 16),
          h: ribbonH
        };
        drawSharedContextRibbon(ctx, ribbonBounds, ribbonActions, {
          title: this.mode === 'tile' ? (this.tileType?.label || 'Tile') : this.mode,
          drawButton: (bounds, action) => {
            drawButton(bounds.x, bounds.y, bounds.w, bounds.h, action.label, Boolean(action.active), action.onClick);
          }
        });
      }
    }

    const enemyInfo = this.enemyType?.description;
    const showEnemyInfo = !portraitLayout && enemyInfo && (this.getActivePanelTab() === 'npcs' || this.mode === 'enemy');
    if (showEnemyInfo) {
      ctx.save();
      const boxWidth = isTouchViewportMode
        ? Math.min(260, this.editorBounds.w - 24)
        : 320;
      const boxX = isTouchViewportMode ? this.editorBounds.x + 12 : 12;
      const maxTextWidth = boxWidth - 20;
      ctx.font = `12px ${UI_SUITE.font.family}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      const title = `${this.enemyType.label}`;
      const lines = wrapText(enemyInfo, maxTextWidth);
      const boxHeight = 18 + lines.length * 16 + 16;
      const tooltipHeight = isTouchViewportMode ? 22 : 24;
      const maxY = isTouchViewportMode
        ? this.editorBounds.y + 12
        : Math.max(12, ctx.canvas.height - boxHeight - tooltipHeight - 12);
      const boxY = maxY;
      ctx.fillStyle = 'rgba(0,0,0,0.75)';
      ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
      ctx.strokeStyle = UI_SUITE.colors.border;
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      ctx.fillStyle = UI_SUITE.colors.text;
      ctx.fillText(title, boxX + 10, boxY + 8);
      lines.forEach((line, index) => {
        ctx.fillText(line, boxX + 10, boxY + 26 + index * 16);
      });
      ctx.restore();
    }

    const tooltip = hoverTooltip
      || this.graphicsStatusMessage
      || (this.activeViewportMode === 'desktop' && this.tooltipTimer > 0 ? this.activeTooltip : '');
    if (tooltip) {
      const tooltipHeight = isTouchViewportMode ? 22 : 24;
      const baseTooltipY = isTouchViewportMode
        ? this.editorBounds.y + this.editorBounds.h - tooltipHeight
        : height - tooltipHeight;
      const sliderSafeY = isTouchViewportMode
        ? sliderY - tooltipHeight - 12
        : baseTooltipY;
      const tooltipY = Math.max(0, Math.min(baseTooltipY, sliderSafeY));
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = 'rgba(0,0,0,0.8)';
      ctx.fillRect(0, tooltipY, width, tooltipHeight);
      ctx.strokeStyle = UI_SUITE.colors.border;
      ctx.strokeRect(0, tooltipY, width, tooltipHeight);
      ctx.fillStyle = UI_SUITE.colors.text;
      ctx.textAlign = 'center';
      ctx.fillText(tooltip, width / 2, tooltipY + tooltipHeight - 7);
    }
    ctx.restore();
  }
}
