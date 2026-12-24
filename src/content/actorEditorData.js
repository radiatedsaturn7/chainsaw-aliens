import {normalizeShooterActor} from '../shooter/shooterData.js';
import {applyEnemyModelBindings} from '../characters/EnemyModelCatalog.js';
import {normalizeActorEquipment} from '../characters/ActorEquipment.js';
import {normalizeModelBinding} from '../model3d/ModelBinding.js';
export const ACTOR_ATTACK_TARGETS = [
  { id: 'none', label: 'None' },
  { id: 'player', label: 'Player' },
  { id: 'friendly', label: 'Friendly actors' },
  { id: 'enemy', label: 'Enemy actors' },
  { id: 'impartial', label: 'Impartial actors' }
];

export const DEFAULT_TAXONOMIES = ['Player', 'Player and Allies', 'Neutral', 'Enemies'];

export const MOVEMENT_BEHAVIORS = [
  { id: 'none', label: 'None', description: 'Hold position.' },
  { id: 'patrol-platform', label: 'Patrol platform', description: 'Walk left/right and turn on walls or edges.', params: ['speed', 'turnOnWall', 'edgeHandling'] },
  { id: 'random-walk-pause', label: 'Random walk', description: 'Alternate short walks and idle pauses; turn around at walls or ledges.', params: ['speed', 'walkDuration', 'pauseDuration'] },
  { id: 'avoid-player', label: 'Avoid player', description: 'Back away when the player gets too close.', params: ['speed', 'fleeDistance'] },
  { id: 'approach-player', label: 'Approach player', description: 'Move toward the player inside aggro range.', params: ['speed', 'aggroRange'] },
  { id: 'pause-bounce', label: 'Pause and bounce', description: 'Pause, then spring forward / upward.', params: ['speed', 'pauseDuration', 'jumpSpeed'] },
  { id: 'maintain-distance', label: 'Maintain distance', description: 'Try to keep a preferred range.', params: ['speed', 'preferredDistance', 'tolerance'] },
  { id: 'float', label: 'Float', description: 'Oscillate in the air.', params: ['amplitude', 'floatSpeed', 'drift'] },
  { id: 'custom', label: 'Custom / advanced', description: 'Expose low-level data in advanced mode.', params: [] }
];

export const MOVEMENT_PRESET_TEMPLATES = {
  'patrol-platform': { speed: 110, turnOnWall: true, edgeHandling: 'turn' },
  'random-walk-pause': { speed: 80, walkDuration: 1.2, pauseDuration: 0.9 },
  'avoid-player': { speed: 160, fleeDistance: 240 },
  'approach-player': { speed: 120, aggroRange: 220 },
  'pause-bounce': { speed: 90, pauseDuration: 0.35, jumpSpeed: 260 },
  'maintain-distance': { speed: 120, preferredDistance: 180, tolerance: 40 },
  'float': { amplitude: 20, floatSpeed: 2, drift: 18 },
  custom: {}
};

export const CONDITION_TYPES = [
  'always', 'timer-elapsed', 'actor-health-below', 'player-health-below', 'can-see-player', 'cannot-see-player',
  'player-within', 'player-farther-than', 'player-has-item', 'player-presses-action', 'touched-wall', 'touched-floor',
  'touched-ceiling', 'took-damage', 'damaged-player', 'is-dead', 'random-chance', 'cooldown-ready', 'linked-part-destroyed', 'root-entered-state', 'child-entered-state'
];

export const ACTION_TYPES = [
  'switch-state', 'reverse-direction', 'set-velocity', 'jump', 'stop-moving', 'delay', 'rewind-animation', 'emit-damage', 'emit-particles', 'spawn-bullets', 'spawn-beam', 'spawn-homing-missile', 'spawn-actor',
  'delete-actor', 'play-sound', 'play-fx', 'stop-fx', 'play-midi', 'stop-midi', 'become-invulnerable', 'become-vulnerable', 'enable-body-damage', 'disable-body-damage',
  'drop-loot', 'face-player', 'signal-root', 'signal-children', 'destroy-linked-part', 'open-weak-point', 'close-weak-point'
];

export const LOOT_ITEM_OPTIONS = [
  { id: 'loot', label: 'Loot shard' },
  { id: 'health', label: 'Health drop' },
  { id: 'anchor', label: 'Chainsaw rig' },
  { id: 'flame', label: 'Flame-Saw' },
  { id: 'magboots', label: 'Mag Boots' },
  { id: 'resonance', label: 'Resonance Core' },
  { id: 'ignitir', label: 'Ignitir' },
  { id: 'flamethrower', label: 'Flamethrower' },
  { id: 'vitality-core', label: 'Health Core' },
  { id: 'map', label: 'Map Cache' }
];

