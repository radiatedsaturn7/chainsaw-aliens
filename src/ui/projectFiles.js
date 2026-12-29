import {FROZEN_CORE_NAME,createFrozenCoreCampaign} from '../model3d/FrozenCoreCampaign.js';
import {addAnimationLabRooms} from '../model3d/AnimationLabRooms.js';
import {EDITOR_SCENERY_MODEL_NAMES,builtinSceneryModel} from '../model3d/SceneryCatalog.js';
import {shooterBuiltins,shooterBuiltin} from '../shooter/shooterData.js';
import {CREATURE_LAB_NAME,createCreatureLabLevel} from '../creatures/CreatureLabLevel.js';
import {COMBAT_ARENA_NAME,createCombatTestLevel,LAB_SCENERY_TOUR_NAME,createAnimationLabSceneryTour} from '../combat/CombatTestArena.js';
import {WEAPON_MODEL_NAMES,builtinWeaponModel} from '../characters/WeaponModels.js';
import {BUNDLED_CHARACTER_MODELS,findBundledCharacter,loadBundledCharacter} from '../model3d/CharacterAssets.js';
import {CAR_VERSIONS_FILE} from '../racing/CarVersions.js';
import {invalidateProjectCarThumbnail} from './shared/carPreviewThumbnails.js';
import { isSystemCarDocument, LEGACY_PROJECT_CAR_PRESET_NAMES } from '../racing/CarPresets.js';
/**
 * Project file facade backed by per-file server storage.
 *
 * How it works:
 * - Files are grouped into fixed folders: levels, art, music, actors, sfx, cutscenes, races, cars, tires, doodads.
 * - File payloads are cached in memory while the app is running.
 * - Saves are written directly to individual server files.
 * - Each payload includes version/folder/name/savedAt/data, where `data`
 *   is the editor-specific JSON object already used by the app.
 */

import {
  isProjectStorageReadOnly,
  deleteCachedProjectFile,
  listServerIndexedFiles,
  listCachedProjectFiles,
  queueServerFileDelete,
  queueServerFileRename,
  queueServerFileSave,
  readCachedProjectFile,
  upsertCachedProjectFile,
  clearCachedProjectFilesForTests,
  deleteServerFileVersion,
  hydrateProjectFile,
  listServerFileVersions,
  loadServerFileVersion,
  restoreServerFileVersion
} from './serverStorage.js';

const FOLDERS = ['levels', 'art', 'music', 'actors', 'sfx', 'cutscenes', 'races', 'cars', 'tires', 'models', 'menus', 'doodads', 'items', 'spaceships', 'shooter-levels', 'fonts'];
const parsedPayloadCache = new Map();
const payloadMetadataCache = new Map();
const LARGE_PARSED_PAYLOAD_LIMIT = 8 * 1024 * 1024;
const DEFAULT_SAVE_CONFIRM_TIMEOUT_MS = 12000;
const MAX_SAVE_CONFIRM_TIMEOUT_MS = 300000;
const LARGE_SAVE_TIMEOUT_BYTES = 1024 * 1024;
const LARGE_SAVE_TIMEOUT_MS_PER_MB = 10000;

const emptyIndex = () => FOLDERS.reduce((index, folder) => {
  index[folder] = {};
  return index;
}, {});

function getCachedPayloadMeta(raw, key) {
  const cached = payloadMetadataCache.get(key);
  if (cached?.raw === raw) return cached.meta;
  const meta = { updatedAt: Date.now(), size: typeof raw === 'string' ? raw.length : 0 };
  if (typeof raw === 'string') {
    try {
      const parsed = parsedPayloadCache.get(key);
      const payload = parsed?.raw === raw ? parsed.payload : JSON.parse(raw);
      meta.updatedAt = Number(payload?.savedAt || meta.updatedAt);
      meta.editableCharacter = Boolean(payload?.data?.characterPreset);
    } catch {}
  }
  // Keep only the latest raw value for each file; listing must not repeatedly
  // parse unrelated artwork/music payloads on the menu's animation path.
  if (payloadMetadataCache.size >= 1024 && !payloadMetadataCache.has(key)) {
    payloadMetadataCache.delete(payloadMetadataCache.keys().next().value);
  }
  payloadMetadataCache.set(key, { raw, meta });
  return meta;
}