const slugify = (value) => String(value || '')
  .toLowerCase()
  .trim()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '') || 'actor';

export function createDefaultState(name = 'Idle') {
  return {
    id: slugify(name),
    name,
    animation: { imageDataUrl: '', frames: [], fps: 8, updatedAt: 0, artRef: '' },
    movement: { type: 'none', params: {} },
    overrides: { bodyDamageEnabled: null, contactDamage: null, invulnerable: null },
    disableHealthTint: false,
    transitions: [{
      id: 'transition-1',
      name: 'Transition 1',
      conditionMode: 'all',
      conditions: [{ id: 'always', type: 'always', params: {} }],
      actions: []
    }]
  };
}

export function createDefaultActor(name = 'New Actor') {
  const idle = createDefaultState('Idle');
  const slug = slugify(name);
  return {
    schemaVersion: 2,
    id: slug,
    name,
    attackTarget: 'none',
    taxonomies: ['Enemies'],
    aggressiveTo: ['Player and Allies'],
    gravity: true,
    bodyDamageEnabled: false,
    contactDamage: 1,
    invulnerable: false,
    destructible: true,
    isRoot: true,
    tags: [],
    health: 3,
    healthTint: { enabled: false, color: '#ff3333', maxIntensity: 0.1, keepAfterDeath: false },
    facingMode: 'face-player',
    size: { width: 24, height: 24 },
    collisionZones: [],
    loot: [],
    linkedParts: [],
    states: [idle],
    initialStateId: idle.id,
    deathStateId: '',
    destroyAfterDeath: true,
    collidableAfterDeath: false,
    respawnOnRoomEntry: true,
    advanced: { assetRefs: {}, notes: '' }
  };
}