export function ensureProjectFileIndex(onlyFolder = null) {
  let index = emptyIndex();
  const serverIndex = listServerIndexedFiles();
  FOLDERS.forEach((folder) => {
    index[folder] = { ...(serverIndex[folder] || {}) };
  });
  listCachedProjectFiles('*').forEach(({ folder, name, raw }) => {
    if ((onlyFolder && folder !== onlyFolder) || !FOLDERS.includes(folder) || !name || typeof raw !== 'string') return;
    const cachedMeta = getCachedPayloadMeta(raw, `${folder}:${name}`);
    const serverMeta = index[folder][name];
    index[folder][name] = serverMeta
      ? { ...serverMeta, editableCharacter: cachedMeta.editableCharacter, size: Math.max(Number(serverMeta.size || 0), cachedMeta.size) }
      : cachedMeta;
  });
  return index;
}

function assertFolder(folder) {
  if (!FOLDERS.includes(folder)) throw new Error(`Invalid project file folder: ${folder}`);
}

function saveIndex(index) {
  void index;
}

function cacheParsedPayload(cacheKey, raw, payload) {
  if (typeof raw === 'string' && raw.length > LARGE_PARSED_PAYLOAD_LIMIT) {
    parsedPayloadCache.forEach((entry, key) => {
      if (key !== cacheKey && typeof entry?.raw === 'string' && entry.raw.length > LARGE_PARSED_PAYLOAD_LIMIT) {
        parsedPayloadCache.delete(key);
      }
    });
  }
  parsedPayloadCache.set(cacheKey, { raw, payload });
}

export function getProjectFileSaveTimeoutMs(rawLength = 0, options = {}) {
  if (Number.isFinite(options.timeoutMs)) {
    return Math.max(1, Math.round(options.timeoutMs));
  }
  const bytes = Math.max(0, Number(rawLength) || 0);
  if (bytes <= LARGE_SAVE_TIMEOUT_BYTES) return DEFAULT_SAVE_CONFIRM_TIMEOUT_MS;
  const extraMb = Math.ceil((bytes - LARGE_SAVE_TIMEOUT_BYTES) / LARGE_SAVE_TIMEOUT_BYTES);
  return Math.min(
    MAX_SAVE_CONFIRM_TIMEOUT_MS,
    DEFAULT_SAVE_CONFIRM_TIMEOUT_MS + extraMb * LARGE_SAVE_TIMEOUT_MS_PER_MB
  );
}