export function ensureActorDefinition(actor) {
  const base = createDefaultActor(actor?.name || 'New Actor');
  const merged = {
    ...base,
    ...(actor || {}),
    size: { ...base.size, ...(actor?.size || {}) },
    advanced: { ...base.advanced, ...(actor?.advanced || {}) }
  };
  const normalizeTaxonomyList = (value, fallback = []) => {
    if (!Array.isArray(value)) return [...fallback];
    const list = value
      .map((entry) => String(entry || '').trim())
      .filter(Boolean);
    return Array.from(new Set(list));
  };
  merged.shooter=actor?.shooter?normalizeShooterActor(actor.shooter):null;
  merged.equipment = normalizeActorEquipment(actor?.equipment);
  merged.id = slugify(merged.name || merged.id);
  const parsedWidth = Number(merged?.size?.width);
  const parsedHeight = Number(merged?.size?.height);
  merged.size = {
    width: Number.isFinite(parsedWidth) && parsedWidth > 0 ? parsedWidth : base.size.width,
    height: Number.isFinite(parsedHeight) && parsedHeight > 0 ? parsedHeight : base.size.height
  };
  const allowedFacingModes = new Set(['face-player', 'face-left', 'face-right']);
  merged.facingMode = allowedFacingModes.has(actor?.facingMode) ? actor.facingMode : base.facingMode;
  merged.collisionZones = Array.isArray(actor?.collisionZones)
    ? actor.collisionZones.map((zone) => ({
      type: ['solid', 'solid-damage-player', 'damage-player', 'solid-hurtbox', 'hurtbox'].includes(zone?.type) ? zone.type : 'solid',
      x: Number(zone?.x) || 0,
      y: Number(zone?.y) || 0,
      width: Math.max(1, Number(zone?.width) || 1),
      height: Math.max(1, Number(zone?.height) || 1)
    }))
    : [];
  merged.taxonomies = normalizeTaxonomyList(actor?.taxonomies, base.taxonomies);
  merged.aggressiveTo = normalizeTaxonomyList(actor?.aggressiveTo, base.aggressiveTo);
  merged.states = Array.isArray(actor?.states) && actor.states.length
    ? actor.states.map((state, index) => ({
      ...createDefaultState(state?.name || `State ${index + 1}`),
      ...(state || {}),
      animation: {
        imageDataUrl: state?.animation?.imageDataUrl || '',
        use2D: state?.animation?.use2D===true,
        frames: Array.isArray(state?.animation?.frames) ? state.animation.frames.map((frame) => ({
          imageDataUrl: frame?.imageDataUrl || '',
          durationMs: Number(frame?.durationMs || Math.round(1000 / Number(state?.animation?.fps || 8)))
        })).filter((frame) => frame.imageDataUrl) : [],
        fps: Number(state?.animation?.fps || 8),
        updatedAt: Number(state?.animation?.updatedAt || 0),
        artRef: typeof state?.animation?.artRef === 'string' ? state.animation.artRef : '',
        model: normalizeModelBinding(state?.animation?.model)
      },
      movement: {
        type: state?.movement?.type || 'none',
        params: { ...(MOVEMENT_PRESET_TEMPLATES[state?.movement?.type || 'none'] || {}), ...(state?.movement?.params || {}) }
      },
      overrides: { bodyDamageEnabled: null, contactDamage: null, invulnerable: null, ...(state?.overrides || {}) },
      disableHealthTint: state?.disableHealthTint === true,
      collisionZones: Array.isArray(state?.collisionZones)
        ? state.collisionZones.map((zone) => ({
          type: ['solid', 'solid-damage-player', 'damage-player', 'solid-hurtbox', 'hurtbox'].includes(zone?.type) ? zone.type : 'solid',
          x: Number(zone?.x) || 0,
          y: Number(zone?.y) || 0,
          width: Math.max(1, Number(zone?.width) || 1),
          height: Math.max(1, Number(zone?.height) || 1)
        }))
        : null,
      transitions: (() => {
        if (Array.isArray(state?.transitions) && state.transitions.length) {
          return state.transitions.map((transition, transitionIndex) => ({
            id: transition?.id || `transition-${transitionIndex + 1}`,
            name: transition?.name || `Transition ${transitionIndex + 1}`,
            conditionMode: transition?.conditionMode === 'any' ? 'any' : 'all',
            conditions: Array.isArray(transition?.conditions) && transition.conditions.length
              ? transition.conditions
              : [{ id: 'always', type: 'always', params: {} }],
            actions: Array.isArray(transition?.actions) ? transition.actions : []
          }));
        }
        const legacyConditions = Array.isArray(state?.conditions) && state.conditions.length
          ? state.conditions
          : [{ id: 'always', type: 'always', params: {} }];
        const legacyActions = Array.isArray(state?.actions) ? state.actions : [];
        return [{
          id: 'transition-1',
          name: 'Transition 1',
          conditionMode: state?.conditionMode === 'any' ? 'any' : 'all',
          conditions: legacyConditions,
          actions: legacyActions
        }];
      })()
    }))
    : [createDefaultState('Idle')];
  if (!merged.states.some((state) => state.id === merged.initialStateId)) {
    merged.initialStateId = merged.states[0].id;
  }
  merged.deathStateId = merged.states.some((state) => state.id === actor?.deathStateId) ? actor.deathStateId : '';
  merged.destroyAfterDeath = actor?.destroyAfterDeath !== false;
  merged.collidableAfterDeath = actor?.collidableAfterDeath === true;
  merged.respawnOnRoomEntry = actor?.respawnOnRoomEntry !== false;
  const rawTint = actor?.healthTint || {};
  const rawIntensity = Number(rawTint.maxIntensity ?? 0.1);
  merged.healthTint = {
    enabled: rawTint.enabled === true,
    color: typeof rawTint.color === 'string' && rawTint.color.trim() ? rawTint.color.trim() : '#ff3333',
    maxIntensity: Number.isFinite(rawIntensity) ? Math.max(0, Math.min(1, rawIntensity)) : 0.1,
    keepAfterDeath: rawTint.keepAfterDeath === true
  };
  return applyEnemyModelBindings(merged);
}

export function getBehaviorPresetCatalog() {
  return [
    { id: 'approach-player', label: 'Approach player', derivedFrom: ['Skitter'], notes: 'Simple chase used by Skitter.' },
    { id: 'maintain-distance', label: 'Maintain distance', derivedFrom: ['Spitter', 'Ranger'], notes: 'Back away when close, approach when far, fire at range.' },
    { id: 'avoid-player', label: 'Avoid player', derivedFrom: ['Coward'], notes: 'Flee when the player approaches.' },
    { id: 'float', label: 'Float', derivedFrom: ['Floater', 'Drifter', 'Bobber'], notes: 'Sinusoidal hover / bob motion.' },
    { id: 'pause-bounce', label: 'Pause and bounce', derivedFrom: ['Pouncer', 'Bouncer'], notes: 'Wind up, then lunge or bounce.' },
    { id: 'patrol-platform', label: 'Patrol platform', derivedFrom: ['Bulwark'], notes: 'Ground patrol with optional wall turning.' },
    { id: 'custom', label: 'Custom advanced', derivedFrom: ['Hive Node', 'Sentinel Elite', 'Bosses'], notes: 'Spawner / barrage bosses still need advanced state logic.' }
  ];
}