export function sanitizeProjectFileName(name) {
  // Curated landmark IDs must round-trip exactly; other filenames retain the legacy cap.
  const raw = String(name || '');
  const limit = raw.length <= 80 && /^landmark-city-[a-z]{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(raw) ? 80 : 64;
  return String(name || '')
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[\\/:*?"<>|]/g, '')
    .slice(0, limit);
}

export function listProjectFiles(folder, { includeDeleted = false, includeSystem = false, allowSyncFetch = true } = {}) {
  assertFolder(folder);
  const index = ensureProjectFileIndex(folder);
  const listed = Object.entries(index[folder] || {})
    .map(([name, meta]) => ({
      name,
      updatedAt: Number(meta?.updatedAt || 0),
      size: Number(meta?.size || 0),
      deleted: Boolean(meta?.deleted),
      editableCharacter: meta?.editableCharacter === true,
      versionCount: Number(meta?.versionCount || 0)
    }));
  listCachedProjectFiles(folder).forEach(({ name, raw }) => {
    const existing = listed.find((entry) => entry.name === name);
    const cachedMeta = getCachedPayloadMeta(raw, `${folder}:${name}`);
    if (existing) {
      existing.size = Math.max(existing.size || 0, cachedMeta.size);
    } else {
      listed.push({ name, updatedAt: cachedMeta.updatedAt, size: cachedMeta.size });
    }
  });
  if(folder==='levels'&&!listed.some(e=>e.name===CREATURE_LAB_NAME))listed.push({name:CREATURE_LAB_NAME,updatedAt:0,size:0,bundled:true});
  if(folder==='levels')for(const name of [COMBAT_ARENA_NAME,LAB_SCENERY_TOUR_NAME,FROZEN_CORE_NAME]){
    if(!listed.some(e=>e.name===name))listed.push({name,updatedAt:0,size:0,bundled:true});
  }
  if(folder==='models')for(const name of EDITOR_SCENERY_MODEL_NAMES)if(!listed.some(e=>e.name===name))listed.push({name,updatedAt:0,size:0,bundled:true});
  if(folder==='models')for(const name of WEAPON_MODEL_NAMES)if(!listed.some(e=>e.name===name))listed.push({name,updatedAt:0,size:0,bundled:true});
  if(folder==='models')for(const asset of BUNDLED_CHARACTER_MODELS)if(!listed.some(e=>e.name===asset.name))listed.push({name:asset.name,updatedAt:0,size:asset.size,bundled:true,editableCharacter:true});
  for(const asset of shooterBuiltins(folder))if(!listed.some(e=>e.name===asset.name))listed.push({name:asset.name,updatedAt:0,size:0,bundled:true});
  listed.sort((a, b) => b.updatedAt - a.updatedAt || a.name.localeCompare(b.name));
  return listed.filter((entry) => {
    if (folder==='cars'&&entry.name===CAR_VERSIONS_FILE)return false;
    if (entry.deleted && !includeDeleted) return false;
    // Async preload callers filter system documents after hydration, avoiding
    // synchronous network reads just to enumerate the manifest.
    if (includeSystem) return true;
    if (index[folder]?.[entry.name]?.systemFile === true) {
      if (folder !== 'cars' || !LEGACY_PROJECT_CAR_PRESET_NAMES.includes(entry.name)) return false;
      // An already cached same-name user replacement is not the legacy template.
      // Never fetch bodies to answer this index query.
      const payload=loadProjectFile(folder,entry.name,{allowSyncFetch:false});
      return Boolean(payload?.data && !isSystemCarDocument(payload.data,entry.name));
    }
    if (folder !== 'cars') return true;
    const payload = loadProjectFile(folder, entry.name, {allowSyncFetch});
    return !isSystemCarDocument(payload?.data || payload, entry.name);
  });
}

export function projectFileExists(folder, name) {
  const clean = sanitizeProjectFileName(name);
  if (!clean) return false;
  if(folder==='levels'&&clean===CREATURE_LAB_NAME)return true;
  if(folder==='levels'&&(clean===COMBAT_ARENA_NAME||clean===LAB_SCENERY_TOUR_NAME||clean===FROZEN_CORE_NAME))return true;
  const index = ensureProjectFileIndex();
  return Boolean(index?.[folder]?.[clean] && !index[folder][clean].deleted);
}

// Stable cache token lets heavy model consumers avoid reparsing documents evicted by another large asset.
export function projectFileCacheToken(folder,name){return readCachedProjectFile(folder,sanitizeProjectFileName(name),{allowSyncFetch:false});}

export function loadProjectFile(folder, name, options = {}) {
  assertFolder(folder);
  const clean = sanitizeProjectFileName(name);
  if (!clean) return null;
  try {
    const raw = readCachedProjectFile(folder, clean, options);
    if(!raw&&shooterBuiltin(folder,clean)&&!ensureProjectFileIndex(folder)[folder]?.[clean])return {folder,name:clean,data:shooterBuiltin(folder,clean)};
    if(!raw&&folder==='models'&&builtinSceneryModel(clean))return {folder,name:clean,data:structuredClone(builtinSceneryModel(clean))};
    if(!raw&&folder==='levels'&&clean===CREATURE_LAB_NAME)return {folder,name:clean,data:createCreatureLabLevel()};
    if(!raw&&folder==='levels'&&clean===LAB_SCENERY_TOUR_NAME)return {folder,name:clean,data:createAnimationLabSceneryTour()};
    if(!raw&&folder==='levels'&&clean===FROZEN_CORE_NAME)return {folder,name:clean,data:createFrozenCoreCampaign()};
    if (!raw) return folder==='levels'&&clean===COMBAT_ARENA_NAME?{folder,name:clean,data:createCombatTestLevel()}:null;
    const cacheKey = `${folder}:${clean}`;
    const cached = parsedPayloadCache.get(cacheKey);
    if (cached?.raw === raw) return cached.payload;
    const payload = JSON.parse(raw);
    if(folder==='levels'&&clean===COMBAT_ARENA_NAME&&payload.data?.combatTest?.rooms?.some(r=>r.id==='dock'))addAnimationLabRooms(payload.data);
    cacheParsedPayload(cacheKey, raw, payload);
    return payload;
  } catch (error) {
    return null;
  }
}

export async function hydrateProjectFilePayload(folder, name, options = {}) {
  assertFolder(folder);
  const clean = sanitizeProjectFileName(name);
  if (!clean) return null;
  const refresh = options?.forceRefresh === true || String(options?.freshness || '').trim().toLowerCase() === 'newest';
  if (!refresh && !isProjectStorageReadOnly()) {
    const cached = loadProjectFile(folder, clean, {allowSyncFetch:false});
    if (cached) return cached;
  }
  if(folder==='levels'&&clean===CREATURE_LAB_NAME)return loadProjectFile(folder,clean,{allowSyncFetch:false});
  if(folder==='levels'&&(clean===COMBAT_ARENA_NAME||clean===LAB_SCENERY_TOUR_NAME||clean===FROZEN_CORE_NAME))return loadProjectFile(folder,clean,{allowSyncFetch:false});
  if(folder==='models'&&builtinSceneryModel(clean)&&!ensureProjectFileIndex(folder)[folder]?.[clean])return {folder,name:clean,data:structuredClone(builtinSceneryModel(clean))};
  if(folder==='models'&&builtinWeaponModel(clean))return {folder,name:clean,data:structuredClone(builtinWeaponModel(clean))};
  if(folder==='models'&&findBundledCharacter(clean))return {folder,name:clean,data:await loadBundledCharacter(clean)};
  if(shooterBuiltin(folder,clean)&&!ensureProjectFileIndex(folder)[folder]?.[clean])return {folder,name:clean,data:shooterBuiltin(folder,clean)};
  const payload = await hydrateProjectFile(folder, clean, options);
  if (!payload) return null;
  const raw = readCachedProjectFile(folder, clean, {allowSyncFetch:false}) || JSON.stringify(payload);
  cacheParsedPayload(`${folder}:${clean}`, raw, payload);
  return payload;
}

export function saveProjectFile(folder, name, dataObj, options = {}) {
  assertFolder(folder);
  const clean = sanitizeProjectFileName(name);
  if (!clean) return null;
  if (folder === 'cars') invalidateProjectCarThumbnail(clean);
  const savedAt = Date.now();
  const payload = {
    version: 1,
    folder,
    name: clean,
    savedAt,
    data: dataObj
  };
  const raw = JSON.stringify(payload);
  cacheParsedPayload(`${folder}:${clean}`, raw, payload);
  upsertCachedProjectFile(folder, clean, raw, {savedAt});
  const index = ensureProjectFileIndex();
  index[folder][clean] = { updatedAt: savedAt, size: raw.length };
  saveIndex(index);
  const syncPromise = queueServerFileSave(folder, clean, dataObj, {
    savedAt,
    version: 1,
    createVersion: options.createVersion !== false,
    serializedPayload: options.createVersion===false?raw.slice(0,-1)+',"createVersion":false}':raw,
    timeoutMs: getProjectFileSaveTimeoutMs(raw.length, options)
  });
  return { ...payload, syncPromise };
}

export async function saveProjectFileAndConfirm(folder, name, dataObj, options = {}) {
  const saved = saveProjectFile(folder, name, dataObj, options);
  if (!saved) throw new Error('Invalid file name');
  const persisted = await saved.syncPromise;
  if (!persisted) throw new Error('Server did not confirm file save');
  if (persisted.persisted === false) {
    throw new Error(persisted.reason || 'Server did not persist file');
  }
  return { ...saved, ...persisted, data: dataObj };
}

export function deleteProjectFile(folder, name) {
  if (isProjectStorageReadOnly()) throw new Error('Published project files are read-only. Connect the storage server to rename or delete files.');
  assertFolder(folder);
  const clean = sanitizeProjectFileName(name);
  if (!clean) return;
  if (folder === 'cars') invalidateProjectCarThumbnail(clean);
  deleteCachedProjectFile(folder, clean);
  parsedPayloadCache.delete(`${folder}:${clean}`);
  const index = ensureProjectFileIndex();
  if (index[folder]) delete index[folder][clean];
  saveIndex(index);
  queueServerFileDelete(folder, clean);
}

export function discardCachedProjectFile(folder, name) {
  assertFolder(folder);
  const clean = sanitizeProjectFileName(name);
  if (!clean) return;
  deleteCachedProjectFile(folder, clean);
  parsedPayloadCache.delete(`${folder}:${clean}`);
}

export function renameProjectFile(folder, oldName, newName) {
  if (isProjectStorageReadOnly()) throw new Error('Published project files are read-only. Connect the storage server to rename or delete files.');
  const oldClean = sanitizeProjectFileName(oldName);
  const nextClean = sanitizeProjectFileName(newName);
  if (!oldClean || !nextClean) return null;
  const payload = loadProjectFile(folder, oldClean);
  if (!payload) return null;
  if (folder === 'cars') { invalidateProjectCarThumbnail(oldClean); invalidateProjectCarThumbnail(nextClean); }
  const savedAt = Date.now();
  const saved = {
    version: 1,
    folder,
    name: nextClean,
    savedAt,
    data: payload.data,
    syncPromise: queueServerFileRename(folder, oldClean, nextClean)
  };
  upsertCachedProjectFile(folder, nextClean, JSON.stringify({ version: 1, folder, name: nextClean, savedAt, data: payload.data }));
  deleteCachedProjectFile(folder, oldClean);
  parsedPayloadCache.delete(`${folder}:${oldClean}`);
  parsedPayloadCache.delete(`${folder}:${nextClean}`);
  return saved;
}

export function duplicateProjectFile(folder, name, newName) {
  const oldClean = sanitizeProjectFileName(name);
  const nextClean = sanitizeProjectFileName(newName);
  if (!oldClean || !nextClean) return null;
  const payload = loadProjectFile(folder, oldClean);
  if (!payload) return null;
  const saved = saveProjectFile(folder, nextClean, payload.data);
  return saved;
}

export async function listProjectFileVersions(folder, name) {
  assertFolder(folder);
  const clean = sanitizeProjectFileName(name);
  if (!clean) return [];
  return listServerFileVersions(folder, clean);
}

export async function loadProjectFileVersion(folder, name, versionId) {
  assertFolder(folder);
  const clean = sanitizeProjectFileName(name);
  if (!clean || !versionId) return null;
  return loadServerFileVersion(folder, clean, versionId);
}

export async function restoreProjectFileVersion(folder, name, versionId) {
  assertFolder(folder);
  const clean = sanitizeProjectFileName(name);
  if (!clean || !versionId) return null;
  const restored = await restoreServerFileVersion(folder, clean, versionId);
  if (restored?.data !== undefined) {
    if (folder === 'cars') invalidateProjectCarThumbnail(clean);
    const raw = JSON.stringify(restored);
    cacheParsedPayload(`${folder}:${clean}`, raw, restored);
    upsertCachedProjectFile(folder, clean, raw);
  }
  return restored;
}

export async function deleteProjectFileVersion(folder, name, versionId) {
  assertFolder(folder);
  const clean = sanitizeProjectFileName(name);
  if (!clean || !versionId) return { ok: false };
  return deleteServerFileVersion(folder, clean, versionId);
}

export function resetProjectFilesForTests() {
  parsedPayloadCache.clear();
  payloadMetadataCache.clear();
  clearCachedProjectFilesForTests();
}

export { FOLDERS as PROJECT_FOLDERS };
